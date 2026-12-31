/* Frnxup Room Chat voice/video calls. Free WebRTC mesh with Supabase signalling. */
(function () {
  'use strict';
  var FX = window.FX;
  var state = null;
  var activeRoomId = '';
  var activeCallId = '';
  var pollHandle = null;
  var clockHandle = null;
  var seenSignals = Object.create(null);
  var profileCache = Object.create(null);
  var $ = function (id) { return document.getElementById(id); };

  function roomCard() { return $('chat-card'); }
  function isRoom() { var card = roomCard(); return !!(card && card.dataset.roomChat === 'true'); }
  function roomId() { var card = roomCard(); return card ? card.dataset.conversationId || '' : ''; }
  function currentRoomName() { var card = roomCard(); return card ? card.dataset.roomName || 'Frnxup Room' : 'Frnxup Room'; }
  function isManager() { var card = roomCard(); return !!(card && card.dataset.roomManager === 'true'); }
  function toast(text) { if (FX && typeof FX.toast === 'function') FX.toast(text); else console.info('[Frnxup Room]', text); }
  function esc(value) { return FX && FX.esc ? FX.esc(String(value || '')) : String(value || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); }); }
  function callLayer() { return $('fx-room-call-layer'); }
  function callGrid() { return $('fx-room-call-grid'); }
  function setStatus(text) { var node = $('fx-room-call-status'); if (node) node.textContent = text; }
  function safeStop(stream) { if (stream && stream.getTracks) stream.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} }); }

  function renderCallBanner(call, count) {
    var host = $('fx-room-call-banner');
    if (!host) return;
    if (!call || call.status !== 'active') { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    var mine = state && state.id === call.id;
    host.innerHTML = '<span class="fx-room-call-banner-icon" aria-hidden="true">' + (call.call_type === 'video' ? '▣' : '☎') + '</span>' +
      '<span class="fx-room-call-banner-copy"><b>Ongoing ' + (call.call_type === 'video' ? 'video' : 'voice') + ' call</b><small>' + count + ' member' + (count === 1 ? '' : 's') + ' in this Room call</small></span>' +
      '<button type="button" data-room-call-join="' + esc(call.id) + '">' + (mine ? 'Return' : 'Join') + '</button>';
  }

  async function refreshActiveCall() {
    if (!FX || !FX.client || !FX.user || !isRoom()) { renderCallBanner(null, 0); return; }
    var id = roomId();
    if (!id) return;
    if (id !== activeRoomId) { activeRoomId = id; activeCallId = ''; renderCallBanner(null, 0); }
    var result = await FX.client.from('message_room_calls').select('id,conversation_id,created_by,call_type,status,created_at').eq('conversation_id', id).eq('status', 'active').order('created_at', { ascending: false }).limit(1).maybeSingle();
    if (result.error) { console.warn('[Frnxup Room Call] Could not check active call:', result.error); return; }
    var call = result.data;
    if (!call) { activeCallId = ''; renderCallBanner(null, 0); return; }
    activeCallId = call.id;
    var people = await FX.client.from('message_room_call_participants').select('user_id').eq('call_id', call.id).eq('status', 'joined');
    renderCallBanner(call, (people.data || []).length);
    if (state && state.id === call.id && call.status !== 'active') endLocal(false);
  }

  function mediaConstraints(type) { return { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: type === 'video' ? { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 }, frameRate: { ideal: 24, max: 30 } } : false }; }
  async function acquireMedia(type) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser cannot access your microphone or camera. Open Frnxup in a supported browser over HTTPS.');
    try { return await navigator.mediaDevices.getUserMedia(mediaConstraints(type)); }
    catch (error) {
      if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')) throw new Error('Allow Frnxup to use your microphone' + (type === 'video' ? ' and camera' : '') + ' in your browser settings, then try again.');
      if (error && (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError')) throw new Error(type === 'video' ? 'No microphone or camera was found on this device.' : 'No microphone was found on this device.');
      if (error && (error.name === 'NotReadableError' || error.name === 'TrackStartError')) throw new Error('Your microphone or camera is already being used by another app. Close it and try again.');
      throw error || new Error('Could not access the microphone or camera.');
    }
  }

  function displayNameFor(userId) {
    var row = state && state.membersById[userId];
    if (!row) return userId === (FX && FX.user && FX.user.id) ? 'You' : 'Room member';
    var profile = row.profiles || {};
    return profile.display_name || profile.username || 'Room member';
  }
  async function loadRoomProfiles(conversationId) {
    var result = await FX.client.from('conversation_members').select('user_id,role,profiles(display_name,username,avatar_path)').eq('conversation_id', conversationId);
    if (result.error) throw result.error;
    var byId = Object.create(null);
    (result.data || []).forEach(function (member) { byId[member.user_id] = member; });
    return byId;
  }
  async function avatarUrl(userId) {
    var row = state && state.membersById[userId];
    var profile = row && row.profiles;
    if (!profile || !profile.avatar_path) return '';
    if (profileCache[userId]) return profileCache[userId];
    try { profileCache[userId] = FX.mediaUrl ? await FX.mediaUrl(profile.avatar_path) : profile.avatar_path; }
    catch (_) { profileCache[userId] = ''; }
    return profileCache[userId];
  }

  function ensureTile(userId, local) {
    var id = 'fx-room-call-tile-' + String(userId).replace(/[^a-z0-9_-]/gi, '');
    var existing = $(id);
    if (existing) return existing;
    var tile = document.createElement('article');
    tile.id = id;
    tile.className = 'fx-room-call-tile' + (local ? ' is-local' : '');
    tile.dataset.userId = userId;
    var video = document.createElement('video');
    video.className = 'fx-room-call-video'; video.autoplay = true; video.playsInline = true; video.setAttribute('playsinline', '');
    if (local) video.muted = true;
    video.hidden = !local && state && state.type !== 'video';
    var avatar = document.createElement('div'); avatar.className = 'fx-room-call-avatar'; avatar.textContent = displayNameFor(userId).slice(0, 1).toUpperCase();
    var audio = document.createElement('audio'); audio.autoplay = true; audio.hidden = true;
    var label = document.createElement('div'); label.className = 'fx-room-call-tile-label';
    var member = state && state.membersById[userId];
    var role = member && member.user_id === state.ownerId ? 'Owner · Admin' : member && member.role === 'admin' ? 'Admin' : local ? 'You' : 'Member';
    label.innerHTML = '<b>' + esc(displayNameFor(userId)) + '</b><small>' + esc(role) + '</small>';
    tile.appendChild(video); tile.appendChild(avatar); tile.appendChild(audio); tile.appendChild(label);
    callGrid().appendChild(tile);
    avatarUrl(userId).then(function (url) {
      if (!url || !avatar.isConnected) return;
      var img = document.createElement('img'); img.src = url; img.alt = ''; img.className = 'fx-room-call-avatar-image';
      img.onerror = function () { img.remove(); };
      avatar.textContent = ''; avatar.appendChild(img);
    });
    return tile;
  }
  function updateTileStream(userId, stream, local) {
    var tile = ensureTile(userId, local);
    var video = tile.querySelector('video'); var audio = tile.querySelector('audio'); var avatar = tile.querySelector('.fx-room-call-avatar');
    if (state.type === 'video' && stream.getVideoTracks().length) {
      video.hidden = false; video.srcObject = stream; if (audio) audio.srcObject = null;
      avatar.hidden = true;
      var playPromise = video.play(); if (playPromise && playPromise.catch) playPromise.catch(function () { setStatus('Tap the screen to allow Room call media playback.'); });
    } else {
      video.hidden = true; video.srcObject = null; avatar.hidden = false;
      if (audio) {
        if (local) { audio.pause(); audio.srcObject = null; }
        else { audio.srcObject = stream; var p = audio.play(); if (p && p.catch) p.catch(function () { setStatus('Tap the screen once to enable Room call audio.'); }); }
      }
    }
  }
  function removeTile(userId) { var tile = $('fx-room-call-tile-' + String(userId).replace(/[^a-z0-9_-]/gi, '')); if (tile) { var video=tile.querySelector('video'),audio=tile.querySelector('audio'); if(video)video.srcObject=null;if(audio)audio.srcObject=null;tile.remove(); } }

  async function sendSignal(recipientId, type, payload) {
    if (!state || !state.id || recipientId === FX.user.id) return;
    var result = await FX.client.from('message_room_call_signals').insert({ call_id: state.id, sender_id: FX.user.id, recipient_id: recipientId, signal_type: type, payload: payload || {} });
    if (result.error) throw result.error;
  }
  async function applyQueuedCandidates(peer) {
    if (!peer || !peer.pc || !peer.pc.remoteDescription) return;
    var pending = peer.pendingCandidates.splice(0);
    for (var i = 0; i < pending.length; i += 1) {
      try { await peer.pc.addIceCandidate(new RTCIceCandidate(pending[i])); } catch (error) { console.warn('[Frnxup Room Call] ICE candidate ignored:', error); }
    }
  }
  function ensurePeer(remoteId) {
    if (state.peers.has(remoteId)) return state.peers.get(remoteId);
    var pc = new RTCPeerConnection({ iceServers: [
      { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
    ], bundlePolicy: 'balanced', rtcpMuxPolicy: 'require' });
    var peer = { pc: pc, pendingCandidates: [], remoteStream: new MediaStream(), offerStarted: false };
    state.peers.set(remoteId, peer);
    if (state.localStream) state.localStream.getTracks().forEach(function (track) { pc.addTrack(track, state.localStream); });
    pc.onicecandidate = function (event) {
      if (event.candidate && state && state.id) sendSignal(remoteId, 'ice_candidate', event.candidate.toJSON ? event.candidate.toJSON() : event.candidate).catch(function (error) { console.warn('[Frnxup Room Call] Candidate send failed:', error); });
    };
    pc.ontrack = function (event) {
      var stream = event.streams && event.streams[0];
      if (stream) peer.remoteStream = stream;
      else if (event.track && peer.remoteStream && !peer.remoteStream.getTracks().some(function (t) { return t.id === event.track.id; })) peer.remoteStream.addTrack(event.track);
      updateTileStream(remoteId, peer.remoteStream, false);
    };
    pc.onconnectionstatechange = function () {
      var status = pc.connectionState;
      var tile = ensureTile(remoteId, false);
      tile.classList.toggle('is-connecting', status === 'connecting' || status === 'new');
      tile.classList.toggle('is-disconnected', status === 'disconnected' || status === 'failed');
      if (status === 'failed') setStatus('A Room member could not connect directly. Check network permissions and retry.');
      else if (status === 'connected') setStatus('Room call connected');
    };
    pc.oniceconnectionstatechange = function () {
      if (pc.iceConnectionState === 'failed') setStatus('Direct connection failed for one member. They can try rejoining the Room call.');
    };
    ensureTile(remoteId, false);
    return peer;
  }
  async function maybeOffer(remoteId, peer) {
    if (!state || !peer || peer.offerStarted || peer.pc.signalingState !== 'stable') return;
    if (String(FX.user.id) > String(remoteId)) return;
    peer.offerStarted = true;
    try {
      var offer = await peer.pc.createOffer();
      if (!state) return;
      await peer.pc.setLocalDescription(offer);
      await sendSignal(remoteId, 'offer', peer.pc.localDescription.toJSON ? peer.pc.localDescription.toJSON() : peer.pc.localDescription);
    } catch (error) { peer.offerStarted = false; console.warn('[Frnxup Room Call] Offer failed:', error); setStatus('Could not connect to a Room member. Please retry.'); }
  }
  async function syncParticipants() {
    if (!state) return;
    var result = await FX.client.from('message_room_call_participants').select('user_id,status,joined_at').eq('call_id', state.id).eq('status', 'joined');
    if (result.error) throw result.error;
    var present = Object.create(null);
    (result.data || []).forEach(function (row) { present[row.user_id] = true; if (row.user_id !== FX.user.id) { var peer = ensurePeer(row.user_id); maybeOffer(row.user_id, peer); } });
    state.peers.forEach(function (peer, userId) {
      if (!present[userId]) { try { peer.pc.close(); } catch (_) {} state.peers.delete(userId); removeTile(userId); }
    });
    var count = (result.data || []).length;
    var subtitle = $('fx-room-call-subtitle'); if (subtitle) subtitle.textContent = count + ' in Room · ' + (state.type === 'video' ? 'Video call' : 'Voice call');
  }
  async function processSignal(signal) {
    if (!state || !signal || seenSignals[signal.id]) return;
    seenSignals[signal.id] = true;
    var peer = ensurePeer(signal.sender_id);
    var pc = peer.pc;
    try {
      if (signal.signal_type === 'offer') {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.payload));
        await applyQueuedCandidates(peer);
        var answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await sendSignal(signal.sender_id, 'answer', pc.localDescription.toJSON ? pc.localDescription.toJSON() : pc.localDescription);
      } else if (signal.signal_type === 'answer') {
        if (!pc.remoteDescription) { await pc.setRemoteDescription(new RTCSessionDescription(signal.payload)); await applyQueuedCandidates(peer); }
      } else if (signal.signal_type === 'ice_candidate') {
        if (pc.remoteDescription) await pc.addIceCandidate(new RTCIceCandidate(signal.payload));
        else peer.pendingCandidates.push(signal.payload);
      } else if (signal.signal_type === 'bye') {
        try { pc.close(); } catch (_) {}
        state.peers.delete(signal.sender_id); removeTile(signal.sender_id);
      }
    } catch (error) { console.warn('[Frnxup Room Call] Signal processing failed:', error); }
    try { await FX.client.from('message_room_call_signals').delete().eq('id', signal.id); } catch (_) {}
  }
  async function pollSignals() {
    if (!state) return;
    var result = await FX.client.from('message_room_call_signals').select('id,call_id,sender_id,recipient_id,signal_type,payload,created_at').eq('call_id', state.id).eq('recipient_id', FX.user.id).order('created_at', { ascending: true }).limit(100);
    if (result.error) { console.warn('[Frnxup Room Call] Signal polling failed:', result.error); return; }
    for (var i = 0; i < (result.data || []).length; i += 1) await processSignal(result.data[i]);
  }
  function updateCallControls() {
    if (!state) return;
    var mute = $('fx-room-call-mute'); var camera = $('fx-room-call-camera');
    if (mute) { mute.setAttribute('aria-pressed', state.muted ? 'true' : 'false'); mute.classList.toggle('is-active', state.muted); mute.textContent = state.muted ? '🔇' : '🎙'; }
    if (camera) { camera.hidden = state.type !== 'video'; camera.setAttribute('aria-pressed', state.cameraOff ? 'true' : 'false'); camera.classList.toggle('is-active', state.cameraOff); camera.textContent = state.cameraOff ? '◻' : '▣'; }
    var endAll = $('fx-room-call-end-all'); if (endAll) endAll.hidden = !(roomCard() && roomCard().dataset.roomManager === 'true');
  }
  function updateDuration() {
    if (!state) return;
    var elapsed = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
    var node = $('fx-room-call-duration'); if (node) node.textContent = String(Math.floor(elapsed / 60)).padStart(2, '0') + ':' + String(elapsed % 60).padStart(2, '0');
  }
  async function enterCall(callId, type, localStream, alreadyJoined) {
    if (state) await endLocal(true);
    var layer = callLayer(); if (!layer) { safeStop(localStream); throw new Error('Room call screen is unavailable. Refresh Frnxup and try again.'); }
    var callLookup = await FX.client.from('message_room_calls').select('id,conversation_id,created_by,call_type,status,created_at').eq('id', callId).single();
    if (callLookup.error) { safeStop(localStream); throw callLookup.error; }
    if (!alreadyJoined) {
      var joined = await FX.client.rpc('frnxup_message_room_call_join', { p_call_id: callId });
      if (joined.error) { safeStop(localStream); throw joined.error; }
    }
    var members;
    try { members = await loadRoomProfiles(roomId()); }
    catch (profileError) { safeStop(localStream); try { await FX.client.rpc('frnxup_message_room_call_leave', { p_call_id: callId }); } catch (_) {} throw profileError; }
    state = { id: callId, roomId: roomId(), type: type || callLookup.data.call_type, ownerId: roomCard().dataset.roomOwner || callLookup.data.created_by, localStream: localStream, peers: new Map(), membersById: members, startedAt: Date.now(), muted: false, cameraOff: false, channel: null, poll: null };
    seenSignals = Object.create(null);
    $('fx-room-call-title').textContent = currentRoomName();
    $('fx-room-call-subtitle').textContent = 'Connecting Room members…';
    layer.hidden = false; document.body.classList.add('fx-room-call-open');
    callGrid().innerHTML = '';
    updateTileStream(FX.user.id, localStream, true);
    updateCallControls(); setStatus('Connecting to Room members…');
    try { await syncParticipants(); } catch (error) { console.warn(error); }
    var channel = FX.client.channel('frnxup-room-call-' + callId + '-' + FX.user.id);
    channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_room_call_signals', filter: 'recipient_id=eq.' + FX.user.id }, function (payload) { if (payload.new && payload.new.call_id === callId) processSignal(payload.new); });
    channel.on('postgres_changes', { event: '*', schema: 'public', table: 'message_room_call_participants', filter: 'call_id=eq.' + callId }, function () { syncParticipants().catch(function () {}); });
    channel.subscribe(function (status) { if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') console.warn('[Frnxup Room Call] Realtime signalling unavailable; polling remains active.'); });
    state.channel = channel;
    state.poll = setInterval(function () { if (!state) return; syncParticipants().catch(function () {}); pollSignals().catch(function () {}); checkCallActive().catch(function () {}); }, 1700);
    pollSignals().catch(function () {});
    clockHandle = setInterval(updateDuration, 1000); updateDuration();
    await refreshActiveCall();
  }
  async function checkCallActive() {
    if (!state) return;
    var result = await FX.client.from('message_room_calls').select('status').eq('id', state.id).maybeSingle();
    if (!result.error && (!result.data || result.data.status !== 'active')) endLocal(false);
  }
  async function startRoomCall(type) {
    if (!isRoom()) return;
    if (state) return toast('You are already in a Room call.');
    var stream = await acquireMedia(type);
    var started = await FX.client.rpc('frnxup_message_room_call_start', { p_conversation_id: roomId(), p_call_type: type });
    if (started.error) { safeStop(stream); throw started.error; }
    await enterCall(started.data, type, stream, true);
    toast(type === 'video' ? 'Room video call started.' : 'Room voice call started.');
  }
  async function joinRoomCall(id) {
    if (state && state.id === id) { callLayer().hidden = false; return; }
    if (state) await endLocal(true);
    var call = await FX.client.from('message_room_calls').select('call_type,status').eq('id', id).single();
    if (call.error) throw call.error;
    if (call.data.status !== 'active') throw new Error('This Room call has already ended.');
    var stream = await acquireMedia(call.data.call_type);
    await enterCall(id, call.data.call_type, stream, false);
    toast('You joined the Room call.');
  }
  async function endLocal(notifyServer) {
    if (!state) { if (callLayer()) callLayer().hidden = true; return; }
    var old = state; state = null;
    if (old.poll) clearInterval(old.poll);
    if (clockHandle) { clearInterval(clockHandle); clockHandle = null; }
    if (old.channel && FX && FX.client) { try { await FX.client.removeChannel(old.channel); } catch (_) {} }
    old.peers.forEach(function (peer) { try { peer.pc.close(); } catch (_) {} });
    safeStop(old.localStream);
    if (old.localStream) old.localStream.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} });
    if (notifyServer && FX && FX.client) { try { await FX.client.rpc('frnxup_message_room_call_leave', { p_call_id: old.id }); } catch (_) {} }
    if (callLayer()) callLayer().hidden = true;
    document.body.classList.remove('fx-room-call-open');
    if (callGrid()) callGrid().innerHTML = '';
    await refreshActiveCall();
  }
  async function leaveCall() { if (!state) return; await endLocal(true); toast('You left the Room call.'); }
  async function endCallForEveryone() {
    if (!state || !(roomCard() && roomCard().dataset.roomManager === 'true')) return;
    if (!window.confirm('End this Room call for everyone?')) return;
    var result = await FX.client.rpc('frnxup_message_room_call_end', { p_call_id: state.id });
    if (result.error) throw result.error;
    await endLocal(false); toast('Room call ended for everyone.');
  }
  async function toggleMute() {
    if (!state) return;
    state.muted = !state.muted;
    state.localStream.getAudioTracks().forEach(function (track) { track.enabled = !state.muted; }); updateCallControls();
  }
  async function toggleCamera() {
    if (!state || state.type !== 'video') return;
    state.cameraOff = !state.cameraOff;
    state.localStream.getVideoTracks().forEach(function (track) { track.enabled = !state.cameraOff; });
    var tile = ensureTile(FX.user.id, true); var avatar = tile.querySelector('.fx-room-call-avatar'); var video = tile.querySelector('video');
    video.hidden = state.cameraOff; avatar.hidden = !state.cameraOff; updateCallControls();
  }
  function bind() {
    document.addEventListener('click', function (event) {
      var voice = event.target.closest('#chat-voice-call'); var video = event.target.closest('#chat-video-call');
      var join = event.target.closest('[data-room-call-join]');
      if (isRoom() && (voice || video)) {
        event.preventDefault(); event.stopImmediatePropagation();
        startRoomCall(video ? 'video' : 'voice').catch(function (error) { toast(error && error.message ? error.message : 'Could not start the Room call.'); });
      } else if (join && isRoom()) {
        event.preventDefault(); event.stopImmediatePropagation(); joinRoomCall(join.dataset.roomCallJoin).catch(function (error) { toast(error && error.message ? error.message : 'Could not join the Room call.'); });
      }
      if (event.target.closest('#fx-room-call-minimize')) { event.preventDefault(); if (callLayer()) callLayer().hidden = true; }
      if (event.target.closest('#fx-room-call-people')) { var n = callGrid() ? callGrid().children.length : 0; toast(n + ' Room call participants are currently connected or connecting.'); }
      if (event.target.closest('#fx-room-call-leave')) leaveCall().catch(function (error) { toast(error.message); });
      if (event.target.closest('#fx-room-call-end-all')) endCallForEveryone().catch(function (error) { toast(error.message); });
      if (event.target.closest('#fx-room-call-mute')) toggleMute();
      if (event.target.closest('#fx-room-call-camera')) toggleCamera();
      if (event.target.closest('#fx-room-call-speaker')) { var button = $('fx-room-call-speaker'); var on = button.getAttribute('aria-pressed') !== 'true'; button.setAttribute('aria-pressed', on ? 'true' : 'false'); button.classList.toggle('is-active', on); if (state) callGrid().querySelectorAll('audio,video').forEach(function (node) { node.volume = on ? 1 : 0.55; }); }
    }, true);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && isRoom()) refreshActiveCall().catch(function () {}); });
    window.addEventListener('beforeunload', function () { if (state) { try { FX.client.rpc('frnxup_message_room_call_leave', { p_call_id: state.id }); } catch (_) {} safeStop(state.localStream); } });
  }

  bind();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { refreshActiveCall().catch(function () {}); });
  setInterval(function () { if (isRoom()) refreshActiveCall().catch(function () {}); }, 4500);
  document.addEventListener('frnxup:room-chat-refresh', function () { refreshActiveCall().catch(function () {}); });
})();
