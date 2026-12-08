(function () {
  'use strict';
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); };
  var eventUrl = function (id) { return new URL('/Live/schedule.html?event=' + encodeURIComponent(id), location.origin).toString(); };
  var warnedAboutLoad = false;
  var liveUrl = function (id) { return new URL('/Live/index.html?watch=' + encodeURIComponent(id), location.origin).toString(); };
  function eventDate(value) {
    var date = new Date(value);
    if (!Number.isFinite(date.getTime())) return 'Date to be confirmed';
    return date.toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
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
  function refreshUpcomingLives() {
    var host = $('#fx-upcoming-live-list');
    if (!host || !window.FX || !FX.client || !FX.user) return Promise.resolve();
    var columns = 'id,host_user_id,host_display_name,title,cover_path,scheduled_for,timezone,status,stream_id';
    var recentCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    return Promise.all([
      FX.client.from('frnxup_live_events').select(columns).eq('status', 'live').order('actual_started_at', { ascending: false }).limit(8),
      FX.client.from('frnxup_live_events').select(columns).eq('status', 'scheduled').gte('scheduled_for', recentCutoff).order('scheduled_for', { ascending: true }).limit(16)
    ]).then(function (results) {
        var error = results[0].error || results[1].error;
        if (error) throw error;
        var rows = (results[0].data || []).concat(results[1].data || []);
        return Promise.all(rows.map(function (row) {
          return FX.mediaUrl(row.cover_path).catch(function () { return ''; }).then(function (image) { return { row: row, image: image }; });
        }));
      }).then(function (items) {
        warnedAboutLoad = false;
        if (!items.length) {
          host.innerHTML = '<div class="fx-upcoming-live-empty">No upcoming live events yet. Schedule a live session so your Frnxup community can plan to join.</div>';
          return;
        }
        host.innerHTML = items.map(function (item) {
          var row = item.row, isLive = row.status === 'live' && row.stream_id;
          var share = eventUrl(row.id);
          var state = isLive ? '<span class="fx-upcoming-live-state is-live">● LIVE NOW</span>' : '<span class="fx-upcoming-live-state">' + (new Date(row.scheduled_for).getTime() <= Date.now() ? 'STARTING SOON' : 'UPCOMING') + '</span>';
          var image = item.image ? '<img src="' + esc(item.image) + '" alt="' + esc(row.title) + ' event cover" loading="lazy">' : '';
          var action = isLive
            ? '<a class="fx-upcoming-live-action is-primary" href="' + esc(liveUrl(row.stream_id)) + '">Join Live</a>'
            : '<a class="fx-upcoming-live-action is-primary" href="' + esc(share) + '">Event details</a>';
          var shareButton = '<button type="button" class="fx-upcoming-live-action is-quiet" data-upcoming-share="' + esc(share) + '">Share</button>';
          return '<article class="fx-upcoming-live-card"><div class="fx-upcoming-live-cover">' + state + image + '</div><div class="fx-upcoming-live-copy"><h3 class="fx-upcoming-live-title">' + esc(row.title) + '</h3><span class="fx-upcoming-live-host">' + esc(row.host_display_name || 'Frnxup member') + '</span><time class="fx-upcoming-live-date">' + esc(eventDate(row.scheduled_for)) + '</time><span class="fx-upcoming-live-countdown">' + esc(isLive ? 'The host is broadcasting now' : eventCountdown(row.scheduled_for)) + '</span><div class="fx-upcoming-live-actions">' + action + shareButton + '</div></div></article>';
        }).join('');
      }).catch(function (error) {
        host.innerHTML = '<div class="fx-upcoming-live-empty">Scheduled live events could not be loaded. Refresh the page to try again.</div>';
        if (!warnedAboutLoad && window.FX && FX.toast) {
          warnedAboutLoad = true;
          FX.toast(error && error.message ? error.message : 'Could not load upcoming live events.');
        }
      });
  }
  function onHomeReady() {
    var host = $('#fx-upcoming-live-list');
    if (!host || !window.FX || !FX.client) return;
    FX.loadUser().then(function () {
      if (FX.user) refreshUpcomingLives();
      else host.innerHTML = '<div class="fx-upcoming-live-empty">Sign in to discover upcoming Frnxup Live events.</div>';
      if (!window.__frnxupUpcomingLiveTimer) window.__frnxupUpcomingLiveTimer = window.setInterval(refreshUpcomingLives, 45000);
    }).catch(function () { host.innerHTML = '<div class="fx-upcoming-live-empty">Upcoming live events are temporarily unavailable.</div>'; });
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
