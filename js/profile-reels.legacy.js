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
(function () {
    'use strict';
    var $ = function (selector, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(selector);
    };
    var $$ = function (selector, root) {
        if (root === void 0) { root = document; }
        return __spreadArray([], __read(root.querySelectorAll(selector)), false);
    };
    var esc = function (value) { return FX.esc(String(value !== null && value !== void 0 ? value : '')); };
    var params = new URLSearchParams(location.search);
    var grid = $('#profile-reels-grid');
    var modal = $('#profile-reel-modal');
    var fileInput = $('#profile-reel-file');
    var preview = $('#profile-reel-preview');
    var previewWrap = $('#profile-reel-preview-wrap');
    var captionInput = $('#profile-reel-caption');
    var publishButton = $('#profile-reel-publish');
    var message = $('#profile-reel-message');
    var profile = null;
    var profileId = params.get('id');
    var ownProfile = false;
    var activeFilter = 'all';
    var objectUrl = null;
    var uploadBusy = false;
    function stateLoading() {
        grid.innerHTML = '<div class="fx-profile-reels-state"><span class="fx-profile-reels-spinner"></span><b>Loading profile media…</b></div>';
    }
    function stateEmpty(title, description, showUpload) {
        var _a;
        if (showUpload === void 0) { showUpload = false; }
        grid.innerHTML = "<div class=\"fx-profile-reels-state\"><h2>".concat(esc(title), "</h2><p>").concat(esc(description), "</p>").concat(showUpload ? '<button type="button" id="profile-reels-empty-upload">＋ Upload your first Reel</button>' : '', "</div>");
        (_a = $('#profile-reels-empty-upload')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', openUpload);
    }
    function formatCount(value) {
        var n = Number(value || 0);
        if (n >= 1000000)
            return "".concat((n / 1000000).toFixed(n >= 10000000 ? 0 : 1).replace(/\.0$/, ''), "M");
        if (n >= 1000)
            return "".concat((n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, ''), "K");
        return String(n);
    }
    function formatDuration(seconds) {
        if (!Number.isFinite(seconds) || seconds <= 0)
            return '';
        var total = Math.floor(seconds);
        return "".concat(Math.floor(total / 60), ":").concat(String(total % 60).padStart(2, '0'));
    }
    function loadProfile() {
        return __awaiter(this, void 0, void 0, function () {
            var user, next, _a, data, error, avatar, cover;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _b.sent();
                        if (!user) {
                            next = "".concat(location.pathname).concat(location.search);
                            location.replace("/Auth/index.html?next=".concat(encodeURIComponent(next)));
                            throw new Error('Please sign in to view profile media.');
                        }
                        if (!profileId)
                            profileId = user.id;
                        ownProfile = user.id === profileId;
                        return [4 /*yield*/, FX.client.from('profiles')
                                .select('id,username,display_name,bio,avatar_path,cover_path,account_status')
                                .eq('id', profileId).maybeSingle()];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!data)
                            throw new Error('This profile could not be found or is not available.');
                        profile = data;
                        document.title = "".concat(profile.display_name || profile.username || 'Member', " \u00B7 Reels \u00B7 Frnxup");
                        $('#profile-reels-name').textContent = profile.display_name || profile.username || 'Frnxup member';
                        $('#profile-reels-handle').textContent = profile.username ? "@".concat(profile.username) : 'Frnxup member';
                        $('#profile-reels-avatar').textContent = (profile.display_name || profile.username || 'F').slice(0, 1).toUpperCase();
                        if (!profile.avatar_path) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.mediaUrl(profile.avatar_path)];
                    case 3:
                        avatar = _b.sent();
                        if (avatar)
                            $('#profile-reels-avatar').innerHTML = "<img src=\"".concat(esc(avatar), "\" alt=\"").concat(esc(profile.display_name || 'Profile photo'), "\">");
                        _b.label = 4;
                    case 4:
                        if (!profile.cover_path) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.mediaUrl(profile.cover_path)];
                    case 5:
                        cover = _b.sent();
                        if (cover)
                            $('#profile-reels-cover').style.backgroundImage = "url(\"".concat(cover.replace(/"/g, '%22'), "\")");
                        _b.label = 6;
                    case 6:
                        $('#profile-reels-back').href = "/Dashboard/profile.html?id=".concat(encodeURIComponent(profileId));
                        $('#profile-reels-upload').hidden = !ownProfile;
                        $('#profile-reels-edit').hidden = !ownProfile;
                        $('#profile-reels-support').hidden = ownProfile;
                        if (!!ownProfile) return [3 /*break*/, 8];
                        return [4 /*yield*/, syncFollowState()];
                    case 7:
                        _b.sent();
                        _b.label = 8;
                    case 8: return [4 /*yield*/, loadFollowCounts()];
                    case 9:
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadFollowCounts() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, row;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_user_support_counts', { p_profile_id: profileId })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            $('#profile-reels-supporters').textContent = '—';
                            $('#profile-reels-supporting').textContent = '—';
                            console.warn('Profile follow counts unavailable:', error.message);
                            return [2 /*return*/];
                        }
                        row = Array.isArray(data) ? data[0] : data;
                        $('#profile-reels-supporters').textContent = formatCount((row === null || row === void 0 ? void 0 : row.supporters) || 0);
                        $('#profile-reels-supporting').textContent = formatCount((row === null || row === void 0 ? void 0 : row.supporting) || 0);
                        return [2 /*return*/];
                }
            });
        });
    }
    function syncFollowState() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, button;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!FX.user || !profileId)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('user_follows')
                                .select('follower_id').eq('follower_id', FX.user.id).eq('following_id', profileId).maybeSingle()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.warn('Support status unavailable:', error.message);
                            return [2 /*return*/];
                        }
                        button = $('#profile-reels-support');
                        button.dataset.following = data ? 'true' : 'false';
                        button.textContent = data ? 'Supporting ✓' : 'Support';
                        button.classList.toggle('following', !!data);
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleFollow() {
        return __awaiter(this, void 0, void 0, function () {
            var button, following, result, _a, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        button = $('#profile-reels-support');
                        if (!FX.user || !profileId || ownProfile)
                            return [2 /*return*/];
                        following = button.dataset.following === 'true';
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, 8, 9]);
                        if (!following) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('user_follows').delete().eq('follower_id', FX.user.id).eq('following_id', profileId)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('user_follows').insert({ follower_id: FX.user.id, following_id: profileId })];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && result.error.code !== '23505')
                            throw result.error;
                        button.dataset.following = following ? 'false' : 'true';
                        button.textContent = following ? 'Support' : 'Supporting ✓';
                        button.classList.toggle('following', !following);
                        return [4 /*yield*/, loadFollowCounts()];
                    case 6:
                        _b.sent();
                        return [3 /*break*/, 9];
                    case 7:
                        error_1 = _b.sent();
                        FX.toast(error_1.message || 'Your support status could not be updated.');
                        return [3 /*break*/, 9];
                    case 8:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function setActiveTab(filter) {
        activeFilter = filter;
        $$('[data-profile-filter]').forEach(function (button) {
            var active = button.dataset.profileFilter === filter;
            button.classList.toggle('active', active);
            if (active)
                button.setAttribute('aria-current', 'page');
            else
                button.removeAttribute('aria-current');
        });
        loadGrid(filter);
    }
    function loadGrid() {
        return __awaiter(this, arguments, void 0, function (filter) {
            var query, username, _a, posts, error, messages, postIds, _b, mediaRows, mediaError, _c, mediaByPost_1, prepared, label, paths, urls_1, urlByPath_1, reelIds, viewCounts_1, _d, views, viewError, error_2;
            var _e;
            if (filter === void 0) { filter = activeFilter; }
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        stateLoading();
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 9, , 10]);
                        query = FX.client.from('posts')
                            .select('id,user_id,body,media_path,media_type,visibility,created_at')
                            .eq('status', 'published')
                            .order('created_at', { ascending: false })
                            .limit(100);
                        if (filter === 'mentions') {
                            username = String(profile.username || '').replace(/[\\%_]/g, '\\$&');
                            if (!username) {
                                stateEmpty('No mentions yet', 'This profile does not have a username to search for.');
                                return [2 /*return*/];
                            }
                            query = query.is('page_id', null).eq('visibility', 'public').neq('user_id', profileId).ilike('body', "%@".concat(username, "%"));
                        }
                        else {
                            query = query.eq('user_id', profileId).is('page_id', null);
                        }
                        return [4 /*yield*/, query];
                    case 2:
                        _a = _f.sent(), posts = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(posts === null || posts === void 0 ? void 0 : posts.length)) {
                            messages = {
                                all: ['No posts yet', 'This profile has not shared any posts yet.'],
                                photos: ['No photos yet', 'Photos shared by this member will appear here.'],
                                reels: ['No Reels yet', 'Short videos shared by this member will appear here.'],
                                mentions: ['No mentions yet', "Public posts mentioning @".concat(profile.username || 'this member', " will appear here.")]
                            };
                            stateEmpty(messages[filter][0], messages[filter][1], ownProfile && filter === 'reels');
                            return [2 /*return*/];
                        }
                        postIds = posts.map(function (post) { return post.id; });
                        if (!postIds.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', postIds).order('sort_order', { ascending: true })];
                    case 3:
                        _c = _f.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _c = { data: [], error: null };
                        _f.label = 5;
                    case 5:
                        _b = _c, mediaRows = _b.data, mediaError = _b.error;
                        if (mediaError)
                            throw mediaError;
                        mediaByPost_1 = new Map();
                        (mediaRows || []).forEach(function (row) {
                            if (!mediaByPost_1.has(row.post_id))
                                mediaByPost_1.set(row.post_id, []);
                            mediaByPost_1.get(row.post_id).push(row);
                        });
                        posts.forEach(function (post) {
                            if (!mediaByPost_1.has(post.id) && post.media_path)
                                mediaByPost_1.set(post.id, [{ post_id: post.id, media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1 }]);
                        });
                        prepared = posts.map(function (post) {
                            var media = mediaByPost_1.get(post.id) || [];
                            var selected = filter === 'photos' ? media.find(function (item) { return item.media_type === 'image'; })
                                : filter === 'reels' ? media.find(function (item) { return item.media_type === 'video'; })
                                    : media.find(function (item) { return item.media_type === 'video' || item.media_type === 'image'; });
                            if (filter === 'photos' && !selected)
                                return null;
                            if (filter === 'reels' && !selected)
                                return null;
                            return __assign(__assign({}, post), { selected: selected });
                        }).filter(Boolean);
                        if (!prepared.length) {
                            label = filter === 'photos' ? 'No photos yet' : 'No Reels yet';
                            stateEmpty(label, filter === 'photos' ? 'Photos shared by this member will appear here.' : 'Short videos shared by this member will appear here.', ownProfile && filter === 'reels');
                            return [2 /*return*/];
                        }
                        paths = prepared.map(function (item) { var _a; return (_a = item.selected) === null || _a === void 0 ? void 0 : _a.media_path; }).filter(Boolean);
                        return [4 /*yield*/, Promise.all(paths.map(function (path) { return FX.mediaUrl(path); }))];
                    case 6:
                        urls_1 = _f.sent();
                        urlByPath_1 = new Map(paths.map(function (path, index) { return [path, urls_1[index]]; }));
                        reelIds = prepared.filter(function (item) { var _a; return ((_a = item.selected) === null || _a === void 0 ? void 0 : _a.media_type) === 'video'; }).map(function (item) { return item.id; });
                        viewCounts_1 = new Map();
                        if (!reelIds.length) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.client.from('frnxup_reel_views').select('post_id').in('post_id', reelIds)];
                    case 7:
                        _d = _f.sent(), views = _d.data, viewError = _d.error;
                        if (!viewError)
                            (views || []).forEach(function (view) { return viewCounts_1.set(view.post_id, (viewCounts_1.get(view.post_id) || 0) + 1); });
                        _f.label = 8;
                    case 8:
                        grid.innerHTML = prepared.map(function (post) {
                            var media = post.selected;
                            var url = media ? urlByPath_1.get(media.media_path) : '';
                            var isVideo = (media === null || media === void 0 ? void 0 : media.media_type) === 'video';
                            var caption = String(post.body || '').trim();
                            var mediaNode = url
                                ? (isVideo
                                    ? "<video src=\"".concat(esc(url), "\" muted playsinline preload=\"metadata\" data-duration-for=\"").concat(esc(post.id), "\" aria-label=\"Reel preview\"></video><span class=\"fx-profile-reel-play\" aria-hidden=\"true\">\u25B6</span><span class=\"fx-profile-reel-duration\" data-duration-label=\"").concat(esc(post.id), "\">Reel</span><span class=\"fx-profile-reel-views\">\u25B6 ").concat(formatCount(viewCounts_1.get(post.id) || 0), " views</span>")
                                    : "<img src=\"".concat(esc(url), "\" loading=\"lazy\" decoding=\"async\" alt=\"Photo shared by ").concat(esc(profile.display_name || profile.username), "\">"))
                                : "<span class=\"fx-profile-reel-text\">".concat(esc(caption || 'Frnxup update'), "</span>");
                            var captionNode = caption && url ? "<span class=\"fx-profile-reel-caption\">".concat(esc(caption), "</span>") : '';
                            return "<button class=\"fx-profile-reel-tile\" type=\"button\" data-open-post=\"".concat(esc(post.id), "\" data-is-reel=\"").concat(isVideo ? 'true' : 'false', "\" aria-label=\"").concat(isVideo ? 'Watch Reel' : 'Open post', ": ").concat(esc(caption || 'Profile post'), "\">").concat(mediaNode).concat(captionNode, "</button>");
                        }).join('');
                        grid.querySelectorAll('video[data-duration-for]').forEach(function (video) {
                            var durationLabel = $("[data-duration-label=\"".concat(CSS.escape(video.dataset.durationFor), "\"]"), grid);
                            var applyDuration = function () {
                                var duration = formatDuration(video.duration);
                                if (durationLabel && duration)
                                    durationLabel.textContent = duration;
                                if (video.currentTime === 0 && video.duration > 0) {
                                    try {
                                        video.currentTime = Math.min(0.1, video.duration / 2);
                                    }
                                    catch (_) { /* Browser may defer seeking until data is ready. */ }
                                }
                            };
                            video.addEventListener('loadedmetadata', applyDuration, { once: true });
                            if (video.readyState >= 1)
                                applyDuration();
                        });
                        return [3 /*break*/, 10];
                    case 9:
                        error_2 = _f.sent();
                        console.error('Profile media load failed:', error_2);
                        grid.innerHTML = "<div class=\"fx-profile-reels-state\"><h2>Profile media could not load</h2><p>".concat(esc(error_2.message || 'Check your connection and try again.'), "</p><button type=\"button\" id=\"profile-reels-retry\">Try again</button></div>");
                        (_e = $('#profile-reels-retry')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', function () { return loadGrid(filter); });
                        return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function openUpload() {
        if (!ownProfile)
            return;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        message.textContent = '';
        fileInput.focus({ preventScroll: true });
    }
    function closeUpload() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        if (objectUrl)
            URL.revokeObjectURL(objectUrl);
        objectUrl = null;
        preview.removeAttribute('src');
        preview.load();
        previewWrap.hidden = true;
        fileInput.value = '';
        captionInput.value = '';
        publishButton.disabled = true;
        publishButton.textContent = 'Share Reel';
        message.textContent = '';
        uploadBusy = false;
    }
    function publishReel() {
        return __awaiter(this, void 0, void 0, function () {
            var file, path, postId, caption, _a, post, error, mediaError, error_3;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (uploadBusy)
                            return [2 /*return*/];
                        file = (_b = fileInput.files) === null || _b === void 0 ? void 0 : _b[0];
                        if (!file || !['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
                            message.textContent = 'Choose an MP4, WebM or MOV video file.';
                            return [2 /*return*/];
                        }
                        if (file.size > 100 * 1024 * 1024) {
                            message.textContent = 'This video is larger than the 100 MB upload limit.';
                            return [2 /*return*/];
                        }
                        uploadBusy = true;
                        publishButton.disabled = true;
                        publishButton.textContent = 'Uploading…';
                        message.textContent = 'Uploading your video securely…';
                        path = null;
                        postId = null;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 5, , 10]);
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 2:
                        path = _c.sent();
                        caption = captionInput.value.trim();
                        return [4 /*yield*/, FX.client.from('posts').insert({
                                user_id: FX.user.id,
                                page_id: null,
                                body: caption,
                                media_path: path,
                                media_type: 'video',
                                visibility: 'public'
                            }).select('id').single()];
                    case 3:
                        _a = _c.sent(), post = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        return [4 /*yield*/, FX.client.from('post_media').insert({ post_id: postId, media_path: path, media_type: 'video', sort_order: 1 })];
                    case 4:
                        mediaError = (_c.sent()).error;
                        if (mediaError)
                            throw mediaError;
                        FX.toast('Your Reel is now published.');
                        closeUpload();
                        setActiveTab('reels');
                        return [3 /*break*/, 10];
                    case 5:
                        error_3 = _c.sent();
                        if (!postId) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId).eq('user_id', FX.user.id)];
                    case 6:
                        _c.sent();
                        _c.label = 7;
                    case 7:
                        if (!path) return [3 /*break*/, 9];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove([path])];
                    case 8:
                        _c.sent();
                        _c.label = 9;
                    case 9:
                        message.textContent = (error_3 === null || error_3 === void 0 ? void 0 : error_3.message) || 'Your Reel could not be published.';
                        publishButton.disabled = false;
                        publishButton.textContent = 'Try again';
                        uploadBusy = false;
                        return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    grid.addEventListener('click', function (event) {
        var tile = event.target.closest('[data-open-post]');
        if (!tile)
            return;
        var postId = tile.dataset.openPost;
        location.href = tile.dataset.isReel === 'true'
            ? "/Reels/index.html?post=".concat(encodeURIComponent(postId))
            : "/Posts/view.html?id=".concat(encodeURIComponent(postId));
    });
    $$('[data-profile-filter]').forEach(function (button) { return button.addEventListener('click', function () { return setActiveTab(button.dataset.profileFilter); }); });
    $('#profile-reels-upload').addEventListener('click', openUpload);
    $('#profile-reels-support').addEventListener('click', toggleFollow);
    $('#profile-reel-close').addEventListener('click', closeUpload);
    modal.addEventListener('click', function (event) { if (event.target === modal)
        closeUpload(); });
    publishButton.addEventListener('click', publishReel);
    fileInput.addEventListener('change', function () {
        var _a;
        var file = (_a = fileInput.files) === null || _a === void 0 ? void 0 : _a[0];
        if (objectUrl)
            URL.revokeObjectURL(objectUrl);
        objectUrl = null;
        preview.removeAttribute('src');
        previewWrap.hidden = true;
        publishButton.disabled = true;
        message.textContent = '';
        if (!file)
            return;
        if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
            message.textContent = 'This file type is not supported. Choose MP4, WebM or MOV.';
            fileInput.value = '';
            return;
        }
        if (file.size > 100 * 1024 * 1024) {
            message.textContent = 'This video is larger than the 100 MB upload limit.';
            fileInput.value = '';
            return;
        }
        objectUrl = URL.createObjectURL(file);
        preview.src = objectUrl;
        previewWrap.hidden = false;
        publishButton.disabled = false;
    });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape')
        closeUpload(); });
    (function () { return __awaiter(void 0, void 0, void 0, function () {
        var error_4;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    stateLoading();
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 4, , 5]);
                    return [4 /*yield*/, loadProfile()];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, loadGrid('all')];
                case 3:
                    _a.sent();
                    return [3 /*break*/, 5];
                case 4:
                    error_4 = _a.sent();
                    if ((error_4 === null || error_4 === void 0 ? void 0 : error_4.message) !== 'Please sign in to view profile media.') {
                        grid.innerHTML = "<div class=\"fx-profile-reels-state\"><h2>Profile unavailable</h2><p>".concat(esc(error_4.message || 'This profile media page could not be opened.'), "</p><a href=\"/Dashboard/index.html\">Return to dashboard</a></div>");
                    }
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); })();
})();
