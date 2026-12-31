/* Frnxup chat image viewer, friendly media actions and lightweight editor. */
(function () {
    'use strict';
    var root = document.getElementById('chat-messages');
    if (!root)
        return;
    var viewer = null, active = null, editor = null, editState = null;
    var savedKey = 'frnxup:saved-chat-media:v1';
    function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
    function messageMediaElements() {
        return Array.prototype.slice.call(root.querySelectorAll('.message-bubble img,.message-bubble video')).filter(function (media) {
            return !media.closest('.message-reply-preview,.fx-message-link-previews,.fx-system-card') && (media.currentSrc || media.src);
        });
    }
    function mediaType(media) { return media && media.tagName && media.tagName.toLowerCase() === 'video' ? 'video' : 'image'; }
    function mediaUrl(media) { return media ? (media.currentSrc || media.src || media.getAttribute('src') || '') : ''; }
    function ensureViewer() {
        if (viewer)
            return;
        viewer = document.createElement('div');
        viewer.className = 'fx-chat-photo-viewer';
        viewer.hidden = true;
        viewer.innerHTML = '<div class="fx-chat-photo-viewer-panel" role="dialog" aria-modal="true" aria-label="Chat media viewer">' +
            '<header class="fx-chat-photo-viewer-head"><button type="button" data-photo-close aria-label="Close media viewer">←</button><span data-photo-meta>Chat media</span><button type="button" class="fx-chat-photo-more" data-photo-menu aria-label="More media options">⋮</button></header>' +
            '<div class="fx-chat-photo-stage"><img data-photo-full alt="Full-size chat photo"><video data-photo-video controls playsinline preload="metadata" hidden></video></div><footer><span data-photo-count></span><span data-photo-hint>Swipe to browse conversation media</span></footer>' +
            '<div class="fx-chat-photo-menu" data-photo-actions hidden></div></div>';
        document.body.appendChild(viewer);
        viewer.addEventListener('click', function (event) {
            if (event.target === viewer || event.target.closest('[data-photo-close]')) {
                closeViewer();
                return;
            }
            if (event.target.closest('[data-photo-menu]')) {
                toggleMenu();
                return;
            }
            var action = event.target.closest('[data-photo-action]');
            if (action) {
                runAction(action.getAttribute('data-photo-action'));
                return;
            }
        });
        document.addEventListener('keydown', function (event) { if (viewer && !viewer.hidden && event.key === 'Escape')
            closeViewer(); if (viewer && !viewer.hidden && event.key === 'ArrowLeft')
            moveViewer(-1); if (viewer && !viewer.hidden && event.key === 'ArrowRight')
            moveViewer(1); });
        var stage = viewer.querySelector('.fx-chat-photo-stage'), startX = 0, startY = 0;
        stage.addEventListener('pointerdown', function (event) { startX = event.clientX; startY = event.clientY; });
        stage.addEventListener('pointerup', function (event) { var dx = event.clientX - startX, dy = event.clientY - startY; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25)
            moveViewer(dx < 0 ? 1 : -1); });
    }
    function renderViewerItem() {
        if (!active || !viewer)
            return;
        var image = viewer.querySelector('[data-photo-full]');
        var video = viewer.querySelector('[data-photo-video]');
        var isVideo = active.type === 'video';
        if (video) {
            video.pause();
            video.hidden = !isVideo;
        }
        if (image)
            image.hidden = isVideo;
        if (isVideo && video) {
            if (video.src !== active.url) {
                video.src = active.url;
                video.load();
            }
            video.currentTime = 0;
            video.play().catch(function () { });
        }
        else if (image)
            image.src = active.url;
        viewer.querySelector('[data-photo-count]').textContent = (active.index + 1) + ' / ' + active.items.length;
        viewer.querySelector('[data-photo-meta]').textContent = (active.bubble.getAttribute('data-message-author') || 'Chat media') + ' · ' + (active.type === 'video' ? 'Video' : 'Photo') + ' · ' + (active.bubble.querySelector('.message-time') ? active.bubble.querySelector('.message-time').textContent.trim() : '');
        var hint = viewer.querySelector('[data-photo-hint]');
        if (hint)
            hint.textContent = isVideo ? 'Use video controls to play or pause' : 'Pinch or use browser zoom to inspect';
    }
    function openViewer(media) {
        var bubble = media.closest('.message-bubble');
        if (!bubble)
            return;
        var items = messageMediaElements();
        active = { media: media, type: mediaType(media), bubble: bubble, items: items, index: items.indexOf(media), url: mediaUrl(media) };
        ensureViewer();
        renderViewerItem();
        viewer.querySelector('[data-photo-actions]').hidden = true;
        viewer.hidden = false;
        document.body.classList.add('fx-chat-photo-open');
    }
    function moveViewer(direction) {
        if (!active)
            return;
        var next = active.index + direction;
        if (next < 0 || next >= active.items.length)
            return;
        var media = active.items[next], bubble = media.closest('.message-bubble');
        active.index = next;
        active.media = media;
        active.type = mediaType(media);
        active.bubble = bubble;
        active.url = mediaUrl(media);
        renderViewerItem();
        viewer.querySelector('[data-photo-actions]').hidden = true;
    }
    function closeViewer() {
        if (viewer) {
            viewer.hidden = true;
            viewer.querySelector('[data-photo-actions]').hidden = true;
            var video = viewer.querySelector('[data-photo-video]');
            if (video) {
                video.pause();
                video.removeAttribute('src');
                video.load();
            }
        }
        document.body.classList.remove('fx-chat-photo-open');
    }
    function toggleMenu() {
        var menu = viewer.querySelector('[data-photo-actions]');
        var items = active && active.type === 'video'
            ? [['save', '💜', 'Save'], ['gallery', '🖼️', 'Save to gallery'], ['delete', '🗑️', 'Delete'], ['share', '📤', 'Share'], ['report', '🚩', 'Report']]
            : [['edit', '✏️', 'Edit'], ['save', '💜', 'Save'], ['gallery', '🖼️', 'Save to gallery'], ['delete', '🗑️', 'Delete'], ['rotate', '🔄', 'Rotate'], ['sticker', '✨', 'Create sticker'], ['share', '📤', 'Share'], ['report', '🚩', 'Report']];
        menu.innerHTML = items.map(function (item) { return '<button type="button" data-photo-action="' + item[0] + '"><span aria-hidden="true">' + item[1] + '</span><b>' + item[2] + '</b></button>'; }).join('');
        menu.hidden = !menu.hidden;
    }
    function download(url, filename) {
        var a = document.createElement('a');
        a.href = url;
        a.download = filename || 'frnxup-photo.jpg';
        a.rel = 'noopener';
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        a.remove();
    }
    function saveToFrnxup() {
        var list = [];
        try {
            list = JSON.parse(localStorage.getItem(savedKey) || '[]');
        }
        catch (_) { }
        if (!list.some(function (item) { return item.url === active.url; }))
            list.unshift({ url: active.url, mediaType: active.type, mediaPath: active.bubble.getAttribute('data-media-path') || '', messageId: active.bubble.getAttribute('data-message-id'), savedAt: new Date().toISOString() });
        try {
            localStorage.setItem(savedKey, JSON.stringify(list.slice(0, 300)));
        }
        catch (_) { }
        if (window.FX && FX.toast)
            FX.toast((active.type === 'video' ? 'Video' : 'Photo') + ' saved to your Frnxup saved media.');
    }
    function reportPhoto() {
        if (!window.FX || !FX.client || !FX.user) {
            if (window.FX && FX.toast)
                FX.toast('Reporting is unavailable right now.');
            return;
        }
        var reason = window.prompt('Tell Frnxup why you are reporting this media:');
        if (!reason || reason.trim().length < 3)
            return;
        FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'message', target_id: active.bubble.getAttribute('data-message-id'), reason: reason.trim() }).then(function (result) {
            if (result.error)
                throw result.error;
            FX.toast('Media reported. Frnxup will review it.');
        }).catch(function () { FX.toast('The media report could not be submitted.'); });
    }
    function deletePhoto() {
        if (!window.FX || !FX.client || !FX.user)
            return;
        var mine = active.bubble.getAttribute('data-message-mine') === 'true';
        var label = active.type === 'video' ? 'video' : 'image';
        var promptText = mine ? 'Delete this ' + label + ' for everyone in the conversation?' : 'Hide this ' + label + ' from your chat?';
        if (!window.confirm(promptText))
            return;
        var id = active.bubble.getAttribute('data-message-id');
        var request = mine ? FX.client.from('messages').update({ body: 'This message was deleted', media_path: null, media_type: null, deleted_at: new Date().toISOString() }).eq('id', id).eq('sender_id', FX.user.id) : FX.client.from('message_hidden_for').insert({ message_id: id, user_id: FX.user.id });
        request.then(function (result) { if (result.error && result.error.code !== '23505')
            throw result.error; closeViewer(); if (typeof window.FrnxupRefreshChatMessages === 'function')
            window.FrnxupRefreshChatMessages();
        else
            location.reload(); FX.toast(mine ? 'Media deleted for everyone.' : 'Media hidden from your chat.'); }).catch(function () { FX.toast('The media could not be deleted.'); });
    }
    function imageToCanvas(url, callback) {
        var image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = function () { var canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; var ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0); callback(canvas); };
        image.onerror = function () { if (window.FX && FX.toast)
            FX.toast('This image cannot be opened in the editor.'); };
        image.src = url;
    }
    function openEditor() {
        imageToCanvas(active.url, function (canvas) {
            editState = { canvas: canvas, flip: false, brightness: 100, contrast: 100, saturation: 100, history: [], future: [], drawing: false };
            if (editor)
                editor.remove();
            editor = document.createElement('div');
            editor.className = 'fx-chat-photo-editor';
            editor.innerHTML = '<section class="fx-chat-photo-editor-panel" role="dialog" aria-modal="true" aria-label="Edit photo"><header><button type="button" data-edit-cancel>Cancel</button><b>Edit photo</b><button type="button" data-edit-save>Save</button></header><div class="fx-chat-editor-stage"><canvas data-edit-canvas></canvas></div><div class="fx-chat-editor-tools"><button data-edit-tool="crop">✂️ Crop</button><button data-edit-tool="rotate">🔄 Rotate</button><button data-edit-tool="flip">↔️ Flip</button><button data-edit-tool="filter">🎨 Filter</button><button data-edit-tool="draw">🖊️ Draw</button><button data-edit-tool="text">🔤 Text</button><button data-edit-tool="undo">↶ Undo</button><button data-edit-tool="redo">↷ Redo</button></div><div class="fx-chat-editor-adjust"><label>Brightness <input type="range" min="50" max="160" value="100" data-edit-adjust="brightness"></label><label>Contrast <input type="range" min="50" max="160" value="100" data-edit-adjust="contrast"></label><label>Saturation <input type="range" min="0" max="200" value="100" data-edit-adjust="saturation"></label></div><p class="fx-chat-editor-note">Save creates an edited copy; the original chat photo stays unchanged.</p></section>';
            document.body.appendChild(editor);
            var display = editor.querySelector('[data-edit-canvas]');
            display.width = canvas.width;
            display.height = canvas.height;
            var ctx = display.getContext('2d');
            function render() { ctx.clearRect(0, 0, display.width, display.height); ctx.save(); ctx.filter = 'brightness(' + editState.brightness + '%) contrast(' + editState.contrast + '%) saturate(' + editState.saturation + '%)'; if (editState.flip) {
                ctx.translate(display.width, 0);
                ctx.scale(-1, 1);
            } ctx.drawImage(editState.canvas, 0, 0, display.width, display.height); ctx.restore(); }
            render();
            var drawing = false;
            display.addEventListener('pointerdown', function (event) { if (!editState.drawing)
                return; var snapshot = document.createElement('canvas'); snapshot.width = editState.canvas.width; snapshot.height = editState.canvas.height; snapshot.getContext('2d').drawImage(editState.canvas, 0, 0); editState.history.push(snapshot); editState.future = []; drawing = true; display.setPointerCapture(event.pointerId); var rect = display.getBoundingClientRect(), x = (event.clientX - rect.left) * display.width / rect.width, y = (event.clientY - rect.top) * display.height / rect.height; var c = editState.canvas.getContext('2d'); c.beginPath(); c.moveTo(x, y); c.lineWidth = Math.max(4, display.width / 180); c.lineCap = 'round'; c.strokeStyle = '#8A45B5'; });
            display.addEventListener('pointermove', function (event) { if (!drawing)
                return; var rect = display.getBoundingClientRect(), x = (event.clientX - rect.left) * display.width / rect.width, y = (event.clientY - rect.top) * display.height / rect.height, c = editState.canvas.getContext('2d'); c.lineTo(x, y); c.stroke(); render(); });
            display.addEventListener('pointerup', function () { drawing = false; });
            editor.addEventListener('click', function (event) {
                if (event.target.closest('[data-edit-cancel]')) {
                    editor.remove();
                    editor = null;
                    return;
                }
                if (event.target.closest('[data-edit-save]')) {
                    display.toBlob(function (blob) { if (!blob) {
                        FX.toast('Could not export the edited image.');
                        return;
                    } download(URL.createObjectURL(blob), 'frnxup-edited-photo.png'); FX.toast('Edited copy saved.'); editor.remove(); editor = null; }, 'image/png');
                    return;
                }
                var tool = event.target.closest('[data-edit-tool]');
                if (!tool)
                    return;
                var name = tool.getAttribute('data-edit-tool');
                if (name !== 'undo' && name !== 'redo' && name !== 'draw') {
                    var snapshot = document.createElement('canvas');
                    snapshot.width = editState.canvas.width;
                    snapshot.height = editState.canvas.height;
                    snapshot.getContext('2d').drawImage(editState.canvas, 0, 0);
                    editState.history.push(snapshot);
                    editState.future = [];
                }
                if (name === 'rotate') {
                    var next = document.createElement('canvas');
                    next.width = editState.canvas.height;
                    next.height = editState.canvas.width;
                    var nctx = next.getContext('2d');
                    nctx.translate(next.width / 2, next.height / 2);
                    nctx.rotate(Math.PI / 2);
                    nctx.drawImage(editState.canvas, -editState.canvas.width / 2, -editState.canvas.height / 2);
                    editState.canvas = next;
                    display.width = next.width;
                    display.height = next.height;
                }
                if (name === 'flip')
                    editState.flip = !editState.flip;
                if (name === 'crop') {
                    var crop = document.createElement('canvas');
                    var side = Math.min(editState.canvas.width, editState.canvas.height);
                    crop.width = side;
                    crop.height = side;
                    crop.getContext('2d').drawImage(editState.canvas, (editState.canvas.width - side) / 2, (editState.canvas.height - side) / 2, side, side, 0, 0, side, side);
                    editState.canvas = crop;
                    display.width = side;
                    display.height = side;
                }
                if (name === 'filter') {
                    editState.saturation = editState.saturation === 100 ? 145 : 100;
                    editor.querySelector('[data-edit-adjust="saturation"]').value = editState.saturation;
                }
                if (name === 'text') {
                    var value = window.prompt('Text to add to the photo:');
                    if (value) {
                        var c = editState.canvas.getContext('2d');
                        c.font = 'bold ' + Math.max(22, Math.round(editState.canvas.width / 22)) + 'px sans-serif';
                        c.textAlign = 'center';
                        c.lineWidth = 4;
                        c.strokeStyle = '#3B214D';
                        c.fillStyle = '#FFFFFF';
                        c.strokeText(value, editState.canvas.width / 2, editState.canvas.height - 30);
                        c.fillText(value, editState.canvas.width / 2, editState.canvas.height - 30);
                    }
                }
                if (name === 'draw') {
                    editState.drawing = !editState.drawing;
                    tool.classList.toggle('is-active', editState.drawing);
                    FX.toast(editState.drawing ? 'Draw on the photo with your finger.' : 'Drawing mode off.');
                }
                if (name === 'undo') {
                    if (editState.history.length) {
                        var current = document.createElement('canvas');
                        current.width = editState.canvas.width;
                        current.height = editState.canvas.height;
                        current.getContext('2d').drawImage(editState.canvas, 0, 0);
                        editState.future.push(current);
                        editState.canvas = editState.history.pop();
                        display.width = editState.canvas.width;
                        display.height = editState.canvas.height;
                    }
                }
                if (name === 'redo') {
                    if (editState.future.length) {
                        var previous = document.createElement('canvas');
                        previous.width = editState.canvas.width;
                        previous.height = editState.canvas.height;
                        previous.getContext('2d').drawImage(editState.canvas, 0, 0);
                        editState.history.push(previous);
                        editState.canvas = editState.future.pop();
                        display.width = editState.canvas.width;
                        display.height = editState.canvas.height;
                    }
                }
                render();
            });
            editor.querySelectorAll('[data-edit-adjust]').forEach(function (input) { input.addEventListener('input', function () { editState[input.getAttribute('data-edit-adjust')] = Number(input.value); render(); }); });
        });
    }
    function createSticker() {
        imageToCanvas(active.url, function (source) {
            var canvas = document.createElement('canvas');
            canvas.width = 512;
            canvas.height = 512;
            var ctx = canvas.getContext('2d');
            var side = Math.min(source.width, source.height);
            var x = (source.width - side) / 2, y = (source.height - side) / 2;
            ctx.save();
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(12, 12, 488, 488, 90) : ctx.rect(12, 12, 488, 488);
            ctx.clip();
            ctx.drawImage(source, x, y, side, side, 12, 12, 488, 488);
            ctx.restore();
            ctx.lineWidth = 18;
            ctx.strokeStyle = '#E8D7F6';
            ctx.beginPath();
            if (ctx.roundRect)
                ctx.roundRect(12, 12, 488, 488, 90);
            else
                ctx.rect(12, 12, 488, 488);
            ctx.stroke();
            canvas.toBlob(function (blob) { if (!blob) {
                FX.toast('Could not create the sticker.');
                return;
            } var url = URL.createObjectURL(blob); var reader = new FileReader(); reader.onload = function () { var list = []; try {
                list = JSON.parse(localStorage.getItem('frnxup:chat-stickers:v1') || '[]');
            }
            catch (_) { } list.unshift({ dataUrl: reader.result, createdAt: new Date().toISOString(), name: 'Frnxup sticker' }); try {
                localStorage.setItem('frnxup:chat-stickers:v1', JSON.stringify(list.slice(0, 100)));
            }
            catch (_) { } download(url, 'frnxup-sticker.png'); FX.toast('Portable PNG sticker created and added to your local sticker collection.'); }; reader.readAsDataURL(blob); }, 'image/png');
        });
    }
    function runAction(action) {
        if (!active)
            return;
        viewer.querySelector('[data-photo-actions]').hidden = true;
        if (action === 'edit') {
            if (active.type === 'image')
                openEditor();
            return;
        }
        if (action === 'save') {
            saveToFrnxup();
            return;
        }
        if (action === 'gallery') {
            download(active.url, 'frnxup-' + (active.type === 'video' ? 'video-' : 'photo-') + Date.now() + (active.type === 'video' ? '.mp4' : '.jpg'));
            return;
        }
        if (action === 'delete') {
            deletePhoto();
            return;
        }
        if (action === 'rotate') {
            if (active.type !== 'image')
                return;
            imageToCanvas(active.url, function (canvas) { var out = document.createElement('canvas'); out.width = canvas.height; out.height = canvas.width; var ctx = out.getContext('2d'); ctx.translate(out.width / 2, out.height / 2); ctx.rotate(Math.PI / 2); ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2); out.toBlob(function (blob) { if (blob)
                download(URL.createObjectURL(blob), 'frnxup-rotated-photo.png'); FX.toast('Rotated copy created.'); }, 'image/png'); });
            return;
        }
        if (action === 'sticker') {
            if (active.type === 'image')
                createSticker();
            return;
        }
        if (action === 'share') {
            if (navigator.share)
                navigator.share({ title: active.type === 'video' ? 'Frnxup video' : 'Frnxup photo', url: active.url }).catch(function () { });
            else
                download(active.url, active.type === 'video' ? 'frnxup-shared-video.mp4' : 'frnxup-shared-photo.jpg');
            return;
        }
        if (action === 'report')
            reportPhoto();
    }
    root.addEventListener('click', function (event) {
        var media = event.target.closest('.message-bubble img,.message-bubble video');
        if (!media || media.closest('.message-reply-preview,.fx-message-link-previews,.fx-system-card'))
            return;
        event.preventDefault();
        event.stopPropagation();
        openViewer(media);
    });
})();
