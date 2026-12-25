/* Frnxup Monetization Phase 9 — membership-gated content and community. ES5-compatible. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var view = document.body.getAttribute('data-phase9-view') || '';
  var page = null, pageId = '', dashboard = null, feed = [], selectedContentId = '', busy = false;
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
      feed = data.items || []; $('#p9-page-title').textContent = (data.page_name || 'Creator') + (view === 'feed' ? ' · Subscriber feed' : ' · Subscriber community');
      if ($('#p9-community-link')) $('#p9-community-link').href = '/Pages/monetization-subscriber-community.html?page_id=' + encodeURIComponent(pageId);
      if ($('#p9-membership-link')) $('#p9-membership-link').href = '/Pages/monetization-memberships.html?id=' + encodeURIComponent(pageId);
      if ($('#p9-back')) $('#p9-back').href = '/Pages/monetization-subscriber-feed.html?page_id=' + encodeURIComponent(pageId);
      msg(data.is_owner ? 'Creator preview: this feed is private to your Page and active paid members.' : 'Membership verified. You have access to this subscriber feed.', 'success');
      if (view === 'feed') renderMemberFeed(); else return initCommunity();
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
  function renderMemberFeed() {
    var host = $('#p9-feed-list');
    if (!feed.length) { host.innerHTML = '<div class="fx9-empty">There are no published exclusive posts yet. Check back for the creator’s next update.</div>'; return; }
    host.innerHTML = feed.map(function (item) {
      return '<article class="fx9-feed-card"><span class="fx9-status published">' + esc(item.content_type) + '</span><h2>' + esc(item.title) + '</h2><span class="fx9-meta">' + esc(item.author_name || 'Creator') + ' · ' + esc(dateLabel(item.published_at)) + '</span><p class="fx9-content-body">' + esc(item.body) + '</p>' + (item.media_url ? '<p><a href="' + esc(item.media_url) + '" target="_blank" rel="noopener noreferrer">Watch exclusive video</a></p>' : '') + '<div class="fx9-actions"><a class="fx9-button secondary" href="/Pages/monetization-subscriber-community.html?page_id=' + encodeURIComponent(pageId) + '&content_id=' + encodeURIComponent(item.id) + '">Discuss · ' + Number(item.comments_count || 0) + '</a></div></article>';
    }).join('');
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
