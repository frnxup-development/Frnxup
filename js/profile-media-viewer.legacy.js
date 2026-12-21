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
/* Full-size Frnxup profile/cover photo viewer with feed-style likes, comment threads, sharing and bookmarks. */
(function () {
    'use strict';
    if (window.FXProfileMedia)
        return;
    var state = { profile: null, media: {}, current: null, viewer: null, channel: null, canSeePresence: false, replyTo: null };
    var $ = function (selector, root) { return (root || document).querySelector(selector); };
    var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); };
    var toast = function (message) { if (window.FX && FX.toast)
        FX.toast(message); };
    function getKindLabel(kind) {
        return kind === 'cover' ? 'Cover photo' : kind === 'avatar_secondary' ? 'Second profile photo' : 'Profile photo';
    }
    function ensureViewer() {
        if (state.viewer)
            return state.viewer;
        var shell = document.createElement('div');
        shell.className = 'fx-profile-photo-viewer';
        shell.id = 'fx-profile-photo-viewer';
        shell.setAttribute('aria-hidden', 'true');
        shell.innerHTML = '<div class="fx-profile-photo-dialog" role="dialog" aria-modal="true" aria-label="Profile photo viewer">' +
            '<header class="fx-profile-photo-header"><div class="fx-photo-owner-avatar" id="fx-photo-owner-avatar">F</div><div class="fx-photo-owner-copy"><strong id="fx-photo-owner"></strong><small id="fx-photo-kind"></small></div><button type="button" data-fx-photo-close aria-label="Close photo viewer">×</button></header>' +
            '<div class="fx-profile-photo-stage"><img id="fx-photo-full" alt="Full profile media"><div class="fx-photo-stage-label" id="fx-photo-stage-label"></div></div>' +
            '<div class="fx-profile-photo-actions" role="group" aria-label="Photo actions">' +
            '<button type="button" data-fx-photo-action="like" aria-pressed="false"><span class="fx-photo-action-icon">♥</span><span>Like</span><b id="fx-photo-like-count">0</b></button>' +
            '<button type="button" data-fx-photo-action="comments"><span class="fx-photo-action-icon">▤</span><span>Comment</span><b id="fx-photo-comment-count-short">0</b></button>' +
            '<button type="button" data-fx-photo-action="share"><span class="fx-photo-action-icon">↗</span><span>Share</span><b id="fx-photo-share-count">0</b></button>' +
            '<button type="button" data-fx-photo-action="save" aria-pressed="false"><span class="fx-photo-action-icon">🔖</span><span>Save</span></button>' +
            '</div>' +
            '<section class="fx-profile-photo-comments"><div class="fx-photo-comments-head"><strong>Comments</strong><small id="fx-photo-comment-count">0 comments</small></div>' +
            '<div class="fx-photo-comment-list" id="fx-photo-comment-list"></div>' +
            '<div class="fx-photo-reply-context" id="fx-photo-reply-context" hidden><span id="fx-photo-reply-label"></span><button type="button" data-fx-photo-cancel-reply aria-label="Cancel reply">×</button></div>' +
            '<form class="fx-photo-comment-form" id="fx-photo-comment-form"><div class="fx-photo-current-avatar" id="fx-photo-current-avatar">F</div><input type="text" id="fx-photo-comment-input" maxlength="2000" placeholder="Write a comment…" aria-label="Write a comment"><button type="submit" aria-label="Post comment">➤</button></form>' +
            '<p class="fx-photo-comment-note" id="fx-photo-comment-note" aria-live="polite"></p></section>' +
            '</div>';
        document.body.appendChild(shell);
        state.viewer = shell;
        shell.addEventListener('click', function (event) {
            if (event.target === shell || event.target.closest('[data-fx-photo-close]'))
                closeViewer();
            var action = event.target.closest('[data-fx-photo-action]');
            if (action)
                runAction(action.getAttribute('data-fx-photo-action'));
            var commentAction = event.target.closest('[data-fx-photo-comment-action]');
            if (commentAction)
                runCommentAction(commentAction.getAttribute('data-fx-photo-comment-action'), commentAction.getAttribute('data-comment-id'));
            var cancelReply = event.target.closest('[data-fx-photo-cancel-reply]');
            if (cancelReply)
                clearReplyContext();
        });
        $('#fx-photo-comment-form', shell).addEventListener('submit', submitComment);
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && state.viewer && state.viewer.classList.contains('is-open'))
                closeViewer();
        });
        return shell;
    }
    function getCurrentMedia() {
        if (!state.profile || !state.current)
            return null;
        return { profileId: state.profile.id, kind: state.current.kind, path: state.current.path, url: state.current.url };
    }
    function closeViewer() {
        if (!state.viewer)
            return;
        state.viewer.classList.remove('is-open');
        state.viewer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('fx-profile-photo-open');
        state.current = null;
        state.replyTo = null;
    }
    function setActionAvailability() {
        var signedIn = !!(window.FX && FX.user);
        var like = $('[data-fx-photo-action="like"]', state.viewer);
        var save = $('[data-fx-photo-action="save"]', state.viewer);
        var comment = $('#fx-photo-comment-input', state.viewer);
        var send = $('#fx-photo-comment-form button', state.viewer);
        if (like)
            like.disabled = !signedIn;
        if (save)
            save.disabled = !signedIn;
        if (comment)
            comment.disabled = !signedIn;
        if (send)
            send.disabled = !signedIn;
        $('#fx-photo-comment-note', state.viewer).textContent = signedIn ? '' : 'Sign in to like, save or comment on this photo.';
        if (signedIn && FX.profile) {
            var currentName = FX.profile.display_name || FX.profile.username || 'F';
            $('#fx-photo-current-avatar', state.viewer).textContent = currentName.charAt(0).toUpperCase();
            var avatar = FX.profile.avatar_path;
            if (avatar)
                FX.mediaUrl(avatar).then(function (url) {
                    if (url)
                        $('#fx-photo-current-avatar', state.viewer).innerHTML = '<img src="' + esc(url) + '" alt="Your profile photo">';
                });
        }
    }
    function openViewer(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var item, shell;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        item = state.media[kind];
                        if (!item || !item.path || !item.url)
                            return [2 /*return*/];
                        shell = ensureViewer();
                        state.current = { kind: kind, path: item.path, url: item.url };
                        $('#fx-photo-owner', shell).textContent = state.profile.display_name || state.profile.username || 'Frnxup member';
                        $('#fx-photo-owner-avatar', shell).textContent = (state.profile.display_name || state.profile.username || 'F').charAt(0).toUpperCase();
                        if (state.profile.avatar_path)
                            FX.mediaUrl(state.profile.avatar_path).then(function (url) { if (url)
                                $('#fx-photo-owner-avatar', shell).innerHTML = '<img src="' + esc(url) + '" alt="">'; });
                        state.replyTo = null;
                        clearReplyContext();
                        $('#fx-photo-kind', shell).textContent = getKindLabel(kind);
                        $('#fx-photo-stage-label', shell).textContent = getKindLabel(kind);
                        $('#fx-photo-full', shell).src = item.url;
                        $('#fx-photo-full', shell).alt = getKindLabel(kind) + ' of ' + (state.profile.display_name || state.profile.username || 'Frnxup member');
                        shell.classList.add('is-open');
                        shell.setAttribute('aria-hidden', 'false');
                        document.body.classList.add('fx-profile-photo-open');
                        setActionAvailability();
                        return [4 /*yield*/, refreshInteractions()];
                    case 1:
                        _a.sent();
                        window.setTimeout(function () { var close = $('[data-fx-photo-close]', shell); if (close)
                            close.focus(); }, 20);
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshInteractions() {
        return __awaiter(this, void 0, void 0, function () {
            var current, likeResult, likes, liked, saved, mine, savedResult, summaryResult, summary, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        current = getCurrentMedia();
                        if (!current || !window.FX || !FX.client)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').select('user_id', { count: 'exact', head: true }).eq('profile_id', current.profileId).eq('media_kind', current.kind)];
                    case 2:
                        likeResult = _a.sent();
                        if (likeResult.error)
                            throw likeResult.error;
                        likes = likeResult.count || 0;
                        liked = false;
                        saved = false;
                        if (!FX.user) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle()];
                    case 3:
                        mine = _a.sent();
                        if (!mine.error)
                            liked = !!mine.data;
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_saves').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle()];
                    case 4:
                        savedResult = _a.sent();
                        if (!savedResult.error)
                            saved = !!savedResult.data;
                        _a.label = 5;
                    case 5: return [4 /*yield*/, FX.client.rpc('frnxup_profile_media_summary', { p_profile_id: current.profileId, p_media_kind: current.kind })];
                    case 6:
                        summaryResult = _a.sent();
                        if (summaryResult.error)
                            throw summaryResult.error;
                        summary = summaryResult.data && summaryResult.data[0] ? summaryResult.data[0] : {};
                        $('#fx-photo-like-count', state.viewer).textContent = String(summary.likes_count == null ? likes : summary.likes_count);
                        $('#fx-photo-share-count', state.viewer).textContent = String(summary.shares_count || 0);
                        $('[data-fx-photo-action="like"]', state.viewer).classList.toggle('is-liked', liked);
                        $('[data-fx-photo-action="like"]', state.viewer).setAttribute('aria-pressed', liked ? 'true' : 'false');
                        $('[data-fx-photo-action="save"]', state.viewer).classList.toggle('is-saved', saved);
                        $('[data-fx-photo-action="save"]', state.viewer).setAttribute('aria-pressed', saved ? 'true' : 'false');
                        $('[data-fx-photo-action="save"] span:nth-child(2)', state.viewer).textContent = saved ? 'Saved' : 'Save';
                        return [3 /*break*/, 8];
                    case 7:
                        error_1 = _a.sent();
                        $('#fx-photo-like-count', state.viewer).textContent = '—';
                        $('#fx-photo-comment-note', state.viewer).textContent = 'Photo interactions are not ready yet. Apply the Frnxup profile-media interaction migration.';
                        return [3 /*break*/, 8];
                    case 8: return [4 /*yield*/, loadComments(current)];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function relativeTime(value) {
        if (FX.relative)
            return FX.relative(value);
        var date = new Date(value), seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
        if (!isFinite(seconds))
            return '';
        if (seconds < 60)
            return 'Just now';
        if (seconds < 3600)
            return Math.floor(seconds / 60) + 'm';
        if (seconds < 86400)
            return Math.floor(seconds / 3600) + 'h';
        return Math.floor(seconds / 86400) + 'd';
    }
    function loadComments(current) {
        return __awaiter(this, void 0, void 0, function () {
            function renderRow(row, depth) {
                var member = members[row.user_id] || {};
                var name = member.display_name || member.username || 'Frnxup member';
                var avatar = avatarUrls[row.user_id] ? '<img src="' + esc(avatarUrls[row.user_id]) + '" alt="">' : esc(name.charAt(0).toUpperCase());
                var liked = !!likedByMe[row.id];
                var nested = (children[row.id] || []).map(function (child) { return renderRow(child, Math.min(depth + 1, 2)); }).join('');
                return '<article class="fx-photo-comment' + (depth ? ' is-reply' : '') + '" data-photo-comment="' + esc(row.id) + '">' +
                    '<div class="fx-photo-comment-row"><div class="fx-photo-comment-avatar">' + avatar + '</div><div class="fx-photo-comment-content">' +
                    '<div class="fx-photo-comment-bubble"><b>' + esc(name) + '</b><p>' + esc(row.body) + '</p></div>' +
                    '<div class="fx-photo-comment-meta"><time>' + esc(relativeTime(row.created_at)) + '</time><button type="button" data-fx-photo-comment-action="like" data-comment-id="' + esc(row.id) + '" class="' + (liked ? 'is-liked' : '') + '" aria-pressed="' + (liked ? 'true' : 'false') + '">Like <b>' + String(likeCounts[row.id] || 0) + '</b></button><button type="button" data-fx-photo-comment-action="reply" data-comment-id="' + esc(row.id) + '">Reply</button></div>' +
                    '</div></div>' + (nested ? '<div class="fx-photo-comment-replies">' + nested + '</div>' : '') + '</article>';
            }
            var host, result, rows, count, ids, commentIds, members, membersResult, avatarUrls, likesResult, likeCounts, likedByMe, children, rowMap, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        host = $('#fx-photo-comment-list', state.viewer);
                        host.innerHTML = '<p class="fx-photo-comment-empty">Loading comments…</p>';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comments').select('id,user_id,body,created_at,parent_id', { count: 'exact' }).eq('profile_id', current.profileId).eq('media_kind', current.kind).order('created_at', { ascending: true }).limit(120)];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        rows = result.data || [];
                        count = result.count == null ? rows.length : result.count;
                        $('#fx-photo-comment-count', state.viewer).textContent = count + (count === 1 ? ' comment' : ' comments');
                        $('#fx-photo-comment-count-short', state.viewer).textContent = String(count);
                        if (!rows.length) {
                            host.innerHTML = '<p class="fx-photo-comment-empty">No comments yet. Start the conversation.</p>';
                            return [2 /*return*/];
                        }
                        ids = [], commentIds = [];
                        rows.forEach(function (row) { if (ids.indexOf(row.user_id) < 0)
                            ids.push(row.user_id); commentIds.push(row.id); });
                        members = {};
                        if (!ids.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,display_name,username,avatar_path').in('id', ids)];
                    case 3:
                        membersResult = _a.sent();
                        if (!membersResult.error)
                            (membersResult.data || []).forEach(function (member) { members[member.id] = member; });
                        _a.label = 4;
                    case 4:
                        avatarUrls = {};
                        return [4 /*yield*/, Promise.all(Object.keys(members).map(function (id) {
                                return __awaiter(this, void 0, void 0, function () {
                                    var _a, _b;
                                    return __generator(this, function (_c) {
                                        switch (_c.label) {
                                            case 0:
                                                if (!members[id].avatar_path) return [3 /*break*/, 2];
                                                _a = avatarUrls;
                                                _b = id;
                                                return [4 /*yield*/, FX.mediaUrl(members[id].avatar_path)];
                                            case 1:
                                                _a[_b] = _c.sent();
                                                _c.label = 2;
                                            case 2: return [2 /*return*/];
                                        }
                                    });
                                });
                            }))];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comment_likes').select('comment_id,user_id').in('comment_id', commentIds)];
                    case 6:
                        likesResult = _a.sent();
                        if (likesResult.error)
                            throw likesResult.error;
                        likeCounts = {}, likedByMe = {};
                        (likesResult.data || []).forEach(function (item) {
                            likeCounts[item.comment_id] = (likeCounts[item.comment_id] || 0) + 1;
                            if (FX.user && item.user_id === FX.user.id)
                                likedByMe[item.comment_id] = true;
                        });
                        children = {};
                        rows.forEach(function (row) { if (row.parent_id)
                            (children[row.parent_id] = children[row.parent_id] || []).push(row); });
                        rowMap = {};
                        rows.forEach(function (row) { rowMap[row.id] = row; });
                        host.innerHTML = rows.filter(function (row) { return !row.parent_id; }).reverse().map(function (row) { return renderRow(row, 0); }).join('');
                        return [3 /*break*/, 8];
                    case 7:
                        error_2 = _a.sent();
                        host.innerHTML = '<p class="fx-photo-comment-empty">Comments are unavailable. Apply the Frnxup profile-media interaction migration and try again.</p>';
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function clearReplyContext() {
        state.replyTo = null;
        if (!state.viewer)
            return;
        $('#fx-photo-reply-context', state.viewer).hidden = true;
        $('#fx-photo-comment-input', state.viewer).placeholder = 'Write a comment…';
    }
    function runCommentAction(action, commentId) {
        return __awaiter(this, void 0, void 0, function () {
            var article, nameNode, button, own, result, _a, error_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!FX.user) {
                            toast('Please sign in to interact with comments.');
                            return [2 /*return*/];
                        }
                        if (!commentId)
                            return [2 /*return*/];
                        if (action === 'reply') {
                            state.replyTo = commentId;
                            article = $('[data-photo-comment="' + CSS.escape(commentId) + '"]', state.viewer);
                            nameNode = article && $('.fx-photo-comment-bubble b', article);
                            $('#fx-photo-reply-label', state.viewer).textContent = 'Replying to ' + (nameNode ? nameNode.textContent : 'comment');
                            $('#fx-photo-reply-context', state.viewer).hidden = false;
                            $('#fx-photo-comment-input', state.viewer).placeholder = 'Write a reply…';
                            $('#fx-photo-comment-input', state.viewer).focus();
                            return [2 /*return*/];
                        }
                        if (!(action === 'like')) return [3 /*break*/, 10];
                        button = $('[data-fx-photo-comment-action="like"][data-comment-id="' + CSS.escape(commentId) + '"]', state.viewer);
                        if (button)
                            button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 8, 9, 10]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comment_likes').select('comment_id').eq('comment_id', commentId).eq('user_id', FX.user.id).maybeSingle()];
                    case 2:
                        own = _b.sent();
                        if (own.error)
                            throw own.error;
                        if (!own.data) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comment_likes').delete().eq('comment_id', commentId).eq('user_id', FX.user.id)];
                    case 3:
                        _a = _b.sent();
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, FX.client.from('frnxup_profile_media_comment_likes').insert({ comment_id: commentId, user_id: FX.user.id })];
                    case 5:
                        _a = _b.sent();
                        _b.label = 6;
                    case 6:
                        result = _a;
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, loadComments(getCurrentMedia())];
                    case 7:
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 8:
                        error_3 = _b.sent();
                        toast(error_3.message || 'The comment reaction could not be saved.');
                        return [3 /*break*/, 10];
                    case 9:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function submitComment(event) {
        return __awaiter(this, void 0, void 0, function () {
            var current, input, body, submit, result, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        current = getCurrentMedia();
                        input = $('#fx-photo-comment-input', state.viewer);
                        body = String(input.value || '').trim();
                        if (!current || !body)
                            return [2 /*return*/];
                        if (!FX.user) {
                            toast('Please sign in to comment.');
                            return [2 /*return*/];
                        }
                        submit = $('#fx-photo-comment-form button', state.viewer);
                        submit.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comments').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id, body: body, parent_id: state.replyTo || null })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        input.value = '';
                        clearReplyContext();
                        $('#fx-photo-comment-note', state.viewer).textContent = 'Comment added.';
                        return [4 /*yield*/, loadComments(current)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_4 = _a.sent();
                        $('#fx-photo-comment-note', state.viewer).textContent = error_4.message || 'Your comment could not be saved. Apply the Frnxup profile-media interaction migration.';
                        return [3 /*break*/, 6];
                    case 5:
                        submit.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function logMediaShare(current) {
        return __awaiter(this, void 0, void 0, function () {
            var result, summary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!FX.user)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_shares').upsert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id }, { onConflict: 'profile_id,media_kind,user_id', ignoreDuplicates: true })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, FX.client.rpc('frnxup_profile_media_summary', { p_profile_id: current.profileId, p_media_kind: current.kind })];
                    case 2:
                        summary = _a.sent();
                        if (!summary.error && summary.data && summary.data[0])
                            $('#fx-photo-share-count', state.viewer).textContent = String(summary.data[0].shares_count || 0);
                        return [2 /*return*/];
                }
            });
        });
    }
    function runAction(action) {
        return __awaiter(this, void 0, void 0, function () {
            var current, button, currentLike, result, _a, error_5, saveButton, currentSave, savedResult, _b, isSaved, error_6, profileUrl, profileUrlText, shareData, shared, error_7, error_8, field, error_9;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        current = getCurrentMedia();
                        if (!current)
                            return [2 /*return*/];
                        if (action === 'comments') {
                            $('#fx-photo-comment-input', state.viewer).focus();
                            return [2 /*return*/];
                        }
                        if (!(action === 'like')) return [3 /*break*/, 11];
                        if (!FX.user) {
                            toast('Please sign in to like this photo.');
                            return [2 /*return*/];
                        }
                        button = $('[data-fx-photo-action="like"]', state.viewer);
                        button.disabled = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 8, 9, 10]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle()];
                    case 2:
                        currentLike = _c.sent();
                        if (currentLike.error)
                            throw currentLike.error;
                        if (!currentLike.data) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').delete().eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id)];
                    case 3:
                        _a = _c.sent();
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id })];
                    case 5:
                        _a = _c.sent();
                        _c.label = 6;
                    case 6:
                        result = _a;
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, refreshInteractions()];
                    case 7:
                        _c.sent();
                        return [3 /*break*/, 10];
                    case 8:
                        error_5 = _c.sent();
                        toast(error_5.message || 'The reaction could not be saved.');
                        return [3 /*break*/, 10];
                    case 9:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                    case 11:
                        if (!(action === 'save')) return [3 /*break*/, 21];
                        if (!FX.user) {
                            toast('Please sign in to save this photo.');
                            return [2 /*return*/];
                        }
                        saveButton = $('[data-fx-photo-action="save"]', state.viewer);
                        saveButton.disabled = true;
                        _c.label = 12;
                    case 12:
                        _c.trys.push([12, 18, 19, 20]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_saves').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle()];
                    case 13:
                        currentSave = _c.sent();
                        if (currentSave.error)
                            throw currentSave.error;
                        if (!currentSave.data) return [3 /*break*/, 15];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_saves').delete().eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id)];
                    case 14:
                        _b = _c.sent();
                        return [3 /*break*/, 17];
                    case 15: return [4 /*yield*/, FX.client.from('frnxup_profile_media_saves').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id })];
                    case 16:
                        _b = _c.sent();
                        _c.label = 17;
                    case 17:
                        savedResult = _b;
                        if (savedResult.error)
                            throw savedResult.error;
                        isSaved = !currentSave.data;
                        saveButton.classList.toggle('is-saved', isSaved);
                        saveButton.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
                        $('span:nth-child(2)', saveButton).textContent = isSaved ? 'Saved' : 'Save';
                        toast(isSaved ? 'Photo saved.' : 'Photo removed from your saved items.');
                        return [3 /*break*/, 20];
                    case 18:
                        error_6 = _c.sent();
                        toast(error_6.message || 'This photo could not be saved.');
                        return [3 /*break*/, 20];
                    case 19:
                        saveButton.disabled = false;
                        return [7 /*endfinally*/];
                    case 20: return [2 /*return*/];
                    case 21:
                        if (!(action === 'share')) return [3 /*break*/, 36];
                        profileUrl = new URL('/Dashboard/profile.html?id=' + encodeURIComponent(current.profileId), location.origin);
                        profileUrl.searchParams.set('media', current.kind);
                        profileUrlText = profileUrl.toString();
                        shareData = { title: getKindLabel(current.kind) + ' · Frnxup', text: 'View this photo on Frnxup.', url: profileUrlText };
                        shared = false;
                        if (!navigator.share) return [3 /*break*/, 26];
                        _c.label = 22;
                    case 22:
                        _c.trys.push([22, 24, , 25]);
                        return [4 /*yield*/, navigator.share(shareData)];
                    case 23:
                        _c.sent();
                        shared = true;
                        return [3 /*break*/, 25];
                    case 24:
                        error_7 = _c.sent();
                        if (error_7.name !== 'AbortError')
                            toast('Sharing is unavailable on this device.');
                        return [3 /*break*/, 25];
                    case 25: return [3 /*break*/, 32];
                    case 26:
                        if (!(navigator.clipboard && navigator.clipboard.writeText)) return [3 /*break*/, 31];
                        _c.label = 27;
                    case 27:
                        _c.trys.push([27, 29, , 30]);
                        return [4 /*yield*/, navigator.clipboard.writeText(profileUrlText)];
                    case 28:
                        _c.sent();
                        shared = true;
                        toast('Photo link copied.');
                        return [3 /*break*/, 30];
                    case 29:
                        error_8 = _c.sent();
                        toast('Could not copy the photo link.');
                        return [3 /*break*/, 30];
                    case 30: return [3 /*break*/, 32];
                    case 31:
                        field = document.createElement('textarea');
                        field.value = profileUrlText;
                        field.style.position = 'fixed';
                        field.style.opacity = '0';
                        document.body.appendChild(field);
                        field.select();
                        shared = document.execCommand('copy');
                        field.remove();
                        if (shared)
                            toast('Photo link copied.');
                        else
                            toast('Sharing is unavailable in this browser.');
                        _c.label = 32;
                    case 32:
                        if (!(shared && FX.user)) return [3 /*break*/, 36];
                        _c.label = 33;
                    case 33:
                        _c.trys.push([33, 35, , 36]);
                        return [4 /*yield*/, logMediaShare(current)];
                    case 34:
                        _c.sent();
                        return [3 /*break*/, 36];
                    case 35:
                        error_9 = _c.sent();
                        return [3 /*break*/, 36];
                    case 36: return [2 /*return*/];
                }
            });
        });
    }
    function addSecondarySlot(primary, path, name, mode) {
        if (!primary || !path)
            return null;
        var parent = primary.parentNode;
        var secondary = $('#fx-secondary-profile-avatar', parent);
        if (!secondary) {
            secondary = document.createElement('button');
            secondary.type = 'button';
            secondary.id = 'fx-secondary-profile-avatar';
            secondary.className = mode === 'dashboard' ? 'avatar fx-avatar-secondary' : 'avatar lg fx-public-avatar-secondary';
            secondary.setAttribute('data-fx-profile-media', 'avatar_secondary');
            secondary.setAttribute('aria-label', 'Open second profile photo');
            if (mode === 'dashboard')
                parent.insertBefore(secondary, primary.nextSibling);
            else {
                var wrap = primary.parentNode;
                if (!wrap.classList.contains('fx-public-avatar-pair')) {
                    var pair = document.createElement('div');
                    pair.className = 'fx-public-avatar-pair';
                    wrap.insertBefore(pair, primary);
                    pair.appendChild(primary);
                    wrap = pair;
                }
                wrap.appendChild(secondary);
            }
        }
        secondary.innerHTML = '';
        return FX.mediaUrl(path).then(function (url) {
            if (url)
                secondary.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(name || 'Second profile photo') + '">';
            secondary.hidden = !url;
            return url;
        });
    }
    function renderMedia(profile) {
        return __awaiter(this, void 0, void 0, function () {
            var mediaDefs, urlTasks, urls, primaryDashboard, primaryPublic, primary, isDashboard, publicParent, publicPair, cover;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        state.profile = profile;
                        state.media = {};
                        mediaDefs = [
                            ['avatar', profile.avatar_path],
                            ['avatar_secondary', profile.avatar_secondary_path],
                            ['cover', profile.cover_path]
                        ];
                        urlTasks = mediaDefs.map(function (pair) { return pair[1] ? FX.mediaUrl(pair[1]) : Promise.resolve(''); });
                        return [4 /*yield*/, Promise.all(urlTasks)];
                    case 1:
                        urls = _a.sent();
                        mediaDefs.forEach(function (pair, index) { if (pair[1] && urls[index])
                            state.media[pair[0]] = { path: pair[1], url: urls[index] }; });
                        primaryDashboard = $('#dash-avatar');
                        primaryPublic = $('#profile-avatar');
                        primary = primaryDashboard || primaryPublic;
                        isDashboard = !!primaryDashboard;
                        if (primary && state.media.avatar) {
                            primary.setAttribute('data-fx-profile-media', 'avatar');
                            primary.setAttribute('role', 'button');
                            primary.setAttribute('tabindex', '0');
                            primary.setAttribute('aria-label', 'Open full profile photo');
                            primary.innerHTML = '<img src="' + esc(state.media.avatar.url) + '" alt="' + esc(profile.display_name || profile.username || 'Profile photo') + '">';
                        }
                        if (primary && !isDashboard) {
                            publicParent = primary.parentNode;
                            if (!publicParent.classList.contains('fx-public-avatar-pair')) {
                                publicPair = document.createElement('div');
                                publicPair.className = 'fx-public-avatar-pair';
                                publicParent.insertBefore(publicPair, primary);
                                publicPair.appendChild(primary);
                            }
                            primary.style.marginTop = '0';
                        }
                        if (!(primary && state.media.avatar_secondary)) return [3 /*break*/, 3];
                        return [4 /*yield*/, addSecondarySlot(primary, profile.avatar_secondary_path, profile.display_name || profile.username, isDashboard ? 'dashboard' : 'public')];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        cover = $('#fx-cover') || $('#cover');
                        if (cover && state.media.cover) {
                            cover.setAttribute('data-fx-profile-media', 'cover');
                            cover.setAttribute('role', 'button');
                            cover.setAttribute('tabindex', '0');
                            cover.setAttribute('aria-label', 'Open full cover photo');
                            if ($('#fx-cover'))
                                cover.style.backgroundImage = 'url("' + state.media.cover.url + '")';
                            else
                                cover.style.background = 'center/cover no-repeat url("' + state.media.cover.url + '")';
                        }
                        if (isDashboard)
                            addDashboardSecondUpload(primary);
                        if (isDashboard)
                            addPresenceDot(primary.parentNode, true);
                        else if (primary)
                            addPresenceDot(primary.parentNode.querySelector('.fx-public-avatar-pair') || primary.parentNode, false);
                        bindMediaTriggers();
                        return [4 /*yield*/, updatePresenceVisibility()];
                    case 4:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function addPresenceDot(host, dashboard) {
        if (!host)
            return;
        var dot = dashboard ? $('#fx-dashboard-profile-presence') : $('#fx-public-profile-presence');
        if (!dot) {
            dot = document.createElement('span');
            dot.id = dashboard ? 'fx-dashboard-profile-presence' : 'fx-public-profile-presence';
            dot.className = 'fx-profile-presence is-offline';
            dot.setAttribute('aria-label', 'Offline');
            host.appendChild(dot);
        }
        return dot;
    }
    function addDashboardSecondUpload(primary) {
        var holder = $('.fx-avatar-holder');
        if (!holder || $('#fx-add-second-avatar'))
            return;
        var input = $('#fx-avatar-secondary-file');
        if (!input) {
            input = document.createElement('input');
            input.type = 'file';
            input.id = 'fx-avatar-secondary-file';
            input.accept = 'image/*';
            input.hidden = true;
            holder.appendChild(input);
        }
        var button = document.createElement('button');
        button.type = 'button';
        button.id = 'fx-add-second-avatar';
        button.className = 'fx-add-second-avatar';
        button.title = state.profile.avatar_secondary_path ? 'Change second profile photo' : 'Add a second profile photo';
        button.setAttribute('aria-label', button.title);
        button.textContent = '＋';
        holder.appendChild(button);
        button.addEventListener('click', function () { input.click(); });
        input.addEventListener('change', function () {
            var file = input.files && input.files[0];
            if (!file)
                return;
            uploadSecondaryAvatar(file, button, input);
        });
    }
    function uploadSecondaryAvatar(file, button, input) {
        return __awaiter(this, void 0, void 0, function () {
            var oldPath, uploadedPath, path, result, primary, _a, error_10;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!file.type || file.type.indexOf('image/') !== 0) {
                            toast('Choose an image file for your second profile photo.');
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        button.textContent = '…';
                        oldPath = state.profile.avatar_secondary_path;
                        uploadedPath = null;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 6, 7, 8]);
                        return [4 /*yield*/, FX.upload(file, 'avatars')];
                    case 2:
                        path = _c.sent();
                        uploadedPath = path;
                        return [4 /*yield*/, FX.client.from('profiles').update({ avatar_secondary_path: path }).eq('id', FX.user.id)];
                    case 3:
                        result = _c.sent();
                        if (result.error)
                            throw result.error;
                        state.profile.avatar_secondary_path = path;
                        if (FX.profile)
                            FX.profile.avatar_secondary_path = path;
                        primary = $('#dash-avatar');
                        return [4 /*yield*/, addSecondarySlot(primary, path, state.profile.display_name || state.profile.username, 'dashboard')];
                    case 4:
                        _c.sent();
                        _a = state.media;
                        _b = { path: path };
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 5:
                        _a.avatar_secondary = (_b.url = _c.sent(), _b);
                        button.title = 'Change second profile photo';
                        button.setAttribute('aria-label', button.title);
                        toast('Second profile photo updated.');
                        if (oldPath && oldPath !== path)
                            FX.client.storage.from('frnxup-media').remove([oldPath]).catch(function () { });
                        return [3 /*break*/, 8];
                    case 6:
                        error_10 = _c.sent();
                        if (uploadedPath)
                            FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () { });
                        toast(error_10.message || 'The second profile photo could not be saved. Apply the Frnxup profile-media migration.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        button.textContent = '＋';
                        input.value = '';
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function bindMediaTriggers() {
        if (document.__fxProfileMediaBound)
            return;
        document.__fxProfileMediaBound = true;
        document.addEventListener('click', function (event) {
            var target = event.target.closest('[data-fx-profile-media]');
            if (!target || event.target.closest('.fx-cover-change'))
                return;
            event.preventDefault();
            openViewer(target.getAttribute('data-fx-profile-media'));
        });
        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter' && event.key !== ' ')
                return;
            var target = event.target.closest('[data-fx-profile-media]');
            if (!target)
                return;
            event.preventDefault();
            openViewer(target.getAttribute('data-fx-profile-media'));
        });
    }
    function presenceHas(userId) {
        var channel = FX && FX._presenceChannel;
        if (!channel || !userId || typeof channel.presenceState !== 'function')
            return false;
        var snapshot = channel.presenceState() || {};
        var found = false;
        Object.keys(snapshot).forEach(function (key) {
            (snapshot[key] || []).forEach(function (entry) { if (entry && entry.user_id === userId)
                found = true; });
        });
        return found;
    }
    function setDot(dot, visible, online) {
        if (!dot)
            return;
        dot.hidden = !visible;
        dot.className = 'fx-profile-presence ' + (online ? 'is-online' : 'is-offline');
        dot.setAttribute('aria-label', online ? 'Online' : 'Offline');
        dot.setAttribute('title', online ? 'Online' : 'Offline');
    }
    function updatePresenceVisibility() {
        return __awaiter(this, void 0, void 0, function () {
            var profile, visibility, allowed, friend, online, topDot;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        profile = state.profile;
                        if (!profile)
                            return [2 /*return*/];
                        visibility = profile.online_visibility || 'friends';
                        allowed = !!FX.user && visibility !== 'nobody';
                        if (!(allowed && visibility === 'friends' && FX.user.id !== profile.id)) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.client.rpc('are_friends', { a: FX.user.id, b: profile.id })];
                    case 1:
                        friend = _a.sent();
                        allowed = !friend.error && !!friend.data;
                        _a.label = 2;
                    case 2:
                        state.canSeePresence = allowed;
                        online = allowed && presenceHas(profile.id);
                        setDot($('#fx-dashboard-profile-presence'), allowed, online);
                        setDot($('#fx-public-profile-presence'), allowed, online);
                        topDot = $('.fx-online-dot');
                        if (topDot && FX.user && FX.user.id === profile.id) {
                            topDot.hidden = !allowed;
                            topDot.classList.toggle('is-online', online);
                            topDot.classList.toggle('is-offline', !online);
                            topDot.setAttribute('aria-label', online ? 'Online' : 'Offline');
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadProfileForPage() {
        return __awaiter(this, void 0, void 0, function () {
            var isDashboard, id, fields, query, fallbackFields;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        isDashboard = !!$('#dash-avatar');
                        id = isDashboard ? (FX.user && FX.user.id) : (new URLSearchParams(location.search).get('id') || (FX.user && FX.user.id));
                        if (!id)
                            return [2 /*return*/, null];
                        fields = 'id,username,display_name,avatar_path,avatar_secondary_path,cover_path';
                        if (FX.user)
                            fields += ',online_visibility';
                        return [4 /*yield*/, FX.client.from('profiles').select(fields).eq('id', id).maybeSingle()];
                    case 1:
                        query = _a.sent();
                        if (!(query.error && String(query.error.message || '').toLowerCase().indexOf('avatar_secondary_path') >= 0)) return [3 /*break*/, 3];
                        fallbackFields = 'id,username,display_name,avatar_path,cover_path';
                        if (FX.user)
                            fallbackFields += ',online_visibility';
                        return [4 /*yield*/, FX.client.from('profiles').select(fallbackFields).eq('id', id).maybeSingle()];
                    case 2:
                        query = _a.sent();
                        _a.label = 3;
                    case 3:
                        if (query.error || !query.data)
                            return [2 /*return*/, null];
                        return [2 /*return*/, query.data];
                }
            });
        });
    }
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            var profile, requestedMedia;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!window.FX || !FX.client)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, loadProfileForPage()];
                    case 2:
                        profile = _a.sent();
                        if (!profile)
                            return [2 /*return*/];
                        return [4 /*yield*/, renderMedia(profile)];
                    case 3:
                        _a.sent();
                        if (FX.user && FX.startPresence)
                            FX.startPresence();
                        document.addEventListener('frnxup:presence-sync', updatePresenceVisibility);
                        window.setTimeout(updatePresenceVisibility, 500);
                        window.setTimeout(updatePresenceVisibility, 1800);
                        requestedMedia = new URLSearchParams(location.search).get('media');
                        if (requestedMedia && state.media[requestedMedia])
                            window.setTimeout(function () { openViewer(requestedMedia); }, 120);
                        return [2 /*return*/];
                }
            });
        });
    }
    function syncUploadedPath(kind, path) {
        return __awaiter(this, void 0, void 0, function () {
            var mediaKind, field, url;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.profile || !path)
                            return [2 /*return*/];
                        mediaKind = kind === 'cover' ? 'cover' : 'avatar';
                        field = kind === 'cover' ? 'cover_path' : 'avatar_path';
                        state.profile[field] = path;
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 1:
                        url = _a.sent();
                        if (url)
                            state.media[mediaKind] = { path: path, url: url };
                        return [2 /*return*/];
                }
            });
        });
    }
    window.FXProfileMedia = { open: openViewer, refreshPresence: updatePresenceVisibility, syncUploadedPath: syncUploadedPath };
    document.addEventListener('DOMContentLoaded', function () {
        start().catch(function (error) { if (window.console && console.warn)
            console.warn('Frnxup profile media did not initialize', error); });
    });
})();
