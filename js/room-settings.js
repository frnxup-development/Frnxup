/* Frnxup Room Settings: dedicated Room management page. */
(function () {
  'use strict';
  var FX = window.FX;
  var $ = FX && FX.qs ? FX.qs : function (selector) { return document.querySelector(selector); };
  var roomId = new URLSearchParams(window.location.search).get('id') || '';
  var room = null;
  var members = [];
  var memberProfiles = {};
  var isOwner = false;
  var isManager = false;
  var friendRows = [];
  var friendSelected = {};
  var friendOffset = 0;
  var friendHasMore = false;
  var friendSlots = 0;
  var friendSearchTimer = null;
  var friendRequestSequence = 0;
  var saveBusy = false;

  function esc(value) { return FX && FX.esc ? FX.esc(value == null ? '' : String(value)) : String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]); }); }
  function toast(message) { if (FX && FX.toast) FX.toast(message); else { var box = $('#fx-toast'); if (box) { box.textContent = message; box.classList.add('show'); } } }
  function setStatus(message, kind) {
    var node = $('#room-settings-status');
    if (!node) return;
    node.textContent = message || '';
    node.dataset.kind = kind || 'info';
    node.hidden = !message;
  }
  function goChat() { window.location.href = '/Messages/chat.html?id=' + encodeURIComponent(roomId); }
  function initials(name) { return String(name || 'F').trim().slice(0, 1).toUpperCase(); }
  function avatarMarkup(url, name) {
    return url ? '<img src="' + esc(url) + '" alt="" loading="lazy">' : '<span>' + esc(initials(name)) + '</span>';
  }
  function profileFor(id) { return memberProfiles[id] || {}; }

  async function loadRoom() {
    setStatus('Loading Room settings…', 'info');
    var result = await FX.client.from('conversations')
      .select('id,kind,title,created_by,room_chat,room_description,room_avatar_path,conversation_members(user_id,role,joined_at,archived_at)')
      .eq('id', roomId).single();
    if (result.error) throw result.error;
    room = result.data;
    if (!room || room.kind !== 'group' || room.room_chat !== true) throw new Error('This conversation is not an active Frnxup Room.');
    members = (room.conversation_members || []).filter(function (member) { return !member.archived_at; });
    var mine = members.find(function (member) { return member.user_id === FX.user.id; });
    if (!mine) throw new Error('You are no longer a member of this Room.');
    isOwner = room.created_by === FX.user.id;
    isManager = isOwner || mine.role === 'admin';
    memberProfiles = {};
    if (members.length) {
      try {
        var profilesResult = await FX.client.rpc('frnxup_conversation_member_profiles', {
          p_conversation_ids: [roomId], p_user_ids: members.map(function (member) { return member.user_id; })
        });
        if (!profilesResult.error) (profilesResult.data || []).forEach(function (profile) { memberProfiles[profile.user_id] = profile; });
      } catch (_) {}
      members.forEach(function (member) {
        if (member.profiles && !memberProfiles[member.user_id]) memberProfiles[member.user_id] = member.profiles;
      });
    }
    await renderRoom();
    setStatus('', 'info');
  }

  async function renderRoom() {
    var name = room.title || 'Frnxup Room';
    var description = room.room_description || '';
    var avatar = room.room_avatar_path ? await FX.mediaUrl(room.room_avatar_path) : '';
    $('#room-settings-name').textContent = name;
    $('#room-settings-description').textContent = description || 'No Room description yet.';
    $('#room-settings-count').textContent = members.length + (members.length === 1 ? ' member' : ' members');
    $('#room-name-input').value = name;
    $('#room-description-input').value = description;
    var avatarNode = $('#room-settings-avatar');
    if (avatarNode) {
      if (avatar) avatarNode.innerHTML = '<img src="' + esc(avatar) + '" alt="' + esc(name) + ' Room picture">';
      else avatarNode.innerHTML = '<span aria-hidden="true">✦</span>';
    }
    $('#room-settings-role').textContent = isOwner ? 'Room owner · Admin' : (isManager ? 'Room admin' : 'Member');
    $('#room-settings-owner-tools').hidden = !isManager;
    $('#room-settings-room-details').hidden = !isManager;
    $('#room-settings-picture-button').hidden = !isManager;
    $('#room-settings-add-members').hidden = !isManager || members.length >= 2000;
    $('#room-settings-capacity').textContent = members.length.toLocaleString() + ' / 2,000 members';
    $('#room-settings-delete').hidden = !isOwner;
    $('#room-settings-leave').hidden = isOwner;
    $('#room-settings-owner-note').hidden = !isOwner;
    $('#room-settings-admin-note').hidden = !isManager || isOwner;
    $('#room-settings-admin-member-note').hidden = !isManager || isOwner;
    $('#room-settings-member-note').hidden = isManager;
    document.title = name + ' · Room Settings · Frnxup';
    renderMembers();
  }

  async function renderMembers() {
    var host = $('#room-settings-member-list');
    if (!host) return;
    var rows = await Promise.all(members.map(async function (member) {
      var profile = profileFor(member.user_id);
      var name = profile.display_name || profile.username || 'Frnxup member';
      var username = profile.username ? '@' + profile.username : '';
      var avatarUrl = profile.avatar_path ? await FX.profileAvatarUrl(profile, member.user_id) : '';
      var owner = member.user_id === room.created_by;
      var admin = owner || member.role === 'admin';
      var role = owner ? 'Owner · Admin' : (admin ? 'Admin' : 'Member');
      var actions = '';
      if (isManager && !owner && (!admin || isOwner)) {
        actions += '<button type="button" class="fx-room-settings-member-action" data-room-action="' + (admin ? 'demote' : 'promote') + '" data-user-id="' + esc(member.user_id) + '" aria-label="' + (admin ? 'Remove admin role from ' : 'Appoint ') + esc(name) + ' ' + (admin ? '' : 'as Room admin') + '" title="' + (admin ? 'Remove admin role' : 'Make admin') + '">' + (admin ? '★' : '＋') + '</button>';
      }
      if (isManager && !owner && (!admin || isOwner)) {
        actions += '<button type="button" class="fx-room-settings-member-action is-remove" data-room-action="remove" data-user-id="' + esc(member.user_id) + '" aria-label="Remove ' + esc(name) + ' from Room" title="Remove member">×</button>';
      }
      return '<article class="fx-room-settings-member tag" data-member-id="' + esc(member.user_id) + '"><span class="fx-room-settings-member-avatar">' + avatarMarkup(avatarUrl, name) + '</span><span class="fx-room-settings-member-copy"><b>' + esc(name) + '</b><small>' + esc(username || role) + '</small></span><span class="fx-room-settings-role ' + (admin ? 'is-admin' : '') + '">' + esc(role) + '</span><span class="fx-room-settings-member-actions">' + actions + '</span></article>';
    }));
    host.innerHTML = rows.join('') || '<div class="fx-room-settings-empty">No Room members were found.</div>';
    var admins = members.filter(function (member) { return member.user_id === room.created_by || member.role === 'admin'; }).length;
    $('#room-settings-admin-count').textContent = admins + (admins === 1 ? ' administrator' : ' administrators');
  }

  async function saveDetails(event) {
    event.preventDefault();
    if (!isManager || saveBusy) return;
    var title = $('#room-name-input').value.trim();
    var description = $('#room-description-input').value.trim();
    if (title.length < 3 || title.length > 60) { setStatus('Room names must contain between 3 and 60 characters.', 'error'); return; }
    if (description.length > 300) { setStatus('Room descriptions must be 300 characters or fewer.', 'error'); return; }
    saveBusy = true;
    var button = $('#room-settings-save-details');
    button.disabled = true;
    button.textContent = 'Saving…';
    try {
      var result = await FX.client.rpc('frnxup_message_room_update', {
        p_conversation_id: roomId, p_title: title, p_description: description, p_avatar_path: null
      });
      if (result.error) throw result.error;
      toast('Room details saved.');
      await loadRoom();
    } catch (error) { setStatus(error.message || 'Room details could not be saved.', 'error'); }
    finally { saveBusy = false; button.disabled = false; button.textContent = 'Save changes'; }
  }

  async function uploadPicture(file) {
    if (!isManager || !file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type || '')) throw new Error('Choose a JPG, PNG or WebP image.');
    if (file.size > 8 * 1024 * 1024) throw new Error('Room pictures must be 8 MB or smaller.');
    var image = file;
    if (window.createImageBitmap && window.OffscreenCanvas) {
      try {
        var bitmap = await window.createImageBitmap(file);
        var side = Math.min(bitmap.width, bitmap.height);
        var canvas = new OffscreenCanvas(512, 512);
        var ctx = canvas.getContext('2d');
        ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 512, 512);
        image = await canvas.convertToBlob({ type: 'image/webp', quality: 0.86 });
        bitmap.close();
      } catch (_) { image = file; }
    }
    var ext = image.type === 'image/webp' ? 'webp' : (image.type === 'image/png' ? 'png' : 'jpg');
    var path = FX.user.id + '/room-avatars/' + roomId + '-' + Date.now() + '.' + ext;
    var upload = await FX.client.storage.from('frnxup-media').upload(path, image, {
      upsert: false, contentType: image.type || file.type, cacheControl: '3600'
    });
    if (upload.error) throw upload.error;
    var updated = await FX.client.rpc('frnxup_message_room_update', {
      p_conversation_id: roomId, p_title: null, p_description: null, p_avatar_path: path
    });
    if (updated.error) {
      try { await FX.client.storage.from('frnxup-media').remove([path]); } catch (_) {}
      throw updated.error;
    }
    toast('Room picture updated.');
    await loadRoom();
  }

  function openAddMembers() {
    if (!isManager) return;
    friendRows = [];
    friendSelected = {};
    friendOffset = 0;
    friendHasMore = false;
    friendSlots = Math.max(0, 2000 - members.length);
    if (!friendSlots) { toast('This Room has reached its 2,000-member limit.'); return; }
    $('#room-friend-search').value = '';
    $('#room-friend-modal').hidden = false;
    loadFriendPage(true, '').catch(function (error) { setFriendStatus(error.message || 'Friends could not be loaded.', 'error'); });
  }
  function setFriendStatus(text, kind) {
    var node = $('#room-friend-status');
    if (!node) return;
    node.textContent = text || '';
    node.dataset.kind = kind || 'info';
    node.hidden = !text;
  }
  function renderFriends() {
    var host = $('#room-friend-results');
    var selectedCount = Object.keys(friendSelected).filter(function (id) { return friendSelected[id]; }).length;
    $('#room-friend-selected').textContent = selectedCount + ' of ' + friendSlots + ' available places selected';
    $('#room-friend-submit').disabled = selectedCount < 1 || selectedCount > friendSlots;
    if (!friendRows.length) { host.innerHTML = '<div class="fx-room-settings-empty">No matching friends found.</div>'; return; }
    host.innerHTML = friendRows.map(function (person) {
      var selected = !!friendSelected[person.id];
      var name = person.display_name || person.username || 'Frnxup friend';
      var avatar = person.avatar_url ? '<img src="' + esc(person.avatar_url) + '" alt="" loading="lazy">' : '<span>' + esc(initials(name)) + '</span>';
      return '<button type="button" class="fx-room-settings-friend' + (selected ? ' is-selected' : '') + '" data-friend-id="' + esc(person.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '"><span class="fx-room-settings-friend-avatar">' + avatar + '</span><span class="fx-room-settings-friend-copy"><b>' + esc(name) + '</b><small>@' + esc(person.username || 'member') + '</small></span><span class="fx-room-settings-friend-check">' + (selected ? '✓' : '+') + '</span></button>';
    }).join('') + (friendHasMore ? '<button class="fx-room-settings-friend-more" type="button" id="room-friend-more">Show more friends</button>' : '');
  }
  async function loadFriendPage(reset, query) {
    var seq = ++friendRequestSequence;
    if (reset) { friendRows = []; friendOffset = 0; friendHasMore = false; $('#room-friend-results').innerHTML = '<div class="fx-room-settings-empty">Finding your friends…</div>'; }
    setFriendStatus('Loading accepted Frnxup friends…', 'info');
    var result = await FX.client.rpc('frnxup_message_room_available_friends', {
      p_conversation_id: roomId, p_query: query || '', p_limit: 40, p_offset: friendOffset
    });
    if (result.error) throw result.error;
    if (seq !== friendRequestSequence) return;
    var rows = await Promise.all((result.data || []).map(async function (person) {
      var avatarUrl = person.avatar_path ? await FX.profileAvatarUrl(person, person.id) : '';
      return Object.assign({}, person, { avatar_url: avatarUrl });
    }));
    if (seq !== friendRequestSequence) return;
    friendRows = friendRows.concat(rows);
    friendOffset += rows.length;
    friendHasMore = rows.length === 40;
    renderFriends();
    setFriendStatus('', 'info');
  }
  async function submitFriendAdd() {
    var selected = Object.keys(friendSelected).filter(function (id) { return friendSelected[id]; });
    if (!selected.length || selected.length > friendSlots) return;
    var button = $('#room-friend-submit');
    button.disabled = true;
    button.textContent = 'Adding…';
    var failed = [];
    try {
      for (var i = 0; i < selected.length; i += 1) {
        var result = await FX.client.rpc('frnxup_message_room_manage_member', {
          p_conversation_id: roomId, p_user_id: selected[i], p_action: 'add'
        });
        if (result.error) failed.push(result.error.message || 'A friend could not be added.');
      }
      $('#room-friend-modal').hidden = true;
      if (failed.length) toast((selected.length - failed.length) + ' friend(s) added. ' + failed[0]);
      else toast(selected.length + ' friend(s) added to this Room.');
      await loadRoom();
    } finally {
      button.textContent = 'Add selected friends';
      button.disabled = false;
    }
  }

  async function runMemberAction(button) {
    if (!isManager) return;
    var userId = button.dataset.userId;
    var action = button.dataset.roomAction;
    var member = members.find(function (item) { return item.user_id === userId; });
    var profile = profileFor(userId);
    var name = profile.display_name || profile.username || 'this member';
    var question = action === 'remove' ? 'Remove ' + name + ' from this Room?' : action === 'promote' ? 'Appoint ' + name + ' as a Room admin?' : 'Remove the Room admin role from ' + name + '?';
    if (!window.confirm(question)) return;
    button.disabled = true;
    var result = await FX.client.rpc('frnxup_message_room_manage_member', {
      p_conversation_id: roomId, p_user_id: userId, p_action: action
    });
    if (result.error) { button.disabled = false; throw result.error; }
    toast(action === 'remove' ? 'Member removed from the Room.' : action === 'promote' ? 'Room admin appointed.' : 'Admin role removed.');
    await loadRoom();
  }

  async function leaveRoom() {
    if (isOwner) return;
    if (!window.confirm('Leave this Room? You will no longer receive its messages or calls.')) return;
    var result = await FX.client.rpc('frnxup_message_room_leave', { p_conversation_id: roomId });
    if (result.error) throw result.error;
    window.location.href = '/Messages/index.html';
  }
  async function deleteRoom() {
    if (!isOwner) return;
    if (!window.confirm('Delete this Room for all members? Its messages and call history will be removed. This cannot be undone.')) return;
    var result = await FX.client.rpc('frnxup_message_room_delete', { p_conversation_id: roomId });
    if (result.error) throw result.error;
    window.location.href = '/Messages/index.html';
  }

  function bindEvents() {
    $('#room-settings-back').addEventListener('click', function (event) { event.preventDefault(); goChat(); });
    $('#room-settings-add-members').addEventListener('click', openAddMembers);
    $('#room-settings-picture-button').addEventListener('click', function () { $('#room-settings-picture-file').click(); });
    $('#room-settings-picture-file').addEventListener('change', function (event) {
      var file = event.target.files && event.target.files[0];
      uploadPicture(file).catch(function (error) { setStatus(error.message || 'Room picture could not be updated.', 'error'); }).finally(function () { event.target.value = ''; });
    });
    $('#room-settings-details-form').addEventListener('submit', function (event) { saveDetails(event).catch(function (error) { setStatus(error.message || 'Room details could not be saved.', 'error'); }); });
    $('#room-settings-member-list').addEventListener('click', function (event) {
      var button = event.target.closest('[data-room-action]');
      if (!button) return;
      runMemberAction(button).catch(function (error) { toast(error.message || 'The member action could not be completed.'); });
    });
    $('#room-settings-leave').addEventListener('click', function () { leaveRoom().catch(function (error) { toast(error.message || 'Could not leave this Room.'); }); });
    $('#room-settings-delete').addEventListener('click', function () { deleteRoom().catch(function (error) { toast(error.message || 'Could not delete this Room.'); }); });
    $('#room-friend-close').addEventListener('click', function () { $('#room-friend-modal').hidden = true; });
    $('#room-friend-modal').addEventListener('click', function (event) { if (event.target === $('#room-friend-modal')) $('#room-friend-modal').hidden = true; });
    $('#room-friend-search').addEventListener('input', function () {
      if (friendSearchTimer) window.clearTimeout(friendSearchTimer);
      var query = this.value;
      friendSearchTimer = window.setTimeout(function () { loadFriendPage(true, query).catch(function (error) { setFriendStatus(error.message || 'Friends could not be loaded.', 'error'); }); }, 220);
    });
    $('#room-friend-results').addEventListener('click', function (event) {
      var button = event.target.closest('[data-friend-id]');
      if (button) {
        var id = button.dataset.friendId;
        var count = Object.keys(friendSelected).filter(function (key) { return friendSelected[key]; }).length;
        if (!friendSelected[id] && count >= friendSlots) { toast('This Room has no more open member places.'); return; }
        friendSelected[id] = !friendSelected[id];
        renderFriends();
        return;
      }
      if (event.target.closest('#room-friend-more')) loadFriendPage(false, $('#room-friend-search').value).catch(function (error) { setFriendStatus(error.message || 'More friends could not be loaded.', 'error'); });
    });
    $('#room-friend-submit').addEventListener('click', function () { submitFriendAdd().catch(function (error) { setFriendStatus(error.message || 'Selected friends could not be added.', 'error'); }); });
  }

  document.addEventListener('DOMContentLoaded', async function () {
    try {
      if (!roomId) throw new Error('Room ID is missing. Open Room Settings from a Room conversation.');
      if (!FX || !FX.client) throw new Error('Frnxup is still connecting. Refresh this page and try again.');
      var user = await FX.loadUser();
      if (!user) {
        var next = window.location.pathname + window.location.search;
        window.location.href = '/Auth/index.html?next=' + encodeURIComponent(next);
        return;
      }
      bindEvents();
      await loadRoom();
    } catch (error) {
      setStatus(error.message || 'Room settings could not be loaded.', 'error');
      var sections = document.querySelectorAll('.fx-room-settings-hero,.fx-room-settings-owner-tools,.fx-room-settings-card,.fx-room-settings-danger');
      Array.prototype.forEach.call(sections, function (section) { section.hidden = true; });
    }
  });
})();
