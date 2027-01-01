/* Frnxup call ringtone preferences and playback. */
(function () {
    'use strict';

    var BUCKET = 'frnxup-call-ringtones';
    var TABLE = 'frnxup_call_sound_preferences';
    var MAX_FILE_BYTES = 5 * 1024 * 1024;
    var MAX_DURATION_SECONDS = 30;
    var BUILT_INS = {
        royal: { id: 'royal', name: 'Frnxup Royal Ring', description: 'A bright, confident Frnxup signature chime.', url: '/Asset/call-tones/frnxup-royal-ring.wav', duration: 10 },
        power: { id: 'power', name: 'Frnxup Power Call', description: 'A bold, energetic call melody.', url: '/Asset/call-tones/frnxup-power-call.wav', duration: 10 },
        signature: { id: 'signature', name: 'Frnxup Signature', description: 'A warm, recognizable three-note melody.', url: '/Asset/call-tones/frnxup-signature.wav', duration: 10 }
    };
    var cache = {};
    var incomingAudio = null;
    var incomingToken = 0;
    var previewAudio = null;
    var userId = '';
    var client = null;
    var saved = defaultPreferences();
    var draft = null;
    var panel = document.getElementById('fx-call-sounds-layer');
    var statusNode = document.getElementById('fx-call-sounds-status');
    var fileInput = document.getElementById('fx-call-sounds-file');
    var saveButton = document.getElementById('fx-call-sounds-save');
    var pendingObjectUrl = '';

    function defaultPreferences() {
        return { ringtone_id: 'royal', custom_storage_path: null, apply_voice: true, apply_video: true };
    }
    function isBuiltIn(id) { return Object.prototype.hasOwnProperty.call(BUILT_INS, id); }
    function normalizePreferences(row) {
        var value = defaultPreferences();
        if (!row)
            return value;
        value.ringtone_id = row.ringtone_id === 'custom' && row.custom_storage_path ? 'custom' : isBuiltIn(row.ringtone_id) ? row.ringtone_id : 'royal';
        value.custom_storage_path = row.custom_storage_path || null;
        value.apply_voice = row.apply_voice !== false;
        value.apply_video = row.apply_video !== false;
        return value;
    }
    function copyPreferences(value) {
        return { ringtone_id: value.ringtone_id, custom_storage_path: value.custom_storage_path || null, apply_voice: value.apply_voice !== false, apply_video: value.apply_video !== false };
    }
    function localKey(id) { return 'frnxup:call-sounds:v1:' + id; }
    function readLocal(id) {
        try {
            var raw = localStorage.getItem(localKey(id));
            return raw ? normalizePreferences(JSON.parse(raw)) : null;
        }
        catch (_) { return null; }
    }
    function writeLocal(id, value) {
        try { localStorage.setItem(localKey(id), JSON.stringify(copyPreferences(value))); }
        catch (error) { console.warn('[Frnxup sounds] Local preference cache is unavailable.', error); }
    }
    function stopAudio(audio) {
        if (!audio)
            return;
        try { audio.pause(); audio.currentTime = 0; audio.removeAttribute('src'); audio.load(); }
        catch (_) { }
    }
    function stopPreview() {
        stopAudio(previewAudio);
        previewAudio = null;
    }
    function stopIncoming() {
        incomingToken += 1;
        stopAudio(incomingAudio);
        incomingAudio = null;
    }
    function setStatus(message, isError) {
        if (!statusNode)
            return;
        statusNode.textContent = message || '';
        statusNode.classList.toggle('is-error', !!isError);
    }
    function getClient() {
        if (window.FX && window.FX.client)
            client = window.FX.client;
        if (window.FX && window.FX.user && window.FX.user.id)
            userId = window.FX.user.id;
        return client;
    }
    function loadPreferences(force) {
        var db;
        var cached;
        if (!userId || !client)
            return Promise.resolve(defaultPreferences());
        if (!force && cache[userId])
            return Promise.resolve(copyPreferences(cache[userId]));
        cached = readLocal(userId);
        if (cached)
            cache[userId] = cached;
        db = client.from(TABLE).select('ringtone_id,custom_storage_path,apply_voice,apply_video').eq('user_id', userId).maybeSingle();
        return db.then(function (result) {
            if (result && result.error)
                throw result.error;
            if (result && result.data) {
                cache[userId] = normalizePreferences(result.data);
                writeLocal(userId, cache[userId]);
            }
            else if (!cache[userId]) {
                cache[userId] = defaultPreferences();
            }
            return copyPreferences(cache[userId]);
        }).catch(function (error) {
            console.warn('[Frnxup sounds] Could not load cloud preferences; using this device cache.', error && error.message || error);
            if (!cache[userId])
                cache[userId] = cached || defaultPreferences();
            return copyPreferences(cache[userId]);
        });
    }
    function signedCustomUrl(path) {
        if (!client || !path)
            return Promise.reject(new Error('Your uploaded ringtone is not available.'));
        return client.storage.from(BUCKET).createSignedUrl(path, 3600).then(function (result) {
            if (result && result.error)
                throw result.error;
            var url = result && result.data && (result.data.signedUrl || result.data.signedURL);
            if (!url)
                throw new Error('Could not prepare your uploaded ringtone.');
            return url;
        });
    }
    function audioSourceFor(preferences) {
        if (preferences.ringtone_id === 'custom')
            return signedCustomUrl(preferences.custom_storage_path);
        return Promise.resolve((BUILT_INS[preferences.ringtone_id] || BUILT_INS.royal).url);
    }
    function playIncomingSource(url, token) {
        return new Promise(function (resolve) {
            var audio = new Audio(url);
            audio.preload = 'auto';
            audio.loop = true;
            audio.volume = 1;
            audio.setAttribute('playsinline', '');
            audio.addEventListener('error', function () {
                if (token === incomingToken && incomingAudio === audio)
                    incomingAudio = null;
                resolve(false);
            }, { once: true });
            incomingAudio = audio;
            Promise.resolve().then(function () { return audio.play(); }).then(function () {
                if (token !== incomingToken) {
                    stopAudio(audio);
                    resolve(false);
                    return;
                }
                resolve(true);
            }).catch(function (error) {
                console.warn('[Frnxup sounds] Browser did not start the selected ringtone.', error && error.message || error);
                if (incomingAudio === audio)
                    incomingAudio = null;
                stopAudio(audio);
                resolve(false);
            });
        });
    }
    function startIncoming(dbClient, id, callType) {
        var token = incomingToken + 1;
        var kind = callType === 'video' ? 'video' : 'voice';
        stopIncoming();
        token = incomingToken;
        client = dbClient || client;
        userId = id || userId;
        return loadPreferences(false).then(function (preferences) {
            if (token !== incomingToken)
                return { muted: true };
            if ((kind === 'voice' && !preferences.apply_voice) || (kind === 'video' && !preferences.apply_video))
                return { muted: true };
            return audioSourceFor(preferences).catch(function (error) {
                console.warn('[Frnxup sounds] Selected ringtone could not be prepared; trying Frnxup Royal Ring.', error && error.message || error);
                return BUILT_INS.royal.url;
            }).then(function (url) {
                if (token !== incomingToken)
                    return { muted: true };
                return playIncomingSource(url, token).then(function (started) {
                    if (started)
                        return { started: true };
                    if (url !== BUILT_INS.royal.url && token === incomingToken)
                        return playIncomingSource(BUILT_INS.royal.url, token).then(function (fallbackStarted) { return fallbackStarted ? { started: true, fallback: true } : { fallback: true }; });
                    return { fallback: true };
                });
            });
        }).catch(function (error) {
            console.warn('[Frnxup sounds] Incoming ringtone failed.', error && error.message || error);
            return { fallback: true };
        });
    }
    function getPreviewSource(id) {
        if (id === 'custom') {
            if (draft && draft.pendingFile && draft.previewUrl)
                return Promise.resolve(draft.previewUrl);
            return signedCustomUrl((draft && draft.custom_storage_path) || saved.custom_storage_path);
        }
        return Promise.resolve((BUILT_INS[id] || BUILT_INS.royal).url);
    }
    function preview(id) {
        stopPreview();
        return getPreviewSource(id).then(function (url) {
            return new Promise(function (resolve, reject) {
                previewAudio = new Audio(url);
                previewAudio.preload = 'auto';
                previewAudio.volume = 1;
                previewAudio.addEventListener('ended', function () { previewAudio = null; resolve(true); }, { once: true });
                previewAudio.addEventListener('error', function () { previewAudio = null; reject(new Error('This ringtone could not be played.')); }, { once: true });
                previewAudio.play().then(function () { setStatus('Previewing ' + (id === 'custom' ? 'your uploaded ringtone' : BUILT_INS[id].name) + '.'); }).catch(function () { previewAudio = null; reject(new Error('Your browser could not play the preview. Tap Preview again after interacting with the page.')); });
            });
        }).catch(function (error) {
            setStatus(error.message || 'Could not preview this ringtone.', true);
            return false;
        });
    }
    function render() {
        var host = document.getElementById('fx-call-sound-options');
        var customHost = document.getElementById('fx-call-sounds-custom');
        var voice = document.getElementById('fx-call-sounds-voice');
        var video = document.getElementById('fx-call-sounds-video');
        if (!draft || !host)
            return;
        host.querySelectorAll('[data-call-sound-select]').forEach(function (button) {
            var selected = button.getAttribute('data-call-sound-select') === draft.ringtone_id;
            button.classList.toggle('is-selected', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        if (customHost) {
            customHost.hidden = draft.ringtone_id !== 'custom';
            var label = customHost.querySelector('[data-call-sounds-custom-name]');
            if (label)
                label.textContent = draft.pendingFile ? draft.pendingFile.name : (draft.custom_storage_path ? 'Your uploaded ringtone' : 'No uploaded ringtone selected');
        }
        if (voice)
            voice.checked = draft.apply_voice !== false;
        if (video)
            video.checked = draft.apply_video !== false;
        if (saveButton)
            saveButton.disabled = false;
    }
    function revokePendingUrl() {
        if (pendingObjectUrl) {
            try { URL.revokeObjectURL(pendingObjectUrl); } catch (_) { }
            pendingObjectUrl = '';
        }
    }
    function validateAudioFile(file) {
        if (!file)
            return Promise.reject(new Error('Choose an audio file first.'));
        var ext = String(file.name || '').split('.').pop().toLowerCase();
        var allowed = ['mp3', 'm4a', 'wav'];
        if (allowed.indexOf(ext) < 0)
            return Promise.reject(new Error('Choose an MP3, M4A or WAV audio file.'));
        if (file.size > MAX_FILE_BYTES)
            return Promise.reject(new Error('Your ringtone must be 5 MB or smaller.'));
        var url = URL.createObjectURL(file);
        return new Promise(function (resolve, reject) {
            var audio = new Audio();
            var finished = false;
            var timeout = setTimeout(function () { finish(new Error('Frnxup could not read this audio file. Try another file.')); }, 8000);
            function finish(error, duration) {
                if (finished)
                    return;
                finished = true;
                clearTimeout(timeout);
                audio.src = '';
                URL.revokeObjectURL(url);
                if (error)
                    reject(error);
                else
                    resolve(duration);
            }
            audio.preload = 'metadata';
            audio.onloadedmetadata = function () {
                var duration = Number(audio.duration);
                if (!isFinite(duration) || duration <= 0)
                    finish(new Error('This audio file has no readable duration.'));
                else if (duration > MAX_DURATION_SECONDS)
                    finish(new Error('Custom ringtones must be 30 seconds or shorter.'));
                else
                    finish(null, duration);
            };
            audio.onerror = function () { finish(new Error('This audio file could not be opened.')); };
            audio.src = url;
        });
    }
    function safeFilename(name) {
        return String(name || 'my-ringtone').toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(-80) || 'my-ringtone';
    }
    function savePreferences() {
        var payload;
        var oldPath;
        var newPath = null;
        var uploadPath = null;
        var uploadResult;
        if (!draft || !userId || !client)
            return Promise.reject(new Error('Sign in to save your Frnxup sound settings.'));
        if (draft.ringtone_id === 'custom' && !draft.pendingFile && !draft.custom_storage_path)
            return Promise.reject(new Error('Upload a ringtone before selecting the custom option.'));
        oldPath = saved.custom_storage_path || null;
        var uploadPromise = Promise.resolve();
        if (draft.ringtone_id === 'custom' && draft.pendingFile) {
            var ext = String(draft.pendingFile.name || '').split('.').pop().toLowerCase();
            uploadPath = userId + '/' + Date.now() + '-' + safeFilename(draft.pendingFile.name);
            uploadPromise = client.storage.from(BUCKET).upload(uploadPath, draft.pendingFile, {
                cacheControl: '3600', upsert: false,
                contentType: ext === 'mp3' ? 'audio/mpeg' : ext === 'm4a' ? 'audio/mp4' : 'audio/wav'
            }).then(function (result) {
                if (result && result.error)
                    throw result.error;
                newPath = uploadPath;
            });
        }
        else if (draft.ringtone_id === 'custom') {
            newPath = draft.custom_storage_path;
        }
        return uploadPromise.then(function () {
            payload = {
                user_id: userId,
                ringtone_id: draft.ringtone_id,
                custom_storage_path: draft.ringtone_id === 'custom' ? newPath : null,
                apply_voice: draft.apply_voice !== false,
                apply_video: draft.apply_video !== false,
                updated_at: new Date().toISOString()
            };
            return client.from(TABLE).upsert(payload, { onConflict: 'user_id' });
        }).then(function (result) {
            if (result && result.error)
                throw result.error;
            var next = normalizePreferences(payload);
            saved = next;
            cache[userId] = next;
            writeLocal(userId, next);
            if (oldPath && oldPath !== next.custom_storage_path) {
                client.storage.from(BUCKET).remove([oldPath]).then(function (removed) {
                    if (removed && removed.error)
                        console.warn('[Frnxup sounds] Old custom ringtone could not be removed.', removed.error.message);
                }).catch(function () { });
            }
            draft = copyPreferences(next);
            revokePendingUrl();
            setStatus('Your Frnxup call sound settings have been saved.');
            render();
            if (window.FX && typeof window.FX.toast === 'function')
                window.FX.toast('Frnxup call sound settings saved.');
            return true;
        }).catch(function (error) {
            if (uploadPath && newPath) {
                client.storage.from(BUCKET).remove([uploadPath]).catch(function () { });
            }
            throw error;
        });
    }
    function openPanel() {
        return Promise.resolve().then(function () {
            getClient();
            if ((!userId || !client) && window.FX && typeof window.FX.loadUser === 'function')
                return window.FX.loadUser();
            return null;
        }).then(function () {
            getClient();
            if (!userId || !client)
                throw new Error('Sign in to manage your Frnxup call sounds.');
            return loadPreferences(true);
        }).then(function (preferences) {
            saved = copyPreferences(preferences);
            draft = copyPreferences(preferences);
            draft.pendingFile = null;
            draft.previewUrl = '';
            revokePendingUrl();
            stopPreview();
            setStatus('Choose a ringtone and preview it before saving.');
            render();
            if (panel) {
                panel.hidden = false;
                document.body.classList.add('fx-call-sounds-open');
            }
        }).catch(function (error) {
            setStatus(error.message || 'Could not open Frnxup sound settings.', true);
            if (window.FX && typeof window.FX.toast === 'function')
                window.FX.toast(error.message || 'Could not open Frnxup sound settings.');
        });
    }
    function closePanel() {
        stopPreview();
        revokePendingUrl();
        if (panel)
            panel.hidden = true;
        document.body.classList.remove('fx-call-sounds-open');
        if (fileInput)
            fileInput.value = '';
        draft = null;
    }
    function openFromMenu() {
        var menu = document.getElementById('chat-settings-menu');
        var trigger = document.getElementById('chat-settings-trigger');
        if (menu)
            menu.hidden = true;
        if (trigger)
            trigger.setAttribute('aria-expanded', 'false');
        openPanel();
    }

    window.FXCallSounds = {
        startIncoming: startIncoming,
        stopIncoming: stopIncoming,
        loadPreferences: loadPreferences
    };

    document.addEventListener('click', function (event) {
        var target = event.target;
        var openButton = target.closest && target.closest('[data-call-sounds-open]');
        if (openButton) {
            event.preventDefault();
            openFromMenu();
            return;
        }
        if (target.closest && target.closest('[data-call-sounds-close]')) {
            closePanel();
            return;
        }
        var previewButton = target.closest && target.closest('[data-call-sound-preview]');
        if (previewButton) {
            event.preventDefault();
            preview(previewButton.getAttribute('data-call-sound-preview'));
            return;
        }
        var selectButton = target.closest && target.closest('[data-call-sound-select]');
        if (selectButton && draft) {
            var selectedId = selectButton.getAttribute('data-call-sound-select');
            if (selectedId !== 'custom' || draft.pendingFile || draft.custom_storage_path) {
                draft.ringtone_id = selectedId;
                render();
                setStatus('Selected ' + (selectedId === 'custom' ? 'your uploaded ringtone' : BUILT_INS[selectedId].name) + '. Save to apply it.');
            }
            else {
                setStatus('Upload your own ringtone before selecting it.', true);
            }
            return;
        }
        if (target.closest && target.closest('[data-call-sounds-remove]') && draft) {
            revokePendingUrl();
            draft.pendingFile = null;
            draft.previewUrl = '';
            draft.custom_storage_path = null;
            draft.ringtone_id = 'royal';
            if (fileInput)
                fileInput.value = '';
            render();
            setStatus('Custom ringtone removed from your selection. Save to apply the change.');
            return;
        }
        if (target.closest && target.closest('[data-call-sounds-save]') && draft) {
            if (saveButton)
                saveButton.disabled = true;
            setStatus('Saving your call sound settings…');
            savePreferences().catch(function (error) {
                setStatus(error.message || 'Could not save your call sound settings. Apply the Frnxup call-sounds Supabase migration and try again.', true);
            }).finally(function () { if (saveButton) saveButton.disabled = false; });
            return;
        }
        if (target === panel) {
            closePanel();
        }
    });
    if (fileInput) {
        fileInput.addEventListener('change', function () {
            var file = fileInput.files && fileInput.files[0];
            if (!file)
                return;
            setStatus('Checking your audio file…');
            validateAudioFile(file).then(function (duration) {
                revokePendingUrl();
                pendingObjectUrl = URL.createObjectURL(file);
                if (!draft)
                    draft = copyPreferences(saved);
                draft.pendingFile = file;
                draft.previewUrl = pendingObjectUrl;
                draft.ringtone_id = 'custom';
                render();
                setStatus('Ringtone ready (' + Math.round(duration) + ' seconds). Preview it, then save.');
            }).catch(function (error) {
                fileInput.value = '';
                setStatus(error.message || 'That audio file is not supported.', true);
            });
        });
    }
    var voiceToggle = document.getElementById('fx-call-sounds-voice');
    var videoToggle = document.getElementById('fx-call-sounds-video');
    if (voiceToggle)
        voiceToggle.addEventListener('change', function () { if (draft) { draft.apply_voice = !!voiceToggle.checked; } });
    if (videoToggle)
        videoToggle.addEventListener('change', function () { if (draft) { draft.apply_video = !!videoToggle.checked; } });
    var uploadButton = document.getElementById('fx-call-sounds-upload');
    if (uploadButton && fileInput)
        uploadButton.addEventListener('click', function () { fileInput.click(); });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && panel && !panel.hidden)
            closePanel();
    });
    window.addEventListener('pagehide', function () { stopIncoming(); stopPreview(); });
})();
