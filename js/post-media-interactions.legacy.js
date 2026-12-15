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
/* Frnxup multi-media collage and vertical viewer.
   The collage keeps the existing shared post reaction row; each opened media item has its own Like.
   Media navigation is native vertical scrolling with snap-to-item panels, never horizontal swiping. */
(function () {
    'use strict';
    if (window.FXPostMediaInteractions)
        return;
    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
    }
    function fmt(value) {
        var n = Math.max(0, Number(value) || 0);
        if (n >= 1000000)
            return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        if (n >= 1000)
            return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
        return String(n);
    }
    var galleries = new Map();
    var modePromise = null;
    var modeLoadedAt = 0;
    var MODE_CACHE_MS = 15000;
    var viewer = null;
    var active = null;
    var opener = null;
    var scrollTick = false;
    function matches(element, selector) {
        if (!element || element.nodeType !== 1)
            return false;
        var fn = element.matches || element.msMatchesSelector || element.webkitMatchesSelector;
        return fn ? fn.call(element, selector) : false;
    }
    function closest(element, selector) {
        while (element && element !== document) {
            if (matches(element, selector))
                return element;
            element = element.parentNode;
        }
        return null;
    }
    function getMode(force) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (!force && modePromise && Date.now() - modeLoadedAt < MODE_CACHE_MS)
                    return [2 /*return*/, modePromise];
                modeLoadedAt = Date.now();
                modePromise = (function () {
                    return __awaiter(this, void 0, void 0, function () {
                        var result, error_1;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 2, , 3]);
                                    return [4 /*yield*/, window.FX.client.rpc('frnxup_get_posts_interactions_flow')];
                                case 1:
                                    result = _a.sent();
                                    if (result.error)
                                        throw result.error;
                                    return [2 /*return*/, result.data === 'stacked' ? 'stacked' : 'gallery'];
                                case 2:
                                    error_1 = _a.sent();
                                    console.warn('Posts Interactions Flow unavailable; using the default collage.', error_1 && error_1.message ? error_1.message : error_1);
                                    return [2 /*return*/, 'gallery'];
                                case 3: return [2 /*return*/];
                            }
                        });
                    });
                })();
                return [2 /*return*/, modePromise];
            });
        });
    }
    function loadCounts(ids, scope) {
        return __awaiter(this, void 0, void 0, function () {
            var rpc, result, counts, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!ids.length || !window.FX || !window.FX.client)
                            return [2 /*return*/, new Map()];
                        rpc = scope === 'room' ? 'frnxup_room_message_media_action_counts' : 'frnxup_post_media_action_counts';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, window.FX.client.rpc(rpc, { p_media_ids: ids })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        counts = new Map();
                        (result.data || []).forEach(function (row) {
                            counts.set(String(row.media_id), {
                                likes: Number(row.likes_count || 0),
                                comments: Number(row.comments_count || 0),
                                saves: Number(row.saves_count || 0),
                                shares: Number(row.shares_count || 0),
                                liked: !!row.user_liked,
                                saved: !!row.user_saved
                            });
                        });
                        return [2 /*return*/, counts];
                    case 3:
                        error_2 = _a.sent();
                        console.warn('Individual media actions could not be loaded:', error_2 && error_2.message ? error_2.message : error_2);
                        return [2 /*return*/, new Map()];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function mediaIcon(name) {
        var paths = {
            like: '<path d="M7 10v11H3V10h4Zm0 0 4-7c2 0 3 2 2 4l-1 3h6a2 2 0 0 1 2 2l-1 7a2 2 0 0 1-2 2H7"/>',
            comment: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
            save: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/>',
            share: '<path d="M12 16V3m0 0L7 8m5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'
        };
        return '<svg class="fx-media-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || '') + '</svg>';
    }
    function mediaActionButton(item, action, label, count, activeState) {
        var attrs = 'data-fx-media-action="' + action + '" data-fx-media-action-id="' + esc(item.id) + '" data-fx-media-scope="' + esc(item.scope) + '"';
        return '<button type="button" class="fx-media-action fx-media-action-' + action + (activeState ? ' active' : '') + '" ' + attrs +
            (action === 'like' || action === 'save' ? ' aria-pressed="' + (activeState ? 'true' : 'false') + '"' : '') +
            ' aria-label="' + label + (typeof count === 'number' ? ', ' + fmt(count) : '') + '">' +
            '<span class="fx-media-action-icon">' + mediaIcon(action === 'comment' ? 'comment' : action) + '</span>' +
            (typeof count === 'number' ? '<b data-fx-media-count="' + (action === 'comment' ? 'comments' : action === 'like' ? 'likes' : action === 'save' ? 'saves' : 'shares') + '">' + fmt(count) + '</b>' : '') +
            '</button>';
    }
    function actionBar(item, stats) {
        stats = stats || {};
        if (!item.id)
            return '';
        return '<div class="fx-media-actions fx-media-viewer-actions" data-fx-media-bar="' + esc(item.id) + '">' +
            mediaActionButton(item, 'like', 'Like', Number(stats.likes || 0), !!stats.liked) +
            mediaActionButton(item, 'comment', 'Comment', Number(stats.comments || 0), false) +
            mediaActionButton(item, 'save', 'Save', Number(stats.saves || 0), !!stats.saved) +
            mediaActionButton(item, 'share', 'Share', Number(stats.shares || 0), false) +
            '</div>';
    }
    function hiddenMediaKey() {
        var userId = window.FX && window.FX.user && window.FX.user.id ? window.FX.user.id : 'guest';
        return 'frnxup_hidden_media_v1_' + userId;
    }
    function readHiddenMedia() {
        try {
            var value = JSON.parse(window.localStorage.getItem(hiddenMediaKey()) || '[]');
            return Array.isArray(value) ? value.map(String) : [];
        }
        catch (ignore) {
            return [];
        }
    }
    function writeHiddenMedia(ids) {
        try {
            window.localStorage.setItem(hiddenMediaKey(), JSON.stringify(ids.slice(-500)));
        }
        catch (ignore) { }
    }
    function isHiddenMedia(id) { return !!id && readHiddenMedia().indexOf(String(id)) >= 0; }
    function isRemoteMediaUrl(value) {
        return /^(?:https?:|data:|blob:)/i.test(String(value || '').trim());
    }
    function inferMediaType(item, path) {
        var declared = String(item && (item.type || item.media_type) || '').toLowerCase();
        var cleanPath = String(path || '').split(/[?#]/, 1)[0];
        if (declared === 'video' || declared === 'reel' || declared.indexOf('video/') === 0 || /\.(?:mp4|m4v|mov|webm|ogv|ogg|3gp|avi|mkv)$/i.test(cleanPath))
            return 'video';
        return 'image';
    }
    function resolveMediaItem(item, index, options) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, fresh, error_3, signed, error_4, type, extension;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        item = item || {};
                        path = String(item.path || item.media_path || item.storage_path || '').trim();
                        url = String(item.url || item.signedUrl || item.signed_url || '').trim();
                        if (!url && isRemoteMediaUrl(path))
                            url = path;
                        if (!(path && !isRemoteMediaUrl(path) && window.FX && typeof window.FX.mediaUrl === 'function' && (options.refreshUrls === true || !url))) return [3 /*break*/, 4];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, window.FX.mediaUrl(path)];
                    case 2:
                        fresh = _a.sent();
                        if (fresh)
                            url = fresh;
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _a.sent();
                        console.warn('Could not refresh a media URL from its stored object path.', error_3 && error_3.message ? error_3.message : error_3);
                        return [3 /*break*/, 4];
                    case 4:
                        if (!(!url && path && !isRemoteMediaUrl(path) && window.FX && window.FX.client && window.FX.client.storage)) return [3 /*break*/, 8];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, window.FX.client.storage.from('frnxup-media').createSignedUrl(path, 3600)];
                    case 6:
                        signed = _a.sent();
                        if (!signed.error && signed.data && signed.data.signedUrl)
                            url = signed.data.signedUrl;
                        return [3 /*break*/, 8];
                    case 7:
                        error_4 = _a.sent();
                        console.warn('Direct Storage signing for a collage item failed.', error_4 && error_4.message ? error_4.message : error_4);
                        return [3 /*break*/, 8];
                    case 8:
                        type = inferMediaType(item, path);
                        extension = (path.match(/\.([a-z0-9]{2,6})(?:[?#]|$)/i) || [])[1] || (type === 'video' ? 'mp4' : 'jpg');
                        return [2 /*return*/, Object.assign({}, item, {
                                id: item.id ? String(item.id) : '',
                                path: isRemoteMediaUrl(path) ? '' : path,
                                media_path: path,
                                url: url,
                                type: type,
                                scope: options.scope === 'room' ? 'room' : 'post',
                                parentId: options.parentId || '',
                                roomId: options.roomId || '',
                                messageId: options.messageId || '',
                                name: item.name || ('frnxup-media-' + (index + 1) + '.' + extension.toLowerCase())
                            })];
                }
            });
        });
    }
    function preview(item, index, key, extraCount) {
        var pathAttr = item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '';
        var mediaStyle = 'position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;background:#211927;';
        var content;
        if (item.type === 'video') {
            content = '<video src="' + esc(item.url) + '"' + pathAttr + ' muted playsinline preload="metadata" style="' + mediaStyle + '" aria-label="Video ' + (index + 1) + '"></video><span class="fx-media-flow-play" aria-hidden="true">▶</span>';
        }
        else {
            content = '<img src="' + esc(item.url) + '"' + pathAttr + ' loading="lazy" decoding="async" style="' + mediaStyle + '" alt="Photo ' + (index + 1) + ' of this post">';
        }
        if (extraCount > 0)
            content += '<span class="fx-media-flow-more"><b>+' + extraCount + '</b><small>View all</small></span>';
        /* Keep a real tile size in the markup as a last-resort fallback. Some older
           browsers may skip grid/aspect-ratio declarations; without these dimensions
           the absolutely-positioned image would have a zero-size parent and look blank. */
        return '<button type="button" class="fx-media-flow-open" data-fx-media-open="' + esc(key) + '" data-fx-media-index="' + index + '" data-fx-media-item-id="' + esc(item.id || '') + '" aria-label="Open photo and video collection starting at item ' + (index + 1) + '" style="position:relative;display:block;width:100%;height:100%;min-height:140px;padding:0;overflow:hidden;border:0;border-radius:9px;background:#211927;cursor:pointer;">' + content + '</button>';
    }
    function render(items, options) {
        return __awaiter(this, void 0, void 0, function () {
            var sourceItems, prepared, clean, key, validIds, gallery, visibleCount, visible, tiles, markup;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        options = options || {};
                        sourceItems = (items || []).filter(function (item) {
                            return item && (item.url || item.path || item.media_path || item.storage_path) && !isHiddenMedia(item.id);
                        });
                        return [4 /*yield*/, Promise.all(sourceItems.map(function (item, index) { return resolveMediaItem(item, index, options); }))];
                    case 1:
                        prepared = _a.sent();
                        clean = prepared.filter(function (item) { return !!item.url; });
                        if (!clean.length)
                            return [2 /*return*/, ''];
                        key = 'fx-media-' + Math.random().toString(36).slice(2);
                        validIds = clean.map(function (item) { return item.id; }).filter(Boolean);
                        gallery = {
                            items: clean,
                            scope: options.scope || 'post',
                            counts: new Map(),
                            title: options.title || 'Photos and videos'
                        };
                        galleries.set(key, gallery);
                        visibleCount = Math.min(clean.length, 4);
                        visible = clean.slice(0, visibleCount);
                        tiles = visible.map(function (item, index) {
                            var extraCount = index === visibleCount - 1 && clean.length > visibleCount ? clean.length - visibleCount : 0;
                            var tileHeight = visible.length === 2 ? '100%' : 'calc(50% - 3px)';
                            return '<article class="fx-media-flow-card fx-media-flow-card-grid" style="position:relative;display:block;flex:0 0 calc(50% - 3px);width:calc(50% - 3px);min-width:0;min-height:120px;height:' + tileHeight + ';overflow:hidden;background:#211927;">' + preview(item, index, key, extraCount) + '</article>';
                        }).join('');
                        markup = '<section class="fx-media-flow-gallery" data-fx-media-flow="gallery" data-fx-media-key="' + esc(key) + '" data-media-count="' + clean.length + '" data-visible-count="' + visible.length + '" aria-label="Photo and video collage" style="display:flex;flex-wrap:wrap;align-items:stretch;gap:6px;width:100%;height:' + (visible.length === 2 ? '230px' : '270px') + ';min-height:220px;margin:12px 0 8px;overflow:hidden;">' + tiles + '</section>';
                        if (validIds.length) {
                            loadCounts(validIds, options.scope).then(function (counts) {
                                gallery.counts = counts || new Map();
                                if (active && active.key === key) {
                                    active.counts = gallery.counts;
                                    var current = active.items[active.index];
                                    gallery.items.forEach(function (item) {
                                        var stats = gallery.counts.get(String(item.id));
                                        if (stats)
                                            updateMediaBars(item.id, stats);
                                    });
                                }
                            }).catch(function (error) {
                                console.warn('Media reaction counts are temporarily unavailable; the collage remains available.', error && error.message ? error.message : error);
                            });
                        }
                        return [2 /*return*/, markup];
                }
            });
        });
    }
    function ensureViewer() {
        if (viewer)
            return viewer;
        viewer = document.createElement('div');
        viewer.className = 'fx-media-viewer';
        viewer.setAttribute('aria-hidden', 'true');
        viewer.innerHTML = '<div class="fx-media-viewer-backdrop" data-fx-media-close></div>' +
            '<section class="fx-media-viewer-panel" role="dialog" aria-modal="true" aria-label="Photo and video collection">' +
            '<header class="fx-media-viewer-header">' +
            '<button type="button" class="fx-media-viewer-close" data-fx-media-close aria-label="Close viewer">×</button>' +
            '<b data-fx-media-title>Photos and videos</b>' +
            '<span data-fx-media-position></span>' +
            '<div class="fx-media-viewer-menu-wrap">' +
            '<button type="button" class="fx-media-viewer-menu-toggle" data-fx-media-menu-toggle aria-label="Photo options" aria-expanded="false">⋮</button>' +
            '<div class="fx-media-viewer-menu" data-fx-media-menu hidden role="menu">' +
            '<button type="button" data-fx-media-menu-action="save" role="menuitem"><span>↓</span>Save</button>' +
            '<button type="button" data-fx-media-menu-action="hide" role="menuitem"><span>◉̸</span>I don&#39;t want to see this</button>' +
            '<button type="button" data-fx-media-menu-action="report" role="menuitem"><span>ⓘ</span>Find support or report photo</button>' +
            '</div>' +
            '</div>' +
            '</header>' +
            '<div class="fx-media-vertical-scroller" data-fx-media-scroll tabindex="0" aria-label="Swipe up or down to browse media"></div>' +
            '</section>';
        document.body.appendChild(viewer);
        var scroller = viewer.querySelector('[data-fx-media-scroll]');
        scroller.addEventListener('scroll', onViewerScroll, { passive: true });
        return viewer;
    }
    function makeSlide(item, index) {
        var media;
        var pathAttr = item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '';
        if (item.type === 'video') {
            media = '<video src="' + esc(item.url) + '"' + pathAttr + ' controls playsinline preload="none" aria-label="Video ' + (index + 1) + ' of ' + active.items.length + '"></video>';
        }
        else {
            media = '<img src="' + esc(item.url) + '"' + pathAttr + ' loading="lazy" decoding="async" alt="Photo ' + (index + 1) + ' of ' + active.items.length + '">';
        }
        return '<section class="fx-media-vertical-slide" data-fx-media-slide="' + index + '" aria-label="Media ' + (index + 1) + ' of ' + active.items.length + '">' +
            '<div class="fx-media-vertical-stage">' + media + '</div>' +
            '<div class="fx-media-vertical-reaction">' + actionBar(item, active.counts.get(item.id)) + '</div>' +
            '</section>';
    }
    function updateHeader() {
        if (!viewer || !active)
            return;
        var item = active.items[active.index];
        var title = viewer.querySelector('[data-fx-media-title]');
        var position = viewer.querySelector('[data-fx-media-position]');
        if (title)
            title.textContent = item.type === 'video' ? 'Video' : 'Photo';
        if (position)
            position.textContent = (active.index + 1) + ' / ' + active.items.length;
        var menu = viewer.querySelector('[data-fx-media-menu]');
        var menuToggle = viewer.querySelector('[data-fx-media-menu-toggle]');
        if (menu)
            menu.hidden = true;
        if (menuToggle)
            menuToggle.setAttribute('aria-expanded', 'false');
        var slides = viewer.querySelectorAll('.fx-media-vertical-slide');
        Array.prototype.forEach.call(slides, function (slide, index) {
            var video = slide.querySelector('video');
            if (video) {
                if (index !== active.index && !video.paused)
                    video.pause();
                video.preload = index === active.index ? 'metadata' : 'none';
            }
        });
    }
    function onViewerScroll() {
        if (scrollTick)
            return;
        scrollTick = true;
        var run = function () {
            scrollTick = false;
            if (!viewer || !active || !viewer.classList.contains('open'))
                return;
            var scroller = viewer.querySelector('[data-fx-media-scroll]');
            if (!scroller)
                return;
            var height = Math.max(1, scroller.clientHeight);
            var index = Math.max(0, Math.min(active.items.length - 1, Math.round(scroller.scrollTop / height)));
            if (index !== active.index) {
                active.index = index;
                updateHeader();
            }
        };
        if (window.requestAnimationFrame)
            window.requestAnimationFrame(run);
        else
            window.setTimeout(run, 30);
    }
    function renderViewer() {
        if (!viewer || !active)
            return;
        var scroller = viewer.querySelector('[data-fx-media-scroll]');
        scroller.innerHTML = active.items.map(makeSlide).join('');
        scroller.scrollTop = 0;
        updateHeader();
    }
    function scrollToIndex(index) {
        if (!viewer || !active)
            return;
        index = Math.max(0, Math.min(Number(index) || 0, active.items.length - 1));
        var scroller = viewer.querySelector('[data-fx-media-scroll]');
        var slide = scroller && scroller.querySelector('[data-fx-media-slide="' + index + '"]');
        if (slide)
            scroller.scrollTop = slide.offsetTop;
        active.index = index;
        updateHeader();
    }
    function openGallery(key, index) {
        var gallery = galleries.get(String(key));
        if (!gallery)
            return;
        opener = document.activeElement;
        active = {
            key: String(key),
            items: gallery.items,
            counts: gallery.counts || new Map(),
            scope: gallery.scope,
            title: gallery.title,
            index: Math.max(0, Math.min(Number(index) || 0, gallery.items.length - 1))
        };
        ensureViewer();
        renderViewer();
        viewer.classList.add('open');
        viewer.setAttribute('aria-hidden', 'false');
        document.body.classList.add('fx-media-viewer-open');
        var openedKey = active.key;
        var initialIndex = active.index;
        var positionInitialSlide = function () {
            if (!viewer || !active || active.key !== openedKey || !viewer.classList.contains('open'))
                return;
            scrollToIndex(initialIndex);
        };
        if (window.requestAnimationFrame)
            window.requestAnimationFrame(positionInitialSlide);
        else
            window.setTimeout(positionInitialSlide, 0);
    }
    function openById(mediaId) {
        var found = null;
        galleries.forEach(function (gallery, key) {
            var index = -1;
            gallery.items.some(function (item, itemIndex) {
                if (item.id === String(mediaId)) {
                    index = itemIndex;
                    return true;
                }
                return false;
            });
            if (index >= 0)
                found = { key: key, index: index };
        });
        if (found) {
            openGallery(found.key, found.index);
            return true;
        }
        return false;
    }
    function closeViewer() {
        if (!viewer)
            return;
        var videos = viewer.querySelectorAll('video');
        Array.prototype.forEach.call(videos, function (video) { try {
            video.pause();
        }
        catch (ignore) { } });
        viewer.classList.remove('open');
        viewer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('fx-media-viewer-open');
        var scroller = viewer.querySelector('[data-fx-media-scroll]');
        if (scroller) {
            scroller.innerHTML = '';
            scroller.scrollTop = 0;
        }
        active = null;
        if (opener && opener.focus && opener.isConnected)
            opener.focus();
    }
    function updateMediaBars(mediaId, stats) {
        stats = stats || {};
        var bars = document.querySelectorAll('[data-fx-media-bar]');
        Array.prototype.forEach.call(bars, function (bar) {
            if (bar.getAttribute('data-fx-media-bar') !== String(mediaId))
                return;
            ['likes', 'comments', 'saves', 'shares'].forEach(function (name) {
                var count = bar.querySelector('[data-fx-media-count="' + name + '"]');
                if (count)
                    count.textContent = fmt(stats[name] || 0);
            });
            var like = bar.querySelector('[data-fx-media-action="like"]');
            var save = bar.querySelector('[data-fx-media-action="save"]');
            if (like) {
                like.classList.toggle('active', !!stats.liked);
                like.setAttribute('aria-pressed', stats.liked ? 'true' : 'false');
            }
            if (save) {
                save.classList.toggle('active', !!stats.saved);
                save.setAttribute('aria-pressed', stats.saved ? 'true' : 'false');
            }
        });
    }
    function refreshMedia(mediaId, scope) {
        return __awaiter(this, void 0, void 0, function () {
            var result, stats;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!mediaId)
                            return [2 /*return*/, {}];
                        return [4 /*yield*/, loadCounts([mediaId], scope)];
                    case 1:
                        result = _a.sent();
                        stats = result.get(String(mediaId)) || { likes: 0, comments: 0, saves: 0, shares: 0, liked: false, saved: false };
                        galleries.forEach(function (gallery) {
                            if (gallery.items.some(function (item) { return item.id === String(mediaId); }))
                                gallery.counts.set(String(mediaId), stats);
                        });
                        updateMediaBars(mediaId, stats);
                        if (active && active.items.some(function (item) { return item.id === String(mediaId); }))
                            active.counts.set(String(mediaId), stats);
                        return [2 /*return*/, stats];
                }
            });
        });
    }
    function requireMediaUser() {
        var FX = window.FX;
        if (!FX || !FX.user || !FX.user.id) {
            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
            return false;
        }
        return !!FX.client;
    }
    function toggleMediaSave(item) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, table, stats, saved, query, result, _a, next;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!requireMediaUser())
                            return [2 /*return*/];
                        FX = window.FX;
                        table = item.scope === 'room' ? 'room_message_media_bookmarks' : 'post_media_bookmarks';
                        stats = item.galleryStats || (active && active.counts.get(item.id)) || {};
                        saved = !!stats.saved;
                        query = FX.client.from(table);
                        if (!saved) return [3 /*break*/, 2];
                        return [4 /*yield*/, query.delete().eq('media_id', item.id).eq('user_id', FX.user.id)];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, query.insert({ media_id: item.id, user_id: FX.user.id })];
                    case 3:
                        _a = _b.sent();
                        _b.label = 4;
                    case 4:
                        result = _a;
                        if (result.error && !(result.error.code === '23505' && !saved))
                            throw result.error;
                        return [4 /*yield*/, refreshMedia(item.id, item.scope)];
                    case 5:
                        next = _b.sent();
                        if (FX.toast)
                            FX.toast(saved ? 'Photo removed from Saved.' : 'Photo saved.');
                        return [2 /*return*/, next];
                }
            });
        });
    }
    function mediaShareUrl(item) {
        var origin = location.origin || (location.protocol + '//' + location.host);
        var path;
        if (item.scope === 'room' && item.roomId) {
            path = '/Rooms/view.html?id=' + encodeURIComponent(item.roomId) + (item.messageId ? '&message=' + encodeURIComponent(item.messageId) : '');
        }
        else if (item.parentId) {
            path = '/Posts/view.html?id=' + encodeURIComponent(item.parentId);
        }
        else {
            path = location.pathname + location.search;
        }
        return origin + path + '#media-' + encodeURIComponent(item.id);
    }
    function shareMedia(item) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, url, error_5, field, copied, table, logged;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!requireMediaUser())
                            return [2 /*return*/];
                        FX = window.FX;
                        url = mediaShareUrl(item);
                        if (!navigator.share) return [3 /*break*/, 5];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, navigator.share({ title: item.type === 'video' ? 'Frnxup video' : 'Frnxup photo', text: 'See this on Frnxup', url: url })];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _a.sent();
                        if (error_5 && error_5.name === 'AbortError')
                            return [2 /*return*/];
                        throw error_5;
                    case 4: return [3 /*break*/, 8];
                    case 5:
                        if (!(navigator.clipboard && navigator.clipboard.writeText)) return [3 /*break*/, 7];
                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                    case 6:
                        _a.sent();
                        if (FX.toast)
                            FX.toast('Media link copied.');
                        return [3 /*break*/, 8];
                    case 7:
                        field = document.createElement('textarea');
                        field.value = url;
                        field.setAttribute('readonly', 'readonly');
                        field.style.position = 'fixed';
                        field.style.opacity = '0';
                        document.body.appendChild(field);
                        field.select();
                        copied = false;
                        try {
                            copied = document.execCommand('copy');
                        }
                        catch (ignore) { }
                        document.body.removeChild(field);
                        if (!copied)
                            throw new Error('Sharing is not supported in this browser.');
                        if (FX.toast)
                            FX.toast('Media link copied.');
                        _a.label = 8;
                    case 8:
                        table = item.scope === 'room' ? 'room_message_media_share_events' : 'post_media_share_events';
                        return [4 /*yield*/, FX.client.from(table).insert({ media_id: item.id, user_id: FX.user.id })];
                    case 9:
                        logged = _a.sent();
                        if (logged.error)
                            throw logged.error;
                        return [4 /*yield*/, refreshMedia(item.id, item.scope)];
                    case 10:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function openMediaComments(item) {
        if (!window.FrnxupComments || typeof window.FrnxupComments.openModal !== 'function') {
            if (window.FX && window.FX.toast)
                window.FX.toast('Media comments are unavailable right now.');
            return;
        }
        window.FrnxupComments.openModal({
            type: item.scope === 'room' ? 'room_media' : 'media',
            contextId: item.id,
            title: item.type === 'video' ? 'Video comments' : 'Photo comments'
        });
    }
    function reportCurrentMedia(item) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, reason, _a, result;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!requireMediaUser())
                            return [2 /*return*/];
                        FX = window.FX;
                        if (!(window.FrnxupPrompts && window.FrnxupPrompts.prompt)) return [3 /*break*/, 2];
                        return [4 /*yield*/, window.FrnxupPrompts.prompt('Why are you reporting this photo or video?')];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = window.prompt('Why are you reporting this photo or video?');
                        _b.label = 3;
                    case 3:
                        reason = _a;
                        if (!reason || !String(reason).trim())
                            return [2 /*return*/];
                        if (!(item.scope === 'room')) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('room_reports').insert({
                                room_id: item.roomId,
                                target_message_id: item.messageId || null,
                                reporter_id: FX.user.id,
                                reason: 'Media report (' + item.type + ', media ' + item.id + '): ' + String(reason).trim().slice(0, 850)
                            })];
                    case 4:
                        result = _b.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        if (!item.parentId)
                            throw new Error('This photo is not linked to its original post.');
                        return [4 /*yield*/, FX.client.from('reports').insert({
                                reporter_id: FX.user.id,
                                target_type: 'post',
                                target_id: item.parentId,
                                reason: 'Photo/video report (' + item.type + ', media ' + item.id + '): ' + String(reason).trim().slice(0, 850)
                            })];
                    case 6:
                        result = _b.sent();
                        _b.label = 7;
                    case 7:
                        if (result.error)
                            throw result.error;
                        if (FX.toast)
                            FX.toast('Thank you. Your report has been sent for review.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function hideCurrentMedia() {
        if (!active || !active.items.length)
            return;
        var item = active.items[active.index];
        if (!item || !item.id)
            return;
        var hidden = readHiddenMedia();
        if (hidden.indexOf(item.id) < 0)
            hidden.push(item.id);
        writeHiddenMedia(hidden);
        var gallery = galleries.get(active.key);
        var previousIndex = active.index;
        if (gallery) {
            gallery.items = gallery.items.filter(function (candidate) { return candidate.id !== item.id; });
            active.items = gallery.items;
            var tiles = document.querySelectorAll('[data-fx-media-open][data-fx-media-item-id]');
            Array.prototype.forEach.call(tiles, function (tile) {
                if (tile.getAttribute('data-fx-media-open') !== active.key)
                    return;
                if (tile.getAttribute('data-fx-media-item-id') === item.id) {
                    var card = closest(tile, '.fx-media-flow-card');
                    if (card && card.parentNode)
                        card.parentNode.removeChild(card);
                }
                else {
                    var nextIndex = gallery.items.findIndex(function (candidate) { return candidate.id === tile.getAttribute('data-fx-media-item-id'); });
                    if (nextIndex >= 0)
                        tile.setAttribute('data-fx-media-index', String(nextIndex));
                }
            });
        }
        if (!active.items.length) {
            closeViewer();
        }
        else {
            active.index = Math.min(previousIndex, active.items.length - 1);
            renderViewer();
            scrollToIndex(active.index);
        }
        if (window.FX && window.FX.toast)
            window.FX.toast('We will hide this photo or video from your Frnxup view on this device.');
    }
    function handleAction(button) {
        return __awaiter(this, void 0, void 0, function () {
            var mediaId, scope, action, item, FX, table, wasActive, query, result, _a, error_6;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        mediaId = button.getAttribute('data-fx-media-action-id');
                        scope = button.getAttribute('data-fx-media-scope');
                        action = button.getAttribute('data-fx-media-action');
                        item = active && active.items.find(function (candidate) { return candidate.id === String(mediaId); });
                        if (!item)
                            return [2 /*return*/];
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 12, 13, 14]);
                        if (action === 'comment') {
                            openMediaComments(item);
                            return [2 /*return*/];
                        }
                        if (!(action === 'like')) return [3 /*break*/, 7];
                        if (!requireMediaUser())
                            return [2 /*return*/];
                        FX = window.FX;
                        table = scope === 'room' ? 'room_message_media_reactions' : 'post_media_reactions';
                        wasActive = button.classList.contains('active');
                        query = FX.client.from(table);
                        if (!wasActive) return [3 /*break*/, 3];
                        return [4 /*yield*/, query.delete().eq('media_id', mediaId).eq('user_id', FX.user.id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, query.insert({ media_id: mediaId, user_id: FX.user.id, reaction: 'like' })];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && !(result.error.code === '23505' && !wasActive))
                            throw result.error;
                        return [4 /*yield*/, refreshMedia(mediaId, scope)];
                    case 6:
                        _b.sent();
                        if (FX.toast)
                            FX.toast(wasActive ? 'Reaction removed.' : 'You reacted to this media.');
                        return [2 /*return*/];
                    case 7:
                        if (!(action === 'save')) return [3 /*break*/, 9];
                        return [4 /*yield*/, toggleMediaSave(item)];
                    case 8:
                        _b.sent();
                        return [2 /*return*/];
                    case 9:
                        if (!(action === 'share')) return [3 /*break*/, 11];
                        return [4 /*yield*/, shareMedia(item)];
                    case 10:
                        _b.sent();
                        return [2 /*return*/];
                    case 11: return [3 /*break*/, 14];
                    case 12:
                        error_6 = _b.sent();
                        if (window.FX && window.FX.toast)
                            window.FX.toast(error_6 && error_6.message ? error_6.message : 'This action could not be completed.');
                        return [3 /*break*/, 14];
                    case 13:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 14: return [2 /*return*/];
                }
            });
        });
    }
    window.addEventListener('frnxup:comment-added', function (event) {
        var detail = event.detail || {};
        if (detail.type === 'media')
            refreshMedia(String(detail.id || ''), 'post');
        else if (detail.type === 'room_media')
            refreshMedia(String(detail.id || ''), 'room');
    });
    document.addEventListener('error', function (event) {
        var element = event.target;
        if (!element || !/^(IMG|VIDEO)$/.test(element.tagName || ''))
            return;
        var path = element.getAttribute('data-fx-media-object-path');
        if (!path || element.getAttribute('data-fx-media-url-retried') === '1' || !window.FX || typeof window.FX.mediaUrl !== 'function')
            return;
        element.setAttribute('data-fx-media-url-retried', '1');
        window.FX.mediaUrl(path).then(function (fresh) {
            if (fresh && fresh !== element.src)
                element.src = fresh;
        }).catch(function (error) {
            console.warn('Post collage media could not be refreshed.', error && error.message ? error.message : error);
        });
    }, true);
    document.addEventListener('click', function (event) {
        var reactionToggle = closest(event.target, '[data-fx-post-reaction-toggle]');
        if (reactionToggle) {
            event.preventDefault();
            var revealRoot = closest(reactionToggle, '[data-fx-post-reaction-reveal]');
            var reactionPanel = revealRoot && revealRoot.querySelector('[data-fx-post-reaction-panel]');
            if (reactionPanel) {
                var expanded = reactionToggle.getAttribute('aria-expanded') === 'true';
                reactionPanel.hidden = expanded;
                reactionToggle.setAttribute('aria-expanded', String(!expanded));
                reactionToggle.classList.toggle('is-expanded', !expanded);
                var label = reactionToggle.querySelector('[data-fx-post-reaction-toggle-label]');
                if (label)
                    label.textContent = expanded ? 'Tap to view reactions' : 'Hide reactions';
            }
            return;
        }
        var menuToggle = closest(event.target, '[data-fx-media-menu-toggle]');
        if (menuToggle) {
            event.preventDefault();
            var menu = viewer && viewer.querySelector('[data-fx-media-menu]');
            if (menu) {
                menu.hidden = !menu.hidden;
                menuToggle.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
            }
            return;
        }
        var menuAction = closest(event.target, '[data-fx-media-menu-action]');
        if (menuAction && active) {
            event.preventDefault();
            var currentItem = active.items[active.index];
            var menuPanel = viewer.querySelector('[data-fx-media-menu]');
            if (menuPanel)
                menuPanel.hidden = true;
            var toggle = viewer.querySelector('[data-fx-media-menu-toggle]');
            if (toggle)
                toggle.setAttribute('aria-expanded', 'false');
            var menuKind = menuAction.getAttribute('data-fx-media-menu-action');
            if (menuKind === 'save')
                toggleMediaSave(currentItem).catch(function (error) { if (window.FX && window.FX.toast)
                    window.FX.toast(error.message || 'This media could not be saved.'); });
            else if (menuKind === 'hide')
                hideCurrentMedia();
            else if (menuKind === 'report')
                reportCurrentMedia(currentItem).catch(function (error) { if (window.FX && window.FX.toast)
                    window.FX.toast(error.message || 'This media could not be reported.'); });
            return;
        }
        var action = closest(event.target, '[data-fx-media-action]');
        if (action) {
            event.preventDefault();
            event.stopPropagation();
            handleAction(action);
            return;
        }
        if (viewer && viewer.classList.contains('open') && !closest(event.target, '[data-fx-media-menu]')) {
            var openMenu = viewer.querySelector('[data-fx-media-menu]');
            var openMenuToggle = viewer.querySelector('[data-fx-media-menu-toggle]');
            if (openMenu && !openMenu.hidden && !menuToggle) {
                openMenu.hidden = true;
                if (openMenuToggle)
                    openMenuToggle.setAttribute('aria-expanded', 'false');
            }
        }
        var close = closest(event.target, '[data-fx-media-close]');
        if (close) {
            event.preventDefault();
            closeViewer();
            return;
        }
        var open = closest(event.target, '[data-fx-media-open]');
        if (open) {
            event.preventDefault();
            openGallery(open.getAttribute('data-fx-media-open'), open.getAttribute('data-fx-media-index'));
        }
    });
    document.addEventListener('keydown', function (event) {
        var commentsOpen = !!document.querySelector('.fx-unified-comments-modal');
        if (event.key === 'Escape' && viewer && viewer.classList.contains('open') && !commentsOpen) {
            closeViewer();
            return;
        }
        if (!viewer || !viewer.classList.contains('open') || commentsOpen || !active)
            return;
        if (event.key === 'ArrowDown')
            scrollToIndex(active.index + 1);
        if (event.key === 'ArrowUp')
            scrollToIndex(active.index - 1);
    });
    window.FXPostMediaInteractions = {
        render: render,
        revealActions: function () { return ''; },
        getMode: getMode,
        openById: openById,
        closeViewer: closeViewer,
        refreshMedia: refreshMedia
    };
})();
