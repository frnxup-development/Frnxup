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
    'use strict';
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    var $ = function (selector, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(selector);
    };
    var $$ = function (selector, root) {
        if (root === void 0) { root = document; }
        return __spreadArray([], __read(root.querySelectorAll(selector)), false);
    };
    var esc = function (value) { return FX.esc(String(value !== null && value !== void 0 ? value : '')); };
    var feed = $('#reels-feed');
    var uploadModal = $('#reel-upload-modal');
    var fileInput = $('#reel-file');
    var publishButton = $('#reel-publish');
    var uploadMessage = $('#reel-upload-message');
    var previewWrap = $('#reel-selected-media');
    var captionInput = $('#reel-caption');
    var searchInput = $('#reel-search-input');
    var searchPanel = $('#reel-search-panel');
    var optionsModal = $('#reel-options-modal');
    var optionsSupport = $('#reel-option-support');
    var reels = [];
    var observer = null;
    var selectedItems = [];
    var selectedMusicTrackId = '';
    var popularTracks = [];
    var currentOptionsReel = null;
    var allowMultiple = true;
    var createRequested = new URLSearchParams(location.search).get('create') === '1';
    var viewedThisSession = new Set();
    var HIDDEN_REELS_KEY = 'frnxup_reels_not_interested_v1';
    var INTERESTED_REELS_KEY = 'frnxup_reels_interested_v1';
    function readIds(key) {
        try {
            var value = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(value) ? value.filter(function (item) { return typeof item === 'string'; }) : [];
        }
        catch (_) {
            return [];
        }
    }
    function writeIds(key, values) {
        try {
            localStorage.setItem(key, JSON.stringify(__spreadArray([], __read(new Set(values)), false)));
        }
        catch (_) { /* Storage may be disabled. */ }
    }
    function showLoading() {
        feed.innerHTML = '<div class="fx-reels-loading"><span class="fx-reels-spinner"></span><b>Loading Reels</b><small>Finding videos from your Frnxup community.</small></div>';
    }
    function showError(message) {
        var _a;
        feed.innerHTML = "<div class=\"fx-reels-empty\"><div class=\"empty-icon\">\u26A0</div><h2>Reels could not load</h2><p>".concat(esc(message || 'Check your connection and try again.'), "</p><button type=\"button\" id=\"reels-retry\">Try again</button></div>");
        (_a = $('#reels-retry')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', loadReels);
    }
    function showEmpty() {
        var _a;
        feed.innerHTML = '<div class="fx-reels-empty"><div class="empty-icon">▶</div><h2>Your Reels feed is ready</h2><p>There are no published public videos to watch yet. Be the first to share a short video with the Frnxup community.</p><button type="button" id="reels-empty-create">＋ Create a Reel</button></div>';
        (_a = $('#reels-empty-create')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', openUpload);
    }
    function formatCount(value) {
        var count = Number(value || 0);
        if (count >= 1000000)
            return "".concat((count / 1000000).toFixed(count >= 10000000 ? 0 : 1).replace(/\.0$/, ''), "M");
        if (count >= 1000)
            return "".concat((count / 1000).toFixed(count >= 10000 ? 0 : 1).replace(/\.0$/, ''), "K");
        return String(count);
    }
    function authorData(post, profiles, primaryPagesByOwner) {
        var profile = profiles.get(post.user_id) || {};
        var supportPage = primaryPagesByOwner.get(post.user_id) || null;
        return {
            name: profile.display_name || profile.username || 'Frnxup member',
            handle: profile.username ? "@".concat(profile.username) : 'Frnxup member',
            avatar: profile.avatar_url || '',
            link: "/Dashboard/profile.html?id=".concat(encodeURIComponent(post.user_id)),
            supportLink: supportPage ? "/Pages/view.html?slug=".concat(encodeURIComponent(supportPage.slug || '')) : '',
            kind: 'member',
            id: post.user_id,
            canFollow: post.user_id !== FX.user.id
        };
    }
    function loadReels() {
        return __awaiter(this, void 0, void 0, function () {
            var user, next, cleanUrl, requestedPost_1, _a, recentPosts, error, posts, _b, targetPost, targetError, postIds, userIds, _c, profilesResult, pagesResult, mediaResult, reactionsResult, commentsResult, viewsResult, dependentError, profileRows, pageRows, mediaRows, profileAvatars_1, profiles_1, primaryPagesByOwner_1, mediaByPost_1, hiddenReelIds_1, normalized, uniqueClipPaths, signedUrls_1, urlByPath_1, reactions, commentRows, viewCounts_1, likedByPost_1, commentCounts_1, supportIds, supportingUsers_1, result, interestedReelIds_1, error_1;
            var _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _e.trys.push([0, 10, , 11]);
                        showLoading();
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _e.sent();
                        if (!user) {
                            next = "".concat(location.pathname).concat(location.search);
                            location.replace("/Auth/index.html?next=".concat(encodeURIComponent(next)));
                            return [2 /*return*/];
                        }
                        if (createRequested) {
                            createRequested = false;
                            openUpload();
                            cleanUrl = new URL(location.href);
                            cleanUrl.searchParams.delete('create');
                            history.replaceState(history.state, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
                        }
                        requestedPost_1 = new URLSearchParams(location.search).get('post');
                        return [4 /*yield*/, FX.client.from('posts')
                                .select('id,user_id,page_id,body,media_path,media_type,visibility,created_at')
                                .eq('status', 'published')
                                .eq('media_type', 'video')
                                .eq('visibility', 'public')
                                .order('created_at', { ascending: false })
                                .limit(60)];
                    case 2:
                        _a = _e.sent(), recentPosts = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        posts = recentPosts || [];
                        if (!(requestedPost_1 && !posts.some(function (post) { return post.id === requestedPost_1; }))) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('posts')
                                .select('id,user_id,page_id,body,media_path,media_type,visibility,created_at')
                                .eq('id', requestedPost_1).eq('status', 'published').maybeSingle()];
                    case 3:
                        _b = _e.sent(), targetPost = _b.data, targetError = _b.error;
                        if (targetError)
                            throw targetError;
                        if (targetPost)
                            posts = __spreadArray([targetPost], __read(posts), false);
                        _e.label = 4;
                    case 4:
                        if (!posts.length) {
                            showEmpty();
                            return [2 /*return*/];
                        }
                        postIds = posts.map(function (post) { return post.id; });
                        userIds = __spreadArray([], __read(new Set(posts.map(function (post) { return post.user_id; }).filter(Boolean))), false);
                        return [4 /*yield*/, Promise.all([
                                userIds.length ? FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', userIds) : Promise.resolve({ data: [], error: null }),
                                userIds.length ? FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,visibility_mode,is_primary,created_at').in('owner_user_id', userIds).eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false }) : Promise.resolve({ data: [], error: null }),
                                FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', postIds).order('sort_order', { ascending: true }),
                                FX.client.from('post_reactions').select('post_id,user_id').in('post_id', postIds),
                                FX.client.from('post_comments').select('post_id').eq('status', 'published').in('post_id', postIds),
                                FX.client.from('frnxup_reel_views').select('post_id').in('post_id', postIds)
                            ])];
                    case 5:
                        _c = __read.apply(void 0, [_e.sent(), 6]), profilesResult = _c[0], pagesResult = _c[1], mediaResult = _c[2], reactionsResult = _c[3], commentsResult = _c[4], viewsResult = _c[5];
                        dependentError = (_d = [profilesResult, pagesResult, mediaResult, reactionsResult, commentsResult].find(function (result) { return result === null || result === void 0 ? void 0 : result.error; })) === null || _d === void 0 ? void 0 : _d.error;
                        if (dependentError)
                            throw dependentError;
                        profileRows = profilesResult.data || [];
                        pageRows = pagesResult.data || [];
                        mediaRows = mediaResult.data || [];
                        return [4 /*yield*/, Promise.all(profileRows.map(function (profile) { return profile.avatar_path ? FX.mediaUrl(profile.avatar_path) : ''; }))];
                    case 6:
                        profileAvatars_1 = _e.sent();
                        profiles_1 = new Map(profileRows.map(function (profile, index) { return [profile.id, __assign(__assign({}, profile), { avatar_url: profileAvatars_1[index] })]; }));
                        primaryPagesByOwner_1 = new Map();
                        pageRows.forEach(function (page) {
                            if (!primaryPagesByOwner_1.has(page.owner_user_id) || page.is_primary)
                                primaryPagesByOwner_1.set(page.owner_user_id, page);
                        });
                        mediaByPost_1 = new Map();
                        mediaRows.forEach(function (row) {
                            if (!mediaByPost_1.has(row.post_id))
                                mediaByPost_1.set(row.post_id, []);
                            mediaByPost_1.get(row.post_id).push(row);
                        });
                        hiddenReelIds_1 = new Set(readIds(HIDDEN_REELS_KEY));
                        normalized = posts.map(function (post) {
                            var videoRows = (mediaByPost_1.get(post.id) || []).filter(function (row) { return row.media_type === 'video'; });
                            var clipPaths = __spreadArray([], __read(new Set(__spreadArray([post.media_type === 'video' ? post.media_path : ''], __read(videoRows.map(function (row) { return row.media_path; })), false).filter(Boolean))), false);
                            return __assign(__assign({}, post), { reel_path: clipPaths[0] || null, reel_clip_paths: clipPaths });
                        }).filter(function (post) { return !!post.reel_path && (!hiddenReelIds_1.has(post.id) || post.id === requestedPost_1); });
                        if (!normalized.length) {
                            showEmpty();
                            return [2 /*return*/];
                        }
                        uniqueClipPaths = __spreadArray([], __read(new Set(normalized.flatMap(function (post) { return post.reel_clip_paths; }))), false);
                        return [4 /*yield*/, Promise.all(uniqueClipPaths.map(function (path) { return FX.mediaUrl(path).catch(function () { return ''; }); }))];
                    case 7:
                        signedUrls_1 = _e.sent();
                        urlByPath_1 = new Map(uniqueClipPaths.map(function (path, index) { return [path, signedUrls_1[index]]; }));
                        reactions = reactionsResult.data || [];
                        commentRows = commentsResult.data || [];
                        viewCounts_1 = new Map();
                        if (!viewsResult.error)
                            (viewsResult.data || []).forEach(function (view) { return viewCounts_1.set(view.post_id, (viewCounts_1.get(view.post_id) || 0) + 1); });
                        else
                            console.warn('Reel view counts are unavailable. Apply the Reels migration to enable them:', viewsResult.error.message);
                        likedByPost_1 = new Map();
                        reactions.forEach(function (reaction) {
                            if (!likedByPost_1.has(reaction.post_id))
                                likedByPost_1.set(reaction.post_id, []);
                            likedByPost_1.get(reaction.post_id).push(reaction.user_id);
                        });
                        commentCounts_1 = new Map();
                        commentRows.forEach(function (comment) { return commentCounts_1.set(comment.post_id, (commentCounts_1.get(comment.post_id) || 0) + 1); });
                        supportIds = __spreadArray([], __read(new Set(normalized.filter(function (post) { return post.user_id !== FX.user.id; }).map(function (post) { return post.user_id; }))), false);
                        supportingUsers_1 = new Set();
                        if (!supportIds.length) return [3 /*break*/, 9];
                        return [4 /*yield*/, FX.client.from('user_follows').select('following_id').eq('follower_id', FX.user.id).in('following_id', supportIds)];
                    case 8:
                        result = _e.sent();
                        if (!result.error)
                            supportingUsers_1 = new Set((result.data || []).map(function (row) { return row.following_id; }));
                        _e.label = 9;
                    case 9:
                        interestedReelIds_1 = new Set(readIds(INTERESTED_REELS_KEY));
                        reels = normalized.map(function (post) {
                            var creator = authorData(post, profiles_1, primaryPagesByOwner_1);
                            var clipUrls = post.reel_clip_paths.map(function (path) { return urlByPath_1.get(path); }).filter(Boolean);
                            return __assign(__assign({}, post), { url: clipUrls[0] || '', clipUrls: clipUrls, creator: creator, likes: (likedByPost_1.get(post.id) || []).length, liked: (likedByPost_1.get(post.id) || []).includes(FX.user.id), comments: commentCounts_1.get(post.id) || 0, views: viewCounts_1.get(post.id) || 0, following: supportingUsers_1.has(creator.id) });
                        }).filter(function (post) { return post.url; }).sort(function (a, b) { return Number(interestedReelIds_1.has(b.id)) - Number(interestedReelIds_1.has(a.id)); });
                        if (!reels.length) {
                            showEmpty();
                            return [2 /*return*/];
                        }
                        renderReels();
                        if (requestedPost_1)
                            requestAnimationFrame(function () {
                                var target = $("[data-reel-id=\"".concat(CSS.escape(requestedPost_1), "\"]"), feed);
                                target === null || target === void 0 ? void 0 : target.scrollIntoView({ behavior: 'auto', block: 'start' });
                            });
                        loadPopularMusic();
                        return [3 /*break*/, 11];
                    case 10:
                        error_1 = _e.sent();
                        console.error('Frnxup Reels load failed:', error_1);
                        showError((error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || 'Unable to load Reels.');
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function trackReelView(reel) {
        return __awaiter(this, void 0, void 0, function () {
            var error, count;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!reel || viewedThisSession.has(reel.id))
                            return [2 /*return*/];
                        viewedThisSession.add(reel.id);
                        return [4 /*yield*/, FX.client.from('frnxup_reel_views').insert({ post_id: reel.id, viewer_id: FX.user.id })];
                    case 1:
                        error = (_a.sent()).error;
                        if (!error) {
                            reel.views = Number(reel.views || 0) + 1;
                            count = $("[data-view-count=\"".concat(CSS.escape(reel.id), "\"]"), feed);
                            if (count)
                                count.textContent = "\u00B7 ".concat(formatCount(reel.views), " views");
                        }
                        else if (error.code !== '23505')
                            console.warn('Reel view could not be recorded:', error.message);
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderReels() {
        if (observer)
            observer.disconnect();
        feed.innerHTML = reels.map(function (reel) {
            var _a;
            var avatar = reel.creator.avatar
                ? "<img src=\"".concat(esc(reel.creator.avatar), "\" alt=\"\">")
                : esc((reel.creator.name || 'F').slice(0, 1).toUpperCase());
            var supportButton = reel.creator.canFollow
                ? "<button class=\"fx-reels-support-glass ".concat(reel.following ? 'is-supporting' : '', "\" type=\"button\" data-follow-kind=\"member\" data-follow-id=\"").concat(esc(reel.creator.id), "\">").concat(reel.following ? 'Supporting ✓' : 'Support', "</button>")
                : '';
            var clipUrls = esc(JSON.stringify(((_a = reel.clipUrls) === null || _a === void 0 ? void 0 : _a.length) ? reel.clipUrls : [reel.url]));
            return "<article class=\"fx-reels-slide\" data-reel-id=\"".concat(esc(reel.id), "\" data-post=\"").concat(esc(reel.id), "\">\n        <video class=\"fx-reels-video\" data-reel-video=\"").concat(esc(reel.id), "\" data-clip-urls=\"").concat(clipUrls, "\" ").concat(reel.page_id ? "data-monetization-watch-page=\"".concat(esc(reel.page_id), "\" data-monetization-watch-post=\"").concat(esc(reel.id), "\"") : '', " src=\"").concat(esc(reel.url), "\" playsinline muted preload=\"metadata\" aria-label=\"Reel video\"></video>\n        <div class=\"fx-reels-video-shade\"></div><div class=\"fx-reels-tap-state\">\u25B6</div>\n        <button class=\"fx-reels-sound\" type=\"button\" data-sound=\"").concat(esc(reel.id), "\" aria-label=\"Turn sound on\" title=\"Sound\">\u25D6))</button>\n        <div class=\"fx-reels-side-actions\">\n          <a class=\"fx-reels-creator-avatar\" href=\"").concat(esc(reel.creator.link), "\" aria-label=\"Open ").concat(esc(reel.creator.name), " profile\">").concat(avatar, "</a>\n          <button class=\"fx-reels-action ").concat(reel.liked ? 'is-active' : '', "\" type=\"button\" data-like=\"").concat(esc(reel.id), "\" aria-label=\"Like Reel\"><span class=\"action-glyph\">").concat(reel.liked ? '♥' : '♡', "</span><small data-like-count=\"").concat(esc(reel.id), "\">").concat(formatCount(reel.likes), "</small></button>\n          <button class=\"fx-reels-action\" type=\"button\" data-comment=\"").concat(esc(reel.id), "\" aria-label=\"Comment\"><span class=\"action-glyph\">\u25A2</span><small data-comment-count=\"").concat(esc(reel.id), "\">").concat(formatCount(reel.comments), "</small></button>\n          <button class=\"fx-reels-action\" type=\"button\" data-share=\"").concat(esc(reel.id), "\" aria-label=\"Share Reel\"><span class=\"action-glyph\">\u2197</span><small>Share</small></button>\n          <button class=\"fx-reels-action\" type=\"button\" data-reel-options=\"").concat(esc(reel.id), "\" aria-label=\"More Reel options\"><span class=\"action-glyph fx-reels-more-glyph\">\u2022\u2022\u2022</span><small>More</small></button>\n        </div>\n        <div class=\"fx-reels-meta\">\n          <div class=\"fx-reels-author-row\"><a class=\"fx-reels-author\" href=\"").concat(esc(reel.creator.link), "\">").concat(esc(reel.creator.name), "</a>").concat(supportButton, "</div>\n          <p class=\"fx-reels-caption\">").concat(esc(reel.body || ''), "</p>\n          <div class=\"fx-reels-tagline\">\u266A Original audio \u00B7 Frnxup <span data-view-count=\"").concat(esc(reel.id), "\">\u00B7 ").concat(formatCount(reel.views), " views</span></div>\n        </div>\n      </article>");
        }).join('');
        observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var video = $('video', entry.target);
                if (!video)
                    return;
                if (entry.isIntersecting && entry.intersectionRatio >= 0.62) {
                    var reel = reels.find(function (item) { return item.id === entry.target.dataset.reelId; });
                    if (reel)
                        trackReelView(reel);
                    $$('.fx-reels-video', feed).forEach(function (other) { if (other !== video)
                        other.pause(); });
                    video.play().then(function () { return entry.target.classList.remove('paused'); }).catch(function () { return entry.target.classList.add('paused'); });
                }
                else
                    video.pause();
            });
        }, { root: feed, threshold: [0, 0.25, 0.62, 0.9] });
        $$('.fx-reels-slide', feed).forEach(function (slide) {
            observer.observe(slide);
            var video = $('video', slide);
            video === null || video === void 0 ? void 0 : video.addEventListener('ended', function () {
                var clipUrls = [];
                try {
                    clipUrls = JSON.parse(video.dataset.clipUrls || '[]');
                }
                catch (_) {
                    clipUrls = [];
                }
                if (clipUrls.length > 1) {
                    var nextIndex = (Number(video.dataset.clipIndex || 0) + 1) % clipUrls.length;
                    video.dataset.clipIndex = String(nextIndex);
                    video.src = clipUrls[nextIndex];
                }
                else
                    video.currentTime = 0;
                video.play().catch(function () { return slide.classList.add('paused'); });
            });
        });
        applyReelSearch();
    }
    function applyReelSearch() {
        var term = ((searchInput === null || searchInput === void 0 ? void 0 : searchInput.value) || '').trim().toLowerCase();
        var visible = 0;
        $$('.fx-reels-slide', feed).forEach(function (slide) {
            var _a;
            var reel = reels.find(function (item) { return item.id === slide.dataset.reelId; });
            var match = !term || "".concat((reel === null || reel === void 0 ? void 0 : reel.creator.name) || '', " ").concat((reel === null || reel === void 0 ? void 0 : reel.creator.handle) || '', " ").concat((reel === null || reel === void 0 ? void 0 : reel.body) || '').toLowerCase().includes(term);
            slide.hidden = !match;
            if (match)
                visible += 1;
            else
                (_a = $('video', slide)) === null || _a === void 0 ? void 0 : _a.pause();
        });
        var empty = $('.fx-reels-search-empty', feed);
        if (term && !visible) {
            if (!empty) {
                empty = document.createElement('div');
                empty.className = 'fx-reels-search-empty';
                empty.textContent = 'No Reels match your search.';
                feed.append(empty);
            }
        }
        else
            empty === null || empty === void 0 ? void 0 : empty.remove();
    }
    function loadPopularMusic() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, now_1, coverPaths, signed, _b, covers_1, error_2;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#reel-popular-music');
                        if (!host || popularTracks.length)
                            return [2 /*return*/];
                        host.innerHTML = '<span class="fx-reel-music-loading">Loading licensed music…</span>';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 6, , 7]);
                        return [4 /*yield*/, FX.client.from('music_tracks')
                                .select('id,title,artist,cover_path,license_scope,content_scope,license_start_at,license_expires_at,is_featured,created_at')
                                .eq('is_active', true).eq('license_status', 'approved')
                                .order('is_featured', { ascending: false }).order('created_at', { ascending: false }).limit(30)];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        now_1 = Date.now();
                        popularTracks = (data || []).filter(function (track) {
                            var liveAllowed = ['live_feed', 'rooms', 'pages'].every(function (scope) { return Array.isArray(track.license_scope) && track.license_scope.includes(scope); });
                            var videoAllowed = ['text', 'photo', 'video'].every(function (scope) { return Array.isArray(track.content_scope) && track.content_scope.includes(scope); });
                            var starts = !track.license_start_at || new Date(track.license_start_at).getTime() <= now_1;
                            var ends = !track.license_expires_at || new Date(track.license_expires_at).getTime() > now_1;
                            return liveAllowed && videoAllowed && starts && ends;
                        }).slice(0, 8);
                        coverPaths = popularTracks.filter(function (track) { return track.cover_path; }).map(function (track) { return track.cover_path; });
                        if (!coverPaths.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-music').createSignedUrls(coverPaths, 3600)];
                    case 3:
                        _b = _c.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _b = { data: [] };
                        _c.label = 5;
                    case 5:
                        signed = _b;
                        covers_1 = new Map((signed.data || []).map(function (item) { return [item.path, item.signedUrl]; }));
                        popularTracks.forEach(function (track) { track.cover_url = covers_1.get(track.cover_path) || ''; });
                        renderPopularMusic();
                        return [3 /*break*/, 7];
                    case 6:
                        error_2 = _c.sent();
                        console.warn('Popular Reel music is unavailable:', error_2.message);
                        host.innerHTML = '<span class="fx-reel-music-loading">Licensed music will appear here when available.</span>';
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function renderPopularMusic() {
        var host = $('#reel-popular-music');
        if (!host)
            return;
        if (!popularTracks.length) {
            host.innerHTML = '<span class="fx-reel-music-loading">No featured licensed tracks are available yet.</span>';
            return;
        }
        host.innerHTML = popularTracks.map(function (track) { return "<button type=\"button\" class=\"fx-reel-music-chip ".concat(selectedMusicTrackId === track.id ? 'is-selected' : '', "\" data-reel-music-track=\"").concat(esc(track.id), "\" aria-pressed=\"").concat(selectedMusicTrackId === track.id, "\">").concat(track.cover_url ? "<img src=\"".concat(esc(track.cover_url), "\" alt=\"\">") : '<span class="fx-reel-music-cover">♫</span>', "<span><b>").concat(esc(track.title), "</b><small>").concat(esc(track.artist || 'Frnxup Music'), "</small></span></button>"); }).join('');
        var selection = $('#reel-selected-music');
        if (selection) {
            var current = popularTracks.find(function (track) { return track.id === selectedMusicTrackId; });
            selection.textContent = current ? "Soundtrack selected: ".concat(current.title, " \u00B7 ").concat(current.artist || 'Frnxup Music') : 'Add a soundtrack (optional)';
        }
    }
    function openUpload() {
        $$('.fx-reels-video', feed).forEach(function (video) { return video.pause(); });
        uploadModal.classList.add('open');
        uploadModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('fx-reel-creator-open');
        uploadMessage.textContent = '';
        loadPopularMusic();
        setTimeout(function () { var _a; return (_a = $('#reel-caption')) === null || _a === void 0 ? void 0 : _a.focus(); }, 80);
    }
    function revokeSelectedPreviews() {
        selectedItems.forEach(function (item) { return URL.revokeObjectURL(item.url); });
    }
    function renderSelectedMedia() {
        if (!previewWrap)
            return;
        previewWrap.hidden = selectedItems.length === 0;
        previewWrap.innerHTML = selectedItems.map(function (item, index) { return "<article class=\"fx-reel-selected-card\"><video src=\"".concat(esc(item.url), "\" muted playsinline preload=\"metadata\"></video><span class=\"fx-reel-clip-number\">").concat(index + 1, "</span><button type=\"button\" data-remove-reel-clip=\"").concat(index, "\" aria-label=\"Remove clip ").concat(index + 1, "\">\u00D7</button><small>").concat(esc(item.file.name), "</small></article>"); }).join('');
        publishButton.disabled = selectedItems.length === 0;
        publishButton.textContent = selectedItems.length ? "Share Reel \u00B7 ".concat(selectedItems.length, " ").concat(selectedItems.length === 1 ? 'clip' : 'clips') : 'Share Reel';
    }
    function addSelectedFiles(files) {
        var e_1, _a;
        var allowed = ['video/mp4', 'video/webm', 'video/quicktime'];
        var accepted = 0;
        var _loop_1 = function (file) {
            var extension = String(file.name || '').split('.').pop().toLowerCase();
            var isSupportedVideo = allowed.includes(String(file.type || '').toLowerCase()) || ['mp4', 'webm', 'mov'].includes(extension);
            if (!isSupportedVideo) {
                uploadMessage.textContent = 'Choose MP4, WebM or MOV video clips only.';
                return "continue";
            }
            if (file.size > 100 * 1024 * 1024) {
                uploadMessage.textContent = "".concat(file.name, " is larger than the 100 MB per-clip limit.");
                return "continue";
            }
            if (selectedItems.some(function (item) { return item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified; }))
                return "continue";
            if (!allowMultiple && selectedItems.length)
                return "break";
            if (selectedItems.length >= 8) {
                uploadMessage.textContent = 'A Reel can contain up to 8 video clips.';
                return "break";
            }
            selectedItems.push({ file: file, url: URL.createObjectURL(file) });
            accepted += 1;
        };
        try {
            for (var files_1 = __values(files), files_1_1 = files_1.next(); !files_1_1.done; files_1_1 = files_1.next()) {
                var file = files_1_1.value;
                var state_1 = _loop_1(file);
                if (state_1 === "break")
                    break;
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (files_1_1 && !files_1_1.done && (_a = files_1.return)) _a.call(files_1);
            }
            finally { if (e_1) throw e_1.error; }
        }
        if (accepted)
            uploadMessage.textContent = "".concat(selectedItems.length, " clip").concat(selectedItems.length === 1 ? '' : 's', " ready. Clips will play in the order shown.");
        renderSelectedMedia();
    }
    function closeUpload() {
        uploadModal.classList.remove('open');
        uploadModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('fx-reel-creator-open');
        revokeSelectedPreviews();
        selectedItems = [];
        selectedMusicTrackId = '';
        fileInput.value = '';
        captionInput.value = '';
        allowMultiple = true;
        fileInput.multiple = true;
        var multipleToggle = $('#reel-multiple-toggle');
        if (multipleToggle) {
            multipleToggle.classList.add('is-active');
            multipleToggle.setAttribute('aria-pressed', 'true');
        }
        uploadMessage.textContent = '';
        renderSelectedMedia();
        renderPopularMusic();
        setTimeout(function () {
            var _a;
            var activeSlide = $$('.fx-reels-slide', feed).find(function (slide) {
                var rect = slide.getBoundingClientRect();
                return rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.5;
            });
            (_a = $('video', activeSlide || feed)) === null || _a === void 0 ? void 0 : _a.play().catch(function () { });
        }, 120);
    }
    function openCamera() {
        var _a;
        if (!((_a = window.FXCamera) === null || _a === void 0 ? void 0 : _a.open)) {
            FX.toast('Frnxup Camera is unavailable. Please choose a video from Gallery.');
            return;
        }
        window.FXCamera.open({ mode: 'video', onFile: function (file) { return addSelectedFiles([file]); } })
            .catch(function (error) { return FX.toast((error === null || error === void 0 ? void 0 : error.message) || 'Camera access failed. Choose a video from Gallery instead.'); });
    }
    function openComments(postId) {
        var reel = reels.find(function (item) { return item.id === postId; });
        if (!window.FrnxupComments)
            return FX.toast('The comments feature is unavailable. Refresh Frnxup and try again.');
        window.FrnxupComments.openModal({
            type: 'post', contextId: postId, title: 'Reel comments',
            onCountChange: function (count) {
                if (reel)
                    reel.comments = count;
                var countNode = $("[data-comment-count=\"".concat(CSS.escape(postId), "\"]"));
                if (countNode)
                    countNode.textContent = formatCount(count);
            }
        });
    }
    function closeComments() { var _a; (_a = window.FrnxupComments) === null || _a === void 0 ? void 0 : _a.closeModal(); }
    function toggleLike(postId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var reel, error, error, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!FX.user)
                            return [2 /*return*/];
                        reel = reels.find(function (item) { return item.id === postId; });
                        if (!reel)
                            return [2 /*return*/];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, 7, 8]);
                        if (!reel.liked) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('post_reactions').delete().eq('post_id', postId).eq('user_id', FX.user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        reel.liked = false;
                        reel.likes = Math.max(0, reel.likes - 1);
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('post_reactions').insert({ post_id: postId, user_id: FX.user.id, reaction: 'like' })];
                    case 4:
                        error = (_a.sent()).error;
                        if (error && error.code !== '23505')
                            throw error;
                        reel.liked = true;
                        reel.likes += 1;
                        _a.label = 5;
                    case 5:
                        button.classList.toggle('is-active', reel.liked);
                        $('.action-glyph', button).textContent = reel.liked ? '♥' : '♡';
                        $("[data-like-count=\"".concat(CSS.escape(postId), "\"]")).textContent = formatCount(reel.likes);
                        return [3 /*break*/, 8];
                    case 6:
                        error_3 = _a.sent();
                        FX.toast(error_3.message || 'Your reaction could not be saved.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function toggleSupport(button) {
        return __awaiter(this, void 0, void 0, function () {
            var kind, targetId, reel, result, _a, updated_1, label, error_4;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        kind = button.dataset.followKind;
                        targetId = button.dataset.followId;
                        reel = reels.find(function (item) { return item.creator.id === targetId && item.creator.kind === kind; });
                        if (!reel || !FX.user || targetId === FX.user.id)
                            return [2 /*return*/];
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, 7, 8]);
                        if (!reel.following) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('user_follows').delete().eq('follower_id', FX.user.id).eq('following_id', targetId)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('user_follows').insert({ follower_id: FX.user.id, following_id: targetId })];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && result.error.code !== '23505')
                            throw result.error;
                        updated_1 = !reel.following;
                        reels.filter(function (item) { return item.creator.id === targetId && item.creator.kind === kind; }).forEach(function (item) { item.following = updated_1; });
                        $$("[data-follow-kind=\"".concat(CSS.escape(kind), "\"][data-follow-id=\"").concat(CSS.escape(targetId), "\"]"), feed).forEach(function (el) {
                            el.classList.toggle('is-supporting', updated_1);
                            el.textContent = updated_1 ? 'Supporting ✓' : 'Support';
                        });
                        if (optionsSupport && (currentOptionsReel === null || currentOptionsReel === void 0 ? void 0 : currentOptionsReel.creator.id) === targetId) {
                            label = $('b', optionsSupport);
                            if (label)
                                label.textContent = updated_1 ? 'Supporting ✓' : 'Support';
                            optionsSupport.classList.toggle('is-supporting', updated_1);
                        }
                        return [3 /*break*/, 8];
                    case 6:
                        error_4 = _b.sent();
                        FX.toast(error_4.message || 'Support could not be updated.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function reelUrl(postId) {
        var url = new URL('/Posts/view.html', location.origin);
        url.searchParams.set('id', postId);
        return url.toString();
    }
    function copyReelLink(postId) {
        return __awaiter(this, void 0, void 0, function () {
            var url, field, copied, error_5;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = reelUrl(postId);
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 3];
                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        field = document.createElement('textarea');
                        field.value = url;
                        field.style.position = 'fixed';
                        field.style.opacity = '0';
                        document.body.append(field);
                        field.select();
                        copied = document.execCommand('copy');
                        field.remove();
                        if (!copied)
                            throw new Error('Copying links is not supported in this browser.');
                        _b.label = 4;
                    case 4:
                        FX.toast('Reel link copied.');
                        return [3 /*break*/, 6];
                    case 5:
                        error_5 = _b.sent();
                        FX.toast(error_5.message || 'The Reel link could not be copied.');
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function shareReel(postId) {
        return __awaiter(this, void 0, void 0, function () {
            var url, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = reelUrl(postId);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, , 7]);
                        if (!navigator.share) return [3 /*break*/, 3];
                        return [4 /*yield*/, navigator.share({ title: 'Frnxup Reel', text: 'Watch this Reel on Frnxup', url: url })];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, copyReelLink(postId)];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_6 = _a.sent();
                        if ((error_6 === null || error_6 === void 0 ? void 0 : error_6.name) !== 'AbortError')
                            FX.toast(error_6.message || 'This Reel could not be shared.');
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function openOptions(postId) {
        var _a, _b;
        currentOptionsReel = reels.find(function (item) { return item.id === postId; }) || null;
        if (!currentOptionsReel)
            return;
        var supportRow = $('#fx-reel-menu-support-row');
        if (supportRow)
            supportRow.hidden = currentOptionsReel.creator.id === ((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id);
        if (optionsSupport) {
            var label = $('b', optionsSupport);
            if (label)
                label.textContent = currentOptionsReel.following ? 'Supporting ✓' : 'Support';
            optionsSupport.classList.toggle('is-supporting', !!currentOptionsReel.following);
        }
        var supportLink = $('#fx-reel-menu-support-link');
        if (supportLink)
            supportLink.hidden = !currentOptionsReel.creator.supportLink;
        if (supportLink)
            supportLink.href = currentOptionsReel.creator.supportLink || '#';
        if (optionsSupport)
            optionsSupport.hidden = currentOptionsReel.creator.id === ((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id);
        $('#fx-reel-speed-picker').hidden = true;
        optionsModal.classList.add('open');
        optionsModal.setAttribute('aria-hidden', 'false');
    }
    function closeOptions() {
        optionsModal.classList.remove('open');
        optionsModal.setAttribute('aria-hidden', 'true');
        currentOptionsReel = null;
    }
    function reportReel(reel_1) {
        return __awaiter(this, arguments, void 0, function (reel, issueType) {
            var prompt, ask, reason, label, error;
            var _a;
            if (issueType === void 0) { issueType = 'content'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!reel || !FX.user)
                            return [2 /*return*/];
                        prompt = issueType === 'technical' ? 'Describe what went wrong with this Reel.' : 'Why are you reporting this Reel?';
                        ask = ((_a = window.FrnxupPrompts) === null || _a === void 0 ? void 0 : _a.prompt) ? window.FrnxupPrompts.prompt(prompt) : Promise.resolve(window.prompt(prompt));
                        return [4 /*yield*/, Promise.resolve(ask)];
                    case 1:
                        reason = _b.sent();
                        if (!reason || !String(reason).trim())
                            return [2 /*return*/];
                        label = issueType === 'technical' ? 'Reel playback/technical issue: ' : 'Reel report: ';
                        return [4 /*yield*/, FX.client.from('reports').insert({
                                reporter_id: FX.user.id,
                                target_type: 'post',
                                target_id: reel.id,
                                reason: "".concat(label).concat(String(reason).trim()).slice(0, 2000)
                            })];
                    case 2:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        FX.toast(issueType === 'technical' ? 'Thanks. Your issue was sent to the Frnxup team.' : 'Your report was sent to the moderation team.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function saveReel(reel) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!reel || !FX.user)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('bookmarks').insert({ user_id: FX.user.id, post_id: reel.id })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error && error.code !== '23505')
                            throw error;
                        FX.toast((error === null || error === void 0 ? void 0 : error.code) === '23505' ? 'This Reel is already saved.' : 'Reel saved.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function handleReelOption(action) {
        return __awaiter(this, void 0, void 0, function () {
            var reel, supportButton, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        reel = currentOptionsReel;
                        if (!reel)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 17, , 18]);
                        if (!(action === 'interested')) return [3 /*break*/, 2];
                        writeIds(INTERESTED_REELS_KEY, __spreadArray(__spreadArray([], __read(readIds(INTERESTED_REELS_KEY)), false), [reel.id], false));
                        FX.toast('Thanks. We’ll use this to tune your Reels feed.');
                        return [3 /*break*/, 16];
                    case 2:
                        if (!(action === 'not-interested')) return [3 /*break*/, 3];
                        writeIds(HIDDEN_REELS_KEY, __spreadArray(__spreadArray([], __read(readIds(HIDDEN_REELS_KEY)), false), [reel.id], false));
                        reels = reels.filter(function (item) { return item.id !== reel.id; });
                        closeOptions();
                        if (reels.length)
                            renderReels();
                        else
                            showEmpty();
                        FX.toast('We’ll show you fewer Reels like this.');
                        return [2 /*return*/];
                    case 3:
                        if (!(action === 'save')) return [3 /*break*/, 5];
                        return [4 /*yield*/, saveReel(reel)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 5:
                        if (!(action === 'report')) return [3 /*break*/, 7];
                        return [4 /*yield*/, reportReel(reel, 'content')];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 7:
                        if (!(action === 'copy')) return [3 /*break*/, 9];
                        return [4 /*yield*/, copyReelLink(reel.id)];
                    case 8:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 9:
                        if (!(action === 'technical')) return [3 /*break*/, 11];
                        return [4 /*yield*/, reportReel(reel, 'technical')];
                    case 10:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 11:
                        if (!(action === 'quality')) return [3 /*break*/, 12];
                        FX.toast('Video quality is adjusted automatically for your connection.');
                        return [3 /*break*/, 16];
                    case 12:
                        if (!(action === 'speed')) return [3 /*break*/, 13];
                        $('#fx-reel-speed-picker').hidden = false;
                        return [2 /*return*/];
                    case 13:
                        if (!(action === 'support')) return [3 /*break*/, 16];
                        if (!reel.creator.supportLink) return [3 /*break*/, 14];
                        location.href = reel.creator.supportLink;
                        return [3 /*break*/, 16];
                    case 14:
                        supportButton = $("[data-follow-id=\"".concat(CSS.escape(reel.creator.id), "\"]"), feed);
                        if (!supportButton) return [3 /*break*/, 16];
                        return [4 /*yield*/, toggleSupport(supportButton)];
                    case 15:
                        _a.sent();
                        _a.label = 16;
                    case 16:
                        closeOptions();
                        return [3 /*break*/, 18];
                    case 17:
                        error_7 = _a.sent();
                        FX.toast(error_7.message || 'This action could not be completed.');
                        return [3 /*break*/, 18];
                    case 18: return [2 /*return*/];
                }
            });
        });
    }
    function publishReel() {
        return __awaiter(this, void 0, void 0, function () {
            var caption, uploadedPaths, postId, index, _a, _b, _c, post, error, index, mediaError, musicError, slide, error_8;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!selectedItems.length) {
                            uploadMessage.textContent = 'Choose at least one video clip from Gallery or Camera.';
                            return [2 /*return*/];
                        }
                        caption = captionInput.value.trim();
                        publishButton.disabled = true;
                        publishButton.textContent = 'Uploading…';
                        uploadMessage.textContent = 'Preparing your Reel…';
                        uploadedPaths = [];
                        postId = null;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 14, , 19]);
                        index = 0;
                        _d.label = 2;
                    case 2:
                        if (!(index < selectedItems.length)) return [3 /*break*/, 5];
                        uploadMessage.textContent = "Uploading clip ".concat(index + 1, " of ").concat(selectedItems.length, "\u2026");
                        _b = (_a = uploadedPaths).push;
                        return [4 /*yield*/, FX.upload(selectedItems[index].file, 'posts')];
                    case 3:
                        _b.apply(_a, [_d.sent()]);
                        _d.label = 4;
                    case 4:
                        index += 1;
                        return [3 /*break*/, 2];
                    case 5: return [4 /*yield*/, FX.client.from('posts').insert({
                            user_id: FX.user.id,
                            page_id: null,
                            body: caption,
                            media_path: uploadedPaths[0],
                            media_type: 'video',
                            content_type: 'reel',
                            visibility: 'public'
                        }).select('id').single()];
                    case 6:
                        _c = _d.sent(), post = _c.data, error = _c.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        index = 0;
                        _d.label = 7;
                    case 7:
                        if (!(index < uploadedPaths.length)) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.from('post_media').insert({
                                post_id: postId, media_path: uploadedPaths[index], media_type: 'video', sort_order: index + 1
                            })];
                    case 8:
                        mediaError = (_d.sent()).error;
                        if (mediaError)
                            throw mediaError;
                        _d.label = 9;
                    case 9:
                        index += 1;
                        return [3 /*break*/, 7];
                    case 10:
                        if (!selectedMusicTrackId) return [3 /*break*/, 12];
                        return [4 /*yield*/, FX.client.from('post_music').insert({ post_id: postId, track_id: selectedMusicTrackId, added_by: FX.user.id })];
                    case 11:
                        musicError = (_d.sent()).error;
                        if (musicError)
                            console.warn('Reel published without the optional soundtrack:', musicError.message);
                        _d.label = 12;
                    case 12:
                        FX.toast('Your Reel is now published.');
                        closeUpload();
                        return [4 /*yield*/, loadReels()];
                    case 13:
                        _d.sent();
                        slide = $("[data-reel-id=\"".concat(CSS.escape(postId), "\"]"), feed);
                        slide === null || slide === void 0 ? void 0 : slide.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        return [3 /*break*/, 19];
                    case 14:
                        error_8 = _d.sent();
                        if (!postId) return [3 /*break*/, 16];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId).eq('user_id', FX.user.id)];
                    case 15:
                        _d.sent();
                        _d.label = 16;
                    case 16:
                        if (!uploadedPaths.length) return [3 /*break*/, 18];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploadedPaths)];
                    case 17:
                        _d.sent();
                        _d.label = 18;
                    case 18:
                        uploadMessage.textContent = (error_8 === null || error_8 === void 0 ? void 0 : error_8.message) || 'Your Reel could not be published.';
                        publishButton.disabled = false;
                        publishButton.textContent = 'Try again';
                        return [3 /*break*/, 19];
                    case 19: return [2 /*return*/];
                }
            });
        });
    }
    $('#reel-camera').addEventListener('click', openUpload);
    $('#reel-create-fab').addEventListener('click', openUpload);
    (_a = $('#reel-profile-link')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { location.href = '/Dashboard/index.html'; });
    (_b = $('#reel-search-toggle')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () {
        searchPanel.hidden = !searchPanel.hidden;
        if (!searchPanel.hidden)
            searchInput.focus();
        else {
            searchInput.value = '';
            applyReelSearch();
        }
    });
    searchInput === null || searchInput === void 0 ? void 0 : searchInput.addEventListener('input', applyReelSearch);
    (_c = $('#reel-search-clear')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function () { searchInput.value = ''; applyReelSearch(); searchInput.focus(); });
    (_d = $('#reel-gallery-picker')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function () { return fileInput.click(); });
    (_e = $('#reel-camera-tile')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', openCamera);
    (_f = $('#reel-multiple-toggle')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function (event) {
        allowMultiple = !allowMultiple;
        fileInput.multiple = allowMultiple;
        event.currentTarget.classList.toggle('is-active', allowMultiple);
        event.currentTarget.setAttribute('aria-pressed', String(allowMultiple));
        if (!allowMultiple && selectedItems.length > 1) {
            selectedItems.slice(1).forEach(function (item) { return URL.revokeObjectURL(item.url); });
            selectedItems = selectedItems.slice(0, 1);
            renderSelectedMedia();
        }
    });
    fileInput.addEventListener('change', function () {
        addSelectedFiles(__spreadArray([], __read(fileInput.files), false));
        fileInput.value = '';
    });
    previewWrap.addEventListener('click', function (event) {
        var remove = event.target.closest('[data-remove-reel-clip]');
        if (!remove)
            return;
        var index = Number(remove.dataset.removeReelClip);
        if (selectedItems[index])
            URL.revokeObjectURL(selectedItems[index].url);
        selectedItems.splice(index, 1);
        renderSelectedMedia();
    });
    (_g = $('#reel-popular-music')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', function (event) {
        var button = event.target.closest('[data-reel-music-track]');
        if (!button)
            return;
        selectedMusicTrackId = selectedMusicTrackId === button.dataset.reelMusicTrack ? '' : button.dataset.reelMusicTrack;
        renderPopularMusic();
    });
    (_h = $('#reel-clear-music')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', function () { selectedMusicTrackId = ''; renderPopularMusic(); });
    $('#reel-publish').addEventListener('click', publishReel);
    $$('[data-reel-close]').forEach(function (button) { return button.addEventListener('click', closeUpload); });
    uploadModal.addEventListener('click', function (event) { if (event.target === uploadModal)
        closeUpload(); });
    feed.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var sound, video_1, like, comment, share, support, more, video, slide_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    sound = event.target.closest('[data-sound]');
                    if (sound) {
                        video_1 = $("[data-reel-video=\"".concat(CSS.escape(sound.dataset.sound), "\"]"), feed);
                        if (!video_1)
                            return [2 /*return*/];
                        video_1.muted = !video_1.muted;
                        sound.textContent = video_1.muted ? '◖))' : '🔊';
                        sound.setAttribute('aria-label', video_1.muted ? 'Turn sound on' : 'Mute video');
                        if (!video_1.paused)
                            video_1.play().catch(function () { });
                        return [2 /*return*/];
                    }
                    like = event.target.closest('[data-like]');
                    if (!like) return [3 /*break*/, 2];
                    return [4 /*yield*/, toggleLike(like.dataset.like, like)];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
                case 2:
                    comment = event.target.closest('[data-comment]');
                    if (comment) {
                        openComments(comment.dataset.comment);
                        return [2 /*return*/];
                    }
                    share = event.target.closest('[data-share]');
                    if (!share) return [3 /*break*/, 4];
                    return [4 /*yield*/, shareReel(share.dataset.share)];
                case 3:
                    _a.sent();
                    return [2 /*return*/];
                case 4:
                    support = event.target.closest('[data-follow-id]');
                    if (!support) return [3 /*break*/, 6];
                    return [4 /*yield*/, toggleSupport(support)];
                case 5:
                    _a.sent();
                    return [2 /*return*/];
                case 6:
                    more = event.target.closest('[data-reel-options]');
                    if (more) {
                        openOptions(more.dataset.reelOptions);
                        return [2 /*return*/];
                    }
                    video = event.target.closest('.fx-reels-video');
                    if (video) {
                        slide_1 = video.closest('.fx-reels-slide');
                        if (video.paused)
                            video.play().then(function () { return slide_1.classList.remove('paused'); }).catch(function () { });
                        else {
                            video.pause();
                            slide_1.classList.add('paused');
                        }
                    }
                    return [2 /*return*/];
            }
        });
    }); });
    optionsModal.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var speed, video, option;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (event.target === optionsModal || event.target.closest('[data-reel-options-close]')) {
                        closeOptions();
                        return [2 /*return*/];
                    }
                    speed = event.target.closest('[data-reel-speed]');
                    if (speed && currentOptionsReel) {
                        video = $("[data-reel-video=\"".concat(CSS.escape(currentOptionsReel.id), "\"]"), feed);
                        if (video)
                            video.playbackRate = Number(speed.dataset.reelSpeed);
                        $$('#fx-reel-speed-picker [data-reel-speed]').forEach(function (item) { return item.classList.toggle('is-selected', item === speed); });
                        FX.toast("Playback speed set to ".concat(speed.dataset.reelSpeed, "\u00D7."));
                        closeOptions();
                        return [2 /*return*/];
                    }
                    option = event.target.closest('[data-reel-option]');
                    if (!option) return [3 /*break*/, 2];
                    return [4 /*yield*/, handleReelOption(option.dataset.reelOption)];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2: return [2 /*return*/];
            }
        });
    }); });
    optionsSupport === null || optionsSupport === void 0 ? void 0 : optionsSupport.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
        var reel, supportButton;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!currentOptionsReel)
                        return [2 /*return*/];
                    reel = currentOptionsReel;
                    supportButton = $("[data-follow-id=\"".concat(CSS.escape(reel.creator.id), "\"]"), feed);
                    if (!supportButton) return [3 /*break*/, 2];
                    return [4 /*yield*/, toggleSupport(supportButton)];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2:
                    closeOptions();
                    return [2 /*return*/];
            }
        });
    }); });
    (_j = $('#fx-reel-menu-support-link')) === null || _j === void 0 ? void 0 : _j.addEventListener('click', closeOptions);
    (_k = $('#reel-gallery-open')) === null || _k === void 0 ? void 0 : _k.addEventListener('click', function () { return fileInput.click(); });
    document.addEventListener('keydown', function (event) {
        var _a, _b;
        if (event.key === 'Escape') {
            closeUpload();
            closeComments();
            closeOptions();
        }
        if (uploadModal.classList.contains('open') || optionsModal.classList.contains('open') || document.querySelector('.fx-unified-comments-modal'))
            return;
        if (event.key === 'ArrowDown' || event.key === 'PageDown') {
            event.preventDefault();
            var active = feed.querySelector('.fx-reels-slide:hover') || feed.querySelector('.fx-reels-slide:not([hidden])');
            (_a = active === null || active === void 0 ? void 0 : active.nextElementSibling) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (event.key === 'ArrowUp' || event.key === 'PageUp') {
            event.preventDefault();
            var active = feed.querySelector('.fx-reels-slide:hover') || feed.querySelector('.fx-reels-slide:not([hidden])');
            (_b = active === null || active === void 0 ? void 0 : active.previousElementSibling) === null || _b === void 0 ? void 0 : _b.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
    loadReels();
})();
