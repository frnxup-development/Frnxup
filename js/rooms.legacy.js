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
    var $ = function (selector) { return document.querySelector(selector); };
    var roomId = new URLSearchParams(location.search).get('id');
    var pageIsRoomList = Boolean($('#rooms-list'));
    var pageIsRoomView = Boolean($('#room-title'));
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
                            .select('id,name,description,category,visibility,member_count,created_at,created_by,cover_path')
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
                            return "\n        <article class=\"card fx-room-card\">\n          <a class=\"fx-room-card-cover\" href=\"view.html?id=".concat(encodeURIComponent(room.id), "\" data-room-cover-path=\"", esc(room.cover_path || ''), "\"><span class=\"fx-room-cover-placeholder\"><b>FRNXUP ROOM</b><small>Connect · Share · Belong</small></span></a>\n          <div class=\"fx-room-card-top\">\n            <div class=\"fx-room-symbol\" aria-hidden=\"true\">#</div>\n            <div class=\"fx-room-card-title\">\n              <h2>").concat(esc(room.name), "</h2>\n              <small>").concat(esc(category), " \u00B7 ").concat(count.toLocaleString(), " ").concat(count === 1 ? 'member' : 'members', "</small>\n            </div>\n          </div>\n          <p class=\"fx-room-card-description\">").concat(esc(room.description || 'A Frnxup community Room.'), "</p>\n          <div class=\"fx-room-card-tags\">\n            <span class=\"tag\">").concat(esc(category), "</span>\n            <span class=\"tag\">").concat(visibility, "</span>\n          </div>\n          <a class=\"button primary\" href=\"view.html?id=").concat(encodeURIComponent(room.id), "\">Open Room</a>\n        </article>");
                        }).join('');
                        (data || []).forEach(function (room) { if (!room.cover_path) return; FX.mediaUrl(room.cover_path).then(function (url) { var anchor = host.querySelector('[data-room-cover-path="' + room.cover_path.replace(/\"/g, '') + '"]'); if (anchor && url) { anchor.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(room.name) + ' cover" loading="lazy">'; } }).catch(function () {}); });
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
                        canModerate = (currentMembership === null || currentMembership === void 0 ? void 0 : currentMembership.status) === 'active'
                            && (['owner', 'moderator'].includes(currentMembership.role) || ['owner', 'admin'].includes((_b = FX.profile) === null || _b === void 0 ? void 0 : _b.role));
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
                                        return [4 /*yield*/, FX.client.from('room_messages')
                                                .select('id,body,status,created_at,user_id,profiles(username,display_name)')
                                                .eq('room_id', roomId)
                                                .eq('status', 'published')
                                                .order('created_at', { ascending: false })
                                                .limit(150).then(function (result) {
                                                    if (!result.error) return result;
                                                    console.warn('Room message profile join failed; retrying the message query without embedded profiles.', result.error);
                                                    return FX.client.from('room_messages').select('id,body,status,created_at,user_id').eq('room_id', roomId).eq('status', 'published').order('created_at', { ascending: false }).limit(150).then(function (fallback) { return fallback.error ? result : fallback; });
                                                })];
                                    case 1:
                                        _a = _h.sent(), data = _a.data, error = _a.error;
                                        if (error) {
                                            FXStates.fail(host, error, { retry: loadRoomMessages, title: 'Room messages could not be loaded' });
                                            return [2 /*return*/];
                                        }
                                        messages = (data || []).reverse();
                                        linkedMessageId = new URLSearchParams(location.search).get('message');
                                        if (!(linkedMessageId && !messages.some(function (message) { return message.id === linkedMessageId; }))) return [3 /*break*/, 3];
                                        return [4 /*yield*/, FX.client.from('room_messages')
                                                .select('id,body,status,created_at,user_id,profiles(username,display_name)')
                                                .eq('id', linkedMessageId).eq('room_id', roomId).eq('status', 'published').maybeSingle()];
                                    case 2:
                                        linkedMessage = (_h.sent()).data;
                                        if (linkedMessage) {
                                            messages.push(linkedMessage);
                                            messages.sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
                                        }
                                        _h.label = 3;
                                    case 3:
                                        roomActionCounts = ((_e = window.FXPostReactions) === null || _e === void 0 ? void 0 : _e.loadRoomCounts(messages.map(function (message) { return message.id; }))) || new Map();
                                        return [4 /*yield*/, roomActionCounts];
                                    case 4:
                                        roomCounts = _h.sent();
                                        mediaByMessage = new Map();
                                        if (!messages.length) return [3 /*break*/, 6];
                                        return [4 /*yield*/, FX.client.from('room_message_media')
                                                .select('id,room_message_id,media_path,media_type,sort_order')
                                                .in('room_message_id', messages.map(function (message) { return message.id; })).order('sort_order', { ascending: true })];
                                    case 5:
                                        mediaResult = _h.sent();
                                        if (mediaResult.error) {
                                            console.warn('Room media lookup failed; displaying text messages without attachments.', mediaResult.error);
                                            mediaResult.data = [];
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
                                    case 6:
                                        if (!!messages.length) return [3 /*break*/, 7];
                                        FXStates.empty(host, { title: 'Start the conversation', message: 'No messages have been posted in this Room yet.' });
                                        return [3 /*break*/, 9];
                                    case 7: return [4 /*yield*/, Promise.all(messages.map(function (message) { return __awaiter(_this, void 0, void 0, function () {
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
                                                        return [4 /*yield*/, Promise.all(mediaRows.map(function (row) { return FX.mediaUrl(row.media_path).catch(function (mediaUrlError) { console.warn('A Room attachment could not be signed; keeping the message visible.', mediaUrlError); return ''; }); }))];
                                                    case 1:
                                                        mediaUrls = _b.sent();
                                                        mediaItems = mediaRows.map(function (row, index) { return ({ id: row.id, path: row.media_path, media_path: row.media_path, url: mediaUrls[index], type: row.media_type, name: "room-".concat(message.id, "-").concat(row.sort_order, ".").concat((row.media_path.split('.').pop() || (row.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); });
                                                        mediaBlock = '';
                                                        if (!(mediaItems.length > 1 && window.FXPostMediaInteractions)) return [3 /*break*/, 3];
                                                        return [4 /*yield*/, Promise.resolve().then(function () { return window.FXPostMediaInteractions.render(mediaItems, { scope: 'room', roomId: roomId, messageId: message.id, title: 'Room photos and videos', hideTileActions: true }); }).catch(function (galleryError) { console.warn('Room gallery could not render; keeping the message visible.', galleryError); return ''; })];
                                                    case 2:
                                                        mediaBlock = _b.sent();
                                                        _b.label = 3;
                                                    case 3:
                                                        if (!mediaBlock && mediaItems.length > 1 && window.FXMediaTools) {
                                                            mediaBlock = window.FXMediaTools.collage(mediaItems, 'room-' + message.id, 'Room photos and videos');
                                                        }
                                                        if (!mediaBlock && mediaItems.length === 1 && mediaItems[0].url) {
                                                            item = mediaItems[0];
                                                            mediaBlock = "<div class=\"fx-room-message-media\">".concat(item.type === 'video' ? "<video src=\"".concat(esc(item.url), "\" controls playsinline preload=\"metadata\"></video>") : "<img src=\"".concat(esc(item.url), "\" loading=\"lazy\" alt=\"Room photo\">"), "</div>");
                                                        }
                                                        roomActions = ((_a = window.FXPostReactions) === null || _a === void 0 ? void 0 : _a.roomMarkup(message.id, roomId, roomCounts.get(message.id) || {})) || '';
                                                        visibleRoomActions = mediaItems.length > 1 && mediaBlock ? '' : roomActions;
                                                        return [2 /*return*/, "\n            <article class=\"fx-room-message\" id=\"room-message-".concat(esc(message.id), "\" data-room-post=\"").concat(esc(message.id), "\" data-room-owner=\"").concat(esc(message.user_id || ''), "\">\n              <button type=\"button\" class=\"fx-room-message-more\" data-room-menu=\"").concat(esc(message.id), "\" aria-label=\"Room post options\" title=\"Room post options\">•••</button>\n              <b class=\"fx-room-message-author\">").concat(esc(author), "</b>\n              <div class=\"fx-room-message-body\">").concat(esc(message.body), "</div>\n              ").concat(mediaBlock, "\n              <div class=\"fx-room-message-tools\">\n                <time datetime=\"").concat(esc(message.created_at), "\" title=\"").concat(esc(time), "\">").concat(esc(FX.relative(message.created_at)), "</time>\n              </div>\n              ").concat(visibleRoomActions, "\n            </article>")];
                                                }
                                            });
                                        }); }))];
                                    case 8:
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
                                    case 9:
                                        host.dataset.fxFirstPaint = 'true';
                                        return [2 /*return*/];
                                }
                            });
                        }); })();
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 3, 4]);
                        return [4 /*yield*/, messageLoadPromise];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        messageLoadPromise = null;
                        if (messageLoadQueued) {
                            messageLoadQueued = false;
                            loadRoomMessages();
                        }
                        return [7 /*endfinally*/];
                    case 4: return [2 /*return*/];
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
                        if (!(realtimeChannel && FX.client)) return [3 /*break*/, 4];
                        oldChannel = realtimeChannel;
                        realtimeChannel = null;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.removeChannel(oldChannel)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _1 = _a.sent();
                        return [3 /*break*/, 4];
                    case 4:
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
        if (messageRefreshTimer)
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
                        if (!realtimeChannel) return [3 /*break*/, 5];
                        oldChannel = realtimeChannel;
                        realtimeChannel = null;
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.client.removeChannel(oldChannel)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _2 = _a.sent();
                        return [3 /*break*/, 5];
                    case 5:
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
                                loadRoomMessages();
                            }
                            else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
                                setConnectionStatus('Live connection interrupted', 'warning');
                                scheduleRealtimeReconnect();
                            }
                        });
                        return [3 /*break*/, 7];
                    case 6:
                        realtimeConnecting = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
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
    function updateRoomCoverDisplay(path) {
        var hero = $('#room-cover-hero'), image = $('#room-cover-image');
        if (!hero || !image) return Promise.resolve();
        if (!path) { image.hidden = true; image.removeAttribute('src'); hero.classList.add('has-no-cover'); return Promise.resolve(); }
        return FX.mediaUrl(path).then(function (url) {
            if (url) { image.src = url; image.hidden = false; hero.classList.remove('has-no-cover'); }
            else { image.hidden = true; hero.classList.add('has-no-cover'); }
        }).catch(function (error) { console.warn('Room cover could not be signed.', error); image.hidden = true; hero.classList.add('has-no-cover'); });
    }
    function changeRoomCover(event) {
        var input = event && event.target ? event.target : $('#room-cover-input'), file = input && input.files && input.files[0];
        if (!file) return;
        var isOwner = currentRoom && FX.user && currentRoom.created_by === FX.user.id;
        var isAdmin = FX.profile && ['admin', 'owner'].indexOf(FX.profile.role) >= 0;
        if (!isOwner && !isAdmin) { FX.toast('Only the Room owner or a Frnxup administrator can change this cover.'); input.value = ''; return; }
        input.disabled = true;
        var uploadedPath = '';
        FX.upload(file, 'covers').then(function (path) {
            uploadedPath = path;
            return FX.client.from('rooms').update({ cover_path: path }).eq('id', roomId).select('id,cover_path').maybeSingle();
        }).then(function (result) {
            if (result.error) throw result.error;
            if (!result.data) throw new Error('The Room cover was not updated. Check your Room permissions.');
            currentRoom.cover_path = uploadedPath;
            return updateRoomCoverDisplay(uploadedPath);
        }).then(function () { FX.toast('Room cover photo updated.'); }).catch(function (error) {
            if (uploadedPath) FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () {});
            FX.toast(error.message || 'Room cover could not be updated.');
        }).then(function () { input.disabled = false; input.value = ''; }, function () { input.disabled = false; input.value = ''; });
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
                                        return [4 /*yield*/, FX.client.rpc('frnxup_room_preview', { p_room_id: roomId }).then(function (result) {
                                            if (!result.error) return result;
                                            console.warn('Room preview RPC unavailable; trying the Room record directly.', result.error);
                                            return FX.client.from('rooms').select('id,name,description,category,visibility,status,created_by,member_count,created_at,cover_path').eq('id', roomId).eq('status', 'active').maybeSingle();
                                        })];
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
                                        return [4 /*yield*/, FX.client.from('room_members')
                                                .select('room_id,user_id,status,role')
                                                .eq('room_id', roomId)
                                                .eq('user_id', FX.user.id)
                                                .maybeSingle()];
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
                                        var roomCoverEdit = $('#room-cover-edit');
                                        if (roomCoverEdit) roomCoverEdit.hidden = !(room.created_by === (FX.user && FX.user.id) || (FX.profile && ['admin', 'owner'].indexOf(FX.profile.role) >= 0));
                                        if (room.cover_path) updateRoomCoverDisplay(room.cover_path);
                                        else FX.client.from('rooms').select('cover_path').eq('id', roomId).maybeSingle().then(function (coverResult) { if (!coverResult.error && coverResult.data) { currentRoom.cover_path = coverResult.data.cover_path || null; updateRoomCoverDisplay(currentRoom.cover_path); } });
                                        joinButton = $('#join-room');
                                        isActive = (membership === null || membership === void 0 ? void 0 : membership.status) === 'active';
                                        if (joinButton) {
                                            joinButton.disabled = isActive || (membership === null || membership === void 0 ? void 0 : membership.status) === 'pending' || (membership === null || membership === void 0 ? void 0 : membership.status) === 'banned';
                                            if (isActive)
                                                joinButton.textContent = '✓ Joined';
                                            else if ((membership === null || membership === void 0 ? void 0 : membership.status) === 'pending')
                                                joinButton.textContent = 'Request pending';
                                            else if ((membership === null || membership === void 0 ? void 0 : membership.status) === 'banned')
                                                joinButton.textContent = 'Access blocked';
                                            else
                                                joinButton.textContent = room.visibility === 'private' ? 'Request to join' : 'Join Room';
                                        }
                                        setMessageComposerEnabled(isActive);
                                        if (!isActive) return [3 /*break*/, 9];
                                        return [4 /*yield*/, loadRoomMembers()];
                                    case 4:
                                        _e.sent();
                                        return [4 /*yield*/, loadRoomMessages()];
                                    case 5:
                                        _e.sent();
                                        canModerate = ['owner', 'moderator'].includes(membership.role)
                                            || ['owner', 'admin'].includes((_d = FX.profile) === null || _d === void 0 ? void 0 : _d.role);
                                        $('#invite-member').hidden = !canModerate;
                                        $('#room-moderation').hidden = !canModerate;
                                        if (!canModerate) return [3 /*break*/, 7];
                                        return [4 /*yield*/, loadPendingRequests()];
                                    case 6:
                                        _e.sent();
                                        _e.label = 7;
                                    case 7: return [4 /*yield*/, ensureRealtime()];
                                    case 8:
                                        _e.sent();
                                        return [3 /*break*/, 12];
                                    case 9: return [4 /*yield*/, stopRoomRealtime()];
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
            var input, body, roomLocation, musicTrackId, mediaInput, files, button, topButton, uploaded, messageId, files_1, files_1_1, file, path, e_2_1, _a, message, error, musicError, rows, mediaError, roomLocationInput, roomEditor, messageText, error_3, _3, _4, composerTrigger;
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
                            .insert({ room_id: roomId, user_id: FX.user.id, body: body || (files.length ? 'Shared photos and videos' : 'Shared a soundtrack') })
                            .select('id').single()];
                    case 10:
                        _a = _h.sent(), message = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        messageId = message.id;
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
            var button, approveId, declineId, banId, removeId, targetId, error, error, isBan, error, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('button');
                        if (!button)
                            return [2 /*return*/];
                        approveId = button.dataset.roomApprove;
                        declineId = button.dataset.roomDecline;
                        banId = button.dataset.roomBan;
                        removeId = button.dataset.roomRemove;
                        targetId = approveId || declineId || banId || removeId;
                        if (!targetId)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 10, , 11]);
                        button.disabled = true;
                        if (!approveId) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('room_members').update({ status: 'active' }).eq('room_id', roomId).eq('user_id', approveId)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        FX.toast('Member approved.');
                        return [3 /*break*/, 8];
                    case 3:
                        if (!declineId) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('room_members').delete().eq('room_id', roomId).eq('user_id', declineId)];
                    case 4:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        FX.toast('Join request declined.');
                        return [3 /*break*/, 8];
                    case 5:
                        if (!(banId || removeId)) return [3 /*break*/, 8];
                        isBan = Boolean(banId);
                        return [4 /*yield*/, window.FrnxupPrompts.confirm(isBan ? 'Ban this member from the Room?' : 'Remove this member from the Room?')];
                    case 6:
                        if (!(_a.sent())) {
                            button.disabled = false;
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('room_members')
                                .update({ status: isBan ? 'banned' : 'removed' })
                                .eq('room_id', roomId)
                                .eq('user_id', targetId)];
                    case 7:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        FX.toast(isBan ? 'Member banned.' : 'Member removed.');
                        _a.label = 8;
                    case 8: return [4 /*yield*/, loadRoom()];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 11];
                    case 10:
                        error_5 = _a.sent();
                        button.disabled = false;
                        FX.toast(error_5.message || 'Room moderation could not be completed.');
                        return [3 /*break*/, 11];
                    case 11: return [2 /*return*/];
                }
            });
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
        (_a = $('#join-room')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', joinRoom);
        var roomCoverInput = $('#room-cover-input'); if (roomCoverInput) roomCoverInput.addEventListener('change', changeRoomCover);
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
            var menuButton = event.target.closest('[data-room-menu]');
            if (menuButton) {
                event.preventDefault(); event.stopPropagation();
                closeRoomPostSheet();
                var card = menuButton.closest('[data-room-post]');
                openRoomPostSheet(menuButton.getAttribute('data-room-menu'), card ? card.getAttribute('data-room-owner') : '');
                return;
            }
            var button = event.target.closest('[data-room-comment]');
            if (!button) return;
            if (!window.FrnxupComments) {
                FX.toast('Room comments are unavailable. Refresh and try again.');
                return;
            }
            window.FrnxupComments.openModal({ type: 'room', contextId: button.dataset.roomComment, title: 'Room comments' });
        });
        document.addEventListener('click', function (event) {
            var roomSetting = event.target.closest ? event.target.closest('[data-room-comment-setting]') : null;
            if (roomSetting) {
                event.preventDefault();
                var settingSheet = roomSetting.closest('.fx-post-action-sheet');
                var settingMessageId = settingSheet && settingSheet.getAttribute('data-room-message-id');
                var nextComments = roomSetting.getAttribute('data-room-comment-setting') === 'members';
                closeRoomPostSheet();
                if (!settingMessageId || !FX.user) return;
                FX.client.from('room_messages').update({ comments_enabled: nextComments }).eq('id', settingMessageId).eq('user_id', FX.user.id).select('id').maybeSingle().then(function (result) {
                    if (result.error) throw result.error;
                    if (!result.data) throw new Error('Only the Room post author can change its comment settings.');
                    FX.toast(nextComments ? 'Room members can comment on this post.' : 'Comments are turned off for this Room post.');
                }).catch(function (error) { FX.toast(error.message || 'The Room comment setting could not be saved.'); });
                return;
            }
            var tagSave = event.target.closest ? event.target.closest('[data-room-tag-save]') : null;
            if (tagSave) { event.preventDefault(); saveRoomPostTags(tagSave); return; }
            var roomAction = event.target.closest ? event.target.closest('[data-room-action]') : null;
            if (roomAction) {
                event.preventDefault();
                var actionName = roomAction.getAttribute('data-room-action');
                var sheet = roomAction.closest('.fx-post-action-sheet');
                var messageId = sheet && sheet.getAttribute('data-room-message-id');
                var actionRoomId = sheet && sheet.getAttribute('data-room-id') || roomId;
                var muted = roomAction.getAttribute('data-muted') === '1';
                var saved = roomAction.getAttribute('data-saved') === '1';
                closeRoomPostSheet();
                if (!messageId || !FX.user) return;
                if (actionName === 'delete') {
                    Promise.resolve(window.FrnxupPrompts.confirm('Delete this Room post permanently?')).then(function (confirmed) {
                        if (!confirmed) return;
                        return FX.client.from('room_messages').delete().eq('id', messageId).eq('user_id', FX.user.id).then(function (result) {
                            if (result.error) throw result.error;
                            FX.toast('Room post deleted.');
                            return loadRoomMessages();
                        });
                    }).catch(function (error) { FX.toast(error.message || 'Room post could not be deleted.'); });
                } else if (actionName === 'copy-link' || actionName === 'share') {
                    var roomPostUrl = new URL('/Rooms/view.html', location.origin);
                    roomPostUrl.searchParams.set('id', actionRoomId); roomPostUrl.searchParams.set('message', messageId);
                    var link = roomPostUrl.toString();
                    if (actionName === 'share' && navigator.share) {
                        navigator.share({ title: 'Frnxup Room post', text: 'See this Room post on Frnxup', url: link }).catch(function (error) {
                            if (error && error.name !== 'AbortError') return copyRoomText(link).then(function () { FX.toast('Room post link copied.'); });
                        });
                    } else copyRoomText(link).then(function () { FX.toast('Room post link copied.'); }).catch(function (error) { FX.toast(error.message || 'Link could not be copied.'); });
                } else if (actionName === 'mute-notifications') {
                    if (muted) {
                        FX.client.from('frnxup_notification_mutes').delete().eq('user_id', FX.user.id).eq('target_type', 'room').eq('target_id', actionRoomId).then(function (result) {
                            if (result.error) throw result.error; FX.toast('Room notifications are on again.');
                        }).catch(function (error) { FX.toast(error.message || 'Room notifications could not be updated.'); });
                    } else {
                        FX.client.from('frnxup_notification_mutes').insert({ user_id: FX.user.id, target_type: 'room', target_id: actionRoomId }).then(function (result) {
                            if (result.error && result.error.code !== '23505') throw result.error; FX.toast('Room notifications are turned off.');
                        }).catch(function (error) { FX.toast(error.message || 'Room notifications could not be updated.'); });
                    }
                } else if (actionName === 'save') {
                    var saveQuery = FX.client.from('frnxup_saved_room_messages');
                    if (saved) saveQuery.delete().eq('user_id', FX.user.id).eq('room_message_id', messageId).then(function (result) {
                        if (result.error) throw result.error; FX.toast('Room post removed from Saved.');
                    }).catch(function (error) { FX.toast(error.message || 'Saved Room post could not be removed.'); });
                    else saveQuery.insert({ user_id: FX.user.id, room_message_id: messageId }).then(function (result) {
                        if (result.error && result.error.code !== '23505') throw result.error; FX.toast('Room post saved.');
                    }).catch(function (error) { FX.toast(error.message || 'Room post could not be saved.'); });
                } else if (actionName === 'who-can-comment') {
                    openRoomCommentSheet(messageId, roomAction.getAttribute('data-comments-enabled') !== '0');
                } else if (actionName === 'review-privacy') {
                    openRoomPrivacySheet(messageId);
                } else if (actionName === 'edit') {
                    FX.client.from('room_messages').select('body').eq('id', messageId).eq('user_id', FX.user.id).maybeSingle().then(function (result) {
                        if (result.error) throw result.error;
                        if (!result.data) throw new Error('You can only edit your own Room post.');
                        return Promise.resolve(window.FrnxupPrompts.prompt('Edit your Room post', result.data.body || ''));
                    }).then(function (body) {
                        if (body === null || body === undefined) return;
                        return FX.client.from('room_messages').update({ body: body.trim() }).eq('id', messageId).eq('user_id', FX.user.id).then(function (result) {
                            if (result.error) throw result.error; FX.toast('Room post updated.'); return loadRoomMessages();
                        });
                    }).catch(function (error) { FX.toast(error.message || 'Room post could not be edited.'); });
                } else if (actionName === 'tag-photo') {
                    openRoomTagPicker(messageId, actionRoomId);
                } else if (actionName === 'report') {
                    Promise.resolve(window.FrnxupPrompts.prompt('Why are you reporting this Room post?')).then(function (reason) {
                        if (!reason || !reason.trim()) return;
                        return FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'room', target_id: actionRoomId, reason: reason.trim() });
                    }).then(function (result) { if (result && result.error) throw result.error; if (result) FX.toast('Report sent to the moderation team.'); })
                      .catch(function (error) { FX.toast(error.message || 'The report could not be sent.'); });
                }
                return;
            }
            if (event.target.closest && event.target.closest('[data-post-sheet-close]')) closeRoomPostSheet();
        });
        document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeRoomPostSheet(); });
    }
    function roomActionIcon(name) {
        var paths = {
            mute: '<path d="M9 18h6M10 22h4M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/><path d="m4 4 16 16"/>',
            unmute: '<path d="M9 18h6M10 22h4M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/>',
            save: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/>',
            people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3 3 0 0 1 0 5.8M18 14c1.9.8 3 2.5 3 5"/>',
            tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
            privacy: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
            edit: '<path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z"/>',
            copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
            share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/>',
            trash: '<path d="M4 7h16M10 11v7M14 11v7M6 7l1 14h10l1-14M9 7V4h6v3"/>'
        };
        return '<span class="fx-post-sheet-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + (paths[name] || paths.copy) + '</svg></span>';
    }
    function copyRoomText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
        var field = document.createElement('textarea'); field.value = text; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select();
        var copied = false; try { copied = document.execCommand('copy'); } catch (_) { copied = false; } document.body.removeChild(field);
        return copied ? Promise.resolve() : Promise.reject(new Error('Copy is unavailable in this browser.'));
    }
    function roomMenuItem(action, label, iconName, extra, danger) {
        return '<button type="button" data-room-action="' + action + '"' + (danger ? ' class="menu-danger"' : '') + (extra || '') + '>' + roomActionIcon(iconName) + '<span>' + label + '</span></button>';
    }
    function closeRoomPostSheet() {
        var sheets = document.querySelectorAll('.fx-post-action-overlay[data-room-sheet],.fx-post-action-overlay[data-room-sub-sheet]');
        Array.prototype.forEach.call(sheets, function (sheet) { if (sheet.parentNode) sheet.parentNode.removeChild(sheet); });
        document.body.classList.remove('fx-post-sheet-open');
    }
    function openRoomCommentSheet(messageId, enabled) {
        var html = '<div class="fx-post-action-overlay" data-room-sub-sheet><button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close comment settings"></button><section class="post-menu fx-post-action-sheet fx-post-settings-sheet" role="dialog" aria-modal="true" aria-label="Who can comment on this Room post?" data-room-message-id="' + esc(messageId) + '"><div class="fx-post-sheet-handle" aria-hidden="true"></div><header class="fx-post-settings-heading"><h3>Who can comment on this Room post?</h3><p>Room posts can be commented on by active Room members.</p></header><div class="fx-post-sheet-items fx-post-setting-options"><button type="button" data-room-comment-setting="members" class="' + (enabled ? 'is-selected' : '') + '">' + roomActionIcon('people') + '<span class="fx-post-setting-copy"><b>Room members</b><small>Active members of this Room can comment.</small></span>' + (enabled ? '<span class="fx-post-setting-selected">Selected</span>' : '') + '</button><button type="button" data-room-comment-setting="no_one" class="' + (!enabled ? 'is-selected' : '') + '">' + roomActionIcon('people') + '<span class="fx-post-setting-copy"><b>No one</b><small>Turn comments off for this Room post.</small></span>' + (!enabled ? '<span class="fx-post-setting-selected">Selected</span>' : '') + '</button></div></section></div>';
        document.body.insertAdjacentHTML('beforeend', html); document.body.classList.add('fx-post-sheet-open');
    }
    function openRoomPrivacySheet(messageId) {
        var visibility = currentRoom && currentRoom.visibility ? String(currentRoom.visibility) : 'Room members';
        var label = visibility === 'public' ? 'Public Room' : visibility === 'private' ? 'Private Room' : visibility;
        var html = '<div class="fx-post-action-overlay" data-room-sub-sheet><button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close privacy information"></button><section class="post-menu fx-post-action-sheet fx-post-settings-sheet" role="dialog" aria-modal="true" aria-label="Review Room privacy" data-room-message-id="' + esc(messageId) + '"><div class="fx-post-sheet-handle" aria-hidden="true"></div><header class="fx-post-settings-heading"><h3>Review Room privacy</h3><p>This Room post follows the privacy of its Room.</p></header><div class="fx-post-sheet-items"><div class="fx-room-privacy-summary">' + roomActionIcon('privacy') + '<span class="fx-post-setting-copy"><b>' + label + '</b><small>' + (visibility === 'public' ? 'People can discover the Room. Posting and comments still follow Room membership.' : 'Only active Room members can view and interact with posts.') + '</small></span></div></div><footer class="fx-post-tag-footer"><button type="button" data-post-sheet-close>Done</button></footer></section></div>';
        document.body.insertAdjacentHTML('beforeend', html); document.body.classList.add('fx-post-sheet-open');
    }
    function openRoomTagPicker(messageId, activeRoomId) {
        var card = document.querySelector('[data-room-post="' + messageId + '"]');
        if (!card || !card.querySelector('img,video')) { FX.toast('Add a photo to this Room post before tagging members.'); return; }
        Promise.all([
            FX.client.from('room_members').select('user_id').eq('room_id', activeRoomId).eq('status', 'active'),
            FX.client.from('frnxup_room_message_tags').select('tagged_user_id').eq('room_message_id', messageId),
            FX.client.from('friendships').select('user_a,user_b').or('user_a.eq.' + FX.user.id + ',user_b.eq.' + FX.user.id)
        ]).then(function (results) {
            if (results[0].error) throw results[0].error; if (results[1].error) throw results[1].error; if (results[2].error) throw results[2].error;
            var friendIds = Object.create(null);
            (results[2].data || []).forEach(function (row) { friendIds[row.user_a === FX.user.id ? row.user_b : row.user_a] = true; });
            var ids = (results[0].data || []).map(function (row) { return row.user_id; }).filter(function (id) { return id !== FX.user.id && friendIds[id]; });
            var existing = (results[1].data || []).map(function (row) { return row.tagged_user_id; });
            if (!ids.length) { FX.toast('No other Room members who are your friends are available to tag.'); return; }
            return FX.client.from('profiles').select('id,username,display_name').in('id', ids).eq('account_status', 'active').order('display_name', { ascending: true }).then(function (profiles) {
                if (profiles.error) throw profiles.error;
                var html = '<div class="fx-post-action-overlay" data-room-sub-sheet><button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close Room photo tagging"></button><section class="post-menu fx-post-action-sheet fx-post-tag-sheet" role="dialog" aria-modal="true" aria-label="Tag Room photo" data-room-message-id="' + esc(messageId) + '" data-existing-tags="' + esc(JSON.stringify(existing)) + '"><div class="fx-post-sheet-handle" aria-hidden="true"></div><header class="fx-post-settings-heading"><h3>Tag photo</h3><p>Select active Room members who appear in this photo.</p></header><input class="fx-post-tag-search" type="search" data-room-tag-search placeholder="Search Room members" aria-label="Search Room members"><div class="fx-post-tag-list">';
                (profiles.data || []).forEach(function (person) {
                    var name = person.display_name || person.username || 'Room member';
                    html += '<label class="fx-post-tag-row" data-room-tag-search-text="' + esc((name + ' ' + (person.username || '')).toLowerCase()) + '"><input type="checkbox" data-room-tag-user="' + esc(person.id) + '" ' + (existing.indexOf(person.id) >= 0 ? 'checked' : '') + '><span><b>' + esc(name) + '</b><small>@' + esc(person.username || 'member') + '</small></span></label>';
                });
                html += '</div><footer class="fx-post-tag-footer"><button type="button" data-post-sheet-close>Cancel</button><button type="button" class="fx-post-tag-save" data-room-tag-save>Save tags</button></footer></section></div>';
                document.body.insertAdjacentHTML('beforeend', html); document.body.classList.add('fx-post-sheet-open');
            });
        }).catch(function (error) { FX.toast(error.message || 'Room members could not be loaded for tagging.'); });
    }
    function saveRoomPostTags(button) {
        var sheet = button.closest('.fx-post-tag-sheet'); if (!sheet) return;
        var messageId = sheet.getAttribute('data-room-message-id'), existing = [], selected = [];
        try { existing = JSON.parse(sheet.getAttribute('data-existing-tags') || '[]'); } catch (_) { existing = []; }
        Array.prototype.forEach.call(sheet.querySelectorAll('[data-room-tag-user]:checked'), function (input) { selected.push(input.getAttribute('data-room-tag-user')); });
        var removeIds = existing.filter(function (id) { return selected.indexOf(id) < 0; });
        var insertIds = selected.filter(function (id) { return existing.indexOf(id) < 0; });
        var work = Promise.resolve();
        if (removeIds.length) work = work.then(function () { return FX.client.from('frnxup_room_message_tags').delete().eq('room_message_id', messageId).in('tagged_user_id', removeIds); }).then(function (result) { if (result.error) throw result.error; });
        if (insertIds.length) work = work.then(function () { return FX.client.from('frnxup_room_message_tags').insert(insertIds.map(function (id) { return { room_message_id: messageId, tagged_user_id: id, tagged_by: FX.user.id }; })); }).then(function (result) { if (result.error) throw result.error; });
        work.then(function () { closeRoomPostSheet(); FX.toast('Room photo tags updated.'); }).catch(function (error) { FX.toast(error.message || 'Room photo tags could not be saved.'); });
    }
    function openRoomPostSheet(messageId, ownerId) {
        if (!FX.user) return;
        var ownMessage = ownerId === FX.user.id;
        Promise.all([
            FX.client.from('frnxup_notification_mutes').select('target_id').eq('user_id', FX.user.id).eq('target_type', 'room').eq('target_id', roomId).maybeSingle(),
            FX.client.from('frnxup_saved_room_messages').select('room_message_id').eq('user_id', FX.user.id).eq('room_message_id', messageId).maybeSingle(),
            FX.client.from('room_messages').select('comments_enabled').eq('id', messageId).maybeSingle()
        ]).then(function (results) {
            buildRoomPostSheet(messageId, ownMessage, !!(results[0] && !results[0].error && results[0].data), !!(results[1] && !results[1].error && results[1].data), !results[2] || !results[2].data || results[2].data.comments_enabled !== false);
        }).catch(function () { buildRoomPostSheet(messageId, ownMessage, false, false, true); });
    }
    function buildRoomPostSheet(messageId, ownMessage, muted, saved, commentsEnabled) {
        var items = roomMenuItem('mute-notifications', muted ? 'Turn on Room notifications' : 'Turn off Room notifications', muted ? 'unmute' : 'mute', ' data-muted="' + (muted ? '1' : '0') + '"');
        items += roomMenuItem('save', saved ? 'Remove from Saved' : 'Save post', 'save', ' data-saved="' + (saved ? '1' : '0') + '"');
        if (ownMessage) {
            items += roomMenuItem('who-can-comment', 'Who can comment on your post?', 'people', ' data-comments-enabled="' + (commentsEnabled ? '1' : '0') + '"');
            items += roomMenuItem('tag-photo', 'Tag photo', 'tag');
        }
        items += roomMenuItem('review-privacy', 'Review privacy', 'privacy');
        if (ownMessage) items += roomMenuItem('edit', 'Edit post', 'edit');
        items += roomMenuItem('copy-link', 'Copy link', 'copy');
        items += roomMenuItem('share', 'Share', 'share');
        if (ownMessage) items += roomMenuItem('delete', 'Delete', 'trash', '', true);
        else items += roomMenuItem('report', 'Report', 'privacy');
        var markup = '<div class="fx-post-action-overlay" data-room-sheet><button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close Room post options"></button><section class="post-menu fx-post-action-sheet" role="dialog" aria-label="Room post options" aria-modal="true" data-room-message-id="' + esc(messageId) + '" data-room-id="' + esc(roomId) + '"><div class="fx-post-sheet-handle" aria-hidden="true"></div><div class="fx-post-sheet-items" role="menu">' + items + '</div></section></div>';
        document.body.insertAdjacentHTML('beforeend', markup); document.body.classList.add('fx-post-sheet-open');
        var first = document.querySelector('[data-room-sheet] [data-room-action]'); if (first) first.focus();
    }
    document.addEventListener('input', function (event) {
        var search = event.target && event.target.matches && event.target.matches('[data-room-tag-search]') ? event.target : null;
        if (!search) return;
        var term = String(search.value || '').toLowerCase().trim();
        var sheet = search.closest('.fx-post-tag-sheet');
        if (!sheet) return;
        Array.prototype.forEach.call(sheet.querySelectorAll('[data-room-tag-search-text]'), function (row) { row.hidden = !!term && row.getAttribute('data-room-tag-search-text').indexOf(term) < 0; });
    });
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
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _b.sent();
                        if (!FX.user) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.loadProfile()];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3: return [4 /*yield*/, FX.loadSettings()];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_7 = _b.sent();
                        host = $('#rooms-list') || $('#room-messages');
                        if (host)
                            FXStates.fail(host, error_7, { retry: function () { return location.reload(); }, title: 'Rooms could not be initialized' });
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
                        bindRoomList();
                        return [4 /*yield*/, loadRooms()];
                    case 7:
                        _b.sent();
                        return [2 /*return*/];
                    case 8:
                        if (!pageIsRoomView) return [3 /*break*/, 10];
                        bindRoomView();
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
                        return [4 /*yield*/, loadRoom()];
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
    document.addEventListener('DOMContentLoaded', function () {
        initialize().catch(function (error) {
            var host = $('#rooms-list') || $('#room-messages');
            if (host)
                FXStates.fail(host, error, { retry: function () { return location.reload(); }, title: 'Rooms could not be initialized' });
            else
                FX.toast(error.message || 'Rooms could not be initialized.');
        });
    }, { once: true });
})();
