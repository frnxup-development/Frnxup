(function () {
  'use strict';
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); };
  var eventUrl = function (id) { return new URL('/Live/frnxup-live-events.html?event=' + encodeURIComponent(id), location.origin).toString(); };
  var warnedAboutLoad = false;
  var liveUrl = function (id) { return new URL('/Live/index.html?watch=' + encodeURIComponent(id), location.origin).toString(); };
  function eventDate(value) {
    var date = new Date(value);
    if (!Number.isFinite(date.getTime())) return 'Date to be confirmed';
    return date.toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function eventCountdown(value) {
    var diff = new Date(value).getTime() - Date.now();
    if (!Number.isFinite(diff)) return 'Time shown in your local timezone';
    if (diff <= 0) return 'Starting soon — waiting for the host';
    var minutes = Math.ceil(diff / 60000);
    if (minutes < 60) return 'Starts in ' + minutes + (minutes === 1 ? ' minute' : ' minutes');
    var hours = Math.floor(minutes / 60);
    if (hours < 24) return 'Starts in ' + hours + (hours === 1 ? ' hour' : ' hours');
    var days = Math.floor(hours / 24);
    return 'Starts in ' + days + (days === 1 ? ' day' : ' days');
  }
  function setPanelVisible(visible) {
    var panel = $('#fx-upcoming-live-panel');
    if (panel) panel.hidden = !visible;
  }
  function refreshUpcomingLives() {
    var host = $('#fx-upcoming-live-list');
    if (!host || !window.FX || !FX.client || !FX.user) { setPanelVisible(false); return Promise.resolve(); }
    var columns = 'id,host_user_id,host_display_name,title,cover_path,scheduled_for,timezone,status,stream_id';
    return Promise.all([
      FX.client.from('frnxup_live_events').select(columns).eq('status', 'live').order('actual_started_at', { ascending: false }).limit(8),
      // Keep scheduled announcements discoverable until the host starts or cancels them.
      // Do not expire them after 24 hours: late/overdue events must remain visible.
      FX.client.from('frnxup_live_events').select(columns + ',created_at').eq('status', 'scheduled').order('created_at', { ascending: false }).limit(24)
    ]).then(function (results) {
      var error = results[0].error || results[1].error;
      if (error) throw error;
      var rows = (results[0].data || []).concat(results[1].data || []);
      rows.sort(function (a, b) {
        if (a.status !== b.status) return a.status === 'live' ? -1 : 1;
        return new Date(a.scheduled_for).getTime() - new Date(b.scheduled_for).getTime();
      });
      return Promise.all(rows.map(function (row) {
        return FX.mediaUrl(row.cover_path).catch(function () { return ''; }).then(function (image) { return { row: row, image: image }; });
      }));
    }).then(function (items) {
      warnedAboutLoad = false;
      if (!items.length) {
        host.innerHTML = '';
        setPanelVisible(false);
        return;
      }
      host.innerHTML = items.map(function (item) {
        var row = item.row, isLive = row.status === 'live' && row.stream_id;
        var share = eventUrl(row.id);
        var state = isLive ? '<span class="fx-upcoming-live-state is-live">● LIVE NOW</span>' : '<span class="fx-upcoming-live-state">' + (new Date(row.scheduled_for).getTime() <= Date.now() ? 'STARTING SOON' : 'UPCOMING') + '</span>';
        var image = item.image ? '<img src="' + esc(item.image) + '" alt="' + esc(row.title) + ' event cover" loading="lazy">' : '<div class="fx-upcoming-live-cover-placeholder" aria-hidden="true">FRNXUP LIVE</div>';
        var coverClass = item.image ? 'fx-upcoming-live-cover-has-image' : 'fx-upcoming-live-cover-empty';
        var action = isLive
          ? '<a class="fx-upcoming-live-action is-primary" href="' + esc(liveUrl(row.stream_id)) + '">▶ Join Live</a>'
          : '<a class="fx-upcoming-live-action is-primary" href="' + esc(share) + '">Event details</a>';
        var shareButton = '<button type="button" class="fx-upcoming-live-action is-quiet" data-upcoming-share="' + esc(share) + '">Share event</button>';
        return '<article class="fx-upcoming-live-card">' +
          '<a class="fx-upcoming-live-cover ' + coverClass + '" href="' + esc(share) + '" aria-label="View ' + esc(row.title) + ' event">' + state + image + '</a>' +
          '<div class="fx-upcoming-live-copy"><h3 class="fx-upcoming-live-title">' + esc(row.title) + '</h3>' +
          '<span class="fx-upcoming-live-host">Hosted by ' + esc(row.host_display_name || 'Frnxup member') + '</span>' +
          '<time class="fx-upcoming-live-date">' + esc(eventDate(row.scheduled_for)) + '</time>' +
          '<span class="fx-upcoming-live-countdown">' + esc(isLive ? 'The host is broadcasting now' : eventCountdown(row.scheduled_for)) + '</span>' +
          '<div class="fx-upcoming-live-actions">' + action + shareButton + '</div></div></article>';
      }).join('');
      setPanelVisible(true);
    }).catch(function (error) {
      host.innerHTML = '<div class="fx-upcoming-live-empty">Frnxup Live events could not be loaded. Refresh the feed or open <a href="/Live/frnxup-live-events.html">Frnxup Live Events</a> to manage your schedules.</div>';
      setPanelVisible(true);
      if (!warnedAboutLoad && window.FX && FX.toast) {
        warnedAboutLoad = true;
        FX.toast(error && error.message ? error.message : 'Could not load upcoming live events.');
      }
    });
  }
  function onHomeReady() {
    var host = $('#fx-upcoming-live-list');
    if (!host || !window.FX || !FX.client) return;
    setPanelVisible(false);
    FX.loadUser().then(function () {
      if (FX.user) refreshUpcomingLives();
      else setPanelVisible(false);
      if (!window.__frnxupUpcomingLiveTimer) window.__frnxupUpcomingLiveTimer = window.setInterval(refreshUpcomingLives, 45000);
    }).catch(function () { setPanelVisible(false); });
  }
  document.addEventListener('click', function (event) {
    var shareButton = event.target.closest ? event.target.closest('[data-upcoming-share]') : null;
    if (!shareButton) return;
    var url = shareButton.getAttribute('data-upcoming-share');
    if (!url) return;
    var shareData = { title: 'Frnxup Live event', text: 'Join this upcoming live event on Frnxup', url: url };
    if (navigator.share) navigator.share(shareData).catch(function () {});
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { FX.toast('Event link copied.'); }).catch(function () { window.prompt('Copy this Frnxup event link', url); });
    else window.prompt('Copy this Frnxup event link', url);
  });
  document.addEventListener('DOMContentLoaded', onHomeReady);
  window.FXLiveScheduleFeed = { refresh: refreshUpcomingLives };
})();
