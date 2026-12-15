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
    var interestList = ['Technology', 'Business', 'Education', 'Religion', 'Music', 'Sports', 'Fashion', 'Politics', 'Travel', 'Entertainment', 'Health & fitness', 'Art & culture', 'Photography', 'Gaming', 'Food', 'Relationships', 'Science', 'Parenting'];
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var p, details, birthday, p, details, interestDetails, savedInterests_1, d, p;
            var _this = this;
            var _a, _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0: return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _f.sent();
                        if (!FX.client)
                            return [2 /*return*/];
                        if (!FX.user && !$('#public-profile'))
                            return [2 /*return*/];
                        if ($('#dash-name')) {
                            $('#dash-name').textContent = ((_a = FX.profile) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = FX.profile) === null || _b === void 0 ? void 0 : _b.username) || 'Frnxup member';
                            $('#dash-handle').textContent = '@' + (((_c = FX.profile) === null || _c === void 0 ? void 0 : _c.username) || 'member');
                            $('#dash-avatar').textContent = (((_d = FX.profile) === null || _d === void 0 ? void 0 : _d.display_name) || 'F').slice(0, 1).toUpperCase();
                            $('#account-status').textContent = 'Signed in as ' + (FX.user.email || FX.user.phone || 'verified member');
                        }
                        if (!$('#profile-form')) return [3 /*break*/, 4];
                        p = FX.profile || {};
                        $('#display-name').value = p.display_name || '';
                        $('#username').value = p.username || '';
                        $('#bio').value = p.bio || '';
                        return [4 /*yield*/, FX.client.from('profile_details').select('education,occupation,activity_notifications_enabled,close_circle_enabled').eq('profile_id', FX.user.id).maybeSingle()];
                    case 2:
                        details = (_f.sent()).data;
                        return [4 /*yield*/, FX.client.from('frnxup_private_birthday').select('birth_date,visibility,dm_enabled,friend_notifications_enabled,timezone').eq('user_id', FX.user.id).maybeSingle()];
                    case 3:
                        birthday = (_f.sent()).data;
                        $('#education').value = (details === null || details === void 0 ? void 0 : details.education) || '';
                        $('#occupation').value = (details === null || details === void 0 ? void 0 : details.occupation) || '';
                        $('#birth-date').value = (birthday === null || birthday === void 0 ? void 0 : birthday.birth_date) || '';
                        if ($('#birthday-visibility'))
                            $('#birthday-visibility').value = (birthday === null || birthday === void 0 ? void 0 : birthday.visibility) || 'private';
                        if ($('#birthday-dm-enabled'))
                            $('#birthday-dm-enabled').checked = (birthday === null || birthday === void 0 ? void 0 : birthday.dm_enabled) !== false;
                        if ($('#birthday-friend-notifications-enabled'))
                            $('#birthday-friend-notifications-enabled').checked = (birthday === null || birthday === void 0 ? void 0 : birthday.friend_notifications_enabled) !== false;
                        if ($('#birthday-timezone'))
                            $('#birthday-timezone').value = (birthday === null || birthday === void 0 ? void 0 : birthday.timezone) || 'Africa/Lagos';
                        if ($('#activity-notifications'))
                            $('#activity-notifications').value = String((details === null || details === void 0 ? void 0 : details.activity_notifications_enabled) !== false);
                        if ($('#close-circle-enabled'))
                            $('#close-circle-enabled').value = String((details === null || details === void 0 ? void 0 : details.close_circle_enabled) !== false);
                        $('#profile-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var dob, updates, av, cover, _a, _b, error, detailError, birthdayTimezone, birthdayError, timezoneError, err_1; var _c, _d, _e, _f, _g, _h; return __generator(this, function (_j) {
                            switch (_j.label) {
                                case 0:
                                    e.preventDefault();
                                    _j.label = 1;
                                case 1:
                                    _j.trys.push([1, 10, , 11]);
                                    dob = $('#birth-date').value || null;
                                    if (dob && new Date("".concat(dob, "T00:00:00")) > new Date())
                                        throw new Error('Date of birth cannot be in the future.');
                                    updates = { display_name: $('#display-name').value.trim(), username: $('#username').value.trim().replace(/^@/, ''), bio: $('#bio').value.trim() };
                                    if (!/^[A-Za-z0-9_]{3,24}$/.test(updates.username)) { FX.setMessage('#profile-msg', 'Choose a username using 3–24 letters, numbers or underscores only. Do not use spaces or punctuation.', 'error'); return [2 /*return*/]; }
                                    av = $('#avatar-file').files[0], cover = $('#cover-file').files[0];
                                    if (!av) return [3 /*break*/, 3];
                                    _a = updates;
                                    return [4 /*yield*/, FX.upload(av, 'avatars')];
                                case 2:
                                    _a.avatar_path = _j.sent();
                                    _j.label = 3;
                                case 3:
                                    if (!cover) return [3 /*break*/, 5];
                                    _b = updates;
                                    return [4 /*yield*/, FX.upload(cover, 'covers')];
                                case 4:
                                    _b.cover_path = _j.sent();
                                    _j.label = 5;
                                case 5: return [4 /*yield*/, FX.client.from('profiles').update(updates).eq('id', FX.user.id)];
                                case 6:
                                    error = (_j.sent()).error;
                                    if (error)
                                        throw error;
                                    return [4 /*yield*/, FX.client.from('profile_details').update({ education: $('#education').value.trim(), occupation: $('#occupation').value.trim(), activity_notifications_enabled: ((_c = $('#activity-notifications')) === null || _c === void 0 ? void 0 : _c.value) !== 'false', close_circle_enabled: ((_d = $('#close-circle-enabled')) === null || _d === void 0 ? void 0 : _d.value) !== 'false' }).eq('profile_id', FX.user.id)];
                                case 7:
                                    detailError = (_j.sent()).error;
                                    if (detailError)
                                        throw detailError;
                                    birthdayTimezone = ((_e = $('#birthday-timezone')) === null || _e === void 0 ? void 0 : _e.value.trim()) || 'Africa/Lagos';
                                    try {
                                        new Intl.DateTimeFormat('en', { timeZone: birthdayTimezone }).format(new Date());
                                    }
                                    catch (_) {
                                        throw new Error('Enter a valid IANA timezone, such as Africa/Lagos.');
                                    }
                                    return [4 /*yield*/, FX.client.from('frnxup_private_birthday').upsert({ user_id: FX.user.id, birth_date: dob, visibility: ((_f = $('#birthday-visibility')) === null || _f === void 0 ? void 0 : _f.value) || 'private', dm_enabled: ((_g = $('#birthday-dm-enabled')) === null || _g === void 0 ? void 0 : _g.checked) !== false, friend_notifications_enabled: ((_h = $('#birthday-friend-notifications-enabled')) === null || _h === void 0 ? void 0 : _h.checked) !== false, timezone: birthdayTimezone, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })];
                                case 8:
                                    birthdayError = (_j.sent()).error;
                                    if (birthdayError)
                                        throw birthdayError;
                                    return [4 /*yield*/, FX.client.from('frnxup_user_preferences').update({ timezone: birthdayTimezone, updated_at: new Date().toISOString() }).eq('user_id', FX.user.id)];
                                case 9:
                                    timezoneError = (_j.sent()).error;
                                    if (timezoneError)
                                        throw timezoneError;
                                    FX.setMessage('#profile-msg', 'Profile and birthday privacy settings saved.');
                                    FXStates.clearUpload('#profile-msg');
                                    return [3 /*break*/, 11];
                                case 10:
                                    err_1 = _j.sent();
                                    FXStates.failUpload('#profile-msg', err_1, { retry: function () { return $('#profile-form').requestSubmit(); } });
                                    return [3 /*break*/, 11];
                                case 11: return [2 /*return*/];
                            }
                        }); }); };
                        _f.label = 4;
                    case 4:
                        if (!$('#privacy-form')) return [3 /*break*/, 6];
                        p = FX.profile || {};
                        $('#profile-visibility').value = p.profile_visibility || 'public';
                        $('#friends-visibility').value = p.friends_visibility || 'friends';
                        return [4 /*yield*/, FX.client.from('profile_details').select('details_visibility').eq('profile_id', FX.user.id).maybeSingle()];
                    case 5:
                        details = (_f.sent()).data;
                        $('#details-visibility').value = (details === null || details === void 0 ? void 0 : details.details_visibility) || 'friends';
                        $('#friend-policy').value = p.friend_request_policy || 'everyone';
                        $('#message-policy').value = p.message_policy || 'friends';
                        $('#online-visibility').value = p.online_visibility || 'friends';
                        $('#privacy-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var error, de; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    e.preventDefault();
                                    return [4 /*yield*/, FX.client.from('profiles').update({ profile_visibility: $('#profile-visibility').value, friends_visibility: $('#friends-visibility').value, friend_request_policy: $('#friend-policy').value, message_policy: $('#message-policy').value, online_visibility: $('#online-visibility').value }).eq('id', FX.user.id)];
                                case 1:
                                    error = (_a.sent()).error;
                                    return [4 /*yield*/, FX.client.from('profile_details').upsert({ profile_id: FX.user.id, details_visibility: $('#details-visibility').value })];
                                case 2:
                                    de = (_a.sent()).error;
                                    FX.setMessage('#privacy-msg', error ? error.message : de ? de.message : 'Privacy settings saved.');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        _f.label = 6;
                    case 6:
                        if (!$('#interest-options')) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.client.from('profile_details').select('interests').eq('profile_id', FX.user.id).maybeSingle()];
                    case 7:
                        interestDetails = (_f.sent()).data;
                        savedInterests_1 = (interestDetails === null || interestDetails === void 0 ? void 0 : interestDetails.interests) || [];
                        $('#interest-options').innerHTML = interestList.map(function (i) { return "<label class=\"tag\" style=\"gap:7px\"><input type=\"checkbox\" value=\"".concat(i, "\" ").concat(savedInterests_1.includes(i) ? 'checked' : '', ">").concat(i, "</label>"); }).join('');
                        $('#interests-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var interests, error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    e.preventDefault();
                                    interests = FX.qsa('#interest-options input[type=checkbox]:checked').map(function (x) { return x.value; });
                                    return [4 /*yield*/, FX.client.from('profile_details').upsert({ profile_id: FX.user.id, interests: interests })];
                                case 1:
                                    error = (_a.sent()).error;
                                    FX.setMessage('#interests-msg', error ? error.message : 'Interests saved.');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        _f.label = 8;
                    case 8:
                        if (!$('#location-form')) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.from('profile_locations').select('*').eq('profile_id', FX.user.id).maybeSingle()];
                    case 9:
                        d = (_f.sent()).data;
                        p = d || {};
                        $('#country').value = p.country || '';
                        $('#state').value = p.state || '';
                        $('#city').value = p.city || '';
                        $('#location-visibility').value = p.location_visibility || 'friends';
                        $('#location-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    e.preventDefault();
                                    return [4 /*yield*/, FX.client.from('profile_locations').upsert({ profile_id: FX.user.id, country: $('#country').value.trim(), state: $('#state').value.trim(), city: $('#city').value.trim(), location_visibility: $('#location-visibility').value })];
                                case 1:
                                    error = (_a.sent()).error;
                                    FX.setMessage('#location-msg', error ? error.message : 'Location settings saved.');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        _f.label = 10;
                    case 10:
                        if ($('#change-password'))
                            $('#change-password').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var p, error; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        p = $('#new-password').value;
                                        if (p.length < 8)
                                            return [2 /*return*/, FX.setMessage('#security-msg', 'Password must have at least 8 characters.')];
                                        return [4 /*yield*/, FX.client.auth.updateUser({ password: p })];
                                    case 1:
                                        error = (_a.sent()).error;
                                        FX.setMessage('#security-msg', error ? error.message : 'Password updated.');
                                        return [2 /*return*/];
                                }
                            }); }); };
                        if ($('#signout-all'))
                            $('#signout-all').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, FX.trackActivity('sign_out', 'auth', '/Dashboard/security.html', { scope: 'global' })];
                                    case 1:
                                        _a.sent();
                                        return [4 /*yield*/, FX.client.auth.signOut({ scope: 'global' })];
                                    case 2:
                                        error = (_a.sent()).error;
                                        if (error)
                                            FX.toast(error.message);
                                        else
                                            location.href = '/Auth/index.html';
                                        return [2 /*return*/];
                                }
                            }); }); };
                        if ($('#delete-account'))
                            $('#delete-account').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var err_2; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, window.FrnxupPrompts.confirm('Permanently delete your Frnxup account and associated profile content? This cannot be undone. Sign in again first if your session is older than 30 minutes.')];
                                    case 1:
                                        if (!(_a.sent()))
                                            return [2 /*return*/];
                                        _a.label = 2;
                                    case 2:
                                        _a.trys.push([2, 5, , 6]);
                                        return [4 /*yield*/, FX.invoke('delete-account', {})];
                                    case 3:
                                        _a.sent();
                                        return [4 /*yield*/, FX.client.auth.signOut({ scope: 'global' })];
                                    case 4:
                                        _a.sent();
                                        location.href = '/index.html';
                                        return [3 /*break*/, 6];
                                    case 5:
                                        err_2 = _a.sent();
                                        FX.setMessage('#security-msg', err_2.message);
                                        return [3 /*break*/, 6];
                                    case 6: return [2 /*return*/];
                                }
                            }); }); };
                        if (!$('#public-profile')) return [3 /*break*/, 12];
                        return [4 /*yield*/, loadPublicProfile()];
                    case 11:
                        _f.sent();
                        _f.label = 12;
                    case 12:
                        (_e = $('#logout')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, FX.trackActivity('sign_out', 'auth', location.pathname)];
                                case 1:
                                    _a.sent();
                                    return [4 /*yield*/, FX.client.auth.signOut()];
                                case 2:
                                    _a.sent();
                                    location.href = '/index.html';
                                    return [2 /*return*/];
                            }
                        }); }); });
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadPublicProfile() {
        return __awaiter(this, void 0, void 0, function () {
            function sendRequest() {
                return __awaiter(this, void 0, void 0, function () {
                    var button, _a, created, error;
                    var _this = this;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                button = $('#profile-add');
                                button.disabled = true;
                                return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id })];
                            case 1:
                                _a = _b.sent(), created = _a.data, error = _a.error;
                                button.disabled = false;
                                if (error) {
                                    FX.toast(error.message);
                                    return [2 /*return*/];
                                }
                                if (!created) {
                                    FX.toast('The friend request was not created. Please try again.');
                                    return [2 /*return*/];
                                }
                                pendingRequestId_1 = created;
                                button.textContent = 'Cancel friend request';
                                button.classList.add('cancel-request');
                                button.onclick = function () { return __awaiter(_this, void 0, void 0, function () { var cancelError; return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            button.disabled = true;
                                            return [4 /*yield*/, FX.client.from('friend_requests').delete().eq('id', pendingRequestId_1).eq('sender_id', FX.user.id).eq('status', 'pending')];
                                        case 1:
                                            cancelError = (_a.sent()).error;
                                            button.disabled = false;
                                            if (cancelError) {
                                                FX.toast(cancelError.message);
                                                return [2 /*return*/];
                                            }
                                            button.textContent = 'Add friend';
                                            button.classList.remove('cancel-request');
                                            button.onclick = sendRequest;
                                            FX.toast('Friend request cancelled.');
                                            return [2 /*return*/];
                                    }
                                }); }); };
                                FX.toast('Friend request sent.');
                                return [2 /*return*/];
                        }
                    });
                });
            }
            var postsHost, id, _a, p, error, _b, _c, details, detailsError, _d, loc, locationError, d, l, isSelf, friends, _e, isFriend, friendStatusError, detailsVisible, locationVisible, meta, u, _f, requestRows, requestError, pending_1, pendingRequestId_1, _g, profileFriends, friendsError, _h, _j, posts, postsError, _k, profilePages, pagesError, memberPage, memberPostName, pageBadge, postIds, _l, mediaRows, mediaError, _m, mediaBy, _o, _p, p0, allMedia, mediaUrls, urlBy, actionCountsMap;
            var e_1, _q;
            var _this = this;
            var _r;
            return __generator(this, function (_s) {
                switch (_s.label) {
                    case 0:
                        postsHost = $('#profile-posts');
                        if (postsHost && postsHost.dataset.fxHasContent !== 'true')
                            FXStates.loading(postsHost, { title: 'Loading profile', message: 'Fetching profile information and public posts.' });
                        id = new URLSearchParams(location.search).get('id') || ((_r = FX.user) === null || _r === void 0 ? void 0 : _r.id);
                        if (id && FX.user)
                            FX.trackActivity('profile_view', 'profile', id);
                        if (!id) {
                            $('#profile-name').textContent = 'Profile unavailable';
                            $('#profile-bio').textContent = 'This profile could not be identified.';
                            $('#profile-add').hidden = $('#profile-message').hidden = $('#profile-block').hidden = true;
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,bio,avatar_path,cover_path,profile_visibility,account_status,is_verified,message_policy,created_at').eq('id', id).maybeSingle()];
                    case 1:
                        _a = _s.sent(), p = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail($('#profile-posts'), error, { retry: loadPublicProfile });
                            $('#profile-name').textContent = 'Profile could not be loaded';
                            return [2 /*return*/];
                        }
                        if (!p) {
                            FXStates.render($('#profile-posts'), 'unavailable', { title: 'Profile unavailable', message: 'This profile may have been removed or is no longer public.' });
                            $('#profile-name').textContent = 'Profile unavailable';
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all([FX.client.from('profile_details').select('education,occupation,interests,details_visibility').eq('profile_id', id).maybeSingle(), FX.client.from('profile_locations').select('*').eq('profile_id', id).maybeSingle()])];
                    case 2:
                        _b = __read.apply(void 0, [_s.sent(), 2]), _c = _b[0], details = _c.data, detailsError = _c.error, _d = _b[1], loc = _d.data, locationError = _d.error;
                        if (detailsError || locationError) {
                            FXStates.fail($('#profile-meta'), detailsError || locationError, { retry: loadPublicProfile, title: 'Profile details could not be loaded' });
                            return [2 /*return*/];
                        }
                        d = details || {}, l = loc || {};
                        $('#profile-name').textContent = p.display_name || p.username;
                        $('#profile-handle').textContent = '@' + p.username;
                        $('#profile-bio').textContent = p.bio || '';
                        isSelf = !!FX.user && id === FX.user.id;
                        friends = isSelf;
                        if (!(!isSelf && FX.user)) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.rpc('are_friends', { a: FX.user.id, b: id })];
                    case 3:
                        _e = _s.sent(), isFriend = _e.data, friendStatusError = _e.error;
                        if (friendStatusError) {
                            FXStates.fail($('#profile-meta'), friendStatusError, { retry: loadPublicProfile, title: 'Profile visibility could not be checked' });
                            return [2 /*return*/];
                        }
                        friends = isFriend === true;
                        _s.label = 4;
                    case 4:
                        detailsVisible = isSelf || d.details_visibility === 'public' || (d.details_visibility === 'friends' && friends);
                        locationVisible = isSelf || l.location_visibility === 'public' || (l.location_visibility === 'friends' && friends);
                        meta = __spreadArray(__spreadArray([], __read((detailsVisible ? [d.education, d.occupation, (d.interests || []).join(' · ')] : [])), false), __read((locationVisible ? [l.city, l.state, l.country] : [])), false).filter(Boolean);
                        $('#profile-meta').textContent = meta.join(' · ');
                        $('#profile-avatar').textContent = (p.display_name || p.username || 'F').slice(0, 1).toUpperCase();
                        if (!p.cover_path) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.mediaUrl(p.cover_path)];
                    case 5:
                        u = _s.sent();
                        if (u)
                            $('#cover').style.background = "center/cover url('".concat(u, "')");
                        _s.label = 6;
                    case 6:
                        if (!p.avatar_path) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.mediaUrl(p.avatar_path)];
                    case 7:
                        u = _s.sent();
                        if (u)
                            $('#profile-avatar').innerHTML = "<img src=\"".concat(u, "\">");
                        _s.label = 8;
                    case 8:
                        if (!(!FX.user || isSelf)) return [3 /*break*/, 9];
                        $('#profile-add').hidden = $('#profile-decline').hidden = $('#profile-message').hidden = $('#profile-block').hidden = true;
                        if ($('#profile-other-actions')) $('#profile-other-actions').hidden = true;
                        if ($('#profile-self-actions')) $('#profile-self-actions').hidden = !isSelf;
                        if (isSelf && $('#profile-share-self')) $('#profile-share-self').onclick = function () { var profileUrl = new URL('/Dashboard/profile.html', location.origin); profileUrl.searchParams.set('id', id); var shareData = { title: (p.display_name || p.username || 'Frnxup member') + ' on Frnxup', text: 'Connect with me on Frnxup.', url: profileUrl.toString() }; if (navigator.share) navigator.share(shareData).catch(function (shareError) { if ((shareError === null || shareError === void 0 ? void 0 : shareError.name) !== 'AbortError') FX.toast('Profile sharing was cancelled or unavailable.'); }); else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(profileUrl.toString()).then(function () { FX.toast('Profile link copied.'); }).catch(function () { FX.toast('Could not copy the profile link.'); }); else { var copyField = document.createElement('textarea'); copyField.value = profileUrl.toString(); copyField.style.position = 'fixed'; copyField.style.opacity = '0'; document.body.appendChild(copyField); copyField.select(); var copied = document.execCommand('copy'); copyField.remove(); FX.toast(copied ? 'Profile link copied.' : 'Could not copy the profile link.'); } };
                        return [3 /*break*/, 11];
                    case 9: return [4 /*yield*/, FX.client.from('friend_requests').select('id,sender_id,receiver_id,status').eq('status', 'pending').or("and(sender_id.eq.".concat(FX.user.id, ",receiver_id.eq.").concat(id, "),and(sender_id.eq.").concat(id, ",receiver_id.eq.").concat(FX.user.id, ")")).limit(1)];
                    case 10:
                        _f = _s.sent(), requestRows = _f.data, requestError = _f.error;
                        if ($('#profile-other-actions')) $('#profile-other-actions').hidden = false;
                        if ($('#profile-self-actions')) $('#profile-self-actions').hidden = true;
                        if (requestError) {
                            FX.toast('Friend request status could not be checked.');
                        }
                        pending_1 = (requestRows === null || requestRows === void 0 ? void 0 : requestRows[0]) || null;
                        if (friends) {
                            $('#profile-add').hidden = true;
                            $('#profile-add').textContent = 'Friends';
                        }
                        else if ((pending_1 === null || pending_1 === void 0 ? void 0 : pending_1.sender_id) === FX.user.id) {
                            $('#profile-add').textContent = 'Cancel friend request';
                            $('#profile-add').classList.add('cancel-request');
                            $('#profile-add').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var button, error; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        button = $('#profile-add');
                                        button.disabled = true;
                                        return [4 /*yield*/, FX.client.from('friend_requests').delete().eq('id', pending_1.id).eq('sender_id', FX.user.id).eq('status', 'pending')];
                                    case 1:
                                        error = (_a.sent()).error;
                                        button.disabled = false;
                                        if (error) {
                                            FX.toast(error.message);
                                            return [2 /*return*/];
                                        }
                                        FX.toast('Friend request cancelled.');
                                        button.textContent = 'Add friend';
                                        button.classList.remove('cancel-request');
                                        button.onclick = sendRequest;
                                        return [2 /*return*/];
                                }
                            }); }); };
                        }
                        else if ((pending_1 === null || pending_1 === void 0 ? void 0 : pending_1.receiver_id) === FX.user.id) {
                            $('#profile-add').textContent = 'Accept friend request';
                            $('#profile-decline').hidden = false;
                            $('#profile-add').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, FX.client.rpc('respond_friend_request', { p_request_id: pending_1.id, p_accept: true })];
                                    case 1:
                                        error = (_a.sent()).error;
                                        if (error) {
                                            FX.toast(error.message);
                                            return [2 /*return*/];
                                        }
                                        FX.toast('Friend request accepted.');
                                        $('#profile-add').hidden = $('#profile-decline').hidden = true;
                                        return [2 /*return*/];
                                }
                            }); }); };
                            $('#profile-decline').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, FX.client.rpc('respond_friend_request', { p_request_id: pending_1.id, p_accept: false })];
                                    case 1:
                                        error = (_a.sent()).error;
                                        if (error) {
                                            FX.toast(error.message);
                                            return [2 /*return*/];
                                        }
                                        FX.toast('Friend request declined.');
                                        $('#profile-add').textContent = 'Add friend';
                                        $('#profile-add').classList.remove('cancel-request');
                                        $('#profile-decline').hidden = true;
                                        $('#profile-add').onclick = sendRequest;
                                        return [2 /*return*/];
                                }
                            }); }); };
                        }
                        else {
                            $('#profile-add').onclick = sendRequest;
                        }
                        pendingRequestId_1 = null;
                        var profileMessageButton = $('#profile-message');
                        profileMessageButton.disabled = false;
                        profileMessageButton.textContent = 'Message';
                        profileMessageButton.removeAttribute('title');
                        if (!friends && p.message_policy !== 'everyone') {
                            profileMessageButton.disabled = true;
                            profileMessageButton.textContent = 'Friends only';
                            profileMessageButton.title = 'This member accepts messages from Frnxup Circle friends only.';
                        }
                        else if (!friends) {
                            // Do not expose a clickable request action until the server confirms
                            // that this member has not already received a pending request.
                            profileMessageButton.disabled = true;
                            profileMessageButton.textContent = 'Checking…';
                            FX.client.rpc('frnxup_message_request_status', { p_peer_id: id }).then(function (statusResult) {
                                if (!document.documentElement.contains(profileMessageButton)) return;
                                if (!statusResult.error && statusResult.data === 'pending') {
                                    profileMessageButton.textContent = 'Request sent';
                                    profileMessageButton.disabled = true;
                                }
                                else {
                                    profileMessageButton.textContent = 'Message';
                                    profileMessageButton.disabled = false;
                                }
                            }).catch(function () {
                                if (document.documentElement.contains(profileMessageButton)) {
                                    profileMessageButton.textContent = 'Message';
                                    profileMessageButton.disabled = false;
                                }
                            });
                        }
                        profileMessageButton.onclick = function () {
                            if (profileMessageButton.disabled) return;
                            if (friends) {
                                profileMessageButton.disabled = true;
                                FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: [id] }).then(function (result) {
                                    if (result.error) throw result.error;
                                    location.href = '/Messages/chat.html?id=' + encodeURIComponent(result.data);
                                }).catch(function (messageError) { profileMessageButton.disabled = false; FX.toast(messageError.message || 'The conversation could not be opened.'); });
                                return;
                            }
                            if (p.message_policy !== 'everyone') {
                                FX.toast('This member only accepts messages from Frnxup Circle friends.');
                                return;
                            }
                            if (!window.FrnxupPrompts || !window.FrnxupPrompts.prompt) {
                                FX.toast('The message composer is unavailable. Please refresh and try again.');
                                return;
                            }
                            window.FrnxupPrompts.prompt('Your first message will be sent as a request. They can review your profile and accept before you can continue chatting.', '', {
                                title: 'Message ' + (p.display_name || p.username || 'this member'),
                                multiline: true,
                                placeholder: 'Write your message… (up to 1,000 characters)',
                                confirmText: 'Send request'
                            }).then(function (body) {
                                body = String(body || '').trim();
                                if (!body) return;
                                if (body.length > 1000) {
                                    FX.toast('Your first message must be 1,000 characters or fewer.');
                                    return;
                                }
                                profileMessageButton.disabled = true;
                                return FX.client.rpc('frnxup_send_message_request', { p_receiver_id: id, p_body: body }).then(function (result) {
                                    if (result.error) throw result.error;
                                    profileMessageButton.textContent = 'Request sent';
                                    FX.toast('Message request sent. You can continue chatting after they accept.');
                                });
                            }).catch(function (messageError) {
                                profileMessageButton.disabled = false;
                                profileMessageButton.textContent = 'Message';
                                FX.toast(messageError.message || 'The message request could not be sent.');
                            });
                        };
                        $('#profile-block').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, window.FrnxupPrompts.confirm('Block this member? They will no longer be able to contact you or see your protected content.')];
                                case 1:
                                    if (!(_a.sent()))
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('user_blocks').insert({ blocker_id: FX.user.id, blocked_id: id })];
                                case 2:
                                    error = (_a.sent()).error;
                                    FX.toast(error ? error.message : 'Member blocked.');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        _s.label = 11;
                    case 11: return [4 /*yield*/, FX.client.rpc('frnxup_profile_friends', { p_profile_id: id })];
                    case 12:
                        _g = _s.sent(), profileFriends = _g.data, friendsError = _g.error;
                        if (friendsError) {
                            FXStates.fail($('#profile-friends'), friendsError, { retry: loadPublicProfile, title: 'Friends list could not be loaded' });
                        }
                        else {
                            $('#profile-friends-count').textContent = (profileFriends || []).length + ' visible';
                            if (profileFriends === null || profileFriends === void 0 ? void 0 : profileFriends.length)
                                $('#profile-friends').innerHTML = profileFriends.map(function (f) { return "<a class=\"tag\" href=\"/Dashboard/profile.html?id=".concat(f.id, "\" style=\"text-decoration:none\">").concat(FX.esc(f.display_name || f.username), "</a>"); }).join('');
                            else
                                FXStates.empty($('#profile-friends'), { title: 'No public friends to show', message: 'This member has no friends visible on their profile.' });
                        }
                        return [4 /*yield*/, Promise.all([FX.client.from('posts').select('id,user_id,page_id,body,created_at,media_path,media_type,comments_enabled,visibility').eq('user_id', id).is('page_id', null).eq('status', 'published').order('created_at', { ascending: false }).limit(20), FX.client.from('frnxup_pages').select('name,slug,is_primary,status,visibility_mode').eq('owner_user_id', id).eq('status', 'active').eq('visibility_mode', 'public').order('is_primary', { ascending: false }).order('created_at', { ascending: false }).limit(1)])];
                    case 13:
                        _h = __read.apply(void 0, [_s.sent(), 2]), _j = _h[0], posts = _j.data, postsError = _j.error, _k = _h[1], profilePages = _k.data, pagesError = _k.error;
                        if (postsError) {
                            FXStates.fail(postsHost, postsError, { retry: loadPublicProfile });
                            return [2 /*return*/];
                        }
                        if (pagesError) {
                            FX.toast('The associated Page information could not be loaded.');
                        }
                        memberPage = (profilePages === null || profilePages === void 0 ? void 0 : profilePages[0]) || null;
                        memberPostName = $('#profile-name').textContent || 'Frnxup member';
                        pageBadge = $('#profile-page-badge');
                        if (pageBadge) {
                            if (memberPage) {
                                pageBadge.hidden = false;
                                pageBadge.href = "/Pages/view.html?slug=".concat(encodeURIComponent(memberPage.slug));
                                pageBadge.textContent = "\u25A3 ".concat(memberPage.name, " \u00B7 Frnxup Page");
                            }
                            else
                                pageBadge.hidden = true;
                        }
                        postIds = (posts || []).map(function (x) { return x.id; });
                        if (!postIds.length) return [3 /*break*/, 15];
                        return [4 /*yield*/, FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', postIds).order('sort_order', { ascending: true })];
                    case 14:
                        _m = _s.sent();
                        return [3 /*break*/, 16];
                    case 15:
                        _m = { data: [], error: null };
                        _s.label = 16;
                    case 16:
                        _l = _m, mediaRows = _l.data, mediaError = _l.error;
                        if (mediaError) {
                            FXStates.fail(postsHost, mediaError, { retry: loadPublicProfile, title: 'Profile photos and videos could not be loaded' });
                            return [2 /*return*/];
                        }
                        mediaBy = new Map();
                        (mediaRows || []).forEach(function (m) { if (!mediaBy.has(m.post_id))
                            mediaBy.set(m.post_id, []); mediaBy.get(m.post_id).push(m); });
                        try {
                            for (_o = __values(posts || []), _p = _o.next(); !_p.done; _p = _o.next()) {
                                p0 = _p.value;
                                if (!mediaBy.has(p0.id) && p0.media_path)
                                    mediaBy.set(p0.id, [{ post_id: p0.id, media_path: p0.media_path, media_type: p0.media_type || 'image', sort_order: 1 }]);
                            }
                        }
                        catch (e_1_1) { e_1 = { error: e_1_1 }; }
                        finally {
                            try {
                                if (_p && !_p.done && (_q = _o.return)) _q.call(_o);
                            }
                            finally { if (e_1) throw e_1.error; }
                        }
                        allMedia = __spreadArray([], __read(mediaBy.values()), false).flat();
                        return [4 /*yield*/, Promise.all(allMedia.map(function (m) { return FX.mediaUrl(m.media_path); }))];
                    case 17:
                        mediaUrls = _s.sent();
                        urlBy = new Map(allMedia.map(function (m, i) { return [m.media_path, mediaUrls[i]]; }));
                        actionCountsMap = new Map();
                        if (!(postIds.length && window.FXPostReactions && window.FXPostReactions.loadCounts)) return [3 /*break*/, 19];
                        return [4 /*yield*/, window.FXPostReactions.loadCounts(postIds)];
                    case 18:
                        actionCountsMap = _s.sent() || new Map();
                        _s.label = 19;
                    case 19:
                        if (!(posts === null || posts === void 0 ? void 0 : posts.length)) {
                            FXStates.empty(postsHost, { title: 'No public posts yet', message: 'This member has not shared any public posts.' });
                            return [2 /*return*/];
                        }
                        postsHost.innerHTML = posts.map(function (p) {
                            var _a, actionStats = actionCountsMap.get(p.id) || {};
                            var gallery = ((_a = window.FXMediaTools) === null || _a === void 0 ? void 0 : _a.collage((mediaBy.get(p.id) || []).map(function (m) { var _a; return ({ url: urlBy.get(m.media_path), type: m.media_type, name: "frnxup-".concat(p.id, "-").concat(m.sort_order, ".").concat((((_a = m.media_path) === null || _a === void 0 ? void 0 : _a.split('.').pop()) || (m.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); }).filter(function (x) { return x.url; }), "profile-".concat(p.id), 'Post media')) || '';
                            var actions = window.FXPostReactions && window.FXPostReactions.markup ? window.FXPostReactions.markup(p.id, [], Number(actionStats.comments_count || 0), actionStats, p.comments_enabled !== false) : '';
                            return "<article class=\"card post-card\" data-post=\"".concat(p.id, "\" data-owner=\"").concat(p.user_id, "\" data-comments-enabled=\"").concat(p.comments_enabled === false ? '0' : '1', "\" data-visibility=\"").concat(FX.esc(p.visibility || 'public'), "\"><div class=\"post-header\"><div class=\"post-head-copy\"><div class=\"fx-post-author-line\"><b><a href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(id), "\">").concat(FX.esc(memberPostName), "</a></b>").concat(memberPage ? "<a class=\"fx-post-support-badge\" href=\"/Pages/view.html?slug=".concat(encodeURIComponent(memberPage.slug), "\" aria-label=\"Open ").concat(FX.esc(memberPostName), "’s Frnxup Page\" title=\"Open Frnxup Page\">SUPPORT</a>") : '', "</div><small class=\"muted\">").concat(FX.relative(p.created_at), "</small></div><button class=\"post-more\" data-post-menu=\"").concat(p.id, "\" aria-label=\"Post options\" title=\"Post options\">•••</button></div><div class=\"post-text\">").concat(FX.esc(p.body || ''), "</div>").concat(gallery, actions, "</article>");
                        }).join('');
                        FXStates.loaded(postsHost);
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('click', function (event) { var commentButton = event.target.closest('#profile-posts [data-comment]'); if (!commentButton) return; event.preventDefault(); if (window.FrnxupComments && window.FrnxupComments.openModal) window.FrnxupComments.openModal({ type: 'post', contextId: commentButton.getAttribute('data-comment'), title: 'Comments' }); else FX.toast('Comments are not available right now.'); });
    document.addEventListener('DOMContentLoaded', function () { return init().catch(function (error) { var host = document.querySelector('main') || document.body; FXStates.fail(host, error, { retry: init }); }); });
})();
