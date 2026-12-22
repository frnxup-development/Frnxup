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
    var feed = $('#reels-feed');
    var uploadModal = $('#reel-upload-modal');
    var fileInput = $('#reel-file');
    var publishButton = $('#reel-publish');
    var uploadMessage = $('#reel-upload-message');
    var previewWrap = $('#reel-preview-wrap');
    var preview = $('#reel-preview');
    var captionInput = $('#reel-caption');
    var reels = [];
    var observer = null;
    var previewObjectUrl = null;
    var viewedThisSession = new Set();
    var createRequested = new URLSearchParams(location.search).get('create') === '1';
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
            // A Page-associated post is still authored by its member. Keep the member's
            // identity in the post header and expose the Page only through SUPPORT.
            name: profile.display_name || profile.username || 'Frnxup member',
            handle: profile.username ? "@".concat(profile.username) : 'Frnxup member',
            avatar: profile.avatar_url || '',
            link: "/Dashboard/profile.html?id=".concat(encodeURIComponent(post.user_id)),
            supportLink: supportPage ? "/Pages/view.html?slug=".concat(encodeURIComponent(supportPage.slug || '')) : '',
            kind: 'user',
            id: post.user_id,
            canFollow: post.user_id !== FX.user.id
        };
    }
    function loadReels() {
        return __awaiter(this, void 0, void 0, function () {
            var user, next, cleanUrl, requestedPost_1, _a, recentPosts, error, posts, _b, targetPost, targetError, postIds, userIds, _c, profilesResult, pagesResult, mediaResult, reactionsResult, commentsResult, viewsResult, dependentError, profileRows, pageRows, mediaRows, profileAvatars_1, profiles_1, primaryPagesByOwner_1, mediaByPost_1, normalized, urls_1, reactions, commentRows, viewCounts_1, likedByPost_1, commentCounts_1, followIds, followingUsers_1, result, error_1;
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
                        // The second-header Create Reel shortcut opens the upload dialog directly.
                        // Consume the flag once so refreshing or reloading the feed does not reopen it.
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
                        normalized = posts.map(function (post) {
                            var matching = (mediaByPost_1.get(post.id) || []).find(function (row) { return row.media_type === 'video'; });
                            var reelPath = post.media_type === 'video' ? (post.media_path || (matching === null || matching === void 0 ? void 0 : matching.media_path)) : matching === null || matching === void 0 ? void 0 : matching.media_path;
                            return __assign(__assign({}, post), { reel_path: reelPath || null });
                        }).filter(function (post) { return !!post.reel_path; });
                        return [4 /*yield*/, Promise.all(normalized.map(function (post) { return FX.mediaUrl(post.reel_path); }))];
                    case 7:
                        urls_1 = _e.sent();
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
                        followIds = __spreadArray([], __read(new Set(normalized.filter(function (post) { return post.user_id !== FX.user.id; }).map(function (post) { return post.user_id; }))), false);
                        followingUsers_1 = new Set();
                        if (!followIds.length) return [3 /*break*/, 9];
                        return [4 /*yield*/, FX.client.from('user_follows').select('following_id').eq('follower_id', FX.user.id).in('following_id', followIds)];
                    case 8:
                        result = _e.sent();
                        if (!result.error)
                            followingUsers_1 = new Set((result.data || []).map(function (row) { return row.following_id; }));
                        _e.label = 9;
                    case 9:
                        reels = normalized.map(function (post, index) {
                            var creator = authorData(post, profiles_1, primaryPagesByOwner_1);
                            return __assign(__assign({}, post), { url: urls_1[index], creator: creator, likes: (likedByPost_1.get(post.id) || []).length, liked: (likedByPost_1.get(post.id) || []).includes(FX.user.id), comments: commentCounts_1.get(post.id) || 0, views: viewCounts_1.get(post.id) || 0, following: followingUsers_1.has(creator.id) });
                        }).filter(function (post) { return post.url; });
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
                        else if (error.code !== '23505') {
                            console.warn('Reel view could not be recorded:', error.message);
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderReels() {
        if (observer)
            observer.disconnect();
        feed.innerHTML = reels.map(function (reel, index) {
            var avatar = reel.creator.avatar
                ? "<img src=\"".concat(esc(reel.creator.avatar), "\" alt=\"\">")
                : esc((reel.creator.name || 'F').slice(0, 1).toUpperCase());
            var followButton = reel.creator.supportLink
                ? "<a class=\"fx-reels-support-badge\" href=\"".concat(esc(reel.creator.supportLink), "\" aria-label=\"Open this member's Frnxup Page\">SUPPORT</a>")
                : reel.creator.canFollow
                    ? "<button class=\"fx-reels-follow ".concat(reel.following ? 'following' : '', "\" type=\"button\" data-follow-kind=\"member\" data-follow-id=\"").concat(esc(reel.creator.id), "\">").concat(reel.following ? 'Supporting ✓' : 'Support', "</button>")
                    : '';
            return "<article class=\"fx-reels-slide\" data-reel-id=\"".concat(esc(reel.id), "\" data-reel-index=\"").concat(index, "\">\n        <video class=\"fx-reels-video\" data-reel-video=\"").concat(esc(reel.id), "\" ").concat(reel.page_id ? "data-monetization-watch-page=\"".concat(esc(reel.page_id), "\" data-monetization-watch-post=\"").concat(esc(reel.id), "\"") : '', " src=\"").concat(esc(reel.url), "\" playsinline loop muted preload=\"metadata\" aria-label=\"Reel video\"></video>\n        <div class=\"fx-reels-video-shade\"></div>\n        <div class=\"fx-reels-tap-state\">\u25B6</div>\n        <button class=\"fx-reels-sound\" type=\"button\" data-sound=\"").concat(esc(reel.id), "\" aria-label=\"Turn sound on\">\u25D6))</button>\n        <div class=\"fx-reels-side-actions\">\n          <a class=\"fx-reels-creator-avatar\" href=\"").concat(esc(reel.creator.link), "\" aria-label=\"Open ").concat(esc(reel.creator.name), " profile\">").concat(avatar, "</a>\n          <button class=\"fx-reels-action ").concat(reel.liked ? 'is-active' : '', "\" type=\"button\" data-like=\"").concat(esc(reel.id), "\" aria-label=\"Like Reel\"><span class=\"action-glyph\">").concat(reel.liked ? '♥' : '♡', "</span><small data-like-count=\"").concat(esc(reel.id), "\">").concat(formatCount(reel.likes), "</small></button>\n          <button class=\"fx-reels-action\" type=\"button\" data-comment=\"").concat(esc(reel.id), "\" aria-label=\"Comment\"><span class=\"action-glyph\">\u25A2</span><small data-comment-count=\"").concat(esc(reel.id), "\">").concat(formatCount(reel.comments), "</small></button>\n          <button class=\"fx-reels-action\" type=\"button\" data-share=\"").concat(esc(reel.id), "\" aria-label=\"Share Reel\"><span class=\"action-glyph\">\u2197</span><small>Share</small></button>\n        </div>\n        <div class=\"fx-reels-meta\">\n          <div class=\"fx-reels-author-row\"><a class=\"fx-reels-author\" href=\"").concat(esc(reel.creator.link), "\">").concat(esc(reel.creator.name), "</a>").concat(followButton, "</div>\n          <p class=\"fx-reels-caption\">").concat(esc(reel.body || ''), "</p>\n          <div class=\"fx-reels-tagline\">\u266A Original audio \u00B7 Frnxup <span data-view-count=\"").concat(esc(reel.id), "\">\u00B7 ").concat(formatCount(reel.views), " views</span></div>\n        </div>\n      </article>");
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
                else {
                    video.pause();
                }
            });
        }, { root: feed, threshold: [0, 0.25, 0.62, 0.9] });
        $$('.fx-reels-slide', feed).forEach(function (slide) { return observer.observe(slide); });
    }
    function openUpload() {
        uploadModal.classList.add('open');
        uploadModal.setAttribute('aria-hidden', 'false');
        uploadMessage.textContent = '';
        $('#reel-caption').focus();
    }
    function closeUpload() {
        uploadModal.classList.remove('open');
        uploadModal.setAttribute('aria-hidden', 'true');
        if (previewObjectUrl)
            URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = null;
        preview.removeAttribute('src');
        preview.load();
        previewWrap.hidden = true;
        fileInput.value = '';
        captionInput.value = '';
        publishButton.disabled = true;
        publishButton.textContent = 'Share Reel';
        uploadMessage.textContent = '';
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
            var reel, error, error, error_2;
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
                        error_2 = _a.sent();
                        FX.toast(error_2.message || 'Your reaction could not be saved.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function toggleFollow(button) {
        return __awaiter(this, void 0, void 0, function () {
            var kind, targetId, reel, result, _a, result, _b, updated_1, error_3;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        kind = button.dataset.followKind;
                        targetId = button.dataset.followId;
                        reel = reels.find(function (item) { return item.creator.id === targetId && item.creator.kind === kind; });
                        if (!reel || !FX.user || targetId === FX.user.id)
                            return [2 /*return*/];
                        button.disabled = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 12, 13, 14]);
                        if (!(kind === 'page')) return [3 /*break*/, 6];
                        if (!reel.following) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', targetId).eq('user_id', FX.user.id)];
                    case 2:
                        _a = _c.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('frnxup_page_followers').insert({ page_id: targetId, user_id: FX.user.id })];
                    case 4:
                        _a = _c.sent();
                        _c.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && result.error.code !== '23505')
                            throw result.error;
                        return [3 /*break*/, 11];
                    case 6:
                        if (!reel.following) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.client.from('user_follows').delete().eq('follower_id', FX.user.id).eq('following_id', targetId)];
                    case 7:
                        _b = _c.sent();
                        return [3 /*break*/, 10];
                    case 8: return [4 /*yield*/, FX.client.from('user_follows').insert({ follower_id: FX.user.id, following_id: targetId })];
                    case 9:
                        _b = _c.sent();
                        _c.label = 10;
                    case 10:
                        result = _b;
                        if (result.error && result.error.code !== '23505')
                            throw result.error;
                        _c.label = 11;
                    case 11:
                        updated_1 = !reel.following;
                        reels.filter(function (item) { return item.creator.id === targetId && item.creator.kind === kind; }).forEach(function (item) { item.following = updated_1; });
                        $$("[data-follow-kind=\"".concat(CSS.escape(kind), "\"][data-follow-id=\"").concat(CSS.escape(targetId), "\"]"), feed).forEach(function (el) {
                            el.classList.toggle('following', updated_1);
                            el.textContent = updated_1 ? 'Supporting ✓' : 'Support';
                        });
                        return [3 /*break*/, 14];
                    case 12:
                        error_3 = _c.sent();
                        FX.toast(error_3.message || 'Support could not be updated.');
                        return [3 /*break*/, 14];
                    case 13:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 14: return [2 /*return*/];
                }
            });
        });
    }
    function shareReel(postId) {
        return __awaiter(this, void 0, void 0, function () {
            var url, field, copied, error_4;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = new URL('/Posts/view.html', location.origin);
                        url.searchParams.set('id', postId);
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, , 8]);
                        if (!navigator.share) return [3 /*break*/, 3];
                        return [4 /*yield*/, navigator.share({ title: 'Frnxup Reel', text: 'Watch this Reel on Frnxup', url: url.toString() })];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 3:
                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 5];
                        return [4 /*yield*/, navigator.clipboard.writeText(url.toString())];
                    case 4:
                        _b.sent();
                        FX.toast('Reel link copied.');
                        return [3 /*break*/, 6];
                    case 5:
                        field = document.createElement('textarea');
                        field.value = url.toString();
                        field.style.position = 'fixed';
                        field.style.opacity = '0';
                        document.body.append(field);
                        field.select();
                        copied = document.execCommand('copy');
                        field.remove();
                        if (!copied)
                            throw new Error('Link sharing is unavailable in this browser.');
                        FX.toast('Reel link copied.');
                        _b.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        error_4 = _b.sent();
                        if ((error_4 === null || error_4 === void 0 ? void 0 : error_4.name) !== 'AbortError')
                            FX.toast(error_4.message || 'This Reel could not be shared.');
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function publishReel() {
        return __awaiter(this, void 0, void 0, function () {
            var file, caption, path, postId, _a, post, error, mediaError, slide, error_5;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        file = (_b = fileInput.files) === null || _b === void 0 ? void 0 : _b[0];
                        if (!file || !['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
                            uploadMessage.textContent = 'Choose an MP4, WebM or MOV video file.';
                            return [2 /*return*/];
                        }
                        if (file.size > 100 * 1024 * 1024) {
                            uploadMessage.textContent = 'This video is larger than the 100 MB upload limit.';
                            return [2 /*return*/];
                        }
                        caption = captionInput.value.trim();
                        publishButton.disabled = true;
                        publishButton.textContent = 'Uploading…';
                        uploadMessage.textContent = 'Uploading your video securely…';
                        path = null;
                        postId = null;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 6, , 11]);
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 2:
                        path = _c.sent();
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
                        return [4 /*yield*/, FX.client.from('post_media').insert({
                                post_id: postId,
                                media_path: path,
                                media_type: 'video',
                                sort_order: 1
                            })];
                    case 4:
                        mediaError = (_c.sent()).error;
                        if (mediaError)
                            throw mediaError;
                        FX.toast('Your Reel is now published.');
                        closeUpload();
                        return [4 /*yield*/, loadReels()];
                    case 5:
                        _c.sent();
                        slide = $("[data-reel-id=\"".concat(CSS.escape(postId), "\"]"), feed);
                        slide === null || slide === void 0 ? void 0 : slide.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        return [3 /*break*/, 11];
                    case 6:
                        error_5 = _c.sent();
                        if (!postId) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId).eq('user_id', FX.user.id)];
                    case 7:
                        _c.sent();
                        _c.label = 8;
                    case 8:
                        if (!path) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove([path])];
                    case 9:
                        _c.sent();
                        _c.label = 10;
                    case 10:
                        uploadMessage.textContent = (error_5 === null || error_5 === void 0 ? void 0 : error_5.message) || 'Your Reel could not be published.';
                        publishButton.disabled = false;
                        publishButton.textContent = 'Try again';
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    fileInput.addEventListener('change', function () {
        var _a;
        var file = (_a = fileInput.files) === null || _a === void 0 ? void 0 : _a[0];
        publishButton.disabled = !file;
        uploadMessage.textContent = '';
        if (previewObjectUrl)
            URL.revokeObjectURL(previewObjectUrl);
        if (!file) {
            previewWrap.hidden = true;
            return;
        }
        if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type)) {
            uploadMessage.textContent = 'Choose an MP4, WebM or MOV video file.';
            publishButton.disabled = true;
            previewWrap.hidden = true;
            return;
        }
        if (file.size > 100 * 1024 * 1024) {
            uploadMessage.textContent = 'This video is larger than the 100 MB upload limit.';
            publishButton.disabled = true;
            previewWrap.hidden = true;
            return;
        }
        previewObjectUrl = URL.createObjectURL(file);
        preview.src = previewObjectUrl;
        previewWrap.hidden = false;
    });
    $('#reel-camera').addEventListener('click', openUpload);
    $('#reel-create-fab').addEventListener('click', openUpload);
    $$('[data-reel-close]').forEach(function (button) { return button.addEventListener('click', closeUpload); });
    $('#reel-publish').addEventListener('click', publishReel);
    uploadModal.addEventListener('click', function (event) { if (event.target === uploadModal)
        closeUpload(); });
    feed.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var sound, video_1, like, comment, share, follow, video, slide_1;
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
                    follow = event.target.closest('[data-follow-id]');
                    if (!follow) return [3 /*break*/, 6];
                    return [4 /*yield*/, toggleFollow(follow)];
                case 5:
                    _a.sent();
                    return [2 /*return*/];
                case 6:
                    video = event.target.closest('.fx-reels-video');
                    if (video) {
                        slide_1 = video.closest('.fx-reels-slide');
                        if (video.paused) {
                            video.play().then(function () { return slide_1.classList.remove('paused'); }).catch(function () { });
                        }
                        else {
                            video.pause();
                            slide_1.classList.add('paused');
                        }
                    }
                    return [2 /*return*/];
            }
        });
    }); });
    document.addEventListener('keydown', function (event) {
        var _a;
        if (event.key === 'Escape') {
            closeUpload();
            closeComments();
        }
        if (uploadModal.classList.contains('open') || document.querySelector('.fx-unified-comments-modal'))
            return;
        if (event.key === 'ArrowDown' || event.key === 'PageDown') {
            event.preventDefault();
            var active = feed.querySelector('.fx-reels-slide:hover') || feed.querySelector('.fx-reels-slide');
            var next = active === null || active === void 0 ? void 0 : active.nextElementSibling;
            next === null || next === void 0 ? void 0 : next.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (event.key === 'ArrowUp' || event.key === 'PageUp') {
            event.preventDefault();
            var active = feed.querySelector('.fx-reels-slide:hover') || feed.querySelector('.fx-reels-slide');
            (_a = active === null || active === void 0 ? void 0 : active.previousElementSibling) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
    loadReels();
})();
