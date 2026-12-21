/* Full-size Frnxup profile/cover photo viewer with feed-style likes, comment threads, sharing and bookmarks. */
(function () {
  'use strict';
  if (window.FXProfileMedia) return;

  var state = { profile: null, media: {}, current: null, viewer: null, channel: null, canSeePresence: false, replyTo: null };
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); };
  var toast = function (message) { if (window.FX && FX.toast) FX.toast(message); };

  function getKindLabel(kind) {
    return kind === 'cover' ? 'Cover photo' : kind === 'avatar_secondary' ? 'Second profile photo' : 'Profile photo';
  }

  function ensureViewer() {
    if (state.viewer) return state.viewer;
    var shell = document.createElement('div');
    shell.className = 'fx-profile-photo-viewer';
    shell.id = 'fx-profile-photo-viewer';
    shell.setAttribute('aria-hidden', 'true');
    shell.innerHTML = '<div class="fx-profile-photo-dialog" role="dialog" aria-modal="true" aria-label="Profile photo viewer">' +
      '<header class="fx-profile-photo-header"><div class="fx-photo-owner-avatar" id="fx-photo-owner-avatar">F</div><div class="fx-photo-owner-copy"><strong id="fx-photo-owner"></strong><small id="fx-photo-kind"></small></div><button type="button" data-fx-photo-close aria-label="Close photo viewer">×</button></header>' +
      '<div class="fx-profile-photo-stage"><img id="fx-photo-full" alt="Full profile media"><div class="fx-photo-stage-label" id="fx-photo-stage-label"></div></div>' +
      '<div class="fx-profile-photo-actions" role="group" aria-label="Photo actions">' +
      '<button type="button" data-fx-photo-action="like" aria-pressed="false"><span class="fx-photo-action-icon">♥</span><span>Like</span><b id="fx-photo-like-count">0</b></button>' +
      '<button type="button" data-fx-photo-action="comments"><span class="fx-photo-action-icon">▤</span><span>Comment</span><b id="fx-photo-comment-count-short">0</b></button>' +
      '<button type="button" data-fx-photo-action="share"><span class="fx-photo-action-icon">↗</span><span>Share</span><b id="fx-photo-share-count">0</b></button>' +
      '<button type="button" data-fx-photo-action="save" aria-pressed="false"><span class="fx-photo-action-icon">🔖</span><span>Save</span></button>' +
      '</div>' +
      '<section class="fx-profile-photo-comments"><div class="fx-photo-comments-head"><strong>Comments</strong><small id="fx-photo-comment-count">0 comments</small></div>' +
      '<div class="fx-photo-comment-list" id="fx-photo-comment-list"></div>' +
      '<div class="fx-photo-reply-context" id="fx-photo-reply-context" hidden><span id="fx-photo-reply-label"></span><button type="button" data-fx-photo-cancel-reply aria-label="Cancel reply">×</button></div>' +
      '<form class="fx-photo-comment-form" id="fx-photo-comment-form"><div class="fx-photo-current-avatar" id="fx-photo-current-avatar">F</div><input type="text" id="fx-photo-comment-input" maxlength="2000" placeholder="Write a comment…" aria-label="Write a comment"><button type="submit" aria-label="Post comment">➤</button></form>' +
      '<p class="fx-photo-comment-note" id="fx-photo-comment-note" aria-live="polite"></p></section>' +
      '</div>';
    document.body.appendChild(shell);
    state.viewer = shell;
    shell.addEventListener('click', function (event) {
      if (event.target === shell || event.target.closest('[data-fx-photo-close]')) closeViewer();
      var action = event.target.closest('[data-fx-photo-action]');
      if (action) runAction(action.getAttribute('data-fx-photo-action'));
      var commentAction = event.target.closest('[data-fx-photo-comment-action]');
      if (commentAction) runCommentAction(commentAction.getAttribute('data-fx-photo-comment-action'), commentAction.getAttribute('data-comment-id'));
      var cancelReply = event.target.closest('[data-fx-photo-cancel-reply]');
      if (cancelReply) clearReplyContext();
    });
    $('#fx-photo-comment-form', shell).addEventListener('submit', submitComment);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.viewer && state.viewer.classList.contains('is-open')) closeViewer();
    });
    return shell;
  }

  function getCurrentMedia() {
    if (!state.profile || !state.current) return null;
    return { profileId: state.profile.id, kind: state.current.kind, path: state.current.path, url: state.current.url };
  }

  function closeViewer() {
    if (!state.viewer) return;
    state.viewer.classList.remove('is-open');
    state.viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fx-profile-photo-open');
    state.current = null;
    state.replyTo = null;
  }

  function setActionAvailability() {
    var signedIn = !!(window.FX && FX.user);
    var like = $('[data-fx-photo-action="like"]', state.viewer);
    var save = $('[data-fx-photo-action="save"]', state.viewer);
    var comment = $('#fx-photo-comment-input', state.viewer);
    var send = $('#fx-photo-comment-form button', state.viewer);
    if (like) like.disabled = !signedIn;
    if (save) save.disabled = !signedIn;
    if (comment) comment.disabled = !signedIn;
    if (send) send.disabled = !signedIn;
    $('#fx-photo-comment-note', state.viewer).textContent = signedIn ? '' : 'Sign in to like, save or comment on this photo.';
    if (signedIn && FX.profile) {
      var currentName = FX.profile.display_name || FX.profile.username || 'F';
      $('#fx-photo-current-avatar', state.viewer).textContent = currentName.charAt(0).toUpperCase();
      var avatar = FX.profile.avatar_path;
      if (avatar) FX.mediaUrl(avatar).then(function (url) {
        if (url) $('#fx-photo-current-avatar', state.viewer).innerHTML = '<img src="' + esc(url) + '" alt="Your profile photo">';
      });
    }
  }

  async function openViewer(kind) {
    var item = state.media[kind];
    if (!item || !item.path || !item.url) return;
    var shell = ensureViewer();
    state.current = { kind: kind, path: item.path, url: item.url };
    $('#fx-photo-owner', shell).textContent = state.profile.display_name || state.profile.username || 'Frnxup member';
    $('#fx-photo-owner-avatar', shell).textContent = (state.profile.display_name || state.profile.username || 'F').charAt(0).toUpperCase();
    if (state.profile.avatar_path) FX.mediaUrl(state.profile.avatar_path).then(function (url) { if (url) $('#fx-photo-owner-avatar', shell).innerHTML = '<img src="' + esc(url) + '" alt="">'; });
    state.replyTo = null;
    clearReplyContext();
    $('#fx-photo-kind', shell).textContent = getKindLabel(kind);
    $('#fx-photo-stage-label', shell).textContent = getKindLabel(kind);
    $('#fx-photo-full', shell).src = item.url;
    $('#fx-photo-full', shell).alt = getKindLabel(kind) + ' of ' + (state.profile.display_name || state.profile.username || 'Frnxup member');
    shell.classList.add('is-open');
    shell.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fx-profile-photo-open');
    setActionAvailability();
    await refreshInteractions();
    window.setTimeout(function () { var close = $('[data-fx-photo-close]', shell); if (close) close.focus(); }, 20);
  }

  async function refreshInteractions() {
    var current = getCurrentMedia();
    if (!current || !window.FX || !FX.client) return;
    try {
      var likeResult = await FX.client.from('frnxup_profile_media_likes').select('user_id', { count: 'exact', head: true }).eq('profile_id', current.profileId).eq('media_kind', current.kind);
      if (likeResult.error) throw likeResult.error;
      var likes = likeResult.count || 0;
      var liked = false;
      var saved = false;
      if (FX.user) {
        var mine = await FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle();
        if (!mine.error) liked = !!mine.data;
        var savedResult = await FX.client.from('frnxup_profile_media_saves').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle();
        if (!savedResult.error) saved = !!savedResult.data;
      }
      var summaryResult = await FX.client.rpc('frnxup_profile_media_summary', { p_profile_id: current.profileId, p_media_kind: current.kind });
      if (summaryResult.error) throw summaryResult.error;
      var summary = summaryResult.data && summaryResult.data[0] ? summaryResult.data[0] : {};
      $('#fx-photo-like-count', state.viewer).textContent = String(summary.likes_count == null ? likes : summary.likes_count);
      $('#fx-photo-share-count', state.viewer).textContent = String(summary.shares_count || 0);
      $('[data-fx-photo-action="like"]', state.viewer).classList.toggle('is-liked', liked);
      $('[data-fx-photo-action="like"]', state.viewer).setAttribute('aria-pressed', liked ? 'true' : 'false');
      $('[data-fx-photo-action="save"]', state.viewer).classList.toggle('is-saved', saved);
      $('[data-fx-photo-action="save"]', state.viewer).setAttribute('aria-pressed', saved ? 'true' : 'false');
      $('[data-fx-photo-action="save"] span:nth-child(2)', state.viewer).textContent = saved ? 'Saved' : 'Save';
    } catch (error) {
      $('#fx-photo-like-count', state.viewer).textContent = '—';
      $('#fx-photo-comment-note', state.viewer).textContent = 'Photo interactions are not ready yet. Apply the Frnxup profile-media interaction migration.';
    }
    await loadComments(current);
  }

  function relativeTime(value) {
    if (FX.relative) return FX.relative(value);
    var date = new Date(value), seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (!isFinite(seconds)) return '';
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return Math.floor(seconds / 60) + 'm';
    if (seconds < 86400) return Math.floor(seconds / 3600) + 'h';
    return Math.floor(seconds / 86400) + 'd';
  }

  async function loadComments(current) {
    var host = $('#fx-photo-comment-list', state.viewer);
    host.innerHTML = '<p class="fx-photo-comment-empty">Loading comments…</p>';
    try {
      var result = await FX.client.from('frnxup_profile_media_comments').select('id,user_id,body,created_at,parent_id', { count: 'exact' }).eq('profile_id', current.profileId).eq('media_kind', current.kind).order('created_at', { ascending: true }).limit(120);
      if (result.error) throw result.error;
      var rows = result.data || [];
      var count = result.count == null ? rows.length : result.count;
      $('#fx-photo-comment-count', state.viewer).textContent = count + (count === 1 ? ' comment' : ' comments');
      $('#fx-photo-comment-count-short', state.viewer).textContent = String(count);
      if (!rows.length) { host.innerHTML = '<p class="fx-photo-comment-empty">No comments yet. Start the conversation.</p>'; return; }
      var ids = [], commentIds = [];
      rows.forEach(function (row) { if (ids.indexOf(row.user_id) < 0) ids.push(row.user_id); commentIds.push(row.id); });
      var members = {};
      if (ids.length) {
        var membersResult = await FX.client.from('profiles').select('id,display_name,username,avatar_path').in('id', ids);
        if (!membersResult.error) (membersResult.data || []).forEach(function (member) { members[member.id] = member; });
      }
      var avatarUrls = {};
      await Promise.all(Object.keys(members).map(async function (id) {
        if (members[id].avatar_path) avatarUrls[id] = await FX.mediaUrl(members[id].avatar_path);
      }));
      var likesResult = await FX.client.from('frnxup_profile_media_comment_likes').select('comment_id,user_id').in('comment_id', commentIds);
      if (likesResult.error) throw likesResult.error;
      var likeCounts = {}, likedByMe = {};
      (likesResult.data || []).forEach(function (item) {
        likeCounts[item.comment_id] = (likeCounts[item.comment_id] || 0) + 1;
        if (FX.user && item.user_id === FX.user.id) likedByMe[item.comment_id] = true;
      });
      var children = {};
      rows.forEach(function (row) { if (row.parent_id) (children[row.parent_id] = children[row.parent_id] || []).push(row); });
      var rowMap = {};
      rows.forEach(function (row) { rowMap[row.id] = row; });
      function renderRow(row, depth) {
        var member = members[row.user_id] || {};
        var name = member.display_name || member.username || 'Frnxup member';
        var avatar = avatarUrls[row.user_id] ? '<img src="' + esc(avatarUrls[row.user_id]) + '" alt="">' : esc(name.charAt(0).toUpperCase());
        var liked = !!likedByMe[row.id];
        var nested = (children[row.id] || []).map(function (child) { return renderRow(child, Math.min(depth + 1, 2)); }).join('');
        return '<article class="fx-photo-comment' + (depth ? ' is-reply' : '') + '" data-photo-comment="' + esc(row.id) + '">' +
          '<div class="fx-photo-comment-row"><div class="fx-photo-comment-avatar">' + avatar + '</div><div class="fx-photo-comment-content">' +
          '<div class="fx-photo-comment-bubble"><b>' + esc(name) + '</b><p>' + esc(row.body) + '</p></div>' +
          '<div class="fx-photo-comment-meta"><time>' + esc(relativeTime(row.created_at)) + '</time><button type="button" data-fx-photo-comment-action="like" data-comment-id="' + esc(row.id) + '" class="' + (liked ? 'is-liked' : '') + '" aria-pressed="' + (liked ? 'true' : 'false') + '">Like <b>' + String(likeCounts[row.id] || 0) + '</b></button><button type="button" data-fx-photo-comment-action="reply" data-comment-id="' + esc(row.id) + '">Reply</button></div>' +
          '</div></div>' + (nested ? '<div class="fx-photo-comment-replies">' + nested + '</div>' : '') + '</article>';
      }
      host.innerHTML = rows.filter(function (row) { return !row.parent_id; }).reverse().map(function (row) { return renderRow(row, 0); }).join('');
    } catch (error) {
      host.innerHTML = '<p class="fx-photo-comment-empty">Comments are unavailable. Apply the Frnxup profile-media interaction migration and try again.</p>';
    }
  }

  function clearReplyContext() {
    state.replyTo = null;
    if (!state.viewer) return;
    $('#fx-photo-reply-context', state.viewer).hidden = true;
    $('#fx-photo-comment-input', state.viewer).placeholder = 'Write a comment…';
  }

  async function runCommentAction(action, commentId) {
    if (!FX.user) { toast('Please sign in to interact with comments.'); return; }
    if (!commentId) return;
    if (action === 'reply') {
      state.replyTo = commentId;
      var article = $('[data-photo-comment="' + CSS.escape(commentId) + '"]', state.viewer);
      var nameNode = article && $('.fx-photo-comment-bubble b', article);
      $('#fx-photo-reply-label', state.viewer).textContent = 'Replying to ' + (nameNode ? nameNode.textContent : 'comment');
      $('#fx-photo-reply-context', state.viewer).hidden = false;
      $('#fx-photo-comment-input', state.viewer).placeholder = 'Write a reply…';
      $('#fx-photo-comment-input', state.viewer).focus();
      return;
    }
    if (action === 'like') {
      var button = $('[data-fx-photo-comment-action="like"][data-comment-id="' + CSS.escape(commentId) + '"]', state.viewer);
      if (button) button.disabled = true;
      try {
        var own = await FX.client.from('frnxup_profile_media_comment_likes').select('comment_id').eq('comment_id', commentId).eq('user_id', FX.user.id).maybeSingle();
        if (own.error) throw own.error;
        var result = own.data
          ? await FX.client.from('frnxup_profile_media_comment_likes').delete().eq('comment_id', commentId).eq('user_id', FX.user.id)
          : await FX.client.from('frnxup_profile_media_comment_likes').insert({ comment_id: commentId, user_id: FX.user.id });
        if (result.error) throw result.error;
        await loadComments(getCurrentMedia());
      } catch (error) { toast(error.message || 'The comment reaction could not be saved.'); }
      finally { if (button) button.disabled = false; }
    }
  }

  async function submitComment(event) {
    event.preventDefault();
    var current = getCurrentMedia();
    var input = $('#fx-photo-comment-input', state.viewer);
    var body = String(input.value || '').trim();
    if (!current || !body) return;
    if (!FX.user) { toast('Please sign in to comment.'); return; }
    var submit = $('#fx-photo-comment-form button', state.viewer);
    submit.disabled = true;
    try {
      var result = await FX.client.from('frnxup_profile_media_comments').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id, body: body, parent_id: state.replyTo || null });
      if (result.error) throw result.error;
      input.value = '';
      clearReplyContext();
      $('#fx-photo-comment-note', state.viewer).textContent = 'Comment added.';
      await loadComments(current);
    } catch (error) {
      $('#fx-photo-comment-note', state.viewer).textContent = error.message || 'Your comment could not be saved. Apply the Frnxup profile-media interaction migration.';
    } finally { submit.disabled = false; }
  }

  async function logMediaShare(current) {
    if (!FX.user) return;
    var result = await FX.client.from('frnxup_profile_media_shares').upsert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id }, { onConflict: 'profile_id,media_kind,user_id', ignoreDuplicates: true });
    if (result.error) throw result.error;
    var summary = await FX.client.rpc('frnxup_profile_media_summary', { p_profile_id: current.profileId, p_media_kind: current.kind });
    if (!summary.error && summary.data && summary.data[0]) $('#fx-photo-share-count', state.viewer).textContent = String(summary.data[0].shares_count || 0);
  }

  async function runAction(action) {
    var current = getCurrentMedia();
    if (!current) return;
    if (action === 'comments') { $('#fx-photo-comment-input', state.viewer).focus(); return; }
    if (action === 'like') {
      if (!FX.user) { toast('Please sign in to like this photo.'); return; }
      var button = $('[data-fx-photo-action="like"]', state.viewer);
      button.disabled = true;
      try {
        var currentLike = await FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle();
        if (currentLike.error) throw currentLike.error;
        var result = currentLike.data
          ? await FX.client.from('frnxup_profile_media_likes').delete().eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id)
          : await FX.client.from('frnxup_profile_media_likes').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id });
        if (result.error) throw result.error;
        await refreshInteractions();
      } catch (error) { toast(error.message || 'The reaction could not be saved.'); }
      finally { button.disabled = false; }
      return;
    }
    if (action === 'save') {
      if (!FX.user) { toast('Please sign in to save this photo.'); return; }
      var saveButton = $('[data-fx-photo-action="save"]', state.viewer);
      saveButton.disabled = true;
      try {
        var currentSave = await FX.client.from('frnxup_profile_media_saves').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle();
        if (currentSave.error) throw currentSave.error;
        var savedResult = currentSave.data
          ? await FX.client.from('frnxup_profile_media_saves').delete().eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id)
          : await FX.client.from('frnxup_profile_media_saves').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id });
        if (savedResult.error) throw savedResult.error;
        var isSaved = !currentSave.data;
        saveButton.classList.toggle('is-saved', isSaved);
        saveButton.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
        $('span:nth-child(2)', saveButton).textContent = isSaved ? 'Saved' : 'Save';
        toast(isSaved ? 'Photo saved.' : 'Photo removed from your saved items.');
      } catch (error) { toast(error.message || 'This photo could not be saved.'); }
      finally { saveButton.disabled = false; }
      return;
    }
    if (action === 'share') {
      var profileUrl = new URL('/Dashboard/profile.html?id=' + encodeURIComponent(current.profileId), location.origin);
      profileUrl.searchParams.set('media', current.kind);
      var profileUrlText = profileUrl.toString();
      var shareData = { title: getKindLabel(current.kind) + ' · Frnxup', text: 'View this photo on Frnxup.', url: profileUrlText };
      var shared = false;
      if (navigator.share) {
        try { await navigator.share(shareData); shared = true; }
        catch (error) { if (error.name !== 'AbortError') toast('Sharing is unavailable on this device.'); }
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        try { await navigator.clipboard.writeText(profileUrlText); shared = true; toast('Photo link copied.'); }
        catch (error) { toast('Could not copy the photo link.'); }
      } else {
        var field = document.createElement('textarea'); field.value = profileUrlText; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select();
        shared = document.execCommand('copy'); field.remove();
        if (shared) toast('Photo link copied.'); else toast('Sharing is unavailable in this browser.');
      }
      if (shared && FX.user) { try { await logMediaShare(current); } catch (error) { /* Sharing still succeeds if analytics are unavailable. */ } }
    }
  }

  function addSecondarySlot(primary, path, name, mode) {
    if (!primary || !path) return null;
    var parent = primary.parentNode;
    var secondary = $('#fx-secondary-profile-avatar', parent);
    if (!secondary) {
      secondary = document.createElement('button');
      secondary.type = 'button';
      secondary.id = 'fx-secondary-profile-avatar';
      secondary.className = mode === 'dashboard' ? 'avatar fx-avatar-secondary' : 'avatar lg fx-public-avatar-secondary';
      secondary.setAttribute('data-fx-profile-media', 'avatar_secondary');
      secondary.setAttribute('aria-label', 'Open second profile photo');
      if (mode === 'dashboard') parent.insertBefore(secondary, primary.nextSibling);
      else {
        var wrap = primary.parentNode;
        if (!wrap.classList.contains('fx-public-avatar-pair')) {
          var pair = document.createElement('div');
          pair.className = 'fx-public-avatar-pair';
          wrap.insertBefore(pair, primary);
          pair.appendChild(primary);
          wrap = pair;
        }
        wrap.appendChild(secondary);
      }
    }
    secondary.innerHTML = '';
    return FX.mediaUrl(path).then(function (url) {
      if (url) secondary.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(name || 'Second profile photo') + '">';
      secondary.hidden = !url;
      return url;
    });
  }

  async function renderMedia(profile) {
    state.profile = profile;
    state.media = {};
    var mediaDefs = [
      ['avatar', profile.avatar_path],
      ['avatar_secondary', profile.avatar_secondary_path],
      ['cover', profile.cover_path]
    ];
    var urlTasks = mediaDefs.map(function (pair) { return pair[1] ? FX.mediaUrl(pair[1]) : Promise.resolve(''); });
    var urls = await Promise.all(urlTasks);
    mediaDefs.forEach(function (pair, index) { if (pair[1] && urls[index]) state.media[pair[0]] = { path: pair[1], url: urls[index] }; });

    var primaryDashboard = $('#dash-avatar');
    var primaryPublic = $('#profile-avatar');
    var primary = primaryDashboard || primaryPublic;
    var isDashboard = !!primaryDashboard;
    if (primary && state.media.avatar) {
      primary.setAttribute('data-fx-profile-media', 'avatar');
      primary.setAttribute('role', 'button');
      primary.setAttribute('tabindex', '0');
      primary.setAttribute('aria-label', 'Open full profile photo');
      primary.innerHTML = '<img src="' + esc(state.media.avatar.url) + '" alt="' + esc(profile.display_name || profile.username || 'Profile photo') + '">';
    }
    if (primary && !isDashboard) {
      var publicParent = primary.parentNode;
      if (!publicParent.classList.contains('fx-public-avatar-pair')) {
        var publicPair = document.createElement('div');
        publicPair.className = 'fx-public-avatar-pair';
        publicParent.insertBefore(publicPair, primary);
        publicPair.appendChild(primary);
      }
      primary.style.marginTop = '0';
    }
    if (primary && state.media.avatar_secondary) await addSecondarySlot(primary, profile.avatar_secondary_path, profile.display_name || profile.username, isDashboard ? 'dashboard' : 'public');

    var cover = $('#fx-cover') || $('#cover');
    if (cover && state.media.cover) {
      cover.setAttribute('data-fx-profile-media', 'cover');
      cover.setAttribute('role', 'button');
      cover.setAttribute('tabindex', '0');
      cover.setAttribute('aria-label', 'Open full cover photo');
      if ($('#fx-cover')) cover.style.backgroundImage = 'url("' + state.media.cover.url + '")';
      else cover.style.background = 'center/cover no-repeat url("' + state.media.cover.url + '")';
    }
    if (isDashboard) addDashboardSecondUpload(primary);
    if (isDashboard) addPresenceDot(primary.parentNode, true);
    else if (primary) addPresenceDot(primary.parentNode.querySelector('.fx-public-avatar-pair') || primary.parentNode, false);
    bindMediaTriggers();
    await updatePresenceVisibility();
  }

  function addPresenceDot(host, dashboard) {
    if (!host) return;
    var dot = dashboard ? $('#fx-dashboard-profile-presence') : $('#fx-public-profile-presence');
    if (!dot) {
      dot = document.createElement('span');
      dot.id = dashboard ? 'fx-dashboard-profile-presence' : 'fx-public-profile-presence';
      dot.className = 'fx-profile-presence is-offline';
      dot.setAttribute('aria-label', 'Offline');
      host.appendChild(dot);
    }
    return dot;
  }

  function addDashboardSecondUpload(primary) {
    var holder = $('.fx-avatar-holder');
    if (!holder || $('#fx-add-second-avatar')) return;
    var input = $('#fx-avatar-secondary-file');
    if (!input) {
      input = document.createElement('input');
      input.type = 'file'; input.id = 'fx-avatar-secondary-file'; input.accept = 'image/*'; input.hidden = true;
      holder.appendChild(input);
    }
    var button = document.createElement('button');
    button.type = 'button'; button.id = 'fx-add-second-avatar'; button.className = 'fx-add-second-avatar';
    button.title = state.profile.avatar_secondary_path ? 'Change second profile photo' : 'Add a second profile photo';
    button.setAttribute('aria-label', button.title); button.textContent = '＋';
    holder.appendChild(button);
    button.addEventListener('click', function () { input.click(); });
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) return;
      uploadSecondaryAvatar(file, button, input);
    });
  }

  async function uploadSecondaryAvatar(file, button, input) {
    if (!file.type || file.type.indexOf('image/') !== 0) { toast('Choose an image file for your second profile photo.'); return; }
    button.disabled = true;
    button.textContent = '…';
    var oldPath = state.profile.avatar_secondary_path;
    var uploadedPath = null;
    try {
      var path = await FX.upload(file, 'avatars');
      uploadedPath = path;
      var result = await FX.client.from('profiles').update({ avatar_secondary_path: path }).eq('id', FX.user.id);
      if (result.error) throw result.error;
      state.profile.avatar_secondary_path = path;
      if (FX.profile) FX.profile.avatar_secondary_path = path;
      var primary = $('#dash-avatar');
      await addSecondarySlot(primary, path, state.profile.display_name || state.profile.username, 'dashboard');
      state.media.avatar_secondary = { path: path, url: await FX.mediaUrl(path) };
      button.title = 'Change second profile photo'; button.setAttribute('aria-label', button.title);
      toast('Second profile photo updated.');
      if (oldPath && oldPath !== path) FX.client.storage.from('frnxup-media').remove([oldPath]).catch(function () {});
    } catch (error) {
      if (uploadedPath) FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () {});
      toast(error.message || 'The second profile photo could not be saved. Apply the Frnxup profile-media migration.');
    } finally { button.disabled = false; button.textContent = '＋'; input.value = ''; }
  }

  function bindMediaTriggers() {
    if (document.__fxProfileMediaBound) return;
    document.__fxProfileMediaBound = true;
    document.addEventListener('click', function (event) {
      var target = event.target.closest('[data-fx-profile-media]');
      if (!target || event.target.closest('.fx-cover-change')) return;
      event.preventDefault();
      openViewer(target.getAttribute('data-fx-profile-media'));
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var target = event.target.closest('[data-fx-profile-media]');
      if (!target) return;
      event.preventDefault();
      openViewer(target.getAttribute('data-fx-profile-media'));
    });
  }

  function presenceHas(userId) {
    var channel = FX && FX._presenceChannel;
    if (!channel || !userId || typeof channel.presenceState !== 'function') return false;
    var snapshot = channel.presenceState() || {};
    var found = false;
    Object.keys(snapshot).forEach(function (key) {
      (snapshot[key] || []).forEach(function (entry) { if (entry && entry.user_id === userId) found = true; });
    });
    return found;
  }

  function setDot(dot, visible, online) {
    if (!dot) return;
    dot.hidden = !visible;
    dot.className = 'fx-profile-presence ' + (online ? 'is-online' : 'is-offline');
    dot.setAttribute('aria-label', online ? 'Online' : 'Offline');
    dot.setAttribute('title', online ? 'Online' : 'Offline');
  }

  async function updatePresenceVisibility() {
    var profile = state.profile;
    if (!profile) return;
    var visibility = profile.online_visibility || 'friends';
    // Presence is exchanged among signed-in Frnxup members only. Never label an
    // anonymous visitor as an offline viewer or expose a friends-only status.
    var allowed = !!FX.user && visibility !== 'nobody';
    if (allowed && visibility === 'friends' && FX.user.id !== profile.id) {
      var friend = await FX.client.rpc('are_friends', { a: FX.user.id, b: profile.id });
      allowed = !friend.error && !!friend.data;
    }
    state.canSeePresence = allowed;
    var online = allowed && presenceHas(profile.id);
    setDot($('#fx-dashboard-profile-presence'), allowed, online);
    setDot($('#fx-public-profile-presence'), allowed, online);
    var topDot = $('.fx-online-dot');
    if (topDot && FX.user && FX.user.id === profile.id) {
      topDot.hidden = !allowed;
      topDot.classList.toggle('is-online', online);
      topDot.classList.toggle('is-offline', !online);
      topDot.setAttribute('aria-label', online ? 'Online' : 'Offline');
    }
  }

  async function loadProfileForPage() {
    var isDashboard = !!$('#dash-avatar');
    var id = isDashboard ? (FX.user && FX.user.id) : (new URLSearchParams(location.search).get('id') || (FX.user && FX.user.id));
    if (!id) return null;
    // online_visibility is intentionally not granted to anonymous visitors.
    // Keep public-profile photo viewing available without exposing that setting.
    var fields = 'id,username,display_name,avatar_path,avatar_secondary_path,cover_path';
    if (FX.user) fields += ',online_visibility';
    var query = await FX.client.from('profiles').select(fields).eq('id', id).maybeSingle();
    if (query.error && String(query.error.message || '').toLowerCase().indexOf('avatar_secondary_path') >= 0) {
      var fallbackFields = 'id,username,display_name,avatar_path,cover_path';
      if (FX.user) fallbackFields += ',online_visibility';
      query = await FX.client.from('profiles').select(fallbackFields).eq('id', id).maybeSingle();
    }
    if (query.error || !query.data) return null;
    return query.data;
  }

  async function start() {
    if (!window.FX || !FX.client) return;
    await FX.loadUser();
    var profile = await loadProfileForPage();
    if (!profile) return;
    await renderMedia(profile);
    if (FX.user && FX.startPresence) FX.startPresence();
    document.addEventListener('frnxup:presence-sync', updatePresenceVisibility);
    window.setTimeout(updatePresenceVisibility, 500);
    window.setTimeout(updatePresenceVisibility, 1800);
    var requestedMedia = new URLSearchParams(location.search).get('media');
    if (requestedMedia && state.media[requestedMedia]) window.setTimeout(function () { openViewer(requestedMedia); }, 120);
  }

  async function syncUploadedPath(kind, path) {
    if (!state.profile || !path) return;
    var mediaKind = kind === 'cover' ? 'cover' : 'avatar';
    var field = kind === 'cover' ? 'cover_path' : 'avatar_path';
    state.profile[field] = path;
    var url = await FX.mediaUrl(path);
    if (url) state.media[mediaKind] = { path: path, url: url };
  }

  window.FXProfileMedia = { open: openViewer, refreshPresence: updatePresenceVisibility, syncUploadedPath: syncUploadedPath };
  document.addEventListener('DOMContentLoaded', function () {
    start().catch(function (error) { if (window.console && console.warn) console.warn('Frnxup profile media did not initialize', error); });
  });
})();
