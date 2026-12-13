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
(function () {
    'use strict';
    function $(id) { return document.getElementById(id); }
    function msg(id, text, kind) { var el = $(id); if (el) {
        el.textContent = text || '';
        el.dataset.kind = kind || 'info';
    } }
    function safe(v) { return v == null ? '' : String(v); }
    function mask(v) { var s = String(v || ''); var a = s.indexOf('@'); return a > 1 ? s.slice(0, 2) + '•••' + s.slice(a) : s; }
    function invoke(name, body) {
        return __awaiter(this, void 0, void 0, function () { var r; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, FX.client.functions.invoke(name, { body: body })];
                case 1:
                    r = _a.sent();
                    if (r.error)
                        throw r.error;
                    if (r.data && r.data.error)
                        throw new Error(r.data.error);
                    return [2 /*return*/, r.data || {}];
            }
        }); });
    }
    function ageAllowed(value, minimum) { if (!value)
        return false; var dob = new Date(value + 'T00:00:00'), cut = new Date(); cut.setHours(0, 0, 0, 0); cut.setFullYear(cut.getFullYear() - minimum); return !isNaN(dob.getTime()) && dob < cut; }
    function html(s) { return FX.esc(s); }
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            function renderEmails() { var host = $('linked-emails'); host.innerHTML = ''; if (!emails.length) {
                host.textContent = 'No linked email addresses were found yet.';
                return;
            } emails.forEach(function (e) { var row = document.createElement('div'); row.className = 'fx-email-row'; var left = document.createElement('div'); left.className = 'fx-email-label'; var title = document.createElement('strong'); title.textContent = e.email; left.appendChild(title); var status = document.createElement('div'); status.className = 'fx-email-badge'; status.textContent = (e.is_primary ? 'Primary sign-in · ' : '') + (e.is_verified ? 'Verified' : 'Not verified') + (e.is_security_email ? ' · Security email' : ''); left.appendChild(status); row.appendChild(left); var actions = document.createElement('div'); if (e.is_verified && !e.is_security_email) {
                var set = document.createElement('button');
                set.type = 'button';
                set.textContent = 'Use for security';
                set.addEventListener('click', function () {
                    return __awaiter(this, void 0, void 0, function () { var q, err_1; return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                _a.trys.push([0, 2, , 3]);
                                return [4 /*yield*/, FX.client.rpc('frnxup_set_security_email', { p_email_id: e.id })];
                            case 1:
                                q = _a.sent();
                                if (q.error)
                                    throw q.error;
                                emails.forEach(function (x) { x.is_security_email = x.id === e.id; });
                                renderEmails();
                                FX.toast('Security email updated.');
                                return [3 /*break*/, 3];
                            case 2:
                                err_1 = _a.sent();
                                FX.toast(err_1.message || 'Could not change security email.');
                                return [3 /*break*/, 3];
                            case 3: return [2 /*return*/];
                        }
                    }); });
                });
                actions.appendChild(set);
            } if (!e.is_primary) {
                var remove = document.createElement('button');
                remove.type = 'button';
                remove.textContent = 'Remove';
                remove.addEventListener('click', function () {
                    return __awaiter(this, void 0, void 0, function () { var err_2; return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0:
                                if (!confirm('Remove ' + e.email + ' from your linked email addresses?'))
                                    return [2 /*return*/];
                                _a.label = 1;
                            case 1:
                                _a.trys.push([1, 3, , 4]);
                                return [4 /*yield*/, invoke('profile-email-remove', { email_id: e.id })];
                            case 2:
                                _a.sent();
                                emails = emails.filter(function (x) { return x.id !== e.id; });
                                renderEmails();
                                FX.toast('Email address removed.');
                                return [3 /*break*/, 4];
                            case 3:
                                err_2 = _a.sent();
                                FX.toast(err_2.message || 'Could not remove email.');
                                return [3 /*break*/, 4];
                            case 4: return [2 /*return*/];
                        }
                    }); });
                });
                actions.appendChild(remove);
            } row.appendChild(actions); host.appendChild(row); }); $('email-add-start').disabled = emails.length >= maxEmails; $('additional-email').disabled = emails.length >= maxEmails; }
            var user, id, keys, settingsResult, settings, minimum, maxEmails, cooldown, results, ident, bd, loc, pref, profile, emails, history, minDate, available, phoneApprovalStarted;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!window.FX || !FX.client)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search));
                            return [2 /*return*/];
                        }
                        id = user.id;
                        keys = ['member_minimum_age', 'member_max_linked_emails', 'member_username_cooldown_days', 'member_allow_other_name', 'member_require_state_lga', 'member_require_phone_on_signup', 'member_allow_public_name', 'member_allow_public_first_name', 'member_allow_public_surname', 'member_allow_public_email'];
                        return [4 /*yield*/, FX.client.from('site_settings').select('key,value').in('key', keys)];
                    case 2:
                        settingsResult = _a.sent();
                        settings = {};
                        (settingsResult.data || []).forEach(function (x) { settings[x.key] = x.value; });
                        minimum = Math.max(10, Number(settings.member_minimum_age || 10)), maxEmails = Math.min(10, Math.max(1, Number(settings.member_max_linked_emails || 10))), cooldown = Math.max(1, Number(settings.member_username_cooldown_days || 30));
                        if (settings.member_allow_other_name === false) {
                            $('member-other-name').parentNode.hidden = true;
                        }
                        if (settings.member_allow_public_name === false || settings.member_allow_public_first_name === false)
                            $('first-visibility').value = 'private';
                        if (settings.member_allow_public_name === false || settings.member_allow_public_surname === false)
                            $('surname-visibility').value = 'private';
                        if (settings.member_allow_public_email === false)
                            $('email-visibility').value = 'private';
                        return [4 /*yield*/, Promise.all([FX.client.from('frnxup_member_identity').select('*').eq('profile_id', id).maybeSingle(), FX.client.from('frnxup_private_birthday').select('*').eq('user_id', id).maybeSingle(), FX.client.from('profile_locations').select('*').eq('profile_id', id).maybeSingle(), FX.client.from('frnxup_user_preferences').select('country_code').eq('user_id', id).maybeSingle(), FX.client.from('profiles').select('username').eq('id', id).single(), FX.client.from('frnxup_member_emails').select('*').eq('user_id', id).order('created_at', { ascending: true }), FX.client.from('frnxup_username_change_history').select('last_changed_at').eq('user_id', id).maybeSingle()])];
                    case 3:
                        results = _a.sent();
                        ident = results[0].data || {}, bd = results[1].data || {}, loc = results[2].data || {}, pref = results[3].data || {}, profile = results[4].data || {}, emails = results[5].data || [], history = results[6].data || null;
                        $('member-first-name').value = ident.first_name || '';
                        $('member-surname').value = ident.surname || '';
                        $('member-other-name').value = ident.other_name || '';
                        $('member-birth-date').value = bd.birth_date || '';
                        $('member-username').value = profile.username || '';
                        $('member-country').value = pref.country_code || '';
                        $('member-state').value = loc.state || '';
                        $('member-lga').value = loc.local_government_area || '';
                        $('member-phone').value = ident.contact_phone || '';
                        $('first-visibility').value = ident.first_name_visibility || 'private';
                        $('surname-visibility').value = ident.surname_visibility || 'private';
                        $('email-visibility').value = ident.email_visibility || 'private';
                        if (settings.member_allow_public_name === false || settings.member_allow_public_first_name === false) { $('first-visibility').value = 'private'; $('first-visibility').disabled = true; }
                        else $('first-visibility').disabled = false;
                        if (settings.member_allow_public_name === false || settings.member_allow_public_surname === false) { $('surname-visibility').value = 'private'; $('surname-visibility').disabled = true; }
                        else $('surname-visibility').disabled = false;
                        if (settings.member_allow_public_email === false) { $('email-visibility').value = 'private'; $('email-visibility').disabled = true; }
                        else $('email-visibility').disabled = false;
                        $('birthday-visibility').value = bd.visibility || 'private';
                        minDate = new Date();
                        minDate.setFullYear(minDate.getFullYear() - minimum);
                        minDate.setDate(minDate.getDate() - 1);
                        $('member-birth-date').max = minDate.toISOString().slice(0, 10);
                        if (history) {
                            available = new Date(new Date(history.last_changed_at).getTime() + cooldown * 86400000);
                            $('username-cooldown').textContent = 'Next username change available: ' + available.toLocaleDateString();
                        }
                        renderEmails();
                        $('member-form').addEventListener('submit', function (ev) {
                            return __awaiter(this, void 0, void 0, function () { var first, surname, dob, country, countryCode, countryName, state, lga, phone, username, oldUsername, identity, a, b, c, d, u, hx, available, err_3; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        ev.preventDefault();
                                        first = $('member-first-name').value.trim(), surname = $('member-surname').value.trim(), dob = $('member-birth-date').value, country = $('member-country'), countryCode = country.value, countryName = country.options && country.options[country.selectedIndex] ? country.options[country.selectedIndex].textContent.trim() : '', state = $('member-state').value.trim(), lga = $('member-lga').value.trim(), phone = $('member-phone').value.trim().replace(/[\s()-]/g, '');
                                        if (!first || !surname || !dob || !countryCode || (settings.member_require_state_lga !== false && (!state || !lga))) {
                                            msg('member-save-message', settings.member_require_state_lga === false ? 'First name, surname, date of birth and country are required.' : 'First name, surname, date of birth, country, state and LGA are required.', 'error');
                                            return [2 /*return*/];
                                        }
                                        if (!ageAllowed(dob, minimum)) {
                                            msg('member-save-message', 'You must be older than ' + minimum + ' years.', 'error');
                                            return [2 /*return*/];
                                        }
                                        if (phone && !/^\+[1-9]\d{7,14}$/.test(phone)) {
                                            msg('member-save-message', 'Enter a valid phone number in international format, e.g. +2348012345678.', 'error');
                                            return [2 /*return*/];
                                        }
                                        username = $('member-username').value.trim().replace(/^@/, '').toLowerCase();
                                        if (!/^[a-z0-9_]{3,24}$/.test(username)) {
                                            msg('member-save-message', 'Username must contain 3–24 letters, numbers or underscores.', 'error');
                                            return [2 /*return*/];
                                        }
                                        oldUsername = profile.username || '';
                                        msg('member-save-message', 'Saving your information…');
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 9, , 10]);
                                        identity = { profile_id: id, first_name: first, surname: surname, other_name: settings.member_allow_other_name === false ? '' : $('member-other-name').value.trim(), contact_phone: phone || null, first_name_visibility: $('first-visibility').value, surname_visibility: $('surname-visibility').value, email_visibility: $('email-visibility').value, updated_at: new Date().toISOString() };
                                        return [4 /*yield*/, FX.client.from('frnxup_member_identity').upsert(identity, { onConflict: 'profile_id' })];
                                    case 2:
                                        a = _a.sent();
                                        if (a.error)
                                            throw a.error;
                                        return [4 /*yield*/, FX.client.from('profile_locations').upsert({ profile_id: id, country: countryName, state: state || null, local_government_area: lga || null, location_visibility: 'private', updated_at: new Date().toISOString() }, { onConflict: 'profile_id' })];
                                    case 3:
                                        b = _a.sent();
                                        if (b.error)
                                            throw b.error;
                                        return [4 /*yield*/, FX.client.from('frnxup_user_preferences').upsert({ user_id: id, country_code: countryCode, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })];
                                    case 4:
                                        c = _a.sent();
                                        if (c.error)
                                            throw c.error;
                                        return [4 /*yield*/, FX.client.from('frnxup_private_birthday').upsert({ user_id: id, birth_date: dob, visibility: $('birthday-visibility').value, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })];
                                    case 5:
                                        d = _a.sent();
                                        if (d.error)
                                            throw d.error;
                                        if (!(username !== oldUsername)) return [3 /*break*/, 8];
                                        return [4 /*yield*/, FX.client.from('profiles').update({ username: username }).eq('id', id)];
                                    case 6:
                                        u = _a.sent();
                                        if (u.error)
                                            throw u.error;
                                        profile.username = username;
                                        return [4 /*yield*/, FX.client.from('frnxup_username_change_history').select('last_changed_at').eq('user_id', id).maybeSingle()];
                                    case 7:
                                        hx = _a.sent();
                                        history = hx.data || history;
                                        if (history) {
                                            available = new Date(new Date(history.last_changed_at).getTime() + cooldown * 86400000);
                                            $('username-cooldown').textContent = 'Next username change available: ' + available.toLocaleDateString();
                                        }
                                        _a.label = 8;
                                    case 8:
                                        msg('member-save-message', 'Personal information saved. Your birthday and country settings will feed Frnxup celebrations.', 'success');
                                        FX.toast('Personal information updated.');
                                        return [3 /*break*/, 10];
                                    case 9:
                                        err_3 = _a.sent();
                                        msg('member-save-message', err_3.message || 'Could not save personal information.', 'error');
                                        return [3 /*break*/, 10];
                                    case 10: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('email-add-start').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var email, e_1; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        email = $('additional-email').value.trim().toLowerCase();
                                        if (!email) {
                                            msg('email-message', 'Enter an email address first.', 'error');
                                            return [2 /*return*/];
                                        }
                                        msg('email-message', 'Sending verification code…');
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, invoke('profile-email-start', { email: email })];
                                    case 2:
                                        _a.sent();
                                        msg('email-message', 'A six-digit code has been sent to ' + email + '.', 'success');
                                        return [3 /*break*/, 4];
                                    case 3:
                                        e_1 = _a.sent();
                                        msg('email-message', e_1.message, 'error');
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('email-add-verify').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var email, code, q, e_2; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        email = $('additional-email').value.trim().toLowerCase(), code = $('additional-email-code').value.trim();
                                        msg('email-message', 'Verifying email…');
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 4, , 5]);
                                        return [4 /*yield*/, invoke('profile-email-verify', { email: email, code: code })];
                                    case 2:
                                        _a.sent();
                                        return [4 /*yield*/, FX.client.from('frnxup_member_emails').select('*').eq('user_id', id).order('created_at', { ascending: true })];
                                    case 3:
                                        q = _a.sent();
                                        if (q.error)
                                            throw q.error;
                                        emails = q.data || [];
                                        renderEmails();
                                        $('additional-email-code').value = '';
                                        msg('email-message', 'Email verified and linked to your Frnxup account.', 'success');
                                        return [3 /*break*/, 5];
                                    case 4:
                                        e_2 = _a.sent();
                                        msg('email-message', e_2.message, 'error');
                                        return [3 /*break*/, 5];
                                    case 5: return [2 /*return*/];
                                }
                            }); });
                        });
                        phoneApprovalStarted = false;
                        $('phone-send').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var phone, e_3; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        phone = $('member-phone').value.trim().replace(/[\s()-]/g, '');
                                        if (!/^\+[1-9]\d{7,14}$/.test(phone)) {
                                            msg('phone-message', 'Enter a valid phone number in international format first.', 'error');
                                            return [2 /*return*/];
                                        }
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, invoke('profile-security-start', { purpose: 'phone', target_phone: phone })];
                                    case 2:
                                        _a.sent();
                                        phoneApprovalStarted = true;
                                        msg('phone-message', 'Verification codes were sent to your selected security email and phone number. Enter both codes, then tap Verify phone.', 'success');
                                        return [3 /*break*/, 4];
                                    case 3:
                                        e_3 = _a.sent();
                                        msg('phone-message', e_3.message || 'Could not start phone verification.', 'error');
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('phone-verify').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var phone, smsCode, securityCode, refresh, e_4; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        phone = $('member-phone').value.trim().replace(/[\s()-]/g, ''), smsCode = $('phone-code').value.trim(), securityCode = $('phone-security-code').value.trim();
                                        if (!phoneApprovalStarted) {
                                            msg('phone-message', 'Tap Send phone code first.', 'error');
                                            return [2 /*return*/];
                                        }
                                        if (!/^\d{6}$/.test(securityCode) || !/^\d{6}$/.test(smsCode)) {
                                            msg('phone-message', 'Enter both six-digit codes: the security email code and the SMS code.', 'error');
                                            return [2 /*return*/];
                                        }
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 4, , 5]);
                                        return [4 /*yield*/, invoke('profile-security-finish', { purpose: 'phone', security_code: securityCode, target_code: smsCode, phone: phone })];
                                    case 2:
                                        _a.sent();
                                        return [4 /*yield*/, FX.client.rpc('frnxup_refresh_member_phone_verification')];
                                    case 3:
                                        refresh = _a.sent();
                                        if (refresh.error)
                                            throw refresh.error;
                                        phoneApprovalStarted = false;
                                        msg('phone-message', 'Phone number verified successfully.', 'success');
                                        $('phone-status').textContent = 'Verified phone number';
                                        return [3 /*break*/, 5];
                                    case 4:
                                        e_4 = _a.sent();
                                        msg('phone-message', e_4.message || 'Could not verify this phone number.', 'error');
                                        return [3 /*break*/, 5];
                                    case 5: return [2 /*return*/];
                                }
                            }); });
                        });
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { start().catch(function (e) { FX && FX.toast(e.message || 'Could not load personal information.'); }); });
})();
