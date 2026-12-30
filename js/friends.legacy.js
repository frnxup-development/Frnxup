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
(function () {
    var $ = FX.qs;
    var view = document.body.dataset.friendsView || 'hub';
    var initials = function (profile) { return ((profile === null || profile === void 0 ? void 0 : profile.display_name) || (profile === null || profile === void 0 ? void 0 : profile.username) || 'F').trim().slice(0, 2).toUpperCase(); };
    function avatar(profile_1) {
        return __awaiter(this, arguments, void 0, function (profile, size) {
            var photo, _a;
            if (size === void 0) { size = 'lg'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(profile === null || profile === void 0 ? void 0 : profile.avatar_path)) return [3 /*break*/, 2];
                        return [4 /*yield*/, (FX.profileAvatarUrl ? FX.profileAvatarUrl(profile, profile.id || profile.user_id) : FX.mediaUrl(profile.avatar_path))];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = '';
                        _b.label = 3;
                    case 3:
                        photo = _a;
                        return [2 /*return*/, "<span class=\"avatar ".concat(size, " fx-friend-avatar\"><span class=\"fx-avatar-fallback\">").concat(FX.esc(initials(profile)), "</span>").concat(photo ? "<img src=\"".concat(FX.esc(photo), "\" alt=\"").concat(FX.esc((profile === null || profile === void 0 ? void 0 : profile.display_name) || (profile === null || profile === void 0 ? void 0 : profile.username) || 'Member'), " profile picture\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "</span>")];
                }
            });
        });
    }
    function personRow(profile_1) {
        return __awaiter(this, arguments, void 0, function (profile, actions) {
            var name, _a, _b;
            if (actions === void 0) { actions = ''; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        name = (profile === null || profile === void 0 ? void 0 : profile.display_name) || (profile === null || profile === void 0 ? void 0 : profile.username) || 'Frnxup member';
                        _b = (_a = "<div class=\"fx-friend-row\"><a class=\"fx-friend-identity\" href=\"/Dashboard/profile.html?id=".concat(encodeURIComponent(profile.id), "\">")).concat;
                        return [4 /*yield*/, avatar(profile)];
                    case 1: return [2 /*return*/, _b.apply(_a, [_c.sent(), "<span class=\"fx-friend-copy\"><b>"]).concat(FX.esc(name), "</b><small>@").concat(FX.esc((profile === null || profile === void 0 ? void 0 : profile.username) || 'member'), "</small></span></a><div class=\"fx-friend-actions\">").concat(actions, "</div></div>")];
                }
            });
        });
    }
    function setEmpty(id, message) { var host = $(id); if (host)
        FXStates.empty(host, { title: 'Nothing to show yet', message: message }); }
    function setError(id, error, retry) { var host = $(id); if (host)
        FXStates.fail(host, error, { retry: retry }); }
    function renderMyFriends() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, friendships, error, count, ids, friendCount, remaining, countLabel, progress, capacityMarkup, findFriendsLink, _b, profiles, profileError, rows;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#my-friends');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your friends', message: 'Checking your Frnxup connections.' });
                        return [4 /*yield*/, FX.client.from('friendships')
                                .select('user_a,user_b', { count: 'exact' })
                                .or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 1:
                        _a = _c.sent(), friendships = _a.data, error = _a.error, count = _a.count;
                        if (error)
                            return [2 /*return*/, setError('#my-friends', error, renderMyFriends)];
                        ids = (friendships || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; });
                        friendCount = typeof count === 'number' && Number.isFinite(count) ? count : ids.length;
                        remaining = Math.max(0, 10000 - friendCount);
                        countLabel = "".concat(friendCount.toLocaleString(), " / 10,000 friends");
                        progress = Math.min(100, (friendCount / 10000) * 100);
                        capacityMarkup = "<section class=\"fx-friend-capacity\" aria-label=\"Friend capacity\"><div class=\"fx-friend-capacity-copy\"><strong>".concat(FX.esc(countLabel), "</strong><span>").concat(remaining.toLocaleString(), " ").concat(remaining === 1 ? 'slot' : 'slots', " available</span></div><div class=\"fx-friend-capacity-track\" role=\"progressbar\" aria-valuemin=\"0\" aria-valuemax=\"10000\" aria-valuenow=\"").concat(Math.min(10000, friendCount), "\"><span style=\"width:").concat(progress.toFixed(2), "%\"></span></div></section>");
                        findFriendsLink = $('#fx-find-friends');
                        if (findFriendsLink) {
                            if (friendCount >= 10000) {
                                findFriendsLink.removeAttribute('href');
                                findFriendsLink.setAttribute('aria-disabled', 'true');
                                findFriendsLink.classList.add('is-disabled');
                                findFriendsLink.title = 'You have reached the maximum of 10,000 friends.';
                            }
                            else {
                                findFriendsLink.setAttribute('href', 'suggestions.html');
                                findFriendsLink.setAttribute('aria-disabled', 'false');
                                findFriendsLink.classList.remove('is-disabled');
                                findFriendsLink.removeAttribute('title');
                            }
                        }
                        if (!ids.length) {
                            host.innerHTML = "".concat(capacityMarkup, "<div class=\"empty\">Your friends will appear here. Find people and send a friend request to get started.</div>");
                            FXStates.loaded(host);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name')];
                    case 2:
                        _b = _c.sent(), profiles = _b.data, profileError = _b.error;
                        if (profileError)
                            return [2 /*return*/, setError('#my-friends', profileError, renderMyFriends)];
                        return [4 /*yield*/, Promise.all((profiles || []).map(function (profile) { return personRow(profile, "<a class=\"button subtle\" href=\"/Dashboard/profile.html?id=".concat(encodeURIComponent(profile.id), "\">Profile</a><button class=\"button danger\" data-remove-friend=\"").concat(profile.id, "\" type=\"button\">Remove</button>")); }))];
                    case 3:
                        rows = _c.sent();
                        host.innerHTML = capacityMarkup + (rows.join('') || '<div class="empty">Your friends will appear here.</div>');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderRequests() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, requestRows, missingIds, related, lookupError_1, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#friend-requests');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading friend requests', message: 'Checking requests sent to you.' });
                        return [4 /*yield*/, FX.client.from('friend_requests')
                                .select('id,sender_id,created_at,profiles!friend_requests_sender_id_fkey(id,username,display_name,avatar_path)')
                                .eq('receiver_id', FX.user.id).eq('status', 'pending').order('created_at', { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            return [2 /*return*/, setError('#friend-requests', error, renderRequests)];
                        requestRows = data || [];
                        missingIds = requestRows.filter(function (row) { return !row.profiles; }).map(function (row) { return row.sender_id; }).filter(Boolean);
                        related = new Map();
                        if (!(missingIds.length && FX.relatedMemberProfiles)) return [3 /*break*/, 5];
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.relatedMemberProfiles(missingIds)];
                    case 3:
                        (_b.sent()).forEach(function (profile) { return related.set(profile.user_id, __assign(__assign({}, profile), { id: profile.user_id })); });
                        return [3 /*break*/, 5];
                    case 4:
                        lookupError_1 = _b.sent();
                        console.warn('[Frnxup avatars] Friend-request profile lookup unavailable:', (lookupError_1 === null || lookupError_1 === void 0 ? void 0 : lookupError_1.message) || lookupError_1);
                        return [3 /*break*/, 5];
                    case 5: return [4 /*yield*/, Promise.all(requestRows.map(function (row) { return personRow(row.profiles || related.get(row.sender_id) || { id: row.sender_id, display_name: 'Frnxup member' }, "<button class=\"button primary\" data-accept=\"".concat(row.id, "\" type=\"button\">Accept</button><button class=\"button subtle\" data-decline=\"").concat(row.id, "\" type=\"button\">Decline</button>")); }))];
                    case 6:
                        rows = _b.sent();
                        host.innerHTML = rows.join('') || '<div class="empty">No new friend requests.</div>';
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderSentRequests() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, requestRows, missingIds, related, lookupError_2, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#sent-requests');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading sent requests', message: 'Checking requests you have sent.' });
                        return [4 /*yield*/, FX.client.from('friend_requests')
                                .select('id,receiver_id,created_at,profiles!friend_requests_receiver_id_fkey(id,username,display_name,avatar_path)')
                                .eq('sender_id', FX.user.id).eq('status', 'pending').order('created_at', { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            return [2 /*return*/, setError('#sent-requests', error, renderSentRequests)];
                        requestRows = data || [];
                        missingIds = requestRows.filter(function (row) { return !row.profiles; }).map(function (row) { return row.receiver_id; }).filter(Boolean);
                        related = new Map();
                        if (!(missingIds.length && FX.relatedMemberProfiles)) return [3 /*break*/, 5];
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.relatedMemberProfiles(missingIds)];
                    case 3:
                        (_b.sent()).forEach(function (profile) { return related.set(profile.user_id, __assign(__assign({}, profile), { id: profile.user_id })); });
                        return [3 /*break*/, 5];
                    case 4:
                        lookupError_2 = _b.sent();
                        console.warn('[Frnxup avatars] Sent-request profile lookup unavailable:', (lookupError_2 === null || lookupError_2 === void 0 ? void 0 : lookupError_2.message) || lookupError_2);
                        return [3 /*break*/, 5];
                    case 5: return [4 /*yield*/, Promise.all(requestRows.map(function (row) { return personRow(row.profiles || related.get(row.receiver_id) || { id: row.receiver_id, display_name: 'Frnxup member' }, "<span class=\"fx-pending-label\">Pending</span><button class=\"button subtle\" data-cancel=\"".concat(row.id, "\" type=\"button\">Cancel</button>")); }))];
                    case 6:
                        rows = _b.sent();
                        host.innerHTML = rows.join('') || '<div class="empty">You have no pending sent requests.</div>';
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderBlocked() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, profiles, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#blocked-members');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading blocked members', message: 'Checking your blocked member list.' });
                        return [4 /*yield*/, FX.client.rpc('frnxup_blocked_members')];
                    case 1:
                        _a = _b.sent(), profiles = _a.data, error = _a.error;
                        if (error)
                            return [2 /*return*/, setError('#blocked-members', error, renderBlocked)];
                        if (!(profiles === null || profiles === void 0 ? void 0 : profiles.length))
                            return [2 /*return*/, setEmpty('#blocked-members', 'You have not blocked anyone.')];
                        return [4 /*yield*/, Promise.all(profiles.map(function (profile) { return personRow(profile, "<button class=\"button primary\" data-unblock=\"".concat(profile.id, "\" type=\"button\">Unblock</button>")); }))];
                    case 2:
                        rows = _b.sent();
                        host.innerHTML = rows.join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderSuggestions() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, ids, _b, profiles, profileError, _c, paths;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('#people-results');
                        if (!host || !FX.client)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Finding people', message: 'Loading member suggestions.' });
                        return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 30 })];
                    case 1:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error)
                            return [2 /*return*/, setError('#people-results', error, renderSuggestions)];
                        ids = (data || []).map(function (profile) { return profile.id; });
                        if (!ids.length) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,avatar_path').in('id', ids)];
                    case 2:
                        _c = _d.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _c = { data: [], error: null };
                        _d.label = 4;
                    case 4:
                        _b = _c, profiles = _b.data, profileError = _b.error;
                        if (profileError)
                            return [2 /*return*/, setError('#people-results', profileError, renderSuggestions)];
                        paths = new Map((profiles || []).map(function (profile) { return [profile.id, profile.avatar_path]; }));
                        return [4 /*yield*/, renderPeople((data || []).map(function (profile) { return (__assign(__assign({}, profile), { avatar_path: paths.get(profile.id) || '' })); }))];
                    case 5:
                        _d.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderPeople(people) {
        return __awaiter(this, void 0, void 0, function () {
            var host, count, personIds, _a, requestResult, friendshipResult, _b, requestByMember, friendIds, rows;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#people-results');
                        if (!host)
                            return [2 /*return*/];
                        count = $('#people-count');
                        if (count)
                            count.textContent = (people === null || people === void 0 ? void 0 : people.length) ? "".concat(people.length, " ").concat(people.length === 1 ? 'person' : 'people') : '';
                        personIds = (people || []).map(function (profile) { return profile.id; });
                        if (!personIds.length) return [3 /*break*/, 2];
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('friend_requests').select('id,sender_id,receiver_id').eq('status', 'pending').or("sender_id.eq.".concat(FX.user.id, ",receiver_id.eq.").concat(FX.user.id)),
                                FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))
                            ])];
                    case 1:
                        _b = _c.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _b = [{ data: [], error: null }, { data: [], error: null }];
                        _c.label = 3;
                    case 3:
                        _a = __read.apply(void 0, [_b, 2]), requestResult = _a[0], friendshipResult = _a[1];
                        if (requestResult.error || friendshipResult.error)
                            return [2 /*return*/, setError('#people-results', requestResult.error || friendshipResult.error, function () { return renderPeople(people); })];
                        requestByMember = new Map();
                        (requestResult.data || []).forEach(function (request) { return requestByMember.set(request.sender_id === FX.user.id ? request.receiver_id : request.sender_id, request); });
                        friendIds = new Set((friendshipResult.data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; }));
                        return [4 /*yield*/, Promise.all((people || []).map(function (profile) { return __awaiter(_this, void 0, void 0, function () {
                                var name, photo, _a, _1, mutual, shared, detail, profileUrl, pending, action;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            name = profile.display_name || profile.username || 'Frnxup member';
                                            photo = '';
                                            _b.label = 1;
                                        case 1:
                                            _b.trys.push([1, 5, , 6]);
                                            if (!profile.avatar_path) return [3 /*break*/, 3];
                                            return [4 /*yield*/, (FX.profileAvatarUrl ? FX.profileAvatarUrl(profile, profile.id) : FX.mediaUrl(profile.avatar_path))];
                                        case 2:
                                            _a = _b.sent();
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _a = '';
                                            _b.label = 4;
                                        case 4:
                                            photo = _a;
                                            return [3 /*break*/, 6];
                                        case 5:
                                            _1 = _b.sent();
                                            photo = '';
                                            return [3 /*break*/, 6];
                                        case 6:
                                            mutual = Number(profile.mutual_friends || 0);
                                            shared = Number(profile.shared_interests || profile.shared_count || 0);
                                            detail = [mutual ? "".concat(mutual, " communal ").concat(mutual === 1 ? 'friend' : 'friends') : '', shared ? "".concat(shared, " shared ").concat(shared === 1 ? 'interest' : 'interests') : ''].filter(Boolean).join(' · ');
                                            profileUrl = "/Dashboard/profile.html?id=".concat(encodeURIComponent(profile.id));
                                            pending = requestByMember.get(profile.id);
                                            action = '<button class="button primary" data-add="' + FX.esc(profile.id) + '" type="button">Add friend</button>';
                                            if (friendIds.has(profile.id))
                                                action = '<button class="button subtle" type="button" disabled>Friends</button>';
                                            else if ((pending === null || pending === void 0 ? void 0 : pending.sender_id) === FX.user.id)
                                                action = "<button class=\"button cancel-request\" data-cancel-pending=\"".concat(FX.esc(pending.id), "\" type=\"button\">Cancel request</button>");
                                            else if (pending)
                                                action = "<button class=\"button primary\" data-accept=\"".concat(FX.esc(pending.id), "\" type=\"button\">Accept request</button>");
                                            return [2 /*return*/, "<article class=\"fx-person-suggestion\">\n        <a class=\"fx-person-suggestion-avatar\" href=\"".concat(profileUrl, "\" aria-label=\"View ").concat(FX.esc(name), "\u2019s profile\">\n          <span class=\"fx-avatar-fallback\">").concat(FX.esc(initials(profile)), "</span>\n          ").concat(photo ? "<img src=\"".concat(FX.esc(photo), "\" alt=\"").concat(FX.esc(name), " profile picture\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "\n        </a>\n        <div class=\"fx-person-suggestion-copy\"><b>").concat(FX.esc(name), "</b><small>@").concat(FX.esc(profile.username || 'member'), "</small></div>\n        <span class=\"fx-person-suggestion-detail\">").concat(detail ? FX.esc(detail) : 'Frnxup member', "</span>\n        <div class=\"fx-person-suggestion-actions\"><a class=\"button subtle\" href=\"").concat(profileUrl, "\">Profile</a>").concat(action, "</div>\n      </article>")];
                                    }
                                });
                            }); }))];
                    case 4:
                        rows = _c.sent();
                        host.innerHTML = rows.join('') || '<div class="empty">No people to show right now. Try another search or check back later.</div>';
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function setPeopleHeading(title, note) {
        var heading = $('#people-section-title');
        var description = $('#people-section-note');
        if (heading)
            heading.textContent = title;
        if (description)
            description.textContent = note;
    }
    function searchPeople(value) {
        return __awaiter(this, void 0, void 0, function () {
            var q, input, host, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        q = String(value || '').trim().replace(/[(),]/g, ' ');
                        input = $('#people-search');
                        if (input)
                            input.value = q;
                        if (!q) {
                            setPeopleHeading('Your Frnxup Circle', 'Discover active Frnxup members and send a friend request.');
                            return [2 /*return*/, renderSuggestions()];
                        }
                        setPeopleHeading('Search results', "Members matching \u201C".concat(q, "\u201D."));
                        host = $('#people-results');
                        if (host)
                            FXStates.loading(host, { title: 'Searching Frnxup members', message: "Looking for \u201C".concat(q, "\u201D.") });
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path')
                                .or("username.ilike.%".concat(q, "%,display_name.ilike.%").concat(q, "%")).neq('id', FX.user.id).limit(30)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            return [2 /*return*/, setError('#people-results', error, function () { return searchPeople(value); })];
                        return [4 /*yield*/, renderPeople(data || [])];
                    case 2:
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadCurrentView() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (view === 'my')
                    return [2 /*return*/, renderMyFriends()];
                if (view === 'requests')
                    return [2 /*return*/, renderRequests()];
                if (view === 'sent')
                    return [2 /*return*/, renderSentRequests()];
                if (view === 'blocked')
                    return [2 /*return*/, renderBlocked()];
                if (view === 'suggestions')
                    return [2 /*return*/, renderSuggestions()];
                return [2 /*return*/];
            });
        });
    }
    function addFriend(id, button) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, requestId, error, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', {
                                p_receiver_id: id
                            })];
                    case 2:
                        _a = _b.sent(), requestId = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!requestId)
                            throw new Error('The friend request was not created. Please try again.');
                        button.disabled = false;
                        button.textContent = 'Cancel request';
                        button.dataset.cancelPending = requestId;
                        delete button.dataset.add;
                        button.classList.remove('primary');
                        button.classList.add('cancel-request');
                        FX.toast('Friend request sent. You can cancel it until it is accepted.');
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _b.sent();
                        button.disabled = false;
                        FX.toast(error_1.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function cancelPendingRequest(requestId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button.disabled = true;
                        return [4 /*yield*/, FX.client.from('friend_requests').delete()
                                .eq('id', requestId).eq('sender_id', FX.user.id).eq('status', 'pending')];
                    case 1:
                        error = (_a.sent()).error;
                        if (error) {
                            button.disabled = false;
                            throw error;
                        }
                        FX.toast('Friend request cancelled.');
                        if (view === 'sent')
                            return [2 /*return*/, renderSentRequests()];
                        if (view === 'suggestions')
                            return [2 /*return*/, renderSuggestions()];
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var error_2, host, host, next, host, initialQuery;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _d.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _d.sent();
                    return [3 /*break*/, 3];
                case 2:
                    error_2 = _d.sent();
                    host = $('#my-friends') || $('#friend-requests') || $('#people-results') || document.querySelector('main');
                    if (host)
                        FXStates.fail(host, error_2, { retry: function () { return location.reload(); }, title: 'Friends could not be initialized' });
                    return [2 /*return*/];
                case 3:
                    if (!FX.client) {
                        host = $('#my-friends') || $('#friend-requests') || $('#people-results') || document.querySelector('main');
                        if (host)
                            FXStates.render(host, 'configuration');
                        return [2 /*return*/];
                    }
                    if (!FX.user) {
                        next = encodeURIComponent(location.pathname + location.search);
                        host = $('#my-friends') || $('#friend-requests') || $('#people-results') || document.querySelector('main');
                        if (host)
                            FXStates.render(host, 'auth', { title: 'Sign in to manage your connections', message: 'Your friends, requests and suggestions are available after you sign in.', href: "/Auth/index.html?next=".concat(next) });
                        return [2 /*return*/];
                    }
                    if (!(view === 'suggestions')) return [3 /*break*/, 8];
                    initialQuery = new URLSearchParams(location.search).get('q');
                    if (!initialQuery) return [3 /*break*/, 5];
                    $('#people-search').value = initialQuery;
                    return [4 /*yield*/, searchPeople(initialQuery)];
                case 4:
                    _d.sent();
                    return [3 /*break*/, 7];
                case 5: return [4 /*yield*/, renderSuggestions()];
                case 6:
                    _d.sent();
                    _d.label = 7;
                case 7:
                    (_a = $('#search-people')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { return searchPeople($('#people-search').value); });
                    (_b = $('#people-search')) === null || _b === void 0 ? void 0 : _b.addEventListener('keydown', function (event) { if (event.key === 'Enter') {
                        event.preventDefault();
                        searchPeople($('#people-search').value);
                    } });
                    (_c = $('#people-search')) === null || _c === void 0 ? void 0 : _c.addEventListener('search', function () { if (!$('#people-search').value.trim())
                        searchPeople(''); });
                    return [3 /*break*/, 10];
                case 8: return [4 /*yield*/, loadCurrentView()];
                case 9:
                    _d.sent();
                    _d.label = 10;
                case 10:
                    document.body.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, pair, error, requestId, accepted, error, error, error, error_3;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    button = event.target.closest('button');
                                    if (!button)
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 21, , 22]);
                                    if (!button.dataset.add) return [3 /*break*/, 3];
                                    return [4 /*yield*/, addFriend(button.dataset.add, button)];
                                case 2:
                                    _a.sent();
                                    return [3 /*break*/, 5];
                                case 3:
                                    if (!button.dataset.cancelPending) return [3 /*break*/, 5];
                                    return [4 /*yield*/, cancelPendingRequest(button.dataset.cancelPending, button)];
                                case 4:
                                    _a.sent();
                                    _a.label = 5;
                                case 5:
                                    if (!button.dataset.removeFriend) return [3 /*break*/, 9];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Remove this friend?')];
                                case 6:
                                    if (!(_a.sent()))
                                        return [2 /*return*/];
                                    pair = [FX.user.id, button.dataset.removeFriend].sort();
                                    return [4 /*yield*/, FX.client.from('friendships').delete().eq('user_a', pair[0]).eq('user_b', pair[1])];
                                case 7:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Friend removed.');
                                    return [4 /*yield*/, renderMyFriends()];
                                case 8:
                                    _a.sent();
                                    _a.label = 9;
                                case 9:
                                    if (!(button.dataset.accept || button.dataset.decline)) return [3 /*break*/, 14];
                                    requestId = button.dataset.accept || button.dataset.decline;
                                    accepted = !!button.dataset.accept;
                                    return [4 /*yield*/, FX.client.rpc('respond_friend_request', { p_request_id: requestId, p_accept: accepted })];
                                case 10:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast(accepted ? 'Friend request accepted.' : 'Request declined.');
                                    if (!(view === 'suggestions')) return [3 /*break*/, 12];
                                    return [4 /*yield*/, renderSuggestions()];
                                case 11:
                                    _a.sent();
                                    return [3 /*break*/, 14];
                                case 12: return [4 /*yield*/, renderRequests()];
                                case 13:
                                    _a.sent();
                                    _a.label = 14;
                                case 14:
                                    if (!button.dataset.cancel) return [3 /*break*/, 17];
                                    return [4 /*yield*/, FX.client.from('friend_requests').delete().eq('id', button.dataset.cancel).eq('sender_id', FX.user.id)];
                                case 15:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Friend request cancelled.');
                                    return [4 /*yield*/, renderSentRequests()];
                                case 16:
                                    _a.sent();
                                    _a.label = 17;
                                case 17:
                                    if (!button.dataset.unblock) return [3 /*break*/, 20];
                                    return [4 /*yield*/, FX.client.from('user_blocks').delete().eq('blocker_id', FX.user.id).eq('blocked_id', button.dataset.unblock)];
                                case 18:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Member unblocked.');
                                    return [4 /*yield*/, renderBlocked()];
                                case 19:
                                    _a.sent();
                                    _a.label = 20;
                                case 20: return [3 /*break*/, 22];
                                case 21:
                                    error_3 = _a.sent();
                                    FX.toast(error_3.message || 'That action could not be completed.');
                                    return [3 /*break*/, 22];
                                case 22: return [2 /*return*/];
                            }
                        });
                    }); });
                    return [2 /*return*/];
            }
        });
    }); });
})();
