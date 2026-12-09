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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
/* Shared Frnxup comments for posts, Reels, room messages and Group contexts. */
(function () {
    'use strict';
    if (window.FrnxupComments)
        return;
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var $ = function (selector, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(selector);
    };
    var REACTIONS = [
        { key: 'like', emoji: '👍', label: 'Like' }, { key: 'love', emoji: '❤️', label: 'Love' },
        { key: 'haha', emoji: '😂', label: 'Haha' }, { key: 'wow', emoji: '😮', label: 'Wow' },
        { key: 'sad', emoji: '😢', label: 'Sad' }, { key: 'angry', emoji: '😡', label: 'Angry' },
        { key: 'support', emoji: '🤗', label: 'Support' }
    ];
    var ALLOWED_CONTEXTS = new Set(['post', 'reel', 'room', 'group', 'media', 'room_media']);
    var activeModal = null;
    var ROOT_PAGE_SIZE = 25;
    var REPLY_PAGE_SIZE = 20;
    var DISCUSSION_CACHE_TTL = 90 * 1000;
    var discussionCache = new Map();
    var signedMediaCache = new Map();
    var profileCache = new Map();
    var actorPageCache = new Map();
    // Username-to-profile resolution is shared by current and previously saved
    // comments. A short negative-cache TTL avoids repeated lookups for invalid handles.
    var mentionProfileCache = new Map();
    var MENTION_CACHE_TTL = 5 * 60 * 1000;
    function toast(message) { var _a, _b; (_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.toast) === null || _b === void 0 ? void 0 : _b.call(_a, message); }
    function normalizeHandle(value) {
        return String(value || '').replace(/^@/, '').trim().toLowerCase();
    }
    function normalizeMentionRows(value) {
        if (Array.isArray(value))
            return value;
        if (typeof value === 'string') {
            try {
                var parsed = JSON.parse(value);
                if (Array.isArray(parsed))
                    return parsed;
                if (parsed && typeof parsed === 'object')
                    return Object.values(parsed);
            }
            catch (_) {
                return [];
            }
        }
        if (value && typeof value === 'object') {
            if (value.username || value.handle || value.id || value.user_id || value.profile_id)
                return [value];
            return Object.entries(value).map(function (_a) {
                var username = _a[0], id = _a[1];
                return ({ username: username, id: id });
            });
        }
        return [];
    }
    function extractMentionHandles(text) {
        var result = new Set();
        var pattern = /(^|[^A-Za-z0-9_@])@([A-Za-z0-9_]{3,24})(?![A-Za-z0-9_])/g;
        var match;
        while ((match = pattern.exec(String(text || ''))) !== null)
            result.add(normalizeHandle(match[2]));
        return __spreadArray([], result, true);
    }
    function getMentionProfileId(handle) {
        var key = normalizeHandle(handle);
        var cached = mentionProfileCache.get(key);
        if (!cached)
            return undefined;
        if (cached.expiresAt <= Date.now()) {
            mentionProfileCache.delete(key);
            return undefined;
        }
        return cached.id || null;
    }
    function setMentionProfile(handle, id, ttl) {
        if (ttl === void 0) { ttl = MENTION_CACHE_TTL; }
        var key = normalizeHandle(handle);
        if (key)
            mentionProfileCache.set(key, { id: id ? String(id) : null, expiresAt: Date.now() + ttl });
    }
    function bodyMarkup(text, mentionRows) {
        if (mentionRows === void 0) { mentionRows = []; }
        // Link a mention only after Frnxup has resolved that username to an active
        // profile ID (from the selected suggestion, saved metadata, or profile lookup).
        var safeText = String(text || '');
        var verified = new Map();
        normalizeMentionRows(mentionRows).forEach(function (item) {
            var handle = normalizeHandle((item === null || item === void 0 ? void 0 : item.username) || (item === null || item === void 0 ? void 0 : item.handle) || (item === null || item === void 0 ? void 0 : item.mention) || (item === null || item === void 0 ? void 0 : item.name));
            var id = (item === null || item === void 0 ? void 0 : item.id) || (item === null || item === void 0 ? void 0 : item.user_id) || (item === null || item === void 0 ? void 0 : item.profile_id);
            if (handle && id)
                verified.set(handle, String(id));
        });
        var tokenPattern = /(^|[^A-Za-z0-9_@])@([A-Za-z0-9_]{3,24})(?![A-Za-z0-9_])/g;
        var out = '', last = 0, match;
        while ((match = tokenPattern.exec(safeText)) !== null) {
            out += esc(safeText.slice(last, match.index)) + esc(match[1]);
            var handle = normalizeHandle(match[2]);
            var id = verified.get(handle) || getMentionProfileId(handle);
            if (id) {
                var href = "/Dashboard/profile.html?id=".concat(encodeURIComponent(id));
                out += "<a class=\"fx-unified-mention fx-mention-profile-link\" href=\"".concat(href, "\" data-fx-mentioned-profile=\"").concat(esc(id), "\" aria-label=\"View @").concat(esc(handle), "\u2019s profile\">@").concat(esc(match[2]), "</a>");
            }
            else {
                out += "<span class=\"fx-unified-mention\">@".concat(esc(match[2]), "</span>");
            }
            last = tokenPattern.lastIndex;
        }
        return out + esc(safeText.slice(last));
    }
    function buildTree(rows) {
        var nodes = new Map(rows.map(function (row) { return [row.id, __assign(__assign({}, row), { children: [] })]; }));
        var roots = [];
        rows.forEach(function (row) {
            var node = nodes.get(row.id);
            var parent = row.parent_id ? nodes.get(row.parent_id) : null;
            if (parent)
                parent.children.push(node);
            else
                roots.push(node);
        });
        var order = function (list) { return list.sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at) || String(a.id).localeCompare(String(b.id)); }); };
        order(roots);
        var sortChildren = function (node) { order(node.children); node.children.forEach(sortChildren); };
        roots.forEach(sortChildren);
        return roots;
    }
    function formatTime(value) {
        try {
            return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
        }
        catch (_) {
            return value || '';
        }
    }
    function classifyFile(file) {
        var type = (file.type || '').toLowerCase();
        var name = file.name || 'attachment';
        if (type === 'image/gif' || /\.gif$/i.test(name))
            return 'gif';
        if (type.startsWith('image/'))
            return 'image';
        if (type.startsWith('video/'))
            return 'video';
        if (type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus|webm)$/i.test(name))
            return 'audio';
        if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(name))
            return 'document';
        throw new Error('Choose an image, GIF, video, voice note or supported document.');
    }
    function shellMarkup(title) {
        return "<section class=\"fx-unified-comments\" aria-label=\"".concat(esc(title), "\">\n      <header class=\"fx-unified-comments-head\"><div><h2>").concat(esc(title), "</h2><small data-fx-comment-count>Opening discussion\u2026</small></div></header>\n      <div class=\"fx-unified-sortbar\"><label for=\"fx-comment-sort\">Sort comments</label><select id=\"fx-comment-sort\" data-fx-comment-sort aria-label=\"Sort comments\"><option value=\"relevant\">Most relevant</option><option value=\"newest\">Newest</option></select></div>\n      <div class=\"fx-unified-thread\" data-fx-comment-list aria-live=\"polite\" aria-busy=\"true\">\n        <div class=\"fx-comment-skeleton\" aria-hidden=\"true\"><i></i><span><b></b><em></em></span></div>\n        <div class=\"fx-comment-skeleton\" aria-hidden=\"true\"><i></i><span><b></b><em></em></span></div>\n        <div class=\"fx-comment-skeleton\" aria-hidden=\"true\"><i></i><span><b></b><em></em></span></div>\n      </div>\n      <form class=\"fx-unified-composer\" data-fx-comment-form>\n        <div class=\"fx-unified-reply-context\" data-fx-reply-context hidden></div>\n        <div class=\"fx-unified-mention-suggestions\" data-fx-mention-suggestions hidden></div>\n        <div class=\"fx-unified-compose-top\">\n          <div class=\"fx-unified-compose-box\">\n            <textarea data-fx-comment-input maxlength=\"2000\" rows=\"2\" placeholder=\"Write a comment\u2026 use @ to mention someone\" aria-label=\"Write a comment\"></textarea>\n            <div class=\"fx-unified-compose-tools\" role=\"group\" aria-label=\"Add to comment\">\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"image\" aria-label=\"Add photo\" title=\"Photo\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"8.5\" cy=\"9\" r=\"1.5\"/><path d=\"m21 15-5-5L5 20\"/></svg></button>\n              <button class=\"fx-comment-tool fx-comment-tool-gif\" type=\"button\" data-fx-pick=\"gif\" aria-label=\"Add GIF\" title=\"GIF\"><span aria-hidden=\"true\">GIF</span></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"video\" aria-label=\"Add video\" title=\"Video\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"m10 9 5 3-5 3z\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-record-voice aria-label=\"Record voice note\" title=\"Voice note\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"12\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"audio\" aria-label=\"Add audio\" title=\"Audio\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"document\" aria-label=\"Attach document\" title=\"Document\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6M8 13h8M8 17h8\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-contact aria-label=\"Share contact\" title=\"Share contact\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2\"/><circle cx=\"10\" cy=\"7\" r=\"4\"/><path d=\"M19 8v6m-3-3h6\"/></svg></button>\n            </div>\n          </div>\n          <button class=\"fx-unified-send\" type=\"submit\" aria-label=\"Post comment\" title=\"Post comment\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m4 4 17 8-17 8 3-8z\"/><path d=\"M7 12h14\"/></svg></button>\n        </div>\n        <div class=\"fx-unified-voice-status\" data-fx-voice-status hidden aria-live=\"polite\"><span class=\"fx-unified-record-dot\"></span><span data-fx-voice-time>Ready to record</span><button type=\"button\" data-fx-cancel-record hidden>Cancel</button></div>\n        <input type=\"file\" data-fx-input=\"image\" accept=\"image/*\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"gif\" accept=\"image/gif\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"video\" accept=\"video/*\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"audio\" accept=\"audio/*\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"document\" accept=\".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp,application/pdf,text/plain\" multiple hidden>\n        <div class=\"fx-unified-pending\" data-fx-pending hidden></div>\n        <div class=\"fx-unified-contact\" data-fx-contact-form hidden><p>Device contact selection is unavailable in this browser. Add a contact card manually instead.</p><label>Contact name<input data-fx-contact-name maxlength=\"100\" autocomplete=\"name\"></label><label>Phone number<input data-fx-contact-phone maxlength=\"40\" inputmode=\"tel\" autocomplete=\"tel\"></label><label>Email address<input data-fx-contact-email type=\"email\" maxlength=\"160\" autocomplete=\"email\"></label><div><button type=\"button\" data-fx-contact-cancel>Cancel</button><button type=\"button\" data-fx-contact-save>Add contact card</button></div></div>\n        <p class=\"fx-unified-composer-note\" data-fx-comment-note hidden></p>\n      </form>\n    </section>");
    }
    function mount(root_1) {
        return __awaiter(this, arguments, void 0, function (root, config) {
            function renderAttachment(item) {
                if (item.type === 'contact') {
                    return "<article class=\"fx-unified-attachment fx-unified-contact-card\"><b>\u25A3 ".concat(esc(item.name || 'Shared contact'), "</b>").concat(item.phone ? "<span>".concat(esc(item.phone), "</span>") : '').concat(item.email ? "<span>".concat(esc(item.email), "</span>") : '', "<button type=\"button\" data-fx-save-contact=\"").concat(esc(item._commentId || ''), "\" data-fx-contact-index=\"").concat(Number(item._index || 0), "\">Save contact</button></article>");
                }
                var path = item.path || '';
                if (!path)
                    return "<div class=\"fx-unified-attachment fx-unified-file\">".concat(esc(item.name || 'Attachment'), " \u00B7 unavailable</div>");
                var lazy = "data-fx-lazy-path=\"".concat(esc(path), "\"");
                if (item.type === 'image' || item.type === 'gif')
                    return "<a class=\"fx-unified-attachment fx-unified-image\" data-fx-lazy-link data-fx-attachment-path=\"".concat(esc(path), "\" href=\"#\" target=\"_blank\" rel=\"noopener\" aria-label=\"Open ").concat(item.type === 'gif' ? 'GIF' : 'image', " ").concat(esc(item.name || ''), "\"><img data-fx-lazy-type=\"image\" ").concat(lazy, " loading=\"lazy\" decoding=\"async\" alt=\"").concat(esc(item.name || item.type), "\"><small>").concat(item.type === 'gif' ? 'GIF' : 'Image', "</small></a>");
                if (item.type === 'video')
                    return "<div class=\"fx-unified-attachment fx-unified-video\"><video controls playsinline preload=\"none\" data-fx-lazy-type=\"video\" ".concat(lazy, "></video><small>").concat(esc(item.name || 'Video'), "</small></div>");
                if (item.type === 'audio')
                    return "<div class=\"fx-unified-attachment fx-unified-audio\"><div class=\"fx-unified-audio-title\">\uD83C\uDF99 ".concat(esc(item.name || 'Voice note'), "</div><audio controls preload=\"none\" data-fx-lazy-type=\"audio\" ").concat(lazy, "></audio></div>");
                return "<a class=\"fx-unified-attachment fx-unified-file\" data-fx-lazy-link ".concat(lazy, " href=\"#\" target=\"_blank\" rel=\"noopener\">\u25A4 <span>").concat(esc(item.name || 'Document'), "</span><small>").concat(esc(item.mime || 'File'), "</small></a>");
            }
            function prepareRows(data) {
                return (data || []).map(function (row) { return (__assign(__assign({}, row), { actor_page: row.actor_page_id ? (actorPageCache.get(String(row.actor_page_id)) || null) : null, _attachments: Array.isArray(row.attachments) ? row.attachments.map(function (item) { return (__assign({}, item)); }) : [] })); });
            }
            function cloneRows(data) {
                return (data || []).map(function (row) { return (__assign(__assign({}, row), { profiles: row.profiles ? __assign({}, row.profiles) : null, actor_page: row.actor_page ? __assign({}, row.actor_page) : null, attachments: Array.isArray(row.attachments) ? row.attachments.map(function (item) { return (__assign({}, item)); }) : [], _attachments: Array.isArray(row._attachments) ? row._attachments.map(function (item) { return (__assign({}, item)); }) : [] })); });
            }
            function hydrateActorPages() {
                return __awaiter(this, arguments, void 0, function (commentRows) {
                    var ids, missing, _a, data, error, changed;
                    if (commentRows === void 0) { commentRows = rows; }
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (!FX.client)
                                    return [2 /*return*/];
                                ids = __spreadArray([], new Set((commentRows || []).map(function (row) { return row.actor_page_id; }).filter(Boolean).map(String)), true);
                                missing = ids.filter(function (id) { return !actorPageCache.has(id); });
                                if (!missing.length) return [3 /*break*/, 2];
                                return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,slug,avatar_path').in('id', missing)];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error) {
                                    console.warn('Frnxup comment Page identity hydration failed:', error.message);
                                    return [2 /*return*/];
                                }
                                (data || []).forEach(function (page) { return actorPageCache.set(String(page.id), page); });
                                missing.forEach(function (id) { if (!actorPageCache.has(id))
                                    actorPageCache.set(id, null); });
                                _b.label = 2;
                            case 2:
                                changed = false;
                                (commentRows || []).forEach(function (row) {
                                    var page = row.actor_page_id ? (actorPageCache.get(String(row.actor_page_id)) || null) : null;
                                    if (row.actor_page !== page) {
                                        row.actor_page = page;
                                        changed = true;
                                    }
                                });
                                if (changed && !disposed) {
                                    renderList({ preserveScroll: true });
                                    cacheDiscussion();
                                }
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function renderComment(comment) {
                var _a, _b, _c;
                var mine = !!FX.user && comment.user_id === FX.user.id;
                var profile = comment.profiles || {};
                var actorPage = comment.actor_page || null;
                var name = (actorPage === null || actorPage === void 0 ? void 0 : actorPage.name) || profile.display_name || profile.username || 'Frnxup member';
                var avatarPath = (actorPage === null || actorPage === void 0 ? void 0 : actorPage.avatar_path) || profile.avatar_path || '';
                var actorHref = actorPage ? "/Pages/page.html?id=".concat(encodeURIComponent(actorPage.id)) : '';
                var deleted = comment.status === 'deleted';
                var reactionRows = reactions.get(comment.id) || [];
                var ownReaction = ((_a = reactionRows.find(function (r) { return r.user_reaction; })) === null || _a === void 0 ? void 0 : _a.reaction) || null;
                var summary = reactionRows.map(function (row) { var item = REACTIONS.find(function (r) { return r.key === row.reaction; }); return "<span class=\"fx-unified-reaction-chip ".concat(row.user_reaction ? 'mine' : '', "\">").concat((item === null || item === void 0 ? void 0 : item.emoji) || '👍', " ").concat(Number(row.reaction_count) || 0, "</span>"); }).join('');
                var attachments = deleted ? '' : (comment._attachments || []).map(function (item, index) { return renderAttachment(__assign(__assign({}, item), { _commentId: comment.id, _index: index })); }).join('');
                var children = comment.children || [];
                var replyCount = replyCounts.get(comment.id);
                var replyState = replyPages.get(comment.id);
                var loadedReplies = (_b = replyState === null || replyState === void 0 ? void 0 : replyState.loaded) !== null && _b !== void 0 ? _b : children.length;
                var canLoadReplies = Number(replyCount || 0) > loadedReplies;
                var remainingReplies = Math.max(0, Number(replyCount || 0) - loadedReplies);
                var replyControl = canLoadReplies ? "<button type=\"button\" class=\"fx-unified-load-replies\" data-fx-load-replies=\"".concat(comment.id, "\" ").concat((replyState === null || replyState === void 0 ? void 0 : replyState.loading) ? 'disabled' : '', ">").concat((replyState === null || replyState === void 0 ? void 0 : replyState.loading) ? 'Loading replies…' : "View previous ".concat(remainingReplies || Number(replyCount), " ").concat(Number(replyCount) === 1 ? 'reply' : 'replies'), "</button>") : '';
                var extraActions = "".concat(mine && !deleted ? "<button type=\"button\" data-fx-edit=\"".concat(comment.id, "\">Edit</button><button type=\"button\" data-fx-delete=\"").concat(comment.id, "\">Delete</button>") : '', "<button type=\"button\" data-fx-share=\"").concat(comment.id, "\">Share</button>").concat(!mine && FX.user && !deleted ? "<button type=\"button\" data-fx-report=\"".concat(comment.id, "\">Report</button>") : '');
                var actions = "<div class=\"fx-unified-comment-actions\"><button type=\"button\" class=\"fx-unified-reply-action\" data-fx-reply=\"".concat(comment.id, "\">Reply</button>").concat(summary ? "<span class=\"fx-unified-inline-reactions\">".concat(summary, "</span>") : '', "<button type=\"button\" class=\"fx-unified-react-action\" data-fx-react=\"").concat(comment.id, "\" aria-label=\"React to comment\" title=\"React to comment\">").concat(ownReaction ? (((_c = REACTIONS.find(function (x) { return x.key === ownReaction; })) === null || _c === void 0 ? void 0 : _c.emoji) || '👍') : '👍', "</button><button type=\"button\" class=\"fx-unified-more-toggle\" data-fx-more-toggle=\"").concat(comment.id, "\" aria-label=\"More comment actions\" aria-expanded=\"false\">\u2022\u2022\u2022</button><div class=\"fx-unified-more-menu\" data-fx-more-menu=\"").concat(comment.id, "\" hidden>").concat(extraActions, "</div></div>");
                var reactionTray = "<div class=\"fx-unified-reaction-tray\" data-fx-tray=\"".concat(comment.id, "\" hidden>").concat(REACTIONS.map(function (r) { return "<button type=\"button\" title=\"".concat(r.label, "\" data-fx-reaction=\"").concat(r.key, "\" data-fx-reaction-id=\"").concat(comment.id, "\">").concat(r.emoji, "</button>"); }).join(''), "</div>");
                var avatarMarkup = avatarPath ? "<img data-fx-lazy-type=\"image\" data-fx-lazy-path=\"".concat(esc(avatarPath), "\" loading=\"lazy\" alt=\"\">") : esc(name.slice(0, 1).toUpperCase());
                return "<article class=\"fx-unified-comment\" id=\"fx-comment-".concat(comment.id, "\" data-fx-comment=\"").concat(comment.id, "\">\n        <div class=\"fx-unified-comment-main\"><div class=\"fx-unified-avatar\">").concat(avatarMarkup, "</div>\n          <div class=\"fx-unified-comment-content\"><div class=\"fx-unified-comment-bubble\"><div class=\"fx-unified-comment-byline\"><b>").concat(actorPage ? "<a class=\"fx-unified-page-actor-link\" href=\"".concat(actorHref, "\">").concat(esc(name), "</a>") : esc(name), "</b>").concat(actorPage ? '<small class="fx-unified-page-actor-badge">PAGE</small>' : '', "<time datetime=\"").concat(esc(comment.created_at), "\">").concat(esc(FX.relative(comment.created_at)), "</time>").concat(mine ? '<small>You</small>' : '', "</div><div class=\"fx-unified-comment-text ").concat(deleted ? 'deleted' : '', "\">").concat(deleted ? 'This comment was deleted.' : bodyMarkup(comment.body, comment.mentions), "</div>").concat(attachments ? "<div class=\"fx-unified-attachments\">".concat(attachments, "</div>") : '', "</div>\n            ").concat(actions).concat(replyControl).concat(reactionTray, "\n          </div></div>\n        ").concat(children.length ? "<div class=\"fx-unified-children\">".concat(children.map(renderComment).join(''), "</div>") : '', "\n      </article>");
            }
            function renderList(options) {
                if (options === void 0) { options = {}; }
                var previousTop = list.scrollTop;
                var previousHeight = list.scrollHeight;
                var wasAtBottom = previousTop + list.clientHeight >= previousHeight - 28;
                var tree = buildTree(rows);
                var relevance = function (row) {
                    var reactionTotal = (reactions.get(row.id) || []).reduce(function (sum, item) { return sum + (Number(item.reaction_count) || 0); }, 0);
                    return reactionTotal + (Number(replyCounts.get(row.id)) || 0) * 2;
                };
                tree.sort(function (a, b) { return sortMode === 'newest'
                    ? (new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                    : (relevance(b) - relevance(a)) || (new Date(b.created_at).getTime() - new Date(a.created_at).getTime()); });
                var pager = rootHasMore ? "<button type=\"button\" class=\"fx-unified-load-earlier\" data-fx-load-earlier ".concat(rootLoading ? 'disabled' : '', ">").concat(rootLoading ? 'Loading earlier comments…' : 'Load earlier comments', "</button>") : '';
                list.setAttribute('aria-busy', String(rootLoading));
                list.innerHTML = "".concat(pager).concat(tree.length ? tree.map(renderComment).join('') : (rootLoading ? '<div class="fx-unified-empty">Loading comments…</div>' : '<div class="fx-unified-empty">No comments yet. Start the conversation.</div>'));
                var loaded = rows.length;
                countNode.textContent = "".concat(loaded.toLocaleString(), " loaded \u00B7 ").concat(rootHasMore ? 'more available' : 'up to date');
                if (config.onCountChange)
                    config.onCountChange(loaded);
                if (options.scrollToBottom || (options.preserveScroll && wasAtBottom))
                    list.scrollTop = list.scrollHeight;
                else if (options.preserveScroll)
                    list.scrollTop = previousTop + (list.scrollHeight - previousHeight);
                observeLazyMedia();
            }
            function observeLazyMedia() {
                if (disposed || !root.isConnected)
                    return;
                if (!('IntersectionObserver' in window)) {
                    root.querySelectorAll('[data-fx-lazy-path]').forEach(loadLazyElement);
                    return;
                }
                if (!lazyMediaObserver)
                    lazyMediaObserver = new IntersectionObserver(function (entries) {
                        entries.forEach(function (entry) {
                            if (!entry.isIntersecting)
                                return;
                            lazyMediaObserver.unobserve(entry.target);
                            loadLazyElement(entry.target);
                        });
                    }, { root: list, rootMargin: '220px 0px', threshold: 0.01 });
                root.querySelectorAll('[data-fx-lazy-path]:not([data-fx-lazy-observed])').forEach(function (element) {
                    element.dataset.fxLazyObserved = '1';
                    lazyMediaObserver.observe(element);
                });
            }
            function getCachedMediaUrl(path) {
                return __awaiter(this, void 0, void 0, function () {
                    var key, cached, promise;
                    var _a;
                    return __generator(this, function (_b) {
                        key = "".concat(((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id) || 'anon', ":").concat(path);
                        cached = signedMediaCache.get(key);
                        if ((cached === null || cached === void 0 ? void 0 : cached.url) && cached.expiresAt > Date.now())
                            return [2 /*return*/, cached.url];
                        if ((cached === null || cached === void 0 ? void 0 : cached.promise) && cached.expiresAt > Date.now())
                            return [2 /*return*/, cached.promise];
                        promise = Promise.resolve(FX.mediaUrl(path)).then(function (url) {
                            if (url)
                                signedMediaCache.set(key, { url: url, expiresAt: Date.now() + 50 * 60 * 1000 });
                            else
                                signedMediaCache.delete(key);
                            return url;
                        }).catch(function (error) { signedMediaCache.delete(key); throw error; });
                        signedMediaCache.set(key, { promise: promise, expiresAt: Date.now() + 60 * 1000 });
                        return [2 /*return*/, promise];
                    });
                });
            }
            function loadLazyElement(element) {
                return __awaiter(this, void 0, void 0, function () {
                    var path, url, kind, _1;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                path = (_a = element === null || element === void 0 ? void 0 : element.dataset) === null || _a === void 0 ? void 0 : _a.fxLazyPath;
                                if (!path || element.dataset.fxLazyLoading === '1' || element.dataset.fxLazyReady === '1')
                                    return [2 /*return*/, null];
                                element.dataset.fxLazyLoading = '1';
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 3, 4, 5]);
                                return [4 /*yield*/, getCachedMediaUrl(path)];
                            case 2:
                                url = _b.sent();
                                if (!url || !element.isConnected)
                                    return [2 /*return*/, null];
                                kind = element.dataset.fxLazyType || (element.tagName === 'IMG' ? 'image' : 'href');
                                if (kind === 'href')
                                    element.href = url;
                                else {
                                    element.src = url;
                                    if (kind === 'video' || kind === 'audio')
                                        element.load();
                                }
                                element.dataset.fxLazyReady = '1';
                                return [2 /*return*/, url];
                            case 3:
                                _1 = _b.sent();
                                element.dataset.fxLazyError = '1';
                                return [2 /*return*/, null];
                            case 4:
                                delete element.dataset.fxLazyLoading;
                                return [7 /*endfinally*/];
                            case 5: return [2 /*return*/];
                        }
                    });
                });
            }
            function cacheDiscussion() {
                discussionCache.set(cacheKey, {
                    at: Date.now(), rows: cloneRows(rows),
                    rootOffset: rootOffset,
                    rootHasMore: rootHasMore,
                    replyCounts: __spreadArray([], replyCounts.entries(), true),
                    replyPages: __spreadArray([], replyPages.entries(), true).map(function (_a) {
                        var id = _a[0], state = _a[1];
                        return [id, __assign({}, state)];
                    }),
                    reactions: __spreadArray([], reactions.entries(), true).map(function (_a) {
                        var id = _a[0], value = _a[1];
                        return [id, value.map(function (item) { return (__assign({}, item)); })];
                    })
                });
            }
            function hydrateProfiles(ids) {
                return __awaiter(this, void 0, void 0, function () {
                    var unique, missing, _a, data, error, changed;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                unique = __spreadArray([], new Set((ids || []).filter(Boolean)), true);
                                missing = unique.filter(function (id) { return !profileCache.has(id); });
                                if (!missing.length) return [3 /*break*/, 2];
                                return [4 /*yield*/, FX.client.from('profiles')
                                        .select('id,username,display_name,avatar_path')
                                        .in('id', missing)];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error) {
                                    console.warn('Frnxup comment profile hydration failed:', error.message);
                                    return [2 /*return*/];
                                }
                                (data || []).forEach(function (profile) { return profileCache.set(profile.id, profile); });
                                // A missing profile can mean the member has been removed or is hidden by RLS.
                                missing.forEach(function (id) { if (!profileCache.has(id))
                                    profileCache.set(id, null); });
                                _b.label = 2;
                            case 2:
                                changed = false;
                                rows.forEach(function (row) {
                                    if (!row.profiles && profileCache.has(row.user_id)) {
                                        row.profiles = profileCache.get(row.user_id);
                                        changed = true;
                                    }
                                });
                                if (changed && !disposed) {
                                    renderList({ preserveScroll: true });
                                    cacheDiscussion();
                                }
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function hydrateMentionProfiles() {
                return __awaiter(this, arguments, void 0, function (commentRows, rerender) {
                    var handles, idOnly, unresolvedHandles, changed, _a, data, error, found_1, _b, data, error;
                    if (commentRows === void 0) { commentRows = rows; }
                    if (rerender === void 0) { rerender = true; }
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                if (!FX.client)
                                    return [2 /*return*/];
                                handles = new Set();
                                idOnly = new Set();
                                (commentRows || []).forEach(function (row) {
                                    extractMentionHandles(row.body).forEach(function (handle) { return handles.add(handle); });
                                    normalizeMentionRows(row.mentions).forEach(function (item) {
                                        var handle = normalizeHandle((item === null || item === void 0 ? void 0 : item.username) || (item === null || item === void 0 ? void 0 : item.handle) || (item === null || item === void 0 ? void 0 : item.mention) || (item === null || item === void 0 ? void 0 : item.name));
                                        var id = (item === null || item === void 0 ? void 0 : item.id) || (item === null || item === void 0 ? void 0 : item.user_id) || (item === null || item === void 0 ? void 0 : item.profile_id);
                                        if (handle && id) {
                                            setMentionProfile(handle, id);
                                            handles.add(handle);
                                        }
                                        else if (id)
                                            idOnly.add(String(id));
                                    });
                                });
                                unresolvedHandles = __spreadArray([], handles, true).filter(function (handle) { return getMentionProfileId(handle) === undefined; });
                                changed = false;
                                if (!unresolvedHandles.length) return [3 /*break*/, 2];
                                return [4 /*yield*/, FX.client.from('profiles')
                                        .select('id,username').eq('account_status', 'active').in('username', unresolvedHandles)];
                            case 1:
                                _a = _c.sent(), data = _a.data, error = _a.error;
                                if (error) {
                                    console.warn('Frnxup comment mention resolution failed:', error.message);
                                }
                                else {
                                    found_1 = new Map((data || []).map(function (profile) { return [normalizeHandle(profile.username), String(profile.id)]; }));
                                    unresolvedHandles.forEach(function (handle) {
                                        var id = found_1.get(handle) || null;
                                        setMentionProfile(handle, id, id ? MENTION_CACHE_TTL : 60 * 1000);
                                        if (id)
                                            changed = true;
                                    });
                                    (data || []).forEach(function (profile) { return idOnly.delete(String(profile.id)); });
                                }
                                _c.label = 2;
                            case 2:
                                if (!idOnly.size) return [3 /*break*/, 4];
                                return [4 /*yield*/, FX.client.from('profiles')
                                        .select('id,username').eq('account_status', 'active').in('id', __spreadArray([], idOnly, true))];
                            case 3:
                                _b = _c.sent(), data = _b.data, error = _b.error;
                                if (!error)
                                    (data || []).forEach(function (profile) { setMentionProfile(profile.username, profile.id); changed = true; });
                                _c.label = 4;
                            case 4:
                                if (changed && rerender && !disposed) {
                                    renderList({ preserveScroll: true });
                                    cacheDiscussion();
                                }
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function mentionMetadataForBody(body, selectedRows) {
                if (selectedRows === void 0) { selectedRows = []; }
                var selected = new Map();
                normalizeMentionRows(selectedRows).forEach(function (item) {
                    var handle = normalizeHandle((item === null || item === void 0 ? void 0 : item.username) || (item === null || item === void 0 ? void 0 : item.handle) || (item === null || item === void 0 ? void 0 : item.mention) || (item === null || item === void 0 ? void 0 : item.name));
                    var id = (item === null || item === void 0 ? void 0 : item.id) || (item === null || item === void 0 ? void 0 : item.user_id) || (item === null || item === void 0 ? void 0 : item.profile_id);
                    if (handle && id)
                        selected.set(handle, String(id));
                });
                return extractMentionHandles(body).map(function (username) {
                    var id = selected.get(username) || getMentionProfileId(username);
                    return id ? { id: String(id), username: username } : null;
                }).filter(Boolean);
            }
            function fetchRootPage(offset) {
                return __awaiter(this, void 0, void 0, function () {
                    var _a, data, error;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0: return [4 /*yield*/, FX.client.from('post_comments')
                                    .select('id,post_id,context_type,context_id,user_id,actor_page_id,parent_id,body,attachments,mentions,status,created_at')
                                    .eq('context_type', context.type).eq('context_id', context.id).is('parent_id', null)
                                    .in('status', ['published', 'deleted']).order('created_at', { ascending: false }).order('id', { ascending: false })
                                    .range(offset, offset + ROOT_PAGE_SIZE - 1)];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error)
                                    throw error;
                                return [2 /*return*/, prepareRows(data).reverse()];
                        }
                    });
                });
            }
            function fetchReplyCounts(ids) {
                return __awaiter(this, void 0, void 0, function () {
                    var unique, rpc, data;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                unique = __spreadArray([], new Set((ids || []).filter(Boolean)), true);
                                if (!unique.length)
                                    return [2 /*return*/];
                                return [4 /*yield*/, FX.client.rpc('frnxup_comment_reply_counts', {
                                        p_context_type: context.type, p_context_id: context.id, p_parent_ids: unique
                                    })];
                            case 1:
                                rpc = _a.sent();
                                // Do not fall back to an unbounded child-row query. The index-backed RPC
                                // is part of the required performance migration; if it is missing, leave
                                // replies available through the Reply action and log the migration issue.
                                if (rpc.error) {
                                    console.warn('Frnxup reply-count RPC is unavailable:', rpc.error.message);
                                    return [2 /*return*/];
                                }
                                data = rpc.data || [];
                                unique.forEach(function (id) { return replyCounts.set(id, 0); });
                                (data || []).forEach(function (item) { return replyCounts.set(item.parent_id, Number(item.reply_count) || 0); });
                                if (!disposed) {
                                    renderList({ preserveScroll: true });
                                    cacheDiscussion();
                                }
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function fetchReactions(ids) {
                return __awaiter(this, void 0, void 0, function () {
                    var unique, _a, data, error;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (!FX.user)
                                    return [2 /*return*/];
                                unique = __spreadArray([], new Set((ids || []).filter(Boolean)), true);
                                if (!unique.length)
                                    return [2 /*return*/];
                                return [4 /*yield*/, FX.client.rpc('frnxup_comment_reaction_summary', { p_comment_ids: unique })];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error) {
                                    console.warn('Frnxup reaction-summary RPC is unavailable:', error.message);
                                    return [2 /*return*/];
                                }
                                unique.forEach(function (id) { return reactions.set(id, []); });
                                (data || []).forEach(function (item) {
                                    if (!reactions.has(item.comment_id))
                                        reactions.set(item.comment_id, []);
                                    reactions.get(item.comment_id).push({ reaction: item.reaction, reaction_count: Number(item.reaction_count) || 0, user_reaction: !!item.user_reaction });
                                });
                                if (!disposed) {
                                    renderList({ preserveScroll: true });
                                    cacheDiscussion();
                                }
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function loadInitial() {
                return __awaiter(this, void 0, void 0, function () {
                    var cached, ids, error_1;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                rootLoading = true;
                                cached = discussionCache.get(cacheKey);
                                if (cached && Date.now() - cached.at < DISCUSSION_CACHE_TTL) {
                                    rows = cloneRows(cached.rows);
                                    rootOffset = cached.rootOffset;
                                    rootHasMore = cached.rootHasMore;
                                    replyCounts = new Map(cached.replyCounts || []);
                                    replyPages = new Map(cached.replyPages || []);
                                    reactions = new Map(cached.reactions || []);
                                    rootLoading = false;
                                    renderList({ scrollToBottom: config.scrollToLatest !== false });
                                    hydrateProfiles(rows.map(function (row) { return row.user_id; })).catch(function () { });
                                    hydrateActorPages(rows).catch(function () { });
                                    hydrateMentionProfiles(rows).catch(function () { });
                                    // A valid in-memory first-page cache appears immediately; refresh quietly once it expires.
                                    return [2 /*return*/];
                                }
                                list.setAttribute('aria-busy', 'true');
                                _a.label = 1;
                            case 1:
                                _a.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, fetchRootPage(0)];
                            case 2:
                                rows = _a.sent();
                                rootOffset = rows.length;
                                rootHasMore = rows.length === ROOT_PAGE_SIZE;
                                rootLoading = false;
                                renderList({ scrollToBottom: config.scrollToLatest !== false });
                                cacheDiscussion();
                                ids = rows.map(function (row) { return row.id; });
                                hydrateProfiles(rows.map(function (row) { return row.user_id; })).catch(function () { });
                                hydrateActorPages(rows).catch(function () { });
                                hydrateMentionProfiles(rows).catch(function () { });
                                fetchReplyCounts(ids).catch(function () { });
                                fetchReactions(ids).catch(function () { });
                                return [3 /*break*/, 4];
                            case 3:
                                error_1 = _a.sent();
                                rootLoading = false;
                                list.innerHTML = "<div class=\"fx-unified-empty\">Comments could not be loaded. <button type=\"button\" data-fx-retry>Try again</button></div>";
                                countNode.textContent = 'Unable to load discussion';
                                throw error_1;
                            case 4: return [2 /*return*/];
                        }
                    });
                });
            }
            function loadEarlierRoots() {
                return __awaiter(this, void 0, void 0, function () {
                    var previousHeight, previousTop, older, known_1, ids, error_2;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                if (rootLoading || !rootHasMore)
                                    return [2 /*return*/];
                                rootLoading = true;
                                previousHeight = list.scrollHeight;
                                previousTop = list.scrollTop;
                                renderList();
                                _a.label = 1;
                            case 1:
                                _a.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, fetchRootPage(rootOffset)];
                            case 2:
                                older = _a.sent();
                                rootOffset += older.length;
                                rootHasMore = older.length === ROOT_PAGE_SIZE;
                                known_1 = new Set(rows.map(function (row) { return row.id; }));
                                rows = __spreadArray(__spreadArray([], older.filter(function (row) { return !known_1.has(row.id); }), true), rows, true);
                                rootLoading = false;
                                renderList();
                                list.scrollTop = previousTop + (list.scrollHeight - previousHeight);
                                cacheDiscussion();
                                ids = older.map(function (row) { return row.id; });
                                hydrateProfiles(older.map(function (row) { return row.user_id; })).catch(function () { });
                                hydrateActorPages(older).catch(function () { });
                                hydrateMentionProfiles(older).catch(function () { });
                                fetchReplyCounts(ids).catch(function () { });
                                fetchReactions(ids).catch(function () { });
                                return [3 /*break*/, 4];
                            case 3:
                                error_2 = _a.sent();
                                rootLoading = false;
                                renderList();
                                toast(error_2.message || 'Earlier comments could not be loaded.');
                                return [3 /*break*/, 4];
                            case 4: return [2 /*return*/];
                        }
                    });
                });
            }
            function loadReplies(parentId) {
                return __awaiter(this, void 0, void 0, function () {
                    var state, _a, data, error, incoming, known_2, fresh, ids, error_3;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                state = replyPages.get(parentId) || { offset: 0, loaded: 0, loading: false, hasMore: true };
                                if (state.loading || !state.hasMore)
                                    return [2 /*return*/];
                                state.loading = true;
                                replyPages.set(parentId, state);
                                renderList({ preserveScroll: true });
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, FX.client.from('post_comments')
                                        .select('id,post_id,context_type,context_id,user_id,actor_page_id,parent_id,body,attachments,mentions,status,created_at')
                                        .eq('context_type', context.type).eq('context_id', context.id).eq('parent_id', parentId)
                                        .in('status', ['published', 'deleted']).order('created_at', { ascending: false }).order('id', { ascending: false })
                                        .range(state.offset, state.offset + REPLY_PAGE_SIZE - 1)];
                            case 2:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error)
                                    throw error;
                                incoming = prepareRows(data).reverse();
                                known_2 = new Set(rows.map(function (row) { return row.id; }));
                                fresh = incoming.filter(function (row) { return !known_2.has(row.id); });
                                rows.push.apply(rows, fresh);
                                state.offset += (data || []).length;
                                state.loaded += fresh.length;
                                state.hasMore = (data || []).length === REPLY_PAGE_SIZE;
                                state.loading = false;
                                replyPages.set(parentId, state);
                                renderList({ preserveScroll: true });
                                cacheDiscussion();
                                ids = fresh.map(function (row) { return row.id; });
                                hydrateProfiles(fresh.map(function (row) { return row.user_id; })).catch(function () { });
                                hydrateActorPages(fresh).catch(function () { });
                                hydrateMentionProfiles(fresh).catch(function () { });
                                fetchReplyCounts(ids).catch(function () { });
                                fetchReactions(ids).catch(function () { });
                                return [3 /*break*/, 4];
                            case 3:
                                error_3 = _b.sent();
                                state.loading = false;
                                replyPages.set(parentId, state);
                                renderList({ preserveScroll: true });
                                toast(error_3.message || 'Replies could not be loaded.');
                                return [3 /*break*/, 4];
                            case 4: return [2 /*return*/];
                        }
                    });
                });
            }
            function invalidateCache() { discussionCache.delete(cacheKey); }
            function setReply(row) {
                var _a, _b;
                replyTarget = row.id;
                var name = ((_a = row.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = row.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'member';
                replyContext.hidden = false;
                replyContext.innerHTML = "Replying to <b>".concat(esc(name), "</b><button type=\"button\" data-fx-cancel-reply>Cancel</button>");
                input.placeholder = "Reply to ".concat(name, "\u2026");
                input.focus();
            }
            function findMentions(query) {
                return __awaiter(this, void 0, void 0, function () {
                    var token, request, _a, data, error;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                token = ++mentionQueryToken;
                                if (!FX.client || !FX.user) {
                                    mentionBox.hidden = true;
                                    return [2 /*return*/];
                                }
                                request = FX.client.from('profiles').select('id,username,display_name,avatar_path').eq('account_status', 'active').order('username').limit(8);
                                if (query)
                                    request = request.ilike('username', "".concat(query, "%"));
                                return [4 /*yield*/, request];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (token !== mentionQueryToken)
                                    return [2 /*return*/];
                                if (error || !(data === null || data === void 0 ? void 0 : data.length)) {
                                    mentionBox.hidden = true;
                                    return [2 /*return*/];
                                }
                                mentionBox.innerHTML = data.map(function (p) { return "<button type=\"button\" data-fx-mention-id=\"".concat(p.id, "\" data-fx-mention-name=\"").concat(esc(p.username), "\"><b>@").concat(esc(p.username), "</b><small>").concat(esc(p.display_name || 'Frnxup member'), "</small></button>"); }).join('');
                                mentionBox.hidden = false;
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function updatePending() {
                if (!pending.length) {
                    pendingBox.hidden = true;
                    pendingBox.innerHTML = '';
                    return;
                }
                pendingBox.hidden = false;
                pendingBox.innerHTML = pending.map(function (item, index) { var _a, _b; return "<span>".concat(esc(((_a = item.contact) === null || _a === void 0 ? void 0 : _a.name) || ((_b = item.file) === null || _b === void 0 ? void 0 : _b.name) || item.type), " <button type=\"button\" data-fx-remove-pending=\"").concat(index, "\" aria-label=\"Remove attachment\">\u00D7</button></span>"); }).join('');
            }
            function uploadPending() {
                return __awaiter(this, void 0, void 0, function () {
                    var uploaded, _i, pending_1, item, file, safeName, path, ext, mimeFallback, mime, error;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                uploaded = [];
                                _i = 0, pending_1 = pending;
                                _a.label = 1;
                            case 1:
                                if (!(_i < pending_1.length)) return [3 /*break*/, 4];
                                item = pending_1[_i];
                                if (item.type === 'contact') {
                                    uploaded.push({ type: 'contact', name: item.contact.name, phone: item.contact.phone, email: item.contact.email });
                                    return [3 /*break*/, 3];
                                }
                                file = item.file;
                                safeName = file.name.replace(/[^a-z0-9._-]/gi, '_').slice(-110) || 'attachment';
                                path = "".concat(FX.user.id, "/comments/").concat(context.type, "/").concat(context.id, "/").concat(Date.now(), "_").concat(Math.random().toString(36).slice(2, 8), "_").concat(safeName);
                                ext = (file.name.split('.').pop() || '').toLowerCase();
                                mimeFallback = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt: 'text/plain', csv: 'text/csv', odt: 'application/vnd.oasis.opendocument.text', ods: 'application/vnd.oasis.opendocument.spreadsheet', odp: 'application/vnd.oasis.opendocument.presentation', gif: 'image/gif' };
                                mime = (file.type || mimeFallback[ext] || 'application/octet-stream').split(';')[0].trim().toLowerCase();
                                return [4 /*yield*/, FX.client.storage.from('frnxup-media').upload(path, file, { cacheControl: '3600', upsert: false, contentType: mime })];
                            case 2:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                uploaded.push({ type: item.type, path: path, name: file.name, mime: file.type, size: file.size });
                                _a.label = 3;
                            case 3:
                                _i++;
                                return [3 /*break*/, 1];
                            case 4: return [2 /*return*/, uploaded];
                        }
                    });
                });
            }
            function stopVoiceTracks() {
                if (voiceStream)
                    voiceStream.getTracks().forEach(function (track) { return track.stop(); });
                voiceStream = null;
            }
            function resetVoiceUI() {
                if (voiceTimer)
                    clearInterval(voiceTimer);
                voiceTimer = null;
                if (voiceStatus)
                    voiceStatus.hidden = true;
                if (voiceCancel)
                    voiceCancel.hidden = true;
                if (voiceButton) {
                    voiceButton.disabled = !FX.user;
                    voiceButton.textContent = '🎙 Voice note';
                }
            }
            function formatDuration(ms) {
                var seconds = Math.max(0, Math.floor(ms / 1000));
                return "".concat(String(Math.floor(seconds / 60)).padStart(2, '0'), ":").concat(String(seconds % 60).padStart(2, '0'));
            }
            function startVoiceRecording() {
                return __awaiter(this, void 0, void 0, function () {
                    var candidates, chosen_1, activeRecorder_1, error_4;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (!FX.user)
                                    return [2 /*return*/, toast('Sign in to record a voice note.')];
                                if (!window.isSecureContext || !((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia) || !window.MediaRecorder) {
                                    return [2 /*return*/, toast('Voice recording is not supported in this browser. You can attach an audio file instead.')];
                                }
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })];
                            case 2:
                                voiceStream = _b.sent();
                                if (disposed || !root.isConnected) {
                                    stopVoiceTracks();
                                    return [2 /*return*/];
                                }
                                candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/ogg'];
                                chosen_1 = candidates.find(function (type) { var _a, _b; return (_b = (_a = window.MediaRecorder).isTypeSupported) === null || _b === void 0 ? void 0 : _b.call(_a, type); }) || '';
                                voiceRecorder = chosen_1 ? new MediaRecorder(voiceStream, { mimeType: chosen_1 }) : new MediaRecorder(voiceStream);
                                voiceChunks = [];
                                cancelVoiceOnStop = false;
                                activeRecorder_1 = voiceRecorder;
                                activeRecorder_1.ondataavailable = function (event) { var _a; if ((_a = event.data) === null || _a === void 0 ? void 0 : _a.size)
                                    voiceChunks.push(event.data); };
                                activeRecorder_1.onerror = function () { toast('Voice recording stopped because of a microphone error.'); cancelVoiceOnStop = true; };
                                activeRecorder_1.onstop = function () {
                                    var _a;
                                    var rawType = activeRecorder_1.mimeType || ((_a = voiceChunks.find(function (chunk) { return chunk.type; })) === null || _a === void 0 ? void 0 : _a.type) || chosen_1 || 'audio/webm';
                                    var mime = rawType.split(';')[0].toLowerCase();
                                    var blob = new Blob(voiceChunks, { type: mime });
                                    if (!cancelVoiceOnStop && blob.size) {
                                        if (blob.size > 25 * 1024 * 1024)
                                            toast('Voice notes must be 25 MB or smaller.');
                                        else {
                                            var ext = mime === 'audio/mp4' ? 'm4a' : mime === 'audio/ogg' ? 'ogg' : 'webm';
                                            var file = new File([blob], "frnxup-voice-note-".concat(Date.now(), ".").concat(ext), { type: mime });
                                            pending.push({ type: 'audio', file: file });
                                            updatePending();
                                            toast('Voice note attached.');
                                        }
                                    }
                                    voiceChunks = [];
                                    stopVoiceTracks();
                                    voiceRecorder = null;
                                    resetVoiceUI();
                                };
                                activeRecorder_1.start(250);
                                voiceStartedAt = Date.now();
                                voiceStatus.hidden = false;
                                voiceCancel.hidden = false;
                                voiceButton.textContent = '■ Stop & attach';
                                voiceButton.disabled = false;
                                voiceTime.textContent = 'Recording 00:00';
                                voiceTimer = setInterval(function () {
                                    var elapsed = Date.now() - voiceStartedAt;
                                    voiceTime.textContent = "Recording ".concat(formatDuration(elapsed));
                                    if (elapsed >= 120000 && (voiceRecorder === null || voiceRecorder === void 0 ? void 0 : voiceRecorder.state) === 'recording') {
                                        toast('Voice note limit is 2 minutes.');
                                        voiceRecorder.stop();
                                    }
                                }, 500);
                                return [3 /*break*/, 4];
                            case 3:
                                error_4 = _b.sent();
                                stopVoiceTracks();
                                voiceRecorder = null;
                                resetVoiceUI();
                                toast(error_4.name === 'NotAllowedError' ? 'Microphone permission was denied. Allow microphone access to record a voice note.' : error_4.message || 'Unable to start voice recording.');
                                return [3 /*break*/, 4];
                            case 4: return [2 /*return*/];
                        }
                    });
                });
            }
            function stopVoiceRecording(cancel) {
                if (cancel === void 0) { cancel = false; }
                cancelVoiceOnStop = !!cancel;
                if (voiceRecorder && voiceRecorder.state !== 'inactive') {
                    if (voiceButton)
                        voiceButton.disabled = true;
                    if (voiceTime)
                        voiceTime.textContent = cancel ? 'Cancelling recording…' : 'Preparing voice note…';
                    voiceRecorder.stop();
                }
                else {
                    stopVoiceTracks();
                    resetVoiceUI();
                }
            }
            function pickDeviceContact() {
                return __awaiter(this, void 0, void 0, function () {
                    var picker, selected, contact, first, name_1, phone, email, error_5;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (!FX.user)
                                    return [2 /*return*/, toast('Sign in to share a contact.')];
                                picker = (_a = navigator.contacts) === null || _a === void 0 ? void 0 : _a.select;
                                if (typeof picker !== 'function') {
                                    contactForm.hidden = false;
                                    toast('Your browser does not provide the device contact picker. You can add the contact details manually.');
                                    return [2 /*return*/];
                                }
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, picker.call(navigator.contacts, ['name', 'tel', 'email'], { multiple: false })];
                            case 2:
                                selected = _b.sent();
                                if (!(selected === null || selected === void 0 ? void 0 : selected.length))
                                    return [2 /*return*/];
                                contact = selected[0] || {};
                                first = function (value) { return Array.isArray(value) ? (value.find(Boolean) || '') : (value || ''); };
                                name_1 = String(first(contact.name) || 'Frnxup contact').trim();
                                phone = String(first(contact.tel)).trim();
                                email = String(first(contact.email)).trim();
                                if (!phone && !email)
                                    return [2 /*return*/, toast('The selected contact has no phone number or email to share.')];
                                pending.push({ type: 'contact', contact: { name: name_1, phone: phone, email: email } });
                                updatePending();
                                toast('Contact added. It will be shared when you post your comment.');
                                return [3 /*break*/, 4];
                            case 3:
                                error_5 = _b.sent();
                                if (error_5.name === 'AbortError')
                                    return [2 /*return*/];
                                toast(error_5.name === 'NotAllowedError' ? 'Contact access was not granted. You can try again or add a contact manually.' : error_5.message || 'Could not open your device contacts.');
                                return [3 /*break*/, 4];
                            case 4: return [2 /*return*/];
                        }
                    });
                });
            }
            function submit(event) {
                return __awaiter(this, void 0, void 0, function () {
                    var body, attachments, resolvedMentions, payload, _a, data, error, posted, targetParent, parentPage, error_6;
                    var _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                event.preventDefault();
                                if (!FX.user) {
                                    location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                                    return [2 /*return*/];
                                }
                                body = input.value.trim();
                                if (!body && !pending.length)
                                    return [2 /*return*/];
                                if (body.length > 2000)
                                    return [2 /*return*/, toast('Comments can contain up to 2,000 characters.')];
                                send.disabled = true;
                                send.textContent = '…';
                                _c.label = 1;
                            case 1:
                                _c.trys.push([1, 5, 6, 7]);
                                return [4 /*yield*/, uploadPending()];
                            case 2:
                                attachments = _c.sent();
                                // Resolve manually typed @handles as well as suggestion-picked mentions.
                                // Only active Frnxup profiles receive a saved ID and clickable profile link.
                                return [4 /*yield*/, hydrateMentionProfiles([{ body: body, mentions: mentions }], false)];
                            case 3:
                                // Resolve manually typed @handles as well as suggestion-picked mentions.
                                // Only active Frnxup profiles receive a saved ID and clickable profile link.
                                _c.sent();
                                resolvedMentions = mentionMetadataForBody(body, mentions);
                                payload = { post_id: (context.type === 'post' || context.type === 'reel') ? context.id : null, context_type: context.type, context_id: context.id, user_id: FX.user.id, actor_page_id: ((_b = FX.activePageId) === null || _b === void 0 ? void 0 : _b.call(FX)) || null, parent_id: replyTarget, body: body, attachments: attachments, mentions: resolvedMentions };
                                return [4 /*yield*/, FX.client.from('post_comments').insert(payload).select('id,post_id,context_type,context_id,user_id,actor_page_id,parent_id,body,attachments,mentions,status,created_at').single()];
                            case 4:
                                _a = _c.sent(), data = _a.data, error = _a.error;
                                if (error)
                                    throw error;
                                posted = prepareRows([data])[0];
                                posted.profiles = profileCache.get(FX.user.id) || null;
                                if (posted.actor_page_id && window.FXCreatorPage && String(window.FXCreatorPage.id) === String(posted.actor_page_id)) {
                                    posted.actor_page = window.FXCreatorPage;
                                    actorPageCache.set(String(posted.actor_page_id), window.FXCreatorPage);
                                }
                                targetParent = replyTarget;
                                if (targetParent) {
                                    rows.push(posted);
                                    replyCounts.set(targetParent, (replyCounts.get(targetParent) || 0) + 1);
                                    parentPage = replyPages.get(targetParent) || { offset: 0, loaded: 0, loading: false, hasMore: true };
                                    parentPage.loaded += 1;
                                    replyPages.set(targetParent, parentPage);
                                }
                                else {
                                    rows.push(posted);
                                    rootOffset += 1;
                                }
                                input.value = '';
                                pending = [];
                                mentions = [];
                                replyTarget = null;
                                replyContext.hidden = true;
                                replyContext.innerHTML = '';
                                input.placeholder = 'Write a comment… use @ to mention someone';
                                updatePending();
                                invalidateCache();
                                renderList({ scrollToBottom: true });
                                cacheDiscussion();
                                window.dispatchEvent(new CustomEvent('frnxup:comment-added', { detail: { type: context.type, id: context.id } }));
                                hydrateProfiles([posted.user_id]).catch(function () { });
                                hydrateActorPages([posted]).catch(function () { });
                                hydrateMentionProfiles([posted]).catch(function () { });
                                fetchReplyCounts([posted.id]).catch(function () { });
                                fetchReactions([posted.id]).catch(function () { });
                                return [3 /*break*/, 7];
                            case 5:
                                error_6 = _c.sent();
                                toast(error_6.message || 'Your comment could not be posted.');
                                return [3 /*break*/, 7];
                            case 6:
                                send.disabled = false;
                                send.textContent = '➤';
                                return [7 /*endfinally*/];
                            case 7: return [2 /*return*/];
                        }
                    });
                });
            }
            function react(id, key) {
                return __awaiter(this, void 0, void 0, function () {
                    var current, error, error;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                if (!FX.user)
                                    return [2 /*return*/, toast('Sign in to react to comments.')];
                                current = (reactions.get(id) || []).find(function (r) { return r.user_reaction; });
                                if (!((current === null || current === void 0 ? void 0 : current.reaction) === key)) return [3 /*break*/, 2];
                                return [4 /*yield*/, FX.client.from('comment_reactions').delete().eq('comment_id', id).eq('user_id', FX.user.id)];
                            case 1:
                                error = (_b.sent()).error;
                                if (error)
                                    throw error;
                                return [3 /*break*/, 4];
                            case 2: return [4 /*yield*/, FX.client.from('comment_reactions').upsert({ comment_id: id, user_id: FX.user.id, actor_page_id: ((_a = FX.activePageId) === null || _a === void 0 ? void 0 : _a.call(FX)) || null, reaction: key }, { onConflict: 'comment_id,user_id' })];
                            case 3:
                                error = (_b.sent()).error;
                                if (error)
                                    throw error;
                                _b.label = 4;
                            case 4:
                                invalidateCache();
                                return [4 /*yield*/, fetchReactions([id])];
                            case 5:
                                _b.sent();
                                cacheDiscussion();
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function handleAction(button) {
                return __awaiter(this, void 0, void 0, function () {
                    var id, row, next, resolvedMentions, error, error, url, e_1, reason, error;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                id = button.dataset.fxEdit || button.dataset.fxDelete || button.dataset.fxReply || button.dataset.fxShare || button.dataset.fxReport;
                                row = rows.find(function (item) { return item.id === id; });
                                if (!row)
                                    return [2 /*return*/];
                                if (button.hasAttribute('data-fx-reply'))
                                    return [2 /*return*/, setReply(row)];
                                if (!button.hasAttribute('data-fx-edit')) return [3 /*break*/, 3];
                                if (!FX.user || row.user_id !== FX.user.id)
                                    return [2 /*return*/, toast('You can only edit your own comments.')];
                                next = prompt('Edit your comment', row.body || '');
                                if (next === null)
                                    return [2 /*return*/];
                                if (!next.trim() && !(row.attachments || []).length)
                                    return [2 /*return*/, toast('A comment needs text or an attachment.')];
                                return [4 /*yield*/, hydrateMentionProfiles([{ body: next.trim(), mentions: row.mentions || [] }], false)];
                            case 1:
                                _a.sent();
                                resolvedMentions = mentionMetadataForBody(next.trim(), row.mentions || []);
                                return [4 /*yield*/, FX.client.from('post_comments').update({ body: next.trim(), mentions: resolvedMentions }).eq('id', id).eq('user_id', FX.user.id)];
                            case 2:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                row.body = next.trim();
                                row.mentions = resolvedMentions;
                                invalidateCache();
                                renderList({ preserveScroll: true });
                                cacheDiscussion();
                                hydrateMentionProfiles([row]).catch(function () { });
                                return [2 /*return*/];
                            case 3:
                                if (!button.hasAttribute('data-fx-delete')) return [3 /*break*/, 5];
                                if (!FX.user || row.user_id !== FX.user.id)
                                    return [2 /*return*/, toast('You can only delete your own comments.')];
                                if (!confirm('Delete this comment? Replies will remain in the thread.'))
                                    return [2 /*return*/];
                                return [4 /*yield*/, FX.client.from('post_comments').update({ body: 'This comment was deleted.', status: 'deleted' }).eq('id', id).eq('user_id', FX.user.id)];
                            case 4:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                row.body = 'This comment was deleted.';
                                row.status = 'deleted';
                                invalidateCache();
                                renderList({ preserveScroll: true });
                                cacheDiscussion();
                                return [2 /*return*/];
                            case 5:
                                if (!button.hasAttribute('data-fx-share')) return [3 /*break*/, 11];
                                url = "".concat(location.origin).concat(location.pathname).concat(location.search, "#fx-comment-").concat(id);
                                if (!navigator.share) return [3 /*break*/, 9];
                                _a.label = 6;
                            case 6:
                                _a.trys.push([6, 8, , 9]);
                                return [4 /*yield*/, navigator.share({ title: 'Frnxup comment', url: url })];
                            case 7:
                                _a.sent();
                                return [2 /*return*/];
                            case 8:
                                e_1 = _a.sent();
                                if (e_1.name === 'AbortError')
                                    return [2 /*return*/];
                                return [3 /*break*/, 9];
                            case 9: return [4 /*yield*/, navigator.clipboard.writeText(url)];
                            case 10:
                                _a.sent();
                                toast('Comment link copied.');
                                return [2 /*return*/];
                            case 11:
                                if (!button.hasAttribute('data-fx-report')) return [3 /*break*/, 13];
                                if (!FX.user)
                                    return [2 /*return*/];
                                reason = prompt('Why are you reporting this comment?');
                                if (!(reason === null || reason === void 0 ? void 0 : reason.trim()))
                                    return [2 /*return*/];
                                return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'comment', target_id: id, reason: reason.trim() })];
                            case 12:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                toast('Comment reported.');
                                _a.label = 13;
                            case 13: return [2 /*return*/];
                        }
                    });
                });
            }
            var contextType, contextId, list, form, input, send, countNode, replyContext, mentionBox, pendingBox, contactForm, context, rows, reactions, replyCounts, replyPages, replyTarget, pending, mentions, mentionQueryToken, disposed, rootOffset, rootHasMore, rootLoading, sortMode, lazyMediaObserver, cacheKey, voiceRecorder, voiceStream, voiceChunks, voiceTimer, voiceStartedAt, cancelVoiceOnStop, voiceButton, voiceStatus, voiceTime, voiceCancel, sortControl, note, cached;
            var _this = this;
            var _a;
            if (config === void 0) { config = {}; }
            return __generator(this, function (_b) {
                // The comments component receives discussion identifiers only. It never
                // receives or queries the parent post body, photos, video or Reel metadata.
                config = {
                    type: config.type,
                    contextId: config.contextId || config.id,
                    title: config.title,
                    scrollToLatest: config.scrollToLatest,
                    onCountChange: typeof config.onCountChange === 'function' ? config.onCountChange : null
                };
                contextType = String(config.type || 'post').toLowerCase();
                contextId = String(config.contextId || '');
                if (!ALLOWED_CONTEXTS.has(contextType) || !contextId)
                    throw new Error('A valid Frnxup comment context is required.');
                root.innerHTML = shellMarkup(config.title || (contextType === 'reel' ? 'Reel comments' : contextType === 'room' ? 'Room comments' : contextType === 'group' ? 'Group comments' : 'Comments'));
                list = $('[data-fx-comment-list]', root);
                form = $('[data-fx-comment-form]', root);
                input = $('[data-fx-comment-input]', root);
                send = $('[type="submit"]', form);
                countNode = $('[data-fx-comment-count]', root);
                replyContext = $('[data-fx-reply-context]', root);
                mentionBox = $('[data-fx-mention-suggestions]', root);
                pendingBox = $('[data-fx-pending]', root);
                contactForm = $('[data-fx-contact-form]', root);
                context = { type: contextType, id: contextId };
                rows = [];
                reactions = new Map();
                replyCounts = new Map();
                replyPages = new Map();
                replyTarget = null;
                pending = [];
                mentions = [];
                mentionQueryToken = 0;
                disposed = false;
                rootOffset = 0;
                rootHasMore = true;
                rootLoading = false;
                sortMode = 'relevant';
                lazyMediaObserver = null;
                cacheKey = "".concat(context.type, ":").concat(context.id, ":").concat(((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id) || 'anon');
                voiceRecorder = null;
                voiceStream = null;
                voiceChunks = [];
                voiceTimer = null;
                voiceStartedAt = 0;
                cancelVoiceOnStop = false;
                voiceButton = $('[data-fx-record-voice]', root);
                voiceStatus = $('[data-fx-voice-status]', root);
                voiceTime = $('[data-fx-voice-time]', root);
                voiceCancel = $('[data-fx-cancel-record]', root);
                form.addEventListener('submit', submit);
                sortControl = $('[data-fx-comment-sort]', root);
                sortControl === null || sortControl === void 0 ? void 0 : sortControl.addEventListener('change', function () { sortMode = sortControl.value === 'newest' ? 'newest' : 'relevant'; renderList({ preserveScroll: true }); });
                input.addEventListener('input', function () {
                    var match = input.value.slice(0, input.selectionStart).match(/(?:^|[^A-Za-z0-9_@])@([A-Za-z0-9_]{0,24})$/);
                    if (match)
                        findMentions(match[1]);
                    else
                        mentionBox.hidden = true;
                });
                input.addEventListener('keydown', function (event) { if (event.key === 'Escape') {
                    mentionBox.hidden = true;
                } });
                root.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
                    var profileMention, profileId, target, moreToggle, menu, earlier, replies, retry, lazyLink, attachmentPath, popup, url, error_7, pick, kind, inputFile, contactBtn, name_2, phone, email, rm, mention, username, before, lastAt, tokenStart, key_1, reaction, error_8, reply, error_9, reactBtn, tray, saveContact, comment, item, vcardEscape, lines, blob, url_1, a;
                    var _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                profileMention = event.target.closest('a[data-fx-mentioned-profile]');
                                if (profileMention) {
                                    profileId = profileMention.dataset.fxMentionedProfile;
                                    target = "/Dashboard/profile.html?id=".concat(encodeURIComponent(profileId));
                                    if (profileId) {
                                        event.preventDefault();
                                        location.assign(target);
                                    }
                                    return [2 /*return*/];
                                }
                                moreToggle = event.target.closest('[data-fx-more-toggle]');
                                if (moreToggle) {
                                    menu = $("[data-fx-more-menu=\"".concat(CSS.escape(moreToggle.dataset.fxMoreToggle), "\"]"), root);
                                    if (menu) {
                                        menu.hidden = !menu.hidden;
                                        moreToggle.setAttribute('aria-expanded', String(!menu.hidden));
                                    }
                                    return [2 /*return*/];
                                }
                                earlier = event.target.closest('[data-fx-load-earlier]');
                                if (!earlier) return [3 /*break*/, 2];
                                return [4 /*yield*/, loadEarlierRoots()];
                            case 1:
                                _b.sent();
                                return [2 /*return*/];
                            case 2:
                                replies = event.target.closest('[data-fx-load-replies]');
                                if (!replies) return [3 /*break*/, 4];
                                return [4 /*yield*/, loadReplies(replies.dataset.fxLoadReplies)];
                            case 3:
                                _b.sent();
                                return [2 /*return*/];
                            case 4:
                                retry = event.target.closest('[data-fx-retry]');
                                if (!retry) return [3 /*break*/, 6];
                                invalidateCache();
                                return [4 /*yield*/, loadInitial().catch(function (error) { return toast(error.message); })];
                            case 5:
                                _b.sent();
                                return [2 /*return*/];
                            case 6:
                                lazyLink = event.target.closest('[data-fx-lazy-link]');
                                if (!lazyLink) return [3 /*break*/, 11];
                                attachmentPath = lazyLink.dataset.fxAttachmentPath || lazyLink.dataset.fxLazyPath;
                                if (!(attachmentPath && (lazyLink.getAttribute('href') === '#' || lazyLink.dataset.fxAttachmentPath))) return [3 /*break*/, 11];
                                event.preventDefault();
                                popup = window.open('about:blank', '_blank');
                                if (popup)
                                    popup.opener = null;
                                _b.label = 7;
                            case 7:
                                _b.trys.push([7, 9, , 10]);
                                return [4 /*yield*/, getCachedMediaUrl(attachmentPath)];
                            case 8:
                                url = _b.sent();
                                if (url && popup)
                                    popup.location.href = url;
                                else if (url) {
                                    lazyLink.href = url;
                                    toast('Attachment is ready. Tap it again to open.');
                                }
                                else {
                                    popup === null || popup === void 0 ? void 0 : popup.close();
                                    toast('This attachment could not be opened. Check its storage access.');
                                }
                                return [3 /*break*/, 10];
                            case 9:
                                error_7 = _b.sent();
                                popup === null || popup === void 0 ? void 0 : popup.close();
                                toast(error_7.message || 'This attachment could not be opened.');
                                return [3 /*break*/, 10];
                            case 10: return [2 /*return*/];
                            case 11:
                                pick = event.target.closest('[data-fx-pick]');
                                if (pick) {
                                    kind = pick.dataset.fxPick;
                                    inputFile = $("[data-fx-input=\"".concat(kind, "\"]"), root);
                                    inputFile === null || inputFile === void 0 ? void 0 : inputFile.click();
                                    return [2 /*return*/];
                                }
                                contactBtn = event.target.closest('[data-fx-contact]');
                                if (!contactBtn) return [3 /*break*/, 13];
                                return [4 /*yield*/, pickDeviceContact()];
                            case 12:
                                _b.sent();
                                return [2 /*return*/];
                            case 13:
                                if (!event.target.closest('[data-fx-record-voice]')) return [3 /*break*/, 17];
                                if (!((voiceRecorder === null || voiceRecorder === void 0 ? void 0 : voiceRecorder.state) === 'recording')) return [3 /*break*/, 14];
                                stopVoiceRecording(false);
                                return [3 /*break*/, 16];
                            case 14: return [4 /*yield*/, startVoiceRecording()];
                            case 15:
                                _b.sent();
                                _b.label = 16;
                            case 16: return [2 /*return*/];
                            case 17:
                                if (event.target.closest('[data-fx-cancel-record]')) {
                                    stopVoiceRecording(true);
                                    return [2 /*return*/];
                                }
                                if (event.target.closest('[data-fx-contact-cancel]')) {
                                    contactForm.hidden = true;
                                    return [2 /*return*/];
                                }
                                if (event.target.closest('[data-fx-contact-save]')) {
                                    name_2 = $('[data-fx-contact-name]', root).value.trim(), phone = $('[data-fx-contact-phone]', root).value.trim(), email = $('[data-fx-contact-email]', root).value.trim();
                                    if (!name_2 || (!phone && !email))
                                        return [2 /*return*/, toast('Enter a contact name and at least a phone number or email.')];
                                    pending.push({ type: 'contact', contact: { name: name_2, phone: phone, email: email } });
                                    contactForm.hidden = true;
                                    updatePending();
                                    return [2 /*return*/];
                                }
                                rm = event.target.closest('[data-fx-remove-pending]');
                                if (rm) {
                                    pending.splice(Number(rm.dataset.fxRemovePending), 1);
                                    updatePending();
                                    return [2 /*return*/];
                                }
                                mention = event.target.closest('[data-fx-mention-id]');
                                if (mention) {
                                    username = mention.dataset.fxMentionName;
                                    before = input.value.slice(0, input.selectionStart);
                                    lastAt = before.lastIndexOf('@');
                                    tokenStart = lastAt >= 0 ? lastAt : before.length;
                                    input.setRangeText("@".concat(username, " "), tokenStart, input.selectionStart, 'end');
                                    key_1 = normalizeHandle(username);
                                    mentions = mentions.filter(function (item) { return normalizeHandle(item.username) !== key_1; });
                                    mentions.push({ id: mention.dataset.fxMentionId, username: key_1 });
                                    setMentionProfile(key_1, mention.dataset.fxMentionId);
                                    mentionBox.hidden = true;
                                    input.focus();
                                    return [2 /*return*/];
                                }
                                reaction = event.target.closest('[data-fx-reaction]');
                                if (!reaction) return [3 /*break*/, 22];
                                _b.label = 18;
                            case 18:
                                _b.trys.push([18, 20, , 21]);
                                return [4 /*yield*/, react(reaction.dataset.fxReactionId, reaction.dataset.fxReaction)];
                            case 19:
                                _b.sent();
                                return [3 /*break*/, 21];
                            case 20:
                                error_8 = _b.sent();
                                toast(error_8.message);
                                return [3 /*break*/, 21];
                            case 21: return [2 /*return*/];
                            case 22:
                                reply = event.target.closest('[data-fx-reply], [data-fx-edit], [data-fx-delete], [data-fx-share], [data-fx-report]');
                                if (!reply) return [3 /*break*/, 27];
                                _b.label = 23;
                            case 23:
                                _b.trys.push([23, 25, , 26]);
                                return [4 /*yield*/, handleAction(reply)];
                            case 24:
                                _b.sent();
                                return [3 /*break*/, 26];
                            case 25:
                                error_9 = _b.sent();
                                toast(error_9.message);
                                return [3 /*break*/, 26];
                            case 26: return [2 /*return*/];
                            case 27:
                                reactBtn = event.target.closest('[data-fx-react]');
                                if (reactBtn) {
                                    tray = $("[data-fx-tray=\"".concat(CSS.escape(reactBtn.dataset.fxReact), "\"]"), root);
                                    if (tray)
                                        tray.hidden = !tray.hidden;
                                    return [2 /*return*/];
                                }
                                saveContact = event.target.closest('[data-fx-save-contact]');
                                if (saveContact) {
                                    comment = rows.find(function (r) { return r.id === saveContact.dataset.fxSaveContact; });
                                    item = (_a = comment === null || comment === void 0 ? void 0 : comment._attachments) === null || _a === void 0 ? void 0 : _a[Number(saveContact.dataset.fxContactIndex)];
                                    if (!item || item.type !== 'contact')
                                        return [2 /*return*/];
                                    vcardEscape = function (value) { return String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;'); };
                                    lines = ['BEGIN:VCARD', 'VERSION:3.0', "FN:".concat(vcardEscape(item.name)), item.phone ? "TEL:".concat(vcardEscape(item.phone)) : '', item.email ? "EMAIL:".concat(vcardEscape(item.email)) : '', 'END:VCARD'].filter(Boolean);
                                    blob = new Blob([lines.join('\r\n')], { type: 'text/vcard' });
                                    url_1 = URL.createObjectURL(blob);
                                    a = document.createElement('a');
                                    a.href = url_1;
                                    a.download = "".concat((item.name || 'contact').replace(/[^a-z0-9_-]/gi, '_'), ".vcf");
                                    a.click();
                                    setTimeout(function () { return URL.revokeObjectURL(url_1); }, 5000);
                                    return [2 /*return*/];
                                }
                                if (event.target.closest('[data-fx-cancel-reply]')) {
                                    replyTarget = null;
                                    replyContext.hidden = true;
                                    replyContext.innerHTML = '';
                                    input.placeholder = 'Write a comment… use @ to mention someone';
                                }
                                return [2 /*return*/];
                        }
                    });
                }); });
                root.querySelectorAll('[data-fx-input]').forEach(function (fileInput) { return fileInput.addEventListener('change', function () {
                    var kind = fileInput.dataset.fxInput;
                    for (var _i = 0, _a = __spreadArray([], (fileInput.files || []), true); _i < _a.length; _i++) {
                        var file = _a[_i];
                        try {
                            var inferred = classifyFile(file);
                            if (kind === 'gif' && inferred !== 'gif')
                                throw new Error('Choose a GIF file.');
                            if (kind === 'image' && inferred !== 'image')
                                throw new Error('Choose an image file.');
                            if (kind === 'video' && inferred !== 'video')
                                throw new Error('Choose a video file.');
                            if (kind === 'audio' && inferred !== 'audio')
                                throw new Error('Choose an audio file.');
                            if (kind === 'document' && inferred !== 'document')
                                throw new Error('Choose a supported document.');
                            var limit = (inferred === 'document' || inferred === 'audio') ? 25 * 1024 * 1024 : 100 * 1024 * 1024;
                            if (file.size > limit)
                                throw new Error("".concat(inferred === 'document' ? 'Documents' : inferred === 'audio' ? 'Audio files' : 'Media', " must be ").concat(limit / (1024 * 1024), " MB or smaller."));
                            if (pending.length >= 10)
                                throw new Error('You can attach up to 10 items to one comment.');
                            pending.push({ type: inferred, file: file });
                        }
                        catch (error) {
                            toast(error.message);
                        }
                    }
                    fileInput.value = '';
                    updatePending();
                }); });
                if (!FX.user) {
                    input.disabled = true;
                    send.disabled = true;
                    root.querySelectorAll('[data-fx-pick],[data-fx-contact],[data-fx-record-voice]').forEach(function (b) { return b.disabled = true; });
                    note = $('[data-fx-comment-note]', root);
                    note.hidden = false;
                    note.innerHTML = "<a href=\"/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search), "\">Sign in</a> to comment, reply or attach media.");
                }
                cached = discussionCache.get(cacheKey);
                if (cached && Date.now() - cached.at < DISCUSSION_CACHE_TTL) {
                    rows = cloneRows(cached.rows);
                    rootOffset = cached.rootOffset;
                    rootHasMore = cached.rootHasMore;
                    replyCounts = new Map(cached.replyCounts || []);
                    replyPages = new Map(cached.replyPages || []);
                    reactions = new Map(cached.reactions || []);
                    rootLoading = false;
                    renderList({ scrollToBottom: config.scrollToLatest !== false });
                    hydrateProfiles(rows.map(function (row) { return row.user_id; })).catch(function () { });
                    hydrateActorPages(rows).catch(function () { });
                    hydrateMentionProfiles(rows).catch(function () { });
                    // If a cache becomes stale during this visit, refresh it in the background.
                    window.setTimeout(function () { if (!disposed && Date.now() - cached.at >= DISCUSSION_CACHE_TTL) {
                        invalidateCache();
                        loadInitial().catch(function () { });
                    } }, DISCUSSION_CACHE_TTL);
                }
                else {
                    loadInitial().catch(function (error) { if (!disposed)
                        toast(error.message || 'Comments could not be loaded.'); });
                }
                return [2 /*return*/, { refresh: function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                            invalidateCache();
                            rows = [];
                            rootOffset = 0;
                            rootHasMore = true;
                            replyCounts.clear();
                            replyPages.clear();
                            reactions.clear();
                            return [2 /*return*/, loadInitial()];
                        }); }); }, dispose: function () { disposed = true; form.removeEventListener('submit', submit); lazyMediaObserver === null || lazyMediaObserver === void 0 ? void 0 : lazyMediaObserver.disconnect(); if ((voiceRecorder === null || voiceRecorder === void 0 ? void 0 : voiceRecorder.state) === 'recording')
                            stopVoiceRecording(true);
                        else
                            stopVoiceTracks(); if (voiceTimer)
                            clearInterval(voiceTimer); } }];
            });
        });
    }
    function openModal(config) {
        if (config === void 0) { config = {}; }
        closeModal();
        // Whitelist the only data the comments panel is allowed to receive.
        // Parent-post text/media/author fields are deliberately discarded.
        var discussionConfig = {
            type: config.type,
            contextId: config.contextId || config.id,
            title: config.title,
            scrollToLatest: config.scrollToLatest,
            onCountChange: typeof config.onCountChange === 'function' ? config.onCountChange : null
        };
        var modal = document.createElement('div');
        modal.className = 'fx-unified-comments-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = "<button class=\"fx-unified-comments-backdrop\" type=\"button\" data-fx-modal-close aria-label=\"Close comments\"></button><div class=\"fx-unified-comments-panel\"><div class=\"fx-unified-modal-top\"><span></span><button type=\"button\" data-fx-modal-close aria-label=\"Close comments\">\u00D7</button></div><div data-fx-modal-content></div></div>";
        document.body.appendChild(modal);
        document.body.classList.add('fx-comments-open');
        activeModal = modal;
        modal.querySelectorAll('[data-fx-modal-close]').forEach(function (button) { return button.addEventListener('click', closeModal); });
        mount($('[data-fx-modal-content]', modal), discussionConfig).then(function (instance) { if (!modal.isConnected)
            instance.dispose();
        else
            modal._dispose = instance.dispose; }).catch(function (error) { var host = $('[data-fx-modal-content]', modal); if (host.isConnected)
            host.innerHTML = "<div class=\"fx-unified-empty\">".concat(esc(error.message || 'Comments could not be loaded.'), "</div>"); });
        var closeOnEscape = function (event) { if (event.key === 'Escape')
            closeModal(); };
        modal._closeOnEscape = closeOnEscape;
        document.addEventListener('keydown', closeOnEscape);
        return modal;
    }
    function closeModal() { var _a; if (!activeModal)
        return; document.removeEventListener('keydown', activeModal._closeOnEscape); (_a = activeModal._dispose) === null || _a === void 0 ? void 0 : _a.call(activeModal); activeModal.remove(); activeModal = null; document.body.classList.remove('fx-comments-open'); }
    window.FrnxupComments = { mount: mount, openModal: openModal, closeModal: closeModal };
})();
