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
/* Full-screen Frnxup camera: photo, video and Reel capture. Requires HTTPS and user permission. */
(function () {
    'use strict';
    if (window.FXCamera)
        return;
    var layer, stream = null, recorder = null, chunks = [], facing = 'environment';
    var timer = null, startedAt = 0, currentMode = 'all', currentFile = null, onFile = null;
    var videoEl, messageEl, recordBtn, shutterBtn;
    var cameraManagerPromise = null;
    function ensureCameraManager() {
        if (window.FXCameraManager)
            return Promise.resolve(window.FXCameraManager);
        if (!cameraManagerPromise)
            cameraManagerPromise = new Promise(function (resolve, reject) {
                var script = document.createElement('script');
                script.src = '/js/camera-manager.legacy.js?v=20261229-camera-preview-direction-v1';
                script.onload = function () { return window.FXCameraManager ? resolve(window.FXCameraManager) : reject(new Error('The shared camera manager could not initialize.')); };
                script.onerror = function () { return reject(new Error('The shared camera manager could not be loaded.')); };
                document.head.append(script);
            });
        return cameraManagerPromise;
    }
    var supported = function (type) { return !type || currentMode === 'all' ||
        (currentMode === 'photo' && type.startsWith('image/')) ||
        (currentMode === 'video' && type.startsWith('video/')); };
    var bestVideoMime = function () { return [
        'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'
    ].find(function (type) { var _a, _b; return (_b = (_a = window.MediaRecorder) === null || _a === void 0 ? void 0 : _a.isTypeSupported) === null || _b === void 0 ? void 0 : _b.call(_a, type); }) || ''; };
    var stopStream = function () {
        var _a, _b;
        if (stream)
            stream.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
        stream = null;
        if (videoEl) {
            videoEl.srcObject = null;
            (_b = (_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.clearLocalPreviewFacing) === null || _b === void 0 ? void 0 : _b.call(_a, videoEl);
        }
    };
    var releaseFullScreen = function () { return __awaiter(void 0, void 0, void 0, function () {
        var _1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 3, , 4]);
                    if (!document.fullscreenElement) return [3 /*break*/, 2];
                    return [4 /*yield*/, document.exitFullscreen()];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2: return [3 /*break*/, 4];
                case 3:
                    _1 = _a.sent();
                    return [3 /*break*/, 4];
                case 4: return [2 /*return*/];
            }
        });
    }); };
    function setFacingButtons() {
        if (!layer)
            return;
        layer.querySelectorAll('[data-camera-facing]').forEach(function (button) {
            var active = button.dataset.cameraFacing === facing;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }
    function ensureLayer() {
        var _this = this;
        if (layer)
            return;
        layer = document.createElement('section');
        layer.className = 'fx-camera-layer';
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-modal', 'true');
        layer.setAttribute('aria-label', 'Frnxup camera');
        layer.innerHTML = "\n      <header class=\"fx-camera-top\">\n        <button type=\"button\" data-camera-close aria-label=\"Close camera\">\u00D7</button>\n        <b>Frnxup Camera</b>\n        <div class=\"fx-camera-facing\" role=\"group\" aria-label=\"Choose camera\">\n          <button type=\"button\" data-camera-facing=\"user\" aria-pressed=\"false\">Front</button>\n          <button type=\"button\" data-camera-facing=\"environment\" aria-pressed=\"true\">Back</button>\n        </div>\n        <button type=\"button\" data-camera-flip aria-label=\"Switch front or back camera\" title=\"Switch camera\">\u21BB</button>\n      </header>\n      <div class=\"fx-camera-stage\">\n        <video class=\"fx-camera-live\" autoplay muted playsinline></video>\n        <div class=\"fx-camera-rec-dot\" hidden>\u25CF REC <span>00:00</span></div>\n        <div class=\"fx-camera-hint\">Allow camera access to capture your moment</div>\n      </div>\n      <div class=\"fx-camera-message\" role=\"status\" aria-live=\"polite\"></div>\n      <div class=\"fx-camera-controls\">\n        <button type=\"button\" class=\"fx-camera-gallery\" data-camera-gallery>\u25A7 <span>Gallery</span></button>\n        <button type=\"button\" class=\"fx-camera-shutter\" data-camera-shutter aria-label=\"Take photo\"><span></span></button>\n        <button type=\"button\" class=\"fx-camera-record\" data-camera-record>\u25CF <span>Record</span></button>\n      </div>\n      <div class=\"fx-camera-preview-actions\" hidden>\n        <button type=\"button\" data-camera-retake>Retake</button>\n        <button type=\"button\" data-camera-use>Use this media</button>\n      </div>\n      <input type=\"file\" class=\"fx-camera-file\" accept=\"image/*,video/*\" hidden>\n    ";
        document.body.append(layer);
        videoEl = layer.querySelector('.fx-camera-live');
        messageEl = layer.querySelector('.fx-camera-message');
        recordBtn = layer.querySelector('[data-camera-record]');
        shutterBtn = layer.querySelector('[data-camera-shutter]');
        layer.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
            var frontOrBack;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        frontOrBack = event.target.closest('[data-camera-facing]');
                        if (!event.target.closest('[data-camera-close]')) return [3 /*break*/, 1];
                        close();
                        return [3 /*break*/, 6];
                    case 1:
                        if (!frontOrBack) return [3 /*break*/, 3];
                        return [4 /*yield*/, startCamera(frontOrBack.dataset.cameraFacing)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 3:
                        if (!event.target.closest('[data-camera-flip]')) return [3 /*break*/, 5];
                        return [4 /*yield*/, startCamera(facing === 'environment' ? 'user' : 'environment')];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        if (event.target.closest('[data-camera-shutter]'))
                            capturePhoto();
                        else if (event.target.closest('[data-camera-record]'))
                            toggleRecording();
                        else if (event.target.closest('[data-camera-gallery]'))
                            layer.querySelector('.fx-camera-file').click();
                        else if (event.target.closest('[data-camera-retake]'))
                            retake();
                        else if (event.target.closest('[data-camera-use]'))
                            useFile();
                        _a.label = 6;
                    case 6: return [2 /*return*/];
                }
            });
        }); });
        layer.querySelector('.fx-camera-file').addEventListener('change', function (event) {
            var _a;
            var file = (_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0];
            if (!file)
                return;
            if (!supported(file.type)) {
                messageEl.textContent = currentMode === 'video' ? 'Choose a video file.' : currentMode === 'photo' ? 'Choose an image file.' : 'Choose a photo or video.';
                event.target.value = '';
                return;
            }
            showCapturedFile(file);
        });
    }
    function cameraDeviceFor(targetFacing) {
        return __awaiter(this, void 0, void 0, function () {
            var devices, cameras, patterns_1, _2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, navigator.mediaDevices.enumerateDevices()];
                    case 1:
                        devices = _a.sent();
                        cameras = devices.filter(function (device) { return device.kind === 'videoinput'; });
                        patterns_1 = targetFacing === 'user'
                            ? /(front|user|facetime|selfie)/i
                            : /(back|rear|environment|world)/i;
                        return [2 /*return*/, cameras.find(function (camera) { return patterns_1.test(camera.label || ''); }) || null];
                    case 2:
                        _2 = _a.sent();
                        return [2 /*return*/, null];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function cameraErrorMessage(error, targetFacing) {
        var _a;
        var which = targetFacing === 'user' ? 'front' : 'back';
        if (!window.isSecureContext)
            return 'Camera access requires HTTPS. Open Frnxup using its secure https:// address.';
        if (!((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia))
            return 'This browser does not provide camera access. Open Frnxup in Chrome or another supported browser, or use Gallery.';
        if ((error === null || error === void 0 ? void 0 : error.name) === 'NotAllowedError' || (error === null || error === void 0 ? void 0 : error.name) === 'PermissionDeniedError')
            return 'Camera permission was denied. Allow camera access for Frnxup in your browser/site settings, then try again.';
        if ((error === null || error === void 0 ? void 0 : error.name) === 'NotFoundError' || (error === null || error === void 0 ? void 0 : error.name) === 'DevicesNotFoundError')
            return "No ".concat(which, " camera was found. Try the other camera or choose a video from Gallery.");
        if ((error === null || error === void 0 ? void 0 : error.name) === 'NotReadableError' || (error === null || error === void 0 ? void 0 : error.name) === 'TrackStartError')
            return 'The camera is busy or unavailable. Close other camera apps and try again.';
        if ((error === null || error === void 0 ? void 0 : error.name) === 'OverconstrainedError' || (error === null || error === void 0 ? void 0 : error.name) === 'ConstraintNotSatisfiedError')
            return "The ".concat(which, " camera is unavailable on this device. Try the other camera.");
        return "Camera could not start (".concat((error === null || error === void 0 ? void 0 : error.name) || 'error', "). Check browser permissions or use Gallery.");
    }
    function acquireCamera(targetFacing) {
        return __awaiter(this, void 0, void 0, function () {
            var wantsAudio, manager;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        wantsAudio = currentMode !== 'photo';
                        return [4 /*yield*/, ensureCameraManager()];
                    case 1:
                        manager = _a.sent();
                        return [2 /*return*/, manager.acquireMedia({
                                facing: targetFacing,
                                fallbackFacing: 'environment',
                                profile: 'capture',
                                video: true,
                                audio: wantsAudio,
                                allowSilent: wantsAudio
                            })];
                }
            });
        });
    }
    function startCamera() {
        return __awaiter(this, arguments, void 0, function (nextFacing) {
            var manager, targetFacing, oldTrack, result, track, micNote, error_1, restored, restoredTrack;
            var _a, _b, _c, _d, _e, _f, _g;
            if (nextFacing === void 0) { nextFacing = facing; }
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        if (!((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia)) {
                            messageEl.textContent = cameraErrorMessage(null, nextFacing);
                            layer.querySelector('.fx-camera-controls').hidden = false;
                            shutterBtn.hidden = currentMode === 'video';
                            recordBtn.hidden = currentMode === 'photo';
                            return [2 /*return*/, false];
                        }
                        if ((recorder === null || recorder === void 0 ? void 0 : recorder.state) === 'recording') {
                            messageEl.textContent = 'Stop recording before switching cameras.';
                            return [2 /*return*/, false];
                        }
                        return [4 /*yield*/, ensureCameraManager()];
                    case 1:
                        manager = _h.sent();
                        targetFacing = nextFacing === 'user' ? 'user' : 'environment';
                        oldTrack = ((_b = stream === null || stream === void 0 ? void 0 : stream.getVideoTracks) === null || _b === void 0 ? void 0 : _b.call(stream).find(function (track) { return track.readyState !== 'ended'; })) || null;
                        facing = targetFacing;
                        setFacingButtons();
                        messageEl.textContent = "Opening ".concat(facing === 'user' ? 'front' : 'back', " camera\u2026");
                        layer.querySelector('.fx-camera-controls').hidden = false;
                        shutterBtn.hidden = currentMode === 'video';
                        recordBtn.hidden = currentMode === 'photo';
                        layer.querySelector('[data-camera-flip]').disabled = true;
                        layer.querySelectorAll('[data-camera-facing]').forEach(function (button) { button.disabled = true; });
                        _h.label = 2;
                    case 2:
                        _h.trys.push([2, 8, 9, 10]);
                        if (!(oldTrack && manager.switchVideoTrack)) return [3 /*break*/, 4];
                        return [4 /*yield*/, manager.switchVideoTrack({
                                oldTrack: oldTrack,
                                facing: targetFacing,
                                profile: 'capture',
                                onTrack: function (newTrack) {
                                    if (stream && oldTrack && stream.getTracks().includes(oldTrack))
                                        stream.removeTrack(oldTrack);
                                    if (stream && !stream.getTracks().includes(newTrack))
                                        stream.addTrack(newTrack);
                                    videoEl.srcObject = stream;
                                }
                            })];
                    case 3:
                        _h.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        if (stream)
                            stopStream();
                        return [4 /*yield*/, acquireCamera(targetFacing)];
                    case 5:
                        result = _h.sent();
                        stream = result.stream;
                        videoEl.srcObject = stream;
                        _h.label = 6;
                    case 6:
                        videoEl.hidden = false;
                        return [4 /*yield*/, videoEl.play().catch(function () { })];
                    case 7:
                        _h.sent();
                        layer.querySelector('.fx-camera-hint').hidden = true;
                        track = (_c = stream === null || stream === void 0 ? void 0 : stream.getVideoTracks) === null || _c === void 0 ? void 0 : _c.call(stream)[0];
                        facing = manager.getFacing(track, targetFacing);
                        manager.rememberFacing(facing);
                        // Selfie preview is mirrored for natural hand/body movement; captured
                        // files and the MediaRecorder stream are not mirrored.
                        (_d = manager.setLocalPreviewFacing) === null || _d === void 0 ? void 0 : _d.call(manager, videoEl, facing, { mirrorFront: true });
                        setFacingButtons();
                        micNote = currentMode !== 'photo' && !stream.getAudioTracks().length ? ' · microphone unavailable, video will be silent' : '';
                        messageEl.textContent = "".concat(facing === 'user' ? 'Front' : 'Back', " camera ready").concat(micNote);
                        return [2 /*return*/, true];
                    case 8:
                        error_1 = _h.sent();
                        restored = (error_1 === null || error_1 === void 0 ? void 0 : error_1.name) === 'CameraSwitchRestoredError';
                        if (restored) {
                            facing = manager.getPreferredFacing(targetFacing === 'user' ? 'environment' : 'user');
                            restoredTrack = (_e = stream === null || stream === void 0 ? void 0 : stream.getVideoTracks) === null || _e === void 0 ? void 0 : _e.call(stream).find(function (track) { return track.readyState !== 'ended'; });
                            facing = manager.getFacing(restoredTrack, facing);
                            (_f = manager.setLocalPreviewFacing) === null || _f === void 0 ? void 0 : _f.call(manager, videoEl, facing, { mirrorFront: true });
                            setFacingButtons();
                            layer.querySelector('.fx-camera-hint').hidden = true;
                        }
                        else {
                            messageEl.textContent = (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || cameraErrorMessage(error_1, targetFacing);
                            if (!((_g = stream === null || stream === void 0 ? void 0 : stream.getVideoTracks) === null || _g === void 0 ? void 0 : _g.call(stream).some(function (track) { return track.readyState !== 'ended'; }))) {
                                layer.querySelector('.fx-camera-hint').hidden = false;
                            }
                        }
                        if (restored)
                            messageEl.textContent = error_1.message || 'The previous camera has been restored.';
                        shutterBtn.hidden = currentMode === 'video';
                        recordBtn.hidden = currentMode === 'photo';
                        return [2 /*return*/, false];
                    case 9:
                        layer.querySelector('[data-camera-flip]').disabled = false;
                        layer.querySelectorAll('[data-camera-facing]').forEach(function (button) { button.disabled = false; });
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function showCapturedFile(file) {
        var _a;
        stopStream();
        if (layer === null || layer === void 0 ? void 0 : layer._previewUrl)
            URL.revokeObjectURL(layer._previewUrl);
        currentFile = file;
        stopTimer();
        if (file.size > 100 * 1024 * 1024) {
            currentFile = null;
            layer.querySelector('.fx-camera-controls').hidden = true;
            layer.querySelector('.fx-camera-preview-actions').hidden = false;
            layer.querySelector('[data-camera-retake]').hidden = false;
            layer.querySelector('[data-camera-use]').hidden = true;
            messageEl.textContent = 'This capture exceeds Frnxup’s 100 MB upload limit. Retake a shorter video or choose a smaller file.';
            return;
        }
        (_a = layer.querySelector('.fx-camera-file-preview')) === null || _a === void 0 ? void 0 : _a.remove();
        var url = URL.createObjectURL(file);
        var media = document.createElement(file.type.startsWith('video/') ? 'video' : 'img');
        media.className = 'fx-camera-file-preview';
        media.src = url;
        if (media.tagName === 'VIDEO') {
            media.controls = true;
            media.playsInline = true;
        }
        layer.querySelector('.fx-camera-stage').append(media);
        layer.querySelector('.fx-camera-hint').hidden = true;
        layer.querySelector('.fx-camera-controls').hidden = true;
        layer.querySelector('.fx-camera-preview-actions').hidden = false;
        layer.querySelector('[data-camera-retake]').hidden = false;
        layer.querySelector('[data-camera-use]').hidden = false;
        messageEl.textContent = "".concat(file.type.startsWith('video/') ? 'Video' : 'Photo', " ready to use \u00B7 ").concat((file.size / 1048576).toFixed(1), " MB");
        layer._previewUrl = url;
    }
    function capturePhoto() {
        if (!stream || !videoEl.videoWidth) {
            messageEl.textContent = 'Wait for the camera to become ready.';
            return;
        }
        var canvas = document.createElement('canvas');
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        var context = canvas.getContext('2d');
        if (!context) {
            messageEl.textContent = 'Photo capture is unavailable. Try again.';
            return;
        }
        context.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(function (blob) {
            if (!blob) {
                messageEl.textContent = 'The photo could not be captured. Try again.';
                return;
            }
            var file = new File([blob], "frnxup-photo-".concat(Date.now(), ".jpg"), { type: 'image/jpeg', lastModified: Date.now() });
            showCapturedFile(file);
        }, 'image/jpeg', 0.92);
    }
    function toggleRecording() {
        if ((recorder === null || recorder === void 0 ? void 0 : recorder.state) === 'recording') {
            recorder.stop();
            return;
        }
        if (!stream) {
            messageEl.textContent = 'Camera is not ready. Choose Front or Back, or use Gallery.';
            return;
        }
        if (!window.MediaRecorder) {
            messageEl.textContent = 'Video recording is not supported in this browser. Use Gallery to select a video.';
            return;
        }
        try {
            chunks = [];
            var mimeType_1 = bestVideoMime();
            recorder = new MediaRecorder(stream, mimeType_1 ? { mimeType: mimeType_1 } : undefined);
            recorder.ondataavailable = function (event) { var _a; if ((_a = event.data) === null || _a === void 0 ? void 0 : _a.size)
                chunks.push(event.data); };
            recorder.onerror = function () { messageEl.textContent = 'Recording failed. Please try again.'; stopStream(); stopTimer(); };
            recorder.onstop = function () {
                stopTimer();
                var rawType = (recorder === null || recorder === void 0 ? void 0 : recorder.mimeType) || mimeType_1 || 'video/webm';
                var type = rawType.includes('mp4') ? 'video/mp4' : 'video/webm';
                var ext = type === 'video/mp4' ? 'mp4' : 'webm';
                var file = new File(chunks, "frnxup-video-".concat(Date.now(), ".").concat(ext), { type: type, lastModified: Date.now() });
                stopStream();
                recorder = null;
                showCapturedFile(file);
            };
            recorder.start(500);
            startedAt = Date.now();
            layer.querySelector('[data-camera-facing="user"]').disabled = true;
            layer.querySelector('[data-camera-facing="environment"]').disabled = true;
            layer.querySelector('[data-camera-flip]').disabled = true;
            recordBtn.classList.add('recording');
            recordBtn.innerHTML = '■ <span>Stop recording</span>';
            layer.querySelector('.fx-camera-rec-dot').hidden = false;
            updateTimer();
        }
        catch (error) {
            messageEl.textContent = (error === null || error === void 0 ? void 0 : error.message) || 'Recording could not start.';
        }
    }
    function updateTimer() {
        var output = layer.querySelector('.fx-camera-rec-dot span');
        timer = setInterval(function () {
            var secs = Math.floor((Date.now() - startedAt) / 1000);
            output.textContent = "".concat(String(Math.floor(secs / 60)).padStart(2, '0'), ":").concat(String(secs % 60).padStart(2, '0'));
        }, 250);
    }
    function stopTimer() {
        var _a;
        if (timer)
            clearInterval(timer);
        timer = null;
        (_a = layer === null || layer === void 0 ? void 0 : layer.querySelector('.fx-camera-rec-dot')) === null || _a === void 0 ? void 0 : _a.setAttribute('hidden', '');
        layer === null || layer === void 0 ? void 0 : layer.querySelectorAll('[data-camera-facing]').forEach(function (button) { button.disabled = false; });
        if (layer === null || layer === void 0 ? void 0 : layer.querySelector('[data-camera-flip]'))
            layer.querySelector('[data-camera-flip]').disabled = false;
        if (recordBtn) {
            recordBtn.classList.remove('recording');
            recordBtn.innerHTML = '● <span>Record</span>';
        }
    }
    function retake() {
        var _a;
        currentFile = null;
        (_a = layer.querySelector('.fx-camera-file-preview')) === null || _a === void 0 ? void 0 : _a.remove();
        if (layer._previewUrl)
            URL.revokeObjectURL(layer._previewUrl);
        layer._previewUrl = null;
        layer.querySelector('.fx-camera-preview-actions').hidden = true;
        layer.querySelector('.fx-camera-controls').hidden = false;
        startCamera(facing);
    }
    function useFile() {
        if (!currentFile)
            return;
        var file = currentFile;
        var callback = onFile;
        close();
        try {
            callback === null || callback === void 0 ? void 0 : callback(file);
        }
        catch (error) {
            console.error('Frnxup camera callback failed:', error);
        }
    }
    function close() {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        try {
                            if ((recorder === null || recorder === void 0 ? void 0 : recorder.state) === 'recording') {
                                recorder.onstop = null;
                                recorder.stop();
                            }
                        }
                        catch (_) { }
                        recorder = null;
                        chunks = [];
                        stopTimer();
                        stopStream();
                        currentFile = null;
                        onFile = null;
                        if (layer === null || layer === void 0 ? void 0 : layer._previewUrl)
                            URL.revokeObjectURL(layer._previewUrl);
                        if (layer)
                            layer._previewUrl = null;
                        return [4 /*yield*/, releaseFullScreen()];
                    case 1:
                        _b.sent();
                        layer === null || layer === void 0 ? void 0 : layer.classList.remove('open');
                        document.body.classList.remove('fx-camera-open');
                        if (layer) {
                            (_a = layer.querySelector('.fx-camera-file-preview')) === null || _a === void 0 ? void 0 : _a.remove();
                            layer.querySelector('.fx-camera-controls').hidden = false;
                            layer.querySelector('.fx-camera-preview-actions').hidden = true;
                            layer.querySelector('.fx-camera-file').value = '';
                            layer.querySelector('.fx-camera-hint').hidden = false;
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function open() {
        return __awaiter(this, arguments, void 0, function (options) {
            var manager, request;
            var _a, _b, _c;
            if (options === void 0) { options = {}; }
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, ensureCameraManager()];
                    case 1:
                        manager = _d.sent();
                        ensureLayer();
                        currentMode = options.mode || 'all';
                        onFile = typeof options.onFile === 'function' ? options.onFile : null;
                        currentFile = null;
                        facing = options.facing === 'user' || options.facing === 'environment'
                            ? options.facing
                            : manager.getPreferredFacing('environment');
                        layer.querySelector('.fx-camera-file').accept = currentMode === 'photo' ? 'image/*' : currentMode === 'video' ? 'video/*' : 'image/*,video/*';
                        layer.querySelector('.fx-camera-rec-dot').hidden = true;
                        layer.querySelector('.fx-camera-hint').hidden = false;
                        layer.querySelector('.fx-camera-controls').hidden = false;
                        layer.querySelector('.fx-camera-preview-actions').hidden = true;
                        (_a = layer.querySelector('.fx-camera-file-preview')) === null || _a === void 0 ? void 0 : _a.remove();
                        recordBtn.hidden = currentMode === 'photo';
                        shutterBtn.hidden = currentMode === 'video';
                        setFacingButtons();
                        layer.classList.add('open');
                        document.body.classList.add('fx-camera-open');
                        try {
                            request = (_b = layer.requestFullscreen) === null || _b === void 0 ? void 0 : _b.call(layer);
                            (_c = request === null || request === void 0 ? void 0 : request.catch) === null || _c === void 0 ? void 0 : _c.call(request, function () { });
                        }
                        catch (_) { }
                        return [4 /*yield*/, startCamera(facing)];
                    case 2:
                        _d.sent();
                        return [2 /*return*/, true];
                }
            });
        });
    }
    document.addEventListener('keydown', function (event) {
        if ((layer === null || layer === void 0 ? void 0 : layer.classList.contains('open')) && event.key === 'Escape')
            close();
    });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden && (layer === null || layer === void 0 ? void 0 : layer.classList.contains('open')) && (recorder === null || recorder === void 0 ? void 0 : recorder.state) !== 'recording')
            stopStream();
    });
    window.FXCamera = { open: open, close: close };
})();
