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
/* Frnxup Room Settings: dedicated Room management page. */
(function () {
    'use strict';
    var FX = window.FX;
    var $ = FX && FX.qs ? FX.qs : function (selector) { return document.querySelector(selector); };
    var roomId = new URLSearchParams(window.location.search).get('id') || '';
    var room = null;
    var members = [];
    var memberProfiles = {};
    var isOwner = false;
    var isManager = false;
    var friendRows = [];
    var friendSelected = {};
    var friendOffset = 0;
    var friendHasMore = false;
    var friendSlots = 0;
    var friendSearchTimer = null;
    var friendRequestSequence = 0;
    var saveBusy = false;
    function esc(value) { return FX && FX.esc ? FX.esc(value == null ? '' : String(value)) : String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); }
    function toast(message) { if (FX && FX.toast)
        FX.toast(message);
    else {
        var box = $('#fx-toast');
        if (box) {
            box.textContent = message;
            box.classList.add('show');
        }
    } }
    function setStatus(message, kind) {
        var node = $('#room-settings-status');
        if (!node)
            return;
        node.textContent = message || '';
        node.dataset.kind = kind || 'info';
        node.hidden = !message;
    }
    function goChat() { window.location.href = '/Messages/chat.html?id=' + encodeURIComponent(roomId); }
    function initials(name) { return String(name || 'F').trim().slice(0, 1).toUpperCase(); }
    function avatarMarkup(url, name) {
        return url ? '<img src="' + esc(url) + '" alt="" loading="lazy">' : '<span>' + esc(initials(name)) + '</span>';
    }
    function profileFor(id) { return memberProfiles[id] || {}; }
    function loadRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var result, mine, profilesResult, _1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setStatus('Loading Room settings…', 'info');
                        return [4 /*yield*/, FX.client.from('conversations')
                                .select('id,kind,title,created_by,room_chat,room_description,room_avatar_path,conversation_members(user_id,role,joined_at,archived_at)')
                                .eq('id', roomId).single()];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        room = result.data;
                        if (!room || room.kind !== 'group' || room.room_chat !== true)
                            throw new Error('This conversation is not an active Frnxup Room.');
                        members = (room.conversation_members || []).filter(function (member) { return !member.archived_at; });
                        mine = members.find(function (member) { return member.user_id === FX.user.id; });
                        if (!mine)
                            throw new Error('You are no longer a member of this Room.');
                        isOwner = room.created_by === FX.user.id;
                        isManager = isOwner || mine.role === 'admin';
                        memberProfiles = {};
                        if (!members.length) return [3 /*break*/, 6];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_conversation_member_profiles', {
                                p_conversation_ids: [roomId], p_user_ids: members.map(function (member) { return member.user_id; })
                            })];
                    case 3:
                        profilesResult = _a.sent();
                        if (!profilesResult.error)
                            (profilesResult.data || []).forEach(function (profile) { memberProfiles[profile.user_id] = profile; });
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _a.sent();
                        return [3 /*break*/, 5];
                    case 5:
                        members.forEach(function (member) {
                            if (member.profiles && !memberProfiles[member.user_id])
                                memberProfiles[member.user_id] = member.profiles;
                        });
                        _a.label = 6;
                    case 6: return [4 /*yield*/, renderRoom()];
                    case 7:
                        _a.sent();
                        setStatus('', 'info');
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var name, description, avatar, _a, avatarNode;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        name = room.title || 'Frnxup Room';
                        description = room.room_description || '';
                        if (!room.room_avatar_path) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.mediaUrl(room.room_avatar_path)];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = '';
                        _b.label = 3;
                    case 3:
                        avatar = _a;
                        $('#room-settings-name').textContent = name;
                        $('#room-settings-description').textContent = description || 'No Room description yet.';
                        $('#room-settings-count').textContent = members.length + (members.length === 1 ? ' member' : ' members');
                        $('#room-name-input').value = name;
                        $('#room-description-input').value = description;
                        avatarNode = $('#room-settings-avatar');
                        if (avatarNode) {
                            if (avatar)
                                avatarNode.innerHTML = '<img src="' + esc(avatar) + '" alt="' + esc(name) + ' Room picture">';
                            else
                                avatarNode.innerHTML = '<span aria-hidden="true">✦</span>';
                        }
                        $('#room-settings-role').textContent = isOwner ? 'Room owner · Admin' : (isManager ? 'Room admin' : 'Member');
                        $('#room-settings-owner-tools').hidden = !isManager;
                        $('#room-settings-room-details').hidden = !isManager;
                        $('#room-settings-picture-button').hidden = !isManager;
                        $('#room-settings-add-members').hidden = !isManager || members.length >= 2000;
                        $('#room-settings-capacity').textContent = members.length.toLocaleString() + ' / 2,000 members';
                        $('#room-settings-delete').hidden = !isOwner;
                        $('#room-settings-leave').hidden = isOwner;
                        $('#room-settings-owner-note').hidden = !isOwner;
                        $('#room-settings-admin-note').hidden = !isManager || isOwner;
                        $('#room-settings-admin-member-note').hidden = !isManager || isOwner;
                        $('#room-settings-member-note').hidden = isManager;
                        document.title = name + ' · Room Settings · Frnxup';
                        renderMembers();
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderMembers() {
        return __awaiter(this, void 0, void 0, function () {
            var host, rows, admins;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        host = $('#room-settings-member-list');
                        if (!host)
                            return [2 /*return*/];
                        return [4 /*yield*/, Promise.all(members.map(function (member) {
                                return __awaiter(this, void 0, void 0, function () {
                                    var profile, name, username, avatarUrl, _a, owner, admin, role, actions;
                                    return __generator(this, function (_b) {
                                        switch (_b.label) {
                                            case 0:
                                                profile = profileFor(member.user_id);
                                                name = profile.display_name || profile.username || 'Frnxup member';
                                                username = profile.username ? '@' + profile.username : '';
                                                if (!profile.avatar_path) return [3 /*break*/, 2];
                                                return [4 /*yield*/, FX.profileAvatarUrl(profile, member.user_id)];
                                            case 1:
                                                _a = _b.sent();
                                                return [3 /*break*/, 3];
                                            case 2:
                                                _a = '';
                                                _b.label = 3;
                                            case 3:
                                                avatarUrl = _a;
                                                owner = member.user_id === room.created_by;
                                                admin = owner || member.role === 'admin';
                                                role = owner ? 'Owner · Admin' : (admin ? 'Admin' : 'Member');
                                                actions = '';
                                                if (isManager && !owner && (!admin || isOwner)) {
                                                    actions += '<button type="button" class="fx-room-settings-member-action" data-room-action="' + (admin ? 'demote' : 'promote') + '" data-user-id="' + esc(member.user_id) + '" aria-label="' + (admin ? 'Remove admin role from ' : 'Appoint ') + esc(name) + ' ' + (admin ? '' : 'as Room admin') + '" title="' + (admin ? 'Remove admin role' : 'Make admin') + '">' + (admin ? '★' : '＋') + '</button>';
                                                }
                                                if (isManager && !owner && (!admin || isOwner)) {
                                                    actions += '<button type="button" class="fx-room-settings-member-action is-remove" data-room-action="remove" data-user-id="' + esc(member.user_id) + '" aria-label="Remove ' + esc(name) + ' from Room" title="Remove member">×</button>';
                                                }
                                                return [2 /*return*/, '<article class="fx-room-settings-member tag" data-member-id="' + esc(member.user_id) + '"><span class="fx-room-settings-member-avatar">' + avatarMarkup(avatarUrl, name) + '</span><span class="fx-room-settings-member-copy"><b>' + esc(name) + '</b><small>' + esc(username || role) + '</small></span><span class="fx-room-settings-role ' + (admin ? 'is-admin' : '') + '">' + esc(role) + '</span><span class="fx-room-settings-member-actions">' + actions + '</span></article>'];
                                        }
                                    });
                                });
                            }))];
                    case 1:
                        rows = _a.sent();
                        host.innerHTML = rows.join('') || '<div class="fx-room-settings-empty">No Room members were found.</div>';
                        admins = members.filter(function (member) { return member.user_id === room.created_by || member.role === 'admin'; }).length;
                        $('#room-settings-admin-count').textContent = admins + (admins === 1 ? ' administrator' : ' administrators');
                        return [2 /*return*/];
                }
            });
        });
    }
    function saveDetails(event) {
        return __awaiter(this, void 0, void 0, function () {
            var title, description, button, result, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        if (!isManager || saveBusy)
                            return [2 /*return*/];
                        title = $('#room-name-input').value.trim();
                        description = $('#room-description-input').value.trim();
                        if (title.length < 3 || title.length > 60) {
                            setStatus('Room names must contain between 3 and 60 characters.', 'error');
                            return [2 /*return*/];
                        }
                        if (description.length > 300) {
                            setStatus('Room descriptions must be 300 characters or fewer.', 'error');
                            return [2 /*return*/];
                        }
                        saveBusy = true;
                        button = $('#room-settings-save-details');
                        button.disabled = true;
                        button.textContent = 'Saving…';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_update', {
                                p_conversation_id: roomId, p_title: title, p_description: description, p_avatar_path: null
                            })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        toast('Room details saved.');
                        return [4 /*yield*/, loadRoom()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_1 = _a.sent();
                        setStatus(error_1.message || 'Room details could not be saved.', 'error');
                        return [3 /*break*/, 6];
                    case 5:
                        saveBusy = false;
                        button.disabled = false;
                        button.textContent = 'Save changes';
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function uploadPicture(file) {
        return __awaiter(this, void 0, void 0, function () {
            var image, bitmap, side, canvas, ctx, _2, ext, path, upload, updated, _3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!isManager || !file)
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
                        return [4 /*yield*/, window.createImageBitmap(file)];
                    case 2:
                        bitmap = _a.sent();
                        side = Math.min(bitmap.width, bitmap.height);
                        canvas = new OffscreenCanvas(512, 512);
                        ctx = canvas.getContext('2d');
                        ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 512, 512);
                        return [4 /*yield*/, canvas.convertToBlob({ type: 'image/webp', quality: 0.86 })];
                    case 3:
                        image = _a.sent();
                        bitmap.close();
                        return [3 /*break*/, 5];
                    case 4:
                        _2 = _a.sent();
                        image = file;
                        return [3 /*break*/, 5];
                    case 5:
                        ext = image.type === 'image/webp' ? 'webp' : (image.type === 'image/png' ? 'png' : 'jpg');
                        path = FX.user.id + '/room-avatars/' + roomId + '-' + Date.now() + '.' + ext;
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').upload(path, image, {
                                upsert: false, contentType: image.type || file.type, cacheControl: '3600'
                            })];
                    case 6:
                        upload = _a.sent();
                        if (upload.error)
                            throw upload.error;
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_update', {
                                p_conversation_id: roomId, p_title: null, p_description: null, p_avatar_path: path
                            })];
                    case 7:
                        updated = _a.sent();
                        if (!updated.error) return [3 /*break*/, 12];
                        _a.label = 8;
                    case 8:
                        _a.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove([path])];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 11];
                    case 10:
                        _3 = _a.sent();
                        return [3 /*break*/, 11];
                    case 11: throw updated.error;
                    case 12:
                        toast('Room picture updated.');
                        return [4 /*yield*/, loadRoom()];
                    case 13:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function openAddMembers() {
        if (!isManager)
            return;
        friendRows = [];
        friendSelected = {};
        friendOffset = 0;
        friendHasMore = false;
        friendSlots = Math.max(0, 2000 - members.length);
        if (!friendSlots) {
            toast('This Room has reached its 2,000-member limit.');
            return;
        }
        $('#room-friend-search').value = '';
        $('#room-friend-modal').hidden = false;
        loadFriendPage(true, '').catch(function (error) { setFriendStatus(error.message || 'Friends could not be loaded.', 'error'); });
    }
    function setFriendStatus(text, kind) {
        var node = $('#room-friend-status');
        if (!node)
            return;
        node.textContent = text || '';
        node.dataset.kind = kind || 'info';
        node.hidden = !text;
    }
    function renderFriends() {
        var host = $('#room-friend-results');
        var selectedCount = Object.keys(friendSelected).filter(function (id) { return friendSelected[id]; }).length;
        $('#room-friend-selected').textContent = selectedCount + ' of ' + friendSlots + ' available places selected';
        $('#room-friend-submit').disabled = selectedCount < 1 || selectedCount > friendSlots;
        if (!friendRows.length) {
            host.innerHTML = '<div class="fx-room-settings-empty">No matching friends found.</div>';
            return;
        }
        host.innerHTML = friendRows.map(function (person) {
            var selected = !!friendSelected[person.id];
            var name = person.display_name || person.username || 'Frnxup friend';
            var avatar = person.avatar_url ? '<img src="' + esc(person.avatar_url) + '" alt="" loading="lazy">' : '<span>' + esc(initials(name)) + '</span>';
            return '<button type="button" class="fx-room-settings-friend' + (selected ? ' is-selected' : '') + '" data-friend-id="' + esc(person.id) + '" aria-pressed="' + (selected ? 'true' : 'false') + '"><span class="fx-room-settings-friend-avatar">' + avatar + '</span><span class="fx-room-settings-friend-copy"><b>' + esc(name) + '</b><small>@' + esc(person.username || 'member') + '</small></span><span class="fx-room-settings-friend-check">' + (selected ? '✓' : '+') + '</span></button>';
        }).join('') + (friendHasMore ? '<button class="fx-room-settings-friend-more" type="button" id="room-friend-more">Show more friends</button>' : '');
    }
    function loadFriendPage(reset, query) {
        return __awaiter(this, void 0, void 0, function () {
            var seq, result, rows;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        seq = ++friendRequestSequence;
                        if (reset) {
                            friendRows = [];
                            friendOffset = 0;
                            friendHasMore = false;
                            $('#room-friend-results').innerHTML = '<div class="fx-room-settings-empty">Finding your friends…</div>';
                        }
                        setFriendStatus('Loading accepted Frnxup friends…', 'info');
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_available_friends', {
                                p_conversation_id: roomId, p_query: query || '', p_limit: 40, p_offset: friendOffset
                            })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        if (seq !== friendRequestSequence)
                            return [2 /*return*/];
                        return [4 /*yield*/, Promise.all((result.data || []).map(function (person) {
                                return __awaiter(this, void 0, void 0, function () {
                                    var avatarUrl, _a;
                                    return __generator(this, function (_b) {
                                        switch (_b.label) {
                                            case 0:
                                                if (!person.avatar_path) return [3 /*break*/, 2];
                                                return [4 /*yield*/, FX.profileAvatarUrl(person, person.id)];
                                            case 1:
                                                _a = _b.sent();
                                                return [3 /*break*/, 3];
                                            case 2:
                                                _a = '';
                                                _b.label = 3;
                                            case 3:
                                                avatarUrl = _a;
                                                return [2 /*return*/, Object.assign({}, person, { avatar_url: avatarUrl })];
                                        }
                                    });
                                });
                            }))];
                    case 2:
                        rows = _a.sent();
                        if (seq !== friendRequestSequence)
                            return [2 /*return*/];
                        friendRows = friendRows.concat(rows);
                        friendOffset += rows.length;
                        friendHasMore = rows.length === 40;
                        renderFriends();
                        setFriendStatus('', 'info');
                        return [2 /*return*/];
                }
            });
        });
    }
    function submitFriendAdd() {
        return __awaiter(this, void 0, void 0, function () {
            var selected, button, failed, i, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        selected = Object.keys(friendSelected).filter(function (id) { return friendSelected[id]; });
                        if (!selected.length || selected.length > friendSlots)
                            return [2 /*return*/];
                        button = $('#room-friend-submit');
                        button.disabled = true;
                        button.textContent = 'Adding…';
                        failed = [];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 7, 8]);
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < selected.length)) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_manage_member', {
                                p_conversation_id: roomId, p_user_id: selected[i], p_action: 'add'
                            })];
                    case 3:
                        result = _a.sent();
                        if (result.error)
                            failed.push(result.error.message || 'A friend could not be added.');
                        _a.label = 4;
                    case 4:
                        i += 1;
                        return [3 /*break*/, 2];
                    case 5:
                        $('#room-friend-modal').hidden = true;
                        if (failed.length)
                            toast((selected.length - failed.length) + ' friend(s) added. ' + failed[0]);
                        else
                            toast(selected.length + ' friend(s) added to this Room.');
                        return [4 /*yield*/, loadRoom()];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        button.textContent = 'Add selected friends';
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function runMemberAction(button) {
        return __awaiter(this, void 0, void 0, function () {
            var userId, action, member, profile, name, question, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!isManager)
                            return [2 /*return*/];
                        userId = button.dataset.userId;
                        action = button.dataset.roomAction;
                        member = members.find(function (item) { return item.user_id === userId; });
                        profile = profileFor(userId);
                        name = profile.display_name || profile.username || 'this member';
                        question = action === 'remove' ? 'Remove ' + name + ' from this Room?' : action === 'promote' ? 'Appoint ' + name + ' as a Room admin?' : 'Remove the Room admin role from ' + name + '?';
                        if (!window.confirm(question))
                            return [2 /*return*/];
                        button.disabled = true;
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_manage_member', {
                                p_conversation_id: roomId, p_user_id: userId, p_action: action
                            })];
                    case 1:
                        result = _a.sent();
                        if (result.error) {
                            button.disabled = false;
                            throw result.error;
                        }
                        toast(action === 'remove' ? 'Member removed from the Room.' : action === 'promote' ? 'Room admin appointed.' : 'Admin role removed.');
                        return [4 /*yield*/, loadRoom()];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function leaveRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (isOwner)
                            return [2 /*return*/];
                        if (!window.confirm('Leave this Room? You will no longer receive its messages or calls.'))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_leave', { p_conversation_id: roomId })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        window.location.href = '/Messages/index.html';
                        return [2 /*return*/];
                }
            });
        });
    }
    function deleteRoom() {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!isOwner)
                            return [2 /*return*/];
                        if (!window.confirm('Delete this Room for all members? Its messages and call history will be removed. This cannot be undone.'))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.rpc('frnxup_message_room_delete', { p_conversation_id: roomId })];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        window.location.href = '/Messages/index.html';
                        return [2 /*return*/];
                }
            });
        });
    }
    function bindEvents() {
        $('#room-settings-back').addEventListener('click', function (event) { event.preventDefault(); goChat(); });
        $('#room-settings-add-members').addEventListener('click', openAddMembers);
        $('#room-settings-picture-button').addEventListener('click', function () { $('#room-settings-picture-file').click(); });
        $('#room-settings-picture-file').addEventListener('change', function (event) {
            var file = event.target.files && event.target.files[0];
            uploadPicture(file).catch(function (error) { setStatus(error.message || 'Room picture could not be updated.', 'error'); }).finally(function () { event.target.value = ''; });
        });
        $('#room-settings-details-form').addEventListener('submit', function (event) { saveDetails(event).catch(function (error) { setStatus(error.message || 'Room details could not be saved.', 'error'); }); });
        $('#room-settings-member-list').addEventListener('click', function (event) {
            var button = event.target.closest('[data-room-action]');
            if (!button)
                return;
            runMemberAction(button).catch(function (error) { toast(error.message || 'The member action could not be completed.'); });
        });
        $('#room-settings-leave').addEventListener('click', function () { leaveRoom().catch(function (error) { toast(error.message || 'Could not leave this Room.'); }); });
        $('#room-settings-delete').addEventListener('click', function () { deleteRoom().catch(function (error) { toast(error.message || 'Could not delete this Room.'); }); });
        $('#room-friend-close').addEventListener('click', function () { $('#room-friend-modal').hidden = true; });
        $('#room-friend-modal').addEventListener('click', function (event) { if (event.target === $('#room-friend-modal'))
            $('#room-friend-modal').hidden = true; });
        $('#room-friend-search').addEventListener('input', function () {
            if (friendSearchTimer)
                window.clearTimeout(friendSearchTimer);
            var query = this.value;
            friendSearchTimer = window.setTimeout(function () { loadFriendPage(true, query).catch(function (error) { setFriendStatus(error.message || 'Friends could not be loaded.', 'error'); }); }, 220);
        });
        $('#room-friend-results').addEventListener('click', function (event) {
            var button = event.target.closest('[data-friend-id]');
            if (button) {
                var id = button.dataset.friendId;
                var count = Object.keys(friendSelected).filter(function (key) { return friendSelected[key]; }).length;
                if (!friendSelected[id] && count >= friendSlots) {
                    toast('This Room has no more open member places.');
                    return;
                }
                friendSelected[id] = !friendSelected[id];
                renderFriends();
                return;
            }
            if (event.target.closest('#room-friend-more'))
                loadFriendPage(false, $('#room-friend-search').value).catch(function (error) { setFriendStatus(error.message || 'More friends could not be loaded.', 'error'); });
        });
        $('#room-friend-submit').addEventListener('click', function () { submitFriendAdd().catch(function (error) { setFriendStatus(error.message || 'Selected friends could not be added.', 'error'); }); });
    }
    document.addEventListener('DOMContentLoaded', function () {
        return __awaiter(this, void 0, void 0, function () {
            var user, next, error_2, sections;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        if (!roomId)
                            throw new Error('Room ID is missing. Open Room Settings from a Room conversation.');
                        if (!FX || !FX.client)
                            throw new Error('Frnxup is still connecting. Refresh this page and try again.');
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            next = window.location.pathname + window.location.search;
                            window.location.href = '/Auth/index.html?next=' + encodeURIComponent(next);
                            return [2 /*return*/];
                        }
                        bindEvents();
                        return [4 /*yield*/, loadRoom()];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        setStatus(error_2.message || 'Room settings could not be loaded.', 'error');
                        sections = document.querySelectorAll('.fx-room-settings-hero,.fx-room-settings-owner-tools,.fx-room-settings-card,.fx-room-settings-danger');
                        Array.prototype.forEach.call(sections, function (section) { section.hidden = true; });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    });
})();
