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
var _this = this;
(function () {
    'use strict';
    var $ = function (selector) { return document.querySelector(selector); };
    var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
    var savedItems = [];
    var activeFilter = 'all';
    function signed(path) {
        return __awaiter(this, void 0, void 0, function () { var _1; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!path)
                        return [2 /*return*/, ''];
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, FX.mediaUrl(path)];
                case 2: return [2 /*return*/, (_a.sent()) || ''];
                case 3:
                    _1 = _a.sent();
                    return [2 /*return*/, ''];
                case 4: return [2 /*return*/];
            }
        }); });
    }
    function loadSavedPosts() {
        return __awaiter(this, void 0, void 0, function () {
            var host, error_1, _a, postBookmarks, roomBookmarks, roomMenuBookmarks, postIds, roomBookmarkMap, roomBookmarkRows, roomMessageIds, _b, postsResult, roomsResult, posts, roomMessages, _c, postMediaResult, roomMediaResult, roomNamesResult, roomAuthorsResult, postMedia, roomMedia, roomNames, roomAuthors, postMap, roomMap, _loop_1, _d, _e, bookmark, e_1_1, roomBookmarkRows_1, roomBookmarkRows_1_1, bookmark, msg, profile, roomName, rows, media, url, href, e_2_1;
            var e_1, _f, e_2, _g;
            var _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        host = $('#saved-posts-list');
                        if (!host || !FX.client)
                            return [2 /*return*/];
                        _j.label = 1;
                    case 1:
                        _j.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        _j.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _j.sent();
                        FXStates.fail(host, error_1, { retry: loadSavedPosts, title: 'Your saved posts could not be checked' });
                        return [2 /*return*/];
                    case 4:
                        if (!((_h = FX.user) === null || _h === void 0 ? void 0 : _h.id)) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        FXStates.loading(host, { title: 'Loading your saved posts', message: 'Finding the posts and Room updates you bookmarked.' });
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('bookmarks').select('post_id,created_at').eq('user_id', FX.user.id).order('created_at', { ascending: false }),
                                FX.client.from('room_message_bookmarks').select('room_message_id,created_at').eq('user_id', FX.user.id).order('created_at', { ascending: false }),
                                FX.client.from('frnxup_saved_room_messages').select('room_message_id,created_at').eq('user_id', FX.user.id).order('created_at', { ascending: false })
                            ])];
                    case 5:
                        _a = __read.apply(void 0, [_j.sent(), 3]), postBookmarks = _a[0], roomBookmarks = _a[1], roomMenuBookmarks = _a[2];
                        if (postBookmarks.error && roomBookmarks.error && roomMenuBookmarks.error) {
                            FXStates.fail(host, postBookmarks.error, { retry: loadSavedPosts, title: 'Saved posts could not be loaded' });
                            return [2 /*return*/];
                        }
                        postIds = (postBookmarks.data || []).map(function (row) { return row.post_id; }).filter(Boolean);
                        roomBookmarkMap = new Map();
                        __spreadArray(__spreadArray([], __read((roomBookmarks.error ? [] : (roomBookmarks.data || []))), false), __read((roomMenuBookmarks.error ? [] : (roomMenuBookmarks.data || []))), false).forEach(function (row) { var existing = roomBookmarkMap.get(row.room_message_id); if (!existing || new Date(row.created_at || 0) > new Date(existing.created_at || 0))
                            roomBookmarkMap.set(row.room_message_id, row); });
                        roomBookmarkRows = __spreadArray([], __read(roomBookmarkMap.values()), false).sort(function (a, b) { return new Date(b.created_at || 0) - new Date(a.created_at || 0); });
                        roomMessageIds = roomBookmarkRows.map(function (row) { return row.room_message_id; }).filter(Boolean);
                        return [4 /*yield*/, Promise.all([
                                postIds.length ? FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,created_at,profiles!posts_user_id_fkey(username,display_name,avatar_path)').in('id', postIds).eq('status', 'published') : Promise.resolve({ data: [], error: null }),
                                roomMessageIds.length ? FX.client.from('room_messages').select('id,room_id,user_id,body,status,created_at').in('id', roomMessageIds).eq('status', 'published') : Promise.resolve({ data: [], error: null })
                            ])];
                    case 6:
                        _b = __read.apply(void 0, [_j.sent(), 2]), postsResult = _b[0], roomsResult = _b[1];
                        posts = postsResult.error ? [] : (postsResult.data || []), roomMessages = roomsResult.error ? [] : (roomsResult.data || []);
                        return [4 /*yield*/, Promise.all([
                                posts.length ? FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', posts.map(function (row) { return row.id; })) : Promise.resolve({ data: [], error: null }),
                                roomMessages.length ? FX.client.from('room_message_media').select('room_message_id,media_path,media_type,sort_order').in('room_message_id', roomMessages.map(function (row) { return row.id; })) : Promise.resolve({ data: [], error: null }),
                                roomMessages.length ? FX.client.from('rooms').select('id,name').in('id', __spreadArray([], __read(new Set(roomMessages.map(function (row) { return row.room_id; }))), false)) : Promise.resolve({ data: [], error: null }),
                                roomMessages.length ? FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', __spreadArray([], __read(new Set(roomMessages.map(function (row) { return row.user_id; }))), false)) : Promise.resolve({ data: [], error: null })
                            ])];
                    case 7:
                        _c = __read.apply(void 0, [_j.sent(), 4]), postMediaResult = _c[0], roomMediaResult = _c[1], roomNamesResult = _c[2], roomAuthorsResult = _c[3];
                        postMedia = new Map();
                        (postMediaResult.error ? [] : (postMediaResult.data || [])).forEach(function (row) { if (!postMedia.has(row.post_id))
                            postMedia.set(row.post_id, []); postMedia.get(row.post_id).push(row); });
                        roomMedia = new Map();
                        (roomMediaResult.error ? [] : (roomMediaResult.data || [])).forEach(function (row) { if (!roomMedia.has(row.room_message_id))
                            roomMedia.set(row.room_message_id, []); roomMedia.get(row.room_message_id).push(row); });
                        roomNames = new Map((roomNamesResult.data || []).map(function (row) { return [row.id, row.name]; }));
                        roomAuthors = new Map((roomAuthorsResult.data || []).map(function (row) { return [row.id, row]; }));
                        postMap = new Map(posts.map(function (row) { return [row.id, row]; }));
                        roomMap = new Map(roomMessages.map(function (row) { return [row.id, row]; }));
                        savedItems = [];
                        _loop_1 = function (bookmark) {
                            var post, rows, media, url, profile;
                            return __generator(this, function (_k) {
                                switch (_k.label) {
                                    case 0:
                                        post = postMap.get(bookmark.post_id);
                                        if (!post)
                                            return [2 /*return*/, "continue"];
                                        rows = postMedia.get(post.id) || [];
                                        if (post.media_path && !rows.some(function (row) { return row.media_path === post.media_path; }))
                                            rows.unshift({ media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 0 });
                                        media = '';
                                        if (!rows.length) return [3 /*break*/, 2];
                                        return [4 /*yield*/, signed(rows[0].media_path)];
                                    case 1:
                                        url = _k.sent();
                                        if (url)
                                            media = rows[0].media_type === 'video' ? "<video src=\"".concat(esc(url), "\" controls playsinline preload=\"metadata\"></video>") : "<img src=\"".concat(esc(url), "\" alt=\"Saved post photo\" loading=\"lazy\">");
                                        _k.label = 2;
                                    case 2:
                                        profile = post.profiles || {};
                                        savedItems.push({ kind: 'post', id: post.id, createdAt: Date.parse(post.created_at) || Date.parse(bookmark.created_at) || 0, html: "<article class=\"fx-saved-card\" data-saved-kind=\"posts\"><div class=\"fx-saved-card-head\"><div><b>".concat(esc(profile.display_name || profile.username || 'Frnxup member'), "</b><small>").concat(esc(FX.relative(post.created_at)), " \u00B7 ").concat(esc(post.visibility || 'Post'), "</small></div><button type=\"button\" class=\"fx-saved-remove\" data-unsave-post=\"").concat(esc(post.id), "\">Remove saved</button></div>").concat(post.body ? "<p>".concat(esc(post.body), "</p>") : '').concat(media, "<a class=\"fx-saved-open\" href=\"/Posts/view.html?id=").concat(encodeURIComponent(post.id), "\">Open post \u2197</a></article>") });
                                        return [2 /*return*/];
                                }
                            });
                        };
                        _j.label = 8;
                    case 8:
                        _j.trys.push([8, 13, 14, 15]);
                        _d = __values(postBookmarks.data || []), _e = _d.next();
                        _j.label = 9;
                    case 9:
                        if (!!_e.done) return [3 /*break*/, 12];
                        bookmark = _e.value;
                        return [5 /*yield**/, _loop_1(bookmark)];
                    case 10:
                        _j.sent();
                        _j.label = 11;
                    case 11:
                        _e = _d.next();
                        return [3 /*break*/, 9];
                    case 12: return [3 /*break*/, 15];
                    case 13:
                        e_1_1 = _j.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 15];
                    case 14:
                        try {
                            if (_e && !_e.done && (_f = _d.return)) _f.call(_d);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 15:
                        _j.trys.push([15, 21, 22, 23]);
                        roomBookmarkRows_1 = __values(roomBookmarkRows), roomBookmarkRows_1_1 = roomBookmarkRows_1.next();
                        _j.label = 16;
                    case 16:
                        if (!!roomBookmarkRows_1_1.done) return [3 /*break*/, 20];
                        bookmark = roomBookmarkRows_1_1.value;
                        msg = roomMap.get(bookmark.room_message_id);
                        if (!msg)
                            return [3 /*break*/, 19];
                        profile = roomAuthors.get(msg.user_id) || {};
                        roomName = roomNames.get(msg.room_id) || 'Frnxup Room';
                        rows = roomMedia.get(msg.id) || [];
                        media = '';
                        if (!rows.length) return [3 /*break*/, 18];
                        return [4 /*yield*/, signed(rows[0].media_path)];
                    case 17:
                        url = _j.sent();
                        if (url)
                            media = rows[0].media_type === 'video' ? "<video src=\"".concat(esc(url), "\" controls playsinline preload=\"metadata\"></video>") : "<img src=\"".concat(esc(url), "\" alt=\"Saved Room photo\" loading=\"lazy\">");
                        _j.label = 18;
                    case 18:
                        href = "/Rooms/view.html?id=".concat(encodeURIComponent(msg.room_id), "&message=").concat(encodeURIComponent(msg.id));
                        savedItems.push({ kind: 'room', id: msg.id, createdAt: Date.parse(msg.created_at) || Date.parse(bookmark.created_at) || 0, html: "<article class=\"fx-saved-card\" data-saved-kind=\"rooms\"><div class=\"fx-saved-card-head\"><div><b>".concat(esc(profile.display_name || profile.username || 'Frnxup member'), "</b><small>Posted in ").concat(esc(roomName), " \u00B7 ").concat(esc(FX.relative(msg.created_at)), "</small></div><button type=\"button\" class=\"fx-saved-remove\" data-unsave-room=\"").concat(esc(msg.id), "\">Remove saved</button></div>").concat(msg.body ? "<p>".concat(esc(msg.body), "</p>") : '').concat(media, "<a class=\"fx-saved-open\" href=\"").concat(href, "\">Open Room post \u2197</a></article>") });
                        _j.label = 19;
                    case 19:
                        roomBookmarkRows_1_1 = roomBookmarkRows_1.next();
                        return [3 /*break*/, 16];
                    case 20: return [3 /*break*/, 23];
                    case 21:
                        e_2_1 = _j.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 23];
                    case 22:
                        try {
                            if (roomBookmarkRows_1_1 && !roomBookmarkRows_1_1.done && (_g = roomBookmarkRows_1.return)) _g.call(roomBookmarkRows_1);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 23:
                        savedItems.sort(function (a, b) { return b.createdAt - a.createdAt; });
                        $('#saved-count').textContent = String(savedItems.length);
                        renderSavedItems();
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderSavedItems() { var host = $('#saved-posts-list'); if (!host)
        return; var items = savedItems.filter(function (item) { return activeFilter === 'all' || (activeFilter === 'posts' && item.kind === 'post') || (activeFilter === 'rooms' && item.kind === 'room'); }); if (!items.length) {
        FXStates.empty(host, { title: activeFilter === 'all' ? 'No saved posts yet' : "No saved ".concat(activeFilter === 'posts' ? 'feed' : 'Room', " posts"), message: 'Use Save on a post to keep it in this collection.' });
        return;
    } host.innerHTML = items.map(function (item) { return item.html; }).join(''); FXStates.loaded(host); }
    document.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () { var filter, post, room, button, result, results, failed, error_2; return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                filter = event.target.closest('[data-saved-filter]');
                if (filter) {
                    activeFilter = filter.dataset.savedFilter;
                    document.querySelectorAll('[data-saved-filter]').forEach(function (button) { return button.classList.toggle('is-active', button === filter); });
                    renderSavedItems();
                    return [2 /*return*/];
                }
                post = event.target.closest('[data-unsave-post]');
                room = event.target.closest('[data-unsave-room]');
                if (!post && !room)
                    return [2 /*return*/];
                button = post || room;
                button.disabled = true;
                _a.label = 1;
            case 1:
                _a.trys.push([1, 6, , 7]);
                result = void 0;
                if (!post) return [3 /*break*/, 3];
                return [4 /*yield*/, FX.client.from('bookmarks').delete().eq('user_id', FX.user.id).eq('post_id', post.dataset.unsavePost)];
            case 2:
                result = _a.sent();
                if (result.error)
                    throw result.error;
                return [3 /*break*/, 5];
            case 3: return [4 /*yield*/, Promise.all([FX.client.from('room_message_bookmarks').delete().eq('user_id', FX.user.id).eq('room_message_id', room.dataset.unsaveRoom), FX.client.from('frnxup_saved_room_messages').delete().eq('user_id', FX.user.id).eq('room_message_id', room.dataset.unsaveRoom)])];
            case 4:
                results = _a.sent();
                failed = results.find(function (item) { return item.error; });
                if (failed)
                    throw failed.error;
                _a.label = 5;
            case 5:
                savedItems = savedItems.filter(function (item) { return item.id !== (post ? post.dataset.unsavePost : room.dataset.unsaveRoom); });
                $('#saved-count').textContent = String(savedItems.length);
                renderSavedItems();
                FX.toast('Removed from Saved Posts.');
                return [3 /*break*/, 7];
            case 6:
                error_2 = _a.sent();
                button.disabled = false;
                FX.toast(error_2.message || 'This saved item could not be removed.');
                return [3 /*break*/, 7];
            case 7: return [2 /*return*/];
        }
    }); }); });
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', loadSavedPosts);
    else
        loadSavedPosts();
})();
