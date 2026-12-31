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
/* Frnxup Room Chat management: creator/admin actions, pinned messages and room lifecycle. */
(function () {
    'use strict';
    var observer = null;
    var activeConversationId = '';
    var pinnedIds = {};
    var refreshTimer = null;
    var roomFriendIds = [];
    var roomFriendRows = [];
    var roomFriendSelected = {};
    var roomFriendSlots = 0;
    var roomFriendOffset = 0;
    var roomFriendHasMore = false;
    var roomFriendSearchTimer = null;
    var roomFriendRequestSeq = 0;
    var FX = window.FX;
    function roomCard() { return document.getElementById('chat-card'); }
    function isRoom() { var card = roomCard(); return !!(card && card.dataset.roomChat === 'true'); }
    function roomId() { var card = roomCard(); return card ? card.dataset.conversationId || '' : ''; }
    function isManager() { var card = roomCard(); return !!(card && card.dataset.roomManager === 'true'); }
    function isOwner() { var card = roomCard(); return !!(card && card.dataset.roomOwner && FX && FX.user && card.dataset.roomOwner === FX.user.id); }
    function toast(message) { if (FX && FX.toast)
        FX.toast(message); }
    function ensurePinnedBanner() {
        var banner = document.getElementById('fx-room-pinned-banner');
        if (banner)
            return banner;
        banner = document.createElement('div');
        banner.id = 'fx-room-pinned-banner';
        banner.className = 'fx-room-pinned-banner';
        banner.hidden = true;
        var messages = document.getElementById('chat-messages');
        if (messages && messages.parentNode)
            messages.parentNode.insertBefore(banner, messages);
        return banner;
    }
    function refreshPinned() {
        if (!isRoom() || !FX || !FX.client || !FX.user)
            return Promise.resolve();
        var id = roomId();
        return FX.client.from('message_room_pins')
            .select('id,message_id,created_at,messages(id,body,media_type,sender_id,created_at,profiles(display_name,username))')
            .eq('conversation_id', id).order('created_at', { ascending: false }).limit(4)
            .then(function (result) {
            if (result.error)
                throw result.error;
            pinnedIds = {};
            var rows = result.data || [];
            rows.forEach(function (row) { pinnedIds[row.message_id] = true; });
            var banner = ensurePinnedBanner();
            if (!rows.length) {
                banner.hidden = true;
                banner.innerHTML = '';
                return;
            }
            banner.hidden = false;
            banner.innerHTML = '<span class="fx-room-pinned-icon" aria-hidden="true">📌</span><div class="fx-room-pinned-copy"><b>Pinned in this Room</b><span>' + rows.map(function (row) {
                var message = row.messages || {};
                var label = (message.body || (message.media_type ? 'Shared ' + message.media_type : 'Pinned message')).replace(/\s+/g, ' ').slice(0, 110);
                return '<button type="button" data-room-jump-message="' + row.message_id + '">' + FX.esc(label) + '</button>';
            }).join('') + '</div>' + (isManager() ? '<button type="button" class="fx-room-pinned-manage" data-room-unpin-list aria-label="Manage pinned messages" title="Manage pinned messages">⋯</button>' : '');
            decoratePinButtons();
        }).catch(function (error) { console.warn('[Frnxup Room] Pinned messages could not be loaded:', error); });
    }
    function decoratePinButtons() {
        var host = document.getElementById('chat-messages');
        if (!host || !isRoom() || !isManager())
            return;
        Array.prototype.forEach.call(host.querySelectorAll('.message-bubble[data-message-id]'), function (bubble) {
            var id = bubble.dataset.messageId;
            var button = bubble.querySelector('[data-room-pin-message]');
            if (!button) {
                button = document.createElement('button');
                button.type = 'button';
                button.className = 'fx-room-pin-message';
                button.setAttribute('data-room-pin-message', id);
                button.setAttribute('aria-label', 'Pin message in Room');
                button.title = 'Pin message in Room';
                button.textContent = '📌';
                var time = bubble.querySelector('.message-time');
                if (time)
                    time.insertAdjacentElement('beforebegin', button);
                else
                    bubble.appendChild(button);
            }
            var pinned = !!pinnedIds[id];
            button.classList.toggle('is-pinned', pinned);
            button.setAttribute('aria-pressed', pinned ? 'true' : 'false');
            button.title = pinned ? 'Unpin message from Room' : 'Pin message in Room';
        });
    }
    function bindMessageObserver() {
        var host = document.getElementById('chat-messages');
        if (!host || host.dataset.fxRoomPinsObserver === 'true')
            return;
        host.dataset.fxRoomPinsObserver = 'true';
        if (typeof MutationObserver !== 'undefined') {
            observer = new MutationObserver(function () { decoratePinButtons(); });
            observer.observe(host, { childList: true, subtree: true });
        }
    }
    function openPrompt(message, initial) {
        if (window.FrnxupPrompts && window.FrnxupPrompts.prompt)
            return window.FrnxupPrompts.prompt(message, initial || '');
        return Promise.resolve(window.prompt(message, initial || ''));
    }
    function confirmAction(message) {
        if (window.FrnxupPrompts && window.FrnxupPrompts.confirm)
            return window.FrnxupPrompts.confirm(message);
        return Promise.resolve(window.confirm(message));
    }
    function renderRoomFriendPicker() {
        var host = document.getElementById('fx-room-add-results');
        if (!host)
            return;
        if (!roomFriendRows.length) {
            host.innerHTML = '<div class="empty">No matching friends found.</div>';
            return;
        }
        host.innerHTML = roomFriendRows.map(function (person) {
            var selected = !!roomFriendSelected[person.id];
            var avatar = person.avatar_url ? '<img src="' + FX.esc(person.avatar_url) + '" alt="" loading="lazy">' : '<span>' + FX.esc((person.display_name || person.username || 'F').slice(0, 1).toUpperCase()) + '</span>';
            return '<button type="button" class="fx-room-add-row' + (selected ? ' is-selected' : '') + '" data-room-friend="' + person.id + '" aria-pressed="' + (selected ? 'true' : 'false') + '"><span class="fx-room-add-avatar">' + avatar + '</span><span class="fx-room-add-name"><b>' + FX.esc(person.display_name || person.username || 'Frnxup friend') + '</b><small>@' + FX.esc(person.username || 'member') + '</small></span><span class="fx-room-add-check">' + (selected ? '✓' : '+') + '</span></button>';
        }).join('') + (roomFriendHasMore ? '<button type="button" class="fx-room-add-more" id="fx-room-add-more">Show more friends</button>' : '');
    }
    function loadRoomFriendPage(reset, query) {
        return __awaiter(this, void 0, void 0, function () {
            var requestSeq, host, result, rows;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        requestSeq = ++roomFriendRequestSeq;
                        if (reset) {
                            roomFriendRows = [];
                            roomFriendOffset = 0;
                            roomFriendHasMore = false;
                        }
                        host = document.getElementById('fx-room-add-results');
                        if (host && reset)
                            host.innerHTML = '<div class="empty">Finding your friends…</div>';
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_available_friends', {
                                p_conversation_id: roomId(), p_query: query || '', p_limit: 50, p_offset: roomFriendOffset
                            })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        if (requestSeq !== roomFriendRequestSeq)
                            return [2 /*return*/];
                        return [4 /*yield*/, Promise.all((result.data || []).map(function (person) {
                                return __awaiter(this, void 0, void 0, function () {
                                    var _a, _b, _c, _d;
                                    var _e;
                                    return __generator(this, function (_f) {
                                        switch (_f.label) {
                                            case 0:
                                                _b = (_a = Object).assign;
                                                _c = [{}, person];
                                                _e = {};
                                                if (!person.avatar_path) return [3 /*break*/, 2];
                                                return [4 /*yield*/, FX.profileAvatarUrl(person, person.id)];
                                            case 1:
                                                _d = _f.sent();
                                                return [3 /*break*/, 3];
                                            case 2:
                                                _d = '';
                                                _f.label = 3;
                                            case 3: return [2 /*return*/, _b.apply(_a, _c.concat([(_e.avatar_url = _d, _e)]))];
                                        }
                                    });
                                });
                            }))];
                    case 2:
                        rows = _a.sent();
                        if (requestSeq !== roomFriendRequestSeq)
                            return [2 /*return*/];
                        roomFriendRows = roomFriendRows.concat(rows);
                        roomFriendOffset += rows.length;
                        roomFriendHasMore = rows.length === 50;
                        renderRoomFriendPicker();
                        updateRoomFriendCount();
                        return [2 /*return*/];
                }
            });
        });
    }
    function updateRoomFriendCount() {
        var count = Object.keys(roomFriendSelected).filter(function (id) { return roomFriendSelected[id]; }).length;
        var label = document.getElementById('fx-room-add-selected');
        var submit = document.getElementById('fx-room-add-submit');
        var counter = document.getElementById('fx-room-add-count');
        if (label)
            label.textContent = count + ' of ' + roomFriendSlots + ' available slots selected';
        if (counter)
            counter.textContent = 'This Room has ' + roomFriendSlots + ' open place' + (roomFriendSlots === 1 ? '' : 's') + '. Only accepted Frnxup friends can be added.';
        if (submit)
            submit.disabled = count < 1 || count > roomFriendSlots;
    }
    function addRoomFriend() {
        return __awaiter(this, void 0, void 0, function () {
            var modal, existing, search;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        modal = document.getElementById('fx-room-add-modal');
                        if (!modal)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('conversation_members').select('user_id').eq('conversation_id', roomId())];
                    case 1:
                        existing = _a.sent();
                        if (existing.error)
                            throw existing.error;
                        roomFriendSlots = Math.max(0, 2000 - (existing.data || []).length);
                        if (!roomFriendSlots)
                            throw new Error('This Room has reached its 2,000-member limit.');
                        roomFriendSelected = {};
                        search = document.getElementById('fx-room-add-search');
                        if (search)
                            search.value = '';
                        modal.hidden = false;
                        return [4 /*yield*/, loadRoomFriendPage(true, '')];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function submitRoomFriendAdd() {
        return __awaiter(this, void 0, void 0, function () {
            var selected, submit, failures, i, result, modal, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        selected = Object.keys(roomFriendSelected).filter(function (id) { return roomFriendSelected[id]; });
                        if (!selected.length)
                            return [2 /*return*/];
                        submit = document.getElementById('fx-room-add-submit');
                        if (submit) {
                            submit.disabled = true;
                            submit.textContent = 'Adding…';
                        }
                        failures = [];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, , 7]);
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < selected.length)) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_manage_member', { p_conversation_id: roomId(), p_user_id: selected[i], p_action: 'add' })];
                    case 3:
                        result = _a.sent();
                        if (result.error)
                            failures.push(result.error.message || 'A friend could not be added.');
                        _a.label = 4;
                    case 4:
                        i += 1;
                        return [3 /*break*/, 2];
                    case 5:
                        modal = document.getElementById('fx-room-add-modal');
                        if (modal)
                            modal.hidden = true;
                        if (failures.length)
                            toast((selected.length - failures.length) + ' friend(s) added. ' + failures[0]);
                        else
                            toast(selected.length + ' friend(s) added to this Room.');
                        location.reload();
                        return [3 /*break*/, 7];
                    case 6:
                        error_1 = _a.sent();
                        if (submit) {
                            submit.disabled = false;
                            submit.textContent = 'Add selected friends';
                        }
                        throw error_1;
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function updateRoomInfo() {
        return __awaiter(this, void 0, void 0, function () {
            var card, currentName, title, currentDescription, description, result;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        card = roomCard();
                        currentName = card && card.dataset.roomName || 'Frnxup Room';
                        return [4 /*yield*/, openPrompt('Room name (3–60 characters)', currentName)];
                    case 1:
                        title = _b.sent();
                        if (title === null || title === undefined)
                            return [2 /*return*/];
                        title = String(title).trim();
                        if (title.length < 3 || title.length > 60)
                            throw new Error('Room names must contain between 3 and 60 characters.');
                        currentDescription = ((_a = document.getElementById('fx-room-description-label')) === null || _a === void 0 ? void 0 : _a.textContent) || '';
                        return [4 /*yield*/, openPrompt('Room description (optional, up to 300 characters)', currentDescription)];
                    case 2:
                        description = _b.sent();
                        if (description === null || description === undefined)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_update', {
                                p_conversation_id: roomId(), p_title: title, p_description: String(description).trim(), p_avatar_path: null
                            })];
                    case 3:
                        result = _b.sent();
                        if (result.error)
                            throw result.error;
                        toast('Room details updated.');
                        location.reload();
                        return [2 /*return*/];
                }
            });
        });
    }
    function memberAction(button) {
        return __awaiter(this, void 0, void 0, function () {
            var memberId, action, name, question, result, error_2;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        memberId = button.dataset.roomMemberId;
                        action = button.dataset.roomMemberAction;
                        name = (((_b = (_a = button.closest('.tag')) === null || _a === void 0 ? void 0 : _a.querySelector('b')) === null || _b === void 0 ? void 0 : _b.textContent) || 'this member').trim();
                        question = action === 'remove' ? 'Remove ' + name + ' from this Room?' : action === 'promote' ? 'Appoint ' + name + ' as a Room admin?' : 'Remove the admin role from ' + name + '?';
                        return [4 /*yield*/, confirmAction(question)];
                    case 1:
                        if (!(_c.sent()))
                            return [2 /*return*/];
                        button.disabled = true;
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_manage_member', { p_conversation_id: roomId(), p_user_id: memberId, p_action: action })];
                    case 3:
                        result = _c.sent();
                        if (result.error)
                            throw result.error;
                        toast(action === 'remove' ? 'Member removed from the Room.' : action === 'promote' ? 'Room admin appointed.' : 'Room admin role removed.');
                        location.reload();
                        return [3 /*break*/, 5];
                    case 4:
                        error_2 = _c.sent();
                        button.disabled = false;
                        throw error_2;
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function roomLifecycle(action) {
        return __awaiter(this, void 0, void 0, function () {
            var leave, remove;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(action === 'leave')) return [3 /*break*/, 3];
                        return [4 /*yield*/, confirmAction('Leave this Room? You will no longer receive its messages or calls.')];
                    case 1:
                        if (!(_a.sent()))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_leave', { p_conversation_id: roomId() })];
                    case 2:
                        leave = _a.sent();
                        if (leave.error)
                            throw leave.error;
                        location.href = '/Messages/index.html';
                        return [2 /*return*/];
                    case 3:
                        if (!(action === 'delete')) return [3 /*break*/, 6];
                        return [4 /*yield*/, confirmAction('Delete this Room for all members? Its messages and call history will be removed. This cannot be undone.')];
                    case 4:
                        if (!(_a.sent()))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_delete', { p_conversation_id: roomId() })];
                    case 5:
                        remove = _a.sent();
                        if (remove.error)
                            throw remove.error;
                        location.href = '/Messages/index.html';
                        _a.label = 6;
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function uploadRoomPicture(file) {
        return __awaiter(this, void 0, void 0, function () {
            var image, bitmap, side, canvas, context, _1, ext, path, upload, update, _2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!file || !FX || !FX.user || !FX.client)
                            return [2 /*return*/];
                        if (!/^image\/(jpeg|png|webp)$/.test(file.type || ''))
                            throw new Error('Choose a JPG, PNG or WebP image.');
                        if (file.size > 8 * 1024 * 1024)
                            throw new Error('Room pictures must be 8 MB or smaller.');
                        image = file;
                        if (!(window.createImageBitmap && window.OffscreenCanvas)) return [3 /*break*/, 5];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, createImageBitmap(file)];
                    case 2:
                        bitmap = _a.sent();
                        side = Math.min(bitmap.width, bitmap.height);
                        canvas = new OffscreenCanvas(512, 512);
                        context = canvas.getContext('2d');
                        context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 512, 512);
                        return [4 /*yield*/, canvas.convertToBlob({ type: 'image/webp', quality: 0.86 })];
                    case 3:
                        image = _a.sent();
                        bitmap.close();
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _a.sent();
                        image = file;
                        return [3 /*break*/, 5];
                    case 5:
                        ext = image.type === 'image/webp' ? 'webp' : (image.type === 'image/png' ? 'png' : 'jpg');
                        path = FX.user.id + '/room-avatars/' + roomId() + '-' + Date.now() + '.' + ext;
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').upload(path, image, { upsert: false, contentType: image.type || file.type, cacheControl: '3600' })];
                    case 6:
                        upload = _a.sent();
                        if (upload.error)
                            throw upload.error;
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_update', { p_conversation_id: roomId(), p_title: null, p_description: null, p_avatar_path: path })];
                    case 7:
                        update = _a.sent();
                        if (!update.error) return [3 /*break*/, 12];
                        _a.label = 8;
                    case 8:
                        _a.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove([path])];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 11];
                    case 10:
                        _2 = _a.sent();
                        return [3 /*break*/, 11];
                    case 11: throw update.error;
                    case 12:
                        toast('Room picture updated.');
                        location.reload();
                        return [2 /*return*/];
                }
            });
        });
    }
    function togglePin(button) {
        return __awaiter(this, void 0, void 0, function () {
            var messageId, pinned, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        messageId = button.dataset.roomPinMessage;
                        pinned = !!pinnedIds[messageId];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 4, 5]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_pin', { p_conversation_id: roomId(), p_message_id: messageId, p_pin: !pinned })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        toast(pinned ? 'Message unpinned.' : 'Message pinned in this Room.');
                        return [4 /*yield*/, refreshPinned()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function showPinnedList() {
        var host = ensurePinnedBanner();
        if (!host || !host.querySelectorAll)
            return;
        var rows = Array.prototype.slice.call(host.querySelectorAll('[data-room-jump-message]'));
        if (!rows.length)
            return toast('There are no pinned messages.');
        toast('Tap a pinned message to jump to it.');
    }
    document.addEventListener('click', function (event) {
        if (!isRoom())
            return;
        var roomSettings = event.target.closest('#chat-settings-trigger');
        if (roomSettings) {
            event.preventDefault();
            event.stopImmediatePropagation();
            window.location.href = '/Messages/room-settings.html?id=' + encodeURIComponent(roomId());
            return;
        }
        var add = event.target.closest('#group-add-member');
        var info = event.target.closest('#group-open-comments');
        var member = event.target.closest('[data-room-member-action]');
        var leave = event.target.closest('#fx-room-leave-action');
        var remove = event.target.closest('#fx-room-delete-action');
        var pin = event.target.closest('[data-room-pin-message]');
        var jump = event.target.closest('[data-room-jump-message]');
        var pinnedMenu = event.target.closest('[data-room-unpin-list]');
        var pictureButton = event.target.closest('#fx-room-picture-button');
        var closeAdd = event.target.closest('#fx-room-add-close');
        var addFriend = event.target.closest('[data-room-friend]');
        var submitAdd = event.target.closest('#fx-room-add-submit');
        var loadMore = event.target.closest('#fx-room-add-more');
        if (!(add || info || member || leave || remove || pin || jump || pinnedMenu || pictureButton || closeAdd || addFriend || submitAdd || loadMore))
            return;
        event.preventDefault();
        event.stopImmediatePropagation();
        Promise.resolve().then(function () {
            var _a, _b;
            if (add)
                return addRoomFriend();
            if (info)
                return updateRoomInfo();
            if (closeAdd) {
                var addModal = document.getElementById('fx-room-add-modal');
                if (addModal)
                    addModal.hidden = true;
                return;
            }
            if (addFriend) {
                var friendId = addFriend.dataset.roomFriend;
                var picked = !!roomFriendSelected[friendId];
                var pickedCount = Object.keys(roomFriendSelected).filter(function (id) { return roomFriendSelected[id]; }).length;
                if (!picked && pickedCount >= roomFriendSlots)
                    return toast('This Room has no more open member places.');
                roomFriendSelected[friendId] = !picked;
                renderRoomFriendPicker(((_a = document.getElementById('fx-room-add-search')) === null || _a === void 0 ? void 0 : _a.value) || '');
                updateRoomFriendCount();
                return;
            }
            if (submitAdd)
                return submitRoomFriendAdd();
            if (loadMore)
                return loadRoomFriendPage(false, ((_b = document.getElementById('fx-room-add-search')) === null || _b === void 0 ? void 0 : _b.value) || '');
            if (pictureButton) {
                var picker = document.getElementById('fx-room-picture-file');
                if (picker)
                    picker.click();
                return;
            }
            if (member)
                return memberAction(member);
            if (leave)
                return roomLifecycle('leave');
            if (remove)
                return roomLifecycle('delete');
            if (pin)
                return togglePin(pin);
            if (jump) {
                var bubble = document.querySelector('.message-bubble[data-message-id="' + jump.dataset.roomJumpMessage + '"]');
                if (bubble) {
                    bubble.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    bubble.classList.add('fx-room-pinned-highlight');
                    setTimeout(function () { bubble.classList.remove('fx-room-pinned-highlight'); }, 1600);
                }
                return;
            }
            if (pinnedMenu)
                return showPinnedList();
        }).catch(function (error) { toast(error && error.message ? error.message : 'The Room action could not be completed.'); });
    }, true);
    document.addEventListener('input', function (event) {
        if (event.target && event.target.id === 'fx-room-add-search' && isRoom()) {
            if (roomFriendSearchTimer)
                clearTimeout(roomFriendSearchTimer);
            roomFriendSearchTimer = setTimeout(function () { loadRoomFriendPage(true, event.target.value).catch(function (error) { toast(error.message || 'Friends could not be loaded.'); }); }, 220);
        }
    });
    document.addEventListener('change', function (event) {
        if (event.target && event.target.id === 'fx-room-picture-file' && event.target.files && event.target.files[0] && isRoom()) {
            uploadRoomPicture(event.target.files[0]).catch(function (error) { toast(error && error.message ? error.message : 'Room picture could not be updated.'); }).finally(function () { event.target.value = ''; });
        }
    });
    function syncRoom() {
        if (!isRoom() || !FX || !FX.user || !FX.client)
            return;
        var id = roomId();
        if (id === activeConversationId)
            return;
        activeConversationId = id;
        bindMessageObserver();
        refreshPinned();
    }
    if (typeof MutationObserver !== 'undefined') {
        var card = roomCard();
        if (card) {
            new MutationObserver(syncRoom).observe(card, { attributes: true, attributeFilter: ['data-room-chat', 'data-conversation-id', 'data-room-manager'] });
        }
    }
    setInterval(syncRoom, 700);
    document.addEventListener('DOMContentLoaded', syncRoom);
    window.addEventListener('frnxup:room-chat-refresh', syncRoom);
})();
