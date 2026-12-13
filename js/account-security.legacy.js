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
    function note(id, t, k) { var e = $(id); if (e) {
        e.textContent = t || '';
        e.dataset.kind = k || 'info';
    } }
    function call(name, body) {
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
    function validPw(p) { return p.length >= 12 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p); }
    function mask(s) { var a = String(s || '').indexOf('@'); return a > 1 ? String(s).slice(0, 2) + '•••' + String(s).slice(a) : s; }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var user, q, security, logs;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!window.FX || !FX.client)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            location.replace('/Auth/index.html');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_member_emails').select('email').eq('user_id', user.id).eq('is_security_email', true).eq('is_verified', true).maybeSingle()];
                    case 2:
                        q = _a.sent();
                        security = q.data && q.data.email || '';
                        $('fx-security-current-email').textContent = security ? mask(security) : 'No security email selected';
                        $('fx-security-email-status').textContent = security ? 'Verified security email' : 'Set up required';
                        if (!security) {
                            $('fx-security-email-status').classList.add('is-pending');
                            $('fx-security-current-email').insertAdjacentHTML('afterend', '<small><a href="personal-information.html">Choose a verified security email</a></small>');
                        }
                        $('fx-pw-send').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var p, confirm, r, e_1; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        p = $('fx-pw-new').value, confirm = $('fx-pw-confirm').value;
                                        if (!validPw(p) || p !== confirm) {
                                            note('fx-pw-message', p !== confirm ? 'Your passwords do not match.' : 'Use at least 12 characters with uppercase, lowercase, number and symbol.', 'error');
                                            return [2 /*return*/];
                                        }
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, call('profile-security-start', { purpose: 'password' })];
                                    case 2:
                                        r = _a.sent();
                                        $('fx-pw-email-mask').textContent = mask(r.security_email);
                                        $('fx-pw-step-form').hidden = true;
                                        $('fx-pw-step-otp').hidden = false;
                                        note('fx-pw-message', 'Verification code sent to your selected security email.', 'success');
                                        return [3 /*break*/, 4];
                                    case 3:
                                        e_1 = _a.sent();
                                        note('fx-pw-message', e_1.message, 'error');
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('fx-pw-verify').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var password, code, e_2; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        password = $('fx-pw-new').value, code = $('fx-pw-otp').value.trim();
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, call('profile-security-finish', { purpose: 'password', security_code: code, password: password })];
                                    case 2:
                                        _a.sent();
                                        note('fx-pw-message', 'Password changed successfully.', 'success');
                                        $('fx-pw-step-otp').hidden = true;
                                        $('fx-pw-step-form').hidden = false;
                                        $('fx-pw-new').value = $('fx-pw-confirm').value = $('fx-pw-otp').value = '';
                                        return [3 /*break*/, 4];
                                    case 3:
                                        e_2 = _a.sent();
                                        note('fx-pw-message', e_2.message, 'error');
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('fx-pw-resend').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var r, e_3; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        _a.trys.push([0, 2, , 3]);
                                        return [4 /*yield*/, call('profile-security-start', { purpose: 'password' })];
                                    case 1:
                                        r = _a.sent();
                                        $('fx-pw-email-mask').textContent = mask(r.security_email);
                                        note('fx-pw-message', 'A new code was sent.', 'success');
                                        return [3 /*break*/, 3];
                                    case 2:
                                        e_3 = _a.sent();
                                        note('fx-pw-message', e_3.message, 'error');
                                        return [3 /*break*/, 3];
                                    case 3: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('fx-pw-cancel').addEventListener('click', function () { $('fx-pw-step-otp').hidden = true; $('fx-pw-step-form').hidden = false; note('fx-pw-message', 'Password change cancelled.'); });
                        $('fx-email-send').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var target, r, e_4; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        target = $('fx-email-new').value.trim().toLowerCase();
                                        if (!target) {
                                            note('fx-email-message', 'Enter a new email address.', 'error');
                                            return [2 /*return*/];
                                        }
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, call('profile-security-start', { purpose: 'email', target_email: target })];
                                    case 2:
                                        r = _a.sent();
                                        $('fx-email-current-mask').textContent = mask(r.security_email);
                                        $('fx-email-target-mask').textContent = mask(target);
                                        $('fx-email-step-form').hidden = true;
                                        $('fx-email-step-confirm').hidden = false;
                                        note('fx-email-message', 'Confirmation codes sent to your security email and the new address.', 'success');
                                        return [3 /*break*/, 4];
                                    case 3:
                                        e_4 = _a.sent();
                                        note('fx-email-message', e_4.message, 'error');
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('fx-email-old-verify').addEventListener('click', function () { note('fx-email-message', $('fx-email-old-code').value.trim() ? 'Security-email code entered. Enter the new-email code and select Verify new email and finish.' : 'Enter the code sent to your security email.'); });
                        $('fx-email-new-verify').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var old, next, newEmail, e_5; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        old = $('fx-email-old-code').value.trim(), next = $('fx-email-new-code').value.trim();
                                        if (!old || !next) {
                                            note('fx-email-message', 'Enter both verification codes.', 'error');
                                            return [2 /*return*/];
                                        }
                                        _a.label = 1;
                                    case 1:
                                        _a.trys.push([1, 4, , 5]);
                                        newEmail = $('fx-email-new').value.trim().toLowerCase();
                                        return [4 /*yield*/, call('profile-security-finish', { purpose: 'email', security_code: old, target_code: next })];
                                    case 2:
                                        _a.sent();
                                        return [4 /*yield*/, FX.client.auth.refreshSession().catch(function () { })];
                                    case 3:
                                        _a.sent();
                                        note('fx-email-message', 'Your sign-in email has been changed and verified.', 'success');
                                        $('fx-email-step-confirm').hidden = true;
                                        $('fx-email-step-form').hidden = false;
                                        $('fx-email-new').value = $('fx-email-old-code').value = $('fx-email-new-code').value = '';
                                        $('fx-security-current-email').textContent = 'Updated — ' + mask(newEmail);
                                        return [3 /*break*/, 5];
                                    case 4:
                                        e_5 = _a.sent();
                                        note('fx-email-message', e_5.message, 'error');
                                        return [3 /*break*/, 5];
                                    case 5: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('fx-email-resend').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var r, e_6; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        _a.trys.push([0, 2, , 3]);
                                        return [4 /*yield*/, call('profile-security-start', { purpose: 'email', target_email: $('fx-email-new').value.trim().toLowerCase() })];
                                    case 1:
                                        r = _a.sent();
                                        $('fx-email-current-mask').textContent = mask(r.security_email);
                                        note('fx-email-message', 'New confirmation codes sent.', 'success');
                                        return [3 /*break*/, 3];
                                    case 2:
                                        e_6 = _a.sent();
                                        note('fx-email-message', e_6.message, 'error');
                                        return [3 /*break*/, 3];
                                    case 3: return [2 /*return*/];
                                }
                            }); });
                        });
                        $('fx-email-start-over').addEventListener('click', function () { $('fx-email-step-confirm').hidden = true; $('fx-email-step-form').hidden = false; $('fx-email-old-code').value = $('fx-email-new-code').value = ''; note('fx-email-message', 'Email change cancelled.'); });
                        $('fx-signout-others').addEventListener('click', function () {
                            return __awaiter(this, void 0, void 0, function () { var r, e_7; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        _a.trys.push([0, 2, , 3]);
                                        return [4 /*yield*/, FX.client.auth.signOut({ scope: 'others' })];
                                    case 1:
                                        r = _a.sent();
                                        if (r.error)
                                            throw r.error;
                                        note('fx-session-message', 'Other sessions have been signed out.', 'success');
                                        return [3 /*break*/, 3];
                                    case 2:
                                        e_7 = _a.sent();
                                        note('fx-session-message', e_7.message, 'error');
                                        return [3 /*break*/, 3];
                                    case 3: return [2 /*return*/];
                                }
                            }); });
                        });
                        logs = $('fx-security-activity-list');
                        if (logs)
                            logs.textContent = 'Security changes made through this page are protected by one-time verification codes.';
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { init().catch(function (e) { console.error(e); }); });
})();
