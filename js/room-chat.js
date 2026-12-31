/* Frnxup Room Chat management: creator/admin actions, pinned messages and room lifecycle. */
(function () {
  'use strict';
  var observer = null;
  var activeConversationId = '';
  var pinnedIds = {};
  var refreshTimer = null;
  var roomFriendIds = [];
  var roomFriendRows = [];
  var roomFriendSelected = {};
  var roomFriendSlots = 0;
  var roomFriendOffset = 0;
  var roomFriendHasMore = false;
  var roomFriendSearchTimer = null;
  var roomFriendRequestSeq = 0;
  var FX = window.FX;

  function roomCard() { return document.getElementById('chat-card'); }
  function isRoom() { var card = roomCard(); return !!(card && card.dataset.roomChat === 'true'); }
  function roomId() { var card = roomCard(); return card ? card.dataset.conversationId || '' : ''; }
  function isManager() { var card = roomCard(); return !!(card && card.dataset.roomManager === 'true'); }
  function isOwner() { var card = roomCard(); return !!(card && card.dataset.roomOwner && FX && FX.user && card.dataset.roomOwner === FX.user.id); }
  function toast(message) { if (FX && FX.toast) FX.toast(message); }
  function ensurePinnedBanner() {
    var banner = document.getElementById('fx-room-pinned-banner');
    if (banner) return banner;
    banner = document.createElement('div');
    banner.id = 'fx-room-pinned-banner';
    banner.className = 'fx-room-pinned-banner';
    banner.hidden = true;
    var messages = document.getElementById('chat-messages');
    if (messages && messages.parentNode) messages.parentNode.insertBefore(banner, messages);
    return banner;
  }
  function refreshPinned() {
    if (!isRoom() || !FX || !FX.client || !FX.user) return Promise.resolve();
    var id = roomId();
    return FX.client.from('message_room_pins')
      .select('id,message_id,created_at,messages(id,body,media_type,sender_id,created_at,profiles(display_name,username))')
      .eq('conversation_id', id).order('created_at', { ascending: false }).limit(4)
      .then(function (result) {
        if (result.error) throw result.error;
        pinnedIds = {};
        var rows = result.data || [];
        rows.forEach(function (row) { pinnedIds[row.message_id] = true; });
        var banner = ensurePinnedBanner();
        if (!rows.length) { banner.hidden = true; banner.innerHTML = ''; return; }
        banner.hidden = false;
        banner.innerHTML = '<span class="fx-room-pinned-icon" aria-hidden="true">📌</span><div class="fx-room-pinned-copy"><b>Pinned in this Room</b><span>' + rows.map(function (row) {
          var message = row.messages || {};
          var label = (message.body || (message.media_type ? 'Shared ' + message.media_type : 'Pinned message')).replace(/\s+/g, ' ').slice(0, 110);
          return '<button type="button" data-room-jump-message="' + row.message_id + '">' + FX.esc(label) + '</button>';
        }).join('') + '</div>' + (isManager() ? '<button type="button" class="fx-room-pinned-manage" data-room-unpin-list aria-label="Manage pinned messages" title="Manage pinned messages">⋯</button>' : '');
        decoratePinButtons();
      }).catch(function (error) { console.warn('[Frnxup Room] Pinned messages could not be loaded:', error); });
  }
  function decoratePinButtons() {
    var host = document.getElementById('chat-messages');
    if (!host || !isRoom() || !isManager()) return;
    Array.prototype.forEach.call(host.querySelectorAll('.message-bubble[data-message-id]'), function (bubble) {
      var id = bubble.dataset.messageId;
      var button = bubble.querySelector('[data-room-pin-message]');
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'fx-room-pin-message';
        button.setAttribute('data-room-pin-message', id);
        button.setAttribute('aria-label', 'Pin message in Room');
        button.title = 'Pin message in Room';
        button.textContent = '📌';
        var time = bubble.querySelector('.message-time');
        if (time) time.insertAdjacentElement('beforebegin', button); else bubble.appendChild(button);
      }
      var pinned = !!pinnedIds[id];
      button.classList.toggle('is-pinned', pinned);
      button.setAttribute('aria-pressed', pinned ? 'true' : 'false');
      button.title = pinned ? 'Unpin message from Room' : 'Pin message in Room';
    });
  }
  function bindMessageObserver() {
    var host = document.getElementById('chat-messages');
    if (!host || host.dataset.fxRoomPinsObserver === 'true') return;
    host.dataset.fxRoomPinsObserver = 'true';
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(function () { decoratePinButtons(); });
      observer.observe(host, { childList: true, subtree: true });
    }
  }
  function openPrompt(message, initial) {
    if (window.FrnxupPrompts && window.FrnxupPrompts.prompt) return window.FrnxupPrompts.prompt(message, initial || '');
    return Promise.resolve(window.prompt(message, initial || ''));
  }
  function confirmAction(message) {
    if (window.FrnxupPrompts && window.FrnxupPrompts.confirm) return window.FrnxupPrompts.confirm(message);
    return Promise.resolve(window.confirm(message));
  }
  function renderRoomFriendPicker() {
    var host = document.getElementById('fx-room-add-results');
    if (!host) return;
    if (!roomFriendRows.length) { host.innerHTML = '<div class="empty">No matching friends found.</div>'; return; }
    host.innerHTML = roomFriendRows.map(function (person) {
      var selected = !!roomFriendSelected[person.id];
      var avatar = person.avatar_url ? '<img src="' + FX.esc(person.avatar_url) + '" alt="" loading="lazy">' : '<span>' + FX.esc((person.display_name || person.username || 'F').slice(0,1).toUpperCase()) + '</span>';
      return '<button type="button" class="fx-room-add-row' + (selected ? ' is-selected' : '') + '" data-room-friend="' + person.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '"><span class="fx-room-add-avatar">' + avatar + '</span><span class="fx-room-add-name"><b>' + FX.esc(person.display_name || person.username || 'Frnxup friend') + '</b><small>@' + FX.esc(person.username || 'member') + '</small></span><span class="fx-room-add-check">' + (selected ? '✓' : '+') + '</span></button>';
    }).join('') + (roomFriendHasMore ? '<button type="button" class="fx-room-add-more" id="fx-room-add-more">Show more friends</button>' : '');
  }
  async function loadRoomFriendPage(reset, query) {
    var requestSeq = ++roomFriendRequestSeq;
    if (reset) { roomFriendRows = []; roomFriendOffset = 0; roomFriendHasMore = false; }
    var host = document.getElementById('fx-room-add-results');
    if (host && reset) host.innerHTML = '<div class="empty">Finding your friends…</div>';
    var result = await FX.client.rpc('frnxup_message_room_available_friends', {
      p_conversation_id: roomId(), p_query: query || '', p_limit: 50, p_offset: roomFriendOffset
    });
    if (result.error) throw result.error;
    if (requestSeq !== roomFriendRequestSeq) return;
    var rows = await Promise.all((result.data || []).map(async function (person) {
      return Object.assign({}, person, { avatar_url: person.avatar_path ? await FX.profileAvatarUrl(person, person.id) : '' });
    }));
    if (requestSeq !== roomFriendRequestSeq) return;
    roomFriendRows = roomFriendRows.concat(rows);
    roomFriendOffset += rows.length;
    roomFriendHasMore = rows.length === 50;
    renderRoomFriendPicker();
    updateRoomFriendCount();
  }
  function updateRoomFriendCount() {
    var count = Object.keys(roomFriendSelected).filter(function (id) { return roomFriendSelected[id]; }).length;
    var label = document.getElementById('fx-room-add-selected');
    var submit = document.getElementById('fx-room-add-submit');
    var counter = document.getElementById('fx-room-add-count');
    if (label) label.textContent = count + ' of ' + roomFriendSlots + ' available slots selected';
    if (counter) counter.textContent = 'This Room has ' + roomFriendSlots + ' open place' + (roomFriendSlots === 1 ? '' : 's') + '. Only accepted Frnxup friends can be added.';
    if (submit) submit.disabled = count < 1 || count > roomFriendSlots;
  }
  async function addRoomFriend() {
    var modal = document.getElementById('fx-room-add-modal');
    if (!modal) return;
    var existing = await FX.client.from('conversation_members').select('user_id').eq('conversation_id', roomId());
    if (existing.error) throw existing.error;
    roomFriendSlots = Math.max(0, 2000 - (existing.data || []).length);
    if (!roomFriendSlots) throw new Error('This Room has reached its 2,000-member limit.');
    roomFriendSelected = {};
    var search = document.getElementById('fx-room-add-search');
    if (search) search.value = '';
    modal.hidden = false;
    await loadRoomFriendPage(true, '');
  }
  async function submitRoomFriendAdd() {
    var selected = Object.keys(roomFriendSelected).filter(function (id) { return roomFriendSelected[id]; });
    if (!selected.length) return;
    var submit = document.getElementById('fx-room-add-submit');
    if (submit) { submit.disabled = true; submit.textContent = 'Adding…'; }
    var failures = [];
    try {
      for (var i = 0; i < selected.length; i += 1) {
        var result = await FX.client.rpc('frnxup_message_room_manage_member', { p_conversation_id: roomId(), p_user_id: selected[i], p_action: 'add' });
        if (result.error) failures.push(result.error.message || 'A friend could not be added.');
      }
      var modal = document.getElementById('fx-room-add-modal'); if (modal) modal.hidden = true;
      if (failures.length) toast((selected.length - failures.length) + ' friend(s) added. ' + failures[0]);
      else toast(selected.length + ' friend(s) added to this Room.');
      location.reload();
    } catch (error) {
      if (submit) { submit.disabled = false; submit.textContent = 'Add selected friends'; }
      throw error;
    }
  }
  async function updateRoomInfo() {
    var card = roomCard();
    var currentName = card && card.dataset.roomName || 'Frnxup Room';
    var title = await openPrompt('Room name (3–60 characters)', currentName);
    if (title === null || title === undefined) return;
    title = String(title).trim();
    if (title.length < 3 || title.length > 60) throw new Error('Room names must contain between 3 and 60 characters.');
    var currentDescription = document.getElementById('fx-room-description-label')?.textContent || '';
    var description = await openPrompt('Room description (optional, up to 300 characters)', currentDescription);
    if (description === null || description === undefined) return;
    var result = await FX.client.rpc('frnxup_message_room_update', {
      p_conversation_id: roomId(), p_title: title, p_description: String(description).trim(), p_avatar_path: null
    });
    if (result.error) throw result.error;
    toast('Room details updated.');
    location.reload();
  }
  async function memberAction(button) {
    var memberId = button.dataset.roomMemberId;
    var action = button.dataset.roomMemberAction;
    var name = (button.closest('.tag')?.querySelector('b')?.textContent || 'this member').trim();
    var question = action === 'remove' ? 'Remove ' + name + ' from this Room?' : action === 'promote' ? 'Appoint ' + name + ' as a Room admin?' : 'Remove the admin role from ' + name + '?';
    if (!await confirmAction(question)) return;
    button.disabled = true;
    try {
      var result = await FX.client.rpc('frnxup_message_room_manage_member', { p_conversation_id: roomId(), p_user_id: memberId, p_action: action });
      if (result.error) throw result.error;
      toast(action === 'remove' ? 'Member removed from the Room.' : action === 'promote' ? 'Room admin appointed.' : 'Room admin role removed.');
      location.reload();
    } catch (error) { button.disabled = false; throw error; }
  }
  async function roomLifecycle(action) {
    if (action === 'leave') {
      if (!await confirmAction('Leave this Room? You will no longer receive its messages or calls.')) return;
      var leave = await FX.client.rpc('frnxup_message_room_leave', { p_conversation_id: roomId() });
      if (leave.error) throw leave.error;
      location.href = '/Messages/index.html';
      return;
    }
    if (action === 'delete') {
      if (!await confirmAction('Delete this Room for all members? Its messages and call history will be removed. This cannot be undone.')) return;
      var remove = await FX.client.rpc('frnxup_message_room_delete', { p_conversation_id: roomId() });
      if (remove.error) throw remove.error;
      location.href = '/Messages/index.html';
    }
  }

  async function uploadRoomPicture(file) {
    if (!file || !FX || !FX.user || !FX.client) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type || '')) throw new Error('Choose a JPG, PNG or WebP image.');
    if (file.size > 8 * 1024 * 1024) throw new Error('Room pictures must be 8 MB or smaller.');
    var image = file;
    if (window.createImageBitmap && window.OffscreenCanvas) {
      try {
        var bitmap = await createImageBitmap(file);
        var side = Math.min(bitmap.width, bitmap.height);
        var canvas = new OffscreenCanvas(512, 512);
        var context = canvas.getContext('2d');
        context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 512, 512);
        image = await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 });
        bitmap.close();
      } catch (_) { image = file; }
    }
    var ext = image.type === 'image/webp' ? 'webp' : (image.type === 'image/png' ? 'png' : 'jpg');
    var path = FX.user.id + '/room-avatars/' + roomId() + '-' + Date.now() + '.' + ext;
    var upload = await FX.client.storage.from('frnxup-media').upload(path, image, { upsert: false, contentType: image.type || file.type, cacheControl: '3600' });
    if (upload.error) throw upload.error;
    var update = await FX.client.rpc('frnxup_message_room_update', { p_conversation_id: roomId(), p_title: null, p_description: null, p_avatar_path: path });
    if (update.error) {
      try { await FX.client.storage.from('frnxup-media').remove([path]); } catch (_) {}
      throw update.error;
    }
    toast('Room picture updated.');
    location.reload();
  }

  async function togglePin(button) {
    var messageId = button.dataset.roomPinMessage;
    var pinned = !!pinnedIds[messageId];
    button.disabled = true;
    try {
      var result = await FX.client.rpc('frnxup_message_room_pin', { p_conversation_id: roomId(), p_message_id: messageId, p_pin: !pinned });
      if (result.error) throw result.error;
      toast(pinned ? 'Message unpinned.' : 'Message pinned in this Room.');
      await refreshPinned();
    } finally { button.disabled = false; }
  }
  function showPinnedList() {
    var host = ensurePinnedBanner();
    if (!host || !host.querySelectorAll) return;
    var rows = Array.prototype.slice.call(host.querySelectorAll('[data-room-jump-message]'));
    if (!rows.length) return toast('There are no pinned messages.');
    toast('Tap a pinned message to jump to it.');
  }
  document.addEventListener('click', function (event) {
    if (!isRoom()) return;
    var roomSettings = event.target.closest('#chat-settings-trigger');
    if (roomSettings) {
      event.preventDefault();
      event.stopImmediatePropagation();
      window.location.href = '/Messages/room-settings.html?id=' + encodeURIComponent(roomId());
      return;
    }
    var add = event.target.closest('#group-add-member');
    var info = event.target.closest('#group-open-comments');
    var member = event.target.closest('[data-room-member-action]');
    var leave = event.target.closest('#fx-room-leave-action');
    var remove = event.target.closest('#fx-room-delete-action');
    var pin = event.target.closest('[data-room-pin-message]');
    var jump = event.target.closest('[data-room-jump-message]');
    var pinnedMenu = event.target.closest('[data-room-unpin-list]');
    var pictureButton = event.target.closest('#fx-room-picture-button');
    var closeAdd = event.target.closest('#fx-room-add-close');
    var addFriend = event.target.closest('[data-room-friend]');
    var submitAdd = event.target.closest('#fx-room-add-submit');
    var loadMore = event.target.closest('#fx-room-add-more');
    if (!(add || info || member || leave || remove || pin || jump || pinnedMenu || pictureButton || closeAdd || addFriend || submitAdd || loadMore)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    Promise.resolve().then(function () {
      if (add) return addRoomFriend();
      if (info) return updateRoomInfo();
      if (closeAdd) { var addModal = document.getElementById('fx-room-add-modal'); if (addModal) addModal.hidden = true; return; }
      if (addFriend) { var friendId = addFriend.dataset.roomFriend; var picked = !!roomFriendSelected[friendId]; var pickedCount = Object.keys(roomFriendSelected).filter(function (id) { return roomFriendSelected[id]; }).length; if (!picked && pickedCount >= roomFriendSlots) return toast('This Room has no more open member places.'); roomFriendSelected[friendId] = !picked; renderRoomFriendPicker(document.getElementById('fx-room-add-search')?.value || ''); updateRoomFriendCount(); return; }
      if (submitAdd) return submitRoomFriendAdd();
      if (loadMore) return loadRoomFriendPage(false, document.getElementById('fx-room-add-search')?.value || '');
      if (pictureButton) { var picker = document.getElementById('fx-room-picture-file'); if (picker) picker.click(); return; }
      if (member) return memberAction(member);
      if (leave) return roomLifecycle('leave');
      if (remove) return roomLifecycle('delete');
      if (pin) return togglePin(pin);
      if (jump) {
        var bubble = document.querySelector('.message-bubble[data-message-id="' + jump.dataset.roomJumpMessage + '"]');
        if (bubble) { bubble.scrollIntoView({ behavior: 'smooth', block: 'center' }); bubble.classList.add('fx-room-pinned-highlight'); setTimeout(function () { bubble.classList.remove('fx-room-pinned-highlight'); }, 1600); }
        return;
      }
      if (pinnedMenu) return showPinnedList();
    }).catch(function (error) { toast(error && error.message ? error.message : 'The Room action could not be completed.'); });
  }, true);

  document.addEventListener('input', function (event) {
    if (event.target && event.target.id === 'fx-room-add-search' && isRoom()) {
      if (roomFriendSearchTimer) clearTimeout(roomFriendSearchTimer);
      roomFriendSearchTimer = setTimeout(function () { loadRoomFriendPage(true, event.target.value).catch(function (error) { toast(error.message || 'Friends could not be loaded.'); }); }, 220);
    }
  });
  document.addEventListener('change', function (event) {
    if (event.target && event.target.id === 'fx-room-picture-file' && event.target.files && event.target.files[0] && isRoom()) {
      uploadRoomPicture(event.target.files[0]).catch(function (error) { toast(error && error.message ? error.message : 'Room picture could not be updated.'); }).finally(function () { event.target.value = ''; });
    }
  });

  function syncRoom() {
    if (!isRoom() || !FX || !FX.user || !FX.client) return;
    var id = roomId();
    if (id === activeConversationId) return;
    activeConversationId = id;
    bindMessageObserver();
    refreshPinned();
  }
  if (typeof MutationObserver !== 'undefined') {
    var card = roomCard();
    if (card) {
      new MutationObserver(syncRoom).observe(card, { attributes: true, attributeFilter: ['data-room-chat','data-conversation-id','data-room-manager'] });
    }
  }
  setInterval(syncRoom, 700);
  document.addEventListener('DOMContentLoaded', syncRoom);
  window.addEventListener('frnxup:room-chat-refresh', syncRoom);
})();
