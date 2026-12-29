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
    var $ = FX.qs;
    var cid = new URLSearchParams(location.search).get('id');
    var showArchivedConversations = new URLSearchParams(location.search).get('view') === 'archive';
    var selectedFriends = [];
    var selectedNames = new Map();
    var chatKind = 'dm';
    var replyTo = null;
    var realtimeChannel = null;
    var isGroupChat = false;
    var avatar = function (name, url, extra) {
        if (extra === void 0) { extra = ''; }
        return url
            ? "<div class=\"avatar ".concat(extra, "\"><img src=\"").concat(FX.esc(url), "\" alt=\"\"></div>")
            : "<div class=\"avatar ".concat(extra, "\">").concat(FX.esc((name || 'F').trim().slice(0, 2).toUpperCase()), "</div>");
    };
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
            host.innerHTML = "<small class=\"muted\">".concat(chatKind === 'dm' ? 'Select one friend to start a private conversation.' : 'Select friends to add to your private group.', "</small>");
    }
    function renderFriendRows(rows) {
        var host = $('#chat-friend-results');
        host.innerHTML = rows.map(function (person) {
            var name = person.display_name || person.username || 'Frnxup member';
            var picked = selectedFriends.includes(person.id);
            return "<button type=\"button\" class=\"chat-friend-row ".concat(picked ? 'picked' : '', "\" data-person=\"").concat(person.id, "\">\n        ").concat(avatar(name, person.avatar_url, 'sm'), "\n        <span class=\"grow\"><b>").concat(FX.esc(name), "</b><small>@").concat(FX.esc(person.username || 'member'), "</small></span>\n        <span class=\"friend-select-mark\">").concat(picked ? '✓' : '+', "</span>\n      </button>");
        }).join('');
        if (!rows.length)
            FXStates.empty(host, { title: 'No matching friends found', message: 'Try a different name or invite someone to Frnxup.' });
        else
            FXStates.loaded(host);
    }
    function searchFriends() {
        return __awaiter(this, void 0, void 0, function () {
            var host, q, ids, query, _a, data, error, rows, error_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-friend-results');
                        q = $('#chat-friend-search').value.trim().replace(/[(),]/g, ' ');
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
                        query = FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name').limit(50);
                        if (q)
                            query = query.or("username.ilike.%".concat(q, "%,display_name.ilike.%").concat(q, "%"));
                        return [4 /*yield*/, query];
                    case 3:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, Promise.all((data || []).map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!person.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(person.avatar_path)];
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
                        rows.forEach(function (person) { return selectedNames.set(person.id, person.display_name || person.username); });
                        renderSelected();
                        renderFriendRows(rows);
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _b.sent();
                        FXStates.fail(host, error_1, { retry: searchFriends });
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
        $('#group-name-wrap').hidden = kind !== 'group';
        $('#start-dm').hidden = kind !== 'dm';
        $('#start-group').hidden = kind !== 'group';
        $('#group-name').value = '';
        renderSelected();
        searchFriends();
    }
    function createChat(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var title, _a, data, error, error_2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (kind === 'dm' && selectedFriends.length !== 1) {
                            FX.toast('Choose exactly one friend for a private conversation.');
                            return [2 /*return*/];
                        }
                        if (kind === 'group' && selectedFriends.length < 1) {
                            FX.toast('Choose at least one friend for the group.');
                            return [2 /*return*/];
                        }
                        title = kind === 'group' ? $('#group-name').value.trim() : null;
                        if (kind === 'group' && !title) {
                            FX.toast('Give your group a name.');
                            $('#group-name').focus();
                            return [2 /*return*/];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('create_conversation', {
                                p_kind: kind,
                                p_title: title,
                                p_member_ids: selectedFriends
                            })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        location.href = "chat.html?id=".concat(encodeURIComponent(data));
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _b.sent();
                        FX.toast(error_2.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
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
            var host, _a, data, error, byId, rows, ids, latest, _b, messages, messagesError, suggestionMarkup, _c, rendered;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('#conversation-list');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
                        return [4 /*yield*/, FX.client.from('conversation_members')
                                .select('conversation_id,joined_at,archived_at,conversations(id,kind,title,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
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
                        rows = __spreadArray([], __read(byId.values()), false).filter(function (row) { return row.kind !== 'group' || FX.settings.groups_enabled !== false; }).sort(function (a, b) { return new Date(b.last_message_at) - new Date(a.last_message_at); });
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
                        return [4 /*yield*/, Promise.all(rows.map(function (conversation) { return __awaiter(_this, void 0, void 0, function () {
                                var peers, name, first, avatarUrl, _a, message, preview, stamp, groupCount, link;
                                var _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            peers = (conversation.conversation_members || []).filter(function (member) { return member.user_id !== FX.user.id; });
                                            name = conversation.title || peers.map(function (member) { var _a, _b; return ((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username); }).join(', ') || 'Private conversation';
                                            first = (_b = peers[0]) === null || _b === void 0 ? void 0 : _b.profiles;
                                            if (!(conversation.kind === 'dm' && (first === null || first === void 0 ? void 0 : first.avatar_path))) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(first.avatar_path)];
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
                                            link = "<a class=\"message-row\" data-conversation-row href=\"chat.html?id=".concat(encodeURIComponent(conversation.id), "\">\n        ").concat(avatar(conversation.kind === 'group' ? 'G' : name, avatarUrl, 'message-avatar'), "\n        <span class=\"message-row-copy\"><b>").concat(FX.esc(name), "</b><small>").concat(conversation.kind === 'group' ? "Group chat \u00B7 ".concat(groupCount, " members") : 'One-to-one message', "</small><span>").concat(FX.esc(preview), "</span></span>\n        <time>").concat(FX.esc(FX.relative(stamp)), "</time>\n      </a>");
                                            return [2 /*return*/, showArchivedConversations
                                                    ? "<div class=\"fx-archived-conversation-row\">".concat(link, "<button type=\"button\" class=\"fx-restore-conversation\" data-restore-conversation=\"").concat(conversation.id, "\">Restore</button></div>")
                                                    : link];
                                    }
                                });
                            }); }))];
                    case 7:
                        rendered = _d.sent();
                        if (rendered.length) {
                            host.innerHTML = showArchivedConversations ? rendered.join('') : rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join('');
                            FXStates.loaded(host);
                        }
                        else {
                            FXStates.empty(host, showArchivedConversations
                                ? { title: 'No archived messages', message: 'Conversations you archive will appear here. You can restore them at any time.' }
                                : { title: 'No conversations yet', message: 'Start a private message with a friend or create a group chat.' });
                        }
                        setupSuggestionCarousel(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function addFriend(id, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_3;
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
                        error_3 = _a.sent();
                        button.disabled = false;
                        FX.toast(error_3.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadChat() {
        return __awaiter(this, void 0, void 0, function () {
            var chatHost, _a, conversation, error, members, peers, names, chatCard, primaryPeer, peerProfile, chatAvatar, peerAvatarUrl, _b, viewProfile, myMembership, archiveAction, manager;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        chatHost = $('#chat-messages');
                        if ((chatHost === null || chatHost === void 0 ? void 0 : chatHost.dataset.fxHasContent) !== 'true')
                            FXStates.loading(chatHost, { title: 'Opening conversation', message: 'Checking this conversation and its members.' });
                        return [4 /*yield*/, FX.client.from('conversations')
                                .select('id,kind,title,created_by,conversation_members(user_id,role,archived_at,profiles(username,display_name,avatar_path))')
                                .eq('id', cid).single()];
                    case 1:
                        _a = _c.sent(), conversation = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail($('#chat-messages'), error, { retry: loadChat });
                            return [2 /*return*/];
                        }
                        if (conversation.kind === 'group' && FX.settings.groups_enabled === false) {
                            FXStates.render($('#chat-messages'), 'unavailable', { title: 'Group chats are temporarily disabled', message: 'Frnxup administrators have temporarily turned off group conversations.' });
                            $('#message-input').disabled = true;
                            $('#send-message').disabled = true;
                            $('#group-tools').hidden = true;
                            return [2 /*return*/];
                        }
                        members = conversation.conversation_members || [];
                        isGroupChat = conversation.kind === 'group';
                        peers = members.filter(function (member) { return member.user_id !== FX.user.id; });
                        names = peers.map(function (member) { var _a, _b; return ((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username); }).filter(Boolean);
                        $('#chat-title').textContent = conversation.title || names.join(', ') || 'Private chat';
                        $('#chat-subtitle').textContent = conversation.kind === 'group' ? "Group conversation \u00B7 ".concat(members.length, " members") : 'One-to-one conversation';
                        chatCard = $('#chat-card');
                        chatCard === null || chatCard === void 0 ? void 0 : chatCard.classList.toggle('is-group', conversation.kind === 'group');
                        chatCard === null || chatCard === void 0 ? void 0 : chatCard.classList.toggle('is-direct', conversation.kind !== 'group');
                        primaryPeer = peers[0];
                        peerProfile = primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.profiles;
                        chatAvatar = $('#chat-avatar');
                        if (!chatAvatar) return [3 /*break*/, 5];
                        if (!(peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.avatar_path)) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.mediaUrl(peerProfile.avatar_path)];
                    case 2:
                        _b = _c.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _b = '';
                        _c.label = 4;
                    case 4:
                        peerAvatarUrl = _b;
                        chatAvatar.src = peerAvatarUrl || '/Asset/frnxup-default-avatar.jpg';
                        chatAvatar.alt = "".concat((peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.display_name) || (peerProfile === null || peerProfile === void 0 ? void 0 : peerProfile.username) || 'Frnxup member', " profile picture");
                        chatAvatar.onerror = function () { chatAvatar.onerror = null; chatAvatar.src = '/Asset/frnxup-default-avatar.jpg'; };
                        _c.label = 5;
                    case 5:
                        viewProfile = $('#chat-view-profile');
                        if (viewProfile) {
                            viewProfile.hidden = !(primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id) || conversation.kind === 'group';
                            if (primaryPeer === null || primaryPeer === void 0 ? void 0 : primaryPeer.user_id)
                                viewProfile.href = "/Dashboard/profile.html?id=".concat(encodeURIComponent(primaryPeer.user_id));
                        }
                        $('#chat-call-actions').hidden = conversation.kind === 'group';
                        $('#chat-settings-context').textContent = conversation.kind === 'group' ? "Private group \u00B7 ".concat(members.length, " members") : 'Private one-to-one conversation';
                        myMembership = members.find(function (member) { return member.user_id === FX.user.id; });
                        archiveAction = $('#chat-archive-action');
                        if (archiveAction)
                            archiveAction.textContent = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.archived_at) ? 'Restore from archive' : 'Archive';
                        manager = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.role) === 'admin' || conversation.created_by === FX.user.id;
                        if (conversation.kind === 'group') {
                            $('#group-tools').hidden = false;
                            $('#group-add-member').hidden = !manager;
                            $('#group-open-comments').hidden = false;
                            $('#group-members').innerHTML = members.map(function (member) { var _a, _b; return "<span class=\"tag\">".concat(FX.esc(((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member')).concat(manager && member.user_id !== conversation.created_by ? " <button data-group-remove=\"".concat(member.user_id, "\" aria-label=\"Remove member\">\u00D7</button>") : '', "</span>"); }).join('');
                        }
                        else {
                            $('#group-tools').hidden = true;
                            $('#group-open-comments').hidden = true;
                        }
                        return [4 /*yield*/, loadMessages()];
                    case 6:
                        _c.sent();
                        if (!realtimeChannel) {
                            realtimeChannel = FX.client.channel("frnxup-chat-".concat(cid)).on('postgres_changes', {
                                event: 'INSERT', schema: 'public', table: 'messages', filter: "conversation_id=eq.".concat(cid)
                            }, function () { return loadMessages(); }).subscribe();
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderMessageBody(value) {
        var safeText = FX.esc(String(value || ''));
        return safeText.replace(/(\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/g, function (link) { return "<a class=\"message-challenge-link\" href=\"".concat(link, "\">").concat(link, "</a>"); });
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
    function loadMessages() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, urls, messageMap, unread;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-messages');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
                        return [4 /*yield*/, FX.client.from('messages')
                                .select('id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,system_label,system_card,profiles!messages_sender_id_fkey(username,display_name),message_receipts(user_id,read_at)')
                                .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadMessages });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all((data || []).map(function (message) { return FX.mediaUrl(message.media_path); }))];
                    case 2:
                        urls = _b.sent();
                        messageMap = new Map((data || []).map(function (message) { return [message.id, message]; }));
                        if (!(data || []).length) {
                            FXStates.empty(host, { title: 'Start the conversation', message: 'There are no messages in this chat yet.' });
                            return [2 /*return*/];
                        }
                        host.innerHTML = (data || []).map(function (message, index) {
                            var _a, _b;
                            var own = message.sender_id === FX.user.id;
                            var text = message.deleted_at ? 'This message was deleted' : message.body;
                            var seen = (message.message_receipts || []).filter(function (receipt) { return receipt.read_at; }).length;
                            var reply = message.reply_to ? messageMap.get(message.reply_to) : null;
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
                            return "<article class=\"message-bubble ".concat(own ? 'mine' : '', " ").concat(rawCard ? 'fx-message-card-bubble' : '', "\" style=\"align-self:").concat(own ? 'flex-end' : 'flex-start', "\">\n        ").concat(!rawCard ? "<b class=\"message-author\">".concat(FX.esc(own ? 'You' : author), "</b>") : '', "\n        ").concat(reply ? "<small class=\"message-reply-preview\">\u21B3 ".concat(FX.esc(reply.body || 'Attachment'), "</small>") : '', "\n        ").concat(cardHtml || (text ? "<div class=\"message-body\">".concat(renderMessageBody(text), "</div>") : ''), "\n        ").concat(urls[index] ? (message.media_type === 'video' ? "<video src=\"".concat(FX.esc(urls[index]), "\" controls playsinline></video>") : message.media_type === 'audio' ? "<audio src=\"".concat(FX.esc(urls[index]), "\" controls></audio>") : message.media_type === 'document' ? "<a class=\"fx-chat-document\" href=\"".concat(FX.esc(urls[index]), "\" target=\"_blank\" rel=\"noopener\" download><span class=\"fx-chat-document-icon\" aria-hidden=\"true\">\u21A7</span><span><b>").concat(FX.esc(messageFileName(message.media_path)), "</b><small>Open document</small></span></a>") : "<img src=\"".concat(FX.esc(urls[index]), "\" alt=\"Message attachment\" loading=\"lazy\">")) : '', "\n        <small class=\"message-time\">").concat(FX.esc(FX.relative(message.created_at)), " ").concat(message.edited_at ? '· edited' : '', " ").concat(own && seen ? "\u00B7 Seen by ".concat(seen) : '', "</small>\n        ").concat(!message.deleted_at && !rawCard ? "<div class=\"msg-tools\"><button data-reply=\"".concat(message.id, "\" data-name=\"").concat(FX.esc(author), "\">Reply</button>").concat(own ? "<button data-edit=\"".concat(message.id, "\">Edit</button><button data-delete=\"").concat(message.id, "\">Delete</button>") : "<button data-report-message=\"".concat(message.id, "\">Report</button>"), "</div>") : '', "\n      </article>");
                        }).join('') || '<div class="empty">Start the conversation.</div>';
                        host.scrollTop = host.scrollHeight;
                        unread = (data || []).filter(function (message) { return message.sender_id !== FX.user.id && !(message.message_receipts || []).some(function (receipt) { return receipt.user_id === FX.user.id && receipt.read_at; }); });
                        if (!unread.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('message_receipts').upsert(unread.map(function (message) { return ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() }); }), { onConflict: 'message_id,user_id' })];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function messageMediaType(file) {
        var type = String((file === null || file === void 0 ? void 0 : file.type) || '').toLowerCase();
        var name = String((file === null || file === void 0 ? void 0 : file.name) || '').toLowerCase();
        if (type.startsWith('video/') || /\.(mp4|mov|webm|m4v|3gp)$/i.test(name))
            return 'video';
        if (type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(name))
            return 'audio';
        if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(name))
            return 'image';
        if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(name))
            return 'document';
        throw new Error('Choose an image, video, audio file, GIF or supported document.');
    }
    function sendMessage() {
        return __awaiter(this, arguments, void 0, function (overrideFile) {
            var input, fileInput, body, file, path, type, error, attachmentPreview, attachmentName, replyContext, error_4;
            var _a;
            if (overrideFile === void 0) { overrideFile = null; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        input = $('#message-input');
                        fileInput = $('#message-file');
                        if (!input) {
                            FX.toast('The message composer is unavailable. Refresh the conversation and try again.');
                            return [2 /*return*/];
                        }
                        body = input.value.trim();
                        file = overrideFile || ((_a = fileInput === null || fileInput === void 0 ? void 0 : fileInput.files) === null || _a === void 0 ? void 0 : _a[0]) || null;
                        if (!body && !file)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, , 7]);
                        path = null;
                        type = null;
                        if (!file) return [3 /*break*/, 3];
                        type = messageMediaType(file);
                        return [4 /*yield*/, FX.upload(file, 'messages')];
                    case 2:
                        path = _b.sent();
                        _b.label = 3;
                    case 3: return [4 /*yield*/, FX.client.from('messages').insert({
                            conversation_id: cid, sender_id: FX.user.id,
                            body: body,
                            media_path: path, media_type: type, reply_to: replyTo
                        })];
                    case 4:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        // The composer markup can differ between cached and current page versions.
                        // Sending must remain successful even when an optional preview element is absent.
                        input.value = '';
                        input.style.height = '';
                        if (fileInput)
                            fileInput.value = '';
                        attachmentPreview = $('#message-attachment-preview');
                        attachmentName = $('#message-attachment-name');
                        replyContext = $('#reply-context');
                        if (attachmentPreview)
                            attachmentPreview.hidden = true;
                        if (attachmentName)
                            attachmentName.textContent = '';
                        if (replyContext) {
                            replyContext.textContent = '';
                            replyContext.classList.remove('is-visible');
                        }
                        replyTo = null;
                        return [4 /*yield*/, loadMessages()];
                    case 5:
                        _b.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_4 = _b.sent();
                        FX.toast(error_4.message || 'Your message could not be sent. Please try again.');
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var initError_1, host, next, host, host, title, newChatButton, archiveLink, inboxLink, requestLink, roomLink, messageFile_1, attachmentPreview_1, attachmentName_1, attachActions_1, recorder_1, voiceChunks_1;
        var _a, _b, _c, _d, _e, _f, _g, _h;
        return __generator(this, function (_j) {
            switch (_j.label) {
                case 0:
                    _j.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _j.sent();
                    return [3 /*break*/, 3];
                case 2:
                    initError_1 = _j.sent();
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
                    _j.sent();
                    $('#new-chat').addEventListener('click', function () {
                        $('#chat-modal').classList.add('open');
                        setChatKind('dm');
                        $('#chat-friend-search').focus();
                    });
                    $('#close-chat-modal').addEventListener('click', function () { return $('#chat-modal').classList.remove('open'); });
                    $('#chat-modal').addEventListener('click', function (event) { if (event.target.id === 'chat-modal')
                        $('#chat-modal').classList.remove('open'); });
                    FX.qsa('[data-chat-kind]').forEach(function (button) { if (button.dataset.chatKind === 'group' && FX.settings.groups_enabled === false) {
                        button.disabled = true;
                        button.title = 'Group chats are temporarily disabled by administrators.';
                    } button.addEventListener('click', function () { if (!button.disabled)
                        setChatKind(button.dataset.chatKind); }); });
                    $('#chat-friend-search').addEventListener('input', searchFriends);
                    $('#chat-friend-results').addEventListener('click', function (event) {
                        var _a;
                        var button = event.target.closest('[data-person]');
                        if (!button)
                            return;
                        var id = button.dataset.person;
                        var name = ((_a = button.querySelector('.grow b')) === null || _a === void 0 ? void 0 : _a.textContent) || 'Friend';
                        if (selectedFriends.includes(id))
                            selectedFriends = selectedFriends.filter(function (value) { return value !== id; });
                        else if (chatKind === 'dm')
                            selectedFriends = [id];
                        else if (selectedFriends.length < 49)
                            selectedFriends.push(id);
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
                    $('#start-group').addEventListener('click', function () { return createChat('group'); });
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
                        var restore, error, error_5, add, dismiss, card;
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
                                    error_5 = _a.sent();
                                    restore.disabled = false;
                                    FX.toast(error_5.message || 'Could not restore this conversation.');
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
                    if (!cid)
                        return [2 /*return*/, FX.toast('Conversation not specified.')];
                    return [4 /*yield*/, loadChat()];
                case 6:
                    _j.sent();
                    $('#send-message').addEventListener('click', function () { return sendMessage(); });
                    messageFile_1 = $('#message-file');
                    attachmentPreview_1 = $('#message-attachment-preview');
                    attachmentName_1 = $('#message-attachment-name');
                    attachActions_1 = {
                        all: 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
                        image: 'image/*', camera: 'image/*',
                        document: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
                        gif: 'image/gif,.gif'
                    };
                    (_a = $('.fx-chat-compose-tools')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function (event) {
                        var action = event.target.closest('[data-chat-attach]');
                        if (!action)
                            return;
                        var kind = action.dataset.chatAttach;
                        if (!messageFile_1)
                            return;
                        messageFile_1.accept = attachActions_1[kind] || attachActions_1.all;
                        if (kind === 'camera')
                            messageFile_1.setAttribute('capture', 'environment');
                        else
                            messageFile_1.removeAttribute('capture');
                        messageFile_1.value = '';
                        messageFile_1.click();
                    });
                    messageFile_1 === null || messageFile_1 === void 0 ? void 0 : messageFile_1.addEventListener('change', function () {
                        var _a;
                        var file = (_a = messageFile_1.files) === null || _a === void 0 ? void 0 : _a[0];
                        if (!file) {
                            if (attachmentPreview_1)
                                attachmentPreview_1.hidden = true;
                            return;
                        }
                        if (attachmentName_1)
                            attachmentName_1.textContent = file.name || 'Selected attachment';
                        if (attachmentPreview_1)
                            attachmentPreview_1.hidden = false;
                    });
                    (_b = $('#clear-message-attachment')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () {
                        if (messageFile_1)
                            messageFile_1.value = '';
                        if (attachmentName_1)
                            attachmentName_1.textContent = '';
                        if (attachmentPreview_1)
                            attachmentPreview_1.hidden = true;
                    });
                    $('#message-input').addEventListener('input', function () {
                        var input = $('#message-input');
                        input.style.height = 'auto';
                        input.style.height = "".concat(Math.min(input.scrollHeight, 150), "px");
                    });
                    $('#chat-voice-call').addEventListener('click', function () { return FX.toast('Voice calling is not available in this Frnxup build yet.'); });
                    $('#chat-video-call').addEventListener('click', function () { return FX.toast('Video calling is not available in this Frnxup build yet.'); });
                    (_c = $('#chat-settings-trigger')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function () {
                        var menu = $('#chat-settings-menu');
                        var trigger = $('#chat-settings-trigger');
                        if (!menu || !trigger)
                            return;
                        menu.hidden = !menu.hidden;
                        trigger.setAttribute('aria-expanded', String(!menu.hidden));
                    });
                    (_d = $('#chat-settings-menu')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var action, menu, _a, membership, lookupError, restoring, error, error_6, messages, firstReport;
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
                                    error_6 = _c.sent();
                                    action.disabled = false;
                                    FX.toast(error_6.message || 'Could not update the conversation archive.');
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
                    (_e = $('#group-open-comments')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', function () {
                        if (!isGroupChat)
                            return;
                        if (!window.FrnxupComments)
                            return FX.toast('Comments are unavailable. Refresh and try again.');
                        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Group chat comments' });
                    });
                    (_f = $('#group-add-member')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var username, _a, profile, profileError, error, error_7;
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
                                    return [4 /*yield*/, FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: profile.id, p_action: 'add' })];
                                case 4:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Friend added to the group.');
                                    loadChat();
                                    return [3 /*break*/, 6];
                                case 5:
                                    error_7 = _b.sent();
                                    FX.toast(error_7.message);
                                    return [3 /*break*/, 6];
                                case 6: return [2 /*return*/];
                            }
                        });
                    }); });
                    (_g = $('#group-members')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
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
                                        FX.toast('Group member removed.');
                                        loadChat();
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#chat-messages').addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, replyContext_1, reason, error, next, error, error, error_8;
                        var _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    button = event.target.closest('button');
                                    if (!button)
                                        return [2 /*return*/];
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 11, , 12]);
                                    if (button.dataset.reply) {
                                        replyTo = button.dataset.reply;
                                        replyContext_1 = $('#reply-context');
                                        if (replyContext_1) {
                                            replyContext_1.textContent = "Replying to ".concat(button.dataset.name || 'member', " \u00B7 tap to cancel");
                                            replyContext_1.classList.add('is-visible');
                                            replyContext_1.onclick = function () { replyTo = null; replyContext_1.textContent = ''; replyContext_1.classList.remove('is-visible'); };
                                        }
                                        (_a = $('#message-input')) === null || _a === void 0 ? void 0 : _a.focus();
                                    }
                                    if (!button.dataset.reportMessage) return [3 /*break*/, 4];
                                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Tell Frnxup why you are reporting this message.')];
                                case 2:
                                    reason = _b.sent();
                                    if (!reason || reason.trim().length < 3)
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'message', target_id: button.dataset.reportMessage, reason: reason.trim() })];
                                case 3:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Message reported. Frnxup will review it.');
                                    _b.label = 4;
                                case 4:
                                    if (!button.dataset.edit) return [3 /*break*/, 7];
                                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Edit your message')];
                                case 5:
                                    next = _b.sent();
                                    if (next === null || !next.trim())
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('messages').update({ body: next.trim(), edited_at: new Date().toISOString() }).eq('id', button.dataset.edit).eq('sender_id', FX.user.id)];
                                case 6:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    loadMessages();
                                    _b.label = 7;
                                case 7:
                                    if (!button.dataset.delete) return [3 /*break*/, 10];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Delete this message?')];
                                case 8:
                                    if (!(_b.sent()))
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('messages').update({ body: 'Message deleted', deleted_at: new Date().toISOString() }).eq('id', button.dataset.delete).eq('sender_id', FX.user.id)];
                                case 9:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    loadMessages();
                                    _b.label = 10;
                                case 10: return [3 /*break*/, 12];
                                case 11:
                                    error_8 = _b.sent();
                                    FX.toast(error_8.message);
                                    return [3 /*break*/, 12];
                                case 12: return [2 /*return*/];
                            }
                        });
                    }); });
                    recorder_1 = null;
                    voiceChunks_1 = [];
                    (_h = $('#record-voice')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var voiceButton, stream_1, _1;
                        var _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    voiceButton = $('#record-voice');
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 3, , 4]);
                                    if ((recorder_1 === null || recorder_1 === void 0 ? void 0 : recorder_1.state) === 'recording') {
                                        recorder_1.stop();
                                        voiceButton.classList.remove('is-recording');
                                        voiceButton.setAttribute('aria-label', 'Record voice message');
                                        voiceButton.title = 'Record voice message';
                                        return [2 /*return*/];
                                    }
                                    if (!window.isSecureContext || !((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia) || !window.MediaRecorder) {
                                        FX.toast('Voice recording requires microphone access in a secure browser.');
                                        return [2 /*return*/];
                                    }
                                    return [4 /*yield*/, navigator.mediaDevices.getUserMedia({ audio: true })];
                                case 2:
                                    stream_1 = _b.sent();
                                    recorder_1 = new MediaRecorder(stream_1);
                                    voiceChunks_1 = [];
                                    recorder_1.ondataavailable = function (event) { if (event.data.size)
                                        voiceChunks_1.push(event.data); };
                                    recorder_1.onstop = function () {
                                        var blob = new Blob(voiceChunks_1, { type: recorder_1.mimeType || 'audio/webm' });
                                        var file = new File([blob], "voice-".concat(Date.now(), ".webm"), { type: blob.type });
                                        stream_1.getTracks().forEach(function (track) { return track.stop(); });
                                        sendMessage(file);
                                    };
                                    recorder_1.start();
                                    voiceButton.classList.add('is-recording');
                                    voiceButton.setAttribute('aria-label', 'Stop recording and send voice message');
                                    voiceButton.title = 'Stop recording and send';
                                    return [3 /*break*/, 4];
                                case 3:
                                    _1 = _b.sent();
                                    FX.toast('Microphone permission is unavailable on this device or browser.');
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#message-input').addEventListener('keydown', function (event) {
                        if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            sendMessage();
                        }
                    });
                    _j.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    }); });
})();
