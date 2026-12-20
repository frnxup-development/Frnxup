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
(function () {
    var $ = FX.qs;
    var esc = FX.esc;
    var FALLBACK_COVER = 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=85';
    var ownProfile = null;
    var initials = function (value) { return String(value || 'F').trim().slice(0, 1).toUpperCase(); };
    var countLabel = function (value) { return Number(value || 0).toLocaleString(); };
    var setAvatar = function (el, path, name) { return __awaiter(void 0, void 0, void 0, function () {
        var url;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!el)
                        return [2 /*return*/];
                    el.textContent = initials(name);
                    if (!path) return [3 /*break*/, 2];
                    return [4 /*yield*/, FX.mediaUrl(path)];
                case 1:
                    url = _a.sent();
                    if (url)
                        el.innerHTML = "<img src=\"".concat(esc(url), "\" alt=\"").concat(esc(name || 'Profile photo'), "\">");
                    _a.label = 2;
                case 2: return [2 /*return*/];
            }
        });
    }); };
    var showError = function (message, target) {
        if (target === void 0) { target = '#fx-post-message'; }
        var el = $(target);
        if (el)
            el.textContent = message || 'Something went wrong. Please try again.';
    };
    var countQueryErrors = [];
    var countRows = function (table, configure) { return __awaiter(void 0, void 0, void 0, function () {
        var query, _a, count, error;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    query = FX.client.from(table).select('*', { count: 'exact', head: true });
                    query = configure(query);
                    return [4 /*yield*/, query];
                case 1:
                    _a = _b.sent(), count = _a.count, error = _a.error;
                    if (error) {
                        countQueryErrors.push(error);
                        return [2 /*return*/, null];
                    }
                    return [2 /*return*/, count || 0];
            }
        });
    }); };
    function loadStats() {
        return __awaiter(this, void 0, void 0, function () {
            var id, _a, friends, posts, groups, alerts, messages, stateHost;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        countQueryErrors.length = 0;
                        id = FX.user.id;
                        return [4 /*yield*/, Promise.all([
                                countRows('friendships', function (q) { return q.or("user_a.eq.".concat(id, ",user_b.eq.").concat(id)); }),
                                countRows('posts', function (q) { return q.eq('user_id', id).eq('status', 'published'); }),
                                countRows('room_members', function (q) { return q.eq('user_id', id).eq('status', 'active'); }),
                                countRows('notifications', function (q) { return q.eq('user_id', id).is('read_at', null); }),
                                countRows('message_receipts', function (q) { return q.eq('user_id', id).is('read_at', null); })
                            ])];
                    case 1:
                        _a = __read.apply(void 0, [_c.sent(), 5]), friends = _a[0], posts = _a[1], groups = _a[2], alerts = _a[3], messages = _a[4];
                        $('#fx-stat-friends').textContent = friends === null ? '—' : countLabel(friends);
                        $('#fx-stat-posts').textContent = posts === null ? '—' : countLabel(posts);
                        $('#fx-stat-groups').textContent = groups === null ? '—' : countLabel(groups);
                        $('#fx-stat-unread').textContent = alerts === null ? '—' : countLabel(alerts);
                        $('#fx-top-notifications').textContent = alerts === null ? '—' : countLabel(alerts);
                        $('#fx-top-messages').textContent = messages === null ? '—' : countLabel(messages);
                        stateHost = $('#fx-stats-state');
                        if (countQueryErrors.length) {
                            if (!stateHost) {
                                stateHost = document.createElement('div');
                                stateHost.id = 'fx-stats-state';
                                (_b = $('.fx-stats')) === null || _b === void 0 ? void 0 : _b.insertAdjacentElement('afterend', stateHost);
                            }
                            FXStates.fail(stateHost, countQueryErrors[0], { retry: loadStats, title: 'Some dashboard statistics could not be loaded', message: 'Frnxup could not retrieve every account count. The unavailable values are shown as dashes, not zero.' });
                        }
                        else if (stateHost) {
                            stateHost.remove();
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadCompletion(profile) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, details, error, stateHost, checks, percent;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, FX.client.from('profile_details').select('education,occupation,interests').eq('profile_id', FX.user.id).maybeSingle()];
                    case 1:
                        _a = _d.sent(), details = _a.data, error = _a.error;
                        stateHost = $('#fx-completion-state');
                        if (error) {
                            if (!stateHost) {
                                stateHost = document.createElement('div');
                                stateHost.id = 'fx-completion-state';
                                (_b = $('.fx-completion-widget')) === null || _b === void 0 ? void 0 : _b.append(stateHost);
                            }
                            FXStates.fail(stateHost, error, { retry: function () { return loadCompletion(profile); }, title: 'Profile completion could not be checked' });
                            return [2 /*return*/];
                        }
                        if (stateHost)
                            stateHost.remove();
                        checks = [
                            !!profile.display_name,
                            !!profile.username,
                            !!profile.bio,
                            !!profile.avatar_path,
                            !!profile.cover_path,
                            !!((details === null || details === void 0 ? void 0 : details.education) || (details === null || details === void 0 ? void 0 : details.occupation)),
                            !!((_c = details === null || details === void 0 ? void 0 : details.interests) === null || _c === void 0 ? void 0 : _c.length)
                        ];
                        percent = Math.round(checks.filter(Boolean).length / checks.length * 100);
                        $('#fx-progress-number').textContent = "".concat(percent, "%");
                        $('#fx-progress-ring').style.setProperty('--progress', "".concat(percent * 3.6, "deg"));
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadActivity() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, host, actorIds, actors, _b, profiles, profileError;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, FX.client.from('notifications')
                            .select('id,actor_id,type,title,body,created_at,read_at')
                            .eq('user_id', FX.user.id).order('created_at', { ascending: false }).limit(5)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        host = $('#fx-activity-list');
                        if (error) {
                            FXStates.fail(host, error, { retry: loadActivity });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'No recent activity', message: 'Your community updates will appear here when something happens.' });
                            return [2 /*return*/];
                        }
                        actorIds = __spreadArray([], __read(new Set(data.map(function (x) { return x.actor_id; }).filter(Boolean))), false);
                        actors = new Map();
                        if (!actorIds.length) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,display_name,username,avatar_path').in('id', actorIds)];
                    case 2:
                        _b = _c.sent(), profiles = _b.data, profileError = _b.error;
                        if (profileError) {
                            FXStates.fail(host, profileError, { retry: loadActivity, title: 'Activity member details could not be loaded' });
                            return [2 /*return*/];
                        }
                        actors = new Map((profiles || []).map(function (p) { return [p.id, p]; }));
                        _c.label = 3;
                    case 3:
                        host.innerHTML = data.map(function (row) {
                            var actor = actors.get(row.actor_id);
                            var text = row.body || row.title || 'You have a new Frnxup update.';
                            var icon = /message|chat/i.test(row.type) ? '✉' : /friend/i.test(row.type) ? '♧' : /like|reaction/i.test(row.type) ? '♥' : '●';
                            return "<div class=\"fx-activity-item ".concat(row.read_at ? '' : 'unread', "\"><span class=\"fx-activity-icon\">").concat(icon, "</span><div class=\"fx-activity-copy\"><b>").concat(esc((actor === null || actor === void 0 ? void 0 : actor.display_name) || (actor === null || actor === void 0 ? void 0 : actor.username) || row.title || 'Frnxup'), "</b> ").concat(esc(text), "<small>").concat(esc(FX.relative(row.created_at)), "</small></div></div>");
                        }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadBirthdayCelebration() {
        return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
            return [2 /*return*/];
        }); });
    }
    function loadTrending() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, tags;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#fx-trending');
                        return [4 /*yield*/, FX.client.from('rooms').select('id,name,category,member_count')
                                .eq('status', 'active').eq('visibility', 'public').order('member_count', { ascending: false }).limit(6)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadTrending });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'No trending topics yet', message: 'Popular room topics will appear here as communities grow.' });
                            return [2 /*return*/];
                        }
                        tags = __spreadArray([], __read(new Set(data.map(function (room) { return room.category || room.name; }).filter(Boolean))), false).slice(0, 6);
                        host.innerHTML = "<a class=\"fx-topic\" href=\"/Rooms/index.html\">#Frnxup</a>" + tags.map(function (tag) { return "<a class=\"fx-topic\" href=\"/Rooms/index.html\">#".concat(esc(tag.replace(/\s+/g, '')), "</a>"); }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadOwnPosts() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, ids, _b, mediaResult, actionCounts, rows, mediaError, byPost, all, urls, urlMap;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#fx-own-posts');
                        return [4 /*yield*/, FX.client.from('posts').select('id,user_id,body,media_path,media_type,created_at,comments_enabled')
                                .eq('user_id', FX.user.id).is('page_id', null).eq('status', 'published').order('created_at', { ascending: false }).limit(3)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadOwnPosts });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'You have not published a post yet', message: 'Share your first update to start your personal feed.' });
                            return [2 /*return*/];
                        }
                        ids = data.map(function (post) { return post.id; });
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true }),
                                window.FXPostReactions && window.FXPostReactions.loadCounts ? window.FXPostReactions.loadCounts(ids) : Promise.resolve(new Map())
                            ])];
                    case 2:
                        _b = __read.apply(void 0, [_c.sent(), 2]), mediaResult = _b[0], actionCounts = _b[1];
                        rows = mediaResult.data, mediaError = mediaResult.error;
                        if (mediaError) {
                            FXStates.fail(host, mediaError, { retry: loadOwnPosts, title: 'Your post photos and videos could not be loaded' });
                            return [2 /*return*/];
                        }
                        byPost = new Map();
                        (rows || []).forEach(function (row) { if (!byPost.has(row.post_id))
                            byPost.set(row.post_id, []); byPost.get(row.post_id).push(row); });
                        data.forEach(function (post) { if (!byPost.has(post.id) && post.media_path)
                            byPost.set(post.id, [{ post_id: post.id, media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1 }]); });
                        all = __spreadArray([], __read(byPost.values()), false).flat();
                        return [4 /*yield*/, Promise.all(all.map(function (item) { return FX.mediaUrl(item.media_path); }))];
                    case 3:
                        urls = _c.sent();
                        urlMap = new Map(all.map(function (item, index) { return [item.media_path, urls[index]]; }));
                        host.innerHTML = data.map(function (post) {
                            var _a, stats, actions, myReaction;
                            var media = (byPost.get(post.id) || []).map(function (item) { var _a; return ({ url: urlMap.get(item.media_path), type: item.media_type, name: "frnxup-".concat(post.id, "-").concat(item.sort_order, ".").concat((((_a = item.media_path) === null || _a === void 0 ? void 0 : _a.split('.').pop()) || (item.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); }).filter(function (item) { return item.url; });
                            var collage = ((_a = window.FXMediaTools) === null || _a === void 0 ? void 0 : _a.collage(media, "dashboard-".concat(post.id), 'Your post media')) || '';
                            stats = (actionCounts && actionCounts.get(post.id)) || {};
                            myReaction = stats.liked ? 'like' : '';
                            actions = window.FXPostReactions && window.FXPostReactions.markup
                                ? window.FXPostReactions.markup(post.id, [], Number(stats.comments || stats.comments_count || 0), stats, post.comments_enabled !== false)
                                : '';
                            return '<article class="fx-own-post post-card" data-post="' + esc(post.id) + '" data-owner="' + esc(post.user_id || '') + '" data-my-reaction="' + myReaction + '" data-comments-enabled="' + (post.comments_enabled === false ? '0' : '1') + '"><div class="fx-own-post-head"><span class="avatar">' + esc(initials((ownProfile && (ownProfile.display_name || ownProfile.username)) || 'You')) + '</span><div><b>' + esc((ownProfile && (ownProfile.display_name || ownProfile.username)) || 'You') + '</b><small>' + esc(FX.relative(post.created_at)) + '</small></div></div>' + (post.body ? '<div class="fx-own-post-body">' + esc(post.body) + '</div>' : '') + collage + actions + '</article>';
                        }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function bindOwnPostComments() {
        var host = $('#fx-own-posts');
        if (!host || host.getAttribute('data-fx-comments-bound') === '1')
            return;
        host.setAttribute('data-fx-comments-bound', '1');
        host.addEventListener('click', function (event) {
            var button = event.target && event.target.closest ? event.target.closest('[data-comment]') : null;
            if (!button || !host.contains(button))
                return;
            event.preventDefault();
            if (window.FrnxupComments && window.FrnxupComments.openModal)
                window.FrnxupComments.openModal({ type: 'post', contextId: button.getAttribute('data-comment'), title: 'Comments' });
            else
                FX.toast('Comments are not available right now.');
        });
    }
    function updateProfileImage(kind, file) {
        return __awaiter(this, void 0, void 0, function () {
            var stateHost, anchor, path, field, error, url, error_1;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!file)
                            return [2 /*return*/];
                        stateHost = $('.fx-profile-upload-state');
                        if (!stateHost) {
                            stateHost = document.createElement('div');
                            stateHost.className = 'fx-profile-upload-state';
                            anchor = $('.fx-profile-bar') || $('#fx-cover');
                            anchor === null || anchor === void 0 ? void 0 : anchor.insertAdjacentElement('afterend', stateHost);
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 11, , 12]);
                        return [4 /*yield*/, FX.upload(file, kind === 'cover' ? 'covers' : 'avatars')];
                    case 2:
                        path = _b.sent();
                        field = kind === 'cover' ? 'cover_path' : 'avatar_path';
                        return [4 /*yield*/, FX.client.from('profiles').update((_a = {}, _a[field] = path, _a)).eq('id', FX.user.id)];
                    case 3:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        ownProfile[field] = path;
                        if (FX.profile)
                            FX.profile[field] = path;
                        if (!(kind === 'cover')) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 4:
                        url = _b.sent();
                        if (url)
                            $('#fx-cover').style.backgroundImage = "url(\"".concat(url, "\")");
                        return [3 /*break*/, 9];
                    case 5: return [4 /*yield*/, setAvatar($('#dash-avatar'), path, ownProfile.display_name || ownProfile.username)];
                    case 6:
                        _b.sent();
                        return [4 /*yield*/, setAvatar($('#fx-top-avatar'), path, ownProfile.display_name || ownProfile.username)];
                    case 7:
                        _b.sent();
                        return [4 /*yield*/, setAvatar($('#fx-composer-avatar'), path, ownProfile.display_name || ownProfile.username)];
                    case 8:
                        _b.sent();
                        _b.label = 9;
                    case 9: return [4 /*yield*/, loadCompletion(ownProfile)];
                    case 10:
                        _b.sent();
                        FXStates.clearUpload(stateHost);
                        FX.toast(kind === 'cover' ? 'Cover photo updated.' : 'Profile photo updated.');
                        return [3 /*break*/, 12];
                    case 11:
                        error_1 = _b.sent();
                        FXStates.failUpload(stateHost, error_1, { showDetail: true, retry: function () { return updateProfileImage(kind, file); } });
                        return [3 /*break*/, 12];
                    case 12: return [2 /*return*/];
                }
            });
        });
    }
    function openPostModal() {
        var modal = $('#fx-post-modal');
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('fx-create-post-open');
        $('#fx-post-body').focus();
    }
    function closePostModal() {
        var modal = $('#fx-post-modal');
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('fx-create-post-open');
    }
    function persistDashboardPostExtras(postId, editor, musicTrackId) {
        var tasks = [];
        if (musicTrackId) {
            tasks.push(FX.client.from('post_music').insert({ post_id: postId, track_id: musicTrackId, added_by: FX.user.id }).then(function (result) {
                if (result.error) FX.toast('Your post was published, but the music could not be attached: ' + result.error.message);
            }));
        }
        if (window.FXComposerTools) {
            var friends = window.FXComposerTools.selectedFriends(editor);
            if (friends.length) tasks.push(window.FXComposerTools.savePostTags(postId, friends).catch(function (error) {
                FX.toast('Your post was published, but friend tags could not be saved: ' + (error.message || 'Please try again.'));
            }));
        }
        return Promise.all(tasks);
    }
    function createPost(event) {
        return __awaiter(this, void 0, void 0, function () {
            var body, files, videos, submit, uploaded, postId, musicTrackId, locationMeta, files_1, files_1_1, file, path, e_1_1, first, _a, post, error, uploaded_1, uploaded_1_1, item, mediaError, e_2_1, error_2;
            var e_1, _b, e_2, _c;
            var _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        event.preventDefault();
                        if (FX.settings.posting_enabled === false)
                            return [2 /*return*/, showError('Posting is temporarily disabled by Frnxup administrators.')];
                        body = $('#fx-post-body').value.trim();
                        files = __spreadArray([], __read(($('#fx-post-file').files || [])), false);
                        musicTrackId = window.FXMusicLibrary && window.FXMusicLibrary.selectedId($('#fx-post-modal')) || '';
                        locationMeta = window.FXComposerTools ? window.FXComposerTools.selectedLocation($('#fx-post-modal')) : { label: '', lat: null, lon: null };
                        if (!body && !files.length && !musicTrackId)
                            return [2 /*return*/, showError('Write something, attach media or choose music.')];
                        videos = files.filter(function (file) { return file.type.startsWith('video/'); });
                        if (files.length > 20 || files.some(function (file) { return !file.type.startsWith('image/') && !file.type.startsWith('video/'); }) || videos.length > 1 || (videos.length && files.length > 1)) {
                            return [2 /*return*/, showError('Choose up to 20 photos OR one video. Do not mix them in one post.')];
                        }
                        submit = $('#fx-publish-post');
                        submit.disabled = true;
                        showError('Preparing your post…');
                        uploaded = [];
                        postId = null;
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 20, 25, 26]);
                        _e.label = 2;
                    case 2:
                        _e.trys.push([2, 7, 8, 9]);
                        files_1 = __values(files), files_1_1 = files_1.next();
                        _e.label = 3;
                    case 3:
                        if (!!files_1_1.done) return [3 /*break*/, 6];
                        file = files_1_1.value;
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 4:
                        path = _e.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _e.label = 5;
                    case 5:
                        files_1_1 = files_1.next();
                        return [3 /*break*/, 3];
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        e_1_1 = _e.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 9];
                    case 8:
                        try {
                            if (files_1_1 && !files_1_1.done && (_b = files_1.return)) _b.call(files_1);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 9:
                        first = uploaded[0] || null;
                        return [4 /*yield*/, FX.client.from('posts').insert({
                                user_id: FX.user.id, page_id: FX.activePageId(),
                                body: body || (musicTrackId ? 'Shared a soundtrack' : ''),
                                media_path: (first === null || first === void 0 ? void 0 : first.media_path) || null,
                                media_type: (first === null || first === void 0 ? void 0 : first.media_type) || null,
                                location_label: (locationMeta && locationMeta.label) || null,
                                location_lat: locationMeta && locationMeta.lat,
                                location_lon: locationMeta && locationMeta.lon,
                                visibility: $('#fx-post-visibility').value
                            }).select('id').single()];
                    case 10:
                        _a = _e.sent(), post = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        persistDashboardPostExtras(post.id, $('#fx-post-modal'), musicTrackId).catch(function (extrasError) {
                            FX.toast('Your post was published, but some optional details could not be saved: ' + (extrasError.message || 'Please try again.'));
                        });
                        _e.label = 11;
                    case 11:
                        _e.trys.push([11, 16, 17, 18]);
                        uploaded_1 = __values(uploaded), uploaded_1_1 = uploaded_1.next();
                        _e.label = 12;
                    case 12:
                        if (!!uploaded_1_1.done) return [3 /*break*/, 15];
                        item = uploaded_1_1.value;
                        return [4 /*yield*/, FX.client.from('post_media').insert(__assign({ post_id: post.id }, item))];
                    case 13:
                        mediaError = (_e.sent()).error;
                        if (mediaError)
                            throw new Error("".concat(mediaError.message, ". Run Supabase/migrations/20261121_post_photo_collages.sql in your Supabase SQL Editor."));
                        _e.label = 14;
                    case 14:
                        uploaded_1_1 = uploaded_1.next();
                        return [3 /*break*/, 12];
                    case 15: return [3 /*break*/, 18];
                    case 16:
                        e_2_1 = _e.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 18];
                    case 17:
                        try {
                            if (uploaded_1_1 && !uploaded_1_1.done && (_c = uploaded_1.return)) _c.call(uploaded_1);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 18:
                        $('#fx-post-body').value = '';
                        $('#fx-post-file').value = '';
                        $('#fx-post-visibility').value = 'public';
                        (_d = document.querySelector('.fx-upload-preview[data-for="fx-post-file"]')) === null || _d === void 0 ? void 0 : _d.replaceChildren();
                        if (window.FXComposerTools) window.FXComposerTools.reset($('#fx-post-modal'));
                        if (window.FXMusicLibrary) window.FXMusicLibrary.clear($('#fx-post-modal'));
                        closePostModal();
                        FX.toast(uploaded.length > 1 ? 'Your photo collage has been published.' : 'Your post has been published.');
                        showError('');
                        FXStates.clearUpload('#fx-post-message');
                        return [4 /*yield*/, Promise.all([loadOwnPosts(), loadStats()])];
                    case 19:
                        _e.sent();
                        return [3 /*break*/, 26];
                    case 20:
                        error_2 = _e.sent();
                        if (!postId) return [3 /*break*/, 22];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId)];
                    case 21:
                        _e.sent();
                        _e.label = 22;
                    case 22:
                        if (!uploaded.length) return [3 /*break*/, 24];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (item) { return item.media_path; }))];
                    case 23:
                        _e.sent();
                        _e.label = 24;
                    case 24:
                        FXStates.failUpload('#fx-post-message', error_2, { retry: function () { return $('#fx-post-form').requestSubmit(); } });
                        return [3 /*break*/, 26];
                    case 25:
                        submit.disabled = false;
                        return [7 /*endfinally*/];
                    case 26: return [2 /*return*/];
                }
            });
        });
    }
    function profileUploadPreview(kind, file) {
        var _this = this;
        if (!file || !file.type.startsWith('image/'))
            return;
        var url = URL.createObjectURL(file);
        var originalCover = $('#fx-cover').style.backgroundImage;
        var originalAvatar = $('#dash-avatar').innerHTML;
        var target = kind === 'cover' ? $('#fx-cover') : $('#dash-avatar');
        if (kind === 'cover')
            target.style.backgroundImage = "url(\"".concat(url, "\")");
        else
            target.innerHTML = "<img src=\"".concat(url, "\" alt=\"Profile photo preview\">");
        var panel = document.querySelector('.fx-profile-upload-confirm');
        if (!panel) {
            panel = document.createElement('div');
            panel.className = 'fx-profile-upload-confirm';
            var anchor = $('.fx-profile-bar') || $('#fx-cover');
            anchor.insertAdjacentElement('afterend', panel);
        }
        panel.innerHTML = "<div><b>Preview your ".concat(kind, " photo</b><small>This preview has not been saved yet.</small></div><button type=\"button\" class=\"button primary\" id=\"fx-confirm-profile-upload\">Use this photo</button><button type=\"button\" class=\"button subtle\" id=\"fx-cancel-profile-upload\">Cancel</button>");
        $('#fx-confirm-profile-upload').onclick = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    panel.remove();
                    return [4 /*yield*/, updateProfileImage(kind, file)];
                case 1:
                    _a.sent();
                    URL.revokeObjectURL(url);
                    return [2 /*return*/];
            }
        }); }); };
        $('#fx-cancel-profile-upload').onclick = function () { panel.remove(); URL.revokeObjectURL(url); if (kind === 'cover')
            $('#fx-cover').style.backgroundImage = originalCover || "url(\"".concat(FALLBACK_COVER, "\")");
        else
            $('#dash-avatar').innerHTML = originalAvatar; };
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var host, pageModeId, pageLookup, activePage, card, name, coverUrl, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!FX.client || !FX.configured) {
                            host = document.querySelector('.fx-dashboard-content');
                            if (host)
                                FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, FX.loadProfile()];
                    case 2:
                        _b.sent();
                        // core.js is the single source of truth for protected-route redirects.
                        // Avoid a second redirect here, which can create a login bounce during a session refresh.
                        if (!FX.user)
                            return [2 /*return*/];
                        bindOwnPostComments();
                        pageModeId = FX.activePageId();
                        if (!pageModeId) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,slug').eq('id', pageModeId).eq('owner_user_id', FX.user.id).eq('status', 'active').maybeSingle()];
                    case 3:
                        pageLookup = _b.sent();
                        activePage = pageLookup && !pageLookup.error ? pageLookup.data : null;
                        card = $('#fx-page-mode-card');
                        if (card) {
                            card.hidden = false;
                            card.innerHTML = "<div class=\"fx-page-mode-title\">Page identity active</div><b>".concat(esc(activePage && activePage.name || 'Your selected Frnxup Page'), "</b>", activePage ? "<a href=\"/Pages/dashboard.html?id=".concat(encodeURIComponent(activePage.id), "\">Open Page dashboard</a>") : '<p>Your Page identity is being retained while Page details reconnect.</p>', "<button type=\"button\" id=\"fx-page-mode-clear\">Switch to personal account</button>");
                            $('#fx-page-mode-clear').onclick = function () { FX.setActivePage(null, true); location.reload(); };
                        }
                        _b.label = 4;
                    case 4:
                        ownProfile = FX.profile || {};
                        name = ownProfile.display_name || ownProfile.username || 'Frnxup member';
                        $('#dash-name').textContent = name;
                        $('#dash-handle').textContent = '@' + (ownProfile.username || 'member');
                        $('#fx-bio').textContent = ownProfile.bio || 'Connect · Share · Grow Together';
                        if ($('#fx-post-modal-name')) $('#fx-post-modal-name').textContent = name;
                        $('#fx-verified').hidden = !ownProfile.is_verified;
                        $('#fx-account-status').textContent = ownProfile.account_status === 'active' ? 'Active Account' : 'Account Restricted';
                        if (!ownProfile.cover_path) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.mediaUrl(ownProfile.cover_path)];
                    case 5:
                        _a = _b.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        _a = '';
                        _b.label = 7;
                    case 7:
                        coverUrl = _a;
                        $('#fx-cover').style.backgroundImage = "url(\"".concat(coverUrl || FALLBACK_COVER, "\")");
                        return [4 /*yield*/, Promise.all([
                                setAvatar($('#dash-avatar'), ownProfile.avatar_path, name),
                                setAvatar($('#fx-top-avatar'), ownProfile.avatar_path, name),
                                setAvatar($('#fx-composer-avatar'), ownProfile.avatar_path, name),
                                setAvatar($('#fx-post-modal-avatar'), ownProfile.avatar_path, name),
                                loadStats(), loadActivity(), loadTrending(), loadOwnPosts(), loadCompletion(ownProfile), loadBirthdayCelebration()
                            ])];
                    case 8:
                        _b.sent();
                        if (FX.settings.posting_enabled === false) {
                            ['#fx-open-composer', '#fx-compose-text', '#fx-compose-photo', '#fx-compose-video', '#fx-compose-feeling', '#fx-compose-submit'].forEach(function (selector) {
                                var control = $(selector);
                                if (control) {
                                    control.setAttribute('aria-disabled', 'true');
                                    control.classList.add('is-disabled');
                                }
                            });
                            $('#fx-open-composer').addEventListener('click', function (event) { event.preventDefault(); FX.toast('Posting is temporarily disabled by Frnxup administrators.'); });
                        }
                        else {
                            $('#fx-open-composer').addEventListener('click', function (event) { event.preventDefault(); openPostModal(); });
                            $('#fx-compose-text').addEventListener('click', openPostModal);
                            $('#fx-compose-submit').addEventListener('click', openPostModal);
                            $('#fx-compose-photo').addEventListener('click', function () { openPostModal(); $('#fx-post-file').accept = 'image/*'; $('#fx-post-file').multiple = true; $('#fx-post-file').click(); });
                            $('#fx-compose-video').addEventListener('click', function () { openPostModal(); $('#fx-post-file').accept = 'video/*'; $('#fx-post-file').multiple = false; $('#fx-post-file').click(); });
                            $('#fx-compose-feeling').addEventListener('click', function () { openPostModal(); $('#fx-post-body').value = 'I am feeling 😊 '; });
                        }
                        $('#fx-change-cover').addEventListener('click', function () { return $('#fx-cover-file').click(); });
                        $('#fx-cover-file').addEventListener('change', function (event) { return profileUploadPreview('cover', event.target.files[0]); });
                        $('#fx-change-avatar').addEventListener('click', function () { return $('#fx-avatar-file').click(); });
                        $('#fx-avatar-file').addEventListener('change', function (event) { return profileUploadPreview('avatar', event.target.files[0]); });
                        $('#fx-close-modal').addEventListener('click', closePostModal);
                        if ($('#fx-close-modal-dismiss')) $('#fx-close-modal-dismiss').addEventListener('click', closePostModal);
                        $('#fx-post-modal').addEventListener('click', function (event) { if (event.target.id === 'fx-post-modal')
                            closePostModal(); });
                        $('#fx-post-form').addEventListener('submit', createPost);
                        // Navigation drawer and sign-out controls are owned by js/layout.js.
                        $('#fx-search-form').addEventListener('submit', function (event) {
                            event.preventDefault();
                            var query = $('#fx-search-input').value.trim();
                            if (!query)
                                return;
                            location.href = '/Friends/suggestions.html?q=' + encodeURIComponent(query);
                        });
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return init().catch(function (error) { var host = $('.fx-dashboard-content') || $('main'); if (host)
        FXStates.fail(host, error, { retry: init }); }); });
})();
