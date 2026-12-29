var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
(function () {
    var $ = FX.qs;
    var cid = new URLSearchParams(location.search).get('id');
    var showArchivedConversations = new URLSearchParams(location.search).get('view') === 'archive';
    var selectedFriends = [];
    var selectedNames = new Map();
    var chatKind = 'dm';
    var replyTo = null;
    var realtimeChannel = null;
    var isGroupChat = false;
    var currentPeerId = '';
    var currentPeerName = '';
    var currentPeerAvatarUrl = '';
    var activeCall = null;
    var incomingCall = null;
    var callsInboxChannel = null;
    var isStartingCall = false;
    var isAcceptingCall = false;
    var callAudioContext = null;
    var callRingtoneTimer = null;
    var callToneNodes = [];
    var callCameraSwitching = false;
    function callElement(id) { return document.getElementById(id); }
    function syncCallLocalPreviewFacing(call) {
        var _a, _b, _c, _d;
        var localVideo = callElement('fx-call-local-video');
        if (!localVideo)
            return;
        var manager = window.FXCameraManager;
        var track = (_b = (_a = call === null || call === void 0 ? void 0 : call.localStream) === null || _a === void 0 ? void 0 : _a.getVideoTracks) === null || _b === void 0 ? void 0 : _b.call(_a).find(function (item) { return item.readyState !== 'ended'; });
        var facing = (manager === null || manager === void 0 ? void 0 : manager.getFacing(track, (call === null || call === void 0 ? void 0 : call.facingMode) || 'user')) || (call === null || call === void 0 ? void 0 : call.facingMode) || 'user';
        if (call && call.type === 'video') {
            call.facingMode = facing;
            (_c = manager === null || manager === void 0 ? void 0 : manager.setLocalPreviewFacing) === null || _c === void 0 ? void 0 : _c.call(manager, localVideo, facing, { mirrorFront: true });
        }
        else {
            (_d = manager === null || manager === void 0 ? void 0 : manager.clearLocalPreviewFacing) === null || _d === void 0 ? void 0 : _d.call(manager, localVideo);
        }
    }
    function rtcConfiguration() {
        var _a;
        var configured = (_a = window.FRNXUP_CONFIG) === null || _a === void 0 ? void 0 : _a.RTC_ICE_SERVERS;
        var iceServers = Array.isArray(configured) && configured.length ? configured : [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
        ];
        return { iceServers: iceServers, iceCandidatePoolSize: 8 };
    }
    function getCallAudioContext() {
        var AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass)
            return null;
        if (!callAudioContext)
            callAudioContext = new AudioContextClass();
        if (callAudioContext.state === 'suspended')
            callAudioContext.resume().catch(function () { });
        return callAudioContext;
    }
    function unlockCallAudio() {
        var context = getCallAudioContext();
        if (context && context.state === 'suspended')
            context.resume().catch(function () { });
    }
    function stopCallRingtone() {
        if (callRingtoneTimer)
            clearInterval(callRingtoneTimer);
        callRingtoneTimer = null;
    }
    function playCallToneSequence(frequencies, duration, gap) {
        if (duration === void 0) { duration = 0.18; }
        if (gap === void 0) { gap = 0.08; }
        var context = getCallAudioContext();
        if (!context)
            return;
        var schedule = function () {
            var start = context.currentTime + 0.025;
            frequencies.forEach(function (frequency, index) {
                var oscillator = context.createOscillator();
                var gain = context.createGain();
                var at = start + index * (duration + gap);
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
                oscillator.onended = function () { callToneNodes = callToneNodes.filter(function (node) { return node !== oscillator; }); };
            });
        };
        if (context.state === 'suspended')
            context.resume().then(schedule).catch(function () { });
        else
            schedule();
    }
    function startCallRingtone() {
        stopCallRingtone();
        playCallToneSequence([440, 480], 0.34, 0.09);
        callRingtoneTimer = setInterval(function () { return playCallToneSequence([440, 480], 0.34, 0.09); }, 2500);
    }
    function playCallCue(kind) {
        stopCallRingtone();
        if (kind === 'connected')
            playCallToneSequence([523.25, 659.25], 0.16, 0.07);
        else if (kind === 'disconnected')
            playCallToneSequence([493.88, 392, 311.13], 0.19, 0.08);
    }
    function callInitials(name) {
        return String(name || 'Frnxup member').trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join('').toUpperCase() || 'F';
    }
    function setCallStatus(message) {
        var status = callElement('fx-call-status');
        if (status)
            status.textContent = message;
        var returnButton = callElement('fx-call-return');
        if (returnButton && activeCall)
            returnButton.textContent = "Return to ".concat(activeCall.peerName || 'call');
    }
    function waitForRealtime(channel, timeoutMs) {
        if (timeoutMs === void 0) { timeoutMs = 8000; }
        return new Promise(function (resolve) {
            var settled = false;
            var timer = setTimeout(function () { return finish(false); }, timeoutMs);
            function finish(ready) {
                if (settled)
                    return;
                settled = true;
                clearTimeout(timer);
                resolve(ready);
            }
            channel.subscribe(function (status) {
                if (status === 'SUBSCRIBED')
                    finish(true);
                else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED')
                    finish(false);
            });
        });
    }
    function showCallWindow(details, mode) {
        var _a;
        var layer = callElement('fx-call-layer');
        var title = callElement('fx-call-title');
        var kind = callElement('fx-call-kind');
        var avatarHost = callElement('fx-call-peer-avatar');
        var avatarImage = callElement('fx-call-peer-avatar-image');
        var avatarInitials = callElement('fx-call-peer-avatar-initials');
        var peerInfo = callElement('fx-call-peer-info');
        var incomingActions = callElement('fx-call-incoming-actions');
        var activeActions = callElement('fx-call-active-actions');
        var cameraButton = callElement('fx-call-camera');
        var switchButton = callElement('fx-call-switch-camera');
        var returnButton = callElement('fx-call-return');
        if (!layer)
            return;
        layer.hidden = false;
        layer.classList.toggle('is-video-call', details.type === 'video');
        layer.classList.toggle('is-voice-call', details.type !== 'video');
        document.body.classList.add('fx-call-open');
        if (returnButton)
            returnButton.hidden = true;
        if (title)
            title.textContent = details.peerName || 'Frnxup member';
        if (kind)
            kind.textContent = details.type === 'video' ? 'Video call' : 'Voice call';
        if (avatarHost)
            avatarHost.hidden = false;
        if (avatarInitials)
            avatarInitials.textContent = callInitials(details.peerName);
        if (avatarImage) {
            avatarImage.hidden = !details.peerAvatar;
            avatarImage.src = details.peerAvatar || '/Asset/frnxup-default-avatar.jpg';
            avatarImage.alt = "".concat(details.peerName || 'Frnxup member', " profile picture");
            avatarImage.onerror = function () { avatarImage.onerror = null; avatarImage.src = '/Asset/frnxup-default-avatar.jpg'; };
        }
        if (peerInfo)
            peerInfo.hidden = false;
        if (incomingActions)
            incomingActions.hidden = mode !== 'incoming';
        if (activeActions)
            activeActions.hidden = mode === 'incoming';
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
            var facing = details.facingMode || ((_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.getPreferredFacing('user')) || 'user';
            switchButton.setAttribute('aria-label', facing === 'user' ? 'Switch to back camera' : 'Switch to front camera');
            switchButton.title = facing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
        }
        var remoteVideo = callElement('fx-call-remote-video');
        var remoteAudio = callElement('fx-call-remote-audio');
        var localPreview = callElement('fx-call-local-preview');
        if (remoteVideo) {
            remoteVideo.hidden = true;
            remoteVideo.srcObject = null;
            remoteVideo.muted = false;
        }
        if (remoteAudio) {
            remoteAudio.srcObject = null;
            remoteAudio.hidden = details.type !== 'voice';
            remoteAudio.muted = false;
        }
        if (localPreview)
            localPreview.hidden = !(mode === 'active' && details.type === 'video');
        setCallStatus(mode === 'incoming' ? 'Incoming call…' : mode === 'outgoing' ? 'Ringing…' : 'Connecting…');
        var endButton = callElement('fx-call-end');
        if (endButton)
            endButton.setAttribute('aria-label', mode === 'outgoing' ? 'Cancel call' : 'End call');
        var muteButton = callElement('fx-call-mute');
        if (muteButton) {
            muteButton.setAttribute('aria-pressed', 'false');
            muteButton.setAttribute('aria-label', 'Mute microphone');
        }
        if (cameraButton) {
            cameraButton.setAttribute('aria-pressed', 'false');
            cameraButton.setAttribute('aria-label', 'Turn camera off');
        }
        var speakerButton = callElement('fx-call-speaker');
        if (speakerButton) {
            speakerButton.hidden = details.type === 'video';
            speakerButton.setAttribute('aria-pressed', 'false');
            speakerButton.setAttribute('aria-label', 'Turn speaker off');
        }
        if (mode === 'incoming' || mode === 'outgoing')
            startCallRingtone();
        else
            stopCallRingtone();
    }
    function minimizeCallWindow() {
        if (!activeCall)
            return;
        var layer = callElement('fx-call-layer');
        var returnButton = callElement('fx-call-return');
        if (layer)
            layer.hidden = true;
        if (returnButton) {
            returnButton.hidden = false;
            returnButton.textContent = "Return to ".concat(activeCall.peerName || 'call');
        }
        document.body.classList.remove('fx-call-open');
    }
    function restoreCallWindow() {
        var layer = callElement('fx-call-layer');
        var returnButton = callElement('fx-call-return');
        if (layer && activeCall)
            layer.hidden = false;
        if (returnButton)
            returnButton.hidden = true;
        if (activeCall)
            document.body.classList.add('fx-call-open');
    }
    function closeCallWindow() {
        var _a, _b;
        callCameraSwitching = false;
        var layer = callElement('fx-call-layer');
        var returnButton = callElement('fx-call-return');
        if (layer)
            layer.hidden = true;
        if (returnButton)
            returnButton.hidden = true;
        document.body.classList.remove('fx-call-open');
        stopCallRingtone();
        var remoteVideo = callElement('fx-call-remote-video');
        var remoteAudio = callElement('fx-call-remote-audio');
        var localVideo = callElement('fx-call-local-video');
        if (remoteVideo) {
            remoteVideo.pause();
            remoteVideo.srcObject = null;
            remoteVideo.hidden = true;
        }
        if (remoteAudio) {
            remoteAudio.pause();
            remoteAudio.srcObject = null;
            remoteAudio.hidden = true;
        }
        if (localVideo) {
            localVideo.pause();
            localVideo.srcObject = null;
            (_b = (_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.clearLocalPreviewFacing) === null || _b === void 0 ? void 0 : _b.call(_a, localVideo);
        }
        var localPreview = callElement('fx-call-local-preview');
        if (localPreview)
            localPreview.hidden = true;
    }
    function stopCallMedia(call) {
        if (!call)
            return;
        if (call.localStream)
            call.localStream.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
        if (call.remoteStream)
            call.remoteStream.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
        if (call.pc) {
            try {
                call.pc.ontrack = null;
                call.pc.onicecandidate = null;
                call.pc.close();
            }
            catch (_) { }
        }
        if (call.channel && FX.client)
            FX.client.removeChannel(call.channel);
        if (call.ringTimer)
            clearTimeout(call.ringTimer);
        if (call.heartbeatTimer)
            clearInterval(call.heartbeatTimer);
        if (call.disconnectTimer)
            clearTimeout(call.disconnectTimer);
        if (call.qualityTimer)
            clearInterval(call.qualityTimer);
    }
    function cleanupActiveCall(call, message) {
        if (call && activeCall && activeCall.id !== call.id)
            return;
        var endingCall = call || activeCall;
        if (endingCall && !endingCall.disconnectedTonePlayed) {
            endingCall.disconnectedTonePlayed = true;
            playCallCue('disconnected');
        }
        stopCallMedia(endingCall);
        activeCall = null;
        incomingCall = null;
        closeCallWindow();
        if (message)
            FX.toast(message);
    }
    function callFriendlyError(error) {
        var text = String((error === null || error === void 0 ? void 0 : error.message) || error || '');
        if (/frnxup_calls|frnxup_call_signals|frnxup_set_call_status|schema cache|does not exist|could not find the table/i.test(text)) {
            return 'Calling is not enabled on the Frnxup database yet. Apply the one-to-one calls migration, then refresh this page.';
        }
        if (/permission|denied|notallowed/i.test(text))
            return 'Microphone or camera permission was denied. Allow access in your browser settings and try again.';
        if (/secure context/i.test(text))
            return 'Calls require HTTPS and a browser that supports microphone and camera access.';
        return text || 'The call could not be started. Please try again.';
    }
    function getCallMedia(type) {
        return __awaiter(this, void 0, void 0, function () {
            var result, track;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!window.isSecureContext || !((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia) || !window.RTCPeerConnection) {
                            throw new Error('Calls require HTTPS and a browser that supports microphone and camera access.');
                        }
                        if (!window.FXCameraManager)
                            throw new Error('Frnxup camera services could not load. Refresh the page and try again.');
                        return [4 /*yield*/, window.FXCameraManager.acquireMedia({
                                audio: true,
                                video: type === 'video',
                                profile: 'call',
                                fallbackFacing: 'user',
                                allowSilent: false
                            })];
                    case 1:
                        result = _b.sent();
                        if (type === 'video') {
                            track = result.stream.getVideoTracks()[0];
                            result.facing = window.FXCameraManager.getFacing(track, 'user');
                            window.FXCameraManager.rememberFacing(result.facing);
                        }
                        return [2 /*return*/, result.stream];
                }
            });
        });
    }
    function startCallHeartbeat(call) {
        if (!call)
            return;
        call.heartbeatTimer = setInterval(function () {
            if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            FX.client.rpc('frnxup_touch_call', { p_call_id: call.id }).then(function (_a) {
                var error = _a.error;
                if (error)
                    console.warn('[Frnxup call] Heartbeat could not be refreshed:', error);
            }).catch(function (error) { return console.warn('[Frnxup call] Heartbeat request failed:', error); });
        }, 20000);
    }
    function writeCallSignal(call, signalType, payload) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.from('frnxup_call_signals').insert({
                            call_id: call.id,
                            sender_id: FX.user.id,
                            signal_type: signalType,
                            payload: JSON.parse(JSON.stringify(payload))
                        })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [2 /*return*/];
                }
            });
        });
    }
    function flushCallCandidates(call) {
        return __awaiter(this, void 0, void 0, function () {
            var pending, pending_1, pending_1_1, candidate, _1, e_1_1;
            var e_1, _a;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!((_b = call === null || call === void 0 ? void 0 : call.pc) === null || _b === void 0 ? void 0 : _b.remoteDescription) || !((_c = call.pendingCandidates) === null || _c === void 0 ? void 0 : _c.length))
                            return [2 /*return*/];
                        pending = call.pendingCandidates.splice(0);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 8, 9, 10]);
                        pending_1 = __values(pending), pending_1_1 = pending_1.next();
                        _d.label = 2;
                    case 2:
                        if (!!pending_1_1.done) return [3 /*break*/, 7];
                        candidate = pending_1_1.value;
                        _d.label = 3;
                    case 3:
                        _d.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, call.pc.addIceCandidate(candidate)];
                    case 4:
                        _d.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        _1 = _d.sent();
                        return [3 /*break*/, 6];
                    case 6:
                        pending_1_1 = pending_1.next();
                        return [3 /*break*/, 2];
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        e_1_1 = _d.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 10];
                    case 9:
                        try {
                            if (pending_1_1 && !pending_1_1.done && (_a = pending_1.return)) _a.call(pending_1);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function processCallSignal(call, signal) {
        return __awaiter(this, void 0, void 0, function () {
            var pc, payload, answer, _2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!call || !signal || !signal.id || call.processedSignals.has(signal.id))
                            return [2 /*return*/];
                        if (signal.sender_id !== call.peerId)
                            return [2 /*return*/];
                        call.processedSignals.add(signal.id);
                        pc = call.pc;
                        if (!pc)
                            return [2 /*return*/];
                        payload = signal.payload || {};
                        if (!(signal.signal_type === 'offer' && call.role === 'callee')) return [3 /*break*/, 6];
                        if (pc.remoteDescription)
                            return [2 /*return*/];
                        return [4 /*yield*/, pc.setRemoteDescription(payload)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, flushCallCandidates(call)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, pc.createAnswer()];
                    case 3:
                        answer = _a.sent();
                        return [4 /*yield*/, pc.setLocalDescription(answer)];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, writeCallSignal(call, 'answer', pc.localDescription)];
                    case 5:
                        _a.sent();
                        setCallStatus('Connecting…');
                        return [3 /*break*/, 15];
                    case 6:
                        if (!(signal.signal_type === 'answer' && call.role === 'caller')) return [3 /*break*/, 9];
                        if (pc.remoteDescription)
                            return [2 /*return*/];
                        return [4 /*yield*/, pc.setRemoteDescription(payload)];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, flushCallCandidates(call)];
                    case 8:
                        _a.sent();
                        setCallStatus('Connecting…');
                        return [3 /*break*/, 15];
                    case 9:
                        if (!(signal.signal_type === 'ice_candidate')) return [3 /*break*/, 15];
                        if (!pc.remoteDescription) return [3 /*break*/, 14];
                        _a.label = 10;
                    case 10:
                        _a.trys.push([10, 12, , 13]);
                        return [4 /*yield*/, pc.addIceCandidate(payload)];
                    case 11:
                        _a.sent();
                        return [3 /*break*/, 13];
                    case 12:
                        _2 = _a.sent();
                        return [3 /*break*/, 13];
                    case 13: return [3 /*break*/, 15];
                    case 14:
                        call.pendingCandidates.push(payload);
                        _a.label = 15;
                    case 15: return [2 /*return*/];
                }
            });
        });
    }
    function startCallVideoQualityMonitor(call) {
        var _this = this;
        var _a, _b;
        if (!call || call.type !== 'video' || call.qualityTimer || !((_a = call.pc) === null || _a === void 0 ? void 0 : _a.getStats) || !((_b = window.FXCameraManager) === null || _b === void 0 ? void 0 : _b.applyVideoQuality))
            return;
        call.qualityLevel = 'normal';
        call.qualityPoorCount = 0;
        call.qualityGoodCount = 0;
        call.qualitySnapshot = { at: 0, bytesSent: 0 };
        call.qualityTimer = setInterval(function () { return __awaiter(_this, void 0, void 0, function () {
            var stats, available_1, sentBytes_1, received_1, lost_1, now, elapsed, bitrate, lossRate, poor, nextLevel, track, _a, error_1;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id || ((_b = call.pc) === null || _b === void 0 ? void 0 : _b.connectionState) !== 'connected')
                            return [2 /*return*/];
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 6, , 7]);
                        return [4 /*yield*/, call.pc.getStats()];
                    case 2:
                        stats = _e.sent();
                        available_1 = 0;
                        sentBytes_1 = 0;
                        received_1 = 0;
                        lost_1 = 0;
                        stats.forEach(function (report) {
                            if (report.type === 'candidate-pair' && (report.selected || (report.nominated && report.state === 'succeeded')) && report.availableOutgoingBitrate) {
                                available_1 = Math.max(available_1, report.availableOutgoingBitrate);
                            }
                            if (report.type === 'outbound-rtp' && (report.kind === 'video' || report.mediaType === 'video'))
                                sentBytes_1 += report.bytesSent || 0;
                            if (report.type === 'inbound-rtp' && (report.kind === 'video' || report.mediaType === 'video')) {
                                received_1 += report.packetsReceived || 0;
                                lost_1 += report.packetsLost || 0;
                            }
                        });
                        now = Date.now();
                        elapsed = call.qualitySnapshot.at ? Math.max(1, now - call.qualitySnapshot.at) : 0;
                        bitrate = elapsed && sentBytes_1 >= call.qualitySnapshot.bytesSent
                            ? ((sentBytes_1 - call.qualitySnapshot.bytesSent) * 8 * 1000) / elapsed : 0;
                        call.qualitySnapshot = { at: now, bytesSent: sentBytes_1 };
                        lossRate = received_1 + lost_1 ? lost_1 / (received_1 + lost_1) : 0;
                        poor = (available_1 > 0 && available_1 < 500000) || (bitrate > 0 && bitrate < 220000) || lossRate > 0.08;
                        if (poor) {
                            call.qualityPoorCount += 1;
                            call.qualityGoodCount = 0;
                        }
                        else if (available_1 > 1000000 && lossRate < 0.035) {
                            call.qualityGoodCount += 1;
                            call.qualityPoorCount = 0;
                        }
                        else {
                            call.qualityPoorCount = Math.max(0, call.qualityPoorCount - 1);
                            call.qualityGoodCount = 0;
                        }
                        nextLevel = call.qualityPoorCount >= 2 ? 'low' : call.qualityGoodCount >= 3 ? 'normal' : call.qualityLevel;
                        if (!(nextLevel !== call.qualityLevel)) return [3 /*break*/, 5];
                        track = (_d = (_c = call.localStream) === null || _c === void 0 ? void 0 : _c.getVideoTracks) === null || _d === void 0 ? void 0 : _d.call(_c)[0];
                        _a = track;
                        if (!_a) return [3 /*break*/, 4];
                        return [4 /*yield*/, window.FXCameraManager.applyVideoQuality(track, 'call', nextLevel)];
                    case 3:
                        _a = (_e.sent());
                        _e.label = 4;
                    case 4:
                        if (_a)
                            call.qualityLevel = nextLevel;
                        _e.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_1 = _e.sent();
                        console.debug('[Frnxup call] Adaptive video quality check skipped:', error_1);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        }); }, 10000);
    }
    function setupCallPeerConnection(call) {
        var _this = this;
        var pc = new RTCPeerConnection(rtcConfiguration());
        call.pc = pc;
        call.pendingCandidates = [];
        call.processedSignals = new Set();
        call.remoteStream = new MediaStream();
        call.videoSender = null;
        call.localStream.getTracks().forEach(function (track) {
            var sender = pc.addTrack(track, call.localStream);
            if (track.kind === 'video')
                call.videoSender = sender;
        });
        pc.onicecandidate = function (event) {
            if (!event.candidate || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            writeCallSignal(call, 'ice_candidate', event.candidate.toJSON ? event.candidate.toJSON() : event.candidate)
                .catch(function (error) { return console.warn('[Frnxup call] ICE signal could not be sent:', error); });
        };
        pc.ontrack = function (event) {
            var incomingStream = event.streams && event.streams[0];
            if (incomingStream)
                call.remoteStream = incomingStream;
            else if (!call.remoteStream.getTracks().some(function (track) { return track.id === event.track.id; }))
                call.remoteStream.addTrack(event.track);
            var remoteVideo = callElement('fx-call-remote-video');
            var remoteAudio = callElement('fx-call-remote-audio');
            var avatarHost = callElement('fx-call-peer-avatar');
            var peerInfo = callElement('fx-call-peer-info');
            if (call.type === 'video' && remoteVideo) {
                remoteVideo.srcObject = call.remoteStream;
                remoteVideo.hidden = false;
                if (avatarHost)
                    avatarHost.hidden = true;
                if (peerInfo)
                    peerInfo.hidden = true;
                remoteVideo.play().catch(function () { });
            }
            else if (remoteAudio) {
                remoteAudio.hidden = false;
                remoteAudio.srcObject = call.remoteStream;
                remoteAudio.play().catch(function () { });
            }
        };
        pc.onconnectionstatechange = function () {
            if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            if (pc.connectionState === 'connected') {
                stopCallRingtone();
                if (!call.connectedTonePlayed) {
                    call.connectedTonePlayed = true;
                    playCallCue('connected');
                }
                setCallStatus('Connected');
                startCallVideoQualityMonitor(call);
            }
            else if (pc.connectionState === 'connecting') {
                if (call.disconnectTimer)
                    clearTimeout(call.disconnectTimer);
                if (call.qualityTimer)
                    clearInterval(call.qualityTimer);
                call.qualityTimer = null;
                call.disconnectTimer = null;
                setCallStatus('Connecting…');
            }
            else if (pc.connectionState === 'disconnected') {
                setCallStatus('Connection interrupted. Reconnecting…');
                if (!call.disconnectTimer)
                    call.disconnectTimer = setTimeout(function () { return __awaiter(_this, void 0, void 0, function () {
                        var _3;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id || pc.connectionState !== 'disconnected')
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, , 4]);
                                    return [4 /*yield*/, setCallStatusOnServer(call.id, 'ended')];
                                case 2:
                                    _a.sent();
                                    return [3 /*break*/, 4];
                                case 3:
                                    _3 = _a.sent();
                                    return [3 /*break*/, 4];
                                case 4:
                                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id)
                                        cleanupActiveCall(call, 'Call disconnected.');
                                    return [2 /*return*/];
                            }
                        });
                    }); }, 10000);
            }
            else if (pc.connectionState === 'failed') {
                if (call.disconnectTimer)
                    clearTimeout(call.disconnectTimer);
                if (call.qualityTimer)
                    clearInterval(call.qualityTimer);
                call.qualityTimer = null;
                call.disconnectTimer = null;
                setCallStatus('Call disconnected. Check your network and try again.');
                if (!call.disconnectedTonePlayed) {
                    call.disconnectedTonePlayed = true;
                    playCallCue('disconnected');
                }
            }
        };
        var localVideo = callElement('fx-call-local-video');
        var localPreview = callElement('fx-call-local-preview');
        if (call.type === 'video' && localVideo && localPreview) {
            localVideo.srcObject = call.localStream;
            syncCallLocalPreviewFacing(call);
            localPreview.hidden = false;
            localVideo.play().catch(function () { });
        }
    }
    function subscribeToCall(call) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, _b, _c, signal, e_2_1, _d, currentRow, callError;
            var e_2, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        call.channel = FX.client.channel("frnxup-call-".concat(call.id))
                            .on('postgres_changes', {
                            event: 'INSERT', schema: 'public', table: 'frnxup_call_signals', filter: "call_id=eq.".concat(call.id)
                        }, function (event) {
                            processCallSignal(call, event.new).catch(function (error) {
                                console.warn('[Frnxup call] Signal processing failed:', error);
                                setCallStatus('The call connection could not be negotiated.');
                            });
                        })
                            .on('postgres_changes', {
                            event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: "id=eq.".concat(call.id)
                        }, function (event) { return handleCallStatusUpdate(call, event.new); });
                        return [4 /*yield*/, waitForRealtime(call.channel)];
                    case 1:
                        if (!(_f.sent()))
                            throw new Error('Realtime call signaling is unavailable. Check the network connection and try again.');
                        return [4 /*yield*/, FX.client.from('frnxup_call_signals')
                                .select('id,call_id,sender_id,signal_type,payload,created_at')
                                .eq('call_id', call.id).order('created_at', { ascending: true })];
                    case 2:
                        _a = _f.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        _f.label = 3;
                    case 3:
                        _f.trys.push([3, 8, 9, 10]);
                        _b = __values(data || []), _c = _b.next();
                        _f.label = 4;
                    case 4:
                        if (!!_c.done) return [3 /*break*/, 7];
                        signal = _c.value;
                        return [4 /*yield*/, processCallSignal(call, signal)];
                    case 5:
                        _f.sent();
                        _f.label = 6;
                    case 6:
                        _c = _b.next();
                        return [3 /*break*/, 4];
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        e_2_1 = _f.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 10];
                    case 9:
                        try {
                            if (_c && !_c.done && (_e = _b.return)) _e.call(_b);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 10: return [4 /*yield*/, FX.client.from('frnxup_calls')
                            .select('status').eq('id', call.id).maybeSingle()];
                    case 11:
                        _d = _f.sent(), currentRow = _d.data, callError = _d.error;
                        if (callError)
                            throw callError;
                        if (currentRow)
                            handleCallStatusUpdate(call, currentRow);
                        return [2 /*return*/];
                }
            });
        });
    }
    function handleCallStatusUpdate(call, row) {
        var _a;
        if (!row || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
            return;
        call.status = row.status;
        if (row.status === 'accepted') {
            stopCallRingtone();
            setCallStatus(((_a = call.pc) === null || _a === void 0 ? void 0 : _a.connectionState) === 'connected' ? 'Connected' : 'Connecting…');
        }
        else if (['rejected', 'cancelled', 'ended', 'no_answer'].includes(row.status)) {
            var messages = {
                rejected: 'The call was declined.', cancelled: 'The caller cancelled the call.',
                ended: 'Call ended.', no_answer: 'No answer.'
            };
            cleanupActiveCall(call, messages[row.status]);
        }
    }
    function setCallStatusOnServer(callId, status) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_set_call_status', { p_call_id: callId, p_status: status })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [2 /*return*/];
                }
            });
        });
    }
    function startCall(type) {
        return __awaiter(this, void 0, void 0, function () {
            var stream, _a, data, error, offer, call_1, error_2, failedCall, _4;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!currentPeerId || isGroupChat)
                            return [2 /*return*/, FX.toast('Calls are available in one-to-one conversations only.')];
                        if (activeCall || incomingCall || isStartingCall)
                            return [2 /*return*/, FX.toast('Finish the current call invitation before starting another call.')];
                        isStartingCall = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 8, 15, 16]);
                        return [4 /*yield*/, getCallMedia(type)];
                    case 2:
                        stream = _c.sent();
                        if (activeCall || incomingCall) {
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.rpc('frnxup_start_call', {
                                p_conversation_id: cid,
                                p_callee_id: currentPeerId,
                                p_call_type: type
                            })];
                    case 3:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        activeCall = {
                            id: data.id, conversationId: data.conversation_id,
                            type: type,
                            status: 'ringing', role: 'caller',
                            peerId: currentPeerId, peerName: currentPeerName, peerAvatar: currentPeerAvatarUrl, localStream: stream, facingMode: ((_b = window.FXCameraManager) === null || _b === void 0 ? void 0 : _b.getFacing(stream.getVideoTracks()[0], 'user')) || 'user', speakerEnabled: true, pendingCandidates: [], processedSignals: new Set()
                        };
                        startCallHeartbeat(activeCall);
                        showCallWindow(activeCall, 'outgoing');
                        setupCallPeerConnection(activeCall);
                        return [4 /*yield*/, subscribeToCall(activeCall)];
                    case 4:
                        _c.sent();
                        if (!activeCall || activeCall.id !== data.id)
                            return [2 /*return*/];
                        return [4 /*yield*/, activeCall.pc.createOffer()];
                    case 5:
                        offer = _c.sent();
                        return [4 /*yield*/, activeCall.pc.setLocalDescription(offer)];
                    case 6:
                        _c.sent();
                        return [4 /*yield*/, writeCallSignal(activeCall, 'offer', activeCall.pc.localDescription)];
                    case 7:
                        _c.sent();
                        call_1 = activeCall;
                        call_1.ringTimer = setTimeout(function () { return __awaiter(_this, void 0, void 0, function () {
                            var error_3;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call_1.id || call_1.status !== 'ringing')
                                            return [2 /*return*/];
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, setCallStatusOnServer(call_1.id, 'no_answer')];
                                    case 2:
                                        _a.sent();
                                        return [3 /*break*/, 4];
                                    case 3:
                                        error_3 = _a.sent();
                                        console.warn('[Frnxup call] Could not mark unanswered:', error_3);
                                        return [3 /*break*/, 4];
                                    case 4:
                                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call_1.id)
                                            cleanupActiveCall(call_1, 'No answer.');
                                        return [2 /*return*/];
                                }
                            });
                        }); }, 45000);
                        return [3 /*break*/, 16];
                    case 8:
                        error_2 = _c.sent();
                        if (stream)
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                        if (!activeCall) return [3 /*break*/, 14];
                        failedCall = activeCall;
                        _c.label = 9;
                    case 9:
                        _c.trys.push([9, 12, , 13]);
                        if (!(failedCall.status === 'ringing')) return [3 /*break*/, 11];
                        return [4 /*yield*/, setCallStatusOnServer(failedCall.id, 'cancelled')];
                    case 10:
                        _c.sent();
                        _c.label = 11;
                    case 11: return [3 /*break*/, 13];
                    case 12:
                        _4 = _c.sent();
                        return [3 /*break*/, 13];
                    case 13:
                        cleanupActiveCall(failedCall);
                        _c.label = 14;
                    case 14:
                        FX.toast(callFriendlyError(error_2));
                        return [3 /*break*/, 16];
                    case 15:
                        isStartingCall = false;
                        return [7 /*endfinally*/];
                    case 16: return [2 /*return*/];
                }
            });
        });
    }
    function handleIncomingCall(row) {
        return __awaiter(this, void 0, void 0, function () {
            var peerName, peerAvatar, data, _a, _5;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!row || row.callee_id !== FX.user.id || row.caller_id === FX.user.id || row.status !== 'ringing')
                            return [2 /*return*/];
                        if (Date.now() - new Date(row.created_at).getTime() > 45000)
                            return [2 /*return*/];
                        if (activeCall || incomingCall || isAcceptingCall)
                            return [2 /*return*/];
                        incomingCall = row;
                        peerName = 'Frnxup member';
                        peerAvatar = '';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, FX.client.from('profiles').select('username,display_name,avatar_path').eq('id', row.caller_id).maybeSingle()];
                    case 2:
                        data = (_b.sent()).data;
                        if (!data) return [3 /*break*/, 6];
                        peerName = data.display_name || data.username || peerName;
                        if (!data.avatar_path) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.mediaUrl(data.avatar_path)];
                    case 3:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _a = '';
                        _b.label = 5;
                    case 5:
                        peerAvatar = _a;
                        _b.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        _5 = _b.sent();
                        return [3 /*break*/, 8];
                    case 8:
                        if ((incomingCall === null || incomingCall === void 0 ? void 0 : incomingCall.id) !== row.id)
                            return [2 /*return*/];
                        incomingCall.peerName = peerName;
                        incomingCall.peerAvatar = peerAvatar;
                        showCallWindow({ type: row.call_type, peerName: peerName, peerAvatar: peerAvatar }, 'incoming');
                        return [2 /*return*/];
                }
            });
        });
    }
    function acceptIncomingCall() {
        return __awaiter(this, void 0, void 0, function () {
            var row, stream, didAccept, error_4, _6;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!incomingCall || activeCall || isAcceptingCall || isStartingCall)
                            return [2 /*return*/];
                        isAcceptingCall = true;
                        row = incomingCall;
                        didAccept = false;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, 10, 11]);
                        return [4 /*yield*/, getCallMedia(row.call_type)];
                    case 2:
                        stream = _b.sent();
                        return [4 /*yield*/, setCallStatusOnServer(row.id, 'accepted')];
                    case 3:
                        _b.sent();
                        didAccept = true;
                        activeCall = {
                            id: row.id, conversationId: row.conversation_id, type: row.call_type, status: 'accepted', role: 'callee',
                            peerId: row.caller_id, peerName: row.peerName || 'Frnxup member', peerAvatar: row.peerAvatar || '', localStream: stream,
                            facingMode: ((_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.getFacing(stream.getVideoTracks()[0], 'user')) || 'user', speakerEnabled: true, pendingCandidates: [], processedSignals: new Set()
                        };
                        incomingCall = null;
                        startCallHeartbeat(activeCall);
                        showCallWindow(activeCall, 'active');
                        setupCallPeerConnection(activeCall);
                        return [4 /*yield*/, subscribeToCall(activeCall)];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 11];
                    case 5:
                        error_4 = _b.sent();
                        if (stream)
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                        _b.label = 6;
                    case 6:
                        _b.trys.push([6, 8, , 9]);
                        return [4 /*yield*/, setCallStatusOnServer(row.id, didAccept ? 'ended' : 'rejected')];
                    case 7:
                        _b.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        _6 = _b.sent();
                        return [3 /*break*/, 9];
                    case 9:
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === row.id)
                            cleanupActiveCall(activeCall);
                        else {
                            incomingCall = null;
                            closeCallWindow();
                        }
                        FX.toast(callFriendlyError(error_4));
                        return [3 /*break*/, 11];
                    case 10:
                        isAcceptingCall = false;
                        return [7 /*endfinally*/];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function rejectIncomingCall() {
        return __awaiter(this, void 0, void 0, function () {
            var row, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!incomingCall)
                            return [2 /*return*/];
                        row = incomingCall;
                        incomingCall = null;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, setCallStatusOnServer(row.id, 'rejected')];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _a.sent();
                        FX.toast(callFriendlyError(error_5));
                        return [3 /*break*/, 4];
                    case 4:
                        playCallCue('disconnected');
                        closeCallWindow();
                        return [2 /*return*/];
                }
            });
        });
    }
    function endActiveCall() {
        return __awaiter(this, void 0, void 0, function () {
            var call, nextStatus, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!activeCall)
                            return [2 /*return*/];
                        call = activeCall;
                        nextStatus = call.role === 'caller' && call.status === 'ringing' ? 'cancelled' : 'ended';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, setCallStatusOnServer(call.id, nextStatus)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_6 = _a.sent();
                        FX.toast(callFriendlyError(error_6));
                        return [3 /*break*/, 4];
                    case 4:
                        cleanupActiveCall(call);
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleCallMute() {
        if (!(activeCall === null || activeCall === void 0 ? void 0 : activeCall.localStream))
            return;
        var tracks = activeCall.localStream.getAudioTracks();
        if (!tracks.length)
            return;
        var muted = tracks.some(function (track) { return track.enabled; });
        tracks.forEach(function (track) { track.enabled = !muted; });
        var button = callElement('fx-call-mute');
        if (button) {
            button.setAttribute('aria-pressed', String(muted));
            button.setAttribute('aria-label', muted ? 'Unmute microphone' : 'Mute microphone');
            button.title = muted ? 'Unmute microphone' : 'Mute microphone';
        }
    }
    function toggleCallCamera() {
        return __awaiter(this, void 0, void 0, function () {
            var call, tracks, button, stream, newTrack_1, localVideo, error_7, disabled;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        call = activeCall;
                        if (!(call === null || call === void 0 ? void 0 : call.localStream) || call.type !== 'video')
                            return [2 /*return*/];
                        tracks = call.localStream.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; });
                        button = callElement('fx-call-camera');
                        if (!!tracks.length) return [3 /*break*/, 8];
                        if (!window.FXCameraManager) {
                            FX.toast('Camera services are unavailable. Refresh Frnxup and try again.');
                            return [2 /*return*/];
                        }
                        if (button)
                            button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, 6, 7]);
                        return [4 /*yield*/, window.FXCameraManager.openVideoStream({
                                facing: call.facingMode || window.FXCameraManager.getPreferredFacing('user'),
                                profile: 'call'
                            })];
                    case 2:
                        stream = _a.sent();
                        newTrack_1 = stream.getVideoTracks()[0];
                        if (!newTrack_1 || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id) {
                            window.FXCameraManager.stopTracks(stream);
                            return [2 /*return*/];
                        }
                        newTrack_1.enabled = true;
                        if (!call.videoSender) return [3 /*break*/, 4];
                        return [4 /*yield*/, call.videoSender.replaceTrack(newTrack_1)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        call.localStream.getVideoTracks().forEach(function (track) {
                            call.localStream.removeTrack(track);
                            if (track !== newTrack_1) {
                                try {
                                    track.stop();
                                }
                                catch (_) { }
                            }
                        });
                        call.localStream.addTrack(newTrack_1);
                        call.facingMode = window.FXCameraManager.getFacing(newTrack_1, call.facingMode || 'user');
                        if (call.qualityLevel === 'low')
                            window.FXCameraManager.applyVideoQuality(newTrack_1, 'call', 'low');
                        localVideo = callElement('fx-call-local-video');
                        if (localVideo) {
                            localVideo.srcObject = call.localStream;
                            syncCallLocalPreviewFacing(call);
                            localVideo.play().catch(function () { });
                        }
                        if (button) {
                            button.setAttribute('aria-pressed', 'false');
                            button.setAttribute('aria-label', 'Turn camera off');
                            button.title = 'Turn camera off';
                        }
                        return [3 /*break*/, 7];
                    case 5:
                        error_7 = _a.sent();
                        FX.toast(callFriendlyError(error_7));
                        return [3 /*break*/, 7];
                    case 6:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                    case 8:
                        disabled = tracks.some(function (track) { return track.enabled; });
                        tracks.forEach(function (track) { track.enabled = !disabled; });
                        if (button) {
                            button.setAttribute('aria-pressed', String(disabled));
                            button.setAttribute('aria-label', disabled ? 'Turn camera on' : 'Turn camera off');
                            button.title = disabled ? 'Turn camera on' : 'Turn camera off';
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleCallSpeaker() {
        if (!activeCall)
            return;
        activeCall.speakerEnabled = activeCall.speakerEnabled === false;
        var enabled = activeCall.speakerEnabled;
        var remoteVideo = callElement('fx-call-remote-video');
        var remoteAudio = callElement('fx-call-remote-audio');
        if (remoteVideo)
            remoteVideo.muted = !enabled;
        if (remoteAudio)
            remoteAudio.muted = !enabled;
        var button = callElement('fx-call-speaker');
        if (button) {
            button.setAttribute('aria-pressed', String(!enabled));
            button.setAttribute('aria-label', enabled ? 'Turn speaker off' : 'Turn speaker on');
            button.title = enabled ? 'Turn speaker off' : 'Turn speaker on';
        }
    }
    function switchCallCamera() {
        return __awaiter(this, void 0, void 0, function () {
            var call, oldTrack, button, localVideo, sender, nextFacing, result, error_8;
            var _a, _b, _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        call = activeCall;
                        if (!call || call.type !== 'video' || callCameraSwitching || !window.FXCameraManager)
                            return [2 /*return*/];
                        oldTrack = (_b = (_a = call.localStream) === null || _a === void 0 ? void 0 : _a.getVideoTracks) === null || _b === void 0 ? void 0 : _b.call(_a).find(function (track) { return track.readyState !== 'ended'; });
                        if (!oldTrack) {
                            FX.toast('Your camera is unavailable. Turn the camera on and try again.');
                            return [2 /*return*/];
                        }
                        button = callElement('fx-call-switch-camera');
                        localVideo = callElement('fx-call-local-video');
                        sender = call.videoSender || ((_d = (_c = call.pc) === null || _c === void 0 ? void 0 : _c.getSenders) === null || _d === void 0 ? void 0 : _d.call(_c).find(function (item) { var _a; return ((_a = item.track) === null || _a === void 0 ? void 0 : _a.kind) === 'video'; })) || null;
                        if (sender)
                            call.videoSender = sender;
                        nextFacing = call.facingMode === 'environment' ? 'user' : 'environment';
                        callCameraSwitching = true;
                        if (button) {
                            button.disabled = true;
                            button.setAttribute('aria-busy', 'true');
                            button.title = 'Switching camera…';
                        }
                        setCallStatus(nextFacing === 'environment' ? 'Switching to back camera…' : 'Switching to front camera…');
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, window.FXCameraManager.switchVideoTrack({
                                oldTrack: oldTrack,
                                sender: sender,
                                facing: nextFacing,
                                profile: 'call',
                                onTrack: function (newTrack, replacedTrack, actualFacing) {
                                    var _a, _b;
                                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id) {
                                        try {
                                            newTrack.stop();
                                        }
                                        catch (_) { }
                                        return;
                                    }
                                    if (replacedTrack && call.localStream.getTracks().includes(replacedTrack))
                                        call.localStream.removeTrack(replacedTrack);
                                    if (!call.localStream.getTracks().includes(newTrack))
                                        call.localStream.addTrack(newTrack);
                                    call.facingMode = actualFacing;
                                    if (call.qualityLevel === 'low')
                                        window.FXCameraManager.applyVideoQuality(newTrack, 'call', 'low');
                                    if (localVideo) {
                                        localVideo.srcObject = call.localStream;
                                        (_b = (_a = window.FXCameraManager).setLocalPreviewFacing) === null || _b === void 0 ? void 0 : _b.call(_a, localVideo, actualFacing, { mirrorFront: true });
                                        localVideo.play().catch(function () { });
                                    }
                                }
                            })];
                    case 2:
                        result = _h.sent();
                        call.facingMode = result.facing;
                        window.FXCameraManager.rememberFacing(result.facing);
                        if (button) {
                            button.setAttribute('aria-label', result.facing === 'user' ? 'Switch to back camera' : 'Switch to front camera');
                            button.title = result.facing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
                        }
                        setCallStatus(((_e = call.pc) === null || _e === void 0 ? void 0 : _e.connectionState) === 'connected' ? 'Connected' : 'Connecting…');
                        return [3 /*break*/, 5];
                    case 3:
                        error_8 = _h.sent();
                        if ((error_8 === null || error_8 === void 0 ? void 0 : error_8.name) === 'CameraSwitchRestoredError') {
                            call.facingMode = window.FXCameraManager.getPreferredFacing(call.facingMode);
                            syncCallLocalPreviewFacing(call);
                            FX.toast(error_8.message || 'Your previous camera has been restored.');
                            if (button) {
                                button.setAttribute('aria-label', call.facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera');
                                button.title = call.facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera';
                            }
                            setCallStatus(((_f = call.pc) === null || _f === void 0 ? void 0 : _f.connectionState) === 'connected' ? 'Connected' : 'Connecting…');
                        }
                        else {
                            FX.toast(callFriendlyError(error_8));
                            setCallStatus(((_g = call.pc) === null || _g === void 0 ? void 0 : _g.connectionState) === 'connected' ? 'Connected' : 'Camera unavailable');
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        callCameraSwitching = false;
                        if (button) {
                            button.disabled = false;
                            button.removeAttribute('aria-busy');
                        }
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function listenForIncomingCalls() {
        var _a;
        if (!((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id) || callsInboxChannel || !FX.client)
            return;
        callsInboxChannel = FX.client.channel("frnxup-incoming-calls-".concat(FX.user.id))
            .on('postgres_changes', {
            event: 'INSERT', schema: 'public', table: 'frnxup_calls', filter: "callee_id=eq.".concat(FX.user.id)
        }, function (event) { return handleIncomingCall(event.new); })
            .on('postgres_changes', {
            event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: "callee_id=eq.".concat(FX.user.id)
        }, function (event) {
            var row = event.new;
            if ((incomingCall === null || incomingCall === void 0 ? void 0 : incomingCall.id) === row.id && ['rejected', 'cancelled', 'ended', 'no_answer'].includes(row.status)) {
                incomingCall = null;
                playCallCue('disconnected');
                closeCallWindow();
                if (row.status === 'no_answer')
                    FX.toast('The caller could not reach you.');
            }
        });
        waitForRealtime(callsInboxChannel).then(function (ready) {
            if (!ready) {
                console.warn('[Frnxup call] Incoming call notifications could not connect.');
                return;
            }
            return FX.client.from('frnxup_calls').select('id,conversation_id,caller_id,callee_id,call_type,status,created_at')
                .eq('callee_id', FX.user.id).eq('status', 'ringing')
                .gte('created_at', new Date(Date.now() - 45000).toISOString())
                .order('created_at', { ascending: false }).limit(1)
                .then(function (_a) {
                var data = _a.data, error = _a.error;
                if (!error && (data === null || data === void 0 ? void 0 : data[0]))
                    handleIncomingCall(data[0]);
            });
        });
    }
    var avatar = function (name, url, extra) {
        if (extra === void 0) { extra = ''; }
        return url
            ? "<div class=\"avatar ".concat(extra, "\"><img src=\"").concat(FX.esc(url), "\" alt=\"\"></div>")
            : "<div class=\"avatar ".concat(extra, "\">").concat(FX.esc((name || 'F').trim().slice(0, 2).toUpperCase()), "</div>");
    };
    function friendIds() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('friendships')
                            .select('user_a,user_b')
                            .or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, (data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; })];
                }
            });
        });
    }
    function renderSelected() {
        var host = $('#selected-friends');
        if (!host)
            return;
        host.innerHTML = selectedFriends.map(function (id) { return "<span class=\"selected-friend\">".concat(FX.esc(selectedNames.get(id) || 'Friend'), "<button type=\"button\" data-unselect-person=\"").concat(id, "\" aria-label=\"Remove ").concat(FX.esc(selectedNames.get(id) || 'friend'), "\">\u00D7</button></span>"); }).join('');
        if (!selectedFriends.length)
            host.innerHTML = "<small class=\"muted\">".concat(chatKind === 'dm' ? 'Select one friend to start a private conversation.' : 'Select friends to add to your private group.', "</small>");
    }
    function renderFriendRows(rows) {
        var host = $('#chat-friend-results');
        host.innerHTML = rows.map(function (person) {
            var name = person.display_name || person.username || 'Frnxup member';
            var picked = selectedFriends.includes(person.id);
            return "<button type=\"button\" class=\"chat-friend-row ".concat(picked ? 'picked' : '', "\" data-person=\"").concat(person.id, "\">\n        ").concat(avatar(name, person.avatar_url, 'sm'), "\n        <span class=\"grow\"><b>").concat(FX.esc(name), "</b><small>@").concat(FX.esc(person.username || 'member'), "</small></span>\n        <span class=\"friend-select-mark\">").concat(picked ? '✓' : '+', "</span>\n      </button>");
        }).join('');
        if (!rows.length)
            FXStates.empty(host, { title: 'No matching friends found', message: 'Try a different name or invite someone to Frnxup.' });
        else
            FXStates.loaded(host);
    }
    function searchFriends() {
        return __awaiter(this, void 0, void 0, function () {
            var host, q, ids, query, _a, data, error, rows, error_9;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-friend-results');
                        q = $('#chat-friend-search').value.trim().replace(/[(),]/g, ' ');
                        FXStates.loading(host, { title: 'Finding your friends', message: 'Searching your connections.' });
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, friendIds()];
                    case 2:
                        ids = _b.sent();
                        if (!ids.length) {
                            FXStates.empty(host, { title: 'Add friends to start a chat', message: 'Your friends will appear here when you have connections.' });
                            return [2 /*return*/];
                        }
                        query = FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name').limit(50);
                        if (q)
                            query = query.or("username.ilike.%".concat(q, "%,display_name.ilike.%").concat(q, "%"));
                        return [4 /*yield*/, query];
                    case 3:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, Promise.all((data || []).map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!person.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(person.avatar_path)];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 4:
                        rows = _b.sent();
                        rows.forEach(function (person) { return selectedNames.set(person.id, person.display_name || person.username); });
                        renderSelected();
                        renderFriendRows(rows);
                        return [3 /*break*/, 6];
                    case 5:
                        error_9 = _b.sent();
                        FXStates.fail(host, error_9, { retry: searchFriends });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function setChatKind(kind) {
        chatKind = kind;
        selectedFriends = [];
        selectedNames.clear();
        FX.qsa('[data-chat-kind]').forEach(function (button) { return button.classList.toggle('active', button.dataset.chatKind === kind); });
        $('#group-name-wrap').hidden = kind !== 'group';
        $('#start-dm').hidden = kind !== 'dm';
        $('#start-group').hidden = kind !== 'group';
        $('#group-name').value = '';
        renderSelected();
        searchFriends();
    }
    function createChat(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var title, _a, data, error, error_10;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (kind === 'dm' && selectedFriends.length !== 1) {
                            FX.toast('Choose exactly one friend for a private conversation.');
                            return [2 /*return*/];
                        }
                        if (kind === 'group' && selectedFriends.length < 1) {
                            FX.toast('Choose at least one friend for the group.');
                            return [2 /*return*/];
                        }
                        title = kind === 'group' ? $('#group-name').value.trim() : null;
                        if (kind === 'group' && !title) {
                            FX.toast('Give your group a name.');
                            $('#group-name').focus();
                            return [2 /*return*/];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('create_conversation', {
                                p_kind: kind,
                                p_title: title,
                                p_member_ids: selectedFriends
                            })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        location.href = "chat.html?id=".concat(encodeURIComponent(data));
                        return [3 /*break*/, 4];
                    case 3:
                        error_10 = _b.sent();
                        FX.toast(error_10.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function setupSuggestionCarousel(root) {
        var section = root === null || root === void 0 ? void 0 : root.querySelector('.people-suggestions');
        var track = section === null || section === void 0 ? void 0 : section.querySelector('.suggestion-track');
        if (!section || !track)
            return;
        section.setAttribute('role', 'region');
        section.setAttribute('aria-roledescription', 'carousel');
        section.setAttribute('aria-label', 'People you may know');
        track.setAttribute('aria-label', 'Swipe left or right to browse suggested members');
        track.setAttribute('tabindex', '0');
    }
    function loadSuggestions() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, ids, profiles, paths, rows;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 8 })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error || !(data === null || data === void 0 ? void 0 : data.length))
                            return [2 /*return*/, ''];
                        ids = data.map(function (person) { return person.id; });
                        return [4 /*yield*/, FX.client.from('profiles').select('id,avatar_path').in('id', ids)];
                    case 2:
                        profiles = (_b.sent()).data;
                        paths = new Map((profiles || []).map(function (profile) { return [profile.id, profile.avatar_path]; }));
                        return [4 /*yield*/, Promise.all(data.map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!paths.get(person.id)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(paths.get(person.id))];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 3:
                        rows = _b.sent();
                        return [2 /*return*/, "<section class=\"people-suggestions\">\n      <div class=\"suggestions-heading\"><h2>People you may know <span aria-label=\"Suggestions based on your network\">i</span></h2><div class=\"suggestion-heading-actions\"><a href=\"/Friends/suggestions.html\" aria-label=\"See all suggestions\">See all</a></div></div>\n      <div class=\"suggestion-track-wrap\"><div class=\"suggestion-track\" tabindex=\"0\" aria-label=\"Swipe left or right across the screen to browse suggested members\">".concat(rows.map(function (person) {
                                var name = person.display_name || person.username || 'Frnxup member';
                                var count = Number(person.mutual_count || person.mutual_friends || 0);
                                return "<article class=\"suggestion-card\" data-suggestion=\"".concat(person.id, "\">\n          <button class=\"suggestion-dismiss\" data-dismiss-suggestion=\"").concat(person.id, "\" type=\"button\" aria-label=\"Hide suggestion\">\u00D7</button>\n          <a class=\"avatar suggestion-avatar\" href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(person.id), "\" aria-label=\"View ").concat(FX.esc(name), " profile\"><span class=\"suggestion-avatar-fallback\">").concat(FX.esc(name.trim().slice(0, 2).toUpperCase()), "</span>").concat(person.avatar_url ? "<img src=\"".concat(FX.esc(person.avatar_url), "\" alt=\"").concat(FX.esc(name), " profile picture\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "</a>\n          <b class=\"suggestion-name\">").concat(FX.esc(name), "</b>\n          <small class=\"suggestion-mutual\">").concat(count, " communal friend").concat(count === 1 ? '' : 's', "</small>\n          <button class=\"suggestion-add\" data-add-person=\"").concat(person.id, "\" type=\"button\">\uFF0B Add Friend</button>\n        </article>");
                            }).join(''), "</div></div>\n    </section>")];
                }
            });
        });
    }
    function loadConversations() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, byId, rows, ids, latest, _b, messages, messagesError, suggestionMarkup, _c, rendered;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('#conversation-list');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
                        return [4 /*yield*/, FX.client.from('conversation_members')
                                .select('conversation_id,joined_at,archived_at,conversations(id,kind,title,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
                                .eq('user_id', FX.user.id)];
                    case 1:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadConversations });
                            return [2 /*return*/];
                        }
                        byId = new Map();
                        (data || []).filter(function (row) { return showArchivedConversations ? !!row.archived_at : !row.archived_at; })
                            .forEach(function (row) { if (row.conversations)
                            byId.set(row.conversations.id, row.conversations); });
                        rows = __spreadArray([], __read(byId.values()), false).filter(function (row) { return row.kind !== 'group' || FX.settings.groups_enabled !== false; }).sort(function (a, b) { return new Date(b.last_message_at) - new Date(a.last_message_at); });
                        ids = rows.map(function (row) { return row.id; });
                        latest = new Map();
                        if (!ids.length) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('messages')
                                .select('id,conversation_id,body,media_type,sender_id,created_at,deleted_at')
                                .in('conversation_id', ids)
                                .order('created_at', { ascending: false })
                                .limit(Math.max(200, ids.length * 5))];
                    case 2:
                        _b = _d.sent(), messages = _b.data, messagesError = _b.error;
                        if (messagesError) {
                            FXStates.fail(host, messagesError, { retry: loadConversations, title: 'Conversation previews could not be loaded' });
                            return [2 /*return*/];
                        }
                        (messages || []).forEach(function (message) { if (!latest.has(message.conversation_id))
                            latest.set(message.conversation_id, message); });
                        _d.label = 3;
                    case 3:
                        if (!showArchivedConversations) return [3 /*break*/, 4];
                        _c = '';
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, loadSuggestions()];
                    case 5:
                        _c = _d.sent();
                        _d.label = 6;
                    case 6:
                        suggestionMarkup = _c;
                        return [4 /*yield*/, Promise.all(rows.map(function (conversation) { return __awaiter(_this, void 0, void 0, function () {
                                var peers, name, first, avatarUrl, _a, message, preview, stamp, groupCount, link;
                                var _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            peers = (conversation.conversation_members || []).filter(function (member) { return member.user_id !== FX.user.id; });
                                            name = conversation.title || peers.map(function (member) { var _a, _b; return ((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username); }).join(', ') || 'Private conversation';
                                            first = (_b = peers[0]) === null || _b === void 0 ? void 0 : _b.profiles;
                                            if (!(conversation.kind === 'dm' && (first === null || first === void 0 ? void 0 : first.avatar_path))) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(first.avatar_path)];
                                        case 1:
                                            _a = _c.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = '';
                                            _c.label = 3;
                                        case 3:
                                            avatarUrl = _a;
                                            message = latest.get(conversation.id);
                                            preview = message ? (message.deleted_at ? 'Message deleted' : message.body || (message.media_type ? 'Shared a file' : 'New message')) : 'Start a conversation';
                                            stamp = (message === null || message === void 0 ? void 0 : message.created_at) || conversation.last_message_at;
                                            groupCount = (conversation.conversation_members || []).length;
                                            link = "<a class=\"message-row\" data-conversation-row href=\"chat.html?id=".concat(encodeURIComponent(conversation.id), "\">\n        ").concat(avatar(conversation.kind === 'group' ? 'G' : name, avatarUrl, 'message-avatar'), "\n        <span class=\"message-row-copy\"><b>").concat(FX.esc(name), "</b><small>").concat(conversation.kind === 'group' ? "Group chat \u00B7 ".concat(groupCount, " members") : 'One-to-one message', "</small><span>").concat(FX.esc(preview), "</span></span>\n        <time>").concat(FX.esc(FX.relative(stamp)), "</time>\n      </a>");
                                            return [2 /*return*/, showArchivedConversations
                                                    ? "<div class=\"fx-archived-conversation-row\">".concat(link, "<button type=\"button\" class=\"fx-restore-conversation\" data-restore-conversation=\"").concat(conversation.id, "\">Restore</button></div>")
                                                    : link];
                                    }
                                });
                            }); }))];
                    case 7:
                        rendered = _d.sent();
                        if (rendered.length) {
                            host.innerHTML = showArchivedConversations ? rendered.join('') : rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join('');
                            FXStates.loaded(host);
                        }
                        else {
                            FXStates.empty(host, showArchivedConversations
                                ? { title: 'No archived messages', message: 'Conversations you archive will appear here. You can restore them at any time.' }
                                : { title: 'No conversations yet', message: 'Start a private message with a friend or create a group chat.' });
                        }
                        setupSuggestionCarousel(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function addFriend(id, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_11;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        button.textContent = 'Request sent';
                        button.classList.add('sent');
                        FX.toast('Friend request sent.');
                        return [3 /*break*/, 4];
                    case 3:
                        error_11 = _a.sent();
                        button.disabled = false;
                        FX.toast(error_11.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadChat() {
        return __awaiter(this, void 0, void 0, function () {
            var chatHost, _a, conversation, error, members, peers, names, chatCard, primaryPeer, peerProfile, _b, chatAvatar, viewProfile, myMembership, archiveAction, manager;
            var _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        chatHost = $('#chat-messages');
                        if ((chatHost === null || chatHost === void 0 ? void 0 : chatHost.dataset.fxHasContent) !== 'true')
                            FXStates.loading(chatHost, { title: 'Opening conversation', message: 'Checking this conversation and its members.' });
                        return [4 /*yield*/, FX.client.from('conversations')
                                .select('id,kind,title,created_by,conversation_members(user_id,role,archived_at,profiles(username,display_name,avatar_path))')
                                .eq('id', cid).single()];
                    case 1:
                        _a = _e.sent(), conversation = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail($('#chat-messages'), error, { retry: loadChat });
                            return [2 /*return*/];
                        }
                        if (conversation.kind === 'group' && FX.settings.groups_enabled === false) {
                            FXStates.render($('#chat-messages'), 'unavailable', { title: 'Group chats are temporarily disabled', message: 'Frnxup administrators have temporarily turned off group conversations.' });
                            $('#message-input').disabled = true;
                            $('#send-message').disabled = true;
                            $('#group-tools').hidden = true;
                            return [2 /*return*/];
                        }
                        members = conversation.conversation_members || [];
                        isGroupChat = conversation.kind === 'group';
                        peers = members.filter(function (member) { return member.user_id !== FX.user.id; });
                        names = peers.map(function (member) { var _a, _b; return ((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username); }).filter(Boolean);
                        $('#chat-title').textContent = conversation.title || names.join(', ') || 'Private chat';
                        $('#chat-subtitle').textContent = conversation.kind === 'group' ? "Group conversation \u00B7 ".concat(members.length, " members") : 'One-to-one conversation';
                        chatCard = $('#chat-card');
                        chatCard === null || chatCard === void 0 ? void 0 : chatCard.classList.toggle('is-group', conversation.kind === 'group');
                        chatCard === null || chatCard === void 0 ? void 0 : chatCard.classList.toggle('is-direct', conversation.kind !== 'group');
                        primaryPeer = peers[0];
                        currentPeerId = conversation.kind === 'dm' ? ((primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id) || '') : '';
                        currentPeerName = ((_c = primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.profiles) === null || _c === void 0 ? void 0 : _c.display_name) || ((_d = primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.profiles) === null || _d === void 0 ? void 0 : _d.username) || 'Frnxup member';
                        peerProfile = primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.profiles;
                        if (!(peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.avatar_path)) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.mediaUrl(peerProfile.avatar_path)];
                    case 2:
                        _b = _e.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _b = '';
                        _e.label = 4;
                    case 4:
                        currentPeerAvatarUrl = _b;
                        chatAvatar = $('#chat-avatar');
                        if (chatAvatar) {
                            chatAvatar.src = currentPeerAvatarUrl || '/Asset/frnxup-default-avatar.jpg';
                            chatAvatar.alt = "".concat((peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.display_name) || (peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.username) || 'Frnxup member', " profile picture");
                            chatAvatar.onerror = function () { chatAvatar.onerror = null; chatAvatar.src = '/Asset/frnxup-default-avatar.jpg'; };
                        }
                        viewProfile = $('#chat-view-profile');
                        if (viewProfile) {
                            viewProfile.hidden = !(primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id) || conversation.kind === 'group';
                            if (primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id)
                                viewProfile.href = "/Dashboard/profile.html?id=".concat(encodeURIComponent(primaryPeer.user_id));
                        }
                        $('#chat-call-actions').hidden = conversation.kind === 'group';
                        $('#chat-settings-context').textContent = conversation.kind === 'group' ? "Private group \u00B7 ".concat(members.length, " members") : 'Private one-to-one conversation';
                        myMembership = members.find(function (member) { return member.user_id === FX.user.id; });
                        archiveAction = $('#chat-archive-action');
                        if (archiveAction)
                            archiveAction.textContent = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.archived_at) ? 'Restore from archive' : 'Archive';
                        manager = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.role) === 'admin' || conversation.created_by === FX.user.id;
                        if (conversation.kind === 'group') {
                            $('#group-tools').hidden = false;
                            $('#group-add-member').hidden = !manager;
                            $('#group-open-comments').hidden = false;
                            $('#group-members').innerHTML = members.map(function (member) { var _a, _b; return "<span class=\"tag\">".concat(FX.esc(((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member')).concat(manager && member.user_id !== conversation.created_by ? " <button data-group-remove=\"".concat(member.user_id, "\" aria-label=\"Remove member\">\u00D7</button>") : '', "</span>"); }).join('');
                        }
                        else {
                            $('#group-tools').hidden = true;
                            $('#group-open-comments').hidden = true;
                        }
                        return [4 /*yield*/, loadMessages()];
                    case 5:
                        _e.sent();
                        if (!realtimeChannel) {
                            realtimeChannel = FX.client.channel("frnxup-chat-".concat(cid)).on('postgres_changes', {
                                event: 'INSERT', schema: 'public', table: 'messages', filter: "conversation_id=eq.".concat(cid)
                            }, function () { return loadMessages(); }).subscribe();
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderMessageBody(value) {
        var safeText = FX.esc(String(value || ''));
        return safeText.replace(/(\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/g, function (link) { return "<a class=\"message-challenge-link\" href=\"".concat(link, "\">").concat(link, "</a>"); });
    }
    function messageFileName(path) {
        var raw = String(path || '').split('/').pop() || 'Document';
        try {
            return decodeURIComponent(raw).replace(/^\d+-[a-f0-9-]+\./i, 'Attachment.');
        }
        catch (_) {
            return raw;
        }
    }
    function loadMessages() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, urls, messageMap, unread;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-messages');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
                        return [4 /*yield*/, FX.client.from('messages')
                                .select('id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,system_label,system_card,profiles!messages_sender_id_fkey(username,display_name),message_receipts(user_id,read_at)')
                                .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadMessages });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all((data || []).map(function (message) { return FX.mediaUrl(message.media_path); }))];
                    case 2:
                        urls = _b.sent();
                        messageMap = new Map((data || []).map(function (message) { return [message.id, message]; }));
                        if (!(data || []).length) {
                            FXStates.empty(host, { title: 'Start the conversation', message: 'There are no messages in this chat yet.' });
                            return [2 /*return*/];
                        }
                        host.innerHTML = (data || []).map(function (message, index) {
                            var _a, _b;
                            var own = message.sender_id === FX.user.id;
                            var text = message.deleted_at ? 'This message was deleted' : message.body;
                            var seen = (message.message_receipts || []).filter(function (receipt) { return receipt.read_at; }).length;
                            var reply = message.reply_to ? messageMap.get(message.reply_to) : null;
                            var author = message.system_label || ((_a = message.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = message.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member';
                            var rawCard = message.system_card && typeof message.system_card === 'object' ? message.system_card : null;
                            var cardUrl = function (value) { var u = String(value || ''); return u.startsWith('/Asset/celebrations/') || /^https:\/\//i.test(u) ? u : ''; };
                            var celebrationAnimations = true;
                            try {
                                celebrationAnimations = JSON.parse(localStorage.getItem('frnxup:celebrations:v1') || '{"event_animations_enabled":true}').event_animations_enabled !== false;
                            }
                            catch (_) { }
                            var cardMedia = rawCard ? (celebrationAnimations ? (cardUrl(rawCard.animation_url) || cardUrl(rawCard.image_url)) : cardUrl(rawCard.image_url)) : '';
                            var cardHtml = rawCard ? "<div class=\"fx-system-card\" style=\"--card-accent:".concat(FX.esc(/^#[0-9A-Fa-f]{6}$/.test(rawCard.accent || '') ? rawCard.accent : '#76519B'), "\"><div class=\"fx-system-label\">").concat(FX.esc(message.system_label || 'Frnxup Celebration'), "</div>").concat(cardMedia ? "<img src=\"".concat(cardMedia, "\" alt=\"").concat(FX.esc(rawCard.title || 'Celebration greeting'), "\" loading=\"lazy\">") : '', "<h4>").concat(FX.esc(rawCard.emoji || '🎉'), " ").concat(FX.esc(rawCard.title || 'A special greeting'), "</h4><p>").concat(FX.esc(rawCard.body || text || ''), "</p></div>") : '';
                            return "<article class=\"message-bubble ".concat(own ? 'mine' : '', " ").concat(rawCard ? 'fx-message-card-bubble' : '', "\" style=\"align-self:").concat(own ? 'flex-end' : 'flex-start', "\">\n        ").concat(!rawCard ? "<b class=\"message-author\">".concat(FX.esc(own ? 'You' : author), "</b>") : '', "\n        ").concat(reply ? "<small class=\"message-reply-preview\">\u21B3 ".concat(FX.esc(reply.body || 'Attachment'), "</small>") : '', "\n        ").concat(cardHtml || (text ? "<div class=\"message-body\">".concat(renderMessageBody(text), "</div>") : ''), "\n        ").concat(urls[index] ? (message.media_type === 'video' ? "<video src=\"".concat(FX.esc(urls[index]), "\" controls playsinline></video>") : message.media_type === 'audio' ? "<audio src=\"".concat(FX.esc(urls[index]), "\" controls></audio>") : message.media_type === 'document' ? "<a class=\"fx-chat-document\" href=\"".concat(FX.esc(urls[index]), "\" target=\"_blank\" rel=\"noopener\" download><span class=\"fx-chat-document-icon\" aria-hidden=\"true\">\u21A7</span><span><b>").concat(FX.esc(messageFileName(message.media_path)), "</b><small>Open document</small></span></a>") : "<img src=\"".concat(FX.esc(urls[index]), "\" alt=\"Message attachment\" loading=\"lazy\">")) : '', "\n        <small class=\"message-time\">").concat(FX.esc(FX.relative(message.created_at)), " ").concat(message.edited_at ? '· edited' : '', " ").concat(own && seen ? "\u00B7 Seen by ".concat(seen) : '', "</small>\n        ").concat(!message.deleted_at && !rawCard ? "<div class=\"msg-tools\"><button data-reply=\"".concat(message.id, "\" data-name=\"").concat(FX.esc(author), "\">Reply</button>").concat(own ? "<button data-edit=\"".concat(message.id, "\">Edit</button><button data-delete=\"").concat(message.id, "\">Delete</button>") : "<button data-report-message=\"".concat(message.id, "\">Report</button>"), "</div>") : '', "\n      </article>");
                        }).join('') || '<div class="empty">Start the conversation.</div>';
                        host.scrollTop = host.scrollHeight;
                        unread = (data || []).filter(function (message) { return message.sender_id !== FX.user.id && !(message.message_receipts || []).some(function (receipt) { return receipt.user_id === FX.user.id && receipt.read_at; }); });
                        if (!unread.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('message_receipts').upsert(unread.map(function (message) { return ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() }); }), { onConflict: 'message_id,user_id' })];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function messageMediaType(file) {
        var type = String((file === null || file === void 0 ? void 0 : file.type) || '').toLowerCase();
        var name = String((file === null || file === void 0 ? void 0 : file.name) || '').toLowerCase();
        if (type.startsWith('video/') || /\.(mp4|mov|webm|m4v|3gp)$/i.test(name))
            return 'video';
        if (type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(name))
            return 'audio';
        if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(name))
            return 'image';
        if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(name))
            return 'document';
        throw new Error('Choose an image, video, audio file, GIF or supported document.');
    }
    function sendMessage() {
        return __awaiter(this, arguments, void 0, function (overrideFile) {
            var input, fileInput, body, file, path, type, error, attachmentPreview, attachmentName, replyContext, error_12;
            var _a;
            if (overrideFile === void 0) { overrideFile = null; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        input = $('#message-input');
                        fileInput = $('#message-file');
                        if (!input) {
                            FX.toast('The message composer is unavailable. Refresh the conversation and try again.');
                            return [2 /*return*/];
                        }
                        body = input.value.trim();
                        file = overrideFile || ((_a = fileInput === null || fileInput === void 0 ? void 0 : fileInput.files) === null || _a === void 0 ? void 0 : _a[0]) || null;
                        if (!body && !file)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, , 7]);
                        path = null;
                        type = null;
                        if (!file) return [3 /*break*/, 3];
                        type = messageMediaType(file);
                        return [4 /*yield*/, FX.upload(file, 'messages')];
                    case 2:
                        path = _b.sent();
                        _b.label = 3;
                    case 3: return [4 /*yield*/, FX.client.from('messages').insert({
                            conversation_id: cid, sender_id: FX.user.id,
                            body: body,
                            media_path: path, media_type: type, reply_to: replyTo
                        })];
                    case 4:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        // The composer markup can differ between cached and current page versions.
                        // Sending must remain successful even when an optional preview element is absent.
                        input.value = '';
                        input.style.height = '';
                        if (fileInput)
                            fileInput.value = '';
                        attachmentPreview = $('#message-attachment-preview');
                        attachmentName = $('#message-attachment-name');
                        replyContext = $('#reply-context');
                        if (attachmentPreview)
                            attachmentPreview.hidden = true;
                        if (attachmentName)
                            attachmentName.textContent = '';
                        if (replyContext) {
                            replyContext.textContent = '';
                            replyContext.classList.remove('is-visible');
                        }
                        replyTo = null;
                        return [4 /*yield*/, loadMessages()];
                    case 5:
                        _b.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_12 = _b.sent();
                        FX.toast(error_12.message || 'Your message could not be sent. Please try again.');
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var initError_1, host, next, host, host, title, newChatButton, archiveLink, inboxLink, requestLink, roomLink, messageFile_1, attachmentPreview_1, attachmentName_1, attachActions_1, recorder_1, voiceChunks_1;
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
        return __generator(this, function (_v) {
            switch (_v.label) {
                case 0:
                    _v.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _v.sent();
                    return [3 /*break*/, 3];
                case 2:
                    initError_1 = _v.sent();
                    host = $('#conversation-list') || $('#chat-messages');
                    if (host)
                        FXStates.fail(host, initError_1, { retry: function () { return location.reload(); }, title: 'Messaging could not be initialized' });
                    return [2 /*return*/];
                case 3:
                    if (!FX.user) {
                        next = encodeURIComponent(location.pathname + location.search);
                        host = $('#conversation-list') || $('#chat-messages');
                        if (host)
                            FXStates.render(host, 'auth', { title: 'Sign in to view messages', message: 'Your conversations and message history are available after you sign in.', href: "/Auth/index.html?next=".concat(next) });
                        return [2 /*return*/];
                    }
                    if (FX.settings.messaging_enabled === false) {
                        host = $('#conversation-list') || $('#chat-messages');
                        if (host)
                            FXStates.render(host, 'unavailable', { title: 'Messaging is temporarily disabled', message: 'Frnxup administrators have temporarily turned off messaging.' });
                        return [2 /*return*/];
                    }
                    if (!$('#conversation-list')) return [3 /*break*/, 5];
                    if (showArchivedConversations) {
                        title = document.querySelector('.messages-titlebar h1');
                        if (title)
                            title.textContent = 'Archived messages';
                        newChatButton = $('#new-chat');
                        if (newChatButton)
                            newChatButton.hidden = true;
                        archiveLink = $('#messages-archive-link');
                        if (archiveLink)
                            archiveLink.hidden = true;
                        inboxLink = $('#messages-inbox-link');
                        if (inboxLink)
                            inboxLink.hidden = false;
                        requestLink = document.querySelector('.fx-message-requests-link');
                        if (requestLink)
                            requestLink.hidden = true;
                        roomLink = document.querySelector('.fx-message-requests-link + .room-chat-link');
                        if (roomLink)
                            roomLink.hidden = true;
                    }
                    return [4 /*yield*/, loadConversations()];
                case 4:
                    _v.sent();
                    $('#new-chat').addEventListener('click', function () {
                        $('#chat-modal').classList.add('open');
                        setChatKind('dm');
                        $('#chat-friend-search').focus();
                    });
                    $('#close-chat-modal').addEventListener('click', function () { return $('#chat-modal').classList.remove('open'); });
                    $('#chat-modal').addEventListener('click', function (event) { if (event.target.id === 'chat-modal')
                        $('#chat-modal').classList.remove('open'); });
                    FX.qsa('[data-chat-kind]').forEach(function (button) { if (button.dataset.chatKind === 'group' && FX.settings.groups_enabled === false) {
                        button.disabled = true;
                        button.title = 'Group chats are temporarily disabled by administrators.';
                    } button.addEventListener('click', function () { if (!button.disabled)
                        setChatKind(button.dataset.chatKind); }); });
                    $('#chat-friend-search').addEventListener('input', searchFriends);
                    $('#chat-friend-results').addEventListener('click', function (event) {
                        var _a;
                        var button = event.target.closest('[data-person]');
                        if (!button)
                            return;
                        var id = button.dataset.person;
                        var name = ((_a = button.querySelector('.grow b')) === null || _a === void 0 ? void 0 : _a.textContent) || 'Friend';
                        if (selectedFriends.includes(id))
                            selectedFriends = selectedFriends.filter(function (value) { return value !== id; });
                        else if (chatKind === 'dm')
                            selectedFriends = [id];
                        else if (selectedFriends.length < 49)
                            selectedFriends.push(id);
                        selectedNames.set(id, name);
                        renderSelected();
                        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(function (row) {
                            var selected = selectedFriends.includes(row.dataset.person);
                            row.classList.toggle('picked', selected);
                            row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
                        });
                    });
                    $('#selected-friends').addEventListener('click', function (event) {
                        var button = event.target.closest('[data-unselect-person]');
                        if (!button)
                            return;
                        selectedFriends = selectedFriends.filter(function (id) { return id !== button.dataset.unselectPerson; });
                        renderSelected();
                        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(function (row) {
                            var selected = selectedFriends.includes(row.dataset.person);
                            row.classList.toggle('picked', selected);
                            row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
                        });
                    });
                    $('#start-dm').addEventListener('click', function () { return createChat('dm'); });
                    $('#start-group').addEventListener('click', function () { return createChat('group'); });
                    $('#toggle-chat-search').addEventListener('click', function () {
                        var wrap = $('#chat-search-wrap');
                        wrap.hidden = !wrap.hidden;
                        if (!wrap.hidden)
                            $('#chat-search').focus();
                        else
                            $('#chat-search').value = '';
                        document.querySelectorAll('[data-conversation-row]').forEach(function (row) { return row.hidden = false; });
                    });
                    $('#chat-search').addEventListener('input', function (event) {
                        var q = event.target.value.toLowerCase();
                        document.querySelectorAll('[data-conversation-row]').forEach(function (row) { return row.hidden = !row.textContent.toLowerCase().includes(q); });
                    });
                    $('#conversation-list').addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var restore, error, error_13, add, dismiss, card;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    restore = event.target.closest('[data-restore-conversation]');
                                    if (!restore) return [3 /*break*/, 6];
                                    restore.disabled = true;
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 4, , 5]);
                                    return [4 /*yield*/, FX.client.from('conversation_members').update({ archived_at: null }).eq('conversation_id', restore.dataset.restoreConversation).eq('user_id', FX.user.id)];
                                case 2:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Conversation restored to your inbox.');
                                    return [4 /*yield*/, loadConversations()];
                                case 3:
                                    _a.sent();
                                    return [3 /*break*/, 5];
                                case 4:
                                    error_13 = _a.sent();
                                    restore.disabled = false;
                                    FX.toast(error_13.message || 'Could not restore this conversation.');
                                    return [3 /*break*/, 5];
                                case 5: return [2 /*return*/];
                                case 6:
                                    add = event.target.closest('[data-add-person]');
                                    if (!add) return [3 /*break*/, 8];
                                    event.preventDefault();
                                    return [4 /*yield*/, addFriend(add.dataset.addPerson, add)];
                                case 7:
                                    _a.sent();
                                    return [2 /*return*/];
                                case 8:
                                    dismiss = event.target.closest('[data-dismiss-suggestion]');
                                    if (dismiss) {
                                        card = dismiss.closest('.suggestion-card');
                                        card === null || card === void 0 ? void 0 : card.remove();
                                        return [2 /*return*/];
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    return [2 /*return*/];
                case 5:
                    if (!$('#chat-messages')) return [3 /*break*/, 7];
                    if (!cid)
                        return [2 /*return*/, FX.toast('Conversation not specified.')];
                    return [4 /*yield*/, loadChat()];
                case 6:
                    _v.sent();
                    listenForIncomingCalls();
                    $('#send-message').addEventListener('click', function () { return sendMessage(); });
                    messageFile_1 = $('#message-file');
                    attachmentPreview_1 = $('#message-attachment-preview');
                    attachmentName_1 = $('#message-attachment-name');
                    attachActions_1 = {
                        all: 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
                        image: 'image/*', camera: 'image/*',
                        document: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
                        gif: 'image/gif,.gif'
                    };
                    (_a = $('.fx-chat-compose-tools')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function (event) {
                        var action = event.target.closest('[data-chat-attach]');
                        if (!action)
                            return;
                        var kind = action.dataset.chatAttach;
                        if (!messageFile_1)
                            return;
                        messageFile_1.accept = attachActions_1[kind] || attachActions_1.all;
                        if (kind === 'camera')
                            messageFile_1.setAttribute('capture', 'environment');
                        else
                            messageFile_1.removeAttribute('capture');
                        messageFile_1.value = '';
                        messageFile_1.click();
                    });
                    messageFile_1 === null || messageFile_1 === void 0 ? void 0 : messageFile_1.addEventListener('change', function () {
                        var _a;
                        var file = (_a = messageFile_1.files) === null || _a === void 0 ? void 0 : _a[0];
                        if (!file) {
                            if (attachmentPreview_1)
                                attachmentPreview_1.hidden = true;
                            return;
                        }
                        if (attachmentName_1)
                            attachmentName_1.textContent = file.name || 'Selected attachment';
                        if (attachmentPreview_1)
                            attachmentPreview_1.hidden = false;
                    });
                    (_b = $('#clear-message-attachment')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () {
                        if (messageFile_1)
                            messageFile_1.value = '';
                        if (attachmentName_1)
                            attachmentName_1.textContent = '';
                        if (attachmentPreview_1)
                            attachmentPreview_1.hidden = true;
                    });
                    $('#message-input').addEventListener('input', function () {
                        var input = $('#message-input');
                        input.style.height = 'auto';
                        input.style.height = "".concat(Math.min(input.scrollHeight, 150), "px");
                    });
                    (_c = $('#chat-voice-call')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function () { return startCall('voice'); });
                    (_d = $('#chat-video-call')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function () { return startCall('video'); });
                    (_e = callElement('fx-call-accept')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', acceptIncomingCall);
                    (_f = callElement('fx-call-reject')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', rejectIncomingCall);
                    (_g = callElement('fx-call-end')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', endActiveCall);
                    (_h = callElement('fx-call-mute')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', toggleCallMute);
                    (_j = callElement('fx-call-camera')) === null || _j === void 0 ? void 0 : _j.addEventListener('click', toggleCallCamera);
                    (_k = callElement('fx-call-speaker')) === null || _k === void 0 ? void 0 : _k.addEventListener('click', toggleCallSpeaker);
                    (_l = callElement('fx-call-switch-camera')) === null || _l === void 0 ? void 0 : _l.addEventListener('click', switchCallCamera);
                    (_m = callElement('fx-call-back')) === null || _m === void 0 ? void 0 : _m.addEventListener('click', function () { if (activeCall)
                        minimizeCallWindow();
                    else if (incomingCall)
                        rejectIncomingCall(); });
                    (_o = callElement('fx-call-return')) === null || _o === void 0 ? void 0 : _o.addEventListener('click', restoreCallWindow);
                    document.addEventListener('pointerdown', unlockCallAudio, { once: true, passive: true });
                    document.addEventListener('keydown', unlockCallAudio, { once: true });
                    (_p = $('#chat-settings-trigger')) === null || _p === void 0 ? void 0 : _p.addEventListener('click', function () {
                        var menu = $('#chat-settings-menu');
                        var trigger = $('#chat-settings-trigger');
                        if (!menu || !trigger)
                            return;
                        menu.hidden = !menu.hidden;
                        trigger.setAttribute('aria-expanded', String(!menu.hidden));
                    });
                    (_q = $('#chat-settings-menu')) === null || _q === void 0 ? void 0 : _q.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var action, menu, _a, membership, lookupError, restoring, error, error_14, messages, firstReport;
                        var _b;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0:
                                    action = event.target.closest('[data-chat-action]');
                                    if (!action)
                                        return [2 /*return*/];
                                    menu = $('#chat-settings-menu');
                                    if (menu)
                                        menu.hidden = true;
                                    (_b = $('#chat-settings-trigger')) === null || _b === void 0 ? void 0 : _b.setAttribute('aria-expanded', 'false');
                                    if (!(action.dataset.chatAction === 'archive')) return [3 /*break*/, 6];
                                    action.disabled = true;
                                    _c.label = 1;
                                case 1:
                                    _c.trys.push([1, 4, , 5]);
                                    return [4 /*yield*/, FX.client.from('conversation_members').select('archived_at').eq('conversation_id', cid).eq('user_id', FX.user.id).maybeSingle()];
                                case 2:
                                    _a = _c.sent(), membership = _a.data, lookupError = _a.error;
                                    if (lookupError)
                                        throw lookupError;
                                    restoring = !!(membership === null || membership === void 0 ? void 0 : membership.archived_at);
                                    return [4 /*yield*/, FX.client.from('conversation_members').update({ archived_at: restoring ? null : new Date().toISOString() }).eq('conversation_id', cid).eq('user_id', FX.user.id)];
                                case 3:
                                    error = (_c.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast(restoring ? 'Conversation restored to your inbox.' : 'Conversation moved to Archive.');
                                    location.href = restoring ? '/Messages/index.html' : '/Messages/index.html?view=archive';
                                    return [3 /*break*/, 5];
                                case 4:
                                    error_14 = _c.sent();
                                    action.disabled = false;
                                    FX.toast(error_14.message || 'Could not update the conversation archive.');
                                    return [3 /*break*/, 5];
                                case 5: return [2 /*return*/];
                                case 6:
                                    if (action.dataset.chatAction === 'report') {
                                        messages = $('#chat-messages');
                                        messages === null || messages === void 0 ? void 0 : messages.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        firstReport = messages === null || messages === void 0 ? void 0 : messages.querySelector('[data-report-message]');
                                        firstReport === null || firstReport === void 0 ? void 0 : firstReport.focus();
                                        FX.toast(firstReport ? 'Choose Report beside the message you want Frnxup to review.' : 'There are no messages from the other participant to report.');
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    document.addEventListener('click', function (event) {
                        if (event.target.closest('#chat-settings-trigger') || event.target.closest('#chat-settings-menu'))
                            return;
                        $('#chat-settings-menu').hidden = true;
                        $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
                    });
                    document.addEventListener('keydown', function (event) {
                        if (event.key === 'Escape') {
                            $('#chat-settings-menu').hidden = true;
                            $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
                        }
                    });
                    (_r = $('#group-open-comments')) === null || _r === void 0 ? void 0 : _r.addEventListener('click', function () {
                        if (!isGroupChat)
                            return;
                        if (!window.FrnxupComments)
                            return FX.toast('Comments are unavailable. Refresh and try again.');
                        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Group chat comments' });
                    });
                    (_s = $('#group-add-member')) === null || _s === void 0 ? void 0 : _s.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var username, _a, profile, profileError, error, error_15;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, window.FrnxupPrompts.prompt('Enter the exact username of your Frnxup friend to add')];
                                case 1:
                                    username = _b.sent();
                                    if (!username)
                                        return [2 /*return*/];
                                    _b.label = 2;
                                case 2:
                                    _b.trys.push([2, 5, , 6]);
                                    return [4 /*yield*/, FX.client.from('profiles').select('id').ilike('username', username.replace(/^@/, '')).maybeSingle()];
                                case 3:
                                    _a = _b.sent(), profile = _a.data, profileError = _a.error;
                                    if (profileError || !profile)
                                        throw new Error('Friend not found or profile is not visible.');
                                    return [4 /*yield*/, FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: profile.id, p_action: 'add' })];
                                case 4:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Friend added to the group.');
                                    loadChat();
                                    return [3 /*break*/, 6];
                                case 5:
                                    error_15 = _b.sent();
                                    FX.toast(error_15.message);
                                    return [3 /*break*/, 6];
                                case 6: return [2 /*return*/];
                            }
                        });
                    }); });
                    (_t = $('#group-members')) === null || _t === void 0 ? void 0 : _t.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, _a, error;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    button = event.target.closest('[data-group-remove]');
                                    _a = !button;
                                    if (_a) return [3 /*break*/, 2];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Remove this member from the group?')];
                                case 1:
                                    _a = !(_b.sent());
                                    _b.label = 2;
                                case 2:
                                    if (_a)
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: button.dataset.groupRemove, p_action: 'remove' })];
                                case 3:
                                    error = (_b.sent()).error;
                                    if (error)
                                        FX.toast(error.message);
                                    else {
                                        FX.toast('Group member removed.');
                                        loadChat();
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#chat-messages').addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, replyContext_1, reason, error, next, error, error, error_16;
                        var _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    button = event.target.closest('button');
                                    if (!button)
                                        return [2 /*return*/];
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 11, , 12]);
                                    if (button.dataset.reply) {
                                        replyTo = button.dataset.reply;
                                        replyContext_1 = $('#reply-context');
                                        if (replyContext_1) {
                                            replyContext_1.textContent = "Replying to ".concat(button.dataset.name || 'member', " \u00B7 tap to cancel");
                                            replyContext_1.classList.add('is-visible');
                                            replyContext_1.onclick = function () { replyTo = null; replyContext_1.textContent = ''; replyContext_1.classList.remove('is-visible'); };
                                        }
                                        (_a = $('#message-input')) === null || _a === void 0 ? void 0 : _a.focus();
                                    }
                                    if (!button.dataset.reportMessage) return [3 /*break*/, 4];
                                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Tell Frnxup why you are reporting this message.')];
                                case 2:
                                    reason = _b.sent();
                                    if (!reason || reason.trim().length < 3)
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'message', target_id: button.dataset.reportMessage, reason: reason.trim() })];
                                case 3:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Message reported. Frnxup will review it.');
                                    _b.label = 4;
                                case 4:
                                    if (!button.dataset.edit) return [3 /*break*/, 7];
                                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Edit your message')];
                                case 5:
                                    next = _b.sent();
                                    if (next === null || !next.trim())
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('messages').update({ body: next.trim(), edited_at: new Date().toISOString() }).eq('id', button.dataset.edit).eq('sender_id', FX.user.id)];
                                case 6:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    loadMessages();
                                    _b.label = 7;
                                case 7:
                                    if (!button.dataset.delete) return [3 /*break*/, 10];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Delete this message?')];
                                case 8:
                                    if (!(_b.sent()))
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('messages').update({ body: 'Message deleted', deleted_at: new Date().toISOString() }).eq('id', button.dataset.delete).eq('sender_id', FX.user.id)];
                                case 9:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    loadMessages();
                                    _b.label = 10;
                                case 10: return [3 /*break*/, 12];
                                case 11:
                                    error_16 = _b.sent();
                                    FX.toast(error_16.message);
                                    return [3 /*break*/, 12];
                                case 12: return [2 /*return*/];
                            }
                        });
                    }); });
                    recorder_1 = null;
                    voiceChunks_1 = [];
                    (_u = $('#record-voice')) === null || _u === void 0 ? void 0 : _u.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var voiceButton, stream_1, _7;
                        var _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    voiceButton = $('#record-voice');
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 3, , 4]);
                                    if ((recorder_1 === null || recorder_1 === void 0 ? void 0 : recorder_1.state) === 'recording') {
                                        recorder_1.stop();
                                        voiceButton.classList.remove('is-recording');
                                        voiceButton.setAttribute('aria-label', 'Record voice message');
                                        voiceButton.title = 'Record voice message';
                                        return [2 /*return*/];
                                    }
                                    if (!window.isSecureContext || !((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia) || !window.MediaRecorder) {
                                        FX.toast('Voice recording requires microphone access in a secure browser.');
                                        return [2 /*return*/];
                                    }
                                    return [4 /*yield*/, navigator.mediaDevices.getUserMedia({ audio: true })];
                                case 2:
                                    stream_1 = _b.sent();
                                    recorder_1 = new MediaRecorder(stream_1);
                                    voiceChunks_1 = [];
                                    recorder_1.ondataavailable = function (event) { if (event.data.size)
                                        voiceChunks_1.push(event.data); };
                                    recorder_1.onstop = function () {
                                        var blob = new Blob(voiceChunks_1, { type: recorder_1.mimeType || 'audio/webm' });
                                        var file = new File([blob], "voice-".concat(Date.now(), ".webm"), { type: blob.type });
                                        stream_1.getTracks().forEach(function (track) { return track.stop(); });
                                        sendMessage(file);
                                    };
                                    recorder_1.start();
                                    voiceButton.classList.add('is-recording');
                                    voiceButton.setAttribute('aria-label', 'Stop recording and send voice message');
                                    voiceButton.title = 'Stop recording and send';
                                    return [3 /*break*/, 4];
                                case 3:
                                    _7 = _b.sent();
                                    FX.toast('Microphone permission is unavailable on this device or browser.');
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#message-input').addEventListener('keydown', function (event) {
                        if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            sendMessage();
                        }
                    });
                    _v.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    }); });
})();
