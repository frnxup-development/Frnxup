(function () {
    'use strict';
    // These small fallbacks keep the composer usable in older Chrome/Opera releases.
    if (window.Element && !Element.prototype.closest) {
        Element.prototype.closest = function (selector) { var node = this; while (node && node.nodeType === 1) {
            var matches = node.matches || node.msMatchesSelector || node.webkitMatchesSelector;
            if (matches && matches.call(node, selector))
                return node;
            node = node.parentElement || node.parentNode;
        } return null; };
    }
    if (window.NodeList && !NodeList.prototype.forEach)
        NodeList.prototype.forEach = Array.prototype.forEach;
    if (window.HTMLCollection && !HTMLCollection.prototype.forEach)
        HTMLCollection.prototype.forEach = Array.prototype.forEach;
    function closestEditor(node) { return node && node.closest ? node.closest('.fx-create-post-modal') : null; }
    function safeText(value) { return String(value == null ? '' : value).trim(); }
    function showPanel(editor, name) {
        var details = editor.querySelector('[data-fx-composer-details]');
        if (!details)
            return null;
        details.hidden = false;
        details.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) {
            panel.hidden = panel.getAttribute('data-fx-composer-panel') !== name;
        });
        var panel = details.querySelector('[data-fx-composer-panel="' + name + '"]');
        if (panel) {
            var focus = panel.querySelector('input:not([type=file]),select,button');
            if (focus)
                setTimeout(function () { focus.focus(); }, 40);
        }
        return panel;
    }
    function field(editor, name) { return editor.querySelector('[data-fx-' + name + ']'); }
    function ensureHidden(editor, key) {
        var input = editor.querySelector('[data-fx-meta-' + key + ']');
        if (!input) {
            input = document.createElement('input');
            input.type = 'hidden';
            input.setAttribute('data-fx-meta-' + key, '');
            editor.appendChild(input);
        }
        return input;
    }
    function appendText(editor, text) {
        var textarea = editor.querySelector('[data-fx-composer-text]');
        if (!textarea || !text)
            return;
        var start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
        var end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length;
        var before = textarea.value.slice(0, start), after = textarea.value.slice(end);
        var prefix = before && !/\s$/.test(before) ? ' ' : '';
        var suffix = after && !/^\s/.test(after) ? ' ' : '';
        textarea.value = before + prefix + text + suffix + after;
        var cursor = (before + prefix + text + suffix).length;
        textarea.focus();
        try {
            textarea.setSelectionRange(cursor, cursor);
        }
        catch (_) { }
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function toast(message) {
        if (window.FX && typeof window.FX.toast === 'function')
            window.FX.toast(message);
        else
            alert(message);
    }
    function addFileToInput(input, file) {
        if (!input || !file || !window.DataTransfer)
            return false;
        try {
            var transfer = new DataTransfer();
            if (input.files)
                Array.prototype.forEach.call(input.files, function (item) { transfer.items.add(item); });
            transfer.items.add(file);
            input.files = transfer.files;
            input.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
        }
        catch (_) {
            return false;
        }
    }
    function chooseMedia(editor, mode) {
        var input = editor.querySelector('[data-fx-composer-media]');
        if (!input)
            return;
        input.accept = mode === 'video' ? 'video/*' : 'image/*,video/*';
        input.multiple = true;
        input.click();
    }
    function openCamera(editor, mode) {
        var input = editor.querySelector('[data-fx-composer-media]');
        if (!input) {
            toast('Camera is not available in this editor.');
            return;
        }
        if (window.FXCamera && typeof window.FXCamera.open === 'function') {
            window.FXCamera.open({ mode: mode || 'all', onFile: function (file) {
                    if (!addFileToInput(input, file))
                        toast('Please choose the photo or video from your device instead.');
                } });
        }
        else {
            toast('Camera access is not available on this device. Use Photos/Videos instead.');
        }
    }
    function openAction(editor, action) {
        var media = editor.querySelector('[data-fx-composer-media]');
        if (action === 'photo') {
            chooseMedia(editor, 'all');
            return;
        }
        if (action === 'video') {
            chooseMedia(editor, 'video');
            return;
        }
        if (action === 'camera') {
            openCamera(editor, 'all');
            return;
        }
        if (action === 'reel') {
            location.href = '/Reels/index.html?create=1';
            return;
        }
        if (action === 'poll') {
            var poll = editor.querySelector('#poll-builder');
            if (poll) {
                poll.hidden = false;
                poll.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                var question = poll.querySelector('#poll-question');
                if (question)
                    question.focus();
            }
            else
                toast('Polls are available on Live Feed and Page posts. Room message polls are not enabled yet.');
            return;
        }
        if (action === 'location') {
            var locationPanel = showPanel(editor, 'location');
            var locationInput = locationPanel && locationPanel.querySelector('input');
            if (locationInput)
                locationInput.focus();
            return;
        }
        if (action === 'music') {
            var musicPanel = showPanel(editor, 'music');
            var musicInput = musicPanel && musicPanel.querySelector('[data-fx-music-file]');
            if (musicInput)
                musicInput.click();
            return;
        }
        if (action === 'tag') {
            showPanel(editor, 'tag');
            return;
        }
        if (action === 'feeling') {
            showPanel(editor, 'feeling');
            return;
        }
        if (action === 'event') {
            showPanel(editor, 'event');
            return;
        }
        if (action === 'live') {
            toast('Live broadcasting has not been connected to this Frnxup project yet. Your other post options are ready to use.');
            return;
        }
    }
    document.addEventListener('click', function (event) {
        var bg = event.target.closest('[data-post-bg]');
        if (bg) {
            var bgEditor = closestEditor(bg);
            if (!bgEditor)
                return;
            var value = bg.getAttribute('data-post-bg') || '#FBF8FE';
            var textarea = bgEditor.querySelector('[data-fx-composer-text]');
            if (textarea)
                textarea.style.backgroundColor = value;
            ensureHidden(bgEditor, 'background').value = value;
            bgEditor.querySelectorAll('[data-post-bg]').forEach(function (button) { button.classList.toggle('is-active', button === bg); });
            return;
        }
        var actionButton = event.target.closest('[data-fx-composer-action]');
        if (actionButton) {
            var editor = closestEditor(actionButton);
            if (editor) {
                event.preventDefault();
                openAction(editor, actionButton.getAttribute('data-fx-composer-action'));
            }
            return;
        }
        var addTag = event.target.closest('[data-fx-add-tag]');
        if (addTag) {
            var tagEditor = closestEditor(addTag);
            if (!tagEditor)
                return;
            var tagInput = tagEditor.querySelector('[data-fx-tag-input]');
            var tag = safeText(tagInput && tagInput.value).replace(/^@+/, '').replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 40);
            if (!tag) {
                toast('Enter a Frnxup username to tag.');
                return;
            }
            var tagsField = ensureHidden(tagEditor, 'tagged-people');
            var tags = tagsField.value ? tagsField.value.split(',').filter(Boolean) : [];
            if (tags.indexOf(tag) === -1)
                tags.push(tag);
            tagsField.value = tags.join(',');
            var tagsHost = tagEditor.querySelector('[data-fx-tag-list]');
            if (tagsHost)
                tagsHost.innerHTML = tags.map(function (name) { return '<span class="fx-composer-tag">@' + name.replace(/[&<>"']/g, '') + '</span>'; }).join('');
            if (tagInput)
                tagInput.value = '';
            appendText(tagEditor, '@' + tag);
            toast('Added @' + tag + ' to this post.');
            return;
        }
        var feeling = event.target.closest('[data-fx-feeling]');
        if (feeling) {
            var feelingEditor = closestEditor(feeling);
            if (!feelingEditor)
                return;
            ensureHidden(feelingEditor, 'feeling').value = feeling.getAttribute('data-fx-feeling') || '';
            feelingEditor.querySelectorAll('[data-fx-feeling]').forEach(function (button) { button.classList.toggle('is-selected', button === feeling); });
            appendText(feelingEditor, feeling.getAttribute('data-fx-feeling') || '');
            toast('Feeling added to your post.');
            return;
        }
        var addEvent = event.target.closest('[data-fx-add-event]');
        if (addEvent) {
            var eventEditor = closestEditor(addEvent);
            if (!eventEditor)
                return;
            var title = safeText((eventEditor.querySelector('[data-fx-event-title]') || {}).value);
            var date = safeText((eventEditor.querySelector('[data-fx-event-date]') || {}).value);
            var place = safeText((eventEditor.querySelector('[data-fx-event-location]') || {}).value);
            if (!title || !date) {
                toast('Enter the event name and date.');
                return;
            }
            ensureHidden(eventEditor, 'event-title').value = title;
            ensureHidden(eventEditor, 'event-date').value = date;
            ensureHidden(eventEditor, 'event-location').value = place;
            ensureHidden(eventEditor, 'event-date').value = date;
            ensureHidden(eventEditor, 'event-location').value = place;
            appendText(eventEditor, '📅 ' + title + ' · ' + new Date(date).toLocaleString() + (place ? ' · ' + place : ''));
            addEvent.classList.add('is-selected');
            addEvent.textContent = 'Event details added ✓';
            toast('Event details added to this post.');
        }
    });
    document.addEventListener('change', function (event) {
        var musicInput = event.target.closest('[data-fx-music-file]');
        if (!musicInput)
            return;
        var editor = closestEditor(musicInput);
        var file = musicInput.files && musicInput.files[0];
        if (!editor || !file)
            return;
        if (!file.type || file.type.indexOf('audio/') !== 0) {
            musicInput.value = '';
            toast('Choose an audio file.');
            return;
        }
        if (file.size > 30 * 1024 * 1024) {
            musicInput.value = '';
            toast('Music files must be 30 MB or smaller.');
            return;
        }
        var preview = editor.querySelector('[data-fx-music-preview]');
        if (!preview) {
            preview = document.createElement('div');
            preview.className = 'fx-composer-music-preview';
            preview.setAttribute('data-fx-music-preview', '');
            musicInput.parentNode.appendChild(preview);
        }
        var url = URL.createObjectURL(file);
        preview.innerHTML = '<b>Selected music</b><span>' + file.name.replace(/[&<>"']/g, '') + '</span><audio controls preload="metadata" src="' + url + '"></audio>';
    });
    document.addEventListener('input', function (event) {
        var textarea = event.target.closest('[data-fx-composer-text]');
        if (!textarea)
            return;
        var editor = closestEditor(textarea);
        var counter = editor && editor.querySelector('[data-fx-composer-counter]');
        if (counter)
            counter.textContent = String(textarea.value.length) + '/' + String(textarea.maxLength || 5000);
    });
    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('.fx-create-post-modal').forEach(function (editor) {
            ensureHidden(editor, 'tagged-people');
            ensureHidden(editor, 'feeling');
            ensureHidden(editor, 'event-title');
            ensureHidden(editor, 'event-date');
            ensureHidden(editor, 'event-location');
            ensureHidden(editor, 'background');
            var defaultBg = editor.querySelector('[data-post-bg]');
            if (defaultBg)
                ensureHidden(editor, 'background').value = defaultBg.getAttribute('data-post-bg');
        });
    });
})();
