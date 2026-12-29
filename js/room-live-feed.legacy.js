/* Adds active members' Room posts to the General Live Feed without copying them into personal posts. */
(function () {
  'use strict';
  var host = null, observer = null, running = false, lastSignature = '', retryTimer = null;
  function esc(value) {
    if (window.FX && FX.esc) return FX.esc(value == null ? '' : String(value));
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(message) { if (window.FX && FX.toast) FX.toast(message); }
  function signature() {
    if (!host) return '';
    var cards = host.querySelectorAll('[data-post]:not(.fx-room-feed-card)');
    var first = cards.length ? cards[0].getAttribute('data-post') : '';
    var last = cards.length ? cards[cards.length - 1].getAttribute('data-post') : '';
    var filter = document.getElementById('feed-filter');
    return String(cards.length) + ':' + first + ':' + last + ':' + (filter ? filter.value : 'latest');
  }
  function mediaMarkup(rows, urls, messageId) {
    if (!rows.length) return '';
    var html = '<div class="fx-room-feed-media" data-room-media="' + esc(messageId) + '">';
    rows.forEach(function (row, index) {
      var url = urls[index];
      if (!url) return;
      if (row.media_type === 'video') {
        html += '<video src="' + esc(url) + '" controls playsinline preload="metadata"></video>';
      } else {
        html += '<img src="' + esc(url) + '" alt="Room post photo" loading="lazy">';
      }
    });
    return html + '</div>';
  }
  function cardMarkup(message, room, avatarUrl, media, mediaUrls, counts) {
    var profile = message.profiles || {};
    var author = profile.display_name || profile.username || 'Room member';
    var avatar = avatarUrl ? '<img src="' + esc(avatarUrl) + '" alt="">' : esc(author.slice(0, 2).toUpperCase());
    var actions = window.FXPostReactions && FXPostReactions.roomMarkup
      ? FXPostReactions.roomMarkup(message.id, room.id, counts || {}) : '';
    return '<article class="card post-card fx-room-feed-card" data-room-feed-post="' + esc(message.id) + '" data-room-post="' + esc(message.id) + '">' +
      '<header class="post-header"><a class="avatar" href="/Dashboard/profile.html?id=' + encodeURIComponent(message.user_id) + '">' + avatar + '</a>' +
      '<div class="post-head-copy"><div class="fx-post-author-line"><b><a href="/Dashboard/profile.html?id=' + encodeURIComponent(message.user_id) + '">' + esc(author) + '</a></b>' +
      (message.is_announcement ? '<span class="fx-room-feed-announcement-badge">Room announcement</span>' : '') + '</div>' +
      '<small>Posted in <a href="/Rooms/view.html?id=' + encodeURIComponent(room.id) + '">' + esc(room.name) + '</a> · ' + esc(FX.relative(message.created_at)) + '</small></div>' +
      (message.user_id === FX.user.id ? '<button type="button" class="fx-room-edit-post" data-room-edit="' + esc(message.id) + '" data-room-id="' + esc(room.id) + '">Edit post</button>' : '') + '</header>' +
      (message.body ? '<div class="post-text">' + esc(message.body) + '</div>' : '') + mediaMarkup(media, mediaUrls, message.id) + actions + '</article>';
  }
  function loadRoomStream() {
    if (running || !host || !window.FX || !FX.client || !FX.user) return Promise.resolve();
    var filter = document.getElementById('feed-filter');
    if (filter && filter.value === 'friends') {
      Array.prototype.slice.call(host.querySelectorAll('.fx-room-feed-stream')).forEach(function (stream) { stream.remove(); });
      lastSignature = signature();
      return Promise.resolve();
    }
    var sig = signature();
    if (sig === lastSignature && host.querySelector('.fx-room-feed-card')) return Promise.resolve();
    running = true;
    return FX.client.from('room_members').select('room_id').eq('user_id', FX.user.id).eq('status', 'active')
      .then(function (membershipResult) {
        if (membershipResult.error) throw membershipResult.error;
        var roomIds = (membershipResult.data || []).map(function (row) { return row.room_id; }).filter(Boolean);
        if (!roomIds.length) return { rooms: [], messages: [], media: [] };
        return Promise.all([
          FX.client.from('rooms').select('id,name,visibility').in('id', roomIds).eq('status', 'active'),
          FX.client.from('room_messages').select('id,room_id,user_id,body,status,created_at,is_announcement,profiles!room_messages_user_id_fkey(username,display_name,avatar_path)').in('room_id', roomIds).eq('status', 'published').order('created_at', { ascending: false }).limit(30)
        ]).then(function (results) {
          if (results[0].error) throw results[0].error;
          if (results[1].error) throw results[1].error;
          var rooms = results[0].data || [], messages = results[1].data || [];
          var ids = messages.map(function (row) { return row.id; });
          if (!ids.length) return { rooms: rooms, messages: [], media: [] };
          return FX.client.from('room_message_media').select('id,room_message_id,media_path,media_type,sort_order').in('room_message_id', ids).order('sort_order', { ascending: true })
            .then(function (mediaResult) {
              if (mediaResult.error) console.warn('Room feed media could not be loaded:', mediaResult.error.message);
              return { rooms: rooms, messages: messages, media: mediaResult.error ? [] : (mediaResult.data || []) };
            });
        });
      })
      .then(function (data) {
        var roomById = new Map((data.rooms || []).map(function (room) { return [room.id, room]; }));
        var mediaByMessage = new Map();
        (data.media || []).forEach(function (row) {
          if (!mediaByMessage.has(row.room_message_id)) mediaByMessage.set(row.room_message_id, []);
          mediaByMessage.get(row.room_message_id).push(row);
        });
        var messages = (data.messages || []).filter(function (message) { return roomById.has(message.room_id); });
        var missingProfileIds = messages.filter(function (message) { return !message.profiles && message.user_id; }).map(function (message) { return message.user_id; });
        var profilePromise = missingProfileIds.length && FX.relatedMemberProfiles
          ? FX.relatedMemberProfiles(missingProfileIds).catch(function (error) { console.warn('[Frnxup avatars] Room member profile lookup unavailable:', error && error.message || error); return []; })
          : Promise.resolve([]);
        return profilePromise.then(function (profileCards) {
          var profileById = new Map((profileCards || []).map(function (profile) { return [profile.user_id, profile]; }));
          messages.forEach(function (message) { if (!message.profiles && profileById.has(message.user_id)) message.profiles = profileById.get(message.user_id); });
          return Promise.all(messages.map(function (message) {
            var profile = message.profiles || {}, rows = mediaByMessage.get(message.id) || [];
            var paths = rows.map(function (row) { return row.media_path; }).filter(Boolean);
            var mediaPromise = Promise.all(paths.map(function (path) { return FX.mediaUrl(path).catch(function () { return ''; }); }));
            var avatarPromise = profile.avatar_path
              ? (FX.profileAvatarUrl ? FX.profileAvatarUrl(profile, message.user_id).catch(function () { return ''; }) : FX.mediaUrl(profile.avatar_path).catch(function () { return ''; }))
              : Promise.resolve('');
            return Promise.all([mediaPromise, avatarPromise]).then(function (results) {
              return { message: message, room: roomById.get(message.room_id), rows: rows, urls: results[0], avatar: results[1] };
            });
          }));
        }).then(function (items) {
          var messageIds = items.map(function (item) { return item.message.id; });
          var countsPromise = window.FXPostReactions && FXPostReactions.loadRoomCounts
            ? FXPostReactions.loadRoomCounts(messageIds) : Promise.resolve(new Map());
          return countsPromise.then(function (counts) {
            Array.prototype.slice.call(host.querySelectorAll('.fx-room-feed-stream')).forEach(function (stream) { stream.remove(); });
            var wrapper = document.createElement('section');
            wrapper.className = 'fx-room-feed-stream';
            wrapper.setAttribute('aria-label', 'Posts from your Rooms');
            var heading = document.createElement('h2');
            heading.className = 'fx-room-feed-heading';
            heading.textContent = 'Posts from your Rooms';
            wrapper.appendChild(heading);
            items.forEach(function (item) {
              var shell = document.createElement('div');
              shell.innerHTML = cardMarkup(item.message, item.room, item.avatar, item.rows, item.urls, counts.get(item.message.id) || {});
              if (shell.firstElementChild) wrapper.appendChild(shell.firstElementChild);
            });
            if (items.length) {
              var firstFeedPost = host.querySelector('[data-post]:not(.fx-room-feed-card)');
              if (firstFeedPost) host.insertBefore(wrapper, firstFeedPost);
              else host.insertBefore(wrapper, host.firstChild);
            }
            lastSignature = sig;
          });
        });
      })
      .catch(function (error) {
        console.warn('Room posts could not be added to the Live Feed:', error && error.message || error);
      })
      .then(function () { running = false; });
  }
  function watch() {
    host = document.getElementById('feed-list');
    if (!host || !window.MutationObserver) return;
    observer = new MutationObserver(function () {
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = setTimeout(function () {
        var sig = signature();
        if (sig !== lastSignature || !host.querySelector('.fx-room-feed-card')) loadRoomStream();
      }, 120);
    });
    observer.observe(host, { childList: true, subtree: true });
    loadRoomStream();
  }
  document.addEventListener('click', function (event) {
    var edit = event.target && event.target.closest ? event.target.closest('[data-room-edit]') : null;
    if (!edit) return;
    event.preventDefault();
    var url = new URL('/post-edit.html', location.origin);
    url.searchParams.set('kind', 'room'); url.searchParams.set('id', edit.getAttribute('data-room-edit'));
    url.searchParams.set('room_id', edit.getAttribute('data-room-id') || '');
    url.searchParams.set('return', location.pathname + location.search + location.hash);
    location.href = url.toString();
  });
  document.addEventListener('click', function (event) {
    var button = event.target && event.target.closest ? event.target.closest('[data-room-comment]') : null;
    if (!button || !button.closest('.fx-room-feed-card')) return;
    if (!window.FrnxupComments || !window.FrnxupComments.openModal) {
      toast('Room comments are unavailable. Refresh and try again.');
      return;
    }
    window.FrnxupComments.openModal({ type: 'room', contextId: button.getAttribute('data-room-comment'), title: 'Room comments' });
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.FX || !FX.client) return;
    FX.loadUser().then(function () { watch(); }).catch(function (error) {
      console.warn('Room Live Feed initialization skipped:', error && error.message || error);
    });
  }, { once: true });
  window.addEventListener('focus', function () { if (host) loadRoomStream(); });
})();
