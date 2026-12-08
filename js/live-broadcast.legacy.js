(function () {
  'use strict';

  var MAX_VIEWERS = 4;
  var CHANNEL_PREFIX = 'frnxup-live:';
  var HEARTBEAT_MS = 30000;
  var HEARTBEAT_GRACE_MS = 120000;
  var state = {
    user: null, profile: null, role: 'host', stream: null, channel: null,
    media: null, peer: null, peers: {}, viewerId: '', heartbeat: null,
    active: false, micOn: true, cameraOn: true, receivedOffer: false,
    joinRetry: null, joinAttempts: 0, chatCount: 0, earlyViewerCandidates: []
  };
  var client = window.FX && window.FX.client;
  var $ = function (id) { return document.getElementById(id); };

  function setFeedback(message, kind) {
    var el = $('fx-live-feedback');
    if (!el) return;
    el.textContent = message || '';
    el.setAttribute('data-kind', kind || 'info');
  }
  function setStatus(message, live) {
    var el = $('fx-live-status');
    if (!el) return;
    el.classList.toggle('is-live', !!live);
    var text = el.querySelector('span');
    if (text) text.textContent = message;
  }
  function profileName() {
    var p = state.profile || {};
    var user = state.user || {};
    var value = String(p.display_name || p.full_name || p.name || p.username || user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name) || user.email && user.email.split('@')[0] || 'Frnxup member').trim().slice(0, 70);
    return value || 'Frnxup member';
  }
  function cleanText(value, limit) {
    return String(value == null ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, limit);
  }
  function setStageVideo(stream, muted) {
    var video = $('fx-live-video');
    var stage = $('fx-live-stage');
    if (!video || !stage) return;
    video.srcObject = stream || null;
    video.muted = !!muted;
    stage.classList.toggle('has-video', !!stream);
    if (stream) {
      var play = video.play();
      if (play && typeof play.catch === 'function') play.catch(function () {
        if ($('fx-live-sound')) $('fx-live-sound').hidden = false;
      });
    }
  }
  function showHostPanel() {
    $('fx-live-setup').hidden = true;
    $('fx-live-viewer-panel').hidden = true;
    $('fx-live-host-panel').hidden = false;
    $('fx-live-media-controls').hidden = false;
    $('fx-live-chat-card').hidden = false;
  }
  function showViewerPanel() {
    $('fx-live-setup').hidden = true;
    $('fx-live-host-panel').hidden = true;
    $('fx-live-viewer-panel').hidden = false;
    $('fx-live-media-controls').hidden = true;
    $('fx-live-chat-card').hidden = false;
  }
  function showSetupPanel() {
    $('fx-live-setup').hidden = false;
    $('fx-live-viewer-panel').hidden = true;
    $('fx-live-host-panel').hidden = true;
    $('fx-live-media-controls').hidden = !state.media;
    $('fx-live-chat-card').hidden = true;
  }
  function sendBroadcast(eventName, payload) {
    if (!state.channel || !state.active) return Promise.resolve(null);
    return state.channel.send({ type: 'broadcast', event: eventName, payload: payload || {} }).catch(function () { return null; });
  }
  function makeChannel(streamId, role) {
    var topic = CHANNEL_PREFIX + streamId;
    var channel = client.channel(topic, { config: { private: true, broadcast: { self: false, ack: true } } });
    channel.on('broadcast', { event: 'viewer_join' }, function (packet) { if (role === 'host') onViewerJoin(packet && packet.payload || {}); });
    channel.on('broadcast', { event: 'viewer_leave' }, function (packet) { if (role === 'host') onViewerLeave(packet && packet.payload || {}); });
    channel.on('broadcast', { event: 'offer' }, function (packet) { if (role === 'viewer') onOffer(packet && packet.payload || {}); });
    channel.on('broadcast', { event: 'answer' }, function (packet) { if (role === 'host') onAnswer(packet && packet.payload || {}); });
    channel.on('broadcast', { event: 'ice_candidate' }, function (packet) { onIceCandidate(packet && packet.payload || {}, role); });
    channel.on('broadcast', { event: 'viewer_error' }, function (packet) {
      var p = packet && packet.payload || {};
      if (role === 'viewer' && p.to === state.viewerId) setFeedback(p.message || 'This live session is full. Please try another broadcast.', 'error');
    });
    channel.on('broadcast', { event: 'viewer_count' }, function (packet) {
      var p = packet && packet.payload || {};
      if (role === 'viewer' && typeof p.count === 'number') updateViewerCount(p.count);
    });
    channel.on('broadcast', { event: 'live_chat' }, function (packet) {
      var p = packet && packet.payload || {};
      if (p.user_id && p.user_id !== state.user.id) appendChat(p.name || 'Frnxup member', p.text || '');
    });
    channel.on('broadcast', { event: 'stream_ended' }, function () {
      if (role === 'viewer') onStreamEnded();
    });
    return channel;
  }
  function updateViewerCount(count) {
    var el = $('fx-live-viewer-count');
    if (el) el.textContent = String(count) + (count === 1 ? ' viewer' : ' viewers');
  }
  function updateHostViewerCount() {
    var count = Object.keys(state.peers).length;
    updateViewerCount(count);
    sendBroadcast('viewer_count', { count: count });
  }
  function rtcConfig() {
    return { iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ] };
  }
  function flushCandidates(entry) {
    if (!entry || !entry.pc || !entry.pc.remoteDescription || !entry.pending || !entry.pending.length) return Promise.resolve();
    var pending = entry.pending.splice(0);
    return pending.reduce(function (chain, candidate) {
      return chain.then(function () { return entry.pc.addIceCandidate(candidate).catch(function () {}); });
    }, Promise.resolve());
  }
  function removePeer(viewerId) {
    var entry = state.peers[viewerId];
    if (!entry) return;
    try { entry.pc.onicecandidate = null; entry.pc.close(); } catch (_) {}
    delete state.peers[viewerId];
    updateHostViewerCount();
  }
  function onViewerJoin(payload) {
    var viewerId = cleanText(payload.viewerId, 80);
    if (!/^[0-9a-f-]{36}$/i.test(viewerId) || !state.active || viewerId === state.user.id || state.peers[viewerId]) return;
    var recent = new Date(Date.now() - HEARTBEAT_GRACE_MS).toISOString();
    client.from('frnxup_live_viewers').select('user_id').eq('stream_id', state.stream.id).eq('user_id', viewerId).gt('last_heartbeat_at', recent).maybeSingle().then(function (membership) {
      if (membership.error || !membership.data || !state.active || state.peers[viewerId]) return;
      if (Object.keys(state.peers).length >= MAX_VIEWERS) {
        sendBroadcast('viewer_error', { to: viewerId, message: 'This broadcast has reached its four-viewer limit. Please try again later.' });
        return;
      }
      if (!window.RTCPeerConnection || !state.media) {
        sendBroadcast('viewer_error', { to: viewerId, message: 'The broadcaster is not ready to receive viewers yet.' });
        return;
      }
      var pc;
      try { pc = new RTCPeerConnection(rtcConfig()); }
      catch (error) { sendBroadcast('viewer_error', { to: viewerId, message: 'Your browser could not create a live connection.' }); return; }
      var entry = { pc: pc, pending: [] };
      state.peers[viewerId] = entry;
      state.media.getTracks().forEach(function (track) { pc.addTrack(track, state.media); });
      pc.onicecandidate = function (event) {
        if (event.candidate) sendBroadcast('ice_candidate', { to: viewerId, from: 'host', candidate: event.candidate });
      };
      pc.onconnectionstatechange = function () {
        if (pc.connectionState === 'failed' || pc.connectionState === 'closed') removePeer(viewerId);
      };
      pc.createOffer().then(function (offer) {
        return pc.setLocalDescription(offer).then(function () {
          return sendBroadcast('offer', { to: viewerId, description: pc.localDescription });
        });
      }).then(function () {
        updateHostViewerCount();
      }).catch(function () {
        removePeer(viewerId);
        sendBroadcast('viewer_error', { to: viewerId, message: 'Could not establish the live video connection. Check your network and try again.' });
      });
    }).catch(function () {});
  }
  function onViewerLeave(payload) {
    var viewerId = cleanText(payload.viewerId, 80);
    if (viewerId) removePeer(viewerId);
  }
  function onAnswer(payload) {
    if (!payload || payload.to !== 'host' || !payload.from || !payload.description) return;
    var entry = state.peers[payload.from];
    if (!entry) return;
    entry.pc.setRemoteDescription(payload.description).then(function () { return flushCandidates(entry); }).catch(function () {});
  }
  function onIceCandidate(payload, role) {
    if (!payload || !payload.candidate) return;
    if (role === 'host') {
      if (payload.to !== 'host' || !payload.from) return;
      var entry = state.peers[payload.from];
      if (!entry) return;
      if (entry.pc.remoteDescription) entry.pc.addIceCandidate(payload.candidate).catch(function () {});
      else entry.pending.push(payload.candidate);
    } else {
      if (payload.to !== state.user.id) return;
      if (!state.peer) { state.earlyViewerCandidates.push(payload.candidate); return; }
      if (state.peer.pc.remoteDescription) state.peer.pc.addIceCandidate(payload.candidate).catch(function () {});
      else state.peer.pending.push(payload.candidate);
    }
  }
  function onOffer(payload) {
    if (!payload || payload.to !== state.viewerId || !payload.description || state.receivedOffer) return;
    state.receivedOffer = true;
    if (state.joinRetry) { clearInterval(state.joinRetry); state.joinRetry = null; }
    var pc;
    try { pc = new RTCPeerConnection(rtcConfig()); }
    catch (_) { setFeedback('Your browser could not create a live connection.', 'error'); return; }
    var entry = { pc: pc, pending: state.earlyViewerCandidates.splice(0) };
    state.peer = entry;
    pc.ontrack = function (event) {
      var stream = event.streams && event.streams[0];
      if (stream) {
        setStatus('Watching live', true);
        setFeedback('You are watching ' + (cleanText(state.stream && state.stream.host_display_name, 70) || 'a Frnxup member') + ' live.', 'success');
        setStageVideo(stream, false);
        $('fx-live-sound').hidden = true;
      }
    };
    pc.onicecandidate = function (event) {
      if (event.candidate) sendBroadcast('ice_candidate', { to: 'host', from: state.user.id, candidate: event.candidate });
    };
    pc.onconnectionstatechange = function () {
      if (pc.connectionState === 'failed') setFeedback('The live connection was interrupted. Check your network and reconnect.', 'error');
    };
    pc.setRemoteDescription(payload.description).then(function () {
      return flushCandidates(entry);
    }).then(function () {
      return pc.createAnswer();
    }).then(function (answer) {
      return pc.setLocalDescription(answer).then(function () {
        return sendBroadcast('answer', { to: 'host', from: state.user.id, description: pc.localDescription });
      });
    }).catch(function () {
      setFeedback('Could not join the live video. Please leave and try again.', 'error');
    });
  }
  function appendChat(name, message) {
    var box = $('fx-live-chat-messages');
    var text = cleanText(message, 280);
    if (!box || !text) return;
    var empty = box.querySelector('.fx-live-chat-empty');
    if (empty) empty.parentNode.removeChild(empty);
    var row = document.createElement('div');
    row.className = 'fx-live-chat-message';
    var author = document.createElement('strong');
    author.textContent = cleanText(name, 70) || 'Frnxup member';
    var body = document.createElement('span');
    body.textContent = text;
    row.appendChild(author);
    row.appendChild(body);
    box.appendChild(row);
    state.chatCount += 1;
    while (box.children.length > 60) box.removeChild(box.firstChild);
    box.scrollTop = box.scrollHeight;
  }
  function startViewerHeartbeat() {
    stopViewerHeartbeat();
    state.viewerHeartbeat = setInterval(function () {
      if (!state.stream || state.role !== 'viewer') return;
      client.from('frnxup_live_viewers').update({ last_heartbeat_at: new Date().toISOString() }).eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () {}).catch(function () {});
    }, HEARTBEAT_MS);
  }
  function stopViewerHeartbeat() {
    if (state.viewerHeartbeat) clearInterval(state.viewerHeartbeat);
    state.viewerHeartbeat = null;
  }
  function startHeartbeat() {
    if (state.heartbeat) clearInterval(state.heartbeat);
    state.heartbeat = setInterval(function () {
      if (!state.stream || !state.active || state.role !== 'host') return;
      client.from('frnxup_live_streams').update({ last_heartbeat_at: new Date().toISOString() }).eq('id', state.stream.id).eq('host_user_id', state.user.id).then(function (result) {
        if (result && result.error) setFeedback('Your live connection is still running, but its status could not be refreshed. Check your connection.', 'error');
      }).catch(function () {});
    }, HEARTBEAT_MS);
  }
  function stopHeartbeat() {
    if (state.heartbeat) clearInterval(state.heartbeat);
    state.heartbeat = null;
  }
  function closeChannel() {
    var channel = state.channel;
    state.channel = null;
    state.active = false;
    if (channel && client) {
      try { client.removeChannel(channel); } catch (_) { try { channel.unsubscribe(); } catch (ignore) {} }
    }
  }
  function stopMedia() {
    if (state.media) state.media.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} });
    state.media = null;
    setStageVideo(null, true);
    $('fx-live-media-controls').hidden = true;
  }
  function clearChat() {
    var box = $('fx-live-chat-messages');
    if (box) box.innerHTML = '<p class="fx-live-chat-empty">Say hello and join the conversation.</p>';
    state.chatCount = 0;
  }
  function onStreamEnded() {
    setStatus('Broadcast ended', false);
    stopViewerHeartbeat();
    if (state.stream && state.user) client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () {}).catch(function () {});
    setFeedback('This live broadcast has ended.', 'info');
    if (state.joinRetry) clearInterval(state.joinRetry);
    if (state.peer && state.peer.pc) { try { state.peer.pc.close(); } catch (_) {} }
    state.peer = null;
    closeChannel();
    setStageVideo(null, true);
    $('fx-live-stage-caption').hidden = true;
    $('fx-live-sound').hidden = true;
    showSetupPanel();
    $('fx-live-viewer-panel').hidden = false;
    $('fx-live-leave').textContent = 'Back to live list';
    refreshStreams();
  }
  function endBroadcast(fromUnload) {
    if (state.role !== 'host' || !state.stream) return Promise.resolve();
    var streamId = state.stream.id;
    var activeChannel = state.channel;
    state.active = false;
    stopHeartbeat();
    var notify = activeChannel ? activeChannel.send({ type: 'broadcast', event: 'stream_ended', payload: { stream_id: streamId } }).catch(function () {}) : Promise.resolve();
    var clearViewers = client.from('frnxup_live_viewers').delete().eq('stream_id', streamId).then(function () {}).catch(function () {});
    var update = client.from('frnxup_live_streams').update({ status: 'ended', ended_at: new Date().toISOString(), last_heartbeat_at: new Date().toISOString() }).eq('id', streamId).eq('host_user_id', state.user.id).then(function (result) { if (result && result.error) throw result.error; return result; });
    return notify.then(function () { return Promise.all([update, clearViewers]); }).then(function () {
      Object.keys(state.peers).forEach(removePeer);
      closeChannel();
      stopMedia();
      state.stream = null;
      setStatus('Not broadcasting', false);
      $('fx-live-stage-caption').hidden = true;
      $('fx-live-sound').hidden = true;
      if (!fromUnload) {
        showSetupPanel();
        $('fx-live-start').disabled = true;
        $('fx-live-enable').disabled = false;
        setFeedback('Your live broadcast has ended.', 'success');
        refreshStreams();
      }
    }).catch(function () {
      if (!fromUnload) setFeedback('The broadcast ended on this device, but Frnxup could not update its status. It will disappear after its connection heartbeat expires.', 'error');
      Object.keys(state.peers).forEach(removePeer);
      closeChannel();
      stopMedia();
      state.stream = null;
      setStatus('Not broadcasting', false);
    });
  }
  function leaveViewer() {
    if (state.joinRetry) { clearInterval(state.joinRetry); state.joinRetry = null; }
    if (state.channel && state.active) sendBroadcast('viewer_leave', { viewerId: state.user.id });
    stopViewerHeartbeat();
    if (state.stream && state.user) client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () {}).catch(function () {});
    if (state.peer && state.peer.pc) { try { state.peer.pc.close(); } catch (_) {} }
    state.peer = null;
    closeChannel();
    setStageVideo(null, true);
    $('fx-live-sound').hidden = true;
    state.stream = null;
    state.receivedOffer = false;
    state.earlyViewerCandidates = [];
    $('fx-live-stage-caption').hidden = true;
    setStatus('Not watching', false);
    showSetupPanel();
    clearChat();
    refreshStreams();
  }
  function subscribeHost() {
    return new Promise(function (resolve, reject) {
      state.channel = makeChannel(state.stream.id, 'host');
      var finished = false;
      state.channel.subscribe(function (status) {
        if (status === 'SUBSCRIBED' && !finished) {
          finished = true;
          state.active = true;
          state.role = 'host';
          showHostPanel();
          setStatus('You are live', true);
          var title = cleanText(state.stream.title, 100);
          $('fx-live-stage-caption').textContent = title;
          $('fx-live-stage-caption').hidden = !title;
          updateHostViewerCount();
          startHeartbeat();
          setFeedback('You are now live on Frnxup. Share the page link with your viewers.', 'success');
          refreshStreams();
          resolve();
        } else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') && !finished) {
          finished = true;
          reject(new Error('Frnxup could not open a secure live channel. Apply the Live migration SQL and try again.'));
        }
      });
    });
  }
  function startBroadcast() {
    if (!state.media) { setFeedback('Enable your camera and microphone first.', 'error'); return; }
    var title = cleanText($('fx-live-title').value, 100) || 'Live on Frnxup';
    $('fx-live-start').disabled = true;
    $('fx-live-enable').disabled = true;
    setFeedback('Starting your live broadcast…');
    client.from('frnxup_live_streams').insert({
      host_user_id: state.user.id,
      host_display_name: profileName(),
      title: title,
      status: 'live',
      last_heartbeat_at: new Date().toISOString()
    }).select('*').single().then(function (result) {
      if (result.error) throw result.error;
      state.stream = result.data;
      return subscribeHost();
    }).then(function () {
      var url = new URL('/Live/index.html?watch=' + encodeURIComponent(state.stream.id), location.origin).toString();
      if (navigator.share) {
        // Sharing is offered through a separate button below where supported.
        $('fx-live-stage-caption').setAttribute('data-share-url', url);
      }
    }).catch(function (error) {
      if (state.stream) client.from('frnxup_live_streams').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', state.stream.id).then(function () {});
      closeChannel();
      state.stream = null;
      $('fx-live-start').disabled = false;
      $('fx-live-enable').disabled = false;
      setFeedback(error && error.message ? error.message : 'Could not start your broadcast. Please try again.', 'error');
    });
  }
  function enableMedia() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setFeedback('Camera access requires a secure browser connection. Open Frnxup in Chrome and allow camera permissions.', 'error');
      return;
    }
    $('fx-live-enable').disabled = true;
    setFeedback('Requesting camera and microphone permission…');
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 20, max: 24 } },
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    }).then(function (stream) {
      state.media = stream;
      state.micOn = true;
      state.cameraOn = true;
      setStageVideo(stream, true);
      $('fx-live-media-controls').hidden = false;
      $('fx-live-start').disabled = false;
      $('fx-live-mic').classList.remove('is-off');
      $('fx-live-mic').setAttribute('aria-pressed', 'true');
      $('fx-live-mic').querySelector('b').textContent = 'Mute mic';
      $('fx-live-camera').classList.remove('is-off');
      $('fx-live-camera').setAttribute('aria-pressed', 'true');
      $('fx-live-camera').querySelector('b').textContent = 'Turn camera off';
      setFeedback('Camera ready. Check your preview, then select Go Live.', 'success');
    }).catch(function (error) {
      $('fx-live-enable').disabled = false;
      var reason = error && error.name === 'NotAllowedError' ? 'Camera or microphone permission was denied. Allow access in your browser settings and try again.' : 'Frnxup could not access your camera or microphone. Check that another app is not using them.';
      setFeedback(reason, 'error');
    });
  }
  function watchBroadcast(streamId) {
    state.role = 'viewer';
    state.viewerId = state.user.id;
    $('fx-live-viewer-panel').hidden = false;
    $('fx-live-setup').hidden = true;
    $('fx-live-host-panel').hidden = true;
    $('fx-live-watch-title').textContent = 'Connecting to live broadcast…';
    $('fx-live-watch-host').textContent = '';
    setStatus('Connecting', false);
    setFeedback('Opening the live video…');
    var cutoff = new Date(Date.now() - HEARTBEAT_GRACE_MS).toISOString();
    client.from('frnxup_live_streams').select('*').eq('id', streamId).eq('status', 'live').gt('last_heartbeat_at', cutoff).maybeSingle().then(function (result) {
      if (result.error || !result.data) throw new Error('This live broadcast is no longer available. Refresh the live list to find another one.');
      state.stream = result.data;
      $('fx-live-watch-title').textContent = cleanText(state.stream.title, 100) || 'Live on Frnxup';
      $('fx-live-watch-host').textContent = 'Hosted by ' + (cleanText(state.stream.host_display_name, 70) || 'Frnxup member');
      $('fx-live-stage-caption').textContent = $('fx-live-watch-title').textContent;
      $('fx-live-stage-caption').hidden = false;
      clearChat();
      showViewerPanel();
      return client.from('frnxup_live_viewers').upsert({ stream_id: state.stream.id, user_id: state.user.id, last_heartbeat_at: new Date().toISOString() }, { onConflict: 'stream_id,user_id' }).then(function (joinResult) {
        if (joinResult.error) throw new Error('You could not join this live session. Please refresh and try again.');
        return new Promise(function (resolve, reject) {
        state.channel = makeChannel(streamId, 'viewer');
        var finished = false;
        state.channel.subscribe(function (status) {
          if (status === 'SUBSCRIBED' && !finished) {
            finished = true;
            state.active = true;
            startViewerHeartbeat();
            setStatus('Waiting for host', true);
            setFeedback('Connecting to the broadcaster. This can take a few seconds.');
            sendBroadcast('viewer_join', { viewerId: state.user.id });
            state.joinAttempts = 1;
            state.joinRetry = setInterval(function () {
              if (state.receivedOffer || !state.active || state.joinAttempts >= 6) {
                clearInterval(state.joinRetry);
                state.joinRetry = null;
                if (!state.receivedOffer && state.active) setFeedback('The host is not responding yet. Try leaving and reconnecting.', 'error');
                return;
              }
              state.joinAttempts += 1;
              sendBroadcast('viewer_join', { viewerId: state.user.id });
            }, 2200);
            resolve();
          } else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') && !finished) {
            finished = true;
            reject(new Error('Could not connect to this live channel. The host may have ended the broadcast.'));
          }
        });
        });
      });
    }).catch(function (error) {
      stopViewerHeartbeat();
      if (state.stream) client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () {}).catch(function () {});
      setFeedback(error && error.message ? error.message : 'This live broadcast is not available.', 'error');
      $('fx-live-watch-title').textContent = 'Live broadcast unavailable';
      $('fx-live-leave').textContent = 'Back to live list';
      $('fx-live-viewer-panel').hidden = false;
    });
  }
  function renderStreams(rows) {
    var host = $('fx-live-list');
    if (!host) return;
    host.innerHTML = '';
    if (!rows || !rows.length) {
      var empty = document.createElement('div');
      empty.className = 'fx-live-list-empty';
      empty.textContent = 'No one is live right now. Start a broadcast and be the first to go live.';
      host.appendChild(empty);
      return;
    }
    rows.forEach(function (row) {
      if (state.stream && row.id === state.stream.id) return;
      var card = document.createElement('article');
      card.className = 'fx-live-stream-card';
      var avatar = document.createElement('div');
      avatar.className = 'fx-live-stream-avatar';
      avatar.textContent = (cleanText(row.host_display_name, 1) || 'F').toUpperCase();
      var copy = document.createElement('div');
      copy.className = 'fx-live-stream-copy';
      var title = document.createElement('strong');
      title.textContent = cleanText(row.title, 100) || 'Live on Frnxup';
      var sub = document.createElement('span');
      sub.textContent = 'LIVE · ' + (cleanText(row.host_display_name, 70) || 'Frnxup member');
      copy.appendChild(title);
      copy.appendChild(sub);
      var watch = document.createElement('button');
      watch.type = 'button';
      watch.className = 'fx-live-stream-watch';
      watch.textContent = 'Watch live';
      watch.setAttribute('data-watch-id', row.id);
      card.appendChild(avatar);
      card.appendChild(copy);
      card.appendChild(watch);
      host.appendChild(card);
    });
    if (!host.children.length) {
      var mine = document.createElement('div');
      mine.className = 'fx-live-list-empty';
      mine.textContent = state.role === 'viewer' ? 'You are already watching a live session. Other broadcasts will appear here.' : 'Your broadcast is live. Other live sessions will appear here.';
      host.appendChild(mine);
    }
  }
  function refreshStreams() {
    var host = $('fx-live-list');
    if (host && !host.children.length) host.setAttribute('aria-busy', 'true');
    if (!client) return;
    var cutoff = new Date(Date.now() - HEARTBEAT_GRACE_MS).toISOString();
    client.from('frnxup_live_streams').select('id,host_user_id,host_display_name,title,created_at,last_heartbeat_at').eq('status', 'live').gt('last_heartbeat_at', cutoff).order('created_at', { ascending: false }).limit(20).then(function (result) {
      if (host) host.setAttribute('aria-busy', 'false');
      if (result.error) {
        if (host) host.innerHTML = '<div class="fx-live-list-empty">Live broadcasting needs its Supabase setup. Apply the Frnxup Live SQL migration, then refresh this page.</div>';
        return;
      }
      renderStreams(result.data || []);
    }).catch(function () {
      if (host) { host.setAttribute('aria-busy', 'false'); host.innerHTML = '<div class="fx-live-list-empty">Could not load live broadcasts. Check your connection and refresh.</div>'; }
    });
  }
  function sendChat(event) {
    event.preventDefault();
    var input = $('fx-live-chat-input');
    var text = cleanText(input && input.value, 280);
    if (!text || !state.active) return;
    var name = profileName();
    appendChat(name, text);
    sendBroadcast('live_chat', { user_id: state.user.id, name: name, text: text, sent_at: new Date().toISOString() });
    input.value = '';
  }
  function shareLive() {
    if (!state.stream) return;
    var url = new URL('/Live/index.html?watch=' + encodeURIComponent(state.stream.id), location.origin).toString();
    if (navigator.share) {
      navigator.share({ title: cleanText(state.stream.title, 100) || 'Frnxup Live', text: 'Join my live broadcast on Frnxup.', url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { setFeedback('Live link copied. Share it with your community.', 'success'); }).catch(function () { window.prompt('Copy your live link', url); });
    } else window.prompt('Copy your live link', url);
  }
  function toggleMic() {
    if (!state.media) return;
    state.micOn = !state.micOn;
    state.media.getAudioTracks().forEach(function (track) { track.enabled = state.micOn; });
    var btn = $('fx-live-mic');
    btn.classList.toggle('is-off', !state.micOn);
    btn.setAttribute('aria-pressed', state.micOn ? 'true' : 'false');
    btn.querySelector('b').textContent = state.micOn ? 'Mute mic' : 'Unmute mic';
  }
  function toggleCamera() {
    if (!state.media) return;
    state.cameraOn = !state.cameraOn;
    state.media.getVideoTracks().forEach(function (track) { track.enabled = state.cameraOn; });
    var btn = $('fx-live-camera');
    btn.classList.toggle('is-off', !state.cameraOn);
    btn.setAttribute('aria-pressed', state.cameraOn ? 'true' : 'false');
    btn.querySelector('b').textContent = state.cameraOn ? 'Turn camera off' : 'Turn camera on';
  }
  function onStreamCardClick(event) {
    var button = event.target.closest ? event.target.closest('[data-watch-id]') : null;
    if (!button) return;
    var id = button.getAttribute('data-watch-id');
    if (id) {
      var next = new URL('/Live/index.html?watch=' + encodeURIComponent(id), location.origin);
      location.href = next.toString();
    }
  }
  function onUnload() {
    if (state.role === 'host' && state.stream && state.active) {
      try { if (state.channel) state.channel.send({ type: 'broadcast', event: 'stream_ended', payload: { stream_id: state.stream.id } }); } catch (_) {}
      try { client.from('frnxup_live_streams').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', state.stream.id).eq('host_user_id', state.user.id).then(function () {}).catch(function () {}); } catch (_) {}
      stopHeartbeat();
      try { client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).then(function () {}).catch(function () {}); } catch (_) {}
      Object.keys(state.peers).forEach(function (id) { try { state.peers[id].pc.close(); } catch (_) {} });
    } else if (state.role === 'viewer') {
      try { if (state.channel && state.active) state.channel.send({ type: 'broadcast', event: 'viewer_leave', payload: { viewerId: state.user.id } }); } catch (_) {}
      try { if (state.stream) client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () {}).catch(function () {}); } catch (_) {}
      stopViewerHeartbeat();
      if (state.peer && state.peer.pc) { try { state.peer.pc.close(); } catch (_) {} }
    }
    if (state.media) state.media.getTracks().forEach(function (track) { try { track.stop(); } catch (_) {} });
  }
  function bindEvents() {
    $('fx-live-enable').addEventListener('click', enableMedia);
    $('fx-live-start').addEventListener('click', startBroadcast);
    $('fx-live-end').addEventListener('click', function () { endBroadcast(false); });
    $('fx-live-share').addEventListener('click', shareLive);
    $('fx-live-mic').addEventListener('click', toggleMic);
    $('fx-live-camera').addEventListener('click', toggleCamera);
    $('fx-live-leave').addEventListener('click', leaveViewer);
    $('fx-live-refresh').addEventListener('click', refreshStreams);
    $('fx-live-list').addEventListener('click', onStreamCardClick);
    $('fx-live-chat-form').addEventListener('submit', sendChat);
    $('fx-live-sound').addEventListener('click', function () {
      var video = $('fx-live-video');
      if (video) { video.muted = false; video.play().then(function () { $('fx-live-sound').hidden = true; }).catch(function () { setFeedback('Tap the video to allow playback audio.', 'info'); }); }
    });
    window.addEventListener('pagehide', onUnload);
  }
  function init() {
    if (!client || !window.FX) {
      setFeedback('Frnxup could not connect to its account service. Please refresh the page.', 'error');
      return;
    }
    window.FX.loadUser().then(function (user) {
      if (!user) { setFeedback('Please sign in to use Frnxup Live.', 'error'); return; }
      state.user = user;
      return window.FX.loadProfile().then(function (profile) {
        state.profile = profile || window.FX.profile || {};
        refreshStreams();
        if (!window.__FRNXUP_LIVE_REFRESH_TIMER) window.__FRNXUP_LIVE_REFRESH_TIMER = setInterval(refreshStreams, 30000);
        var params = new URLSearchParams(location.search);
        var watchId = params.get('watch');
        var start = params.get('start') === '1';
        if (watchId) watchBroadcast(watchId);
        else if (start) {
          $('fx-live-title').focus();
          setFeedback('Set a title and enable your camera when you are ready to go live.');
        }
      });
    }).catch(function () { setFeedback('Frnxup Live could not load your account. Refresh and try again.', 'error'); });
  }
  document.addEventListener('DOMContentLoaded', function () {
    bindEvents();
    init();
  });
})();
