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
document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
    function loadPost() {
        return __awaiter(this, void 0, void 0, function () {
            var postHost, _a, post, error, _b, mediaResult, commentsResult, actionCounts, mediaItems, mediaUrls, media, galleryKey, mediaFlow, _c, gallery, watchAttrs, myReaction, name, _d, authorPage, pageError, authorHref, supportHref, supportBadge, authorAvatar, _e, engagement, monetizationContentAttrs, linkedMediaId;
            var _this = this;
            var _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t;
            return __generator(this, function (_u) {
                switch (_u.label) {
                    case 0:
                        postHost = $('#post-detail');
                        if (postHost.dataset.fxHasContent !== 'true')
                            FXStates.loading(postHost, { title: 'Loading post', message: 'Fetching the post and its media.' });
                        return [4 /*yield*/, FX.client.from('posts')
                                .select('id,user_id,page_id,body,media_path,media_type,visibility,location_label,status,created_at,profiles!posts_user_id_fkey(username,display_name,avatar_path),post_reactions(user_id,reaction),repost_of')
                                .eq('id', postId).eq('status', 'published').maybeSingle()];
                    case 1:
                        _a = _u.sent(), post = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(postHost, error, { retry: loadPost });
                            return [2 /*return*/];
                        }
                        if (!post) {
                            FXStates.render(postHost, 'unavailable', { title: 'This post is unavailable', message: 'It may have been removed, made private or is no longer accessible.' });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('post_media').select('id,media_path,media_type,sort_order').eq('post_id', post.id).order('sort_order', { ascending: true }),
                                FX.client.from('post_comments').select('post_id').eq('post_id', post.id).eq('status', 'published'),
                                ((_f = window.FXPostReactions) === null || _f === void 0 ? void 0 : _f.loadCounts([post.id])) || Promise.resolve(new Map())
                            ])];
                    case 2:
                        _b = __read.apply(void 0, [_u.sent(), 3]), mediaResult = _b[0], commentsResult = _b[1], actionCounts = _b[2];
                        if (mediaResult.error) {
                            FXStates.fail(postHost, mediaResult.error, { retry: loadPost, title: 'Post photos and videos could not be loaded' });
                            return [2 /*return*/];
                        }
                        if (commentsResult.error) {
                            FXStates.fail(postHost, commentsResult.error, { retry: loadPost, title: 'Post comment information could not be loaded' });
                            return [2 /*return*/];
                        }
                        mediaItems = ((_g = mediaResult.data) === null || _g === void 0 ? void 0 : _g.length) ? mediaResult.data : (post.media_path ? [{ media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1 }] : []);
                        return [4 /*yield*/, Promise.all(mediaItems.map(function (item) { return FX.mediaUrl(item.media_path); }))];
                    case 3:
                        mediaUrls = _u.sent();
                        media = mediaItems.map(function (item, index) { var _a; return ({ id: item.id, url: mediaUrls[index], type: item.media_type, name: "frnxup-".concat(post.id, "-").concat(item.sort_order, ".").concat((((_a = item.media_path) === null || _a === void 0 ? void 0 : _a.split('.').pop()) || (item.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); }).filter(function (item) { return item.url; });
                        galleryKey = "post-detail-".concat(post.id);
                        if (!(media.length > 1 && media.every(function (item) { return item.id; }) && window.FXPostMediaInteractions)) return [3 /*break*/, 5];
                        return [4 /*yield*/, window.FXPostMediaInteractions.render(media, { scope: 'post', parentId: post.id, title: 'Photos and videos in post' })];
                    case 4:
                        _c = _u.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        _c = '';
                        _u.label = 6;
                    case 6:
                        mediaFlow = _c;
                        gallery = mediaFlow || (media.length > 1
                            ? (((_h = window.FXMediaTools) === null || _h === void 0 ? void 0 : _h.collage(media, galleryKey, 'Photos and videos in post')) || '')
                            : (((_j = window.FXMediaTools) === null || _j === void 0 ? void 0 : _j.collage(media, galleryKey, 'Post media')) || ''));
                        // Count qualified watch time only for public videos published through a Frnxup Page.
                        if (post.page_id && post.visibility === 'public' && media.some(function (item) { return item.type === 'video'; })) {
                            watchAttrs = "data-monetization-watch-page=\"".concat(FX.esc(post.page_id), "\" data-monetization-watch-post=\"").concat(FX.esc(post.id), "\"");
                            gallery = gallery.replace(/<video\b/gi, "<video ".concat(watchAttrs));
                        }
                        myReaction = ((_l = (_k = post.post_reactions) === null || _k === void 0 ? void 0 : _k.find(function (reaction) { var _a; return reaction.user_id === ((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id); })) === null || _l === void 0 ? void 0 : _l.reaction) || '';
                        name = ((_m = post.profiles) === null || _m === void 0 ? void 0 : _m.display_name) || ((_o = post.profiles) === null || _o === void 0 ? void 0 : _o.username) || 'Frnxup member';
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .select('name,slug,is_primary,avatar_path,status,visibility_mode')
                                .eq('owner_user_id', post.user_id).eq('status', 'active').eq('visibility_mode', 'public')
                                .order('is_primary', { ascending: false }).order('created_at', { ascending: false })
                                .limit(1).maybeSingle()];
                    case 7:
                        _d = _u.sent(), authorPage = _d.data, pageError = _d.error;
                        if (pageError) {
                            FXStates.fail(postHost, pageError, { retry: loadPost, title: 'Page support information could not be loaded' });
                            return [2 /*return*/];
                        }
                        authorHref = "/Dashboard/profile.html?id=".concat(encodeURIComponent(post.user_id));
                        supportHref = authorPage ? "/Pages/view.html?slug=".concat(encodeURIComponent(authorPage.slug)) : '';
                        supportBadge = authorPage ? "<a class=\"fx-post-support-badge\" href=\"".concat(supportHref, "\" aria-label=\"Open ").concat(FX.esc(name), "\u2019s Frnxup Page\" title=\"Open Frnxup Page\">SUPPORT</a>") : '';
                        if (!((_p = post.profiles) === null || _p === void 0 ? void 0 : _p.avatar_path)) return [3 /*break*/, 9];
                        return [4 /*yield*/, FX.mediaUrl(post.profiles.avatar_path)];
                    case 8:
                        _e = _u.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        _e = '';
                        _u.label = 10;
                    case 10:
                        authorAvatar = _e;
                        engagement = ((_q = window.FXPostReactions) === null || _q === void 0 ? void 0 : _q.markup(post.id, post.post_reactions || [], ((_r = commentsResult.data) === null || _r === void 0 ? void 0 : _r.length) || 0, actionCounts.get(post.id) || {})) || "<div class=\"post-actions\"><button data-comment=\"".concat(post.id, "\">Comments</button></div>");
                        monetizationContentAttrs = post.page_id && post.visibility === 'public' ? "data-monetization-content-page=\"".concat(FX.esc(post.page_id), "\" data-monetization-content-post=\"").concat(FX.esc(post.id), "\"") : '';
                        postHost.innerHTML = "<article class=\"card post-card\" ".concat(monetizationContentAttrs, " data-post=\"").concat(post.id, "\" data-owner=\"").concat(post.user_id, "\" data-my-reaction=\"").concat(FX.esc(myReaction), "\">\n      <div class=\"post-header\">\n        <a class=\"avatar\" href=\"").concat(authorHref, "\">").concat(authorAvatar ? "<img src=\"".concat(FX.esc(authorAvatar), "\" alt=\"\">") : FX.esc(name.slice(0, 2).toUpperCase()), "</a>\n        <div class=\"post-head-copy\"><b><a href=\"").concat(authorHref, "\">").concat(FX.esc(name), "</a> ").concat(supportBadge, "</b><small>@").concat(FX.esc(((_s = post.profiles) === null || _s === void 0 ? void 0 : _s.username) || 'member'), " \u00B7 ").concat(FX.esc(FX.relative(post.created_at)), " \u00B7 ").concat(FX.esc(post.visibility), "</small></div>\n        <button class=\"post-more\" data-post-menu=\"").concat(post.id, "\" aria-label=\"Post options\" title=\"Post options\">\u2022\u2022\u2022</button>\n      </div>\n      ").concat(post.body ? "<div class=\"post-text\">".concat(FX.esc(post.body), "</div>") : '', "\n      ").concat(gallery, "\n      ").concat(post.location_label ? "<small class=\"muted\">\u2316 ".concat(FX.esc(post.location_label), "</small>") : '', "\n      ").concat(engagement, "\n    </article>");
                        FXStates.loaded(postHost);
                        linkedMediaId = new URLSearchParams(location.search).get('media');
                        if (linkedMediaId)
                            (_t = window.FXPostMediaInteractions) === null || _t === void 0 ? void 0 : _t.openById(linkedMediaId);
                        postHost.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
                            var comment, share, send, url, error_2, _1;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        comment = event.target.closest('[data-comment]');
                                        if (comment) {
                                            if (!window.FrnxupComments)
                                                return [2 /*return*/, FX.toast('Comments are unavailable. Refresh and try again.')];
                                            window.FrnxupComments.openModal({ type: 'post', contextId: postId, title: 'Comments' });
                                            return [2 /*return*/];
                                        }
                                        share = event.target.closest('[data-share]');
                                        send = event.target.closest('[data-send]');
                                        if (!share && !send)
                                            return [2 /*return*/];
                                        url = "".concat(location.origin, "/Posts/view.html?id=").concat(encodeURIComponent(postId));
                                        if (!(send && navigator.share)) return [3 /*break*/, 5];
                                        _b.label = 1;
                                    case 1:
                                        _b.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, navigator.share({ title: 'Frnxup post', text: 'Check out this post on Frnxup', url: url })];
                                    case 2:
                                        _b.sent();
                                        return [3 /*break*/, 4];
                                    case 3:
                                        error_2 = _b.sent();
                                        if ((error_2 === null || error_2 === void 0 ? void 0 : error_2.name) !== 'AbortError')
                                            FX.toast(error_2.message);
                                        return [3 /*break*/, 4];
                                    case 4: return [3 /*break*/, 10];
                                    case 5:
                                        _b.trys.push([5, 9, , 10]);
                                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 7];
                                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                                    case 6:
                                        _b.sent();
                                        return [3 /*break*/, 8];
                                    case 7: throw new Error('Clipboard unavailable');
                                    case 8:
                                        FX.toast('Post link copied.');
                                        return [3 /*break*/, 10];
                                    case 9:
                                        _1 = _b.sent();
                                        FX.toast(url);
                                        return [3 /*break*/, 10];
                                    case 10: return [2 /*return*/];
                                }
                            });
                        }); });
                        return [2 /*return*/];
                }
            });
        });
    }
    var $, error_1, host, postId;
    var _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                $ = FX.qs;
                _b.label = 1;
            case 1:
                _b.trys.push([1, 3, , 4]);
                return [4 /*yield*/, FX.loadUser()];
            case 2:
                _b.sent();
                return [3 /*break*/, 4];
            case 3:
                error_1 = _b.sent();
                host = $('#post-detail');
                if (host)
                    FXStates.fail(host, error_1, { retry: function () { return location.reload(); }, title: 'Your post session could not be refreshed' });
                return [2 /*return*/];
            case 4:
                postId = new URLSearchParams(location.search).get('id');
                if (!FX.client) {
                    FXStates.render($('#post-detail'), 'configuration');
                    return [2 /*return*/];
                }
                if (!postId) {
                    FXStates.render($('#post-detail'), 'unavailable', { title: 'No post selected', message: 'Open a post from the Frnxup feed to view it and join the discussion.' });
                    return [2 /*return*/];
                }
                return [4 /*yield*/, loadPost()];
            case 5:
                _b.sent();
                if (new URLSearchParams(location.search).get('comments') === '1' &&
                    ((_a = $('#post-detail')) === null || _a === void 0 ? void 0 : _a.dataset.fxHasContent) === 'true' && window.FrnxupComments) {
                    window.FrnxupComments.openModal({ type: 'post', contextId: postId, title: 'Comments' });
                }
                return [2 /*return*/];
        }
    });
}); });
