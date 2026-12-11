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
    var ALLOWED_CONTEXTS = new Set(['post', 'reel', 'room', 'group', 'media', 'room_media', 'ad']);
    var activeModal = null;
    var ROOT_PAGE_SIZE = 25;
    var REPLY_PAGE_SIZE = 20;
    var DISCUSSION_CACHE_TTL = 90 * 1000;
    var discussionCache = new Map();
    var signedMediaCache = new Map();
    var profileCache = new Map();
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
                var _b = __read(_a, 2), username = _b[0], id = _b[1];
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
        return __spreadArray([], __read(result), false);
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
        return "<section class=\"fx-unified-comments\" aria-label=\"".concat(esc(title), "\">\n      <header class=\"fx-unified-comments-head\"><div><h2>").concat(esc(title), "</h2><small data-fx-comment-count>Opening discussion\u2026</small></div></header>\n      <div class=\"fx-unified-sortbar\"><label for=\"fx-comment-sort\">Sort comments</label><select id=\"fx-comment-sort\" data-fx-comment-sort aria-label=\"Sort comments\"><option value=\"relevant\">Most relevant</option><option value=\"newest\">Newest</option></select></div>\n      <div class=\"fx-unified-thread\" data-fx-comment-list aria-live=\"polite\" aria-busy=\"true\">\n        <div class=\"fx-comment-skeleton\" aria-hidden=\"true\"><i></i><span><b></b><em></em></span></div>\n        <div class=\"fx-comment-skeleton\" aria-hidden=\"true\"><i></i><span><b></b><em></em></span></div>\n        <div class=\"fx-comment-skeleton\" aria-hidden=\"true\"><i></i><span><b></b><em></em></span></div>\n      </div>\n      <form class=\"fx-unified-composer\" data-fx-comment-form>\n        <div class=\"fx-unified-reply-context\" data-fx-reply-context hidden></div>\n        <div class=\"fx-unified-mention-suggestions\" data-fx-mention-suggestions hidden></div>\n        <div class=\"fx-unified-compose-top\">\n          <div class=\"fx-unified-compose-box\">\n            <textarea data-fx-comment-input maxlength=\"2000\" rows=\"2\" placeholder=\"Write a comment\u2026 use @ to mention someone\" aria-label=\"Write a comment\"></textarea>\n            <button class=\"fx-unified-send\" type=\"submit\" aria-label=\"Post comment\" title=\"Post comment\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m4 4 17 8-17 8 3-8z\"/><path d=\"M7 12h14\"/></svg></button>\n            <div class=\"fx-unified-compose-tools\" role=\"group\" aria-label=\"Add to comment\">\n              <button class=\"fx-comment-tool fx-comment-emoji-button\" type=\"button\" data-fx-emoji-toggle aria-label=\"Open emoji library\" title=\"Emoji\">😀</button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"image\" aria-label=\"Add photo\" title=\"Photo\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><circle cx=\"8.5\" cy=\"9\" r=\"1.5\"/><path d=\"m21 15-5-5L5 20\"/></svg></button>\n              <button class=\"fx-comment-tool fx-comment-tool-gif\" type=\"button\" data-fx-pick=\"gif\" aria-label=\"Add GIF\" title=\"GIF\"><span aria-hidden=\"true\">GIF</span></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"video\" aria-label=\"Add video\" title=\"Video\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"m10 9 5 3-5 3z\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-record-voice aria-label=\"Record voice note\" title=\"Voice note\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"12\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"audio\" aria-label=\"Add audio\" title=\"Audio\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-pick=\"document\" aria-label=\"Attach document\" title=\"Document\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z\"/><path d=\"M14 2v6h6M8 13h8M8 17h8\"/></svg></button>\n              <button class=\"fx-comment-tool\" type=\"button\" data-fx-contact aria-label=\"Share contact\" title=\"Share contact\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2\"/><circle cx=\"10\" cy=\"7\" r=\"4\"/><path d=\"M19 8v6m-3-3h6\"/></svg></button>\n            </div>\n          </div>\n        </div>\n        <div class=\"fx-unified-voice-status\" data-fx-voice-status hidden aria-live=\"polite\"><span class=\"fx-unified-record-dot\"></span><span data-fx-voice-time>Ready to record</span><button type=\"button\" data-fx-cancel-record hidden>Cancel</button></div>\n        <input type=\"file\" data-fx-input=\"image\" accept=\"image/*\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"gif\" accept=\"image/gif\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"video\" accept=\"video/*\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"audio\" accept=\"audio/*\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"document\" accept=\".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp,application/pdf,text/plain\" multiple hidden>\n        <input type=\"file\" data-fx-input=\"emoji\" accept=\"image/png,image/jpeg,image/webp,image/gif\" multiple hidden>\n        <div class=\"fx-unified-pending\" data-fx-pending hidden></div>\n        <div class=\"fx-unified-contact\" data-fx-contact-form hidden><p>Device contact selection is unavailable in this browser. Add a contact card manually instead.</p><label>Contact name<input data-fx-contact-name maxlength=\"100\" autocomplete=\"name\"></label><label>Phone number<input data-fx-contact-phone maxlength=\"40\" inputmode=\"tel\" autocomplete=\"tel\"></label><label>Email address<input data-fx-contact-email type=\"email\" maxlength=\"160\" autocomplete=\"email\"></label><div><button type=\"button\" data-fx-contact-cancel>Cancel</button><button type=\"button\" data-fx-contact-save>Add contact card</button></div></div>\n        <p class=\"fx-unified-composer-note\" data-fx-comment-note hidden></p>\n      </form>\n    </section>");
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
                return (data || []).map(function (row) { return (__assign(__assign({}, row), { _attachments: Array.isArray(row.attachments) ? row.attachments.map(function (item) { return (__assign({}, item)); }) : [] })); });
            }
            function cloneRows(data) {
                return (data || []).map(function (row) { return (__assign(__assign({}, row), { profiles: row.profiles ? __assign({}, row.profiles) : null, attachments: Array.isArray(row.attachments) ? row.attachments.map(function (item) { return (__assign({}, item)); }) : [], _attachments: Array.isArray(row._attachments) ? row._attachments.map(function (item) { return (__assign({}, item)); }) : [] })); });
            }
            function renderComment(comment) {
                var _a, _b, _c;
                var mine = !!FX.user && comment.user_id === FX.user.id;
                var profile = comment.profiles || {};
                var name = profile.display_name || profile.username || 'Frnxup member';
                var avatarPath = profile.avatar_path || '';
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
                return "<article class=\"fx-unified-comment\" id=\"fx-comment-".concat(comment.id, "\" data-fx-comment=\"").concat(comment.id, "\">\n        <div class=\"fx-unified-comment-main\"><div class=\"fx-unified-avatar\">").concat(avatarMarkup, "</div>\n          <div class=\"fx-unified-comment-content\"><div class=\"fx-unified-comment-bubble\"><div class=\"fx-unified-comment-byline\"><b>").concat(esc(name), "</b><time datetime=\"").concat(esc(comment.created_at), "\">").concat(esc(FX.relative(comment.created_at)), "</time>").concat(mine ? '<small>You</small>' : '', "</div><div class=\"fx-unified-comment-text ").concat(deleted ? 'deleted' : '', "\">").concat(deleted ? 'This comment was deleted.' : bodyMarkup(comment.body, comment.mentions), "</div>").concat(attachments ? "<div class=\"fx-unified-attachments\">".concat(attachments, "</div>") : '', "</div>\n            ").concat(actions).concat(replyControl).concat(reactionTray, "\n          </div></div>\n        ").concat(children.length ? "<div class=\"fx-unified-children\">".concat(children.map(renderComment).join(''), "</div>") : '', "\n      </article>");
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
                list.innerHTML = "".concat(pager).concat(tree.length ? tree.map(renderComment).join('') : (rootLoading ? '<div class="fx-unified-empty">Loading comments…</div>' : '<div class="fx-unified-empty fx-unified-empty-illustrated"><svg viewBox="0 0 120 86" role="img" aria-label="Two empty chat bubbles" focusable="false"><path class="fx-empty-bubble-back" d="M13 12c0-7 6-12 13-12h39c8 0 14 6 14 14v19c0 8-6 14-14 14H47L31 59V47h-5c-7 0-13-6-13-14V12Z"/><circle class="fx-empty-bubble-dot-back" cx="36" cy="24" r="3.5"/><circle class="fx-empty-bubble-dot-back" cx="48" cy="24" r="3.5"/><circle class="fx-empty-bubble-dot-back" cx="60" cy="24" r="3.5"/><path class="fx-empty-bubble-front" d="M48 36c0-8 6-14 14-14h39c8 0 14 6 14 14v19c0 8-6 14-14 14h-7v12L77 71H62c-8 0-14-6-14-14V36Z"/><circle class="fx-empty-bubble-dot-front" cx="70" cy="48" r="3.5"/><circle class="fx-empty-bubble-dot-front" cx="82" cy="48" r="3.5"/><circle class="fx-empty-bubble-dot-front" cx="94" cy="48" r="3.5"/><path class="fx-empty-spark" d="m110 13 3-7m-1 15 7-2m-15-7 1-7"/></svg><span>No comments yet. Start the conversation.</span></div>'));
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
                    replyCounts: __spreadArray([], __read(replyCounts.entries()), false),
                    replyPages: __spreadArray([], __read(replyPages.entries()), false).map(function (_a) {
                        var _b = __read(_a, 2), id = _b[0], state = _b[1];
                        return [id, __assign({}, state)];
                    }),
                    reactions: __spreadArray([], __read(reactions.entries()), false).map(function (_a) {
                        var _b = __read(_a, 2), id = _b[0], value = _b[1];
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
                                unique = __spreadArray([], __read(new Set((ids || []).filter(Boolean))), false);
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
                                unresolvedHandles = __spreadArray([], __read(handles), false).filter(function (handle) { return getMentionProfileId(handle) === undefined; });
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
                                        .select('id,username').eq('account_status', 'active').in('id', __spreadArray([], __read(idOnly), false))];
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
                                    .select('id,post_id,context_type,context_id,user_id,parent_id,body,attachments,mentions,status,created_at')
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
                                unique = __spreadArray([], __read(new Set((ids || []).filter(Boolean))), false);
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
                                unique = __spreadArray([], __read(new Set((ids || []).filter(Boolean))), false);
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
                                rows = __spreadArray(__spreadArray([], __read(older.filter(function (row) { return !known_1.has(row.id); })), false), __read(rows), false);
                                rootLoading = false;
                                renderList();
                                list.scrollTop = previousTop + (list.scrollHeight - previousHeight);
                                cacheDiscussion();
                                ids = older.map(function (row) { return row.id; });
                                hydrateProfiles(older.map(function (row) { return row.user_id; })).catch(function () { });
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
                                        .select('id,post_id,context_type,context_id,user_id,parent_id,body,attachments,mentions,status,created_at')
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
                                rows.push.apply(rows, __spreadArray([], __read(fresh), false));
                                state.offset += (data || []).length;
                                state.loaded += fresh.length;
                                state.hasMore = (data || []).length === REPLY_PAGE_SIZE;
                                state.loading = false;
                                replyPages.set(parentId, state);
                                renderList({ preserveScroll: true });
                                cacheDiscussion();
                                ids = fresh.map(function (row) { return row.id; });
                                hydrateProfiles(fresh.map(function (row) { return row.user_id; })).catch(function () { });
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
                pendingBox.innerHTML = pending.map(function (item, index) { var _a, _b; return "<span>".concat(esc(((_a = item.contact) === null || _a === void 0 ? void 0 : _a.name) || item.label || ((_b = item.file) === null || _b === void 0 ? void 0 : _b.name) || item.type), " <button type=\"button\" data-fx-remove-pending=\"").concat(index, "\" aria-label=\"Remove attachment\">\u00D7</button></span>"); }).join('');
            }
            function uploadPending() {
                return __awaiter(this, void 0, void 0, function () {
                    var uploaded, pending_1, pending_1_1, item, file, safeName, path, ext, mimeFallback, mime, error, e_1_1;
                    var e_1, _a;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                uploaded = [];
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 6, 7, 8]);
                                pending_1 = __values(pending), pending_1_1 = pending_1.next();
                                _b.label = 2;
                            case 2:
                                if (!!pending_1_1.done) return [3 /*break*/, 5];
                                item = pending_1_1.value;
                                if (item.type === 'contact') {
                                    uploaded.push({ type: 'contact', name: item.contact.name, phone: item.contact.phone, email: item.contact.email });
                                    return [3 /*break*/, 4];
                                }
                                file = item.file;
                                safeName = file.name.replace(/[^a-z0-9._-]/gi, '_').slice(-110) || 'attachment';
                                path = "".concat(FX.user.id, "/comments/").concat(context.type, "/").concat(context.id, "/").concat(Date.now(), "_").concat(Math.random().toString(36).slice(2, 8), "_").concat(safeName);
                                ext = (file.name.split('.').pop() || '').toLowerCase();
                                mimeFallback = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', txt: 'text/plain', csv: 'text/csv', odt: 'application/vnd.oasis.opendocument.text', ods: 'application/vnd.oasis.opendocument.spreadsheet', odp: 'application/vnd.oasis.opendocument.presentation', gif: 'image/gif' };
                                mime = (file.type || mimeFallback[ext] || 'application/octet-stream').split(';')[0].trim().toLowerCase();
                                return [4 /*yield*/, FX.client.storage.from('frnxup-media').upload(path, file, { cacheControl: '3600', upsert: false, contentType: mime })];
                            case 3:
                                error = (_b.sent()).error;
                                if (error)
                                    throw error;
                                uploaded.push({ type: item.type, path: path, name: file.name, mime: file.type, size: file.size });
                                _b.label = 4;
                            case 4:
                                pending_1_1 = pending_1.next();
                                return [3 /*break*/, 2];
                            case 5: return [3 /*break*/, 8];
                            case 6:
                                e_1_1 = _b.sent();
                                e_1 = { error: e_1_1 };
                                return [3 /*break*/, 8];
                            case 7:
                                try {
                                    if (pending_1_1 && !pending_1_1.done && (_a = pending_1.return)) _a.call(pending_1);
                                }
                                finally { if (e_1) throw e_1.error; }
                                return [7 /*endfinally*/];
                            case 8: return [2 /*return*/, uploaded];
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
                    var picker, selected, contact, first, name, phone, email, error_5;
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
                                name = String(first(contact.name) || 'Frnxup contact').trim();
                                phone = String(first(contact.tel)).trim();
                                email = String(first(contact.email)).trim();
                                if (!phone && !email)
                                    return [2 /*return*/, toast('The selected contact has no phone number or email to share.')];
                                pending.push({ type: 'contact', contact: { name: name, phone: phone, email: email } });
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
                    return __generator(this, function (_b) {
                        switch (_b.label) {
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
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 5, 6, 7]);
                                return [4 /*yield*/, uploadPending()];
                            case 2:
                                attachments = _b.sent();
                                // Resolve manually typed @handles as well as suggestion-picked mentions.
                                // Only active Frnxup profiles receive a saved ID and clickable profile link.
                                return [4 /*yield*/, hydrateMentionProfiles([{ body: body, mentions: mentions }], false)];
                            case 3:
                                // Resolve manually typed @handles as well as suggestion-picked mentions.
                                // Only active Frnxup profiles receive a saved ID and clickable profile link.
                                _b.sent();
                                resolvedMentions = mentionMetadataForBody(body, mentions);
                                payload = { post_id: (context.type === 'post' || context.type === 'reel') ? context.id : null, context_type: context.type, context_id: context.id, user_id: FX.user.id, parent_id: replyTarget, body: body, attachments: attachments, mentions: resolvedMentions };
                                return [4 /*yield*/, FX.client.from('post_comments').insert(payload).select('id,post_id,context_type,context_id,user_id,parent_id,body,attachments,mentions,status,created_at').single()];
                            case 4:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error)
                                    throw error;
                                posted = prepareRows([data])[0];
                                posted.profiles = profileCache.get(FX.user.id) || null;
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
                                hydrateMentionProfiles([posted]).catch(function () { });
                                fetchReplyCounts([posted.id]).catch(function () { });
                                fetchReactions([posted.id]).catch(function () { });
                                return [3 /*break*/, 7];
                            case 5:
                                error_6 = _b.sent();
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
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                if (!FX.user)
                                    return [2 /*return*/, toast('Sign in to react to comments.')];
                                current = (reactions.get(id) || []).find(function (r) { return r.user_reaction; });
                                if (!((current === null || current === void 0 ? void 0 : current.reaction) === key)) return [3 /*break*/, 2];
                                return [4 /*yield*/, FX.client.from('comment_reactions').delete().eq('comment_id', id).eq('user_id', FX.user.id)];
                            case 1:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                return [3 /*break*/, 4];
                            case 2: return [4 /*yield*/, FX.client.from('comment_reactions').upsert({ comment_id: id, user_id: FX.user.id, reaction: key }, { onConflict: 'comment_id,user_id' })];
                            case 3:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                _a.label = 4;
                            case 4:
                                invalidateCache();
                                return [4 /*yield*/, fetchReactions([id])];
                            case 5:
                                _a.sent();
                                cacheDiscussion();
                                return [2 /*return*/];
                        }
                    });
                });
            }
            function handleAction(button) {
                return __awaiter(this, void 0, void 0, function () {
                    var id, row, next, resolvedMentions, error, error, url, e_2, reason, error;
                    return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                id = button.dataset.fxEdit || button.dataset.fxDelete || button.dataset.fxReply || button.dataset.fxShare || button.dataset.fxReport;
                                row = rows.find(function (item) { return item.id === id; });
                                if (!row)
                                    return [2 /*return*/];
                                if (button.hasAttribute('data-fx-reply'))
                                    return [2 /*return*/, setReply(row)];
                                if (!button.hasAttribute('data-fx-edit')) return [3 /*break*/, 4];
                                if (!FX.user || row.user_id !== FX.user.id)
                                    return [2 /*return*/, toast('You can only edit your own comments.')];
                                return [4 /*yield*/, window.FrnxupPrompts.prompt('Edit your comment', row.body || '')];
                            case 1:
                                next = _a.sent();
                                if (next === null)
                                    return [2 /*return*/];
                                if (!next.trim() && !(row.attachments || []).length)
                                    return [2 /*return*/, toast('A comment needs text or an attachment.')];
                                return [4 /*yield*/, hydrateMentionProfiles([{ body: next.trim(), mentions: row.mentions || [] }], false)];
                            case 2:
                                _a.sent();
                                resolvedMentions = mentionMetadataForBody(next.trim(), row.mentions || []);
                                return [4 /*yield*/, FX.client.from('post_comments').update({ body: next.trim(), mentions: resolvedMentions }).eq('id', id).eq('user_id', FX.user.id)];
                            case 3:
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
                            case 4:
                                if (!button.hasAttribute('data-fx-delete')) return [3 /*break*/, 7];
                                if (!FX.user || row.user_id !== FX.user.id)
                                    return [2 /*return*/, toast('You can only delete your own comments.')];
                                return [4 /*yield*/, window.FrnxupPrompts.confirm('Delete this comment? Replies will remain in the thread.')];
                            case 5:
                                if (!(_a.sent()))
                                    return [2 /*return*/];
                                return [4 /*yield*/, FX.client.from('post_comments').update({ body: 'This comment was deleted.', status: 'deleted' }).eq('id', id).eq('user_id', FX.user.id)];
                            case 6:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                row.body = 'This comment was deleted.';
                                row.status = 'deleted';
                                invalidateCache();
                                renderList({ preserveScroll: true });
                                cacheDiscussion();
                                return [2 /*return*/];
                            case 7:
                                if (!button.hasAttribute('data-fx-share')) return [3 /*break*/, 13];
                                url = "".concat(location.origin).concat(location.pathname).concat(location.search, "#fx-comment-").concat(id);
                                if (!navigator.share) return [3 /*break*/, 11];
                                _a.label = 8;
                            case 8:
                                _a.trys.push([8, 10, , 11]);
                                return [4 /*yield*/, navigator.share({ title: 'Frnxup comment', url: url })];
                            case 9:
                                _a.sent();
                                return [2 /*return*/];
                            case 10:
                                e_2 = _a.sent();
                                if (e_2.name === 'AbortError')
                                    return [2 /*return*/];
                                return [3 /*break*/, 11];
                            case 11: return [4 /*yield*/, navigator.clipboard.writeText(url)];
                            case 12:
                                _a.sent();
                                toast('Comment link copied.');
                                return [2 /*return*/];
                            case 13:
                                if (!button.hasAttribute('data-fx-report')) return [3 /*break*/, 16];
                                if (!FX.user)
                                    return [2 /*return*/];
                                return [4 /*yield*/, window.FrnxupPrompts.prompt('Why are you reporting this comment?')];
                            case 14:
                                reason = _a.sent();
                                if (!(reason === null || reason === void 0 ? void 0 : reason.trim()))
                                    return [2 /*return*/];
                                return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'comment', target_id: id, reason: reason.trim() })];
                            case 15:
                                error = (_a.sent()).error;
                                if (error)
                                    throw error;
                                toast('Comment reported.');
                                _a.label = 16;
                            case 16: return [2 /*return*/];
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
                root.innerHTML = shellMarkup(config.title || (contextType === 'reel' ? 'Reel comments' : contextType === 'room' ? 'Room comments' : contextType === 'group' ? 'Group comments' : contextType === 'ad' ? 'Advertisement comments' : 'Comments'));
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
                    var profileMention, profileId, target, moreToggle, menu, earlier, replies, retry, lazyLink, attachmentPath, popup, url, error_7, pick, kind, inputFile, contactBtn, name, phone, email, rm, mention, username, before, lastAt, tokenStart, key_1, reaction, error_8, reply, error_9, reactBtn, tray, saveContact, comment, item, vcardEscape, lines, blob, url_1, a;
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
                                    name = $('[data-fx-contact-name]', root).value.trim(), phone = $('[data-fx-contact-phone]', root).value.trim(), email = $('[data-fx-contact-email]', root).value.trim();
                                    if (!name || (!phone && !email))
                                        return [2 /*return*/, toast('Enter a contact name and at least a phone number or email.')];
                                    pending.push({ type: 'contact', contact: { name: name, phone: phone, email: email } });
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
                    var e_3, _a;
                    var kind = fileInput.dataset.fxInput;
                    try {
                        for (var _b = __values(__spreadArray([], __read((fileInput.files || [])), false)), _c = _b.next(); !_c.done; _c = _b.next()) {
                            var file = _c.value;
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
                                if (kind === 'emoji' && inferred !== 'image' && inferred !== 'gif')
                                    throw new Error('Choose an emoji image (PNG, JPG, WebP or GIF).');
                                var limit = kind === 'emoji' ? 10 * 1024 * 1024 : ((inferred === 'document' || inferred === 'audio') ? 25 * 1024 * 1024 : 100 * 1024 * 1024);
                                if (file.size > limit)
                                    throw new Error("".concat(inferred === 'document' ? 'Documents' : inferred === 'audio' ? 'Audio files' : 'Media', " must be ").concat(limit / (1024 * 1024), " MB or smaller."));
                                if (pending.length >= 10)
                                    throw new Error('You can attach up to 10 items to one comment.');
                                pending.push({ type: inferred, file: file, label: kind === 'emoji' ? 'Custom emoji: ' + file.name : '' });
                            }
                            catch (error) {
                                toast(error.message);
                            }
                        }
                    }
                    catch (e_3_1) { e_3 = { error: e_3_1 }; }
                    finally {
                        try {
                            if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                        }
                        finally { if (e_3) throw e_3.error; }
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


/* Frnxup searchable emoji library for the shared comments composer. */
(function () {
  'use strict';
  if (window.__fxCommentEmojiLibraryBound) return;
  window.__fxCommentEmojiLibraryBound = true;

  var GROUPS = [
    { id: 'smileys', label: 'Smileys', items: [
      ['😀','grinning happy smile'],['😃','grinning big eyes happy'],['😄','smiling eyes happy'],['😁','beaming grin'],['😆','laughing closed eyes'],['😅','sweat smile relief'],['😂','tears joy laugh'],['🤣','rolling floor laughing'],['🙂','slight smile'],['🙃','upside down'],['😉','wink'],['😊','blush warm smile'],['😇','angel halo innocent'],['🥰','smiling hearts love'],['😍','heart eyes love'],['🤩','star struck excited'],['😘','blowing kiss'],['😗','kissing'],['😚','closed eyes kiss'],['😙','smiling kiss'],['🥲','smile tear grateful'],['😋','yum tasty'],['😛','tongue out'],['😜','winking tongue playful'],['🤪','zany goofy'],['😝','silly tongue'],['🤑','money face rich'],['🤗','hug'],['🤭','hand over mouth giggle'],['🫢','gasp surprise'],['🫣','peeking shy'],['🤫','shush quiet'],['🤔','thinking'],['🫡','salute respect'],['🤐','zip mouth'],['🤨','raised eyebrow'],['😐','neutral'],['😑','expressionless'],['😶','no mouth silent'],['🫥','dotted line face'],['😏','smirk'],['😒','unamused'],['🙄','eye roll'],['😬','grimace awkward'],['🤥','lying'],['😌','relieved calm'],['😔','pensive sad'],['😪','sleepy'],['🤤','drooling'],['😴','sleeping'],['😷','mask sick'],['🤒','thermometer ill'],['🤕','bandage hurt'],['🤢','nauseated'],['🤮','vomit'],['🤧','sneeze'],['🥵','hot'],['🥶','cold'],['🥴','woozy'],['😵','dizzy'],['🤯','mind blown'],['🥳','party celebrate'],['🥸','disguised'],['😎','cool sunglasses'],['🤓','nerd glasses'],['🧐','monocle curious'],['😕','confused'],['🫤','unsure'],['😟','worried'],['🙁','slightly frowning'],['☹️','frown'],['😮','open mouth'],['😯','hushed'],['😲','astonished'],['😳','flushed embarrassed'],['🥺','pleading puppy eyes'],['🥹','holding back tears'],['😦','frowning open mouth'],['😧','anguished'],['😨','fearful'],['😰','anxious sweat'],['😥','sad relieved'],['😢','cry'],['😭','loud cry'],['😱','scream'],['😖','confounded'],['😣','persevere'],['😞','disappointed'],['😓','downcast sweat'],['😩','weary'],['😫','tired'],['🥱','yawn'],['😤','triumph huff'],['😡','angry'],['😠','mad'],['🤬','swearing angry'],['😈','smiling devil'],['👿','angry devil'],['💀','skull'],['☠️','skull crossbones'],['💩','poop'],['🤡','clown'],['👻','ghost'],['👽','alien'],['👾','space invader'],['🤖','robot']
    ]},
    { id: 'people', label: 'People', items: [
      ['👋','wave hello goodbye'],['🤚','raised back hand'],['🖐️','hand fingers splayed'],['✋','raised hand stop'],['🖖','vulcan salute'],['🫱','rightwards hand'],['🫲','leftwards hand'],['🫳','palm down hand'],['🫴','palm up hand'],['👌','ok hand'],['🤌','pinched fingers'],['🤏','pinching hand'],['✌️','peace victory'],['🤞','crossed fingers luck'],['🫰','finger heart'],['🤟','love you gesture'],['🤘','rock on'],['🤙','call me'],['👈','point left'],['👉','point right'],['👆','point up'],['🖕','middle finger'],['👇','point down'],['☝️','index up'],['👍','thumbs up like'],['👎','thumbs down dislike'],['✊','raised fist'],['👊','fist bump punch'],['🤛','left fist'],['🤜','right fist'],['👏','clap applause'],['🙌','raised hands celebrate'],['🫶','heart hands love'],['👐','open hands'],['🤲','palms up'],['🙏','pray thanks please'],['✍️','writing hand'],['💅','nail polish'],['🤳','selfie'],['💪','muscle strong'],['🦾','mechanical arm'],['🦿','mechanical leg'],['🦵','leg'],['🦶','foot'],['👂','ear'],['👃','nose'],['🧠','brain'],['🫀','anatomical heart'],['🫁','lungs'],['🦷','tooth'],['🦴','bone'],['👀','eyes look'],['👁️','eye'],['👅','tongue'],['👄','mouth'],['👶','baby'],['🧒','child'],['👦','boy'],['👧','girl'],['🧑','person'],['👨','man'],['👩','woman'],['🧔','bearded person'],['🧓','older person'],['👴','old man'],['👵','old woman'],['🙍','person frowning'],['🙎','person pouting'],['🙅','no gesture'],['🙆','ok gesture'],['💁','information desk'],['🙋','raising hand'],['🧏','deaf person'],['🙇','bow'],['🤦','facepalm'],['🤷','shrug'],['👮','police officer'],['🕵️','detective'],['💂','guard'],['🥷','ninja'],['👷','construction worker'],['🤴','prince'],['👸','princess'],['👳','turban'],['👲','skullcap'],['🧕','woman headscarf'],['🤵','person tuxedo'],['👰','person veil'],['🤰','pregnant'],['🫃','pregnant man'],['🫄','pregnant person'],['🤱','breastfeeding'],['👼','angel baby'],['🎅','santa'],['🤶','mrs claus'],['🦸','superhero'],['🦹','supervillain'],['🧙','mage wizard'],['🧚','fairy'],['🧛','vampire'],['🧜','mermaid'],['🧝','elf'],['🧞','genie'],['🧟','zombie']
    ]},
    { id: 'hearts', label: 'Hearts', items: [
      ['❤️','red heart love'],['🧡','orange heart'],['💛','yellow heart'],['💚','green heart'],['💙','blue heart'],['💜','purple heart'],['🖤','black heart'],['🤍','white heart'],['🤎','brown heart'],['🩷','pink heart'],['🩵','light blue heart'],['🩶','grey heart'],['💔','broken heart heartbreak'],['❣️','heart exclamation'],['💕','two hearts'],['💞','revolving hearts'],['💓','beating heart'],['💗','growing heart'],['💖','sparkling heart'],['💘','heart arrow cupid'],['💝','heart ribbon gift'],['💟','heart decoration'],['♥️','heart suit'],['💌','love letter'],['💋','kiss mark'],['💑','couple heart'],['💏','kiss couple'],['💐','bouquet flowers']
    ]},
    { id: 'animals', label: 'Animals', items: [
      ['🐶','dog'],['🐱','cat'],['🐭','mouse'],['🐹','hamster'],['🐰','rabbit bunny'],['🦊','fox'],['🐻','bear'],['🐼','panda'],['🐨','koala'],['🐯','tiger'],['🦁','lion'],['🐮','cow'],['🐷','pig'],['🐸','frog'],['🐵','monkey'],['🙈','see no evil monkey'],['🙉','hear no evil monkey'],['🙊','speak no evil monkey'],['🐔','chicken'],['🐧','penguin'],['🐦','bird'],['🐤','baby chick'],['🦆','duck'],['🦅','eagle'],['🦉','owl'],['🦇','bat'],['🐺','wolf'],['🐗','boar'],['🐴','horse'],['🦄','unicorn'],['🐝','bee'],['🪱','worm'],['🐛','bug'],['🦋','butterfly'],['🐌','snail'],['🐞','ladybug'],['🐜','ant'],['🪰','fly'],['🦟','mosquito'],['🪳','cockroach'],['🕷️','spider'],['🦂','scorpion'],['🐢','turtle'],['🐍','snake'],['🦎','lizard'],['🦖','t rex dinosaur'],['🦕','sauropod dinosaur'],['🐙','octopus'],['🦑','squid'],['🦐','shrimp'],['🦞','lobster'],['🦀','crab'],['🐡','blowfish'],['🐠','tropical fish'],['🐟','fish'],['🐬','dolphin'],['🐳','whale'],['🦈','shark'],['🐊','crocodile'],['🐅','tiger'],['🐆','leopard'],['🦓','zebra'],['🦍','gorilla'],['🦧','orangutan'],['🐘','elephant'],['🦛','hippo'],['🦏','rhino'],['🐪','camel'],['🦒','giraffe'],['🦘','kangaroo'],['🦬','bison'],['🐃','water buffalo'],['🐄','cow'],['🐎','racehorse'],['🐖','pig'],['🐏','ram'],['🐑','sheep'],['🦙','llama'],['🐐','goat'],['🦌','deer'],['🐕','dog'],['🦮','guide dog'],['🐩','poodle'],['🐈','cat'],['🦃','turkey'],['🦚','peacock'],['🦜','parrot'],['🦢','swan'],['🦩','flamingo'],['🕊️','dove peace'],['🐇','hare'],['🦔','hedgehog'],['🦦','otter'],['🦥','sloth'],['🐿️','chipmunk'],['🦨','skunk'],['🦡','badger'],['🦫','beaver'],['🦣','mammoth']
    ]},
    { id: 'nature', label: 'Nature', items: [
      ['🌵','cactus'],['🎄','christmas tree'],['🌲','evergreen tree'],['🌳','deciduous tree'],['🌴','palm tree'],['🪵','wood'],['🌱','seedling growth'],['🌿','herb'],['☘️','shamrock'],['🍀','four leaf clover luck'],['🎍','pine decoration'],['🪴','potted plant'],['🎋','tanabata tree'],['🍃','leaf wind'],['🍂','fallen leaf autumn'],['🍁','maple leaf'],['🍄','mushroom'],['🌾','sheaf rice'],['💐','flowers bouquet'],['🌷','tulip'],['🌹','rose'],['🥀','wilted flower'],['🪻','hyacinth'],['🪷','lotus'],['🌺','hibiscus'],['🌸','cherry blossom'],['🌼','blossom'],['🌻','sunflower'],['🌞','sun face'],['🌝','full moon face'],['🌛','first quarter moon face'],['🌜','last quarter moon face'],['🌚','new moon face'],['🌕','full moon'],['🌙','crescent moon'],['⭐','star'],['🌟','glowing star'],['✨','sparkles magic'],['⚡','lightning'],['🔥','fire hot'],['🌈','rainbow'],['☀️','sun sunny'],['🌤️','sun behind small cloud'],['⛅','partly cloudy'],['🌧️','rain'],['⛈️','thunderstorm'],['❄️','snowflake'],['☃️','snowman'],['🌊','wave ocean'],['💧','water drop'],['🌪️','tornado'],['🌍','earth globe'],['🌎','earth americas'],['🌏','earth asia'],['🌋','volcano'],['🏔️','mountain snow'],['🌳','tree'],['🌺','flower']
    ]},
    { id: 'food', label: 'Food & drink', items: [
      ['🍏','green apple'],['🍎','red apple'],['🍐','pear'],['🍊','orange'],['🍋','lemon'],['🍌','banana'],['🍉','watermelon'],['🍇','grapes'],['🍓','strawberry'],['🫐','blueberries'],['🍈','melon'],['🍒','cherries'],['🍑','peach'],['🥭','mango'],['🍍','pineapple'],['🥥','coconut'],['🥝','kiwi'],['🍅','tomato'],['🍆','eggplant'],['🥑','avocado'],['🥦','broccoli'],['🥬','leafy greens'],['🥒','cucumber'],['🌶️','hot pepper'],['🫑','bell pepper'],['🌽','corn'],['🥕','carrot'],['🫒','olive'],['🧄','garlic'],['🧅','onion'],['🥔','potato'],['🍠','sweet potato'],['🥐','croissant'],['🥯','bagel'],['🍞','bread'],['🥖','baguette'],['🥨','pretzel'],['🧀','cheese'],['🥚','egg'],['🍳','cooking egg'],['🧈','butter'],['🥞','pancakes'],['🧇','waffle'],['🥓','bacon'],['🥩','meat'],['🍗','poultry leg'],['🍖','meat bone'],['🌭','hot dog'],['🍔','hamburger'],['🍟','fries'],['🍕','pizza'],['🫓','flatbread'],['🥪','sandwich'],['🥙','stuffed flatbread'],['🧆','falafel'],['🌮','taco'],['🌯','burrito'],['🫔','tamale'],['🥗','salad'],['🥘','shallow pan food'],['🫕','fondue'],['🍝','spaghetti'],['🍜','noodles'],['🍲','pot of food'],['🍛','curry rice'],['🍣','sushi'],['🍱','bento'],['🥟','dumpling'],['🦪','oyster'],['🍤','shrimp'],['🍙','rice ball'],['🍚','cooked rice'],['🍘','rice cracker'],['🍥','fish cake'],['🥠','fortune cookie'],['🥮','moon cake'],['🍢','oden'],['🍡','dango'],['🍧','shaved ice'],['🍨','ice cream'],['🍦','soft serve'],['🥧','pie'],['🧁','cupcake'],['🍰','cake'],['🎂','birthday cake'],['🍮','custard'],['🍭','lollipop'],['🍬','candy'],['🍫','chocolate'],['🍿','popcorn'],['🍩','doughnut'],['🍪','cookie'],['🌰','chestnut'],['🥜','peanuts'],['🍯','honey'],['🥛','milk'],['🍼','baby bottle'],['☕','coffee'],['🫖','teapot'],['🍵','tea'],['🧃','juice box'],['🥤','cup straw'],['🧋','bubble tea'],['🍶','sake'],['🍺','beer'],['🍻','cheers'],['🥂','clinking glasses'],['🍷','wine'],['🥃','tumbler glass'],['🍸','cocktail'],['🍹','tropical drink'],['🧉','mate'],['🧊','ice']
    ]},
    { id: 'travel', label: 'Travel', items: [
      ['🚗','car'],['🚕','taxi'],['🚙','suv'],['🚌','bus'],['🚎','trolleybus'],['🏎️','racing car'],['🚓','police car'],['🚑','ambulance'],['🚒','fire engine'],['🚐','minibus'],['🛻','pickup truck'],['🚚','delivery truck'],['🚛','articulated lorry'],['🚜','tractor'],['🛵','scooter'],['🏍️','motorcycle'],['🛺','auto rickshaw'],['🚲','bicycle'],['🛴','scooter'],['🛹','skateboard'],['🛼','roller skate'],['🚁','helicopter'],['🛸','ufo'],['✈️','airplane'],['🛫','departure airplane'],['🛬','arrival airplane'],['🪂','parachute'],['💺','seat'],['🚀','rocket'],['🛰️','satellite'],['🚢','ship'],['⛵','sailboat'],['🛶','canoe'],['🚤','speedboat'],['🛟','life preserver'],['⚓','anchor'],['⛽','fuel'],['🚧','construction'],['🚦','traffic light'],['🚥','horizontal traffic light'],['🗺️','world map'],['🗿','moai'],['🗽','statue liberty'],['🗼','tokyo tower'],['🏰','castle'],['🏯','japanese castle'],['🏟️','stadium'],['🎡','ferris wheel'],['🎢','roller coaster'],['🎠','carousel'],['🏖️','beach'],['🏝️','island'],['🏕️','camping'],['🏜️','desert'],['🌋','volcano'],['⛰️','mountain'],['🏔️','snow mountain'],['🏞️','national park'],['🌅','sunrise'],['🌄','sunrise mountain'],['🌇','sunset city'],['🌉','bridge night'],['🌃','night city'],['🏙️','cityscape'],['🏡','house garden'],['🏠','home']
    ]},
    { id: 'activities', label: 'Activities', items: [
      ['⚽','soccer football'],['🏀','basketball'],['🏈','american football'],['⚾','baseball'],['🥎','softball'],['🎾','tennis'],['🏐','volleyball'],['🏉','rugby'],['🥏','flying disc'],['🎱','billiards'],['🪀','yo yo'],['🏓','ping pong'],['🏸','badminton'],['🏒','hockey'],['🏑','field hockey'],['🥍','lacrosse'],['🏏','cricket'],['🪃','boomerang'],['🥅','goal net'],['⛳','golf'],['🪁','kite'],['🏹','archery'],['🎣','fishing'],['🤿','diving mask'],['🥊','boxing glove'],['🥋','martial arts'],['🎽','running shirt'],['🛹','skateboard'],['⛸️','ice skate'],['🥌','curling stone'],['🎿','ski'],['⛷️','skier'],['🏂','snowboard'],['🪂','parachute'],['🏋️','weightlifting'],['🤼','wrestling'],['🤸','cartwheel'],['⛹️','basketball person'],['🤺','fencing'],['🏇','horse racing'],['🧘','meditation yoga'],['🏄','surfing'],['🏊','swimming'],['🤽','water polo'],['🚣','rowing'],['🧗','climbing'],['🚵','mountain biking'],['🚴','cycling'],['🏆','trophy'],['🥇','gold medal'],['🥈','silver medal'],['🥉','bronze medal'],['🏅','sports medal'],['🎖️','military medal'],['🎗️','reminder ribbon'],['🎫','ticket'],['🎟️','admission tickets'],['🎪','circus'],['🤹','juggling'],['🎭','performing arts'],['🩰','ballet'],['🎨','art palette'],['🎬','clapper board'],['🎤','microphone'],['🎧','headphones'],['🎼','musical score'],['🎹','piano'],['🥁','drum'],['🪘','long drum'],['🎷','saxophone'],['🎺','trumpet'],['🪗','accordion'],['🎸','guitar'],['🪕','banjo'],['🎻','violin'],['🎲','dice'],['♟️','chess pawn'],['🎯','bullseye target'],['🎳','bowling'],['🎮','video game'],['🕹️','joystick'],['🧩','puzzle piece']
    ]},
    { id: 'objects', label: 'Objects', items: [
      ['📱','mobile phone'],['📲','phone arrow'],['💻','laptop'],['🖥️','desktop computer'],['🖨️','printer'],['⌨️','keyboard'],['🖱️','computer mouse'],['🖲️','trackball'],['💽','computer disk'],['💾','floppy disk save'],['💿','cd'],['📀','dvd'],['📷','camera'],['📸','camera flash'],['📹','video camera'],['🎥','movie camera'],['📽️','film projector'],['🎞️','film frames'],['📺','television'],['📻','radio'],['🎙️','studio microphone'],['🧭','compass'],['⏱️','stopwatch'],['⏰','alarm clock'],['⌚','watch'],['📡','satellite antenna'],['🔋','battery'],['🪫','low battery'],['🔌','electric plug'],['💡','light bulb idea'],['🔦','flashlight'],['🕯️','candle'],['🪔','diya lamp'],['🧯','fire extinguisher'],['🛢️','oil drum'],['💸','money flying'],['💵','dollar banknote'],['💴','yen banknote'],['💶','euro banknote'],['💷','pound banknote'],['💳','credit card'],['🪙','coin'],['💰','money bag'],['💎','gem diamond'],['⚖️','balance scale'],['🪜','ladder'],['🧰','toolbox'],['🔧','wrench'],['🔨','hammer'],['⚒️','hammer pick'],['🛠️','tools'],['⛏️','pick'],['🔩','nut bolt'],['⚙️','gear settings'],['🧲','magnet'],['🪛','screwdriver'],['🧪','test tube'],['🧫','petri dish'],['🧬','dna'],['🔬','microscope'],['🔭','telescope'],['📚','books'],['📖','open book'],['✏️','pencil'],['🖊️','pen'],['🖋️','fountain pen'],['📝','memo note'],['📎','paperclip'],['📌','pushpin'],['📍','round pushpin location'],['✂️','scissors'],['🗑️','wastebasket'],['🔒','locked'],['🔓','unlocked'],['🔑','key'],['🗝️','old key'],['🛡️','shield'],['🚪','door'],['🪑','chair'],['🛏️','bed'],['🛋️','couch'],['🚿','shower'],['🛁','bathtub'],['🧴','lotion bottle'],['🧹','broom'],['🧺','basket'],['🧻','toilet paper'],['🧼','soap'],['🪥','toothbrush'],['🧽','sponge'],['🧸','teddy bear'],['🪆','nesting dolls'],['🎁','wrapped gift'],['🎈','balloon'],['🎉','party popper'],['🎊','confetti ball'],['🎀','ribbon'],['🪄','magic wand'],['🎩','top hat'],['👑','crown'],['💍','ring'],['💄','lipstick'],['👓','glasses'],['🕶️','sunglasses'],['🥽','goggles'],['🧢','cap'],['👒','hat'],['🎒','backpack'],['👜','handbag'],['💼','briefcase'],['🧳','luggage']
    ]},
    { id: 'symbols', label: 'Symbols', items: [
      ['❤️','red heart love'],['✅','check mark done'],['☑️','checked box'],['✔️','check'],['❌','cross mark no'],['⭕','red circle'],['🚫','prohibited'],['⛔','no entry'],['⚠️','warning'],['🚸','children crossing'],['♻️','recycle'],['🔰','beginner'],['💯','hundred points perfect'],['🔞','no under eighteen'],['📵','no mobile phones'],['🔕','bell slash'],['🔔','bell'],['🎵','music note'],['🎶','musical notes'],['➕','plus'],['➖','minus'],['✖️','multiply'],['➗','divide'],['♾️','infinity'],['‼️','double exclamation'],['⁉️','exclamation question'],['❓','question mark'],['❔','white question mark'],['❗','exclamation'],['❕','white exclamation'],['💱','currency exchange'],['💲','dollar sign'],['⚕️','medical symbol'],['♻️','recycle symbol'],['⚜️','fleur de lis'],['🔱','trident'],['📛','name badge'],['🔖','bookmark'],['🏷️','label tag'],['🔗','link'],['📣','megaphone'],['📢','loudspeaker'],['💬','speech balloon'],['🗨️','left speech bubble'],['🗯️','anger bubble'],['💭','thought balloon'],['🕉️','om'],['✝️','latin cross'],['☪️','star crescent'],['🕎','menorah'],['☯️','yin yang'],['✡️','star of david'],['🔯','six pointed star'],['🛐','place worship'],['♈','aries'],['♉','taurus'],['♊','gemini'],['♋','cancer'],['♌','leo'],['♍','virgo'],['♎','libra'],['♏','scorpio'],['♐','sagittarius'],['♑','capricorn'],['♒','aquarius'],['♓','pisces'],['⛎','ophiuchus'],['🔴','red circle'],['🟠','orange circle'],['🟡','yellow circle'],['🟢','green circle'],['🔵','blue circle'],['🟣','purple circle'],['⚫','black circle'],['⚪','white circle'],['🟤','brown circle'],['🟥','red square'],['🟧','orange square'],['🟨','yellow square'],['🟩','green square'],['🟦','blue square'],['🟪','purple square'],['⬛','black large square'],['⬜','white large square']
    ]},
    { id: 'flags', label: 'Flags', items: [
      ['🇳🇬','Nigeria flag'],['🇬🇭','Ghana flag'],['🇰🇪','Kenya flag'],['🇿🇦','South Africa flag'],['🇺🇬','Uganda flag'],['🇹🇿','Tanzania flag'],['🇨🇲','Cameroon flag'],['🇸🇳','Senegal flag'],['🇨🇮','Ivory Coast flag'],['🇬🇲','Gambia flag'],['🇱🇷','Liberia flag'],['🇸🇱','Sierra Leone flag'],['🇺🇸','United States flag'],['🇬🇧','United Kingdom flag'],['🇨🇦','Canada flag'],['🇦🇺','Australia flag'],['🇳🇿','New Zealand flag'],['🇮🇳','India flag'],['🇨🇳','China flag'],['🇯🇵','Japan flag'],['🇰🇷','South Korea flag'],['🇧🇷','Brazil flag'],['🇫🇷','France flag'],['🇩🇪','Germany flag'],['🇮🇹','Italy flag'],['🇪🇸','Spain flag'],['🇵🇹','Portugal flag'],['🇲🇽','Mexico flag'],['🇸🇦','Saudi Arabia flag'],['🇦🇪','United Arab Emirates flag'],['🇶🇦','Qatar flag'],['🇪🇬','Egypt flag'],['🇲🇦','Morocco flag'],['🇪🇹','Ethiopia flag'],['🇷🇼','Rwanda flag'],['🇿🇼','Zimbabwe flag'],['🇿🇲','Zambia flag'],['🇧🇼','Botswana flag'],['🇳🇦','Namibia flag'],['🇲🇼','Malawi flag']
    ]}
  ];

  var CATEGORY_LABELS = [{id:'all',label:'All' }].concat(GROUPS.map(function (group) { return {id:group.id,label:group.label}; }));

  function escapeAttr(value) {
    return String(value || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); });
  }
  function pickerMarkup() {
    return '<section class="fx-comment-emoji-picker" data-fx-emoji-picker hidden aria-label="Emoji library">' +
      '<header class="fx-comment-emoji-head"><strong>Emoji library</strong><button type="button" data-fx-emoji-close aria-label="Close emoji library">×</button></header>' +
      '<label class="fx-comment-emoji-search-wrap"><span aria-hidden="true">⌕</span><input type="search" data-fx-emoji-search placeholder="Search emojis…" autocomplete="off" aria-label="Search emojis"></label>' +
      '<nav class="fx-comment-emoji-categories" data-fx-emoji-categories aria-label="Emoji categories"></nav>' +
      '<div class="fx-comment-emoji-grid" data-fx-emoji-grid role="listbox" aria-label="Available emojis"></div>' +
      '<footer class="fx-comment-emoji-footer"><span>Choose an emoji to add it to your comment.</span><button type="button" data-fx-pick="emoji" title="Choose an emoji image from your device">＋ Upload from device</button></footer>' +
      '</section>';
  }
  function renderCategories(picker, active) {
    var nav = picker.querySelector('[data-fx-emoji-categories]');
    nav.innerHTML = CATEGORY_LABELS.map(function (cat) {
      return '<button type="button" data-fx-emoji-category="' + cat.id + '" class="' + (cat.id === active ? 'is-active' : '') + '">' + cat.label + '</button>';
    }).join('');
  }
  function renderGrid(picker, active, term) {
    var grid = picker.querySelector('[data-fx-emoji-grid]');
    var groups = active === 'all' ? GROUPS : GROUPS.filter(function (g) { return g.id === active; });
    var entries = [];
    groups.forEach(function (g) {
      g.items.forEach(function (item) {
        if (!term || (item[1] + ' ' + item[0]).toLowerCase().indexOf(term) !== -1) entries.push({emoji:item[0], label:item[1], group:g.label});
      });
    });
    if (!entries.length) {
      grid.innerHTML = '<div class="fx-comment-emoji-empty">No matching emoji found. Try another word.</div>';
      return;
    }
    grid.innerHTML = entries.map(function (item) {
      return '<button type="button" role="option" class="fx-comment-emoji-choice" data-fx-emoji-choice="' + escapeAttr(item.emoji) + '" aria-label="' + escapeAttr(item.label) + '" title="' + escapeAttr(item.label) + '">' + item.emoji + '</button>';
    }).join('');
  }
  function closeAll(except) {
    var pickers = document.querySelectorAll('[data-fx-emoji-picker]');
    Array.prototype.forEach.call(pickers, function (picker) { if (picker !== except) picker.hidden = true; });
  }
  function insertAtCaret(textarea, value) {
    var start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
    var end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : start;
    var before = textarea.value.slice(0, start), after = textarea.value.slice(end);
    textarea.value = before + value + after;
    var caret = start + value.length;
    try { textarea.setSelectionRange(caret, caret); } catch (_) {}
    textarea.focus();
    var event;
    try { event = new Event('input', {bubbles:true}); }
    catch (_) { event = document.createEvent('HTMLEvents'); event.initEvent('input', true, false); }
    textarea.dispatchEvent(event);
  }
  function ensurePicker(toggle) {
    var composer = toggle.closest('.fx-unified-composer');
    var tools = toggle.closest('.fx-unified-compose-tools');
    if (!composer || !tools) return null;
    var picker = composer.querySelector('[data-fx-emoji-picker]');
    if (!picker) {
      tools.insertAdjacentHTML('afterend', pickerMarkup());
      picker = composer.querySelector('[data-fx-emoji-picker]');
      picker._activeCategory = 'all';
      renderCategories(picker, 'all');
      renderGrid(picker, 'all', '');
    }
    /* Use a viewport-fixed panel so the picker is not clipped by the comments sheet. */
    var anchor = toggle.getBoundingClientRect();
    var viewportWidth = (window.visualViewport && window.visualViewport.width) || window.innerWidth || document.documentElement.clientWidth;
    var viewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight || document.documentElement.clientHeight;
    var width = Math.min(420, Math.max(260, viewportWidth - 16));
    var left = Math.max(8, Math.min(anchor.left, viewportWidth - width - 8));
    picker.style.position = 'fixed';
    picker.style.width = width + 'px';
    picker.style.left = left + 'px';
    picker.style.right = 'auto';
    picker.style.top = 'auto';
    picker.style.bottom = Math.max(8, viewportHeight - anchor.top + 8) + 'px';
    return picker;
  }

  document.addEventListener('click', function (event) {
    var toggle = event.target.closest ? event.target.closest('[data-fx-emoji-toggle]') : null;
    if (toggle) {
      event.preventDefault();
      var picker = ensurePicker(toggle);
      if (!picker) return;
      var shouldOpen = picker.hidden;
      closeAll(picker);
      picker.hidden = !shouldOpen;
      if (shouldOpen) {
        var search = picker.querySelector('[data-fx-emoji-search]');
        if (search) { search.value = ''; renderGrid(picker, picker._activeCategory || 'all', ''); search.focus(); }
      }
      return;
    }
    var close = event.target.closest ? event.target.closest('[data-fx-emoji-close]') : null;
    if (close) { var p = close.closest('[data-fx-emoji-picker]'); if (p) p.hidden = true; return; }
    var category = event.target.closest ? event.target.closest('[data-fx-emoji-category]') : null;
    if (category) {
      var categoryPicker = category.closest('[data-fx-emoji-picker]');
      if (categoryPicker) {
        categoryPicker._activeCategory = category.getAttribute('data-fx-emoji-category') || 'all';
        renderCategories(categoryPicker, categoryPicker._activeCategory);
        var categorySearch = categoryPicker.querySelector('[data-fx-emoji-search]');
        renderGrid(categoryPicker, categoryPicker._activeCategory, categorySearch ? categorySearch.value.toLowerCase().trim() : '');
      }
      return;
    }
    var choice = event.target.closest ? event.target.closest('[data-fx-emoji-choice]') : null;
    if (choice) {
      var choiceComposer = choice.closest('.fx-unified-composer');
      var textarea = choiceComposer && choiceComposer.querySelector('[data-fx-comment-input]');
      if (textarea) insertAtCaret(textarea, choice.getAttribute('data-fx-emoji-choice') || '');
      return;
    }
    if (!event.target.closest || !event.target.closest('[data-fx-emoji-picker]')) closeAll(null);
  });

  document.addEventListener('input', function (event) {
    var search = event.target && event.target.matches && event.target.matches('[data-fx-emoji-search]') ? event.target : null;
    if (!search) return;
    var picker = search.closest('[data-fx-emoji-picker]');
    if (picker) renderGrid(picker, picker._activeCategory || 'all', search.value.toLowerCase().trim());
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeAll(null);
  });
})();

