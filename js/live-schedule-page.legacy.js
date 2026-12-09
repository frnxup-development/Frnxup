(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var currentEvent = null;
  var currentEventUrl = '';
  var editingEventId = null;
  var oldCoverPath = '';
  var directoryEvents = [];
  var activeFilter = 'all';
  var activeTab = 'upcoming';
  var refreshTimer = null;

  function clean(value, limit) { return String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, '').trim().slice(0, limit); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function status(message, isError) {
    var node = $('fx-schedule-status');
    if (node) { node.textContent = message || ''; node.style.color = isError ? '#bd3345' : '#6f438a'; }
  }
  function localDate(value, compact) {
    var d = new Date(value);
    if (!Number.isFinite(d.getTime())) return 'Date to be confirmed';
    return d.toLocaleString(undefined, compact ? { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' } : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }
  function dateInputValue(value) {
    var d = new Date(value);
    if (!Number.isFinite(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  function timezone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) { return 'UTC'; } }
  function displayName() {
    var p = window.FX && FX.profile || {};
    return clean(p.display_name || p.full_name || p.username || FX.user && FX.user.email && FX.user.email.split('@')[0] || 'Frnxup member', 70) || 'Frnxup member';
  }
  function shareUrl(id) { return new URL('/Live/frnxup-live-events.html?event=' + encodeURIComponent(id), location.origin).toString(); }
  function liveUrl(id) { return '/Live/index.html?watch=' + encodeURIComponent(id); }
  function setTab(tab, updateUrl) {
    activeTab = tab;
    var directory = $('fx-live-events-directory'), create = $('fx-schedule-create'), manage = $('fx-schedule-manage'), detail = $('fx-schedule-detail');
    if (directory) directory.hidden = tab !== 'upcoming';
    if (create) create.hidden = tab !== 'create';
    if (manage) manage.hidden = tab !== 'mine';
    if (detail) detail.hidden = tab !== 'detail';
    Array.prototype.forEach.call(document.querySelectorAll('[data-live-events-tab]'), function (button) {
      var selected = button.getAttribute('data-live-events-tab') === tab;
      if (button.getAttribute('role') === 'tab') {
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-selected', selected ? 'true' : 'false');
      }
    });
    if (updateUrl !== false && tab !== 'detail') {
      var next = '/Live/frnxup-live-events.html' + (tab === 'create' ? '?create=1' : tab === 'mine' ? '?mine=1' : '');
      history.replaceState({}, document.title, next);
    }
  }
  function showCreateForm() {
    $('fx-schedule-form').reset();
    $('fx-schedule-cover-preview').textContent = 'Your event picture will appear here';
    $('fx-schedule-form-kicker').textContent = 'Create an announcement';
    $('fx-schedule-form-title').textContent = 'Schedule a live event';
    $('fx-schedule-submit').textContent = 'Publish scheduled live';
    $('fx-schedule-reset').hidden = true;
    editingEventId = null;
    oldCoverPath = '';
    status('');
    setupDateInput();
    if ($('fx-schedule-share-box')) $('fx-schedule-share-box').hidden = true;
    setTab('create');
    $('fx-schedule-create').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function openShareBox(url) {
    currentEventUrl = url;
    if ($('fx-schedule-share-url')) $('fx-schedule-share-url').value = url;
    if ($('fx-schedule-share-box')) $('fx-schedule-share-box').hidden = false;
  }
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
  function downloadCalendar(eventRow) {
    var row = eventRow || currentEvent;
    if (!row) return;
    var start = new Date(row.scheduled_for), end = new Date(start.getTime() + 60 * 60000);
    function stamp(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
    function ics(value) { return String(value || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); }
    var url = shareUrl(row.id);
    var body = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Frnxup//Scheduled Live//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:frnxup-live-' + row.id + '@frnxup','DTSTAMP:' + stamp(new Date()),'DTSTART:' + stamp(start),'DTEND:' + stamp(end),'SUMMARY:' + ics(row.title),'DESCRIPTION:' + ics('Frnxup Live with ' + row.host_display_name + '. Join: ' + url),'URL:' + url,'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Frnxup Live starts in 15 minutes','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
    var blob = new Blob([body], { type: 'text/calendar;charset=utf-8' }), objectUrl = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = objectUrl; a.download = 'frnxup-live-' + row.id + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 1000);
    FX.toast('Calendar reminder file created. Add it to your calendar app.');
  }
  function countdown(value) {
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
  function isEventExpired(row) {
    var now = Date.now(), stamp = 0;
    if (row.status === 'ended') {
      stamp = new Date(row.ended_at || row.updated_at || row.created_at || 0).getTime();
      return Number.isFinite(stamp) && stamp > 0 && now - stamp >= 24 * 60 * 60 * 1000;
    }
    if (row.status === 'cancelled') {
      stamp = new Date(row.cancelled_at || row.updated_at || row.created_at || 0).getTime();
      return Number.isFinite(stamp) && stamp > 0 && now - stamp >= 2 * 60 * 60 * 1000;
    }
    return false;
  }
  function eventStatusLabel(row) {
    if (row.status === 'live') return 'LIVE NOW';
    if (row.status === 'ended') return 'ENDED';
    if (row.status === 'cancelled') return 'CANCELLED';
    return 'SCHEDULED';
  }
  function eventState(row) {
    if (row.status === 'live') return row.stream_id ? 'The host is broadcasting now' : 'The host is preparing the live room';
    if (row.status === 'ended') return 'This livestream has ended';
    if (row.status === 'cancelled') return 'This event was cancelled';
    return countdown(row.scheduled_for);
  }
  function eventCard(row, image, compact) {
    var isLive = row.status === 'live';
    var canJoin = isLive && !!row.stream_id;
    var isEnded = row.status === 'ended';
    var eventLink = shareUrl(row.id);
    var stateClass = isLive ? ' is-live' : isEnded ? ' is-ended' : row.status === 'cancelled' ? ' is-cancelled' : '';
    var state = '<span class="fx-event-card-state' + stateClass + '">' + esc(eventStatusLabel(row)) + '</span>';
    var cover = image ? '<img src="' + esc(image) + '" alt="' + esc(row.title) + ' event picture" loading="lazy" decoding="async">' : '<div class="fx-event-cover-fallback">FRNXUP LIVE</div>';
    var host = row.host_display_name || 'Frnxup member';
    var primary = canJoin ? '<a class="fx-event-action is-primary" href="' + esc(liveUrl(row.stream_id)) + '">▶ Join Live</a>' : '<a class="fx-event-action is-primary" href="' + esc(eventLink) + '">View details</a>';
    var actions = primary;
    if (row.status !== 'cancelled') actions += '<button type="button" class="fx-event-action" data-share-to-feed="' + esc(row.id) + '">Share</button>';
    if (row.status === 'scheduled') actions += '<button type="button" class="fx-event-action is-quiet" data-add-calendar="' + esc(row.id) + '">Reminder</button>';
    return '<article class="fx-event-discovery-card' + (compact ? ' is-compact' : '') + (isEnded ? ' is-ended' : '') + '">' +
      '<a class="fx-event-discovery-open" href="' + esc(eventLink) + '" aria-label="Open details for ' + esc(row.title) + '">' +
        '<div class="fx-event-discovery-cover">' + state + cover + '</div>' +
        '<div class="fx-event-discovery-body"><h3>' + esc(row.title) + '</h3><p class="fx-event-host">Hosted by ' + esc(host) + '</p>' +
        '<time datetime="' + esc(row.scheduled_for) + '">' + esc(localDate(row.scheduled_for, true)) + '</time>' +
        '<p class="fx-event-countdown">' + esc(eventState(row)) + '</p></div>' +
      '</a><div class="fx-event-discovery-actions">' + actions + '</div></article>';
  }
  function eventDateMatches(row) {
    var date = new Date(row.scheduled_for), now = new Date();
    if (row.status === 'live') return true;
    if (activeFilter === 'all') return true;
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var end;
    if (activeFilter === 'tomorrow') { start.setDate(start.getDate() + 1); end = new Date(start); end.setDate(end.getDate() + 1); }
    else if (activeFilter === 'week') { end = new Date(start); end.setDate(end.getDate() + 7); }
    else if (activeFilter === 'nextweek') { start.setDate(start.getDate() + 7); end = new Date(start); end.setDate(end.getDate() + 7); }
    else if (activeFilter === 'weekend') {
      var day = start.getDay(), daysUntilSaturday = (6 - day + 7) % 7;
      if (daysUntilSaturday === 0 && now.getHours() >= 20) daysUntilSaturday = 7;
      start.setDate(start.getDate() + daysUntilSaturday);
      end = new Date(start); end.setDate(end.getDate() + 2);
    }
    return date >= start && date < end;
  }
  function renderDirectoryEvents() {
    var query = clean($('fx-live-events-search') && $('fx-live-events-search').value, 80).toLowerCase();
    var available = directoryEvents.filter(function (row) { return !isEventExpired(row); });
    var matches = available.filter(function (row) {
      var text = (String(row.title || '') + ' ' + String(row.host_display_name || '')).toLowerCase();
      return (!query || text.indexOf(query) >= 0);
    });
    var upcoming = matches.filter(function (row) { return row.status === 'scheduled' || row.status === 'live'; }).filter(eventDateMatches);
    upcoming.sort(function (a, b) {
      if (a.status !== b.status) return a.status === 'live' ? -1 : 1;
      return new Date(a.scheduled_for).getTime() - new Date(b.scheduled_for).getTime();
    });
    var ended = matches.filter(function (row) { return row.status === 'ended'; });
    ended.sort(function (a, b) { return new Date(b.ended_at || b.updated_at || b.scheduled_for).getTime() - new Date(a.ended_at || a.updated_at || a.scheduled_for).getTime(); });
    var suggested = upcoming.filter(function (row) { return !FX.user || row.host_user_id !== FX.user.id; }).slice(0, 8);
    if (!suggested.length) suggested = upcoming.slice(0, 5);
    var daily = upcoming.slice().sort(function (a, b) { return new Date(b.created_at || b.scheduled_for).getTime() - new Date(a.created_at || a.scheduled_for).getTime(); }).slice(0, 8);
    return Promise.all([
      renderEventCards($('fx-live-events-upcoming'), upcoming, false),
      renderEventCards($('fx-live-events-ended'), ended, true),
      renderEventCards($('fx-live-events-suggested'), suggested, true),
      renderEventCards($('fx-live-events-daily'), daily, true)
    ]).then(function () {
      var endedSection = $('fx-live-events-ended-section'), suggestedSection = $('fx-live-events-suggested-section'), dailySection = $('fx-live-events-daily-section');
      if (endedSection) endedSection.hidden = !ended.length;
      if (suggestedSection) suggestedSection.hidden = !suggested.length;
      if (dailySection) dailySection.hidden = !daily.length;
    });
  }
  function renderEventCards(host, rows, compact) {
    if (!host) return Promise.resolve();
    if (!rows.length) {
      host.innerHTML = compact ? '<div class="fx-events-empty-compact">No events to show here yet.</div>' : '<div class="fx-events-empty"><b>You don\'t have any upcoming events.</b><span>When a Frnxup member schedules a livestream, it will appear here. You can be the first to create one.</span><button type="button" class="fx-schedule-primary" data-live-events-tab="create">＋ Create a live event</button></div>';
      return Promise.resolve();
    }
    return Promise.all(rows.map(function (row) {
      return FX.mediaUrl(row.cover_path).catch(function () { return ''; }).then(function (image) { return eventCard(row, image, compact); });
    })).then(function (cards) { host.innerHTML = cards.join(''); });
  }
  function loadDirectoryEvents() {
    var host = $('fx-live-events-upcoming');
    if (!host || !FX.client) return Promise.resolve();
    if (!directoryEvents.length) host.innerHTML = '<div class="fx-events-loading">Loading upcoming Frnxup Live events…</div>';
    return FX.client.from('frnxup_live_events')
      .select('id,host_user_id,host_display_name,title,cover_path,scheduled_for,timezone,status,stream_id,created_at,updated_at,actual_started_at,ended_at,cancelled_at')
      .in('status', ['scheduled', 'live', 'ended'])
      .order('scheduled_for', { ascending: true })
      .limit(120)
      .then(function (result) {
        if (result.error) throw result.error;
        directoryEvents = (result.data || []).filter(function (row) { return !isEventExpired(row); });
        return renderDirectoryEvents();
      })
      .catch(function (error) {
        host.innerHTML = '<div class="fx-events-empty"><b>Live events could not be loaded.</b><span>' + esc(error && error.message || 'Check your connection and try refreshing this page.') + '</span><button type="button" class="fx-events-refresh" id="fx-live-events-retry">↻ Try again</button></div>';
      });
  }
  function shareToFeed(id, button) {
    if (!FX.user || !FX.client) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    var row = directoryEvents.filter(function (item) { return item.id === id; })[0] || (currentEvent && currentEvent.id === id ? currentEvent : null);
    var getRow = row ? Promise.resolve(row) : FX.client.from('frnxup_live_events').select('*').eq('id', id).maybeSingle().then(function (result) { if (result.error) throw result.error; if (!result.data) throw new Error('This live event is no longer available.'); return result.data; });
    if (button) { button.disabled = true; button.textContent = 'Sharing…'; }
    getRow.then(function (eventRow) {
      var url = shareUrl(eventRow.id);
      var body = '📣 FRNXUP LIVE EVENT\n' + eventRow.title + '\n🗓 ' + localDate(eventRow.scheduled_for) + '\n' + url + '\n#FrnxupLive';
      return FX.client.from('posts').select('id').eq('user_id', FX.user.id).eq('body', body).limit(1).maybeSingle().then(function (existing) {
        if (existing.error) throw existing.error;
        if (existing.data) return { duplicate: true };
        return FX.client.from('posts').insert({ user_id: FX.user.id, body: body, media_path: eventRow.cover_path || null, media_type: eventRow.cover_path ? 'image' : null, visibility: 'public', status: 'published' }).select('id').single().then(function (created) {
          if (created.error) throw created.error;
          return { duplicate: false, id: created.data && created.data.id };
        });
      });
    }).then(function (result) {
      if (button) { button.textContent = result.duplicate ? 'Already shared ✓' : 'Shared to Live Feed ✓'; button.classList.add('is-shared'); }
      FX.toast(result.duplicate ? 'You have already shared this event to your Live Feed.' : 'Your event has been shared to the Live Feed.');
    }).catch(function (error) {
      if (button) { button.disabled = false; button.textContent = 'Share to Live Feed'; }
      FX.toast(error && error.message || 'This event could not be shared to your Live Feed.');
    });
  }
  function renderEvent(event) {
    currentEvent = event;
    var isOwner = !!(FX.user && event.host_user_id === FX.user.id);
    var isLive = event.status === 'live' && event.stream_id;
    var coverPromise = event.cover_path ? FX.mediaUrl(event.cover_path).catch(function () { return ''; }) : Promise.resolve('');
    return coverPromise.then(function (cover) {
      var stateLabel = event.status === 'live' ? '● LIVE NOW' : event.status === 'ended' ? 'ENDED' : event.status === 'cancelled' ? 'CANCELLED' : 'SCHEDULED';
      var action = isLive ? '<a class="fx-schedule-primary" href="' + esc(liveUrl(event.stream_id)) + '">▶ Join Live now</a>' : (isOwner && event.status === 'scheduled' ? '<a class="fx-schedule-primary" href="/Live/index.html?start=1&amp;event=' + encodeURIComponent(event.id) + '">Start this Live</a>' : '');
      var waitMessage = isLive ? 'The host is broadcasting now. Tap Join Live to enter the stream.' : event.status === 'live' ? 'The host is preparing the live room. Refresh this event in a moment.' : event.status === 'scheduled' ? (new Date(event.scheduled_for).getTime() <= Date.now() ? 'The scheduled time has arrived. Join Live will appear as soon as the host starts broadcasting.' : 'This event is scheduled. Share it with your Frnxup community.') : event.status === 'ended' ? 'This livestream has ended. Event details will remain available for 24 hours after it ended.' : 'The host cancelled this scheduled event. It will be automatically removed after 2 hours.';
      var pillClass = event.status === 'live' ? 'is-live' : event.status === 'ended' ? 'is-ended' : event.status === 'cancelled' ? 'is-cancelled' : 'is-scheduled';
      var html = '<span class="fx-schedule-status-pill ' + pillClass + '">' + esc(stateLabel) + '</span>';
      if (cover) html += '<img class="fx-schedule-detail-cover" src="' + esc(cover) + '" alt="' + esc(event.title) + ' cover">';
      else html += '<div class="fx-schedule-detail-cover-fallback">FRNXUP LIVE</div>';
      html += '<div><h2 class="fx-schedule-title">' + esc(event.title) + '</h2><div class="fx-schedule-detail-meta"><span>By ' + esc(event.host_display_name || 'Frnxup member') + '</span><span>' + esc(localDate(event.scheduled_for)) + '</span><span>' + esc(event.timezone || 'Local time') + '</span></div></div>';
      html += '<p class="fx-schedule-detail-copy">' + esc(waitMessage) + '</p><div class="fx-schedule-detail-actions">' + action + (event.status !== 'cancelled' ? '<button type="button" class="fx-schedule-primary" data-share-to-feed="' + esc(event.id) + '">Share to Live Feed</button>' : '') + (event.status === 'scheduled' ? '<button type="button" class="fx-schedule-secondary" data-add-calendar="' + esc(event.id) + '">Add to calendar</button>' : '') + (isOwner && event.status === 'scheduled' ? '<button type="button" class="fx-schedule-secondary" id="fx-schedule-edit-inline">Edit / reschedule</button><button type="button" class="fx-schedule-secondary" id="fx-schedule-cancel-inline">Cancel event</button>' : '') + (isOwner && event.status !== 'live' ? '<button type="button" class="fx-schedule-danger" data-event-delete="' + esc(event.id) + '">Delete event</button>' : '') + '<a class="fx-schedule-secondary" href="/Live/frnxup-live-events.html">Frnxup Live Events</a></div>';
      $('fx-schedule-detail-content').innerHTML = html;
      if ($('fx-schedule-share-box')) $('fx-schedule-share-box').hidden = false;
      openShareBox(shareUrl(event.id));
      var edit = $('fx-schedule-edit-inline'); if (edit) edit.addEventListener('click', function () { startEditEvent(event.id); });
      var cancel = $('fx-schedule-cancel-inline'); if (cancel) cancel.addEventListener('click', function () { cancelManagedEvent(event.id); });
    });
  }
  function loadEvent(id) {
    return FX.client.from('frnxup_live_events').select('*').eq('id', id).maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data || isEventExpired(result.data)) throw new Error('This Frnxup event is no longer available because its retention period has ended.');
      return renderEvent(result.data);
    }).catch(function (error) {
      $('fx-schedule-detail-content').innerHTML = '<p class="fx-schedule-detail-copy">' + esc(error && error.message || 'Could not load this event.') + '</p><a class="fx-schedule-secondary" href="/Live/frnxup-live-events.html">Back to Frnxup Live Events</a>';
    });
  }
  function renderOwnedEvents(rows) {
    var host = $('fx-schedule-owned-events');
    if (!rows.length) {
      host.innerHTML = '<div class="fx-owned-events-empty">You have not created any live events yet. Use the Create tab to schedule your first livestream.</div>';
      return Promise.resolve();
    }
    var upcomingRows = rows.filter(function (row) { return row.status === 'scheduled' || row.status === 'live'; });
    var historyRows = rows.filter(function (row) { return row.status === 'ended' || row.status === 'cancelled'; });
    upcomingRows.sort(function (a, b) { if (a.status !== b.status) return a.status === 'live' ? -1 : 1; return new Date(a.scheduled_for).getTime() - new Date(b.scheduled_for).getTime(); });
    historyRows.sort(function (a, b) { return new Date(b.ended_at || b.updated_at || b.scheduled_for).getTime() - new Date(a.ended_at || a.updated_at || a.scheduled_for).getTime(); });
    return Promise.all(rows.map(function (row) { return FX.mediaUrl(row.cover_path).catch(function () { return ''; }).then(function (image) { return { row: row, image: image }; }); })).then(function (items) {
      var byId = {}; items.forEach(function (item) { byId[item.row.id] = item; });
      function card(row, isHistory) {
        var item = byId[row.id] || { image: '' }, live = row.status === 'live' && row.stream_id, liveStatus = row.status === 'live';
        var statusLabel = liveStatus ? 'LIVE NOW' : row.status === 'ended' ? 'ENDED' : row.status === 'cancelled' ? 'CANCELLED' : 'SCHEDULED';
        var image = item.image ? '<img src="' + esc(item.image) + '" alt="' + esc(row.title) + ' event picture" loading="lazy">' : '<span class="fx-owned-event-cover-fallback">FRNXUP LIVE</span>';
        var actions = live ? '<a href="' + esc(liveUrl(row.stream_id)) + '">Open live</a>' : liveStatus ? '<span class="fx-owned-event-live-wait">Live room preparing</span>' : '';
        if (row.status === 'scheduled') actions += '<button type="button" data-event-edit="' + esc(row.id) + '">Edit / reschedule</button><button type="button" class="danger" data-event-cancel="' + esc(row.id) + '">Cancel event</button>';
        if (row.status !== 'cancelled') actions += '<button type="button" data-share-to-feed="' + esc(row.id) + '">Share to Live Feed</button>';
        actions += '<a href="' + esc(shareUrl(row.id)) + '">View details</a>';
        if (!liveStatus) actions += '<button type="button" class="danger" data-event-delete="' + esc(row.id) + '">Delete event</button>';  
        var extra = isHistory ? '<span class="fx-owned-event-history-note">' + (row.status === 'ended' ? 'Automatically removed 24 hours after ending.' : 'Automatically removed 2 hours after cancellation.') + '</span>' : ''; 
        return '<article class="fx-owned-event-card' + (isHistory ? ' is-history' : '') + '"><div class="fx-owned-event-cover">' + image + '<span class="fx-owned-event-state ' + (live ? 'live' : isHistory ? 'history' : '') + '">' + statusLabel + '</span></div><div class="fx-owned-event-body"><h3 class="fx-owned-event-title">' + esc(row.title) + '</h3><time class="fx-owned-event-date">' + esc(localDate(row.scheduled_for)) + '</time>' + extra + '<div class="fx-owned-event-actions">' + actions + '</div></div></article>';
      }
      var activeHtml = upcomingRows.length ? upcomingRows.map(function (row) { return card(row, false); }).join('') : '<div class="fx-owned-events-empty">No upcoming or live events. Create a new event whenever you are ready.</div>';
      var historyHtml = historyRows.length ? historyRows.map(function (row) { return card(row, true); }).join('') : '<div class="fx-owned-events-empty">Completed and cancelled events will be kept here for later review.</div>';
      host.innerHTML = '<section class="fx-owned-events-group"><div class="fx-owned-events-group-heading"><h3>Upcoming & live</h3><span>' + upcomingRows.length + '</span></div><div class="fx-owned-events-grid">' + activeHtml + '</div></section><section class="fx-owned-events-group fx-owned-events-history"><div class="fx-owned-events-group-heading"><h3>Saved event history</h3><span>' + historyRows.length + '</span></div><div class="fx-owned-events-grid">' + historyHtml + '</div></section>';
    });
  }
  function loadOwnedEvents() {
    var host = $('fx-schedule-owned-events');
    if (!host || !FX.user) return Promise.resolve();
    host.innerHTML = '<div class="fx-schedule-loading">Loading your saved events…</div>';
    return FX.client.from('frnxup_live_events').select('id,host_user_id,host_display_name,title,cover_path,scheduled_for,timezone,status,stream_id,created_at,updated_at,actual_started_at,ended_at,cancelled_at').eq('host_user_id', FX.user.id).order('created_at', { ascending: false }).limit(120).then(function (result) {
      if (result.error) throw result.error;
      return renderOwnedEvents((result.data || []).filter(function (row) { return !isEventExpired(row); }));
    }).catch(function (error) { host.innerHTML = '<div class="fx-owned-events-empty">Your saved events could not be loaded. ' + esc(error && error.message || 'Check your connection and Supabase event-table setup.') + '</div>'; });
  }
  function startEditEvent(id) {
    FX.client.from('frnxup_live_events').select('*').eq('id', id).eq('host_user_id', FX.user.id).eq('status', 'scheduled').maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('Only your upcoming events can be edited or rescheduled.');
      var event = result.data;
      editingEventId = event.id; currentEvent = event; oldCoverPath = event.cover_path || '';
      $('fx-schedule-event-title').value = event.title || '';
      $('fx-schedule-date').value = dateInputValue(event.scheduled_for);
      $('fx-schedule-cover').value = ''; $('fx-schedule-cover-preview').innerHTML = '';
      return FX.mediaUrl(event.cover_path).catch(function () { return ''; }).then(function (image) {
        if (image) { var img = document.createElement('img'); img.alt = 'Current event cover'; img.src = image; $('fx-schedule-cover-preview').appendChild(img); }
        else $('fx-schedule-cover-preview').textContent = 'Current event picture saved';
        $('fx-schedule-form-kicker').textContent = 'Update your announcement';
        $('fx-schedule-form-title').textContent = 'Edit / reschedule event';
        $('fx-schedule-submit').textContent = 'Save event changes';
        $('fx-schedule-reset').hidden = false;
        status('You can update the title, event picture or date and time.');
        setTab('create'); $('fx-schedule-create').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }).catch(function (error) { FX.toast(error && error.message || 'This event could not be opened for editing.'); });
  }
  function cancelManagedEvent(id) {
    if (!id || !window.confirm('Cancel this scheduled Frnxup Live event? It will remain in Your events for 2 hours, then be automatically deleted.')) return;
    FX.client.from('frnxup_live_events').update({ status: 'cancelled' }).eq('id', id).eq('host_user_id', FX.user.id).eq('status', 'scheduled').select('*').maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This event was not updated. Refresh your events and try again.');
      if (currentEvent && currentEvent.id === id) renderEvent(result.data);
      FX.toast('Your event has been cancelled. It will be automatically deleted after 2 hours.');
      return Promise.all([loadOwnedEvents(), loadDirectoryEvents()]);
    }).catch(function (error) { FX.toast(error && error.message || 'The event could not be cancelled.'); });
  }
  function deleteManagedEvent(id, button) {
    if (!id || !FX.user || !FX.client) return;
    if (!window.confirm('Delete this Frnxup event permanently? This cannot be undone.')) return;
    if (button) { button.disabled = true; button.textContent = 'Deleting…'; }
    var cached = directoryEvents.filter(function (row) { return row.id === id; })[0] || (currentEvent && currentEvent.id === id ? currentEvent : null);
    var fetchRow = cached ? Promise.resolve(cached) : FX.client.from('frnxup_live_events').select('id,host_user_id,status,cover_path').eq('id', id).eq('host_user_id', FX.user.id).maybeSingle().then(function (result) { if (result.error) throw result.error; return result.data; });
    fetchRow.then(function (row) {
      if (!row) throw new Error('This event is already deleted or is no longer available.');
      if (row.host_user_id !== FX.user.id) throw new Error('You can only delete your own events.');
      if (row.status === 'live') throw new Error('End the live broadcast before deleting its event.');
      return FX.client.from('frnxup_live_events').delete().eq('id', id).eq('host_user_id', FX.user.id).neq('status', 'live').select('id,cover_path').maybeSingle().then(function (result) {
        if (result.error) throw result.error;
        if (!result.data) throw new Error('The event was not deleted. Refresh your events and try again.');
        var cover = result.data.cover_path || row.cover_path;
        if (cover) FX.client.storage.from('frnxup-media').remove([cover]).catch(function () {});
        directoryEvents = directoryEvents.filter(function (item) { return item.id !== id; });
        if (currentEvent && currentEvent.id === id) {
          currentEvent = null;
          history.replaceState({}, document.title, '/Live/frnxup-live-events.html?mine=1');
          setTab('mine', false);
        }
        FX.toast('The event has been deleted.');
        return Promise.all([loadDirectoryEvents(), loadOwnedEvents()]);
      });
    }).catch(function (error) {
      if (button) { button.disabled = false; button.textContent = 'Delete event'; }
      FX.toast(error && error.message || 'The event could not be deleted.');
    });
  }
  function setupDateInput() {
    var input = $('fx-schedule-date');
    var minimum = new Date(Date.now() + 5 * 60000);
    var local = new Date(minimum.getTime() - minimum.getTimezoneOffset() * 60000);
    input.min = local.toISOString().slice(0, 16);
    $('fx-schedule-timezone').textContent = timezone();
  }
  function submitSchedule(event) {
    event.preventDefault();
    if (!FX.user || !FX.client) { location.href = '/Auth/index.html'; return; }
    var title = clean($('fx-schedule-event-title').value, 100);
    var file = $('fx-schedule-cover').files && $('fx-schedule-cover').files[0];
    var dateValue = $('fx-schedule-date').value;
    var scheduled = new Date(dateValue);
    if (title.length < 3) { status('Please enter an event name with at least 3 characters.', true); return; }
    if (!editingEventId && (!file || !/^image\//i.test(file.type || ''))) { status('Please choose an event picture.', true); return; }
    if (file && !/^image\//i.test(file.type || '')) { status('Choose an image file for the event picture.', true); return; }
    if (file && file.size > 8 * 1024 * 1024) { status('Your event picture must be 8 MB or smaller.', true); return; }
    if (!dateValue || !Number.isFinite(scheduled.getTime()) || scheduled.getTime() < Date.now() + 5 * 60000) { status('Choose a date and time at least 5 minutes in the future.', true); return; }
    var button = $('fx-schedule-submit'); button.disabled = true; button.textContent = editingEventId ? 'Saving…' : 'Publishing…';
    status(editingEventId ? 'Saving your event changes…' : 'Uploading your event picture and publishing the event…');
    var uploadedPath = '', savedEventId = null, wasEditing = !!editingEventId, eventId = editingEventId, oldPath = oldCoverPath;
    var uploadPromise = file ? FX.upload(file, 'live-events').then(function (path) { uploadedPath = path; return path; }) : Promise.resolve(oldPath);
    uploadPromise.then(function (coverPath) {
      if (!coverPath) throw new Error('The event picture could not be uploaded. Please choose the picture again.');
      var payload = { title: title, cover_path: coverPath, scheduled_for: scheduled.toISOString(), timezone: timezone() };
      if (wasEditing) return FX.client.from('frnxup_live_events').update(payload).eq('id', eventId).eq('host_user_id', FX.user.id).eq('status', 'scheduled').select('*').single();
      payload.host_user_id = FX.user.id; payload.host_display_name = displayName(); payload.status = 'scheduled';
      return FX.client.from('frnxup_live_events').insert(payload).select('*').single();
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data || !result.data.id) throw new Error('Supabase did not confirm that your event was saved. Please check Your events before trying again.');
      currentEvent = result.data; savedEventId = result.data.id;
      if (uploadedPath && wasEditing && oldPath && oldPath !== uploadedPath) FX.client.storage.from('frnxup-media').remove([oldPath]).catch(function () {});
      FX.toast(wasEditing ? 'Your Frnxup Live event has been updated.' : 'Your Frnxup Live event has been scheduled.');
      editingEventId = null; oldCoverPath = '';
      history.replaceState({}, document.title, '/Live/frnxup-live-events.html?event=' + encodeURIComponent(currentEvent.id));
      setTab('detail', false);
      status(wasEditing ? 'Your event changes have been saved.' : 'Your event is saved in Frnxup Live Events. Choose Share to Live Feed to announce it to your community.');
      return Promise.all([loadDirectoryEvents(), loadOwnedEvents(), renderEvent(currentEvent)]);
    }).catch(function (error) {
      if (uploadedPath && !savedEventId) FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () {});
      status((error && error.message) || 'Your event could not be saved. Please try again.', true);
    }).then(function () { button.disabled = false; if (!editingEventId) button.textContent = 'Publish scheduled live'; });
  }
  function bindEvents() {
    document.addEventListener('click', function (event) {
      var tab = event.target.closest ? event.target.closest('[data-live-events-tab]') : null;
      if (tab) {
        var requested = tab.getAttribute('data-live-events-tab');
        setTab(requested);
        if (requested === 'mine') loadOwnedEvents();
        if (requested === 'upcoming') loadDirectoryEvents();
        return;
      }
      var filter = event.target.closest ? event.target.closest('[data-live-events-filter]') : null;
      if (filter) {
        activeFilter = filter.getAttribute('data-live-events-filter') || 'all';
        Array.prototype.forEach.call(document.querySelectorAll('[data-live-events-filter]'), function (item) { item.classList.toggle('is-active', item === filter); });
        renderDirectoryEvents(); return;
      }
      var removeEvent = event.target.closest ? event.target.closest('[data-event-delete]') : null;
      if (removeEvent) { deleteManagedEvent(removeEvent.getAttribute('data-event-delete'), removeEvent); return; }
      var share = event.target.closest ? event.target.closest('[data-share-to-feed]') : null;
      if (share) { shareToFeed(share.getAttribute('data-share-to-feed'), share); return; }
      var calendar = event.target.closest ? event.target.closest('[data-add-calendar]') : null;
      if (calendar) {
        var id = calendar.getAttribute('data-add-calendar'), row = directoryEvents.filter(function (item) { return item.id === id; })[0] || (currentEvent && currentEvent.id === id ? currentEvent : null);
        if (row) downloadCalendar(row);
        else FX.client.from('frnxup_live_events').select('*').eq('id', id).maybeSingle().then(function (result) { if (result.error) throw result.error; if (result.data) downloadCalendar(result.data); }).catch(function (error) { FX.toast(error.message || 'Calendar reminder could not be created.'); });
      }
    });
    $('fx-schedule-owned-events').addEventListener('click', function (event) {
      var edit = event.target.closest ? event.target.closest('[data-event-edit]') : null;
      var cancel = event.target.closest ? event.target.closest('[data-event-cancel]') : null;
      if (edit) startEditEvent(edit.getAttribute('data-event-edit'));
      if (cancel) cancelManagedEvent(cancel.getAttribute('data-event-cancel'));
    });
    $('fx-live-events-search').addEventListener('input', renderDirectoryEvents);
    $('fx-live-events-refresh').addEventListener('click', loadDirectoryEvents);
    $('fx-schedule-cover').addEventListener('change', function () {
      var file = this.files && this.files[0], preview = $('fx-schedule-cover-preview');
      if (!file) return;
      if (!/^image\//i.test(file.type || '')) { status('Choose an image file for the event picture.', true); this.value = ''; return; }
      if (file.size > 8 * 1024 * 1024) { status('Your event picture must be 8 MB or smaller.', true); this.value = ''; return; }
      preview.innerHTML = '';
      var img = document.createElement('img'); img.alt = 'Selected event cover preview'; img.src = URL.createObjectURL(file); preview.appendChild(img);
    });
    $('fx-schedule-form').addEventListener('submit', submitSchedule);
    $('fx-schedule-copy').addEventListener('click', copyLink);
    $('fx-schedule-share').addEventListener('click', shareLink);
    $('fx-schedule-calendar').addEventListener('click', function () { downloadCalendar(currentEvent); });
    $('fx-schedule-reset').addEventListener('click', showCreateForm);
  }
  function init() {
    if (!window.FX || !FX.client) { document.documentElement.classList.remove('fx-auth-pending'); return; }
    FX.loadUser().then(function (user) {
      if (!user) { var next = location.pathname + location.search; location.replace('/Auth/index.html?next=' + encodeURIComponent(next)); return null; }
      return FX.loadProfile().then(function (profile) {
        FX.profile = profile || FX.profile || {};
        setupDateInput(); bindEvents();
        var params = new URLSearchParams(location.search), eventId = params.get('event'), editId = params.get('edit');
        loadDirectoryEvents(); loadOwnedEvents();
        if (eventId) { setTab('detail', false); loadEvent(eventId); }
        else if (editId) startEditEvent(editId);
        else if (params.get('create') === '1') setTab('create', false);
        else if (params.get('mine') === '1') setTab('mine', false);
        else setTab('upcoming', false);
        if (eventId) refreshTimer = window.setInterval(function () { if (activeTab === 'detail' && currentEvent && currentEvent.id === eventId && currentEvent.status !== 'ended' && currentEvent.status !== 'cancelled') loadEvent(eventId); else if (activeTab === 'upcoming') loadDirectoryEvents(); }, 15000);
        if (!refreshTimer) refreshTimer = window.setInterval(function () { if (activeTab === 'upcoming') loadDirectoryEvents(); }, 45000);
        document.documentElement.classList.remove('fx-auth-pending');
      });
    }).catch(function (error) { if ($('fx-live-events-upcoming')) $('fx-live-events-upcoming').innerHTML = '<div class="fx-events-empty"><b>Frnxup Live Events could not start.</b><span>' + esc(error && error.message || 'Please refresh the page.') + '</span></div>'; document.documentElement.classList.remove('fx-auth-pending'); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
