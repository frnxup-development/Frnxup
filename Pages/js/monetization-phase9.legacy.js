/* Frnxup Monetization Phase 9 — membership-gated content and community. ES5-compatible. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var view = document.body.getAttribute('data-phase9-view') || '';
  var page = null, pageId = '', dashboard = null, feed = [], selectedContentId = '', busy = false;
  var memberPageName = 'Frnxup creator', memberPageSlug = '', memberPageAvatarUrl = '';
  var memberActionCounts = {}, memberActionsReady = false;
  function esc(value) { return FX.esc(value == null ? '' : String(value)); }
  function rpc(name, args) {
    return FX.client.rpc(name, args || {}).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function msg(text, type) {
    var el = $('#p9-message'); if (!el) return;
    el.textContent = text || ''; el.className = 'fx9-message' + (type ? ' is-' + type : '');
  }
  function queryParam(name) {
    try { return new URLSearchParams(location.search).get(name) || ''; }
    catch (e) { var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; }
  }
  function loadOwnedPage() {
    return FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search)); throw new Error('Sign in to manage your subscriber community.'); }
      pageId = queryParam('page_id') || queryParam('id') || (FX.activePageId && FX.activePageId()) || '';
      if (!pageId) throw new Error('Select a Frnxup Page first, then open Phase 9 from its membership studio.');
      return FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', pageId).eq('owner_user_id', FX.user.id).maybeSingle();
    }).then(function (r) {
      if (r.error) throw r.error;
      if (!r.data) throw new Error('This Page is not owned by your signed-in account.');
      page = r.data;
      $('#p9-back').href = '/Pages/monetization-memberships.html?id=' + encodeURIComponent(page.id);
      return page;
    });
  }
  function localInputDate(value) {
    if (!value) return '';
    var d = new Date(value); if (isNaN(d.getTime())) return '';
    var offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 16);
  }
  function dateLabel(value) {
    if (!value) return 'Not set';
    var d = new Date(value); return isNaN(d.getTime()) ? 'Not set' : d.toLocaleString();
  }
  function clearContentForm() {
    $('#p9-content-form').reset(); $('#p9-content-id').value = ''; $('#p9-comments-enabled').checked = true; $('#p9-video-url-field').hidden = true;
  }
  function editContent(item) {
    $('#p9-content-id').value = item.id; $('#p9-content-type').value = item.content_type || 'post';
    $('#p9-title').value = item.title || ''; $('#p9-body').value = item.body || ''; $('#p9-video-url').value = item.media_url || '';
    $('#p9-comments-enabled').checked = item.allow_comments !== false; $('#p9-video-url-field').hidden = item.content_type !== 'video';
    window.scrollTo(0, $('#p9-content-form').getBoundingClientRect().top + window.pageYOffset - 30);
    $('#p9-title').focus(); msg('Editing this item. Saving it as a draft or publishing will update the existing item.', 'success');
  }
  function renderCreatorContent() {
    var rows = dashboard && dashboard.content || [], host = $('#p9-content-list');
    $('#p9-post-count').textContent = String(rows.length);
    if (!rows.length) { host.innerHTML = '<div class="fx9-empty">You have not created any subscriber-only content yet.</div>'; return; }
    host.innerHTML = rows.map(function (item) {
      var actions = '<button type="button" data-content-action="edit" data-id="' + esc(item.id) + '">Edit</button>';
      if (item.status !== 'published') actions += '<button type="button" data-content-action="published" data-id="' + esc(item.id) + '">Publish</button>';
      if (item.status !== 'archived') actions += '<button class="danger" type="button" data-content-action="archived" data-id="' + esc(item.id) + '">Archive</button>';
      return '<article class="fx9-item"><div class="fx9-item-top"><div><h3>' + esc(item.title) + '</h3><span class="fx9-meta">' + esc(item.content_type) + ' · ' + Number(item.comments_count || 0) + ' comments</span></div><span class="fx9-status ' + esc(item.status) + '">' + esc(item.status) + '</span></div><p>' + esc(String(item.body || '').slice(0, 520)) + (String(item.body || '').length > 520 ? '…' : '') + '</p><div class="fx9-item-actions">' + actions + '</div></article>';
    }).join('');
    var contentButtons = host.querySelectorAll('[data-content-action]');
    for (var bi = 0; bi < contentButtons.length; bi++) (function (button) {
      button.addEventListener('click', function () {
        var id = button.getAttribute('data-id'), action = button.getAttribute('data-content-action'), item = null;
        (dashboard.content || []).forEach(function (row) { if (row.id === id) item = row; });
        if (!item) return;
        if (action === 'edit') { editContent(item); return; }
        if (action === 'archived' && !window.confirm('Archive this subscriber-only item? Members will no longer see it in the feed.')) return;
        button.disabled = true;
        rpc('frnxup_memberships_set_content_status', { p_page_id: page.id, p_content_id: id, p_status: action })
          .then(loadCreatorDashboard).then(function () { msg('Content status updated.', 'success'); })
          .catch(function (e) { msg(e.message || 'Could not update this content item.', 'error'); button.disabled = false; });
      });
    })(contentButtons[bi]);
  }
  function renderCreatorSessions() {
    var rows = dashboard && dashboard.sessions || [], host = $('#p9-session-list');
    if (!rows.length) { host.innerHTML = '<div class="fx9-empty">No subscriber live sessions have been scheduled.</div>'; return; }
    host.innerHTML = rows.map(function (s) {
      var actions = '<button type="button" data-session-action="edit" data-id="' + esc(s.id) + '">Edit</button>';
      if (s.status === 'scheduled') actions += '<button type="button" data-session-action="live" data-id="' + esc(s.id) + '">Mark live</button>';
      if (s.status === 'live') actions += '<button type="button" data-session-action="ended" data-id="' + esc(s.id) + '">End session</button>';
      if (s.status === 'scheduled' || s.status === 'live') actions += '<button class="danger" type="button" data-session-action="cancelled" data-id="' + esc(s.id) + '">Cancel</button>';
      return '<article class="fx9-item"><div class="fx9-item-top"><div><h3>' + esc(s.title) + '</h3><span class="fx9-meta">' + esc(dateLabel(s.starts_at)) + '</span></div><span class="fx9-status ' + esc(s.status) + '">' + esc(s.status) + '</span></div><p>' + esc(s.description || 'No additional details.') + '</p><div class="fx9-item-actions">' + actions + '</div></article>';
    }).join('');
    var sessionButtons = host.querySelectorAll('[data-session-action]');
    for (var si = 0; si < sessionButtons.length; si++) (function (button) {
      button.addEventListener('click', function () {
        var id = button.getAttribute('data-id'), action = button.getAttribute('data-session-action'), item = null;
        (dashboard.sessions || []).forEach(function (row) { if (row.id === id) item = row; }); if (!item) return;
        if (action === 'edit') {
          $('#p9-session-id').value = item.id; $('#p9-session-title').value = item.title || '';
          $('#p9-session-description').value = item.description || ''; $('#p9-session-start').value = localInputDate(item.starts_at);
          $('#p9-session-url').value = item.join_url || ''; window.scrollTo(0, $('#p9-session-form').getBoundingClientRect().top + window.pageYOffset - 30); return;
        }
        if (action === 'cancelled' && !window.confirm('Cancel this subscriber live session?')) return;
        button.disabled = true;
        saveSessionRecord(item.id, item.title, item.description, item.starts_at, item.ends_at, item.join_url, action)
          .then(loadCreatorDashboard).then(function () { msg('Subscriber session updated.', 'success'); })
          .catch(function (e) { msg(e.message || 'Could not update this session.', 'error'); button.disabled = false; });
      });
    })(sessionButtons[si]);
  }
  function loadCreatorDashboard() {
    return rpc('frnxup_memberships_creator_content_dashboard', { p_page_id: page.id }).then(function (data) {
      dashboard = data || {}; $('#p9-active-members').textContent = String(dashboard.active_members || 0);
      $('#p9-feed-link').href = dashboard.member_feed_url || '/Pages/monetization-subscriber-feed.html?page_id=' + encodeURIComponent(page.id);
      $('#p9-community-link').href = dashboard.community_url || '/Pages/monetization-subscriber-community.html?page_id=' + encodeURIComponent(page.id);
      renderCreatorContent(); renderCreatorSessions();
      return data;
    });
  }
  function saveContent(event) {
    event.preventDefault(); if (busy) return;
    var submitter = event.submitter || document.activeElement, status = submitter && submitter.getAttribute('data-save-status') || 'draft';
    var title = $('#p9-title').value.trim(), body = $('#p9-body').value.trim();
    if (title.length < 3 || title.length > 140 || !body || body.length > 15000) { msg('Add a title and content within the stated length limits.', 'error'); return; }
    busy = true; $('#p9-publish').disabled = true; $('#p9-draft').disabled = true; msg(status === 'published' ? 'Publishing for active members…' : 'Saving your draft…');
    rpc('frnxup_memberships_save_exclusive_content', {
      p_page_id: page.id, p_content_id: $('#p9-content-id').value || null,
      p_content_type: $('#p9-content-type').value, p_title: title, p_body: body,
      p_status: status, p_allow_comments: $('#p9-comments-enabled').checked, p_media_url: $('#p9-video-url').value.trim() || null
    }).then(function () { clearContentForm(); return loadCreatorDashboard(); })
      .then(function () { msg(status === 'published' ? 'Published. Only the creator and active paid members can view this post.' : 'Draft saved. It is not visible in the member feed.', 'success'); })
      .catch(function (e) { msg(e.message || 'The subscriber content could not be saved.', 'error'); })
      .then(function () { busy = false; $('#p9-publish').disabled = false; $('#p9-draft').disabled = false; });
  }
  function clearSessionForm() { $('#p9-session-form').reset(); $('#p9-session-id').value = ''; }
  function saveSessionRecord(id, title, description, startsAt, endsAt, joinUrl, status) {
    return rpc('frnxup_memberships_save_live_session', {
      p_page_id: page.id, p_session_id: id || null, p_title: title,
      p_description: description || '', p_starts_at: startsAt, p_ends_at: endsAt || null,
      p_join_url: joinUrl || null, p_status: status || 'scheduled'
    });
  }
  function submitSession(event) {
    event.preventDefault(); if (busy) return;
    var id = $('#p9-session-id').value || null, title = $('#p9-session-title').value.trim();
    var startValue = $('#p9-session-start').value, start = startValue ? new Date(startValue) : null;
    if (!start || isNaN(start.getTime())) { msg('Choose a valid session date and time.', 'error'); return; }
    var url = $('#p9-session-url').value.trim();
    if (url && url.indexOf('https://') !== 0) { msg('The session join URL must begin with https://.', 'error'); return; }
    busy = true; $('#p9-save-session').disabled = true; msg('Saving subscriber session…');
    saveSessionRecord(id, title, $('#p9-session-description').value.trim(), start.toISOString(), null, url || null, 'scheduled')
      .then(function () { clearSessionForm(); return loadCreatorDashboard(); })
      .then(function () { msg('Session saved. Its join link will remain hidden from members until you mark it live.', 'success'); })
      .catch(function (e) { msg(e.message || 'The subscriber session could not be saved.', 'error'); })
      .then(function () { busy = false; $('#p9-save-session').disabled = false; });
  }
  function initCreator() {
    loadOwnedPage().then(loadCreatorDashboard).then(function () {
      msg('Exclusive content studio loaded for ' + page.name + '.', 'success');
      $('#p9-content-form').addEventListener('submit', saveContent); $('#p9-clear').addEventListener('click', clearContentForm);
      $('#p9-content-type').addEventListener('change', function () { $('#p9-video-url-field').hidden = this.value !== 'video'; });
      $('#p9-session-form').addEventListener('submit', submitSession); $('#p9-session-clear').addEventListener('click', clearSessionForm);
    }).catch(function (e) { msg(e.message || 'The exclusive content studio could not load. Apply the Phase 9 migration after Phase 8.', 'error'); });
  }
  function loadMemberPage(selectedPageId) {
    pageId = selectedPageId;
    return rpc('frnxup_memberships_member_feed', { p_page_id: pageId, p_limit: 40 }).then(function (data) {
      feed = data.items || [];
      memberPageName = data.page_name || 'Frnxup creator';
      memberPageSlug = data.page_slug || '';
      memberPageAvatarUrl = '';
      var avatarPromise = data.page_avatar_path && FX.mediaUrl
        ? Promise.resolve(FX.mediaUrl(data.page_avatar_path)).then(function (url) { memberPageAvatarUrl = url || ''; }).catch(function () { memberPageAvatarUrl = ''; })
        : Promise.resolve();
      return avatarPromise.then(function () {
        if ($('#p9-page-title')) $('#p9-page-title').textContent = memberPageName + (view === 'feed' ? ' · Subscriber feed' : ' · Subscriber community');
        if ($('#p9-community-link')) $('#p9-community-link').href = '/Pages/monetization-subscriber-community.html?page_id=' + encodeURIComponent(pageId);
        if ($('#p9-membership-link')) $('#p9-membership-link').href = '/Pages/monetization-memberships.html?id=' + encodeURIComponent(pageId);
        if ($('#p9-back')) $('#p9-back').href = '/Pages/monetization-subscriber-feed.html?page_id=' + encodeURIComponent(pageId);
        var avatar = $('#p9-page-avatar');
        if (avatar) avatar.innerHTML = memberPageAvatarUrl ? '<img src="' + esc(memberPageAvatarUrl) + '" alt="">' : esc(memberPageName.slice(0, 2).toUpperCase());
        return loadMemberActionCounts();
      }).then(function () {
        msg(data.is_owner ? 'Creator preview: this feed is private to your Page and active paid members.' : 'Membership verified. You have access to this subscriber feed.', 'success');
        if (view === 'feed') {
          renderMemberFeed();
          if (!memberActionsReady) msg('Your membership is verified. Likes, saves and share counts will activate after the Subscriber Feed Engagement SQL migration is installed.', '');
        } else return initCommunity();
      });
    });
  }
  function chooseMemberPage(rows) {
    var host = document.getElementById('p9-page-picker');
    if (!rows || !rows.length) throw new Error('No active paid memberships were found for this account. Open the creator Page and purchase a membership first.');
    if (rows.length === 1) return loadMemberPage(rows[0].page_id);
    if (!host) throw new Error('Choose a creator Page using a link that includes its Page ID.');
    host.hidden = false;
    host.innerHTML = '<label class="fx9-select-label">Choose the creator Page<select id="p9-member-page-choice"><option value="">Select a subscribed Page…</option>' + rows.map(function (row) { return '<option value="' + esc(row.page_id) + '">' + esc(row.page_name || 'Creator Page') + '</option>'; }).join('') + '</select></label>';
    msg('You have active memberships on more than one Page. Choose which subscriber space to open.', 'success');
    document.getElementById('p9-member-page-choice').addEventListener('change', function () {
      if (!this.value) return; var chosen = this.value; this.disabled = true;
      loadMemberPage(chosen).catch(function (e) { msg(e.message || 'Could not open this subscriber Page.', 'error'); var pick = document.getElementById('p9-member-page-choice'); if (pick) pick.disabled = false; });
    });
  }
  function memberInit() {
    FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search)); throw new Error('Sign in with the account that purchased the membership.'); }
      pageId = queryParam('page_id') || queryParam('id');
      if (pageId) return loadMemberPage(pageId);
      return rpc('frnxup_memberships_member_pages', {}).then(chooseMemberPage);
    }).catch(function (e) {
      msg(e.message || 'Subscriber content could not be loaded.', 'error');
      if ($('#p9-feed-list')) $('#p9-feed-list').innerHTML = '<div class="fx9-empty">This area requires an active paid membership. Visit a creator Page to review available membership levels.</div>';
      if ($('#p9-comments')) $('#p9-comments').innerHTML = '<div class="fx9-empty">An active membership is required to participate.</div>';
    });
  }
  function loadMemberActionCounts() {
    memberActionsReady = false; memberActionCounts = {};
    if (view !== 'feed' || !feed.length) { memberActionsReady = true; return Promise.resolve(true); }
    return rpc('frnxup_memberships_content_action_counts', { p_content_ids: feed.map(function (item) { return item.id; }) }).then(function (rows) {
      (rows || []).forEach(function (row) {
        memberActionCounts[row.content_id] = {
          likes: Number(row.likes_count || 0), comments: Number(row.comments_count || 0),
          saves: Number(row.saves_count || 0), shares: Number(row.shares_count || 0),
          liked: !!row.user_liked, saved: !!row.user_saved
        };
      });
      memberActionsReady = true;
      return true;
    }).catch(function (error) {
      memberActionsReady = false;
      if (window.console && console.warn) console.warn('Subscriber feed engagement is not enabled yet:', error.message || error);
      return false;
    });
  }
  function getMemberActionStats(item) {
    var current = memberActionCounts[item.id] || {};
    return {
      likes: Number(current.likes || 0),
      comments: current.comments == null ? Number(item.comments_count || 0) : Number(current.comments || 0),
      saves: Number(current.saves || 0), shares: Number(current.shares || 0),
      liked: !!current.liked, saved: !!current.saved
    };
  }
  function actionCountLabel(value) {
    var n = Math.max(0, Number(value) || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(n);
  }
  var memberActionIcons = {
    like: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10h4Zm0 10h10.2a2 2 0 0 0 1.95-1.55l1.5-6.5A2 2 0 0 0 18.7 9H14l.7-3.2A2.3 2.3 0 0 0 12.45 3L7 10v10Z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4.1-1l-4.4 1 1.1-4.1a8.5 8.5 0 1 1 15.9-4.4Z"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.75h12a1 1 0 0 1 1 1v16l-7-4.5-7 4.5v-16a1 1 0 0 1 1-1Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4.5 21 11l-7 6.5v-4c-5.1 0-8.1 1.7-10 5.5.4-6.7 3.5-10 10-10V4.5Z"/></svg>'
  };
  function memberActionButton(kind, label, count, active, attribute, disabled, disabledMessage) {
    return '<button type="button" class="fx-post-action-button fx-post-action-' + kind + (active ? ' active' : '') + '" ' + attribute + (disabled ? ' disabled aria-disabled="true" title="' + esc(disabledMessage || 'Run the Subscriber Feed Engagement SQL migration to enable this action.') + '"' : '') + ' aria-label="' + label + ', ' + actionCountLabel(count) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + memberActionIcons[kind] + '<b data-p9-count="' + kind + '">' + actionCountLabel(count) + '</b></button>';
  }
  function memberActionBar(item) {
    var stats = getMemberActionStats(item), disabled = !memberActionsReady;
    var commentsDisabled = item.allow_comments === false;
    return '<div class="post-actions fx-post-actions-v4 fx9-member-action-bar" data-p9-action-bar="' + esc(item.id) + '" role="group" aria-label="Subscriber post actions">' +
      memberActionButton('like', 'Like', stats.likes, stats.liked, 'data-p9-like="' + esc(item.id) + '"', disabled) +
      memberActionButton('comment', 'Comment', stats.comments, false, 'data-p9-comment="' + esc(item.id) + '"', commentsDisabled, 'Comments are turned off for this post.') +
      memberActionButton('save', 'Save', stats.saves, stats.saved, 'data-p9-save="' + esc(item.id) + '"', disabled) +
      memberActionButton('share', 'Share', stats.shares, false, 'data-p9-share="' + esc(item.id) + '"', disabled) +
      '</div>';
  }
  function memberPageAvatarMarkup() {
    return memberPageAvatarUrl ? '<img src="' + esc(memberPageAvatarUrl) + '" alt="">' : esc(memberPageName.slice(0, 2).toUpperCase());
  }
  function renderMemberFeed() {
    var host = $('#p9-feed-list');
    if (!feed.length) { host.innerHTML = '<div class="card fx9-feed-empty"><div class="avatar">' + esc(memberPageName.slice(0, 2).toUpperCase()) + '</div><h2>No exclusive posts yet</h2><p>The creator has not published subscriber-only content. Check back for the next update.</p></div>'; return; }
    var pageHref = memberPageSlug ? '/Pages/view.html?slug=' + encodeURIComponent(memberPageSlug) : '/Pages/index.html';
    host.innerHTML = feed.map(function (item) {
      var stats = getMemberActionStats(item), commentsBlock = item.allow_comments === false
        ? '<div class="fx9-comment-closed">Comments are turned off for this post.</div>'
        : '<form class="fx9-inline-comment-form" data-p9-inline-form="' + esc(item.id) + '"><textarea data-p9-comment-body maxlength="3000" rows="2" placeholder="Write a comment…" aria-label="Write a comment"></textarea><button type="submit" class="button primary" data-p9-comment-submit>Comment</button></form>';
      var media = item.media_url ? '<div class="fx9-exclusive-media"><a href="' + esc(item.media_url) + '" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶</span> Watch exclusive video</a></div>' : '';
      return '<article id="p9-content-' + esc(item.id) + '" class="card post-card fx9-feed-card" data-p9-content-id="' + esc(item.id) + '">' +
        '<div class="post-header"><a class="avatar" href="' + pageHref + '" aria-label="Open ' + esc(memberPageName) + ' Page">' + memberPageAvatarMarkup() + '</a>' +
        '<div class="post-head-copy"><div class="fx-post-author-line"><b><a href="' + pageHref + '">' + esc(memberPageName) + '</a></b><span class="fx9-member-badge">PAID MEMBERS</span></div><small>' + esc(dateLabel(item.published_at)) + ' · Exclusive to active subscribers</small></div><span class="fx9-exclusive-label">' + esc(item.content_type || 'post') + '</span></div>' +
        '<h2 class="fx9-feed-post-title">' + esc(item.title) + '</h2><div class="post-text fx9-feed-post-body">' + esc(item.body) + '</div>' + media + memberActionBar(item) +
        '<section class="fx9-inline-comments" data-p9-comment-panel hidden><div class="fx9-inline-comments-list" data-p9-comment-list><div class="fx9-empty">Open comments to load the discussion.</div></div>' + commentsBlock + '</section>' +
        '</article>';
    }).join('');
    if (!host.getAttribute('data-p9-feed-actions-bound')) {
      host.setAttribute('data-p9-feed-actions-bound', '1');
      host.addEventListener('click', handleMemberFeedClick);
      host.addEventListener('submit', handleMemberFeedSubmit);
    }
    if (location.hash && location.hash.indexOf('#p9-content-') === 0) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) window.setTimeout(function () { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
    }
  }
  function findMemberFeedCard(contentId) {
    var cards = document.querySelectorAll('[data-p9-content-id]'), i;
    for (i = 0; i < cards.length; i += 1) if (cards[i].getAttribute('data-p9-content-id') === contentId) return cards[i];
    return null;
  }
  function updateMemberActionBar(contentId) {
    var card = findMemberFeedCard(contentId); if (!card) return;
    var bar = card.querySelector('[data-p9-action-bar]'); if (!bar) return;
    var item = null; feed.forEach(function (row) { if (row.id === contentId) item = row; }); if (!item) return;
    var stats = getMemberActionStats(item), values = { like: stats.likes, comment: stats.comments, save: stats.saves, share: stats.shares };
    Object.keys(values).forEach(function (kind) {
      var node = bar.querySelector('[data-p9-count="' + kind + '"]'); if (node) node.textContent = actionCountLabel(values[kind]);
    });
    var like = bar.querySelector('[data-p9-like]'), save = bar.querySelector('[data-p9-save]');
    if (like) { like.classList.toggle('active', stats.liked); like.setAttribute('aria-pressed', String(stats.liked)); }
    if (save) { save.classList.toggle('active', stats.saved); save.setAttribute('aria-pressed', String(stats.saved)); }
  }
  function refreshMemberActionCounts(contentId) {
    return rpc('frnxup_memberships_content_action_counts', { p_content_ids: [contentId] }).then(function (rows) {
      if (rows && rows[0]) {
        var row = rows[0]; memberActionCounts[contentId] = {
          likes: Number(row.likes_count || 0), comments: Number(row.comments_count || 0),
          saves: Number(row.saves_count || 0), shares: Number(row.shares_count || 0),
          liked: !!row.user_liked, saved: !!row.user_saved
        };
        memberActionsReady = true; updateMemberActionBar(contentId);
      }
      return rows;
    });
  }
  function memberToast(text) {
    if (window.FX && typeof FX.toast === 'function') FX.toast(text);
    else msg(text, 'success');
  }
  function toggleMemberFeedAction(kind, contentId, button) {
    if (!memberActionsReady) { msg('Apply the Subscriber Feed Engagement SQL migration to enable likes, saves and shares.', 'error'); return; }
    if (button) button.disabled = true;
    var rpcName = kind === 'like' ? 'frnxup_memberships_toggle_content_like' : 'frnxup_memberships_toggle_content_save';
    rpc(rpcName, { p_content_id: contentId }).then(function (result) {
      var stats = memberActionCounts[contentId] || {};
      if (kind === 'like') { stats.liked = !!result.liked; stats.likes = Number(result.likes_count || 0); }
      else { stats.saved = !!result.saved; stats.saves = Number(result.saves_count || 0); }
      memberActionCounts[contentId] = stats; updateMemberActionBar(contentId);
      memberToast(kind === 'like' ? (stats.liked ? 'You liked this subscriber post.' : 'Like removed.') : (stats.saved ? 'Post added to your saved items.' : 'Post removed from your saved items.'));
    }).catch(function (error) { msg(error.message || 'This action could not be completed.', 'error'); })
      .then(function () { if (button) button.disabled = false; });
  }
  function loadCardComments(contentId) {
    var card = findMemberFeedCard(contentId), list = card && card.querySelector('[data-p9-comment-list]');
    if (!list) return Promise.resolve();
    list.innerHTML = '<div class="fx9-empty">Loading comments…</div>';
    return rpc('frnxup_memberships_content_comments', { p_content_id: contentId }).then(function (data) {
      var rows = data.comments || [];
      if (!rows.length) { list.innerHTML = '<div class="fx9-no-comments">No comments yet. Start a friendly conversation.</div>'; return; }
      list.innerHTML = rows.map(function (c) {
        return '<article class="fx9-inline-comment"><b>' + esc(c.author_name || 'Member') + '</b>' + (c.is_member ? '<span class="fx9-member-badge">PAID MEMBER</span>' : '') + '<small>' + esc(dateLabel(c.created_at)) + '</small><p>' + esc(c.body) + '</p></article>';
      }).join('');
    }).catch(function (error) { list.innerHTML = '<div class="fx9-empty">' + esc(error.message || 'Comments could not be loaded.') + '</div>'; });
  }
  function handleMemberFeedClick(event) {
    var like = event.target.closest('[data-p9-like]');
    if (like) { event.preventDefault(); toggleMemberFeedAction('like', like.getAttribute('data-p9-like'), like); return; }
    var save = event.target.closest('[data-p9-save]');
    if (save) { event.preventDefault(); toggleMemberFeedAction('save', save.getAttribute('data-p9-save'), save); return; }
    var comment = event.target.closest('[data-p9-comment]');
    if (comment) {
      event.preventDefault(); var card = comment.closest('[data-p9-content-id]'), panel = card && card.querySelector('[data-p9-comment-panel]');
      if (!panel) return;
      panel.hidden = !panel.hidden;
      if (!panel.hidden && panel.getAttribute('data-loaded') !== '1') loadCardComments(comment.getAttribute('data-p9-comment')).then(function () { panel.setAttribute('data-loaded', '1'); });
      return;
    }
    var share = event.target.closest('[data-p9-share]');
    if (share) { event.preventDefault(); shareMemberContent(share.getAttribute('data-p9-share'), share); }
  }
  function handleMemberFeedSubmit(event) {
    var form = event.target;
    if (!form || !form.getAttribute || !form.getAttribute('data-p9-inline-form')) return;
    event.preventDefault();
    var contentId = form.getAttribute('data-p9-inline-form'), input = form.querySelector('[data-p9-comment-body]'), button = form.querySelector('[data-p9-comment-submit]');
    var body = input ? input.value.trim() : ''; if (!body) return;
    if (button) button.disabled = true;
    rpc('frnxup_memberships_comment_content', { p_content_id: contentId, p_body: body }).then(function () {
      if (input) input.value = '';
      return loadCardComments(contentId);
    }).then(function () {
      return refreshMemberActionCounts(contentId).catch(function () {});
    }).then(function () { memberToast('Your comment was posted.'); })
      .catch(function (error) { msg(error.message || 'Your comment could not be posted.', 'error'); })
      .then(function () { if (button) button.disabled = false; });
  }
  function copyMemberLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(url);
    var field = document.createElement('textarea'); field.value = url; field.setAttribute('readonly', 'readonly');
    field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select();
    var copied = false; try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    document.body.removeChild(field);
    return copied ? Promise.resolve() : Promise.reject(new Error('Copy is unavailable in this browser.'));
  }
  function shareMemberContent(contentId, button) {
    if (!memberActionsReady) { msg('Apply the Subscriber Feed Engagement SQL migration to enable sharing.', 'error'); return; }
    var url = location.origin + '/Pages/monetization-subscriber-feed.html?page_id=' + encodeURIComponent(pageId) + '#p9-content-' + encodeURIComponent(contentId);
    if (button) button.disabled = true;
    var sharePromise;
    if (navigator.share) {
      sharePromise = navigator.share({ title: memberPageName + ' · Frnxup', text: 'Exclusive subscriber content on Frnxup', url: url }).then(function () { return true; }).catch(function (error) {
        if (error && error.name === 'AbortError') return false;
        return copyMemberLink(url).then(function () { memberToast('Subscriber link copied. Only active members can open it.'); return true; });
      });
    } else {
      sharePromise = copyMemberLink(url).then(function () { memberToast('Subscriber link copied. Only active members can open it.'); return true; });
    }
    sharePromise.then(function (shared) {
      if (!shared) return null;
      return rpc('frnxup_memberships_record_content_share', { p_content_id: contentId }).then(function (result) {
        var stats = memberActionCounts[contentId] || {}; stats.shares = Number(result.shares_count || (stats.shares || 0) + 1); memberActionCounts[contentId] = stats; updateMemberActionBar(contentId);
      });
    }).catch(function (error) { msg(error.message || 'The subscriber post could not be shared.', 'error'); })
      .then(function () { if (button) button.disabled = false; });
  }
  function renderComments(rows) {
    var host = $('#p9-comments');
    if (!rows.length) { host.innerHTML = '<div class="fx9-empty">No comments yet. Start a constructive conversation.</div>'; return; }
    host.innerHTML = rows.map(function (c) {
      return '<article class="fx9-comment"><b>' + esc(c.author_name || 'Member') + '</b>' + (c.is_member ? '<span class="fx9-member-badge">PAID MEMBER</span>' : '') + '<span class="fx9-meta"> · ' + esc(dateLabel(c.created_at)) + '</span><p>' + esc(c.body) + '</p></article>';
    }).join('');
  }
  function loadComments(id) {
    selectedContentId = id;
    $('#p9-comments').innerHTML = '<p class="fx9-empty">Loading discussion…</p>';
    return rpc('frnxup_memberships_content_comments', { p_content_id: id }).then(function (data) { renderComments(data.comments || []); });
  }
  function initCommunity() {
    var select = $('#p9-discussion-select'), target = queryParam('content_id');
    if (!feed.length) { select.innerHTML = '<option value="">No published posts yet</option>'; $('#p9-comment-form').hidden = true; }
    else {
      select.innerHTML = feed.map(function (item) { return '<option value="' + esc(item.id) + '">' + esc(item.title) + '</option>'; }).join('');
      var found = false; feed.forEach(function (item) { if (item.id === target) found = true; });
      select.value = found ? target : feed[0].id;
      select.addEventListener('change', function () { showDiscussion(select.value); });
      showDiscussion(select.value);
    }
    $('#p9-comment-form').addEventListener('submit', submitComment);
    return rpc('frnxup_memberships_member_live_sessions', { p_page_id: pageId }).then(function (data) { renderMemberSessions(data.sessions || []); });
  }
  function showDiscussion(id) {
    var item = null; feed.forEach(function (row) { if (row.id === id) item = row; }); if (!item) return;
    $('#p9-selected-content').textContent = item.title + '\n\n' + item.body;
    $('#p9-comment-form').hidden = item.allow_comments === false;
    return loadComments(id).catch(function (e) { $('#p9-comments').innerHTML = '<div class="fx9-empty">' + esc(e.message || 'Could not load this discussion.') + '</div>'; });
  }
  function submitComment(event) {
    event.preventDefault(); var body = $('#p9-comment-body').value.trim();
    if (!selectedContentId || !body) return;
    $('#p9-comment-submit').disabled = true;
    rpc('frnxup_memberships_comment_content', { p_content_id: selectedContentId, p_body: body })
      .then(function () { $('#p9-comment-body').value = ''; return loadComments(selectedContentId); })
      .then(function () { msg('Your comment was posted.', 'success'); })
      .catch(function (e) { msg(e.message || 'Your comment could not be posted.', 'error'); })
      .then(function () { $('#p9-comment-submit').disabled = false; });
  }
  function renderMemberSessions(rows) {
    var host = $('#p9-member-sessions');
    if (!rows.length) { host.innerHTML = '<div class="fx9-empty">There are no upcoming or live subscriber sessions at the moment.</div>'; return; }
    host.innerHTML = rows.map(function (s) {
      var join = s.status === 'live' && s.join_url ? '<a class="fx9-button" href="' + esc(s.join_url) + '" target="_blank" rel="noopener noreferrer">Join live session</a>' : '';
      return '<article class="fx9-item"><div class="fx9-item-top"><div><h3>' + esc(s.title) + '</h3><span class="fx9-meta">' + esc(dateLabel(s.starts_at)) + '</span></div><span class="fx9-status ' + esc(s.status) + '">' + esc(s.status) + '</span></div><p>' + esc(s.description || '') + '</p>' + join + '</article>';
    }).join('');
  }
  if (view === 'creator') {
    document.addEventListener('DOMContentLoaded', initCreator);
  } else if (view === 'feed' || view === 'community') {
    document.addEventListener('DOMContentLoaded', memberInit);
  }
})();
