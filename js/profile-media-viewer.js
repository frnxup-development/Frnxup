/* Full-size Frnxup profile/cover photo viewer with likes, comments, sharing and download. */
(function () {
  'use strict';
  if (window.FXProfileMedia) return;

  var state = { profile: null, media: {}, current: null, viewer: null, channel: null, canSeePresence: false };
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
      '<header class="fx-profile-photo-header"><div><strong id="fx-photo-owner"></strong><small id="fx-photo-kind"></small></div><button type="button" data-fx-photo-close aria-label="Close photo viewer">×</button></header>' +
      '<div class="fx-profile-photo-stage"><img id="fx-photo-full" alt="Full profile media"><div class="fx-photo-stage-label" id="fx-photo-stage-label"></div></div>' +
      '<div class="fx-profile-photo-actions">' +
      '<button type="button" data-fx-photo-action="like">♥ <span>Like</span> <b id="fx-photo-like-count">0</b></button>' +
      '<button type="button" data-fx-photo-action="comments">◌ <span>Comment</span></button>' +
      '<button type="button" data-fx-photo-action="share">↗ <span>Share</span></button>' +
      '<button type="button" data-fx-photo-action="download">↓ <span>Save image</span></button>' +
      '</div>' +
      '<section class="fx-profile-photo-comments"><div class="fx-photo-comments-head"><strong>Comments</strong><small id="fx-photo-comment-count">0 comments</small></div>' +
      '<div class="fx-photo-comment-list" id="fx-photo-comment-list"></div>' +
      '<form class="fx-photo-comment-form" id="fx-photo-comment-form"><input type="text" id="fx-photo-comment-input" maxlength="2000" placeholder="Write a comment…" aria-label="Write a comment"><button type="submit">Send</button></form>' +
      '<p class="fx-photo-comment-note" id="fx-photo-comment-note" aria-live="polite"></p></section>' +
      '</div>';
    document.body.appendChild(shell);
    state.viewer = shell;
    shell.addEventListener('click', function (event) {
      if (event.target === shell || event.target.closest('[data-fx-photo-close]')) closeViewer();
      var action = event.target.closest('[data-fx-photo-action]');
      if (action) runAction(action.getAttribute('data-fx-photo-action'));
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
  }

  function setActionAvailability() {
    var signedIn = !!(window.FX && FX.user);
    var like = $('[data-fx-photo-action="like"]', state.viewer);
    var comment = $('#fx-photo-comment-input', state.viewer);
    var send = $('#fx-photo-comment-form button', state.viewer);
    if (like) like.disabled = !signedIn;
    if (comment) comment.disabled = !signedIn;
    if (send) send.disabled = !signedIn;
    $('#fx-photo-comment-note', state.viewer).textContent = signedIn ? '' : 'Sign in to like or comment on this photo.';
  }

  async function openViewer(kind) {
    var item = state.media[kind];
    if (!item || !item.path || !item.url) return;
    var shell = ensureViewer();
    state.current = { kind: kind, path: item.path, url: item.url };
    $('#fx-photo-owner', shell).textContent = state.profile.display_name || state.profile.username || 'Frnxup member';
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
    var likeCount = 0, liked = false;
    try {
      var countResult = await FX.client.from('frnxup_profile_media_likes').select('user_id', { count: 'exact', head: true }).eq('profile_id', current.profileId).eq('media_kind', current.kind);
      if (countResult.error) throw countResult.error;
      likeCount = countResult.count || 0;
      if (FX.user) {
        var mine = await FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle();
        if (!mine.error) liked = !!mine.data;
      }
      $('#fx-photo-like-count', state.viewer).textContent = String(likeCount);
      var likeButton = $('[data-fx-photo-action="like"]', state.viewer);
      likeButton.classList.toggle('is-liked', liked);
      likeButton.setAttribute('aria-pressed', liked ? 'true' : 'false');
    } catch (error) {
      $('#fx-photo-like-count', state.viewer).textContent = '—';
      $('#fx-photo-comment-note', state.viewer).textContent = 'Photo reactions are not ready yet. Apply the Frnxup profile-media database migration.';
    }
    await loadComments(current);
  }

  async function loadComments(current) {
    var host = $('#fx-photo-comment-list', state.viewer);
    host.innerHTML = '<p class="fx-photo-comment-empty">Loading comments…</p>';
    try {
      var result = await FX.client.from('frnxup_profile_media_comments').select('id,user_id,body,created_at').eq('profile_id', current.profileId).eq('media_kind', current.kind).order('created_at', { ascending: false }).limit(50);
      if (result.error) throw result.error;
      var rows = result.data || [];
      $('#fx-photo-comment-count', state.viewer).textContent = rows.length + (rows.length === 1 ? ' comment' : ' comments');
      if (!rows.length) { host.innerHTML = '<p class="fx-photo-comment-empty">No comments yet. Start the conversation.</p>'; return; }
      var ids = [];
      rows.forEach(function (row) { if (ids.indexOf(row.user_id) < 0) ids.push(row.user_id); });
      var members = {};
      if (ids.length) {
        var membersResult = await FX.client.from('profiles').select('id,display_name,username').in('id', ids);
        if (!membersResult.error) (membersResult.data || []).forEach(function (member) { members[member.id] = member; });
      }
      host.innerHTML = rows.map(function (row) {
        var member = members[row.user_id] || {};
        return '<article class="fx-photo-comment"><b>' + esc(member.display_name || member.username || 'Frnxup member') + '</b><p>' + esc(row.body) + '</p><small>' + esc(FX.relative ? FX.relative(row.created_at) : row.created_at) + '</small></article>';
      }).join('');
    } catch (error) {
      host.innerHTML = '<p class="fx-photo-comment-empty">Comments are unavailable. Apply the Frnxup profile-media database migration and try again.</p>';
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
      var result = await FX.client.from('frnxup_profile_media_comments').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id, body: body });
      if (result.error) throw result.error;
      input.value = '';
      $('#fx-photo-comment-note', state.viewer).textContent = 'Comment added.';
      await loadComments(current);
    } catch (error) {
      $('#fx-photo-comment-note', state.viewer).textContent = error.message || 'Your comment could not be saved. Apply the profile-media migration if it has not been run.';
    } finally { submit.disabled = false; }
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
    if (action === 'share') {
      var profileUrl = new URL('/Dashboard/profile.html?id=' + encodeURIComponent(current.profileId), location.origin);
      profileUrl.searchParams.set('media', current.kind);
      var profileUrlText = profileUrl.toString();
      var shareData = { title: getKindLabel(current.kind) + ' · Frnxup', text: 'View this photo on Frnxup.', url: profileUrlText };
      if (navigator.share) { try { await navigator.share(shareData); } catch (error) { if (error.name !== 'AbortError') toast('Sharing is unavailable on this device.'); } }
      else if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(profileUrlText).then(function () { toast('Profile link copied.'); }).catch(function () { toast('Could not copy the profile link.'); }); }
      else { toast('Use your browser share menu to share this profile.'); }
      return;
    }
    if (action === 'download') {
      try {
        var response = await fetch(current.url);
        if (!response.ok) throw new Error('The image could not be downloaded.');
        var blob = await response.blob();
        var objectUrl = URL.createObjectURL(blob);
        var anchor = document.createElement('a');
        anchor.href = objectUrl;
        var extension = String(current.path.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (extension.length > 5) extension = 'jpg';
        anchor.download = 'frnxup-' + current.kind.replace(/_/g, '-') + '-' + current.profileId + '.' + extension;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 30000);
        toast('Image saved to your device downloads.');
      } catch (error) {
        window.open(current.url, '_blank');
        toast('The photo opened in a new tab. Use your browser menu to save it.');
      }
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
