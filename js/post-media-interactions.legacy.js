var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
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
/* Per-photo/per-video interactions for multi-media Feed, Page and Room posts.
   Existing parent-post action bars are deliberately left intact. */
(function () {
    'use strict';
    if (window.FXPostMediaInteractions)
        return;
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var fmt = function (value) {
        var n = Math.max(0, Number(value) || 0);
        if (n >= 1000000)
            return "".concat((n / 1000000).toFixed(1).replace(/\.0$/, ''), "M");
        if (n >= 1000)
            return "".concat((n / 1000).toFixed(1).replace(/\.0$/, ''), "K");
        return String(n);
    };
    var galleries = new Map();
    var modePromise = null;
    var modeLoadedAt = 0;
    var MODE_CACHE_MS = 15000;
    var viewer = null;
    var active = null;
    var startX = 0;
    var startY = 0;
    function getMode() {
        return __awaiter(this, arguments, void 0, function (force) {
            var _this = this;
            if (force === void 0) { force = false; }
            return __generator(this, function (_a) {
                if (!force && modePromise && Date.now() - modeLoadedAt < MODE_CACHE_MS)
                    return [2 /*return*/, modePromise];
                modeLoadedAt = Date.now();
                modePromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                    var _a, data, error, error_1;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                _b.trys.push([0, 2, , 3]);
                                return [4 /*yield*/, window.FX.client.rpc('frnxup_get_posts_interactions_flow')];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error)
                                    throw error;
                                return [2 /*return*/, data === 'stacked' ? 'stacked' : 'gallery'];
                            case 2:
                                error_1 = _b.sent();
                                console.warn('Posts Interactions Flow unavailable; using the default gallery presentation.', (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || error_1);
                                return [2 /*return*/, 'gallery'];
                            case 3: return [2 /*return*/];
                        }
                    });
                }); })();
                return [2 /*return*/, modePromise];
            });
        });
    }
    function loadCounts(ids, scope) {
        return __awaiter(this, void 0, void 0, function () {
            var rpc, _a, data, error, error_2;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!ids.length || !((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            return [2 /*return*/, new Map()];
                        rpc = scope === 'room' ? 'frnxup_room_message_media_action_counts' : 'frnxup_post_media_action_counts';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc(rpc, { p_media_ids: ids })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, new Map((data || []).map(function (row) { return [row.media_id, {
                                    likes: Number(row.likes_count || 0), comments: Number(row.comments_count || 0),
                                    saves: Number(row.saves_count || 0), shares: Number(row.shares_count || 0),
                                    liked: !!row.user_liked, saved: !!row.user_saved
                                }]; }))];
                    case 3:
                        error_2 = _c.sent();
                        console.warn('Individual media action counts could not be loaded:', (error_2 === null || error_2 === void 0 ? void 0 : error_2.message) || error_2);
                        return [2 /*return*/, new Map()];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function actionBar(item, stats) {
        if (stats === void 0) { stats = {}; }
        var id = esc(item.id), scope = esc(item.scope), parent = esc(item.parentId || ''), room = esc(item.roomId || ''), message = esc(item.messageId || '');
        var attrs = "data-fx-media-action-id=\"".concat(id, "\" data-fx-media-scope=\"").concat(scope, "\" data-fx-media-parent=\"").concat(parent, "\" data-fx-media-room=\"").concat(room, "\" data-fx-media-message=\"").concat(message, "\"");
        var button = function (kind, label, count, icon, active) {
            if (active === void 0) { active = false; }
            return "<button type=\"button\" class=\"fx-media-action fx-media-action-".concat(kind).concat(active ? ' active' : '', "\" data-fx-media-action=\"").concat(kind, "\" ").concat(attrs, " aria-label=\"").concat(label, ", ").concat(fmt(count), "\" aria-pressed=\"").concat(active ? 'true' : 'false', "\" title=\"").concat(label, "\"><span aria-hidden=\"true\">").concat(icon, "</span><b data-fx-media-count=\"").concat(kind, "\">").concat(fmt(count), "</b></button>");
        };
        return "<div class=\"fx-media-actions\" data-fx-media-bar=\"".concat(id, "\">").concat(button('like', 'Like', stats.likes || 0, '♥', !!stats.liked), "<button type=\"button\" class=\"fx-media-action fx-media-action-comment\" data-fx-media-action=\"comment\" ").concat(attrs, " aria-label=\"Comments, ").concat(fmt(stats.comments || 0), "\" title=\"Comments\"><span aria-hidden=\"true\">\u25A2</span><b data-fx-media-count=\"comments\">").concat(fmt(stats.comments || 0), "</b></button>").concat(button('save', 'Save', stats.saves || 0, '▣', !!stats.saved)).concat(button('share', 'Share', stats.shares || 0, '↗', false), "</div>");
    }
    function mediaMarkup(item, index, mode) {
        var media = item.type === 'video'
            ? "<video src=\"".concat(esc(item.url), "\" ").concat(mode === 'stacked' ? 'controls' : 'muted playsinline preload="metadata"', " aria-label=\"Video ").concat(index + 1, "\"></video>")
            : "<img src=\"".concat(esc(item.url), "\" loading=\"lazy\" decoding=\"async\" alt=\"Photo ").concat(index + 1, "\">");
        return media;
    }
    function render(items_1) {
        return __awaiter(this, arguments, void 0, function (items, options) {
            var clean, mode, key, counts, tiles;
            if (options === void 0) { options = {}; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        clean = (items || []).filter(function (item) { return (item === null || item === void 0 ? void 0 : item.id) && (item === null || item === void 0 ? void 0 : item.url); }).map(function (item, index) { return (__assign(__assign({}, item), { id: String(item.id), type: item.type === 'video' ? 'video' : 'image', scope: options.scope === 'room' ? 'room' : 'post', parentId: options.parentId || '', roomId: options.roomId || '', messageId: options.messageId || '', name: item.name || "frnxup-media-".concat(index + 1, ".").concat(item.type === 'video' ? 'mp4' : 'jpg') })); });
                        if (clean.length < 2)
                            return [2 /*return*/, ''];
                        return [4 /*yield*/, getMode()];
                    case 1:
                        mode = _a.sent();
                        key = "fx-media-".concat(Math.random().toString(36).slice(2));
                        return [4 /*yield*/, loadCounts(clean.map(function (item) { return item.id; }), options.scope)];
                    case 2:
                        counts = _a.sent();
                        galleries.set(key, { items: clean, mode: mode, scope: options.scope || 'post', counts: counts, title: options.title || 'Media gallery' });
                        if (mode === 'stacked') {
                            return [2 /*return*/, "<section class=\"fx-media-flow-stacked\" data-fx-media-flow=\"stacked\" aria-label=\"Individual post media\">".concat(clean.map(function (item, index) { return "<article class=\"fx-media-flow-card\"><div class=\"fx-media-flow-stage\" data-fx-media-open=\"".concat(esc(key), "\" data-fx-media-index=\"").concat(index, "\" tabindex=\"0\" role=\"button\" aria-label=\"Open ").concat(item.type === 'video' ? 'video' : 'photo', " ").concat(index + 1, " in viewer\">").concat(mediaMarkup(item, index, 'stacked'), "</div>").concat(actionBar(item, counts.get(item.id) || {}), "</article>"); }).join(''), "</section>")];
                        }
                        tiles = clean.map(function (item, index) { var _a, _b; return "<div class=\"fx-media-flow-tile\" data-fx-media-open=\"".concat(esc(key), "\" data-fx-media-index=\"").concat(index, "\" tabindex=\"0\" role=\"button\" aria-label=\"Open ").concat(item.type === 'video' ? 'video' : 'photo', " ").concat(index + 1, " in viewer\">").concat(mediaMarkup(item, index, 'gallery')).concat(item.type === 'video' ? '<span class="fx-media-flow-play" aria-hidden="true">▶</span>' : '', "<span class=\"fx-media-flow-tile-count\">\u2665 ").concat(fmt(((_a = counts.get(item.id)) === null || _a === void 0 ? void 0 : _a.likes) || 0), " \u00B7 \u25A2 ").concat(fmt(((_b = counts.get(item.id)) === null || _b === void 0 ? void 0 : _b.comments) || 0), "</span>").concat(index === 3 && clean.length > 4 ? "<span class=\"fx-media-flow-more\">+".concat(clean.length - 4, "</span>") : '', "</div>"); }).slice(0, 4).join('');
                        return [2 /*return*/, "<section class=\"fx-media-flow-gallery\" data-fx-media-flow=\"gallery\" data-fx-media-key=\"".concat(esc(key), "\" aria-label=\"Media gallery\">").concat(tiles, "</section><small class=\"fx-media-flow-hint\">").concat(clean.length, " photos/videos \u00B7 Tap any item for its own Likes, Comments, Save and Share</small>")];
                }
            });
        });
    }
    function shareUrl(item) {
        if (item.scope === 'room')
            return "".concat(location.origin, "/Rooms/view.html?id=").concat(encodeURIComponent(item.roomId), "&message=").concat(encodeURIComponent(item.messageId), "&media=").concat(encodeURIComponent(item.id));
        return "".concat(location.origin, "/Posts/view.html?id=").concat(encodeURIComponent(item.parentId), "&media=").concat(encodeURIComponent(item.id));
    }
    function ensureViewer() {
        if (viewer)
            return viewer;
        viewer = document.createElement('div');
        viewer.className = 'fx-media-viewer';
        viewer.innerHTML = "<div class=\"fx-media-viewer-backdrop\" data-fx-media-close></div><section class=\"fx-media-viewer-panel\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Individual media viewer\"><header><button type=\"button\" data-fx-media-close aria-label=\"Close viewer\">\u00D7</button><b data-fx-media-title>Media</b><span data-fx-media-position></span></header><div class=\"fx-media-viewer-stage\" data-fx-media-stage></div><nav class=\"fx-media-viewer-nav\"><button type=\"button\" data-fx-media-prev aria-label=\"Previous media\">\u2039</button><span>Swipe or use arrows</span><button type=\"button\" data-fx-media-next aria-label=\"Next media\">\u203A</button></nav><div data-fx-media-viewer-actions></div></section>";
        document.body.append(viewer);
        viewer.addEventListener('click', function (event) {
            if (event.target.closest('[data-fx-media-close]')) {
                closeViewer();
                return;
            }
            if (event.target.closest('[data-fx-media-prev]')) {
                move(-1);
                return;
            }
            if (event.target.closest('[data-fx-media-next]')) {
                move(1);
                return;
            }
        });
        var stage = viewer.querySelector('[data-fx-media-stage]');
        stage.addEventListener('pointerdown', function (event) { startX = event.clientX; startY = event.clientY; });
        stage.addEventListener('pointerup', function (event) { var dx = event.clientX - startX, dy = event.clientY - startY; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2)
            move(dx < 0 ? 1 : -1); });
        return viewer;
    }
    function renderViewer() {
        if (!viewer || !active)
            return;
        var items = active.items, index = active.index, mode = active.mode, title = active.title, counts = active.counts;
        var item = items[index];
        viewer.querySelector('[data-fx-media-title]').textContent = title;
        viewer.querySelector('[data-fx-media-position]').textContent = "".concat(index + 1, " / ").concat(items.length);
        viewer.querySelector('[data-fx-media-prev]').disabled = index === 0;
        viewer.querySelector('[data-fx-media-next]').disabled = index === items.length - 1;
        viewer.querySelector('[data-fx-media-stage]').innerHTML = item.type === 'video'
            ? "<video src=\"".concat(esc(item.url), "\" controls autoplay playsinline preload=\"metadata\"></video>")
            : "<img src=\"".concat(esc(item.url), "\" alt=\"Photo ").concat(index + 1, " of ").concat(items.length, "\">");
        viewer.querySelector('[data-fx-media-viewer-actions]').innerHTML = actionBar(item, counts.get(item.id) || {});
    }
    function openGallery(key, index) {
        if (index === void 0) { index = 0; }
        var gallery = galleries.get(String(key));
        if (!gallery)
            return;
        active = __assign(__assign({}, gallery), { index: Math.max(0, Math.min(Number(index) || 0, gallery.items.length - 1)) });
        ensureViewer();
        renderViewer();
        viewer.classList.add('open');
        document.body.classList.add('fx-media-viewer-open');
    }
    function openById(mediaId) {
        var e_1, _a;
        try {
            for (var galleries_1 = __values(galleries), galleries_1_1 = galleries_1.next(); !galleries_1_1.done; galleries_1_1 = galleries_1.next()) {
                var _b = __read(galleries_1_1.value, 2), key = _b[0], gallery = _b[1];
                var index = gallery.items.findIndex(function (item) { return item.id === String(mediaId); });
                if (index >= 0) {
                    openGallery(key, index);
                    return true;
                }
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (galleries_1_1 && !galleries_1_1.done && (_a = galleries_1.return)) _a.call(galleries_1);
            }
            finally { if (e_1) throw e_1.error; }
        }
        return false;
    }
    function closeViewer() { if (!viewer)
        return; viewer.classList.remove('open'); document.body.classList.remove('fx-media-viewer-open'); viewer.querySelector('[data-fx-media-stage]').innerHTML = ''; active = null; }
    function move(delta) { if (!active)
        return; var next = active.index + delta; if (next < 0 || next >= active.items.length)
        return; active.index = next; renderViewer(); }
    function refreshMedia(mediaId, scope) {
        return __awaiter(this, void 0, void 0, function () {
            var result, stats, bars, galleries_2, galleries_2_1, _a, key, gallery, index, tile, item;
            var e_2, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, loadCounts([mediaId], scope)];
                    case 1:
                        result = _c.sent();
                        stats = result.get(mediaId) || {};
                        bars = __spreadArray([], __read(document.querySelectorAll("[data-fx-media-bar=\"".concat(CSS.escape(mediaId), "\"]"))), false);
                        bars.forEach(function (bar) {
                            var e_3, _a;
                            try {
                                for (var _b = __values(Object.entries({ like: stats.likes || 0, comments: stats.comments || 0, save: stats.saves || 0, share: stats.shares || 0 })), _c = _b.next(); !_c.done; _c = _b.next()) {
                                    var _d = __read(_c.value, 2), key = _d[0], value = _d[1];
                                    var countNode = bar.querySelector("[data-fx-media-count=\"".concat(key, "\"]"));
                                    if (countNode)
                                        countNode.textContent = fmt(value);
                                    var btn = countNode === null || countNode === void 0 ? void 0 : countNode.closest('button');
                                    if (btn)
                                        btn.setAttribute('aria-label', "".concat(key === 'comments' ? 'Comments' : key[0].toUpperCase() + key.slice(1), ", ").concat(fmt(value)));
                                }
                            }
                            catch (e_3_1) { e_3 = { error: e_3_1 }; }
                            finally {
                                try {
                                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                                }
                                finally { if (e_3) throw e_3.error; }
                            }
                            var like = bar.querySelector('[data-fx-media-action="like"]');
                            if (like) {
                                like.classList.toggle('active', !!stats.liked);
                                like.setAttribute('aria-pressed', String(!!stats.liked));
                            }
                            var save = bar.querySelector('[data-fx-media-action="save"]');
                            if (save) {
                                save.classList.toggle('active', !!stats.saved);
                                save.setAttribute('aria-pressed', String(!!stats.saved));
                            }
                        });
                        try {
                            for (galleries_2 = __values(galleries), galleries_2_1 = galleries_2.next(); !galleries_2_1.done; galleries_2_1 = galleries_2.next()) {
                                _a = __read(galleries_2_1.value, 2), key = _a[0], gallery = _a[1];
                                index = gallery.items.findIndex(function (item) { return item.id === mediaId; });
                                if (index >= 0) {
                                    gallery.counts.set(mediaId, stats);
                                    tile = document.querySelector("[data-fx-media-open=\"".concat(CSS.escape(key), "\"][data-fx-media-index=\"").concat(index, "\"] .fx-media-flow-tile-count"));
                                    if (tile)
                                        tile.textContent = "\u2665 ".concat(fmt(stats.likes || 0), " \u00B7 \u25A2 ").concat(fmt(stats.comments || 0));
                                }
                            }
                        }
                        catch (e_2_1) { e_2 = { error: e_2_1 }; }
                        finally {
                            try {
                                if (galleries_2_1 && !galleries_2_1.done && (_b = galleries_2.return)) _b.call(galleries_2);
                            }
                            finally { if (e_2) throw e_2.error; }
                        }
                        if (active === null || active === void 0 ? void 0 : active.items.some(function (item) { return item.id === mediaId; })) {
                            item = active.items[active.index];
                            if (item.id === mediaId) {
                                active.counts.set(mediaId, stats);
                                renderViewer();
                            }
                        }
                        return [2 /*return*/, stats];
                }
            });
        });
    }
    function handleAction(button) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, action, mediaId, scope, room, tables, original, wasActive, query, result, _a, item, url, error_3, field, error, error_4;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        FX = window.FX;
                        if (!(FX === null || FX === void 0 ? void 0 : FX.user)) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        if (!(FX === null || FX === void 0 ? void 0 : FX.client))
                            return [2 /*return*/, FX.toast('Media interactions are unavailable right now.')];
                        action = button.dataset.fxMediaAction, mediaId = button.dataset.fxMediaActionId, scope = button.dataset.fxMediaScope;
                        room = scope === 'room', tables = room ? {
                            like: 'room_message_media_reactions', save: 'room_message_media_bookmarks', share: 'room_message_media_share_events'
                        } : { like: 'post_media_reactions', save: 'post_media_bookmarks', share: 'post_media_share_events' };
                        if (!mediaId)
                            return [2 /*return*/];
                        if (action === 'comment') {
                            if (!window.FrnxupComments)
                                return [2 /*return*/, FX.toast('Comments are unavailable. Refresh and try again.')];
                            window.FrnxupComments.openModal({ type: room ? 'room_media' : 'media', contextId: mediaId, title: 'Media comments' });
                            return [2 /*return*/];
                        }
                        if (!tables[action])
                            return [2 /*return*/];
                        original = button.innerHTML;
                        wasActive = button.classList.contains('active');
                        button.disabled = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 18, 19, 20]);
                        if (!(action === 'like' || action === 'save')) return [3 /*break*/, 6];
                        query = FX.client.from(tables[action]);
                        if (!wasActive) return [3 /*break*/, 3];
                        return [4 /*yield*/, query.delete().eq('media_id', mediaId).eq('user_id', FX.user.id)];
                    case 2:
                        _a = _c.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, query.insert(__assign({ media_id: mediaId, user_id: FX.user.id }, (action === 'like' ? { reaction: 'like' } : {})))];
                    case 4:
                        _a = _c.sent();
                        _c.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && !(result.error.code === '23505' && !wasActive))
                            throw result.error;
                        return [3 /*break*/, 16];
                    case 6:
                        if (!(action === 'share')) return [3 /*break*/, 16];
                        item = ((active === null || active === void 0 ? void 0 : active.items) || []).find(function (entry) { return entry.id === mediaId; }) || __spreadArray([], __read(galleries.values()), false).flatMap(function (g) { return g.items; }).find(function (entry) { return entry.id === mediaId; });
                        if (!item)
                            throw new Error('This media link is no longer available.');
                        url = shareUrl(item);
                        if (!navigator.share) return [3 /*break*/, 11];
                        _c.label = 7;
                    case 7:
                        _c.trys.push([7, 9, , 10]);
                        return [4 /*yield*/, navigator.share({ title: 'Frnxup photo/video', text: 'View this media on Frnxup', url: url })];
                    case 8:
                        _c.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        error_3 = _c.sent();
                        if ((error_3 === null || error_3 === void 0 ? void 0 : error_3.name) === 'AbortError')
                            return [2 /*return*/];
                        throw error_3;
                    case 10: return [3 /*break*/, 14];
                    case 11:
                        if (!((_b = navigator.clipboard) === null || _b === void 0 ? void 0 : _b.writeText)) return [3 /*break*/, 13];
                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                    case 12:
                        _c.sent();
                        FX.toast('Individual media link copied.');
                        return [3 /*break*/, 14];
                    case 13:
                        field = document.createElement('textarea');
                        field.value = url;
                        document.body.append(field);
                        field.select();
                        document.execCommand('copy');
                        field.remove();
                        FX.toast('Individual media link copied.');
                        _c.label = 14;
                    case 14: return [4 /*yield*/, FX.client.from(tables.share).insert({ media_id: mediaId, user_id: FX.user.id })];
                    case 15:
                        error = (_c.sent()).error;
                        if (error)
                            throw error;
                        _c.label = 16;
                    case 16: return [4 /*yield*/, refreshMedia(mediaId, scope)];
                    case 17:
                        _c.sent();
                        if (action === 'like')
                            FX.toast(wasActive ? 'Like removed.' : 'Media liked.');
                        if (action === 'save')
                            FX.toast(wasActive ? 'Removed from saved media.' : 'Media saved.');
                        return [3 /*break*/, 20];
                    case 18:
                        error_4 = _c.sent();
                        FX.toast((error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || 'This media action could not be completed.');
                        return [3 /*break*/, 20];
                    case 19:
                        button.disabled = false;
                        if (!button.isConnected)
                            button.innerHTML = original;
                        return [7 /*endfinally*/];
                    case 20: return [2 /*return*/];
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
    document.addEventListener('click', function (event) {
        var action = event.target.closest('[data-fx-media-action]');
        if (action) {
            event.preventDefault();
            event.stopPropagation();
            handleAction(action);
            return;
        }
        var open = event.target.closest('[data-fx-media-open]');
        if (open) {
            if (event.target.closest('video') && event.target.closest('video').controls)
                return;
            event.preventDefault();
            openGallery(open.dataset.fxMediaOpen, open.dataset.fxMediaIndex);
        }
    });
    document.addEventListener('keydown', function (event) {
        var _a, _b;
        var commentsOpen = !!document.querySelector('.fx-unified-comments-modal');
        if (event.key === 'Escape' && (viewer === null || viewer === void 0 ? void 0 : viewer.classList.contains('open')) && !commentsOpen)
            closeViewer();
        var tile = (_b = (_a = event.target).closest) === null || _b === void 0 ? void 0 : _b.call(_a, '[data-fx-media-open]');
        if (tile && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            openGallery(tile.dataset.fxMediaOpen, tile.dataset.fxMediaIndex);
        }
        if ((viewer === null || viewer === void 0 ? void 0 : viewer.classList.contains('open')) && !commentsOpen) {
            if (event.key === 'ArrowLeft')
                move(-1);
            if (event.key === 'ArrowRight')
                move(1);
        }
    });
    window.FXPostMediaInteractions = { render: render, getMode: getMode, openById: openById, closeViewer: closeViewer };
})();
