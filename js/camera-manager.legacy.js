/* Shared Frnxup camera manager. Camera tracks stay natural; only local front-camera previews are mirrored. */
(function () {
    'use strict';
    if (window.FXCameraManager)
        return;
    var STORAGE_KEY = 'frnxup.camera.facing.session.v1';
    var lastFacing = '';
    var PROFILES = {
        call: { width: 640, height: 480, frameRate: 24, fallbackWidth: 480, fallbackHeight: 360 },
        live: { width: 720, height: 1280, frameRate: 30, fallbackWidth: 640, fallbackHeight: 960 },
        capture: { width: 1080, height: 1920, frameRate: 30, fallbackWidth: 720, fallbackHeight: 1280 },
        default: { width: 1280, height: 720, frameRate: 30, fallbackWidth: 640, fallbackHeight: 480 }
    };
    function validFacing(value) { return value === 'user' || value === 'environment'; }
    function oppositeFacing(value) { return value === 'user' ? 'environment' : 'user'; }
    function readStoredFacing() {
        try {
            var value = window.sessionStorage && window.sessionStorage.getItem(STORAGE_KEY);
            if (validFacing(value))
                return value;
        }
        catch (_) { }
        return '';
    }
    function getPreferredFacing(fallback) {
        var stored = readStoredFacing();
        return stored || (validFacing(lastFacing) ? lastFacing : (validFacing(fallback) ? fallback : 'user'));
    }
    function rememberFacing(facing) {
        if (!validFacing(facing))
            return;
        lastFacing = facing;
        try {
            if (window.sessionStorage)
                window.sessionStorage.setItem(STORAGE_KEY, facing);
        }
        catch (_) { }
    }
    function getFacing(track, fallback) {
        var settings = {};
        try {
            settings = track && track.getSettings ? track.getSettings() : {};
        }
        catch (_) { }
        var facing = settings && settings.facingMode;
        return validFacing(facing) ? facing : (validFacing(fallback) ? fallback : getPreferredFacing('user'));
    }
    function isConstrainedDevice() {
        var memory = Number(navigator.deviceMemory) || 0;
        var cores = Number(navigator.hardwareConcurrency) || 0;
        return (memory > 0 && memory <= 2) || (cores > 0 && cores <= 4);
    }
    function profileFor(name) {
        var profile = PROFILES[name] || PROFILES.default;
        if (name !== 'default' && isConstrainedDevice()) {
            return {
                width: profile.fallbackWidth,
                height: profile.fallbackHeight,
                frameRate: Math.min(profile.frameRate, 24),
                fallbackWidth: profile.fallbackWidth,
                fallbackHeight: profile.fallbackHeight
            };
        }
        return profile;
    }
    function videoConstraints(facing, profileName, deviceId, reduced) {
        var profile = profileFor(profileName);
        var width = reduced ? profile.fallbackWidth : profile.width;
        var height = reduced ? profile.fallbackHeight : profile.height;
        var constraints = {
            width: { ideal: width },
            height: { ideal: height },
            frameRate: { ideal: reduced ? Math.min(profile.frameRate, 24) : profile.frameRate, max: 30 }
        };
        if (deviceId)
            constraints.deviceId = { exact: deviceId };
        else
            constraints.facingMode = { ideal: facing };
        return constraints;
    }
    function stopTracks(stream, exceptTrack) {
        if (!stream || !stream.getTracks)
            return;
        stream.getTracks().forEach(function (track) {
            if (track === exceptTrack)
                return;
            try {
                track.stop();
            }
            catch (_) { }
        });
    }
    function delay(ms) { return new Promise(function (resolve) { window.setTimeout(resolve, ms); }); }
    function enumerateCameras() {
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices)
            return Promise.resolve([]);
        return navigator.mediaDevices.enumerateDevices().then(function (devices) {
            return (devices || []).filter(function (device) { return device.kind === 'videoinput'; });
        }).catch(function () { return []; });
    }
    function deviceForFacing(facing, currentDeviceId) {
        var frontPattern = /(front|user|facetime|selfie|user-facing)/i;
        var backPattern = /(back|rear|environment|world|main)/i;
        return enumerateCameras().then(function (cameras) {
            var alternatives = cameras.filter(function (camera) { return !currentDeviceId || camera.deviceId !== currentDeviceId; });
            var pattern = facing === 'user' ? frontPattern : backPattern;
            var named = alternatives.filter(function (camera) { return pattern.test(camera.label || ''); })[0];
            return { deviceId: named && named.deviceId || (alternatives.length === 1 ? alternatives[0].deviceId : ''), currentId: currentDeviceId || '', count: cameras.length };
        });
    }
    function normalizeError(error, facing) {
        var name = error && error.name || '';
        var which = facing === 'user' ? 'front' : 'back';
        if (!window.isSecureContext)
            return new Error('Camera access requires HTTPS. Open Frnxup using its secure address.');
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError')
            return new Error('Camera permission was denied. Allow camera access for Frnxup in your browser or site settings.');
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError')
            return new Error('No ' + which + ' camera was found on this device.');
        if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'AbortError')
            return new Error('The camera is busy or could not start. Close other apps or browser tabs using the camera, then try again.');
        if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError')
            return new Error('The selected camera does not support the requested video quality. Try again.');
        return new Error(error && error.message || 'Frnxup could not start the camera. Check camera permissions and device availability.');
    }
    function openVideoStream(options) {
        options = options || {};
        var facing = validFacing(options.facing) ? options.facing : getPreferredFacing('user');
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
            return Promise.reject(new Error('This browser does not support camera access.'));
        if (!window.isSecureContext)
            return Promise.reject(normalizeError(null, facing));
        var profile = options.profile || 'default';
        var avoidDeviceId = options.avoidDeviceId || '';
        return deviceForFacing(facing, avoidDeviceId).then(function (device) {
            var attempts = [];
            if (options.deviceId)
                attempts.push({ deviceId: options.deviceId, reduced: false });
            else if (device.deviceId)
                attempts.push({ deviceId: device.deviceId, reduced: false });
            attempts.push({ deviceId: '', reduced: false, exact: true });
            attempts.push({ deviceId: '', reduced: false, exact: false });
            attempts.push({ deviceId: '', reduced: true, exact: false });
            attempts.push({ deviceId: '', reduced: true, fallback: true });
            var lastError = null;
            function tryAt(index) {
                if (index >= attempts.length)
                    return Promise.reject(normalizeError(lastError, facing));
                var item = attempts[index];
                var video = item.fallback ? true : videoConstraints(facing, profile, item.deviceId, item.reduced);
                if (item.exact && !item.deviceId)
                    video = {
                        width: video.width, height: video.height, frameRate: video.frameRate,
                        facingMode: { exact: facing }
                    };
                return navigator.mediaDevices.getUserMedia({ video: video, audio: false }).then(function (stream) {
                    var track = stream.getVideoTracks && stream.getVideoTracks()[0];
                    if (!track) {
                        stopTracks(stream);
                        lastError = new Error('No video track was returned by the camera.');
                        return tryAt(index + 1);
                    }
                    var settings = {};
                    try {
                        settings = track.getSettings ? track.getSettings() : {};
                    }
                    catch (_) { }
                    if (item.deviceId && settings.deviceId && settings.deviceId !== item.deviceId) {
                        stopTracks(stream);
                        lastError = new Error('The browser did not open the selected camera.');
                        return tryAt(index + 1);
                    }
                    if (avoidDeviceId && settings.deviceId && settings.deviceId === avoidDeviceId) {
                        stopTracks(stream);
                        lastError = new Error('The browser reopened the current camera instead of switching.');
                        return tryAt(index + 1);
                    }
                    if (settings.facingMode && validFacing(settings.facingMode) && settings.facingMode !== facing) {
                        stopTracks(stream);
                        lastError = new Error('The browser selected the wrong camera.');
                        return tryAt(index + 1);
                    }
                    rememberFacing(validFacing(settings.facingMode) ? settings.facingMode : facing);
                    return stream;
                }, function (error) { lastError = error; return tryAt(index + 1); });
            }
            return tryAt(0);
        });
    }
    function audioConstraints() {
        return { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    }
    function acquireMedia(options) {
        options = options || {};
        var wantsVideo = options.video !== false;
        var wantsAudio = options.audio !== false;
        var facing = validFacing(options.facing) ? options.facing : getPreferredFacing(options.fallbackFacing || 'user');
        var profile = options.profile || 'default';
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
            return Promise.reject(new Error('This browser does not support camera or microphone access.'));
        if (!wantsVideo)
            return navigator.mediaDevices.getUserMedia({ audio: wantsAudio ? audioConstraints() : false, video: false });
        if (!window.isSecureContext)
            return Promise.reject(new Error('Camera access requires HTTPS. Open Frnxup using its secure address.'));
        return deviceForFacing(facing, '').then(function (device) {
            var attempts = [];
            if (device.deviceId)
                attempts.push(videoConstraints(facing, profile, device.deviceId, false));
            attempts.push(videoConstraints(facing, profile, '', false));
            attempts.push({ width: { ideal: profileFor(profile).fallbackWidth }, height: { ideal: profileFor(profile).fallbackHeight }, facingMode: { ideal: facing } });
            var lastError = null;
            function tryCombined(index) {
                if (index >= attempts.length)
                    return Promise.reject(lastError || new Error('Camera and microphone could not start.'));
                return navigator.mediaDevices.getUserMedia({ video: attempts[index], audio: wantsAudio ? audioConstraints() : false }).then(function (stream) {
                    var track = stream.getVideoTracks && stream.getVideoTracks()[0];
                    if (!track) {
                        stopTracks(stream);
                        lastError = new Error('No video track was returned by the camera.');
                        return tryCombined(index + 1);
                    }
                    var settings = {};
                    try {
                        settings = track.getSettings ? track.getSettings() : {};
                    }
                    catch (_) { }
                    var requestedDeviceId = attempts[index] && attempts[index].deviceId && attempts[index].deviceId.exact;
                    if (requestedDeviceId && settings.deviceId && settings.deviceId !== requestedDeviceId) {
                        stopTracks(stream);
                        lastError = new Error('The browser did not open the selected camera.');
                        return tryCombined(index + 1);
                    }
                    if (validFacing(settings.facingMode) && settings.facingMode !== facing) {
                        stopTracks(stream);
                        lastError = new Error('The browser selected the wrong camera.');
                        return tryCombined(index + 1);
                    }
                    var actualFacing = getFacing(track, facing);
                    rememberFacing(actualFacing);
                    return { stream: stream, silent: false };
                }, function (error) { lastError = error; return tryCombined(index + 1); });
            }
            return tryCombined(0).catch(function (combinedError) {
                // Some mobile camera stacks reject combined A/V acquisition. Open each device separately.
                return openVideoStream({ facing: facing, profile: profile }).then(function (videoStream) {
                    if (!wantsAudio)
                        return { stream: videoStream, silent: false };
                    return navigator.mediaDevices.getUserMedia({ audio: audioConstraints(), video: false }).then(function (audioStream) {
                        // MediaStream tracks are shared objects: do not stop the temporary stream after
                        // attaching its audio tracks, or the tracks in videoStream would be stopped too.
                        audioStream.getAudioTracks().forEach(function (track) { videoStream.addTrack(track); });
                        return { stream: videoStream, silent: false };
                    }).catch(function (audioError) {
                        if (options.allowSilent) {
                            videoStream.__frnxupAudioUnavailable = true;
                            return { stream: videoStream, silent: true };
                        }
                        stopTracks(videoStream);
                        throw normalizeError(audioError || combinedError, facing);
                    });
                }).catch(function (videoError) {
                    if (videoError && videoError.name === 'Error')
                        throw videoError;
                    throw normalizeError(videoError || combinedError, facing);
                });
            });
        });
    }
    // Mirror only the local preview for the front-facing camera. This never
    // modifies the MediaStreamTrack, so recordings and remote participants keep
    // the camera's natural orientation.
    function setLocalPreviewFacing(videoElement, facing, options) {
        if (!videoElement || !videoElement.style)
            return false;
        options = options || {};
        var normalizedFacing = validFacing(facing) ? facing : 'user';
        var mirrorFront = options.mirrorFront !== false;
        var mirrored = normalizedFacing === 'user' && mirrorFront;
        try {
            videoElement.setAttribute('data-frnxup-camera-preview', 'local');
            videoElement.setAttribute('data-frnxup-camera-facing', normalizedFacing);
            videoElement.setAttribute('data-frnxup-camera-mirrored', mirrored ? 'true' : 'false');
        }
        catch (_) { }
        // Inline transform is deliberately applied to the preview element only.
        // Canvas drawImage(video), MediaRecorder, and WebRTC tracks remain unchanged.
        videoElement.style.transform = mirrored ? 'scaleX(-1)' : 'none';
        videoElement.style.webkitTransform = mirrored ? 'scaleX(-1)' : 'none';
        videoElement.style.transformOrigin = 'center center';
        videoElement.style.webkitTransformOrigin = 'center center';
        return mirrored;
    }
    function clearLocalPreviewFacing(videoElement) {
        if (!videoElement || !videoElement.style)
            return;
        try {
            videoElement.removeAttribute('data-frnxup-camera-preview');
            videoElement.removeAttribute('data-frnxup-camera-facing');
            videoElement.removeAttribute('data-frnxup-camera-mirrored');
        }
        catch (_) { }
        videoElement.style.transform = '';
        videoElement.style.webkitTransform = '';
        videoElement.style.transformOrigin = '';
        videoElement.style.webkitTransformOrigin = '';
    }
    function applyVideoQuality(track, profileName, level) {
        if (!track || track.kind !== 'video' || track.readyState === 'ended' || !track.applyConstraints)
            return Promise.resolve(false);
        var settings = {
            call: {
                low: { width: 320, height: 240, frameRate: 15 },
                normal: { width: 640, height: 480, frameRate: 24 }
            },
            live: {
                low: { width: 480, height: 854, frameRate: 18 },
                normal: { width: 720, height: 1280, frameRate: 30 }
            }
        };
        var profile = settings[profileName] || settings.call;
        var target = profile[level] || profile.normal;
        return track.applyConstraints({
            width: { ideal: target.width },
            height: { ideal: target.height },
            frameRate: { ideal: target.frameRate, max: target.frameRate }
        }).then(function () { return true; }).catch(function () { return false; });
    }
    function switchVideoTrack(options) {
        options = options || {};
        var oldTrack = options.oldTrack;
        if (!oldTrack || oldTrack.kind !== 'video')
            return Promise.reject(new Error('There is no active camera track to switch.'));
        var oldFacing = getFacing(oldTrack, options.currentFacing || getPreferredFacing('user'));
        var nextFacing = validFacing(options.facing) ? options.facing : oppositeFacing(oldFacing);
        if (options.switching)
            return Promise.reject(new Error('The camera is already switching.'));
        var oldSettings = {};
        try {
            oldSettings = oldTrack.getSettings ? oldTrack.getSettings() : {};
        }
        catch (_) { }
        var oldDeviceId = oldSettings.deviceId || '';
        var senders = Array.isArray(options.senders) ? options.senders.filter(Boolean) : (options.sender ? [options.sender] : []);
        var onTrack = typeof options.onTrack === 'function' ? options.onTrack : function () { };
        var getSenderTrack = typeof options.getSenderTrack === 'function' ? options.getSenderTrack : function (track) { return track; };
        var released = false;
        function replaceSenders(track) {
            return Promise.all(senders.map(function (sender) {
                return typeof sender.replaceTrack === 'function' ? sender.replaceTrack(track || null) : Promise.resolve();
            }));
        }
        function trackForSenders(cameraTrack) {
            try {
                return getSenderTrack(cameraTrack) || cameraTrack;
            }
            catch (_) {
                return cameraTrack;
            }
        }
        function commit(newStream) {
            var newTrack = newStream && newStream.getVideoTracks && newStream.getVideoTracks()[0];
            if (!newTrack) {
                stopTracks(newStream);
                return Promise.reject(new Error('The selected camera did not return a video track.'));
            }
            newTrack.enabled = oldTrack.enabled;
            var outgoingTrack = trackForSenders(newTrack);
            return replaceSenders(outgoingTrack).then(function () {
                return Promise.resolve(onTrack(newTrack, oldTrack, nextFacing));
            }).then(function () {
                if (newTrack !== oldTrack) {
                    try {
                        oldTrack.stop();
                    }
                    catch (_) { }
                }
                stopTracks(newStream, newTrack);
                rememberFacing(nextFacing);
                return { track: newTrack, facing: nextFacing, restored: false };
            }).catch(function (error) {
                return replaceSenders(released ? null : oldTrack).catch(function () { }).then(function () {
                    stopTracks(newStream);
                    throw error;
                });
            });
        }
        function acquireTarget() {
            return openVideoStream({ facing: nextFacing, profile: options.profile || 'default', avoidDeviceId: oldDeviceId });
        }
        return acquireTarget().then(commit).catch(function (firstError) {
            // Some mobile camera stacks expose a single active camera pipeline. Release the old lens,
            // retry the new one, and keep the existing peer connection/audio tracks alive throughout.
            return replaceSenders(null).catch(function () { }).then(function () {
                try {
                    oldTrack.stop();
                }
                catch (_) { }
                released = true;
                return delay(350);
            }).then(acquireTarget).then(commit).catch(function (switchError) {
                // Restore the previous lens whenever possible so the preview and call/live stream recover.
                return delay(250).then(function () {
                    return openVideoStream({ facing: oldFacing, profile: options.profile || 'default' });
                }).then(function (restoreStream) {
                    var restoredTrack = restoreStream.getVideoTracks()[0];
                    if (!restoredTrack) {
                        stopTracks(restoreStream);
                        throw switchError || firstError;
                    }
                    restoredTrack.enabled = oldTrack.enabled;
                    var restoredOutgoing = trackForSenders(restoredTrack);
                    return replaceSenders(restoredOutgoing).then(function () {
                        return onTrack(restoredTrack, oldTrack, oldFacing);
                    }).then(function () {
                        stopTracks(restoreStream, restoredTrack);
                        rememberFacing(oldFacing);
                        var restoredError = new Error('The requested camera could not start. Your previous camera has been restored.');
                        restoredError.name = 'CameraSwitchRestoredError';
                        throw restoredError;
                    }).catch(function (restoreError) {
                        if (restoreError && restoreError.name === 'CameraSwitchRestoredError')
                            throw restoreError;
                        stopTracks(restoreStream);
                        throw switchError || firstError || restoreError;
                    });
                }).catch(function (restoreError) {
                    if (restoreError && restoreError.name === 'CameraSwitchRestoredError')
                        throw restoreError;
                    var fatal = new Error('Neither camera could be reopened. Check permissions and close other apps using the camera.');
                    fatal.name = 'CameraSwitchFailedError';
                    throw fatal;
                });
            });
        });
    }
    window.FXCameraManager = {
        getPreferredFacing: getPreferredFacing,
        rememberFacing: rememberFacing,
        getFacing: getFacing,
        enumerateCameras: enumerateCameras,
        deviceForFacing: deviceForFacing,
        openVideoStream: openVideoStream,
        acquireMedia: acquireMedia,
        switchVideoTrack: switchVideoTrack,
        applyVideoQuality: applyVideoQuality,
        setLocalPreviewFacing: setLocalPreviewFacing,
        clearLocalPreviewFacing: clearLocalPreviewFacing,
        stopTracks: stopTracks,
        normalizeError: normalizeError
    };
})();
