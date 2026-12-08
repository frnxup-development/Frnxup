(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var currentEvent = null, currentEventUrl = '';
  function clean(value, limit) { return String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, '').trim().slice(0, limit); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function status(message, isError) { var node = $('fx-schedule-status'); if (node) { node.textContent = message || ''; node.style.color = isError ? '#bd3345' : '#6f438a'; } }
  function localDate(value) { var d = new Date(value); return Number.isFinite(d.getTime()) ? d.toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Date to be confirmed'; }
  function displayName() { var p = window.FX && FX.profile || {}; return clean(p.display_name || p.full_name || p.username || FX.user && FX.user.email && FX.user.email.split('@')[0] || 'Frnxup member', 70) || 'Frnxup member'; }
  function shareUrl(id) { return new URL('/Live/schedule.html?event=' + encodeURIComponent(id), location.origin).toString(); }
  function openShareBox(url) { currentEventUrl = url; $('fx-schedule-share-url').value = url; $('fx-schedule-share-box').hidden = false; }
  function copyLink() {
    if (!currentEventUrl) return;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(currentEventUrl).then(function () { FX.toast('Your Frnxup event link has been copied.'); }).catch(function () { window.prompt('Copy your Frnxup event link', currentEventUrl); });
    else window.prompt('Copy your Frnxup event link', currentEventUrl);
  }
  function shareLink() {
    if (!currentEventUrl) return;
    if (navigator.share) navigator.share({ title: currentEvent && currentEvent.title || 'Frnxup Live event', text: 'Join this live event on Frnxup.', url: currentEventUrl }).catch(function () {});
    else copyLink();
  }
  function downloadCalendar() {
    if (!currentEvent) return;
    var start = new Date(currentEvent.scheduled_for), end = new Date(start.getTime() + 60 * 60000);
    function stamp(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    function ics(value) { return String(value || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
    var body = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Frnxup//Scheduled Live//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:frnxup-live-' + currentEvent.id + '@frnxup','DTSTAMP:' + stamp(new Date()),'DTSTART:' + stamp(start),'DTEND:' + stamp(end),'SUMMARY:' + ics(currentEvent.title),'DESCRIPTION:' + ics('Frnxup Live with ' + currentEvent.host_display_name + '. Join: ' + currentEventUrl),'URL:' + currentEventUrl,'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Frnxup Live starts in 15 minutes','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    var blob = new Blob([body], { type: 'text/calendar;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'frnxup-live-' + currentEvent.id + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    FX.toast('Calendar reminder file created. Add it to your calendar app.');
  }
  function renderEvent(event) {
    currentEvent = event;
    var isOwner = !!(FX.user && event.host_user_id === FX.user.id);
    var isLive = event.status === 'live' && event.stream_id;
    var coverPromise = event.cover_path ? FX.mediaUrl(event.cover_path).catch(function () { return ''; }) : Promise.resolve('');
    return coverPromise.then(function (cover) {
      var stateLabel = isLive ? '● LIVE NOW' : event.status === 'ended' ? 'ENDED' : event.status === 'cancelled' ? 'CANCELLED' : (new Date(event.scheduled_for).getTime() <= Date.now() ? 'STARTING SOON' : 'UPCOMING');
      var action = isLive
        ? '<a class="fx-schedule-primary" href="/Live/index.html?watch=' + encodeURIComponent(event.stream_id) + '">Join Live now</a>'
        : (isOwner && event.status === 'scheduled' ? '<a class="fx-schedule-primary" href="/Live/index.html?start=1&amp;event=' + encodeURIComponent(event.id) + '">Start this Live</a>' : '');
      var waitMessage = isLive ? 'The host is broadcasting now. Tap Join Live to enter the stream.' : event.status === 'scheduled' ? (new Date(event.scheduled_for).getTime() <= Date.now() ? 'The scheduled time has arrived. The Join Live button will appear as soon as the host starts broadcasting.' : 'This event will appear in the Frnxup home feed until the host starts the livestream.') : event.status === 'ended' ? 'This livestream has ended. A replay is not available yet.' : 'The host cancelled this scheduled event.';
      var html = '<span class="fx-schedule-status-pill ' + (isLive ? 'is-live' : '') + '">' + esc(stateLabel) + '</span>';
      if (cover) html += '<img class="fx-schedule-detail-cover" src="' + esc(cover) + '" alt="' + esc(event.title) + ' cover">';
      html += '<div><h1 class="fx-schedule-title">' + esc(event.title) + '</h1><div class="fx-schedule-detail-meta"><span>By ' + esc(event.host_display_name || 'Frnxup member') + '</span><span>' + esc(localDate(event.scheduled_for)) + '</span><span>' + esc(event.timezone || 'Local time') + '</span></div></div>';
      html += '<p class="fx-schedule-detail-copy">' + esc(waitMessage) + '</p><div class="fx-schedule-detail-actions">' + action + '<button type="button" class="fx-schedule-secondary" id="fx-schedule-calendar-inline">Add to calendar</button>' + (isOwner && event.status === 'scheduled' ? '<button type="button" class="fx-schedule-secondary" id="fx-schedule-cancel">Cancel event</button>' : '') + '<a class="fx-schedule-secondary" href="/index.html">Home feed</a></div>';
      $('fx-schedule-detail-content').innerHTML = html;
      $('fx-schedule-create').hidden = true;
      $('fx-schedule-detail').hidden = false;
      openShareBox(shareUrl(event.id));
      var inlineCalendar = $('fx-schedule-calendar-inline'); if (inlineCalendar) inlineCalendar.addEventListener('click', downloadCalendar);
      var cancel = $('fx-schedule-cancel'); if (cancel) cancel.addEventListener('click', cancelEvent);
    });
  }
  function cancelEvent() {
    if (!currentEvent || currentEvent.host_user_id !== FX.user.id) return;
    if (!window.confirm('Cancel this scheduled livestream? It will no longer appear as an upcoming event.')) return;
    FX.client.from('frnxup_live_events').update({ status: 'cancelled' }).eq('id', currentEvent.id).eq('host_user_id', FX.user.id).then(function (result) {
      if (result.error) throw result.error;
      FX.toast('Scheduled live event cancelled.');
      return FX.client.from('frnxup_live_events').select('*').eq('id', currentEvent.id).single();
    }).then(function (result) { if (result.data) renderEvent(result.data); }).catch(function (error) { FX.toast(error.message || 'This event could not be cancelled.'); });
  }
  function loadEvent(id) {
    var detailHost = $('fx-schedule-detail-content');
    if (detailHost && !currentEvent) detailHost.innerHTML = '<p class="fx-schedule-detail-copy">Loading this Frnxup event…</p>';
    FX.client.from('frnxup_live_events').select('*').eq('id', id).maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This Frnxup event could not be found. It may have been removed.');
      status('');
      return renderEvent(result.data);
    }).catch(function (error) {
      var message = error && error.message || 'Could not load this event.';
      if (detailHost) detailHost.innerHTML = '<p class="fx-schedule-detail-copy">' + esc(message) + '</p><a class="fx-schedule-secondary" href="/index.html">Back to Home Feed</a>';
    });
  }
  function setupDateInput() {
    var input = $('fx-schedule-date');
    var zone = 'UTC';
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) {}
    $('fx-schedule-timezone').textContent = zone;
    var minimum = new Date(Date.now() + 5 * 60000);
    function toLocalInput(d) { var local = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return local.toISOString().slice(0, 16); }
    input.min = toLocalInput(minimum);
  }
  function submitSchedule(event) {
    event.preventDefault();
    if (!FX.user || !FX.client) { location.href = '/Auth/index.html'; return; }
    var title = clean($('fx-schedule-event-title').value, 100);
    var file = $('fx-schedule-cover').files && $('fx-schedule-cover').files[0];
    var dateValue = $('fx-schedule-date').value;
    var scheduled = new Date(dateValue);
    if (title.length < 3) { status('Please enter an event name with at least 3 characters.', true); return; }
    if (!file || !/^image\//i.test(file.type || '')) { status('Please choose an event picture.', true); return; }
    if (file.size > 8 * 1024 * 1024) { status('Your event picture must be 8 MB or smaller.', true); return; }
    if (!dateValue || !Number.isFinite(scheduled.getTime()) || scheduled.getTime() < Date.now() + 5 * 60000) { status('Choose a date and time at least 5 minutes in the future.', true); return; }
    var button = $('fx-schedule-submit'); button.disabled = true; button.textContent = 'Publishing…'; status('Uploading your event picture and publishing the event…');
    var uploadedPath = '', recordCreated = false;
    FX.upload(file, 'live-events').then(function (path) {
      uploadedPath = path;
      var zone = 'UTC'; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) {}
      return FX.client.from('frnxup_live_events').insert({
        host_user_id: FX.user.id, host_display_name: displayName(), title: title,
        cover_path: path, scheduled_for: scheduled.toISOString(), timezone: zone, status: 'scheduled'
      }).select('*').single();
    }).then(function (result) {
      if (result.error) throw result.error;
      recordCreated = true;
      currentEvent = result.data;
      history.replaceState({}, document.title, '/Live/schedule.html?event=' + encodeURIComponent(currentEvent.id));
      status('Your scheduled livestream is now visible in the Frnxup home feed.', false);
      FX.toast('Your Frnxup Live event has been scheduled.');
      return renderEvent(currentEvent);
    }).catch(function (error) {
      if (uploadedPath && !recordCreated) FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () {});
      status((error && error.message) || 'Your event could not be scheduled. Please try again.', true);
    }).then(function () { button.disabled = false; button.textContent = 'Publish scheduled live'; });
  }
  function init() {
    if (!window.FX || !FX.client) { status('Frnxup account services are not available. Refresh the page and try again.', true); document.documentElement.classList.remove('fx-auth-pending'); return; }
    FX.loadUser().then(function (user) {
      if (!user) { var next = location.pathname + location.search; location.replace('/Auth/index.html?next=' + encodeURIComponent(next)); return null; }
      return FX.loadProfile().then(function (profile) {
      FX.profile = profile || FX.profile || {};
      var tz = 'UTC'; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) {}
      $('fx-schedule-timezone').textContent = tz;
      var eventId = new URLSearchParams(location.search).get('event');
      if (eventId) {
        $('fx-schedule-create').hidden = true;
        $('fx-schedule-detail').hidden = false;
        loadEvent(eventId);
        window.setInterval(function () { if (currentEvent && currentEvent.id === eventId && currentEvent.status !== 'ended' && currentEvent.status !== 'cancelled') loadEvent(eventId); }, 12000);
      } else {
        setupDateInput();
      }
      $('fx-schedule-cover').addEventListener('change', function () {
        var file = this.files && this.files[0], preview = $('fx-schedule-cover-preview');
        preview.innerHTML = '';
        if (!file) { preview.textContent = 'Event cover preview'; return; }
        if (!/^image\//i.test(file.type || '')) { status('Choose an image file for the event picture.', true); this.value = ''; preview.textContent = 'Event cover preview'; return; }
        var img = document.createElement('img'); img.alt = 'Selected event cover preview'; img.src = URL.createObjectURL(file); preview.appendChild(img);
      });
      $('fx-schedule-form').addEventListener('submit', submitSchedule);
      $('fx-schedule-copy').addEventListener('click', copyLink);
      $('fx-schedule-share').addEventListener('click', shareLink);
      $('fx-schedule-calendar').addEventListener('click', downloadCalendar);
      document.documentElement.classList.remove('fx-auth-pending');
      });
    }).catch(function (error) { status(error.message || 'Could not verify your Frnxup session.', true); document.documentElement.classList.remove('fx-auth-pending'); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
