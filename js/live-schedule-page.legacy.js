(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var currentEvent = null;
  var currentEventUrl = '';
  var editingEventId = null;
  var oldCoverPath = '';

  function clean(value, limit) { return String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, '').trim().slice(0, limit); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function status(message, isError) {
    var node = $('fx-schedule-status');
    if (node) { node.textContent = message || ''; node.style.color = isError ? '#bd3345' : '#6f438a'; }
  }
  function localDate(value) {
    var d = new Date(value);
    return Number.isFinite(d.getTime()) ? d.toLocaleString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Date to be confirmed';
  }
  function dateInputValue(value) {
    var d = new Date(value);
    if (!Number.isFinite(d.getTime())) return '';
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  function timezone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) { return 'UTC'; }
  }
  function displayName() {
    var p = window.FX && FX.profile || {};
    return clean(p.display_name || p.full_name || p.username || FX.user && FX.user.email && FX.user.email.split('@')[0] || 'Frnxup member', 70) || 'Frnxup member';
  }
  function shareUrl(id) { return new URL('/Live/frnxup-live-events.html?event=' + encodeURIComponent(id), location.origin).toString(); }
  function liveUrl(id) { return '/Live/index.html?watch=' + encodeURIComponent(id); }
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
  function showCreateForm() {
    $('fx-schedule-create').hidden = false;
    $('fx-schedule-detail').hidden = true;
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
    history.replaceState({}, document.title, '/Live/frnxup-live-events.html');
    $('fx-schedule-create').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function renderEvent(event) {
    currentEvent = event;
    var isOwner = !!(FX.user && event.host_user_id === FX.user.id);
    var isLive = event.status === 'live' && event.stream_id;
    var coverPromise = event.cover_path ? FX.mediaUrl(event.cover_path).catch(function () { return ''; }) : Promise.resolve('');
    return coverPromise.then(function (cover) {
      var stateLabel = isLive ? '● LIVE NOW' : event.status === 'ended' ? 'ENDED' : event.status === 'cancelled' ? 'CANCELLED' : (new Date(event.scheduled_for).getTime() <= Date.now() ? 'STARTING SOON' : 'UPCOMING');
      var action = isLive ? '<a class="fx-schedule-primary" href="' + esc(liveUrl(event.stream_id)) + '">Join Live now</a>' : (isOwner && event.status === 'scheduled' ? '<a class="fx-schedule-primary" href="/Live/index.html?start=1&amp;event=' + encodeURIComponent(event.id) + '">Start this Live</a>' : '');
      var waitMessage = isLive ? 'The host is broadcasting now. Tap Join Live to enter the stream.' : event.status === 'scheduled' ? (new Date(event.scheduled_for).getTime() <= Date.now() ? 'The scheduled time has arrived. The Join Live button will appear as soon as the host starts broadcasting.' : 'This event will appear in the Home Feed until the host starts the livestream.') : event.status === 'ended' ? 'This livestream has ended. A replay is not available yet.' : 'The host cancelled this scheduled event.';
      var html = '<span class="fx-schedule-status-pill ' + (isLive ? 'is-live' : '') + '">' + esc(stateLabel) + '</span>';
      if (cover) html += '<img class="fx-schedule-detail-cover" src="' + esc(cover) + '" alt="' + esc(event.title) + ' cover">';
      html += '<div><h2 class="fx-schedule-title">' + esc(event.title) + '</h2><div class="fx-schedule-detail-meta"><span>By ' + esc(event.host_display_name || 'Frnxup member') + '</span><span>' + esc(localDate(event.scheduled_for)) + '</span><span>' + esc(event.timezone || 'Local time') + '</span></div></div>';
      html += '<p class="fx-schedule-detail-copy">' + esc(waitMessage) + '</p><div class="fx-schedule-detail-actions">' + action + '<button type="button" class="fx-schedule-secondary" id="fx-schedule-calendar-inline">Add to calendar</button>' + (isOwner && event.status === 'scheduled' ? '<button type="button" class="fx-schedule-secondary" id="fx-schedule-edit-inline">Edit / reschedule</button><button type="button" class="fx-schedule-secondary" id="fx-schedule-cancel-inline">Cancel event</button>' : '') + '<a class="fx-schedule-secondary" href="/Live/frnxup-live-events.html">Frnxup Live Events</a></div>';
      $('fx-schedule-detail-content').innerHTML = html;
      $('fx-schedule-detail').hidden = false;
      $('fx-schedule-create').hidden = true;
      openShareBox(shareUrl(event.id));
      var cal = $('fx-schedule-calendar-inline'); if (cal) cal.addEventListener('click', downloadCalendar);
      var edit = $('fx-schedule-edit-inline'); if (edit) edit.addEventListener('click', function () { startEditEvent(event.id); });
      var cancel = $('fx-schedule-cancel-inline'); if (cancel) cancel.addEventListener('click', function () { cancelManagedEvent(event.id); });
    });
  }
  function loadEvent(id) {
    FX.client.from('frnxup_live_events').select('*').eq('id', id).maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This Frnxup event could not be found. It may have been removed.');
      status('');
      return renderEvent(result.data);
    }).catch(function (error) {
      $('fx-schedule-detail').hidden = false;
      $('fx-schedule-detail-content').innerHTML = '<p class="fx-schedule-detail-copy">' + esc(error && error.message || 'Could not load this event.') + '</p><a class="fx-schedule-secondary" href="/Live/frnxup-live-events.html">Back to Frnxup Live Events</a>';
    });
  }
  function renderOwnedEvents(rows) {
    var host = $('fx-schedule-owned-events');
    if (!rows.length) {
      host.innerHTML = '<div class="fx-owned-events-empty">You have not scheduled a livestream yet. Events you publish are saved here for later review and appear in the Home Feed.</div>';
      return;
    }
    var upcomingRows = rows.filter(function (row) { return row.status === 'scheduled' || row.status === 'live'; });
    var historyRows = rows.filter(function (row) { return row.status === 'ended' || row.status === 'cancelled'; });
    upcomingRows.sort(function (a, b) {
      if (a.status !== b.status) return a.status === 'live' ? -1 : 1;
      return new Date(a.scheduled_for).getTime() - new Date(b.scheduled_for).getTime();
    });
    historyRows.sort(function (a, b) {
      var aDate = new Date(a.ended_at || a.updated_at || a.scheduled_for).getTime();
      var bDate = new Date(b.ended_at || b.updated_at || b.scheduled_for).getTime();
      return bDate - aDate;
    });
    return Promise.all(rows.map(function (row) {
      return FX.mediaUrl(row.cover_path).catch(function () { return ''; }).then(function (image) { return { row: row, image: image }; });
    })).then(function (items) {
      var byId = {};
      items.forEach(function (item) { byId[item.row.id] = item; });
      function card(row, isHistory) {
        var item = byId[row.id] || { image: '' };
        var live = row.status === 'live' && row.stream_id;
        var statusLabel = live ? 'LIVE NOW' : row.status === 'ended' ? 'ENDED' : row.status === 'cancelled' ? 'CANCELLED' : 'UPCOMING';
        var image = item.image ? '<img src="' + esc(item.image) + '" alt="' + esc(row.title) + ' event cover" loading="lazy">' : '<span class="fx-owned-event-cover-fallback">FRNXUP LIVE</span>';
        var actions = '';
        if (live) actions = '<a href="' + esc(liveUrl(row.stream_id)) + '">Open live</a>';
        else if (row.status === 'scheduled') actions = '<button type="button" data-event-edit="' + esc(row.id) + '">Edit / reschedule</button><button type="button" class="danger" data-event-cancel="' + esc(row.id) + '">Cancel event</button>';
        else actions = '<a href="' + esc(shareUrl(row.id)) + '">Review event details</a>';
        actions += '<a href="' + esc(shareUrl(row.id)) + '">View / share</a>';
        var whenLabel = localDate(row.scheduled_for);
        var extra = isHistory ? '<span class="fx-owned-event-history-note">' + (row.status === 'ended' ? 'This livestream has ended. Event details are saved.' : 'This event was cancelled. Event details are saved.') + '</span>' : '';
        return '<article class="fx-owned-event-card' + (isHistory ? ' is-history' : '') + '"><div class="fx-owned-event-cover">' + image + '<span class="fx-owned-event-state ' + (live ? 'live' : isHistory ? 'history' : '') + '">' + statusLabel + '</span></div><div class="fx-owned-event-body"><h3 class="fx-owned-event-title">' + esc(row.title) + '</h3><time class="fx-owned-event-date">' + esc(whenLabel) + '</time>' + extra + '<div class="fx-owned-event-actions">' + actions + '</div></div></article>';
      }
      var activeHtml = upcomingRows.length ? upcomingRows.map(function (row) { return card(row, false); }).join('') : '<div class="fx-owned-events-empty">No upcoming or live events. Your next scheduled event will appear here.</div>';
      var historyHtml = historyRows.length ? historyRows.map(function (row) { return card(row, true); }).join('') : '<div class="fx-owned-events-empty">Completed and cancelled events will be kept here for later review.</div>';
      host.innerHTML = '<section class="fx-owned-events-group"><div class="fx-owned-events-group-heading"><h3>Upcoming & live</h3><span>' + upcomingRows.length + '</span></div><div class="fx-owned-events-grid">' + activeHtml + '</div></section><section class="fx-owned-events-group fx-owned-events-history"><div class="fx-owned-events-group-heading"><h3>Saved event history</h3><span>' + historyRows.length + '</span></div><div class="fx-owned-events-grid">' + historyHtml + '</div></section>';
    });
  }
  function loadOwnedEvents() {
    var host = $('fx-schedule-owned-events');
    if (!host || !FX.user) return Promise.resolve();
    host.innerHTML = '<div class="fx-schedule-loading">Loading your saved events…</div>';
    return FX.client.from('frnxup_live_events')
      .select('id,host_user_id,host_display_name,title,cover_path,scheduled_for,timezone,status,stream_id,created_at,updated_at,actual_started_at,ended_at')
      .eq('host_user_id', FX.user.id)
      .order('created_at', { ascending: false })
      .limit(80)
      .then(function (result) {
        if (result.error) throw result.error;
        return renderOwnedEvents(result.data || []);
      }).catch(function (error) {
        host.innerHTML = '<div class="fx-owned-events-empty">Your saved events could not be loaded. ' + esc(error && error.message || 'Check your connection and Supabase event-table setup.') + '</div>';
      });
  }
  function startEditEvent(id) {
    FX.client.from('frnxup_live_events').select('*').eq('id', id).eq('host_user_id', FX.user.id).eq('status', 'scheduled').maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('Only your upcoming events can be edited or rescheduled.');
      var event = result.data;
      editingEventId = event.id;
      currentEvent = event;
      oldCoverPath = event.cover_path || '';
      $('fx-schedule-event-title').value = event.title || '';
      $('fx-schedule-date').value = dateInputValue(event.scheduled_for);
      $('fx-schedule-cover').value = '';
      $('fx-schedule-cover-preview').innerHTML = '';
      return FX.mediaUrl(event.cover_path).catch(function () { return ''; }).then(function (image) {
        if (image) { var img = document.createElement('img'); img.alt = 'Current event cover'; img.src = image; $('fx-schedule-cover-preview').appendChild(img); }
        else $('fx-schedule-cover-preview').textContent = 'Current event picture saved';
        $('fx-schedule-form-kicker').textContent = 'Update your announcement';
        $('fx-schedule-form-title').textContent = 'Edit / reschedule event';
        $('fx-schedule-submit').textContent = 'Save event changes';
        $('fx-schedule-reset').hidden = false;
        $('fx-schedule-detail').hidden = true;
        $('fx-schedule-create').hidden = false;
        status('You can update the title, event picture or date and time.');
        $('fx-schedule-create').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }).catch(function (error) { FX.toast(error && error.message || 'This event could not be opened for editing.'); });
  }
  function cancelManagedEvent(id) {
    if (!id || !window.confirm('Cancel this scheduled Frnxup Live event? It will disappear from upcoming event listings.')) return;
    FX.client.from('frnxup_live_events').update({ status: 'cancelled' }).eq('id', id).eq('host_user_id', FX.user.id).eq('status', 'scheduled').select('id').maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This event was not updated. Refresh your events and try again.');
      FX.toast('Your event has been cancelled.');
      if (currentEvent && currentEvent.id === id) { $('fx-schedule-detail').hidden = true; $('fx-schedule-create').hidden = false; }
      return loadOwnedEvents();
    }).then(function () { if (window.FXLiveScheduleFeed && FXLiveScheduleFeed.refresh) FXLiveScheduleFeed.refresh(); }).catch(function (error) { FX.toast(error && error.message || 'The event could not be cancelled.'); });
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
    var button = $('fx-schedule-submit');
    button.disabled = true;
    button.textContent = editingEventId ? 'Saving…' : 'Publishing…';
    status(editingEventId ? 'Saving your event changes…' : 'Uploading your event picture and publishing the event…');
    var uploadedPath = '';
    var savedEventId = null;
    var wasEditing = !!editingEventId;
    var eventId = editingEventId;
    var oldPath = oldCoverPath;
    var uploadPromise = file ? FX.upload(file, 'live-events').then(function (path) { uploadedPath = path; return path; }) : Promise.resolve(oldPath);
    uploadPromise.then(function (coverPath) {
      if (!coverPath) throw new Error('The event picture could not be uploaded. Please choose the picture again.');
      var payload = { title: title, cover_path: coverPath, scheduled_for: scheduled.toISOString(), timezone: timezone() };
      if (wasEditing) return FX.client.from('frnxup_live_events').update(payload).eq('id', eventId).eq('host_user_id', FX.user.id).eq('status', 'scheduled').select('*').single();
      payload.host_user_id = FX.user.id;
      payload.host_display_name = displayName();
      payload.status = 'scheduled';
      return FX.client.from('frnxup_live_events').insert(payload).select('*').single();
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data || !result.data.id) throw new Error('Supabase did not confirm that your event was saved. Please open Frnxup Live Events and check Saved event history before trying again.');
      currentEvent = result.data;
      savedEventId = result.data.id;
      if (uploadedPath && wasEditing && oldPath && oldPath !== uploadedPath) FX.client.storage.from('frnxup-media').remove([oldPath]).catch(function () {});
      FX.toast(wasEditing ? 'Your Frnxup Live event has been updated.' : 'Your Frnxup Live event has been scheduled.');
      if (wasEditing) {
        editingEventId = null;
        oldCoverPath = '';
        showCreateForm();
        status('Your event changes have been saved.', false);
        return loadOwnedEvents();
      }
      history.replaceState({}, document.title, '/Live/frnxup-live-events.html?event=' + encodeURIComponent(currentEvent.id));
      status('Your event has been saved to Saved event history and published to the Home Feed.', false);
      return Promise.all([loadOwnedEvents(), renderEvent(currentEvent)]);
    }).catch(function (error) {
      if (uploadedPath && !savedEventId) FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () {});
      status((error && error.message) || 'Your event could not be saved. Please try again.', true);
    }).then(function () {
      button.disabled = false;
      if (!editingEventId) button.textContent = 'Publish scheduled live';
      if (window.FXLiveScheduleFeed && FXLiveScheduleFeed.refresh) FXLiveScheduleFeed.refresh();
    });
  }
  function init() {
    if (!window.FX || !FX.client) { status('Frnxup account services are not available. Refresh the page and try again.', true); document.documentElement.classList.remove('fx-auth-pending'); return; }
    FX.loadUser().then(function (user) {
      if (!user) { var next = location.pathname + location.search; location.replace('/Auth/index.html?next=' + encodeURIComponent(next)); return null; }
      return FX.loadProfile().then(function (profile) {
        FX.profile = profile || FX.profile || {};
        setupDateInput();
        loadOwnedEvents();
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
        $('fx-schedule-calendar').addEventListener('click', downloadCalendar);
        $('fx-schedule-new-event').addEventListener('click', showCreateForm);
        $('fx-schedule-reset').addEventListener('click', showCreateForm);
        $('fx-schedule-owned-events').addEventListener('click', function (event) {
          var edit = event.target.closest ? event.target.closest('[data-event-edit]') : null;
          var cancel = event.target.closest ? event.target.closest('[data-event-cancel]') : null;
          if (edit) startEditEvent(edit.getAttribute('data-event-edit'));
          if (cancel) cancelManagedEvent(cancel.getAttribute('data-event-cancel'));
        });
        var params = new URLSearchParams(location.search);
        var eventId = params.get('event');
        var editId = params.get('edit');
        if (eventId) {
          $('fx-schedule-create').hidden = true;
          $('fx-schedule-detail').hidden = false;
          loadEvent(eventId);
          window.setInterval(function () { if (currentEvent && currentEvent.id === eventId && currentEvent.status !== 'ended' && currentEvent.status !== 'cancelled') loadEvent(eventId); }, 12000);
        } else if (editId) {
          startEditEvent(editId);
        }
        $('fx-schedule-new-event').addEventListener('click', function () { $('fx-schedule-detail').hidden = true; });
        document.documentElement.classList.remove('fx-auth-pending');
      });
    }).catch(function (error) {
      status(error.message || 'Could not verify your Frnxup session.', true);
      document.documentElement.classList.remove('fx-auth-pending');
    });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
