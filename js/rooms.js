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
    const mediaInput = $('#room-message-media');
    const hint = $('#room-compose-hint');
    const trigger = $('#room-composer-open');
    const topButton = $('#send-room-message-top');
    if (input) input.disabled = !enabled;
    if (button) button.disabled = !enabled;
    if (topButton) topButton.disabled = !enabled;
    if (mediaInput) mediaInput.disabled = !enabled;
    if (trigger) trigger.disabled = !enabled;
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

  async function loadRooms() {
    const host = $('#rooms-list');
    if (!host || !FX.client) return;
    if (host.dataset.fxHasContent !== 'true') {
      FXStates.loading(host, { title: 'Loading community Rooms', message: 'Finding active public and joined Rooms.' });
    }

    const term = safeSearchTerm($('#room-search')?.value);
    let request = FX.client.from('rooms')
      .select('id,name,description,category,visibility,member_count,created_at,created_by,cover_path')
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

    host.innerHTML = (await Promise.all(data.map(async room => {
      const visibility = room.visibility === 'private' ? 'Private' : 'Public';
      const category = room.category || 'General';
      const count = Number(room.member_count || 0);
      let coverUrl=''; if(room.cover_path){try{coverUrl=await FX.mediaUrl(room.cover_path)||'';}catch(_){coverUrl='';}}
      return `
        <article class="card fx-room-card">
          <a class="fx-room-card-cover" href="view.html?id=${encodeURIComponent(room.id)}" aria-label="Open ${esc(room.name)}">${coverUrl?`<img src="${esc(coverUrl)}" alt="${esc(room.name)} cover" loading="lazy">`:'<span class="fx-room-cover-placeholder"><b>FRNXUP ROOM</b><small>Connect · Share · Belong</small></span>'}</a>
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
    }))).join('');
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
      .select('user_id,role,profiles!room_members_user_id_fkey(username,display_name)')
      .eq('room_id', roomId)
      .eq('status', 'active')
      .order('joined_at', { ascending: true })
      .limit(100);

    if (error) {
      FXStates.fail(host, error, { retry: loadRoomMembers, title: 'Room members could not be loaded' });
      return;
    }

    const members = data || [];
    const visibleCount = Number(currentRoom.member_count || members.length || 0);
    $('#room-members-count').textContent = visibleCount.toLocaleString();
    $('#room-member-count').textContent = `${visibleCount.toLocaleString()} ${visibleCount === 1 ? 'member' : 'members'}`;

    if (!members.length) {
      FXStates.empty(host, { title: 'No members to show', message: 'Room members will appear here after people join.' });
      return;
    }

    const canModerate = currentMembership?.status === 'active'
      && (['owner', 'moderator'].includes(currentMembership.role) || ['owner', 'admin'].includes(FX.profile?.role));

    host.innerHTML = members.map(member => {
      const profile = member.profiles || {};
      const displayName = profile.display_name || profile.username || 'Member';
      const initial = (displayName.trim().charAt(0) || 'F').toUpperCase();
      const actions = canModerate && member.user_id !== FX.user?.id && member.role !== 'owner'
        ? `<button type="button" class="button danger" data-room-ban="${esc(member.user_id)}">Ban</button><button type="button" class="button subtle" data-room-remove="${esc(member.user_id)}">Remove</button>`
        : '';
      return `<div class="row-card fx-room-member"><div class="avatar sm">${esc(initial)}</div><div class="grow"><b>${esc(displayName)}</b><small>@${esc(profile.username || 'member')} · ${esc(member.role)}</small></div>${actions}</div>`;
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
      .select('user_id,profiles!room_members_user_id_fkey(username,display_name)')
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

    host.innerHTML = data.map(member => {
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
      let messageResult = await FX.client.from('room_messages')
        .select('id,body,status,created_at,user_id,profiles!room_messages_user_id_fkey(username,display_name)')
        .eq('room_id', roomId)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(150);
      if (messageResult.error) {
        console.warn('Room message profile join failed; retrying without embedded profiles.', messageResult.error);
        messageResult = await FX.client.from('room_messages')
          .select('id,body,status,created_at,user_id')
          .eq('room_id', roomId).eq('status', 'published')
          .order('created_at', { ascending: false }).limit(150);
      }
      const { data, error } = messageResult;
      if (error) {
        FXStates.fail(host, error, { retry: loadRoomMessages, title: 'Room messages could not be loaded' });
        return;
      }

      const messages = (data || []).reverse();
      const linkedMessageId = new URLSearchParams(location.search).get('message');
      if (linkedMessageId && !messages.some(message => message.id === linkedMessageId)) {
        const { data: linkedMessage } = await FX.client.from('room_messages')
          .select('id,body,status,created_at,user_id,profiles!room_messages_user_id_fkey(username,display_name)')
          .eq('id', linkedMessageId).eq('room_id', roomId).eq('status', 'published').maybeSingle();
        if (linkedMessage) { messages.push(linkedMessage); messages.sort((a, b) => new Date(a.created_at) - new Date(b.created_at)); }
      }
      let roomCounts = new Map();
      try {
        roomCounts = await (window.FXPostReactions?.loadRoomCounts(messages.map(message => message.id)) || new Map());
      } catch (reactionError) {
        console.warn('Room reaction counts are temporarily unavailable.', reactionError);
      }
      let mediaByMessage = new Map();
      if (messages.length) {
        const mediaResult = await FX.client.from('room_message_media')
          .select('id,room_message_id,media_path,media_type,sort_order')
          .in('room_message_id', messages.map(message => message.id)).order('sort_order', {ascending:true});
        if (mediaResult.error) {
          console.warn('Room media is unavailable; displaying text messages without attachments.', mediaResult.error);
        } else {
          for (const row of mediaResult.data || []) {
            if (!mediaByMessage.has(row.room_message_id)) mediaByMessage.set(row.room_message_id, []);
            mediaByMessage.get(row.room_message_id).push(row);
          }
        }
      }
      if (!messages.length) {
        FXStates.empty(host, { title: 'Start the conversation', message: 'No messages have been posted in this Room yet.' });
      } else {
        const cards = await Promise.all(messages.map(async message => {
          const profile = message.profiles || {};
          const author = profile.display_name || profile.username || 'Member';
          const created = new Date(message.created_at);
          const time = Number.isNaN(created.getTime()) ? '' : created.toLocaleString();
          const mediaRows = mediaByMessage.get(message.id) || [];
          const mediaUrls = await Promise.all(mediaRows.map(async row => { try { return await FX.mediaUrl(row.media_path); } catch (mediaUrlError) { console.warn('A Room attachment could not be signed; keeping the message visible.', mediaUrlError); return ''; } }));
          const mediaItems = mediaRows.map((row,index)=>({id:row.id,path:row.media_path,media_path:row.media_path,url:mediaUrls[index],type:row.media_type,name:`room-${message.id}-${row.sort_order}.${(row.media_path.split('.').pop()|| (row.media_type==='video'?'mp4':'jpg')).toLowerCase()}`}));
          let mediaBlock = '';
          if (mediaItems.length > 1 && window.FXPostMediaInteractions) {
            try { mediaBlock = await window.FXPostMediaInteractions.render(mediaItems,{scope:'room',roomId,messageId:message.id,title:'Room photos and videos',hideTileActions:true}); }
            catch (galleryError) { console.warn('Room gallery could not render; keeping the message visible.',galleryError); }
          }
          if (!mediaBlock && mediaItems.length > 1 && window.FXMediaTools) {
            mediaBlock = window.FXMediaTools.collage(mediaItems, 'room-' + message.id, 'Room photos and videos');
          }
          if (!mediaBlock && mediaItems.length === 1 && mediaItems[0].url) {
            const item=mediaItems[0];
            mediaBlock = `<div class="fx-room-message-media">${item.type==='video'?`<video src="${esc(item.url)}" controls playsinline preload="metadata"></video>`:`<img src="${esc(item.url)}" loading="lazy" alt="Room photo">`}</div>`;
          }
          const roomActions = window.FXPostReactions?.roomMarkup(message.id, roomId, roomCounts.get(message.id) || {}) || '';
          const visibleRoomActions = roomActions;
          return `
            <article class="fx-room-message" id="room-message-${esc(message.id)}" data-room-post="${esc(message.id)}">
              <b class="fx-room-message-author">${esc(author)}</b>
              <div class="fx-room-message-body">${esc(message.body)}</div>
              ${mediaBlock}
              <div class="fx-room-message-tools">
                <time datetime="${esc(message.created_at)}" title="${esc(time)}">${esc(FX.relative(message.created_at))}</time>
              </div>
              ${visibleRoomActions}
            </article>`;
        }));
        host.innerHTML = cards.join('');
        window.FXMusicPlayback?.scan(host);
        FXStates.loaded(host);
        if (wasNearBottom || host.dataset.fxFirstPaint !== 'true') host.scrollTop = host.scrollHeight;
        const linkedMessage = linkedMessageId;
        if (linkedMessage && host.dataset.fxDeepLinkScrolled !== 'true') {
          const target = document.getElementById(`room-message-${CSS.escape(linkedMessage)}`);
          if (target) { target.scrollIntoView({block:'center'}); host.dataset.fxDeepLinkScrolled = 'true'; }
        }
        const linkedMediaId=new URLSearchParams(location.search).get('media');
        if(linkedMediaId)window.FXPostMediaInteractions?.openById(linkedMediaId);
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

  async function updateRoomCoverDisplay(path) {
    const host=$('#room-cover-hero'), image=$('#room-cover-image');
    if(!host||!image)return;
    if(!path){image.hidden=true;image.removeAttribute('src');host.classList.add('has-no-cover');return;}
    try{const url=await FX.mediaUrl(path);if(url){image.src=url;image.hidden=false;host.classList.remove('has-no-cover');}else{image.hidden=true;image.removeAttribute('src');host.classList.add('has-no-cover');}}
    catch(error){console.warn('Room cover could not be signed.',error);image.hidden=true;host.classList.add('has-no-cover');}
  }

  async function changeRoomCover(event) {
    const input=event?.target||$('#room-cover-input'), file=input?.files?.[0];
    if(!file)return;
    const isOwner=currentRoom?.created_by===FX.user?.id;
    const isSiteAdmin=['admin','owner'].includes(FX.profile?.role);
    if(!isOwner&&!isSiteAdmin){FX.toast('Only the Room owner or a Frnxup administrator can change this cover.');input.value='';return;}
    input.disabled=true;
    let path='';
    try{
      path=await FX.upload(file,'covers');
      const result=await FX.client.from('rooms').update({cover_path:path}).eq('id',roomId).select('id,cover_path').maybeSingle();
      if(result.error)throw result.error;
      if(!result.data)throw new Error('The Room cover was not updated. Please check your Room permissions.');
      currentRoom.cover_path=path;
      await updateRoomCoverDisplay(path);
      FX.toast('Room cover photo updated.');
    }catch(error){if(path){try{await FX.client.storage.from('frnxup-media').remove([path]);}catch(_){}}FX.toast(error.message||'Room cover could not be updated.');}
    finally{input.disabled=false;input.value='';}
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

      let previewResult = await FX.client.rpc('frnxup_room_preview', { p_room_id: roomId });
      if (previewResult.error) {
        console.warn('Room preview RPC unavailable; trying the member-visible Room record.', previewResult.error);
        previewResult = await FX.client.from('rooms')
          .select('id,name,description,category,visibility,status,created_by,member_count,created_at,cover_path')
          .eq('id', roomId).eq('status', 'active').maybeSingle();
      }
      const { data: previewRows, error } = previewResult;
      if (error) {
        FXStates.fail(messageHost, error, { retry: loadRoom, title: 'Room details could not be loaded' });
        return;
      }
      const room = Array.isArray(previewRows) ? previewRows[0] : previewRows;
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
      if (!room.cover_path) {
        const coverResult=await FX.client.from('rooms').select('cover_path').eq('id',roomId).maybeSingle();
        if(!coverResult.error&&coverResult.data)room.cover_path=coverResult.data.cover_path||null;
      }
      await updateRoomCoverDisplay(room.cover_path||'');
      const coverEdit=$('#room-cover-edit');
      if(coverEdit)coverEdit.hidden=!(room.created_by===FX.user?.id||['admin','owner'].includes(FX.profile?.role));

      const joinButton = $('#join-room');
      const isActive = membership?.status === 'active';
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
    let coverPath='';
    try {
      const coverFile=$('#room-cover-file')?.files?.[0];
      if(coverFile)coverPath=await FX.upload(coverFile,'covers');
      const { data, error } = await FX.client.from('rooms').insert({
        name, description, category, visibility, created_by: FX.user.id, cover_path: coverPath||null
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
      if(coverPath){try{await FX.client.storage.from('frnxup-media').remove([coverPath]);}catch(_){}}
      message.textContent = error.message || 'Your Room could not be created.';
      FX.toast(error.message || 'Your Room could not be created.');
    } finally {
      creatingRoom = false;
      button.disabled = false;
      button.textContent = 'Create Room';
    }
  }

  function renderRoomMediaPreview() {
    const input=$('#room-message-media'),host=$('#room-media-preview');
    if(!input||!host)return;
    const files=[...(input.files||[])];
    if(files.length>20){FX.toast('A Room post can contain at most 20 photos and videos.');input.value='';host.innerHTML='';return;}
    if(files.some(file=>!(file.type.startsWith('image/')||file.type.startsWith('video/')))){FX.toast('Choose image or video files only.');input.value='';host.innerHTML='';return;}
    host.innerHTML=files.map(file=>`<span>${esc(file.name)} · ${file.type.startsWith('video/')?'Video':'Photo'}</span>`).join('');
  }

  async function sendRoomMessage(event) {
    event?.preventDefault();
    if (sendingMessage || currentMembership?.status !== 'active' || !FX.user?.id) return;
    const input = $('#room-message');
    let body = input.value.trim();
    const roomLocation = safeSearchTerm($('#room-post-modal [data-fx-location-input]')?.value || '');
    const musicTrackId = window.FXMusicLibrary?.selectedId($('#room-post-modal')) || '';
    if (roomLocation) body = (body ? body + '\n' : '') + '⌖ ' + roomLocation;
    const mediaInput=$('#room-message-media');
    const files=[...(mediaInput?.files||[])];
    if (!body && !files.length && !musicTrackId) return;
    if (body.length > 3000) {
      FX.toast('Room messages must be 3,000 characters or fewer.');
      return;
    }
    if(files.length>20 || files.some(file=>!(file.type.startsWith('image/')||file.type.startsWith('video/')))){
      FX.toast('Choose up to 20 image or video files.');return;
    }

    sendingMessage = true;
    const button = $('#send-room-message');
    const topButton = $('#send-room-message-top');
    button.disabled = true;
    if (topButton) topButton.disabled = true;
    const uploaded=[];
    let messageId=null;
    try {
      for(const file of files){
        const path=await FX.upload(file,'rooms');
        uploaded.push({media_path:path,media_type:file.type.startsWith('video/')?'video':'image',sort_order:uploaded.length+1});
      }
      const {data:message,error} = await FX.client.from('room_messages')
        .insert({ room_id: roomId, user_id: FX.user.id, body:body || (files.length ? 'Shared photos and videos' : 'Shared a soundtrack') })
        .select('id').single();
      if (error) throw error;
      messageId=message.id;
      if(musicTrackId){const {error:musicError}=await FX.client.from('room_message_music').insert({room_message_id:messageId,track_id:musicTrackId,added_by:FX.user.id});if(musicError)throw new Error(musicError.message+'. Ensure the Frnxup Music Library migration has been run and this track is licensed for Room use.');}
      if(uploaded.length){
        const rows=uploaded.map(item=>({room_message_id:messageId,...item}));
        const {error:mediaError}=await FX.client.from('room_message_media').insert(rows);
        if(mediaError)throw mediaError;
      }
      input.value = '';
      const roomLocationInput=$('#room-post-modal [data-fx-location-input]');if(roomLocationInput)roomLocationInput.value='';
      if(mediaInput)mediaInput.value='';window.FXMusicLibrary?.clear($('#room-post-modal'));
      if ($('#room-media-preview')) $('#room-media-preview').innerHTML='';
      const roomEditor = $('#room-post-modal');
      if (roomEditor) {
        roomEditor.querySelectorAll('[data-fx-composer-panel]').forEach(panel => { panel.hidden = true; });
        roomEditor.querySelector('[data-fx-composer-details]')?.setAttribute('hidden', '');
        roomEditor.querySelectorAll('[data-fx-tag-list]').forEach(host => { host.innerHTML = ''; });
        roomEditor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location]').forEach(field => { field.value = ''; });
        roomEditor.querySelectorAll('[data-fx-feeling]').forEach(item => item.classList.remove('is-selected'));
        roomEditor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location]').forEach(field => { field.value = ''; });
        const messageText = $('#room-message'); if (messageText) messageText.style.backgroundColor = '#FBF8FE';
        roomEditor.querySelectorAll('[data-post-bg]').forEach((item, index) => item.classList.toggle('is-active', index === 0));
        roomEditor.classList.remove('open');
      }
      document.body.classList.remove('fx-create-post-open');
      await loadRoomMessages();
    } catch (error) {
      if(messageId){try{await FX.client.from('room_messages').delete().eq('id',messageId);}catch(_){}}
      if(uploaded.length){try{await FX.client.storage.from('frnxup-media').remove(uploaded.map(item=>item.media_path));}catch(_){}}
      FX.toast(error.message || 'Your message could not be sent.');
    } finally {
      sendingMessage = false;
      button.disabled = currentMembership?.status !== 'active';
      if (topButton) topButton.disabled = currentMembership?.status !== 'active';
      const composerTrigger = $('#room-composer-open');
      if (composerTrigger && !composerTrigger.disabled) composerTrigger.focus();
    }
  }

  async function inviteMember() {
    if (!FX.user?.id || !currentMembership || !['owner', 'moderator'].includes(currentMembership.role) && !['owner', 'admin'].includes(FX.profile?.role)) return;
    const username = await window.FrnxupPrompts.prompt('Enter the exact Frnxup username to invite');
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
    const targetId = approveId || declineId || banId || removeId;
    if (!targetId) return;

    try {
      button.disabled = true;
      if (approveId) {
        const { error } = await FX.client.from('room_members').update({ status: 'active' }).eq('room_id', roomId).eq('user_id', approveId);
        if (error) throw error;
        FX.toast('Member approved.');
      } else if (declineId) {
        const { error } = await FX.client.from('room_members').delete().eq('room_id', roomId).eq('user_id', declineId);
        if (error) throw error;
        FX.toast('Join request declined.');
      } else if (banId || removeId) {
        const isBan = Boolean(banId);
        if (!await window.FrnxupPrompts.confirm(isBan ? 'Ban this member from the Room?' : 'Remove this member from the Room?')) {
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

  async function reportRoom() {
    if (!FX.user?.id) {
      location.href = `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`;
      return;
    }
    const reason = await window.FrnxupPrompts.prompt('Why are you reporting this Room?');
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
    $('#room-cover-input')?.addEventListener('change',changeRoomCover);
    $('#room-cover-file')?.addEventListener('change',event=>{const file=event.target.files?.[0];const label=$('#room-cover-file-name');if(label)label.textContent=file?file.name:'No cover selected';});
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
    $('#room-composer-open')?.addEventListener('click', () => {
      if (currentMembership?.status !== 'active') { FX.toast('Join this Room before posting.'); return; }
      $('#room-post-modal')?.classList.add('open');
      document.body.classList.add('fx-create-post-open');
      $('#room-message')?.focus();
    });
    const closeRoomComposer = () => { $('#room-post-modal')?.classList.remove('open'); document.body.classList.remove('fx-create-post-open'); };
    $('#room-post-close')?.addEventListener('click', closeRoomComposer);
    $('#room-post-dismiss')?.addEventListener('click', closeRoomComposer);
    $('#room-post-modal')?.addEventListener('click', event => { if (event.target.id === 'room-post-modal') closeRoomComposer(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('#room-post-modal')?.classList.contains('open')) closeRoomComposer(); });
    $('#room-message-form')?.addEventListener('submit', sendRoomMessage);
    $('#room-message-media')?.addEventListener('change', renderRoomMediaPreview);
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

  function roomInitializationDiagnostic(error, stage) {
    const fields = [];
    const add = (label, value) => {
      if (value !== undefined && value !== null && String(value).trim()) fields.push(`${label}: ${String(value).slice(0, 1200)}`);
    };
    add('Stage', stage);
    add('Error name', error && error.name);
    add('Message', error && error.message);
    add('Code', error && error.code);
    add('Details', error && error.details);
    add('Hint', error && error.hint);
    add('Status', error && error.status);
    add('Status text', error && error.statusText);
    add('Cause', error && error.cause && (error.cause.message || error.cause));
    if (error && error.stack) add('Stack', error.stack);
    if (!fields.length || fields.length === 1) add('Raw error', error);
    return fields.join(' · ') || `Stage: ${stage}. No error details were supplied. Check the browser console for the original exception.`;
  }

  async function initialize() {
    let initStage = 'checking Supabase connection';
    try {
      if (!FX.client) throw new Error('Frnxup is not connected to Supabase. Check the site configuration.');
      initStage = 'loading user session';
      await FX.loadUser();
      if (FX.user) {
        initStage = 'loading user profile';
        await FX.loadProfile();
      }
      initStage = 'loading site settings';
      await FX.loadSettings();
    } catch (error) {
      const host = $('#rooms-list') || $('#room-messages');
      const diagnostic = roomInitializationDiagnostic(error, initStage);
      console.error('[Frnxup Rooms] Initialization failed:', { stage: initStage, error, diagnostic });
      if (host) FXStates.fail(host, error, { retry: () => location.reload(), title: 'Rooms could not be initialized', message: diagnostic, showDetail: true });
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
