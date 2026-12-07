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
/* Shared upload preview, swipeable photo carousel, lightbox and device-save helpers. */
(function () {
    var galleries = new Map();
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var prettySize = function (bytes) { return bytes < 1024 * 1024 ? "".concat(Math.max(1, Math.round(bytes / 1024)), " KB") : "".concat((bytes / 1024 / 1024).toFixed(1), " MB"); };
    function cleanDownloadName(value, mimeType) {
        if (mimeType === void 0) { mimeType = ''; }
        var name = String(value || 'frnxup-media').split(/[\\/]/).pop().replace(/[^a-z0-9._-]/gi, '_');
        if (!name || name === '.')
            name = 'frnxup-media';
        if (!/\.[a-z0-9]{2,5}$/i.test(name)) {
            var extension = ({
                'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
                'image/gif': 'gif', 'image/avif': 'avif', 'video/mp4': 'mp4',
                'video/webm': 'webm'
            })[String(mimeType || '').split(';')[0].toLowerCase()] || 'jpg';
            name += ".".concat(extension);
        }
        return name;
    }
    // Start a browser download directly from the user's Save action. Frnxup does
    // not show its own file-picker/confirmation dialog; Android/Chrome may still
    // display its native download-location chooser according to browser settings.
    function save(url_1) {
        return __awaiter(this, arguments, void 0, function (url, filename) {
            var response, blob, objectUrl_1, anchor, error_1, fallback;
            var _a, _b, _c, _d;
            if (filename === void 0) { filename = 'frnxup-media'; }
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (!url)
                            return [2 /*return*/, false];
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, fetch(url, { mode: 'cors', credentials: 'omit', cache: 'force-cache' })];
                    case 2:
                        response = _e.sent();
                        if (!response.ok)
                            throw new Error("Download failed (".concat(response.status, ")."));
                        return [4 /*yield*/, response.blob()];
                    case 3:
                        blob = _e.sent();
                        if (!blob.size)
                            throw new Error('The downloaded file was empty.');
                        objectUrl_1 = URL.createObjectURL(blob);
                        anchor = document.createElement('a');
                        anchor.href = objectUrl_1;
                        anchor.download = cleanDownloadName(filename, blob.type);
                        anchor.hidden = true;
                        anchor.rel = 'noopener';
                        document.body.append(anchor);
                        anchor.click();
                        anchor.remove();
                        window.setTimeout(function () { return URL.revokeObjectURL(objectUrl_1); }, 60000);
                        (_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.toast) === null || _b === void 0 ? void 0 : _b.call(_a, 'Download started. Check your Downloads folder.');
                        return [2 /*return*/, true];
                    case 4:
                        error_1 = _e.sent();
                        fallback = document.createElement('a');
                        fallback.href = url;
                        fallback.download = cleanDownloadName(filename);
                        fallback.rel = 'noopener';
                        fallback.target = '_blank';
                        fallback.hidden = true;
                        document.body.append(fallback);
                        fallback.click();
                        fallback.remove();
                        (_d = (_c = window.FX) === null || _c === void 0 ? void 0 : _c.toast) === null || _d === void 0 ? void 0 : _d.call(_c, 'Download requested. Your browser may ask where to save the file.');
                        return [2 /*return*/, false];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    var lightboxLayer = null;
    var lightboxState = { items: [], index: 0, title: 'Photo gallery' };
    function renderLightbox() {
        if (!lightboxLayer)
            return;
        var items = lightboxState.items, index = lightboxState.index, title = lightboxState.title;
        var item = items[index];
        if (!item)
            return;
        lightboxLayer.querySelector('.fx-lightbox-title').textContent = title;
        lightboxLayer.querySelector('.fx-lightbox-stage').innerHTML = item.type === 'video'
            ? "<video controls autoplay muted playsinline preload=\"metadata\" src=\"".concat(esc(item.url), "\"></video>")
            : "<img src=\"".concat(esc(item.url), "\" alt=\"Photo ").concat(index + 1, " of ").concat(items.length, "\">");
        lightboxLayer.querySelector('.fx-lightbox-count').textContent = "".concat(index + 1, " / ").concat(items.length);
        lightboxLayer.querySelector('.fx-lightbox-prev').disabled = index === 0;
        lightboxLayer.querySelector('.fx-lightbox-next').disabled = index >= items.length - 1;
        lightboxLayer.querySelector('.fx-lightbox-save').disabled = !item.url;
        lightboxLayer.querySelector('.fx-lightbox-thumbs').innerHTML = items.map(function (photo, photoIndex) { return "\n      <button type=\"button\" class=\"fx-lightbox-thumb ".concat(photoIndex === index ? 'active' : '', "\" data-fx-lightbox-index=\"").concat(photoIndex, "\" aria-label=\"Show photo ").concat(photoIndex + 1, "\" aria-current=\"").concat(photoIndex === index ? 'true' : 'false', "\">\n        <img src=\"").concat(esc(photo.url), "\" alt=\"\">\n      </button>"); }).join('');
        var activeThumb = lightboxLayer.querySelector('.fx-lightbox-thumb.active');
        activeThumb === null || activeThumb === void 0 ? void 0 : activeThumb.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    function ensureLightbox() {
        if (lightboxLayer)
            return;
        lightboxLayer = document.createElement('div');
        lightboxLayer.className = 'fx-lightbox fx-photo-lightbox';
        lightboxLayer.innerHTML = "<div class=\"fx-lightbox-panel\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Photo gallery viewer\">\n      <header><b class=\"fx-lightbox-title\"></b><span class=\"fx-lightbox-count\"></span><button type=\"button\" class=\"fx-lightbox-close\" aria-label=\"Close gallery\">\u00D7</button></header>\n      <div class=\"fx-lightbox-stage\" tabindex=\"0\"></div>\n      <nav class=\"fx-lightbox-thumbs\" aria-label=\"Gallery photos\"></nav>\n      <footer><button type=\"button\" class=\"fx-lightbox-prev\" aria-label=\"Previous photo\">\u2039</button><button type=\"button\" class=\"fx-lightbox-next\" aria-label=\"Next photo\">\u203A</button><button type=\"button\" class=\"fx-lightbox-save\">\u2193 Download photo</button></footer>\n    </div>";
        document.body.append(lightboxLayer);
        lightboxLayer.addEventListener('click', function (event) {
            var items = lightboxState.items, index = lightboxState.index;
            if (event.target === lightboxLayer || event.target.closest('.fx-lightbox-close')) {
                lightboxLayer.classList.remove('open');
                return;
            }
            var thumb = event.target.closest('[data-fx-lightbox-index]');
            if (thumb) {
                lightboxState.index = Number(thumb.dataset.fxLightboxIndex) || 0;
                renderLightbox();
                return;
            }
            if (event.target.closest('.fx-lightbox-prev') && index > 0) {
                lightboxState.index--;
                renderLightbox();
                return;
            }
            if (event.target.closest('.fx-lightbox-next') && index < items.length - 1) {
                lightboxState.index++;
                renderLightbox();
                return;
            }
            if (event.target.closest('.fx-lightbox-save')) {
                var item = items[lightboxState.index];
                if (item)
                    save(item.url, item.name || "frnxup-".concat(lightboxState.index + 1, ".").concat(item.type === 'video' ? 'mp4' : 'jpg'));
            }
        });
        var stage = lightboxLayer.querySelector('.fx-lightbox-stage');
        var startX = 0, startY = 0;
        stage.addEventListener('pointerdown', function (event) { startX = event.clientX; startY = event.clientY; });
        stage.addEventListener('pointerup', function (event) {
            var dx = event.clientX - startX, dy = event.clientY - startY;
            if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25)
                return;
            if (dx < 0 && lightboxState.index < lightboxState.items.length - 1)
                lightboxState.index++;
            if (dx > 0 && lightboxState.index > 0)
                lightboxState.index--;
            renderLightbox();
        });
        document.addEventListener('keydown', function (event) {
            if (!(lightboxLayer === null || lightboxLayer === void 0 ? void 0 : lightboxLayer.classList.contains('open')))
                return;
            if (event.key === 'Escape')
                lightboxLayer.classList.remove('open');
            if (event.key === 'ArrowLeft' && lightboxState.index > 0) {
                lightboxState.index--;
                renderLightbox();
            }
            if (event.key === 'ArrowRight' && lightboxState.index < lightboxState.items.length - 1) {
                lightboxState.index++;
                renderLightbox();
            }
        });
    }
    function openGallery(key, start, title) {
        if (start === void 0) { start = 0; }
        if (title === void 0) { title = 'Photo gallery'; }
        var items = galleries.get(String(key));
        if (!(items === null || items === void 0 ? void 0 : items.length))
            return;
        lightboxState = { items: items, index: Math.max(0, Math.min(Number(start) || 0, items.length - 1)), title: title };
        ensureLightbox();
        renderLightbox();
        lightboxLayer.classList.add('open');
    }
    function renderCarousel(root, index) {
        var _a;
        var key = root === null || root === void 0 ? void 0 : root.dataset.fxPhotoCarousel;
        var items = galleries.get(String(key)) || [];
        if (!root || !items.length)
            return;
        var selected = Math.max(0, Math.min(Number(index) || 0, items.length - 1));
        root.dataset.fxPhotoIndex = String(selected);
        var item = items[selected];
        var image = root.querySelector('[data-fx-photo-main]');
        if (image && image.src !== item.url)
            image.src = item.url;
        if (image)
            image.alt = "Photo ".concat(selected + 1, " of ").concat(items.length);
        var count = root.querySelector('.fx-photo-count');
        if (count)
            count.textContent = "".concat(selected + 1, " / ").concat(items.length);
        var stage = root.querySelector('[data-fx-photo-stage]');
        if (stage)
            stage.setAttribute('aria-label', "Photo ".concat(selected + 1, " of ").concat(items.length));
        root.querySelectorAll('[data-fx-photo-index]').forEach(function (button) {
            var active = Number(button.dataset.fxPhotoIndex) === selected;
            button.classList.toggle('active', active);
            button.setAttribute('aria-current', active ? 'true' : 'false');
        });
        var previous = root.querySelector('[data-fx-photo-action="prev"]');
        var next = root.querySelector('[data-fx-photo-action="next"]');
        if (previous)
            previous.disabled = selected === 0;
        if (next)
            next.disabled = selected === items.length - 1;
        (_a = root.querySelector('.fx-photo-thumbs [data-fx-photo-index].active')) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
    function carousel(items, key, title) {
        if (title === void 0) { title = 'Photos in post'; }
        var clean = (items || []).filter(function (item) { return (item === null || item === void 0 ? void 0 : item.url) && item.type !== 'video'; });
        if (!clean.length)
            return '';
        galleries.set(String(key), clean);
        var thumbnails = clean.map(function (item, index) { return "<button type=\"button\" class=\"fx-photo-thumb ".concat(index === 0 ? 'active' : '', "\" data-fx-photo-index=\"").concat(index, "\" aria-label=\"Show photo ").concat(index + 1, "\" aria-current=\"").concat(index === 0 ? 'true' : 'false', "\"><img loading=\"lazy\" decoding=\"async\" src=\"").concat(esc(item.url), "\" alt=\"\"></button>"); }).join('');
        return "<section class=\"fx-photo-carousel\" data-fx-photo-carousel=\"".concat(esc(key), "\" data-fx-photo-index=\"0\" data-gallery-title=\"").concat(esc(title), "\" aria-label=\"Post photo gallery\">\n      <div class=\"fx-photo-stage\" data-fx-photo-stage tabindex=\"0\" role=\"group\" aria-roledescription=\"carousel\" aria-label=\"Photo 1 of ").concat(clean.length, "\">\n        <img data-fx-photo-main src=\"").concat(esc(clean[0].url), "\" alt=\"Photo 1 of ").concat(clean.length, "\" decoding=\"async\">\n        <span class=\"fx-photo-count\" aria-live=\"polite\">1 / ").concat(clean.length, "</span>\n        <button type=\"button\" class=\"fx-photo-arrow fx-photo-prev\" data-fx-photo-action=\"prev\" aria-label=\"Previous photo\" disabled>\u2039</button>\n        <button type=\"button\" class=\"fx-photo-arrow fx-photo-next\" data-fx-photo-action=\"next\" aria-label=\"Next photo\" ").concat(clean.length < 2 ? 'disabled' : '', ">\u203A</button>\n        <button type=\"button\" class=\"fx-photo-fullscreen\" data-fx-photo-action=\"fullscreen\" aria-label=\"Open full-screen photo gallery\">\u26F6</button>\n      </div>\n      ").concat(clean.length > 1 ? "<div class=\"fx-photo-thumbs\" aria-label=\"Choose a photo\">".concat(thumbnails, "</div><div class=\"fx-photo-hint\"><span aria-hidden=\"true\">\u24D8</span> Swipe left or right to view all ").concat(clean.length, " photos</div>") : '', "\n    </section>");
    }
    function collage(items, key, title) {
        if (title === void 0) { title = 'Post photos'; }
        var clean = (items || []).filter(function (item) { return item === null || item === void 0 ? void 0 : item.url; });
        if (!clean.length)
            return '';
        galleries.set(String(key), clean);
        var visible = clean.slice(0, 4);
        var countClass = clean.length === 1 ? 'one' : clean.length === 2 ? 'two' : clean.length === 3 ? 'three' : 'four';
        var videoClass = clean.length === 1 && clean[0].type === 'video' ? 'fx-single-video' : '';
        return "<div class=\"fx-collage ".concat(countClass, " ").concat(videoClass, "\" data-gallery-title=\"").concat(esc(title), "\">").concat(visible.map(function (item, index) {
            var media = item.type === 'video'
                ? "<video class=\"fx-inline-post-video\" src=\"".concat(esc(item.url), "\" muted autoplay controls playsinline preload=\"metadata\" aria-label=\"Post video. Use controls to pause or turn sound on.\"></video>")
                : "<img loading=\"lazy\" src=\"".concat(esc(item.url), "\" alt=\"Photo ").concat(index + 1, "\">");
            var more = index === 3 && clean.length > 4 ? "<span class=\"fx-collage-more\">+".concat(clean.length - 4, "</span>") : '';
            if (item.type === 'video')
                return "<div class=\"fx-collage-tile fx-video-tile\" data-fx-gallery=\"".concat(esc(key), "\" data-fx-index=\"").concat(index, "\">").concat(media).concat(more, "</div>");
            return "<button type=\"button\" class=\"fx-collage-tile\" data-fx-gallery=\"".concat(esc(key), "\" data-fx-index=\"").concat(index, "\" aria-label=\"Preview media ").concat(index + 1, "\">").concat(media).concat(more, "</button>");
        }).join(''), "</div><div class=\"fx-media-save-row\"><button type=\"button\" class=\"fx-save-gallery\" data-fx-save-gallery=\"").concat(esc(key), "\">\u2193 Preview & download photos</button><small>").concat(clean.length, " ").concat(clean.length === 1 ? 'item' : 'items', " \u00B7 Tap to preview</small></div>");
    }
    function buildPreview(input) {
        var _a;
        var host = input.closest('.field') || input.closest('.fx-file-label') || input.parentElement;
        if (!host || input.hidden || host.hidden || input.closest('[hidden]'))
            return;
        var panel = (_a = host.parentElement) === null || _a === void 0 ? void 0 : _a.querySelector(".fx-upload-preview[data-for=\"".concat(CSS.escape(input.id || ''), "\"]"));
        if (!panel) {
            panel = document.createElement('div');
            panel.className = 'fx-upload-preview';
            panel.dataset.for = input.id || "upload-".concat(Math.random().toString(36).slice(2));
            var placement = host.classList.contains('fx-file-label') ? host.parentElement : host;
            placement.insertAdjacentElement('afterend', panel);
        }
        input.addEventListener('change', function () {
            (panel._fxObjectUrls || []).forEach(function (url) { return URL.revokeObjectURL(url); });
            panel._fxObjectUrls = [];
            panel.replaceChildren();
            var files = __spreadArray([], __read((input.files || [])), false);
            if (!files.length)
                return;
            var imageFiles = files.filter(function (file) { return file.type.startsWith('image/'); });
            var videoFiles = files.filter(function (file) { return file.type.startsWith('video/'); });
            if (input.multiple && (files.length > 20 || videoFiles.length || imageFiles.length !== files.length)) {
                var message = videoFiles.length ? 'Choose up to 20 photos, or choose one video separately.' : 'A post can contain at most 20 photos.';
                panel.innerHTML = "<p class=\"fx-upload-error\">".concat(message, "</p>");
                input.value = '';
                return;
            }
            if (videoFiles.length > 1 || (videoFiles.length && imageFiles.length)) {
                panel.innerHTML = '<p class="fx-upload-error">Choose one video or a group of photos. You cannot mix video and photos in one post.</p>';
                input.value = '';
                return;
            }
            var title = document.createElement('div');
            title.className = 'fx-upload-preview-heading';
            title.textContent = "".concat(files.length, " ").concat(files.length === 1 ? 'file selected' : 'files selected', " \u00B7 preview before sharing");
            panel.append(title);
            var grid = document.createElement('div');
            grid.className = 'fx-upload-preview-grid';
            files.forEach(function (file, index) {
                var url = URL.createObjectURL(file);
                panel._fxObjectUrls.push(url);
                var card = document.createElement('div');
                card.className = 'fx-upload-preview-card';
                var media = file.type.startsWith('video/') ? document.createElement('video') : file.type.startsWith('image/') ? document.createElement('img') : document.createElement('div');
                if (media.tagName === 'VIDEO') {
                    media.src = url;
                    media.controls = true;
                    media.playsInline = true;
                }
                else if (media.tagName === 'IMG') {
                    media.src = url;
                    media.alt = "Selected upload ".concat(index + 1);
                }
                else {
                    media.className = 'fx-upload-file-icon';
                    media.textContent = file.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'FILE';
                }
                var meta = document.createElement('div');
                meta.className = 'fx-upload-preview-meta';
                meta.innerHTML = "<span>".concat(esc(file.name), "<small>").concat(prettySize(file.size), "</small></span>");
                var saveButton = document.createElement('button');
                saveButton.type = 'button';
                saveButton.textContent = '↓ Save preview';
                saveButton.addEventListener('click', function () { return save(url, file.name); });
                meta.append(saveButton);
                card.append(media, meta);
                grid.append(card);
            });
            panel.append(grid);
            if (input.multiple) {
                var note = document.createElement('small');
                note.className = 'fx-upload-preview-note';
                note.textContent = 'After publishing, photos appear in a swipeable gallery with thumbnails. Select up to 20 photos.';
                panel.append(note);
            }
        });
    }
    var swipeState = null;
    document.addEventListener('pointerdown', function (event) {
        var stage = event.target.closest('[data-fx-photo-stage]');
        if (stage && event.pointerType !== 'mouse')
            swipeState = { stage: stage, x: event.clientX, y: event.clientY };
    }, { passive: true });
    document.addEventListener('pointerup', function (event) {
        var _a;
        if (!swipeState)
            return;
        var stage = swipeState.stage, x = swipeState.x, y = swipeState.y;
        swipeState = null;
        var dx = event.clientX - x, dy = event.clientY - y;
        if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.2)
            return;
        var current = Number(((_a = stage.closest('[data-fx-photo-carousel]')) === null || _a === void 0 ? void 0 : _a.dataset.fxPhotoIndex) || 0);
        renderCarousel(stage.closest('[data-fx-photo-carousel]'), current + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('click', function (event) {
        var _a;
        var photoAction = event.target.closest('[data-fx-photo-action]');
        if (photoAction) {
            event.preventDefault();
            event.stopPropagation();
            var root = photoAction.closest('[data-fx-photo-carousel]');
            var key = root === null || root === void 0 ? void 0 : root.dataset.fxPhotoCarousel;
            var index = Number((root === null || root === void 0 ? void 0 : root.dataset.fxPhotoIndex) || 0);
            if (photoAction.dataset.fxPhotoAction === 'prev')
                renderCarousel(root, index - 1);
            else if (photoAction.dataset.fxPhotoAction === 'next')
                renderCarousel(root, index + 1);
            else if (photoAction.dataset.fxPhotoAction === 'fullscreen')
                openGallery(key, index, (root === null || root === void 0 ? void 0 : root.dataset.galleryTitle) || 'Photo gallery');
            return;
        }
        var thumb = event.target.closest('[data-fx-photo-index]');
        if (thumb && thumb.closest('[data-fx-photo-carousel]')) {
            event.preventDefault();
            renderCarousel(thumb.closest('[data-fx-photo-carousel]'), Number(thumb.dataset.fxPhotoIndex));
            return;
        }
        var stage = event.target.closest('[data-fx-photo-stage]');
        if (stage && !event.target.closest('button')) {
            var root = stage.closest('[data-fx-photo-carousel]');
            openGallery(root === null || root === void 0 ? void 0 : root.dataset.fxPhotoCarousel, Number((root === null || root === void 0 ? void 0 : root.dataset.fxPhotoIndex) || 0), (root === null || root === void 0 ? void 0 : root.dataset.galleryTitle) || 'Photo gallery');
            return;
        }
        var tile = event.target.closest('[data-fx-gallery]');
        if (tile) {
            if (event.target.closest('.fx-inline-post-video'))
                return;
            openGallery(tile.dataset.fxGallery, Number(tile.dataset.fxIndex), ((_a = tile.closest('.fx-collage')) === null || _a === void 0 ? void 0 : _a.dataset.galleryTitle) || 'Photo gallery');
            return;
        }
        var saveButton = event.target.closest('[data-fx-save-gallery]');
        if (saveButton) {
            var items = galleries.get(saveButton.dataset.fxSaveGallery) || [];
            if (items.length === 1)
                save(items[0].url, items[0].name || 'frnxup-photo.jpg');
            else
                openGallery(saveButton.dataset.fxSaveGallery, 0, 'Save each photo from the preview');
        }
    });
    document.addEventListener('keydown', function (event) {
        var _a, _b;
        var stage = (_b = (_a = event.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, '[data-fx-photo-stage]');
        if (!stage || !['ArrowLeft', 'ArrowRight'].includes(event.key))
            return;
        event.preventDefault();
        var root = stage.closest('[data-fx-photo-carousel]');
        renderCarousel(root, Number((root === null || root === void 0 ? void 0 : root.dataset.fxPhotoIndex) || 0) + (event.key === 'ArrowRight' ? 1 : -1));
    });
    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('input[type="file"]').forEach(buildPreview);
    });
    window.addEventListener('pagehide', function () {
        document.querySelectorAll('.fx-upload-preview').forEach(function (panel) { return (panel._fxObjectUrls || []).forEach(function (url) { return URL.revokeObjectURL(url); }); });
    });
    window.FXMediaTools = { save: save, collage: collage, carousel: carousel, openGallery: openGallery, galleries: galleries };
})();
