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
document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
    function loadMediaForNotifications(items) {
        return __awaiter(this, void 0, void 0, function () {
            var postIds, mediaByPost, posts, _1, missingIds, media, _2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        postIds = __spreadArray([], __read(new Set(items.filter(function (item) { return item.target_type === 'post' && item.target_id; }).map(function (item) { return item.target_id; }))), false);
                        mediaByPost = new Map();
                        if (!postIds.length)
                            return [2 /*return*/, mediaByPost];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('posts').select('id,media_path,media_type').in('id', postIds)];
                    case 2:
                        posts = (_a.sent()).data;
                        (posts || []).forEach(function (post) {
                            if (post.media_path && post.media_type !== 'video')
                                mediaByPost.set(post.id, post.media_path);
                        });
                        return [3 /*break*/, 4];
                    case 3:
                        _1 = _a.sent();
                        return [3 /*break*/, 4];
                    case 4:
                        missingIds = postIds.filter(function (id) { return !mediaByPost.has(id); });
                        if (!missingIds.length) return [3 /*break*/, 8];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', missingIds).eq('media_type', 'image').order('sort_order', { ascending: true }).limit(100)];
                    case 6:
                        media = (_a.sent()).data;
                        (media || []).forEach(function (row) { if (!mediaByPost.has(row.post_id))
                            mediaByPost.set(row.post_id, row.media_path); });
                        return [3 /*break*/, 8];
                    case 7:
                        _2 = _a.sent();
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/, mediaByPost];
                }
            });
        });
    }
    function load() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, items, missingActorIds, actorProfiles, actorIndex_1, profileLookupError_1, actorPageIds, actorPages, _b, pages, pagesError, _3, mediaByPost, imagePaths, signedUrls, actorAvatarUrls;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (host.dataset.fxHasContent !== 'true') {
                            FXStates.loading(host, { title: 'Loading notifications', message: 'Checking your latest Frnxup alerts.' });
                        }
                        return [4 /*yield*/, FX.client.from('notifications')
                                .select('*,profiles!notifications_actor_id_fkey(display_name,username,avatar_path)')
                                .eq('user_id', FX.user.id)
                                .order('created_at', { ascending: false })
                                .limit(100)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: load });
                            return [2 /*return*/];
                        }
                        items = data || [];
                        missingActorIds = __spreadArray([], __read(new Set(items.filter(function (item) { return !item.profiles && item.actor_id; }).map(function (item) { return item.actor_id; }))), false);
                        if (!(missingActorIds.length && FX.relatedMemberProfiles)) return [3 /*break*/, 5];
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.relatedMemberProfiles(missingActorIds)];
                    case 3:
                        actorProfiles = _c.sent();
                        actorIndex_1 = new Map((actorProfiles || []).map(function (profile) { return [profile.user_id, __assign(__assign({}, profile), { id: profile.user_id })]; }));
                        items.forEach(function (item) { if (!item.profiles && actorIndex_1.has(item.actor_id))
                            item.profiles = actorIndex_1.get(item.actor_id); });
                        return [3 /*break*/, 5];
                    case 4:
                        profileLookupError_1 = _c.sent();
                        console.warn('[Frnxup avatars] Notification actor profile lookup unavailable:', (profileLookupError_1 === null || profileLookupError_1 === void 0 ? void 0 : profileLookupError_1.message) || profileLookupError_1);
                        return [3 /*break*/, 5];
                    case 5:
                        actorPageIds = __spreadArray([], __read(new Set(items.map(function (item) { return item.actor_page_id; }).filter(Boolean).map(String))), false);
                        actorPages = new Map();
                        if (!actorPageIds.length) return [3 /*break*/, 9];
                        _c.label = 6;
                    case 6:
                        _c.trys.push([6, 8, , 9]);
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,avatar_path').in('id', actorPageIds)];
                    case 7:
                        _b = _c.sent(), pages = _b.data, pagesError = _b.error;
                        if (!pagesError)
                            (pages || []).forEach(function (page) { return actorPages.set(String(page.id), page); });
                        return [3 /*break*/, 9];
                    case 8:
                        _3 = _c.sent();
                        return [3 /*break*/, 9];
                    case 9:
                        items.forEach(function (item) { item.actor_page = item.actor_page_id ? (actorPages.get(String(item.actor_page_id)) || null) : null; });
                        if (!items.length) {
                            if (markAll)
                                markAll.disabled = true;
                            FXStates.empty(host, { title: 'You are all caught up', message: 'There are no new notifications to show right now.' });
                            FXStates.loaded(host);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, loadMediaForNotifications(items)];
                    case 10:
                        mediaByPost = _c.sent();
                        imagePaths = __spreadArray([], __read(new Set(__spreadArray(__spreadArray([], __read(items.map(function (item) { var _a; return (_a = item.actor_page) === null || _a === void 0 ? void 0 : _a.avatar_path; }).filter(Boolean)), false), __read(items.map(function (item) { return item.target_type === 'post' ? mediaByPost.get(item.target_id) : null; }).filter(Boolean)), false))), false);
                        signedUrls = new Map();
                        return [4 /*yield*/, Promise.all(imagePaths.map(function (path) { return __awaiter(_this, void 0, void 0, function () {
                                var url, _4;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            _a.trys.push([0, 2, , 3]);
                                            return [4 /*yield*/, FX.mediaUrl(path)];
                                        case 1:
                                            url = _a.sent();
                                            if (url)
                                                signedUrls.set(path, url);
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _4 = _a.sent();
                                            return [3 /*break*/, 3];
                                        case 3: return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 11:
                        _c.sent();
                        actorAvatarUrls = new Map();
                        return [4 /*yield*/, Promise.all(items.map(function (item) { return __awaiter(_this, void 0, void 0, function () {
                                var profile, url, _a, _b, _5;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _d.trys.push([0, 6, , 7]);
                                            profile = item.profiles;
                                            if (!((_c = item.actor_page) === null || _c === void 0 ? void 0 : _c.avatar_path)) return [3 /*break*/, 1];
                                            _a = (signedUrls.get(item.actor_page.avatar_path) || '');
                                            return [3 /*break*/, 5];
                                        case 1:
                                            if (!(profile === null || profile === void 0 ? void 0 : profile.avatar_path)) return [3 /*break*/, 3];
                                            return [4 /*yield*/, (FX.profileAvatarUrl ? FX.profileAvatarUrl(profile, item.actor_id) : FX.mediaUrl(profile.avatar_path))];
                                        case 2:
                                            _b = _d.sent();
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _b = '';
                                            _d.label = 4;
                                        case 4:
                                            _a = (_b);
                                            _d.label = 5;
                                        case 5:
                                            url = _a;
                                            if (url)
                                                actorAvatarUrls.set(item.id, url);
                                            return [3 /*break*/, 7];
                                        case 6:
                                            _5 = _d.sent();
                                            return [3 /*break*/, 7];
                                        case 7: return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 12:
                        _c.sent();
                        host.innerHTML = items.map(function (item) {
                            var _a, _b, _c, _d, _e;
                            var actor = ((_a = item.actor_page) === null || _a === void 0 ? void 0 : _a.name) || ((_b = item.profiles) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = item.profiles) === null || _c === void 0 ? void 0 : _c.username) || 'Frnxup';
                            var avatarPath = ((_d = item.actor_page) === null || _d === void 0 ? void 0 : _d.avatar_path) || ((_e = item.profiles) === null || _e === void 0 ? void 0 : _e.avatar_path) || '';
                            var avatarUrl = actorAvatarUrls.get(item.id) || signedUrls.get(avatarPath) || '';
                            var avatarMarkup = avatarUrl
                                ? "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"").concat(FX.esc(actor), "\" loading=\"lazy\">")
                                : "<span>".concat(FX.esc(initials(actor)), "</span>");
                            var presentation = typePresentation(item.type);
                            var postPath = item.target_type === 'post' ? mediaByPost.get(item.target_id) : '';
                            var thumbnailUrl = postPath ? (signedUrls.get(postPath) || '') : '';
                            var thumbnailMarkup = thumbnailUrl
                                ? "<span class=\"fx-notification-thumb\"><img src=\"".concat(FX.esc(thumbnailUrl), "\" alt=\"Related post photo\" loading=\"lazy\"></span>")
                                : "<span class=\"fx-notification-go\" aria-hidden=\"true\">\u203A</span>";
                            var isUnread = !item.read_at;
                            return "<a class=\"fx-notification-card".concat(isUnread ? ' is-unread' : ' is-read', "\" href=\"").concat(FX.esc(notificationHref(item)), "\" data-notification=\"").concat(FX.esc(item.id), "\" data-read=\"").concat(isUnread ? 'false' : 'true', "\" aria-label=\"").concat(FX.esc("".concat(actor, " ").concat(notificationAction(item))), "\">\n        <span class=\"fx-notification-avatar-wrap\"><span class=\"fx-notification-avatar\">").concat(avatarMarkup, "</span><span class=\"fx-notification-type-icon is-").concat(FX.esc(presentation.kind), "\">").concat(presentation.icon, "</span></span>\n        <span class=\"fx-notification-content\"><span class=\"fx-notification-copy\"><strong>").concat(FX.esc(actor), "</strong> ").concat(FX.esc(notificationAction(item)), "</span><time datetime=\"").concat(FX.esc(item.created_at || ''), "\">").concat(FX.esc(FX.relative(item.created_at)), "</time></span>\n        ").concat(thumbnailMarkup, "\n        ").concat(isUnread ? '<span class="fx-notification-unread-dot" aria-label="Unread"></span>' : '', "\n      </a>");
                        }).join('');
                        if (markAll)
                            markAll.disabled = !items.some(function (item) { return !item.read_at; });
                        host.querySelectorAll('[data-notification]').forEach(function (card) { return card.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
                            var id, href, updateError, updateError_1;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        event.preventDefault();
                                        id = card.dataset.notification;
                                        href = card.getAttribute('href');
                                        if (!(card.dataset.read !== 'true')) return [3 /*break*/, 4];
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, FX.client.from('notifications')
                                                .update({ read_at: new Date().toISOString() })
                                                .eq('id', id).eq('user_id', FX.user.id).is('read_at', null)];
                                    case 2:
                                        updateError = (_a.sent()).error;
                                        if (updateError)
                                            console.warn('Could not mark notification as read:', updateError.message);
                                        try {
                                            window.dispatchEvent(new Event('frnxup:notifications-updated'));
                                        }
                                        catch (_) { }
                                        return [3 /*break*/, 4];
                                    case 3:
                                        updateError_1 = _a.sent();
                                        console.warn('Could not mark notification as read:', updateError_1);
                                        return [3 /*break*/, 4];
                                    case 4:
                                        location.assign(href);
                                        return [2 /*return*/];
                                }
                            });
                        }); }); });
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    var host, markAll, error_1, typePresentation, notificationHref, notificationAction, initials, notificationRefreshTimer, scheduleNotificationRefresh;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                host = document.querySelector('#notification-list');
                markAll = document.querySelector('#mark-all');
                if (!host)
                    return [2 /*return*/];
                _a.label = 1;
            case 1:
                _a.trys.push([1, 3, , 4]);
                return [4 /*yield*/, FX.loadUser()];
            case 2:
                _a.sent();
                return [3 /*break*/, 4];
            case 3:
                error_1 = _a.sent();
                FXStates.fail(host, error_1, { retry: function () { return location.reload(); }, title: 'Notifications could not be initialized' });
                if (markAll)
                    markAll.disabled = true;
                return [2 /*return*/];
            case 4:
                if (!FX.client) {
                    FXStates.render(host, 'configuration');
                    if (markAll)
                        markAll.disabled = true;
                    return [2 /*return*/];
                }
                if (!FX.user) {
                    FXStates.render(host, 'auth', {
                        title: 'Sign in to view notifications',
                        message: 'Your Frnxup alerts and updates will appear here after you sign in.',
                        href: '/Auth/index.html?next=%2FNotifications%2Findex.html'
                    });
                    if (markAll)
                        markAll.disabled = true;
                    return [2 /*return*/];
                }
                typePresentation = function (type) {
                    var value = String(type || '').toLowerCase();
                    if (/security_new_login|security_login/.test(value))
                        return { icon: '🔐', kind: 'security' };
                    if (/reaction|like/.test(value))
                        return { icon: '👍', kind: 'reaction' };
                    if (/comment|mention/.test(value))
                        return { icon: '💬', kind: 'comment' };
                    if (/friend/.test(value))
                        return { icon: '👥', kind: 'friend' };
                    if (/page_support|page_follow/.test(value))
                        return { icon: '✦', kind: 'page' };
                    if (/upload|photo|video|post/.test(value))
                        return { icon: '▣', kind: 'media' };
                    if (/challenge/.test(value))
                        return { icon: '⚔️', kind: 'community' };
                    if (/room|group/.test(value))
                        return { icon: '▤', kind: 'community' };
                    if (/message/.test(value))
                        return { icon: '✉', kind: 'message' };
                    if (/birthday/.test(value))
                        return { icon: '🎂', kind: 'birthday' };
                    if (/memory/.test(value))
                        return { icon: '🕰️', kind: 'memory' };
                    if (/profile/.test(value))
                        return { icon: '◉', kind: 'profile' };
                    if (/market/.test(value))
                        return { icon: '🛍️', kind: 'market' };
                    return { icon: '●', kind: 'general' };
                };
                notificationHref = function (item) {
                    if (item.type === 'birthday_self')
                        return '/Dashboard/index.html';
                    if (item.target_type === 'security')
                        return '/Dashboard/account-security.html';
                    if (item.target_type === 'memory')
                        return '/Dashboard/memories.html';
                    if (item.target_type === 'profile' && item.target_id)
                        return "/Dashboard/profile.html?id=".concat(encodeURIComponent(item.target_id));
                    if (item.target_type === 'post' && item.target_id)
                        return "/Posts/view.html?id=".concat(encodeURIComponent(item.target_id));
                    if (item.target_type === 'page' && item.target_id)
                        return "/Pages/view.html?id=".concat(encodeURIComponent(item.target_id));
                    if (item.target_type === 'status')
                        return '/index.html';
                    if (item.target_type === 'room' && item.target_id)
                        return "/Rooms/view.html?id=".concat(encodeURIComponent(item.target_id));
                    if (item.target_type === 'conversation' && item.target_id)
                        return "/Messages/chat.html?id=".concat(encodeURIComponent(item.target_id));
                    if (item.target_type === 'edu_challenge_invite' && item.target_id)
                        return "/Edu-Afrika/challenges.html?invite=".concat(encodeURIComponent(item.target_id));
                    return '/Notifications/index.html';
                };
                notificationAction = function (item) {
                    var type = String(item.type || '').toLowerCase();
                    var body = String(item.body || '').trim();
                    if (/security_new_login|security_login/.test(type))
                        return 'detected a new sign-in to your Frnxup account.';
                    if (/post_reaction/.test(type))
                        return 'reacted to your post.';
                    if (/post_comment/.test(type))
                        return body && !/^someone commented/i.test(body) ? "commented on your post: \u201C".concat(body, "\u201D") : 'commented on your post.';
                    if (/comment_mention/.test(type))
                        return body ? "mentioned you in a comment: \u201C".concat(body, "\u201D") : 'mentioned you in a comment.';
                    if (/page_support|page_follow/.test(type))
                        return 'started supporting your Frnxup Page.';
                    if (/friend_request_response/.test(type))
                        return 'responded to your friend request.';
                    if (/friend_request/.test(type))
                        return 'sent you a friend request.';
                    if (/new_upload|profile_photo/.test(type))
                        return 'shared a new photo or video.';
                    if (/profile_cover/.test(type))
                        return 'updated their cover photo.';
                    if (/new_post/.test(type))
                        return 'shared a new post.';
                    if (/new_message/.test(type))
                        return body ? "sent you a message: \u201C".concat(body, "\u201D") : 'sent you a message.';
                    if (/edu_challenge_invite/.test(type))
                        return body || 'challenged you to an EDU-AFRIKA exam competition.';
                    if (/room_activity/.test(type))
                        return 'posted a new message in a room you belong to.';
                    if (/memory/.test(type))
                        return 'shared a memory reminder with you.';
                    if (/birthday/.test(type))
                        return body || 'is celebrating a birthday today.';
                    return body || item.title || 'sent you an update.';
                };
                initials = function (name) { return String(name || 'F').trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join('').toUpperCase() || 'F'; };
                return [4 /*yield*/, load()];
            case 5:
                _a.sent();
                notificationRefreshTimer = null;
                scheduleNotificationRefresh = function () {
                    if (notificationRefreshTimer)
                        window.clearTimeout(notificationRefreshTimer);
                    notificationRefreshTimer = window.setTimeout(load, 300);
                };
                try {
                    FX.client.channel("fx-notifications-page-".concat(FX.user.id))
                        .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: "user_id=eq.".concat(FX.user.id) }, scheduleNotificationRefresh)
                        .subscribe();
                }
                catch (_) { }
                if (markAll)
                    markAll.onclick = function () { return __awaiter(void 0, void 0, void 0, function () {
                        var error;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (markAll.disabled)
                                        return [2 /*return*/];
                                    markAll.disabled = true;
                                    markAll.textContent = 'Marking…';
                                    return [4 /*yield*/, FX.client.from('notifications')
                                            .update({ read_at: new Date().toISOString() })
                                            .eq('user_id', FX.user.id).is('read_at', null)];
                                case 1:
                                    error = (_a.sent()).error;
                                    markAll.textContent = 'Mark all as read';
                                    if (!error) return [3 /*break*/, 2];
                                    markAll.disabled = false;
                                    FX.toast('Could not mark notifications as read. Please try again.');
                                    console.error('Mark all notifications as read failed:', error);
                                    return [3 /*break*/, 4];
                                case 2:
                                    try {
                                        window.dispatchEvent(new Event('frnxup:notifications-updated'));
                                    }
                                    catch (_) { }
                                    FX.toast('Notifications marked as read.');
                                    return [4 /*yield*/, load()];
                                case 3:
                                    _a.sent();
                                    _a.label = 4;
                                case 4: return [2 /*return*/];
                            }
                        });
                    }); };
                return [2 /*return*/];
        }
    });
}); });
