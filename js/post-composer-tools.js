(function () {
  'use strict';

  if (window.Element && !Element.prototype.closest) {
    Element.prototype.closest = function (selector) { var node = this; while (node && node.nodeType === 1) { var matches = node.matches || node.msMatchesSelector || node.webkitMatchesSelector; if (matches && matches.call(node, selector)) return node; node = node.parentElement || node.parentNode; } return null; };
  }
  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;
  if (window.HTMLCollection && !HTMLCollection.prototype.forEach) HTMLCollection.prototype.forEach = Array.prototype.forEach;

  var friendCache = null;
  var leafletPromise = null;
  var placeCache = Object.create(null);
  var mapInstances = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

  function closestEditor(node) { return node && node.closest ? node.closest('.fx-create-post-modal') : null; }
  function safeText(value) { return String(value == null ? '' : value).trim(); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function toast(message) {
    if (window.FX && typeof window.FX.toast === 'function') window.FX.toast(message);
    else if (window.console) console.info(message);
  }
  function showPanel(editor, name) {
    var details = editor.querySelector('[data-fx-composer-details]');
    if (!details) return null;
    details.hidden = false;
    details.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) { panel.hidden = panel.getAttribute('data-fx-composer-panel') !== name; });
    var panel = editor.querySelector('[data-fx-composer-panel="' + name + '"]');
    if (panel) {
      var focus = name === 'tag' ? panel.querySelector('[data-fx-friend-search]') : name === 'location' ? panel.querySelector('[data-fx-location-search]') : panel.querySelector('input:not([type=file]),select,button');
      if (focus) setTimeout(function () { focus.focus(); }, 40);
    }
    return panel;
  }
  function ensureHidden(editor, key) {
    var input = editor.querySelector('[data-fx-meta-' + key + ']');
    if (!input) {
      input = document.createElement('input');
      input.type = 'hidden';
      input.setAttribute('data-fx-meta-' + key, '');
      editor.appendChild(input);
    }
    return input;
  }
  function parseSelected(editor) {
    var input = ensureHidden(editor, 'tagged-people');
    try { var parsed = JSON.parse(input.value || '[]'); return Array.isArray(parsed) ? parsed : []; } catch (_) { return []; }
  }
  function renderSelected(editor) {
    var selected = parseSelected(editor);
    var host = editor.querySelector('[data-fx-tag-list]');
    var count = editor.querySelector('[data-fx-tag-count]');
    if (count) count.textContent = selected.length + ' selected';
    if (host) host.innerHTML = selected.length ? selected.map(function (person) {
      return '<span class="fx-composer-tag">@' + esc(person.username || person.display_name || 'friend') + '</span>';
    }).join('') : '<span class="fx-composer-tag-empty">No friends selected yet.</span>';
  }
  function renderFriends(editor) {
    var panel = editor.querySelector('[data-fx-composer-panel="tag"]');
    if (!panel) return;
    var host = panel.querySelector('[data-fx-friends-list]');
    var search = safeText((panel.querySelector('[data-fx-friend-search]') || {}).value).toLowerCase();
    var selected = parseSelected(editor);
    var selectedIds = Object.create(null);
    selected.forEach(function (person) { selectedIds[person.id] = true; });
    var friends = panel._fxFriends || [];
    var rows = friends.filter(function (friend) {
      var text = (String(friend.display_name || '') + ' ' + String(friend.username || '')).toLowerCase();
      return !search || text.indexOf(search) >= 0;
    });
    if (!host) return;
    if (!rows.length) { host.innerHTML = '<div class="fx-composer-friends-empty">' + (friends.length ? 'No friends match your search.' : 'Your accepted friends will appear here.') + '</div>'; return; }
    host.innerHTML = rows.map(function (friend) {
      var id = String(friend.id), name = friend.display_name || friend.username || 'Frnxup friend', username = friend.username || 'member';
      var avatar = friend._avatar ? '<img src="' + esc(friend._avatar) + '" alt="">' : '<span>' + esc(String(name).slice(0, 1).toUpperCase()) + '</span>';
      return '<label class="fx-composer-friend-row ' + (selectedIds[id] ? 'is-selected' : '') + '"><input type="checkbox" data-fx-friend-check="' + esc(id) + '" ' + (selectedIds[id] ? 'checked' : '') + '><span class="fx-composer-friend-avatar">' + avatar + '</span><span class="fx-composer-friend-copy"><b>' + esc(name) + '</b><small>@' + esc(username) + '</small></span><span class="fx-composer-friend-checkmark" aria-hidden="true">✓</span></label>';
    }).join('');
  }
  async function loadFriends(editor) {
    var panel = editor.querySelector('[data-fx-composer-panel="tag"]');
    if (!panel || panel.dataset.fxFriendsReady === '1' || panel.dataset.fxFriendsLoading === '1') return;
    var host = panel.querySelector('[data-fx-friends-list]');
    if (!window.FX || !FX.client || !FX.user) { if (host) host.innerHTML = '<div class="fx-composer-friends-empty">Sign in to tag your Frnxup friends.</div>'; return; }
    panel.dataset.fxFriendsLoading = '1';
    if (host) host.innerHTML = '<div class="fx-composer-friends-empty">Loading your friends…</div>';
    try {
      if (!friendCache) {
        var friendshipResult = await FX.client.from('friendships').select('user_a,user_b').or('user_a.eq.' + FX.user.id + ',user_b.eq.' + FX.user.id);
        if (friendshipResult.error) throw friendshipResult.error;
        var ids = Array.from(new Set((friendshipResult.data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; }).filter(Boolean)));
        if (!ids.length) friendCache = [];
        else {
          var profileResult = await FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).eq('account_status', 'active').order('display_name', { ascending: true });
          if (profileResult.error) throw profileResult.error;
          friendCache = profileResult.data || [];
          await Promise.all(friendCache.map(async function (friend) {
            if (friend.avatar_path && FX.mediaUrl) { try { friend._avatar = await FX.mediaUrl(friend.avatar_path); } catch (_) { friend._avatar = ''; } }
          }));
        }
      }
      var editorFriends = friendCache;
      var roomId = editor.getAttribute('data-fx-room-id');
      if (roomId) {
        var memberResult = await FX.client.from('room_members').select('user_id').eq('room_id', roomId).eq('status', 'active');
        if (memberResult.error) throw memberResult.error;
        var memberIds = Object.create(null);
        (memberResult.data || []).forEach(function (row) { memberIds[row.user_id] = true; });
        editorFriends = friendCache.filter(function (friend) { return !!memberIds[friend.id]; });
      }
      panel._fxFriends = editorFriends;
      panel.dataset.fxFriendsReady = '1';
      renderFriends(editor);
      renderSelected(editor);
    } catch (error) {
      if (host) host.innerHTML = '<div class="fx-composer-friends-empty">Friends could not be loaded. ' + esc(error.message || 'Please try again.') + '</div>';
      panel.dataset.fxFriendsReady = '0';
    } finally { delete panel.dataset.fxFriendsLoading; }
  }
  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise(function (resolve, reject) {
      var css = document.querySelector('link[data-fx-leaflet-css]');
      if (!css) { css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'; css.setAttribute('data-fx-leaflet-css', '1'); document.head.appendChild(css); }
      var script = document.querySelector('script[data-fx-leaflet-js]');
      if (script) {
        if (window.L) resolve(window.L);
        else { script.addEventListener('load', function () { resolve(window.L); }, { once: true }); script.addEventListener('error', reject, { once: true }); }
        return;
      }
      script = document.createElement('script'); script.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'; script.async = true; script.setAttribute('data-fx-leaflet-js', '1');
      script.onload = function () { if (window.L) resolve(window.L); else reject(new Error('The map library could not be initialized.')); };
      script.onerror = function () { reject(new Error('The map library could not be loaded. Check your internet connection.')); };
      document.head.appendChild(script);
    });
    return leafletPromise;
  }
  function writeLocation(editor, label, lat, lon) {
    var labelInput = editor.querySelector('[data-fx-location-input]');
    if (labelInput) labelInput.value = label || '';
    ensureHidden(editor, 'location').value = label || '';
    ensureHidden(editor, 'location-lat').value = lat !== null && lat !== undefined && lat !== '' && Number.isFinite(Number(lat)) ? String(Number(lat)) : '';
    ensureHidden(editor, 'location-lon').value = lon !== null && lon !== undefined && lon !== '' && Number.isFinite(Number(lon)) ? String(Number(lon)) : '';
    var host = editor.querySelector('[data-fx-location-selected]');
    if (host) host.innerHTML = label ? '<span class="fx-location-selected-dot">✓</span><span><b>' + esc(label) + '</b><small>Location attached to this post</small></span><button type="button" data-fx-location-clear aria-label="Remove location">×</button>' : '<span>No location selected.</span>';
  }
  function initLocationMap(editor) {
    var mapNode = editor.querySelector('[data-fx-location-map]');
    if (!mapNode || mapNode.dataset.fxMapInit === '1') {
      var old = mapInstances && mapNode ? mapInstances.get(mapNode) : null;
      if (old && old.invalidateSize) setTimeout(function () { old.invalidateSize(); }, 100);
      return;
    }
    mapNode.dataset.fxMapInit = 'loading';
    loadLeaflet().then(function (L) {
      if (!document.body.contains(mapNode)) return;
      var map = L.map(mapNode, { scrollWheelZoom: false }).setView([9.5, 8.0], 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
      }).addTo(map);
      var marker = null;
      map.on('click', function (event) {
        var lat = event.latlng.lat, lon = event.latlng.lng;
        if (marker) marker.setLatLng(event.latlng); else marker = L.marker(event.latlng).addTo(map);
        writeLocation(editor, 'Pinned map location (' + lat.toFixed(5) + ', ' + lon.toFixed(5) + ')', lat, lon);
      });
      mapNode.dataset.fxMapInit = '1';
      if (mapInstances) mapInstances.set(mapNode, { map: map, setMarker: function (lat, lon) { if (marker) marker.setLatLng([lat, lon]); else marker = L.marker([lat, lon]).addTo(map); }, clearMarker: function () { if (marker) { map.removeLayer(marker); marker = null; } }, map: map });
      setTimeout(function () { map.invalidateSize(); }, 150);
    }).catch(function (error) {
      mapNode.dataset.fxMapInit = 'error';
      mapNode.innerHTML = '<div class="fx-location-map-error">' + esc(error.message || 'Map could not be loaded.') + '</div>';
    });
  }
  function selectPlace(editor, place) {
    var properties = place.properties || {};
    var coordinates = place.geometry && place.geometry.coordinates || [];
    var lon = Number(coordinates[0]), lat = Number(coordinates[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
    var parts = [properties.name, properties.street, properties.city || properties.locality, properties.state, properties.country].filter(Boolean);
    var unique = [];
    parts.forEach(function (part) { if (unique.indexOf(part) < 0) unique.push(part); });
    var label = unique.join(', ') || 'Selected location';
    writeLocation(editor, label, lat, lon);
    var mapNode = editor.querySelector('[data-fx-location-map]');
    var instance = mapNode && mapInstances ? mapInstances.get(mapNode) : null;
    if (instance) { instance.map.setView([lat, lon], 15); instance.setMarker(lat, lon); }
    var results = editor.querySelector('[data-fx-location-results]');
    if (results) results.innerHTML = '<div class="fx-location-result-selected">✓ Selected: ' + esc(label) + '</div>';
  }
  async function searchPlaces(editor) {
    var panel = editor.querySelector('[data-fx-composer-panel="location"]');
    var input = panel && panel.querySelector('[data-fx-location-search]');
    var host = panel && panel.querySelector('[data-fx-location-results]');
    var query = safeText(input && input.value);
    if (!query || query.length < 2) { if (host) host.textContent = 'Enter at least two characters to search.'; return; }
    var cacheKey = query.toLowerCase();
    if (placeCache[cacheKey]) { renderPlaceResults(editor, placeCache[cacheKey]); return; }
    try {
      if (host) host.innerHTML = '<div class="fx-composer-friends-empty">Searching the map…</div>';
      var url = new URL(window.FRXUP_GEOSEARCH_ENDPOINT || 'https://photon.komoot.io/api/');
      url.searchParams.set('q', query); url.searchParams.set('limit', '8'); url.searchParams.set('lang', 'en');
      var response = await fetch(url.toString(), { method: 'GET', headers: { 'Accept': 'application/json' }, credentials: 'omit' });
      if (!response.ok) throw new Error('Map search is temporarily unavailable (' + response.status + ').');
      var result = await response.json();
      var features = (result && result.features || []).slice(0, 8);
      placeCache[cacheKey] = features;
      renderPlaceResults(editor, features);
    } catch (error) {
      if (host) host.innerHTML = '<div class="fx-location-map-error">' + esc(error.message || 'No locations could be found.') + '</div>';
    }
  }
  function renderPlaceResults(editor, features) {
    var host = editor.querySelector('[data-fx-location-results]');
    if (!host) return;
    if (!features.length) { host.innerHTML = '<div class="fx-composer-friends-empty">No matching places found. Try a nearby town, address or landmark.</div>'; return; }
    host.innerHTML = features.map(function (place, index) {
      var p = place.properties || {}, title = p.name || p.street || 'Unnamed place';
      var detail = [p.street && p.street !== title ? p.street : '', p.city || p.locality, p.state, p.country].filter(Boolean).join(', ');
      return '<button type="button" class="fx-location-result" data-fx-place-index="' + index + '"><b>' + esc(title) + '</b><small>' + esc(detail || p.type || 'Map result') + '</small></button>';
    }).join('');
    host._fxPlaces = features;
  }
  function readSelectedLocation(editor) {
    var label = editor.querySelector('[data-fx-meta-location]');
    var lat = editor.querySelector('[data-fx-meta-location-lat]');
    var lon = editor.querySelector('[data-fx-meta-location-lon]');
    var fallback = editor.querySelector('[data-fx-location-input]');
    return { label: safeText(label && label.value || fallback && fallback.value), lat: lat && lat.value !== '' ? Number(lat.value) : null, lon: lon && lon.value !== '' ? Number(lon.value) : null };
  }
  function selectedFriends(editor) { return parseSelected(editor); }
  function taggedText(body, friends) {
    var text = safeText(body);
    var people = Array.isArray(friends) ? friends.filter(function (friend) { return friend && friend.id && friend.username; }) : [];
    if (!people.length) return text;
    var line = 'With ' + people.map(function (friend) { return '@' + friend.username; }).join(', ');
    return text ? text + '\n\n' + line : line;
  }
  async function savePostTags(postId, friends) {
    var people = Array.isArray(friends) ? friends.filter(function (friend) { return friend && friend.id; }) : [];
    if (!people.length) return;
    var rows = people.map(function (friend) { return { post_id: postId, tagged_user_id: friend.id, tagged_by: FX.user.id }; });
    var result = await FX.client.from('frnxup_post_tags').insert(rows);
    if (result.error) throw new Error('The post was created but friend tags could not be saved. Run the social composer SQL migration and try again. ' + result.error.message);
  }
  async function saveRoomTags(messageId, friends) {
    var people = Array.isArray(friends) ? friends.filter(function (friend) { return friend && friend.id; }) : [];
    if (!people.length) return;
    var rows = people.map(function (friend) { return { room_message_id: messageId, tagged_user_id: friend.id, tagged_by: FX.user.id }; });
    var result = await FX.client.from('frnxup_room_message_tags').insert(rows);
    if (result.error) throw new Error('The Room post was created but friend tags could not be saved. Run the social composer SQL migration and try again. ' + result.error.message);
  }
  function reset(editor) {
    if (!editor) return;
    ['tagged-people', 'location', 'location-lat', 'location-lon', 'feeling', 'event-title', 'event-date', 'event-location', 'background'].forEach(function (key) { ensureHidden(editor, key).value = ''; });
    var input = editor.querySelector('[data-fx-location-input]'); if (input) input.value = '';
    var mapNode = editor.querySelector('[data-fx-location-map]'); var mapInstance = mapNode && mapInstances ? mapInstances.get(mapNode) : null; if (mapInstance) { mapInstance.clearMarker(); mapInstance.map.setView([9.5, 8.0], 5); }
    var search = editor.querySelector('[data-fx-location-search]'); if (search) search.value = '';
    var results = editor.querySelector('[data-fx-location-results]'); if (results) results.innerHTML = '';
    var selected = editor.querySelector('[data-fx-location-selected]'); if (selected) selected.innerHTML = '<span>No location selected.</span>';
    var friendSearch = editor.querySelector('[data-fx-friend-search]'); if (friendSearch) friendSearch.value = '';
    var friendsList = editor.querySelector('[data-fx-friends-list]'); if (friendsList) renderFriends(editor);
    renderSelected(editor);
    editor.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) { panel.hidden = true; });
    var details = editor.querySelector('[data-fx-composer-details]'); if (details) details.hidden = true;
    editor.querySelectorAll('[data-fx-feeling]').forEach(function (button) { button.classList.remove('is-selected'); });
  }

  function addFileToInput(input, file) {
    if (!input || !file || !window.DataTransfer) return false;
    try { var transfer = new DataTransfer(); if (input.files) Array.prototype.forEach.call(input.files, function (item) { transfer.items.add(item); }); transfer.items.add(file); input.files = transfer.files; input.dispatchEvent(new Event('change', { bubbles: true })); return true; } catch (_) { return false; }
  }
  function chooseMedia(editor, mode) {
    var input = editor.querySelector('[data-fx-composer-media]');
    if (!input) return;
    input.accept = mode === 'video' ? 'video/*' : 'image/*,video/*'; input.multiple = true; input.click();
  }
  function openCamera(editor, mode) {
    var input = editor.querySelector('[data-fx-composer-media]');
    if (!input) { toast('Camera is not available in this editor.'); return; }
    if (window.FXCamera && typeof window.FXCamera.open === 'function') window.FXCamera.open({ mode: mode || 'all', onFile: function (file) { if (!addFileToInput(input, file)) toast('Please choose the photo or video from your device instead.'); } });
    else toast('Camera access is not available on this device. Use Photos/Videos instead.');
  }
  function openAction(editor, action) {
    if (action === 'photo') { chooseMedia(editor, 'all'); return; }
    if (action === 'video') { chooseMedia(editor, 'video'); return; }
    if (action === 'camera') { openCamera(editor, 'all'); return; }
    if (action === 'reel') { location.href = '/Reels/index.html?create=1'; return; }
    if (action === 'poll') {
      var poll = editor.querySelector('#poll-builder');
      if (poll) { poll.hidden = false; poll.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); var question = poll.querySelector('#poll-question'); if (question) question.focus(); }
      else toast('Polls are available on Live Feed and Page posts. Room message polls are not enabled yet.');
      return;
    }
    if (action === 'location') { var locationPanel = showPanel(editor, 'location'); if (locationPanel) initLocationMap(editor); return; }
    if (action === 'music') { if (window.FXMusicLibrary && typeof window.FXMusicLibrary.open === 'function') window.FXMusicLibrary.open(editor); else toast('The Frnxup Music Library could not be loaded. Refresh the page and try again.'); return; }
    if (action === 'tag') { var tagPanel = showPanel(editor, 'tag'); if (tagPanel) loadFriends(editor); return; }
    if (action === 'feeling') { showPanel(editor, 'feeling'); return; }
    if (action === 'event') { showPanel(editor, 'event'); return; }
    if (action === 'live') { location.href = '/Live/index.html?start=1'; return; }
  }

  document.addEventListener('click', function (event) {
    var actionButton = event.target.closest('[data-fx-composer-action]');
    if (actionButton) { var editor = closestEditor(actionButton); if (editor) { event.preventDefault(); openAction(editor, actionButton.getAttribute('data-fx-composer-action')); } return; }

    var friendCheck = event.target.closest('[data-fx-friend-check]');
    if (friendCheck) return;

    var placeButton = event.target.closest('[data-fx-place-index]');
    if (placeButton) {
      var placeEditor = closestEditor(placeButton), resultHost = placeButton.closest('[data-fx-location-results]');
      if (placeEditor && resultHost && resultHost._fxPlaces) { var place = resultHost._fxPlaces[Number(placeButton.getAttribute('data-fx-place-index'))]; if (place) selectPlace(placeEditor, place); }
      return;
    }
    var searchButton = event.target.closest('[data-fx-location-search-button]');
    if (searchButton) { var searchEditor = closestEditor(searchButton); if (searchEditor) searchPlaces(searchEditor); return; }
    var clearLocation = event.target.closest('[data-fx-location-clear]');
    if (clearLocation) { var clearEditor = closestEditor(clearLocation); if (clearEditor) { writeLocation(clearEditor, '', null, null); var clearMap = clearEditor.querySelector('[data-fx-location-map]'), clearInstance = clearMap && mapInstances ? mapInstances.get(clearMap) : null; if (clearInstance) clearInstance.clearMarker(); } return; }

    var bg = event.target.closest('[data-post-bg]');
    if (bg) { var bgEditor = closestEditor(bg); if (!bgEditor) return; var value = bg.getAttribute('data-post-bg') || '#FBF8FE'; var textarea = bgEditor.querySelector('[data-fx-composer-text]'); if (textarea) textarea.style.backgroundColor = value; ensureHidden(bgEditor, 'background').value = value; bgEditor.querySelectorAll('[data-post-bg]').forEach(function (button) { button.classList.toggle('is-active', button === bg); }); return; }

    var feeling = event.target.closest('[data-fx-feeling]');
    if (feeling) { var feelingEditor = closestEditor(feeling); if (!feelingEditor) return; ensureHidden(feelingEditor, 'feeling').value = feeling.getAttribute('data-fx-feeling') || ''; feelingEditor.querySelectorAll('[data-fx-feeling]').forEach(function (button) { button.classList.toggle('is-selected', button === feeling); }); appendText(feelingEditor, feeling.getAttribute('data-fx-feeling') || ''); toast('Feeling added to your post.'); return; }

    var addEvent = event.target.closest('[data-fx-add-event]');
    if (addEvent) { var eventEditor = closestEditor(addEvent); if (!eventEditor) return; var title = safeText((eventEditor.querySelector('[data-fx-event-title]') || {}).value), date = safeText((eventEditor.querySelector('[data-fx-event-date]') || {}).value), place = safeText((eventEditor.querySelector('[data-fx-event-location]') || {}).value); if (!title || !date) { toast('Enter the event name and date.'); return; } ensureHidden(eventEditor, 'event-title').value = title; ensureHidden(eventEditor, 'event-date').value = date; ensureHidden(eventEditor, 'event-location').value = place; appendText(eventEditor, '📅 ' + title + ' · ' + new Date(date).toLocaleString() + (place ? ' · ' + place : '')); addEvent.classList.add('is-selected'); addEvent.textContent = 'Event details added ✓'; toast('Event details added to your post.'); }
  });

  document.addEventListener('change', function (event) {
    var checkbox = event.target.closest('[data-fx-friend-check]');
    if (!checkbox) return;
    var editor = closestEditor(checkbox); if (!editor) return;
    var id = checkbox.getAttribute('data-fx-friend-check');
    var panel = editor.querySelector('[data-fx-composer-panel="tag"]');
    var friend = (panel && panel._fxFriends || []).filter(function (item) { return String(item.id) === String(id); })[0];
    if (!friend) return;
    var selected = parseSelected(editor).filter(function (item) { return item.id !== id; });
    if (checkbox.checked && selected.length >= 20) { checkbox.checked = false; toast('You can tag up to 20 friends in one post.'); return; }
    if (checkbox.checked) selected.push({ id: String(friend.id), username: friend.username || '', display_name: friend.display_name || friend.username || 'Frnxup friend' });
    ensureHidden(editor, 'tagged-people').value = JSON.stringify(selected);
    renderSelected(editor);
    renderFriends(editor);
  });

  document.addEventListener('input', function (event) {
    var friendSearch = event.target.closest('[data-fx-friend-search]');
    if (friendSearch) { var friendEditor = closestEditor(friendSearch); if (friendEditor) renderFriends(friendEditor); return; }
    var textarea = event.target.closest('[data-fx-composer-text]');
    if (textarea) { var editor = closestEditor(textarea); var counter = editor && editor.querySelector('[data-fx-composer-counter]'); if (counter) counter.textContent = String(textarea.value.length) + '/' + String(textarea.maxLength || 5000); }
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter') return;
    var input = event.target.closest('[data-fx-location-search]');
    if (input) { event.preventDefault(); var editor = closestEditor(input); if (editor) searchPlaces(editor); }
  });

  function appendText(editor, text) {
    var textarea = editor.querySelector('[data-fx-composer-text]'); if (!textarea || !text) return;
    var start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length, end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length;
    var before = textarea.value.slice(0, start), after = textarea.value.slice(end), prefix = before && !/\s$/.test(before) ? ' ' : '', suffix = after && !/^\s/.test(after) ? ' ' : '';
    textarea.value = before + prefix + text + suffix + after; var cursor = (before + prefix + text + suffix).length; textarea.focus(); try { textarea.setSelectionRange(cursor, cursor); } catch (_) {} textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function renderSocialText(value) {
    var text = String(value == null ? '' : value);
    var escaped = esc(text).replace(/(^|[\s])#([A-Za-z0-9_]{1,64})/g, function (match, prefix, tag) {
      return prefix + '<a class="fx-hashtag-link" href="/index.html?hashtag=' + encodeURIComponent(tag) + '">#' + tag + '</a>';
    });
    return escaped.replace(/\r?\n/g, '<br>');
  }
  function locationMarkup(label, lat, lon) {
    if (!label) return '';
    var hasCoordinates = lat !== null && lat !== undefined && lat !== '' && lon !== null && lon !== undefined && lon !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lon));
    var url = hasCoordinates ? 'https://www.openstreetmap.org/?mlat=' + encodeURIComponent(lat) + '&mlon=' + encodeURIComponent(lon) + '#map=16/' + encodeURIComponent(lat) + '/' + encodeURIComponent(lon) : 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(label);
    return '<a class="fx-post-location" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌖</span><span>' + esc(label) + '</span><small>View map ↗</small></a>';
  }
  window.FXComposerTools = {
    selectedFriends: selectedFriends,
    selectedLocation: readSelectedLocation,
    taggedText: taggedText,
    savePostTags: savePostTags,
    saveRoomTags: saveRoomTags,
    reset: reset
  };
  window.FXSocialText = { render: renderSocialText, locationMarkup: locationMarkup };

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.fx-create-post-modal').forEach(function (editor) {
      ensureHidden(editor, 'tagged-people'); ensureHidden(editor, 'location'); ensureHidden(editor, 'location-lat'); ensureHidden(editor, 'location-lon');
      ensureHidden(editor, 'feeling'); ensureHidden(editor, 'event-title'); ensureHidden(editor, 'event-date'); ensureHidden(editor, 'event-location'); ensureHidden(editor, 'background');
      var selectedHost = editor.querySelector('[data-fx-tag-list]'); if (selectedHost) renderSelected(editor);
      var locationHost = editor.querySelector('[data-fx-location-selected]'); if (locationHost) locationHost.innerHTML = '<span>No location selected.</span>';
    });
  });
})();
