(() => {
  const $ = FX.qs;
  const cid = new URLSearchParams(location.search).get('id');
  const showArchivedConversations = new URLSearchParams(location.search).get('view') === 'archive';
  let selectedFriends = [];
  let selectedNames = new Map();
  let friendSearchOffset = 0;
  let friendSearchQuery = '';
  let friendSearchSequence = 0;
  let chatKind = 'dm';
  let replyTo = null;
  let realtimeChannel = null;
  let peerReceiptUserIds = [];
  let isGroupChat = false;
  let isRoomChat = false;
  let isRoomOwner = false;
  let isRoomManager = false;
  let currentPeerId = '';
  let currentPeerName = '';
  let currentPeerAvatarUrl = '';
  let chatMembers = [];
  let messageSchemaEnhanced = true;
  let draftPreviewTimer = null;
  let draftPreviewsHidden = false;
  let attachmentPreviewUrl = null;
  let activeMentionRange = null;
  let mentionActiveIndex = 0;
  const linkPreviewInflight = new Map();
  const LINK_PREVIEW_CACHE_KEY = 'frnxup:message-link-previews:v1';
  const LINK_PREVIEW_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
  let messageTouchState = null;
  let messageLongPressTimer = null;
  let lastMessageMenuOpenedAt = 0;
  let callHistoryRows = [];
  let callHistorySignature = '';
  let callHistoryPollTimer = null;
  let callHistoryDurationTimer = null;
  let callRecordLayer = null;
  let callRecordDetail = null;
  let mediaShareLayer = null;
  let mediaShareContext = null;
  let mediaShareBusy = false;

  function messageTextFromBubble(bubble) {
    const body = bubble?.querySelector('.message-body');
    const content = body?.querySelector('.fx-message-expand-content') || body;
    return (content?.innerText || content?.textContent || '').trim();
  }

  function openReplyForMessage(bubble) {
    if (!bubble?.dataset.messageId) return;
    replyTo = bubble.dataset.messageId;
    const author = bubble.dataset.messageAuthor || 'member';
    const text = messageTextFromBubble(bubble);
    const context = $('#reply-context');
    if (context) {
      const preview = text ? `“${text.replace(/\s+/g, ' ').slice(0, 96)}${text.length > 96 ? '…' : ''}”` : 'Attachment';
      context.textContent = `Replying to ${author}: ${preview}  ×`;
      context.classList.add('is-visible');
      context.setAttribute('role', 'button');
      context.setAttribute('aria-label', 'Cancel reply');
      context.onclick = () => {
        replyTo = null;
        context.textContent = '';
        context.classList.remove('is-visible');
        context.removeAttribute('role');
        context.removeAttribute('aria-label');
        context.onclick = null;
      };
    }
    const input = $('#message-input');
    if (input) {
      input.focus({ preventScroll: true });
      input.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function closeMessageActionSheet() {
    const sheet = document.querySelector('.fx-message-actions-overlay');
    if (sheet) sheet.remove();
    document.body.classList.remove('fx-message-actions-open');
  }

  function openMessageActionSheet(bubble) {
    if (!bubble || bubble.classList.contains('fx-message-card-bubble') || bubble.dataset.messageDeleted === 'true') return;
    closeMessageActionSheet();
    const isMine = bubble.dataset.messageMine === 'true';
    const author = bubble.dataset.messageAuthor || 'Message';
    const text = messageTextFromBubble(bubble) || 'Shared attachment';
    const actions = [
      ['copy', '▣', 'Copy'],
      ['select', 'I', 'Select text'],
      ['forward', '↗', 'Forward'],
      ['reply', '↶', 'Reply'],
      ...(isMine ? [] : [['report', '⚑', 'Report']]),
      ['delete-me', '▤', 'Delete for me'],
      ...(isMine ? [['delete-everyone', '▤', 'Delete for everyone']] : [])
    ];
    const overlay = document.createElement('div');
    overlay.className = 'fx-message-actions-overlay';
    overlay.innerHTML = `
      <section class="fx-message-actions-sheet" role="dialog" aria-modal="true" aria-label="Message actions">
        <span class="fx-message-actions-handle" aria-hidden="true"></span>
        <div class="fx-message-actions-summary"><b>${FX.esc(author)}</b><small>${FX.esc(text.replace(/\s+/g, ' ').slice(0, 110))}${text.length > 110 ? '…' : ''}</small></div>
        <div class="fx-message-actions-list">${actions.map(([action, icon, label]) => `<button type="button" class="fx-message-action" data-message-action="${action}"><span class="fx-message-action-icon${action.startsWith('delete') ? ' is-delete' : ''}" aria-hidden="true">${icon}</span><span>${label}</span></button>`).join('')}</div>
      </section>`;
    document.body.appendChild(overlay);
    document.body.classList.add('fx-message-actions-open');
    lastMessageMenuOpenedAt = Date.now();
    overlay.addEventListener('click', async event => {
      if (event.target === overlay) { closeMessageActionSheet(); return; }
      const button = event.target.closest('[data-message-action]');
      if (!button) return;
      const action = button.dataset.messageAction;
      closeMessageActionSheet();
      try {
        const bodyText = messageTextFromBubble(bubble);
        if (action === 'copy') {
          if (!bodyText) { FX.toast('There is no text to copy.'); return; }
          try {
            await navigator.clipboard.writeText(bodyText);
          } catch (_) {
            const helper = document.createElement('textarea');
            helper.value = bodyText;
            helper.style.position = 'fixed'; helper.style.opacity = '0';
            document.body.appendChild(helper); helper.select();
            document.execCommand('copy'); helper.remove();
          }
          FX.toast('Message copied.');
        } else if (action === 'select') {
          const body = bubble.querySelector('.message-body');
          if (!body) { FX.toast('There is no text to select.'); return; }
          const range = document.createRange();
          range.selectNodeContents(body);
          const selection = window.getSelection();
          selection.removeAllRanges(); selection.addRange(range);
        } else if (action === 'reply') {
          openReplyForMessage(bubble);
        } else if (action === 'report') {
          const reason = await window.FrnxupPrompts.prompt('Tell Frnxup why you are reporting this message.');
          if (!reason || reason.trim().length < 3) return;
          const { error } = await FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'message', target_id: bubble.dataset.messageId, reason: reason.trim() });
          if (error) throw error;
          FX.toast('Message reported. Frnxup will review it.');
        } else if (action === 'delete-me') {
          if (!await window.FrnxupPrompts.confirm('Hide this message from your chat?')) return;
          const key = `frnxup:hidden-messages:v1:${FX.user.id}:${cid}`;
          const { error: hideError } = await FX.client.from('message_hidden_for').insert({ message_id: bubble.dataset.messageId, user_id: FX.user.id });
          if (hideError && hideError.code !== '23505') {
            let hidden = [];
            try { hidden = JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) { hidden = []; }
            if (!hidden.includes(bubble.dataset.messageId)) hidden.push(bubble.dataset.messageId);
            localStorage.setItem(key, JSON.stringify(hidden));
          }
          await loadMessages(true);
          FX.toast('Message deleted for you.');
        } else if (action === 'delete-everyone') {
          if (bubble.dataset.messageMine !== 'true') return;
          if (!await window.FrnxupPrompts.confirm('Delete this message for everyone in the conversation?')) return;
          const { error } = await FX.client.from('messages').update({ body: 'This message was deleted', media_path: null, media_type: null, deleted_at: new Date().toISOString() }).eq('id', bubble.dataset.messageId).eq('sender_id', FX.user.id);
          if (error) throw error;
          loadMessages(true);
          FX.toast('Message deleted for everyone.');
        } else if (action === 'forward') {
          if (!bodyText) { FX.toast('Only text messages can be forwarded right now.'); return; }
          const username = await window.FrnxupPrompts.prompt('Enter the username of the Frnxup friend you want to forward this message to.');
          if (!username) return;
          const { data: profile, error: profileError } = await FX.client.from('profiles').select('id,username,display_name').ilike('username', username.replace(/^@/, '').trim()).maybeSingle();
          if (profileError || !profile) throw new Error('That Frnxup member could not be found.');
          if (profile.id === FX.user.id) throw new Error('You cannot forward a message to yourself.');
          let targetConversationId = null;
          const { data: mine, error: mineError } = await FX.client.from('conversation_members').select('conversation_id').eq('user_id', FX.user.id);
          if (mineError) throw mineError;
          const myIds = (mine || []).map(row => row.conversation_id);
          if (myIds.length) {
            const { data: theirs, error: theirsError } = await FX.client.from('conversation_members').select('conversation_id').eq('user_id', profile.id).in('conversation_id', myIds);
            if (theirsError) throw theirsError;
            const commonIds = (theirs || []).map(row => row.conversation_id);
            if (commonIds.length) {
              const { data: conversations, error: conversationsError } = await FX.client.from('conversations').select('id,kind').in('id', commonIds).eq('kind', 'dm').limit(1);
              if (conversationsError) throw conversationsError;
              targetConversationId = conversations?.[0]?.id || null;
            }
          }
          if (!targetConversationId) {
            const { data: createdId, error: createError } = await FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: [profile.id] });
            if (createError) throw createError;
            targetConversationId = createdId;
          }
          const { error: forwardError } = await FX.client.from('messages').insert({ conversation_id: targetConversationId, sender_id: FX.user.id, body: `Forwarded message:\n${bodyText}`, media_path: null, media_type: null, reply_to: null });
          if (forwardError) throw forwardError;
          FX.toast(`Message forwarded to ${profile.display_name || profile.username}.`);
        }
      } catch (error) { FX.toast(error.message || 'This message action could not be completed.'); }
    });
  }

  function setupMessageGestures(host) {
    if (!host || host.dataset.messageGesturesReady === 'true') return;
    host.dataset.messageGesturesReady = 'true';
    const clearPressTimer = () => { if (messageLongPressTimer) clearTimeout(messageLongPressTimer); messageLongPressTimer = null; };
    host.addEventListener('touchstart', event => {
      const bubble = event.target.closest('.message-bubble');
      if (!bubble || event.target.closest('a,button,input,video,audio')) return;
      const touch = event.changedTouches[0];
      messageTouchState = { bubble, x: touch.clientX, y: touch.clientY, moved: false, longPressed: false };
      clearPressTimer();
      messageLongPressTimer = setTimeout(() => {
        if (messageTouchState && !messageTouchState.moved) {
          messageTouchState.longPressed = true;
          openMessageActionSheet(bubble);
        }
      }, 540);
    }, { passive: true });
    host.addEventListener('touchmove', event => {
      if (!messageTouchState || messageTouchState.longPressed) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - messageTouchState.x;
      const dy = touch.clientY - messageTouchState.y;
      if (Math.abs(dx) > 9 || Math.abs(dy) > 9) {
        messageTouchState.moved = true;
        clearPressTimer();
      }
      if (dx > 10 && Math.abs(dx) > Math.abs(dy)) {
        messageTouchState.bubble.style.transform = `translateX(${Math.min(dx, 76)}px)`;
        messageTouchState.bubble.classList.add('is-swipe-replying');
      }
    }, { passive: true });
    host.addEventListener('touchend', event => {
      if (!messageTouchState) return;
      clearPressTimer();
      const touch = event.changedTouches[0];
      const dx = touch.clientX - messageTouchState.x;
      const dy = touch.clientY - messageTouchState.y;
      const bubble = messageTouchState.bubble;
      const wasLongPressed = messageTouchState.longPressed;
      bubble.style.transform = '';
      bubble.classList.remove('is-swipe-replying');
      messageTouchState = null;
      if (!wasLongPressed && dx > 64 && Math.abs(dx) > Math.abs(dy) * 1.2) openReplyForMessage(bubble);
    }, { passive: true });
    host.addEventListener('touchcancel', () => {
      clearPressTimer();
      if (messageTouchState?.bubble) { messageTouchState.bubble.style.transform = ''; messageTouchState.bubble.classList.remove('is-swipe-replying'); }
      messageTouchState = null;
    }, { passive: true });
    host.addEventListener('contextmenu', event => {
      const bubble = event.target.closest('.message-bubble');
      if (!bubble) return;
      event.preventDefault();
      if (Date.now() - lastMessageMenuOpenedAt > 450) openMessageActionSheet(bubble);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMessageActionSheet();
    });
  }
  let activeCall = null;
  let incomingCall = null;
  let callsInboxChannel = null;
  let isStartingCall = false;
  let isAcceptingCall = false;
  let callAudioContext = null;
  let callRingtoneTimer = null;
  let callToneNodes = [];
  let callCameraSwitching = false;
  // Free direct WebRTC is the default for Frnxup calls. A TURN relay is not
  // requested and is never a prerequisite for starting or accepting a call.
  const DEFAULT_CALL_STUN_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' }
  ];
  let rtcIceServerState = { iceServers: DEFAULT_CALL_STUN_SERVERS, source: 'free direct STUN', loadedAt: 0 };
  let rtcIceServerPromise = null;

  function callElement(id) { return document.getElementById(id); }
  function syncCallLocalPreviewFacing(call) {
    const localVideo = callElement('fx-call-local-video');
    if (!localVideo) return;
    const manager = window.FXCameraManager;
    const track = call?.localStream?.getVideoTracks?.().find(item => item.readyState !== 'ended');
    const facing = manager?.getFacing(track, call?.facingMode || 'user') || call?.facingMode || 'user';
    if (call && call.type === 'video') {
      call.facingMode = facing;
      manager?.setLocalPreviewFacing?.(localVideo, facing, { mirrorFront: true });
    } else {
      manager?.clearLocalPreviewFacing?.(localVideo);
    }
  }
  function normalizeIceServers(servers) {
    if (!Array.isArray(servers)) return [];
    return servers.filter(server => {
      if (!server || !(typeof server.urls === 'string' || Array.isArray(server.urls))) return false;
      const urls = Array.isArray(server.urls) ? server.urls : [server.urls];
      // Use only no-cost STUN entries from public config; no TURN credential
      // endpoint, paid key, or external relay service is needed for this path.
      return urls.some(url => /^stun:/i.test(String(url || '')));
    });
  }
  async function prepareRtcConfiguration(force = false) {
    if (!force && rtcIceServerState.loadedAt && Date.now() - rtcIceServerState.loadedAt < 240000) return rtcIceServerState;
    if (rtcIceServerPromise) return rtcIceServerPromise;
    rtcIceServerPromise = Promise.resolve().then(() => {
      const configuredStunServers = normalizeIceServers(window.FRNXUP_CONFIG?.RTC_ICE_SERVERS);
      const combined = [...DEFAULT_CALL_STUN_SERVERS, ...configuredStunServers];
      const seen = new Set();
      const iceServers = combined.filter(server => {
        const key = JSON.stringify(server.urls);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      rtcIceServerState = { iceServers, source: 'free direct STUN', loadedAt: Date.now() };
      console.info('[Frnxup call] Free direct ICE configuration ready. No paid TURN key is required.');
      return rtcIceServerState;
    }).finally(() => { rtcIceServerPromise = null; });
    return rtcIceServerPromise;
  }
  function rtcConfiguration() {
    const state = rtcIceServerState || {};
    return {
      iceServers: Array.isArray(state.iceServers) && state.iceServers.length ? state.iceServers : DEFAULT_CALL_STUN_SERVERS,
      iceTransportPolicy: 'all',
      iceCandidatePoolSize: 4
    };
  }
  function callIceFailureMessage() {
    return 'A direct connection could not be established on this network. Frnxup tried its free connection path. Please retry on both devices or try another network. No paid TURN key is required.';
  }
  function getCallAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!callAudioContext) callAudioContext = new AudioContextClass();
    if (callAudioContext.state === 'suspended') callAudioContext.resume().catch(() => {});
    return callAudioContext;
  }
  function unlockCallAudio() {
    const context = getCallAudioContext();
    if (context && context.state === 'suspended') context.resume().catch(() => {});
  }
  function stopCallRingtone() {
    if (callRingtoneTimer) clearInterval(callRingtoneTimer);
    callRingtoneTimer = null;
  }
  function playCallToneSequence(frequencies, duration = 0.18, gap = 0.08) {
    const context = getCallAudioContext();
    if (!context) return;
    const schedule = () => {
      const start = context.currentTime + 0.025;
      frequencies.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const at = start + index * (duration + gap);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, at);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.12, at + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(at);
        oscillator.stop(at + duration + 0.02);
        callToneNodes.push(oscillator);
        oscillator.onended = () => { callToneNodes = callToneNodes.filter(node => node !== oscillator); };
      });
    };
    if (context.state === 'suspended') context.resume().then(schedule).catch(() => {});
    else schedule();
  }
  function startCallRingtone() {
    stopCallRingtone();
    playCallToneSequence([440, 480], 0.34, 0.09);
    callRingtoneTimer = setInterval(() => playCallToneSequence([440, 480], 0.34, 0.09), 2500);
  }
  function playCallCue(kind) {
    stopCallRingtone();
    if (kind === 'connected') playCallToneSequence([523.25, 659.25], 0.16, 0.07);
    else if (kind === 'disconnected') playCallToneSequence([493.88, 392, 311.13], 0.19, 0.08);
  }

  function callInitials(name) {
    return String(name || 'Frnxup member').trim().split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase() || 'F';
  }
  function setCallStatus(message) {
    const status = callElement('fx-call-status');
    if (status) status.textContent = message;
    const returnButton = callElement('fx-call-return');
    if (returnButton && activeCall) returnButton.textContent = `Return to ${activeCall.peerName || 'call'}`;
  }
  function waitForRealtime(channel, timeoutMs = 8000) {
    return new Promise(resolve => {
      let settled = false;
      const timer = setTimeout(() => finish(false), timeoutMs);
      function finish(ready) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ready);
      }
      channel.subscribe(status => {
        if (status === 'SUBSCRIBED') finish(true);
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') finish(false);
      });
    });
  }
  function showCallWindow(details, mode) {
    const layer = callElement('fx-call-layer');
    const title = callElement('fx-call-title');
    const kind = callElement('fx-call-kind');
    const avatarHost = callElement('fx-call-peer-avatar');
    const avatarImage = callElement('fx-call-peer-avatar-image');
    const avatarInitials = callElement('fx-call-peer-avatar-initials');
    const peerInfo = callElement('fx-call-peer-info');
    const incomingActions = callElement('fx-call-incoming-actions');
    const activeActions = callElement('fx-call-active-actions');
    const cameraButton = callElement('fx-call-camera');
    const switchButton = callElement('fx-call-switch-camera');
    const returnButton = callElement('fx-call-return');
    if (!layer) return;
    layer.hidden = false;
    layer.classList.toggle('is-video-call', details.type === 'video');
    layer.classList.toggle('is-voice-call', details.type !== 'video');
    document.body.classList.add('fx-call-open');
    if (returnButton) returnButton.hidden = true;
    if (title) title.textContent = details.peerName || 'Frnxup member';
    if (kind) kind.textContent = details.type === 'video' ? 'Video call' : 'Voice call';
    if (avatarHost) avatarHost.hidden = false;
    if (avatarInitials) avatarInitials.textContent = callInitials(details.peerName);
    if (avatarImage) {
      avatarImage.hidden = !details.peerAvatar;
      avatarImage.src = details.peerAvatar || '/Asset/frnxup-default-avatar.jpg';
      avatarImage.alt = `${details.peerName || 'Frnxup member'} profile picture`;
      avatarImage.onerror = () => { avatarImage.onerror = null; avatarImage.src = '/Asset/frnxup-default-avatar.jpg'; };
    }
    if (peerInfo) peerInfo.hidden = false;
    if (incomingActions) incomingActions.hidden = mode !== 'incoming';
    if (activeActions) activeActions.hidden = mode === 'incoming';
    if (cameraButton) {
      cameraButton.hidden = false;
      cameraButton.disabled = details.type !== 'video';
      cameraButton.classList.toggle('is-unavailable', details.type !== 'video');
      cameraButton.setAttribute('aria-label', details.type === 'video' ? 'Turn camera off' : 'Camera unavailable in a voice call');
    }
    if (switchButton) {
      switchButton.hidden = details.type !== 'video';
      switchButton.disabled = false;
      switchButton.removeAttribute('aria-busy');
      const facing = details.facingMode || window.FXCameraManager?.getPreferredFacing('user') || 'user';
      switchButton.setAttribute('aria-label', facing === 'user' ? 'Switch to back camera' : 'Switch to front camera');
      switchButton.title = facing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
    }
    const remoteVideo = callElement('fx-call-remote-video');
    const remoteAudio = callElement('fx-call-remote-audio');
    const localPreview = callElement('fx-call-local-preview');
    if (remoteVideo) { remoteVideo.hidden = true; remoteVideo.srcObject = null; remoteVideo.muted = false; }
    if (remoteAudio) { remoteAudio.srcObject = null; remoteAudio.hidden = true; remoteAudio.muted = false; }
    if (localPreview) localPreview.hidden = !(mode === 'active' && details.type === 'video');
    setCallStatus(mode === 'incoming' ? 'Incoming call…' : mode === 'outgoing' ? 'Ringing…' : 'Connecting…');
    const endButton = callElement('fx-call-end');
    if (endButton) endButton.setAttribute('aria-label', mode === 'outgoing' ? 'Cancel call' : 'End call');
    const muteButton = callElement('fx-call-mute');
    if (muteButton) { muteButton.setAttribute('aria-pressed', 'false'); muteButton.setAttribute('aria-label', 'Mute microphone'); }
    if (cameraButton) { cameraButton.setAttribute('aria-pressed', 'false'); cameraButton.setAttribute('aria-label', 'Turn camera off'); }
    const speakerButton = callElement('fx-call-speaker');
    if (speakerButton) { speakerButton.hidden = details.type === 'video'; speakerButton.setAttribute('aria-pressed', 'false'); speakerButton.setAttribute('aria-label', 'Turn speaker off'); }
    if (mode === 'incoming' || mode === 'outgoing') startCallRingtone();
    else stopCallRingtone();
  }
  function minimizeCallWindow() {
    if (!activeCall) return;
    const layer = callElement('fx-call-layer');
    const returnButton = callElement('fx-call-return');
    if (layer) layer.hidden = true;
    if (returnButton) {
      returnButton.hidden = false;
      returnButton.textContent = `Return to ${activeCall.peerName || 'call'}`;
    }
    document.body.classList.remove('fx-call-open');
  }
  function restoreCallWindow() {
    const layer = callElement('fx-call-layer');
    const returnButton = callElement('fx-call-return');
    if (layer && activeCall) layer.hidden = false;
    if (returnButton) returnButton.hidden = true;
    if (activeCall) document.body.classList.add('fx-call-open');
  }
  function closeCallWindow() {
    callCameraSwitching = false;
    const layer = callElement('fx-call-layer');
    const returnButton = callElement('fx-call-return');
    if (layer) layer.hidden = true;
    if (returnButton) returnButton.hidden = true;
    document.body.classList.remove('fx-call-open');
    stopCallRingtone();
    const remoteVideo = callElement('fx-call-remote-video');
    const remoteAudio = callElement('fx-call-remote-audio');
    const localVideo = callElement('fx-call-local-video');
    if (remoteVideo) { remoteVideo.pause(); remoteVideo.srcObject = null; remoteVideo.hidden = true; }
    if (remoteAudio) { remoteAudio.pause(); remoteAudio.srcObject = null; remoteAudio.hidden = true; }
    if (localVideo) {
      localVideo.pause(); localVideo.srcObject = null;
      window.FXCameraManager?.clearLocalPreviewFacing?.(localVideo);
    }
    const localPreview = callElement('fx-call-local-preview');
    if (localPreview) localPreview.hidden = true;
  }
  function stopCallMedia(call) {
    if (!call) return;
    if (call.localStream) call.localStream.getTracks().forEach(track => { try { track.stop(); } catch (_) {} });
    if (call.remoteStream) call.remoteStream.getTracks().forEach(track => { try { track.stop(); } catch (_) {} });
    if (call.pc) {
      try { call.pc.ontrack = null; call.pc.onicecandidate = null; call.pc.close(); } catch (_) {}
    }
    if (call.channel && FX.client) FX.client.removeChannel(call.channel);
    if (call.ringTimer) clearTimeout(call.ringTimer);
    if (call.heartbeatTimer) clearInterval(call.heartbeatTimer);
    if (call.signalPollTimer) clearInterval(call.signalPollTimer);
    if (call.disconnectTimer) clearTimeout(call.disconnectTimer);
    if (call.qualityTimer) clearInterval(call.qualityTimer);
    if (call.iceRestartWaitTimer) clearTimeout(call.iceRestartWaitTimer);
    if (call.iceRestartTimer) clearTimeout(call.iceRestartTimer);
  }
  function cleanupActiveCall(call, message) {
    if (call && activeCall && activeCall.id !== call.id) return;
    const endingCall = call || activeCall;
    if (endingCall && !endingCall.disconnectedTonePlayed) { endingCall.disconnectedTonePlayed = true; playCallCue('disconnected'); }
    stopCallMedia(endingCall);
    activeCall = null;
    incomingCall = null;
    closeCallWindow();
    if (message) FX.toast(message);
  }
  function callFriendlyError(error) {
    const text = String(error?.message || error || '');
    if (/frnxup_calls|frnxup_call_signals|frnxup_set_call_status|schema cache|does not exist|could not find the table/i.test(text)) {
      return 'Calling is not enabled on the Frnxup database yet. Apply the one-to-one calls migration, then refresh this page.';
    }
    if (/permission|denied|notallowed/i.test(text)) return 'Microphone or camera permission was denied. Allow access in your browser settings and try again.';
    if (/secure context/i.test(text)) return 'Calls require HTTPS and a browser that supports microphone and camera access.';
    return text || 'The call could not be started. Please try again.';
  }
  async function getCallMedia(type) {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) {
      throw new Error('Calls require HTTPS and a browser that supports microphone and camera access.');
    }
    if (!window.FXCameraManager) throw new Error('Frnxup camera services could not load. Refresh the page and try again.');

    // FXCameraManager returns a MediaStream directly for audio-only requests,
    // but returns { stream, silent } when it negotiates video. Normalize both
    // shapes here so voice calls never dereference an undefined .stream.
    const acquired = await window.FXCameraManager.acquireMedia({
      audio: true,
      video: type === 'video',
      profile: 'call',
      fallbackFacing: 'user',
      allowSilent: false
    });
    const stream = acquired?.stream || acquired;
    if (!stream || typeof stream.getTracks !== 'function') {
      throw new Error('The browser did not provide a usable microphone or camera stream. Check device permissions and try again.');
    }

    const activeAudioTrack = stream.getAudioTracks?.().find(track => track.readyState !== 'ended');
    if (!activeAudioTrack) {
      stream.getTracks().forEach(track => track.stop());
      throw new Error('The microphone did not provide an active audio track. Allow microphone access and try again.');
    }

    if (type === 'video') {
      const track = stream.getVideoTracks?.().find(item => item.readyState !== 'ended');
      if (!track) {
        stream.getTracks().forEach(item => item.stop());
        throw new Error('The camera did not provide an active video track. Allow camera access and try again.');
      }
      const facing = window.FXCameraManager.getFacing(track, 'user');
      window.FXCameraManager.rememberFacing(facing);
    }
    return stream;
  }
  function startCallHeartbeat(call) {
    if (!call) return;
    call.heartbeatTimer = setInterval(() => {
      if (activeCall?.id !== call.id) return;
      FX.client.rpc('frnxup_touch_call', { p_call_id: call.id }).then(({ error }) => {
        if (error) console.warn('[Frnxup call] Heartbeat could not be refreshed:', error);
      }).catch(error => console.warn('[Frnxup call] Heartbeat request failed:', error));
    }, 20000);
  }
  async function writeCallSignal(call, signalType, payload) {
    const { error } = await FX.client.from('frnxup_call_signals').insert({
      call_id: call.id,
      sender_id: FX.user.id,
      signal_type: signalType,
      payload: JSON.parse(JSON.stringify(payload))
    });
    if (error) throw error;
  }
  async function flushCallCandidates(call) {
    if (!call?.pc?.remoteDescription || !call.pendingCandidates?.length) return;
    const pending = call.pendingCandidates.splice(0);
    for (const candidate of pending) {
      try { await call.pc.addIceCandidate(candidate); } catch (_) {}
    }
  }
  async function processCallSignal(call, signal) {
    if (!call || !signal || !signal.id || call.processedSignals.has(signal.id)) return;
    if (signal.sender_id !== call.peerId) return;
    call.processedSignals.add(signal.id);
    const pc = call.pc;
    if (!pc) return;
    const payload = signal.payload || {};
    if (signal.signal_type === 'offer' && call.role === 'callee') {
      // Reuse the existing offer/answer signal types for a no-cost ICE restart.
      if (pc.signalingState !== 'stable') return;
      await pc.setRemoteDescription(payload);
      await flushCallCandidates(call);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      await writeCallSignal(call, 'answer', pc.localDescription);
      setCallStatus('Connecting…');
    } else if (signal.signal_type === 'answer' && call.role === 'caller') {
      if (pc.signalingState !== 'have-local-offer') return;
      await pc.setRemoteDescription(payload);
      await flushCallCandidates(call);
      setCallStatus('Connecting…');
    } else if (signal.signal_type === 'ice_candidate') {
      if (pc.remoteDescription) {
        try { await pc.addIceCandidate(payload); } catch (_) {}
      } else {
        call.pendingCandidates.push(payload);
      }
    }
  }
  function startCallVideoQualityMonitor(call) {
    if (!call || call.type !== 'video' || call.qualityTimer || !call.pc?.getStats || !window.FXCameraManager?.applyVideoQuality) return;
    call.qualityLevel = 'normal';
    call.qualityPoorCount = 0;
    call.qualityGoodCount = 0;
    call.qualitySnapshot = { at: 0, bytesSent: 0 };
    call.qualityTimer = setInterval(async () => {
      if (activeCall?.id !== call.id || call.pc?.connectionState !== 'connected') return;
      try {
        const stats = await call.pc.getStats();
        let available = 0;
        let sentBytes = 0;
        let received = 0;
        let lost = 0;
        stats.forEach(report => {
          if (report.type === 'candidate-pair' && (report.selected || (report.nominated && report.state === 'succeeded')) && report.availableOutgoingBitrate) {
            available = Math.max(available, report.availableOutgoingBitrate);
          }
          if (report.type === 'outbound-rtp' && (report.kind === 'video' || report.mediaType === 'video')) sentBytes += report.bytesSent || 0;
          if (report.type === 'inbound-rtp' && (report.kind === 'video' || report.mediaType === 'video')) {
            received += report.packetsReceived || 0;
            lost += report.packetsLost || 0;
          }
        });
        const now = Date.now();
        const elapsed = call.qualitySnapshot.at ? Math.max(1, now - call.qualitySnapshot.at) : 0;
        const bitrate = elapsed && sentBytes >= call.qualitySnapshot.bytesSent
          ? ((sentBytes - call.qualitySnapshot.bytesSent) * 8 * 1000) / elapsed : 0;
        call.qualitySnapshot = { at: now, bytesSent: sentBytes };
        const lossRate = received + lost ? lost / (received + lost) : 0;
        const poor = (available > 0 && available < 500000) || (bitrate > 0 && bitrate < 220000) || lossRate > 0.08;
        if (poor) { call.qualityPoorCount += 1; call.qualityGoodCount = 0; }
        else if (available > 1000000 && lossRate < 0.035) { call.qualityGoodCount += 1; call.qualityPoorCount = 0; }
        else { call.qualityPoorCount = Math.max(0, call.qualityPoorCount - 1); call.qualityGoodCount = 0; }
        const nextLevel = call.qualityPoorCount >= 2 ? 'low' : call.qualityGoodCount >= 3 ? 'normal' : call.qualityLevel;
        if (nextLevel !== call.qualityLevel) {
          const track = call.localStream?.getVideoTracks?.()[0];
          if (track && await window.FXCameraManager.applyVideoQuality(track, 'call', nextLevel)) call.qualityLevel = nextLevel;
        }
      } catch (error) {
        console.debug('[Frnxup call] Adaptive video quality check skipped:', error);
      }
    }, 10000);
  }

  async function restartFreeCallConnection(call) {
    if (!call || activeCall?.id !== call.id || !call.pc) return;
    if (call.pc.connectionState === 'connected' || ['connected', 'completed'].includes(call.pc.iceConnectionState)) return;
    if (call.role !== 'caller') {
      setCallStatus('Reconnecting directly… waiting for the other device.');
      return;
    }
    if (call.iceRestartInFlight || call.iceRestartAttempts >= 2) {
      if (call.iceRestartAttempts >= 2 && !call.iceRestartInFlight) setCallStatus(callIceFailureMessage());
      return;
    }
    if (call.pc.signalingState !== 'stable') {
      if ((call.iceRestartWaits || 0) >= 5) { setCallStatus(callIceFailureMessage()); return; }
      call.iceRestartWaits = (call.iceRestartWaits || 0) + 1;
      if (call.iceRestartWaitTimer) clearTimeout(call.iceRestartWaitTimer);
      call.iceRestartWaitTimer = setTimeout(() => {
        call.iceRestartWaitTimer = null;
        restartFreeCallConnection(call).catch(error => console.warn('[Frnxup call] ICE restart retry failed:', error));
      }, 1200);
      return;
    }
    call.iceRestartInFlight = true;
    call.iceRestartAttempts = (call.iceRestartAttempts || 0) + 1;
    setCallStatus(`Trying free direct reconnection (${call.iceRestartAttempts}/2)…`);
    try {
      call.pc.restartIce?.();
      const offer = await call.pc.createOffer({ iceRestart: true });
      await call.pc.setLocalDescription(offer);
      await writeCallSignal(call, 'offer', call.pc.localDescription);
    } catch (error) {
      console.warn('[Frnxup call] Free ICE restart failed:', error?.message || error);
      if (call.iceRestartAttempts >= 2) setCallStatus(callIceFailureMessage());
    } finally {
      call.iceRestartInFlight = false;
    }
  }

  function setupCallPeerConnection(call) {
    const pc = new RTCPeerConnection(rtcConfiguration());
    call.pc = pc;
    call.pendingCandidates = [];
    call.processedSignals = new Set();
    call.remoteStream = new MediaStream();
    call.videoSender = null;
    call.localStream.getTracks().forEach(track => {
      const sender = pc.addTrack(track, call.localStream);
      if (track.kind === 'video') call.videoSender = sender;
    });
    pc.onicecandidate = event => {
      if (!event.candidate || activeCall?.id !== call.id) return;
      writeCallSignal(call, 'ice_candidate', event.candidate.toJSON ? event.candidate.toJSON() : event.candidate)
        .catch(error => {
          call.signalWriteFailed = true;
          console.warn('[Frnxup call] ICE signal could not be sent:', error);
          setCallStatus('Secure call setup is delayed. Retrying connection…');
        });
    };
    pc.onicecandidateerror = event => {
      call.lastIceCandidateError = {
        url: event.url || '',
        code: event.errorCode || 0,
        text: event.errorText || ''
      };
      console.warn('[Frnxup call] ICE server candidate error:', call.lastIceCandidateError);
    };
    pc.ontrack = event => {
      const track = event.track;
      if (!track) return;
      if (!call.remoteStream) call.remoteStream = new MediaStream();
      if (!call.remoteStream.getTracks().some(item => item.id === track.id)) call.remoteStream.addTrack(track);
      const remoteVideo = callElement('fx-call-remote-video');
      const remoteAudio = callElement('fx-call-remote-audio');
      const peerInfo = callElement('fx-call-peer-info');

      if (track.kind === 'audio' && remoteAudio) {
        // Keep audio on a dedicated audio element for both call types. This
        // avoids a video element being treated as ready when only audio arrived.
        remoteAudio.srcObject = new MediaStream([track]);
        remoteAudio.hidden = false;
        remoteAudio.play().catch(error => {
          console.warn('[Frnxup call] Remote audio playback is waiting for browser interaction:', error?.message || error);
          if (activeCall?.id === call.id) setCallStatus('Call connected. Tap the screen if you cannot hear audio.');
        });
        if (call.type === 'video' && activeCall?.id === call.id && peerInfo && !peerInfo.hidden) {
          setCallStatus('Audio connected · waiting for video…');
        }
      }

      if (track.kind === 'video' && call.type === 'video' && remoteVideo) {
        const revealVideoWhenReady = () => {
          if (activeCall?.id !== call.id) return;
          if (remoteVideo.videoWidth > 0 && remoteVideo.videoHeight > 0 && remoteVideo.readyState >= 2) {
            remoteVideo.hidden = false;
            if (peerInfo) peerInfo.hidden = true;
            setCallStatus('Connected');
          }
        };
        remoteVideo.muted = true;
        remoteVideo.srcObject = new MediaStream([track]);
        remoteVideo.hidden = false;
        remoteVideo.addEventListener('loadeddata', revealVideoWhenReady);
        remoteVideo.addEventListener('playing', revealVideoWhenReady);
        track.addEventListener?.('unmute', revealVideoWhenReady);
        remoteVideo.play().then(revealVideoWhenReady).catch(error => {
          console.warn('[Frnxup call] Remote video playback is waiting for browser interaction:', error?.message || error);
          if (activeCall?.id === call.id) setCallStatus('Video received. Waiting for playback…');
        });
        revealVideoWhenReady();
      }
    };
    pc.oniceconnectionstatechange = () => {
      if (activeCall?.id !== call.id) return;
      if (pc.iceConnectionState === 'checking') setCallStatus('Connecting directly…');
      else if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
        call.iceRestartAttempts = 0;
        call.iceRestartWaits = 0;
        if (call.iceRestartTimer) clearTimeout(call.iceRestartTimer);
        call.iceRestartTimer = null;
        setCallStatus('Connected');
      } else if (pc.iceConnectionState === 'failed') {
        setCallStatus('Direct connection interrupted. Trying again…');
        restartFreeCallConnection(call).catch(error => console.warn('[Frnxup call] Direct reconnection failed:', error));
      } else if (pc.iceConnectionState === 'disconnected') {
        setCallStatus('Connection interrupted. Trying to reconnect…');
        if (!call.iceRestartTimer) call.iceRestartTimer = setTimeout(() => {
          call.iceRestartTimer = null;
          if (activeCall?.id === call.id && pc.iceConnectionState === 'disconnected') {
            restartFreeCallConnection(call).catch(error => console.warn('[Frnxup call] Direct reconnection failed:', error));
          }
        }, 2500);
      }
    };
    pc.onconnectionstatechange = () => {
      if (activeCall?.id !== call.id) return;
      if (pc.connectionState === 'connected') {
        call.iceRestartAttempts = 0;
        call.iceRestartWaits = 0;
        stopCallRingtone();
        if (!call.connectedTonePlayed) { call.connectedTonePlayed = true; playCallCue('connected'); }
        setCallStatus('Connected');
        startCallVideoQualityMonitor(call);
      } else if (pc.connectionState === 'connecting') {
        if (call.disconnectTimer) clearTimeout(call.disconnectTimer);
        if (call.iceRestartTimer) clearTimeout(call.iceRestartTimer);
        call.iceRestartTimer = null;
        if (call.qualityTimer) clearInterval(call.qualityTimer);
        call.qualityTimer = null;
        call.disconnectTimer = null;
        setCallStatus('Connecting…');
      } else if (pc.connectionState === 'disconnected') {
        setCallStatus('Connection interrupted. Reconnecting…');
        if (!call.disconnectTimer) call.disconnectTimer = setTimeout(async () => {
          if (activeCall?.id !== call.id || pc.connectionState !== 'disconnected') return;
          try { await setCallStatusOnServer(call.id, 'ended'); } catch (_) {}
          if (activeCall?.id === call.id) cleanupActiveCall(call, 'Call disconnected.');
        }, 25000);
      } else if (pc.connectionState === 'failed') {
        if (call.disconnectTimer) clearTimeout(call.disconnectTimer);
        if (call.qualityTimer) clearInterval(call.qualityTimer);
        call.qualityTimer = null;
        call.disconnectTimer = null;
        setCallStatus('Direct connection interrupted. Trying again…');
        restartFreeCallConnection(call).catch(error => console.warn('[Frnxup call] Direct reconnection failed:', error));
        if (!call.disconnectedTonePlayed) { call.disconnectedTonePlayed = true; playCallCue('disconnected'); }
      }
    };
    const localVideo = callElement('fx-call-local-video');
    const localPreview = callElement('fx-call-local-preview');
    if (call.type === 'video' && localVideo && localPreview) {
      localVideo.srcObject = call.localStream;
      syncCallLocalPreviewFacing(call);
      localPreview.hidden = false;
      localVideo.play().catch(() => {});
    }
  }
  function startCallSignalPolling(call) {
    if (!call || call.signalPollTimer || !FX.client) return;
    let pollInFlight = false;
    const poll = async () => {
      if (activeCall?.id !== call.id) {
        if (call.signalPollTimer) clearInterval(call.signalPollTimer);
        call.signalPollTimer = null;
        return;
      }
      if (call.realtimeReady && call.pc?.connectionState === 'connected') {
        if (call.signalPollTimer) clearInterval(call.signalPollTimer);
        call.signalPollTimer = null;
        return;
      }
      if (pollInFlight) return;
      pollInFlight = true;
      try {
        const { data: signals, error: signalError } = await FX.client.from('frnxup_call_signals')
          .select('id,call_id,sender_id,signal_type,payload,created_at')
          .eq('call_id', call.id).order('created_at', { ascending: true }).limit(100);
        if (signalError) throw signalError;
        for (const signal of signals || []) {
          if (activeCall?.id !== call.id) break;
          await processCallSignal(call, signal);
        }
        if (activeCall?.id !== call.id) return;
        const { data: currentRow, error: callError } = await FX.client.from('frnxup_calls')
          .select('id,status').eq('id', call.id).maybeSingle();
        if (callError) throw callError;
        if (currentRow) handleCallStatusUpdate(call, currentRow);
      } catch (error) {
        console.warn('[Frnxup call] Signaling fallback poll failed; it will retry:', error?.message || error);
        if (activeCall?.id === call.id && call.pc?.connectionState !== 'connected') {
          setCallStatus('Connection setup is delayed. Retrying…');
        }
      } finally {
        pollInFlight = false;
      }
    };
    call.signalPollTimer = setInterval(poll, 1800);
    poll();
  }

  async function subscribeToCall(call) {
    call.channel = FX.client.channel(`frnxup-call-${call.id}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'frnxup_call_signals', filter: `call_id=eq.${call.id}`
      }, event => {
        processCallSignal(call, event.new).catch(error => {
          console.warn('[Frnxup call] Signal processing failed:', error);
          setCallStatus('The call connection could not be negotiated.');
        });
      })
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: `id=eq.${call.id}`
      }, event => handleCallStatusUpdate(call, event.new));
    const realtimeReady = await waitForRealtime(call.channel);
    if (!realtimeReady) {
      console.warn('[Frnxup call] Realtime signaling is unavailable; using database polling fallback.');
    }
    // Always fetch persisted signaling: the offer may have been written before
    // this participant completed media permission prompts or channel setup.
    const { data, error } = await FX.client.from('frnxup_call_signals')
      .select('id,call_id,sender_id,signal_type,payload,created_at')
      .eq('call_id', call.id).order('created_at', { ascending: true }).limit(100);
    if (error) throw error;
    for (const signal of data || []) await processCallSignal(call, signal);
    const { data: currentRow, error: callError } = await FX.client.from('frnxup_calls')
      .select('id,status').eq('id', call.id).maybeSingle();
    if (callError) throw callError;
    if (currentRow) handleCallStatusUpdate(call, currentRow);
    call.realtimeReady = realtimeReady;
    if (activeCall?.id === call.id) startCallSignalPolling(call);
  }
  function handleCallStatusUpdate(call, row) {
    if (!row || activeCall?.id !== call.id) return;
    call.status = row.status;
    if (row.status === 'accepted') {
      stopCallRingtone();
      setCallStatus(call.pc?.connectionState === 'connected' ? 'Connected' : 'Connecting…');
    } else if (['rejected','cancelled','ended','no_answer'].includes(row.status)) {
      const messages = {
        rejected: 'The call was declined.', cancelled: 'The caller cancelled the call.',
        ended: 'Call ended.', no_answer: 'No answer.'
      };
      cleanupActiveCall(call, messages[row.status]);
    }
  }
  async function setCallStatusOnServer(callId, status) {
    const { error } = await FX.client.rpc('frnxup_set_call_status', { p_call_id: callId, p_status: status });
    if (error) throw error;
  }
  async function startCall(type) {
    if (!currentPeerId || isGroupChat) return FX.toast('Calls are available in one-to-one conversations only.');
    if (activeCall || incomingCall || isStartingCall) return FX.toast('Finish the current call invitation before starting another call.');
    isStartingCall = true;
    let stream;
    try {
      setCallStatus('Preparing secure connection…');
      await prepareRtcConfiguration();
      stream = await getCallMedia(type);
      if (activeCall || incomingCall) { stream.getTracks().forEach(track => track.stop()); return; }
      const { data, error } = await FX.client.rpc('frnxup_start_call', {
        p_conversation_id: cid,
        p_callee_id: currentPeerId,
        p_call_type: type
      });
      if (error) throw error;
      activeCall = {
        id: data.id, conversationId: data.conversation_id, type, status: 'ringing', role: 'caller',
        peerId: currentPeerId, peerName: currentPeerName, peerAvatar: currentPeerAvatarUrl, localStream: stream, facingMode: window.FXCameraManager?.getFacing(stream.getVideoTracks()[0], 'user') || 'user', speakerEnabled: true, pendingCandidates: [], processedSignals: new Set(), iceRestartAttempts: 0, iceRestartWaits: 0
      };
      startCallHeartbeat(activeCall);
      showCallWindow(activeCall, 'outgoing');
      setupCallPeerConnection(activeCall);
      await subscribeToCall(activeCall);
      if (!activeCall || activeCall.id !== data.id) return;
      const offer = await activeCall.pc.createOffer();
      await activeCall.pc.setLocalDescription(offer);
      await writeCallSignal(activeCall, 'offer', activeCall.pc.localDescription);
      const call = activeCall;
      call.ringTimer = setTimeout(async () => {
        if (activeCall?.id !== call.id || call.status !== 'ringing') return;
        try { await setCallStatusOnServer(call.id, 'no_answer'); } catch (error) { console.warn('[Frnxup call] Could not mark unanswered:', error); }
        if (activeCall?.id === call.id) cleanupActiveCall(call, 'No answer.');
      }, 45000);
    } catch (error) {
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (activeCall) {
        const failedCall = activeCall;
        try { if (failedCall.status === 'ringing') await setCallStatusOnServer(failedCall.id, 'cancelled'); } catch (_) {}
        cleanupActiveCall(failedCall);
      }
      FX.toast(callFriendlyError(error));
    } finally {
      isStartingCall = false;
    }
  }
  async function handleIncomingCall(row) {
    if (!row || row.callee_id !== FX.user.id || row.caller_id === FX.user.id || row.status !== 'ringing') return;
    if (Date.now() - new Date(row.created_at).getTime() > 45000) return;
    if (activeCall || incomingCall || isAcceptingCall) return;
    incomingCall = row;
    let peerName = 'Frnxup member';
    let peerAvatar = '';
    try {
      const cards = await FX.conversationMemberProfiles([row.conversation_id], [row.caller_id]);
      const data = cards.find(profile => profile.user_id === row.caller_id) || null;
      if (data) {
        peerName = data.display_name || data.username || peerName;
        peerAvatar = await FX.profileAvatarUrl(data, row.caller_id);
      }
    } catch (error) {
      console.warn('[Frnxup call] Could not load caller profile photo:', error?.message || error);
    }
    if (incomingCall?.id !== row.id) return;
    incomingCall.peerName = peerName;
    incomingCall.peerAvatar = peerAvatar;
    showCallWindow({ type: row.call_type, peerName, peerAvatar }, 'incoming');
  }
  async function acceptIncomingCall() {
    if (!incomingCall || activeCall || isAcceptingCall || isStartingCall) return;
    isAcceptingCall = true;
    const row = incomingCall;
    let stream;
    let didAccept = false;
    try {
      setCallStatus('Preparing secure connection…');
      await prepareRtcConfiguration();
      stream = await getCallMedia(row.call_type);
      await setCallStatusOnServer(row.id, 'accepted');
      didAccept = true;
      activeCall = {
        id: row.id, conversationId: row.conversation_id, type: row.call_type, status: 'accepted', role: 'callee',
        peerId: row.caller_id, peerName: row.peerName || 'Frnxup member', peerAvatar: row.peerAvatar || '', localStream: stream,
        facingMode: window.FXCameraManager?.getFacing(stream.getVideoTracks()[0], 'user') || 'user', speakerEnabled: true, pendingCandidates: [], processedSignals: new Set(), iceRestartAttempts: 0, iceRestartWaits: 0
      };
      incomingCall = null;
      startCallHeartbeat(activeCall);
      showCallWindow(activeCall, 'active');
      setupCallPeerConnection(activeCall);
      await subscribeToCall(activeCall);
    } catch (error) {
      if (stream) stream.getTracks().forEach(track => track.stop());
      try { await setCallStatusOnServer(row.id, didAccept ? 'ended' : 'rejected'); } catch (_) {}
      if (activeCall?.id === row.id) cleanupActiveCall(activeCall);
      else { incomingCall = null; closeCallWindow(); }
      FX.toast(callFriendlyError(error));
    } finally {
      isAcceptingCall = false;
    }
  }
  async function rejectIncomingCall() {
    if (!incomingCall) return;
    const row = incomingCall;
    incomingCall = null;
    try { await setCallStatusOnServer(row.id, 'rejected'); }
    catch (error) { FX.toast(callFriendlyError(error)); }
    playCallCue('disconnected');
    closeCallWindow();
  }
  async function endActiveCall() {
    if (!activeCall) return;
    const call = activeCall;
    const nextStatus = call.role === 'caller' && call.status === 'ringing' ? 'cancelled' : 'ended';
    try { await setCallStatusOnServer(call.id, nextStatus); }
    catch (error) { FX.toast(callFriendlyError(error)); }
    cleanupActiveCall(call);
  }
  function toggleCallMute() {
    if (!activeCall?.localStream) return;
    const tracks = activeCall.localStream.getAudioTracks();
    if (!tracks.length) return;
    const muted = tracks.some(track => track.enabled);
    tracks.forEach(track => { track.enabled = !muted; });
    const button = callElement('fx-call-mute');
    if (button) {
      button.setAttribute('aria-pressed', String(muted));
      button.setAttribute('aria-label', muted ? 'Unmute microphone' : 'Mute microphone');
      button.title = muted ? 'Unmute microphone' : 'Mute microphone';
    }
  }
  async function toggleCallCamera() {
    const call = activeCall;
    if (!call?.localStream || call.type !== 'video') return;
    const tracks = call.localStream.getVideoTracks().filter(track => track.readyState !== 'ended');
    const button = callElement('fx-call-camera');
    if (!tracks.length) {
      if (!window.FXCameraManager) { FX.toast('Camera services are unavailable. Refresh Frnxup and try again.'); return; }
      if (button) button.disabled = true;
      try {
        const stream = await window.FXCameraManager.openVideoStream({
          facing: call.facingMode || window.FXCameraManager.getPreferredFacing('user'),
          profile: 'call'
        });
        const newTrack = stream.getVideoTracks()[0];
        if (!newTrack || activeCall?.id !== call.id) {
          window.FXCameraManager.stopTracks(stream);
          return;
        }
        newTrack.enabled = true;
        if (call.videoSender) await call.videoSender.replaceTrack(newTrack);
        call.localStream.getVideoTracks().forEach(track => {
          call.localStream.removeTrack(track);
          if (track !== newTrack) { try { track.stop(); } catch (_) {} }
        });
        call.localStream.addTrack(newTrack);
        call.facingMode = window.FXCameraManager.getFacing(newTrack, call.facingMode || 'user');
        if (call.qualityLevel === 'low') window.FXCameraManager.applyVideoQuality(newTrack, 'call', 'low');
        const localVideo = callElement('fx-call-local-video');
        if (localVideo) {
          localVideo.srcObject = call.localStream;
          syncCallLocalPreviewFacing(call);
          localVideo.play().catch(() => {});
        }
        if (button) {
          button.setAttribute('aria-pressed', 'false');
          button.setAttribute('aria-label', 'Turn camera off');
          button.title = 'Turn camera off';
        }
      } catch (error) { FX.toast(callFriendlyError(error)); }
      finally { if (button) button.disabled = false; }
      return;
    }
    const disabled = tracks.some(track => track.enabled);
    tracks.forEach(track => { track.enabled = !disabled; });
    if (button) {
      button.setAttribute('aria-pressed', String(disabled));
      button.setAttribute('aria-label', disabled ? 'Turn camera on' : 'Turn camera off');
      button.title = disabled ? 'Turn camera on' : 'Turn camera off';
    }
  }

  function toggleCallSpeaker() {
    if (!activeCall) return;
    activeCall.speakerEnabled = activeCall.speakerEnabled === false;
    const enabled = activeCall.speakerEnabled;
    const remoteVideo = callElement('fx-call-remote-video');
    const remoteAudio = callElement('fx-call-remote-audio');
    if (remoteVideo) remoteVideo.muted = !enabled;
    if (remoteAudio) remoteAudio.muted = !enabled;
    const button = callElement('fx-call-speaker');
    if (button) {
      button.setAttribute('aria-pressed', String(!enabled));
      button.setAttribute('aria-label', enabled ? 'Turn speaker off' : 'Turn speaker on');
      button.title = enabled ? 'Turn speaker off' : 'Turn speaker on';
    }
  }
  async function switchCallCamera() {
    const call = activeCall;
    if (!call || call.type !== 'video' || callCameraSwitching || !window.FXCameraManager) return;
    const oldTrack = call.localStream?.getVideoTracks?.().find(track => track.readyState !== 'ended');
    if (!oldTrack) { FX.toast('Your camera is unavailable. Turn the camera on and try again.'); return; }
    const button = callElement('fx-call-switch-camera');
    const localVideo = callElement('fx-call-local-video');
    const sender = call.videoSender || call.pc?.getSenders?.().find(item => item.track?.kind === 'video') || null;
    if (sender) call.videoSender = sender;
    const nextFacing = call.facingMode === 'environment' ? 'user' : 'environment';
    callCameraSwitching = true;
    if (button) {
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
      button.title = 'Switching camera…';
    }
    setCallStatus(nextFacing === 'environment' ? 'Switching to back camera…' : 'Switching to front camera…');
    try {
      const result = await window.FXCameraManager.switchVideoTrack({
        oldTrack,
        sender,
        facing: nextFacing,
        profile: 'call',
        onTrack: (newTrack, replacedTrack, actualFacing) => {
          if (activeCall?.id !== call.id) {
            try { newTrack.stop(); } catch (_) {}
            return;
          }
          if (replacedTrack && call.localStream.getTracks().includes(replacedTrack)) call.localStream.removeTrack(replacedTrack);
          if (!call.localStream.getTracks().includes(newTrack)) call.localStream.addTrack(newTrack);
          call.facingMode = actualFacing;
          if (call.qualityLevel === 'low') window.FXCameraManager.applyVideoQuality(newTrack, 'call', 'low');
          if (localVideo) {
            localVideo.srcObject = call.localStream;
            window.FXCameraManager.setLocalPreviewFacing?.(localVideo, actualFacing, { mirrorFront: true });
            localVideo.play().catch(() => {});
          }
        }
      });
      call.facingMode = result.facing;
      window.FXCameraManager.rememberFacing(result.facing);
      if (button) {
        button.setAttribute('aria-label', result.facing === 'user' ? 'Switch to back camera' : 'Switch to front camera');
        button.title = result.facing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
      }
      setCallStatus(call.pc?.connectionState === 'connected' ? 'Connected' : 'Connecting…');
    } catch (error) {
      if (error?.name === 'CameraSwitchRestoredError') {
        call.facingMode = window.FXCameraManager.getPreferredFacing(call.facingMode);
        syncCallLocalPreviewFacing(call);
        FX.toast(error.message || 'Your previous camera has been restored.');
        if (button) {
          button.setAttribute('aria-label', call.facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera');
          button.title = call.facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera';
        }
        setCallStatus(call.pc?.connectionState === 'connected' ? 'Connected' : 'Connecting…');
      } else {
        FX.toast(callFriendlyError(error));
        setCallStatus(call.pc?.connectionState === 'connected' ? 'Connected' : 'Camera unavailable');
      }
    } finally {
      callCameraSwitching = false;
      if (button) {
        button.disabled = false;
        button.removeAttribute('aria-busy');
      }
    }
  }

  function listenForIncomingCalls() {
    if (!FX.user?.id || callsInboxChannel || !FX.client) return;
    callsInboxChannel = FX.client.channel(`frnxup-incoming-calls-${FX.user.id}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'frnxup_calls', filter: `callee_id=eq.${FX.user.id}`
      }, event => handleIncomingCall(event.new))
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: `callee_id=eq.${FX.user.id}`
      }, event => {
        const row = event.new;
        if (incomingCall?.id === row.id && ['rejected','cancelled','ended','no_answer'].includes(row.status)) {
          incomingCall = null;
          playCallCue('disconnected');
          closeCallWindow();
          if (row.status === 'no_answer') FX.toast('The caller could not reach you.');
        }
      });
    waitForRealtime(callsInboxChannel).then(ready => {
      if (!ready) { console.warn('[Frnxup call] Incoming call notifications could not connect.'); return; }
      return FX.client.from('frnxup_calls').select('id,conversation_id,caller_id,callee_id,call_type,status,created_at')
        .eq('callee_id', FX.user.id).eq('status', 'ringing')
        .gte('created_at', new Date(Date.now() - 45000).toISOString())
        .order('created_at', { ascending: false }).limit(1)
        .then(({ data, error }) => { if (!error && data?.[0]) handleIncomingCall(data[0]); });
    });
  }

  const avatar = (name, url, extra = '') => url
    ? `<div class="avatar ${extra}"><img src="${FX.esc(url)}" alt="${FX.esc((name || 'Frnxup member') + ' profile picture')}" loading="lazy" decoding="async"></div>`
    : `<div class="avatar ${extra}">${FX.esc((name || 'F').trim().slice(0, 2).toUpperCase())}</div>`;

  async function conversationProfileIndex(conversationIds, userIds) {
    const index = new Map();
    try {
      const profiles = await FX.conversationMemberProfiles(conversationIds, userIds);
      (profiles || []).forEach(profile => index.set(`${profile.conversation_id}:${profile.user_id}`, profile));
    } catch (error) {
      // Older deployments can continue to render the profile data embedded in the conversation query.
      console.warn('[Frnxup avatar] Conversation profile lookup is unavailable; using embedded profile data.', error?.message || error);
    }
    return index;
  }

  function ensureMediaShareLayer() {
    if (mediaShareLayer && mediaShareLayer.isConnected) return mediaShareLayer;
    const layer = document.createElement('div');
    layer.className = 'fx-media-share-overlay';
    layer.id = 'fx-media-share-overlay';
    layer.hidden = true;
    layer.innerHTML = `
      <section class="fx-media-share-dialog" role="dialog" aria-modal="true" aria-labelledby="fx-media-share-title">
        <header class="fx-media-share-header">
          <button type="button" class="fx-media-share-back" data-media-share-close aria-label="Close friend picker" title="Back">‹</button>
          <div><h2 id="fx-media-share-title">Share with friends</h2><small>Choose up to 30 Frnxup friends</small></div>
          <button type="button" class="fx-media-share-close" data-media-share-close aria-label="Close friend picker">×</button>
        </header>
        <div class="fx-media-share-summary" id="fx-media-share-summary">
          <span class="fx-media-share-summary-icon" aria-hidden="true">↗</span>
          <span><b id="fx-media-share-kind">Media</b><small id="fx-media-share-caption">Select friends to share this attachment.</small></span>
          <span class="fx-media-share-limit">Max 30</span>
        </div>
        <label class="fx-media-share-search"><span aria-hidden="true">⌕</span><input id="fx-media-share-search" type="search" autocomplete="off" placeholder="Search friends…" aria-label="Search friends"></label>
        <div class="fx-media-share-friend-list" id="fx-media-share-friend-list" aria-label="Frnxup friends"><div class="fx-media-share-loading">Loading your friends…</div></div>
        <footer class="fx-media-share-footer">
          <div class="fx-media-share-selection"><b id="fx-media-share-count">0 of 30 selected</b><button type="button" data-media-share-clear>Clear all</button></div>
          <button type="button" class="fx-media-share-send" data-media-share-send disabled><span aria-hidden="true">↗</span><span>Share media</span></button>
          <small class="fx-media-share-feedback" id="fx-media-share-feedback" role="status" aria-live="polite"></small>
        </footer>
      </section>`;
    document.body.appendChild(layer);
    layer.addEventListener('click', event => {
      if (event.target === layer || event.target.closest('[data-media-share-close]')) {
        if (!mediaShareBusy) closeMediaSharePicker();
        return;
      }
      const row = event.target.closest('[data-media-share-friend]');
      if (row && mediaShareContext) {
        const id = row.dataset.mediaShareFriend;
        if (mediaShareContext.selected.has(id)) mediaShareContext.selected.delete(id);
        else if (mediaShareContext.selected.size < 30) {
          const friend = mediaShareContext.friends.find(person => person.id === id);
          if (friend) mediaShareContext.selected.set(id, friend);
        } else {
          const feedback = layer.querySelector('#fx-media-share-feedback');
          if (feedback) feedback.textContent = 'You can share with a maximum of 30 friends at a time.';
        }
        renderMediaShareFriends();
        return;
      }
      if (event.target.closest('[data-media-share-clear]') && mediaShareContext && !mediaShareBusy) {
        mediaShareContext.selected.clear();
        renderMediaShareFriends();
        return;
      }
      if (event.target.closest('[data-media-share-send]')) shareMediaToSelectedFriends().catch(error => {
        const feedback = layer.querySelector('#fx-media-share-feedback');
        if (feedback) feedback.textContent = error?.message || 'Media could not be shared.';
      });
    });
    const search = layer.querySelector('#fx-media-share-search');
    search.addEventListener('input', renderMediaShareFriends);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mediaShareLayer && !mediaShareLayer.hidden && !mediaShareBusy) closeMediaSharePicker();
    });
    mediaShareLayer = layer;
    return layer;
  }

  function closeMediaSharePicker() {
    if (mediaShareBusy) return;
    if (mediaShareLayer) mediaShareLayer.hidden = true;
    document.body.classList.remove('fx-media-share-open');
    mediaShareContext = null;
  }

  function isAudioMessage(message) {
    const type = String(message?.media_type || '').toLowerCase();
    return type === 'audio' || type.startsWith('audio/') || type === 'voice' || type === 'voice_note';
  }
  function mediaKindLabel(type) {
    const normalized = String(type || '').toLowerCase();
    if (normalized === 'audio' || normalized.startsWith('audio/') || normalized === 'voice' || normalized === 'voice_note') return 'Audio';
    return ({ image: 'Photo', video: 'Video', document: 'Document' })[normalized] || 'Media';
  }

  function renderMediaShareFriends() {
    const layer = ensureMediaShareLayer();
    const context = mediaShareContext;
    if (!context) return;
    const query = (layer.querySelector('#fx-media-share-search').value || '').trim().toLowerCase();
    const rows = context.friends.filter(person => {
      const name = `${person.display_name || ''} ${person.username || ''}`.toLowerCase();
      return !query || name.includes(query);
    });
    const list = layer.querySelector('#fx-media-share-friend-list');
    if (!rows.length) {
      list.innerHTML = `<div class="fx-media-share-empty">${context.friends.length ? 'No friends match your search.' : 'Your Frnxup friends will appear here.'}</div>`;
    } else {
      list.innerHTML = rows.map(person => {
        const name = person.display_name || person.username || 'Frnxup friend';
        const picked = context.selected.has(person.id);
        const locked = mediaShareBusy || (!picked && context.selected.size >= 30);
        const initials = name.trim().slice(0, 2).toUpperCase();
        const avatar = person.avatar_url
          ? `<img src="${FX.esc(person.avatar_url)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`
          : `<span>${FX.esc(initials)}</span>`;
        return `<button type="button" class="fx-media-share-friend${picked ? ' is-selected' : ''}${locked ? ' is-limit-locked' : ''}" data-media-share-friend="${FX.esc(person.id)}" aria-pressed="${picked ? 'true' : 'false'}" ${locked ? `disabled aria-label="${mediaShareBusy ? 'Sharing in progress' : 'Selection limit reached'}"` : ''}>
          <span class="fx-media-share-avatar">${avatar}</span>
          <span class="fx-media-share-friend-copy"><b>${FX.esc(name)}</b><small>@${FX.esc(person.username || 'member')}</small></span>
          <span class="fx-media-share-check" aria-hidden="true">${picked ? '✓' : ''}</span>
        </button>`;
      }).join('');
    }
    layer.querySelector('#fx-media-share-count').textContent = `${context.selected.size} of 30 selected`;
    const send = layer.querySelector('[data-media-share-send]');
    send.disabled = context.selected.size === 0 || mediaShareBusy;
    send.querySelector('span:last-child').textContent = mediaShareBusy ? 'Sharing…' : `Share${context.selected.size ? ` (${context.selected.size})` : ' media'}`;
    layer.querySelector('[data-media-share-clear]').disabled = context.selected.size === 0 || mediaShareBusy;
  }

  async function openMediaSharePicker(messageBubble) {
    if (!messageBubble || messageBubble.dataset.messageDeleted === 'true') return;
    const mediaPath = messageBubble.dataset.mediaPath || '';
    const mediaType = messageBubble.dataset.mediaType || '';
    if (!mediaPath || !mediaType) { FX.toast('This message has no shareable attachment.'); return; }
    const layer = ensureMediaShareLayer();
    mediaShareContext = {
      messageId: messageBubble.dataset.messageId,
      mediaPath,
      mediaType,
      body: messageTextFromBubble(messageBubble),
      friends: [],
      selected: new Map()
    };
    layer.hidden = false;
    document.body.classList.add('fx-media-share-open');
    layer.querySelector('#fx-media-share-kind').textContent = `${mediaKindLabel(mediaType)} ready to share`;
    layer.querySelector('#fx-media-share-caption').textContent = mediaShareContext.body
      ? mediaShareContext.body.replace(/\s+/g, ' ').slice(0, 72) + (mediaShareContext.body.length > 72 ? '…' : '')
      : 'Original media quality will be preserved.';
    layer.querySelector('#fx-media-share-search').value = '';
    layer.querySelector('#fx-media-share-feedback').textContent = '';
    layer.querySelector('#fx-media-share-friend-list').innerHTML = '<div class="fx-media-share-loading">Loading your friends…</div>';
    layer.querySelector('#fx-media-share-count').textContent = '0 of 30 selected';
    layer.querySelector('[data-media-share-send]').disabled = true;
    try {
      const ids = await friendIds();
      if (!mediaShareContext || mediaShareContext.messageId !== messageBubble.dataset.messageId) return;
      if (!ids.length) { mediaShareContext.friends = []; renderMediaShareFriends(); return; }
      const { data, error } = await FX.client.from('profiles')
        .select('id,username,display_name,avatar_path')
        .in('id', ids).eq('account_status', 'active')
        .order('display_name', { ascending: true }).limit(1000);
      if (error) throw error;
      const profiles = data || [];
      const avatarRows = await Promise.all(profiles.map(async person => ({
        ...person,
        avatar_url: person.avatar_path ? await FX.profileAvatarUrl(person, person.id).catch(() => '') : ''
      })));
      if (!mediaShareContext || mediaShareContext.messageId !== messageBubble.dataset.messageId) return;
      mediaShareContext.friends = avatarRows;
      renderMediaShareFriends();
      layer.querySelector('#fx-media-share-search').focus({ preventScroll: true });
    } catch (error) {
      const list = layer.querySelector('#fx-media-share-friend-list');
      list.innerHTML = '<div class="fx-media-share-empty">Your friends could not be loaded. Close and try again.</div>';
      layer.querySelector('#fx-media-share-feedback').textContent = error?.message || 'Friend list unavailable.';
    }
  }

  async function findOrCreateMediaShareDm(friendId, myConversationIds) {
    const commonIds = [];
    if (myConversationIds.length) {
      const { data: theirRows, error: theirError } = await FX.client.from('conversation_members')
        .select('conversation_id').eq('user_id', friendId).in('conversation_id', myConversationIds);
      if (theirError) throw theirError;
      (theirRows || []).forEach(row => commonIds.push(row.conversation_id));
    }
    if (commonIds.length) {
      const { data: conversations, error: conversationError } = await FX.client.from('conversations')
        .select('id,kind').in('id', commonIds).eq('kind', 'dm').limit(1);
      if (conversationError) throw conversationError;
      if (conversations?.[0]?.id) return conversations[0].id;
    }
    const { data: createdId, error: createError } = await FX.client.rpc('create_conversation', {
      p_kind: 'dm', p_title: null, p_member_ids: [friendId]
    });
    if (createError) throw createError;
    if (!createdId) throw new Error('A private conversation could not be created.');
    return createdId;
  }

  async function shareMediaToSelectedFriends() {
    if (!mediaShareContext || mediaShareBusy) return;
    const context = mediaShareContext;
    const selected = Array.from(context.selected.values());
    if (!selected.length) return;
    if (selected.length > 30) throw new Error('You can share with up to 30 friends at a time.');
    mediaShareBusy = true;
    const layer = ensureMediaShareLayer();
    const feedback = layer.querySelector('#fx-media-share-feedback');
    if (feedback) feedback.textContent = `Sharing with ${selected.length} friend${selected.length === 1 ? '' : 's'}…`;
    renderMediaShareFriends();
    let sent = 0;
    const failures = [];
    try {
      const { data: mine, error: mineError } = await FX.client.from('conversation_members')
        .select('conversation_id').eq('user_id', FX.user.id);
      if (mineError) throw mineError;
      const myConversationIds = (mine || []).map(row => row.conversation_id);
      // Small concurrency keeps a 30-recipient share reliable on mobile connections.
      let cursor = 0;
      const workers = Array.from({ length: Math.min(3, selected.length) }, async () => {
        while (cursor < selected.length) {
          const index = cursor++;
          const friend = selected[index];
          try {
            const conversationId = await findOrCreateMediaShareDm(friend.id, myConversationIds);
            const payload = {
              conversation_id: conversationId,
              sender_id: FX.user.id,
              body: context.body || '',
              media_path: context.mediaPath,
              media_type: context.mediaType,
              reply_to: null
            };
            const { error } = await FX.client.from('messages').insert(payload);
            if (error) throw error;
            sent += 1;
            if (feedback) feedback.textContent = `Shared with ${sent} of ${selected.length} friends…`;
          } catch (error) {
            failures.push({ friend, error });
          }
        }
      });
      await Promise.all(workers);
      mediaShareBusy = false;
      if (sent) {
        closeMediaSharePicker();
        const failedNames = failures.slice(0, 3).map(item => item.friend.display_name || item.friend.username || 'Friend').join(', ');
        const failureNote = failures.length ? ` Could not share with: ${failedNames}${failures.length > 3 ? ` and ${failures.length - 3} more` : ''}.` : '';
        FX.toast(`Media shared with ${sent} friend${sent === 1 ? '' : 's'}.${failureNote}`);
      } else {
        if (feedback) feedback.textContent = failures[0]?.error?.message || 'The media could not be shared. Please try again.';
        renderMediaShareFriends();
      }
    } catch (error) {
      mediaShareBusy = false;
      if (feedback) feedback.textContent = error?.message || 'The media could not be shared.';
      renderMediaShareFriends();
      throw error;
    }
  }

  function setupMediaShareInteractions(host) {
    if (!host || host.dataset.mediaShareReady === 'true') return;
    host.dataset.mediaShareReady = 'true';
    host.addEventListener('click', event => {
      const button = event.target.closest('[data-media-share]');
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      const bubble = button.closest('.fx-chat-message-row')?.querySelector('.message-bubble');
      openMediaSharePicker(bubble).catch(error => FX.toast(error?.message || 'Could not open the friend list.'));
    });
  }

  async function friendIds() {
    const { data, error } = await FX.client.from('friendships')
      .select('user_a,user_b')
      .or(`user_a.eq.${FX.user.id},user_b.eq.${FX.user.id}`);
    if (error) throw error;
    return (data || []).map(row => row.user_a === FX.user.id ? row.user_b : row.user_a);
  }

  function renderSelected() {
    const host = $('#selected-friends');
    if (!host) return;
    host.innerHTML = selectedFriends.map(id => `<span class="selected-friend">${FX.esc(selectedNames.get(id) || 'Friend')}<button type="button" data-unselect-person="${id}" aria-label="Remove ${FX.esc(selectedNames.get(id) || 'friend')}">×</button></span>`).join('');
    if (!selectedFriends.length) host.innerHTML = `<small class="muted">${chatKind === 'dm' ? 'Select one friend to start a private conversation.' : 'Select Frnxup friends to invite to your Room.'}</small>`;
  }

  function renderFriendRows(rows, append) {
    const host = $('#chat-friend-results');
    const markup = rows.map(person => {
      const name = person.display_name || person.username || 'Frnxup member';
      const picked = selectedFriends.includes(person.id);
      return `<button type="button" class="chat-friend-row ${picked ? 'picked' : ''}" data-person="${person.id}">
        ${avatar(name, person.avatar_url, 'sm')}
        <span class="grow"><b>${FX.esc(name)}</b><small>@${FX.esc(person.username || 'member')}</small></span>
        <span class="friend-select-mark">${picked ? '✓' : '+'}</span>
      </button>`;
    }).join('');
    if (!append) host.innerHTML = '';
    const oldMore = host.querySelector('[data-load-more-friends]');
    if (oldMore) oldMore.remove();
    if (markup) host.insertAdjacentHTML('beforeend', markup);
    if (!host.querySelector('[data-person]')) {
      FXStates.empty(host, { title: 'No matching friends found', message: 'Try a different name or invite someone to Frnxup.' });
      return;
    }
    if (rows.length === 50) host.insertAdjacentHTML('beforeend', '<button type="button" class="button secondary full" data-load-more-friends>Show more friends</button>');
    FXStates.loaded(host);
  }

  async function searchFriends(reset) {
    const host = $('#chat-friend-results');
    const q = $('#chat-friend-search').value.trim().replace(/[(),]/g, ' ');
    const append = reset === false && q === friendSearchQuery;
    if (!append) { friendSearchOffset = 0; friendSearchQuery = q; }
    const request = ++friendSearchSequence;
    if (!append) FXStates.loading(host, { title: 'Finding your friends', message: 'Searching your connections.' });
    try {
      const ids = await friendIds();
      if (!ids.length) {
        FXStates.empty(host, { title: 'Add friends to start a chat', message: 'Your friends will appear here when you have connections.' });
        return;
      }
      let query = FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name').range(friendSearchOffset, friendSearchOffset + 49);
      if (q) query = query.or(`username.ilike.%${q}%,display_name.ilike.%${q}%`);
      const { data, error } = await query;
      if (error) throw error;
      if (request !== friendSearchSequence) return;
      const rows = await Promise.all((data || []).map(async person => ({
        ...person,
        avatar_url: person.avatar_path ? await FX.profileAvatarUrl(person, person.id) : ''
      })));
      if (request !== friendSearchSequence) return;
      rows.forEach(person => selectedNames.set(person.id, person.display_name || person.username));
      friendSearchOffset += rows.length;
      renderSelected();
      renderFriendRows(rows, append);
    } catch (error) {
      FXStates.fail(host, error, { retry: () => searchFriends(!append) });
    }
  }

  function setChatKind(kind) {
    chatKind = kind;
    selectedFriends = [];
    selectedNames.clear();
    FX.qsa('[data-chat-kind]').forEach(button => button.classList.toggle('active', button.dataset.chatKind === kind));
    const modalTitle = $('#chat-modal-title');
    if (modalTitle) modalTitle.textContent = kind === 'room' ? 'Create a Room Chat' : 'Start a conversation';
    const friendLabel = $('#chat-friend-search-label');
    if (friendLabel) friendLabel.textContent = kind === 'room' ? 'Add Frnxup friends to your Room' : 'Find people';
    $('#group-name-wrap').hidden = kind !== 'room';
    $('#room-description-wrap').hidden = kind !== 'room';
    $('#start-dm').hidden = kind !== 'dm';
    $('#start-group').hidden = kind !== 'room';
    $('#group-name').value = '';
    if ($('#room-description')) $('#room-description').value = '';
    renderSelected();
    searchFriends();
  }

  async function createChat(kind) {
    if (kind === 'dm' && selectedFriends.length !== 1) {
      FX.toast('Choose exactly one friend for a private conversation.');
      return;
    }
    if (kind === 'room' && selectedFriends.length < 1) {
      FX.toast('Choose at least one Frnxup friend for your Room.');
      return;
    }
    if (kind === 'room' && selectedFriends.length > 1999) {
      FX.toast('A Room can contain at most 2,000 members, including its creator.');
      return;
    }
    const title = kind === 'room' ? $('#group-name').value.trim() : null;
    if (kind === 'room' && (title.length < 3 || title.length > 60)) {
      FX.toast('Give your Room a name between 3 and 60 characters.');
      $('#group-name').focus();
      return;
    }
    try {
      const roomCreate = kind === 'room';
      const { data, error } = roomCreate
        ? await FX.client.rpc('frnxup_create_message_room', { p_title: title, p_description: ($('#room-description')?.value || '').trim(), p_member_ids: selectedFriends })
        : await FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: selectedFriends });
      if (error) throw error;
      location.href = `chat.html?id=${encodeURIComponent(data)}`;
    } catch (error) {
      FX.toast(error.message);
    }
  }

  function setupSuggestionCarousel(root) {
    const section = root?.querySelector('.people-suggestions');
    const track = section?.querySelector('.suggestion-track');
    if (!section || !track) return;
    section.setAttribute('role', 'region');
    section.setAttribute('aria-roledescription', 'carousel');
    section.setAttribute('aria-label', 'People you may know');
    track.setAttribute('aria-label', 'Swipe left or right to browse suggested members');
    track.setAttribute('tabindex', '0');
  }

  async function loadSuggestions() {
    const { data, error } = await FX.client.rpc('frnxup_friend_suggestions', { p_limit: 8 });
    if (error || !data?.length) return '';
    const ids = data.map(person => person.id);
    const { data: profiles } = await FX.client.from('profiles').select('id,avatar_path').in('id', ids);
    const paths = new Map((profiles || []).map(profile => [profile.id, profile.avatar_path]));
    const rows = await Promise.all(data.map(async person => ({
      ...person,
      avatar_url: paths.get(person.id) ? await FX.mediaUrl(paths.get(person.id)) : ''
    })));
    return `<section class="people-suggestions">
      <div class="suggestions-heading"><h2>People you may know <span aria-label="Suggestions based on your network">i</span></h2><div class="suggestion-heading-actions"><a href="/Friends/suggestions.html" aria-label="See all suggestions">See all</a></div></div>
      <div class="suggestion-track-wrap"><div class="suggestion-track" tabindex="0" aria-label="Swipe left or right across the screen to browse suggested members">${rows.map(person => {
        const name = person.display_name || person.username || 'Frnxup member';
        const count = Number(person.mutual_count || person.mutual_friends || 0);
        return `<article class="suggestion-card" data-suggestion="${person.id}">
          <button class="suggestion-dismiss" data-dismiss-suggestion="${person.id}" type="button" aria-label="Hide suggestion">×</button>
          <a class="avatar suggestion-avatar" href="/Dashboard/profile.html?id=${encodeURIComponent(person.id)}" aria-label="View ${FX.esc(name)} profile"><span class="suggestion-avatar-fallback">${FX.esc(name.trim().slice(0, 2).toUpperCase())}</span>${person.avatar_url ? `<img src="${FX.esc(person.avatar_url)}" alt="${FX.esc(name)} profile picture" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</a>
          <b class="suggestion-name">${FX.esc(name)}</b>
          <small class="suggestion-mutual">${count} communal friend${count === 1 ? '' : 's'}</small>
          <button class="suggestion-add" data-add-person="${person.id}" type="button">＋ Add Friend</button>
        </article>`;
      }).join('')}</div></div>
    </section>`;
  }

  async function loadConversations() {
    const host = $('#conversation-list');
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
    const { data, error } = await FX.client.from('conversation_members')
      .select('conversation_id,joined_at,archived_at,conversations(id,kind,title,room_chat,room_description,room_avatar_path,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
      .eq('user_id', FX.user.id);
    if (error) {
      FXStates.fail(host, error, { retry: loadConversations });
      return;
    }
    const byId = new Map();
    (data || []).filter(row => showArchivedConversations ? !!row.archived_at : !row.archived_at)
      .forEach(row => { if (row.conversations) byId.set(row.conversations.id, row.conversations); });
    const rows = [...byId.values()].filter(row => row.kind !== 'group' || row.room_chat || FX.settings.groups_enabled !== false).sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));
    const ids = rows.map(row => row.id);
    let latest = new Map();
    if (ids.length) {
      const { data: messages,error:messagesError } = await FX.client.from('messages')
        .select('id,conversation_id,body,media_type,sender_id,created_at,deleted_at')
        .in('conversation_id', ids)
        .order('created_at', { ascending: false })
        .limit(Math.max(200, ids.length * 5));
      if(messagesError){FXStates.fail(host,messagesError,{retry:loadConversations,title:'Conversation previews could not be loaded'});return;}
      (messages || []).forEach(message => { if (!latest.has(message.conversation_id)) latest.set(message.conversation_id, message); });
    }
    const suggestionMarkup = showArchivedConversations ? '' : await loadSuggestions();
    const peerIds = [...new Set(rows.flatMap(conversation => (conversation.conversation_members || []).filter(member => member.user_id !== FX.user.id).map(member => member.user_id)))];
    const memberProfiles = await conversationProfileIndex(ids, peerIds);
    const rendered = await Promise.all(rows.map(async conversation => {
      const peers = (conversation.conversation_members || []).filter(member => member.user_id !== FX.user.id);
      const getPeerProfile = member => memberProfiles.get(`${conversation.id}:${member.user_id}`) || member.profiles || {};
      const peerProfiles = peers.map(getPeerProfile);
      const name = conversation.title || peerProfiles.map(profile => profile.display_name || profile.username).filter(Boolean).join(', ') || 'Private conversation';
      const firstPeerId = peers[0]?.user_id || '';
      const first = peers.length ? getPeerProfile(peers[0]) : null;
      const avatarUrl = conversation.kind === 'dm' && first ? await FX.profileAvatarUrl(first, firstPeerId) : '';
      const message = latest.get(conversation.id);
      const preview = message ? (message.deleted_at ? 'Message deleted' : message.body || (message.media_type ? 'Shared a file' : 'New message')) : 'Start a conversation';
      const stamp = message?.created_at || conversation.last_message_at;
      const groupCount = (conversation.conversation_members || []).length;
      const link = `<a class="message-row" data-conversation-row href="chat.html?id=${encodeURIComponent(conversation.id)}">
        ${avatar(conversation.room_chat ? 'R' : name, avatarUrl, 'message-avatar')}
        <span class="message-row-copy"><b>${FX.esc(name)}</b><small>${conversation.room_chat ? `Room chat · ${groupCount} members` : 'One-to-one message'}</small><span>${FX.esc(preview)}</span></span>
        <time>${FX.esc(FX.relative(stamp))}</time>
      </a>`;
      return showArchivedConversations
        ? `<div class="fx-archived-conversation-row">${link}<button type="button" class="fx-restore-conversation" data-restore-conversation="${conversation.id}">Restore</button></div>`
        : link;
    }));
    if (rendered.length) {
      host.innerHTML = showArchivedConversations ? rendered.join('') : rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join(''); FXStates.loaded(host);
    } else {
      FXStates.empty(host, showArchivedConversations
        ? { title: 'No archived messages', message: 'Conversations you archive will appear here. You can restore them at any time.' }
        : { title: 'No conversations yet', message: 'Start a private message or create a Room Chat with your friends.' });
    }
    setupSuggestionCarousel(host);
  }

  async function addFriend(id, button) {
    button.disabled = true;
    try {
      const { error } = await FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id });
      if (error) throw error;
      button.textContent = 'Request sent';
      button.classList.add('sent');
      FX.toast('Friend request sent.');
    } catch (error) {
      button.disabled = false;
      FX.toast(error.message);
    }
  }

  async function loadChat() {
    const chatHost=$('#chat-messages');if(chatHost?.dataset.fxHasContent!=='true')FXStates.loading(chatHost,{title:'Opening conversation',message:'Checking this conversation and its members.'});
    const { data: conversation, error } = await FX.client.from('conversations')
      .select('id,kind,title,created_by,room_chat,room_description,room_avatar_path,conversation_members(user_id,role,archived_at,profiles(username,display_name,avatar_path))')
      .eq('id', cid).single();
    if (error) {
      FXStates.fail($('#chat-messages'), error, { retry: loadChat });
      return;
    }
    if (conversation.kind === 'group' && !conversation.room_chat && FX.settings.groups_enabled === false) {
      FXStates.render($('#chat-messages'),'unavailable',{title:'This conversation is unavailable',message:'Frnxup administrators have temporarily turned off legacy group conversations.'});
      $('#message-input').disabled = true;
      $('#send-message').disabled = true;
      $('#group-tools').hidden = true;
      return;
    }
    const members = conversation.conversation_members || [];
    peerReceiptUserIds = members.filter(member => member.user_id !== FX.user.id).map(member => member.user_id).filter(Boolean);
    const peers = members.filter(member => member.user_id !== FX.user.id);
    const memberProfiles = await conversationProfileIndex([cid], peers.map(member => member.user_id));
    const profileFor = member => memberProfiles.get(`${cid}:${member.user_id}`) || member.profiles || {};
    chatMembers = await Promise.all(peers.map(async member => {
      const profile = profileFor(member);
      return {
        id: member.user_id,
        username: String(profile.username || '').trim(),
        displayName: profile.display_name || profile.username || 'Frnxup member',
        avatarPath: profile.avatar_path || '',
        avatarUrl: await FX.profileAvatarUrl(profile, member.user_id)
      };
    }));
    chatMembers = chatMembers.filter(member => member.username);
    isGroupChat = conversation.kind === 'group';
    isRoomChat = Boolean(conversation.room_chat);
    const names = peers.map(member => { const profile = profileFor(member); return profile.display_name || profile.username; }).filter(Boolean);
    $('#chat-title').textContent = conversation.title || names.join(', ') || 'Private chat';
    $('#chat-subtitle').textContent = isRoomChat ? `Room Chat · ${members.length} members` : (conversation.kind === 'group' ? `Room Chat · ${members.length} members` : 'One-to-one conversation');
    const chatCard = $('#chat-card');
    chatCard?.classList.toggle('is-group', conversation.kind === 'group');
    chatCard?.classList.toggle('is-direct', conversation.kind !== 'group');
    if (chatCard) {
      chatCard.dataset.roomChat = isRoomChat ? 'true' : 'false';
      chatCard.classList.toggle('fx-room-chat-minimal-header', isRoomChat);
      chatCard.dataset.conversationId = cid;
      chatCard.dataset.roomName = conversation.title || 'Frnxup Room';
      chatCard.dataset.roomOwner = conversation.created_by || '';
    }
    const primaryPeer = peers[0];
    currentPeerId = conversation.kind === 'dm' ? (primaryPeer?.user_id || '') : '';
    const peerProfile = primaryPeer ? profileFor(primaryPeer) : null;
    currentPeerName = peerProfile?.display_name || peerProfile?.username || 'Frnxup member';
    currentPeerAvatarUrl = peerProfile ? await FX.profileAvatarUrl(peerProfile, primaryPeer?.user_id) : '';
    const chatAvatar = $('#chat-avatar');
    if (chatAvatar) {
      const roomAvatarUrl = isRoomChat && conversation.room_avatar_path ? await FX.mediaUrl(conversation.room_avatar_path) : '';
      chatAvatar.src = roomAvatarUrl || (isRoomChat ? '/Asset/frnxup-mark.svg' : currentPeerAvatarUrl) || '/Asset/frnxup-default-avatar.jpg';
      chatAvatar.alt = isRoomChat ? `${conversation.title || 'Room'} picture` : `${peerProfile?.display_name || peerProfile?.username || 'Frnxup member'} profile picture`;
      chatAvatar.onerror = () => { chatAvatar.onerror = null; chatAvatar.src = '/Asset/frnxup-default-avatar.jpg'; };
    }
    const viewProfile = $('#chat-view-profile');
    if (viewProfile) {
      viewProfile.hidden = !primaryPeer?.user_id || conversation.kind === 'group';
      if (primaryPeer?.user_id) viewProfile.href = `/Dashboard/profile.html?id=${encodeURIComponent(primaryPeer.user_id)}`;
    }
    $('#chat-call-actions').hidden = !isRoomChat && conversation.kind !== 'dm';
    const settingsTrigger = $('#chat-settings-trigger');
    if (settingsTrigger) {
      settingsTrigger.setAttribute('aria-label', isRoomChat ? 'Room settings' : 'Conversation settings');
      settingsTrigger.title = isRoomChat ? 'Room settings' : 'Conversation settings';
    }
    $('#chat-settings-context').textContent = isRoomChat ? `Frnxup Room · ${members.length} members` : 'Private one-to-one conversation';
    const myMembership = members.find(member => member.user_id === FX.user.id);
    const archiveAction = $('#chat-archive-action');
    if (archiveAction) archiveAction.textContent = myMembership?.archived_at ? 'Restore from archive' : 'Archive';
    const manager = myMembership?.role === 'admin' || conversation.created_by === FX.user.id;
    isRoomOwner = isRoomChat && conversation.created_by === FX.user.id;
    isRoomManager = isRoomChat && manager;
    if (chatCard) { chatCard.dataset.roomManager = isRoomManager ? 'true' : 'false'; chatCard.dataset.roomOwner = conversation.created_by || ''; }
    if (conversation.kind === 'group') {
      if ($('#group-tools')) $('#group-tools').hidden = true;
      if ($('#group-add-member')) $('#group-add-member').hidden = true;
      if ($('#group-open-comments')) $('#group-open-comments').hidden = true;
      const roomPictureButton = $('#fx-room-picture-button');
      if (roomPictureButton) roomPictureButton.hidden = true;
      $('#fx-room-description-label').textContent = isRoomChat ? (conversation.room_description || '') : '';
      $('#group-members').innerHTML = (await Promise.all(members.map(async member => {
        const profile = profileFor(member);
        const memberName = profile.display_name || profile.username || 'Member';
        const roleText = member.user_id === conversation.created_by ? 'Owner · Admin' : (member.role === 'admin' ? 'Admin' : 'Member');
        const memberAvatar = profile.avatar_path ? await FX.profileAvatarUrl(profile, member.user_id) : '';
        const actions = isRoomChat && member.user_id !== conversation.created_by ? `${manager && member.role !== 'admin' ? `<button type="button" data-room-member-action="promote" data-room-member-id="${member.user_id}" aria-label="Appoint ${FX.esc(memberName)} as admin" title="Appoint as admin">＋</button>` : ''}${isRoomOwner && member.role === 'admin' ? `<button type="button" data-room-member-action="demote" data-room-member-id="${member.user_id}" aria-label="Remove admin role from ${FX.esc(memberName)}" title="Remove admin role">★</button>` : ''}${manager && (member.role !== 'admin' || isRoomOwner) ? `<button type="button" data-room-member-action="remove" data-room-member-id="${member.user_id}" aria-label="Remove ${FX.esc(memberName)} from Room" title="Remove member">×</button>` : ''}` : '';
        const initials = memberName.trim().slice(0, 1).toUpperCase();
        return `<span class="tag fx-room-member-tag"><span class="fx-room-member-avatar">${memberAvatar ? `<img src="${FX.esc(memberAvatar)}" alt="" loading="lazy">` : FX.esc(initials)}</span><span class="fx-room-member-copy"><b>${FX.esc(memberName)}</b><small>${roleText}</small></span>${actions}</span>`;
      }))).join('');
      $('#fx-room-leave-action').hidden = !isRoomChat || isRoomOwner;
      $('#fx-room-delete-action').hidden = !isRoomOwner;
    } else {
      if ($('#group-tools')) $('#group-tools').hidden = true;
      if ($('#group-open-comments')) $('#group-open-comments').hidden = true;
      if ($('#fx-room-picture-button')) $('#fx-room-picture-button').hidden = true;
      $('#fx-room-leave-action').hidden = true;
      $('#fx-room-delete-action').hidden = true;
    }
    await loadMessages();
    if (realtimeChannel) {
      try { await FX.client.removeChannel(realtimeChannel); } catch (_) {}
      realtimeChannel = null;
    }
    let channel = FX.client.channel(`frnxup-chat-${cid}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${cid}`
      }, () => loadMessages())
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'frnxup_calls', filter: `conversation_id=eq.${cid}`
      }, () => loadMessages(true))
      .on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: `conversation_id=eq.${cid}`
      }, () => loadMessages(true));
    peerReceiptUserIds.forEach(userId => {
      channel = channel.on('postgres_changes', {
        event: 'UPDATE', schema: 'public', table: 'message_receipts', filter: `user_id=eq.${userId}`
      }, event => {
        const messageId = String(event?.new?.message_id || '');
        if (!/^[0-9a-f-]{36}$/i.test(messageId)) return;
        const ownMessage = document.querySelector(`#chat-messages .message-bubble.mine[data-message-id="${messageId}"]`);
        if (ownMessage) loadMessages(true);
      });
    });
    realtimeChannel = channel.subscribe();
    if (callHistoryPollTimer) clearInterval(callHistoryPollTimer);
    if (callHistoryDurationTimer) clearInterval(callHistoryDurationTimer);
    if (!isGroupChat) {
      callHistoryPollTimer = setInterval(pollCallRecords, 18000);
      callHistoryDurationTimer = setInterval(updateCallRecordTimers, 1000);
    }
  }

  function normalizeMessageUrl(raw) {
    let value = String(raw || '').trim();
    if (!value) return '';
    if (/^www\./i.test(value)) value = `https://${value}`;
    try {
      const parsed = new URL(value);
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) return '';
      return parsed.href;
    } catch (_) { return ''; }
  }

  function splitUrlPunctuation(value) {
    let url = String(value || ''), suffix = '';
    while (/[.,!?;:]$/.test(url)) { suffix = url.slice(-1) + suffix; url = url.slice(0, -1); }
    while (url.endsWith(')') && (url.match(/\(/g) || []).length < (url.match(/\)/g) || []).length) { suffix = ')' + suffix; url = url.slice(0, -1); }
    while (url.endsWith(']') && (url.match(/\[/g) || []).length < (url.match(/\]/g) || []).length) { suffix = ']' + suffix; url = url.slice(0, -1); }
    return { url, suffix };
  }

  function extractMessageUrls(value) {
    const matches = String(value || '').match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) || [];
    const urls = [];
    matches.forEach(raw => {
      const split = splitUrlPunctuation(raw);
      const normalized = normalizeMessageUrl(split.url);
      if (normalized && !urls.includes(normalized)) urls.push(normalized);
    });
    return urls.slice(0, 5);
  }

  function findMentionMember(username) {
    const key = String(username || '').replace(/^@/, '').toLowerCase();
    return chatMembers.find(member => member.username.toLowerCase() === key) || null;
  }

  function renderPlainMessageText(value) {
    const escaped = FX.esc(String(value || ''));
    return escaped.replace(/(^|[\s([{])(@[A-Za-z0-9_][A-Za-z0-9_.-]{0,29})/g, (whole, prefix, token) => {
      const member = findMentionMember(token);
      if (!member) return `${prefix}<span class="fx-message-mention">${token}</span>`;
      return `${prefix}<a class="fx-message-mention" href="/Dashboard/profile.html?id=${encodeURIComponent(member.id)}" title="View ${FX.esc(member.displayName)}">${token}</a>`;
    });
  }

  function renderMessageBody(value) {
    const text = String(value || '');
    const pattern = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/gi;
    let output = '', cursor = 0, match;
    while ((match = pattern.exec(text))) {
      output += renderPlainMessageText(text.slice(cursor, match.index));
      const token = match[0];
      if (token.startsWith('/Edu-Afrika/')) {
        const safe = FX.esc(token);
        output += `<a class="message-challenge-link" href="${safe}">${safe}</a>`;
      } else {
        const split = splitUrlPunctuation(token);
        const href = normalizeMessageUrl(split.url);
        if (href) {
          const warning = isSuspiciousMessageUrl(href) ? ' External link — check the address before opening.' : '';
          output += `<a class="fx-message-link" href="${FX.esc(href)}" target="_blank" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer" title="Open ${FX.esc(new URL(href).hostname)}">${FX.esc(split.url)}</a>${FX.esc(split.suffix)}${warning ? `<span class="fx-message-link-warning" title="${FX.esc(warning.trim())}"> ⚠</span>` : ''}`;
        } else output += renderPlainMessageText(token);
      }
      cursor = match.index + token.length;
    }
    output += renderPlainMessageText(text.slice(cursor));
    return output;
  }

  function renderMessageBodyMarkup(value) {
    const text = String(value || '');
    const formatted = renderMessageBody(text);
    const shouldCollapse = text.length > 420 || text.split(/\r?\n/).length > 7;
    if (!shouldCollapse) return `<div class="message-body">${formatted}</div>`;
    return `<div class="message-body fx-message-expandable is-collapsed"><div class="fx-message-expand-content">${formatted}</div><button type="button" class="fx-message-expand-toggle" data-message-expand aria-expanded="false">See all</button></div>`;
  }

  function isPrivateOrSensitiveMessageUrl(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return true;
      if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) return true;
      if (/^(?:127\.|10\.|0\.|169\.254\.|192\.168\.)/.test(host)) return true;
      const private172 = host.match(/^172\.(\d+)\./);
      if (private172 && Number(private172[1]) >= 16 && Number(private172[1]) <= 31) return true;
      if (Array.from(url.searchParams.keys()).some(key => /^(?:access_?token|auth|authorization|api_?key|client_?secret|password|passwd|secret|session|signature|sig|token|verification_?code)$/i.test(key))) return true;
      return false;
    } catch (_) { return true; }
  }

  function isSuspiciousMessageUrl(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      const shortener = /^(?:bit\.ly|t\.co|tinyurl\.com|tiny\.cc|is\.gd|ow\.ly|buff\.ly)$/i.test(host);
      return url.protocol !== 'https:' || /^xn--|\.xn--/i.test(url.hostname) || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(url.hostname) || Boolean(url.username || url.password) || shortener;
    } catch (_) { return true; }
  }

  function youtubeVideoId(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
      let id = '';
      if (host === 'youtu.be') id = url.pathname.split('/').filter(Boolean)[0] || '';
      else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
        else id = (url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/) || [])[1] || '';
      }
      return /^[\w-]{11}$/.test(id) ? id : '';
    } catch (_) { return ''; }
  }

  function supportsNoembedPreview(value) {
    try {
      const host = new URL(value).hostname.toLowerCase().replace(/^www\./, '');
      return /(?:^|\.)(?:youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com|facebook\.com|fb\.watch|tiktok\.com|instagram\.com|x\.com|twitter\.com|reddit\.com|spotify\.com|soundcloud\.com)$/.test(host);
    } catch (_) { return false; }
  }

  function readLinkPreviewCache(url) {
    try {
      const cache = JSON.parse(localStorage.getItem(LINK_PREVIEW_CACHE_KEY) || '{}');
      const entry = cache[url];
      if (entry && Date.now() - entry.savedAt < LINK_PREVIEW_CACHE_TTL) return entry.data;
    } catch (_) {}
    return null;
  }

  function writeLinkPreviewCache(url, data) {
    try {
      const cache = JSON.parse(localStorage.getItem(LINK_PREVIEW_CACHE_KEY) || '{}');
      cache[url] = { savedAt: Date.now(), data };
      const keys = Object.keys(cache).sort((a, b) => (cache[b].savedAt || 0) - (cache[a].savedAt || 0)).slice(0, 80);
      const trimmed = {};
      keys.forEach(key => { trimmed[key] = cache[key]; });
      localStorage.setItem(LINK_PREVIEW_CACHE_KEY, JSON.stringify(trimmed));
    } catch (_) {}
  }

  async function fetchPreviewJson(endpoint) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => controller?.abort(), 4500);
    try {
      const response = await fetch(endpoint, { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'force-cache', signal: controller?.signal });
      if (!response.ok) throw new Error('Preview provider unavailable');
      return await response.json();
    } finally { clearTimeout(timer); }
  }

  async function getMessageLinkPreview(value) {
    const url = normalizeMessageUrl(value);
    if (!url) return null;
    const cached = readLinkPreviewCache(url);
    if (cached) return cached;
    if (linkPreviewInflight.has(url)) return linkPreviewInflight.get(url);
    const task = (async () => {
      const parsed = new URL(url);
      const domain = parsed.hostname.replace(/^www\./i, '');
      const videoId = youtubeVideoId(url);
      const result = { url, title: domain, description: '', siteName: domain, image: videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '', isVideo: Boolean(videoId), warning: isSuspiciousMessageUrl(url) };
      if (isPrivateOrSensitiveMessageUrl(url)) return result;
      try {
        let meta = null;
        if (videoId || supportsNoembedPreview(url)) {
          try { meta = await fetchPreviewJson(`https://noembed.com/embed?url=${encodeURIComponent(url)}`); } catch (_) {}
          if (meta?.title) result.title = String(meta.title).slice(0, 180);
          if (meta?.author_name) result.description = String(`${videoId ? 'Video' : 'Shared'} by ${meta.author_name}`).slice(0, 220);
          if (meta?.provider_name) result.siteName = String(meta.provider_name).slice(0, 80);
          const thumbnail = normalizeMessageUrl(meta?.thumbnail_url || '');
          if (thumbnail && /^https:\/\//i.test(thumbnail)) result.image = thumbnail;
          if (videoId && !result.description) result.description = 'Watch this video on YouTube.';
        }
        if (!videoId && (!meta?.title || (!result.image && !meta?.thumbnail_url))) {
          try {
            const payload = await fetchPreviewJson(`https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=false&audio=false&video=false&iframe=false`);
            const genericMeta = payload?.data || null;
            if (genericMeta?.title) result.title = String(genericMeta.title).slice(0, 180);
            if (genericMeta?.description) result.description = String(genericMeta.description).slice(0, 240);
            if (genericMeta?.publisher) result.siteName = String(genericMeta.publisher).slice(0, 80);
            const image = normalizeMessageUrl(genericMeta?.image?.url || genericMeta?.logo?.url || '');
            if (image && /^https:\/\//i.test(image)) result.image = image;
          } catch (_) {}
        }
      } catch (_) {}
      return result;
    })().then(data => { writeLinkPreviewCache(url, data); return data; }).finally(() => linkPreviewInflight.delete(url));
    linkPreviewInflight.set(url, task);
    return task;
  }

  function makeLinkPreviewMarkup(value, draft = false) {
    const url = normalizeMessageUrl(value);
    if (!url) return '';
    let domain = '';
    try { domain = new URL(url).hostname.replace(/^www\./i, ''); } catch (_) {}
    const videoId = youtubeVideoId(url);
    const placeholderImage = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : '';
    const warning = isSuspiciousMessageUrl(url);
    return `<a class="fx-link-preview${draft ? ' is-draft' : ''}" href="${FX.esc(url)}" target="_blank" rel="noopener noreferrer nofollow" referrerpolicy="no-referrer" data-link-preview="${FX.esc(url)}" aria-label="Open link preview for ${FX.esc(domain)}">
      <span class="fx-link-preview-media">${placeholderImage ? `<img data-preview-image src="${FX.esc(placeholderImage)}" alt="Video thumbnail" loading="lazy" referrerpolicy="no-referrer">` : '<span class="fx-link-preview-placeholder" aria-hidden="true">↗</span>'}${videoId ? '<span class="fx-link-preview-play" aria-hidden="true">▶</span>' : ''}</span>
      <span class="fx-link-preview-copy"><strong data-preview-title>${FX.esc(videoId ? 'YouTube video' : domain)}</strong><span data-preview-description>${FX.esc(videoId ? 'Watch this video on YouTube.' : 'Open this website.')}</span><small data-preview-domain>${FX.esc(domain)}</small>${warning ? '<small class="fx-link-preview-warning">External link · check the address before opening</small>' : ''}<span class="fx-link-preview-action">${videoId ? '▶ Play video' : '↗ Open website'}</span></span>
    </a>`;
  }

  async function hydrateLinkPreviewCards(root) {
    if (!root) return;
    const cards = Array.from(root.querySelectorAll('[data-link-preview]'));
    await Promise.all(cards.map(async card => {
      const data = await getMessageLinkPreview(card.dataset.linkPreview);
      if (!data || !card.isConnected) return;
      const title = card.querySelector('[data-preview-title]');
      const description = card.querySelector('[data-preview-description]');
      const domain = card.querySelector('[data-preview-domain]');
      const image = card.querySelector('[data-preview-image]');
      if (title) title.textContent = data.title || data.siteName || new URL(data.url).hostname;
      if (description) description.textContent = data.description || (data.isVideo ? 'Watch this video.' : 'Open this website.');
      if (domain) domain.textContent = data.siteName || new URL(data.url).hostname;
      if (image && data.image && /^https:\/\//i.test(data.image)) {
        image.hidden = false;
        image.src = data.image;
        image.onerror = () => { image.hidden = true; };
      } else if (image) image.hidden = true;
      if (data.warning && !card.querySelector('.fx-link-preview-warning')) {
        const warning = document.createElement('small');
        warning.className = 'fx-link-preview-warning';
        warning.textContent = 'External link · check the address before opening';
        card.querySelector('.fx-link-preview-copy')?.appendChild(warning);
      }
    }));
  }

  function mentionQueryAtCaret(input) {
    const caret = input.selectionStart ?? input.value.length;
    const before = input.value.slice(0, caret);
    const match = before.match(/(^|[\s([{])@([A-Za-z0-9_.-]{0,30})$/);
    if (!match) return null;
    const start = caret - match[0].length + match[1].length;
    return { start, end: caret, query: match[2] };
  }

  function refreshMentionSuggestions() {
    const input = $('#message-input'), menu = $('#fx-chat-mention-menu');
    if (!input || !menu) return;
    const range = mentionQueryAtCaret(input);
    if (!range) { menu.hidden = true; activeMentionRange = null; return; }
    const query = range.query.toLowerCase();
    const matches = chatMembers.filter(member => member.username.toLowerCase().startsWith(query) || member.displayName.toLowerCase().includes(query)).slice(0, 7);
    if (!matches.length) { menu.hidden = true; activeMentionRange = null; return; }
    activeMentionRange = range;
    mentionActiveIndex = Math.min(mentionActiveIndex, matches.length - 1);
    menu.innerHTML = matches.map((member, index) => `<button type="button" class="fx-chat-mention-option${index === mentionActiveIndex ? ' is-active' : ''}" role="option" aria-selected="${index === mentionActiveIndex}" data-mention-user="${FX.esc(member.username)}"><span class="fx-chat-mention-avatar">${member.avatarUrl ? `<img src="${FX.esc(member.avatarUrl)}" alt="" loading="lazy">` : FX.esc(member.displayName.split(/\s+/).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase() || 'F')}</span><span><strong>${FX.esc(member.displayName)}</strong><small>@${FX.esc(member.username)}</small></span></button>`).join('');
    menu.hidden = false;
  }

  function chooseMention(username) {
    const input = $('#message-input'), menu = $('#fx-chat-mention-menu');
    const member = findMentionMember(username);
    if (!input || !member) return;
    const range = activeMentionRange || mentionQueryAtCaret(input);
    if (!range) return;
    const before = input.value.slice(0, range.start);
    const after = input.value.slice(range.end);
    const insertion = `@${member.username} `;
    input.value = before + insertion + after;
    const caret = before.length + insertion.length;
    input.focus();
    input.setSelectionRange(caret, caret);
    if (menu) menu.hidden = true;
    activeMentionRange = null;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function resolveMentionUserIds(value) {
    const ids = new Set();
    const byUsername = new Map(chatMembers.map(member => [member.username.toLowerCase(), member.id]));
    const pattern = /(?:^|[\s([{])@([A-Za-z0-9_][A-Za-z0-9_.-]{0,29})/g;
    let match;
    while ((match = pattern.exec(String(value || '')))) {
      const id = byUsername.get(match[1].toLowerCase());
      if (id) ids.add(id);
    }
    return Array.from(ids);
  }

  function updateDraftLinkPreviews() {
    const input = $('#message-input'), host = $('#fx-chat-draft-link-previews');
    if (!input || !host) return;
    const links = extractMessageUrls(input.value);
    if (!links.length || draftPreviewsHidden) { host.hidden = true; host.innerHTML = ''; return; }
    host.innerHTML = `<div class="fx-chat-draft-preview-heading"><span>Link preview</span><button type="button" data-dismiss-draft-previews aria-label="Hide link previews">Hide</button></div><div class="fx-chat-draft-preview-list">${links.map(link => makeLinkPreviewMarkup(link, true)).join('')}</div>`;
    host.hidden = false;
    hydrateLinkPreviewCards(host);
  }

  function scheduleDraftLinkPreviewUpdate() {
    if (draftPreviewTimer) clearTimeout(draftPreviewTimer);
    draftPreviewTimer = setTimeout(updateDraftLinkPreviews, 350);
  }

  function messageFileName(path) {
    const raw = String(path || '').split('/').pop() || 'Document';
    try { return decodeURIComponent(raw).replace(/^\d+-[a-f0-9-]+\./i, 'Attachment.'); }
    catch (_) { return raw; }
  }

  function summarizeReplyText(message) {
    if (message?.deleted_at) return 'This message was deleted';
    const body = String(message?.body || '').replace(/https?:\/\/\S+/gi, 'Link').replace(/\s+/g, ' ').trim();
    if (body) {
      const firstSentence = body.match(/^(.{1,110}?[.!?])(?:\s|$)/)?.[1];
      const compact = firstSentence || body;
      return compact.length > 82 ? `${compact.slice(0, 79).trimEnd()}…` : compact;
    }
    if (message?.media_type === 'image') return 'Photo attachment';
    if (message?.media_type === 'video') return 'Video attachment';
    if (isAudioMessage(message)) return 'Voice message';
    if (message?.media_type === 'document') return messageFileName(message.media_path);
    return 'Attachment';
  }

  function replyPreviewMarkup(message, mediaUrl) {
    if (!message) return '';
    const author = message.system_label || message.profiles?.display_name || message.profiles?.username || 'Member';
    const summary = summarizeReplyText(message);
    const thumbnail = message.media_type === 'image' && mediaUrl
      ? `<img class="message-reply-preview-thumb" src="${FX.esc(mediaUrl)}" alt="" loading="lazy">`
      : `<span class="message-reply-preview-thumb is-icon" aria-hidden="true">${message.media_type === 'video' ? '▶' : isAudioMessage(message) ? '♫' : message.media_type === 'document' ? '▤' : '↳'}</span>`;
    return `<button type="button" class="message-reply-preview" data-jump-to-message="${FX.esc(message.id)}" aria-label="View original message from ${FX.esc(author)}">
      ${thumbnail}<span class="message-reply-preview-copy"><b>${FX.esc(author)}</b><small>${FX.esc(summary)}</small></span><span class="message-reply-preview-arrow" aria-hidden="true">View ↗</span>
    </button>`;
  }

  function setupReplyNavigation(host) {
    if (!host || host.dataset.replyNavigationReady === 'true') return;
    host.dataset.replyNavigationReady = 'true';
    host.addEventListener('click', event => {
      const callButton = event.target.closest('[data-call-record-action]');
      const callCard = event.target.closest('[data-call-record-card]');
      if (callButton || callCard) {
        event.preventDefault();
        event.stopPropagation();
        const callId = callButton?.dataset.callRecordAction || callCard?.dataset.callRecordCard;
        handleCallRecordAction(callId, callButton?.dataset.callRecordCommand || 'open').catch(error => FX.toast(error?.message || 'Could not open this call record.'));
        return;
      }
      const expandButton = event.target.closest('[data-message-expand]');
      if (expandButton) {
        event.preventDefault();
        event.stopPropagation();
        const body = expandButton.closest('.fx-message-expandable');
        if (!body) return;
        const expanded = body.classList.toggle('is-expanded');
        body.classList.toggle('is-collapsed', !expanded);
        expandButton.setAttribute('aria-expanded', String(expanded));
        expandButton.textContent = expanded ? 'See less' : 'See all';
        return;
      }
      const preview = event.target.closest('[data-jump-to-message]');
      if (!preview) return;
      event.preventDefault();
      event.stopPropagation();
      const targetId = preview.dataset.jumpToMessage;
      const original = Array.from(host.querySelectorAll('.message-bubble')).find(item => item.dataset.messageId === targetId);
      if (!original) {
        FX.toast('The original message is not available in this chat view.');
        return;
      }
      original.scrollIntoView({ behavior: 'smooth', block: 'center' });
      original.classList.remove('is-original-highlight');
      void original.offsetWidth;
      original.classList.add('is-original-highlight');
      window.setTimeout(() => original.classList.remove('is-original-highlight'), 1900);
    });
  }

  function formatCallDuration(startAt, endAt) {
    if (!startAt || !endAt) return '';
    const start = new Date(startAt).getTime();
    const end = new Date(endAt).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return '';
    const seconds = Math.floor((end - start) / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    return hours
      ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
      : `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  }

  function formatCallTimestamp(value) {
    if (!value) return '';
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';
    try {
      return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
    } catch (_) {
      return date.toLocaleString();
    }
  }

  async function fetchCallRecords() {
    if (isGroupChat || !cid || !FX.client || !FX.user?.id) return [];
    try {
      const { data, error } = await FX.client.from('frnxup_calls')
        .select('id,conversation_id,caller_id,callee_id,call_type,status,created_at,answered_at,ended_at')
        .eq('conversation_id', cid)
        .order('created_at', { ascending: true })
        .limit(100);
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.warn('[Frnxup call history] Call records could not be loaded:', error?.message || error);
      return callHistoryRows || [];
    }
  }

  function getCallHistorySignature(rows) {
    return (rows || []).map(row => [row.id, row.status, row.answered_at || '', row.ended_at || ''].join(':')).join('|');
  }

  async function pollCallRecords() {
    if (document.visibilityState === 'hidden' || !cid || isGroupChat) return;
    try {
      const rows = await fetchCallRecords();
      const signature = getCallHistorySignature(rows);
      if (signature !== callHistorySignature) {
        callHistoryRows = rows;
        callHistorySignature = signature;
        await loadMessages(true, rows);
      }
    } catch (error) {
      console.warn('[Frnxup call history] Refresh failed:', error?.message || error);
    }
  }

  function renderCallRecord(call) {
    const outgoing = call.caller_id === FX.user.id;
    const type = call.call_type === 'video' ? 'video' : 'voice';
    const typeLabel = type === 'video' ? 'Video call' : 'Voice call';
    const directionLabel = outgoing ? 'Outgoing' : 'Incoming';
    let stateLabel = 'Completed';
    let statusClass = 'is-completed';
    let actionLabel = 'View details';
    let buttonCommand = 'open';
    let liveDuration = '';
    let duration = '';

    if (call.status === 'ringing') {
      stateLabel = outgoing ? 'Calling' : 'Incoming';
      statusClass = 'is-ongoing';
      actionLabel = outgoing ? 'View call' : 'Answer';
    } else if (call.status === 'accepted') {
      stateLabel = 'Ongoing';
      statusClass = 'is-ongoing';
      actionLabel = 'Join call';
      liveDuration = call.answered_at ? `<small class="fx-call-record-live-duration" data-call-duration-start="${FX.esc(call.answered_at)}">${FX.esc(formatCallDuration(call.answered_at, new Date().toISOString()))}</small>` : '<small>In progress</small>';
    } else if (call.status === 'no_answer') {
      stateLabel = outgoing ? 'No answer' : 'Missed';
      statusClass = 'is-missed';
      actionLabel = 'Call back';
      buttonCommand = 'callback';
    } else if (call.status === 'rejected') {
      stateLabel = outgoing ? 'Declined' : 'You declined';
      statusClass = 'is-neutral';
      actionLabel = 'View details';
    } else if (call.status === 'cancelled') {
      stateLabel = outgoing ? 'Cancelled' : 'Caller cancelled';
      statusClass = 'is-neutral';
      actionLabel = 'View details';
    } else if (call.status === 'ended') {
      if (call.answered_at) {
        stateLabel = 'Completed';
        statusClass = 'is-completed';
        duration = formatCallDuration(call.answered_at, call.ended_at);
        actionLabel = 'View details';
      } else {
        stateLabel = outgoing ? 'Cancelled' : 'Missed';
        statusClass = outgoing ? 'is-neutral' : 'is-missed';
        actionLabel = outgoing ? 'View details' : 'Call back';
        buttonCommand = outgoing ? 'open' : 'callback';
      }
    }

    const icon = type === 'video'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="13.5" height="14" rx="3"></rect><path d="m16 10 5.5-3.5v11L16 14"></path></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.2 10 6.8 8.1 9.2a14 14 0 0 0 6.7 6.7l2.4-1.9 3.6 2.8-.6 3.3a2 2 0 0 1-2.2 1.6A18.4 18.4 0 0 1 2.3 6a2 2 0 0 1 1.6-2.2z"></path></svg>';
    const directionIcon = outgoing ? '↗' : '↙';
    const statusIcon = call.status === 'no_answer' || (call.status === 'ended' && !call.answered_at && !outgoing)
      ? '<span class="fx-call-record-status-icon is-missed" aria-hidden="true">↙</span>'
      : ['ringing', 'accepted'].includes(call.status)
        ? '<span class="fx-call-record-status-icon is-live" aria-hidden="true">●</span>'
        : call.status === 'ended' && call.answered_at
          ? '<span class="fx-call-record-status-icon" aria-hidden="true">✓</span>'
          : '<span class="fx-call-record-status-icon" aria-hidden="true">–</span>';
    const detail = duration ? `Duration · ${duration}` : call.answered_at ? `Started · ${formatCallTimestamp(call.answered_at)}` : `Placed · ${formatCallTimestamp(call.created_at)}`;
    return `<article class="fx-call-record ${statusClass}" data-call-record-card="${FX.esc(call.id)}" data-call-id="${FX.esc(call.id)}">
      <span class="fx-call-record-icon" aria-hidden="true">${icon}<i>${directionIcon}</i></span>
      <span class="fx-call-record-copy"><b>${typeLabel}</b><span>${statusIcon}<span>${directionLabel} · ${FX.esc(stateLabel)}</span></span><small>${FX.esc(detail)}</small>${liveDuration}</span>
      <button type="button" class="fx-call-record-action" data-call-record-action="${FX.esc(call.id)}" data-call-record-command="${buttonCommand}" aria-label="${FX.esc(actionLabel)}: ${typeLabel}">${FX.esc(actionLabel)}</button>
    </article>`;
  }

  function ensureCallRecordLayer() {
    if (callRecordLayer && document.body.contains(callRecordLayer)) return callRecordLayer;
    const layer = document.createElement('div');
    layer.className = 'fx-call-record-layer';
    layer.id = 'fx-call-record-layer';
    layer.hidden = true;
    layer.innerHTML = `<section class="fx-call-record-dialog" role="dialog" aria-modal="true" aria-labelledby="fx-call-record-title">
      <button type="button" class="fx-call-record-close" data-call-record-close aria-label="Close call details">×</button>
      <div class="fx-call-record-detail-icon" id="fx-call-record-detail-icon" aria-hidden="true">☎</div>
      <p class="fx-call-record-detail-eyebrow" id="fx-call-record-direction">CALL HISTORY</p>
      <h2 id="fx-call-record-title">Call details</h2>
      <p class="fx-call-record-detail-status" id="fx-call-record-status"></p>
      <dl><div><dt>Contact</dt><dd id="fx-call-record-contact"></dd></div><div><dt>Started</dt><dd id="fx-call-record-date"></dd></div><div><dt>Duration</dt><dd id="fx-call-record-duration"></dd></div></dl>
      <p class="fx-call-record-detail-note" id="fx-call-record-note"></p>
      <button type="button" class="fx-call-record-callback" id="fx-call-record-callback">Call back</button>
    </section>`;
    document.body.appendChild(layer);
    layer.addEventListener('click', event => {
      if (event.target === layer || event.target.closest('[data-call-record-close]')) {
        layer.hidden = true;
        callRecordDetail = null;
        return;
      }
      if (event.target.closest('#fx-call-record-callback') && callRecordDetail) {
        const selected = callRecordDetail;
        layer.hidden = true;
        callRecordDetail = null;
        startCall(selected.call_type === 'video' ? 'video' : 'voice');
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !layer.hidden) {
        layer.hidden = true;
        callRecordDetail = null;
      }
    });
    callRecordLayer = layer;
    return layer;
  }

  function showCallRecordDetails(call) {
    if (!call) return;
    const layer = ensureCallRecordLayer();
    callRecordDetail = call;
    const type = call.call_type === 'video' ? 'video' : 'voice';
    const title = type === 'video' ? 'Video call' : 'Voice call';
    const outgoing = call.caller_id === FX.user.id;
    const isAnswered = !!call.answered_at;
    const duration = isAnswered && call.ended_at ? formatCallDuration(call.answered_at, call.ended_at) : '';
    const missed = call.status === 'no_answer' || (!isAnswered && call.status === 'ended' && !outgoing);
    const status = call.status === 'ringing' ? (outgoing ? 'Calling' : 'Incoming call') : call.status === 'accepted' ? 'Ongoing' : missed ? 'Missed call' : call.status === 'rejected' ? (outgoing ? 'Declined' : 'You declined') : call.status === 'cancelled' ? 'Cancelled' : isAnswered ? 'Completed' : 'Ended';
    const icon = callElement('fx-call-record-detail-icon');
    if (icon) icon.innerHTML = type === 'video' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="13.5" height="14" rx="3"></rect><path d="m16 10 5.5-3.5v11L16 14"></path></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.2 10 6.8 8.1 9.2a14 14 0 0 0 6.7 6.7l2.4-1.9 3.6 2.8-.6 3.3a2 2 0 0 1-2.2 1.6A18.4 18.4 0 0 1 2.3 6a2 2 0 0 1 1.6-2.2z"></path></svg>';
    callElement('fx-call-record-direction').textContent = `${outgoing ? 'Outgoing' : 'Incoming'} call`;
    callElement('fx-call-record-title').textContent = title;
    callElement('fx-call-record-status').textContent = status;
    callElement('fx-call-record-contact').textContent = currentPeerName || 'Frnxup member';
    callElement('fx-call-record-date').textContent = formatCallTimestamp(call.answered_at || call.created_at) || '—';
    callElement('fx-call-record-duration').textContent = duration || (call.status === 'accepted' ? 'In progress' : '—');
    callElement('fx-call-record-note').textContent = call.status === 'accepted' ? 'This call is active. Use Join call in the chat when the live session is available on this device.' : 'Call activity is saved in this conversation. It does not contain an audio or video recording.';
    const callback = callElement('fx-call-record-callback');
    callback.hidden = call.status === 'accepted' || call.status === 'ringing';
    callback.textContent = `Call back · ${type}`;
    layer.hidden = false;
  }

  async function handleCallRecordAction(callId, command) {
    const call = callHistoryRows.find(row => row.id === callId);
    if (!call) {
      FX.toast('This call record is no longer available. Refresh the conversation and try again.');
      return;
    }
    if (command === 'callback') {
      await startCall(call.call_type === 'video' ? 'video' : 'voice');
      return;
    }
    if (call.status === 'ringing' || call.status === 'accepted') {
      if (activeCall?.id === call.id) { restoreCallWindow(); return; }
      if (incomingCall?.id === call.id) {
        showCallWindow({ type: call.call_type, peerName: incomingCall.peerName || currentPeerName, peerAvatar: incomingCall.peerAvatar || currentPeerAvatarUrl }, 'incoming');
        return;
      }
      if (call.status === 'ringing' && call.callee_id === FX.user.id) {
        await handleIncomingCall(call);
        if (incomingCall?.id === call.id) return;
      }
      showCallRecordDetails(call);
      callElement('fx-call-record-status').textContent = call.status === 'accepted' ? 'This call is still marked ongoing, but its live media session is not available on this device.' : 'The call invitation is no longer ringing on this device.';
      callElement('fx-call-record-note').textContent = 'You can close this panel and start a new call when the other participant is available.';
      return;
    }
    showCallRecordDetails(call);
  }

  function updateCallRecordTimers() {
    document.querySelectorAll('[data-call-duration-start]').forEach(node => {
      const value = node.getAttribute('data-call-duration-start');
      node.textContent = formatCallDuration(value, new Date().toISOString());
    });
  }

  function formatVoiceClock(value) {
    const seconds = Math.max(0, Math.floor(Number(value) || 0));
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function voiceWaveBarsMarkup() {
    const heights = [8, 13, 19, 11, 24, 15, 30, 18, 25, 12, 21, 15, 28, 10, 18, 8];
    return heights.map(height => `<i style="--bar-height:${height}px"></i>`).join('');
  }

  function renderVoiceMessageMarkup(url) {
    return `<div class="fx-chat-voice-message" data-fx-voice-message>
      <button type="button" class="fx-chat-voice-message-play" data-voice-play aria-label="Play voice message" title="Play voice message">▶</button>
      <div class="fx-chat-voice-message-track">
        <div class="fx-chat-voice-message-wave" data-voice-wave aria-hidden="true">${voiceWaveBarsMarkup()}</div>
        <div class="fx-chat-voice-message-meta"><span data-voice-current>0:00</span><span>/</span><span data-voice-duration>--:--</span></div>
      </div>
      <audio class="fx-chat-voice-message-audio" src="${FX.esc(url)}" preload="metadata"></audio>
    </div>`;
  }

  function updateVoiceMessagePlayer(audio) {
    const card = audio && audio.closest('[data-fx-voice-message]');
    if (!card) return;
    const current = card.querySelector('[data-voice-current]');
    const duration = card.querySelector('[data-voice-duration]');
    const wave = card.querySelector('[data-voice-wave]');
    const play = card.querySelector('[data-voice-play]');
    const total = Number.isFinite(audio.duration) ? audio.duration : 0;
    const position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    if (current) current.textContent = formatVoiceClock(position);
    if (duration) duration.textContent = total ? formatVoiceClock(total) : '--:--';
    if (wave) wave.style.setProperty('--fx-voice-progress', `${total ? Math.min(100, position / total * 100) : 0}%`);
    if (play) {
      play.textContent = audio.paused ? '▶' : 'Ⅱ';
      play.setAttribute('aria-label', audio.paused ? 'Play voice message' : 'Pause voice message');
      play.title = audio.paused ? 'Play voice message' : 'Pause voice message';
    }
    card.classList.toggle('is-playing', !audio.paused);
  }

  function setupVoiceMessagePlayers(host) {
    if (!host) return;
    host.querySelectorAll('video.fx-chat-message-video').forEach(video => {
      const source = video.getAttribute('src') || '';
      if (!/\.webm(?:[?#]|$)/i.test(source) || video.dataset.fxAudioProbe === 'true' || typeof fetch !== 'function') return;
      video.dataset.fxAudioProbe = 'true';
      video.classList.add('fx-chat-audio-probing');
      fetch(source, { method: 'HEAD' }).then(response => {
        const contentType = String(response.headers.get('content-type') || '').toLowerCase();
        if (response.ok && contentType.startsWith('audio/')) {
          const wrapper = document.createElement('div');
          wrapper.innerHTML = renderVoiceMessageMarkup(source);
          const voiceCard = wrapper.firstElementChild;
          const bubble = video.closest('.message-bubble');
          if (bubble) { bubble.classList.add('has-voice-message'); bubble.setAttribute('data-media-type', 'audio'); }
          const row = video.closest('.fx-chat-message-row');
          const shareButton = row?.querySelector('[data-media-share]');
          if (shareButton) { shareButton.setAttribute('aria-label', 'Share audio with friends'); shareButton.setAttribute('title', 'Share audio with friends'); }
          if (voiceCard && video.parentNode) video.parentNode.replaceChild(voiceCard, video);
          setupVoiceMessagePlayers(host);
        } else video.classList.remove('fx-chat-audio-probing');
      }).catch(() => video.classList.remove('fx-chat-audio-probing'));
    });
    host.querySelectorAll('.fx-chat-voice-message-audio').forEach(audio => {
      if (audio.dataset.fxVoiceReady === 'true') return;
      audio.dataset.fxVoiceReady = 'true';
      ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended'].forEach(name => {
        audio.addEventListener(name, () => updateVoiceMessagePlayer(audio));
      });
      audio.addEventListener('ended', () => { audio.currentTime = 0; updateVoiceMessagePlayer(audio); });
      updateVoiceMessagePlayer(audio);
    });
    if (host.dataset.fxVoiceClickReady === 'true') return;
    host.dataset.fxVoiceClickReady = 'true';
    host.addEventListener('click', async event => {
      const button = event.target.closest('[data-voice-play]');
      if (!button || !host.contains(button)) return;
      const card = button.closest('[data-fx-voice-message]');
      const audio = card && card.querySelector('.fx-chat-voice-message-audio');
      if (!audio) return;
      event.preventDefault();
      event.stopPropagation();
      if (audio.paused) {
        host.querySelectorAll('.fx-chat-voice-message-audio').forEach(other => { if (other !== audio) other.pause(); });
        try { await audio.play(); } catch (_) { FX.toast('This voice message could not be played on this device.'); }
      } else audio.pause();
      updateVoiceMessagePlayer(audio);
    });
  }

  async function loadMessages(preserveScroll = false, prefetchedCallRows = null) {
    const host = $('#chat-messages');
    const previousScrollTop = host.scrollTop;
    const wasNearBottom = host.scrollHeight - host.scrollTop - host.clientHeight < 90;
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
    const baseSelect = 'id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,system_label,system_card,profiles!messages_sender_id_fkey(username,display_name),message_receipts(user_id,read_at)';
    let result = await FX.client.from('messages')
      .select(messageSchemaEnhanced ? `${baseSelect},mentioned_user_ids,link_previews_disabled` : baseSelect)
      .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500);
    if (result.error && messageSchemaEnhanced && /mentioned_user_ids|link_previews_disabled|schema cache|column .* does not exist/i.test(result.error.message || '')) {
      messageSchemaEnhanced = false;
      result = await FX.client.from('messages').select(baseSelect)
        .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500);
    }
    const { data, error } = result;
    if (error) {
      FXStates.fail(host, error, { retry: loadMessages });
      return;
    }
    const hiddenKey = `frnxup:hidden-messages:v1:${FX.user.id}:${cid}`;
    let hiddenIds = [];
    try { hiddenIds = JSON.parse(localStorage.getItem(hiddenKey) || '[]'); } catch (_) { hiddenIds = []; }
    try {
      const { data: hiddenRows, error: hiddenError } = await FX.client.from('message_hidden_for').select('message_id').eq('user_id', FX.user.id);
      if (!hiddenError) hiddenIds = Array.from(new Set(hiddenIds.concat((hiddenRows || []).map(row => row.message_id))));
    } catch (_) {}
    const visibleData = (data || []).filter(message => !hiddenIds.includes(message.id));
    const callRows = isGroupChat ? [] : (prefetchedCallRows || await fetchCallRecords());
    callHistoryRows = callRows;
    callHistorySignature = getCallHistorySignature(callRows);
    const urls = await Promise.all(visibleData.map(message => FX.mediaUrl(message.media_path)));
    const messageMap = new Map(visibleData.map(message => [message.id, message]));
    const mediaUrlById = new Map(visibleData.map((message, index) => [message.id, urls[index]]));
    setupReplyNavigation(host);
    if (!visibleData.length && !callRows.length) { FXStates.empty(host, { title: 'Start the conversation', message: (data || []).length ? 'You have hidden the messages in this conversation.' : 'There are no messages in this chat yet.' }); return; }
    const timelineItems = [
      ...visibleData.map(message => ({ kind: 'message', row: message })),
      ...callRows.map(call => ({ kind: 'call', row: call }))
    ].sort((left, right) => new Date(left.row.created_at).getTime() - new Date(right.row.created_at).getTime());
    host.innerHTML = timelineItems.map(item => {
      if (item.kind === 'call') return renderCallRecord(item.row);
      const message = item.row;
      const own = message.sender_id === FX.user.id;
      const text = message.deleted_at ? 'This message was deleted' : message.body;
      const receiptRows = (message.message_receipts || []).filter(receipt => peerReceiptUserIds.includes(receipt.user_id));
      const seen = receiptRows.filter(receipt => receipt.read_at).length;
      const allRecipientsSeen = receiptRows.length > 0 && seen >= receiptRows.length;
      const receiptLabel = allRecipientsSeen ? `Seen by all ${receiptRows.length} recipient${receiptRows.length === 1 ? '' : 's'}` : 'Sent';
      const statusMarkup = own ? `<span class="fx-message-status${allRecipientsSeen ? ' is-read' : ' is-sent'}" role="img" aria-label="${receiptLabel}" title="${receiptLabel}"><svg viewBox="0 0 20 14" aria-hidden="true">${allRecipientsSeen ? '<path d="M1.5 7.2 4.8 10.5 11.1 4.2"></path><path d="M8.4 7.2 11.7 10.5 18.2 3.9"></path>' : '<path d="M4.2 7.2 7.5 10.5 15.8 2.5"></path>'}</svg></span>` : '';
      const partialSeen = own && isGroupChat && seen > 0 && !allRecipientsSeen ? `<span class="fx-message-seen-detail">Seen by ${seen}/${receiptRows.length}</span>` : '';
      const reply = message.reply_to ? messageMap.get(message.reply_to) : null;
      const replyPreview = reply ? replyPreviewMarkup(reply, mediaUrlById.get(reply.id)) : '';
      const author = message.system_label || message.profiles?.display_name || message.profiles?.username || 'Member';
      const rawCard=message.system_card&&typeof message.system_card==='object'?message.system_card:null;
      const cardUrl=value=>{const u=String(value||'');return u.startsWith('/Asset/celebrations/')||/^https:\/\//i.test(u)?u:''};
      let celebrationAnimations=true;try{celebrationAnimations=JSON.parse(localStorage.getItem('frnxup:celebrations:v1')||'{"event_animations_enabled":true}').event_animations_enabled!==false;}catch(_){}
      const cardMedia=rawCard?(celebrationAnimations?(cardUrl(rawCard.animation_url)||cardUrl(rawCard.image_url)):cardUrl(rawCard.image_url)):'';
      const cardHtml=rawCard?`<div class="fx-system-card" style="--card-accent:${FX.esc(/^#[0-9A-Fa-f]{6}$/.test(rawCard.accent||'')?rawCard.accent:'#76519B')}"><div class="fx-system-label">${FX.esc(message.system_label||'Frnxup Celebration')}</div>${cardMedia?`<img src="${cardMedia}" alt="${FX.esc(rawCard.title||'Celebration greeting')}" loading="lazy">`:''}<h4>${FX.esc(rawCard.emoji||'🎉')} ${FX.esc(rawCard.title||'A special greeting')}</h4><p>${FX.esc(rawCard.body||text||'')}</p></div>`:'';
      const linkPreviews = !rawCard && !message.deleted_at && !message.link_previews_disabled ? extractMessageUrls(text).map(makeLinkPreviewMarkup).join('') : '';
      const messageMediaUrl = mediaUrlById.get(message.id) || '';
      const mediaMarkup = messageMediaUrl && !message.deleted_at ? (message.media_type === 'video' ? `<video class="fx-chat-message-video" src="${FX.esc(messageMediaUrl)}" controls playsinline preload="metadata"></video>` : isAudioMessage(message) ? renderVoiceMessageMarkup(messageMediaUrl) : message.media_type === 'document' ? `<a class="fx-chat-document" href="${FX.esc(messageMediaUrl)}" target="_blank" rel="noopener" download><span class="fx-chat-document-icon" aria-hidden="true">↧</span><span><b>${FX.esc(messageFileName(message.media_path))}</b><small>Open document</small></span></a>` : `<img src="${FX.esc(messageMediaUrl)}" alt="Message attachment" loading="lazy">`) : '';
      const bodyMarkup = cardHtml || (text ? renderMessageBodyMarkup(text) : '');
      const imageWithText = message.media_type === 'image' && Boolean(messageMediaUrl) && Boolean(text) && !cardHtml;
      const shareableMedia = Boolean(message.media_path && message.media_type && messageMediaUrl && !message.deleted_at && !rawCard);
      const bubbleMarkup = `<article class="message-bubble ${own ? 'mine' : ''} ${isAudioMessage(message) ? 'has-voice-message' : ''} ${rawCard?'fx-message-card-bubble':''}" data-message-id="${FX.esc(message.id)}" data-message-author="${FX.esc(author)}" data-message-mine="${own ? 'true' : 'false'}" data-message-deleted="${message.deleted_at ? 'true' : 'false'}" data-media-path="${shareableMedia ? FX.esc(message.media_path) : ''}" data-media-type="${shareableMedia ? FX.esc(message.media_type) : ''}" style="align-self:${own ? 'flex-end' : 'flex-start'}">
        ${!rawCard?`<b class="message-author">${FX.esc(own ? 'You' : author)}</b>`:''}
        ${replyPreview}
        ${imageWithText ? `${mediaMarkup}${bodyMarkup}` : `${bodyMarkup}${mediaMarkup}`}
        ${linkPreviews ? `<div class="fx-message-link-previews">${linkPreviews}</div>` : ''}
        <small class="message-time"><span>${FX.esc(FX.relative(message.created_at))}${message.edited_at ? ' · edited' : ''}</span>${statusMarkup}${partialSeen}</small>
      </article>`;
      if (!shareableMedia) return bubbleMarkup;
      const shareLabel = `Share ${mediaKindLabel(message.media_type).toLowerCase()} with friends`;
      return `<div class="fx-chat-message-row ${own ? 'is-mine' : 'is-other'}">${bubbleMarkup}<button type="button" class="fx-chat-message-share" data-media-share="${FX.esc(message.id)}" aria-label="${FX.esc(shareLabel)}" title="${FX.esc(shareLabel)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.7 10.5 6.6-4M8.7 13.5l6.6 4"></path></svg></button></div>`;
    }).join('') || '<div class="empty">Start the conversation.</div>';
    hydrateLinkPreviewCards(host);
    setupMessageGestures(host);
    setupMediaShareInteractions(host);
    setupVoiceMessagePlayers(host);
    if (preserveScroll && !wasNearBottom) host.scrollTop = previousScrollTop;
    else host.scrollTop = host.scrollHeight;
    const unread = (data || []).filter(message => message.sender_id !== FX.user.id && !(message.message_receipts || []).some(receipt => receipt.user_id === FX.user.id && receipt.read_at));
    // A receipt means the member actually viewed the open conversation, not merely that it loaded in a background tab.
    if (unread.length && document.visibilityState !== 'hidden') {
      await FX.client.from('message_receipts').upsert(unread.map(message => ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() })), { onConflict: 'message_id,user_id' });
    }
  }

  window.FrnxupRefreshChatMessages = () => loadMessages(true);

  function messageMediaType(file) {
    const type = String(file?.type || '').toLowerCase();
    const name = String(file?.name || '').toLowerCase();
    if (type.startsWith('video/')) return 'video';
        if (type.startsWith('audio/') || /^voice[-_]/i.test(name) || /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(name)) return 'audio';
        if (/\.(mp4|mov|webm|m4v|3gp)$/i.test(name)) return 'video';
    if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(name)) return 'image';
    if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(name)) return 'document';
    throw new Error('Choose an image, video, audio file, GIF or supported document.');
  }

  function clearAttachmentPreview() {
    if (attachmentPreviewUrl) {
      URL.revokeObjectURL(attachmentPreviewUrl);
      attachmentPreviewUrl = null;
    }
    const mediaHost = $('#message-attachment-media');
    if (mediaHost) mediaHost.innerHTML = '';
    const attachmentName = $('#message-attachment-name');
    const attachmentPreview = $('#message-attachment-preview');
    if (attachmentName) attachmentName.textContent = '';
    if (attachmentPreview) attachmentPreview.hidden = true;
  }

  function updateAttachmentPreview(file) {
    const mediaHost = $('#message-attachment-media');
    const attachmentName = $('#message-attachment-name');
    const attachmentPreview = $('#message-attachment-preview');
    if (!file || !mediaHost || !attachmentPreview) {
      clearAttachmentPreview();
      return;
    }
    if (attachmentPreviewUrl) URL.revokeObjectURL(attachmentPreviewUrl);
    attachmentPreviewUrl = URL.createObjectURL(file);
    mediaHost.innerHTML = '';
    let type = 'document';
    try { type = messageMediaType(file); } catch (_) {}
    if (type === 'image' || type === 'video' || type === 'audio') {
      const media = document.createElement(type === 'image' ? 'img' : type);
      media.className = `fx-chat-attachment-preview-${type}`;
      media.src = attachmentPreviewUrl;
      if (type === 'image') media.alt = 'Selected image preview';
      if (type === 'video') { media.muted = true; media.controls = true; media.playsInline = true; media.preload = 'metadata'; }
      if (type === 'audio') { media.controls = true; media.preload = 'metadata'; }
      mediaHost.appendChild(media);
    } else {
      const icon = document.createElement('span');
      icon.className = 'fx-chat-attachment-preview-file-icon';
      icon.textContent = /\.pdf$/i.test(file.name || '') ? 'PDF' : 'FILE';
      mediaHost.appendChild(icon);
    }
    if (attachmentName) attachmentName.textContent = file.name || 'Selected attachment';
    attachmentPreview.hidden = false;
  }

  async function sendMessage(overrideFile = null) {
    const input = $('#message-input');
    const fileInput = $('#message-file');
    if (!input) {
      FX.toast('The message composer is unavailable. Refresh the conversation and try again.');
      return false;
    }
    const body = input.value.trim();
    const file = overrideFile || fileInput?.files?.[0] || null;
    if (!body && !file) return false;
    try {
      let path = null;
      let type = null;
      if (file) {
        type = messageMediaType(file);
        path = await FX.upload(file, 'messages');
      }
      const mentionIds = resolveMentionUserIds(body);
      const messagePayload = { conversation_id: cid, sender_id: FX.user.id, body, media_path: path, media_type: type, reply_to: replyTo };
      let insertResult;
      if (messageSchemaEnhanced) {
        insertResult = await FX.client.from('messages').insert({ ...messagePayload, mentioned_user_ids: mentionIds, link_previews_disabled: draftPreviewsHidden });
        if (insertResult.error && /mentioned_user_ids|link_previews_disabled|schema cache|column .* does not exist/i.test(insertResult.error.message || '')) {
          messageSchemaEnhanced = false;
          insertResult = await FX.client.from('messages').insert(messagePayload);
        }
      } else insertResult = await FX.client.from('messages').insert(messagePayload);
      if (insertResult.error) throw insertResult.error;

      // The composer markup can differ between cached and current page versions.
      // Sending must remain successful even when an optional preview element is absent.
      input.value = '';
      input.style.height = '';
      draftPreviewsHidden = false;
      if (draftPreviewTimer) clearTimeout(draftPreviewTimer);
      updateDraftLinkPreviews();
      const mentionMenu = $('#fx-chat-mention-menu');
      if (mentionMenu) mentionMenu.hidden = true;
      if (fileInput) fileInput.value = '';
      const replyContext = $('#reply-context');
      clearAttachmentPreview();
      if (replyContext) {
        replyContext.textContent = '';
        replyContext.classList.remove('is-visible');
      }
      replyTo = null;
      await loadMessages();
      return true;
    } catch (error) {
      FX.toast(error.message || 'Your message could not be sent. Please try again.');
      return false;
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try { await FX.loadUser(); } catch(initError) { const host=$('#conversation-list')||$('#chat-messages');if(host)FXStates.fail(host,initError,{retry:()=>location.reload(),title:'Messaging could not be initialized'});return; }
    if (!FX.user) {
      const next = encodeURIComponent(location.pathname + location.search);
      const host=$('#conversation-list')||$('#chat-messages');
      if(host)FXStates.render(host,'auth',{title:'Sign in to view messages',message:'Your conversations and message history are available after you sign in.',href:`/Auth/index.html?next=${next}`});
      return;
    }
    if (FX.settings.messaging_enabled === false) {
      const host=$('#conversation-list')||$('#chat-messages');if(host)FXStates.render(host,'unavailable',{title:'Messaging is temporarily disabled',message:'Frnxup administrators have temporarily turned off messaging.'});
      return;
    }

    if ($('#conversation-list')) {
      if (showArchivedConversations) {
        const title = document.querySelector('.messages-titlebar h1');
        if (title) title.textContent = 'Archived messages';
        const newChatButton = $('#new-chat');
        if (newChatButton) newChatButton.hidden = true;
        const archiveLink = $('#messages-archive-link');
        if (archiveLink) archiveLink.hidden = true;
        const inboxLink = $('#messages-inbox-link');
        if (inboxLink) inboxLink.hidden = false;
        const requestLink = document.querySelector('.fx-message-requests-link');
        if (requestLink) requestLink.hidden = true;
        const roomLink = document.querySelector('.fx-message-requests-link + .room-chat-link');
        if (roomLink) roomLink.hidden = true;
      }
      await loadConversations();
      $('#new-chat').addEventListener('click', () => {
        $('#chat-modal').classList.add('open');
        setChatKind('dm');
        $('#chat-friend-search').focus();
      });
      $('#close-chat-modal').addEventListener('click', () => $('#chat-modal').classList.remove('open'));
      $('#chat-modal').addEventListener('click', event => { if (event.target.id === 'chat-modal') $('#chat-modal').classList.remove('open'); });
      FX.qsa('[data-chat-kind]').forEach(button => { if(button.dataset.chatKind==='room' && FX.settings.rooms_enabled===false){button.disabled=true;button.title='Room Chat is temporarily unavailable.';} button.addEventListener('click', () => {if(!button.disabled)setChatKind(button.dataset.chatKind);}); });
      $('#chat-friend-search').addEventListener('input', searchFriends);
      $('#chat-friend-results').addEventListener('click', event => {
        if (event.target.closest('[data-load-more-friends]')) {
          searchFriends(false);
          return;
        }
        const button = event.target.closest('[data-person]');
        if (!button) return;
        const id = button.dataset.person;
        const name = button.querySelector('.grow b')?.textContent || 'Friend';
        if (selectedFriends.includes(id)) selectedFriends = selectedFriends.filter(value => value !== id);
        else if (chatKind === 'dm') selectedFriends = [id];
        else if (selectedFriends.length < 1999) selectedFriends.push(id);
        else FX.toast('A Room can contain at most 2,000 members, including its creator.');
        selectedNames.set(id, name);
        renderSelected();
        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(row => {
          const selected = selectedFriends.includes(row.dataset.person);
          row.classList.toggle('picked', selected);
          row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
        });
      });
      $('#selected-friends').addEventListener('click', event => {
        const button = event.target.closest('[data-unselect-person]');
        if (!button) return;
        selectedFriends = selectedFriends.filter(id => id !== button.dataset.unselectPerson);
        renderSelected();
        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(row => {
          const selected = selectedFriends.includes(row.dataset.person);
          row.classList.toggle('picked', selected);
          row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
        });
      });
      $('#start-dm').addEventListener('click', () => createChat('dm'));
      $('#start-group').addEventListener('click', () => createChat('room'));
      $('#open-room-chat-create')?.addEventListener('click', () => { $('#chat-modal').classList.add('open'); setChatKind('room'); $('#chat-friend-search').focus(); });
      $('#toggle-chat-search').addEventListener('click', () => {
        const wrap = $('#chat-search-wrap');
        wrap.hidden = !wrap.hidden;
        if (!wrap.hidden) $('#chat-search').focus();
        else $('#chat-search').value = '';
        document.querySelectorAll('[data-conversation-row]').forEach(row => row.hidden = false);
      });
      $('#chat-search').addEventListener('input', event => {
        const q = event.target.value.toLowerCase();
        document.querySelectorAll('[data-conversation-row]').forEach(row => row.hidden = !row.textContent.toLowerCase().includes(q));
      });
      $('#conversation-list').addEventListener('click', async event => {
        const restore = event.target.closest('[data-restore-conversation]');
        if (restore) {
          restore.disabled = true;
          try {
            const { error } = await FX.client.from('conversation_members').update({ archived_at: null }).eq('conversation_id', restore.dataset.restoreConversation).eq('user_id', FX.user.id);
            if (error) throw error;
            FX.toast('Conversation restored to your inbox.');
            await loadConversations();
          } catch (error) { restore.disabled = false; FX.toast(error.message || 'Could not restore this conversation.'); }
          return;
        }
        const add = event.target.closest('[data-add-person]');
        if (add) {
          event.preventDefault();
          await addFriend(add.dataset.addPerson, add);
          return;
        }
        const dismiss = event.target.closest('[data-dismiss-suggestion]');
        if (dismiss) {
          const card = dismiss.closest('.suggestion-card');
          card?.remove();
          return;
        }
      });
      return;
    }

    if ($('#chat-messages')) {
      const updateChatViewportHeight = () => {
        const height = window.visualViewport?.height || window.innerHeight;
        document.documentElement.style.setProperty('--fx-chat-viewport-height', `${Math.round(height)}px`);
      };
      updateChatViewportHeight();
      window.addEventListener('resize', updateChatViewportHeight, { passive: true });
      window.visualViewport?.addEventListener('resize', updateChatViewportHeight, { passive: true });
      if (!cid) return FX.toast('Conversation not specified.');
      await loadChat();
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') loadMessages();
      });
      listenForIncomingCalls();
      $('#send-message').addEventListener('click', () => sendMessage());
      const messageFile = $('#message-file');
      const attachmentPreview = $('#message-attachment-preview');
      const attachActions = {
        all: 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
        image: 'image/*', camera: 'image/*',
        document: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
        gif: 'image/gif,.gif'
      };
      const composeBox = $('.fx-chat-compose-box');
      const toolsToggle = $('#chat-tools-toggle');
      const composeTools = $('#fx-chat-tools');
      const setComposerToolsOpen = open => {
        composeBox?.classList.toggle('is-tools-open', open);
        toolsToggle?.setAttribute('aria-expanded', String(open));
        toolsToggle?.setAttribute('aria-label', open ? 'Hide attachments and recording options' : 'Show attachments and recording options');
        if (composeTools) composeTools.setAttribute('aria-hidden', String(!open));
      };
      toolsToggle?.addEventListener('click', () => setComposerToolsOpen(!composeBox?.classList.contains('is-tools-open')));
      document.addEventListener('click', event => {
        if (composeBox && !composeBox.contains(event.target)) setComposerToolsOpen(false);
      });
      $('.fx-chat-compose-tools')?.addEventListener('click', event => {
        const action = event.target.closest('[data-chat-attach]');
        if (!action) return;
        setComposerToolsOpen(false);
        const kind = action.dataset.chatAttach;
        if (!messageFile) return;
        messageFile.accept = attachActions[kind] || attachActions.all;
        if (kind === 'camera') messageFile.setAttribute('capture', 'environment');
        else messageFile.removeAttribute('capture');
        messageFile.value = '';
        clearAttachmentPreview();
        messageFile.click();
      });
      messageFile?.addEventListener('change', () => {
        const file = messageFile.files?.[0];
        if (!file) { clearAttachmentPreview(); return; }
        updateAttachmentPreview(file);
      });
      $('#clear-message-attachment')?.addEventListener('click', () => {
        if (messageFile) messageFile.value = '';
        clearAttachmentPreview();
      });
      $('#message-input').addEventListener('input', () => {
        const input = $('#message-input');
        input.style.height = 'auto';
        input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
        mentionActiveIndex = 0;
        refreshMentionSuggestions();
        scheduleDraftLinkPreviewUpdate();
      });
      $('#message-input').addEventListener('click', refreshMentionSuggestions);
      $('#message-input').addEventListener('keyup', event => {
        if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key)) refreshMentionSuggestions();
      });
      $('#fx-chat-mention-menu')?.addEventListener('mousedown', event => {
        if (event.target.closest('[data-mention-user]')) event.preventDefault();
      });
      $('#fx-chat-mention-menu')?.addEventListener('click', event => {
        const option = event.target.closest('[data-mention-user]');
        if (option) chooseMention(option.dataset.mentionUser);
      });
      $('#fx-chat-draft-link-previews')?.addEventListener('click', event => {
        if (!event.target.closest('[data-dismiss-draft-previews]')) return;
        event.preventDefault();
        draftPreviewsHidden = true;
        const host = $('#fx-chat-draft-link-previews');
        if (host) { host.hidden = true; host.innerHTML = ''; }
      });
      $('#chat-voice-call')?.addEventListener('click', () => startCall('voice'));
      $('#chat-video-call')?.addEventListener('click', () => startCall('video'));
      callElement('fx-call-accept')?.addEventListener('click', acceptIncomingCall);
      callElement('fx-call-reject')?.addEventListener('click', rejectIncomingCall);
      callElement('fx-call-end')?.addEventListener('click', endActiveCall);
      callElement('fx-call-mute')?.addEventListener('click', toggleCallMute);
      callElement('fx-call-camera')?.addEventListener('click', toggleCallCamera);
      callElement('fx-call-speaker')?.addEventListener('click', toggleCallSpeaker);
      callElement('fx-call-switch-camera')?.addEventListener('click', switchCallCamera);
      callElement('fx-call-back')?.addEventListener('click', () => { if (activeCall) minimizeCallWindow(); else if (incomingCall) rejectIncomingCall(); });
      callElement('fx-call-return')?.addEventListener('click', restoreCallWindow);
      document.addEventListener('pointerdown', unlockCallAudio, { once: true, passive: true });
      document.addEventListener('keydown', unlockCallAudio, { once: true });
      $('#chat-settings-trigger')?.addEventListener('click', () => {
        if (isRoomChat) {
          window.location.href = `/Messages/room-settings.html?id=${encodeURIComponent(cid)}`;
          return;
        }
        const menu = $('#chat-settings-menu');
        const trigger = $('#chat-settings-trigger');
        if (!menu || !trigger) return;
        menu.hidden = !menu.hidden;
        trigger.setAttribute('aria-expanded', String(!menu.hidden));
      });
      $('#chat-settings-menu')?.addEventListener('click', async event => {
        const action = event.target.closest('[data-chat-action]');
        if (!action) return;
        const menu = $('#chat-settings-menu');
        if (menu) menu.hidden = true;
        $('#chat-settings-trigger')?.setAttribute('aria-expanded', 'false');
        if (action.dataset.chatAction === 'archive') {
          action.disabled = true;
          try {
            const { data: membership, error: lookupError } = await FX.client.from('conversation_members').select('archived_at').eq('conversation_id', cid).eq('user_id', FX.user.id).maybeSingle();
            if (lookupError) throw lookupError;
            const restoring = !!membership?.archived_at;
            const { error } = await FX.client.from('conversation_members').update({ archived_at: restoring ? null : new Date().toISOString() }).eq('conversation_id', cid).eq('user_id', FX.user.id);
            if (error) throw error;
            FX.toast(restoring ? 'Conversation restored to your inbox.' : 'Conversation moved to Archive.');
            location.href = restoring ? '/Messages/index.html' : '/Messages/index.html?view=archive';
          } catch (error) { action.disabled = false; FX.toast(error.message || 'Could not update the conversation archive.'); }
          return;
        }
        if (action.dataset.chatAction === 'report') {
          const messages = $('#chat-messages');
          messages?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const firstReport = messages?.querySelector('[data-report-message]');
          firstReport?.focus();
          FX.toast(firstReport ? 'Choose Report beside the message you want Frnxup to review.' : 'There are no messages from the other participant to report.');
        }
      });
      document.addEventListener('click', event => {
        if (event.target.closest('#chat-settings-trigger') || event.target.closest('#chat-settings-menu')) return;
        $('#chat-settings-menu').hidden = true;
        $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          $('#chat-settings-menu').hidden = true;
          $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
        }
      });
      $('#group-open-comments')?.addEventListener('click', () => {
        if (!isGroupChat) return;
        if (!window.FrnxupComments) return FX.toast('Comments are unavailable. Refresh and try again.');
        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Room discussion' });
      });
      $('#group-add-member')?.addEventListener('click', async () => {
        const username = await window.FrnxupPrompts.prompt('Enter the exact username of your Frnxup friend to add');
        if (!username) return;
        try {
          const { data: profile, error: profileError } = await FX.client.from('profiles').select('id').ilike('username', username.replace(/^@/, '')).maybeSingle();
          if (profileError || !profile) throw new Error('Friend not found or profile is not visible.');
          const { error } = await FX.client.rpc(isRoomChat ? 'frnxup_message_room_manage_member' : 'manage_group_member', { p_conversation_id: cid, p_user_id: profile.id, p_action: 'add' });
          if (error) throw error;
          FX.toast('Friend added to the Room.');
          loadChat();
        } catch (error) { FX.toast(error.message); }
      });
      $('#group-members')?.addEventListener('click', async event => {
        const button = event.target.closest('[data-group-remove]');
        if (!button || !await window.FrnxupPrompts.confirm('Remove this member from the group?')) return;
        const { error } = await FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: button.dataset.groupRemove, p_action: 'remove' });
        if (error) FX.toast(error.message);
        else { FX.toast('Room member removed.'); loadChat(); }
      });
      setupMessageGestures($('#chat-messages'));
      let recorder = null;
      let voiceChunks = [];
      let voiceStream = null;
      let voiceDraftFile = null;
      let voiceDraftUrl = null;
      let voiceRecordingTimer = null;
      let voiceRecordingStartedAt = 0;
      let voiceRecordingPausedAt = 0;
      let voicePausedTotal = 0;
      let voiceDraftElapsedMs = 0;
      let voiceDiscardOnStop = false;
      const voiceButton = $('#record-voice');
      const voiceDraftPanel = $('#fx-chat-voice-draft');
      const voiceRecordingPanel = $('#fx-chat-voice-recording');
      const voicePreviewPanel = $('#fx-chat-voice-preview');
      const voiceDraftAudio = $('#fx-chat-voice-draft-audio');
      const voicePauseButton = $('#fx-chat-voice-pause');
      const voiceStopButton = $('#fx-chat-voice-stop');
      const voicePlayButton = $('#fx-chat-voice-play');
      const voiceDeleteButton = $('#fx-chat-voice-delete');
      const voiceSendButton = $('#fx-chat-voice-send');
      const voiceRecordingTime = $('#fx-chat-voice-recording-time');
      const voiceDraftDuration = $('#fx-chat-voice-duration');

      function voiceElapsedMs() {
        if (!voiceRecordingStartedAt) return 0;
        const now = voiceRecordingPausedAt || Date.now();
        return Math.max(0, now - voiceRecordingStartedAt - voicePausedTotal);
      }
      function formatVoiceDuration(ms) {
        const seconds = Math.max(0, Math.floor(ms / 1000));
        return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
      }
      function updateRecordingClock() {
        if (voiceRecordingTime) voiceRecordingTime.textContent = formatVoiceDuration(voiceElapsedMs());
      }
      function releaseVoiceStream() {
        if (voiceStream) voiceStream.getTracks().forEach(track => { try { track.stop(); } catch (_) {} });
        voiceStream = null;
      }
      function stopVoiceTimer() {
        if (voiceRecordingTimer) clearInterval(voiceRecordingTimer);
        voiceRecordingTimer = null;
      }
      function resetVoiceRecordButton() {
        voiceButton?.classList.remove('is-recording');
        voiceButton?.setAttribute('aria-label', 'Record voice message');
        if (voiceButton) voiceButton.title = 'Record voice message';
      }
      function hideVoiceDraftPanels() {
        if (voiceDraftPanel) voiceDraftPanel.hidden = true;
        if (voiceRecordingPanel) voiceRecordingPanel.hidden = true;
        if (voicePreviewPanel) voicePreviewPanel.hidden = true;
      }
      function clearVoiceDraft() {
        const activeRecorder = recorder;
        if (activeRecorder) {
          activeRecorder.__frnxupDiscard = true;
          voiceDiscardOnStop = true;
          if (activeRecorder.state !== 'inactive') { try { activeRecorder.stop(); } catch (_) {} }
        }
        stopVoiceTimer();
        releaseVoiceStream();
        if (voiceDraftAudio) { voiceDraftAudio.pause(); voiceDraftAudio.removeAttribute('src'); voiceDraftAudio.load(); }
        if (voiceDraftUrl) URL.revokeObjectURL(voiceDraftUrl);
        voiceDraftUrl = null;
        voiceDraftFile = null;
        voiceChunks = [];
        if (!activeRecorder || activeRecorder.state === 'inactive') recorder = null;
        voiceRecordingStartedAt = 0;
        voiceRecordingPausedAt = 0;
        voicePausedTotal = 0;
        voiceDraftElapsedMs = 0;
        hideVoiceDraftPanels();
        resetVoiceRecordButton();
      }
      function showVoiceRecording() {
        if (voiceDraftPanel) voiceDraftPanel.hidden = false;
        if (voiceRecordingPanel) voiceRecordingPanel.hidden = false;
        if (voicePreviewPanel) voicePreviewPanel.hidden = true;
        if (voicePauseButton) { voicePauseButton.textContent = 'Pause'; voicePauseButton.setAttribute('aria-label', 'Pause recording'); }
      }
      function showVoiceDraft(file, blob) {
        voiceDraftFile = file;
        if (voiceDraftUrl) URL.revokeObjectURL(voiceDraftUrl);
        voiceDraftUrl = URL.createObjectURL(blob);
        if (voiceDraftAudio) { voiceDraftAudio.src = voiceDraftUrl; voiceDraftAudio.load(); }
        if (voiceDraftPanel) voiceDraftPanel.hidden = false;
        if (voiceRecordingPanel) voiceRecordingPanel.hidden = true;
        if (voicePreviewPanel) voicePreviewPanel.hidden = false;
        if (voiceDraftDuration) voiceDraftDuration.textContent = formatVoiceDuration(voiceDraftElapsedMs);
        if (voicePlayButton) { voicePlayButton.textContent = '▶'; voicePlayButton.setAttribute('aria-label', 'Play voice recording'); }
      }
      function finishVoiceRecording(discard) {
        if (!recorder || recorder.state === 'inactive') return;
        voiceDiscardOnStop = Boolean(discard);
        recorder.__frnxupDiscard = Boolean(discard);
        stopVoiceTimer();
        try { recorder.stop(); } catch (_) { releaseVoiceStream(); resetVoiceRecordButton(); }
      }
      async function startVoiceRecording() {
        if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
          FX.toast('Voice recording requires microphone access in a secure browser.');
          return;
        }
        if (voiceDraftFile) {
          FX.toast('Send or delete your current voice draft before recording another.');
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        voiceStream = stream;
        const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
        const mimeType = typeof MediaRecorder.isTypeSupported === 'function' ? mimeCandidates.find(type => MediaRecorder.isTypeSupported(type)) : '';
        recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        voiceChunks = [];
        voiceDiscardOnStop = false;
        voiceRecordingStartedAt = Date.now();
        voiceRecordingPausedAt = 0;
        voicePausedTotal = 0;
        const currentRecorder = recorder;
        currentRecorder.__frnxupDiscard = false;
        currentRecorder.ondataavailable = event => { if (event.data && event.data.size) voiceChunks.push(event.data); };
        currentRecorder.onerror = () => {
          voiceDiscardOnStop = true;
          currentRecorder.__frnxupDiscard = true;
          stopVoiceTimer();
          releaseVoiceStream();
          resetVoiceRecordButton();
          FX.toast('The voice recording stopped unexpectedly. Please try again.');
          clearVoiceDraft();
        };
        currentRecorder.onstop = () => {
          const discard = currentRecorder.__frnxupDiscard === true || voiceDiscardOnStop;
          const elapsed = voiceElapsedMs();
          voiceDraftElapsedMs = elapsed;
          stopVoiceTimer();
          releaseVoiceStream();
          resetVoiceRecordButton();
          if (discard) {
            voiceChunks = [];
            recorder = null;
            voiceRecordingStartedAt = 0;
            voiceRecordingPausedAt = 0;
            voicePausedTotal = 0;
            voiceDraftElapsedMs = 0;
            hideVoiceDraftPanels();
            return;
          }
          const type = currentRecorder.mimeType || (voiceChunks[0] && voiceChunks[0].type) || 'audio/webm';
          const blob = new Blob(voiceChunks, { type });
          voiceChunks = [];
          recorder = null;
          voiceRecordingStartedAt = 0;
          voiceRecordingPausedAt = 0;
          voicePausedTotal = 0;
          if (!blob.size) { hideVoiceDraftPanels(); FX.toast('No audio was captured. Please try again.'); return; }
          const extension = /mp4/i.test(type) ? 'm4a' : /ogg/i.test(type) ? 'ogg' : 'webm';
          const file = new File([blob], `voice-${Date.now()}.${extension}`, { type: blob.type || type });
          showVoiceDraft(file, blob);
          FX.toast('Voice recording ready. Review it, then tap Send.');
        };
        currentRecorder.start(250);
        if (voiceButton) {
          voiceButton.classList.add('is-recording');
          voiceButton.setAttribute('aria-label', 'Stop recording and preview voice message');
          voiceButton.title = 'Stop recording and preview';
        }
        showVoiceRecording();
        updateRecordingClock();
        stopVoiceTimer();
        voiceRecordingTimer = setInterval(updateRecordingClock, 250);
        const tools = $('#fx-chat-tools');
        if (tools) tools.setAttribute('aria-hidden', 'true');
        composeBox?.classList.remove('is-tools-open');
        const toolsToggle = $('#chat-tools-toggle');
        if (toolsToggle) toolsToggle.setAttribute('aria-expanded', 'false');
      }
      voiceButton?.addEventListener('click', async () => {
        try {
          if (recorder && recorder.state !== 'inactive') { finishVoiceRecording(false); return; }
          await startVoiceRecording();
        } catch (error) {
          releaseVoiceStream();
          resetVoiceRecordButton();
          FX.toast(error && error.message ? error.message : 'Microphone permission is unavailable on this device or browser.');
        }
      });
      voicePauseButton?.addEventListener('click', () => {
        if (!recorder) return;
        try {
          if (recorder.state === 'recording') {
            recorder.pause();
            voiceRecordingPausedAt = Date.now();
            stopVoiceTimer();
            voicePauseButton.textContent = 'Resume';
            voicePauseButton.setAttribute('aria-label', 'Resume recording');
            voiceRecordingPanel?.classList.add('is-paused');
          } else if (recorder.state === 'paused') {
            voicePausedTotal += Date.now() - voiceRecordingPausedAt;
            voiceRecordingPausedAt = 0;
            recorder.resume();
            voicePauseButton.textContent = 'Pause';
            voicePauseButton.setAttribute('aria-label', 'Pause recording');
            voiceRecordingPanel?.classList.remove('is-paused');
            voiceRecordingTimer = setInterval(updateRecordingClock, 250);
          }
        } catch (_) { FX.toast('The recording could not be paused on this browser.'); }
      });
      voiceStopButton?.addEventListener('click', () => finishVoiceRecording(false));
      voiceDeleteButton?.addEventListener('click', () => {
        if (voiceDraftAudio) voiceDraftAudio.pause();
        clearVoiceDraft();
        FX.toast('Voice recording discarded.');
      });
      voicePlayButton?.addEventListener('click', async () => {
        if (!voiceDraftAudio || !voiceDraftUrl) return;
        try { if (voiceDraftAudio.paused) await voiceDraftAudio.play(); else voiceDraftAudio.pause(); }
        catch (_) { FX.toast('This recording could not be previewed.'); }
      });
      voiceDraftAudio?.addEventListener('play', () => {
        if (voicePlayButton) { voicePlayButton.textContent = 'Ⅱ'; voicePlayButton.setAttribute('aria-label', 'Pause voice recording'); }
      });
      voiceDraftAudio?.addEventListener('pause', () => {
        if (voicePlayButton) { voicePlayButton.textContent = '▶'; voicePlayButton.setAttribute('aria-label', 'Play voice recording'); }
      });
      voiceDraftAudio?.addEventListener('ended', () => {
        if (voicePlayButton) { voicePlayButton.textContent = '▶'; voicePlayButton.setAttribute('aria-label', 'Play voice recording'); }
      });
      voiceSendButton?.addEventListener('click', async () => {
        if (!voiceDraftFile || !voiceSendButton) return;
        voiceSendButton.disabled = true;
        try {
          if (voiceDraftAudio) voiceDraftAudio.pause();
          const sent = await sendMessage(voiceDraftFile);
          if (sent) clearVoiceDraft();
        } finally { voiceSendButton.disabled = false; }
      });
      window.addEventListener('pagehide', () => {
        stopVoiceTimer();
        if (recorder) { recorder.__frnxupDiscard = true; voiceDiscardOnStop = true; if (recorder.state !== 'inactive') { try { recorder.stop(); } catch (_) {} } }
        releaseVoiceStream();
      });
      $('#message-input').addEventListener('keydown', event => {
        const menu = $('#fx-chat-mention-menu');
        const options = menu && !menu.hidden ? Array.from(menu.querySelectorAll('[data-mention-user]')) : [];
        if (options.length && event.key === 'ArrowDown') {
          event.preventDefault(); mentionActiveIndex = (mentionActiveIndex + 1) % options.length;
          options.forEach((option, index) => { option.classList.toggle('is-active', index === mentionActiveIndex); option.setAttribute('aria-selected', String(index === mentionActiveIndex)); });
          return;
        }
        if (options.length && event.key === 'ArrowUp') {
          event.preventDefault(); mentionActiveIndex = (mentionActiveIndex - 1 + options.length) % options.length;
          options.forEach((option, index) => { option.classList.toggle('is-active', index === mentionActiveIndex); option.setAttribute('aria-selected', String(index === mentionActiveIndex)); });
          return;
        }
        if (options.length && event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault(); chooseMention(options[mentionActiveIndex]?.dataset.mentionUser || options[0].dataset.mentionUser); return;
        }
        if (event.key === 'Escape' && menu && !menu.hidden) { menu.hidden = true; activeMentionRange = null; event.preventDefault(); return; }
        if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
      });
    }
  });
})();
