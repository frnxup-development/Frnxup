/* Frnxup Messages inbox interaction layer. Keeps the existing chat backend and routes. */
(function () {
  'use strict';

  var host = document.getElementById('conversation-list');
  var searchInput = document.getElementById('chat-search');
  var searchButton = document.getElementById('toggle-chat-search');
  var filterBar = document.getElementById('fx-message-filters');
  var filterButtons = filterBar ? filterBar.querySelectorAll('[data-message-filter]') : [];
  var activeFilter = 'all';
  var unreadCounts = {};
  var presenceByConversation = {};
  var favorites = {};
  var favoriteStorageKey = '';
  var rowSignature = '';
  var observer = null;
  var refreshTimer = null;
  var searchTimer = null;
  var remoteSearchQuery = '';
  var remoteSearchIds = {};
  var isArchive = new URLSearchParams(location.search).get('view') === 'archive';

  function queryAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }
  function conversationIdFromRow(row) {
    var href = row && row.getAttribute('href') || '';
    var match = href.match(/[?&]id=([^&#]+)/);
    if (!match) return '';
    try { return decodeURIComponent(match[1].replace(/\+/g, ' ')); } catch (_) { return match[1]; }
  }
  function getItem(row) {
    return row && row.closest ? row.closest('.fx-message-item') : null;
  }
  function readFavorites() {
    if (!favoriteStorageKey) return;
    try {
      var parsed = JSON.parse(window.localStorage.getItem(favoriteStorageKey) || '[]');
      favorites = {};
      if (Array.isArray(parsed)) parsed.forEach(function (id) { if (typeof id === 'string') favorites[id] = true; });
    } catch (_) { favorites = {}; }
  }
  function saveFavorites() {
    try { window.localStorage.setItem(favoriteStorageKey, JSON.stringify(Object.keys(favorites).filter(function (id) { return !!favorites[id]; }))); }
    catch (_) { /* Local storage may be disabled; favorites remain usable for this page view. */ }
  }
  function setFavoriteButton(button, isFavorite) {
    button.classList.toggle('is-favorite', !!isFavorite);
    button.textContent = isFavorite ? '★' : '☆';
    button.setAttribute('aria-pressed', isFavorite ? 'true' : 'false');
    button.setAttribute('aria-label', isFavorite ? 'Remove from favorites' : 'Add to favorites');
    button.title = isFavorite ? 'Remove from favorites' : 'Add to favorites';
  }
  function enhanceRows() {
    if (!host || isArchive) return;
    var suggestions = host.querySelector('.people-suggestions');
    if (suggestions && suggestions.parentNode === host && host.lastElementChild !== suggestions) host.appendChild(suggestions);
    queryAll('a[data-conversation-row]', host).forEach(function (row) {
      var existingItem = getItem(row);
      if (existingItem) {
        var existingId = existingItem.getAttribute('data-conversation-id') || conversationIdFromRow(row);
        var existingStar = existingItem.querySelector('[data-message-favorite]');
        if (existingStar) setFavoriteButton(existingStar, !!favorites[existingId]);
        existingItem.setAttribute('data-favorite', favorites[existingId] ? 'true' : 'false');
        return;
      }
      var id = conversationIdFromRow(row);
      if (!id) return;
      var parent = row.parentNode;
      if (!parent) return;
      var item = document.createElement('div');
      item.className = 'fx-message-item';
      item.setAttribute('data-conversation-id', id);
      var kindLabel = row.querySelector('.message-row-copy small');
      var kind = kindLabel && /group/i.test(kindLabel.textContent) ? 'group' : 'dm';
      item.setAttribute('data-kind', kind);
      parent.insertBefore(item, row);
      item.appendChild(row);

      var time = row.querySelector('time');
      var meta = document.createElement('span');
      meta.className = 'fx-message-row-meta';
      meta.setAttribute('aria-label', 'Conversation activity');
      if (time) meta.appendChild(time);
      var badge = document.createElement('span');
      badge.className = 'fx-unread-badge';
      badge.hidden = true;
      badge.setAttribute('aria-label', 'Unread messages');
      meta.appendChild(badge);
      row.appendChild(meta);

      var star = document.createElement('button');
      star.type = 'button';
      star.className = 'fx-message-favorite';
      star.setAttribute('data-message-favorite', id);
      setFavoriteButton(star, !!favorites[id]);
      item.appendChild(star);

      row.setAttribute('data-message-conversation', id);
      item.setAttribute('data-favorite', favorites[id] ? 'true' : 'false');
      item.setAttribute('data-unread-count', '0');
    });
    applyFilters();
  }
  function searchMessageBodies() {
    if (searchTimer) window.clearTimeout(searchTimer);
    searchTimer = null;
    var q = (searchInput && searchInput.value || '').trim().toLocaleLowerCase();
    if (q.length < 2 || isArchive || !window.FX || !window.FX.user || !window.FX.client) {
      remoteSearchQuery = q;
      remoteSearchIds = {};
      applyFilters();
      return;
    }
    remoteSearchQuery = q;
    remoteSearchIds = null;
    applyFilters();
    searchTimer = window.setTimeout(function () {
      var ids = collectIds();
      if (!ids.length) { remoteSearchIds = {}; applyFilters(); return; }
      var escaped = q.replace(/[\\%_]/g, '\\$&');
      window.FX.client.from('messages')
        .select('conversation_id')
        .in('conversation_id', ids)
        .is('deleted_at', null)
        .ilike('body', '%' + escaped + '%')
        .limit(500)
        .then(function (result) {
          if (!searchInput || searchInput.value.trim().toLocaleLowerCase() !== q) return;
          if (result.error) throw result.error;
          remoteSearchIds = {};
          (result.data || []).forEach(function (message) { remoteSearchIds[message.conversation_id] = true; });
          applyFilters();
        }).catch(function (error) {
          if (!searchInput || searchInput.value.trim().toLocaleLowerCase() !== q) return;
          console.warn('[Frnxup Messages] Full-message search could not be completed:', error);
          remoteSearchIds = {};
          applyFilters();
        });
    }, 320);
  }
  function applyFilters() {
    if (!host) return;
    var q = (searchInput && searchInput.value || '').trim().toLocaleLowerCase();
    if (isArchive) {
      queryAll('a[data-conversation-row]', host).forEach(function (row) {
        var wrapper = row.parentNode;
        var matches = !q || (row.textContent || '').toLocaleLowerCase().indexOf(q) !== -1;
        if (wrapper && wrapper.classList && wrapper.classList.contains('fx-archived-conversation-row')) wrapper.hidden = !matches;
        else row.hidden = !matches;
      });
      return;
    }
    var visibleRows = 0;
    var allRows = queryAll('a[data-conversation-row]', host);
    allRows.forEach(function (row) {
      var item = getItem(row);
      if (!item) return;
      var id = item.getAttribute('data-conversation-id') || '';
      var count = Number(unreadCounts[id] || 0);
      var kind = item.getAttribute('data-kind') || 'dm';
      var matchesFilter = activeFilter === 'all' ||
        (activeFilter === 'unread' && count > 0) ||
        (activeFilter === 'favorites' && !!favorites[id]) ||
        (activeFilter === 'groups' && kind === 'group');
      var localMatch = !q || (row.textContent || '').toLocaleLowerCase().indexOf(q) !== -1;
      var remoteMatch = !!(q && remoteSearchQuery === q && remoteSearchIds && remoteSearchIds[id]);
      var remotePending = !!(q && q.length >= 2 && remoteSearchQuery === q && remoteSearchIds === null);
      var matchesSearch = localMatch || remoteMatch || remotePending;
      item.hidden = !(matchesFilter && matchesSearch);
      if (!item.hidden) visibleRows += 1;
      item.setAttribute('data-favorite', favorites[id] ? 'true' : 'false');
      item.setAttribute('data-unread-count', String(count));
    });
    var filterEmpty = host.querySelector('.fx-message-filter-empty');
    if (allRows.length && !visibleRows) {
      if (!filterEmpty) {
        filterEmpty = document.createElement('div');
        filterEmpty.className = 'fx-message-filter-empty';
        var suggestions = host.querySelector('.people-suggestions');
        if (suggestions) host.insertBefore(filterEmpty, suggestions);
        else host.appendChild(filterEmpty);
      }
      filterEmpty.textContent = q ? 'No conversations match your search. Try another name or keyword.' :
        activeFilter === 'unread' ? 'You are all caught up. New unread messages will appear here.' :
        activeFilter === 'favorites' ? 'No favorites yet. Tap the star beside a conversation to save it.' :
        activeFilter === 'groups' ? 'No group conversations yet.' : 'No conversations to display.';
    } else if (filterEmpty && filterEmpty.parentNode) filterEmpty.parentNode.removeChild(filterEmpty);
    Array.prototype.forEach.call(filterButtons, function (button) {
      var selected = button.getAttribute('data-message-filter') === activeFilter;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }
  function updateUnreadBadges(counts, known) {
    unreadCounts = counts || {};
    var total = Object.keys(unreadCounts).reduce(function (sum, id) { return sum + Number(unreadCounts[id] || 0); }, 0);
    queryAll('.fx-message-item', host).forEach(function (item) {
      var id = item.getAttribute('data-conversation-id');
      var count = Number(unreadCounts[id] || 0);
      var badge = item.querySelector('.fx-unread-badge');
      if (badge) {
        badge.hidden = !known || count < 1;
        badge.textContent = count > 9 ? '9+' : String(count);
        badge.setAttribute('aria-label', count + ' unread ' + (count === 1 ? 'message' : 'messages'));
      }
      item.setAttribute('data-unread-count', String(count));
    });
    var totalBadge = document.getElementById('fx-unread-total');
    if (totalBadge) {
      totalBadge.hidden = !known || total < 1;
      totalBadge.textContent = total > 99 ? '99+' : String(total);
    }
    applyFilters();
  }
  function presenceHas(userId) {
    var channel = window.FX && window.FX._presenceChannel;
    if (!channel || !userId || typeof channel.presenceState !== 'function') return false;
    var snapshot;
    try { snapshot = channel.presenceState() || {}; } catch (_) { return false; }
    var found = false;
    Object.keys(snapshot).forEach(function (key) {
      (snapshot[key] || []).forEach(function (entry) { if (entry && entry.user_id === userId) found = true; });
    });
    return found;
  }
  function applyPresence() {
    queryAll('.fx-message-item[data-kind="dm"]', host).forEach(function (item) {
      var id = item.getAttribute('data-conversation-id');
      var peer = presenceByConversation[id];
      var avatar = item.querySelector('.message-avatar');
      if (!avatar || !peer) return;
      var existing = avatar.querySelector('.fx-message-online-dot');
      var online = peer.allowed && presenceHas(peer.userId);
      if (online && !existing) {
        var dot = document.createElement('span');
        dot.className = 'fx-message-online-dot';
        dot.setAttribute('role', 'img');
        dot.setAttribute('aria-label', 'Online');
        dot.title = 'Online';
        avatar.appendChild(dot);
      } else if (!online && existing) existing.parentNode.removeChild(existing);
    });
  }
  function loadPresenceVisibility(ids, userId) {
    var directIds = queryAll('.fx-message-item[data-kind=\"dm\"]', host).map(function (item) {
      return item.getAttribute('data-conversation-id');
    }).filter(Boolean);
    if (!directIds.length) { presenceByConversation = {}; return Promise.resolve(); }
    return window.FX.client.from('conversation_members')
      .select('conversation_id,user_id,profiles(online_visibility)')
      .in('conversation_id', directIds)
      .neq('user_id', userId)
      .then(function (membersResult) {
        if (membersResult.error || !membersResult.data) return;
        var members = membersResult.data.filter(function (member) {
          var item = host.querySelector('.fx-message-item[data-conversation-id="' + member.conversation_id + '"]');
          return item && item.getAttribute('data-kind') === 'dm';
        });
        var friendQuery = window.FX.client.from('friendships').select('user_a,user_b').or('user_a.eq.' + userId + ',user_b.eq.' + userId);
        return friendQuery.then(function (friendResult) {
          var friendIds = {};
          (friendResult.data || []).forEach(function (friend) { friendIds[friend.user_a === userId ? friend.user_b : friend.user_a] = true; });
          presenceByConversation = {};
          members.forEach(function (member) {
            var profile = Array.isArray(member.profiles) ? member.profiles[0] : member.profiles;
            var visibility = profile && profile.online_visibility || 'friends';
            var allowed = visibility === 'everyone' || (visibility === 'friends' && !!friendIds[member.user_id]);
            presenceByConversation[member.conversation_id] = { userId: member.user_id, allowed: allowed };
          });
          applyPresence();
        });
      }).catch(function (error) { console.warn('[Frnxup Messages] Presence visibility could not be refreshed:', error); });
  }
  function refreshUnread(userId, ids) {
    if (!ids.length) { updateUnreadBadges({}, true); return Promise.resolve(); }
    return window.FX.client.from('messages')
      .select('id,conversation_id,message_receipts!inner(user_id,read_at)')
      .in('conversation_id', ids)
      .neq('sender_id', userId)
      .eq('message_receipts.user_id', userId)
      .is('message_receipts.read_at', null)
      .limit(5000)
      .then(function (messageResult) {
        if (messageResult.error) throw messageResult.error;
        var counts = {};
        (messageResult.data || []).forEach(function (message) {
          counts[message.conversation_id] = (counts[message.conversation_id] || 0) + 1;
        });
        updateUnreadBadges(counts, true);
      }).catch(function (error) {
        console.warn('[Frnxup Messages] Unread counts could not be loaded:', error);
        updateUnreadBadges({}, false);
      });
  }
  function collectIds() {
    var ids = queryAll('a[data-conversation-row]', host).map(conversationIdFromRow).filter(Boolean);
    return ids.filter(function (id, index) { return ids.indexOf(id) === index; });
  }
  function refreshInboxData(force) {
    if (!host || isArchive || !window.FX || !window.FX.client || !window.FX.user) return;
    var ids = collectIds();
    var signature = ids.join('|');
    if (!ids.length) { updateUnreadBadges({}, true); return; }
    if (!force && signature === rowSignature) return;
    rowSignature = signature;
    refreshUnread(window.FX.user.id, ids);
    loadPresenceVisibility(ids, window.FX.user.id);
  }
  function scheduleRefresh() {
    if (refreshTimer) window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(function () {
      refreshTimer = null;
      enhanceRows();
      refreshInboxData(false);
    }, 100);
  }
  function init() {
    if (!host) return;
    document.body.classList.toggle('fx-messages-archive', isArchive);
    if (isArchive && filterBar) filterBar.hidden = true;
    if (favoriteStorageKey === '' && window.FX && window.FX.user) {
      favoriteStorageKey = 'frnxup:message-favorites:' + window.FX.user.id;
      readFavorites();
    }
    if (searchInput) {
      searchInput.placeholder = 'Search messages or friends';
      searchInput.addEventListener('input', function (event) {
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        searchMessageBodies();
      }, true);
    }
    if (searchButton) {
      searchButton.addEventListener('click', function (event) {
        if (event.preventDefault) event.preventDefault();
        if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        if (searchInput) searchInput.focus();
      }, true);
    }
    if (filterBar) filterBar.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-message-filter]') : null;
      if (!button) return;
      activeFilter = button.getAttribute('data-message-filter') || 'all';
      applyFilters();
    });
    host.addEventListener('click', function (event) {
      var star = event.target.closest ? event.target.closest('[data-message-favorite]') : null;
      if (!star) return;
      event.preventDefault();
      event.stopPropagation();
      var id = star.getAttribute('data-message-favorite');
      if (!id) return;
      if (favorites[id]) delete favorites[id]; else favorites[id] = true;
      saveFavorites();
      setFavoriteButton(star, !!favorites[id]);
      applyFilters();
    });
    if (window.MutationObserver) {
      observer = new MutationObserver(scheduleRefresh);
      observer.observe(host, { childList: true, subtree: true });
    }
    document.addEventListener('frnxup:presence-sync', applyPresence);
    window.addEventListener('focus', function () { refreshInboxData(true); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshInboxData(true); });
    if (window.FX && typeof window.FX.loadUser === 'function') {
      window.FX.loadUser().then(function (user) {
        if (!user) return;
        favoriteStorageKey = 'frnxup:message-favorites:' + user.id;
        readFavorites();
        enhanceRows();
        refreshInboxData(true);
      }).catch(function () {});
    }
    enhanceRows();
    window.setInterval(function () { if (!document.hidden) refreshInboxData(true); }, 45000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
