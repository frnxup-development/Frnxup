/* Shared Frnxup media suite for personal profiles, Pages and Rooms.
 * ES5-compatible: supports the legacy browser bundle as well as Android browsers. */
(function () {
  'use strict';
  if (window.FXDashboardMedia) return;

  var state = { viewer: null, current: null, presence: null, presenceProfiles: {}, contexts: {} };
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); };
  var toast = function (message) { if (window.FX && FX.toast) FX.toast(message); };
  var query = function (key) { var params = new URLSearchParams(window.location.search || ''); return params.get(key) || ''; };
  var entityTable = function (type) { return type === 'page' ? 'frnxup_pages' : type === 'room' ? 'rooms' : 'profiles'; };
  var mediaColumn = function (kind) { return kind === 'cover' ? 'cover_path' : kind === 'avatar_secondary' ? 'avatar_secondary_path' : 'avatar_path'; };
  var entityFields = function (type, includeOnline) {
    var common = 'id,avatar_path,avatar_secondary_path,cover_path';
    if (type === 'profile') return common + ',username,display_name,profile_visibility,account_status' + (includeOnline ? ',online_visibility' : '');
    if (type === 'page') return common + ',name,owner_user_id,status,visibility_mode';
    return common + ',name,created_by,status,visibility';
  };

  function fetchEntity(type, id) {
    var includeOnline = !!(window.FX && FX.user);
    var table = entityTable(type);
    var fields = entityFields(type, includeOnline);
    return FX.client.from(table).select(fields).eq('id', id).maybeSingle().then(function (result) {
      if (result.error && String(result.error.message || '').toLowerCase().indexOf('avatar_secondary_path') >= 0) {
        var fallback = fields.replace(',avatar_secondary_path', '');
        return FX.client.from(table).select(fallback).eq('id', id).maybeSingle();
      }
      return result;
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This profile or dashboard is not available.');
      return result.data;
    });
  }

  function imageUrl(path) { return path && FX.mediaUrl ? FX.mediaUrl(path) : Promise.resolve(''); }
  function mediaKindLabel(kind, entityType) {
    if (kind === 'cover') return 'Cover photo';
    if (kind === 'avatar_secondary') return entityType === 'page' ? 'Second Page picture' : entityType === 'room' ? 'Second Room picture' : 'Second profile picture';
    return entityType === 'page' ? 'Page profile picture' : entityType === 'room' ? 'Room picture' : 'Profile picture';
  }

  function ensureViewer() {
    if (state.viewer) return state.viewer;
    var shell = document.createElement('div');
    shell.id = 'fx-dashboard-media-viewer';
    shell.className = 'fx-dashboard-media-viewer';
    shell.setAttribute('aria-hidden', 'true');
    shell.innerHTML = '<div class="fx-dashboard-media-dialog" role="dialog" aria-modal="true" aria-label="Photo viewer">' +
      '<header class="fx-dashboard-media-header"><div><strong id="fx-dm-owner"></strong><small id="fx-dm-kind"></small></div><button type="button" data-fx-dm-close aria-label="Close photo viewer">×</button></header>' +
      '<div class="fx-dashboard-media-stage"><img id="fx-dm-image" alt="Full uploaded photo"></div>' +
      '<nav class="fx-dashboard-media-actions" aria-label="Photo actions">' +
      '<button type="button" data-fx-dm-action="like">♥ <span>Like</span> <b id="fx-dm-like-count">0</b></button>' +
      '<button type="button" data-fx-dm-action="comments">◌ <span>Comment</span></button>' +
      '<button type="button" data-fx-dm-action="share">↗ <span>Share</span></button>' +
      '<button type="button" data-fx-dm-action="save">↓ <span>Save</span></button></nav>' +
      '<section class="fx-dashboard-media-comments"><div class="fx-dm-comments-heading"><strong>Comments</strong><small id="fx-dm-comment-count">0 comments</small></div>' +
      '<div id="fx-dm-comment-list" class="fx-dm-comment-list"></div>' +
      '<form id="fx-dm-comment-form" class="fx-dm-comment-form"><input id="fx-dm-comment-input" type="text" maxlength="2000" placeholder="Write a comment…" aria-label="Write a comment"><button type="submit">Send</button></form>' +
      '<p id="fx-dm-note" class="fx-dm-note" aria-live="polite"></p></section></div>';
    document.body.appendChild(shell);
    shell.addEventListener('click', function (event) {
      var close = event.target.closest ? event.target.closest('[data-fx-dm-close]') : null;
      var action = event.target.closest ? event.target.closest('[data-fx-dm-action]') : null;
      if (event.target === shell || close) closeViewer();
      else if (action) runAction(action.getAttribute('data-fx-dm-action'));
    });
    $('#fx-dm-comment-form', shell).addEventListener('submit', submitComment);
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && shell.classList.contains('is-open')) closeViewer(); });
    state.viewer = shell;
    return shell;
  }

  function currentMedia() { return state.current; }
  function closeViewer() {
    if (!state.viewer) return;
    state.viewer.classList.remove('is-open');
    state.viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fx-dashboard-media-open');
    state.current = null;
  }

  function getEntityLabel(type, row) {
    if (type === 'page' || type === 'room') return row.name || (type === 'page' ? 'Frnxup Page' : 'Frnxup Room');
    return row.display_name || row.username || 'Frnxup member';
  }

  function openMedia(type, id, kind, fallbackName) {
    if (!window.FX || !FX.client || !id) return;
    fetchEntity(type, id).then(function (row) {
      var path = row[mediaColumn(kind)];
      if (!path) throw new Error('This photo has not been uploaded yet.');
      return imageUrl(path).then(function (url) {
        if (!url) throw new Error('The photo could not be opened. Check its media permissions.');
        state.current = { entityType: type, entityId: id, mediaKind: kind, path: path, url: url, owner: getEntityLabel(type, row) || fallbackName || 'Frnxup' };
        var viewer = ensureViewer();
        $('#fx-dm-owner', viewer).textContent = state.current.owner;
        $('#fx-dm-kind', viewer).textContent = mediaKindLabel(kind, type);
        $('#fx-dm-image', viewer).src = url;
        $('#fx-dm-image', viewer).alt = mediaKindLabel(kind, type) + ' of ' + state.current.owner;
        viewer.classList.add('is-open');
        viewer.setAttribute('aria-hidden', 'false');
        document.body.classList.add('fx-dashboard-media-open');
        setActionAvailability();
        refreshInteractions();
        var close = $('[data-fx-dm-close]', viewer);
        if (close) close.focus();
      });
    }).catch(function (error) { toast(error && error.message ? error.message : 'The photo could not be opened.'); });
  }

  function setActionAvailability() {
    var signedIn = !!(window.FX && FX.user);
    var viewer = state.viewer;
    if (!viewer) return;
    $('[data-fx-dm-action="like"]', viewer).disabled = !signedIn;
    $('#fx-dm-comment-input', viewer).disabled = !signedIn;
    $('#fx-dm-comment-form button', viewer).disabled = !signedIn;
    $('#fx-dm-note', viewer).textContent = signedIn ? '' : 'Sign in to like or comment on this photo.';
  }

  function refreshInteractions() {
    var current = currentMedia();
    if (!current || !FX.client) return Promise.resolve();
    var likes = FX.client.from('frnxup_dashboard_media_likes').select('user_id', { count: 'exact', head: true })
      .eq('entity_type', current.entityType).eq('entity_id', current.entityId).eq('media_kind', current.mediaKind);
    return likes.then(function (result) {
      if (result.error) throw result.error;
      var count = result.count || 0;
      var mine = Promise.resolve(null);
      if (FX.user) mine = FX.client.from('frnxup_dashboard_media_likes').select('user_id').eq('entity_type', current.entityType).eq('entity_id', current.entityId).eq('media_kind', current.mediaKind).eq('user_id', FX.user.id).maybeSingle();
      return mine.then(function (mineResult) {
        var liked = !!(mineResult && mineResult.data);
        $('#fx-dm-like-count', state.viewer).textContent = String(count);
        var button = $('[data-fx-dm-action="like"]', state.viewer);
        button.classList.toggle('is-liked', liked);
        button.setAttribute('aria-pressed', liked ? 'true' : 'false');
        return loadComments(current);
      });
    }).catch(function (error) {
      $('#fx-dm-like-count', state.viewer).textContent = '—';
      $('#fx-dm-note', state.viewer).textContent = error && error.message ? error.message : 'Photo reactions are not available. Apply the dashboard media migration.';
      return loadComments(current);
    });
  }

  function loadComments(current) {
    var host = $('#fx-dm-comment-list', state.viewer);
    host.innerHTML = '<p class="fx-dm-comment-empty">Loading comments…</p>';
    return FX.client.from('frnxup_dashboard_media_comments').select('id,user_id,body,created_at')
      .eq('entity_type', current.entityType).eq('entity_id', current.entityId).eq('media_kind', current.mediaKind)
      .order('created_at', { ascending: false }).limit(50).then(function (result) {
        if (result.error) throw result.error;
        var rows = result.data || [];
        $('#fx-dm-comment-count', state.viewer).textContent = rows.length + (rows.length === 1 ? ' comment' : ' comments');
        if (!rows.length) { host.innerHTML = '<p class="fx-dm-comment-empty">No comments yet. Start the conversation.</p>'; return; }
        var ids = [];
        rows.forEach(function (row) { if (ids.indexOf(row.user_id) < 0) ids.push(row.user_id); });
        return FX.client.from('profiles').select('id,username,display_name').in('id', ids).then(function (membersResult) {
          var members = {};
          if (!membersResult.error) (membersResult.data || []).forEach(function (member) { members[member.id] = member; });
          host.innerHTML = rows.map(function (row) {
            var member = members[row.user_id] || {};
            var when = FX.relative ? FX.relative(row.created_at) : row.created_at;
            return '<article class="fx-dm-comment"><b>' + esc(member.display_name || member.username || 'Frnxup member') + '</b><p>' + esc(row.body) + '</p><small>' + esc(when || '') + '</small></article>';
          }).join('');
        });
      }).catch(function () { host.innerHTML = '<p class="fx-dm-comment-empty">Comments could not be loaded.</p>'; });
  }

  function submitComment(event) {
    event.preventDefault();
    var current = currentMedia();
    var input = $('#fx-dm-comment-input', state.viewer);
    var body = String(input.value || '').trim();
    if (!current || !body) return;
    if (!FX.user) { toast('Please sign in to comment.'); return; }
    var submit = $('#fx-dm-comment-form button', state.viewer);
    submit.disabled = true;
    FX.client.from('frnxup_dashboard_media_comments').insert({ entity_type: current.entityType, entity_id: current.entityId, media_kind: current.mediaKind, user_id: FX.user.id, body: body })
      .then(function (result) {
        if (result.error) throw result.error;
        input.value = '';
        $('#fx-dm-note', state.viewer).textContent = 'Comment added.';
        return loadComments(current);
      }).catch(function (error) { $('#fx-dm-note', state.viewer).textContent = error && error.message ? error.message : 'Your comment could not be saved.'; })
      .then(function () { submit.disabled = !FX.user; });
  }

  function runAction(action) {
    var current = currentMedia();
    if (!current) return;
    if (action === 'comments') { $('#fx-dm-comment-input', state.viewer).focus(); return; }
    if (action === 'like') {
      if (!FX.user) { toast('Please sign in to like this photo.'); return; }
      var button = $('[data-fx-dm-action="like"]', state.viewer);
      button.disabled = true;
      FX.client.from('frnxup_dashboard_media_likes').select('user_id').eq('entity_type', current.entityType).eq('entity_id', current.entityId).eq('media_kind', current.mediaKind).eq('user_id', FX.user.id).maybeSingle()
        .then(function (result) {
          if (result.error) throw result.error;
          if (result.data) return FX.client.from('frnxup_dashboard_media_likes').delete().eq('entity_type', current.entityType).eq('entity_id', current.entityId).eq('media_kind', current.mediaKind).eq('user_id', FX.user.id);
          return FX.client.from('frnxup_dashboard_media_likes').insert({ entity_type: current.entityType, entity_id: current.entityId, media_kind: current.mediaKind, user_id: FX.user.id });
        }).then(function (result) { if (result && result.error) throw result.error; return refreshInteractions(); })
        .catch(function (error) { $('#fx-dm-note', state.viewer).textContent = error && error.message ? error.message : 'Your reaction could not be saved.'; })
        .then(function () { button.disabled = !FX.user; });
      return;
    }
    if (action === 'save') {
      var extension = (String(current.path || '').match(/\.(jpe?g|png|webp|gif)$/i) || [,'jpg'])[1].toLowerCase();
      var filename = 'frnxup-' + current.mediaKind + '-' + current.entityId + '.' + extension;
      if (window.fetch && window.URL && window.URL.createObjectURL) {
        fetch(current.url).then(function (response) { if (!response.ok) throw new Error('Download failed'); return response.blob(); }).then(function (blob) {
          var localUrl = window.URL.createObjectURL(blob);
          var anchor = document.createElement('a'); anchor.href = localUrl; anchor.download = filename;
          document.body.appendChild(anchor); anchor.click(); document.body.removeChild(anchor);
          window.setTimeout(function () { window.URL.revokeObjectURL(localUrl); }, 1500);
        }).catch(function () { window.open(current.url, '_blank'); });
      } else window.open(current.url, '_blank');
      return;
    }
    if (action === 'share') {
      var shareUrl = new URL(window.location.href);
      shareUrl.searchParams.set('media', current.mediaKind);
      shareUrl.searchParams.set('mediaType', current.entityType);
      shareUrl.searchParams.set('mediaId', current.entityId);
      var payload = { title: current.owner + ' · Frnxup', text: mediaKindLabel(current.mediaKind, current.entityType), url: shareUrl.toString() };
      if (navigator.share) navigator.share(payload).catch(function () {});
      else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(payload.url).then(function () { toast('Photo link copied.'); }).catch(function () { window.prompt('Copy this photo link', payload.url); });
      else window.prompt('Copy this photo link', payload.url);
    }
  }

  function setImageNode(node, url, alt, fallbackText) {
    if (!node) return;
    if (node.tagName === 'IMG') { node.src = url || ''; node.hidden = !url; return; }
    if (url) node.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(alt || '') + '">';
    else node.textContent = fallbackText || 'F';
  }

  function addPair(container, primary, entityType, entityId, name, secondaryUrl, secondaryPath, ownerProfile) {
    if (!container || !primary) return null;
    var pair = document.createElement('div');
    pair.className = 'fx-dashboard-media-avatar-pair';
    container.insertBefore(pair, primary);
    pair.appendChild(primary);
    primary.classList.add('fx-dashboard-media-primary');
    var primaryHasImage = primary.tagName === 'IMG' ? !!primary.src : !!primary.querySelector('img:not([hidden])');
    if (primaryHasImage) {
      primary.setAttribute('data-fx-media-open', '1');
      primary.setAttribute('data-fx-media-type', entityType);
      primary.setAttribute('data-fx-media-id', entityId);
      primary.setAttribute('data-fx-media-kind', 'avatar');
      primary.setAttribute('role', 'button');
      primary.setAttribute('tabindex', '0');
      primary.setAttribute('aria-label', 'Open full profile picture');
    }
    var isOwner = !!(window.FX && FX.user && FX.user.id === (ownerProfile && ownerProfile.id || entityId));
    var secondary = document.createElement('button');
    secondary.type = 'button';
    secondary.className = 'fx-dashboard-media-secondary';
    secondary.setAttribute('aria-label', secondaryUrl ? 'Open second profile picture' : 'Add a second profile picture');
    if (secondaryUrl) {
      secondary.innerHTML = '<img src="' + esc(secondaryUrl) + '" alt="Second profile picture">';
      secondary.setAttribute('data-fx-media-open', '1');
      secondary.setAttribute('data-fx-media-type', entityType);
      secondary.setAttribute('data-fx-media-id', entityId);
      secondary.setAttribute('data-fx-media-kind', 'avatar_secondary');
      pair.appendChild(secondary);
    } else if (isOwner) {
      secondary.innerHTML = '<span class="fx-dashboard-media-addmark">＋</span><small>Add photo</small>';
      secondary.setAttribute('data-fx-media-upload', '1');
      secondary.setAttribute('data-fx-media-type', entityType);
      secondary.setAttribute('data-fx-media-id', entityId);
      secondary.setAttribute('data-fx-media-kind', 'avatar_secondary');
      pair.appendChild(secondary);
    }
    if (ownerProfile) {
      var dot = document.createElement('span');
      dot.className = 'fx-media-presence';
      dot.setAttribute('data-fx-presence-owner', ownerProfile.id);
      dot.hidden = true;
      pair.appendChild(dot);
    }
    if (isOwner) {
      var upload = document.createElement('button');
      upload.type = 'button';
      upload.className = 'fx-dashboard-media-add-button';
      upload.textContent = secondaryPath ? '✎' : '＋';
      upload.setAttribute('aria-label', secondaryPath ? 'Replace second photo' : 'Upload second photo');
      upload.setAttribute('data-fx-media-upload', '1');
      upload.setAttribute('data-fx-media-type', entityType);
      upload.setAttribute('data-fx-media-id', entityId);
      upload.setAttribute('data-fx-media-kind', 'avatar_secondary');
      pair.appendChild(upload);
    }
    return pair;
  }

  function addPresenceDot(host, ownerProfile) {
    if (!host || !ownerProfile || !ownerProfile.id) return;
    var dot = document.createElement('span');
    dot.className = 'fx-media-presence';
    dot.setAttribute('data-fx-presence-owner', ownerProfile.id);
    dot.hidden = true;
    host.appendChild(dot);
  }

  function makeCoverClickable(element, type, id, path, url) {
    if (!element || !path) return;
    element.setAttribute('data-fx-media-open', '1');
    element.setAttribute('data-fx-media-type', type);
    element.setAttribute('data-fx-media-id', id);
    element.setAttribute('data-fx-media-kind', 'cover');
    element.setAttribute('role', 'button');
    element.setAttribute('tabindex', '0');
    element.setAttribute('aria-label', 'Open full cover photo');
    element.classList.add('fx-dashboard-media-cover-clickable');
    if (element.tagName === 'IMG' && url) element.src = url;
  }

  function ensureUploadInput(type, id, kind) {
    var inputId = 'fx-media-upload-' + type + '-' + id + '-' + kind;
    var input = document.getElementById(inputId);
    if (input) return input;
    input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.hidden = true; input.id = inputId;
    document.body.appendChild(input);
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (file) uploadMedia(type, id, kind, file);
      input.value = '';
    });
    return input;
  }

  function canEditRoom(room) {
    if (!FX.user || !room) return Promise.resolve(false);
    if (room.created_by === FX.user.id) return Promise.resolve(true);
    return FX.client.rpc('frnxup_room_my_permissions', { p_room_id: room.id }).then(function (result) {
      var permissions = result.data && result.data.permissions || [];
      return !result.error && (permissions.indexOf('edit_room_info') >= 0 || !!result.data.is_owner);
    }).catch(function () { return false; });
  }

  function uploadMedia(type, id, kind, file) {
    if (!FX.user) { toast('Please sign in to upload a photo.'); return; }
    if (!file.type || file.type.indexOf('image/') !== 0) { toast('Choose an image file.'); return; }
    if (file.size > 12 * 1024 * 1024) { toast('Choose an image under 12 MB.'); return; }
    var folder = type === 'page' ? 'pages-avatar' : type === 'room' ? 'rooms' : 'avatars';
    toast('Uploading photo…');
    FX.upload(file, folder).then(function (path) {
      if (type === 'profile') return FX.client.from('profiles').update({ avatar_secondary_path: path }).eq('id', id).select('id').single().then(function (result) { if (result.error) throw result.error; return path; });
      if (type === 'page') return FX.client.from('frnxup_pages').update({ avatar_secondary_path: path }).eq('id', id).eq('owner_user_id', FX.user.id).select('id').single().then(function (result) { if (result.error) throw result.error; return path; });
      return FX.client.rpc('frnxup_room_set_dashboard_media', { p_room_id: id, p_media_kind: kind, p_media_path: path }).then(function (result) { if (result.error) throw result.error; return path; });
    }).then(function () { toast('Photo updated successfully.'); window.setTimeout(function () { window.location.reload(); }, 300); })
      .catch(function (error) { toast(error && error.message ? error.message : 'The photo could not be saved.'); });
  }

  function makeRoomHeader(room, ownerProfile) {
    var titleWrap = $('.fx-room-title-wrap');
    if (!titleWrap || $('#fx-room-media-header')) return;
    var name = room.name || 'Frnxup Room';
    var cover = $('#room-cover-image');
    if (cover) makeCoverClickable($('#room-cover-hero'), 'room', room.id, room.cover_path, cover.src);
    var oldOwnerIdentity = $('#fx-room-owner-identity');
    if (oldOwnerIdentity && oldOwnerIdentity.parentNode) oldOwnerIdentity.parentNode.removeChild(oldOwnerIdentity);
    var brand = document.createElement('div');
    brand.id = 'fx-room-media-header';
    brand.className = 'fx-room-media-header';
    var roomPair = document.createElement('div');
    roomPair.className = 'fx-room-brand-media-pair';
    var roomAvatar = document.createElement('button');
    roomAvatar.type = 'button'; roomAvatar.className = 'fx-room-brand-avatar';
    roomAvatar.setAttribute('aria-label', 'Open Room profile picture');
    if (room.avatar_path) { roomAvatar.setAttribute('data-fx-media-open', '1'); roomAvatar.setAttribute('data-fx-media-type', 'room'); roomAvatar.setAttribute('data-fx-media-id', room.id); roomAvatar.setAttribute('data-fx-media-kind', 'avatar'); }
    roomAvatar.textContent = name.slice(0,1).toUpperCase();
    var roomAvatarSecond = document.createElement('button');
    roomAvatarSecond.type = 'button'; roomAvatarSecond.className = 'fx-room-brand-avatar fx-room-brand-avatar-secondary';
    roomAvatarSecond.setAttribute('aria-label', 'Open second Room profile picture');
    if (room.avatar_secondary_path) {
      roomAvatarSecond.setAttribute('data-fx-media-open', '1'); roomAvatarSecond.setAttribute('data-fx-media-type', 'room'); roomAvatarSecond.setAttribute('data-fx-media-id', room.id); roomAvatarSecond.setAttribute('data-fx-media-kind', 'avatar_secondary');
      roomAvatarSecond.textContent = '';
    } else {
      roomAvatarSecond.innerHTML = '<span class="fx-dashboard-media-addmark">＋</span><small>Add photo</small>';
      roomAvatarSecond.hidden = true;
      roomAvatarSecond.setAttribute('data-fx-media-upload', '1');
      roomAvatarSecond.setAttribute('data-fx-media-type', 'room');
      roomAvatarSecond.setAttribute('data-fx-media-id', room.id);
      roomAvatarSecond.setAttribute('data-fx-media-kind', 'avatar_secondary');
    }
    Promise.all([imageUrl(room.avatar_path), imageUrl(room.avatar_secondary_path)]).then(function (urls) {
      if (urls[0]) roomAvatar.innerHTML = '<img src="' + esc(urls[0]) + '" alt="' + esc(name) + ' Room picture">';
      if (urls[1]) roomAvatarSecond.innerHTML = '<img src="' + esc(urls[1]) + '" alt="Second ' + esc(name) + ' Room picture">';
    });
    roomPair.appendChild(roomAvatar); roomPair.appendChild(roomAvatarSecond);
    var ownerPair = document.createElement('div'); ownerPair.className = 'fx-room-owner-media-pair';
    if (ownerProfile && ownerProfile.id) {
      Promise.all([imageUrl(ownerProfile.avatar_path), imageUrl(ownerProfile.avatar_secondary_path)]).then(function (urls) {
        var primary = document.createElement('button'); primary.type = 'button'; primary.className = 'fx-room-owner-avatar';
        primary.innerHTML = urls[0] ? '<img src="' + esc(urls[0]) + '" alt="' + esc(ownerProfile.display_name || ownerProfile.username || 'Room owner') + '">' : esc((ownerProfile.display_name || ownerProfile.username || 'F').slice(0,1).toUpperCase());
        if (ownerProfile.avatar_path) { primary.setAttribute('data-fx-media-open','1'); primary.setAttribute('data-fx-media-type','profile'); primary.setAttribute('data-fx-media-id',ownerProfile.id); primary.setAttribute('data-fx-media-kind','avatar'); }
        ownerPair.appendChild(primary);
        if (urls[1]) {
          var secondary = document.createElement('button'); secondary.type='button'; secondary.className='fx-room-owner-avatar is-secondary';
          secondary.innerHTML='<img src="'+esc(urls[1])+'" alt="Second profile picture">';
          secondary.setAttribute('data-fx-media-open','1'); secondary.setAttribute('data-fx-media-type','profile'); secondary.setAttribute('data-fx-media-id',ownerProfile.id); secondary.setAttribute('data-fx-media-kind','avatar_secondary');
          ownerPair.appendChild(secondary);
        }
        addPresenceDot(ownerPair, ownerProfile);
        refreshPresenceDots();
      });
    }
    var copy = document.createElement('div'); copy.className='fx-room-owner-media-copy';
    copy.innerHTML='<b>'+esc(ownerProfile && (ownerProfile.display_name || ownerProfile.username) || 'Room owner')+'</b><small>Room owner</small>';
    brand.appendChild(roomPair); brand.appendChild(ownerPair); brand.appendChild(copy);
    canEditRoom(room).then(function (allowed) {
      if (!allowed) return;
      if (!room.avatar_secondary_path) roomAvatarSecond.hidden = false;
      var edit = document.createElement('button'); edit.type='button'; edit.className='fx-room-brand-edit'; edit.textContent='＋ Add Room picture';
      edit.addEventListener('click',function(){ensureUploadInput('room',room.id,'avatar').click()});
      var editSecond = document.createElement('button'); editSecond.type='button'; editSecond.className='fx-room-brand-edit'; editSecond.textContent=room.avatar_secondary_path?'✎ Second picture':'＋ Second picture';
      editSecond.addEventListener('click',function(){ensureUploadInput('room',room.id,'avatar_secondary').click()});
      brand.appendChild(edit); brand.appendChild(editSecond);
    });
    titleWrap.insertBefore(brand, $('#room-title'));
  }

  function setupPersonalDashboard() {
    return FX.loadUser().then(function () { if (!FX.user) return null; return fetchEntity('profile', FX.user.id); }).then(function (profile) {
      if (!profile) return;
      var name = profile.display_name || profile.username || 'Frnxup member';
      var coverUrl = imageUrl(profile.cover_path);
      var primaryUrl = imageUrl(profile.avatar_path);
      var secondaryUrl = imageUrl(profile.avatar_secondary_path);
      return Promise.all([coverUrl, primaryUrl, secondaryUrl]).then(function (urls) {
        var cover = $('#fx-cover'); if (cover) { if (urls[0]) cover.style.backgroundImage = 'url("' + urls[0] + '")'; makeCoverClickable(cover,'profile',profile.id,profile.cover_path,urls[0]); }
        var avatar = $('#dash-avatar');
        if (avatar) {
          setImageNode(avatar,urls[1],name + ' profile picture',name.slice(0,1).toUpperCase());
          var holder = $('.fx-avatar-holder') || avatar.parentNode;
          addPair(holder,avatar,'profile',profile.id,name,urls[2],profile.avatar_secondary_path,profile);
        }
        state.presenceProfiles[profile.id] = profile;
        state.contexts.personal = { type:'profile', id:profile.id, name:name };
        refreshPresenceDots();
      });
    });
  }

  function setupPublicProfile() {
    var id = query('id') || (FX.user && FX.user.id);
    if (!id || !$('#profile-avatar')) return Promise.resolve();
    return fetchEntity('profile', id).then(function (profile) {
      var name = profile.display_name || profile.username || 'Frnxup member';
      return Promise.all([imageUrl(profile.avatar_path), imageUrl(profile.avatar_secondary_path), imageUrl(profile.cover_path)]).then(function (urls) {
        var avatar = $('#profile-avatar'); setImageNode(avatar, urls[0], name + ' profile picture', name.slice(0,1).toUpperCase());
        var wrap = avatar.parentNode; addPair(wrap,avatar,'profile',profile.id,name,urls[1],profile.avatar_secondary_path,profile);
        var cover = $('#cover');
        if (cover) {
          cover.style.height = 'clamp(220px, 38vw, 410px)';
          if (urls[2]) cover.style.background = 'center / cover no-repeat url("' + urls[2] + '")';
          makeCoverClickable(cover,'profile',profile.id,profile.cover_path,urls[2]);
        }
        state.presenceProfiles[profile.id] = profile;
        state.contexts.publicProfile = { type:'profile', id:profile.id, name:name };
        refreshPresenceDots();
        return profile;
      });
    }).catch(function () {});
  }

  function setupPageDashboard() {
    var id = query('id'); var slug = query('slug');
    if (!$('#page-avatar-wrap') || (!id && !slug)) return Promise.resolve();
    var request = FX.client.from('frnxup_pages').select('id,name,owner_user_id,avatar_path,avatar_secondary_path,cover_path,status,visibility_mode');
    if (id) request = request.eq('id', id); else request = request.eq('slug', slug);
    return request.maybeSingle().then(function (result) {
      if (result.error && String(result.error.message || '').toLowerCase().indexOf('avatar_secondary_path') >= 0) {
        return FX.client.from('frnxup_pages').select('id,name,owner_user_id,avatar_path,cover_path,status,visibility_mode').eq(id ? 'id' : 'slug', id || slug).maybeSingle();
      }
      return result;
    }).then(function (result) {
      if (result.error || !result.data) return;
      var page = result.data;
      return FX.client.from('profiles').select('id,username,display_name,avatar_path,avatar_secondary_path,online_visibility').eq('id',page.owner_user_id).maybeSingle().then(function (ownerResult) {
        var owner = ownerResult.data || { id:page.owner_user_id };
        return Promise.all([imageUrl(page.avatar_path),imageUrl(page.avatar_secondary_path),imageUrl(page.cover_path)]).then(function (urls) {
          var primary = $('#page-avatar-wrap');
          var primaryImg = $('#page-avatar-image');
          if (primaryImg && urls[0]) { primaryImg.src=urls[0]; primaryImg.hidden=false; $('#page-avatar-fallback').hidden=true; }
          var parent = primary.parentNode;
          var pair = document.createElement('div'); pair.className='fx-dashboard-media-avatar-pair fx-page-media-avatar-pair';
          parent.insertBefore(pair,primary); pair.appendChild(primary);
          primary.classList.add('fx-dashboard-media-primary');
          if (page.avatar_path) { primary.setAttribute('data-fx-media-open','1'); primary.setAttribute('data-fx-media-type','page'); primary.setAttribute('data-fx-media-id',page.id); primary.setAttribute('data-fx-media-kind','avatar'); primary.setAttribute('role','button'); primary.setAttribute('tabindex','0'); }
          var second = document.createElement('button'); second.type='button'; second.className='fx-dashboard-media-secondary';
          if (urls[1]) { second.innerHTML='<img src="'+esc(urls[1])+'" alt="Second Page profile picture">'; second.setAttribute('data-fx-media-open','1'); second.setAttribute('data-fx-media-type','page'); second.setAttribute('data-fx-media-id',page.id); second.setAttribute('data-fx-media-kind','avatar_secondary'); pair.appendChild(second); }
          else if (FX.user && FX.user.id===page.owner_user_id) { second.innerHTML='<span class="fx-dashboard-media-addmark">＋</span><small>Add photo</small>'; second.setAttribute('data-fx-media-upload','1'); second.setAttribute('data-fx-media-type','page'); second.setAttribute('data-fx-media-id',page.id); second.setAttribute('data-fx-media-kind','avatar_secondary'); pair.appendChild(second); }
          if (owner.id) { var dot=document.createElement('span'); dot.className='fx-media-presence'; dot.setAttribute('data-fx-presence-owner',owner.id); dot.hidden=true; pair.appendChild(dot); }
          if (FX.user && FX.user.id===page.owner_user_id) {
            var add=document.createElement('button'); add.type='button'; add.className='fx-dashboard-media-add-button'; add.textContent=page.avatar_secondary_path?'✎':'＋'; add.setAttribute('aria-label','Upload or replace second Page photo');
            add.addEventListener('click',function(){ensureUploadInput('page',page.id,'avatar_secondary').click()}); pair.appendChild(add);
          }
          var cover=$('#page-cover'); if (cover) makeCoverClickable(cover,'page',page.id,page.cover_path,urls[2]);
          var pageCover=$('#page-cover-image'); if(pageCover&&urls[2]){pageCover.src=urls[2];pageCover.hidden=false;$('#page-cover-placeholder').hidden=true;}
          state.contexts.page={type:'page',id:page.id,name:page.name}; state.presenceProfiles[owner.id]=owner;
          refreshPresenceDots();
        });
      });
    }).catch(function (error) { if (window.console && console.warn) console.warn('Page media could not be initialized',error); });
  }

  function setupRoomDashboard() {
    var id=query('id'); if(!id||!$('#room-cover-hero')) return Promise.resolve();
    return FX.client.from('rooms').select('id,name,created_by,avatar_path,avatar_secondary_path,cover_path,status,visibility').eq('id',id).maybeSingle().then(function(result){
      if(result.error && String(result.error.message||'').toLowerCase().indexOf('avatar_secondary_path')>=0) return FX.client.from('rooms').select('id,name,created_by,avatar_path,cover_path,status,visibility').eq('id',id).maybeSingle();
      return result;
    }).then(function(result){
      if(result.error||!result.data)return;
      var room=result.data;
      return FX.client.from('profiles').select('id,username,display_name,avatar_path,avatar_secondary_path,online_visibility').eq('id',room.created_by).maybeSingle().then(function(ownerResult){
        var owner=ownerResult.data||{id:room.created_by};
        makeRoomHeader(room,owner);
        var cover=$('#room-cover-hero'); makeCoverClickable(cover,'room',room.id,room.cover_path,'');
        if(room.cover_path) imageUrl(room.cover_path).then(function(url){var img=$('#room-cover-image');if(img&&url){img.src=url;img.hidden=false;cover.classList.remove('has-no-cover');}});
        state.contexts.room={type:'room',id:room.id,name:room.name}; state.presenceProfiles[owner.id]=owner;
        refreshPresenceDots();
      });
    }).catch(function(error){if(window.console&&console.warn)console.warn('Room media could not be initialized',error)});
  }

  function setupPresenceChannel() {
    if (!FX.user || !FX.client || !FX.client.channel) return;
    try {
      var channel = FX.client.channel('frnxup:online-presence', { config: { presence: { key: FX.user.id } } });
      state.presence = channel;
      channel.on('presence', { event: 'sync' }, refreshPresenceDots);
      channel.on('presence', { event: 'join' }, refreshPresenceDots);
      channel.on('presence', { event: 'leave' }, refreshPresenceDots);
      channel.subscribe(function (status) {
        if (status === 'SUBSCRIBED') channel.track({ user_id: FX.user.id, online_at: new Date().toISOString() }).then(refreshPresenceDots).catch(function () {});
      });
    } catch (error) { if (window.console && console.warn) console.warn('Presence could not start', error); }
  }

  function isOnline(userId) {
    if (FX.user && FX.user.id === userId) return true;
    if (!state.presence || !state.presence.presenceState) return false;
    var snapshot = state.presence.presenceState() || {};
    var keys = Object.keys(snapshot);
    for (var i=0;i<keys.length;i++) {
      var rows=snapshot[keys[i]]||[];
      for(var j=0;j<rows.length;j++) if(rows[j].user_id===userId || keys[i]===userId) return true;
    }
    return false;
  }

  function visibilityAllowed(profile) {
    if (!FX.user || !profile || !profile.id) return Promise.resolve(false);
    if (FX.user.id === profile.id) return Promise.resolve((profile.online_visibility || 'friends') !== 'nobody');
    var visibility=profile.online_visibility || 'friends';
    if (visibility === 'nobody') return Promise.resolve(false);
    if (visibility === 'everyone') return Promise.resolve(true);
    return FX.client.rpc('are_friends',{a:FX.user.id,b:profile.id}).then(function(result){return !result.error && !!result.data;}).catch(function(){return false;});
  }

  function refreshPresenceDots() {
    var dots=document.querySelectorAll('[data-fx-presence-owner]');
    Array.prototype.forEach.call(dots,function(dot){
      var id=dot.getAttribute('data-fx-presence-owner');
      var profile=state.presenceProfiles[id];
      if(!profile){ fetchEntity('profile',id).then(function(p){state.presenceProfiles[id]=p;refreshPresenceDots();}).catch(function(){}); return; }
      visibilityAllowed(profile).then(function(allowed){
        dot.hidden=!allowed;
        dot.classList.toggle('is-online',allowed&&isOnline(id));
        dot.classList.toggle('is-offline',allowed&&!isOnline(id));
        dot.setAttribute('aria-label',isOnline(id)?'Online':'Offline');
        dot.setAttribute('title',isOnline(id)?'Online':'Offline');
      });
    });
  }

  function bindMediaEvents() {
    document.addEventListener('click',function(event){
      var upload=event.target.closest?event.target.closest('[data-fx-media-upload]'):null;
      if(upload){event.preventDefault();var type=upload.getAttribute('data-fx-media-type'),id=upload.getAttribute('data-fx-media-id'),kind=upload.getAttribute('data-fx-media-kind');ensureUploadInput(type,id,kind).click();return;}
      var target=event.target.closest?event.target.closest('[data-fx-media-open]'):null;
      if(!target)return;
      if(event.target.closest('[data-owner-only],.fx-cover-change,.fx-page-cover-edit,.fx-room-cover-edit,.fx-avatar-camera,.fx-dashboard-media-add-button'))return;
      event.preventDefault();
      openMedia(target.getAttribute('data-fx-media-type'),target.getAttribute('data-fx-media-id'),target.getAttribute('data-fx-media-kind'));
    });
    document.addEventListener('keydown',function(event){
      if(event.key!=='Enter'&&event.key!==' ')return;
      var target=event.target;
      if(target&&target.getAttribute&&target.getAttribute('data-fx-media-open')==='1'){
        if(target.tagName!=='BUTTON'&&target.tagName!=='A'){event.preventDefault();openMedia(target.getAttribute('data-fx-media-type'),target.getAttribute('data-fx-media-id'),target.getAttribute('data-fx-media-kind'));}
      }
    });
  }

  function ensureStyles() {
    if (document.getElementById('fx-dashboard-media-suite-css')) return;
    var link = document.createElement('link');
    link.id = 'fx-dashboard-media-suite-css';
    link.rel = 'stylesheet';
    link.href = '/Css/dashboard-media-suite.legacy.css?v=20261221-unified-dashboard-media-v2';
    document.head.appendChild(link);
  }

  function init() {
    if (!window.FX || !FX.client) return;
    ensureStyles();
    return FX.loadUser().catch(function(){return null;}).then(function(){
      bindMediaEvents();
      var tasks=[];
      if ($('#dash-avatar')) tasks.push(setupPersonalDashboard());
      if ($('#profile-avatar')) tasks.push(setupPublicProfile());
      if ($('#page-avatar-wrap')) tasks.push(setupPageDashboard());
      if ($('#room-cover-hero')) tasks.push(setupRoomDashboard());
      setupPresenceChannel();
      return Promise.all(tasks).then(function(){
        refreshPresenceDots();
        var media=query('media');
        if(media){
          var mediaType=query('mediaType');
          var mediaId=query('mediaId');
          var context=$('#dash-avatar')?state.contexts.personal:$('#profile-avatar')?state.contexts.publicProfile:$('#page-avatar-wrap')?state.contexts.page:state.contexts.room;
          if(mediaType&&mediaId) window.setTimeout(function(){openMedia(mediaType,mediaId,media);},200);
          else if(context) window.setTimeout(function(){openMedia(context.type,context.id,media);},200);
        }
      });
    });
  }

  window.FXDashboardMedia = { open: openMedia, refreshPresence: refreshPresenceDots, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',function(){init().catch(function(error){if(window.console&&console.warn)console.warn('Frnxup dashboard media did not initialize',error);});});
  else init().catch(function(error){if(window.console&&console.warn)console.warn('Frnxup dashboard media did not initialize',error);});
})();
