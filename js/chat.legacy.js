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
    var cid = new URLSearchParams(location.search).get('id');
    var showArchivedConversations = new URLSearchParams(location.search).get('view') === 'archive';
    var selectedFriends = [];
    var selectedNames = new Map();
    var friendSearchOffset = 0;
    var friendSearchQuery = '';
    var friendSearchSequence = 0;
    var chatKind = 'dm';
    var replyTo = null;
    var realtimeChannel = null;
    var peerReceiptUserIds = [];
    var isGroupChat = false;
    var isRoomChat = false;
    var isRoomOwner = false;
    var isRoomManager = false;
    var currentPeerId = '';
    var currentPeerName = '';
    var currentPeerAvatarUrl = '';
    var chatMembers = [];
    var messageSchemaEnhanced = true;
    var draftPreviewTimer = null;
    var draftPreviewsHidden = false;
    var attachmentPreviewUrl = null;
    var activeMentionRange = null;
    var mentionActiveIndex = 0;
    var linkPreviewInflight = new Map();
    var LINK_PREVIEW_CACHE_KEY = 'frnxup:message-link-previews:v1';
    var LINK_PREVIEW_CACHE_TTL = 7 * 24 * 60 * 60 * 1000;
    var messageTouchState = null;
    var messageLongPressTimer = null;
    var lastMessageMenuOpenedAt = 0;
    var callHistoryRows = [];
    var callHistorySignature = '';
    var callHistoryPollTimer = null;
    var callHistoryDurationTimer = null;
    var callRecordLayer = null;
    var callRecordDetail = null;
    var mediaShareLayer = null;
    var mediaShareContext = null;
    var mediaShareBusy = false;
    function messageTextFromBubble(bubble) {
        var body = bubble === null || bubble === void 0 ? void 0 : bubble.querySelector('.message-body');
        var content = (body === null || body === void 0 ? void 0 : body.querySelector('.fx-message-expand-content')) || body;
        return ((content === null || content === void 0 ? void 0 : content.innerText) || (content === null || content === void 0 ? void 0 : content.textContent) || '').trim();
    }
    function openReplyForMessage(bubble) {
        var _a;
        if (!(bubble === null || bubble === void 0 ? void 0 : bubble.dataset.messageId))
            return;
        replyTo = bubble.dataset.messageId;
        var author = bubble.dataset.messageAuthor || 'member';
        var text = messageTextFromBubble(bubble);
        var context = $('#reply-context');
        if (context) {
            var preview = text ? "\u201C".concat(text.replace(/\s+/g, ' ').slice(0, 96)).concat(text.length > 96 ? '…' : '', "\u201D") : 'Attachment';
            context.textContent = "Replying to ".concat(author, ": ").concat(preview, "  \u00D7");
            context.classList.add('is-visible');
            context.setAttribute('role', 'button');
            context.setAttribute('aria-label', 'Cancel reply');
            context.onclick = function () {
                replyTo = null;
                context.textContent = '';
                context.classList.remove('is-visible');
                context.removeAttribute('role');
                context.removeAttribute('aria-label');
                context.onclick = null;
            };
        }
        var input = $('#message-input');
        if (input) {
            input.focus({ preventScroll: true });
            (_a = input.scrollIntoView) === null || _a === void 0 ? void 0 : _a.call(input, { block: 'nearest', behavior: 'smooth' });
        }
    }
    function closeMessageActionSheet() {
        var sheet = document.querySelector('.fx-message-actions-overlay');
        if (sheet)
            sheet.remove();
        document.body.classList.remove('fx-message-actions-open');
    }
    function openMessageActionSheet(bubble) {
        var _this = this;
        if (!bubble || bubble.classList.contains('fx-message-card-bubble') || bubble.dataset.messageDeleted === 'true')
            return;
        closeMessageActionSheet();
        var isMine = bubble.dataset.messageMine === 'true';
        var author = bubble.dataset.messageAuthor || 'Message';
        var text = messageTextFromBubble(bubble) || 'Shared attachment';
        var actions = __spreadArray(__spreadArray(__spreadArray([
            ['copy', '▣', 'Copy'],
            ['select', 'I', 'Select text'],
            ['forward', '↗', 'Forward'],
            ['reply', '↶', 'Reply']
        ], __read((isMine ? [] : [['report', '⚑', 'Report']])), false), [
            ['delete-me', '▤', 'Delete for me']
        ], false), __read((isMine ? [['delete-everyone', '▤', 'Delete for everyone']] : [])), false);
        var overlay = document.createElement('div');
        overlay.className = 'fx-message-actions-overlay';
        overlay.innerHTML = "\n      <section class=\"fx-message-actions-sheet\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Message actions\">\n        <span class=\"fx-message-actions-handle\" aria-hidden=\"true\"></span>\n        <div class=\"fx-message-actions-summary\"><b>".concat(FX.esc(author), "</b><small>").concat(FX.esc(text.replace(/\s+/g, ' ').slice(0, 110))).concat(text.length > 110 ? '…' : '', "</small></div>\n        <div class=\"fx-message-actions-list\">").concat(actions.map(function (_a) {
            var _b = __read(_a, 3), action = _b[0], icon = _b[1], label = _b[2];
            return "<button type=\"button\" class=\"fx-message-action\" data-message-action=\"".concat(action, "\"><span class=\"fx-message-action-icon").concat(action.startsWith('delete') ? ' is-delete' : '', "\" aria-hidden=\"true\">").concat(icon, "</span><span>").concat(label, "</span></button>");
        }).join(''), "</div>\n      </section>");
        document.body.appendChild(overlay);
        document.body.classList.add('fx-message-actions-open');
        lastMessageMenuOpenedAt = Date.now();
        overlay.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
            var button, action, bodyText, _1, helper, body, range, selection, reason, error, key, hideError, hidden, error, username, _a, profile, profileError, targetConversationId, _b, mine, mineError, myIds, _c, theirs, theirsError, commonIds, _d, conversations, conversationsError, _e, createdId, createError, forwardError, error_1;
            var _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        if (event.target === overlay) {
                            closeMessageActionSheet();
                            return [2 /*return*/];
                        }
                        button = event.target.closest('[data-message-action]');
                        if (!button)
                            return [2 /*return*/];
                        action = button.dataset.messageAction;
                        closeMessageActionSheet();
                        _g.label = 1;
                    case 1:
                        _g.trys.push([1, 29, , 30]);
                        bodyText = messageTextFromBubble(bubble);
                        if (!(action === 'copy')) return [3 /*break*/, 6];
                        if (!bodyText) {
                            FX.toast('There is no text to copy.');
                            return [2 /*return*/];
                        }
                        _g.label = 2;
                    case 2:
                        _g.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, navigator.clipboard.writeText(bodyText)];
                    case 3:
                        _g.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _g.sent();
                        helper = document.createElement('textarea');
                        helper.value = bodyText;
                        helper.style.position = 'fixed';
                        helper.style.opacity = '0';
                        document.body.appendChild(helper);
                        helper.select();
                        document.execCommand('copy');
                        helper.remove();
                        return [3 /*break*/, 5];
                    case 5:
                        FX.toast('Message copied.');
                        return [3 /*break*/, 28];
                    case 6:
                        if (!(action === 'select')) return [3 /*break*/, 7];
                        body = bubble.querySelector('.message-body');
                        if (!body) {
                            FX.toast('There is no text to select.');
                            return [2 /*return*/];
                        }
                        range = document.createRange();
                        range.selectNodeContents(body);
                        selection = window.getSelection();
                        selection.removeAllRanges();
                        selection.addRange(range);
                        return [3 /*break*/, 28];
                    case 7:
                        if (!(action === 'reply')) return [3 /*break*/, 8];
                        openReplyForMessage(bubble);
                        return [3 /*break*/, 28];
                    case 8:
                        if (!(action === 'report')) return [3 /*break*/, 11];
                        return [4 /*yield*/, window.FrnxupPrompts.prompt('Tell Frnxup why you are reporting this message.')];
                    case 9:
                        reason = _g.sent();
                        if (!reason || reason.trim().length < 3)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'message', target_id: bubble.dataset.messageId, reason: reason.trim() })];
                    case 10:
                        error = (_g.sent()).error;
                        if (error)
                            throw error;
                        FX.toast('Message reported. Frnxup will review it.');
                        return [3 /*break*/, 28];
                    case 11:
                        if (!(action === 'delete-me')) return [3 /*break*/, 15];
                        return [4 /*yield*/, window.FrnxupPrompts.confirm('Hide this message from your chat?')];
                    case 12:
                        if (!(_g.sent()))
                            return [2 /*return*/];
                        key = "frnxup:hidden-messages:v1:".concat(FX.user.id, ":").concat(cid);
                        return [4 /*yield*/, FX.client.from('message_hidden_for').insert({ message_id: bubble.dataset.messageId, user_id: FX.user.id })];
                    case 13:
                        hideError = (_g.sent()).error;
                        if (hideError && hideError.code !== '23505') {
                            hidden = [];
                            try {
                                hidden = JSON.parse(localStorage.getItem(key) || '[]');
                            }
                            catch (_) {
                                hidden = [];
                            }
                            if (!hidden.includes(bubble.dataset.messageId))
                                hidden.push(bubble.dataset.messageId);
                            localStorage.setItem(key, JSON.stringify(hidden));
                        }
                        return [4 /*yield*/, loadMessages(true)];
                    case 14:
                        _g.sent();
                        FX.toast('Message deleted for you.');
                        return [3 /*break*/, 28];
                    case 15:
                        if (!(action === 'delete-everyone')) return [3 /*break*/, 18];
                        if (bubble.dataset.messageMine !== 'true')
                            return [2 /*return*/];
                        return [4 /*yield*/, window.FrnxupPrompts.confirm('Delete this message for everyone in the conversation?')];
                    case 16:
                        if (!(_g.sent()))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('messages').update({ body: 'This message was deleted', media_path: null, media_type: null, deleted_at: new Date().toISOString() }).eq('id', bubble.dataset.messageId).eq('sender_id', FX.user.id)];
                    case 17:
                        error = (_g.sent()).error;
                        if (error)
                            throw error;
                        loadMessages(true);
                        FX.toast('Message deleted for everyone.');
                        return [3 /*break*/, 28];
                    case 18:
                        if (!(action === 'forward')) return [3 /*break*/, 28];
                        if (!bodyText) {
                            FX.toast('Only text messages can be forwarded right now.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, window.FrnxupPrompts.prompt('Enter the username of the Frnxup friend you want to forward this message to.')];
                    case 19:
                        username = _g.sent();
                        if (!username)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name').ilike('username', username.replace(/^@/, '').trim()).maybeSingle()];
                    case 20:
                        _a = _g.sent(), profile = _a.data, profileError = _a.error;
                        if (profileError || !profile)
                            throw new Error('That Frnxup member could not be found.');
                        if (profile.id === FX.user.id)
                            throw new Error('You cannot forward a message to yourself.');
                        targetConversationId = null;
                        return [4 /*yield*/, FX.client.from('conversation_members').select('conversation_id').eq('user_id', FX.user.id)];
                    case 21:
                        _b = _g.sent(), mine = _b.data, mineError = _b.error;
                        if (mineError)
                            throw mineError;
                        myIds = (mine || []).map(function (row) { return row.conversation_id; });
                        if (!myIds.length) return [3 /*break*/, 24];
                        return [4 /*yield*/, FX.client.from('conversation_members').select('conversation_id').eq('user_id', profile.id).in('conversation_id', myIds)];
                    case 22:
                        _c = _g.sent(), theirs = _c.data, theirsError = _c.error;
                        if (theirsError)
                            throw theirsError;
                        commonIds = (theirs || []).map(function (row) { return row.conversation_id; });
                        if (!commonIds.length) return [3 /*break*/, 24];
                        return [4 /*yield*/, FX.client.from('conversations').select('id,kind').in('id', commonIds).eq('kind', 'dm').limit(1)];
                    case 23:
                        _d = _g.sent(), conversations = _d.data, conversationsError = _d.error;
                        if (conversationsError)
                            throw conversationsError;
                        targetConversationId = ((_f = conversations === null || conversations === void 0 ? void 0 : conversations[0]) === null || _f === void 0 ? void 0 : _f.id) || null;
                        _g.label = 24;
                    case 24:
                        if (!!targetConversationId) return [3 /*break*/, 26];
                        return [4 /*yield*/, FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: [profile.id] })];
                    case 25:
                        _e = _g.sent(), createdId = _e.data, createError = _e.error;
                        if (createError)
                            throw createError;
                        targetConversationId = createdId;
                        _g.label = 26;
                    case 26: return [4 /*yield*/, FX.client.from('messages').insert({ conversation_id: targetConversationId, sender_id: FX.user.id, body: "Forwarded message:\n".concat(bodyText), media_path: null, media_type: null, reply_to: null })];
                    case 27:
                        forwardError = (_g.sent()).error;
                        if (forwardError)
                            throw forwardError;
                        FX.toast("Message forwarded to ".concat(profile.display_name || profile.username, "."));
                        _g.label = 28;
                    case 28: return [3 /*break*/, 30];
                    case 29:
                        error_1 = _g.sent();
                        FX.toast(error_1.message || 'This message action could not be completed.');
                        return [3 /*break*/, 30];
                    case 30: return [2 /*return*/];
                }
            });
        }); });
    }
    function setupMessageGestures(host) {
        if (!host || host.dataset.messageGesturesReady === 'true')
            return;
        host.dataset.messageGesturesReady = 'true';
        var clearPressTimer = function () { if (messageLongPressTimer)
            clearTimeout(messageLongPressTimer); messageLongPressTimer = null; };
        host.addEventListener('touchstart', function (event) {
            var bubble = event.target.closest('.message-bubble');
            if (!bubble || event.target.closest('a,button,input,video,audio'))
                return;
            var touch = event.changedTouches[0];
            messageTouchState = { bubble: bubble, x: touch.clientX, y: touch.clientY, moved: false, longPressed: false };
            clearPressTimer();
            messageLongPressTimer = setTimeout(function () {
                if (messageTouchState && !messageTouchState.moved) {
                    messageTouchState.longPressed = true;
                    openMessageActionSheet(bubble);
                }
            }, 540);
        }, { passive: true });
        host.addEventListener('touchmove', function (event) {
            if (!messageTouchState || messageTouchState.longPressed)
                return;
            var touch = event.changedTouches[0];
            var dx = touch.clientX - messageTouchState.x;
            var dy = touch.clientY - messageTouchState.y;
            if (Math.abs(dx) > 9 || Math.abs(dy) > 9) {
                messageTouchState.moved = true;
                clearPressTimer();
            }
            if (dx > 10 && Math.abs(dx) > Math.abs(dy)) {
                messageTouchState.bubble.style.transform = "translateX(".concat(Math.min(dx, 76), "px)");
                messageTouchState.bubble.classList.add('is-swipe-replying');
            }
        }, { passive: true });
        host.addEventListener('touchend', function (event) {
            if (!messageTouchState)
                return;
            clearPressTimer();
            var touch = event.changedTouches[0];
            var dx = touch.clientX - messageTouchState.x;
            var dy = touch.clientY - messageTouchState.y;
            var bubble = messageTouchState.bubble;
            var wasLongPressed = messageTouchState.longPressed;
            bubble.style.transform = '';
            bubble.classList.remove('is-swipe-replying');
            messageTouchState = null;
            if (!wasLongPressed && dx > 64 && Math.abs(dx) > Math.abs(dy) * 1.2)
                openReplyForMessage(bubble);
        }, { passive: true });
        host.addEventListener('touchcancel', function () {
            clearPressTimer();
            if (messageTouchState === null || messageTouchState === void 0 ? void 0 : messageTouchState.bubble) {
                messageTouchState.bubble.style.transform = '';
                messageTouchState.bubble.classList.remove('is-swipe-replying');
            }
            messageTouchState = null;
        }, { passive: true });
        host.addEventListener('contextmenu', function (event) {
            var bubble = event.target.closest('.message-bubble');
            if (!bubble)
                return;
            event.preventDefault();
            if (Date.now() - lastMessageMenuOpenedAt > 450)
                openMessageActionSheet(bubble);
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape')
                closeMessageActionSheet();
        });
    }
    var activeCall = null;
    var incomingCall = null;
    var callsInboxChannel = null;
    var isStartingCall = false;
    var isAcceptingCall = false;
    var callAudioContext = null;
    var callRingtoneTimer = null;
    var callToneNodes = [];
    var callCameraSwitching = false;
    // Free direct WebRTC is the default for Frnxup calls. A TURN relay is not
    // requested and is never a prerequisite for starting or accepting a call.
    var DEFAULT_CALL_STUN_SERVERS = [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' }
    ];
    var rtcIceServerState = { iceServers: DEFAULT_CALL_STUN_SERVERS, source: 'free direct STUN', loadedAt: 0 };
    var rtcIceServerPromise = null;
    function callElement(id) { return document.getElementById(id); }
    function syncCallLocalPreviewFacing(call) {
        var _a, _b, _c, _d;
        var localVideo = callElement('fx-call-local-video');
        if (!localVideo)
            return;
        var manager = window.FXCameraManager;
        var track = (_b = (_a = call === null || call === void 0 ? void 0 : call.localStream) === null || _a === void 0 ? void 0 : _a.getVideoTracks) === null || _b === void 0 ? void 0 : _b.call(_a).find(function (item) { return item.readyState !== 'ended'; });
        var facing = (manager === null || manager === void 0 ? void 0 : manager.getFacing(track, (call === null || call === void 0 ? void 0 : call.facingMode) || 'user')) || (call === null || call === void 0 ? void 0 : call.facingMode) || 'user';
        if (call && call.type === 'video') {
            call.facingMode = facing;
            (_c = manager === null || manager === void 0 ? void 0 : manager.setLocalPreviewFacing) === null || _c === void 0 ? void 0 : _c.call(manager, localVideo, facing, { mirrorFront: true });
        }
        else {
            (_d = manager === null || manager === void 0 ? void 0 : manager.clearLocalPreviewFacing) === null || _d === void 0 ? void 0 : _d.call(manager, localVideo);
        }
    }
    function normalizeIceServers(servers) {
        if (!Array.isArray(servers))
            return [];
        return servers.filter(function (server) {
            if (!server || !(typeof server.urls === 'string' || Array.isArray(server.urls)))
                return false;
            var urls = Array.isArray(server.urls) ? server.urls : [server.urls];
            // Use only no-cost STUN entries from public config; no TURN credential
            // endpoint, paid key, or external relay service is needed for this path.
            return urls.some(function (url) { return /^stun:/i.test(String(url || '')); });
        });
    }
    function prepareRtcConfiguration() {
        return __awaiter(this, arguments, void 0, function (force) {
            if (force === void 0) { force = false; }
            return __generator(this, function (_a) {
                if (!force && rtcIceServerState.loadedAt && Date.now() - rtcIceServerState.loadedAt < 240000)
                    return [2 /*return*/, rtcIceServerState];
                if (rtcIceServerPromise)
                    return [2 /*return*/, rtcIceServerPromise];
                rtcIceServerPromise = Promise.resolve().then(function () {
                    var _a;
                    var configuredStunServers = normalizeIceServers((_a = window.FRNXUP_CONFIG) === null || _a === void 0 ? void 0 : _a.RTC_ICE_SERVERS);
                    var combined = __spreadArray(__spreadArray([], __read(DEFAULT_CALL_STUN_SERVERS), false), __read(configuredStunServers), false);
                    var seen = new Set();
                    var iceServers = combined.filter(function (server) {
                        var key = JSON.stringify(server.urls);
                        if (seen.has(key))
                            return false;
                        seen.add(key);
                        return true;
                    });
                    rtcIceServerState = { iceServers: iceServers, source: 'free direct STUN', loadedAt: Date.now() };
                    console.info('[Frnxup call] Free direct ICE configuration ready. No paid TURN key is required.');
                    return rtcIceServerState;
                }).finally(function () { rtcIceServerPromise = null; });
                return [2 /*return*/, rtcIceServerPromise];
            });
        });
    }
    function rtcConfiguration() {
        var state = rtcIceServerState || {};
        return {
            iceServers: Array.isArray(state.iceServers) && state.iceServers.length ? state.iceServers : DEFAULT_CALL_STUN_SERVERS,
            iceTransportPolicy: 'all',
            iceCandidatePoolSize: 4
        };
    }
    function callIceFailureMessage() {
        return 'A direct connection could not be established on this network. Frnxup tried its free connection path. Please retry on both devices or try another network. No paid TURN key is required.';
    }
    function getCallAudioContext() {
        var AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass)
            return null;
        if (!callAudioContext)
            callAudioContext = new AudioContextClass();
        if (callAudioContext.state === 'suspended')
            callAudioContext.resume().catch(function () { });
        return callAudioContext;
    }
    function unlockCallAudio() {
        var context = getCallAudioContext();
        if (context && context.state === 'suspended')
            context.resume().catch(function () { });
    }
    function stopCallRingtone() {
        if (callRingtoneTimer)
            clearInterval(callRingtoneTimer);
        callRingtoneTimer = null;
    }
    function playCallToneSequence(frequencies, duration, gap) {
        if (duration === void 0) { duration = 0.18; }
        if (gap === void 0) { gap = 0.08; }
        var context = getCallAudioContext();
        if (!context)
            return;
        var schedule = function () {
            var start = context.currentTime + 0.025;
            frequencies.forEach(function (frequency, index) {
                var oscillator = context.createOscillator();
                var gain = context.createGain();
                var at = start + index * (duration + gap);
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, at);
                gain.gain.setValueAtTime(0.0001, at);
                gain.gain.exponentialRampToValueAtTime(0.12, at + 0.025);
                gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
                oscillator.connect(gain);
                gain.connect(context.destination);
                oscillator.start(at);
                oscillator.stop(at + duration + 0.02);
                callToneNodes.push(oscillator);
                oscillator.onended = function () { callToneNodes = callToneNodes.filter(function (node) { return node !== oscillator; }); };
            });
        };
        if (context.state === 'suspended')
            context.resume().then(schedule).catch(function () { });
        else
            schedule();
    }
    function startCallRingtone() {
        stopCallRingtone();
        playCallToneSequence([440, 480], 0.34, 0.09);
        callRingtoneTimer = setInterval(function () { return playCallToneSequence([440, 480], 0.34, 0.09); }, 2500);
    }
    function playCallCue(kind) {
        stopCallRingtone();
        if (kind === 'connected')
            playCallToneSequence([523.25, 659.25], 0.16, 0.07);
        else if (kind === 'disconnected')
            playCallToneSequence([493.88, 392, 311.13], 0.19, 0.08);
    }
    function callInitials(name) {
        return String(name || 'Frnxup member').trim().split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join('').toUpperCase() || 'F';
    }
    function setCallStatus(message) {
        var status = callElement('fx-call-status');
        if (status)
            status.textContent = message;
        var returnButton = callElement('fx-call-return');
        if (returnButton && activeCall)
            returnButton.textContent = "Return to ".concat(activeCall.peerName || 'call');
    }
    function waitForRealtime(channel, timeoutMs) {
        if (timeoutMs === void 0) { timeoutMs = 8000; }
        return new Promise(function (resolve) {
            var settled = false;
            var timer = setTimeout(function () { return finish(false); }, timeoutMs);
            function finish(ready) {
                if (settled)
                    return;
                settled = true;
                clearTimeout(timer);
                resolve(ready);
            }
            channel.subscribe(function (status) {
                if (status === 'SUBSCRIBED')
                    finish(true);
                else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED')
                    finish(false);
            });
        });
    }
    function showCallWindow(details, mode) {
        var _a;
        var layer = callElement('fx-call-layer');
        var title = callElement('fx-call-title');
        var kind = callElement('fx-call-kind');
        var avatarHost = callElement('fx-call-peer-avatar');
        var avatarImage = callElement('fx-call-peer-avatar-image');
        var avatarInitials = callElement('fx-call-peer-avatar-initials');
        var peerInfo = callElement('fx-call-peer-info');
        var incomingActions = callElement('fx-call-incoming-actions');
        var activeActions = callElement('fx-call-active-actions');
        var cameraButton = callElement('fx-call-camera');
        var switchButton = callElement('fx-call-switch-camera');
        var returnButton = callElement('fx-call-return');
        if (!layer)
            return;
        layer.hidden = false;
        layer.classList.toggle('is-video-call', details.type === 'video');
        layer.classList.toggle('is-voice-call', details.type !== 'video');
        document.body.classList.add('fx-call-open');
        if (returnButton)
            returnButton.hidden = true;
        if (title)
            title.textContent = details.peerName || 'Frnxup member';
        if (kind)
            kind.textContent = details.type === 'video' ? 'Video call' : 'Voice call';
        if (avatarHost)
            avatarHost.hidden = false;
        if (avatarInitials)
            avatarInitials.textContent = callInitials(details.peerName);
        if (avatarImage) {
            avatarImage.hidden = !details.peerAvatar;
            avatarImage.src = details.peerAvatar || '/Asset/frnxup-default-avatar.jpg';
            avatarImage.alt = "".concat(details.peerName || 'Frnxup member', " profile picture");
            avatarImage.onerror = function () { avatarImage.onerror = null; avatarImage.src = '/Asset/frnxup-default-avatar.jpg'; };
        }
        if (peerInfo)
            peerInfo.hidden = false;
        if (incomingActions)
            incomingActions.hidden = mode !== 'incoming';
        if (activeActions)
            activeActions.hidden = mode === 'incoming';
        if (cameraButton) {
            cameraButton.hidden = false;
            cameraButton.disabled = details.type !== 'video';
            cameraButton.classList.toggle('is-unavailable', details.type !== 'video');
            cameraButton.setAttribute('aria-label', details.type === 'video' ? 'Turn camera off' : 'Camera unavailable in a voice call');
        }
        if (switchButton) {
            switchButton.hidden = details.type !== 'video';
            switchButton.disabled = false;
            switchButton.removeAttribute('aria-busy');
            var facing = details.facingMode || ((_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.getPreferredFacing('user')) || 'user';
            switchButton.setAttribute('aria-label', facing === 'user' ? 'Switch to back camera' : 'Switch to front camera');
            switchButton.title = facing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
        }
        var remoteVideo = callElement('fx-call-remote-video');
        var remoteAudio = callElement('fx-call-remote-audio');
        var localPreview = callElement('fx-call-local-preview');
        if (remoteVideo) {
            remoteVideo.hidden = true;
            remoteVideo.srcObject = null;
            remoteVideo.muted = false;
        }
        if (remoteAudio) {
            remoteAudio.srcObject = null;
            remoteAudio.hidden = true;
            remoteAudio.muted = false;
        }
        if (localPreview)
            localPreview.hidden = !(mode === 'active' && details.type === 'video');
        setCallStatus(mode === 'incoming' ? 'Incoming call…' : mode === 'outgoing' ? 'Ringing…' : 'Connecting…');
        var endButton = callElement('fx-call-end');
        if (endButton)
            endButton.setAttribute('aria-label', mode === 'outgoing' ? 'Cancel call' : 'End call');
        var muteButton = callElement('fx-call-mute');
        if (muteButton) {
            muteButton.setAttribute('aria-pressed', 'false');
            muteButton.setAttribute('aria-label', 'Mute microphone');
        }
        if (cameraButton) {
            cameraButton.setAttribute('aria-pressed', 'false');
            cameraButton.setAttribute('aria-label', 'Turn camera off');
        }
        var speakerButton = callElement('fx-call-speaker');
        if (speakerButton) {
            speakerButton.hidden = details.type === 'video';
            speakerButton.setAttribute('aria-pressed', 'false');
            speakerButton.setAttribute('aria-label', 'Turn speaker off');
        }
        if (mode === 'incoming' || mode === 'outgoing')
            startCallRingtone();
        else
            stopCallRingtone();
    }
    function minimizeCallWindow() {
        if (!activeCall)
            return;
        var layer = callElement('fx-call-layer');
        var returnButton = callElement('fx-call-return');
        if (layer)
            layer.hidden = true;
        if (returnButton) {
            returnButton.hidden = false;
            returnButton.textContent = "Return to ".concat(activeCall.peerName || 'call');
        }
        document.body.classList.remove('fx-call-open');
    }
    function restoreCallWindow() {
        var layer = callElement('fx-call-layer');
        var returnButton = callElement('fx-call-return');
        if (layer && activeCall)
            layer.hidden = false;
        if (returnButton)
            returnButton.hidden = true;
        if (activeCall)
            document.body.classList.add('fx-call-open');
    }
    function closeCallWindow() {
        var _a, _b;
        callCameraSwitching = false;
        var layer = callElement('fx-call-layer');
        var returnButton = callElement('fx-call-return');
        if (layer)
            layer.hidden = true;
        if (returnButton)
            returnButton.hidden = true;
        document.body.classList.remove('fx-call-open');
        stopCallRingtone();
        var remoteVideo = callElement('fx-call-remote-video');
        var remoteAudio = callElement('fx-call-remote-audio');
        var localVideo = callElement('fx-call-local-video');
        if (remoteVideo) {
            remoteVideo.pause();
            remoteVideo.srcObject = null;
            remoteVideo.hidden = true;
        }
        if (remoteAudio) {
            remoteAudio.pause();
            remoteAudio.srcObject = null;
            remoteAudio.hidden = true;
        }
        if (localVideo) {
            localVideo.pause();
            localVideo.srcObject = null;
            (_b = (_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.clearLocalPreviewFacing) === null || _b === void 0 ? void 0 : _b.call(_a, localVideo);
        }
        var localPreview = callElement('fx-call-local-preview');
        if (localPreview)
            localPreview.hidden = true;
    }
    function stopCallMedia(call) {
        if (!call)
            return;
        if (call.localStream)
            call.localStream.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
        if (call.remoteStream)
            call.remoteStream.getTracks().forEach(function (track) { try {
                track.stop();
            }
            catch (_) { } });
        if (call.pc) {
            try {
                call.pc.ontrack = null;
                call.pc.onicecandidate = null;
                call.pc.close();
            }
            catch (_) { }
        }
        if (call.channel && FX.client)
            FX.client.removeChannel(call.channel);
        if (call.ringTimer)
            clearTimeout(call.ringTimer);
        if (call.heartbeatTimer)
            clearInterval(call.heartbeatTimer);
        if (call.signalPollTimer)
            clearInterval(call.signalPollTimer);
        if (call.disconnectTimer)
            clearTimeout(call.disconnectTimer);
        if (call.qualityTimer)
            clearInterval(call.qualityTimer);
        if (call.iceRestartWaitTimer)
            clearTimeout(call.iceRestartWaitTimer);
        if (call.iceRestartTimer)
            clearTimeout(call.iceRestartTimer);
    }
    function cleanupActiveCall(call, message) {
        if (call && activeCall && activeCall.id !== call.id)
            return;
        var endingCall = call || activeCall;
        if (endingCall && !endingCall.disconnectedTonePlayed) {
            endingCall.disconnectedTonePlayed = true;
            playCallCue('disconnected');
        }
        stopCallMedia(endingCall);
        activeCall = null;
        incomingCall = null;
        closeCallWindow();
        if (message)
            FX.toast(message);
    }
    function callFriendlyError(error) {
        var text = String((error === null || error === void 0 ? void 0 : error.message) || error || '');
        if (/frnxup_calls|frnxup_call_signals|frnxup_set_call_status|schema cache|does not exist|could not find the table/i.test(text)) {
            return 'Calling is not enabled on the Frnxup database yet. Apply the one-to-one calls migration, then refresh this page.';
        }
        if (/permission|denied|notallowed/i.test(text))
            return 'Microphone or camera permission was denied. Allow access in your browser settings and try again.';
        if (/secure context/i.test(text))
            return 'Calls require HTTPS and a browser that supports microphone and camera access.';
        return text || 'The call could not be started. Please try again.';
    }
    function getCallMedia(type) {
        return __awaiter(this, void 0, void 0, function () {
            var acquired, stream, activeAudioTrack, track, facing;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!window.isSecureContext || !((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia) || !window.RTCPeerConnection) {
                            throw new Error('Calls require HTTPS and a browser that supports microphone and camera access.');
                        }
                        if (!window.FXCameraManager)
                            throw new Error('Frnxup camera services could not load. Refresh the page and try again.');
                        return [4 /*yield*/, window.FXCameraManager.acquireMedia({
                                audio: true,
                                video: type === 'video',
                                profile: 'call',
                                fallbackFacing: 'user',
                                allowSilent: false
                            })];
                    case 1:
                        acquired = _d.sent();
                        stream = (acquired === null || acquired === void 0 ? void 0 : acquired.stream) || acquired;
                        if (!stream || typeof stream.getTracks !== 'function') {
                            throw new Error('The browser did not provide a usable microphone or camera stream. Check device permissions and try again.');
                        }
                        activeAudioTrack = (_b = stream.getAudioTracks) === null || _b === void 0 ? void 0 : _b.call(stream).find(function (track) { return track.readyState !== 'ended'; });
                        if (!activeAudioTrack) {
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                            throw new Error('The microphone did not provide an active audio track. Allow microphone access and try again.');
                        }
                        if (type === 'video') {
                            track = (_c = stream.getVideoTracks) === null || _c === void 0 ? void 0 : _c.call(stream).find(function (item) { return item.readyState !== 'ended'; });
                            if (!track) {
                                stream.getTracks().forEach(function (item) { return item.stop(); });
                                throw new Error('The camera did not provide an active video track. Allow camera access and try again.');
                            }
                            facing = window.FXCameraManager.getFacing(track, 'user');
                            window.FXCameraManager.rememberFacing(facing);
                        }
                        return [2 /*return*/, stream];
                }
            });
        });
    }
    function startCallHeartbeat(call) {
        if (!call)
            return;
        call.heartbeatTimer = setInterval(function () {
            if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            FX.client.rpc('frnxup_touch_call', { p_call_id: call.id }).then(function (_a) {
                var error = _a.error;
                if (error)
                    console.warn('[Frnxup call] Heartbeat could not be refreshed:', error);
            }).catch(function (error) { return console.warn('[Frnxup call] Heartbeat request failed:', error); });
        }, 20000);
    }
    function writeCallSignal(call, signalType, payload) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.from('frnxup_call_signals').insert({
                            call_id: call.id,
                            sender_id: FX.user.id,
                            signal_type: signalType,
                            payload: JSON.parse(JSON.stringify(payload))
                        })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [2 /*return*/];
                }
            });
        });
    }
    function flushCallCandidates(call) {
        return __awaiter(this, void 0, void 0, function () {
            var pending, pending_1, pending_1_1, candidate, _2, e_1_1;
            var e_1, _a;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!((_b = call === null || call === void 0 ? void 0 : call.pc) === null || _b === void 0 ? void 0 : _b.remoteDescription) || !((_c = call.pendingCandidates) === null || _c === void 0 ? void 0 : _c.length))
                            return [2 /*return*/];
                        pending = call.pendingCandidates.splice(0);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 8, 9, 10]);
                        pending_1 = __values(pending), pending_1_1 = pending_1.next();
                        _d.label = 2;
                    case 2:
                        if (!!pending_1_1.done) return [3 /*break*/, 7];
                        candidate = pending_1_1.value;
                        _d.label = 3;
                    case 3:
                        _d.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, call.pc.addIceCandidate(candidate)];
                    case 4:
                        _d.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        _2 = _d.sent();
                        return [3 /*break*/, 6];
                    case 6:
                        pending_1_1 = pending_1.next();
                        return [3 /*break*/, 2];
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        e_1_1 = _d.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 10];
                    case 9:
                        try {
                            if (pending_1_1 && !pending_1_1.done && (_a = pending_1.return)) _a.call(pending_1);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function processCallSignal(call, signal) {
        return __awaiter(this, void 0, void 0, function () {
            var pc, payload, answer, _3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!call || !signal || !signal.id || call.processedSignals.has(signal.id))
                            return [2 /*return*/];
                        if (signal.sender_id !== call.peerId)
                            return [2 /*return*/];
                        call.processedSignals.add(signal.id);
                        pc = call.pc;
                        if (!pc)
                            return [2 /*return*/];
                        payload = signal.payload || {};
                        if (!(signal.signal_type === 'offer' && call.role === 'callee')) return [3 /*break*/, 6];
                        // Reuse the existing offer/answer signal types for a no-cost ICE restart.
                        if (pc.signalingState !== 'stable')
                            return [2 /*return*/];
                        return [4 /*yield*/, pc.setRemoteDescription(payload)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, flushCallCandidates(call)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, pc.createAnswer()];
                    case 3:
                        answer = _a.sent();
                        return [4 /*yield*/, pc.setLocalDescription(answer)];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, writeCallSignal(call, 'answer', pc.localDescription)];
                    case 5:
                        _a.sent();
                        setCallStatus('Connecting…');
                        return [3 /*break*/, 15];
                    case 6:
                        if (!(signal.signal_type === 'answer' && call.role === 'caller')) return [3 /*break*/, 9];
                        if (pc.signalingState !== 'have-local-offer')
                            return [2 /*return*/];
                        return [4 /*yield*/, pc.setRemoteDescription(payload)];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, flushCallCandidates(call)];
                    case 8:
                        _a.sent();
                        setCallStatus('Connecting…');
                        return [3 /*break*/, 15];
                    case 9:
                        if (!(signal.signal_type === 'ice_candidate')) return [3 /*break*/, 15];
                        if (!pc.remoteDescription) return [3 /*break*/, 14];
                        _a.label = 10;
                    case 10:
                        _a.trys.push([10, 12, , 13]);
                        return [4 /*yield*/, pc.addIceCandidate(payload)];
                    case 11:
                        _a.sent();
                        return [3 /*break*/, 13];
                    case 12:
                        _3 = _a.sent();
                        return [3 /*break*/, 13];
                    case 13: return [3 /*break*/, 15];
                    case 14:
                        call.pendingCandidates.push(payload);
                        _a.label = 15;
                    case 15: return [2 /*return*/];
                }
            });
        });
    }
    function startCallVideoQualityMonitor(call) {
        var _this = this;
        var _a, _b;
        if (!call || call.type !== 'video' || call.qualityTimer || !((_a = call.pc) === null || _a === void 0 ? void 0 : _a.getStats) || !((_b = window.FXCameraManager) === null || _b === void 0 ? void 0 : _b.applyVideoQuality))
            return;
        call.qualityLevel = 'normal';
        call.qualityPoorCount = 0;
        call.qualityGoodCount = 0;
        call.qualitySnapshot = { at: 0, bytesSent: 0 };
        call.qualityTimer = setInterval(function () { return __awaiter(_this, void 0, void 0, function () {
            var stats, available_1, sentBytes_1, received_1, lost_1, now, elapsed, bitrate, lossRate, poor, nextLevel, track, _a, error_2;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id || ((_b = call.pc) === null || _b === void 0 ? void 0 : _b.connectionState) !== 'connected')
                            return [2 /*return*/];
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 6, , 7]);
                        return [4 /*yield*/, call.pc.getStats()];
                    case 2:
                        stats = _e.sent();
                        available_1 = 0;
                        sentBytes_1 = 0;
                        received_1 = 0;
                        lost_1 = 0;
                        stats.forEach(function (report) {
                            if (report.type === 'candidate-pair' && (report.selected || (report.nominated && report.state === 'succeeded')) && report.availableOutgoingBitrate) {
                                available_1 = Math.max(available_1, report.availableOutgoingBitrate);
                            }
                            if (report.type === 'outbound-rtp' && (report.kind === 'video' || report.mediaType === 'video'))
                                sentBytes_1 += report.bytesSent || 0;
                            if (report.type === 'inbound-rtp' && (report.kind === 'video' || report.mediaType === 'video')) {
                                received_1 += report.packetsReceived || 0;
                                lost_1 += report.packetsLost || 0;
                            }
                        });
                        now = Date.now();
                        elapsed = call.qualitySnapshot.at ? Math.max(1, now - call.qualitySnapshot.at) : 0;
                        bitrate = elapsed && sentBytes_1 >= call.qualitySnapshot.bytesSent
                            ? ((sentBytes_1 - call.qualitySnapshot.bytesSent) * 8 * 1000) / elapsed : 0;
                        call.qualitySnapshot = { at: now, bytesSent: sentBytes_1 };
                        lossRate = received_1 + lost_1 ? lost_1 / (received_1 + lost_1) : 0;
                        poor = (available_1 > 0 && available_1 < 500000) || (bitrate > 0 && bitrate < 220000) || lossRate > 0.08;
                        if (poor) {
                            call.qualityPoorCount += 1;
                            call.qualityGoodCount = 0;
                        }
                        else if (available_1 > 1000000 && lossRate < 0.035) {
                            call.qualityGoodCount += 1;
                            call.qualityPoorCount = 0;
                        }
                        else {
                            call.qualityPoorCount = Math.max(0, call.qualityPoorCount - 1);
                            call.qualityGoodCount = 0;
                        }
                        nextLevel = call.qualityPoorCount >= 2 ? 'low' : call.qualityGoodCount >= 3 ? 'normal' : call.qualityLevel;
                        if (!(nextLevel !== call.qualityLevel)) return [3 /*break*/, 5];
                        track = (_d = (_c = call.localStream) === null || _c === void 0 ? void 0 : _c.getVideoTracks) === null || _d === void 0 ? void 0 : _d.call(_c)[0];
                        _a = track;
                        if (!_a) return [3 /*break*/, 4];
                        return [4 /*yield*/, window.FXCameraManager.applyVideoQuality(track, 'call', nextLevel)];
                    case 3:
                        _a = (_e.sent());
                        _e.label = 4;
                    case 4:
                        if (_a)
                            call.qualityLevel = nextLevel;
                        _e.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_2 = _e.sent();
                        console.debug('[Frnxup call] Adaptive video quality check skipped:', error_2);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        }); }, 10000);
    }
    function restartFreeCallConnection(call) {
        return __awaiter(this, void 0, void 0, function () {
            var offer, error_3;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!call || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id || !call.pc)
                            return [2 /*return*/];
                        if (call.pc.connectionState === 'connected' || ['connected', 'completed'].includes(call.pc.iceConnectionState))
                            return [2 /*return*/];
                        if (call.role !== 'caller') {
                            setCallStatus('Reconnecting directly… waiting for the other device.');
                            return [2 /*return*/];
                        }
                        if (call.iceRestartInFlight || call.iceRestartAttempts >= 2) {
                            if (call.iceRestartAttempts >= 2 && !call.iceRestartInFlight)
                                setCallStatus(callIceFailureMessage());
                            return [2 /*return*/];
                        }
                        if (call.pc.signalingState !== 'stable') {
                            if ((call.iceRestartWaits || 0) >= 5) {
                                setCallStatus(callIceFailureMessage());
                                return [2 /*return*/];
                            }
                            call.iceRestartWaits = (call.iceRestartWaits || 0) + 1;
                            if (call.iceRestartWaitTimer)
                                clearTimeout(call.iceRestartWaitTimer);
                            call.iceRestartWaitTimer = setTimeout(function () {
                                call.iceRestartWaitTimer = null;
                                restartFreeCallConnection(call).catch(function (error) { return console.warn('[Frnxup call] ICE restart retry failed:', error); });
                            }, 1200);
                            return [2 /*return*/];
                        }
                        call.iceRestartInFlight = true;
                        call.iceRestartAttempts = (call.iceRestartAttempts || 0) + 1;
                        setCallStatus("Trying free direct reconnection (".concat(call.iceRestartAttempts, "/2)\u2026"));
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 5, 6, 7]);
                        (_b = (_a = call.pc).restartIce) === null || _b === void 0 ? void 0 : _b.call(_a);
                        return [4 /*yield*/, call.pc.createOffer({ iceRestart: true })];
                    case 2:
                        offer = _c.sent();
                        return [4 /*yield*/, call.pc.setLocalDescription(offer)];
                    case 3:
                        _c.sent();
                        return [4 /*yield*/, writeCallSignal(call, 'offer', call.pc.localDescription)];
                    case 4:
                        _c.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        error_3 = _c.sent();
                        console.warn('[Frnxup call] Free ICE restart failed:', (error_3 === null || error_3 === void 0 ? void 0 : error_3.message) || error_3);
                        if (call.iceRestartAttempts >= 2)
                            setCallStatus(callIceFailureMessage());
                        return [3 /*break*/, 7];
                    case 6:
                        call.iceRestartInFlight = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function setupCallPeerConnection(call) {
        var _this = this;
        var pc = new RTCPeerConnection(rtcConfiguration());
        call.pc = pc;
        call.pendingCandidates = [];
        call.processedSignals = new Set();
        call.remoteStream = new MediaStream();
        call.videoSender = null;
        call.localStream.getTracks().forEach(function (track) {
            var sender = pc.addTrack(track, call.localStream);
            if (track.kind === 'video')
                call.videoSender = sender;
        });
        pc.onicecandidate = function (event) {
            if (!event.candidate || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            writeCallSignal(call, 'ice_candidate', event.candidate.toJSON ? event.candidate.toJSON() : event.candidate)
                .catch(function (error) {
                call.signalWriteFailed = true;
                console.warn('[Frnxup call] ICE signal could not be sent:', error);
                setCallStatus('Secure call setup is delayed. Retrying connection…');
            });
        };
        pc.onicecandidateerror = function (event) {
            call.lastIceCandidateError = {
                url: event.url || '',
                code: event.errorCode || 0,
                text: event.errorText || ''
            };
            console.warn('[Frnxup call] ICE server candidate error:', call.lastIceCandidateError);
        };
        pc.ontrack = function (event) {
            var _a;
            var track = event.track;
            if (!track)
                return;
            if (!call.remoteStream)
                call.remoteStream = new MediaStream();
            if (!call.remoteStream.getTracks().some(function (item) { return item.id === track.id; }))
                call.remoteStream.addTrack(track);
            var remoteVideo = callElement('fx-call-remote-video');
            var remoteAudio = callElement('fx-call-remote-audio');
            var peerInfo = callElement('fx-call-peer-info');
            if (track.kind === 'audio' && remoteAudio) {
                // Keep audio on a dedicated audio element for both call types. This
                // avoids a video element being treated as ready when only audio arrived.
                remoteAudio.srcObject = new MediaStream([track]);
                remoteAudio.hidden = false;
                remoteAudio.play().catch(function (error) {
                    console.warn('[Frnxup call] Remote audio playback is waiting for browser interaction:', (error === null || error === void 0 ? void 0 : error.message) || error);
                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id)
                        setCallStatus('Call connected. Tap the screen if you cannot hear audio.');
                });
                if (call.type === 'video' && (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id && peerInfo && !peerInfo.hidden) {
                    setCallStatus('Audio connected · waiting for video…');
                }
            }
            if (track.kind === 'video' && call.type === 'video' && remoteVideo) {
                var revealVideoWhenReady = function () {
                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                        return;
                    if (remoteVideo.videoWidth > 0 && remoteVideo.videoHeight > 0 && remoteVideo.readyState >= 2) {
                        remoteVideo.hidden = false;
                        if (peerInfo)
                            peerInfo.hidden = true;
                        setCallStatus('Connected');
                    }
                };
                remoteVideo.muted = true;
                remoteVideo.srcObject = new MediaStream([track]);
                remoteVideo.hidden = false;
                remoteVideo.addEventListener('loadeddata', revealVideoWhenReady);
                remoteVideo.addEventListener('playing', revealVideoWhenReady);
                (_a = track.addEventListener) === null || _a === void 0 ? void 0 : _a.call(track, 'unmute', revealVideoWhenReady);
                remoteVideo.play().then(revealVideoWhenReady).catch(function (error) {
                    console.warn('[Frnxup call] Remote video playback is waiting for browser interaction:', (error === null || error === void 0 ? void 0 : error.message) || error);
                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id)
                        setCallStatus('Video received. Waiting for playback…');
                });
                revealVideoWhenReady();
            }
        };
        pc.oniceconnectionstatechange = function () {
            if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            if (pc.iceConnectionState === 'checking')
                setCallStatus('Connecting directly…');
            else if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
                call.iceRestartAttempts = 0;
                call.iceRestartWaits = 0;
                if (call.iceRestartTimer)
                    clearTimeout(call.iceRestartTimer);
                call.iceRestartTimer = null;
                setCallStatus('Connected');
            }
            else if (pc.iceConnectionState === 'failed') {
                setCallStatus('Direct connection interrupted. Trying again…');
                restartFreeCallConnection(call).catch(function (error) { return console.warn('[Frnxup call] Direct reconnection failed:', error); });
            }
            else if (pc.iceConnectionState === 'disconnected') {
                setCallStatus('Connection interrupted. Trying to reconnect…');
                if (!call.iceRestartTimer)
                    call.iceRestartTimer = setTimeout(function () {
                        call.iceRestartTimer = null;
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id && pc.iceConnectionState === 'disconnected') {
                            restartFreeCallConnection(call).catch(function (error) { return console.warn('[Frnxup call] Direct reconnection failed:', error); });
                        }
                    }, 2500);
            }
        };
        pc.onconnectionstatechange = function () {
            if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                return;
            if (pc.connectionState === 'connected') {
                call.iceRestartAttempts = 0;
                call.iceRestartWaits = 0;
                stopCallRingtone();
                if (!call.connectedTonePlayed) {
                    call.connectedTonePlayed = true;
                    playCallCue('connected');
                }
                setCallStatus('Connected');
                startCallVideoQualityMonitor(call);
            }
            else if (pc.connectionState === 'connecting') {
                if (call.disconnectTimer)
                    clearTimeout(call.disconnectTimer);
                if (call.iceRestartTimer)
                    clearTimeout(call.iceRestartTimer);
                call.iceRestartTimer = null;
                if (call.qualityTimer)
                    clearInterval(call.qualityTimer);
                call.qualityTimer = null;
                call.disconnectTimer = null;
                setCallStatus('Connecting…');
            }
            else if (pc.connectionState === 'disconnected') {
                setCallStatus('Connection interrupted. Reconnecting…');
                if (!call.disconnectTimer)
                    call.disconnectTimer = setTimeout(function () { return __awaiter(_this, void 0, void 0, function () {
                        var _4;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id || pc.connectionState !== 'disconnected')
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, , 4]);
                                    return [4 /*yield*/, setCallStatusOnServer(call.id, 'ended')];
                                case 2:
                                    _a.sent();
                                    return [3 /*break*/, 4];
                                case 3:
                                    _4 = _a.sent();
                                    return [3 /*break*/, 4];
                                case 4:
                                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id)
                                        cleanupActiveCall(call, 'Call disconnected.');
                                    return [2 /*return*/];
                            }
                        });
                    }); }, 25000);
            }
            else if (pc.connectionState === 'failed') {
                if (call.disconnectTimer)
                    clearTimeout(call.disconnectTimer);
                if (call.qualityTimer)
                    clearInterval(call.qualityTimer);
                call.qualityTimer = null;
                call.disconnectTimer = null;
                setCallStatus('Direct connection interrupted. Trying again…');
                restartFreeCallConnection(call).catch(function (error) { return console.warn('[Frnxup call] Direct reconnection failed:', error); });
                if (!call.disconnectedTonePlayed) {
                    call.disconnectedTonePlayed = true;
                    playCallCue('disconnected');
                }
            }
        };
        var localVideo = callElement('fx-call-local-video');
        var localPreview = callElement('fx-call-local-preview');
        if (call.type === 'video' && localVideo && localPreview) {
            localVideo.srcObject = call.localStream;
            syncCallLocalPreviewFacing(call);
            localPreview.hidden = false;
            localVideo.play().catch(function () { });
        }
    }
    function startCallSignalPolling(call) {
        var _this = this;
        if (!call || call.signalPollTimer || !FX.client)
            return;
        var pollInFlight = false;
        var poll = function () { return __awaiter(_this, void 0, void 0, function () {
            var _a, signals, signalError, _b, _c, signal, e_2_1, _d, currentRow, callError, error_4;
            var e_2, _e;
            var _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id) {
                            if (call.signalPollTimer)
                                clearInterval(call.signalPollTimer);
                            call.signalPollTimer = null;
                            return [2 /*return*/];
                        }
                        if (call.realtimeReady && ((_f = call.pc) === null || _f === void 0 ? void 0 : _f.connectionState) === 'connected') {
                            if (call.signalPollTimer)
                                clearInterval(call.signalPollTimer);
                            call.signalPollTimer = null;
                            return [2 /*return*/];
                        }
                        if (pollInFlight)
                            return [2 /*return*/];
                        pollInFlight = true;
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 12, 13, 14]);
                        return [4 /*yield*/, FX.client.from('frnxup_call_signals')
                                .select('id,call_id,sender_id,signal_type,payload,created_at')
                                .eq('call_id', call.id).order('created_at', { ascending: true }).limit(100)];
                    case 2:
                        _a = _h.sent(), signals = _a.data, signalError = _a.error;
                        if (signalError)
                            throw signalError;
                        _h.label = 3;
                    case 3:
                        _h.trys.push([3, 8, 9, 10]);
                        _b = __values(signals || []), _c = _b.next();
                        _h.label = 4;
                    case 4:
                        if (!!_c.done) return [3 /*break*/, 7];
                        signal = _c.value;
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                            return [3 /*break*/, 7];
                        return [4 /*yield*/, processCallSignal(call, signal)];
                    case 5:
                        _h.sent();
                        _h.label = 6;
                    case 6:
                        _c = _b.next();
                        return [3 /*break*/, 4];
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        e_2_1 = _h.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 10];
                    case 9:
                        try {
                            if (_c && !_c.done && (_e = _b.return)) _e.call(_b);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 10:
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('frnxup_calls')
                                .select('id,status').eq('id', call.id).maybeSingle()];
                    case 11:
                        _d = _h.sent(), currentRow = _d.data, callError = _d.error;
                        if (callError)
                            throw callError;
                        if (currentRow)
                            handleCallStatusUpdate(call, currentRow);
                        return [3 /*break*/, 14];
                    case 12:
                        error_4 = _h.sent();
                        console.warn('[Frnxup call] Signaling fallback poll failed; it will retry:', (error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || error_4);
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id && ((_g = call.pc) === null || _g === void 0 ? void 0 : _g.connectionState) !== 'connected') {
                            setCallStatus('Connection setup is delayed. Retrying…');
                        }
                        return [3 /*break*/, 14];
                    case 13:
                        pollInFlight = false;
                        return [7 /*endfinally*/];
                    case 14: return [2 /*return*/];
                }
            });
        }); };
        call.signalPollTimer = setInterval(poll, 1800);
        poll();
    }
    function subscribeToCall(call) {
        return __awaiter(this, void 0, void 0, function () {
            var realtimeReady, _a, data, error, _b, _c, signal, e_3_1, _d, currentRow, callError;
            var e_3, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        call.channel = FX.client.channel("frnxup-call-".concat(call.id))
                            .on('postgres_changes', {
                            event: 'INSERT', schema: 'public', table: 'frnxup_call_signals', filter: "call_id=eq.".concat(call.id)
                        }, function (event) {
                            processCallSignal(call, event.new).catch(function (error) {
                                console.warn('[Frnxup call] Signal processing failed:', error);
                                setCallStatus('The call connection could not be negotiated.');
                            });
                        })
                            .on('postgres_changes', {
                            event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: "id=eq.".concat(call.id)
                        }, function (event) { return handleCallStatusUpdate(call, event.new); });
                        return [4 /*yield*/, waitForRealtime(call.channel)];
                    case 1:
                        realtimeReady = _f.sent();
                        if (!realtimeReady) {
                            console.warn('[Frnxup call] Realtime signaling is unavailable; using database polling fallback.');
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_call_signals')
                                .select('id,call_id,sender_id,signal_type,payload,created_at')
                                .eq('call_id', call.id).order('created_at', { ascending: true }).limit(100)];
                    case 2:
                        _a = _f.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        _f.label = 3;
                    case 3:
                        _f.trys.push([3, 8, 9, 10]);
                        _b = __values(data || []), _c = _b.next();
                        _f.label = 4;
                    case 4:
                        if (!!_c.done) return [3 /*break*/, 7];
                        signal = _c.value;
                        return [4 /*yield*/, processCallSignal(call, signal)];
                    case 5:
                        _f.sent();
                        _f.label = 6;
                    case 6:
                        _c = _b.next();
                        return [3 /*break*/, 4];
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        e_3_1 = _f.sent();
                        e_3 = { error: e_3_1 };
                        return [3 /*break*/, 10];
                    case 9:
                        try {
                            if (_c && !_c.done && (_e = _b.return)) _e.call(_b);
                        }
                        finally { if (e_3) throw e_3.error; }
                        return [7 /*endfinally*/];
                    case 10: return [4 /*yield*/, FX.client.from('frnxup_calls')
                            .select('id,status').eq('id', call.id).maybeSingle()];
                    case 11:
                        _d = _f.sent(), currentRow = _d.data, callError = _d.error;
                        if (callError)
                            throw callError;
                        if (currentRow)
                            handleCallStatusUpdate(call, currentRow);
                        call.realtimeReady = realtimeReady;
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id)
                            startCallSignalPolling(call);
                        return [2 /*return*/];
                }
            });
        });
    }
    function handleCallStatusUpdate(call, row) {
        var _a;
        if (!row || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id)
            return;
        call.status = row.status;
        if (row.status === 'accepted') {
            stopCallRingtone();
            setCallStatus(((_a = call.pc) === null || _a === void 0 ? void 0 : _a.connectionState) === 'connected' ? 'Connected' : 'Connecting…');
        }
        else if (['rejected', 'cancelled', 'ended', 'no_answer'].includes(row.status)) {
            var messages = {
                rejected: 'The call was declined.', cancelled: 'The caller cancelled the call.',
                ended: 'Call ended.', no_answer: 'No answer.'
            };
            cleanupActiveCall(call, messages[row.status]);
        }
    }
    function setCallStatusOnServer(callId, status) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_set_call_status', { p_call_id: callId, p_status: status })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [2 /*return*/];
                }
            });
        });
    }
    function startCall(type) {
        return __awaiter(this, void 0, void 0, function () {
            var stream, _a, data, error, offer, call_1, error_5, failedCall, _5;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!currentPeerId || isGroupChat)
                            return [2 /*return*/, FX.toast('Calls are available in one-to-one conversations only.')];
                        if (activeCall || incomingCall || isStartingCall)
                            return [2 /*return*/, FX.toast('Finish the current call invitation before starting another call.')];
                        isStartingCall = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 9, 16, 17]);
                        setCallStatus('Preparing secure connection…');
                        return [4 /*yield*/, prepareRtcConfiguration()];
                    case 2:
                        _c.sent();
                        return [4 /*yield*/, getCallMedia(type)];
                    case 3:
                        stream = _c.sent();
                        if (activeCall || incomingCall) {
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.rpc('frnxup_start_call', {
                                p_conversation_id: cid,
                                p_callee_id: currentPeerId,
                                p_call_type: type
                            })];
                    case 4:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        activeCall = {
                            id: data.id, conversationId: data.conversation_id,
                            type: type,
                            status: 'ringing', role: 'caller',
                            peerId: currentPeerId, peerName: currentPeerName, peerAvatar: currentPeerAvatarUrl, localStream: stream, facingMode: ((_b = window.FXCameraManager) === null || _b === void 0 ? void 0 : _b.getFacing(stream.getVideoTracks()[0], 'user')) || 'user', speakerEnabled: true, pendingCandidates: [], processedSignals: new Set(), iceRestartAttempts: 0, iceRestartWaits: 0
                        };
                        startCallHeartbeat(activeCall);
                        showCallWindow(activeCall, 'outgoing');
                        setupCallPeerConnection(activeCall);
                        return [4 /*yield*/, subscribeToCall(activeCall)];
                    case 5:
                        _c.sent();
                        if (!activeCall || activeCall.id !== data.id)
                            return [2 /*return*/];
                        return [4 /*yield*/, activeCall.pc.createOffer()];
                    case 6:
                        offer = _c.sent();
                        return [4 /*yield*/, activeCall.pc.setLocalDescription(offer)];
                    case 7:
                        _c.sent();
                        return [4 /*yield*/, writeCallSignal(activeCall, 'offer', activeCall.pc.localDescription)];
                    case 8:
                        _c.sent();
                        call_1 = activeCall;
                        call_1.ringTimer = setTimeout(function () { return __awaiter(_this, void 0, void 0, function () {
                            var error_6;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call_1.id || call_1.status !== 'ringing')
                                            return [2 /*return*/];
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, setCallStatusOnServer(call_1.id, 'no_answer')];
                                    case 2:
                                        _a.sent();
                                        return [3 /*break*/, 4];
                                    case 3:
                                        error_6 = _a.sent();
                                        console.warn('[Frnxup call] Could not mark unanswered:', error_6);
                                        return [3 /*break*/, 4];
                                    case 4:
                                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call_1.id)
                                            cleanupActiveCall(call_1, 'No answer.');
                                        return [2 /*return*/];
                                }
                            });
                        }); }, 45000);
                        return [3 /*break*/, 17];
                    case 9:
                        error_5 = _c.sent();
                        if (stream)
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                        if (!activeCall) return [3 /*break*/, 15];
                        failedCall = activeCall;
                        _c.label = 10;
                    case 10:
                        _c.trys.push([10, 13, , 14]);
                        if (!(failedCall.status === 'ringing')) return [3 /*break*/, 12];
                        return [4 /*yield*/, setCallStatusOnServer(failedCall.id, 'cancelled')];
                    case 11:
                        _c.sent();
                        _c.label = 12;
                    case 12: return [3 /*break*/, 14];
                    case 13:
                        _5 = _c.sent();
                        return [3 /*break*/, 14];
                    case 14:
                        cleanupActiveCall(failedCall);
                        _c.label = 15;
                    case 15:
                        FX.toast(callFriendlyError(error_5));
                        return [3 /*break*/, 17];
                    case 16:
                        isStartingCall = false;
                        return [7 /*endfinally*/];
                    case 17: return [2 /*return*/];
                }
            });
        });
    }
    function handleIncomingCall(row) {
        return __awaiter(this, void 0, void 0, function () {
            var peerName, peerAvatar, cards, data, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!row || row.callee_id !== FX.user.id || row.caller_id === FX.user.id || row.status !== 'ringing')
                            return [2 /*return*/];
                        if (Date.now() - new Date(row.created_at).getTime() > 45000)
                            return [2 /*return*/];
                        if (activeCall || incomingCall || isAcceptingCall)
                            return [2 /*return*/];
                        incomingCall = row;
                        peerName = 'Frnxup member';
                        peerAvatar = '';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, FX.conversationMemberProfiles([row.conversation_id], [row.caller_id])];
                    case 2:
                        cards = _a.sent();
                        data = cards.find(function (profile) { return profile.user_id === row.caller_id; }) || null;
                        if (!data) return [3 /*break*/, 4];
                        peerName = data.display_name || data.username || peerName;
                        return [4 /*yield*/, FX.profileAvatarUrl(data, row.caller_id)];
                    case 3:
                        peerAvatar = _a.sent();
                        _a.label = 4;
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        error_7 = _a.sent();
                        console.warn('[Frnxup call] Could not load caller profile photo:', (error_7 === null || error_7 === void 0 ? void 0 : error_7.message) || error_7);
                        return [3 /*break*/, 6];
                    case 6:
                        if ((incomingCall === null || incomingCall === void 0 ? void 0 : incomingCall.id) !== row.id)
                            return [2 /*return*/];
                        incomingCall.peerName = peerName;
                        incomingCall.peerAvatar = peerAvatar;
                        showCallWindow({ type: row.call_type, peerName: peerName, peerAvatar: peerAvatar }, 'incoming');
                        return [2 /*return*/];
                }
            });
        });
    }
    function acceptIncomingCall() {
        return __awaiter(this, void 0, void 0, function () {
            var row, stream, didAccept, error_8, _6;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!incomingCall || activeCall || isAcceptingCall || isStartingCall)
                            return [2 /*return*/];
                        isAcceptingCall = true;
                        row = incomingCall;
                        didAccept = false;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, 11, 12]);
                        setCallStatus('Preparing secure connection…');
                        return [4 /*yield*/, prepareRtcConfiguration()];
                    case 2:
                        _b.sent();
                        return [4 /*yield*/, getCallMedia(row.call_type)];
                    case 3:
                        stream = _b.sent();
                        return [4 /*yield*/, setCallStatusOnServer(row.id, 'accepted')];
                    case 4:
                        _b.sent();
                        didAccept = true;
                        activeCall = {
                            id: row.id, conversationId: row.conversation_id, type: row.call_type, status: 'accepted', role: 'callee',
                            peerId: row.caller_id, peerName: row.peerName || 'Frnxup member', peerAvatar: row.peerAvatar || '', localStream: stream,
                            facingMode: ((_a = window.FXCameraManager) === null || _a === void 0 ? void 0 : _a.getFacing(stream.getVideoTracks()[0], 'user')) || 'user', speakerEnabled: true, pendingCandidates: [], processedSignals: new Set(), iceRestartAttempts: 0, iceRestartWaits: 0
                        };
                        incomingCall = null;
                        startCallHeartbeat(activeCall);
                        showCallWindow(activeCall, 'active');
                        setupCallPeerConnection(activeCall);
                        return [4 /*yield*/, subscribeToCall(activeCall)];
                    case 5:
                        _b.sent();
                        return [3 /*break*/, 12];
                    case 6:
                        error_8 = _b.sent();
                        if (stream)
                            stream.getTracks().forEach(function (track) { return track.stop(); });
                        _b.label = 7;
                    case 7:
                        _b.trys.push([7, 9, , 10]);
                        return [4 /*yield*/, setCallStatusOnServer(row.id, didAccept ? 'ended' : 'rejected')];
                    case 8:
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        _6 = _b.sent();
                        return [3 /*break*/, 10];
                    case 10:
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === row.id)
                            cleanupActiveCall(activeCall);
                        else {
                            incomingCall = null;
                            closeCallWindow();
                        }
                        FX.toast(callFriendlyError(error_8));
                        return [3 /*break*/, 12];
                    case 11:
                        isAcceptingCall = false;
                        return [7 /*endfinally*/];
                    case 12: return [2 /*return*/];
                }
            });
        });
    }
    function rejectIncomingCall() {
        return __awaiter(this, void 0, void 0, function () {
            var row, error_9;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!incomingCall)
                            return [2 /*return*/];
                        row = incomingCall;
                        incomingCall = null;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, setCallStatusOnServer(row.id, 'rejected')];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_9 = _a.sent();
                        FX.toast(callFriendlyError(error_9));
                        return [3 /*break*/, 4];
                    case 4:
                        playCallCue('disconnected');
                        closeCallWindow();
                        return [2 /*return*/];
                }
            });
        });
    }
    function endActiveCall() {
        return __awaiter(this, void 0, void 0, function () {
            var call, nextStatus, error_10;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!activeCall)
                            return [2 /*return*/];
                        call = activeCall;
                        nextStatus = call.role === 'caller' && call.status === 'ringing' ? 'cancelled' : 'ended';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, setCallStatusOnServer(call.id, nextStatus)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_10 = _a.sent();
                        FX.toast(callFriendlyError(error_10));
                        return [3 /*break*/, 4];
                    case 4:
                        cleanupActiveCall(call);
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleCallMute() {
        if (!(activeCall === null || activeCall === void 0 ? void 0 : activeCall.localStream))
            return;
        var tracks = activeCall.localStream.getAudioTracks();
        if (!tracks.length)
            return;
        var muted = tracks.some(function (track) { return track.enabled; });
        tracks.forEach(function (track) { track.enabled = !muted; });
        var button = callElement('fx-call-mute');
        if (button) {
            button.setAttribute('aria-pressed', String(muted));
            button.setAttribute('aria-label', muted ? 'Unmute microphone' : 'Mute microphone');
            button.title = muted ? 'Unmute microphone' : 'Mute microphone';
        }
    }
    function toggleCallCamera() {
        return __awaiter(this, void 0, void 0, function () {
            var call, tracks, button, stream, newTrack_1, localVideo, error_11, disabled;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        call = activeCall;
                        if (!(call === null || call === void 0 ? void 0 : call.localStream) || call.type !== 'video')
                            return [2 /*return*/];
                        tracks = call.localStream.getVideoTracks().filter(function (track) { return track.readyState !== 'ended'; });
                        button = callElement('fx-call-camera');
                        if (!!tracks.length) return [3 /*break*/, 8];
                        if (!window.FXCameraManager) {
                            FX.toast('Camera services are unavailable. Refresh Frnxup and try again.');
                            return [2 /*return*/];
                        }
                        if (button)
                            button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, 6, 7]);
                        return [4 /*yield*/, window.FXCameraManager.openVideoStream({
                                facing: call.facingMode || window.FXCameraManager.getPreferredFacing('user'),
                                profile: 'call'
                            })];
                    case 2:
                        stream = _a.sent();
                        newTrack_1 = stream.getVideoTracks()[0];
                        if (!newTrack_1 || (activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id) {
                            window.FXCameraManager.stopTracks(stream);
                            return [2 /*return*/];
                        }
                        newTrack_1.enabled = true;
                        if (!call.videoSender) return [3 /*break*/, 4];
                        return [4 /*yield*/, call.videoSender.replaceTrack(newTrack_1)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        call.localStream.getVideoTracks().forEach(function (track) {
                            call.localStream.removeTrack(track);
                            if (track !== newTrack_1) {
                                try {
                                    track.stop();
                                }
                                catch (_) { }
                            }
                        });
                        call.localStream.addTrack(newTrack_1);
                        call.facingMode = window.FXCameraManager.getFacing(newTrack_1, call.facingMode || 'user');
                        if (call.qualityLevel === 'low')
                            window.FXCameraManager.applyVideoQuality(newTrack_1, 'call', 'low');
                        localVideo = callElement('fx-call-local-video');
                        if (localVideo) {
                            localVideo.srcObject = call.localStream;
                            syncCallLocalPreviewFacing(call);
                            localVideo.play().catch(function () { });
                        }
                        if (button) {
                            button.setAttribute('aria-pressed', 'false');
                            button.setAttribute('aria-label', 'Turn camera off');
                            button.title = 'Turn camera off';
                        }
                        return [3 /*break*/, 7];
                    case 5:
                        error_11 = _a.sent();
                        FX.toast(callFriendlyError(error_11));
                        return [3 /*break*/, 7];
                    case 6:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                    case 8:
                        disabled = tracks.some(function (track) { return track.enabled; });
                        tracks.forEach(function (track) { track.enabled = !disabled; });
                        if (button) {
                            button.setAttribute('aria-pressed', String(disabled));
                            button.setAttribute('aria-label', disabled ? 'Turn camera on' : 'Turn camera off');
                            button.title = disabled ? 'Turn camera on' : 'Turn camera off';
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function toggleCallSpeaker() {
        if (!activeCall)
            return;
        activeCall.speakerEnabled = activeCall.speakerEnabled === false;
        var enabled = activeCall.speakerEnabled;
        var remoteVideo = callElement('fx-call-remote-video');
        var remoteAudio = callElement('fx-call-remote-audio');
        if (remoteVideo)
            remoteVideo.muted = !enabled;
        if (remoteAudio)
            remoteAudio.muted = !enabled;
        var button = callElement('fx-call-speaker');
        if (button) {
            button.setAttribute('aria-pressed', String(!enabled));
            button.setAttribute('aria-label', enabled ? 'Turn speaker off' : 'Turn speaker on');
            button.title = enabled ? 'Turn speaker off' : 'Turn speaker on';
        }
    }
    function switchCallCamera() {
        return __awaiter(this, void 0, void 0, function () {
            var call, oldTrack, button, localVideo, sender, nextFacing, result, error_12;
            var _a, _b, _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        call = activeCall;
                        if (!call || call.type !== 'video' || callCameraSwitching || !window.FXCameraManager)
                            return [2 /*return*/];
                        oldTrack = (_b = (_a = call.localStream) === null || _a === void 0 ? void 0 : _a.getVideoTracks) === null || _b === void 0 ? void 0 : _b.call(_a).find(function (track) { return track.readyState !== 'ended'; });
                        if (!oldTrack) {
                            FX.toast('Your camera is unavailable. Turn the camera on and try again.');
                            return [2 /*return*/];
                        }
                        button = callElement('fx-call-switch-camera');
                        localVideo = callElement('fx-call-local-video');
                        sender = call.videoSender || ((_d = (_c = call.pc) === null || _c === void 0 ? void 0 : _c.getSenders) === null || _d === void 0 ? void 0 : _d.call(_c).find(function (item) { var _a; return ((_a = item.track) === null || _a === void 0 ? void 0 : _a.kind) === 'video'; })) || null;
                        if (sender)
                            call.videoSender = sender;
                        nextFacing = call.facingMode === 'environment' ? 'user' : 'environment';
                        callCameraSwitching = true;
                        if (button) {
                            button.disabled = true;
                            button.setAttribute('aria-busy', 'true');
                            button.title = 'Switching camera…';
                        }
                        setCallStatus(nextFacing === 'environment' ? 'Switching to back camera…' : 'Switching to front camera…');
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, window.FXCameraManager.switchVideoTrack({
                                oldTrack: oldTrack,
                                sender: sender,
                                facing: nextFacing,
                                profile: 'call',
                                onTrack: function (newTrack, replacedTrack, actualFacing) {
                                    var _a, _b;
                                    if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) !== call.id) {
                                        try {
                                            newTrack.stop();
                                        }
                                        catch (_) { }
                                        return;
                                    }
                                    if (replacedTrack && call.localStream.getTracks().includes(replacedTrack))
                                        call.localStream.removeTrack(replacedTrack);
                                    if (!call.localStream.getTracks().includes(newTrack))
                                        call.localStream.addTrack(newTrack);
                                    call.facingMode = actualFacing;
                                    if (call.qualityLevel === 'low')
                                        window.FXCameraManager.applyVideoQuality(newTrack, 'call', 'low');
                                    if (localVideo) {
                                        localVideo.srcObject = call.localStream;
                                        (_b = (_a = window.FXCameraManager).setLocalPreviewFacing) === null || _b === void 0 ? void 0 : _b.call(_a, localVideo, actualFacing, { mirrorFront: true });
                                        localVideo.play().catch(function () { });
                                    }
                                }
                            })];
                    case 2:
                        result = _h.sent();
                        call.facingMode = result.facing;
                        window.FXCameraManager.rememberFacing(result.facing);
                        if (button) {
                            button.setAttribute('aria-label', result.facing === 'user' ? 'Switch to back camera' : 'Switch to front camera');
                            button.title = result.facing === 'user' ? 'Switch to back camera' : 'Switch to front camera';
                        }
                        setCallStatus(((_e = call.pc) === null || _e === void 0 ? void 0 : _e.connectionState) === 'connected' ? 'Connected' : 'Connecting…');
                        return [3 /*break*/, 5];
                    case 3:
                        error_12 = _h.sent();
                        if ((error_12 === null || error_12 === void 0 ? void 0 : error_12.name) === 'CameraSwitchRestoredError') {
                            call.facingMode = window.FXCameraManager.getPreferredFacing(call.facingMode);
                            syncCallLocalPreviewFacing(call);
                            FX.toast(error_12.message || 'Your previous camera has been restored.');
                            if (button) {
                                button.setAttribute('aria-label', call.facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera');
                                button.title = call.facingMode === 'user' ? 'Switch to back camera' : 'Switch to front camera';
                            }
                            setCallStatus(((_f = call.pc) === null || _f === void 0 ? void 0 : _f.connectionState) === 'connected' ? 'Connected' : 'Connecting…');
                        }
                        else {
                            FX.toast(callFriendlyError(error_12));
                            setCallStatus(((_g = call.pc) === null || _g === void 0 ? void 0 : _g.connectionState) === 'connected' ? 'Connected' : 'Camera unavailable');
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        callCameraSwitching = false;
                        if (button) {
                            button.disabled = false;
                            button.removeAttribute('aria-busy');
                        }
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function listenForIncomingCalls() {
        var _a;
        if (!((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id) || callsInboxChannel || !FX.client)
            return;
        callsInboxChannel = FX.client.channel("frnxup-incoming-calls-".concat(FX.user.id))
            .on('postgres_changes', {
            event: 'INSERT', schema: 'public', table: 'frnxup_calls', filter: "callee_id=eq.".concat(FX.user.id)
        }, function (event) { return handleIncomingCall(event.new); })
            .on('postgres_changes', {
            event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: "callee_id=eq.".concat(FX.user.id)
        }, function (event) {
            var row = event.new;
            if ((incomingCall === null || incomingCall === void 0 ? void 0 : incomingCall.id) === row.id && ['rejected', 'cancelled', 'ended', 'no_answer'].includes(row.status)) {
                incomingCall = null;
                playCallCue('disconnected');
                closeCallWindow();
                if (row.status === 'no_answer')
                    FX.toast('The caller could not reach you.');
            }
        });
        waitForRealtime(callsInboxChannel).then(function (ready) {
            if (!ready) {
                console.warn('[Frnxup call] Incoming call notifications could not connect.');
                return;
            }
            return FX.client.from('frnxup_calls').select('id,conversation_id,caller_id,callee_id,call_type,status,created_at')
                .eq('callee_id', FX.user.id).eq('status', 'ringing')
                .gte('created_at', new Date(Date.now() - 45000).toISOString())
                .order('created_at', { ascending: false }).limit(1)
                .then(function (_a) {
                var data = _a.data, error = _a.error;
                if (!error && (data === null || data === void 0 ? void 0 : data[0]))
                    handleIncomingCall(data[0]);
            });
        });
    }
    var avatar = function (name, url, extra) {
        if (extra === void 0) { extra = ''; }
        return url
            ? "<div class=\"avatar ".concat(extra, "\"><img src=\"").concat(FX.esc(url), "\" alt=\"").concat(FX.esc((name || 'Frnxup member') + ' profile picture'), "\" loading=\"lazy\" decoding=\"async\"></div>")
            : "<div class=\"avatar ".concat(extra, "\">").concat(FX.esc((name || 'F').trim().slice(0, 2).toUpperCase()), "</div>");
    };
    function conversationProfileIndex(conversationIds, userIds) {
        return __awaiter(this, void 0, void 0, function () {
            var index, profiles, error_13;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        index = new Map();
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.conversationMemberProfiles(conversationIds, userIds)];
                    case 2:
                        profiles = _a.sent();
                        (profiles || []).forEach(function (profile) { return index.set("".concat(profile.conversation_id, ":").concat(profile.user_id), profile); });
                        return [3 /*break*/, 4];
                    case 3:
                        error_13 = _a.sent();
                        // Older deployments can continue to render the profile data embedded in the conversation query.
                        console.warn('[Frnxup avatar] Conversation profile lookup is unavailable; using embedded profile data.', (error_13 === null || error_13 === void 0 ? void 0 : error_13.message) || error_13);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/, index];
                }
            });
        });
    }
    function ensureMediaShareLayer() {
        if (mediaShareLayer && mediaShareLayer.isConnected)
            return mediaShareLayer;
        var layer = document.createElement('div');
        layer.className = 'fx-media-share-overlay';
        layer.id = 'fx-media-share-overlay';
        layer.hidden = true;
        layer.innerHTML = "\n      <section class=\"fx-media-share-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"fx-media-share-title\">\n        <header class=\"fx-media-share-header\">\n          <button type=\"button\" class=\"fx-media-share-back\" data-media-share-close aria-label=\"Close friend picker\" title=\"Back\">\u2039</button>\n          <div><h2 id=\"fx-media-share-title\">Share with friends</h2><small>Choose up to 30 Frnxup friends</small></div>\n          <button type=\"button\" class=\"fx-media-share-close\" data-media-share-close aria-label=\"Close friend picker\">\u00D7</button>\n        </header>\n        <div class=\"fx-media-share-summary\" id=\"fx-media-share-summary\">\n          <span class=\"fx-media-share-summary-icon\" aria-hidden=\"true\">\u2197</span>\n          <span><b id=\"fx-media-share-kind\">Media</b><small id=\"fx-media-share-caption\">Select friends to share this attachment.</small></span>\n          <span class=\"fx-media-share-limit\">Max 30</span>\n        </div>\n        <label class=\"fx-media-share-search\"><span aria-hidden=\"true\">\u2315</span><input id=\"fx-media-share-search\" type=\"search\" autocomplete=\"off\" placeholder=\"Search friends\u2026\" aria-label=\"Search friends\"></label>\n        <div class=\"fx-media-share-friend-list\" id=\"fx-media-share-friend-list\" aria-label=\"Frnxup friends\"><div class=\"fx-media-share-loading\">Loading your friends\u2026</div></div>\n        <footer class=\"fx-media-share-footer\">\n          <div class=\"fx-media-share-selection\"><b id=\"fx-media-share-count\">0 of 30 selected</b><button type=\"button\" data-media-share-clear>Clear all</button></div>\n          <button type=\"button\" class=\"fx-media-share-send\" data-media-share-send disabled><span aria-hidden=\"true\">\u2197</span><span>Share media</span></button>\n          <small class=\"fx-media-share-feedback\" id=\"fx-media-share-feedback\" role=\"status\" aria-live=\"polite\"></small>\n        </footer>\n      </section>";
        document.body.appendChild(layer);
        layer.addEventListener('click', function (event) {
            if (event.target === layer || event.target.closest('[data-media-share-close]')) {
                if (!mediaShareBusy)
                    closeMediaSharePicker();
                return;
            }
            var row = event.target.closest('[data-media-share-friend]');
            if (row && mediaShareContext) {
                var id_1 = row.dataset.mediaShareFriend;
                if (mediaShareContext.selected.has(id_1))
                    mediaShareContext.selected.delete(id_1);
                else if (mediaShareContext.selected.size < 30) {
                    var friend = mediaShareContext.friends.find(function (person) { return person.id === id_1; });
                    if (friend)
                        mediaShareContext.selected.set(id_1, friend);
                }
                else {
                    var feedback = layer.querySelector('#fx-media-share-feedback');
                    if (feedback)
                        feedback.textContent = 'You can share with a maximum of 30 friends at a time.';
                }
                renderMediaShareFriends();
                return;
            }
            if (event.target.closest('[data-media-share-clear]') && mediaShareContext && !mediaShareBusy) {
                mediaShareContext.selected.clear();
                renderMediaShareFriends();
                return;
            }
            if (event.target.closest('[data-media-share-send]'))
                shareMediaToSelectedFriends().catch(function (error) {
                    var feedback = layer.querySelector('#fx-media-share-feedback');
                    if (feedback)
                        feedback.textContent = (error === null || error === void 0 ? void 0 : error.message) || 'Media could not be shared.';
                });
        });
        var search = layer.querySelector('#fx-media-share-search');
        search.addEventListener('input', renderMediaShareFriends);
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && mediaShareLayer && !mediaShareLayer.hidden && !mediaShareBusy)
                closeMediaSharePicker();
        });
        mediaShareLayer = layer;
        return layer;
    }
    function closeMediaSharePicker() {
        if (mediaShareBusy)
            return;
        if (mediaShareLayer)
            mediaShareLayer.hidden = true;
        document.body.classList.remove('fx-media-share-open');
        mediaShareContext = null;
    }
    function isAudioMessage(message) {
        var type = String((message === null || message === void 0 ? void 0 : message.media_type) || '').toLowerCase();
        return type === 'audio' || type.indexOf('audio/') === 0 || type === 'voice' || type === 'voice_note';
    }
    function mediaKindLabel(type) {
        var normalized = String(type || '').toLowerCase();
        if (normalized === 'audio' || normalized.indexOf('audio/') === 0 || normalized === 'voice' || normalized === 'voice_note') return 'Audio';
        return ({ image: 'Photo', video: 'Video', document: 'Document' })[normalized] || 'Media';
    }
    function renderMediaShareFriends() {
        var layer = ensureMediaShareLayer();
        var context = mediaShareContext;
        if (!context)
            return;
        var query = (layer.querySelector('#fx-media-share-search').value || '').trim().toLowerCase();
        var rows = context.friends.filter(function (person) {
            var name = "".concat(person.display_name || '', " ").concat(person.username || '').toLowerCase();
            return !query || name.includes(query);
        });
        var list = layer.querySelector('#fx-media-share-friend-list');
        if (!rows.length) {
            list.innerHTML = "<div class=\"fx-media-share-empty\">".concat(context.friends.length ? 'No friends match your search.' : 'Your Frnxup friends will appear here.', "</div>");
        }
        else {
            list.innerHTML = rows.map(function (person) {
                var name = person.display_name || person.username || 'Frnxup friend';
                var picked = context.selected.has(person.id);
                var locked = mediaShareBusy || (!picked && context.selected.size >= 30);
                var initials = name.trim().slice(0, 2).toUpperCase();
                var avatar = person.avatar_url
                    ? "<img src=\"".concat(FX.esc(person.avatar_url), "\" alt=\"\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">")
                    : "<span>".concat(FX.esc(initials), "</span>");
                return "<button type=\"button\" class=\"fx-media-share-friend".concat(picked ? ' is-selected' : '').concat(locked ? ' is-limit-locked' : '', "\" data-media-share-friend=\"").concat(FX.esc(person.id), "\" aria-pressed=\"").concat(picked ? 'true' : 'false', "\" ").concat(locked ? "disabled aria-label=\"".concat(mediaShareBusy ? 'Sharing in progress' : 'Selection limit reached', "\"") : '', ">\n          <span class=\"fx-media-share-avatar\">").concat(avatar, "</span>\n          <span class=\"fx-media-share-friend-copy\"><b>").concat(FX.esc(name), "</b><small>@").concat(FX.esc(person.username || 'member'), "</small></span>\n          <span class=\"fx-media-share-check\" aria-hidden=\"true\">").concat(picked ? '✓' : '', "</span>\n        </button>");
            }).join('');
        }
        layer.querySelector('#fx-media-share-count').textContent = "".concat(context.selected.size, " of 30 selected");
        var send = layer.querySelector('[data-media-share-send]');
        send.disabled = context.selected.size === 0 || mediaShareBusy;
        send.querySelector('span:last-child').textContent = mediaShareBusy ? 'Sharing…' : "Share".concat(context.selected.size ? " (".concat(context.selected.size, ")") : ' media');
        layer.querySelector('[data-media-share-clear]').disabled = context.selected.size === 0 || mediaShareBusy;
    }
    function openMediaSharePicker(messageBubble) {
        return __awaiter(this, void 0, void 0, function () {
            var mediaPath, mediaType, layer, ids, _a, data, error, profiles, avatarRows, error_14, list;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!messageBubble || messageBubble.dataset.messageDeleted === 'true')
                            return [2 /*return*/];
                        mediaPath = messageBubble.dataset.mediaPath || '';
                        mediaType = messageBubble.dataset.mediaType || '';
                        if (!mediaPath || !mediaType) {
                            FX.toast('This message has no shareable attachment.');
                            return [2 /*return*/];
                        }
                        layer = ensureMediaShareLayer();
                        mediaShareContext = {
                            messageId: messageBubble.dataset.messageId,
                            mediaPath: mediaPath,
                            mediaType: mediaType,
                            body: messageTextFromBubble(messageBubble),
                            friends: [],
                            selected: new Map()
                        };
                        layer.hidden = false;
                        document.body.classList.add('fx-media-share-open');
                        layer.querySelector('#fx-media-share-kind').textContent = "".concat(mediaKindLabel(mediaType), " ready to share");
                        layer.querySelector('#fx-media-share-caption').textContent = mediaShareContext.body
                            ? mediaShareContext.body.replace(/\s+/g, ' ').slice(0, 72) + (mediaShareContext.body.length > 72 ? '…' : '')
                            : 'Original media quality will be preserved.';
                        layer.querySelector('#fx-media-share-search').value = '';
                        layer.querySelector('#fx-media-share-feedback').textContent = '';
                        layer.querySelector('#fx-media-share-friend-list').innerHTML = '<div class="fx-media-share-loading">Loading your friends…</div>';
                        layer.querySelector('#fx-media-share-count').textContent = '0 of 30 selected';
                        layer.querySelector('[data-media-share-send]').disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, friendIds()];
                    case 2:
                        ids = _b.sent();
                        if (!mediaShareContext || mediaShareContext.messageId !== messageBubble.dataset.messageId)
                            return [2 /*return*/];
                        if (!ids.length) {
                            mediaShareContext.friends = [];
                            renderMediaShareFriends();
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('profiles')
                                .select('id,username,display_name,avatar_path')
                                .in('id', ids).eq('account_status', 'active')
                                .order('display_name', { ascending: true }).limit(1000)];
                    case 3:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        profiles = data || [];
                        return [4 /*yield*/, Promise.all(profiles.map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!person.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.profileAvatarUrl(person, person.id).catch(function () { return ''; })];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 4:
                        avatarRows = _b.sent();
                        if (!mediaShareContext || mediaShareContext.messageId !== messageBubble.dataset.messageId)
                            return [2 /*return*/];
                        mediaShareContext.friends = avatarRows;
                        renderMediaShareFriends();
                        layer.querySelector('#fx-media-share-search').focus({ preventScroll: true });
                        return [3 /*break*/, 6];
                    case 5:
                        error_14 = _b.sent();
                        list = layer.querySelector('#fx-media-share-friend-list');
                        list.innerHTML = '<div class="fx-media-share-empty">Your friends could not be loaded. Close and try again.</div>';
                        layer.querySelector('#fx-media-share-feedback').textContent = (error_14 === null || error_14 === void 0 ? void 0 : error_14.message) || 'Friend list unavailable.';
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function findOrCreateMediaShareDm(friendId, myConversationIds) {
        return __awaiter(this, void 0, void 0, function () {
            var commonIds, _a, theirRows, theirError, _b, conversations, conversationError, _c, createdId, createError;
            var _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        commonIds = [];
                        if (!myConversationIds.length) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.client.from('conversation_members')
                                .select('conversation_id').eq('user_id', friendId).in('conversation_id', myConversationIds)];
                    case 1:
                        _a = _e.sent(), theirRows = _a.data, theirError = _a.error;
                        if (theirError)
                            throw theirError;
                        (theirRows || []).forEach(function (row) { return commonIds.push(row.conversation_id); });
                        _e.label = 2;
                    case 2:
                        if (!commonIds.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('conversations')
                                .select('id,kind').in('id', commonIds).eq('kind', 'dm').limit(1)];
                    case 3:
                        _b = _e.sent(), conversations = _b.data, conversationError = _b.error;
                        if (conversationError)
                            throw conversationError;
                        if ((_d = conversations === null || conversations === void 0 ? void 0 : conversations[0]) === null || _d === void 0 ? void 0 : _d.id)
                            return [2 /*return*/, conversations[0].id];
                        _e.label = 4;
                    case 4: return [4 /*yield*/, FX.client.rpc('create_conversation', {
                            p_kind: 'dm', p_title: null, p_member_ids: [friendId]
                        })];
                    case 5:
                        _c = _e.sent(), createdId = _c.data, createError = _c.error;
                        if (createError)
                            throw createError;
                        if (!createdId)
                            throw new Error('A private conversation could not be created.');
                        return [2 /*return*/, createdId];
                }
            });
        });
    }
    function shareMediaToSelectedFriends() {
        return __awaiter(this, void 0, void 0, function () {
            var context, selected, layer, feedback, sent, failures, _a, mine, mineError, myConversationIds_1, cursor_1, workers, failedNames, failureNote, error_15;
            var _this = this;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!mediaShareContext || mediaShareBusy)
                            return [2 /*return*/];
                        context = mediaShareContext;
                        selected = Array.from(context.selected.values());
                        if (!selected.length)
                            return [2 /*return*/];
                        if (selected.length > 30)
                            throw new Error('You can share with up to 30 friends at a time.');
                        mediaShareBusy = true;
                        layer = ensureMediaShareLayer();
                        feedback = layer.querySelector('#fx-media-share-feedback');
                        if (feedback)
                            feedback.textContent = "Sharing with ".concat(selected.length, " friend").concat(selected.length === 1 ? '' : 's', "\u2026");
                        renderMediaShareFriends();
                        sent = 0;
                        failures = [];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.from('conversation_members')
                                .select('conversation_id').eq('user_id', FX.user.id)];
                    case 2:
                        _a = _d.sent(), mine = _a.data, mineError = _a.error;
                        if (mineError)
                            throw mineError;
                        myConversationIds_1 = (mine || []).map(function (row) { return row.conversation_id; });
                        cursor_1 = 0;
                        workers = Array.from({ length: Math.min(3, selected.length) }, function () { return __awaiter(_this, void 0, void 0, function () {
                            var index, friend, conversationId, payload, error, error_16;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if (!(cursor_1 < selected.length)) return [3 /*break*/, 6];
                                        index = cursor_1++;
                                        friend = selected[index];
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 4, , 5]);
                                        return [4 /*yield*/, findOrCreateMediaShareDm(friend.id, myConversationIds_1)];
                                    case 2:
                                        conversationId = _a.sent();
                                        payload = {
                                            conversation_id: conversationId,
                                            sender_id: FX.user.id,
                                            body: context.body || '',
                                            media_path: context.mediaPath,
                                            media_type: context.mediaType,
                                            reply_to: null
                                        };
                                        return [4 /*yield*/, FX.client.from('messages').insert(payload)];
                                    case 3:
                                        error = (_a.sent()).error;
                                        if (error)
                                            throw error;
                                        sent += 1;
                                        if (feedback)
                                            feedback.textContent = "Shared with ".concat(sent, " of ").concat(selected.length, " friends\u2026");
                                        return [3 /*break*/, 5];
                                    case 4:
                                        error_16 = _a.sent();
                                        failures.push({ friend: friend, error: error_16 });
                                        return [3 /*break*/, 5];
                                    case 5: return [3 /*break*/, 0];
                                    case 6: return [2 /*return*/];
                                }
                            });
                        }); });
                        return [4 /*yield*/, Promise.all(workers)];
                    case 3:
                        _d.sent();
                        mediaShareBusy = false;
                        if (sent) {
                            closeMediaSharePicker();
                            failedNames = failures.slice(0, 3).map(function (item) { return item.friend.display_name || item.friend.username || 'Friend'; }).join(', ');
                            failureNote = failures.length ? " Could not share with: ".concat(failedNames).concat(failures.length > 3 ? " and ".concat(failures.length - 3, " more") : '', ".") : '';
                            FX.toast("Media shared with ".concat(sent, " friend").concat(sent === 1 ? '' : 's', ".").concat(failureNote));
                        }
                        else {
                            if (feedback)
                                feedback.textContent = ((_c = (_b = failures[0]) === null || _b === void 0 ? void 0 : _b.error) === null || _c === void 0 ? void 0 : _c.message) || 'The media could not be shared. Please try again.';
                            renderMediaShareFriends();
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        error_15 = _d.sent();
                        mediaShareBusy = false;
                        if (feedback)
                            feedback.textContent = (error_15 === null || error_15 === void 0 ? void 0 : error_15.message) || 'The media could not be shared.';
                        renderMediaShareFriends();
                        throw error_15;
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function setupMediaShareInteractions(host) {
        if (!host || host.dataset.mediaShareReady === 'true')
            return;
        host.dataset.mediaShareReady = 'true';
        host.addEventListener('click', function (event) {
            var _a;
            var button = event.target.closest('[data-media-share]');
            if (!button)
                return;
            event.preventDefault();
            event.stopPropagation();
            var bubble = (_a = button.closest('.fx-chat-message-row')) === null || _a === void 0 ? void 0 : _a.querySelector('.message-bubble');
            openMediaSharePicker(bubble).catch(function (error) { return FX.toast((error === null || error === void 0 ? void 0 : error.message) || 'Could not open the friend list.'); });
        });
    }
    function friendIds() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('friendships')
                            .select('user_a,user_b')
                            .or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, (data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; })];
                }
            });
        });
    }
    function renderSelected() {
        var host = $('#selected-friends');
        if (!host)
            return;
        host.innerHTML = selectedFriends.map(function (id) { return "<span class=\"selected-friend\">".concat(FX.esc(selectedNames.get(id) || 'Friend'), "<button type=\"button\" data-unselect-person=\"").concat(id, "\" aria-label=\"Remove ").concat(FX.esc(selectedNames.get(id) || 'friend'), "\">\u00D7</button></span>"); }).join('');
        if (!selectedFriends.length)
            host.innerHTML = "<small class=\"muted\">".concat(chatKind === 'dm' ? 'Select one friend to start a private conversation.' : 'Select Frnxup friends to invite to your Room.', "</small>");
    }
    function renderFriendRows(rows, append) {
        var host = $('#chat-friend-results');
        var markup = rows.map(function (person) {
            var name = person.display_name || person.username || 'Frnxup member';
            var picked = selectedFriends.includes(person.id);
            return "<button type=\"button\" class=\"chat-friend-row ".concat(picked ? 'picked' : '', "\" data-person=\"").concat(person.id, "\">\n        ").concat(avatar(name, person.avatar_url, 'sm'), "\n        <span class=\"grow\"><b>").concat(FX.esc(name), "</b><small>@").concat(FX.esc(person.username || 'member'), "</small></span>\n        <span class=\"friend-select-mark\">").concat(picked ? '✓' : '+', "</span>\n      </button>");
        }).join('');
        if (!append)
            host.innerHTML = '';
        var oldMore = host.querySelector('[data-load-more-friends]');
        if (oldMore)
            oldMore.remove();
        if (markup)
            host.insertAdjacentHTML('beforeend', markup);
        if (!host.querySelector('[data-person]')) {
            FXStates.empty(host, { title: 'No matching friends found', message: 'Try a different name or invite someone to Frnxup.' });
            return;
        }
        if (rows.length === 50)
            host.insertAdjacentHTML('beforeend', '<button type="button" class="button secondary full" data-load-more-friends>Show more friends</button>');
        FXStates.loaded(host);
    }
    function searchFriends(reset) {
        return __awaiter(this, void 0, void 0, function () {
            var host, q, append, request, ids, query, _a, data, error, rows, error_17;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-friend-results');
                        q = $('#chat-friend-search').value.trim().replace(/[(),]/g, ' ');
                        append = reset === false && q === friendSearchQuery;
                        if (!append) {
                            friendSearchOffset = 0;
                            friendSearchQuery = q;
                        }
                        request = ++friendSearchSequence;
                        if (!append)
                            FXStates.loading(host, { title: 'Finding your friends', message: 'Searching your connections.' });
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, friendIds()];
                    case 2:
                        ids = _b.sent();
                        if (!ids.length) {
                            FXStates.empty(host, { title: 'Add friends to start a chat', message: 'Your friends will appear here when you have connections.' });
                            return [2 /*return*/];
                        }
                        query = FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name').range(friendSearchOffset, friendSearchOffset + 49);
                        if (q)
                            query = query.or("username.ilike.%".concat(q, "%,display_name.ilike.%").concat(q, "%"));
                        return [4 /*yield*/, query];
                    case 3:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (request !== friendSearchSequence)
                            return [2 /*return*/];
                        return [4 /*yield*/, Promise.all((data || []).map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!person.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.profileAvatarUrl(person, person.id)];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 4:
                        rows = _b.sent();
                        if (request !== friendSearchSequence)
                            return [2 /*return*/];
                        rows.forEach(function (person) { return selectedNames.set(person.id, person.display_name || person.username); });
                        friendSearchOffset += rows.length;
                        renderSelected();
                        renderFriendRows(rows, append);
                        return [3 /*break*/, 6];
                    case 5:
                        error_17 = _b.sent();
                        FXStates.fail(host, error_17, { retry: function () { return searchFriends(!append); } });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function setChatKind(kind) {
        chatKind = kind;
        selectedFriends = [];
        selectedNames.clear();
        FX.qsa('[data-chat-kind]').forEach(function (button) { return button.classList.toggle('active', button.dataset.chatKind === kind); });
        var modalTitle = $('#chat-modal-title');
        if (modalTitle)
            modalTitle.textContent = kind === 'room' ? 'Create a Room Chat' : 'Start a conversation';
        var friendLabel = $('#chat-friend-search-label');
        if (friendLabel)
            friendLabel.textContent = kind === 'room' ? 'Add Frnxup friends to your Room' : 'Find people';
        $('#group-name-wrap').hidden = kind !== 'room';
        $('#room-description-wrap').hidden = kind !== 'room';
        $('#start-dm').hidden = kind !== 'dm';
        $('#start-group').hidden = kind !== 'room';
        $('#group-name').value = '';
        if ($('#room-description'))
            $('#room-description').value = '';
        renderSelected();
        searchFriends();
    }
    function createChat(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var title, roomCreate, _a, data, error, _b, error_18;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (kind === 'dm' && selectedFriends.length !== 1) {
                            FX.toast('Choose exactly one friend for a private conversation.');
                            return [2 /*return*/];
                        }
                        if (kind === 'room' && selectedFriends.length < 1) {
                            FX.toast('Choose at least one Frnxup friend for your Room.');
                            return [2 /*return*/];
                        }
                        if (kind === 'room' && selectedFriends.length > 1999) {
                            FX.toast('A Room can contain at most 2,000 members, including its creator.');
                            return [2 /*return*/];
                        }
                        title = kind === 'room' ? $('#group-name').value.trim() : null;
                        if (kind === 'room' && (title.length < 3 || title.length > 60)) {
                            FX.toast('Give your Room a name between 3 and 60 characters.');
                            $('#group-name').focus();
                            return [2 /*return*/];
                        }
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 6, , 7]);
                        roomCreate = kind === 'room';
                        if (!roomCreate) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.rpc('frnxup_create_message_room', { p_title: title, p_description: (((_c = $('#room-description')) === null || _c === void 0 ? void 0 : _c.value) || '').trim(), p_member_ids: selectedFriends })];
                    case 2:
                        _b = _d.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: selectedFriends })];
                    case 4:
                        _b = _d.sent();
                        _d.label = 5;
                    case 5:
                        _a = _b, data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        location.href = "chat.html?id=".concat(encodeURIComponent(data));
                        return [3 /*break*/, 7];
                    case 6:
                        error_18 = _d.sent();
                        FX.toast(error_18.message);
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function setupSuggestionCarousel(root) {
        var section = root === null || root === void 0 ? void 0 : root.querySelector('.people-suggestions');
        var track = section === null || section === void 0 ? void 0 : section.querySelector('.suggestion-track');
        if (!section || !track)
            return;
        section.setAttribute('role', 'region');
        section.setAttribute('aria-roledescription', 'carousel');
        section.setAttribute('aria-label', 'People you may know');
        track.setAttribute('aria-label', 'Swipe left or right to browse suggested members');
        track.setAttribute('tabindex', '0');
    }
    function loadSuggestions() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, ids, profiles, paths, rows;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 8 })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error || !(data === null || data === void 0 ? void 0 : data.length))
                            return [2 /*return*/, ''];
                        ids = data.map(function (person) { return person.id; });
                        return [4 /*yield*/, FX.client.from('profiles').select('id,avatar_path').in('id', ids)];
                    case 2:
                        profiles = (_b.sent()).data;
                        paths = new Map((profiles || []).map(function (profile) { return [profile.id, profile.avatar_path]; }));
                        return [4 /*yield*/, Promise.all(data.map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!paths.get(person.id)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(paths.get(person.id))];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 3:
                        rows = _b.sent();
                        return [2 /*return*/, "<section class=\"people-suggestions\">\n      <div class=\"suggestions-heading\"><h2>People you may know <span aria-label=\"Suggestions based on your network\">i</span></h2><div class=\"suggestion-heading-actions\"><a href=\"/Friends/suggestions.html\" aria-label=\"See all suggestions\">See all</a></div></div>\n      <div class=\"suggestion-track-wrap\"><div class=\"suggestion-track\" tabindex=\"0\" aria-label=\"Swipe left or right across the screen to browse suggested members\">".concat(rows.map(function (person) {
                                var name = person.display_name || person.username || 'Frnxup member';
                                var count = Number(person.mutual_count || person.mutual_friends || 0);
                                return "<article class=\"suggestion-card\" data-suggestion=\"".concat(person.id, "\">\n          <button class=\"suggestion-dismiss\" data-dismiss-suggestion=\"").concat(person.id, "\" type=\"button\" aria-label=\"Hide suggestion\">\u00D7</button>\n          <a class=\"avatar suggestion-avatar\" href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(person.id), "\" aria-label=\"View ").concat(FX.esc(name), " profile\"><span class=\"suggestion-avatar-fallback\">").concat(FX.esc(name.trim().slice(0, 2).toUpperCase()), "</span>").concat(person.avatar_url ? "<img src=\"".concat(FX.esc(person.avatar_url), "\" alt=\"").concat(FX.esc(name), " profile picture\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "</a>\n          <b class=\"suggestion-name\">").concat(FX.esc(name), "</b>\n          <small class=\"suggestion-mutual\">").concat(count, " communal friend").concat(count === 1 ? '' : 's', "</small>\n          <button class=\"suggestion-add\" data-add-person=\"").concat(person.id, "\" type=\"button\">\uFF0B Add Friend</button>\n        </article>");
                            }).join(''), "</div></div>\n    </section>")];
                }
            });
        });
    }
    function loadConversations() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, byId, rows, ids, latest, _b, messages, messagesError, suggestionMarkup, _c, peerIds, memberProfiles, rendered;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('#conversation-list');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
                        return [4 /*yield*/, FX.client.from('conversation_members')
                                .select('conversation_id,joined_at,archived_at,conversations(id,kind,title,room_chat,room_description,room_avatar_path,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
                                .eq('user_id', FX.user.id)];
                    case 1:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadConversations });
                            return [2 /*return*/];
                        }
                        byId = new Map();
                        (data || []).filter(function (row) { return showArchivedConversations ? !!row.archived_at : !row.archived_at; })
                            .forEach(function (row) { if (row.conversations)
                            byId.set(row.conversations.id, row.conversations); });
                        rows = __spreadArray([], __read(byId.values()), false).filter(function (row) { return row.kind !== 'group' || row.room_chat || FX.settings.groups_enabled !== false; }).sort(function (a, b) { return new Date(b.last_message_at) - new Date(a.last_message_at); });
                        ids = rows.map(function (row) { return row.id; });
                        latest = new Map();
                        if (!ids.length) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('messages')
                                .select('id,conversation_id,body,media_type,sender_id,created_at,deleted_at')
                                .in('conversation_id', ids)
                                .order('created_at', { ascending: false })
                                .limit(Math.max(200, ids.length * 5))];
                    case 2:
                        _b = _d.sent(), messages = _b.data, messagesError = _b.error;
                        if (messagesError) {
                            FXStates.fail(host, messagesError, { retry: loadConversations, title: 'Conversation previews could not be loaded' });
                            return [2 /*return*/];
                        }
                        (messages || []).forEach(function (message) { if (!latest.has(message.conversation_id))
                            latest.set(message.conversation_id, message); });
                        _d.label = 3;
                    case 3:
                        if (!showArchivedConversations) return [3 /*break*/, 4];
                        _c = '';
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, loadSuggestions()];
                    case 5:
                        _c = _d.sent();
                        _d.label = 6;
                    case 6:
                        suggestionMarkup = _c;
                        peerIds = __spreadArray([], __read(new Set(rows.flatMap(function (conversation) { return (conversation.conversation_members || []).filter(function (member) { return member.user_id !== FX.user.id; }).map(function (member) { return member.user_id; }); }))), false);
                        return [4 /*yield*/, conversationProfileIndex(ids, peerIds)];
                    case 7:
                        memberProfiles = _d.sent();
                        return [4 /*yield*/, Promise.all(rows.map(function (conversation) { return __awaiter(_this, void 0, void 0, function () {
                                var peers, getPeerProfile, peerProfiles, name, firstPeerId, first, avatarUrl, _a, message, preview, stamp, groupCount, link;
                                var _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            peers = (conversation.conversation_members || []).filter(function (member) { return member.user_id !== FX.user.id; });
                                            getPeerProfile = function (member) { return memberProfiles.get("".concat(conversation.id, ":").concat(member.user_id)) || member.profiles || {}; };
                                            peerProfiles = peers.map(getPeerProfile);
                                            name = conversation.title || peerProfiles.map(function (profile) { return profile.display_name || profile.username; }).filter(Boolean).join(', ') || 'Private conversation';
                                            firstPeerId = ((_b = peers[0]) === null || _b === void 0 ? void 0 : _b.user_id) || '';
                                            first = peers.length ? getPeerProfile(peers[0]) : null;
                                            if (!(conversation.kind === 'dm' && first)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.profileAvatarUrl(first, firstPeerId)];
                                        case 1:
                                            _a = _c.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = '';
                                            _c.label = 3;
                                        case 3:
                                            avatarUrl = _a;
                                            message = latest.get(conversation.id);
                                            preview = message ? (message.deleted_at ? 'Message deleted' : message.body || (message.media_type ? 'Shared a file' : 'New message')) : 'Start a conversation';
                                            stamp = (message === null || message === void 0 ? void 0 : message.created_at) || conversation.last_message_at;
                                            groupCount = (conversation.conversation_members || []).length;
                                            link = "<a class=\"message-row\" data-conversation-row href=\"chat.html?id=".concat(encodeURIComponent(conversation.id), "\">\n        ").concat(avatar(conversation.room_chat ? 'R' : name, avatarUrl, 'message-avatar'), "\n        <span class=\"message-row-copy\"><b>").concat(FX.esc(name), "</b><small>").concat(conversation.room_chat ? "Room chat \u00B7 ".concat(groupCount, " members") : 'One-to-one message', "</small><span>").concat(FX.esc(preview), "</span></span>\n        <time>").concat(FX.esc(FX.relative(stamp)), "</time>\n      </a>");
                                            return [2 /*return*/, showArchivedConversations
                                                    ? "<div class=\"fx-archived-conversation-row\">".concat(link, "<button type=\"button\" class=\"fx-restore-conversation\" data-restore-conversation=\"").concat(conversation.id, "\">Restore</button></div>")
                                                    : link];
                                    }
                                });
                            }); }))];
                    case 8:
                        rendered = _d.sent();
                        if (rendered.length) {
                            host.innerHTML = showArchivedConversations ? rendered.join('') : rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join('');
                            FXStates.loaded(host);
                        }
                        else {
                            FXStates.empty(host, showArchivedConversations
                                ? { title: 'No archived messages', message: 'Conversations you archive will appear here. You can restore them at any time.' }
                                : { title: 'No conversations yet', message: 'Start a private message or create a Room Chat with your friends.' });
                        }
                        setupSuggestionCarousel(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function addFriend(id, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_19;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        button.textContent = 'Request sent';
                        button.classList.add('sent');
                        FX.toast('Friend request sent.');
                        return [3 /*break*/, 4];
                    case 3:
                        error_19 = _a.sent();
                        button.disabled = false;
                        FX.toast(error_19.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadChat() {
        return __awaiter(this, void 0, void 0, function () {
            var chatHost, _a, conversation, error, members, peers, memberProfiles, profileFor, names, chatCard, primaryPeer, peerProfile, _b, chatAvatar, roomAvatarUrl, _c, viewProfile, settingsTrigger, myMembership, archiveAction, manager, roomPictureButton, _d, _7, channel;
            var _this = this;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        chatHost = $('#chat-messages');
                        if ((chatHost === null || chatHost === void 0 ? void 0 : chatHost.dataset.fxHasContent) !== 'true')
                            FXStates.loading(chatHost, { title: 'Opening conversation', message: 'Checking this conversation and its members.' });
                        return [4 /*yield*/, FX.client.from('conversations')
                                .select('id,kind,title,created_by,room_chat,room_description,room_avatar_path,conversation_members(user_id,role,archived_at,profiles(username,display_name,avatar_path))')
                                .eq('id', cid).single()];
                    case 1:
                        _a = _e.sent(), conversation = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail($('#chat-messages'), error, { retry: loadChat });
                            return [2 /*return*/];
                        }
                        if (conversation.kind === 'group' && !conversation.room_chat && FX.settings.groups_enabled === false) {
                            FXStates.render($('#chat-messages'), 'unavailable', { title: 'This conversation is unavailable', message: 'Frnxup administrators have temporarily turned off legacy group conversations.' });
                            $('#message-input').disabled = true;
                            $('#send-message').disabled = true;
                            $('#group-tools').hidden = true;
                            return [2 /*return*/];
                        }
                        members = conversation.conversation_members || [];
                        peerReceiptUserIds = members.filter(function (member) { return member.user_id !== FX.user.id; }).map(function (member) { return member.user_id; }).filter(Boolean);
                        peers = members.filter(function (member) { return member.user_id !== FX.user.id; });
                        return [4 /*yield*/, conversationProfileIndex([cid], peers.map(function (member) { return member.user_id; }))];
                    case 2:
                        memberProfiles = _e.sent();
                        profileFor = function (member) { return memberProfiles.get("".concat(cid, ":").concat(member.user_id)) || member.profiles || {}; };
                        return [4 /*yield*/, Promise.all(peers.map(function (member) { return __awaiter(_this, void 0, void 0, function () {
                                var profile;
                                var _a;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            profile = profileFor(member);
                                            _a = {
                                                id: member.user_id,
                                                username: String(profile.username || '').trim(),
                                                displayName: profile.display_name || profile.username || 'Frnxup member',
                                                avatarPath: profile.avatar_path || ''
                                            };
                                            return [4 /*yield*/, FX.profileAvatarUrl(profile, member.user_id)];
                                        case 1: return [2 /*return*/, (_a.avatarUrl = _b.sent(),
                                                _a)];
                                    }
                                });
                            }); }))];
                    case 3:
                        chatMembers = _e.sent();
                        chatMembers = chatMembers.filter(function (member) { return member.username; });
                        isGroupChat = conversation.kind === 'group';
                        isRoomChat = Boolean(conversation.room_chat);
                        names = peers.map(function (member) { var profile = profileFor(member); return profile.display_name || profile.username; }).filter(Boolean);
                        $('#chat-title').textContent = conversation.title || names.join(', ') || 'Private chat';
                        $('#chat-subtitle').textContent = isRoomChat ? "Room Chat \u00B7 ".concat(members.length, " members") : (conversation.kind === 'group' ? "Room Chat \u00B7 ".concat(members.length, " members") : 'One-to-one conversation');
                        chatCard = $('#chat-card');
                        chatCard === null || chatCard === void 0 ? void 0 : chatCard.classList.toggle('is-group', conversation.kind === 'group');
                        chatCard === null || chatCard === void 0 ? void 0 : chatCard.classList.toggle('is-direct', conversation.kind !== 'group');
                        if (chatCard) {
                            chatCard.dataset.roomChat = isRoomChat ? 'true' : 'false';
                            chatCard.classList.toggle('fx-room-chat-minimal-header', isRoomChat);
                            chatCard.dataset.conversationId = cid;
                            chatCard.dataset.roomName = conversation.title || 'Frnxup Room';
                            chatCard.dataset.roomOwner = conversation.created_by || '';
                        }
                        primaryPeer = peers[0];
                        currentPeerId = conversation.kind === 'dm' ? ((primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id) || '') : '';
                        peerProfile = primaryPeer ? profileFor(primaryPeer) : null;
                        currentPeerName = (peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.display_name) || (peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.username) || 'Frnxup member';
                        if (!peerProfile) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.profileAvatarUrl(peerProfile, primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id)];
                    case 4:
                        _b = _e.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        _b = '';
                        _e.label = 6;
                    case 6:
                        currentPeerAvatarUrl = _b;
                        chatAvatar = $('#chat-avatar');
                        if (!chatAvatar) return [3 /*break*/, 10];
                        if (!(isRoomChat && conversation.room_avatar_path)) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.mediaUrl(conversation.room_avatar_path)];
                    case 7:
                        _c = _e.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        _c = '';
                        _e.label = 9;
                    case 9:
                        roomAvatarUrl = _c;
                        chatAvatar.src = roomAvatarUrl || (isRoomChat ? '/Asset/frnxup-mark.svg' : currentPeerAvatarUrl) || '/Asset/frnxup-default-avatar.jpg';
                        chatAvatar.alt = isRoomChat ? "".concat(conversation.title || 'Room', " picture") : "".concat((peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.display_name) || (peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.username) || 'Frnxup member', " profile picture");
                        chatAvatar.onerror = function () { chatAvatar.onerror = null; chatAvatar.src = '/Asset/frnxup-default-avatar.jpg'; };
                        _e.label = 10;
                    case 10:
                        viewProfile = $('#chat-view-profile');
                        if (viewProfile) {
                            viewProfile.hidden = !(primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id) || conversation.kind === 'group';
                            if (primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id)
                                viewProfile.href = "/Dashboard/profile.html?id=".concat(encodeURIComponent(primaryPeer.user_id));
                        }
                        $('#chat-call-actions').hidden = !isRoomChat && conversation.kind !== 'dm';
                        settingsTrigger = $('#chat-settings-trigger');
                        if (settingsTrigger) {
                            settingsTrigger.setAttribute('aria-label', isRoomChat ? 'Room settings' : 'Conversation settings');
                            settingsTrigger.title = isRoomChat ? 'Room settings' : 'Conversation settings';
                        }
                        $('#chat-settings-context').textContent = isRoomChat ? "Frnxup Room \u00B7 ".concat(members.length, " members") : 'Private one-to-one conversation';
                        myMembership = members.find(function (member) { return member.user_id === FX.user.id; });
                        archiveAction = $('#chat-archive-action');
                        if (archiveAction)
                            archiveAction.textContent = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.archived_at) ? 'Restore from archive' : 'Archive';
                        manager = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.role) === 'admin' || conversation.created_by === FX.user.id;
                        isRoomOwner = isRoomChat && conversation.created_by === FX.user.id;
                        isRoomManager = isRoomChat && manager;
                        if (chatCard) {
                            chatCard.dataset.roomManager = isRoomManager ? 'true' : 'false';
                            chatCard.dataset.roomOwner = conversation.created_by || '';
                        }
                        if (!(conversation.kind === 'group')) return [3 /*break*/, 12];
                        if ($('#group-tools'))
                            $('#group-tools').hidden = true;
                        if ($('#group-add-member'))
                            $('#group-add-member').hidden = true;
                        if ($('#group-open-comments'))
                            $('#group-open-comments').hidden = true;
                        roomPictureButton = $('#fx-room-picture-button');
                        if (roomPictureButton)
                            roomPictureButton.hidden = true;
                        $('#fx-room-description-label').textContent = isRoomChat ? (conversation.room_description || '') : '';
                        _d = $('#group-members');
                        return [4 /*yield*/, Promise.all(members.map(function (member) { return __awaiter(_this, void 0, void 0, function () {
                                var profile, memberName, roleText, memberAvatar, _a, actions, initials;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            profile = profileFor(member);
                                            memberName = profile.display_name || profile.username || 'Member';
                                            roleText = member.user_id === conversation.created_by ? 'Owner · Admin' : (member.role === 'admin' ? 'Admin' : 'Member');
                                            if (!profile.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.profileAvatarUrl(profile, member.user_id)];
                                        case 1:
                                            _a = _b.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = '';
                                            _b.label = 3;
                                        case 3:
                                            memberAvatar = _a;
                                            actions = isRoomChat && member.user_id !== conversation.created_by ? "".concat(manager && member.role !== 'admin' ? "<button type=\"button\" data-room-member-action=\"promote\" data-room-member-id=\"".concat(member.user_id, "\" aria-label=\"Appoint ").concat(FX.esc(memberName), " as admin\" title=\"Appoint as admin\">\uFF0B</button>") : '').concat(isRoomOwner && member.role === 'admin' ? "<button type=\"button\" data-room-member-action=\"demote\" data-room-member-id=\"".concat(member.user_id, "\" aria-label=\"Remove admin role from ").concat(FX.esc(memberName), "\" title=\"Remove admin role\">\u2605</button>") : '').concat(manager && (member.role !== 'admin' || isRoomOwner) ? "<button type=\"button\" data-room-member-action=\"remove\" data-room-member-id=\"".concat(member.user_id, "\" aria-label=\"Remove ").concat(FX.esc(memberName), " from Room\" title=\"Remove member\">\u00D7</button>") : '') : '';
                                            initials = memberName.trim().slice(0, 1).toUpperCase();
                                            return [2 /*return*/, "<span class=\"tag fx-room-member-tag\"><span class=\"fx-room-member-avatar\">".concat(memberAvatar ? "<img src=\"".concat(FX.esc(memberAvatar), "\" alt=\"\" loading=\"lazy\">") : FX.esc(initials), "</span><span class=\"fx-room-member-copy\"><b>").concat(FX.esc(memberName), "</b><small>").concat(roleText, "</small></span>").concat(actions, "</span>")];
                                    }
                                });
                            }); }))];
                    case 11:
                        _d.innerHTML = (_e.sent()).join('');
                        $('#fx-room-leave-action').hidden = !isRoomChat || isRoomOwner;
                        $('#fx-room-delete-action').hidden = !isRoomOwner;
                        return [3 /*break*/, 13];
                    case 12:
                        if ($('#group-tools'))
                            $('#group-tools').hidden = true;
                        if ($('#group-open-comments'))
                            $('#group-open-comments').hidden = true;
                        if ($('#fx-room-picture-button'))
                            $('#fx-room-picture-button').hidden = true;
                        $('#fx-room-leave-action').hidden = true;
                        $('#fx-room-delete-action').hidden = true;
                        _e.label = 13;
                    case 13: return [4 /*yield*/, loadMessages()];
                    case 14:
                        _e.sent();
                        if (!realtimeChannel) return [3 /*break*/, 19];
                        _e.label = 15;
                    case 15:
                        _e.trys.push([15, 17, , 18]);
                        return [4 /*yield*/, FX.client.removeChannel(realtimeChannel)];
                    case 16:
                        _e.sent();
                        return [3 /*break*/, 18];
                    case 17:
                        _7 = _e.sent();
                        return [3 /*break*/, 18];
                    case 18:
                        realtimeChannel = null;
                        _e.label = 19;
                    case 19:
                        channel = FX.client.channel("frnxup-chat-".concat(cid))
                            .on('postgres_changes', {
                            event: 'INSERT', schema: 'public', table: 'messages', filter: "conversation_id=eq.".concat(cid)
                        }, function () { return loadMessages(); })
                            .on('postgres_changes', {
                            event: 'INSERT', schema: 'public', table: 'frnxup_calls', filter: "conversation_id=eq.".concat(cid)
                        }, function () { return loadMessages(true); })
                            .on('postgres_changes', {
                            event: 'UPDATE', schema: 'public', table: 'frnxup_calls', filter: "conversation_id=eq.".concat(cid)
                        }, function () { return loadMessages(true); });
                        peerReceiptUserIds.forEach(function (userId) {
                            channel = channel.on('postgres_changes', {
                                event: 'UPDATE', schema: 'public', table: 'message_receipts', filter: "user_id=eq.".concat(userId)
                            }, function (event) {
                                var _a;
                                var messageId = String(((_a = event === null || event === void 0 ? void 0 : event.new) === null || _a === void 0 ? void 0 : _a.message_id) || '');
                                if (!/^[0-9a-f-]{36}$/i.test(messageId))
                                    return;
                                var ownMessage = document.querySelector("#chat-messages .message-bubble.mine[data-message-id=\"".concat(messageId, "\"]"));
                                if (ownMessage)
                                    loadMessages(true);
                            });
                        });
                        realtimeChannel = channel.subscribe();
                        if (callHistoryPollTimer)
                            clearInterval(callHistoryPollTimer);
                        if (callHistoryDurationTimer)
                            clearInterval(callHistoryDurationTimer);
                        if (!isGroupChat) {
                            callHistoryPollTimer = setInterval(pollCallRecords, 18000);
                            callHistoryDurationTimer = setInterval(updateCallRecordTimers, 1000);
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function normalizeMessageUrl(raw) {
        var value = String(raw || '').trim();
        if (!value)
            return '';
        if (/^www\./i.test(value))
            value = "https://".concat(value);
        try {
            var parsed = new URL(value);
            if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password)
                return '';
            return parsed.href;
        }
        catch (_) {
            return '';
        }
    }
    function splitUrlPunctuation(value) {
        var url = String(value || ''), suffix = '';
        while (/[.,!?;:]$/.test(url)) {
            suffix = url.slice(-1) + suffix;
            url = url.slice(0, -1);
        }
        while (url.endsWith(')') && (url.match(/\(/g) || []).length < (url.match(/\)/g) || []).length) {
            suffix = ')' + suffix;
            url = url.slice(0, -1);
        }
        while (url.endsWith(']') && (url.match(/\[/g) || []).length < (url.match(/\]/g) || []).length) {
            suffix = ']' + suffix;
            url = url.slice(0, -1);
        }
        return { url: url, suffix: suffix };
    }
    function extractMessageUrls(value) {
        var matches = String(value || '').match(/(?:https?:\/\/|www\.)[^\s<>"']+/gi) || [];
        var urls = [];
        matches.forEach(function (raw) {
            var split = splitUrlPunctuation(raw);
            var normalized = normalizeMessageUrl(split.url);
            if (normalized && !urls.includes(normalized))
                urls.push(normalized);
        });
        return urls.slice(0, 5);
    }
    function findMentionMember(username) {
        var key = String(username || '').replace(/^@/, '').toLowerCase();
        return chatMembers.find(function (member) { return member.username.toLowerCase() === key; }) || null;
    }
    function renderPlainMessageText(value) {
        var escaped = FX.esc(String(value || ''));
        return escaped.replace(/(^|[\s([{])(@[A-Za-z0-9_][A-Za-z0-9_.-]{0,29})/g, function (whole, prefix, token) {
            var member = findMentionMember(token);
            if (!member)
                return "".concat(prefix, "<span class=\"fx-message-mention\">").concat(token, "</span>");
            return "".concat(prefix, "<a class=\"fx-message-mention\" href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(member.id), "\" title=\"View ").concat(FX.esc(member.displayName), "\">").concat(token, "</a>");
        });
    }
    function renderMessageBody(value) {
        var text = String(value || '');
        var pattern = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/gi;
        var output = '', cursor = 0, match;
        while ((match = pattern.exec(text))) {
            output += renderPlainMessageText(text.slice(cursor, match.index));
            var token = match[0];
            if (token.startsWith('/Edu-Afrika/')) {
                var safe = FX.esc(token);
                output += "<a class=\"message-challenge-link\" href=\"".concat(safe, "\">").concat(safe, "</a>");
            }
            else {
                var split = splitUrlPunctuation(token);
                var href = normalizeMessageUrl(split.url);
                if (href) {
                    var warning = isSuspiciousMessageUrl(href) ? ' External link — check the address before opening.' : '';
                    output += "<a class=\"fx-message-link\" href=\"".concat(FX.esc(href), "\" target=\"_blank\" rel=\"noopener noreferrer nofollow\" referrerpolicy=\"no-referrer\" title=\"Open ").concat(FX.esc(new URL(href).hostname), "\">").concat(FX.esc(split.url), "</a>").concat(FX.esc(split.suffix)).concat(warning ? "<span class=\"fx-message-link-warning\" title=\"".concat(FX.esc(warning.trim()), "\"> \u26A0</span>") : '');
                }
                else
                    output += renderPlainMessageText(token);
            }
            cursor = match.index + token.length;
        }
        output += renderPlainMessageText(text.slice(cursor));
        return output;
    }
    function renderMessageBodyMarkup(value) {
        var text = String(value || '');
        var formatted = renderMessageBody(text);
        var shouldCollapse = text.length > 420 || text.split(/\r?\n/).length > 7;
        if (!shouldCollapse)
            return "<div class=\"message-body\">".concat(formatted, "</div>");
        return "<div class=\"message-body fx-message-expandable is-collapsed\"><div class=\"fx-message-expand-content\">".concat(formatted, "</div><button type=\"button\" class=\"fx-message-expand-toggle\" data-message-expand aria-expanded=\"false\">See all</button></div>");
    }
    function isPrivateOrSensitiveMessageUrl(value) {
        try {
            var url = new URL(value);
            var host = url.hostname.toLowerCase();
            if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal'))
                return true;
            if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('['))
                return true;
            if (/^(?:127\.|10\.|0\.|169\.254\.|192\.168\.)/.test(host))
                return true;
            var private172 = host.match(/^172\.(\d+)\./);
            if (private172 && Number(private172[1]) >= 16 && Number(private172[1]) <= 31)
                return true;
            if (Array.from(url.searchParams.keys()).some(function (key) { return /^(?:access_?token|auth|authorization|api_?key|client_?secret|password|passwd|secret|session|signature|sig|token|verification_?code)$/i.test(key); }))
                return true;
            return false;
        }
        catch (_) {
            return true;
        }
    }
    function isSuspiciousMessageUrl(value) {
        try {
            var url = new URL(value);
            var host = url.hostname.toLowerCase().replace(/^www\./, '');
            var shortener = /^(?:bit\.ly|t\.co|tinyurl\.com|tiny\.cc|is\.gd|ow\.ly|buff\.ly)$/i.test(host);
            return url.protocol !== 'https:' || /^xn--|\.xn--/i.test(url.hostname) || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(url.hostname) || Boolean(url.username || url.password) || shortener;
        }
        catch (_) {
            return true;
        }
    }
    function youtubeVideoId(value) {
        try {
            var url = new URL(value);
            var host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
            var id = '';
            if (host === 'youtu.be')
                id = url.pathname.split('/').filter(Boolean)[0] || '';
            else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
                if (url.pathname === '/watch')
                    id = url.searchParams.get('v') || '';
                else
                    id = (url.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/) || [])[1] || '';
            }
            return /^[\w-]{11}$/.test(id) ? id : '';
        }
        catch (_) {
            return '';
        }
    }
    function supportsNoembedPreview(value) {
        try {
            var host = new URL(value).hostname.toLowerCase().replace(/^www\./, '');
            return /(?:^|\.)(?:youtube\.com|youtu\.be|youtube-nocookie\.com|vimeo\.com|facebook\.com|fb\.watch|tiktok\.com|instagram\.com|x\.com|twitter\.com|reddit\.com|spotify\.com|soundcloud\.com)$/.test(host);
        }
        catch (_) {
            return false;
        }
    }
    function readLinkPreviewCache(url) {
        try {
            var cache = JSON.parse(localStorage.getItem(LINK_PREVIEW_CACHE_KEY) || '{}');
            var entry = cache[url];
            if (entry && Date.now() - entry.savedAt < LINK_PREVIEW_CACHE_TTL)
                return entry.data;
        }
        catch (_) { }
        return null;
    }
    function writeLinkPreviewCache(url, data) {
        try {
            var cache_1 = JSON.parse(localStorage.getItem(LINK_PREVIEW_CACHE_KEY) || '{}');
            cache_1[url] = { savedAt: Date.now(), data: data };
            var keys = Object.keys(cache_1).sort(function (a, b) { return (cache_1[b].savedAt || 0) - (cache_1[a].savedAt || 0); }).slice(0, 80);
            var trimmed_1 = {};
            keys.forEach(function (key) { trimmed_1[key] = cache_1[key]; });
            localStorage.setItem(LINK_PREVIEW_CACHE_KEY, JSON.stringify(trimmed_1));
        }
        catch (_) { }
    }
    function fetchPreviewJson(endpoint) {
        return __awaiter(this, void 0, void 0, function () {
            var controller, timer, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
                        timer = setTimeout(function () { return controller === null || controller === void 0 ? void 0 : controller.abort(); }, 4500);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 4, 5]);
                        return [4 /*yield*/, fetch(endpoint, { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'force-cache', signal: controller === null || controller === void 0 ? void 0 : controller.signal })];
                    case 2:
                        response = _a.sent();
                        if (!response.ok)
                            throw new Error('Preview provider unavailable');
                        return [4 /*yield*/, response.json()];
                    case 3: return [2 /*return*/, _a.sent()];
                    case 4:
                        clearTimeout(timer);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function getMessageLinkPreview(value) {
        return __awaiter(this, void 0, void 0, function () {
            var url, cached, task;
            var _this = this;
            return __generator(this, function (_a) {
                url = normalizeMessageUrl(value);
                if (!url)
                    return [2 /*return*/, null];
                cached = readLinkPreviewCache(url);
                if (cached)
                    return [2 /*return*/, cached];
                if (linkPreviewInflight.has(url))
                    return [2 /*return*/, linkPreviewInflight.get(url)];
                task = (function () { return __awaiter(_this, void 0, void 0, function () {
                    var parsed, domain, videoId, result, meta, _8, thumbnail, payload, genericMeta, image, _9, _10;
                    var _a, _b;
                    return __generator(this, function (_c) {
                        switch (_c.label) {
                            case 0:
                                parsed = new URL(url);
                                domain = parsed.hostname.replace(/^www\./i, '');
                                videoId = youtubeVideoId(url);
                                result = { url: url, title: domain, description: '', siteName: domain, image: videoId ? "https://i.ytimg.com/vi/".concat(videoId, "/hqdefault.jpg") : '', isVideo: Boolean(videoId), warning: isSuspiciousMessageUrl(url) };
                                if (isPrivateOrSensitiveMessageUrl(url))
                                    return [2 /*return*/, result];
                                _c.label = 1;
                            case 1:
                                _c.trys.push([1, 11, , 12]);
                                meta = null;
                                if (!(videoId || supportsNoembedPreview(url))) return [3 /*break*/, 6];
                                _c.label = 2;
                            case 2:
                                _c.trys.push([2, 4, , 5]);
                                return [4 /*yield*/, fetchPreviewJson("https://noembed.com/embed?url=".concat(encodeURIComponent(url)))];
                            case 3:
                                meta = _c.sent();
                                return [3 /*break*/, 5];
                            case 4:
                                _8 = _c.sent();
                                return [3 /*break*/, 5];
                            case 5:
                                if (meta === null || meta === void 0 ? void 0 : meta.title)
                                    result.title = String(meta.title).slice(0, 180);
                                if (meta === null || meta === void 0 ? void 0 : meta.author_name)
                                    result.description = String("".concat(videoId ? 'Video' : 'Shared', " by ").concat(meta.author_name)).slice(0, 220);
                                if (meta === null || meta === void 0 ? void 0 : meta.provider_name)
                                    result.siteName = String(meta.provider_name).slice(0, 80);
                                thumbnail = normalizeMessageUrl((meta === null || meta === void 0 ? void 0 : meta.thumbnail_url) || '');
                                if (thumbnail && /^https:\/\//i.test(thumbnail))
                                    result.image = thumbnail;
                                if (videoId && !result.description)
                                    result.description = 'Watch this video on YouTube.';
                                _c.label = 6;
                            case 6:
                                if (!(!videoId && (!(meta === null || meta === void 0 ? void 0 : meta.title) || (!result.image && !(meta === null || meta === void 0 ? void 0 : meta.thumbnail_url))))) return [3 /*break*/, 10];
                                _c.label = 7;
                            case 7:
                                _c.trys.push([7, 9, , 10]);
                                return [4 /*yield*/, fetchPreviewJson("https://api.microlink.io/?url=".concat(encodeURIComponent(url), "&screenshot=false&audio=false&video=false&iframe=false"))];
                            case 8:
                                payload = _c.sent();
                                genericMeta = (payload === null || payload === void 0 ? void 0 : payload.data) || null;
                                if (genericMeta === null || genericMeta === void 0 ? void 0 : genericMeta.title)
                                    result.title = String(genericMeta.title).slice(0, 180);
                                if (genericMeta === null || genericMeta === void 0 ? void 0 : genericMeta.description)
                                    result.description = String(genericMeta.description).slice(0, 240);
                                if (genericMeta === null || genericMeta === void 0 ? void 0 : genericMeta.publisher)
                                    result.siteName = String(genericMeta.publisher).slice(0, 80);
                                image = normalizeMessageUrl(((_a = genericMeta === null || genericMeta === void 0 ? void 0 : genericMeta.image) === null || _a === void 0 ? void 0 : _a.url) || ((_b = genericMeta === null || genericMeta === void 0 ? void 0 : genericMeta.logo) === null || _b === void 0 ? void 0 : _b.url) || '');
                                if (image && /^https:\/\//i.test(image))
                                    result.image = image;
                                return [3 /*break*/, 10];
                            case 9:
                                _9 = _c.sent();
                                return [3 /*break*/, 10];
                            case 10: return [3 /*break*/, 12];
                            case 11:
                                _10 = _c.sent();
                                return [3 /*break*/, 12];
                            case 12: return [2 /*return*/, result];
                        }
                    });
                }); })().then(function (data) { writeLinkPreviewCache(url, data); return data; }).finally(function () { return linkPreviewInflight.delete(url); });
                linkPreviewInflight.set(url, task);
                return [2 /*return*/, task];
            });
        });
    }
    function makeLinkPreviewMarkup(value, draft) {
        if (draft === void 0) { draft = false; }
        var url = normalizeMessageUrl(value);
        if (!url)
            return '';
        var domain = '';
        try {
            domain = new URL(url).hostname.replace(/^www\./i, '');
        }
        catch (_) { }
        var videoId = youtubeVideoId(url);
        var placeholderImage = videoId ? "https://i.ytimg.com/vi/".concat(videoId, "/hqdefault.jpg") : '';
        var warning = isSuspiciousMessageUrl(url);
        return "<a class=\"fx-link-preview".concat(draft ? ' is-draft' : '', "\" href=\"").concat(FX.esc(url), "\" target=\"_blank\" rel=\"noopener noreferrer nofollow\" referrerpolicy=\"no-referrer\" data-link-preview=\"").concat(FX.esc(url), "\" aria-label=\"Open link preview for ").concat(FX.esc(domain), "\">\n      <span class=\"fx-link-preview-media\">").concat(placeholderImage ? "<img data-preview-image src=\"".concat(FX.esc(placeholderImage), "\" alt=\"Video thumbnail\" loading=\"lazy\" referrerpolicy=\"no-referrer\">") : '<span class="fx-link-preview-placeholder" aria-hidden="true">↗</span>').concat(videoId ? '<span class="fx-link-preview-play" aria-hidden="true">▶</span>' : '', "</span>\n      <span class=\"fx-link-preview-copy\"><strong data-preview-title>").concat(FX.esc(videoId ? 'YouTube video' : domain), "</strong><span data-preview-description>").concat(FX.esc(videoId ? 'Watch this video on YouTube.' : 'Open this website.'), "</span><small data-preview-domain>").concat(FX.esc(domain), "</small>").concat(warning ? '<small class="fx-link-preview-warning">External link · check the address before opening</small>' : '', "<span class=\"fx-link-preview-action\">").concat(videoId ? '▶ Play video' : '↗ Open website', "</span></span>\n    </a>");
    }
    function hydrateLinkPreviewCards(root) {
        return __awaiter(this, void 0, void 0, function () {
            var cards;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!root)
                            return [2 /*return*/];
                        cards = Array.from(root.querySelectorAll('[data-link-preview]'));
                        return [4 /*yield*/, Promise.all(cards.map(function (card) { return __awaiter(_this, void 0, void 0, function () {
                                var data, title, description, domain, image, warning;
                                var _a;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0: return [4 /*yield*/, getMessageLinkPreview(card.dataset.linkPreview)];
                                        case 1:
                                            data = _b.sent();
                                            if (!data || !card.isConnected)
                                                return [2 /*return*/];
                                            title = card.querySelector('[data-preview-title]');
                                            description = card.querySelector('[data-preview-description]');
                                            domain = card.querySelector('[data-preview-domain]');
                                            image = card.querySelector('[data-preview-image]');
                                            if (title)
                                                title.textContent = data.title || data.siteName || new URL(data.url).hostname;
                                            if (description)
                                                description.textContent = data.description || (data.isVideo ? 'Watch this video.' : 'Open this website.');
                                            if (domain)
                                                domain.textContent = data.siteName || new URL(data.url).hostname;
                                            if (image && data.image && /^https:\/\//i.test(data.image)) {
                                                image.hidden = false;
                                                image.src = data.image;
                                                image.onerror = function () { image.hidden = true; };
                                            }
                                            else if (image)
                                                image.hidden = true;
                                            if (data.warning && !card.querySelector('.fx-link-preview-warning')) {
                                                warning = document.createElement('small');
                                                warning.className = 'fx-link-preview-warning';
                                                warning.textContent = 'External link · check the address before opening';
                                                (_a = card.querySelector('.fx-link-preview-copy')) === null || _a === void 0 ? void 0 : _a.appendChild(warning);
                                            }
                                            return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function mentionQueryAtCaret(input) {
        var _a;
        var caret = (_a = input.selectionStart) !== null && _a !== void 0 ? _a : input.value.length;
        var before = input.value.slice(0, caret);
        var match = before.match(/(^|[\s([{])@([A-Za-z0-9_.-]{0,30})$/);
        if (!match)
            return null;
        var start = caret - match[0].length + match[1].length;
        return { start: start, end: caret, query: match[2] };
    }
    function refreshMentionSuggestions() {
        var input = $('#message-input'), menu = $('#fx-chat-mention-menu');
        if (!input || !menu)
            return;
        var range = mentionQueryAtCaret(input);
        if (!range) {
            menu.hidden = true;
            activeMentionRange = null;
            return;
        }
        var query = range.query.toLowerCase();
        var matches = chatMembers.filter(function (member) { return member.username.toLowerCase().startsWith(query) || member.displayName.toLowerCase().includes(query); }).slice(0, 7);
        if (!matches.length) {
            menu.hidden = true;
            activeMentionRange = null;
            return;
        }
        activeMentionRange = range;
        mentionActiveIndex = Math.min(mentionActiveIndex, matches.length - 1);
        menu.innerHTML = matches.map(function (member, index) { return "<button type=\"button\" class=\"fx-chat-mention-option".concat(index === mentionActiveIndex ? ' is-active' : '', "\" role=\"option\" aria-selected=\"").concat(index === mentionActiveIndex, "\" data-mention-user=\"").concat(FX.esc(member.username), "\"><span class=\"fx-chat-mention-avatar\">").concat(member.avatarUrl ? "<img src=\"".concat(FX.esc(member.avatarUrl), "\" alt=\"\" loading=\"lazy\">") : FX.esc(member.displayName.split(/\s+/).slice(0, 2).map(function (part) { return part.charAt(0); }).join('').toUpperCase() || 'F'), "</span><span><strong>").concat(FX.esc(member.displayName), "</strong><small>@").concat(FX.esc(member.username), "</small></span></button>"); }).join('');
        menu.hidden = false;
    }
    function chooseMention(username) {
        var input = $('#message-input'), menu = $('#fx-chat-mention-menu');
        var member = findMentionMember(username);
        if (!input || !member)
            return;
        var range = activeMentionRange || mentionQueryAtCaret(input);
        if (!range)
            return;
        var before = input.value.slice(0, range.start);
        var after = input.value.slice(range.end);
        var insertion = "@".concat(member.username, " ");
        input.value = before + insertion + after;
        var caret = before.length + insertion.length;
        input.focus();
        input.setSelectionRange(caret, caret);
        if (menu)
            menu.hidden = true;
        activeMentionRange = null;
        input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    function resolveMentionUserIds(value) {
        var ids = new Set();
        var byUsername = new Map(chatMembers.map(function (member) { return [member.username.toLowerCase(), member.id]; }));
        var pattern = /(?:^|[\s([{])@([A-Za-z0-9_][A-Za-z0-9_.-]{0,29})/g;
        var match;
        while ((match = pattern.exec(String(value || '')))) {
            var id = byUsername.get(match[1].toLowerCase());
            if (id)
                ids.add(id);
        }
        return Array.from(ids);
    }
    function updateDraftLinkPreviews() {
        var input = $('#message-input'), host = $('#fx-chat-draft-link-previews');
        if (!input || !host)
            return;
        var links = extractMessageUrls(input.value);
        if (!links.length || draftPreviewsHidden) {
            host.hidden = true;
            host.innerHTML = '';
            return;
        }
        host.innerHTML = "<div class=\"fx-chat-draft-preview-heading\"><span>Link preview</span><button type=\"button\" data-dismiss-draft-previews aria-label=\"Hide link previews\">Hide</button></div><div class=\"fx-chat-draft-preview-list\">".concat(links.map(function (link) { return makeLinkPreviewMarkup(link, true); }).join(''), "</div>");
        host.hidden = false;
        hydrateLinkPreviewCards(host);
    }
    function scheduleDraftLinkPreviewUpdate() {
        if (draftPreviewTimer)
            clearTimeout(draftPreviewTimer);
        draftPreviewTimer = setTimeout(updateDraftLinkPreviews, 350);
    }
    function messageFileName(path) {
        var raw = String(path || '').split('/').pop() || 'Document';
        try {
            return decodeURIComponent(raw).replace(/^\d+-[a-f0-9-]+\./i, 'Attachment.');
        }
        catch (_) {
            return raw;
        }
    }
    function summarizeReplyText(message) {
        var _a;
        if (message === null || message === void 0 ? void 0 : message.deleted_at)
            return 'This message was deleted';
        var body = String((message === null || message === void 0 ? void 0 : message.body) || '').replace(/https?:\/\/\S+/gi, 'Link').replace(/\s+/g, ' ').trim();
        if (body) {
            var firstSentence = (_a = body.match(/^(.{1,110}?[.!?])(?:\s|$)/)) === null || _a === void 0 ? void 0 : _a[1];
            var compact = firstSentence || body;
            return compact.length > 82 ? "".concat(compact.slice(0, 79).trimEnd(), "\u2026") : compact;
        }
        if ((message === null || message === void 0 ? void 0 : message.media_type) === 'image')
            return 'Photo attachment';
        if ((message === null || message === void 0 ? void 0 : message.media_type) === 'video')
            return 'Video attachment';
        if (isAudioMessage(message))
            return 'Voice message';
        if ((message === null || message === void 0 ? void 0 : message.media_type) === 'document')
            return messageFileName(message.media_path);
        return 'Attachment';
    }
    function replyPreviewMarkup(message, mediaUrl) {
        var _a, _b;
        if (!message)
            return '';
        var author = message.system_label || ((_a = message.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = message.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member';
        var summary = summarizeReplyText(message);
        var thumbnail = message.media_type === 'image' && mediaUrl
            ? "<img class=\"message-reply-preview-thumb\" src=\"".concat(FX.esc(mediaUrl), "\" alt=\"\" loading=\"lazy\">")
            : "<span class=\"message-reply-preview-thumb is-icon\" aria-hidden=\"true\">".concat(message.media_type === 'video' ? '▶' : isAudioMessage(message) ? '♫' : message.media_type === 'document' ? '▤' : '↳', "</span>");
        return "<button type=\"button\" class=\"message-reply-preview\" data-jump-to-message=\"".concat(FX.esc(message.id), "\" aria-label=\"View original message from ").concat(FX.esc(author), "\">\n      ").concat(thumbnail, "<span class=\"message-reply-preview-copy\"><b>").concat(FX.esc(author), "</b><small>").concat(FX.esc(summary), "</small></span><span class=\"message-reply-preview-arrow\" aria-hidden=\"true\">View \u2197</span>\n    </button>");
    }
    function setupReplyNavigation(host) {
        if (!host || host.dataset.replyNavigationReady === 'true')
            return;
        host.dataset.replyNavigationReady = 'true';
        host.addEventListener('click', function (event) {
            var callButton = event.target.closest('[data-call-record-action]');
            var callCard = event.target.closest('[data-call-record-card]');
            if (callButton || callCard) {
                event.preventDefault();
                event.stopPropagation();
                var callId = (callButton === null || callButton === void 0 ? void 0 : callButton.dataset.callRecordAction) || (callCard === null || callCard === void 0 ? void 0 : callCard.dataset.callRecordCard);
                handleCallRecordAction(callId, (callButton === null || callButton === void 0 ? void 0 : callButton.dataset.callRecordCommand) || 'open').catch(function (error) { return FX.toast((error === null || error === void 0 ? void 0 : error.message) || 'Could not open this call record.'); });
                return;
            }
            var expandButton = event.target.closest('[data-message-expand]');
            if (expandButton) {
                event.preventDefault();
                event.stopPropagation();
                var body = expandButton.closest('.fx-message-expandable');
                if (!body)
                    return;
                var expanded = body.classList.toggle('is-expanded');
                body.classList.toggle('is-collapsed', !expanded);
                expandButton.setAttribute('aria-expanded', String(expanded));
                expandButton.textContent = expanded ? 'See less' : 'See all';
                return;
            }
            var preview = event.target.closest('[data-jump-to-message]');
            if (!preview)
                return;
            event.preventDefault();
            event.stopPropagation();
            var targetId = preview.dataset.jumpToMessage;
            var original = Array.from(host.querySelectorAll('.message-bubble')).find(function (item) { return item.dataset.messageId === targetId; });
            if (!original) {
                FX.toast('The original message is not available in this chat view.');
                return;
            }
            original.scrollIntoView({ behavior: 'smooth', block: 'center' });
            original.classList.remove('is-original-highlight');
            void original.offsetWidth;
            original.classList.add('is-original-highlight');
            window.setTimeout(function () { return original.classList.remove('is-original-highlight'); }, 1900);
        });
    }
    function formatCallDuration(startAt, endAt) {
        if (!startAt || !endAt)
            return '';
        var start = new Date(startAt).getTime();
        var end = new Date(endAt).getTime();
        if (!Number.isFinite(start) || !Number.isFinite(end) || end < start)
            return '';
        var seconds = Math.floor((end - start) / 1000);
        var hours = Math.floor(seconds / 3600);
        var minutes = Math.floor((seconds % 3600) / 60);
        var remainder = seconds % 60;
        return hours
            ? "".concat(String(hours).padStart(2, '0'), ":").concat(String(minutes).padStart(2, '0'), ":").concat(String(remainder).padStart(2, '0'))
            : "".concat(String(minutes).padStart(2, '0'), ":").concat(String(remainder).padStart(2, '0'));
    }
    function formatCallTimestamp(value) {
        if (!value)
            return '';
        var date = new Date(value);
        if (!Number.isFinite(date.getTime()))
            return '';
        try {
            return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
        }
        catch (_) {
            return date.toLocaleString();
        }
    }
    function fetchCallRecords() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, error_20;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (isGroupChat || !cid || !FX.client || !((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id))
                            return [2 /*return*/, []];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('frnxup_calls')
                                .select('id,conversation_id,caller_id,callee_id,call_type,status,created_at,answered_at,ended_at')
                                .eq('conversation_id', cid)
                                .order('created_at', { ascending: true })
                                .limit(100)];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, data || []];
                    case 3:
                        error_20 = _c.sent();
                        console.warn('[Frnxup call history] Call records could not be loaded:', (error_20 === null || error_20 === void 0 ? void 0 : error_20.message) || error_20);
                        return [2 /*return*/, callHistoryRows || []];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function getCallHistorySignature(rows) {
        return (rows || []).map(function (row) { return [row.id, row.status, row.answered_at || '', row.ended_at || ''].join(':'); }).join('|');
    }
    function pollCallRecords() {
        return __awaiter(this, void 0, void 0, function () {
            var rows, signature, error_21;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (document.visibilityState === 'hidden' || !cid || isGroupChat)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, fetchCallRecords()];
                    case 2:
                        rows = _a.sent();
                        signature = getCallHistorySignature(rows);
                        if (!(signature !== callHistorySignature)) return [3 /*break*/, 4];
                        callHistoryRows = rows;
                        callHistorySignature = signature;
                        return [4 /*yield*/, loadMessages(true, rows)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        error_21 = _a.sent();
                        console.warn('[Frnxup call history] Refresh failed:', (error_21 === null || error_21 === void 0 ? void 0 : error_21.message) || error_21);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function renderCallRecord(call) {
        var outgoing = call.caller_id === FX.user.id;
        var type = call.call_type === 'video' ? 'video' : 'voice';
        var typeLabel = type === 'video' ? 'Video call' : 'Voice call';
        var directionLabel = outgoing ? 'Outgoing' : 'Incoming';
        var stateLabel = 'Completed';
        var statusClass = 'is-completed';
        var actionLabel = 'View details';
        var buttonCommand = 'open';
        var liveDuration = '';
        var duration = '';
        if (call.status === 'ringing') {
            stateLabel = outgoing ? 'Calling' : 'Incoming';
            statusClass = 'is-ongoing';
            actionLabel = outgoing ? 'View call' : 'Answer';
        }
        else if (call.status === 'accepted') {
            stateLabel = 'Ongoing';
            statusClass = 'is-ongoing';
            actionLabel = 'Join call';
            liveDuration = call.answered_at ? "<small class=\"fx-call-record-live-duration\" data-call-duration-start=\"".concat(FX.esc(call.answered_at), "\">").concat(FX.esc(formatCallDuration(call.answered_at, new Date().toISOString())), "</small>") : '<small>In progress</small>';
        }
        else if (call.status === 'no_answer') {
            stateLabel = outgoing ? 'No answer' : 'Missed';
            statusClass = 'is-missed';
            actionLabel = 'Call back';
            buttonCommand = 'callback';
        }
        else if (call.status === 'rejected') {
            stateLabel = outgoing ? 'Declined' : 'You declined';
            statusClass = 'is-neutral';
            actionLabel = 'View details';
        }
        else if (call.status === 'cancelled') {
            stateLabel = outgoing ? 'Cancelled' : 'Caller cancelled';
            statusClass = 'is-neutral';
            actionLabel = 'View details';
        }
        else if (call.status === 'ended') {
            if (call.answered_at) {
                stateLabel = 'Completed';
                statusClass = 'is-completed';
                duration = formatCallDuration(call.answered_at, call.ended_at);
                actionLabel = 'View details';
            }
            else {
                stateLabel = outgoing ? 'Cancelled' : 'Missed';
                statusClass = outgoing ? 'is-neutral' : 'is-missed';
                actionLabel = outgoing ? 'View details' : 'Call back';
                buttonCommand = outgoing ? 'open' : 'callback';
            }
        }
        var icon = type === 'video'
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="13.5" height="14" rx="3"></rect><path d="m16 10 5.5-3.5v11L16 14"></path></svg>'
            : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.2 10 6.8 8.1 9.2a14 14 0 0 0 6.7 6.7l2.4-1.9 3.6 2.8-.6 3.3a2 2 0 0 1-2.2 1.6A18.4 18.4 0 0 1 2.3 6a2 2 0 0 1 1.6-2.2z"></path></svg>';
        var directionIcon = outgoing ? '↗' : '↙';
        var statusIcon = call.status === 'no_answer' || (call.status === 'ended' && !call.answered_at && !outgoing)
            ? '<span class="fx-call-record-status-icon is-missed" aria-hidden="true">↙</span>'
            : ['ringing', 'accepted'].includes(call.status)
                ? '<span class="fx-call-record-status-icon is-live" aria-hidden="true">●</span>'
                : call.status === 'ended' && call.answered_at
                    ? '<span class="fx-call-record-status-icon" aria-hidden="true">✓</span>'
                    : '<span class="fx-call-record-status-icon" aria-hidden="true">–</span>';
        var detail = duration ? "Duration \u00B7 ".concat(duration) : call.answered_at ? "Started \u00B7 ".concat(formatCallTimestamp(call.answered_at)) : "Placed \u00B7 ".concat(formatCallTimestamp(call.created_at));
        return "<article class=\"fx-call-record ".concat(statusClass, "\" data-call-record-card=\"").concat(FX.esc(call.id), "\" data-call-id=\"").concat(FX.esc(call.id), "\">\n      <span class=\"fx-call-record-icon\" aria-hidden=\"true\">").concat(icon, "<i>").concat(directionIcon, "</i></span>\n      <span class=\"fx-call-record-copy\"><b>").concat(typeLabel, "</b><span>").concat(statusIcon, "<span>").concat(directionLabel, " \u00B7 ").concat(FX.esc(stateLabel), "</span></span><small>").concat(FX.esc(detail), "</small>").concat(liveDuration, "</span>\n      <button type=\"button\" class=\"fx-call-record-action\" data-call-record-action=\"").concat(FX.esc(call.id), "\" data-call-record-command=\"").concat(buttonCommand, "\" aria-label=\"").concat(FX.esc(actionLabel), ": ").concat(typeLabel, "\">").concat(FX.esc(actionLabel), "</button>\n    </article>");
    }
    function ensureCallRecordLayer() {
        if (callRecordLayer && document.body.contains(callRecordLayer))
            return callRecordLayer;
        var layer = document.createElement('div');
        layer.className = 'fx-call-record-layer';
        layer.id = 'fx-call-record-layer';
        layer.hidden = true;
        layer.innerHTML = "<section class=\"fx-call-record-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"fx-call-record-title\">\n      <button type=\"button\" class=\"fx-call-record-close\" data-call-record-close aria-label=\"Close call details\">\u00D7</button>\n      <div class=\"fx-call-record-detail-icon\" id=\"fx-call-record-detail-icon\" aria-hidden=\"true\">\u260E</div>\n      <p class=\"fx-call-record-detail-eyebrow\" id=\"fx-call-record-direction\">CALL HISTORY</p>\n      <h2 id=\"fx-call-record-title\">Call details</h2>\n      <p class=\"fx-call-record-detail-status\" id=\"fx-call-record-status\"></p>\n      <dl><div><dt>Contact</dt><dd id=\"fx-call-record-contact\"></dd></div><div><dt>Started</dt><dd id=\"fx-call-record-date\"></dd></div><div><dt>Duration</dt><dd id=\"fx-call-record-duration\"></dd></div></dl>\n      <p class=\"fx-call-record-detail-note\" id=\"fx-call-record-note\"></p>\n      <button type=\"button\" class=\"fx-call-record-callback\" id=\"fx-call-record-callback\">Call back</button>\n    </section>";
        document.body.appendChild(layer);
        layer.addEventListener('click', function (event) {
            if (event.target === layer || event.target.closest('[data-call-record-close]')) {
                layer.hidden = true;
                callRecordDetail = null;
                return;
            }
            if (event.target.closest('#fx-call-record-callback') && callRecordDetail) {
                var selected = callRecordDetail;
                layer.hidden = true;
                callRecordDetail = null;
                startCall(selected.call_type === 'video' ? 'video' : 'voice');
            }
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && !layer.hidden) {
                layer.hidden = true;
                callRecordDetail = null;
            }
        });
        callRecordLayer = layer;
        return layer;
    }
    function showCallRecordDetails(call) {
        if (!call)
            return;
        var layer = ensureCallRecordLayer();
        callRecordDetail = call;
        var type = call.call_type === 'video' ? 'video' : 'voice';
        var title = type === 'video' ? 'Video call' : 'Voice call';
        var outgoing = call.caller_id === FX.user.id;
        var isAnswered = !!call.answered_at;
        var duration = isAnswered && call.ended_at ? formatCallDuration(call.answered_at, call.ended_at) : '';
        var missed = call.status === 'no_answer' || (!isAnswered && call.status === 'ended' && !outgoing);
        var status = call.status === 'ringing' ? (outgoing ? 'Calling' : 'Incoming call') : call.status === 'accepted' ? 'Ongoing' : missed ? 'Missed call' : call.status === 'rejected' ? (outgoing ? 'Declined' : 'You declined') : call.status === 'cancelled' ? 'Cancelled' : isAnswered ? 'Completed' : 'Ended';
        var icon = callElement('fx-call-record-detail-icon');
        if (icon)
            icon.innerHTML = type === 'video' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="13.5" height="14" rx="3"></rect><path d="m16 10 5.5-3.5v11L16 14"></path></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 3.2 10 6.8 8.1 9.2a14 14 0 0 0 6.7 6.7l2.4-1.9 3.6 2.8-.6 3.3a2 2 0 0 1-2.2 1.6A18.4 18.4 0 0 1 2.3 6a2 2 0 0 1 1.6-2.2z"></path></svg>';
        callElement('fx-call-record-direction').textContent = "".concat(outgoing ? 'Outgoing' : 'Incoming', " call");
        callElement('fx-call-record-title').textContent = title;
        callElement('fx-call-record-status').textContent = status;
        callElement('fx-call-record-contact').textContent = currentPeerName || 'Frnxup member';
        callElement('fx-call-record-date').textContent = formatCallTimestamp(call.answered_at || call.created_at) || '—';
        callElement('fx-call-record-duration').textContent = duration || (call.status === 'accepted' ? 'In progress' : '—');
        callElement('fx-call-record-note').textContent = call.status === 'accepted' ? 'This call is active. Use Join call in the chat when the live session is available on this device.' : 'Call activity is saved in this conversation. It does not contain an audio or video recording.';
        var callback = callElement('fx-call-record-callback');
        callback.hidden = call.status === 'accepted' || call.status === 'ringing';
        callback.textContent = "Call back \u00B7 ".concat(type);
        layer.hidden = false;
    }
    function handleCallRecordAction(callId, command) {
        return __awaiter(this, void 0, void 0, function () {
            var call;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        call = callHistoryRows.find(function (row) { return row.id === callId; });
                        if (!call) {
                            FX.toast('This call record is no longer available. Refresh the conversation and try again.');
                            return [2 /*return*/];
                        }
                        if (!(command === 'callback')) return [3 /*break*/, 2];
                        return [4 /*yield*/, startCall(call.call_type === 'video' ? 'video' : 'voice')];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                    case 2:
                        if (!(call.status === 'ringing' || call.status === 'accepted')) return [3 /*break*/, 5];
                        if ((activeCall === null || activeCall === void 0 ? void 0 : activeCall.id) === call.id) {
                            restoreCallWindow();
                            return [2 /*return*/];
                        }
                        if ((incomingCall === null || incomingCall === void 0 ? void 0 : incomingCall.id) === call.id) {
                            showCallWindow({ type: call.call_type, peerName: incomingCall.peerName || currentPeerName, peerAvatar: incomingCall.peerAvatar || currentPeerAvatarUrl }, 'incoming');
                            return [2 /*return*/];
                        }
                        if (!(call.status === 'ringing' && call.callee_id === FX.user.id)) return [3 /*break*/, 4];
                        return [4 /*yield*/, handleIncomingCall(call)];
                    case 3:
                        _a.sent();
                        if ((incomingCall === null || incomingCall === void 0 ? void 0 : incomingCall.id) === call.id)
                            return [2 /*return*/];
                        _a.label = 4;
                    case 4:
                        showCallRecordDetails(call);
                        callElement('fx-call-record-status').textContent = call.status === 'accepted' ? 'This call is still marked ongoing, but its live media session is not available on this device.' : 'The call invitation is no longer ringing on this device.';
                        callElement('fx-call-record-note').textContent = 'You can close this panel and start a new call when the other participant is available.';
                        return [2 /*return*/];
                    case 5:
                        showCallRecordDetails(call);
                        return [2 /*return*/];
                }
            });
        });
    }
    function updateCallRecordTimers() {
        document.querySelectorAll('[data-call-duration-start]').forEach(function (node) {
            var value = node.getAttribute('data-call-duration-start');
            node.textContent = formatCallDuration(value, new Date().toISOString());
        });
    }
    function formatVoiceClock(value) {
        var seconds = Math.max(0, Math.floor(Number(value) || 0));
        return "".concat(Math.floor(seconds / 60), ":").concat(String(seconds % 60).padStart(2, '0'));
    }
    function voiceWaveBarsMarkup() {
        var heights = [8, 13, 19, 11, 24, 15, 30, 18, 25, 12, 21, 15, 28, 10, 18, 8];
        return heights.map(function (height) { return "<i style=\"--bar-height:".concat(height, "px\"></i>"); }).join('');
    }
    function renderVoiceMessageMarkup(url) {
        return "<div class=\"fx-chat-voice-message\" data-fx-voice-message>\n      <button type=\"button\" class=\"fx-chat-voice-message-play\" data-voice-play aria-label=\"Play voice message\" title=\"Play voice message\">\u25B6</button>\n      <div class=\"fx-chat-voice-message-track\">\n        <div class=\"fx-chat-voice-message-wave\" data-voice-wave aria-hidden=\"true\">".concat(voiceWaveBarsMarkup(), "</div>\n        <div class=\"fx-chat-voice-message-meta\"><span data-voice-current>0:00</span><span>/</span><span data-voice-duration>--:--</span></div>\n      </div>\n      <audio class=\"fx-chat-voice-message-audio\" src=\"").concat(FX.esc(url), "\" preload=\"metadata\"></audio>\n    </div>");
    }
    function updateVoiceMessagePlayer(audio) {
        var card = audio && audio.closest('[data-fx-voice-message]');
        if (!card)
            return;
        var current = card.querySelector('[data-voice-current]');
        var duration = card.querySelector('[data-voice-duration]');
        var wave = card.querySelector('[data-voice-wave]');
        var play = card.querySelector('[data-voice-play]');
        var total = Number.isFinite(audio.duration) ? audio.duration : 0;
        var position = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
        if (current)
            current.textContent = formatVoiceClock(position);
        if (duration)
            duration.textContent = total ? formatVoiceClock(total) : '--:--';
        if (wave)
            wave.style.setProperty('--fx-voice-progress', "".concat(total ? Math.min(100, position / total * 100) : 0, "%"));
        if (play) {
            play.textContent = audio.paused ? '▶' : 'Ⅱ';
            play.setAttribute('aria-label', audio.paused ? 'Play voice message' : 'Pause voice message');
            play.title = audio.paused ? 'Play voice message' : 'Pause voice message';
        }
        card.classList.toggle('is-playing', !audio.paused);
    }
    function setupVoiceMessagePlayers(host) {
        var _this = this;
        if (!host)
            return;
        host.querySelectorAll('video.fx-chat-message-video').forEach(function (video) {
            var source = video.getAttribute('src') || '';
            if (!/\.webm(?:[?#]|$)/i.test(source) || video.dataset.fxAudioProbe === 'true' || typeof fetch !== 'function')
                return;
            video.dataset.fxAudioProbe = 'true';
            video.classList.add('fx-chat-audio-probing');
            fetch(source, { method: 'HEAD' }).then(function (response) {
                var contentType = String(response.headers.get('content-type') || '').toLowerCase();
                if (response.ok && contentType.indexOf('audio/') === 0) {
                    var wrapper = document.createElement('div');
                    wrapper.innerHTML = renderVoiceMessageMarkup(source);
                    var voiceCard = wrapper.firstElementChild;
                    var bubble = video.closest('.message-bubble');
                    if (bubble) {
                        bubble.classList.add('has-voice-message');
                        bubble.setAttribute('data-media-type', 'audio');
                    }
                    var row = video.closest('.fx-chat-message-row');
                    var shareButton = row && row.querySelector('[data-media-share]');
                    if (shareButton) {
                        shareButton.setAttribute('aria-label', 'Share audio with friends');
                        shareButton.setAttribute('title', 'Share audio with friends');
                    }
                    if (voiceCard && video.parentNode)
                        video.parentNode.replaceChild(voiceCard, video);
                    setupVoiceMessagePlayers(host);
                }
                else video.classList.remove('fx-chat-audio-probing');
            }).catch(function () { video.classList.remove('fx-chat-audio-probing'); });
        });
        host.querySelectorAll('.fx-chat-voice-message-audio').forEach(function (audio) {
            if (audio.dataset.fxVoiceReady === 'true')
                return;
            audio.dataset.fxVoiceReady = 'true';
            ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended'].forEach(function (name) {
                audio.addEventListener(name, function () { return updateVoiceMessagePlayer(audio); });
            });
            audio.addEventListener('ended', function () { audio.currentTime = 0; updateVoiceMessagePlayer(audio); });
            updateVoiceMessagePlayer(audio);
        });
        if (host.dataset.fxVoiceClickReady === 'true')
            return;
        host.dataset.fxVoiceClickReady = 'true';
        host.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
            var button, card, audio, _11;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('[data-voice-play]');
                        if (!button || !host.contains(button))
                            return [2 /*return*/];
                        card = button.closest('[data-fx-voice-message]');
                        audio = card && card.querySelector('.fx-chat-voice-message-audio');
                        if (!audio)
                            return [2 /*return*/];
                        event.preventDefault();
                        event.stopPropagation();
                        if (!audio.paused) return [3 /*break*/, 5];
                        host.querySelectorAll('.fx-chat-voice-message-audio').forEach(function (other) { if (other !== audio)
                            other.pause(); });
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, audio.play()];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _11 = _a.sent();
                        FX.toast('This voice message could not be played on this device.');
                        return [3 /*break*/, 4];
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        audio.pause();
                        _a.label = 6;
                    case 6:
                        updateVoiceMessagePlayer(audio);
                        return [2 /*return*/];
                }
            });
        }); });
    }
    function loadMessages() {
        return __awaiter(this, arguments, void 0, function (preserveScroll, prefetchedCallRows) {
            var host, previousScrollTop, wasNearBottom, baseSelect, result, data, error, hiddenKey, hiddenIds, _a, hiddenRows, hiddenError, _12, visibleData, callRows, _b, _c, urls, messageMap, mediaUrlById, timelineItems, unread;
            if (preserveScroll === void 0) { preserveScroll = false; }
            if (prefetchedCallRows === void 0) { prefetchedCallRows = null; }
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('#chat-messages');
                        previousScrollTop = host.scrollTop;
                        wasNearBottom = host.scrollHeight - host.scrollTop - host.clientHeight < 90;
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
                        baseSelect = 'id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,system_label,system_card,profiles!messages_sender_id_fkey(username,display_name),message_receipts(user_id,read_at)';
                        return [4 /*yield*/, FX.client.from('messages')
                                .select(messageSchemaEnhanced ? "".concat(baseSelect, ",mentioned_user_ids,link_previews_disabled") : baseSelect)
                                .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500)];
                    case 1:
                        result = _d.sent();
                        if (!(result.error && messageSchemaEnhanced && /mentioned_user_ids|link_previews_disabled|schema cache|column .* does not exist/i.test(result.error.message || ''))) return [3 /*break*/, 3];
                        messageSchemaEnhanced = false;
                        return [4 /*yield*/, FX.client.from('messages').select(baseSelect)
                                .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500)];
                    case 2:
                        result = _d.sent();
                        _d.label = 3;
                    case 3:
                        data = result.data, error = result.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadMessages });
                            return [2 /*return*/];
                        }
                        hiddenKey = "frnxup:hidden-messages:v1:".concat(FX.user.id, ":").concat(cid);
                        hiddenIds = [];
                        try {
                            hiddenIds = JSON.parse(localStorage.getItem(hiddenKey) || '[]');
                        }
                        catch (_) {
                            hiddenIds = [];
                        }
                        _d.label = 4;
                    case 4:
                        _d.trys.push([4, 6, , 7]);
                        return [4 /*yield*/, FX.client.from('message_hidden_for').select('message_id').eq('user_id', FX.user.id)];
                    case 5:
                        _a = _d.sent(), hiddenRows = _a.data, hiddenError = _a.error;
                        if (!hiddenError)
                            hiddenIds = Array.from(new Set(hiddenIds.concat((hiddenRows || []).map(function (row) { return row.message_id; }))));
                        return [3 /*break*/, 7];
                    case 6:
                        _12 = _d.sent();
                        return [3 /*break*/, 7];
                    case 7:
                        visibleData = (data || []).filter(function (message) { return !hiddenIds.includes(message.id); });
                        if (!isGroupChat) return [3 /*break*/, 8];
                        _b = [];
                        return [3 /*break*/, 11];
                    case 8:
                        _c = prefetchedCallRows;
                        if (_c) return [3 /*break*/, 10];
                        return [4 /*yield*/, fetchCallRecords()];
                    case 9:
                        _c = (_d.sent());
                        _d.label = 10;
                    case 10:
                        _b = (_c);
                        _d.label = 11;
                    case 11:
                        callRows = _b;
                        callHistoryRows = callRows;
                        callHistorySignature = getCallHistorySignature(callRows);
                        return [4 /*yield*/, Promise.all(visibleData.map(function (message) { return FX.mediaUrl(message.media_path); }))];
                    case 12:
                        urls = _d.sent();
                        messageMap = new Map(visibleData.map(function (message) { return [message.id, message]; }));
                        mediaUrlById = new Map(visibleData.map(function (message, index) { return [message.id, urls[index]]; }));
                        setupReplyNavigation(host);
                        if (!visibleData.length && !callRows.length) {
                            FXStates.empty(host, { title: 'Start the conversation', message: (data || []).length ? 'You have hidden the messages in this conversation.' : 'There are no messages in this chat yet.' });
                            return [2 /*return*/];
                        }
                        timelineItems = __spreadArray(__spreadArray([], __read(visibleData.map(function (message) { return ({ kind: 'message', row: message }); })), false), __read(callRows.map(function (call) { return ({ kind: 'call', row: call }); })), false).sort(function (left, right) { return new Date(left.row.created_at).getTime() - new Date(right.row.created_at).getTime(); });
                        host.innerHTML = timelineItems.map(function (item) {
                            var _a, _b;
                            if (item.kind === 'call')
                                return renderCallRecord(item.row);
                            var message = item.row;
                            var own = message.sender_id === FX.user.id;
                            var text = message.deleted_at ? 'This message was deleted' : message.body;
                            var receiptRows = (message.message_receipts || []).filter(function (receipt) { return peerReceiptUserIds.includes(receipt.user_id); });
                            var seen = receiptRows.filter(function (receipt) { return receipt.read_at; }).length;
                            var allRecipientsSeen = receiptRows.length > 0 && seen >= receiptRows.length;
                            var receiptLabel = allRecipientsSeen ? "Seen by all ".concat(receiptRows.length, " recipient").concat(receiptRows.length === 1 ? '' : 's') : 'Sent';
                            var statusMarkup = own ? "<span class=\"fx-message-status".concat(allRecipientsSeen ? ' is-read' : ' is-sent', "\" role=\"img\" aria-label=\"").concat(receiptLabel, "\" title=\"").concat(receiptLabel, "\"><svg viewBox=\"0 0 20 14\" aria-hidden=\"true\">").concat(allRecipientsSeen ? '<path d="M1.5 7.2 4.8 10.5 11.1 4.2"></path><path d="M8.4 7.2 11.7 10.5 18.2 3.9"></path>' : '<path d="M4.2 7.2 7.5 10.5 15.8 2.5"></path>', "</svg></span>") : '';
                            var partialSeen = own && isGroupChat && seen > 0 && !allRecipientsSeen ? "<span class=\"fx-message-seen-detail\">Seen by ".concat(seen, "/").concat(receiptRows.length, "</span>") : '';
                            var reply = message.reply_to ? messageMap.get(message.reply_to) : null;
                            var replyPreview = reply ? replyPreviewMarkup(reply, mediaUrlById.get(reply.id)) : '';
                            var author = message.system_label || ((_a = message.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = message.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member';
                            var rawCard = message.system_card && typeof message.system_card === 'object' ? message.system_card : null;
                            var cardUrl = function (value) { var u = String(value || ''); return u.startsWith('/Asset/celebrations/') || /^https:\/\//i.test(u) ? u : ''; };
                            var celebrationAnimations = true;
                            try {
                                celebrationAnimations = JSON.parse(localStorage.getItem('frnxup:celebrations:v1') || '{"event_animations_enabled":true}').event_animations_enabled !== false;
                            }
                            catch (_) { }
                            var cardMedia = rawCard ? (celebrationAnimations ? (cardUrl(rawCard.animation_url) || cardUrl(rawCard.image_url)) : cardUrl(rawCard.image_url)) : '';
                            var cardHtml = rawCard ? "<div class=\"fx-system-card\" style=\"--card-accent:".concat(FX.esc(/^#[0-9A-Fa-f]{6}$/.test(rawCard.accent || '') ? rawCard.accent : '#76519B'), "\"><div class=\"fx-system-label\">").concat(FX.esc(message.system_label || 'Frnxup Celebration'), "</div>").concat(cardMedia ? "<img src=\"".concat(cardMedia, "\" alt=\"").concat(FX.esc(rawCard.title || 'Celebration greeting'), "\" loading=\"lazy\">") : '', "<h4>").concat(FX.esc(rawCard.emoji || '🎉'), " ").concat(FX.esc(rawCard.title || 'A special greeting'), "</h4><p>").concat(FX.esc(rawCard.body || text || ''), "</p></div>") : '';
                            var linkPreviews = !rawCard && !message.deleted_at && !message.link_previews_disabled ? extractMessageUrls(text).map(makeLinkPreviewMarkup).join('') : '';
                            var messageMediaUrl = mediaUrlById.get(message.id) || '';
                            var mediaMarkup = messageMediaUrl && !message.deleted_at ? (message.media_type === 'video' ? "<video class=\"fx-chat-message-video\" src=\"".concat(FX.esc(messageMediaUrl), "\" controls playsinline preload=\"metadata\"></video>") : isAudioMessage(message) ? renderVoiceMessageMarkup(messageMediaUrl) : message.media_type === 'document' ? "<a class=\"fx-chat-document\" href=\"".concat(FX.esc(messageMediaUrl), "\" target=\"_blank\" rel=\"noopener\" download><span class=\"fx-chat-document-icon\" aria-hidden=\"true\">\u21A7</span><span><b>").concat(FX.esc(messageFileName(message.media_path)), "</b><small>Open document</small></span></a>") : "<img src=\"".concat(FX.esc(messageMediaUrl), "\" alt=\"Message attachment\" loading=\"lazy\">")) : '';
                            var bodyMarkup = cardHtml || (text ? renderMessageBodyMarkup(text) : '');
                            var imageWithText = message.media_type === 'image' && Boolean(messageMediaUrl) && Boolean(text) && !cardHtml;
                            var shareableMedia = Boolean(message.media_path && message.media_type && messageMediaUrl && !message.deleted_at && !rawCard);
                            var bubbleMarkup = "<article class=\"message-bubble ".concat(own ? 'mine' : '', " ").concat(isAudioMessage(message) ? 'has-voice-message' : '', " ").concat(rawCard ? 'fx-message-card-bubble' : '', "\" data-message-id=\"").concat(FX.esc(message.id), "\" data-message-author=\"").concat(FX.esc(author), "\" data-message-mine=\"").concat(own ? 'true' : 'false', "\" data-message-deleted=\"").concat(message.deleted_at ? 'true' : 'false', "\" data-media-path=\"").concat(shareableMedia ? FX.esc(message.media_path) : '', "\" data-media-type=\"").concat(shareableMedia ? FX.esc(message.media_type) : '', "\" style=\"align-self:").concat(own ? 'flex-end' : 'flex-start', "\">\n        ").concat(!rawCard ? "<b class=\"message-author\">".concat(FX.esc(own ? 'You' : author), "</b>") : '', "\n        ").concat(replyPreview, "\n        ").concat(imageWithText ? "".concat(mediaMarkup).concat(bodyMarkup) : "".concat(bodyMarkup).concat(mediaMarkup), "\n        ").concat(linkPreviews ? "<div class=\"fx-message-link-previews\">".concat(linkPreviews, "</div>") : '', "\n        <small class=\"message-time\"><span>").concat(FX.esc(FX.relative(message.created_at))).concat(message.edited_at ? ' · edited' : '', "</span>").concat(statusMarkup).concat(partialSeen, "</small>\n      </article>");
                            if (!shareableMedia)
                                return bubbleMarkup;
                            var shareLabel = "Share ".concat(mediaKindLabel(message.media_type).toLowerCase(), " with friends");
                            return "<div class=\"fx-chat-message-row ".concat(own ? 'is-mine' : 'is-other', "\">").concat(bubbleMarkup, "<button type=\"button\" class=\"fx-chat-message-share\" data-media-share=\"").concat(FX.esc(message.id), "\" aria-label=\"").concat(FX.esc(shareLabel), "\" title=\"").concat(FX.esc(shareLabel), "\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"18\" cy=\"5\" r=\"3\"></circle><circle cx=\"6\" cy=\"12\" r=\"3\"></circle><circle cx=\"18\" cy=\"19\" r=\"3\"></circle><path d=\"m8.7 10.5 6.6-4M8.7 13.5l6.6 4\"></path></svg></button></div>");
                        }).join('') || '<div class="empty">Start the conversation.</div>';
                        hydrateLinkPreviewCards(host);
                        setupMessageGestures(host);
                        setupMediaShareInteractions(host);
                        setupVoiceMessagePlayers(host);
                        if (preserveScroll && !wasNearBottom)
                            host.scrollTop = previousScrollTop;
                        else
                            host.scrollTop = host.scrollHeight;
                        unread = (data || []).filter(function (message) { return message.sender_id !== FX.user.id && !(message.message_receipts || []).some(function (receipt) { return receipt.user_id === FX.user.id && receipt.read_at; }); });
                        if (!(unread.length && document.visibilityState !== 'hidden')) return [3 /*break*/, 14];
                        return [4 /*yield*/, FX.client.from('message_receipts').upsert(unread.map(function (message) { return ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() }); }), { onConflict: 'message_id,user_id' })];
                    case 13:
                        _d.sent();
                        _d.label = 14;
                    case 14: return [2 /*return*/];
                }
            });
        });
    }
    window.FrnxupRefreshChatMessages = function () { return loadMessages(true); };
    function messageMediaType(file) {
        var type = String((file === null || file === void 0 ? void 0 : file.type) || '').toLowerCase();
        var name = String((file === null || file === void 0 ? void 0 : file.name) || '').toLowerCase();
        if (type.startsWith('video/')) return 'video';
        if (type.startsWith('audio/') || /^voice[-_]/i.test(name) || /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(name)) return 'audio';
        if (/\.(mp4|mov|webm|m4v|3gp)$/i.test(name)) return 'video';
        if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(name))
            return 'image';
        if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(name))
            return 'document';
        throw new Error('Choose an image, video, audio file, GIF or supported document.');
    }
    function clearAttachmentPreview() {
        if (attachmentPreviewUrl) {
            URL.revokeObjectURL(attachmentPreviewUrl);
            attachmentPreviewUrl = null;
        }
        var mediaHost = $('#message-attachment-media');
        if (mediaHost)
            mediaHost.innerHTML = '';
        var attachmentName = $('#message-attachment-name');
        var attachmentPreview = $('#message-attachment-preview');
        if (attachmentName)
            attachmentName.textContent = '';
        if (attachmentPreview)
            attachmentPreview.hidden = true;
    }
    function updateAttachmentPreview(file) {
        var mediaHost = $('#message-attachment-media');
        var attachmentName = $('#message-attachment-name');
        var attachmentPreview = $('#message-attachment-preview');
        if (!file || !mediaHost || !attachmentPreview) {
            clearAttachmentPreview();
            return;
        }
        if (attachmentPreviewUrl)
            URL.revokeObjectURL(attachmentPreviewUrl);
        attachmentPreviewUrl = URL.createObjectURL(file);
        mediaHost.innerHTML = '';
        var type = 'document';
        try {
            type = messageMediaType(file);
        }
        catch (_) { }
        if (type === 'image' || type === 'video' || type === 'audio') {
            var media = document.createElement(type === 'image' ? 'img' : type);
            media.className = "fx-chat-attachment-preview-".concat(type);
            media.src = attachmentPreviewUrl;
            if (type === 'image')
                media.alt = 'Selected image preview';
            if (type === 'video') {
                media.muted = true;
                media.controls = true;
                media.playsInline = true;
                media.preload = 'metadata';
            }
            if (type === 'audio') {
                media.controls = true;
                media.preload = 'metadata';
            }
            mediaHost.appendChild(media);
        }
        else {
            var icon = document.createElement('span');
            icon.className = 'fx-chat-attachment-preview-file-icon';
            icon.textContent = /\.pdf$/i.test(file.name || '') ? 'PDF' : 'FILE';
            mediaHost.appendChild(icon);
        }
        if (attachmentName)
            attachmentName.textContent = file.name || 'Selected attachment';
        attachmentPreview.hidden = false;
    }
    function sendMessage() {
        return __awaiter(this, arguments, void 0, function (overrideFile) {
            var input, fileInput, body, file, path, type, mentionIds, messagePayload, insertResult, mentionMenu, replyContext, error_22;
            var _a;
            if (overrideFile === void 0) { overrideFile = null; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        input = $('#message-input');
                        fileInput = $('#message-file');
                        if (!input) {
                            FX.toast('The message composer is unavailable. Refresh the conversation and try again.');
                            return [2 /*return*/, false];
                        }
                        body = input.value.trim();
                        file = overrideFile || ((_a = fileInput === null || fileInput === void 0 ? void 0 : fileInput.files) === null || _a === void 0 ? void 0 : _a[0]) || null;
                        if (!body && !file)
                            return [2 /*return*/, false];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 11, , 12]);
                        path = null;
                        type = null;
                        if (!file) return [3 /*break*/, 3];
                        type = messageMediaType(file);
                        return [4 /*yield*/, FX.upload(file, 'messages')];
                    case 2:
                        path = _b.sent();
                        _b.label = 3;
                    case 3:
                        mentionIds = resolveMentionUserIds(body);
                        messagePayload = { conversation_id: cid, sender_id: FX.user.id, body: body, media_path: path, media_type: type, reply_to: replyTo };
                        insertResult = void 0;
                        if (!messageSchemaEnhanced) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.client.from('messages').insert(__assign(__assign({}, messagePayload), { mentioned_user_ids: mentionIds, link_previews_disabled: draftPreviewsHidden }))];
                    case 4:
                        insertResult = _b.sent();
                        if (!(insertResult.error && /mentioned_user_ids|link_previews_disabled|schema cache|column .* does not exist/i.test(insertResult.error.message || ''))) return [3 /*break*/, 6];
                        messageSchemaEnhanced = false;
                        return [4 /*yield*/, FX.client.from('messages').insert(messagePayload)];
                    case 5:
                        insertResult = _b.sent();
                        _b.label = 6;
                    case 6: return [3 /*break*/, 9];
                    case 7: return [4 /*yield*/, FX.client.from('messages').insert(messagePayload)];
                    case 8:
                        insertResult = _b.sent();
                        _b.label = 9;
                    case 9:
                        if (insertResult.error)
                            throw insertResult.error;
                        // The composer markup can differ between cached and current page versions.
                        // Sending must remain successful even when an optional preview element is absent.
                        input.value = '';
                        input.style.height = '';
                        draftPreviewsHidden = false;
                        if (draftPreviewTimer)
                            clearTimeout(draftPreviewTimer);
                        updateDraftLinkPreviews();
                        mentionMenu = $('#fx-chat-mention-menu');
                        if (mentionMenu)
                            mentionMenu.hidden = true;
                        if (fileInput)
                            fileInput.value = '';
                        replyContext = $('#reply-context');
                        clearAttachmentPreview();
                        if (replyContext) {
                            replyContext.textContent = '';
                            replyContext.classList.remove('is-visible');
                        }
                        replyTo = null;
                        return [4 /*yield*/, loadMessages()];
                    case 10:
                        _b.sent();
                        return [2 /*return*/, true];
                    case 11:
                        error_22 = _b.sent();
                        FX.toast(error_22.message || 'Your message could not be sent. Please try again.');
                        return [2 /*return*/, false];
                    case 12: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        function voiceElapsedMs() {
            if (!voiceRecordingStartedAt_1)
                return 0;
            var now = voiceRecordingPausedAt_1 || Date.now();
            return Math.max(0, now - voiceRecordingStartedAt_1 - voicePausedTotal_1);
        }
        function formatVoiceDuration(ms) {
            var seconds = Math.max(0, Math.floor(ms / 1000));
            return "".concat(String(Math.floor(seconds / 60)).padStart(2, '0'), ":").concat(String(seconds % 60).padStart(2, '0'));
        }
        function updateRecordingClock() {
            if (voiceRecordingTime_1)
                voiceRecordingTime_1.textContent = formatVoiceDuration(voiceElapsedMs());
        }
        function releaseVoiceStream() {
            if (voiceStream_1)
                voiceStream_1.getTracks().forEach(function (track) { try {
                    track.stop();
                }
                catch (_) { } });
            voiceStream_1 = null;
        }
        function stopVoiceTimer() {
            if (voiceRecordingTimer_1)
                clearInterval(voiceRecordingTimer_1);
            voiceRecordingTimer_1 = null;
        }
        function resetVoiceRecordButton() {
            voiceButton_1 === null || voiceButton_1 === void 0 ? void 0 : voiceButton_1.classList.remove('is-recording');
            voiceButton_1 === null || voiceButton_1 === void 0 ? void 0 : voiceButton_1.setAttribute('aria-label', 'Record voice message');
            if (voiceButton_1)
                voiceButton_1.title = 'Record voice message';
        }
        function hideVoiceDraftPanels() {
            if (voiceDraftPanel_1)
                voiceDraftPanel_1.hidden = true;
            if (voiceRecordingPanel_1)
                voiceRecordingPanel_1.hidden = true;
            if (voicePreviewPanel_1)
                voicePreviewPanel_1.hidden = true;
        }
        function clearVoiceDraft() {
            var activeRecorder = recorder_1;
            if (activeRecorder) {
                activeRecorder.__frnxupDiscard = true;
                voiceDiscardOnStop_1 = true;
                if (activeRecorder.state !== 'inactive') {
                    try {
                        activeRecorder.stop();
                    }
                    catch (_) { }
                }
            }
            stopVoiceTimer();
            releaseVoiceStream();
            if (voiceDraftAudio_1) {
                voiceDraftAudio_1.pause();
                voiceDraftAudio_1.removeAttribute('src');
                voiceDraftAudio_1.load();
            }
            if (voiceDraftUrl_1)
                URL.revokeObjectURL(voiceDraftUrl_1);
            voiceDraftUrl_1 = null;
            voiceDraftFile_1 = null;
            voiceChunks_1 = [];
            if (!activeRecorder || activeRecorder.state === 'inactive')
                recorder_1 = null;
            voiceRecordingStartedAt_1 = 0;
            voiceRecordingPausedAt_1 = 0;
            voicePausedTotal_1 = 0;
            voiceDraftElapsedMs_1 = 0;
            hideVoiceDraftPanels();
            resetVoiceRecordButton();
        }
        function showVoiceRecording() {
            if (voiceDraftPanel_1)
                voiceDraftPanel_1.hidden = false;
            if (voiceRecordingPanel_1)
                voiceRecordingPanel_1.hidden = false;
            if (voicePreviewPanel_1)
                voicePreviewPanel_1.hidden = true;
            if (voicePauseButton_1) {
                voicePauseButton_1.textContent = 'Pause';
                voicePauseButton_1.setAttribute('aria-label', 'Pause recording');
            }
        }
        function showVoiceDraft(file, blob) {
            voiceDraftFile_1 = file;
            if (voiceDraftUrl_1)
                URL.revokeObjectURL(voiceDraftUrl_1);
            voiceDraftUrl_1 = URL.createObjectURL(blob);
            if (voiceDraftAudio_1) {
                voiceDraftAudio_1.src = voiceDraftUrl_1;
                voiceDraftAudio_1.load();
            }
            if (voiceDraftPanel_1)
                voiceDraftPanel_1.hidden = false;
            if (voiceRecordingPanel_1)
                voiceRecordingPanel_1.hidden = true;
            if (voicePreviewPanel_1)
                voicePreviewPanel_1.hidden = false;
            if (voiceDraftDuration_1)
                voiceDraftDuration_1.textContent = formatVoiceDuration(voiceDraftElapsedMs_1);
            if (voicePlayButton_1) {
                voicePlayButton_1.textContent = '▶';
                voicePlayButton_1.setAttribute('aria-label', 'Play voice recording');
            }
        }
        function finishVoiceRecording(discard) {
            if (!recorder_1 || recorder_1.state === 'inactive')
                return;
            voiceDiscardOnStop_1 = Boolean(discard);
            recorder_1.__frnxupDiscard = Boolean(discard);
            stopVoiceTimer();
            try {
                recorder_1.stop();
            }
            catch (_) {
                releaseVoiceStream();
                resetVoiceRecordButton();
            }
        }
        function startVoiceRecording() {
            return __awaiter(this, void 0, void 0, function () {
                var stream, mimeCandidates, mimeType, currentRecorder, tools, toolsToggle;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!window.isSecureContext || !((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia) || !window.MediaRecorder) {
                                FX.toast('Voice recording requires microphone access in a secure browser.');
                                return [2 /*return*/];
                            }
                            if (voiceDraftFile_1) {
                                FX.toast('Send or delete your current voice draft before recording another.');
                                return [2 /*return*/];
                            }
                            return [4 /*yield*/, navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })];
                        case 1:
                            stream = _b.sent();
                            voiceStream_1 = stream;
                            mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
                            mimeType = typeof MediaRecorder.isTypeSupported === 'function' ? mimeCandidates.find(function (type) { return MediaRecorder.isTypeSupported(type); }) : '';
                            recorder_1 = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
                            voiceChunks_1 = [];
                            voiceDiscardOnStop_1 = false;
                            voiceRecordingStartedAt_1 = Date.now();
                            voiceRecordingPausedAt_1 = 0;
                            voicePausedTotal_1 = 0;
                            currentRecorder = recorder_1;
                            currentRecorder.__frnxupDiscard = false;
                            currentRecorder.ondataavailable = function (event) { if (event.data && event.data.size)
                                voiceChunks_1.push(event.data); };
                            currentRecorder.onerror = function () {
                                voiceDiscardOnStop_1 = true;
                                currentRecorder.__frnxupDiscard = true;
                                stopVoiceTimer();
                                releaseVoiceStream();
                                resetVoiceRecordButton();
                                FX.toast('The voice recording stopped unexpectedly. Please try again.');
                                clearVoiceDraft();
                            };
                            currentRecorder.onstop = function () {
                                var discard = currentRecorder.__frnxupDiscard === true || voiceDiscardOnStop_1;
                                var elapsed = voiceElapsedMs();
                                voiceDraftElapsedMs_1 = elapsed;
                                stopVoiceTimer();
                                releaseVoiceStream();
                                resetVoiceRecordButton();
                                if (discard) {
                                    voiceChunks_1 = [];
                                    recorder_1 = null;
                                    voiceRecordingStartedAt_1 = 0;
                                    voiceRecordingPausedAt_1 = 0;
                                    voicePausedTotal_1 = 0;
                                    voiceDraftElapsedMs_1 = 0;
                                    hideVoiceDraftPanels();
                                    return;
                                }
                                var type = currentRecorder.mimeType || (voiceChunks_1[0] && voiceChunks_1[0].type) || 'audio/webm';
                                var blob = new Blob(voiceChunks_1, { type: type });
                                voiceChunks_1 = [];
                                recorder_1 = null;
                                voiceRecordingStartedAt_1 = 0;
                                voiceRecordingPausedAt_1 = 0;
                                voicePausedTotal_1 = 0;
                                if (!blob.size) {
                                    hideVoiceDraftPanels();
                                    FX.toast('No audio was captured. Please try again.');
                                    return;
                                }
                                var extension = /mp4/i.test(type) ? 'm4a' : /ogg/i.test(type) ? 'ogg' : 'webm';
                                var file = new File([blob], "voice-".concat(Date.now(), ".").concat(extension), { type: blob.type || type });
                                showVoiceDraft(file, blob);
                                FX.toast('Voice recording ready. Review it, then tap Send.');
                            };
                            currentRecorder.start(250);
                            if (voiceButton_1) {
                                voiceButton_1.classList.add('is-recording');
                                voiceButton_1.setAttribute('aria-label', 'Stop recording and preview voice message');
                                voiceButton_1.title = 'Stop recording and preview';
                            }
                            showVoiceRecording();
                            updateRecordingClock();
                            stopVoiceTimer();
                            voiceRecordingTimer_1 = setInterval(updateRecordingClock, 250);
                            tools = $('#fx-chat-tools');
                            if (tools)
                                tools.setAttribute('aria-hidden', 'true');
                            composeBox_1 === null || composeBox_1 === void 0 ? void 0 : composeBox_1.classList.remove('is-tools-open');
                            toolsToggle = $('#chat-tools-toggle');
                            if (toolsToggle)
                                toolsToggle.setAttribute('aria-expanded', 'false');
                            return [2 /*return*/];
                    }
                });
            });
        }
        var initError_1, host, next, host, host, title, newChatButton, archiveLink, inboxLink, requestLink, roomLink, updateChatViewportHeight, messageFile_1, attachmentPreview, attachActions_1, composeBox_1, toolsToggle_1, composeTools_1, setComposerToolsOpen_1, recorder_1, voiceChunks_1, voiceStream_1, voiceDraftFile_1, voiceDraftUrl_1, voiceRecordingTimer_1, voiceRecordingStartedAt_1, voiceRecordingPausedAt_1, voicePausedTotal_1, voiceDraftElapsedMs_1, voiceDiscardOnStop_1, voiceButton_1, voiceDraftPanel_1, voiceRecordingPanel_1, voicePreviewPanel_1, voiceDraftAudio_1, voicePauseButton_1, voiceStopButton, voicePlayButton_1, voiceDeleteButton, voiceSendButton_1, voiceRecordingTime_1, voiceDraftDuration_1;
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y;
        return __generator(this, function (_z) {
            switch (_z.label) {
                case 0:
                    _z.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _z.sent();
                    return [3 /*break*/, 3];
                case 2:
                    initError_1 = _z.sent();
                    host = $('#conversation-list') || $('#chat-messages');
                    if (host)
                        FXStates.fail(host, initError_1, { retry: function () { return location.reload(); }, title: 'Messaging could not be initialized' });
                    return [2 /*return*/];
                case 3:
                    if (!FX.user) {
                        next = encodeURIComponent(location.pathname + location.search);
                        host = $('#conversation-list') || $('#chat-messages');
                        if (host)
                            FXStates.render(host, 'auth', { title: 'Sign in to view messages', message: 'Your conversations and message history are available after you sign in.', href: "/Auth/index.html?next=".concat(next) });
                        return [2 /*return*/];
                    }
                    if (FX.settings.messaging_enabled === false) {
                        host = $('#conversation-list') || $('#chat-messages');
                        if (host)
                            FXStates.render(host, 'unavailable', { title: 'Messaging is temporarily disabled', message: 'Frnxup administrators have temporarily turned off messaging.' });
                        return [2 /*return*/];
                    }
                    if (!$('#conversation-list')) return [3 /*break*/, 5];
                    if (showArchivedConversations) {
                        title = document.querySelector('.messages-titlebar h1');
                        if (title)
                            title.textContent = 'Archived messages';
                        newChatButton = $('#new-chat');
                        if (newChatButton)
                            newChatButton.hidden = true;
                        archiveLink = $('#messages-archive-link');
                        if (archiveLink)
                            archiveLink.hidden = true;
                        inboxLink = $('#messages-inbox-link');
                        if (inboxLink)
                            inboxLink.hidden = false;
                        requestLink = document.querySelector('.fx-message-requests-link');
                        if (requestLink)
                            requestLink.hidden = true;
                        roomLink = document.querySelector('.fx-message-requests-link + .room-chat-link');
                        if (roomLink)
                            roomLink.hidden = true;
                    }
                    return [4 /*yield*/, loadConversations()];
                case 4:
                    _z.sent();
                    $('#new-chat').addEventListener('click', function () {
                        $('#chat-modal').classList.add('open');
                        setChatKind('dm');
                        $('#chat-friend-search').focus();
                    });
                    $('#close-chat-modal').addEventListener('click', function () { return $('#chat-modal').classList.remove('open'); });
                    $('#chat-modal').addEventListener('click', function (event) { if (event.target.id === 'chat-modal')
                        $('#chat-modal').classList.remove('open'); });
                    FX.qsa('[data-chat-kind]').forEach(function (button) { if (button.dataset.chatKind === 'room' && FX.settings.rooms_enabled === false) {
                        button.disabled = true;
                        button.title = 'Room Chat is temporarily unavailable.';
                    } button.addEventListener('click', function () { if (!button.disabled)
                        setChatKind(button.dataset.chatKind); }); });
                    $('#chat-friend-search').addEventListener('input', searchFriends);
                    $('#chat-friend-results').addEventListener('click', function (event) {
                        var _a;
                        if (event.target.closest('[data-load-more-friends]')) {
                            searchFriends(false);
                            return;
                        }
                        var button = event.target.closest('[data-person]');
                        if (!button)
                            return;
                        var id = button.dataset.person;
                        var name = ((_a = button.querySelector('.grow b')) === null || _a === void 0 ? void 0 : _a.textContent) || 'Friend';
                        if (selectedFriends.includes(id))
                            selectedFriends = selectedFriends.filter(function (value) { return value !== id; });
                        else if (chatKind === 'dm')
                            selectedFriends = [id];
                        else if (selectedFriends.length < 1999)
                            selectedFriends.push(id);
                        else
                            FX.toast('A Room can contain at most 2,000 members, including its creator.');
                        selectedNames.set(id, name);
                        renderSelected();
                        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(function (row) {
                            var selected = selectedFriends.includes(row.dataset.person);
                            row.classList.toggle('picked', selected);
                            row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
                        });
                    });
                    $('#selected-friends').addEventListener('click', function (event) {
                        var button = event.target.closest('[data-unselect-person]');
                        if (!button)
                            return;
                        selectedFriends = selectedFriends.filter(function (id) { return id !== button.dataset.unselectPerson; });
                        renderSelected();
                        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(function (row) {
                            var selected = selectedFriends.includes(row.dataset.person);
                            row.classList.toggle('picked', selected);
                            row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
                        });
                    });
                    $('#start-dm').addEventListener('click', function () { return createChat('dm'); });
                    $('#start-group').addEventListener('click', function () { return createChat('room'); });
                    (_a = $('#open-room-chat-create')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { $('#chat-modal').classList.add('open'); setChatKind('room'); $('#chat-friend-search').focus(); });
                    $('#toggle-chat-search').addEventListener('click', function () {
                        var wrap = $('#chat-search-wrap');
                        wrap.hidden = !wrap.hidden;
                        if (!wrap.hidden)
                            $('#chat-search').focus();
                        else
                            $('#chat-search').value = '';
                        document.querySelectorAll('[data-conversation-row]').forEach(function (row) { return row.hidden = false; });
                    });
                    $('#chat-search').addEventListener('input', function (event) {
                        var q = event.target.value.toLowerCase();
                        document.querySelectorAll('[data-conversation-row]').forEach(function (row) { return row.hidden = !row.textContent.toLowerCase().includes(q); });
                    });
                    $('#conversation-list').addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var restore, error, error_23, add, dismiss, card;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    restore = event.target.closest('[data-restore-conversation]');
                                    if (!restore) return [3 /*break*/, 6];
                                    restore.disabled = true;
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 4, , 5]);
                                    return [4 /*yield*/, FX.client.from('conversation_members').update({ archived_at: null }).eq('conversation_id', restore.dataset.restoreConversation).eq('user_id', FX.user.id)];
                                case 2:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Conversation restored to your inbox.');
                                    return [4 /*yield*/, loadConversations()];
                                case 3:
                                    _a.sent();
                                    return [3 /*break*/, 5];
                                case 4:
                                    error_23 = _a.sent();
                                    restore.disabled = false;
                                    FX.toast(error_23.message || 'Could not restore this conversation.');
                                    return [3 /*break*/, 5];
                                case 5: return [2 /*return*/];
                                case 6:
                                    add = event.target.closest('[data-add-person]');
                                    if (!add) return [3 /*break*/, 8];
                                    event.preventDefault();
                                    return [4 /*yield*/, addFriend(add.dataset.addPerson, add)];
                                case 7:
                                    _a.sent();
                                    return [2 /*return*/];
                                case 8:
                                    dismiss = event.target.closest('[data-dismiss-suggestion]');
                                    if (dismiss) {
                                        card = dismiss.closest('.suggestion-card');
                                        card === null || card === void 0 ? void 0 : card.remove();
                                        return [2 /*return*/];
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    return [2 /*return*/];
                case 5:
                    if (!$('#chat-messages')) return [3 /*break*/, 7];
                    updateChatViewportHeight = function () {
                        var _a;
                        var height = ((_a = window.visualViewport) === null || _a === void 0 ? void 0 : _a.height) || window.innerHeight;
                        document.documentElement.style.setProperty('--fx-chat-viewport-height', "".concat(Math.round(height), "px"));
                    };
                    updateChatViewportHeight();
                    window.addEventListener('resize', updateChatViewportHeight, { passive: true });
                    (_b = window.visualViewport) === null || _b === void 0 ? void 0 : _b.addEventListener('resize', updateChatViewportHeight, { passive: true });
                    if (!cid)
                        return [2 /*return*/, FX.toast('Conversation not specified.')];
                    return [4 /*yield*/, loadChat()];
                case 6:
                    _z.sent();
                    document.addEventListener('visibilitychange', function () {
                        if (document.visibilityState === 'visible')
                            loadMessages();
                    });
                    listenForIncomingCalls();
                    $('#send-message').addEventListener('click', function () { return sendMessage(); });
                    messageFile_1 = $('#message-file');
                    attachmentPreview = $('#message-attachment-preview');
                    attachActions_1 = {
                        all: 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
                        image: 'image/*', camera: 'image/*',
                        document: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
                        gif: 'image/gif,.gif'
                    };
                    composeBox_1 = $('.fx-chat-compose-box');
                    toolsToggle_1 = $('#chat-tools-toggle');
                    composeTools_1 = $('#fx-chat-tools');
                    setComposerToolsOpen_1 = function (open) {
                        composeBox_1 === null || composeBox_1 === void 0 ? void 0 : composeBox_1.classList.toggle('is-tools-open', open);
                        toolsToggle_1 === null || toolsToggle_1 === void 0 ? void 0 : toolsToggle_1.setAttribute('aria-expanded', String(open));
                        toolsToggle_1 === null || toolsToggle_1 === void 0 ? void 0 : toolsToggle_1.setAttribute('aria-label', open ? 'Hide attachments and recording options' : 'Show attachments and recording options');
                        if (composeTools_1)
                            composeTools_1.setAttribute('aria-hidden', String(!open));
                    };
                    toolsToggle_1 === null || toolsToggle_1 === void 0 ? void 0 : toolsToggle_1.addEventListener('click', function () { return setComposerToolsOpen_1(!(composeBox_1 === null || composeBox_1 === void 0 ? void 0 : composeBox_1.classList.contains('is-tools-open'))); });
                    document.addEventListener('click', function (event) {
                        if (composeBox_1 && !composeBox_1.contains(event.target))
                            setComposerToolsOpen_1(false);
                    });
                    (_c = $('.fx-chat-compose-tools')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function (event) {
                        var action = event.target.closest('[data-chat-attach]');
                        if (!action)
                            return;
                        setComposerToolsOpen_1(false);
                        var kind = action.dataset.chatAttach;
                        if (!messageFile_1)
                            return;
                        messageFile_1.accept = attachActions_1[kind] || attachActions_1.all;
                        if (kind === 'camera')
                            messageFile_1.setAttribute('capture', 'environment');
                        else
                            messageFile_1.removeAttribute('capture');
                        messageFile_1.value = '';
                        clearAttachmentPreview();
                        messageFile_1.click();
                    });
                    messageFile_1 === null || messageFile_1 === void 0 ? void 0 : messageFile_1.addEventListener('change', function () {
                        var _a;
                        var file = (_a = messageFile_1.files) === null || _a === void 0 ? void 0 : _a[0];
                        if (!file) {
                            clearAttachmentPreview();
                            return;
                        }
                        updateAttachmentPreview(file);
                    });
                    (_d = $('#clear-message-attachment')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function () {
                        if (messageFile_1)
                            messageFile_1.value = '';
                        clearAttachmentPreview();
                    });
                    $('#message-input').addEventListener('input', function () {
                        var input = $('#message-input');
                        input.style.height = 'auto';
                        input.style.height = "".concat(Math.min(input.scrollHeight, 120), "px");
                        mentionActiveIndex = 0;
                        refreshMentionSuggestions();
                        scheduleDraftLinkPreviewUpdate();
                    });
                    $('#message-input').addEventListener('click', refreshMentionSuggestions);
                    $('#message-input').addEventListener('keyup', function (event) {
                        if (!['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(event.key))
                            refreshMentionSuggestions();
                    });
                    (_e = $('#fx-chat-mention-menu')) === null || _e === void 0 ? void 0 : _e.addEventListener('mousedown', function (event) {
                        if (event.target.closest('[data-mention-user]'))
                            event.preventDefault();
                    });
                    (_f = $('#fx-chat-mention-menu')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function (event) {
                        var option = event.target.closest('[data-mention-user]');
                        if (option)
                            chooseMention(option.dataset.mentionUser);
                    });
                    (_g = $('#fx-chat-draft-link-previews')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', function (event) {
                        if (!event.target.closest('[data-dismiss-draft-previews]'))
                            return;
                        event.preventDefault();
                        draftPreviewsHidden = true;
                        var host = $('#fx-chat-draft-link-previews');
                        if (host) {
                            host.hidden = true;
                            host.innerHTML = '';
                        }
                    });
                    (_h = $('#chat-voice-call')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', function () { return startCall('voice'); });
                    (_j = $('#chat-video-call')) === null || _j === void 0 ? void 0 : _j.addEventListener('click', function () { return startCall('video'); });
                    (_k = callElement('fx-call-accept')) === null || _k === void 0 ? void 0 : _k.addEventListener('click', acceptIncomingCall);
                    (_l = callElement('fx-call-reject')) === null || _l === void 0 ? void 0 : _l.addEventListener('click', rejectIncomingCall);
                    (_m = callElement('fx-call-end')) === null || _m === void 0 ? void 0 : _m.addEventListener('click', endActiveCall);
                    (_o = callElement('fx-call-mute')) === null || _o === void 0 ? void 0 : _o.addEventListener('click', toggleCallMute);
                    (_p = callElement('fx-call-camera')) === null || _p === void 0 ? void 0 : _p.addEventListener('click', toggleCallCamera);
                    (_q = callElement('fx-call-speaker')) === null || _q === void 0 ? void 0 : _q.addEventListener('click', toggleCallSpeaker);
                    (_r = callElement('fx-call-switch-camera')) === null || _r === void 0 ? void 0 : _r.addEventListener('click', switchCallCamera);
                    (_s = callElement('fx-call-back')) === null || _s === void 0 ? void 0 : _s.addEventListener('click', function () { if (activeCall)
                        minimizeCallWindow();
                    else if (incomingCall)
                        rejectIncomingCall(); });
                    (_t = callElement('fx-call-return')) === null || _t === void 0 ? void 0 : _t.addEventListener('click', restoreCallWindow);
                    document.addEventListener('pointerdown', unlockCallAudio, { once: true, passive: true });
                    document.addEventListener('keydown', unlockCallAudio, { once: true });
                    (_u = $('#chat-settings-trigger')) === null || _u === void 0 ? void 0 : _u.addEventListener('click', function () {
                        if (isRoomChat) {
                            window.location.href = "/Messages/room-settings.html?id=".concat(encodeURIComponent(cid));
                            return;
                        }
                        var menu = $('#chat-settings-menu');
                        var trigger = $('#chat-settings-trigger');
                        if (!menu || !trigger)
                            return;
                        menu.hidden = !menu.hidden;
                        trigger.setAttribute('aria-expanded', String(!menu.hidden));
                    });
                    (_v = $('#chat-settings-menu')) === null || _v === void 0 ? void 0 : _v.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var action, menu, _a, membership, lookupError, restoring, error, error_24, messages, firstReport;
                        var _b;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0:
                                    action = event.target.closest('[data-chat-action]');
                                    if (!action)
                                        return [2 /*return*/];
                                    menu = $('#chat-settings-menu');
                                    if (menu)
                                        menu.hidden = true;
                                    (_b = $('#chat-settings-trigger')) === null || _b === void 0 ? void 0 : _b.setAttribute('aria-expanded', 'false');
                                    if (!(action.dataset.chatAction === 'archive')) return [3 /*break*/, 6];
                                    action.disabled = true;
                                    _c.label = 1;
                                case 1:
                                    _c.trys.push([1, 4, , 5]);
                                    return [4 /*yield*/, FX.client.from('conversation_members').select('archived_at').eq('conversation_id', cid).eq('user_id', FX.user.id).maybeSingle()];
                                case 2:
                                    _a = _c.sent(), membership = _a.data, lookupError = _a.error;
                                    if (lookupError)
                                        throw lookupError;
                                    restoring = !!(membership === null || membership === void 0 ? void 0 : membership.archived_at);
                                    return [4 /*yield*/, FX.client.from('conversation_members').update({ archived_at: restoring ? null : new Date().toISOString() }).eq('conversation_id', cid).eq('user_id', FX.user.id)];
                                case 3:
                                    error = (_c.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast(restoring ? 'Conversation restored to your inbox.' : 'Conversation moved to Archive.');
                                    location.href = restoring ? '/Messages/index.html' : '/Messages/index.html?view=archive';
                                    return [3 /*break*/, 5];
                                case 4:
                                    error_24 = _c.sent();
                                    action.disabled = false;
                                    FX.toast(error_24.message || 'Could not update the conversation archive.');
                                    return [3 /*break*/, 5];
                                case 5: return [2 /*return*/];
                                case 6:
                                    if (action.dataset.chatAction === 'report') {
                                        messages = $('#chat-messages');
                                        messages === null || messages === void 0 ? void 0 : messages.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        firstReport = messages === null || messages === void 0 ? void 0 : messages.querySelector('[data-report-message]');
                                        firstReport === null || firstReport === void 0 ? void 0 : firstReport.focus();
                                        FX.toast(firstReport ? 'Choose Report beside the message you want Frnxup to review.' : 'There are no messages from the other participant to report.');
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    document.addEventListener('click', function (event) {
                        if (event.target.closest('#chat-settings-trigger') || event.target.closest('#chat-settings-menu'))
                            return;
                        $('#chat-settings-menu').hidden = true;
                        $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
                    });
                    document.addEventListener('keydown', function (event) {
                        if (event.key === 'Escape') {
                            $('#chat-settings-menu').hidden = true;
                            $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
                        }
                    });
                    (_w = $('#group-open-comments')) === null || _w === void 0 ? void 0 : _w.addEventListener('click', function () {
                        if (!isGroupChat)
                            return;
                        if (!window.FrnxupComments)
                            return FX.toast('Comments are unavailable. Refresh and try again.');
                        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Room discussion' });
                    });
                    (_x = $('#group-add-member')) === null || _x === void 0 ? void 0 : _x.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var username, _a, profile, profileError, error, error_25;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, window.FrnxupPrompts.prompt('Enter the exact username of your Frnxup friend to add')];
                                case 1:
                                    username = _b.sent();
                                    if (!username)
                                        return [2 /*return*/];
                                    _b.label = 2;
                                case 2:
                                    _b.trys.push([2, 5, , 6]);
                                    return [4 /*yield*/, FX.client.from('profiles').select('id').ilike('username', username.replace(/^@/, '')).maybeSingle()];
                                case 3:
                                    _a = _b.sent(), profile = _a.data, profileError = _a.error;
                                    if (profileError || !profile)
                                        throw new Error('Friend not found or profile is not visible.');
                                    return [4 /*yield*/, FX.client.rpc(isRoomChat ? 'frnxup_message_room_manage_member' : 'manage_group_member', { p_conversation_id: cid, p_user_id: profile.id, p_action: 'add' })];
                                case 4:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Friend added to the Room.');
                                    loadChat();
                                    return [3 /*break*/, 6];
                                case 5:
                                    error_25 = _b.sent();
                                    FX.toast(error_25.message);
                                    return [3 /*break*/, 6];
                                case 6: return [2 /*return*/];
                            }
                        });
                    }); });
                    (_y = $('#group-members')) === null || _y === void 0 ? void 0 : _y.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, _a, error;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    button = event.target.closest('[data-group-remove]');
                                    _a = !button;
                                    if (_a) return [3 /*break*/, 2];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Remove this member from the group?')];
                                case 1:
                                    _a = !(_b.sent());
                                    _b.label = 2;
                                case 2:
                                    if (_a)
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: button.dataset.groupRemove, p_action: 'remove' })];
                                case 3:
                                    error = (_b.sent()).error;
                                    if (error)
                                        FX.toast(error.message);
                                    else {
                                        FX.toast('Room member removed.');
                                        loadChat();
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    setupMessageGestures($('#chat-messages'));
                    recorder_1 = null;
                    voiceChunks_1 = [];
                    voiceStream_1 = null;
                    voiceDraftFile_1 = null;
                    voiceDraftUrl_1 = null;
                    voiceRecordingTimer_1 = null;
                    voiceRecordingStartedAt_1 = 0;
                    voiceRecordingPausedAt_1 = 0;
                    voicePausedTotal_1 = 0;
                    voiceDraftElapsedMs_1 = 0;
                    voiceDiscardOnStop_1 = false;
                    voiceButton_1 = $('#record-voice');
                    voiceDraftPanel_1 = $('#fx-chat-voice-draft');
                    voiceRecordingPanel_1 = $('#fx-chat-voice-recording');
                    voicePreviewPanel_1 = $('#fx-chat-voice-preview');
                    voiceDraftAudio_1 = $('#fx-chat-voice-draft-audio');
                    voicePauseButton_1 = $('#fx-chat-voice-pause');
                    voiceStopButton = $('#fx-chat-voice-stop');
                    voicePlayButton_1 = $('#fx-chat-voice-play');
                    voiceDeleteButton = $('#fx-chat-voice-delete');
                    voiceSendButton_1 = $('#fx-chat-voice-send');
                    voiceRecordingTime_1 = $('#fx-chat-voice-recording-time');
                    voiceDraftDuration_1 = $('#fx-chat-voice-duration');
                    voiceButton_1 === null || voiceButton_1 === void 0 ? void 0 : voiceButton_1.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var error_26;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 2, , 3]);
                                    if (recorder_1 && recorder_1.state !== 'inactive') {
                                        finishVoiceRecording(false);
                                        return [2 /*return*/];
                                    }
                                    return [4 /*yield*/, startVoiceRecording()];
                                case 1:
                                    _a.sent();
                                    return [3 /*break*/, 3];
                                case 2:
                                    error_26 = _a.sent();
                                    releaseVoiceStream();
                                    resetVoiceRecordButton();
                                    FX.toast(error_26 && error_26.message ? error_26.message : 'Microphone permission is unavailable on this device or browser.');
                                    return [3 /*break*/, 3];
                                case 3: return [2 /*return*/];
                            }
                        });
                    }); });
                    voicePauseButton_1 === null || voicePauseButton_1 === void 0 ? void 0 : voicePauseButton_1.addEventListener('click', function () {
                        if (!recorder_1)
                            return;
                        try {
                            if (recorder_1.state === 'recording') {
                                recorder_1.pause();
                                voiceRecordingPausedAt_1 = Date.now();
                                stopVoiceTimer();
                                voicePauseButton_1.textContent = 'Resume';
                                voicePauseButton_1.setAttribute('aria-label', 'Resume recording');
                                voiceRecordingPanel_1 === null || voiceRecordingPanel_1 === void 0 ? void 0 : voiceRecordingPanel_1.classList.add('is-paused');
                            }
                            else if (recorder_1.state === 'paused') {
                                voicePausedTotal_1 += Date.now() - voiceRecordingPausedAt_1;
                                voiceRecordingPausedAt_1 = 0;
                                recorder_1.resume();
                                voicePauseButton_1.textContent = 'Pause';
                                voicePauseButton_1.setAttribute('aria-label', 'Pause recording');
                                voiceRecordingPanel_1 === null || voiceRecordingPanel_1 === void 0 ? void 0 : voiceRecordingPanel_1.classList.remove('is-paused');
                                voiceRecordingTimer_1 = setInterval(updateRecordingClock, 250);
                            }
                        }
                        catch (_) {
                            FX.toast('The recording could not be paused on this browser.');
                        }
                    });
                    voiceStopButton === null || voiceStopButton === void 0 ? void 0 : voiceStopButton.addEventListener('click', function () { return finishVoiceRecording(false); });
                    voiceDeleteButton === null || voiceDeleteButton === void 0 ? void 0 : voiceDeleteButton.addEventListener('click', function () {
                        if (voiceDraftAudio_1)
                            voiceDraftAudio_1.pause();
                        clearVoiceDraft();
                        FX.toast('Voice recording discarded.');
                    });
                    voicePlayButton_1 === null || voicePlayButton_1 === void 0 ? void 0 : voicePlayButton_1.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var _13;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!voiceDraftAudio_1 || !voiceDraftUrl_1)
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 5, , 6]);
                                    if (!voiceDraftAudio_1.paused) return [3 /*break*/, 3];
                                    return [4 /*yield*/, voiceDraftAudio_1.play()];
                                case 2:
                                    _a.sent();
                                    return [3 /*break*/, 4];
                                case 3:
                                    voiceDraftAudio_1.pause();
                                    _a.label = 4;
                                case 4: return [3 /*break*/, 6];
                                case 5:
                                    _13 = _a.sent();
                                    FX.toast('This recording could not be previewed.');
                                    return [3 /*break*/, 6];
                                case 6: return [2 /*return*/];
                            }
                        });
                    }); });
                    voiceDraftAudio_1 === null || voiceDraftAudio_1 === void 0 ? void 0 : voiceDraftAudio_1.addEventListener('play', function () {
                        if (voicePlayButton_1) {
                            voicePlayButton_1.textContent = 'Ⅱ';
                            voicePlayButton_1.setAttribute('aria-label', 'Pause voice recording');
                        }
                    });
                    voiceDraftAudio_1 === null || voiceDraftAudio_1 === void 0 ? void 0 : voiceDraftAudio_1.addEventListener('pause', function () {
                        if (voicePlayButton_1) {
                            voicePlayButton_1.textContent = '▶';
                            voicePlayButton_1.setAttribute('aria-label', 'Play voice recording');
                        }
                    });
                    voiceDraftAudio_1 === null || voiceDraftAudio_1 === void 0 ? void 0 : voiceDraftAudio_1.addEventListener('ended', function () {
                        if (voicePlayButton_1) {
                            voicePlayButton_1.textContent = '▶';
                            voicePlayButton_1.setAttribute('aria-label', 'Play voice recording');
                        }
                    });
                    voiceSendButton_1 === null || voiceSendButton_1 === void 0 ? void 0 : voiceSendButton_1.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var sent;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!voiceDraftFile_1 || !voiceSendButton_1)
                                        return [2 /*return*/];
                                    voiceSendButton_1.disabled = true;
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, , 3, 4]);
                                    if (voiceDraftAudio_1)
                                        voiceDraftAudio_1.pause();
                                    return [4 /*yield*/, sendMessage(voiceDraftFile_1)];
                                case 2:
                                    sent = _a.sent();
                                    if (sent)
                                        clearVoiceDraft();
                                    return [3 /*break*/, 4];
                                case 3:
                                    voiceSendButton_1.disabled = false;
                                    return [7 /*endfinally*/];
                                case 4: return [2 /*return*/];
                            }
                        });
                    }); });
                    window.addEventListener('pagehide', function () {
                        stopVoiceTimer();
                        if (recorder_1) {
                            recorder_1.__frnxupDiscard = true;
                            voiceDiscardOnStop_1 = true;
                            if (recorder_1.state !== 'inactive') {
                                try {
                                    recorder_1.stop();
                                }
                                catch (_) { }
                            }
                        }
                        releaseVoiceStream();
                    });
                    $('#message-input').addEventListener('keydown', function (event) {
                        var _a;
                        var menu = $('#fx-chat-mention-menu');
                        var options = menu && !menu.hidden ? Array.from(menu.querySelectorAll('[data-mention-user]')) : [];
                        if (options.length && event.key === 'ArrowDown') {
                            event.preventDefault();
                            mentionActiveIndex = (mentionActiveIndex + 1) % options.length;
                            options.forEach(function (option, index) { option.classList.toggle('is-active', index === mentionActiveIndex); option.setAttribute('aria-selected', String(index === mentionActiveIndex)); });
                            return;
                        }
                        if (options.length && event.key === 'ArrowUp') {
                            event.preventDefault();
                            mentionActiveIndex = (mentionActiveIndex - 1 + options.length) % options.length;
                            options.forEach(function (option, index) { option.classList.toggle('is-active', index === mentionActiveIndex); option.setAttribute('aria-selected', String(index === mentionActiveIndex)); });
                            return;
                        }
                        if (options.length && event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            chooseMention(((_a = options[mentionActiveIndex]) === null || _a === void 0 ? void 0 : _a.dataset.mentionUser) || options[0].dataset.mentionUser);
                            return;
                        }
                        if (event.key === 'Escape' && menu && !menu.hidden) {
                            menu.hidden = true;
                            activeMentionRange = null;
                            event.preventDefault();
                            return;
                        }
                        if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            sendMessage();
                        }
                    });
                    _z.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    }); });
})();
