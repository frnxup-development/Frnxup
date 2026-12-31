(function () {
  'use strict';
  var $ = function (selector) { return document.querySelector(selector); };
  var context = new URLSearchParams(location.search).get('context') || '';
  var isStoryContext = context.indexOf('story-') === 0;
  var contextKey = 'frnxup-post-tag-context-' + context;
  var selection = [], friends = [], roomMemberIds = null, friendIds = Object.create(null), searchTimer = null;
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function status(message) { var node = $('#fx-tag-status'); if (node) node.textContent = message || ''; }
  function toast(message) { if (window.FX && FX.toast) FX.toast(message); else status(message); }
  function byId(items) { var map = Object.create(null); (items || []).forEach(function (item) { map[String(item.id)] = item; }); return map; }
  function getContext() { try { return JSON.parse(localStorage.getItem(contextKey) || 'null'); } catch (_) { return null; } }
  function hydrateAvatars(items) {
    return Promise.all((items || []).map(function (person) {
      if (!person.avatar_path || !window.FX || !FX.mediaUrl) return Promise.resolve(person);
      return FX.mediaUrl(person.avatar_path).then(function (url) { person._avatar = url || ''; return person; }).catch(function () { person._avatar = ''; return person; });
    }));
  }
  function selectedIds() { return byId(selection); }
  function renderSelected() {
    var host = $('#fx-tag-selected-chips'), wrap = $('#fx-tag-selected-wrap'), count = $('#fx-tag-selected-count'), footer = $('#fx-tag-footer-count');
    if (wrap) wrap.hidden = !selection.length;
    if (count) count.textContent = selection.length + ' / 20';
    if (footer) footer.textContent = selection.length + (selection.length === 1 ? ' person selected' : ' people selected');
    if (host) host.innerHTML = selection.map(function (person) { return '<span class="fx-tag-chip">@' + esc(person.username || person.display_name || 'friend') + '<button type="button" data-remove-tag="' + esc(person.id) + '" aria-label="Remove ' + esc(person.display_name || person.username || 'friend') + '">×</button></span>'; }).join('');
  }
  function renderRows(items, globalSearch) {
    var host = $('#fx-tag-friends-list'), chosen = selectedIds();
    var rows = items || [];
    if (!host) return;
    if (!rows.length) {
      host.innerHTML = '<div class="fx-tag-empty"><b>' + (globalSearch ? 'No Frnxup users found' : 'No friend suggestions yet') + '</b><small>' + (globalSearch ? 'Try another name or username.' : 'Accepted friends will appear here when your connections are available.') + '</small></div>';
      $('#fx-tag-result-count').textContent = '0 people'; return;
    }
    $('#fx-tag-result-count').textContent = rows.length + (rows.length === 1 ? ' person' : ' people');
    host.innerHTML = rows.map(function (person) {
      var id = String(person.id), name = person.display_name || person.username || 'Frnxup member', username = person.username || 'member';
      var isFriend = !!friendIds[id], inRoom = !roomMemberIds || !!roomMemberIds[id], canTag = isFriend && inRoom, selected = !!chosen[id];
      var avatar = person._avatar ? '<img src="' + esc(person._avatar) + '" alt="">' : esc(String(name).charAt(0).toUpperCase());
      var note = !isFriend ? 'Add this person as a friend to tag them' : (!inRoom ? 'This person is not a member of this Room' : (selected ? (isStoryContext ? 'Selected for this story' : 'Selected for this post') : 'Frnxup friend'));
      return '<label class="fx-tag-person-row ' + (selected ? 'is-selected ' : '') + (!canTag ? 'is-disabled' : '') + '"><span class="fx-tag-avatar">' + avatar + '</span><span class="fx-tag-person-copy"><b>' + esc(name) + '</b><small>@' + esc(username) + '</small><span class="fx-tag-person-state">' + esc(note) + '</span></span><input class="fx-tag-check" type="checkbox" data-tag-person="' + esc(id) + '" ' + (selected ? 'checked' : '') + (canTag ? '' : 'disabled') + ' aria-label="Tag ' + esc(name) + '"></label>';
    }).join('');
  }
  function searchUsers(term) {
    var host = $('#fx-tag-friends-list');
    if (!term || term.length < 2) { renderRows(friends, false); return; }
    host.innerHTML = '<div class="fx-tag-loading"><span class="fx-tag-spinner"></span><b>Searching Frnxup…</b></div>';
    var safe = term.replace(/[%_,.()]/g, ' ').replace(/\s+/g, ' ').trim();
    var query = FX.client.from('profiles').select('id,username,display_name,avatar_path').eq('account_status', 'active').neq('id', FX.user.id).or('username.ilike.%' + safe + '%,display_name.ilike.%' + safe + '%').order('display_name', { ascending: true }).limit(50);
    if (roomMemberIds) {
      var roomIds = Object.keys(roomMemberIds);
      if (!roomIds.length) { renderRows([], true); return; }
      query = query.in('id', roomIds);
    }
    query.then(function (result) {
      if (result.error) throw result.error;
      return hydrateAvatars(result.data || []);
    }).then(function (items) { renderRows(items, true); }).catch(function (error) { host.innerHTML = '<div class="fx-tag-empty"><b>Search is unavailable</b><small>' + esc(error.message || 'Please try again.') + '</small></div>'; });
  }
  function togglePerson(input) {
    var id = String(input.getAttribute('data-tag-person') || ''), current = selectedIds(), person = byId(friends)[id];
    if (!person) {
      var row = input.closest('.fx-tag-person-row');
      if (row) { var text = row.querySelector('.fx-tag-person-copy b'); var handle = row.querySelector('.fx-tag-person-copy small'); person = { id: id, display_name: text ? text.textContent : 'Frnxup member', username: handle ? handle.textContent.replace(/^@/, '') : '' }; }
    }
    if (!id || !person) return;
    if (input.checked) {
      if (selection.length >= 20) { input.checked = false; toast(isStoryContext ? 'You can tag up to 20 people in one story.' : 'You can tag up to 20 people in one post.'); return; }
      if (!current[id]) selection.push({ id: id, username: person.username || '', display_name: person.display_name || person.username || 'Frnxup friend' });
    } else selection = selection.filter(function (item) { return String(item.id) !== id; });
    renderSelected();
    var query = ($('#fx-tag-search').value || '').trim();
    if (query.length >= 2) searchUsers(query); else renderRows(friends, false);
  }
  function finish(save) {
    if (!save) { try { localStorage.removeItem(contextKey); } catch (_) { } if (window.close) window.close(); return; }
    if (!window.opener || window.opener.closed) { status('Return to the post window to apply your friend selections.'); return; }
    try {
      window.opener.postMessage({ type: 'frnxup-tag-people-result', context: context, selected: selection }, location.origin);
      try { localStorage.removeItem(contextKey); } catch (_) { }
      status(isStoryContext ? 'Your friend tags have been added to your story.' : 'Your friend tags have been added to the post.');
      setTimeout(function () { window.close(); }, 160);
    } catch (error) { status('The selected friends could not be returned to your post. Keep this page open and try Done again.'); }
  }
  function initialize() {
    var stored = getContext();
    if (!context || !stored) { status('This Tag People page was not opened from a story or post. Close it and try again.'); $('#fx-tag-friends-list').innerHTML = '<div class="fx-tag-empty"><b>Selection context not found</b><small>Open Tag people from a story or post composer to continue.</small></div>';  return; }
    selection = Array.isArray(stored.selected) ? stored.selected.slice(0, 20) : [];
    $('#fx-tag-list-title').textContent = stored.roomId ? 'Room friend suggestions' : (isStoryContext ? 'Friends for your story' : 'Suggestions');
    if (isStoryContext) {
      var introTitle = document.querySelector('.fx-tag-intro b'), introCopy = document.querySelector('.fx-tag-intro p'), footerNote = document.querySelector('.fx-tag-footer small');
      if (introTitle) introTitle.textContent = 'Tag friends in your story';
      if (introCopy) introCopy.textContent = 'Choose friends to mention in this story. You can select up to 20 people.';
      if (footerNote) footerNote.textContent = 'Your selected friends will be attached to this story.';
    }
    return FX.loadUser().then(function (user) {
      if (!user) throw new Error('Please sign in to tag people.');
      return FX.loadProfile().then(function () {
        return FX.client.from('friendships').select('user_a,user_b').or('user_a.eq.' + FX.user.id + ',user_b.eq.' + FX.user.id);
      });
    }).then(function (friendshipResult) {
      if (friendshipResult.error) throw friendshipResult.error;
      var ids = [];
      (friendshipResult.data || []).forEach(function (row) { ids.push(row.user_a === FX.user.id ? row.user_b : row.user_a); });
      ids = Array.from(new Set(ids.filter(Boolean)));
      friendIds = Object.create(null); ids.forEach(function (id) { friendIds[String(id)] = true; });
      if (!ids.length) return [];
      return FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).eq('account_status', 'active').order('display_name', { ascending: true }).then(function (result) { if (result.error) throw result.error; return result.data || []; });
    }).then(function (friendRows) {
      friends = friendRows || [];
      if (!stored.roomId) return hydrateAvatars(friends);
      return FX.client.from('room_members').select('user_id').eq('room_id', stored.roomId).eq('status', 'active').then(function (result) {
        if (result.error) throw result.error;
        roomMemberIds = Object.create(null); (result.data || []).forEach(function (row) { roomMemberIds[String(row.user_id)] = true; });
        friends = friends.filter(function (friend) { return !!roomMemberIds[String(friend.id)]; });
        return hydrateAvatars(friends);
      });
    }).then(function (items) {
      friends = items || [];
      renderSelected(); renderRows(friends, false);
      $('#fx-tag-search').focus();
    }).catch(function (error) {
      $('#fx-tag-friends-list').innerHTML = '<div class="fx-tag-empty"><b>Friends could not be loaded</b><small>' + esc(error.message || 'Refresh the page and try again.') + '</small></div>';
      status(error.message || 'Friends could not be loaded.');
    });
  }
  $('#fx-tag-friends-list').addEventListener('change', function (event) { var input = event.target.closest('[data-tag-person]'); if (input) togglePerson(input); });
  $('#fx-tag-selected-chips').addEventListener('click', function (event) { var remove = event.target.closest('[data-remove-tag]'); if (!remove) return; selection = selection.filter(function (person) { return String(person.id) !== String(remove.getAttribute('data-remove-tag')); }); renderSelected(); renderRows(friends, false); });
  $('#fx-tag-search').addEventListener('input', function () { var value = this.value || ''; $('#fx-tag-search-clear').hidden = !value; if (searchTimer) clearTimeout(searchTimer); searchTimer = setTimeout(function () { searchUsers(value.trim()); }, 260); });
  $('#fx-tag-search-clear').addEventListener('click', function () { $('#fx-tag-search').value = ''; this.hidden = true; renderRows(friends, false); });
  $('#fx-tag-cancel').addEventListener('click', function () { finish(false); });
  $('#fx-tag-done').addEventListener('click', function () { finish(true); });
  $('#fx-tag-done-top').addEventListener('click', function () { finish(true); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') finish(false); if (event.key === 'Enter' && event.target === $('#fx-tag-search')) event.preventDefault(); });
  document.addEventListener('DOMContentLoaded', initialize, { once: true });
})();
