(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const roomId = new URLSearchParams(location.search).get('id');
  const pageIsRoomList = Boolean($('#rooms-list'));
  const pageIsRoomView = Boolean($('#room-title'));

  let currentRoom = null;
  let currentMembership = null;
  let realtimeChannel = null;
  let realtimeConnecting = false;
  let realtimeRetryTimer = null;
  let realtimeRefreshTimer = null;
  let messageRefreshTimer = null;
  let realtimeRetryCount = 0;
  let realtimeShouldRun = false;
  let roomLoadPromise = null;
  let messageLoadPromise = null;
  let messageLoadQueued = false;
  let creatingRoom = false;
  let sendingMessage = false;

  const esc = value => FX.esc(value == null ? '' : String(value));

  function setConnectionStatus(message, state = 'neutral') {
    const host = $('#room-connection-status');
    if (!host) return;
    host.textContent = message;
    host.dataset.state = state;
  }

  function setMessageComposerEnabled(enabled) {
    const input = $('#room-message');
    const button = $('#send-room-message');
    const hint = $('#room-compose-hint');
    if (input) input.disabled = !enabled;
    if (button) button.disabled = !enabled;
    if (hint) hint.textContent = enabled
      ? 'Be respectful and keep the conversation helpful.'
      : 'Join this Room to participate in the conversation.';
  }

  function setRoomUnavailable(message) {
    const host = $('#room-messages');
    if (host) FXStates.render(host, 'unavailable', { title: 'Room unavailable', message });
    const join = $('#join-room');
    if (join) { join.disabled = true; join.textContent = 'Unavailable'; }
    setMessageComposerEnabled(false);
    setConnectionStatus('Unavailable', 'error');
  }

  function safeSearchTerm(value) {
    return String(value || '').replace(/[,%()]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  // Resolve profile labels separately instead of relying on inferred PostgREST
  // relationships. The core Room content remains usable when a profile join is
  // missing from the API relationship cache or profile details are restricted.
  async function attachRoomProfiles(rows = []) {
    const userIds = [...new Set(rows.map(row => row.user_id).filter(Boolean))];
    let profilesById = new Map();
    if (userIds.length) {
      const { data: profiles, error } = await FX.client.from('profiles')
        .select('id,username,display_name')
        .in('id', userIds);
      if (!error) profilesById = new Map((profiles || []).map(profile => [profile.id, profile]));
    }
    return rows.map(row => ({ ...row, profiles: profilesById.get(row.user_id) || null }));
  }

  async function fetchRoomMessageRows(filters = {}) {
    let request = FX.client.from('room_messages')
      .select('id,body,status,created_at,user_id')
      .eq('room_id', roomId)
      .eq('status', 'published');
    if (filters.id) request = request.eq('id', filters.id);
    if (filters.order !== false) request = request.order('created_at', { ascending: false });
    if (filters.limit) request = request.limit(filters.limit);
    const { data, error } = await request;
    if (error) throw error;
    return attachRoomProfiles(data || []);
  }

  async function loadRooms() {
    const host = $('#rooms-list');
    if (!host || !FX.client) return;
    if (host.dataset.fxHasContent !== 'true') {
      FXStates.loading(host, { title: 'Loading community Rooms', message: 'Finding active public and joined Rooms.' });
    }

    const term = safeSearchTerm($('#room-search')?.value);
    let request = FX.client.from('rooms')
      .select('id,name,description,category,visibility,member_count,created_at,created_by')
      .eq('status', 'active')
      .order('member_count', { ascending: false })
      .order('created_at', { ascending: false });
    if (term) request = request.or(`name.ilike.%${term}%,category.ilike.%${term}%`);

    const { data, error } = await request.limit(100);
    if (error) {
      FXStates.fail(host, error, { retry: loadRooms, title: 'Rooms could not be loaded' });
      return;
    }

    if (!data?.length) {
      FXStates.empty(host, {
        title: term ? 'No matching Rooms' : 'No Rooms available yet',
        message: term ? 'Try a different Room name or category.' : 'Create a Room and start a community conversation.'
      });
      return;
    }

    host.innerHTML = data.map(room => {
      const visibility = room.visibility === 'private' ? 'Private' : 'Public';
      const category = room.category || 'General';
      const count = Number(room.member_count || 0);
      return `
        <article class="card fx-room-card">
          <div class="fx-room-card-top">
            <div class="fx-room-symbol" aria-hidden="true">#</div>
            <div class="fx-room-card-title">
              <h2>${esc(room.name)}</h2>
              <small>${esc(category)} · ${count.toLocaleString()} ${count === 1 ? 'member' : 'members'}</small>
            </div>
          </div>
          <p class="fx-room-card-description">${esc(room.description || 'A Frnxup community Room.')}</p>
          <div class="fx-room-card-tags">
            <span class="tag">${esc(category)}</span>
            <span class="tag">${visibility}</span>
          </div>
          <a class="button primary" href="view.html?id=${encodeURIComponent(room.id)}">Open Room</a>
        </article>`;
    }).join('');
    FXStates.loaded(host);
  }

  async function loadRoomMembers() {
    const host = $('#room-members');
    if (!host || !currentRoom) return;
    if (currentMembership?.status !== 'active') {
      FXStates.empty(host, {
        title: 'Join to see Room members',
        message: 'The member list is available to people who have joined this Room.'
      });
      $('#room-members-count').textContent = '—';
      return;
    }

    if (host.dataset.fxHasContent !== 'true') {
      FXStates.loading(host, { title: 'Loading Room members', message: 'Retrieving the active member list.' });
    }

    const { data, error } = await FX.client.from('room_members')
      .select('user_id,role,status')
      .eq('room_id', roomId)
      .eq('status', 'active')
      .order('joined_at', { ascending: true })
      .limit(100);

    if (error) {
      FXStates.fail(host, error, { retry: loadRoomMembers, title: 'Room members could not be loaded' });
      return;
    }

    const members = await attachRoomProfiles(data || []);
    const visibleCount = Number(currentRoom.member_count || members.length || 0);
    $('#room-members-count').textContent = visibleCount.toLocaleString();
    $('#room-member-count').textContent = `${visibleCount.toLocaleString()} ${visibleCount === 1 ? 'member' : 'members'}`;

    if (!members.length) {
      FXStates.empty(host, { title: 'No members to show', message: 'Room members will appear here after people join.' });
      return;
    }

    const canModerate = currentMembership?.status === 'active'
      && (['owner', 'moderator'].includes(currentMembership.role) || ['owner', 'admin'].includes(FX.profile?.role));
    const canManageAdmins = currentMembership?.status === 'active'
      && (currentMembership.role === 'owner' || ['owner', 'admin'].includes(FX.profile?.role));

    host.innerHTML = members.map(member => {
      const profile = member.profiles || {};
      const displayName = profile.display_name || profile.username || 'Member';
      const initial = (displayName.trim().charAt(0) || 'F').toUpperCase();
      const roleLabel = member.role === 'owner' ? 'Room owner' : member.role === 'moderator' ? 'Room administrator' : 'Member';
      let actions = '';
      if (canModerate && member.user_id !== FX.user?.id && member.role !== 'owner') {
        actions += `<button type="button" class="button danger" data-room-ban="${esc(member.user_id)}">Ban</button><button type="button" class="button subtle" data-room-remove="${esc(member.user_id)}">Remove</button>`;
      }
      if (canManageAdmins && member.user_id !== FX.user?.id && member.role !== 'owner') {
        actions += member.role === 'moderator'
          ? `<button type="button" class="button subtle" data-room-admin-remove="${esc(member.user_id)}">Remove admin</button>`
          : member.role === 'member' && member.status === 'active'
            ? `<button type="button" class="button subtle fx-room-admin-add" data-room-admin-add="${esc(member.user_id)}">Make admin</button>` : '';
      }
      return `<div class="row-card fx-room-member"><div class="avatar sm">${esc(initial)}</div><div class="grow"><b>${esc(displayName)}</b><small>@${esc(profile.username || 'member')} · ${esc(roleLabel)}</small></div><div class="fx-room-member-actions">${actions}</div></div>`;
    }).join('');
    FXStates.loaded(host);
  }

  async function loadPendingRequests() {
    const host = $('#room-pending');
    if (!host || currentMembership?.status !== 'active') return;
    if (host.dataset.fxHasContent !== 'true') {
      FXStates.loading(host, { title: 'Loading join requests', message: 'Checking requests awaiting moderation.' });
    }

    const { data, error } = await FX.client.from('room_members')
      .select('user_id')
      .eq('room_id', roomId)
      .eq('status', 'pending')
      .limit(100);
    if (error) {
      FXStates.fail(host, error, { retry: loadPendingRequests, title: 'Join requests could not be loaded' });
      return;
    }
    if (!data?.length) {
      FXStates.empty(host, { title: 'No pending requests', message: 'New requests to join this Room will appear here.' });
      return;
    }

    const requests = await attachRoomProfiles(data);
    host.innerHTML = requests.map(member => {
      const profile = member.profiles || {};
      const name = profile.display_name || profile.username || 'Member';
      return `<div class="row-card fx-room-member"><div class="grow"><b>${esc(name)}</b><small>Requested to join</small></div><button type="button" class="button primary" data-room-approve="${esc(member.user_id)}">Approve</button><button type="button" class="button subtle" data-room-decline="${esc(member.user_id)}">Decline</button></div>`;
    }).join('');
    FXStates.loaded(host);
  }

  async function loadRoomMessages() {
    const host = $('#room-messages');
    if (!host || !currentRoom || currentMembership?.status !== 'active') return;
    if (messageLoadPromise) {
      messageLoadQueued = true;
      return messageLoadPromise;
    }

    messageLoadPromise = (async () => {
      if (host.dataset.fxHasContent !== 'true') {
        FXStates.loading(host, { title: 'Loading Room conversation', message: 'Fetching the latest messages.' });
      }
      const wasNearBottom = host.scrollHeight - host.scrollTop - host.clientHeight < 90;
      let messages;
      try {
        messages = (await fetchRoomMessageRows({ limit: 150 })).reverse();
      } catch (error) {
        FXStates.fail(host, error, { retry: loadRoomMessages, title: 'Room messages could not be loaded', showDetail: true });
        return;
      }

      const linkedMessageId = new URLSearchParams(location.search).get('message');
      if (linkedMessageId && !messages.some(message => message.id === linkedMessageId)) {
        try {
          const linkedRows = await fetchRoomMessageRows({ id: linkedMessageId, order: false, limit: 1 });
          if (linkedRows[0]) { messages.push(linkedRows[0]); messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)); }
        } catch (_) { /* A missing deep-linked message must not block the Room conversation. */ }
      }
      const roomActionCounts = window.FXPostReactions?.loadRoomCounts(messages.map(message => message.id)) || new Map();
      const roomCounts = await roomActionCounts;
      if (!messages.length) {
        FXStates.empty(host, { title: 'Start the conversation', message: 'No messages have been posted in this Room yet.' });
      } else {
        host.innerHTML = messages.map(message => {
          const profile = message.profiles || {};
          const author = profile.display_name || profile.username || 'Member';
          const created = new Date(message.created_at);
          const time = Number.isNaN(created.getTime()) ? '' : created.toLocaleString();
          return `
            <article class="fx-room-message" id="room-message-${esc(message.id)}" data-room-post="${esc(message.id)}">
              <b class="fx-room-message-author">${esc(author)}</b>
              <div class="fx-room-message-body">${esc(message.body)}</div>
              <div class="fx-room-message-tools">
                <time datetime="${esc(message.created_at)}" title="${esc(time)}">${esc(FX.relative(message.created_at))}</time>
              </div>
              ${window.FXPostReactions?.roomMarkup(message.id, roomId, roomCounts.get(message.id) || {}) || ''}
            </article>`;
        }).join('');
        FXStates.loaded(host);
        if (wasNearBottom || host.dataset.fxFirstPaint !== 'true') host.scrollTop = host.scrollHeight;
        const linkedMessage = linkedMessageId;
        if (linkedMessage && host.dataset.fxDeepLinkScrolled !== 'true') {
          const target = document.getElementById(`room-message-${CSS.escape(linkedMessage)}`);
          if (target) { target.scrollIntoView({block:'center'}); host.dataset.fxDeepLinkScrolled = 'true'; }
        }
      }
      host.dataset.fxFirstPaint = 'true';
    })();

    try { await messageLoadPromise; }
    finally {
      messageLoadPromise = null;
      if (messageLoadQueued) {
        messageLoadQueued = false;
        loadRoomMessages();
      }
    }
  }

  function clearRealtimeTimers() {
    if (realtimeRetryTimer) clearTimeout(realtimeRetryTimer);
    if (realtimeRefreshTimer) clearTimeout(realtimeRefreshTimer);
    if (messageRefreshTimer) clearTimeout(messageRefreshTimer);
    realtimeRetryTimer = null;
    realtimeRefreshTimer = null;
    messageRefreshTimer = null;
  }

  async function stopRoomRealtime() {
    realtimeShouldRun = false;
    clearRealtimeTimers();
    if (realtimeChannel && FX.client) {
      const oldChannel = realtimeChannel;
      realtimeChannel = null;
      try { await FX.client.removeChannel(oldChannel); } catch (_) { /* The page is already leaving or disconnected. */ }
    }
    setConnectionStatus(navigator.onLine === false ? 'Offline' : 'Not connected', navigator.onLine === false ? 'error' : 'neutral');
  }

  function queueRoomRefresh() {
    if (realtimeRefreshTimer) return;
    realtimeRefreshTimer = setTimeout(() => {
      realtimeRefreshTimer = null;
      loadRoom().catch(error => FX.toast(error.message || 'Room could not refresh.'));
    }, 250);
  }

  function queueMessageRefresh() {
    if (messageRefreshTimer) return;
    messageRefreshTimer = setTimeout(() => {
      messageRefreshTimer = null;
      loadRoomMessages();
    }, 120);
  }

  function scheduleRealtimeReconnect() {
    if (!realtimeShouldRun || realtimeRetryTimer || navigator.onLine === false) return;
    const delay = Math.min(30000, 1000 * (2 ** Math.min(realtimeRetryCount, 5)));
    realtimeRetryCount += 1;
    setConnectionStatus('Reconnecting…', 'warning');
    realtimeRetryTimer = setTimeout(() => {
      realtimeRetryTimer = null;
      connectRoomRealtime();
    }, delay);
  }

  async function connectRoomRealtime() {
    if (realtimeConnecting) return;
    realtimeConnecting = true;
    try {
      if (!realtimeShouldRun || !FX.client || !roomId || currentMembership?.status !== 'active') return;
      if (navigator.onLine === false) {
        setConnectionStatus('Offline — waiting for connection', 'error');
        return;
      }
      if (realtimeRetryTimer) {
        clearTimeout(realtimeRetryTimer);
        realtimeRetryTimer = null;
      }
      if (realtimeChannel) {
        const oldChannel = realtimeChannel;
        realtimeChannel = null;
        try { await FX.client.removeChannel(oldChannel); } catch (_) { /* A stale channel can be discarded safely. */ }
      }

      setConnectionStatus('Connecting…', 'neutral');
      const channel = FX.client.channel(`frnxup-room:${roomId}:${FX.user.id}`)
        .on('postgres_changes', {
          event: '*', schema: 'public', table: 'room_messages', filter: `room_id=eq.${roomId}`
        }, queueMessageRefresh)
        .on('postgres_changes', {
          event: '*', schema: 'public', table: 'room_members', filter: `room_id=eq.${roomId}`
        }, queueRoomRefresh)
        .on('postgres_changes', {
          event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}`
        }, queueRoomRefresh);

      realtimeChannel = channel;
      channel.subscribe((status) => {
        if (channel !== realtimeChannel || !realtimeShouldRun) return;
        if (status === 'SUBSCRIBED') {
          realtimeRetryCount = 0;
          setConnectionStatus('Live', 'success');
          loadRoomMessages();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setConnectionStatus('Live connection interrupted', 'warning');
          scheduleRealtimeReconnect();
        }
      });
    } finally {
      realtimeConnecting = false;
    }
  }

  async function ensureRealtime() {
    if (currentMembership?.status !== 'active') {
      await stopRoomRealtime();
      return;
    }
    realtimeShouldRun = true;
    if (!realtimeChannel && !realtimeRetryTimer) await connectRoomRealtime();
  }

  async function loadRoom() {
    if (!roomId || !FX.client) return;
    if (roomLoadPromise) return roomLoadPromise;

    roomLoadPromise = (async () => {
      const messageHost = $('#room-messages');
      const memberHost = $('#room-members');
      if (messageHost?.dataset.fxHasContent !== 'true') {
        FXStates.loading(messageHost, { title: 'Loading this Room', message: 'Checking Room details and membership.' });
      }
      if (memberHost?.dataset.fxHasContent !== 'true') {
        FXStates.loading(memberHost, { title: 'Loading Room members', message: 'Checking your Room access.' });
      }

      const { data: previewRows, error: previewError } = await FX.client.rpc('frnxup_room_preview', { p_room_id: roomId });
      let room = Array.isArray(previewRows) ? previewRows[0] : previewRows;
      if (previewError) {
        // Older deployments may not have the preview RPC yet. Recover public or
        // already-joined Rooms through the normal RLS-protected table read.
        const { data: directRoom, error: directError } = await FX.client.from('rooms')
          .select('id,name,description,category,visibility,status,created_by,member_count,created_at')
          .eq('id', roomId)
          .eq('status', 'active')
          .maybeSingle();
        if (directError || !directRoom) {
          FXStates.fail(messageHost, previewError, { retry: loadRoom, title: 'Room details could not be loaded', showDetail: true });
          return;
        }
        room = directRoom;
      }
      if (!room || room.status !== 'active') {
        setRoomUnavailable('This Room may have been removed, suspended, or made unavailable.');
        return;
      }

      currentRoom = room;
      document.title = `${room.name} · Frnxup Room`;
      $('#room-title').textContent = room.name;
      $('#room-description').textContent = room.description || room.category || 'A Frnxup community Room.';
      $('#room-visibility-label').textContent = room.visibility === 'private' ? 'Private Room' : 'Public Room';
      const roomCount = Number(room.member_count || 0);
      $('#room-member-count').textContent = `${roomCount.toLocaleString()} ${roomCount === 1 ? 'member' : 'members'}`;

      let membership = null;
      if (FX.user?.id) {
        const { data, error: membershipError } = await FX.client.from('room_members')
          .select('room_id,user_id,status,role')
          .eq('room_id', roomId)
          .eq('user_id', FX.user.id)
          .maybeSingle();
        if (membershipError) {
          FXStates.fail(messageHost, membershipError, { retry: loadRoom, title: 'Room membership could not be checked' });
          return;
        }
        membership = data || null;
      }
      currentMembership = membership;

      const joinButton = $('#join-room');
      const isActive = membership?.status === 'active';
      const canManageRoom = membership?.role === 'owner' || ['owner', 'admin'].includes(FX.profile?.role);
      const deleteButton = $('#delete-room');
      if (deleteButton) deleteButton.hidden = !canManageRoom;
      if (joinButton) {
        joinButton.disabled = isActive || membership?.status === 'pending' || membership?.status === 'banned';
        if (isActive) joinButton.textContent = '✓ Joined';
        else if (membership?.status === 'pending') joinButton.textContent = 'Request pending';
        else if (membership?.status === 'banned') joinButton.textContent = 'Access blocked';
        else joinButton.textContent = room.visibility === 'private' ? 'Request to join' : 'Join Room';
      }
      setMessageComposerEnabled(isActive);

      if (isActive) {
        await loadRoomMembers();
        await loadRoomMessages();
        const canModerate = ['owner', 'moderator'].includes(membership.role)
          || ['owner', 'admin'].includes(FX.profile?.role);
        $('#invite-member').hidden = !canModerate;
        $('#room-moderation').hidden = !canModerate;
        if (canModerate) await loadPendingRequests();
        await ensureRealtime();
      } else {
        await stopRoomRealtime();
        FXStates.empty(messageHost, {
          title: membership?.status === 'banned' ? 'You cannot access this Room' : 'Join this Room to view its conversation',
          message: membership?.status === 'banned'
            ? 'The Room moderators have blocked your access.'
            : room.visibility === 'private'
              ? 'Request to join. A Room moderator must approve your request before you can read or send messages.'
              : 'Join this public Room to read messages and take part in the conversation.'
        });
        await loadRoomMembers();
        $('#invite-member').hidden = true;
        $('#room-moderation').hidden = true;
      }
    })();

    try { await roomLoadPromise; }
    finally { roomLoadPromise = null; }
  }

  async function joinRoom() {
    const button = $('#join-room');
    if (!button || !FX.user?.id || !roomId) {
      location.href = `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`;
      return;
    }
    button.disabled = true;
    const previousText = button.textContent;
    button.textContent = 'Please wait…';
    try {
      const { data, error } = await FX.client.rpc('join_room', { p_room_id: roomId });
      if (error) throw error;
      const state = String(data || '').toLowerCase();
      if (state === 'active') FX.toast('You have joined this Room.');
      else if (state === 'pending') FX.toast('Your request has been sent to the Room moderators.');
      else throw new Error('Frnxup could not confirm your Room membership. Refresh and check your Room list.');
      await loadRoom();
    } catch (error) {
      button.disabled = false;
      button.textContent = previousText;
      FX.toast(error.message || 'Could not join this Room.');
    }
  }

  async function createRoom(event) {
    event?.preventDefault();
    if (creatingRoom) return;
    if (!FX.user?.id) {
      location.href = `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`;
      return;
    }

    const name = $('#room-name').value.trim();
    const description = $('#room-desc').value.trim();
    const category = $('#room-cat').value || 'General';
    const visibility = $('#room-vis').value === 'private' ? 'private' : 'public';
    const message = $('#room-msg');
    const button = $('#save-room');

    if (name.length < 3 || name.length > 60) {
      message.textContent = 'Room name must be between 3 and 60 characters.';
      $('#room-name').focus();
      return;
    }
    if (description.length > 500) {
      message.textContent = 'Description must be 500 characters or fewer.';
      $('#room-desc').focus();
      return;
    }

    creatingRoom = true;
    button.disabled = true;
    button.textContent = 'Creating…';
    message.textContent = 'Creating your Room…';
    try {
      const { data, error } = await FX.client.from('rooms').insert({
        name, description, category, visibility, created_by: FX.user.id
      }).select('id').single();
      if (error) throw error;
      if (!data?.id) throw new Error('Room creation was not confirmed. Refresh the Room list before trying again.');
      $('#room-modal').classList.remove('open');
      $('#room-modal').setAttribute('aria-hidden', 'true');
      $('#room-form').reset();
      message.textContent = '';
      FX.toast('Room created. Opening your Room…');
      location.assign(`view.html?id=${encodeURIComponent(data.id)}`);
    } catch (error) {
      message.textContent = error.message || 'Your Room could not be created.';
      FX.toast(error.message || 'Your Room could not be created.');
    } finally {
      creatingRoom = false;
      button.disabled = false;
      button.textContent = 'Create Room';
    }
  }

  async function sendRoomMessage(event) {
    event?.preventDefault();
    if (sendingMessage || currentMembership?.status !== 'active' || !FX.user?.id) return;
    const input = $('#room-message');
    const body = input.value.trim();
    if (!body) return;
    if (body.length > 3000) {
      FX.toast('Room messages must be 3,000 characters or fewer.');
      return;
    }

    sendingMessage = true;
    const button = $('#send-room-message');
    button.disabled = true;
    try {
      const { error } = await FX.client.from('room_messages').insert({ room_id: roomId, user_id: FX.user.id, body });
      if (error) throw error;
      input.value = '';
      await loadRoomMessages();
    } catch (error) {
      FX.toast(error.message || 'Your message could not be sent.');
    } finally {
      sendingMessage = false;
      button.disabled = false;
      input.focus();
    }
  }

  async function inviteMember() {
    if (!FX.user?.id || !currentMembership || !['owner', 'moderator'].includes(currentMembership.role) && !['owner', 'admin'].includes(FX.profile?.role)) return;
    const username = prompt('Enter the exact Frnxup username to invite');
    if (!username) return;
    const cleanUsername = username.trim().replace(/^@/, '');
    if (!cleanUsername) return;
    try {
      const { data: profile, error: profileError } = await FX.client.from('profiles')
        .select('id')
        .ilike('username', cleanUsername)
        .maybeSingle();
      if (profileError) throw profileError;
      if (!profile?.id) throw new Error('Member not found or profile is not accessible.');
      const { error } = await FX.client.rpc('invite_room_member', { p_room_id: roomId, p_user_id: profile.id });
      if (error) throw error;
      FX.toast('Member invited to the Room.');
      await loadRoom();
    } catch (error) {
      FX.toast(error.message || 'Could not invite this member.');
    }
  }

  async function handleModeration(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const approveId = button.dataset.roomApprove;
    const declineId = button.dataset.roomDecline;
    const banId = button.dataset.roomBan;
    const removeId = button.dataset.roomRemove;
    const makeAdminId = button.dataset.roomAdminAdd;
    const removeAdminId = button.dataset.roomAdminRemove;
    const targetId = approveId || declineId || banId || removeId || makeAdminId || removeAdminId;
    if (!targetId) return;

    try {
      button.disabled = true;
      if (makeAdminId || removeAdminId) {
        const assign = Boolean(makeAdminId);
        if (!confirm(assign ? 'Make this member a Room administrator? They will be able to moderate the Room.' : 'Remove this member’s Room administrator role? They will remain a Room member.')) {
          button.disabled = false;
          return;
        }
        const { error } = await FX.client.rpc('frnxup_set_room_admin', {
          p_room_id: roomId,
          p_user_id: targetId,
          p_make_admin: assign
        });
        if (error) throw error;
        FX.toast(assign ? 'Room administrator assigned.' : 'Room administrator removed.');
      } else if (approveId) {
        const { error } = await FX.client.from('room_members').update({ status: 'active' }).eq('room_id', roomId).eq('user_id', approveId);
        if (error) throw error;
        FX.toast('Member approved.');
      } else if (declineId) {
        const { error } = await FX.client.from('room_members').delete().eq('room_id', roomId).eq('user_id', declineId);
        if (error) throw error;
        FX.toast('Join request declined.');
      } else if (banId || removeId) {
        const isBan = Boolean(banId);
        if (!confirm(isBan ? 'Ban this member from the Room?' : 'Remove this member from the Room?')) {
          button.disabled = false;
          return;
        }
        const { error } = await FX.client.from('room_members')
          .update({ status: isBan ? 'banned' : 'removed' })
          .eq('room_id', roomId)
          .eq('user_id', targetId);
        if (error) throw error;
        FX.toast(isBan ? 'Member banned.' : 'Member removed.');
      }
      await loadRoom();
    } catch (error) {
      button.disabled = false;
      FX.toast(error.message || 'Room moderation could not be completed.');
    }
  }

  async function deleteRoom() {
    if (!FX.user?.id || !roomId || !currentRoom) return;
    if (currentRoom.created_by !== FX.user.id && !['owner', 'admin'].includes(FX.profile?.role)) {
      FX.toast('Only the Room owner can delete this Room.');
      return;
    }
    const confirmed = confirm(`Delete “${currentRoom.name}”? This permanently removes the Room, its messages, members and comments.`);
    if (!confirmed) return;
    const button = $('#delete-room');
    if (button) { button.disabled = true; button.textContent = 'Deleting…'; }
    try {
      const { error } = await FX.client.rpc('frnxup_delete_room', { p_room_id: roomId });
      if (error) throw error;
      FX.toast('Room deleted.');
      location.assign('/Rooms/index.html');
    } catch (error) {
      if (button) { button.disabled = false; button.textContent = 'Delete Room'; }
      FX.toast(error.message || 'This Room could not be deleted.');
    }
  }

  async function reportRoom() {
    if (!FX.user?.id) {
      location.href = `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`;
      return;
    }
    const reason = prompt('Why are you reporting this Room?');
    if (!reason?.trim()) return;
    try {
      const { error } = await FX.client.from('reports').insert({
        reporter_id: FX.user.id,
        target_type: 'room',
        target_id: roomId,
        reason: reason.trim().slice(0, 1000)
      });
      if (error) throw error;
      FX.toast('Room report submitted.');
    } catch (error) {
      FX.toast(error.message || 'Your report could not be submitted.');
    }
  }

  function openCreateRoomModal() {
    if (!FX.user?.id) {
      location.href = `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`;
      return;
    }
    $('#room-msg').textContent = '';
    $('#room-modal').classList.add('open');
    $('#room-modal').setAttribute('aria-hidden', 'false');
    $('#room-name').focus();
  }

  function closeCreateRoomModal() {
    $('#room-modal')?.classList.remove('open');
    $('#room-modal')?.setAttribute('aria-hidden', 'true');
  }

  function bindRoomList() {
    $('#create-room')?.addEventListener('click', openCreateRoomModal);
    $('#room-form')?.addEventListener('submit', createRoom);
    $('#search-rooms')?.addEventListener('click', loadRooms);
    $('#room-search')?.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); loadRooms(); }
    });
    let searchTimer = null;
    $('#room-search')?.addEventListener('input', () => {
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(loadRooms, 280);
    });
    FX.qsa('[data-close]').forEach(button => button.addEventListener('click', closeCreateRoomModal));
    $('#room-modal')?.addEventListener('click', event => {
      if (event.target.id === 'room-modal') closeCreateRoomModal();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && $('#room-modal')?.classList.contains('open')) closeCreateRoomModal();
    });
  }

  function bindRoomView() {
    $('#join-room')?.addEventListener('click', joinRoom);
    $('#delete-room')?.addEventListener('click', deleteRoom);
    $('#room-message-form')?.addEventListener('submit', sendRoomMessage);
    $('#invite-member')?.addEventListener('click', inviteMember);
    $('#room-moderation')?.addEventListener('click', handleModeration);
    $('#report-room')?.addEventListener('click', reportRoom);
    $('#room-messages')?.addEventListener('click', event => {
      const button = event.target.closest('[data-room-comment]');
      if (!button) return;
      if (!window.FrnxupComments) {
        FX.toast('Room comments are unavailable. Refresh and try again.');
        return;
      }
      window.FrnxupComments.openModal({ type: 'room', contextId: button.dataset.roomComment, title: 'Room comments' });
    });
  }

  async function initialize() {
    try {
      if (!FX.client) throw new Error('Frnxup is not connected to Supabase. Check the site configuration.');
      await FX.loadUser();
      if (FX.user) await FX.loadProfile();
      await FX.loadSettings();
    } catch (error) {
      const host = $('#rooms-list') || $('#room-messages');
      if (host) FXStates.fail(host, error, { retry: () => location.reload(), title: 'Rooms could not be initialized' });
      return;
    }

    if (FX.settings.rooms_enabled === false) {
      const host = $('#rooms-list') || $('#room-messages');
      if (host) FXStates.render(host, 'unavailable', {
        title: 'Rooms are temporarily disabled',
        message: 'Frnxup administrators have temporarily turned off community Rooms.'
      });
      if ($('#create-room')) $('#create-room').disabled = true;
      if ($('#join-room')) $('#join-room').disabled = true;
      return;
    }

    if (pageIsRoomList) {
      bindRoomList();
      await loadRooms();
      return;
    }

    if (pageIsRoomView) {
      bindRoomView();
      if (!roomId) {
        setRoomUnavailable('No Room was selected. Return to Rooms and choose a community.');
        return;
      }
      if (!FX.user?.id) {
        FXStates.render($('#room-messages'), 'auth', {
          title: 'Sign in to join this Room',
          message: 'Room conversations are available to signed-in members.',
          href: `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`
        });
        $('#join-room').disabled = true;
        setMessageComposerEnabled(false);
        return;
      }
      await loadRoom();
    }
  }

  window.addEventListener('online', () => {
    if (pageIsRoomView && currentMembership?.status === 'active') {
      realtimeRetryCount = 0;
      connectRoomRealtime();
      loadRoomMessages();
    }
    if (pageIsRoomList) loadRooms();
  });

  window.addEventListener('offline', () => {
    if (pageIsRoomView) setConnectionStatus('Offline — waiting for connection', 'error');
  });

  window.addEventListener('beforeunload', () => {
    realtimeShouldRun = false;
    clearRealtimeTimers();
    if (realtimeChannel && FX.client) FX.client.removeChannel(realtimeChannel);
  });

  document.addEventListener('DOMContentLoaded', () => {
    initialize().catch(error => {
      const host = $('#rooms-list') || $('#room-messages');
      if (host) FXStates.fail(host, error, { retry: () => location.reload(), title: 'Rooms could not be initialized' });
      else FX.toast(error.message || 'Rooms could not be initialized.');
    });
  }, { once: true });
})();
