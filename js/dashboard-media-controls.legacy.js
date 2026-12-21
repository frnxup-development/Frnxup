/* Frnxup dashboard image controls: independent remove actions for profile/Page/Room media.
 * Removing a picture only clears its image path; it never deletes the account, Page or Room. */
(function () {
  'use strict';
  if (window.FXDashboardMediaControls) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var param = function (n) { return new URLSearchParams(location.search || '').get(n) || ''; };
  var fallbackAvatar = '/Asset/frnxup-default-avatar.jpg';
  var pending = null;
  var cssReady = false;
  function toast(message) { if (window.FX && FX.toast) FX.toast(message); }
  function addStyles() {
    if (cssReady || $('#fx-dashboard-media-controls-css')) return;
    cssReady = true;
    var link = document.createElement('link'); link.id = 'fx-dashboard-media-controls-css'; link.rel = 'stylesheet';
    link.href = '/Css/dashboard-media-controls.legacy.css?v=20261221-controls-v1'; document.head.appendChild(link);
  }
  function ensureConfirm() {
    var modal = $('#fx-media-remove-confirm'); if (modal) return modal;
    modal = document.createElement('div'); modal.id = 'fx-media-remove-confirm'; modal.className = 'fx-media-confirm-backdrop'; modal.hidden = true;
    modal.innerHTML = '<section class="fx-media-confirm-card" role="dialog" aria-modal="true" aria-labelledby="fx-media-confirm-title">' +
      '<div class="fx-media-confirm-mark" aria-hidden="true">▧</div><h2 id="fx-media-confirm-title">Remove this picture?</h2>' +
      '<p id="fx-media-confirm-copy">A default Frnxup image will be used. Your account and all your content will remain unchanged.</p>' +
      '<div class="fx-media-confirm-actions"><button type="button" class="fx-media-cancel" data-fx-media-cancel>Cancel</button><button type="button" class="fx-media-remove" data-fx-media-confirm>Remove Photo</button></div>' +
      '<small>Only the selected picture will be removed. This does not delete your account.</small></section>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal || (e.target.closest && e.target.closest('[data-fx-media-cancel]'))) closeConfirm();
      if (e.target.closest && e.target.closest('[data-fx-media-confirm]')) performRemove();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) closeConfirm(); });
    return modal;
  }
  function closeConfirm() { var modal = $('#fx-media-remove-confirm'); if (modal) modal.hidden = true; pending = null; }
  function showConfirm(item) {
    pending = item;
    var modal = ensureConfirm();
    var label = item.kind === 'cover' ? 'cover picture' : item.type === 'room' ? 'Room profile picture' : item.type === 'page' ? 'Page profile picture' : 'profile picture';
    $('#fx-media-confirm-title', modal).textContent = 'Remove ' + label + '?';
    $('#fx-media-confirm-copy', modal).textContent = 'This will remove only the ' + label + ' and restore the default Frnxup fallback image. Your account, Page or Room and all its content will remain unchanged.';
    modal.hidden = false;
    var cancel = $('[data-fx-media-cancel]', modal); if (cancel) cancel.focus();
  }
  function closeMenus(except) {
    Array.prototype.forEach.call(document.querySelectorAll('.fx-media-menu-popover.is-open'), function (menu) {
      if (menu !== except) { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); }
    });
  }
  function positionMenu(toggle, menu) {
    var r = toggle.getBoundingClientRect(), w = 206;
    var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
    var top = r.bottom + 7;
    if (top + 112 > window.innerHeight - 8) top = Math.max(8, r.top - 112);
    menu.style.left = left + 'px'; menu.style.top = top + 'px';
  }
  function mountMenu(anchor, type, id, kind, currentPath, input, roomTitle) {
    if (!anchor || anchor.querySelector('[data-fx-media-menu-kind="' + kind + '"]')) return;
    var wrap = document.createElement('div'); wrap.className = 'fx-media-menu-anchor fx-media-menu-' + kind;
    wrap.setAttribute('data-fx-media-menu-kind', kind);
    var toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'fx-media-menu-toggle';
    toggle.setAttribute('aria-label', 'Manage ' + (kind === 'cover' ? 'cover photo' : 'profile picture')); toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = kind === 'cover' ? '<span aria-hidden="true">📷</span><b>Manage Cover</b><i>⌄</i>' : '<span aria-hidden="true">📷</span>';
    var menu = document.createElement('div'); menu.className = 'fx-media-menu-popover'; menu.setAttribute('aria-hidden', 'true');
    var change = document.createElement('button'); change.type = 'button'; change.className = 'fx-media-menu-item';
    change.innerHTML = '<span>📷</span><b>Change ' + (kind === 'cover' ? 'Cover' : 'Photo') + '</b>';
    var remove = document.createElement('button'); remove.type = 'button'; remove.className = 'fx-media-menu-item is-danger';
    remove.innerHTML = '<span>🗑</span><b>Remove ' + (kind === 'cover' ? 'Cover' : 'Photo') + '</b>';
    if (!currentPath) remove.hidden = true;
    menu.appendChild(change); menu.appendChild(remove);
    document.body.appendChild(menu);
    wrap.appendChild(toggle); anchor.appendChild(wrap);
    toggle.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var opening = !menu.classList.contains('is-open'); closeMenus(menu);
      if (opening) { positionMenu(toggle, menu); menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); toggle.setAttribute('aria-expanded', 'true'); }
      else { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); toggle.setAttribute('aria-expanded', 'false'); }
    });
    change.addEventListener('click', function () { closeMenus(); if (input) input.click(); else toast('Photo upload is not available on this screen.'); });
    remove.addEventListener('click', function () {
      closeMenus(); showConfirm({ type: type, id: id, kind: kind, label: roomTitle || '' });
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target) && !menu.contains(e.target)) { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); toggle.setAttribute('aria-expanded', 'false'); }
    });
    window.addEventListener('resize', function () { if (menu.classList.contains('is-open')) positionMenu(toggle, menu); });
    window.addEventListener('scroll', function () { if (menu.classList.contains('is-open')) { menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); toggle.setAttribute('aria-expanded', 'false'); } }, true);
  }
  function setRoomAvatarImage(host, path) {
    var img = document.createElement('img'); img.alt = 'Room profile picture'; img.src = fallbackAvatar;
    if (path && FX.mediaUrl) FX.mediaUrl(path).then(function (url) { if (url) img.src = url; }).catch(function () {});
    host.appendChild(img);
  }
  function uploadRoomAvatar(roomId, input) {
    input.addEventListener('change', function () {
      var file = input.files && input.files[0]; if (!file) return;
      if (!file.type || file.type.indexOf('image/') !== 0 || file.size > 12 * 1024 * 1024) { toast('Choose an image under 12 MB.'); input.value = ''; return; }
      toast('Uploading Room picture…');
      FX.upload(file, 'rooms').then(function (path) {
        return FX.client.rpc('frnxup_room_set_dashboard_media', { p_room_id: roomId, p_media_kind: 'avatar', p_media_path: path }).then(function (r) { if (r.error) throw r.error; });
      }).then(function () { toast('Room picture updated.'); location.reload(); }).catch(function (err) { toast(err && err.message ? err.message : 'Room picture could not be saved.'); }).then(function () { input.value = ''; });
    });
  }
  function performRemove() {
    if (!pending || !FX.client || !FX.user) return;
    var item = pending, field = item.kind === 'cover' ? 'cover_path' : 'avatar_path', request;
    var button = $('[data-fx-media-confirm]', $('#fx-media-remove-confirm'));
    if (button) { button.disabled = true; button.textContent = 'Removing…'; }
    if (item.type === 'profile') {
      request = FX.client.from('profiles').update((function(){var o={};o[field]=null;return o;}())).eq('id', item.id).select('id').maybeSingle();
    } else if (item.type === 'page') {
      request = FX.client.from('frnxup_pages').update((function(){var o={};o[field]=null;return o;}())).eq('id', item.id).eq('owner_user_id', FX.user.id).select('id').maybeSingle();
    } else {
      request = FX.client.rpc('frnxup_room_remove_dashboard_media', { p_room_id: item.id, p_media_kind: item.kind });
    }
    Promise.resolve(request).then(function (result) {
      if (result && result.error) throw result.error;
      if ((item.type === 'profile' || item.type === 'page') && (!result || !result.data)) throw new Error('You do not have permission to remove this picture, or it has already been removed.');
      closeConfirm(); toast('Picture removed. Your account and content are unchanged; the default image is now in use.'); location.reload();
    }).catch(function (error) {
      var copy = $('#fx-media-confirm-copy', $('#fx-media-remove-confirm'));
      if (copy) copy.textContent = error && error.message ? error.message : 'The picture could not be removed.';
      if (button) { button.disabled = false; button.textContent = 'Try Again'; }
    });
  }
  function setupPersonal() {
    var id = FX.user.id;
    return FX.client.from('profiles').select('id,avatar_path,cover_path').eq('id', id).maybeSingle().then(function (r) {
      if (r.error) throw r.error; if (!r.data) return;
      document.body.classList.add('fx-media-controls-ready');
      mountMenu($('#fx-cover'), 'profile', id, 'cover', r.data.cover_path, $('#fx-cover-file'));
      mountMenu($('.fx-avatar-holder'), 'profile', id, 'avatar', r.data.avatar_path, $('#fx-avatar-file'));
    });
  }
  function setupPage() {
    var id = param('id'), slug = param('slug'); if (!id && !slug && FX.activePageId) id = FX.activePageId(); if (!id && !slug) return Promise.resolve();
    var q = FX.client.from('frnxup_pages').select('id,name,owner_user_id,avatar_path,cover_path'); q = id ? q.eq('id', id) : q.eq('slug', slug);
    return q.maybeSingle().then(function (r) {
      if (r.error) throw r.error; if (!r.data || r.data.owner_user_id !== FX.user.id) return;
      document.body.classList.add('fx-media-controls-ready');
      mountMenu($('#page-cover'), 'page', r.data.id, 'cover', r.data.cover_path, $('#page-cover-input'));
      mountMenu($('#page-avatar-wrap'), 'page', r.data.id, 'avatar', r.data.avatar_path, $('#page-avatar-input'));
    });
  }
  function setupRoom() {
    var id = param('id'); if (!id || !$('#room-cover-hero')) return Promise.resolve();
    return FX.client.from('rooms').select('id,name,created_by,avatar_path,cover_path').eq('id', id).maybeSingle().then(function (r) {
      if (r.error) throw r.error; if (!r.data) return;
      var coverHero = $('#room-cover-hero'), heading = $('.fx-room-detail-heading'), avatar = $('#fx-room-dashboard-avatar-wrap');
      /* Display the Room's own identity to every signed-in visitor; edit controls remain owner/manager-only. */
      if (!avatar && heading) {
        avatar = document.createElement('div'); avatar.id = 'fx-room-dashboard-avatar-wrap'; avatar.className = 'fx-room-dashboard-avatar-wrap';
        setRoomAvatarImage(avatar, r.data.avatar_path);
        var title = $('.fx-room-title-wrap');
        heading.insertBefore(avatar, title || heading.firstChild);
      }
      return FX.client.rpc('frnxup_room_my_permissions', { p_room_id: id }).then(function (pr) {
        var perms = pr && pr.data && pr.data.permissions || [], allowed = r.data.created_by === FX.user.id || !!(pr && pr.data && pr.data.is_owner) || perms.indexOf('edit_room_info') >= 0;
        if (!allowed) return;
        document.body.classList.add('fx-media-controls-ready');
        mountMenu(coverHero, 'room', id, 'cover', r.data.cover_path, $('#room-cover-input'), r.data.name);
        if (avatar) {
          var avatarInput = document.createElement('input'); avatarInput.type = 'file'; avatarInput.accept = 'image/*'; avatarInput.hidden = true; document.body.appendChild(avatarInput);
          uploadRoomAvatar(id, avatarInput);
          mountMenu(avatar, 'room', id, 'avatar', r.data.avatar_path, avatarInput, r.data.name);
        }
      });
    });
  }
  function start() {
    if (!window.FX || !FX.client) return;
    FX.loadUser().then(function () {
      if (!FX.user) return; addStyles();
      if ($('#dash-avatar')) return setupPersonal();
      if ($('#page-avatar-wrap')) return setupPage();
      if ($('#room-cover-hero')) return setupRoom();
    }).catch(function (error) { if (window.console && console.warn) console.warn('Frnxup media controls could not initialize', error); });
  }
  document.addEventListener('DOMContentLoaded', start);
  window.FXDashboardMediaControls = { init: start };
})();
