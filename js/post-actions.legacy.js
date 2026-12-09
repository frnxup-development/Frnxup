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
(function () {
    var closeMenus = function () { return document.querySelectorAll('.post-menu').forEach(function (menu) { return menu.remove(); }); };
    var sharePost = function (postId) { return __awaiter(void 0, void 0, void 0, function () {
        var target, url, completed, error_1, field, copied, error;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    target = new URL('/Posts/view.html', location.origin);
                    target.searchParams.set('id', postId);
                    url = target.toString();
                    completed = false;
                    if (!navigator.share) return [3 /*break*/, 4];
                    _c.label = 1;
                case 1:
                    _c.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, navigator.share({ title: 'Frnxup post', text: 'See this post on Frnxup', url: url })];
                case 2:
                    _c.sent();
                    completed = true;
                    return [3 /*break*/, 4];
                case 3:
                    error_1 = _c.sent();
                    if ((error_1 === null || error_1 === void 0 ? void 0 : error_1.name) === 'AbortError')
                        return [2 /*return*/];
                    return [3 /*break*/, 4];
                case 4:
                    if (!!completed) return [3 /*break*/, 8];
                    if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 6];
                    return [4 /*yield*/, navigator.clipboard.writeText(url)];
                case 5:
                    _c.sent();
                    return [3 /*break*/, 7];
                case 6:
                    field = document.createElement('textarea');
                    field.value = url;
                    field.style.position = 'fixed';
                    field.style.opacity = '0';
                    document.body.append(field);
                    field.select();
                    copied = document.execCommand('copy');
                    field.remove();
                    if (!copied)
                        throw new Error('Copy is unavailable in this browser.');
                    _c.label = 7;
                case 7:
                    FX.toast('Post link copied.');
                    _c.label = 8;
                case 8: return [4 /*yield*/, FX.client.from('post_share_events').insert({ post_id: postId, user_id: FX.user.id })];
                case 9:
                    error = (_c.sent()).error;
                    if (error)
                        throw error;
                    return [4 /*yield*/, ((_b = window.FXPostReactions) === null || _b === void 0 ? void 0 : _b.refreshCard(postId))];
                case 10:
                    _c.sent();
                    return [2 /*return*/];
            }
        });
    }); };
    var menuMarkup = function (own, commentsEnabled) {
        if (commentsEnabled === void 0) { commentsEnabled = true; }
        return "\n    <div class=\"post-menu\" role=\"menu\">\n      ".concat(own ? "<button type=\"button\" role=\"menuitem\" data-post-action=\"toggle-comments\" data-comments-enabled=\"".concat(commentsEnabled ? '1' : '0', "\">").concat(commentsEnabled ? '◌ <span>Turn off comments</span>' : '◉ <span>Turn on comments</span>', "</button><button type=\"button\" role=\"menuitem\" data-post-action=\"delete\" class=\"menu-danger\">\u2672 <span>Delete</span></button><button type=\"button\" role=\"menuitem\" data-post-action=\"edit\">\u270E <span>Edit</span></button>") : '', "\n      <button type=\"button\" role=\"menuitem\" data-post-action=\"save\">\u25A3 <span>Save</span></button>\n      <button type=\"button\" role=\"menuitem\" data-post-action=\"share\">\u2197 <span>Share</span></button>\n      <button type=\"button\" role=\"menuitem\" data-post-action=\"repost\">\u27F3 <span>Repost</span></button>\n      ").concat(own ? '' : '<button type="button" role="menuitem" data-post-action="report">⚑ <span>Report</span></button>', "\n    </div>");
    };
    document.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var opener, postCard, current, postId, postOwner, ownerId, commentsEnabled, _a, data, error, action, menu, card, trigger, postId, commentsEnabled, nextEnabled, _b, data, error, commentButton, countNode, error, _c, post, readError, body, error, error, _d, original, readError, originalId, error, reason, error, error_2;
        var _e, _f;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    opener = event.target.closest('[data-post-menu]');
                    if (!opener) return [3 /*break*/, 3];
                    event.preventDefault();
                    event.stopPropagation();
                    postCard = opener.closest('[data-post]') || document.querySelector('#post-detail .post-card');
                    if (!postCard || !FX.user)
                        return [2 /*return*/];
                    current = postCard.querySelector('.post-menu');
                    closeMenus();
                    if (current)
                        return [2 /*return*/];
                    postId = opener.dataset.postMenu;
                    postOwner = postCard.dataset.owner || ((_e = postCard.querySelector('[data-post-owner]')) === null || _e === void 0 ? void 0 : _e.dataset.postOwner);
                    ownerId = postOwner;
                    commentsEnabled = postCard.dataset.commentsEnabled === '0' ? false : true;
                    if (!(!ownerId || postCard.dataset.commentsEnabled == null)) return [3 /*break*/, 2];
                    return [4 /*yield*/, FX.client.from('posts').select('user_id,comments_enabled').eq('id', postId).maybeSingle()];
                case 1:
                    _a = _g.sent(), data = _a.data, error = _a.error;
                    if (error) {
                        FX.toast(error.message || 'Post options could not be loaded.');
                        return [2 /*return*/];
                    }
                    ownerId = ownerId || (data === null || data === void 0 ? void 0 : data.user_id);
                    commentsEnabled = (data === null || data === void 0 ? void 0 : data.comments_enabled) !== false;
                    _g.label = 2;
                case 2:
                    postCard.insertAdjacentHTML('beforeend', menuMarkup(ownerId === FX.user.id, commentsEnabled));
                    return [2 /*return*/];
                case 3:
                    action = event.target.closest('[data-post-action]');
                    if (!action) return [3 /*break*/, 27];
                    event.preventDefault();
                    menu = action.closest('.post-menu');
                    card = action.closest('[data-post]') || document.querySelector('#post-detail .post-card');
                    trigger = card === null || card === void 0 ? void 0 : card.querySelector('[data-post-menu]');
                    postId = (trigger === null || trigger === void 0 ? void 0 : trigger.dataset.postMenu) || new URLSearchParams(location.search).get('id');
                    if (!postId || !FX.user)
                        return [2 /*return*/];
                    closeMenus();
                    _g.label = 4;
                case 4:
                    _g.trys.push([4, 25, , 26]);
                    if (!(action.dataset.postAction === 'toggle-comments')) return [3 /*break*/, 6];
                    commentsEnabled = action.dataset.commentsEnabled !== '0';
                    nextEnabled = !commentsEnabled;
                    return [4 /*yield*/, FX.client.from('posts')
                            .update({ comments_enabled: nextEnabled })
                            .eq('id', postId)
                            .eq('user_id', FX.user.id)
                            .select('id,comments_enabled')
                            .maybeSingle()];
                case 5:
                    _b = _g.sent(), data = _b.data, error = _b.error;
                    if (error)
                        throw error;
                    if (!data)
                        throw new Error('Only the post owner can change this post’s comment settings.');
                    if (card) {
                        card.dataset.commentsEnabled = nextEnabled ? '1' : '0';
                        commentButton = card.querySelector('.fx-post-action-comment, [data-comment]');
                        if (commentButton) {
                            countNode = commentButton.querySelector('[data-fx-action-count="comment"], b');
                            if (!nextEnabled) {
                                if (countNode && !commentButton.dataset.previousCommentCount)
                                    commentButton.dataset.previousCommentCount = countNode.textContent;
                                if (countNode)
                                    countNode.textContent = 'Off';
                                commentButton.disabled = true;
                                commentButton.classList.add('is-disabled');
                                commentButton.removeAttribute('data-comment');
                                commentButton.setAttribute('aria-disabled', 'true');
                                commentButton.setAttribute('aria-label', 'Comments are turned off');
                                commentButton.title = 'Comments are off';
                            }
                            else {
                                if (countNode)
                                    countNode.textContent = commentButton.dataset.previousCommentCount || '0';
                                delete commentButton.dataset.previousCommentCount;
                                commentButton.disabled = false;
                                commentButton.classList.remove('is-disabled');
                                commentButton.dataset.comment = postId;
                                commentButton.setAttribute('aria-disabled', 'false');
                                commentButton.setAttribute('aria-label', 'Comments');
                                commentButton.title = 'Comments';
                            }
                        }
                    }
                    FX.toast(nextEnabled ? 'Comments are now enabled on this post.' : 'Comments have been turned off for this post.');
                    _g.label = 6;
                case 6:
                    if (!(action.dataset.postAction === 'delete')) return [3 /*break*/, 9];
                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Delete this post permanently?')];
                case 7:
                    if (!(_g.sent()))
                        return [2 /*return*/];
                    return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId).eq('user_id', FX.user.id)];
                case 8:
                    error = (_g.sent()).error;
                    if (error)
                        throw error;
                    FX.toast('Post deleted.');
                    if (location.pathname.includes('/Posts/view.html'))
                        location.href = '/index.html';
                    else
                        card === null || card === void 0 ? void 0 : card.remove();
                    _g.label = 9;
                case 9:
                    if (!(action.dataset.postAction === 'edit')) return [3 /*break*/, 13];
                    return [4 /*yield*/, FX.client.from('posts').select('body').eq('id', postId).eq('user_id', FX.user.id).maybeSingle()];
                case 10:
                    _c = _g.sent(), post = _c.data, readError = _c.error;
                    if (readError)
                        throw readError;
                    if (!post)
                        throw new Error('You can only edit your own post.');
                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Edit your post', post.body || '')];
                case 11:
                    body = _g.sent();
                    if (body === null)
                        return [2 /*return*/];
                    return [4 /*yield*/, FX.client.from('posts').update({ body: body.trim(), updated_at: new Date().toISOString() }).eq('id', postId).eq('user_id', FX.user.id)];
                case 12:
                    error = (_g.sent()).error;
                    if (error)
                        throw error;
                    FX.toast('Post updated.');
                    location.reload();
                    _g.label = 13;
                case 13:
                    if (!(action.dataset.postAction === 'save')) return [3 /*break*/, 16];
                    return [4 /*yield*/, FX.client.from('bookmarks').insert({ user_id: FX.user.id, post_id: postId })];
                case 14:
                    error = (_g.sent()).error;
                    if (error && error.code !== '23505')
                        throw error;
                    FX.toast((error === null || error === void 0 ? void 0 : error.code) === '23505' ? 'This post is already saved.' : 'Post saved.');
                    return [4 /*yield*/, ((_f = window.FXPostReactions) === null || _f === void 0 ? void 0 : _f.refreshCard(postId))];
                case 15:
                    _g.sent();
                    _g.label = 16;
                case 16:
                    if (!(action.dataset.postAction === 'share')) return [3 /*break*/, 18];
                    return [4 /*yield*/, sharePost(postId)];
                case 17:
                    _g.sent();
                    _g.label = 18;
                case 18:
                    if (!(action.dataset.postAction === 'repost')) return [3 /*break*/, 21];
                    return [4 /*yield*/, FX.client.from('posts')
                            .select('id,user_id,body,media_path,media_type,visibility,location_label,status,repost_of')
                            .eq('id', postId).eq('status', 'published').maybeSingle()];
                case 19:
                    _d = _g.sent(), original = _d.data, readError = _d.error;
                    if (readError)
                        throw readError;
                    if (!original)
                        throw new Error('This post is no longer available to repost.');
                    originalId = original.repost_of || original.id;
                    return [4 /*yield*/, FX.client.from('posts').insert({
                            user_id: FX.user.id,
                            body: original.body || 'Reposted a post',
                            media_path: original.media_path,
                            media_type: original.media_type,
                            visibility: original.visibility === 'only_me' ? 'friends' : original.visibility,
                            location_label: original.location_label,
                            repost_of: originalId
                        })];
                case 20:
                    error = (_g.sent()).error;
                    if (error)
                        throw error;
                    FX.toast('Post reposted to your feed.');
                    if (location.pathname.endsWith('/index.html') || location.pathname === '/')
                        location.reload();
                    _g.label = 21;
                case 21:
                    if (!(action.dataset.postAction === 'report')) return [3 /*break*/, 24];
                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Why are you reporting this post?')];
                case 22:
                    reason = _g.sent();
                    if (!(reason === null || reason === void 0 ? void 0 : reason.trim()))
                        return [2 /*return*/];
                    return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'post', target_id: postId, reason: reason.trim() })];
                case 23:
                    error = (_g.sent()).error;
                    if (error)
                        throw error;
                    FX.toast('Report sent to the moderation team.');
                    _g.label = 24;
                case 24: return [3 /*break*/, 26];
                case 25:
                    error_2 = _g.sent();
                    FX.toast(error_2.message || 'That action could not be completed.');
                    return [3 /*break*/, 26];
                case 26: return [2 /*return*/];
                case 27:
                    if (!event.target.closest('.post-menu'))
                        closeMenus();
                    return [2 /*return*/];
            }
        });
    }); });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape')
            closeMenus();
    });
})();
