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
    function getRoomPreviewFallback(roomId, primaryError) {
        return FX.client.from('rooms').select('*').eq('id', roomId).maybeSingle().then(function (fallback) {
            if (fallback.error || !fallback.data) return { data: null, error: fallback.error || primaryError || new Error('Room details are unavailable.') };
            return { data: [fallback.data], error: null };
        }).catch(function (fallbackError) {
            return { data: null, error: fallbackError || primaryError || new Error('Room details are unavailable.') };
        });
    }
    function getRoomPreview(roomId) {
        return FX.client.rpc('frnxup_room_preview', { p_room_id: roomId }).then(function (primary) {
            if (primary && !primary.error && primary.data) return primary;
            return getRoomPreviewFallback(roomId, primary && primary.error);
        }).catch(function (primaryError) {
            console.warn('Room preview RPC failed; using the direct Room lookup.', primaryError && (primaryError.message || primaryError));
            return getRoomPreviewFallback(roomId, primaryError);
        });
    }
    // Keep Room message retrieval independent of PostgREST's optional profiles
    // relationship metadata. Some deployed schemas have the profile FK under a
    // different constraint name, which makes an embedded profiles(...) select fail.
    function hydrateRoomMessageProfiles(messages) {
        var ids = Array.from(new Set((messages || []).map(function (m) { return m.user_id; }).filter(Boolean)));
        (messages || []).forEach(function (m) { m.profiles = m.profiles || {}; });
        if (!ids.length) return Promise.resolve(messages || []);
        return FX.client.from('profiles')
            .select('id,username,display_name,avatar_path')
            .in('id', ids)
            .then(function (result) {
                if (result.error) {
                    console.warn('Room author profile lookup unavailable; showing member fallback.', result.error.message || result.error);
                    return messages || [];
                }
                var byId = new Map((result.data || []).map(function (p) { return [p.id, p]; }));
                (messages || []).forEach(function (m) { m.profiles = byId.get(m.user_id) || m.profiles || {}; });
                return messages || [];
            }).catch(function (error) {
                console.warn('Room author profile lookup failed; showing member fallback.', error);
                return messages || [];
            });
    }
    // Prefer a membership-checked SECURITY DEFINER RPC for message reads.
    // This avoids inconsistent PostgREST/RLS policy caches across older deployments.
    // Direct select remains as a compatibility fallback until the SQL migration is run.
    function fetchRoomMessages(messageId, limit) {
        var args = { p_room_id: roomId, p_limit: limit || 150, p_message_id: messageId || null };
        return FX.client.rpc('frnxup_room_messages_list', args).then(function (rpcResult) {
            if (!rpcResult.error) {
                var rows = Array.isArray(rpcResult.data) ? rpcResult.data : (rpcResult.data ? [rpcResult.data] : []);
                return { data: messageId ? (rows[0] || null) : rows, error: null };
            }
            console.warn('Room message RPC unavailable; trying the compatibility query.', rpcResult.error.message || rpcResult.error);
            var query = FX.client.from('room_messages').select('id,body,status,created_at,user_id').eq('room_id', roomId).eq('status', 'published');
            if (messageId) query = query.eq('id', messageId).maybeSingle();
            else query = query.order('created_at', { ascending: false }).limit(limit || 150);
            return query.then(function (directResult) {
                if (directResult.error) {
                    directResult.rpcError = rpcResult.error;
                    return directResult;
                }
                return directResult;
            });
        }).catch(function (rpcOrNetworkError) {
            console.warn('Room message RPC request failed; trying the compatibility query.', rpcOrNetworkError);
            var query = FX.client.from('room_messages').select('id,body,status,created_at,user_id').eq('room_id', roomId).eq('status', 'published');
            if (messageId) query = query.eq('id', messageId).maybeSingle();
            else query = query.order('created_at', { ascending: false }).limit(limit || 150);
            return query.then(function (directResult) {
                if (directResult.error) directResult.rpcError = rpcOrNetworkError;
                return directResult;
            });
        });
    }
    var $ = function (selector) { return document.querySelector(selector); };
    var roomId = new URLSearchParams(location.search).get('id');
    var pageIsRoomList = Boolean($('#rooms-list'));
    var pageIsRoomView = Boolean($('#room-title'));
    var roomStartupStage = 'checking Supabase connection';
    var currentRoom = null;
    var currentMembership = null;
    var realtimeChannel = null;
    var realtimeConnecting = false;
    var realtimeRetryTimer = null;
    var realtimeRefreshTimer = null;
    var messageRefreshTimer = null;
    var realtimeRetryCount = 0;
    var realtimeShouldRun = false;
    var roomLoadPromise = null;
    var messageLoadPromise = null;
    var messageLoadQueued = false;
    var messageLoadFailed = false;
    var creatingRoom = false;
    var sendingMessage = false;
    var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
    function setConnectionStatus(message, state) {
        if (state === void 0) { state = 'neutral'; }
        var host = $('#room-connection-status');
        if (!host)
            return;
        host.textContent = message;
        host.dataset.state = state;
    }
    function setMessageComposerEnabled(enabled) {
        var input = $('#room-message');
        var button = $('#send-room-message');
        var mediaInput = $('#room-message-media');
        var hint = $('#room-compose-hint');
        var trigger = $('#room-composer-open');
        var topButton = $('#send-room-message-top');
        if (input)
            input.disabled = !enabled;
        if (button)
            button.disabled = !enabled;
        if (topButton)
            topButton.disabled = !enabled;
        if (mediaInput)
            mediaInput.disabled = !enabled;
        if (trigger)
            trigger.disabled = !enabled;
        if (hint)
            hint.textContent = enabled
                ? 'Be respectful and keep the conversation helpful.'
                : 'Join this Room to participate in the conversation.';
    }
    function setRoomUnavailable(message) {
        var host = $('#room-messages');
        if (host)
            FXStates.render(host, 'unavailable', { title: 'Room unavailable', message: message });
        var join = $('#join-room');
        if (join) {
            join.disabled = true;
            join.textContent = 'Unavailable';
        }
        setMessageComposerEnabled(false);
        setConnectionStatus('Unavailable', 'error');
    }
    function safeSearchTerm(value) {
        return String(value || '').replace(/[,%()]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    }
    function loadRooms() {
        return __awaiter(this, void 0, void 0, function () {
            var host, term, request, _a, data, error;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#rooms-list');
                        if (!host || !FX.client)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true') {
                            FXStates.loading(host, { title: 'Loading community Rooms', message: 'Finding active public and joined Rooms.' });
                        }
                        term = safeSearchTerm((_b = $('#room-search')) === null || _b === void 0 ? void 0 : _b.value);
                        request = FX.client.from('rooms')
                            .select('id,name,description,category,visibility,member_count,created_at,created_by')
                            .eq('status', 'active')
                            .order('member_count', { ascending: false })
                            .order('created_at', { ascending: false });
                        if (term)
                            request = request.or("name.ilike.%".concat(term, "%,category.ilike.%").concat(term, "%"));
                        return [4 /*yield*/, request.limit(100)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadRooms, title: 'Rooms could not be loaded' });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, {
                                title: term ? 'No matching Rooms' : 'No Rooms available yet',
                                message: term ? 'Try a different Room name or category.' : 'Create a Room and start a community conversation.'
                            });
                            return [2 /*return*/];
                        }
                        host.innerHTML = data.map(function (room) {
                            var visibility = room.visibility === 'private' ? 'Private' : 'Public';
                            var category = room.category || 'General';
                            var count = Number(room.member_count || 0);
                            return "\n        <article class=\"card fx-room-card\">\n          <div class=\"fx-room-card-top\">\n            <div class=\"fx-room-symbol\" aria-hidden=\"true\">#</div>\n            <div class=\"fx-room-card-title\">\n              <h2>".concat(esc(room.name), "</h2>\n              <small>").concat(esc(category), " \u00B7 ").concat(count.toLocaleString(), " ").concat(count === 1 ? 'member' : 'members', "</small>\n            </div>\n          </div>\n          <p class=\"fx-room-card-description\">").concat(esc(room.description || 'A Frnxup community Room.'), "</p>\n          <div class=\"fx-room-card-tags\">\n            <span class=\"tag\">").concat(esc(category), "</span>\n            <span class=\"tag\">").concat(visibility, "</span>\n          </div>\n          <a class=\"button primary\" href=\"view.html?id=").concat(encodeURIComponent(room.id), "\">Open Room</a>\n        </article>");
                        }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadRoomMembers() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, members, visibleCount, canModerate;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#room-members');
                        if (!host || !currentRoom)
                            return [2 /*return*/];
                        if ((currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active') {
                            FXStates.empty(host, {
                                title: 'Join to see Room members',
                                message: 'The member list is available to people who have joined this Room.'
                            });
                            $('#room-members-count').textContent = '—';
                            return [2 /*return*/];
                        }
                        if (host.dataset.fxHasContent !== 'true') {
                            FXStates.loading(host, { title: 'Loading Room members', message: 'Retrieving the active member list.' });
                        }
                        return [4 /*yield*/, FX.client.from('room_members')
                                .select('user_id,role,profiles(username,display_name)')
                                .eq('room_id', roomId)
                                .eq('status', 'active')
                                .order('joined_at', { ascending: true })
                                .limit(100)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadRoomMembers, title: 'Room members could not be loaded' });
                            return [2 /*return*/];
                        }
                        members = data || [];
                        visibleCount = Number(currentRoom.member_count || members.length || 0);
                        $('#room-members-count').textContent = visibleCount.toLocaleString();
                        $('#room-member-count').textContent = "".concat(visibleCount.toLocaleString(), " ").concat(visibleCount === 1 ? 'member' : 'members');
                        if (!members.length) {
                            FXStates.empty(host, { title: 'No members to show', message: 'Room members will appear here after people join.' });
                            return [2 /*return*/];
                        }
                        canModerate = false; // Member management is handled by the scoped, permission-checked People page.
                        host.innerHTML = members.map(function (member) {
                            var _a;
                            var profile = member.profiles || {};
                            var displayName = profile.display_name || profile.username || 'Member';
                            var initial = (displayName.trim().charAt(0) || 'F').toUpperCase();
                            var actions = canModerate && member.user_id !== ((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id) && member.role !== 'owner'
                                ? "<button type=\"button\" class=\"button danger\" data-room-ban=\"".concat(esc(member.user_id), "\">Ban</button><button type=\"button\" class=\"button subtle\" data-room-remove=\"").concat(esc(member.user_id), "\">Remove</button>")
                                : '';
                            return "<div class=\"row-card fx-room-member\"><div class=\"avatar sm\">".concat(esc(initial), "</div><div class=\"grow\"><b>").concat(esc(displayName), "</b><small>@").concat(esc(profile.username || 'member'), " \u00B7 ").concat(esc(member.role), "</small></div>").concat(actions, "</div>");
                        }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadPendingRequests() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#room-pending');
                        if (!host || (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active')
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true') {
                            FXStates.loading(host, { title: 'Loading join requests', message: 'Checking requests awaiting moderation.' });
                        }
                        return [4 /*yield*/, FX.client.from('room_members')
                                .select('user_id,profiles(username,display_name)')
                                .eq('room_id', roomId)
                                .eq('status', 'pending')
                                .limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadPendingRequests, title: 'Join requests could not be loaded' });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'No pending requests', message: 'New requests to join this Room will appear here.' });
                            return [2 /*return*/];
                        }
                        host.innerHTML = data.map(function (member) {
                            var profile = member.profiles || {};
                            var name = profile.display_name || profile.username || 'Member';
                            return "<div class=\"row-card fx-room-member\"><div class=\"grow\"><b>".concat(esc(name), "</b><small>Requested to join</small></div><button type=\"button\" class=\"button primary\" data-room-approve=\"").concat(esc(member.user_id), "\">Approve</button><button type=\"button\" class=\"button subtle\" data-room-decline=\"").concat(esc(member.user_id), "\">Decline</button></div>");
                        }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadRoomMessages() {
        return __awaiter(this, void 0, void 0, function () {
            var host;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        host = $('#room-messages');
                        if (!host || !currentRoom || (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active')
                            return [2 /*return*/];
                        if (messageLoadPromise) {
                            messageLoadQueued = true;
                            return [2 /*return*/, messageLoadPromise];
                        }
                        messageLoadPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                            var wasNearBottom, _a, data, error, messages, linkedMessageId, linkedMessage, roomActionCounts, roomCounts, mediaByMessage, mediaResult, _b, _c, row, cards, linkedMessage, target, linkedMediaId;
                            var e_1, _d;
                            var _this = this;
                            var _e, _f, _g;
                            return __generator(this, function (_h) {
                                switch (_h.label) {
                                    case 0:
                                        if (host.dataset.fxHasContent !== 'true') {
                                            FXStates.loading(host, { title: 'Loading Room conversation', message: 'Fetching the latest messages.' });
                                        }
                                        wasNearBottom = host.scrollHeight - host.scrollTop - host.clientHeight < 90;
                                        return [4 /*yield*/, fetchRoomMessages(null, 150)];
                                    case 1:
                                        _a = _h.sent(), data = _a.data, error = _a.error;
                                        if (error) {
                                            messageLoadFailed = true;
                                            messageLoadQueued = false;
                                            FXStates.fail(host, error, { retry: function () { messageLoadFailed = false; return loadRoomMessages(); }, title: 'Room messages could not be loaded', message: (error && [error.message, error.details, error.hint, error.code, error.rpcError && error.rpcError.message].filter(Boolean).join(' · ')) || 'Could not retrieve messages. Automatic refresh has been paused; use Retry after checking the details.' });
                                            return [2 /*return*/];
                                        }
                                        messages = (data || []).reverse();
                                        return [4 /*yield*/, hydrateRoomMessageProfiles(messages)];
                                    case 2:
                                        messages = _h.sent();
                                        linkedMessageId = new URLSearchParams(location.search).get('message');
                                        if (!(linkedMessageId && !messages.some(function (message) { return message.id === linkedMessageId; }))) return [3 /*break*/, 4];
                                        return [4 /*yield*/, fetchRoomMessages(linkedMessageId, 1)];
                                    case 3:
                                        linkedMessage = (_h.sent()).data;
                                        if (linkedMessage) {
                                            messages.push(linkedMessage);
                                            messages.sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
                                            return [4 /*yield*/, hydrateRoomMessageProfiles([linkedMessage])];
                                        }
                                        _h.label = 4;
                                    case 4:
                                        roomActionCounts = ((_e = window.FXPostReactions) === null || _e === void 0 ? void 0 : _e.loadRoomCounts(messages.map(function (message) { return message.id; }))) || new Map();
                                        return [4 /*yield*/, roomActionCounts];
                                    case 5:
                                        roomCounts = _h.sent();
                                        mediaByMessage = new Map();
                                        if (!messages.length) return [3 /*break*/, 7];
                                        return [4 /*yield*/, FX.client.from('room_message_media')
                                                .select('id,room_message_id,media_path,media_type,sort_order')
                                                .in('room_message_id', messages.map(function (message) { return message.id; })).order('sort_order', { ascending: true })];
                                    case 6:
                                        mediaResult = _h.sent();
                                        if (mediaResult.error) {
                                            console.warn('Room media lookup failed; showing text posts without attachments.', mediaResult.error.message || mediaResult.error);
                                            mediaResult = { data: [] };
                                        }
                                        try {
                                            for (_b = __values(mediaResult.data || []), _c = _b.next(); !_c.done; _c = _b.next()) {
                                                row = _c.value;
                                                if (!mediaByMessage.has(row.room_message_id))
                                                    mediaByMessage.set(row.room_message_id, []);
                                                mediaByMessage.get(row.room_message_id).push(row);
                                            }
                                        }
                                        catch (e_1_1) { e_1 = { error: e_1_1 }; }
                                        finally {
                                            try {
                                                if (_c && !_c.done && (_d = _b.return)) _d.call(_b);
                                            }
                                            finally { if (e_1) throw e_1.error; }
                                        }
                                        _h.label = 6;
                                    case 7:
                                        if (!!messages.length) return [3 /*break*/, 8];
                                        FXStates.empty(host, { title: 'Start the conversation', message: 'No messages have been posted in this Room yet.' });
                                        return [3 /*break*/, 10];
                                    case 8: return [4 /*yield*/, Promise.all(messages.map(function (message) { return __awaiter(_this, void 0, void 0, function () {
                                            var profile, author, created, time, mediaRows, mediaUrls, mediaItems, mediaBlock, item, roomActions, visibleRoomActions;
                                            var _a;
                                            return __generator(this, function (_b) {
                                                switch (_b.label) {
                                                    case 0:
                                                        profile = message.profiles || {};
                                                        author = profile.display_name || profile.username || 'Member';
                                                        created = new Date(message.created_at);
                                                        time = Number.isNaN(created.getTime()) ? '' : created.toLocaleString();
                                                        mediaRows = mediaByMessage.get(message.id) || [];
                                                        return [4 /*yield*/, Promise.all(mediaRows.map(function (row) { return FX.mediaUrl(row.media_path).catch(function () { return ''; }); }))];
                                                    case 1:
                                                        mediaUrls = _b.sent();
                                                        mediaItems = mediaRows.map(function (row, index) { return ({ id: row.id, path: row.media_path, media_path: row.media_path, url: mediaUrls[index], type: row.media_type, name: "room-".concat(message.id, "-").concat(row.sort_order, ".").concat((row.media_path.split('.').pop() || (row.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); });
                                                        mediaBlock = '';
                                                        if (!(mediaItems.length > 1 && window.FXPostMediaInteractions)) return [3 /*break*/, 4];
                                                        return [4 /*yield*/, window.FXPostMediaInteractions.render(mediaItems, { scope: 'room', roomId: roomId, messageId: message.id, title: 'Room photos and videos', hideTileActions: true })];
                                                    case 3:
                                                        mediaBlock = _b.sent();
                                                        _b.label = 3;
                                                    case 4:
                                                        if (!mediaBlock && mediaItems.length > 1 && window.FXMediaTools) {
                                                            mediaBlock = window.FXMediaTools.collage(mediaItems, 'room-' + message.id, 'Room photos and videos');
                                                        }
                                                        if (!mediaBlock && mediaItems.length === 1 && mediaItems[0].url) {
                                                            item = mediaItems[0];
                                                            mediaBlock = "<div class=\"fx-room-message-media\">".concat(item.type === 'video' ? "<video src=\"".concat(esc(item.url), "\" controls playsinline preload=\"metadata\"></video>") : "<img src=\"".concat(esc(item.url), "\" loading=\"lazy\" alt=\"Room photo\">"), "</div>");
                                                        }
                                                        roomActions = ((_a = window.FXPostReactions) === null || _a === void 0 ? void 0 : _a.roomMarkup(message.id, roomId, roomCounts.get(message.id) || {})) || '';
                                                        visibleRoomActions = roomActions;
                                                        return [2 /*return*/, "\n            <article class=\"fx-room-message\" id=\"room-message-".concat(esc(message.id), "\" data-room-post=\"").concat(esc(message.id), "\">\n              <b class=\"fx-room-message-author\">").concat(esc(author), "</b>\n              <div class=\"fx-room-message-body\">").concat(esc(message.body), "</div>\n              ").concat(mediaBlock, "\n              <div class=\"fx-room-message-tools\">\n                <time datetime=\"").concat(esc(message.created_at), "\" title=\"").concat(esc(time), "\">").concat(esc(FX.relative(message.created_at)), "</time>\n                ").concat(message.user_id === FX.user.id ? "<button type=\"button\" class=\"fx-room-edit-post\" data-room-edit=\"".concat(esc(message.id), "\" data-room-id=\"").concat(esc(roomId), "\">Edit post</button>") : "", "\n              </div>\n              ").concat(visibleRoomActions, "\n            </article>")];
                                                }
                                            });
                                        }); }))];
                                    case 9:
                                        cards = _h.sent();
                                        host.innerHTML = cards.join('');
                                        (_f = window.FXMusicPlayback) === null || _f === void 0 ? void 0 : _f.scan(host);
                                        FXStates.loaded(host);
                                        if (wasNearBottom || host.dataset.fxFirstPaint !== 'true')
                                            host.scrollTop = host.scrollHeight;
                                        linkedMessage = linkedMessageId;
                                        if (linkedMessage && host.dataset.fxDeepLinkScrolled !== 'true') {
                                            target = document.getElementById("room-message-".concat(CSS.escape(linkedMessage)));
                                            if (target) {
                                                target.scrollIntoView({ block: 'center' });
                                                host.dataset.fxDeepLinkScrolled = 'true';
                                            }
                                        }
                                        linkedMediaId = new URLSearchParams(location.search).get('media');
                                        if (linkedMediaId)
                                            (_g = window.FXPostMediaInteractions) === null || _g === void 0 ? void 0 : _g.openById(linkedMediaId);
                                        _h.label = 9;
                                    case 10:
                                        host.dataset.fxFirstPaint = 'true';
                                        return [2 /*return*/];
                                }
                            });
                        }); })();
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 3, 4]);
                        return [4 /*yield*/, messageLoadPromise];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        messageLoadFailed = true;
                        messageLoadQueued = false;
                        messageLoadPromise = null;
                        if (host && host.dataset.fxHasContent !== 'true') {
                            FXStates.fail(host, new Error('Room conversation loading failed unexpectedly.'), { title: 'Room conversation failed', message: 'Automatic refresh has been paused so this message stays visible. Use Retry to try again.', retry: function () { messageLoadFailed = false; return loadRoomMessages(); } });
                        }
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function clearRealtimeTimers() {
        if (realtimeRetryTimer)
            clearTimeout(realtimeRetryTimer);
        if (realtimeRefreshTimer)
            clearTimeout(realtimeRefreshTimer);
        if (messageRefreshTimer)
            clearTimeout(messageRefreshTimer);
        realtimeRetryTimer = null;
        realtimeRefreshTimer = null;
        messageRefreshTimer = null;
    }
    function stopRoomRealtime() {
        return __awaiter(this, void 0, void 0, function () {
            var oldChannel, _1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        realtimeShouldRun = false;
                        clearRealtimeTimers();
                        if (!(realtimeChannel && FX.client)) return [3 /*break*/, 5];
                        oldChannel = realtimeChannel;
                        realtimeChannel = null;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.removeChannel(oldChannel)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _a.sent();
                        return [3 /*break*/, 5];
                    case 5:
                        setConnectionStatus(navigator.onLine === false ? 'Offline' : 'Not connected', navigator.onLine === false ? 'error' : 'neutral');
                        return [2 /*return*/];
                }
            });
        });
    }
    function queueRoomRefresh() {
        if (realtimeRefreshTimer)
            return;
        realtimeRefreshTimer = setTimeout(function () {
            realtimeRefreshTimer = null;
            loadRoom().catch(function (error) { return FX.toast(error.message || 'Room could not refresh.'); });
        }, 250);
    }
    function queueMessageRefresh() {
        if (messageLoadFailed || messageRefreshTimer)
            return;
        messageRefreshTimer = setTimeout(function () {
            messageRefreshTimer = null;
            loadRoomMessages();
        }, 120);
    }
    function scheduleRealtimeReconnect() {
        if (!realtimeShouldRun || realtimeRetryTimer || navigator.onLine === false)
            return;
        var delay = Math.min(30000, 1000 * (Math.pow(2, Math.min(realtimeRetryCount, 5))));
        realtimeRetryCount += 1;
        setConnectionStatus('Reconnecting…', 'warning');
        realtimeRetryTimer = setTimeout(function () {
            realtimeRetryTimer = null;
            connectRoomRealtime();
        }, delay);
    }
    function connectRoomRealtime() {
        return __awaiter(this, void 0, void 0, function () {
            var oldChannel, _2, channel_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (realtimeConnecting)
                            return [2 /*return*/];
                        realtimeConnecting = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 6, 7]);
                        if (!realtimeShouldRun || !FX.client || !roomId || (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active')
                            return [2 /*return*/];
                        if (navigator.onLine === false) {
                            setConnectionStatus('Offline — waiting for connection', 'error');
                            return [2 /*return*/];
                        }
                        if (realtimeRetryTimer) {
                            clearTimeout(realtimeRetryTimer);
                            realtimeRetryTimer = null;
                        }
                        if (!realtimeChannel) return [3 /*break*/, 6];
                        oldChannel = realtimeChannel;
                        realtimeChannel = null;
                        _a.label = 2;
                    case 3:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.client.removeChannel(oldChannel)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        _2 = _a.sent();
                        return [3 /*break*/, 6];
                    case 6:
                        setConnectionStatus('Connecting…', 'neutral');
                        channel_1 = FX.client.channel("frnxup-room:".concat(roomId, ":").concat(FX.user.id))
                            .on('postgres_changes', {
                            event: '*', schema: 'public', table: 'room_messages', filter: "room_id=eq.".concat(roomId)
                        }, queueMessageRefresh)
                            .on('postgres_changes', {
                            event: '*', schema: 'public', table: 'room_members', filter: "room_id=eq.".concat(roomId)
                        }, queueRoomRefresh)
                            .on('postgres_changes', {
                            event: 'UPDATE', schema: 'public', table: 'rooms', filter: "id=eq.".concat(roomId)
                        }, queueRoomRefresh);
                        realtimeChannel = channel_1;
                        channel_1.subscribe(function (status) {
                            if (channel_1 !== realtimeChannel || !realtimeShouldRun)
                                return;
                            if (status === 'SUBSCRIBED') {
                                realtimeRetryCount = 0;
                                setConnectionStatus('Live', 'success');
                                if (!messageLoadFailed) loadRoomMessages();
                            }
                            else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
                                setConnectionStatus('Live connection interrupted', 'warning');
                                scheduleRealtimeReconnect();
                            }
                        });
                        return [3 /*break*/, 8];
                    case 7:
                        realtimeConnecting = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function ensureRealtime() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!((currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active')) return [3 /*break*/, 2];
                        return [4 /*yield*/, stopRoomRealtime()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                    case 2:
                        realtimeShouldRun = true;
                        if (!(!realtimeChannel && !realtimeRetryTimer)) return [3 /*break*/, 4];
                        return [4 /*yield*/, connectRoomRealtime()];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function roomStartupAwait(operation, label) {
        return Promise.resolve(operation).catch(function (reason) {
            if (reason === undefined || reason === null) {
                throw new Error(label + ' rejected without an error value. Check the browser console and network request for the underlying failure.');
            }
            throw reason;
        });
    }
    function loadRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!roomId || !FX.client)
                            return [2 /*return*/];
                        if (roomLoadPromise)
                            return [2 /*return*/, roomLoadPromise];
                        roomLoadPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                            var messageHost, memberHost, _a, previewRows, error, room, roomCount, membership, _b, data, membershipError, joinButton, isActive, canModerate;
                            var _c, _d;
                            return __generator(this, function (_e) {
                                switch (_e.label) {
                                    case 0:
                                        messageHost = $('#room-messages');
                                        memberHost = $('#room-members');
                                        if ((messageHost === null || messageHost === void 0 ? void 0 : messageHost.dataset.fxHasContent) !== 'true') {
                                            FXStates.loading(messageHost, { title: 'Loading this Room', message: 'Checking Room details and membership.' });
                                        }
                                        if ((memberHost === null || memberHost === void 0 ? void 0 : memberHost.dataset.fxHasContent) !== 'true') {
                                            FXStates.loading(memberHost, { title: 'Loading Room members', message: 'Checking your Room access.' });
                                        }
                                        roomStartupStage = 'requesting selected Room details (frnxup_room_preview or rooms fallback)';
                                        return [4 /*yield*/, roomStartupAwait(getRoomPreview(roomId), roomStartupStage)];
                                    case 1:
                                        _a = _e.sent(), previewRows = _a.data, error = _a.error;
                                        if (error) {
                                            FXStates.fail(messageHost, error, { retry: loadRoom, title: 'Room details could not be loaded' });
                                            return [2 /*return*/];
                                        }
                                        room = Array.isArray(previewRows) ? previewRows[0] : previewRows;
                                        if (!room || room.status !== 'active') {
                                            setRoomUnavailable('This Room may have been removed, suspended, or made unavailable.');
                                            return [2 /*return*/];
                                        }
                                        currentRoom = room;
                                        document.title = "".concat(room.name, " \u00B7 Frnxup Room");
                                        $('#room-title').textContent = room.name;
                                        $('#room-description').textContent = room.description || room.category || 'A Frnxup community Room.';
                                        $('#room-visibility-label').textContent = room.visibility === 'private' ? 'Private Room' : 'Public Room';
                                        roomCount = Number(room.member_count || 0);
                                        $('#room-member-count').textContent = "".concat(roomCount.toLocaleString(), " ").concat(roomCount === 1 ? 'member' : 'members');
                                        membership = null;
                                        if (!((_c = FX.user) === null || _c === void 0 ? void 0 : _c.id)) return [3 /*break*/, 3];
                                        roomStartupStage = 'checking selected Room membership (room_members query)';
                                        return [4 /*yield*/, roomStartupAwait(FX.client.from('room_members')
                                                .select('room_id,user_id,status,role')
                                                .eq('room_id', roomId)
                                                .eq('user_id', FX.user.id)
                                                .maybeSingle(), roomStartupStage)];
                                    case 2:
                                        _b = _e.sent(), data = _b.data, membershipError = _b.error;
                                        if (membershipError) {
                                            FXStates.fail(messageHost, membershipError, { retry: loadRoom, title: 'Room membership could not be checked' });
                                            return [2 /*return*/];
                                        }
                                        membership = data || null;
                                        _e.label = 3;
                                    case 3:
                                        currentMembership = membership;
                                        joinButton = $('#join-room');
                                        isActive = (membership === null || membership === void 0 ? void 0 : membership.status) === 'active';
                                        if (joinButton) {
                                            joinButton.disabled = (membership === null || membership === void 0 ? void 0 : membership.status) === 'pending' || (membership === null || membership === void 0 ? void 0 : membership.status) === 'banned';
                                            if (isActive)
                                                joinButton.textContent = 'Leave Room';
                                            else if ((membership === null || membership === void 0 ? void 0 : membership.status) === 'pending')
                                                joinButton.textContent = 'Request pending';
                                            else if ((membership === null || membership === void 0 ? void 0 : membership.status) === 'banned')
                                                joinButton.textContent = 'Access blocked';
                                            else
                                                joinButton.textContent = room.visibility === 'private' ? 'Request to join' : 'Join Room';
                                        }
                                        setMessageComposerEnabled(isActive);
                                        if (!isActive) return [3 /*break*/, 9];
                                        roomStartupStage = 'loading selected Room member list';
                                        return [4 /*yield*/, roomStartupAwait(loadRoomMembers(), roomStartupStage)];
                                    case 4:
                                        _e.sent();
                                        roomStartupStage = 'loading selected Room conversation';
                                        return [4 /*yield*/, roomStartupAwait(loadRoomMessages(), roomStartupStage)];
                                    case 5:
                                        _e.sent();
                                        canModerate = membership.role === 'owner' || room.created_by === FX.user.id;
                                        $('#invite-member').hidden = !canModerate;
                                        $('#room-moderation').hidden = !canModerate;
                                        if (!canModerate) return [3 /*break*/, 7];
                                        roomStartupStage = 'loading selected Room join requests';
                                        return [4 /*yield*/, roomStartupAwait(loadPendingRequests(), roomStartupStage)];
                                    case 6:
                                        _e.sent();
                                        _e.label = 7;
                                    case 7: roomStartupStage = 'connecting selected Room live updates';
                                        return [4 /*yield*/, roomStartupAwait(ensureRealtime(), roomStartupStage)];
                                    case 8:
                                        _e.sent();
                                        return [3 /*break*/, 12];
                                    case 9: roomStartupStage = 'stopping selected Room live updates for non-members';
                                        return [4 /*yield*/, roomStartupAwait(stopRoomRealtime(), roomStartupStage)];
                                    case 10:
                                        _e.sent();
                                        FXStates.empty(messageHost, {
                                            title: (membership === null || membership === void 0 ? void 0 : membership.status) === 'banned' ? 'You cannot access this Room' : 'Join this Room to view its conversation',
                                            message: (membership === null || membership === void 0 ? void 0 : membership.status) === 'banned'
                                                ? 'The Room moderators have blocked your access.'
                                                : room.visibility === 'private'
                                                    ? 'Request to join. A Room moderator must approve your request before you can read or send messages.'
                                                    : 'Join this public Room to read messages and take part in the conversation.'
                                        });
                                        return [4 /*yield*/, loadRoomMembers()];
                                    case 11:
                                        _e.sent();
                                        $('#invite-member').hidden = true;
                                        $('#room-moderation').hidden = true;
                                        _e.label = 12;
                                    case 12: return [2 /*return*/];
                                }
                            });
                        }); })();
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 3, 4]);
                        return [4 /*yield*/, roomLoadPromise];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        roomLoadPromise = null;
                        return [7 /*endfinally*/];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function joinRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var button, previousText, _a, data, error, state, error_1;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        button = $('#join-room');
                        if (!button || !((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id) || !roomId) {
                            location.href = "/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search));
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        previousText = button.textContent;
                        button.textContent = 'Please wait…';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.rpc('join_room', { p_room_id: roomId })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        state = String(data || '').toLowerCase();
                        if (state === 'active')
                            FX.toast('You have joined this Room.');
                        else if (state === 'pending')
                            FX.toast('Your request has been sent to the Room moderators.');
                        else
                            throw new Error('Frnxup could not confirm your Room membership. Refresh and check your Room list.');
                        roomStartupStage = 'loading selected Room details and membership';
                        return [4 /*yield*/, loadRoom()];
                    case 3:
                        _c.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _c.sent();
                        button.disabled = false;
                        button.textContent = previousText;
                        FX.toast(error_1.message || 'Could not join this Room.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function createRoom(event) {
        return __awaiter(this, void 0, void 0, function () {
            var name, description, category, visibility, message, button, _a, data, error, error_2;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        event === null || event === void 0 ? void 0 : event.preventDefault();
                        if (creatingRoom)
                            return [2 /*return*/];
                        if (!((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id)) {
                            location.href = "/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search));
                            return [2 /*return*/];
                        }
                        name = $('#room-name').value.trim();
                        description = $('#room-desc').value.trim();
                        category = $('#room-cat').value || 'General';
                        visibility = $('#room-vis').value === 'private' ? 'private' : 'public';
                        message = $('#room-msg');
                        button = $('#save-room');
                        if (name.length < 3 || name.length > 60) {
                            message.textContent = 'Room name must be between 3 and 60 characters.';
                            $('#room-name').focus();
                            return [2 /*return*/];
                        }
                        if (description.length > 500) {
                            message.textContent = 'Description must be 500 characters or fewer.';
                            $('#room-desc').focus();
                            return [2 /*return*/];
                        }
                        creatingRoom = true;
                        button.disabled = true;
                        button.textContent = 'Creating…';
                        message.textContent = 'Creating your Room…';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, FX.client.from('rooms').insert({
                                name: name,
                                description: description,
                                category: category,
                                visibility: visibility,
                                created_by: FX.user.id
                            }).select('id').single()];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(data === null || data === void 0 ? void 0 : data.id))
                            throw new Error('Room creation was not confirmed. Refresh the Room list before trying again.');
                        $('#room-modal').classList.remove('open');
                        $('#room-modal').setAttribute('aria-hidden', 'true');
                        $('#room-form').reset();
                        message.textContent = '';
                        FX.toast('Room created. Opening your Room…');
                        location.assign("view.html?id=".concat(encodeURIComponent(data.id)));
                        return [3 /*break*/, 5];
                    case 3:
                        error_2 = _c.sent();
                        message.textContent = error_2.message || 'Your Room could not be created.';
                        FX.toast(error_2.message || 'Your Room could not be created.');
                        return [3 /*break*/, 5];
                    case 4:
                        creatingRoom = false;
                        button.disabled = false;
                        button.textContent = 'Create Room';
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function renderRoomMediaPreview() {
        var input = $('#room-message-media'), host = $('#room-media-preview');
        if (!input || !host)
            return;
        var files = __spreadArray([], __read((input.files || [])), false);
        if (files.length > 20) {
            FX.toast('A Room post can contain at most 20 photos and videos.');
            input.value = '';
            host.innerHTML = '';
            return;
        }
        if (files.some(function (file) { return !(file.type.startsWith('image/') || file.type.startsWith('video/')); })) {
            FX.toast('Choose image or video files only.');
            input.value = '';
            host.innerHTML = '';
            return;
        }
        host.innerHTML = files.map(function (file) { return "<span>".concat(esc(file.name), " \u00B7 ").concat(file.type.startsWith('video/') ? 'Video' : 'Photo', "</span>"); }).join('');
    }
    function sendRoomMessage(event) {
        return __awaiter(this, void 0, void 0, function () {
            var input, body, roomLocation, roomLocationMeta, musicTrackId, mediaInput, files, button, topButton, uploaded, messageId, files_1, files_1_1, file, path, e_2_1, _a, message, error, musicError, rows, mediaError, roomLocationInput, roomEditor, messageText, error_3, _3, _4, composerTrigger;
            var e_2, _b;
            var _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        event === null || event === void 0 ? void 0 : event.preventDefault();
                        if (sendingMessage || (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active' || !((_c = FX.user) === null || _c === void 0 ? void 0 : _c.id))
                            return [2 /*return*/];
                        input = $('#room-message');
                        body = input.value.trim();
                        roomLocation = safeSearchTerm(((_d = $('#room-post-modal [data-fx-location-input]')) === null || _d === void 0 ? void 0 : _d.value) || '');
                        roomLocationMeta = window.FXComposerTools ? window.FXComposerTools.selectedLocation($('#room-post-modal')) : { label: roomLocation, lat: null, lon: null };
                        musicTrackId = ((_e = window.FXMusicLibrary) === null || _e === void 0 ? void 0 : _e.selectedId($('#room-post-modal'))) || '';
                        if (roomLocation)
                            body = (body ? body + '\n' : '') + '⌖ ' + roomLocation;
                        mediaInput = $('#room-message-media');
                        files = __spreadArray([], __read(((mediaInput === null || mediaInput === void 0 ? void 0 : mediaInput.files) || [])), false);
                        if (!body && !files.length && !musicTrackId)
                            return [2 /*return*/];
                        if (body.length > 3000) {
                            FX.toast('Room messages must be 3,000 characters or fewer.');
                            return [2 /*return*/];
                        }
                        if (files.length > 20 || files.some(function (file) { return !(file.type.startsWith('image/') || file.type.startsWith('video/')); })) {
                            FX.toast('Choose up to 20 image or video files.');
                            return [2 /*return*/];
                        }
                        sendingMessage = true;
                        button = $('#send-room-message');
                        topButton = $('#send-room-message-top');
                        button.disabled = true;
                        if (topButton)
                            topButton.disabled = true;
                        uploaded = [];
                        messageId = null;
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 16, 25, 26]);
                        _h.label = 2;
                    case 2:
                        _h.trys.push([2, 7, 8, 9]);
                        files_1 = __values(files), files_1_1 = files_1.next();
                        _h.label = 3;
                    case 3:
                        if (!!files_1_1.done) return [3 /*break*/, 6];
                        file = files_1_1.value;
                        return [4 /*yield*/, FX.upload(file, 'rooms')];
                    case 4:
                        path = _h.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _h.label = 5;
                    case 5:
                        files_1_1 = files_1.next();
                        return [3 /*break*/, 3];
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        e_2_1 = _h.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 9];
                    case 8:
                        try {
                            if (files_1_1 && !files_1_1.done && (_b = files_1.return)) _b.call(files_1);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 9: return [4 /*yield*/, FX.client.from('room_messages')
                            .insert({ room_id: roomId, user_id: FX.user.id, body: body || (files.length ? 'Shared photos and videos' : 'Shared a soundtrack'), location_label: (roomLocationMeta && roomLocationMeta.label) || null, location_lat: roomLocationMeta && roomLocationMeta.lat, location_lon: roomLocationMeta && roomLocationMeta.lon })
                            .select('id').single()];
                    case 10:
                        _a = _h.sent(), message = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        messageId = message.id;
                        if (window.FXComposerTools) {
                            var roomTaggedFriends = window.FXComposerTools.selectedFriends($('#room-post-modal'));
                            if (roomTaggedFriends.length) window.FXComposerTools.saveRoomTags(messageId, roomTaggedFriends).catch(function (tagError) {
                                FX.toast('Room post published, but friend tags could not be saved: ' + (tagError.message || 'Please try again.'));
                            });
                        }
                        if (!musicTrackId) return [3 /*break*/, 12];
                        return [4 /*yield*/, FX.client.from('room_message_music').insert({ room_message_id: messageId, track_id: musicTrackId, added_by: FX.user.id })];
                    case 11:
                        musicError = (_h.sent()).error;
                        if (musicError)
                            throw new Error(musicError.message + '. Ensure the Frnxup Music Library migration has been run and this track is licensed for Room use.');
                        _h.label = 12;
                    case 12:
                        if (!uploaded.length) return [3 /*break*/, 14];
                        rows = uploaded.map(function (item) { return (__assign({ room_message_id: messageId }, item)); });
                        return [4 /*yield*/, FX.client.from('room_message_media').insert(rows)];
                    case 13:
                        mediaError = (_h.sent()).error;
                        if (mediaError)
                            throw mediaError;
                        _h.label = 14;
                    case 14:
                        input.value = '';
                        roomLocationInput = $('#room-post-modal [data-fx-location-input]');
                        if (roomLocationInput)
                            roomLocationInput.value = '';
                        if (mediaInput)
                            mediaInput.value = '';
                        (_f = window.FXMusicLibrary) === null || _f === void 0 ? void 0 : _f.clear($('#room-post-modal'));
                        if ($('#room-media-preview'))
                            $('#room-media-preview').innerHTML = '';
                        roomEditor = $('#room-post-modal');
                        if (roomEditor) {
                            if (window.FXComposerTools) window.FXComposerTools.reset(roomEditor);
                            roomEditor.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) { panel.hidden = true; });
                            (_g = roomEditor.querySelector('[data-fx-composer-details]')) === null || _g === void 0 ? void 0 : _g.setAttribute('hidden', '');
                            roomEditor.querySelectorAll('[data-fx-tag-list]').forEach(function (host) { host.innerHTML = ''; });
                            roomEditor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location]').forEach(function (field) { field.value = ''; });
                            roomEditor.querySelectorAll('[data-fx-feeling]').forEach(function (item) { return item.classList.remove('is-selected'); });
                            roomEditor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location]').forEach(function (field) { field.value = ''; });
                            messageText = $('#room-message');
                            if (messageText)
                                messageText.style.backgroundColor = '#FBF8FE';
                            roomEditor.querySelectorAll('[data-post-bg]').forEach(function (item, index) { return item.classList.toggle('is-active', index === 0); });
                            roomEditor.classList.remove('open');
                        }
                        document.body.classList.remove('fx-create-post-open');
                        return [4 /*yield*/, loadRoomMessages()];
                    case 15:
                        _h.sent();
                        return [3 /*break*/, 26];
                    case 16:
                        error_3 = _h.sent();
                        if (!messageId) return [3 /*break*/, 20];
                        _h.label = 17;
                    case 17:
                        _h.trys.push([17, 19, , 20]);
                        return [4 /*yield*/, FX.client.from('room_messages').delete().eq('id', messageId)];
                    case 18:
                        _h.sent();
                        return [3 /*break*/, 20];
                    case 19:
                        _3 = _h.sent();
                        return [3 /*break*/, 20];
                    case 20:
                        if (!uploaded.length) return [3 /*break*/, 24];
                        _h.label = 21;
                    case 21:
                        _h.trys.push([21, 23, , 24]);
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (item) { return item.media_path; }))];
                    case 22:
                        _h.sent();
                        return [3 /*break*/, 24];
                    case 23:
                        _4 = _h.sent();
                        return [3 /*break*/, 24];
                    case 24:
                        FX.toast(error_3.message || 'Your message could not be sent.');
                        return [3 /*break*/, 26];
                    case 25:
                        sendingMessage = false;
                        button.disabled = (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active';
                        if (topButton)
                            topButton.disabled = (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active';
                        composerTrigger = $('#room-composer-open');
                        if (composerTrigger && !composerTrigger.disabled)
                            composerTrigger.focus();
                        return [7 /*endfinally*/];
                    case 26: return [2 /*return*/];
                }
            });
        });
    }
    function inviteMember() {
        return __awaiter(this, void 0, void 0, function () {
            var username, cleanUsername, _a, profile, profileError, error, error_4;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id) || !currentMembership || !['owner', 'moderator'].includes(currentMembership.role) && !['owner', 'admin'].includes((_c = FX.profile) === null || _c === void 0 ? void 0 : _c.role))
                            return [2 /*return*/];
                        return [4 /*yield*/, window.FrnxupPrompts.prompt('Enter the exact Frnxup username to invite')];
                    case 1:
                        username = _d.sent();
                        if (!username)
                            return [2 /*return*/];
                        cleanUsername = username.trim().replace(/^@/, '');
                        if (!cleanUsername)
                            return [2 /*return*/];
                        _d.label = 2;
                    case 2:
                        _d.trys.push([2, 6, , 7]);
                        return [4 /*yield*/, FX.client.from('profiles')
                                .select('id')
                                .ilike('username', cleanUsername)
                                .maybeSingle()];
                    case 3:
                        _a = _d.sent(), profile = _a.data, profileError = _a.error;
                        if (profileError)
                            throw profileError;
                        if (!(profile === null || profile === void 0 ? void 0 : profile.id))
                            throw new Error('Member not found or profile is not accessible.');
                        return [4 /*yield*/, FX.client.rpc('invite_room_member', { p_room_id: roomId, p_user_id: profile.id })];
                    case 4:
                        error = (_d.sent()).error;
                        if (error)
                            throw error;
                        FX.toast('Member invited to the Room.');
                        return [4 /*yield*/, loadRoom()];
                    case 5:
                        _d.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_4 = _d.sent();
                        FX.toast(error_4.message || 'Could not invite this member.');
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function handleModeration(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, approveId, declineId, banId, removeId, targetId, action, result, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('button');
                        if (!button) return [2 /*return*/];
                        approveId = button.dataset.roomApprove;
                        declineId = button.dataset.roomDecline;
                        banId = button.dataset.roomBan;
                        removeId = button.dataset.roomRemove;
                        targetId = approveId || declineId || banId || removeId;
                        if (!targetId) return [2 /*return*/];
                        action = approveId ? 'approve' : declineId ? 'decline' : banId ? 'ban' : 'remove';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        button.disabled = true;
                        if ((action === 'ban' || action === 'remove') && !confirm(action === 'ban' ? 'Ban this member from the Room?' : 'Remove this member from the Room?')) {
                            button.disabled = false;
                            return [2 /*return*/];
                        }
                        if (action === 'approve' || action === 'decline') {
                            return [4 /*yield*/, FX.client.rpc('frnxup_room_review_join_request', { p_room_id: roomId, p_user_id: targetId, p_action: action })];
                        }
                        else {
                            return [4 /*yield*/, FX.client.rpc('frnxup_room_member_action', { p_room_id: roomId, p_user_id: targetId, p_action: action })];
                        }
                    case 2:
                        result = _a.sent();
                        if (result.error) throw result.error;
                        FX.toast(action === 'approve' ? 'Member approved.' : action === 'decline' ? 'Join request declined.' : action === 'ban' ? 'Member banned.' : 'Member removed.');
                        return [4 /*yield*/, loadRoom()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error = _a.sent();
                        button.disabled = false;
                        FX.toast((error && error.message) || 'Room moderation could not be completed.');
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function leaveRoom() {
        var button = $('#join-room');
        if (!button || !roomId || !FX.client) return;
        button.disabled = true;
        button.textContent = 'Leaving…';
        FX.client.rpc('frnxup_room_leave', { p_room_id: roomId }).then(function (result) {
            if (result.error) throw result.error;
            FX.toast('You have left this Room.');
            return loadRoom();
        }).catch(function (error) {
            button.disabled = false;
            button.textContent = 'Leave Room';
            FX.toast((error && error.message) || 'Could not leave this Room.');
        });
    }
    function reportRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var reason, error, error_6;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id)) {
                            location.href = "/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search));
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, window.FrnxupPrompts.prompt('Why are you reporting this Room?')];
                    case 1:
                        reason = _b.sent();
                        if (!(reason === null || reason === void 0 ? void 0 : reason.trim()))
                            return [2 /*return*/];
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.client.from('reports').insert({
                                reporter_id: FX.user.id,
                                target_type: 'room',
                                target_id: roomId,
                                reason: reason.trim().slice(0, 1000)
                            })];
                    case 3:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        FX.toast('Room report submitted.');
                        return [3 /*break*/, 5];
                    case 4:
                        error_6 = _b.sent();
                        FX.toast(error_6.message || 'Your report could not be submitted.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function openCreateRoomModal() {
        var _a;
        if (!((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id)) {
            location.href = "/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search));
            return;
        }
        $('#room-msg').textContent = '';
        $('#room-modal').classList.add('open');
        $('#room-modal').setAttribute('aria-hidden', 'false');
        $('#room-name').focus();
    }
    function closeCreateRoomModal() {
        var _a, _b;
        (_a = $('#room-modal')) === null || _a === void 0 ? void 0 : _a.classList.remove('open');
        (_b = $('#room-modal')) === null || _b === void 0 ? void 0 : _b.setAttribute('aria-hidden', 'true');
    }
    function bindRoomList() {
        var _a, _b, _c, _d, _e, _f;
        (_a = $('#create-room')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', openCreateRoomModal);
        (_b = $('#room-form')) === null || _b === void 0 ? void 0 : _b.addEventListener('submit', createRoom);
        (_c = $('#search-rooms')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', loadRooms);
        (_d = $('#room-search')) === null || _d === void 0 ? void 0 : _d.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                loadRooms();
            }
        });
        var searchTimer = null;
        (_e = $('#room-search')) === null || _e === void 0 ? void 0 : _e.addEventListener('input', function () {
            if (searchTimer)
                clearTimeout(searchTimer);
            searchTimer = setTimeout(loadRooms, 280);
        });
        FX.qsa('[data-close]').forEach(function (button) { return button.addEventListener('click', closeCreateRoomModal); });
        (_f = $('#room-modal')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function (event) {
            if (event.target.id === 'room-modal')
                closeCreateRoomModal();
        });
        document.addEventListener('keydown', function (event) {
            var _a;
            if (event.key === 'Escape' && ((_a = $('#room-modal')) === null || _a === void 0 ? void 0 : _a.classList.contains('open')))
                closeCreateRoomModal();
        });
    }
    function bindRoomView() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
        var roomComposerEditor = $('#room-post-modal');
        var roomComposerForm = $('#room-message-form');
        if (roomComposerEditor && roomId) roomComposerEditor.setAttribute('data-fx-room-id', roomId);
        if (roomComposerForm && roomId) roomComposerForm.setAttribute('data-fx-room-id', roomId);
        (_a = $('#join-room')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { if (currentMembership && currentMembership.status === 'active' && currentMembership.role !== 'owner') leaveRoom(); else joinRoom(); });
        (_b = $('#room-composer-open')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () {
            var _a, _b;
            if ((currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) !== 'active') {
                FX.toast('Join this Room before posting.');
                return;
            }
            (_a = $('#room-post-modal')) === null || _a === void 0 ? void 0 : _a.classList.add('open');
            document.body.classList.add('fx-create-post-open');
            (_b = $('#room-message')) === null || _b === void 0 ? void 0 : _b.focus();
        });
        var closeRoomComposer = function () { var _a; (_a = $('#room-post-modal')) === null || _a === void 0 ? void 0 : _a.classList.remove('open'); document.body.classList.remove('fx-create-post-open'); };
        (_c = $('#room-post-close')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', closeRoomComposer);
        (_d = $('#room-post-dismiss')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', closeRoomComposer);
        (_e = $('#room-post-modal')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', function (event) { if (event.target.id === 'room-post-modal')
            closeRoomComposer(); });
        document.addEventListener('keydown', function (event) { var _a; if (event.key === 'Escape' && ((_a = $('#room-post-modal')) === null || _a === void 0 ? void 0 : _a.classList.contains('open')))
            closeRoomComposer(); });
        (_f = $('#room-message-form')) === null || _f === void 0 ? void 0 : _f.addEventListener('submit', sendRoomMessage);
        (_g = $('#room-message-media')) === null || _g === void 0 ? void 0 : _g.addEventListener('change', renderRoomMediaPreview);
        (_h = $('#invite-member')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', inviteMember);
        (_j = $('#room-moderation')) === null || _j === void 0 ? void 0 : _j.addEventListener('click', handleModeration);
        (_k = $('#report-room')) === null || _k === void 0 ? void 0 : _k.addEventListener('click', reportRoom);
        (_l = $('#room-messages')) === null || _l === void 0 ? void 0 : _l.addEventListener('click', function (event) {
            var edit = event.target.closest('[data-room-edit]');
            if (edit) {
                var editUrl = new URL('/post-edit.html', location.origin);
                editUrl.searchParams.set('kind', 'room'); editUrl.searchParams.set('id', edit.getAttribute('data-room-edit'));
                editUrl.searchParams.set('room_id', edit.getAttribute('data-room-id') || roomId);
                editUrl.searchParams.set('return', location.pathname + location.search + location.hash);
                location.href = editUrl.toString(); return;
            }
            var button = event.target.closest('[data-room-comment]');
            if (!button) return;
            if (!window.FrnxupComments) { FX.toast('Room comments are unavailable. Refresh and try again.'); return; }
            window.FrnxupComments.openModal({ type: 'room', contextId: button.dataset.roomComment, title: 'Room comments' });
        });
    }
    function roomInitializationDiagnostic(error, stage) {
        var fields = ['Stage: ' + stage];
        if (error === undefined) fields.push('Rejection reason: undefined (a startup operation rejected without an error value; inspect the reported stage)');
        else if (error === null) fields.push('Rejection reason: null (the failing operation did not provide an error value)');
        else {
            function add(label, value) { if (value !== undefined && value !== null && String(value).trim()) fields.push(label + ': ' + String(value).slice(0, 1600)); }
            add('Error name', error.name);
            add('Message', error.message);
            add('Code', error.code);
            add('Details', error.details);
            add('Hint', error.hint);
            add('Status', error.status);
            add('Cause', error.cause && (error.cause.message || error.cause));
            if (error.stack) add('Stack', error.stack);
            if (fields.length === 1) {
                try { fields.push('Raw error: ' + JSON.stringify(error)); }
                catch (_) { fields.push('Raw error: ' + String(error)); }
            }
        }
        return fields.join(' · ');
    }
    function initialize() {
        return __awaiter(this, void 0, void 0, function () {
            var error_7, host, host;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 5, , 6]);
                        if (!FX.client)
                            throw new Error('Frnxup is not connected to Supabase. Check the site configuration.');
                        roomStartupStage = 'loading signed-in user';
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _b.sent();
                        if (!FX.user) return [3 /*break*/, 3];
                        roomStartupStage = 'loading user profile';
                        return [4 /*yield*/, FX.loadProfile()];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3: roomStartupStage = 'loading site settings';
                        return [4 /*yield*/, FX.loadSettings()];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_7 = _b.sent();
                        host = $('#rooms-list') || $('#room-messages');
                        if (host)
                            FXStates.fail(host, error_7 || new Error('Startup failed without an error value.'), { retry: function () { return location.reload(); }, title: 'Rooms could not be initialized', showDetail: true, message: roomInitializationDiagnostic(error_7, roomStartupStage) });
                        return [2 /*return*/];
                    case 6:
                        if (FX.settings.rooms_enabled === false) {
                            host = $('#rooms-list') || $('#room-messages');
                            if (host)
                                FXStates.render(host, 'unavailable', {
                                    title: 'Rooms are temporarily disabled',
                                    message: 'Frnxup administrators have temporarily turned off community Rooms.'
                                });
                            if ($('#create-room'))
                                $('#create-room').disabled = true;
                            if ($('#join-room'))
                                $('#join-room').disabled = true;
                            return [2 /*return*/];
                        }
                        if (!pageIsRoomList) return [3 /*break*/, 8];
                        roomStartupStage = 'binding Room list controls';
                        bindRoomList();
                        roomStartupStage = 'loading Room list from Supabase (rooms query)';
                        return [4 /*yield*/, loadRooms()];
                    case 7:
                        _b.sent();
                        return [2 /*return*/];
                    case 8:
                        if (!pageIsRoomView) return [3 /*break*/, 10];
                        roomStartupStage = 'binding selected Room view controls';
                        bindRoomView();
                        roomStartupStage = 'starting selected Room view';
                        if (!roomId) {
                            setRoomUnavailable('No Room was selected. Return to Rooms and choose a community.');
                            return [2 /*return*/];
                        }
                        if (!((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id)) {
                            FXStates.render($('#room-messages'), 'auth', {
                                title: 'Sign in to join this Room',
                                message: 'Room conversations are available to signed-in members.',
                                href: "/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search))
                            });
                            $('#join-room').disabled = true;
                            setMessageComposerEnabled(false);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, roomStartupAwait(loadRoom(), 'starting selected Room view (loadRoom entry)')];
                    case 9:
                        _b.sent();
                        _b.label = 10;
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    window.addEventListener('online', function () {
        if (pageIsRoomView && (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) === 'active') {
            realtimeRetryCount = 0;
            connectRoomRealtime();
            loadRoomMessages();
        }
        if (pageIsRoomList)
            loadRooms();
    });
    window.addEventListener('offline', function () {
        if (pageIsRoomView)
            setConnectionStatus('Offline — waiting for connection', 'error');
    });
    window.addEventListener('beforeunload', function () {
        realtimeShouldRun = false;
        clearRealtimeTimers();
        if (realtimeChannel && FX.client)
            FX.client.removeChannel(realtimeChannel);
    });
    window.addEventListener('error', function (event) {
        console.error('[Frnxup Rooms] Window error:', event.error || event.message || event);
    });
    window.addEventListener('unhandledrejection', function (event) {
        console.error('[Frnxup Rooms] Unhandled promise rejection:', event.reason);
    });
    document.addEventListener('DOMContentLoaded', function () {
        initialize().catch(function (error) {
            var host = $('#rooms-list') || $('#room-messages');
            var diagnostic = roomInitializationDiagnostic(error, roomStartupStage || 'unknown Room startup operation');
            console.error('[Frnxup Rooms] Unhandled startup failure:', error, diagnostic);
            if (host)
                FXStates.fail(host, error || new Error('Startup rejected without an error value.'), { retry: function () { return location.reload(); }, title: 'Rooms could not be initialized', showDetail: true, message: diagnostic });
            else
                FX.toast(diagnostic);
        });
    }, { once: true });
})();
