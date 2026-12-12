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
                                liked: !!row.user_liked
                            });
                        });
                        return [2 /*return*/, counts];
                    case 3:
                        error_2 = _a.sent();
                        console.warn('Individual media reactions could not be loaded:', error_2 && error_2.message ? error_2.message : error_2);
                        return [2 /*return*/, new Map()];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function likeBar(item, stats) {
        stats = stats || {};
        if (!item.id)
            return '';
        var id = esc(item.id);
        var scope = esc(item.scope);
        var attrs = 'data-fx-media-action-id="' + id + '" data-fx-media-scope="' + scope + '"';
        return '<div class="fx-media-single-reaction" data-fx-media-bar="' + id + '">' +
            '<button type="button" class="fx-media-reaction-like' + (stats.liked ? ' active' : '') + '" data-fx-media-action="like" ' + attrs +
            ' aria-label="' + (stats.liked ? 'Unlike' : 'Like') + ' this ' + (item.type === 'video' ? 'video' : 'photo') + ', ' + fmt(stats.likes || 0) + ' reactions" aria-pressed="' + (stats.liked ? 'true' : 'false') + '">' +
            '<span class="fx-media-reaction-heart" aria-hidden="true">♥</span><b data-fx-media-count="likes">' + fmt(stats.likes || 0) + '</b>' +
            '</button></div>';
    }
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
        return '<button type="button" class="fx-media-flow-open" data-fx-media-open="' + esc(key) + '" data-fx-media-index="' + index + '" aria-label="Open photo and video collection starting at item ' + (index + 1) + '" style="position:relative;display:block;width:100%;height:100%;min-height:140px;padding:0;overflow:hidden;border:0;border-radius:9px;background:#211927;cursor:pointer;">' + content + '</button>';
    }
    function render(items, options) {
        return __awaiter(this, void 0, void 0, function () {
            var sourceItems, prepared, clean, key, validIds, gallery, visibleCount, visible, tiles, markup;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        options = options || {};
                        sourceItems = (items || []).filter(function (item) {
                            return item && (item.url || item.path || item.media_path || item.storage_path);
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
                                    var bar = viewer && current ? viewer.querySelector('[data-fx-media-bar="' + String(current.id).replace(/"/g, '') + '"]') : null;
                                    var stats = current && gallery.counts.get(String(current.id));
                                    if (bar && stats) {
                                        var button = bar.querySelector('[data-fx-media-action="like"]');
                                        var count = bar.querySelector('[data-fx-media-count="likes"]');
                                        if (count)
                                            count.textContent = fmt(stats.likes || 0);
                                        if (button) {
                                            button.classList.toggle('active', !!stats.liked);
                                            button.setAttribute('aria-pressed', stats.liked ? 'true' : 'false');
                                        }
                                    }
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
            '<div class="fx-media-vertical-reaction">' + likeBar(item, active.counts.get(item.id)) + '</div>' +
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
            scroller.scrollTop = index * Math.max(1, scroller.clientHeight || scroller.offsetHeight);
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
        scrollToIndex(active.index);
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
    function refreshMedia(mediaId, scope) {
        return __awaiter(this, void 0, void 0, function () {
            var result, stats, bars;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!mediaId)
                            return [2 /*return*/, {}];
                        return [4 /*yield*/, loadCounts([mediaId], scope)];
                    case 1:
                        result = _a.sent();
                        stats = result.get(String(mediaId)) || { likes: 0, liked: false };
                        galleries.forEach(function (gallery) {
                            if (gallery.items.some(function (item) { return item.id === String(mediaId); }))
                                gallery.counts.set(String(mediaId), stats);
                        });
                        bars = document.querySelectorAll('[data-fx-media-bar]');
                        Array.prototype.forEach.call(bars, function (bar) {
                            if (bar.getAttribute('data-fx-media-bar') !== String(mediaId))
                                return;
                            var button = bar.querySelector('[data-fx-media-action="like"]');
                            var count = bar.querySelector('[data-fx-media-count="likes"]');
                            if (count)
                                count.textContent = fmt(stats.likes || 0);
                            if (button) {
                                button.classList.toggle('active', !!stats.liked);
                                button.setAttribute('aria-pressed', stats.liked ? 'true' : 'false');
                                button.setAttribute('aria-label', (stats.liked ? 'Unlike' : 'Like') + ' this media, ' + fmt(stats.likes || 0) + ' reactions');
                            }
                        });
                        if (active && active.items.some(function (item) { return item.id === String(mediaId); }))
                            active.counts.set(String(mediaId), stats);
                        return [2 /*return*/, stats];
                }
            });
        });
    }
    function handleAction(button) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, action, mediaId, scope, table, wasActive, query, result, _a, stats, current, error_5;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        FX = window.FX;
                        if (!FX || !FX.user) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        if (!FX.client) {
                            if (FX.toast)
                                FX.toast('Media reactions are unavailable right now.');
                            return [2 /*return*/];
                        }
                        action = button.getAttribute('data-fx-media-action');
                        if (action !== 'like')
                            return [2 /*return*/];
                        mediaId = button.getAttribute('data-fx-media-action-id');
                        scope = button.getAttribute('data-fx-media-scope');
                        if (!mediaId)
                            return [2 /*return*/];
                        table = scope === 'room' ? 'room_message_media_reactions' : 'post_media_reactions';
                        wasActive = button.classList.contains('active');
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, 8, 9]);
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
                        stats = _b.sent();
                        if (FX.toast)
                            FX.toast(wasActive ? 'Media reaction removed.' : 'You reacted to this media.');
                        /* Keep every duplicate rendering of this item in sync without moving the viewer. */
                        if (active) {
                            current = active.items[active.index];
                            if (current && current.id === String(mediaId))
                                updateHeader();
                        }
                        return [2 /*return*/, stats];
                    case 7:
                        error_5 = _b.sent();
                        if (FX.toast)
                            FX.toast(error_5 && error_5.message ? error_5.message : 'This media reaction could not be saved.');
                        return [3 /*break*/, 9];
                    case 8:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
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
        var action = closest(event.target, '[data-fx-media-action]');
        if (action) {
            event.preventDefault();
            event.stopPropagation();
            handleAction(action);
            return;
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
