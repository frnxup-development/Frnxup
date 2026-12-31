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
    function toast(text) { if (FX && typeof FX.toast === 'function')
        FX.toast(text);
    else
        console.info('[Frnxup Room]', text); }
    function esc(value) { return FX && FX.esc ? FX.esc(String(value || '')) : String(value || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
    function callLayer() { return $('fx-room-call-layer'); }
    function callGrid() { return $('fx-room-call-grid'); }
    function setStatus(text) { var node = $('fx-room-call-status'); if (node)
        node.textContent = text; }
    function safeStop(stream) { if (stream && stream.getTracks)
        stream.getTracks().forEach(function (track) { try {
            track.stop();
        }
        catch (_) { } }); }
    function renderCallBanner(call, count) {
        var host = $('fx-room-call-banner');
        if (!host)
            return;
        if (!call || call.status !== 'active') {
            host.hidden = true;
            host.innerHTML = '';
            return;
        }
        host.hidden = false;
        var mine = state && state.id === call.id;
        host.innerHTML = '<span class="fx-room-call-banner-icon" aria-hidden="true">' + (call.call_type === 'video' ? '▣' : '☎') + '</span>' +
            '<span class="fx-room-call-banner-copy"><b>Ongoing ' + (call.call_type === 'video' ? 'video' : 'voice') + ' call</b><small>' + count + ' member' + (count === 1 ? '' : 's') + ' in this Room call</small></span>' +
            '<button type="button" data-room-call-join="' + esc(call.id) + '">' + (mine ? 'Return' : 'Join') + '</button>';
    }
    function refreshActiveCall() {
        return __awaiter(this, void 0, void 0, function () {
            var id, result, call, people;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!FX || !FX.client || !FX.user || !isRoom()) {
                            renderCallBanner(null, 0);
                            return [2 /*return*/];
                        }
                        id = roomId();
                        if (!id)
                            return [2 /*return*/];
                        if (id !== activeRoomId) {
                            activeRoomId = id;
                            activeCallId = '';
                            renderCallBanner(null, 0);
                        }
                        return [4 /*yield*/, FX.client.from('message_room_calls').select('id,conversation_id,created_by,call_type,status,created_at').eq('conversation_id', id).eq('status', 'active').order('created_at', { ascending: false }).limit(1).maybeSingle()];
                    case 1:
                        result = _a.sent();
                        if (result.error) {
                            console.warn('[Frnxup Room Call] Could not check active call:', result.error);
                            return [2 /*return*/];
                        }
                        call = result.data;
                        if (!call) {
                            activeCallId = '';
                            renderCallBanner(null, 0);
                            return [2 /*return*/];
                        }
                        activeCallId = call.id;
                        return [4 /*yield*/, FX.client.from('message_room_call_participants').select('user_id').eq('call_id', call.id).eq('status', 'joined')];
                    case 2:
                        people = _a.sent();
                        renderCallBanner(call, (people.data || []).length);
                        if (state && state.id === call.id && call.status !== 'active')
                            endLocal(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function mediaConstraints(type) { return { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: type === 'video' ? { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 }, frameRate: { ideal: 24, max: 30 } } : false }; }
    function acquireMedia(type) {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
                            throw new Error('This browser cannot access your microphone or camera. Open Frnxup in a supported browser over HTTPS.');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, navigator.mediaDevices.getUserMedia(mediaConstraints(type))];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        error_1 = _a.sent();
                        if (error_1 && (error_1.name === 'NotAllowedError' || error_1.name === 'PermissionDeniedError'))
                            throw new Error('Allow Frnxup to use your microphone' + (type === 'video' ? ' and camera' : '') + ' in your browser settings, then try again.');
                        if (error_1 && (error_1.name === 'NotFoundError' || error_1.name === 'DevicesNotFoundError'))
                            throw new Error(type === 'video' ? 'No microphone or camera was found on this device.' : 'No microphone was found on this device.');
                        if (error_1 && (error_1.name === 'NotReadableError' || error_1.name === 'TrackStartError'))
                            throw new Error('Your microphone or camera is already being used by another app. Close it and try again.');
                        throw error_1 || new Error('Could not access the microphone or camera.');
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function displayNameFor(userId) {
        var row = state && state.membersById[userId];
        if (!row)
            return userId === (FX && FX.user && FX.user.id) ? 'You' : 'Room member';
        var profile = row.profiles || {};
        return profile.display_name || profile.username || 'Room member';
    }
    function loadRoomProfiles(conversationId) {
        return __awaiter(this, void 0, void 0, function () {
            var result, byId;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.from('conversation_members').select('user_id,role,profiles(display_name,username,avatar_path)').eq('conversation_id', conversationId)];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        byId = Object.create(null);
                        (result.data || []).forEach(function (member) { byId[member.user_id] = member; });
                        return [2 /*return*/, byId];
                }
            });
        });
    }
    function avatarUrl(userId) {
        return __awaiter(this, void 0, void 0, function () {
            var row, profile, _a, _b, _c, _1;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        row = state && state.membersById[userId];
                        profile = row && row.profiles;
                        if (!profile || !profile.avatar_path)
                            return [2 /*return*/, ''];
                        if (profileCache[userId])
                            return [2 /*return*/, profileCache[userId]];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 5, , 6]);
                        _a = profileCache;
                        _b = userId;
                        if (!FX.mediaUrl) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.mediaUrl(profile.avatar_path)];
                    case 2:
                        _c = _d.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _c = profile.avatar_path;
                        _d.label = 4;
                    case 4:
                        _a[_b] = _c;
                        return [3 /*break*/, 6];
                    case 5:
                        _1 = _d.sent();
                        profileCache[userId] = '';
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/, profileCache[userId]];
                }
            });
        });
    }
    function ensureTile(userId, local) {
        var id = 'fx-room-call-tile-' + String(userId).replace(/[^a-z0-9_-]/gi, '');
        var existing = $(id);
        if (existing)
            return existing;
        var tile = document.createElement('article');
        tile.id = id;
        tile.className = 'fx-room-call-tile' + (local ? ' is-local' : '');
        tile.dataset.userId = userId;
        var video = document.createElement('video');
        video.className = 'fx-room-call-video';
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('playsinline', '');
        if (local)
            video.muted = true;
        video.hidden = !local && state && state.type !== 'video';
        var avatar = document.createElement('div');
        avatar.className = 'fx-room-call-avatar';
        avatar.textContent = displayNameFor(userId).slice(0, 1).toUpperCase();
        var audio = document.createElement('audio');
        audio.autoplay = true;
        audio.hidden = true;
        var label = document.createElement('div');
        label.className = 'fx-room-call-tile-label';
        var member = state && state.membersById[userId];
        var role = member && member.user_id === state.ownerId ? 'Owner · Admin' : member && member.role === 'admin' ? 'Admin' : local ? 'You' : 'Member';
        label.innerHTML = '<b>' + esc(displayNameFor(userId)) + '</b><small>' + esc(role) + '</small>';
        tile.appendChild(video);
        tile.appendChild(avatar);
        tile.appendChild(audio);
        tile.appendChild(label);
        callGrid().appendChild(tile);
        avatarUrl(userId).then(function (url) {
            if (!url || !avatar.isConnected)
                return;
            var img = document.createElement('img');
            img.src = url;
            img.alt = '';
            img.className = 'fx-room-call-avatar-image';
            img.onerror = function () { img.remove(); };
            avatar.textContent = '';
            avatar.appendChild(img);
        });
        return tile;
    }
    function updateTileStream(userId, stream, local) {
        var tile = ensureTile(userId, local);
        var video = tile.querySelector('video');
        var audio = tile.querySelector('audio');
        var avatar = tile.querySelector('.fx-room-call-avatar');
        if (state.type === 'video' && stream.getVideoTracks().length) {
            video.hidden = false;
            video.srcObject = stream;
            if (audio)
                audio.srcObject = null;
            avatar.hidden = true;
            var playPromise = video.play();
            if (playPromise && playPromise.catch)
                playPromise.catch(function () { setStatus('Tap the screen to allow Room call media playback.'); });
        }
        else {
            video.hidden = true;
            video.srcObject = null;
            avatar.hidden = false;
            if (audio) {
                if (local) {
                    audio.pause();
                    audio.srcObject = null;
                }
                else {
                    audio.srcObject = stream;
                    var p = audio.play();
                    if (p && p.catch)
                        p.catch(function () { setStatus('Tap the screen once to enable Room call audio.'); });
                }
            }
        }
    }
    function removeTile(userId) { var tile = $('fx-room-call-tile-' + String(userId).replace(/[^a-z0-9_-]/gi, '')); if (tile) {
        var video = tile.querySelector('video'), audio = tile.querySelector('audio');
        if (video)
            video.srcObject = null;
        if (audio)
            audio.srcObject = null;
        tile.remove();
    } }
    function sendSignal(recipientId, type, payload) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state || !state.id || recipientId === FX.user.id)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('message_room_call_signals').insert({ call_id: state.id, sender_id: FX.user.id, recipient_id: recipientId, signal_type: type, payload: payload || {} })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        return [2 /*return*/];
                }
            });
        });
    }
    function applyQueuedCandidates(peer) {
        return __awaiter(this, void 0, void 0, function () {
            var pending, i, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!peer || !peer.pc || !peer.pc.remoteDescription)
                            return [2 /*return*/];
                        pending = peer.pendingCandidates.splice(0);
                        i = 0;
                        _a.label = 1;
                    case 1:
                        if (!(i < pending.length)) return [3 /*break*/, 6];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, peer.pc.addIceCandidate(new RTCIceCandidate(pending[i]))];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_2 = _a.sent();
                        console.warn('[Frnxup Room Call] ICE candidate ignored:', error_2);
                        return [3 /*break*/, 5];
                    case 5:
                        i += 1;
                        return [3 /*break*/, 1];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function ensurePeer(remoteId) {
        if (state.peers.has(remoteId))
            return state.peers.get(remoteId);
        var pc = new RTCPeerConnection({ iceServers: [
                { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }
            ], bundlePolicy: 'balanced', rtcpMuxPolicy: 'require' });
        var peer = { pc: pc, pendingCandidates: [], remoteStream: new MediaStream(), offerStarted: false };
        state.peers.set(remoteId, peer);
        if (state.localStream)
            state.localStream.getTracks().forEach(function (track) { pc.addTrack(track, state.localStream); });
        pc.onicecandidate = function (event) {
            if (event.candidate && state && state.id)
                sendSignal(remoteId, 'ice_candidate', event.candidate.toJSON ? event.candidate.toJSON() : event.candidate).catch(function (error) { console.warn('[Frnxup Room Call] Candidate send failed:', error); });
        };
        pc.ontrack = function (event) {
            var stream = event.streams && event.streams[0];
            if (stream)
                peer.remoteStream = stream;
            else if (event.track && peer.remoteStream && !peer.remoteStream.getTracks().some(function (t) { return t.id === event.track.id; }))
                peer.remoteStream.addTrack(event.track);
            updateTileStream(remoteId, peer.remoteStream, false);
        };
        pc.onconnectionstatechange = function () {
            var status = pc.connectionState;
            var tile = ensureTile(remoteId, false);
            tile.classList.toggle('is-connecting', status === 'connecting' || status === 'new');
            tile.classList.toggle('is-disconnected', status === 'disconnected' || status === 'failed');
            if (status === 'failed')
                setStatus('A Room member could not connect directly. Check network permissions and retry.');
            else if (status === 'connected')
                setStatus('Room call connected');
        };
        pc.oniceconnectionstatechange = function () {
            if (pc.iceConnectionState === 'failed')
                setStatus('Direct connection failed for one member. They can try rejoining the Room call.');
        };
        ensureTile(remoteId, false);
        return peer;
    }
    function maybeOffer(remoteId, peer) {
        return __awaiter(this, void 0, void 0, function () {
            var offer, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state || !peer || peer.offerStarted || peer.pc.signalingState !== 'stable')
                            return [2 /*return*/];
                        if (String(FX.user.id) > String(remoteId))
                            return [2 /*return*/];
                        peer.offerStarted = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, peer.pc.createOffer()];
                    case 2:
                        offer = _a.sent();
                        if (!state)
                            return [2 /*return*/];
                        return [4 /*yield*/, peer.pc.setLocalDescription(offer)];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, sendSignal(remoteId, 'offer', peer.pc.localDescription.toJSON ? peer.pc.localDescription.toJSON() : peer.pc.localDescription)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_3 = _a.sent();
                        peer.offerStarted = false;
                        console.warn('[Frnxup Room Call] Offer failed:', error_3);
                        setStatus('Could not connect to a Room member. Please retry.');
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function syncParticipants() {
        return __awaiter(this, void 0, void 0, function () {
            var result, present, count, subtitle;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('message_room_call_participants').select('user_id,status,joined_at').eq('call_id', state.id).eq('status', 'joined')];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        present = Object.create(null);
                        (result.data || []).forEach(function (row) { present[row.user_id] = true; if (row.user_id !== FX.user.id) {
                            var peer = ensurePeer(row.user_id);
                            maybeOffer(row.user_id, peer);
                        } });
                        state.peers.forEach(function (peer, userId) {
                            if (!present[userId]) {
                                try {
                                    peer.pc.close();
                                }
                                catch (_) { }
                                state.peers.delete(userId);
                                removeTile(userId);
                            }
                        });
                        count = (result.data || []).length;
                        subtitle = $('fx-room-call-subtitle');
                        if (subtitle)
                            subtitle.textContent = count + ' in Room · ' + (state.type === 'video' ? 'Video call' : 'Voice call');
                        return [2 /*return*/];
                }
            });
        });
    }
    function processSignal(signal) {
        return __awaiter(this, void 0, void 0, function () {
            var peer, pc, answer, error_4, _2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state || !signal || seenSignals[signal.id])
                            return [2 /*return*/];
                        seenSignals[signal.id] = true;
                        peer = ensurePeer(signal.sender_id);
                        pc = peer.pc;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 17, , 18]);
                        if (!(signal.signal_type === 'offer')) return [3 /*break*/, 7];
                        return [4 /*yield*/, pc.setRemoteDescription(new RTCSessionDescription(signal.payload))];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, applyQueuedCandidates(peer)];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, pc.createAnswer()];
                    case 4:
                        answer = _a.sent();
                        return [4 /*yield*/, pc.setLocalDescription(answer)];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, sendSignal(signal.sender_id, 'answer', pc.localDescription.toJSON ? pc.localDescription.toJSON() : pc.localDescription)];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 7:
                        if (!(signal.signal_type === 'answer')) return [3 /*break*/, 11];
                        if (!!pc.remoteDescription) return [3 /*break*/, 10];
                        return [4 /*yield*/, pc.setRemoteDescription(new RTCSessionDescription(signal.payload))];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, applyQueuedCandidates(peer)];
                    case 9:
                        _a.sent();
                        _a.label = 10;
                    case 10: return [3 /*break*/, 16];
                    case 11:
                        if (!(signal.signal_type === 'ice_candidate')) return [3 /*break*/, 15];
                        if (!pc.remoteDescription) return [3 /*break*/, 13];
                        return [4 /*yield*/, pc.addIceCandidate(new RTCIceCandidate(signal.payload))];
                    case 12:
                        _a.sent();
                        return [3 /*break*/, 14];
                    case 13:
                        peer.pendingCandidates.push(signal.payload);
                        _a.label = 14;
                    case 14: return [3 /*break*/, 16];
                    case 15:
                        if (signal.signal_type === 'bye') {
                            try {
                                pc.close();
                            }
                            catch (_) { }
                            state.peers.delete(signal.sender_id);
                            removeTile(signal.sender_id);
                        }
                        _a.label = 16;
                    case 16: return [3 /*break*/, 18];
                    case 17:
                        error_4 = _a.sent();
                        console.warn('[Frnxup Room Call] Signal processing failed:', error_4);
                        return [3 /*break*/, 18];
                    case 18:
                        _a.trys.push([18, 20, , 21]);
                        return [4 /*yield*/, FX.client.from('message_room_call_signals').delete().eq('id', signal.id)];
                    case 19:
                        _a.sent();
                        return [3 /*break*/, 21];
                    case 20:
                        _2 = _a.sent();
                        return [3 /*break*/, 21];
                    case 21: return [2 /*return*/];
                }
            });
        });
    }
    function pollSignals() {
        return __awaiter(this, void 0, void 0, function () {
            var result, i;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('message_room_call_signals').select('id,call_id,sender_id,recipient_id,signal_type,payload,created_at').eq('call_id', state.id).eq('recipient_id', FX.user.id).order('created_at', { ascending: true }).limit(100)];
                    case 1:
                        result = _a.sent();
                        if (result.error) {
                            console.warn('[Frnxup Room Call] Signal polling failed:', result.error);
                            return [2 /*return*/];
                        }
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < (result.data || []).length)) return [3 /*break*/, 5];
                        return [4 /*yield*/, processSignal(result.data[i])];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        i += 1;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function updateCallControls() {
        if (!state)
            return;
        var mute = $('fx-room-call-mute');
        var camera = $('fx-room-call-camera');
        if (mute) {
            mute.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
            mute.classList.toggle('is-active', state.muted);
            mute.textContent = state.muted ? '🔇' : '🎙';
        }
        if (camera) {
            camera.hidden = state.type !== 'video';
            camera.setAttribute('aria-pressed', state.cameraOff ? 'true' : 'false');
            camera.classList.toggle('is-active', state.cameraOff);
            camera.textContent = state.cameraOff ? '◻' : '▣';
        }
        var endAll = $('fx-room-call-end-all');
        if (endAll)
            endAll.hidden = !(roomCard() && roomCard().dataset.roomManager === 'true');
    }
    function updateDuration() {
        if (!state)
            return;
        var elapsed = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
        var node = $('fx-room-call-duration');
        if (node)
            node.textContent = String(Math.floor(elapsed / 60)).padStart(2, '0') + ':' + String(elapsed % 60).padStart(2, '0');
    }
    function enterCall(callId, type, localStream, alreadyJoined) {
        return __awaiter(this, void 0, void 0, function () {
            var layer, callLookup, joined, members, profileError_1, _3, error_5, channel;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state) return [3 /*break*/, 2];
                        return [4 /*yield*/, endLocal(true)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2:
                        layer = callLayer();
                        if (!layer) {
                            safeStop(localStream);
                            throw new Error('Room call screen is unavailable. Refresh Frnxup and try again.');
                        }
                        return [4 /*yield*/, FX.client.from('message_room_calls').select('id,conversation_id,created_by,call_type,status,created_at').eq('id', callId).single()];
                    case 3:
                        callLookup = _a.sent();
                        if (callLookup.error) {
                            safeStop(localStream);
                            throw callLookup.error;
                        }
                        if (!!alreadyJoined) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_call_join', { p_call_id: callId })];
                    case 4:
                        joined = _a.sent();
                        if (joined.error) {
                            safeStop(localStream);
                            throw joined.error;
                        }
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 12]);
                        return [4 /*yield*/, loadRoomProfiles(roomId())];
                    case 6:
                        members = _a.sent();
                        return [3 /*break*/, 12];
                    case 7:
                        profileError_1 = _a.sent();
                        safeStop(localStream);
                        _a.label = 8;
                    case 8:
                        _a.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_call_leave', { p_call_id: callId })];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 11];
                    case 10:
                        _3 = _a.sent();
                        return [3 /*break*/, 11];
                    case 11: throw profileError_1;
                    case 12:
                        state = { id: callId, roomId: roomId(), type: type || callLookup.data.call_type, ownerId: roomCard().dataset.roomOwner || callLookup.data.created_by, localStream: localStream, peers: new Map(), membersById: members, startedAt: Date.now(), muted: false, cameraOff: false, channel: null, poll: null };
                        seenSignals = Object.create(null);
                        $('fx-room-call-title').textContent = currentRoomName();
                        $('fx-room-call-subtitle').textContent = 'Connecting Room members…';
                        layer.hidden = false;
                        document.body.classList.add('fx-room-call-open');
                        callGrid().innerHTML = '';
                        updateTileStream(FX.user.id, localStream, true);
                        updateCallControls();
                        setStatus('Connecting to Room members…');
                        _a.label = 13;
                    case 13:
                        _a.trys.push([13, 15, , 16]);
                        return [4 /*yield*/, syncParticipants()];
                    case 14:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 15:
                        error_5 = _a.sent();
                        console.warn(error_5);
                        return [3 /*break*/, 16];
                    case 16:
                        channel = FX.client.channel('frnxup-room-call-' + callId + '-' + FX.user.id);
                        channel.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'message_room_call_signals', filter: 'recipient_id=eq.' + FX.user.id }, function (payload) { if (payload.new && payload.new.call_id === callId)
                            processSignal(payload.new); });
                        channel.on('postgres_changes', { event: '*', schema: 'public', table: 'message_room_call_participants', filter: 'call_id=eq.' + callId }, function () { syncParticipants().catch(function () { }); });
                        channel.subscribe(function (status) { if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')
                            console.warn('[Frnxup Room Call] Realtime signalling unavailable; polling remains active.'); });
                        state.channel = channel;
                        state.poll = setInterval(function () { if (!state)
                            return; syncParticipants().catch(function () { }); pollSignals().catch(function () { }); checkCallActive().catch(function () { }); }, 1700);
                        pollSignals().catch(function () { });
                        clockHandle = setInterval(updateDuration, 1000);
                        updateDuration();
                        return [4 /*yield*/, refreshActiveCall()];
                    case 17:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function checkCallActive() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('message_room_calls').select('status').eq('id', state.id).maybeSingle()];
                    case 1:
                        result = _a.sent();
                        if (!result.error && (!result.data || result.data.status !== 'active'))
                            endLocal(false);
                        return [2 /*return*/];
                }
            });
        });
    }
    function startRoomCall(type) {
        return __awaiter(this, void 0, void 0, function () {
            var stream, started;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!isRoom())
                            return [2 /*return*/];
                        if (state)
                            return [2 /*return*/, toast('You are already in a Room call.')];
                        return [4 /*yield*/, acquireMedia(type)];
                    case 1:
                        stream = _a.sent();
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_call_start', { p_conversation_id: roomId(), p_call_type: type })];
                    case 2:
                        started = _a.sent();
                        if (started.error) {
                            safeStop(stream);
                            throw started.error;
                        }
                        return [4 /*yield*/, enterCall(started.data, type, stream, true)];
                    case 3:
                        _a.sent();
                        toast(type === 'video' ? 'Room video call started.' : 'Room voice call started.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function joinRoomCall(id) {
        return __awaiter(this, void 0, void 0, function () {
            var call, stream;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (state && state.id === id) {
                            callLayer().hidden = false;
                            return [2 /*return*/];
                        }
                        if (!state) return [3 /*break*/, 2];
                        return [4 /*yield*/, endLocal(true)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2: return [4 /*yield*/, FX.client.from('message_room_calls').select('call_type,status').eq('id', id).single()];
                    case 3:
                        call = _a.sent();
                        if (call.error)
                            throw call.error;
                        if (call.data.status !== 'active')
                            throw new Error('This Room call has already ended.');
                        return [4 /*yield*/, acquireMedia(call.data.call_type)];
                    case 4:
                        stream = _a.sent();
                        return [4 /*yield*/, enterCall(id, call.data.call_type, stream, false)];
                    case 5:
                        _a.sent();
                        toast('You joined the Room call.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function endLocal(notifyServer) {
        return __awaiter(this, void 0, void 0, function () {
            var old, _4, _5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state) {
                            if (callLayer())
                                callLayer().hidden = true;
                            return [2 /*return*/];
                        }
                        old = state;
                        state = null;
                        if (old.poll)
                            clearInterval(old.poll);
                        if (clockHandle) {
                            clearInterval(clockHandle);
                            clockHandle = null;
                        }
                        if (!(old.channel && FX && FX.client)) return [3 /*break*/, 4];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.removeChannel(old.channel)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _4 = _a.sent();
                        return [3 /*break*/, 4];
                    case 4:
                        old.peers.forEach(function (peer) { try {
                            peer.pc.close();
                        }
                        catch (_) { } });
                        safeStop(old.localStream);
                        if (old.localStream)
                            old.localStream.getTracks().forEach(function (track) { try {
                                track.stop();
                            }
                            catch (_) { } });
                        if (!(notifyServer && FX && FX.client)) return [3 /*break*/, 8];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_call_leave', { p_call_id: old.id })];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        _5 = _a.sent();
                        return [3 /*break*/, 8];
                    case 8:
                        if (callLayer())
                            callLayer().hidden = true;
                        document.body.classList.remove('fx-room-call-open');
                        if (callGrid())
                            callGrid().innerHTML = '';
                        return [4 /*yield*/, refreshActiveCall()];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function leaveCall() {
        return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!state)
                        return [2 /*return*/];
                    return [4 /*yield*/, endLocal(true)];
                case 1:
                    _a.sent();
                    toast('You left the Room call.');
                    return [2 /*return*/];
            }
        }); });
    }
    function endCallForEveryone() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state || !(roomCard() && roomCard().dataset.roomManager === 'true'))
                            return [2 /*return*/];
                        if (!window.confirm('End this Room call for everyone?'))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_call_end', { p_call_id: state.id })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, endLocal(false)];
                    case 2:
                        _a.sent();
                        toast('Room call ended for everyone.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleMute() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (!state)
                    return [2 /*return*/];
                state.muted = !state.muted;
                state.localStream.getAudioTracks().forEach(function (track) { track.enabled = !state.muted; });
                updateCallControls();
                return [2 /*return*/];
            });
        });
    }
    function toggleCamera() {
        return __awaiter(this, void 0, void 0, function () {
            var tile, avatar, video;
            return __generator(this, function (_a) {
                if (!state || state.type !== 'video')
                    return [2 /*return*/];
                state.cameraOff = !state.cameraOff;
                state.localStream.getVideoTracks().forEach(function (track) { track.enabled = !state.cameraOff; });
                tile = ensureTile(FX.user.id, true);
                avatar = tile.querySelector('.fx-room-call-avatar');
                video = tile.querySelector('video');
                video.hidden = state.cameraOff;
                avatar.hidden = !state.cameraOff;
                updateCallControls();
                return [2 /*return*/];
            });
        });
    }
    function bind() {
        document.addEventListener('click', function (event) {
            var voice = event.target.closest('#chat-voice-call');
            var video = event.target.closest('#chat-video-call');
            var join = event.target.closest('[data-room-call-join]');
            if (isRoom() && (voice || video)) {
                event.preventDefault();
                event.stopImmediatePropagation();
                startRoomCall(video ? 'video' : 'voice').catch(function (error) { toast(error && error.message ? error.message : 'Could not start the Room call.'); });
            }
            else if (join && isRoom()) {
                event.preventDefault();
                event.stopImmediatePropagation();
                joinRoomCall(join.dataset.roomCallJoin).catch(function (error) { toast(error && error.message ? error.message : 'Could not join the Room call.'); });
            }
            if (event.target.closest('#fx-room-call-minimize')) {
                event.preventDefault();
                if (callLayer())
                    callLayer().hidden = true;
            }
            if (event.target.closest('#fx-room-call-people')) {
                var n = callGrid() ? callGrid().children.length : 0;
                toast(n + ' Room call participants are currently connected or connecting.');
            }
            if (event.target.closest('#fx-room-call-leave'))
                leaveCall().catch(function (error) { toast(error.message); });
            if (event.target.closest('#fx-room-call-end-all'))
                endCallForEveryone().catch(function (error) { toast(error.message); });
            if (event.target.closest('#fx-room-call-mute'))
                toggleMute();
            if (event.target.closest('#fx-room-call-camera'))
                toggleCamera();
            if (event.target.closest('#fx-room-call-speaker')) {
                var button = $('fx-room-call-speaker');
                var on = button.getAttribute('aria-pressed') !== 'true';
                button.setAttribute('aria-pressed', on ? 'true' : 'false');
                button.classList.toggle('is-active', on);
                if (state)
                    callGrid().querySelectorAll('audio,video').forEach(function (node) { node.volume = on ? 1 : 0.55; });
            }
        }, true);
        document.addEventListener('visibilitychange', function () { if (!document.hidden && isRoom())
            refreshActiveCall().catch(function () { }); });
        window.addEventListener('beforeunload', function () { if (state) {
            try {
                FX.client.rpc('frnxup_message_room_call_leave', { p_call_id: state.id });
            }
            catch (_) { }
            safeStop(state.localStream);
        } });
    }
    bind();
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { refreshActiveCall().catch(function () { }); });
    setInterval(function () { if (isRoom())
        refreshActiveCall().catch(function () { }); }, 4500);
    document.addEventListener('frnxup:room-chat-refresh', function () { refreshActiveCall().catch(function () { }); });
})();
