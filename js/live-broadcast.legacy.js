(function () {
    'use strict';
    var MAX_VIEWERS = 4;
    var CHANNEL_PREFIX = 'frnxup-live:';
    var HEARTBEAT_MS = 30000;
    var HEARTBEAT_GRACE_MS = 120000;
    var state = {
        user: null, profile: null, role: 'host', stream: null, channel: null,
        media: null, peer: null, peers: {}, viewerId: '', heartbeat: null,
        active: false, micOn: true, cameraOn: true, cameraFacing: 'user', effectsOn: false, effectId: 'original', effectCanvas: null, effectContext: null, effectStream: null, effectRaf: 0, receivedOffer: false,
        joinRetry: null, joinAttempts: 0, chatCount: 0, earlyViewerCandidates: [],
        durationTicker: null, startedAt: 0, wakeLock: null, cameraSwitching: false, feedbackTimer: null,
        qualityTimer: null, qualityLevel: 'normal', qualityPoorCount: 0, qualityGoodCount: 0,
        scheduledEventId: ''
    };
    var client = window.FX && window.FX.client;
    var $ = function (id) { return document.getElementById(id); };
    function setFeedback(message, kind) {
        var el = $('fx-live-feedback');
        if (!el)
            return;
        if (state.feedbackTimer)
            clearTimeout(state.feedbackTimer);
        state.feedbackTimer = null;
        el.textContent = message || '';
        el.setAttribute('data-kind', kind || 'info');
        if (message) {
            state.feedbackTimer = setTimeout(function () {
                el.textContent = '';
                state.feedbackTimer = null;
            }, kind === 'error' ? 6500 : 4200);
        }
    }
    function setStatus(message, live) {
        var el = $('fx-live-status');
        if (!el)
            return;
        el.classList.toggle('is-live', !!live);
        var text = el.querySelector('span');
        if (text)
            text.textContent = message;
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
        if (!video || !stage)
            return;
        var hasVideo = !!(stream && stream.getVideoTracks && stream.getVideoTracks().some(function (track) { return track.readyState !== 'ended'; }));
        video.srcObject = hasVideo ? stream : null;
        video.muted = !!muted;
        stage.classList.toggle('has-video', hasVideo);
        if (hasVideo && state.role === 'host') {
            var localTrack = stream.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; })[0];
            var localFacing = trackFacing(localTrack);
            state.cameraFacing = localFacing;
            if (window.FXCameraManager && window.FXCameraManager.setLocalPreviewFacing) {
                window.FXCameraManager.setLocalPreviewFacing(video, localFacing, { mirrorFront: true });
            }
            stage.classList.toggle('is-front-camera', localFacing === 'user');
        }
        else {
            if (window.FXCameraManager && window.FXCameraManager.clearLocalPreviewFacing) {
                window.FXCameraManager.clearLocalPreviewFacing(video);
            }
            stage.classList.remove('is-front-camera');
        }
        stage.classList.toggle('is-soft-light', !!state.effectsOn);
        stage.setAttribute('data-effect', state.role === 'host' ? (state.effectId || 'original') : 'original');
        var effectOverlay = $('fx-live-effect-overlay');
        if (effectOverlay)
            effectOverlay.setAttribute('data-effect', state.role === 'host' ? (state.effectId || 'original') : 'original');
        if (hasVideo) {
            var play = video.play();
            if (play && typeof play.catch === 'function')
                play.catch(function () {
                    if ($('fx-live-sound'))
                        $('fx-live-sound').hidden = false;
                });
        }
    }
    function showHostPanel() {
        $('fx-live-setup').hidden = true;
        $('fx-live-viewer-panel').hidden = true;
        $('fx-live-host-panel').hidden = false;
        $('fx-live-media-controls').hidden = false;
        $('fx-live-chat-card').hidden = true;
        $('fx-live-invite-card').hidden = true;
        $('fx-live-discover').hidden = true;
        $('fx-live-app').classList.remove('is-viewer');
        $('fx-live-app').classList.add('is-on-air');
        $('fx-live-mic').hidden = false;
        $('fx-live-flip').hidden = false;
        $('fx-live-camera').hidden = false;
        $('fx-live-chat-toggle').hidden = false;
        $('fx-live-share').hidden = false;
        $('fx-live-effects').hidden = false;
    }
    function showViewerPanel() {
        $('fx-live-setup').hidden = true;
        $('fx-live-host-panel').hidden = true;
        $('fx-live-viewer-panel').hidden = false;
        $('fx-live-media-controls').hidden = false;
        $('fx-live-chat-card').hidden = true;
        $('fx-live-invite-card').hidden = true;
        $('fx-live-discover').hidden = true;
        $('fx-live-app').classList.remove('is-on-air');
        $('fx-live-app').classList.add('is-viewer');
        $('fx-live-mic').hidden = true;
        $('fx-live-flip').hidden = true;
        $('fx-live-camera').hidden = true;
        $('fx-live-chat-toggle').hidden = false;
        $('fx-live-share').hidden = false;
        $('fx-live-effects').hidden = true;
    }
    function showSetupPanel() {
        $('fx-live-setup').hidden = false;
        $('fx-live-viewer-panel').hidden = true;
        $('fx-live-host-panel').hidden = true;
        $('fx-live-media-controls').hidden = !state.media;
        $('fx-live-chat-card').hidden = true;
        $('fx-live-invite-card').hidden = true;
        $('fx-live-discover').hidden = true;
        $('fx-live-app').classList.remove('is-viewer', 'is-on-air');
        $('fx-live-mic').hidden = false;
        $('fx-live-flip').hidden = false;
        $('fx-live-camera').hidden = false;
        $('fx-live-chat-toggle').hidden = true;
        $('fx-live-share').hidden = true;
        $('fx-live-effects').hidden = !state.media;
    }
    function requestImmersiveMode() {
        var root = document.documentElement;
        try {
            if (!document.fullscreenElement && root && root.requestFullscreen) {
                var request = root.requestFullscreen();
                if (request && typeof request.catch === 'function')
                    request.catch(function () { });
            }
            else if (!document.fullscreenElement && root && root.webkitRequestFullscreen) {
                root.webkitRequestFullscreen();
            }
        }
        catch (_) { }
        if (navigator.wakeLock && navigator.wakeLock.request && !state.wakeLock) {
            navigator.wakeLock.request('screen').then(function (lock) { state.wakeLock = lock; }).catch(function () { });
        }
    }
    function releaseWakeLock() {
        if (state.wakeLock && state.wakeLock.release) {
            try {
                state.wakeLock.release();
            }
            catch (_) { }
        }
        state.wakeLock = null;
    }
    function toggleFullscreen() {
        try {
            if (document.fullscreenElement && document.exitFullscreen) {
                document.exitFullscreen().catch(function () { });
            }
            else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            }
            else if (document.documentElement.requestFullscreen) {
                var req = document.documentElement.requestFullscreen();
                if (req && typeof req.catch === 'function')
                    req.catch(function () { setFeedback('Use your browser full-screen option for an immersive view.', 'info'); });
            }
            else if (document.documentElement.webkitRequestFullscreen) {
                document.documentElement.webkitRequestFullscreen();
            }
            else {
                setFeedback('Your browser keeps its own navigation bars visible. Frnxup Live is already using the full available screen.', 'info');
            }
        }
        catch (_) {
            setFeedback('Your browser could not enter full-screen mode.', 'info');
        }
    }
    function startDurationTicker() {
        stopDurationTicker();
        state.startedAt = state.stream && state.stream.created_at ? new Date(state.stream.created_at).getTime() : Date.now();
        function update() {
            var seconds = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
            var hours = Math.floor(seconds / 3600);
            var minutes = Math.floor((seconds % 3600) / 60);
            var rest = seconds % 60;
            var pad = function (number) { return ('0' + number).slice(-2); };
            var value = (hours ? pad(hours) + ':' : '') + pad(minutes) + ':' + pad(rest);
            var output = $('fx-live-duration');
            if (output) {
                output.textContent = value;
                output.hidden = false;
            }
        }
        update();
        state.durationTicker = setInterval(update, 1000);
    }
    function startLiveVideoQualityMonitor() {
        if (state.qualityTimer)
            clearInterval(state.qualityTimer);
        state.qualityTimer = null;
        state.qualityLevel = 'normal';
        state.qualityPoorCount = 0;
        state.qualityGoodCount = 0;
        if (!window.FXCameraManager || !window.FXCameraManager.applyVideoQuality)
            return;
        state.qualityTimer = setInterval(function () {
            if (!state.active || state.role !== 'host' || !state.media)
                return;
            var peers = Object.keys(state.peers).map(function (id) { return state.peers[id]; }).filter(function (entry) { return entry && entry.pc && entry.pc.connectionState === 'connected'; });
            if (!peers.length)
                return;
            Promise.all(peers.map(function (entry) {
                return entry.pc.getStats().then(function (reports) {
                    var available = 0, received = 0, lost = 0;
                    reports.forEach(function (report) {
                        if (report.type === 'candidate-pair' && report.state === 'succeeded' && (report.selected || report.nominated) && report.availableOutgoingBitrate) {
                            available = Math.max(available, report.availableOutgoingBitrate);
                        }
                        if (report.type === 'inbound-rtp' && (report.kind === 'video' || report.mediaType === 'video')) {
                            received += report.packetsReceived || 0;
                            lost += report.packetsLost || 0;
                        }
                    });
                    return { available: available, loss: received + lost ? lost / (received + lost) : 0 };
                }).catch(function () { return null; });
            })).then(function (samples) {
                var valid = samples.filter(Boolean);
                if (!valid.length)
                    return;
                var constrained = valid.some(function (sample) { return sample.available > 0 && sample.available < 650000 || sample.loss > 0.08; });
                var strong = valid.every(function (sample) { return sample.available > 1300000 && sample.loss < 0.035; });
                if (constrained) {
                    state.qualityPoorCount += 1;
                    state.qualityGoodCount = 0;
                }
                else if (strong) {
                    state.qualityGoodCount += 1;
                    state.qualityPoorCount = 0;
                }
                else {
                    state.qualityPoorCount = Math.max(0, state.qualityPoorCount - 1);
                    state.qualityGoodCount = 0;
                }
                var nextLevel = state.qualityPoorCount >= 2 ? 'low' : state.qualityGoodCount >= 3 ? 'normal' : state.qualityLevel;
                if (nextLevel !== state.qualityLevel) {
                    var cameraTrack = state.media.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; })[0];
                    if (cameraTrack)
                        window.FXCameraManager.applyVideoQuality(cameraTrack, 'live', nextLevel).then(function (applied) {
                            if (applied)
                                state.qualityLevel = nextLevel;
                        });
                }
            });
        }, 12000);
    }
    function stopLiveVideoQualityMonitor() {
        if (state.qualityTimer)
            clearInterval(state.qualityTimer);
        state.qualityTimer = null;
    }
    function stopDurationTicker() {
        if (state.durationTicker)
            clearInterval(state.durationTicker);
        state.durationTicker = null;
        var output = $('fx-live-duration');
        if (output)
            output.hidden = true;
    }
    function closeFloatingPanels() {
        $('fx-live-chat-card').hidden = true;
        $('fx-live-invite-card').hidden = true;
        $('fx-live-discover').hidden = true;
        $('fx-live-effects-card').hidden = true;
        $('fx-live-effects').setAttribute('aria-expanded', 'false');
        $('fx-live-chat-toggle').setAttribute('aria-expanded', 'false');
    }
    function openChat() {
        var panel = $('fx-live-chat-card');
        var open = panel.hidden;
        closeFloatingPanels();
        panel.hidden = !open;
        $('fx-live-chat-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
            var input = $('fx-live-chat-input');
            if (input)
                setTimeout(function () { input.focus(); }, 80);
        }
    }
    function openDiscover() {
        var panel = $('fx-live-discover');
        var open = panel.hidden;
        closeFloatingPanels();
        panel.hidden = !open;
        if (open)
            refreshStreams();
    }
    function openInvite() {
        if (!state.stream) {
            setFeedback('Start your live broadcast first, then invite people with its link.', 'info');
            return;
        }
        var panel = $('fx-live-invite-card');
        var open = panel.hidden;
        closeFloatingPanels();
        panel.hidden = !open;
        if (open) {
            $('fx-live-invite-url').value = new URL('/Live/index.html?watch=' + encodeURIComponent(state.stream.id), location.origin).toString();
        }
    }
    function copyInviteLink() {
        var input = $('fx-live-invite-url');
        if (!input || !input.value)
            return;
        var url = input.value;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(function () {
                setFeedback('Live invitation link copied. Send it to your friends on Frnxup.', 'success');
            }).catch(function () { input.focus(); input.select(); setFeedback('Select and copy the invitation link.', 'info'); });
        }
        else {
            input.focus();
            input.select();
            try {
                document.execCommand('copy');
                setFeedback('Live invitation link copied.', 'success');
            }
            catch (_) {
                setFeedback('Select and copy the invitation link.', 'info');
            }
        }
    }
    function shareInviteWithPhone() {
        var input = $('fx-live-invite-url');
        if (!input || !input.value)
            return;
        if (navigator.share) {
            navigator.share({ title: cleanText(state.stream && state.stream.title, 100) || 'Frnxup Live', text: 'Join my live broadcast on Frnxup.', url: input.value }).catch(function () { });
        }
        else
            copyInviteLink();
    }
    function syncMediaButtons() {
        var mic = $('fx-live-mic');
        var camera = $('fx-live-camera');
        var flip = $('fx-live-flip');
        var effects = $('fx-live-effects');
        var audioAvailable = !!(state.media && state.media.getAudioTracks && state.media.getAudioTracks().length);
        var videoAvailable = !!(state.media && state.media.getVideoTracks && state.media.getVideoTracks().some(function (track) { return track.readyState !== 'ended'; }));
        if (mic) {
            mic.disabled = !audioAvailable;
            mic.classList.toggle('is-off', !state.micOn || !audioAvailable);
            mic.setAttribute('aria-pressed', state.micOn && audioAvailable ? 'true' : 'false');
            mic.setAttribute('aria-label', audioAvailable ? (state.micOn ? 'Mute microphone' : 'Unmute microphone') : 'Microphone unavailable');
            mic.title = audioAvailable ? (state.micOn ? 'Mute microphone' : 'Unmute microphone') : 'Microphone unavailable';
        }
        if (camera) {
            camera.disabled = !state.media || state.cameraSwitching;
            camera.classList.toggle('is-off', !state.cameraOn || !videoAvailable);
            camera.setAttribute('aria-pressed', state.cameraOn && videoAvailable ? 'true' : 'false');
            camera.setAttribute('aria-label', state.cameraOn ? 'Turn camera off' : 'Turn camera on');
            camera.title = state.cameraOn ? 'Turn camera off' : 'Turn camera on';
        }
        if (effects) {
            effects.disabled = !videoAvailable;
            effects.hidden = state.role === 'viewer' || !state.media;
        }
        if (flip) {
            flip.disabled = state.cameraSwitching || !videoAvailable;
            flip.setAttribute('aria-busy', state.cameraSwitching ? 'true' : 'false');
            flip.title = state.cameraFacing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
        }
    }
    function stopTracks(stream) {
        if (stream && stream.getTracks)
            stream.getTracks().forEach(function (track) {
                try {
                    track.stop();
                }
                catch (_) { }
            });
    }
    var LIVE_EFFECTS = [
        { id: 'warm-glow', name: 'Warm glow', icon: '☀', filter: 'brightness(1.12) contrast(1.04) saturate(1.18) sepia(.12)', overlay: 'warm' },
        { id: 'soft-light', name: 'Soft light', icon: '✦', filter: 'brightness(1.12) contrast(.88) saturate(1.08)', overlay: 'soft' },
        { id: 'stage-lights', name: 'Stage lights', icon: '◉', filter: 'brightness(1.08) contrast(1.12) saturate(1.12)', overlay: 'stage' },
        { id: 'christmas-lights', name: 'Christmas lights', icon: '✧', filter: 'brightness(1.08) saturate(1.2)', overlay: 'christmas' },
        { id: 'golden-hour', name: 'Golden hour', icon: '🌅', filter: 'sepia(.28) saturate(1.32) brightness(1.08)', overlay: 'golden' },
        { id: 'cool-tone', name: 'Cool tone', icon: '❄', filter: 'saturate(.92) hue-rotate(12deg) brightness(1.04)', overlay: 'cool' },
        { id: 'cinematic', name: 'Cinematic', icon: '▰', filter: 'contrast(1.22) saturate(.82) brightness(.94)', overlay: 'cinema' },
        { id: 'vintage', name: 'Vintage', icon: '◷', filter: 'sepia(.38) contrast(.94) saturate(.78)', overlay: 'vintage' },
        { id: 'black-white', name: 'Black & white', icon: '◐', filter: 'grayscale(1) contrast(1.08)', overlay: 'none' },
        { id: 'vivid', name: 'Vivid color', icon: '✺', filter: 'saturate(1.55) contrast(1.08)', overlay: 'vivid' },
        { id: 'dreamy', name: 'Dreamy glow', icon: '☁', filter: 'brightness(1.13) contrast(.88) saturate(1.16) blur(.15px)', overlay: 'dreamy' },
        { id: 'neon-party', name: 'Neon party', icon: '✷', filter: 'saturate(1.42) contrast(1.15) hue-rotate(-8deg)', overlay: 'neon' },
        { id: 'spotlight', name: 'Spotlight', icon: '◉', filter: 'contrast(1.15) brightness(1.06)', overlay: 'spotlight' },
        { id: 'snowfall', name: 'Snowfall', icon: '❄', filter: 'brightness(1.08) saturate(.9)', overlay: 'snow' },
        { id: 'low-light', name: 'Low-light boost', icon: '☼', filter: 'brightness(1.32) contrast(1.08) saturate(1.12)', overlay: 'lowlight' }
    ];
    function effectById(id) {
        for (var i = 0; i < LIVE_EFFECTS.length; i += 1)
            if (LIVE_EFFECTS[i].id === id)
                return LIVE_EFFECTS[i];
        return null;
    }
    function waitForCameraRelease(ms) {
        return new Promise(function (resolve) { setTimeout(resolve, ms); });
    }
    function trackFacing(track) {
        if (window.FXCameraManager)
            return window.FXCameraManager.getFacing(track, state.cameraFacing || 'user');
        var settings = {};
        try {
            settings = track && track.getSettings ? track.getSettings() : {};
        }
        catch (_) { }
        if (settings.facingMode === 'environment' || settings.facingMode === 'user')
            return settings.facingMode;
        return state.cameraFacing || 'user';
    }
    function findAlternateCamera(currentTrack, nextFacing) {
        var currentId = '';
        try {
            currentId = currentTrack && currentTrack.getSettings ? currentTrack.getSettings().deviceId || '' : '';
        }
        catch (_) { }
        if (window.FXCameraManager) {
            return window.FXCameraManager.deviceForFacing(nextFacing, currentId).then(function (target) {
                var camerasPromise = window.FXCameraManager.enumerateCameras();
                return camerasPromise.then(function (cameras) {
                    return { deviceId: target.deviceId || '', currentId: currentId, cameraCount: cameras.length };
                });
            });
        }
        if (!navigator.mediaDevices.enumerateDevices)
            return Promise.resolve({ deviceId: '', currentId: currentId });
        return navigator.mediaDevices.enumerateDevices().then(function (devices) {
            var cameras = (devices || []).filter(function (device) { return device.kind === 'videoinput'; });
            var alternatives = cameras.filter(function (device) { return !currentId || device.deviceId !== currentId; });
            var pattern = nextFacing === 'environment' ? /back|rear|environment|world|main/i : /front|user|facetime|selfie|user-facing/i;
            var named = alternatives.filter(function (device) { return pattern.test(device.label || ''); })[0];
            var picked = named || alternatives[0] || null;
            return { deviceId: picked && picked.deviceId || '', currentId: currentId, cameraCount: cameras.length };
        }).catch(function () { return { deviceId: '', currentId: currentId, cameraCount: 0 }; });
    }
    function openCameraDevice(facing, deviceId, avoidDeviceId) {
        if (window.FXCameraManager) {
            return window.FXCameraManager.openVideoStream({
                facing: facing,
                deviceId: deviceId || '',
                avoidDeviceId: avoidDeviceId || '',
                profile: 'live'
            });
        }
        var attempts = [];
        if (deviceId)
            attempts.push({ video: { deviceId: { exact: deviceId } }, audio: false });
        attempts.push({ video: { facingMode: { exact: facing } }, audio: false });
        attempts.push({ video: { facingMode: { ideal: facing } }, audio: false });
        var lastError = null;
        function tryAttempt(index) {
            if (index >= attempts.length)
                return Promise.reject(lastError || new Error('The requested camera is unavailable.'));
            return navigator.mediaDevices.getUserMedia(attempts[index]).then(function (stream) {
                var track = stream.getVideoTracks && stream.getVideoTracks()[0];
                if (!track) {
                    stopTracks(stream);
                    lastError = new Error('Your phone did not return a video camera.');
                    return tryAttempt(index + 1);
                }
                var settings = {};
                try {
                    settings = track.getSettings ? track.getSettings() : {};
                }
                catch (_) { }
                if (avoidDeviceId && settings.deviceId && settings.deviceId === avoidDeviceId) {
                    stopTracks(stream);
                    lastError = new Error('The browser reopened the same camera.');
                    return tryAttempt(index + 1);
                }
                if (settings.facingMode && settings.facingMode !== facing && settings.facingMode !== 'unknown') {
                    stopTracks(stream);
                    lastError = new Error('The browser selected the wrong camera.');
                    return tryAttempt(index + 1);
                }
                return stream;
            }, function (error) { lastError = error; return tryAttempt(index + 1); });
        }
        return tryAttempt(0);
    }
    function getOutgoingVideoTrack() {
        if (state.effectStream && state.effectStream.getVideoTracks().length)
            return state.effectStream.getVideoTracks()[0];
        return state.media && state.media.getVideoTracks ? state.media.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; })[0] || null : null;
    }
    function videoSenders() {
        var senders = [];
        Object.keys(state.peers).forEach(function (id) {
            var entry = state.peers[id];
            var pc = entry && entry.pc;
            if (!pc || !pc.getSenders)
                return;
            if (entry.videoSender) {
                senders.push(entry.videoSender);
                return;
            }
            var sender = pc.getSenders().filter(function (item) { return item.track && item.track.kind === 'video'; })[0];
            if (sender) {
                entry.videoSender = sender;
                senders.push(sender);
            }
        });
        return senders;
    }
    function replacePeerVideo(senders, track) {
        return Promise.all((senders || []).map(function (sender) { return sender.replaceTrack(track || null); }));
    }
    function installCameraTrack(newTrack, oldTrack, facing, senders) {
        newTrack.enabled = state.cameraOn;
        if (state.media && oldTrack && state.media.getTracks().indexOf(oldTrack) !== -1)
            state.media.removeTrack(oldTrack);
        if (state.media && state.media.getTracks().indexOf(newTrack) === -1)
            state.media.addTrack(newTrack);
        state.cameraFacing = facing;
        setStageVideo(state.media, true);
        var outgoing = getOutgoingVideoTrack();
        return replacePeerVideo(senders || videoSenders(), outgoing).then(function () {
            if (oldTrack && oldTrack !== newTrack) {
                try {
                    oldTrack.stop();
                }
                catch (_) { }
            }
            syncMediaButtons();
        }).catch(function (error) {
            if (state.media && state.media.getTracks().indexOf(newTrack) !== -1)
                state.media.removeTrack(newTrack);
            try {
                newTrack.stop();
            }
            catch (_) { }
            setStageVideo(state.media, true);
            throw error;
        });
    }
    function switchCamera() {
        if (state.cameraSwitching)
            return;
        if (!state.media || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setFeedback('Enable your camera before switching cameras.', 'info');
            return;
        }
        var oldTrack = state.media.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; })[0];
        if (!oldTrack) {
            setFeedback('Turn your camera on before switching lenses.', 'error');
            return;
        }
        if (!window.FXCameraManager || !window.FXCameraManager.switchVideoTrack) {
            setFeedback('Camera switching is unavailable. Refresh Frnxup and try again.', 'error');
            return;
        }
        var oldFacing = trackFacing(oldTrack);
        var nextFacing = oldFacing === 'user' ? 'environment' : 'user';
        state.cameraSwitching = true;
        syncMediaButtons();
        setFeedback(nextFacing === 'environment' ? 'Switching to the back camera…' : 'Switching to the front camera…', 'info');
        window.FXCameraManager.switchVideoTrack({
            oldTrack: oldTrack,
            senders: videoSenders(),
            facing: nextFacing,
            profile: 'live',
            // When a live effect is active, peers receive the existing canvas track. The canvas
            // continues drawing from the new camera preview after onTrack updates the stage.
            getSenderTrack: function (cameraTrack) {
                var effectTrack = state.effectStream && state.effectStream.getVideoTracks && state.effectStream.getVideoTracks()[0];
                return effectTrack && effectTrack.readyState !== 'ended' ? effectTrack : cameraTrack;
            },
            onTrack: function (newTrack, replacedTrack, actualFacing) {
                if (!state.media)
                    throw new Error('The live camera session is no longer active.');
                newTrack.enabled = state.cameraOn;
                if (replacedTrack && state.media.getTracks().indexOf(replacedTrack) !== -1)
                    state.media.removeTrack(replacedTrack);
                if (state.media.getTracks().indexOf(newTrack) === -1)
                    state.media.addTrack(newTrack);
                state.cameraFacing = actualFacing;
                if (state.qualityLevel === 'low')
                    window.FXCameraManager.applyVideoQuality(newTrack, 'live', 'low');
                setStageVideo(state.media, true);
                syncMediaButtons();
            }
        }).then(function (result) {
            state.cameraFacing = result.facing;
            setFeedback(result.facing === 'environment' ? 'Back camera is on.' : 'Front camera is on.', 'success');
        }).catch(function (error) {
            var restored = error && error.name === 'CameraSwitchRestoredError';
            if (error && error.name === 'CameraSwitchFailedError') {
                if (state.media && state.media.getTracks().indexOf(oldTrack) !== -1)
                    state.media.removeTrack(oldTrack);
                state.cameraOn = false;
                setStageVideo(state.media, true);
                syncMediaButtons();
            }
            setFeedback(restored
                ? (error.message || 'The previous camera has been restored.')
                : (error && error.message || 'Frnxup could not switch cameras. Check permissions and close other apps using the camera.'), 'error');
        }).then(function () {
            state.cameraSwitching = false;
            syncMediaButtons();
        }, function () {
            state.cameraSwitching = false;
            syncMediaButtons();
        });
    }
    function effectOverlayCanvas(ctx, width, height, overlay, now) {
        var gradient, i, x, y, radius;
        if (overlay === 'warm' || overlay === 'golden') {
            gradient = ctx.createRadialGradient(width * .5, height * .15, 0, width * .5, height * .15, height * .92);
            gradient.addColorStop(0, overlay === 'golden' ? 'rgba(255,190,70,.28)' : 'rgba(255,190,115,.18)');
            gradient.addColorStop(1, 'rgba(255,100,30,0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
        else if (overlay === 'soft' || overlay === 'dreamy') {
            gradient = ctx.createRadialGradient(width * .5, height * .45, height * .08, width * .5, height * .45, height * .8);
            gradient.addColorStop(0, overlay === 'dreamy' ? 'rgba(245,215,255,.22)' : 'rgba(255,255,255,.12)');
            gradient.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
        else if (overlay === 'stage' || overlay === 'neon') {
            var colors = overlay === 'stage' ? ['rgba(186,138,255,.34)', 'rgba(94,170,255,.26)', 'rgba(255,105,170,.28)'] : ['rgba(255,0,180,.22)', 'rgba(0,220,255,.22)', 'rgba(140,0,255,.22)'];
            for (i = 0; i < 3; i += 1) {
                x = width * (.2 + i * .3);
                y = height * (.02 + Math.sin(now / 900 + i) * .025);
                gradient = ctx.createRadialGradient(x, y, 0, x, y, height * .78);
                gradient.addColorStop(0, colors[i]);
                gradient.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, width, height);
            }
        }
        else if (overlay === 'christmas') {
            ctx.save();
            ctx.lineWidth = Math.max(2, width * .003);
            ctx.strokeStyle = 'rgba(34,27,34,.85)';
            ctx.beginPath();
            ctx.moveTo(0, height * .13);
            ctx.quadraticCurveTo(width * .5, height * .25, width, height * .12);
            ctx.stroke();
            var bulbColors = ['#ff5267', '#ffd85b', '#77e6a0', '#83baff', '#dba4ff'];
            for (i = 0; i < 13; i += 1) {
                x = width * (i / 12);
                y = height * (.13 + Math.sin((i / 12) * Math.PI) * .12);
                ctx.fillStyle = 'rgba(30,20,30,.9)';
                ctx.fillRect(x - 2, y - height * .035, 4, height * .04);
                var glow = ctx.createRadialGradient(x, y, 1, x, y, height * .065);
                glow.addColorStop(0, 'rgba(255,255,255,.92)');
                glow.addColorStop(.18, bulbColors[i % bulbColors.length]);
                glow.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(x, y, height * .07, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
        else if (overlay === 'spotlight') {
            gradient = ctx.createRadialGradient(width * .5, height * .42, height * .12, width * .5, height * .42, height * .78);
            gradient.addColorStop(0, 'rgba(0,0,0,0)');
            gradient.addColorStop(.68, 'rgba(0,0,0,.06)');
            gradient.addColorStop(1, 'rgba(0,0,0,.66)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
        else if (overlay === 'snow') {
            ctx.fillStyle = 'rgba(255,255,255,.78)';
            for (i = 0; i < 42; i += 1) {
                x = (i * 97.13 + Math.sin(now / 1300 + i) * 22) % width;
                y = ((i * 61.7 + now / (36 + (i % 5) * 8)) % height);
                radius = Math.max(1, width * (.001 + (i % 3) * .00065));
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        else if (overlay === 'lowlight') {
            gradient = ctx.createRadialGradient(width * .5, height * .4, height * .08, width * .5, height * .4, height * .9);
            gradient.addColorStop(0, 'rgba(255,238,198,.08)');
            gradient.addColorStop(1, 'rgba(45,35,25,.08)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
        else if (overlay === 'cool') {
            ctx.fillStyle = 'rgba(100,165,255,.10)';
            ctx.fillRect(0, 0, width, height);
        }
        else if (overlay === 'cinema') {
            var bar = height * .055;
            ctx.fillStyle = 'rgba(0,0,0,.38)';
            ctx.fillRect(0, 0, width, bar);
            ctx.fillRect(0, height - bar, width, bar);
        }
        else if (overlay === 'vintage') {
            gradient = ctx.createRadialGradient(width / 2, height / 2, height * .2, width / 2, height / 2, height * .8);
            gradient.addColorStop(0, 'rgba(255,235,190,0)');
            gradient.addColorStop(1, 'rgba(65,35,15,.25)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
        else if (overlay === 'vivid') {
            gradient = ctx.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, 'rgba(255,60,130,.08)');
            gradient.addColorStop(1, 'rgba(35,155,255,.08)');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
        }
    }
    function stopEffectPipeline() {
        if (state.effectRaf && window.cancelAnimationFrame)
            cancelAnimationFrame(state.effectRaf);
        state.effectRaf = 0;
        if (state.effectStream)
            stopTracks(state.effectStream);
        state.effectStream = null;
        state.effectCanvas = null;
        state.effectContext = null;
    }
    function startEffectPipeline() {
        if (state.effectStream && state.effectStream.getVideoTracks().length)
            return Promise.resolve(state.effectStream.getVideoTracks()[0]);
        var video = $('fx-live-video');
        if (!video)
            return Promise.reject(new Error('The live preview is not ready yet.'));
        var canvas = document.createElement('canvas');
        if (!canvas.captureStream)
            return Promise.reject(new Error('This browser does not support live video effects. Update Chrome to use broadcast effects.'));
        var context = canvas.getContext('2d', { alpha: false, desynchronized: true });
        if (!context || !canvas.captureStream)
            return Promise.reject(new Error('Your browser cannot apply effects to the live broadcast.'));
        state.effectCanvas = canvas;
        state.effectContext = context;
        state.effectStream = canvas.captureStream(24);
        var effectTrack = state.effectStream.getVideoTracks()[0];
        if (!effectTrack) {
            stopEffectPipeline();
            return Promise.reject(new Error('The video-effects stream could not start.'));
        }
        var lastDrawAt = 0;
        function render(now) {
            if (!state.effectCanvas || !state.effectContext)
                return;
            now = now || Date.now();
            if (now - lastDrawAt < 40) {
                state.effectRaf = requestAnimationFrame(render);
                return;
            }
            lastDrawAt = now;
            var sourceWidth = video.videoWidth || 640;
            var sourceHeight = video.videoHeight || 480;
            // Keep processed broadcasts efficient on mid-range Android phones.
            var scale = Math.min(1, 960 / Math.max(sourceWidth, sourceHeight));
            var width = Math.max(2, Math.round(sourceWidth * scale / 2) * 2);
            var height = Math.max(2, Math.round(sourceHeight * scale / 2) * 2);
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            context.clearRect(0, 0, width, height);
            var effect = effectById(state.effectId);
            context.save();
            context.filter = effect ? effect.filter : 'none';
            if (video.videoWidth && video.videoHeight)
                context.drawImage(video, 0, 0, width, height);
            else {
                context.fillStyle = '#08070b';
                context.fillRect(0, 0, width, height);
            }
            context.restore();
            if (effect)
                effectOverlayCanvas(context, width, height, effect.overlay, now || Date.now());
            state.effectRaf = requestAnimationFrame(render);
        }
        state.effectRaf = requestAnimationFrame(render);
        return Promise.resolve(effectTrack);
    }
    function syncEffectSelection() {
        var buttons = document.querySelectorAll('[data-live-effect]');
        Array.prototype.forEach.call(buttons, function (button) {
            var selected = button.getAttribute('data-live-effect') === state.effectId;
            button.classList.toggle('is-selected', selected);
            button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        var stage = $('fx-live-stage');
        if (stage)
            stage.setAttribute('data-effect', state.role === 'host' ? state.effectId : 'original');
        var overlay = $('fx-live-effect-overlay');
        if (overlay)
            overlay.setAttribute('data-effect', state.role === 'host' ? state.effectId : 'original');
    }
    function chooseEffect(id) {
        var usableVideoTrack = state.media && state.media.getVideoTracks ? state.media.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; })[0] : null;
        if (!usableVideoTrack) {
            setFeedback('Enable your camera before choosing an effect.', 'info');
            return;
        }
        if (id !== 'original' && !effectById(id))
            return;
        state.effectId = id;
        state.effectsOn = id !== 'original';
        syncEffectSelection();
        if (id === 'original') {
            var rawTrack = usableVideoTrack;
            return replacePeerVideo(videoSenders(), rawTrack).then(function () {
                stopEffectPipeline();
                setFeedback('Original camera look restored.', 'success');
            }).catch(function () { setFeedback('The original camera look is ready for the next viewer.', 'info'); });
        }
        startEffectPipeline().then(function (track) {
            return replacePeerVideo(videoSenders(), track);
        }).then(function () {
            setFeedback((effectById(id).name) + ' effect applied to your live video.', 'success');
        }).catch(function (error) {
            state.effectId = 'original';
            state.effectsOn = false;
            syncEffectSelection();
            setFeedback(error && error.message || 'This effect could not be applied on this browser.', 'error');
        });
    }
    function openEffects() {
        var panel = $('fx-live-effects-card');
        var open = panel.hidden;
        closeFloatingPanels();
        panel.hidden = !open;
        $('fx-live-effects').setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open)
            syncEffectSelection();
    }
    function onEffectClick(event) {
        var button = event.target.closest ? event.target.closest('[data-live-effect]') : null;
        if (button)
            chooseEffect(button.getAttribute('data-live-effect'));
    }
    function sendBroadcast(eventName, payload) {
        if (!state.channel || !state.active)
            return Promise.resolve(null);
        return state.channel.send({ type: 'broadcast', event: eventName, payload: payload || {} }).catch(function () { return null; });
    }
    function makeChannel(streamId, role) {
        var topic = CHANNEL_PREFIX + streamId;
        var channel = client.channel(topic, { config: { private: true, broadcast: { self: false, ack: true } } });
        channel.on('broadcast', { event: 'viewer_join' }, function (packet) { if (role === 'host')
            onViewerJoin(packet && packet.payload || {}); });
        channel.on('broadcast', { event: 'viewer_leave' }, function (packet) { if (role === 'host')
            onViewerLeave(packet && packet.payload || {}); });
        channel.on('broadcast', { event: 'offer' }, function (packet) { if (role === 'viewer')
            onOffer(packet && packet.payload || {}); });
        channel.on('broadcast', { event: 'answer' }, function (packet) { if (role === 'host')
            onAnswer(packet && packet.payload || {}); });
        channel.on('broadcast', { event: 'ice_candidate' }, function (packet) { onIceCandidate(packet && packet.payload || {}, role); });
        channel.on('broadcast', { event: 'viewer_error' }, function (packet) {
            var p = packet && packet.payload || {};
            if (role === 'viewer' && p.to === state.viewerId)
                setFeedback(p.message || 'This live session is full. Please try another broadcast.', 'error');
        });
        channel.on('broadcast', { event: 'viewer_count' }, function (packet) {
            var p = packet && packet.payload || {};
            if (role === 'viewer' && typeof p.count === 'number')
                updateViewerCount(p.count);
        });
        channel.on('broadcast', { event: 'live_chat' }, function (packet) {
            var p = packet && packet.payload || {};
            if (p.user_id && p.user_id !== state.user.id)
                appendChat(p.name || 'Frnxup member', p.text || '');
        });
        channel.on('broadcast', { event: 'stream_ended' }, function () {
            if (role === 'viewer')
                onStreamEnded();
        });
        return channel;
    }
    function updateViewerCount(count) {
        var el = $('fx-live-viewer-count');
        if (el)
            el.textContent = String(count) + (count === 1 ? ' viewer' : ' viewers');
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
        if (!entry || !entry.pc || !entry.pc.remoteDescription || !entry.pending || !entry.pending.length)
            return Promise.resolve();
        var pending = entry.pending.splice(0);
        return pending.reduce(function (chain, candidate) {
            return chain.then(function () { return entry.pc.addIceCandidate(candidate).catch(function () { }); });
        }, Promise.resolve());
    }
    function removePeer(viewerId) {
        var entry = state.peers[viewerId];
        if (!entry)
            return;
        try {
            entry.pc.onicecandidate = null;
            entry.pc.close();
        }
        catch (_) { }
        delete state.peers[viewerId];
        updateHostViewerCount();
    }
    function onViewerJoin(payload) {
        var viewerId = cleanText(payload.viewerId, 80);
        if (!/^[0-9a-f-]{36}$/i.test(viewerId) || !state.active || viewerId === state.user.id || state.peers[viewerId])
            return;
        var recent = new Date(Date.now() - HEARTBEAT_GRACE_MS).toISOString();
        client.from('frnxup_live_viewers').select('user_id').eq('stream_id', state.stream.id).eq('user_id', viewerId).gt('last_heartbeat_at', recent).maybeSingle().then(function (membership) {
            if (membership.error || !membership.data || !state.active || state.peers[viewerId])
                return;
            if (Object.keys(state.peers).length >= MAX_VIEWERS) {
                sendBroadcast('viewer_error', { to: viewerId, message: 'This broadcast has reached its four-viewer limit. Please try again later.' });
                return;
            }
            if (!window.RTCPeerConnection || !state.media) {
                sendBroadcast('viewer_error', { to: viewerId, message: 'The broadcaster is not ready to receive viewers yet.' });
                return;
            }
            var pc;
            try {
                pc = new RTCPeerConnection(rtcConfig());
            }
            catch (error) {
                sendBroadcast('viewer_error', { to: viewerId, message: 'Your browser could not create a live connection.' });
                return;
            }
            var entry = { pc: pc, pending: [] };
            state.peers[viewerId] = entry;
            // Associate audio and the processed/unprocessed video with one shared MediaStream so
            // viewers always receive one synchronized audio-video stream as effects are changed.
            var outboundStream = new MediaStream();
            state.media.getAudioTracks().forEach(function (track) { outboundStream.addTrack(track); });
            var liveVideoTrack = getOutgoingVideoTrack();
            if (liveVideoTrack)
                outboundStream.addTrack(liveVideoTrack);
            outboundStream.getTracks().forEach(function (track) {
                var sender = pc.addTrack(track, outboundStream);
                if (track.kind === 'video')
                    entry.videoSender = sender;
            });
            entry.sendStream = outboundStream;
            pc.onicecandidate = function (event) {
                if (event.candidate)
                    sendBroadcast('ice_candidate', { to: viewerId, from: 'host', candidate: event.candidate });
            };
            pc.onconnectionstatechange = function () {
                if (pc.connectionState === 'failed' || pc.connectionState === 'closed')
                    removePeer(viewerId);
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
        }).catch(function () { });
    }
    function onViewerLeave(payload) {
        var viewerId = cleanText(payload.viewerId, 80);
        if (viewerId)
            removePeer(viewerId);
    }
    function onAnswer(payload) {
        if (!payload || payload.to !== 'host' || !payload.from || !payload.description)
            return;
        var entry = state.peers[payload.from];
        if (!entry)
            return;
        entry.pc.setRemoteDescription(payload.description).then(function () { return flushCandidates(entry); }).catch(function () { });
    }
    function onIceCandidate(payload, role) {
        if (!payload || !payload.candidate)
            return;
        if (role === 'host') {
            if (payload.to !== 'host' || !payload.from)
                return;
            var entry = state.peers[payload.from];
            if (!entry)
                return;
            if (entry.pc.remoteDescription)
                entry.pc.addIceCandidate(payload.candidate).catch(function () { });
            else
                entry.pending.push(payload.candidate);
        }
        else {
            if (payload.to !== state.user.id)
                return;
            if (!state.peer) {
                state.earlyViewerCandidates.push(payload.candidate);
                return;
            }
            if (state.peer.pc.remoteDescription)
                state.peer.pc.addIceCandidate(payload.candidate).catch(function () { });
            else
                state.peer.pending.push(payload.candidate);
        }
    }
    function onOffer(payload) {
        if (!payload || payload.to !== state.viewerId || !payload.description || state.receivedOffer)
            return;
        state.receivedOffer = true;
        if (state.joinRetry) {
            clearInterval(state.joinRetry);
            state.joinRetry = null;
        }
        var pc;
        try {
            pc = new RTCPeerConnection(rtcConfig());
        }
        catch (_) {
            setFeedback('Your browser could not create a live connection.', 'error');
            return;
        }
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
            if (event.candidate)
                sendBroadcast('ice_candidate', { to: 'host', from: state.user.id, candidate: event.candidate });
        };
        pc.onconnectionstatechange = function () {
            if (pc.connectionState === 'failed')
                setFeedback('The live connection was interrupted. Check your network and reconnect.', 'error');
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
        if (!box || !text)
            return;
        var empty = box.querySelector('.fx-live-chat-empty');
        if (empty)
            empty.parentNode.removeChild(empty);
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
        while (box.children.length > 60)
            box.removeChild(box.firstChild);
        box.scrollTop = box.scrollHeight;
    }
    function startViewerHeartbeat() {
        stopViewerHeartbeat();
        state.viewerHeartbeat = setInterval(function () {
            if (!state.stream || state.role !== 'viewer')
                return;
            client.from('frnxup_live_viewers').update({ last_heartbeat_at: new Date().toISOString() }).eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () { }).catch(function () { });
        }, HEARTBEAT_MS);
    }
    function stopViewerHeartbeat() {
        if (state.viewerHeartbeat)
            clearInterval(state.viewerHeartbeat);
        state.viewerHeartbeat = null;
    }
    function startHeartbeat() {
        if (state.heartbeat)
            clearInterval(state.heartbeat);
        state.heartbeat = setInterval(function () {
            if (!state.stream || !state.active || state.role !== 'host')
                return;
            client.from('frnxup_live_streams').update({ last_heartbeat_at: new Date().toISOString() }).eq('id', state.stream.id).eq('host_user_id', state.user.id).then(function (result) {
                if (result && result.error)
                    setFeedback('Your live connection is still running, but its status could not be refreshed. Check your connection.', 'error');
            }).catch(function () { });
        }, HEARTBEAT_MS);
    }
    function stopHeartbeat() {
        if (state.heartbeat)
            clearInterval(state.heartbeat);
        state.heartbeat = null;
    }
    function closeChannel() {
        var channel = state.channel;
        state.channel = null;
        state.active = false;
        if (channel && client) {
            try {
                client.removeChannel(channel);
            }
            catch (_) {
                try {
                    channel.unsubscribe();
                }
                catch (ignore) { }
            }
        }
    }
    function stopMedia() {
        stopLiveVideoQualityMonitor();
        stopEffectPipeline();
        state.effectId = 'original';
        state.effectsOn = false;
        if (state.media)
            state.media.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
        state.media = null;
        setStageVideo(null, true);
        $('fx-live-media-controls').hidden = true;
        var enableButton = $('fx-live-enable');
        if (enableButton) {
            enableButton.disabled = false;
            var label = enableButton.querySelector('span');
            if (label)
                label.textContent = 'Enable camera';
        }
    }
    function clearChat() {
        var box = $('fx-live-chat-messages');
        if (box)
            box.innerHTML = '<p class="fx-live-chat-empty">Say hello and join the conversation.</p>';
        state.chatCount = 0;
    }
    function onStreamEnded() {
        setStatus('Broadcast ended', false);
        stopViewerHeartbeat();
        if (state.stream && state.user)
            client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () { }).catch(function () { });
        setFeedback('This live broadcast has ended.', 'info');
        if (state.joinRetry)
            clearInterval(state.joinRetry);
        if (state.peer && state.peer.pc) {
            try {
                state.peer.pc.close();
            }
            catch (_) { }
        }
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
        if (state.role !== 'host' || !state.stream)
            return Promise.resolve();
        var streamId = state.stream.id;
        var activeChannel = state.channel;
        state.active = false;
        stopHeartbeat();
        stopDurationTicker();
        releaseWakeLock();
        var notify = activeChannel ? activeChannel.send({ type: 'broadcast', event: 'stream_ended', payload: { stream_id: streamId } }).catch(function () { }) : Promise.resolve();
        var clearViewers = client.from('frnxup_live_viewers').delete().eq('stream_id', streamId).then(function () { }).catch(function () { });
        var update = client.from('frnxup_live_streams').update({ status: 'ended', ended_at: new Date().toISOString(), last_heartbeat_at: new Date().toISOString() }).eq('id', streamId).eq('host_user_id', state.user.id).then(function (result) { if (result && result.error)
            throw result.error; return result; });
        return notify.then(function () { return Promise.all([update, clearViewers]); }).then(function () {
            Object.keys(state.peers).forEach(removePeer);
            closeChannel();
            stopMedia();
            state.stream = null;
            state.effectsOn = false;
            state.cameraFacing = 'user';
            setStatus('Ready to go live', false);
            $('fx-live-stage-caption').hidden = true;
            $('fx-live-sound').hidden = true;
            closeFloatingPanels();
            if (!fromUnload) {
                showSetupPanel();
                $('fx-live-start').disabled = true;
                $('fx-live-enable').disabled = false;
                setFeedback('Your live broadcast has ended.', 'success');
                refreshStreams();
            }
        }).catch(function () {
            if (!fromUnload)
                setFeedback('The broadcast ended on this device, but Frnxup could not update its status. It will disappear after its connection heartbeat expires.', 'error');
            Object.keys(state.peers).forEach(removePeer);
            closeChannel();
            stopMedia();
            state.stream = null;
            setStatus('Ready to go live', false);
            if (!fromUnload) {
                showSetupPanel();
                $('fx-live-start').disabled = true;
                $('fx-live-enable').disabled = false;
            }
        });
    }
    function leaveViewer() {
        if (state.joinRetry) {
            clearInterval(state.joinRetry);
            state.joinRetry = null;
        }
        if (state.channel && state.active)
            sendBroadcast('viewer_leave', { viewerId: state.user.id });
        stopViewerHeartbeat();
        if (state.stream && state.user)
            client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () { }).catch(function () { });
        if (state.peer && state.peer.pc) {
            try {
                state.peer.pc.close();
            }
            catch (_) { }
        }
        state.peer = null;
        closeChannel();
        setStageVideo(null, true);
        $('fx-live-sound').hidden = true;
        state.stream = null;
        state.receivedOffer = false;
        state.earlyViewerCandidates = [];
        if (window.history && window.history.replaceState)
            window.history.replaceState({}, document.title, '/Live/index.html');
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
                    setStatus('LIVE', true);
                    var title = cleanText(state.stream.title, 100);
                    $('fx-live-stage-caption').textContent = title;
                    $('fx-live-stage-caption').hidden = !title;
                    updateHostViewerCount();
                    startHeartbeat();
                    startDurationTicker();
                    startLiveVideoQualityMonitor();
                    requestImmersiveMode();
                    setFeedback('You are live. Invite people to watch using your live link.', 'success');
                    refreshStreams();
                    resolve();
                }
                else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') && !finished) {
                    finished = true;
                    reject(new Error('Frnxup could not open a secure live channel. Apply the Live migration SQL and try again.'));
                }
            });
        });
    }
    function startBroadcast() {
        if (!state.media) {
            setFeedback('Enable your camera and microphone first.', 'error');
            return;
        }
        var requestedEventId = new URLSearchParams(location.search).get('event');
        if (requestedEventId && state.scheduledEventId !== requestedEventId) {
            setFeedback('Your scheduled event is still loading or could not be verified. Wait a moment and try again.', 'error');
            return;
        }
        var title = cleanText($('fx-live-title').value, 100) || 'Live on Frnxup';
        $('fx-live-start').disabled = true;
        $('fx-live-enable').disabled = true;
        setFeedback('Starting your live broadcast…');
        client.from('frnxup_live_streams').insert({
            host_user_id: state.user.id,
            host_display_name: profileName(),
            title: title,
            status: 'live',
            scheduled_event_id: state.scheduledEventId || null,
            last_heartbeat_at: new Date().toISOString()
        }).select('*').single().then(function (result) {
            if (result.error)
                throw result.error;
            state.stream = result.data;
            return subscribeHost();
        }).then(function () {
            var url = new URL('/Live/index.html?watch=' + encodeURIComponent(state.stream.id), location.origin).toString();
            if (navigator.share) {
                // Sharing is offered through a separate button below where supported.
                $('fx-live-stage-caption').setAttribute('data-share-url', url);
            }
        }).catch(function (error) {
            if (state.stream)
                client.from('frnxup_live_streams').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', state.stream.id).then(function () { });
            closeChannel();
            state.stream = null;
            $('fx-live-start').disabled = false;
            $('fx-live-enable').disabled = false;
            setFeedback(error && error.message ? error.message : 'Could not start your broadcast. Please try again.', 'error');
        });
    }
    function requestHostMedia() {
        if (window.FXCameraManager) {
            return window.FXCameraManager.acquireMedia({
                video: true,
                audio: true,
                profile: 'live',
                fallbackFacing: 'user',
                allowSilent: true
            }).then(function (result) {
                if (result.silent)
                    result.stream.__frnxupAudioUnavailable = true;
                return result.stream;
            });
        }
        var preferredVideo = { facingMode: { ideal: 'user' } };
        var audioConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
        return navigator.mediaDevices.getUserMedia({ video: preferredVideo, audio: audioConstraints }).catch(function (firstError) {
            if (firstError && (firstError.name === 'NotAllowedError' || firstError.name === 'SecurityError' || firstError.name === 'PermissionDeniedError'))
                throw firstError;
            return navigator.mediaDevices.getUserMedia({ video: preferredVideo, audio: false }).then(function (videoStream) {
                return navigator.mediaDevices.getUserMedia({ video: false, audio: audioConstraints }).then(function (audioStream) {
                    audioStream.getAudioTracks().forEach(function (track) { videoStream.addTrack(track); });
                    audioStream.getAudioTracks().forEach(function (track) { try {
                        track.stop();
                    }
                    catch (_) { } });
                    return videoStream;
                }).catch(function () { videoStream.__frnxupAudioUnavailable = true; return videoStream; });
            }).catch(function (videoError) {
                return navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(function (videoStream) {
                    videoStream.__frnxupAudioUnavailable = true;
                    return videoStream;
                }).catch(function () { throw videoError || firstError; });
            });
        });
    }
    function mediaErrorMessage(error) {
        var name = error && error.name;
        if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError')
            return 'Camera or microphone permission was denied. Allow access in your browser settings and try again.';
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError')
            return 'No camera was found. Connect or enable a camera, then try again.';
        if (name === 'NotReadableError' || name === 'AbortError')
            return 'Your camera could not start. Close other apps or browser tabs using the camera, then try again.';
        if (name === 'OverconstrainedError')
            return 'Your camera does not support the requested video mode. Try again using your phone camera settings.';
        return error && error.message ? error.message : 'Frnxup could not start your camera. Check browser permissions and close any other app using the camera.';
    }
    function enableMedia() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            setFeedback('Camera access requires a secure browser connection. Open Frnxup in Chrome and allow camera permissions.', 'error');
            return;
        }
        if (state.media && state.media.getVideoTracks && state.media.getVideoTracks().some(function (track) { return track.readyState !== 'ended'; })) {
            $('fx-live-start').disabled = false;
            $('fx-live-media-controls').hidden = false;
            setFeedback('Your camera is already ready.', 'success');
            return;
        }
        requestImmersiveMode();
        $('fx-live-enable').disabled = true;
        setFeedback('Requesting camera and microphone permission…');
        requestHostMedia().then(function (stream) {
            if (!stream.getVideoTracks || !stream.getVideoTracks().length)
                throw new Error('No camera track was returned.');
            state.media = stream;
            state.role = 'host';
            state.cameraFacing = trackFacing(stream.getVideoTracks()[0]);
            state.effectId = 'original';
            state.effectsOn = false;
            state.micOn = stream.getAudioTracks().length > 0;
            state.cameraOn = true;
            state.effectsOn = false;
            setStageVideo(stream, true);
            syncEffectSelection();
            $('fx-live-media-controls').hidden = false;
            $('fx-live-start').disabled = false;
            $('fx-live-enable').querySelector('span').textContent = 'Camera ready';
            syncMediaButtons();
            setFeedback(state.micOn ? 'Camera and microphone are ready. Your preview is private until you go live.' : 'Camera is ready. Microphone access was unavailable, so this preview is video-only.', state.micOn ? 'success' : 'info');
        }).catch(function (error) {
            $('fx-live-enable').disabled = false;
            setFeedback(mediaErrorMessage(error), 'error');
        });
    }
    function watchBroadcast(streamId) {
        state.role = 'viewer';
        state.viewerId = state.user.id;
        showViewerPanel();
        $('fx-live-watch-title').textContent = 'Connecting to live broadcast…';
        $('fx-live-watch-host').textContent = '';
        setStatus('Connecting', false);
        setFeedback('Opening the live video…');
        var cutoff = new Date(Date.now() - HEARTBEAT_GRACE_MS).toISOString();
        client.from('frnxup_live_streams').select('*').eq('id', streamId).eq('status', 'live').gt('last_heartbeat_at', cutoff).maybeSingle().then(function (result) {
            if (result.error || !result.data)
                throw new Error('This live broadcast is no longer available. Refresh the live list to find another one.');
            state.stream = result.data;
            $('fx-live-watch-title').textContent = cleanText(state.stream.title, 100) || 'Live on Frnxup';
            $('fx-live-watch-host').textContent = 'Hosted by ' + (cleanText(state.stream.host_display_name, 70) || 'Frnxup member');
            $('fx-live-stage-caption').textContent = $('fx-live-watch-title').textContent;
            $('fx-live-stage-caption').hidden = false;
            clearChat();
            showViewerPanel();
            return client.from('frnxup_live_viewers').upsert({ stream_id: state.stream.id, user_id: state.user.id, last_heartbeat_at: new Date().toISOString() }, { onConflict: 'stream_id,user_id' }).then(function (joinResult) {
                if (joinResult.error)
                    throw new Error('You could not join this live session. Please refresh and try again.');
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
                                    if (!state.receivedOffer && state.active)
                                        setFeedback('The host is not responding yet. Try leaving and reconnecting.', 'error');
                                    return;
                                }
                                state.joinAttempts += 1;
                                sendBroadcast('viewer_join', { viewerId: state.user.id });
                            }, 2200);
                            resolve();
                        }
                        else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') && !finished) {
                            finished = true;
                            reject(new Error('Could not connect to this live channel. The host may have ended the broadcast.'));
                        }
                    });
                });
            });
        }).catch(function (error) {
            stopViewerHeartbeat();
            if (state.stream)
                client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () { }).catch(function () { });
            setFeedback(error && error.message ? error.message : 'This live broadcast is not available.', 'error');
            $('fx-live-watch-title').textContent = 'Live broadcast unavailable';
            $('fx-live-leave').textContent = 'Back to live list';
            $('fx-live-viewer-panel').hidden = false;
        });
    }
    function renderStreams(rows) {
        var host = $('fx-live-list');
        if (!host)
            return;
        host.innerHTML = '';
        if (!rows || !rows.length) {
            var empty = document.createElement('div');
            empty.className = 'fx-live-list-empty';
            empty.textContent = 'No one is live right now. Start a broadcast and be the first to go live.';
            host.appendChild(empty);
            return;
        }
        rows.forEach(function (row) {
            if (state.stream && row.id === state.stream.id)
                return;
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
        if (host && !host.children.length)
            host.setAttribute('aria-busy', 'true');
        if (!client)
            return;
        var cutoff = new Date(Date.now() - HEARTBEAT_GRACE_MS).toISOString();
        client.from('frnxup_live_streams').select('id,host_user_id,host_display_name,title,created_at,last_heartbeat_at').eq('status', 'live').gt('last_heartbeat_at', cutoff).order('created_at', { ascending: false }).limit(20).then(function (result) {
            if (host)
                host.setAttribute('aria-busy', 'false');
            if (result.error) {
                if (host)
                    host.innerHTML = '<div class="fx-live-list-empty">Live broadcasting needs its Supabase setup. Apply the Frnxup Live SQL migration, then refresh this page.</div>';
                return;
            }
            renderStreams(result.data || []);
        }).catch(function () {
            if (host) {
                host.setAttribute('aria-busy', 'false');
                host.innerHTML = '<div class="fx-live-list-empty">Could not load live broadcasts. Check your connection and refresh.</div>';
            }
        });
    }
    function sendChat(event) {
        event.preventDefault();
        var input = $('fx-live-chat-input');
        var text = cleanText(input && input.value, 280);
        if (!text || !state.active)
            return;
        var name = profileName();
        appendChat(name, text);
        sendBroadcast('live_chat', { user_id: state.user.id, name: name, text: text, sent_at: new Date().toISOString() });
        input.value = '';
    }
    function shareLive() {
        openInvite();
    }
    function toggleMic() {
        if (!state.media)
            return;
        state.micOn = !state.micOn;
        state.media.getAudioTracks().forEach(function (track) { track.enabled = state.micOn; });
        syncMediaButtons();
        setFeedback(state.micOn ? 'Microphone is on.' : 'Microphone is muted.', 'info');
    }
    function toggleCamera() {
        if (!state.media)
            return;
        var tracks = state.media.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; });
        if (!tracks.length) {
            state.cameraSwitching = true;
            syncMediaButtons();
            setFeedback('Restarting your camera…', 'info');
            openCameraDevice(state.cameraFacing || 'user', '', '').then(function (stream) {
                var freshTrack = stream.getVideoTracks()[0];
                if (!freshTrack)
                    throw new Error('Your phone did not return a camera track.');
                state.media.getVideoTracks().forEach(function (oldVideoTrack) {
                    state.media.removeTrack(oldVideoTrack);
                    if (oldVideoTrack !== freshTrack) {
                        try {
                            oldVideoTrack.stop();
                        }
                        catch (_) { }
                    }
                });
                state.media.addTrack(freshTrack);
                state.cameraFacing = trackFacing(freshTrack);
                if (state.qualityLevel === 'low' && window.FXCameraManager)
                    window.FXCameraManager.applyVideoQuality(freshTrack, 'live', 'low');
                state.cameraOn = true;
                setStageVideo(state.media, true);
                return replacePeerVideo(videoSenders(), getOutgoingVideoTrack()).then(function () {
                    stream.getTracks().forEach(function (track) { if (track !== freshTrack) {
                        try {
                            track.stop();
                        }
                        catch (_) { }
                    } });
                    setFeedback('Camera is back on.', 'success');
                });
            }).catch(function (error) {
                setFeedback(error && error.message || 'Could not restart the camera. Check browser permissions and try again.', 'error');
            }).then(function () { state.cameraSwitching = false; syncMediaButtons(); }, function () { state.cameraSwitching = false; syncMediaButtons(); });
            return;
        }
        state.cameraOn = !state.cameraOn;
        tracks.forEach(function (track) { track.enabled = state.cameraOn; });
        syncMediaButtons();
        setFeedback(state.cameraOn ? 'Camera is on.' : 'Camera is off.', 'info');
    }
    function onStreamCardClick(event) {
        var button = event.target.closest ? event.target.closest('[data-watch-id]') : null;
        if (!button)
            return;
        var id = button.getAttribute('data-watch-id');
        if (id) {
            var next = new URL('/Live/index.html?watch=' + encodeURIComponent(id), location.origin);
            location.href = next.toString();
        }
    }
    function onUnload() {
        stopDurationTicker();
        stopEffectPipeline();
        releaseWakeLock();
        if (state.role === 'host' && state.stream && state.active) {
            try {
                if (state.channel)
                    state.channel.send({ type: 'broadcast', event: 'stream_ended', payload: { stream_id: state.stream.id } });
            }
            catch (_) { }
            try {
                client.from('frnxup_live_streams').update({ status: 'ended', ended_at: new Date().toISOString() }).eq('id', state.stream.id).eq('host_user_id', state.user.id).then(function () { }).catch(function () { });
            }
            catch (_) { }
            stopHeartbeat();
            try {
                client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).then(function () { }).catch(function () { });
            }
            catch (_) { }
            Object.keys(state.peers).forEach(function (id) { try {
                state.peers[id].pc.close();
            }
            catch (_) { } });
        }
        else if (state.role === 'viewer') {
            try {
                if (state.channel && state.active)
                    state.channel.send({ type: 'broadcast', event: 'viewer_leave', payload: { viewerId: state.user.id } });
            }
            catch (_) { }
            try {
                if (state.stream)
                    client.from('frnxup_live_viewers').delete().eq('stream_id', state.stream.id).eq('user_id', state.user.id).then(function () { }).catch(function () { });
            }
            catch (_) { }
            stopViewerHeartbeat();
            if (state.peer && state.peer.pc) {
                try {
                    state.peer.pc.close();
                }
                catch (_) { }
            }
        }
        if (state.media)
            state.media.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
    }
    function bindEvents() {
        $('fx-live-enable').addEventListener('click', enableMedia);
        $('fx-live-start').addEventListener('click', function () { requestImmersiveMode(); startBroadcast(); });
        $('fx-live-end').addEventListener('click', function () { endBroadcast(false); });
        $('fx-live-share').addEventListener('click', shareLive);
        $('fx-live-copy-link').addEventListener('click', copyInviteLink);
        $('fx-live-native-share').addEventListener('click', shareInviteWithPhone);
        $('fx-live-mic').addEventListener('click', toggleMic);
        $('fx-live-camera').addEventListener('click', toggleCamera);
        $('fx-live-flip').addEventListener('click', switchCamera);
        $('fx-live-effects').addEventListener('click', openEffects);
        $('fx-live-effects-close').addEventListener('click', closeFloatingPanels);
        $('fx-live-effects-grid').addEventListener('click', onEffectClick);
        $('fx-live-chat-toggle').addEventListener('click', openChat);
        $('fx-live-chat-close').addEventListener('click', closeFloatingPanels);
        $('fx-live-invite-close').addEventListener('click', closeFloatingPanels);
        $('fx-live-discover-close').addEventListener('click', closeFloatingPanels);
        $('fx-live-browse').addEventListener('click', openDiscover);
        $('fx-live-fullscreen').addEventListener('click', toggleFullscreen);
        $('fx-live-leave').addEventListener('click', leaveViewer);
        $('fx-live-refresh').addEventListener('click', refreshStreams);
        $('fx-live-list').addEventListener('click', onStreamCardClick);
        $('fx-live-chat-form').addEventListener('submit', sendChat);
        $('fx-live-sound').addEventListener('click', function () {
            var video = $('fx-live-video');
            if (video) {
                video.muted = false;
                video.play().then(function () { $('fx-live-sound').hidden = true; }).catch(function () { setFeedback('Tap the video to allow playback audio.', 'info'); });
            }
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape')
                closeFloatingPanels();
        });
        document.addEventListener('visibilitychange', function () {
            if (state.wakeLock && state.wakeLock.released)
                state.wakeLock = null;
            if (document.visibilityState === 'visible' && state.active && navigator.wakeLock && !state.wakeLock) {
                navigator.wakeLock.request('screen').then(function (lock) { state.wakeLock = lock; }).catch(function () { });
            }
        });
        window.addEventListener('pagehide', onUnload);
    }
    function init() {
        if (!client || !window.FX) {
            setFeedback('Frnxup could not connect to its account service. Please refresh the page.', 'error');
            return;
        }
        window.FX.loadUser().then(function (user) {
            if (!user) {
                setFeedback('Please sign in to use Frnxup Live.', 'error');
                return;
            }
            state.user = user;
            return window.FX.loadProfile().then(function (profile) {
                state.profile = profile || window.FX.profile || {};
                refreshStreams();
                if (!window.__FRNXUP_LIVE_REFRESH_TIMER)
                    window.__FRNXUP_LIVE_REFRESH_TIMER = setInterval(refreshStreams, 30000);
                var params = new URLSearchParams(location.search);
                var watchId = params.get('watch');
                var start = params.get('start') === '1';
                var eventId = params.get('event');
                if (watchId)
                    watchBroadcast(watchId);
                else if (start) {
                    var title = $('fx-live-title');
                    if (eventId) {
                        client.from('frnxup_live_events').select('id,host_user_id,title,status').eq('id', eventId).maybeSingle().then(function (eventResult) {
                            if (eventResult.error || !eventResult.data || eventResult.data.host_user_id !== state.user.id || eventResult.data.status !== 'scheduled') {
                                setFeedback('This scheduled live event is unavailable or belongs to another account.', 'error');
                                return;
                            }
                            state.scheduledEventId = eventResult.data.id;
                            if (title)
                                title.value = cleanText(eventResult.data.title, 100);
                            setFeedback('Your scheduled event is ready. Enable your camera, then go live when you are ready.', 'success');
                        }).catch(function () { setFeedback('Could not load the scheduled event. Open its Frnxup event link and try again.', 'error'); });
                    }
                    else {
                        setFeedback('Set your title, enable your camera and go live when you are ready.');
                    }
                    if (title)
                        setTimeout(function () { title.focus(); }, 180);
                }
            });
        }).catch(function () { setFeedback('Frnxup Live could not load your account. Refresh and try again.', 'error'); });
    }
    document.addEventListener('DOMContentLoaded', function () {
        bindEvents();
        init();
    });
})();
