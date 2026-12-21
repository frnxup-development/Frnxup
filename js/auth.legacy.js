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
    // If core.js did not initialise, leave the form in place and let the small
    // inline guard in signup.html prevent a native page reload.
    if (!window.FX) {
        var message = document.querySelector('#signup-msg');
        if (message) {
            message.textContent = 'Frnxup could not start the registration service. Please reload this page.';
            message.dataset.kind = 'error';
        }
        return;
    }
    var FX = window.FX;
    var $ = FX.qs;
    // Keep the original destination through the login <-> sign-up navigation.
    var requestedNext = new URLSearchParams(location.search).get('next');
    var nextPath = function () {
        var raw = requestedNext || '/index.html';
        try {
            var target = new URL(raw, location.origin);
            if (target.origin !== location.origin || !target.pathname.startsWith('/'))
                return '/index.html';
            if (target.pathname === '/Auth/index.html' || target.pathname.startsWith('/Auth/'))
                return '/index.html';
            if (target.pathname === '/Admin' || target.pathname.startsWith('/Admin/'))
                return '/index.html';
            return target.pathname + target.search + target.hash;
        }
        catch (_) {
            return '/index.html';
        }
    };
    var carryNext = function (anchor) {
        if (!anchor || !requestedNext)
            return;
        try {
            var destination = new URL(anchor.getAttribute('href'), location.href);
            destination.searchParams.set('next', requestedNext);
            anchor.href = destination.pathname + destination.search + destination.hash;
        }
        catch (_) { }
    };
    carryNext($('#switch-to-signup'));
    carryNext($('#switch-to-login'));
    var rememberDevice = $('#remember-device');
    if (rememberDevice && typeof FX.getRememberDevice === 'function') {
        rememberDevice.checked = FX.getRememberDevice();
    }
    var saveRememberChoice = function () {
        if (typeof FX.setRememberDevice === 'function') {
            FX.setRememberDevice(!!(rememberDevice === null || rememberDevice === void 0 ? void 0 : rememberDevice.checked));
        }
    };
    var setMessage = function (selector, message, kind) {
        if (kind === void 0) { kind = 'info'; }
        if (typeof FX.setMessage === 'function')
            FX.setMessage(selector, message, kind);
        else {
            var element = $(selector);
            if (element) {
                element.textContent = message;
                element.dataset.kind = kind;
            }
        }
    };
    // Enrolled phone/authenticator factors are required before a member is
    // allowed to continue from an AAL1 session to the Frnxup member area.
    var loginMfaPromise = null;
    function runLoginMfaGate() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, aal, aalError, _b, fallbackFactors, fallbackError, enrolled, factorLookupError_1, _c, factorData, factorError, factors, loginForm, panel, factorSelect_1, factorSelect, channelWrap, channelSelect, description, msg, codeInput, verifyButton, resendButton, selectedFactor, updateMethod;
            var _this = this;
            var _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        if (!((_e = (_d = FX.client) === null || _d === void 0 ? void 0 : _d.auth) === null || _e === void 0 ? void 0 : _e.mfa))
                            return [2 /*return*/, false];
                        return [4 /*yield*/, FX.client.auth.mfa.getAuthenticatorAssuranceLevel()];
                    case 1:
                        _a = _f.sent(), aal = _a.data, aalError = _a.error;
                        if (!aalError) return [3 /*break*/, 6];
                        _f.label = 2;
                    case 2:
                        _f.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, FX.client.auth.mfa.listFactors()];
                    case 3:
                        _b = _f.sent(), fallbackFactors = _b.data, fallbackError = _b.error;
                        enrolled = !fallbackError && __spreadArray(__spreadArray([], __read(((fallbackFactors === null || fallbackFactors === void 0 ? void 0 : fallbackFactors.phone) || [])), false), __read(((fallbackFactors === null || fallbackFactors === void 0 ? void 0 : fallbackFactors.totp) || [])), false).some(function (factor) { return factor.status === 'verified'; });
                        if (enrolled)
                            throw new Error('Your additional security factor is enrolled, but Frnxup could not check its status. Please try again shortly.');
                        return [3 /*break*/, 5];
                    case 4:
                        factorLookupError_1 = _f.sent();
                        if (factorLookupError_1 instanceof Error && factorLookupError_1.message.startsWith('Your additional security factor'))
                            throw factorLookupError_1;
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/, false];
                    case 6:
                        if ((aal === null || aal === void 0 ? void 0 : aal.currentLevel) === 'aal2' || (aal === null || aal === void 0 ? void 0 : aal.nextLevel) !== 'aal2')
                            return [2 /*return*/, false];
                        if (loginMfaPromise)
                            return [2 /*return*/, loginMfaPromise];
                        return [4 /*yield*/, FX.client.auth.mfa.listFactors()];
                    case 7:
                        _c = _f.sent(), factorData = _c.data, factorError = _c.error;
                        if (factorError)
                            throw new Error('Frnxup needs to check your enrolled second factor, but the security service is temporarily unavailable. Please try again.');
                        factors = __spreadArray(__spreadArray([], __read(((factorData === null || factorData === void 0 ? void 0 : factorData.phone) || []).filter(function (factor) { return factor.status === 'verified'; })), false), __read(((factorData === null || factorData === void 0 ? void 0 : factorData.totp) || []).filter(function (factor) { return factor.status === 'verified'; })), false);
                        // AAL can briefly be stale after a user removes a factor. No verified factor
                        // means MFA is not opted in, so continue with the normal login flow.
                        if (!factors.length)
                            return [2 /*return*/, false];
                        loginForm = $('#login-form');
                        panel = $('#login-mfa-panel');
                        if (!panel) {
                            panel = document.createElement('section');
                            panel.id = 'login-mfa-panel';
                            panel.className = 'card';
                            panel.style.cssText = 'padding:18px;margin-top:14px';
                            panel.innerHTML = "\n        <div class=\"auth-heading\"><span class=\"auth-eyebrow\">SECOND-STEP VERIFICATION</span><h2 style=\"font-size:22px\">Verify it is you</h2><p id=\"login-mfa-description\">Enter the code sent to your verified phone.</p></div>\n        <div class=\"field\" id=\"login-mfa-factor-wrap\"><label for=\"login-mfa-factor\">Verification method</label><select id=\"login-mfa-factor\"></select></div>\n        <div class=\"field\" id=\"login-mfa-channel-wrap\"><label for=\"login-mfa-channel\">Send code using</label><select id=\"login-mfa-channel\"><option value=\"whatsapp\">WhatsApp (recommended)</option><option value=\"sms\">SMS</option></select></div>\n        <div class=\"field\"><label for=\"login-mfa-code\">6-digit code</label><input id=\"login-mfa-code\" type=\"text\" inputmode=\"numeric\" autocomplete=\"one-time-code\" maxlength=\"6\" pattern=\"[0-9]{6}\" placeholder=\"000000\"></div>\n        <button class=\"button primary full\" id=\"login-mfa-verify\" type=\"button\">Verify and continue</button>\n        <button class=\"button subtle full\" id=\"login-mfa-resend\" type=\"button\" style=\"margin-top:8px\">Send code again</button>\n        <p id=\"login-mfa-msg\" class=\"status-line\" aria-live=\"polite\"></p>\n        <button class=\"plain-link\" id=\"login-mfa-signout\" type=\"button\">Sign out</button>";
                            loginForm === null || loginForm === void 0 ? void 0 : loginForm.insertAdjacentElement('afterend', panel);
                            factorSelect_1 = panel.querySelector('#login-mfa-factor');
                            factors.forEach(function (factor, index) {
                                var option = document.createElement('option');
                                option.value = factor.id;
                                option.textContent = factor.factor_type === 'phone' ? "Phone ".concat(String(factor.phone || '').replace(/(\+?\d{2,4})\d+(\d{2})$/, '$1••••$2')) : "Authenticator app ".concat(index + 1);
                                option.dataset.type = factor.factor_type;
                                factorSelect_1.appendChild(option);
                            });
                        }
                        if (loginForm)
                            loginForm.hidden = true;
                        panel.hidden = false;
                        factorSelect = panel.querySelector('#login-mfa-factor');
                        channelWrap = panel.querySelector('#login-mfa-channel-wrap');
                        channelSelect = panel.querySelector('#login-mfa-channel');
                        description = panel.querySelector('#login-mfa-description');
                        msg = panel.querySelector('#login-mfa-msg');
                        codeInput = panel.querySelector('#login-mfa-code');
                        verifyButton = panel.querySelector('#login-mfa-verify');
                        resendButton = panel.querySelector('#login-mfa-resend');
                        selectedFactor = function () { return factors.find(function (factor) { return factor.id === factorSelect.value; }) || factors[0]; };
                        updateMethod = function () {
                            var factor = selectedFactor();
                            var isPhone = factor.factor_type === 'phone';
                            channelWrap.hidden = !isPhone;
                            description.textContent = isPhone ? "A 6-digit code will be sent to ".concat(String(factor.phone || 'your verified phone').replace(/(\+?\d{2,4})\d+(\d{2})$/, '$1••••$2'), ".") : 'Open your authenticator app and enter the current 6-digit code.';
                            msg.textContent = '';
                        };
                        factorSelect.onchange = updateMethod;
                        updateMethod();
                        loginMfaPromise = new Promise(function (resolve, reject) {
                            var challengeId = null;
                            var busy = false;
                            var send = function () { return __awaiter(_this, void 0, void 0, function () {
                                var factor, options, _a, data, error, error_1;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            if (busy)
                                                return [2 /*return*/];
                                            busy = true;
                                            resendButton.disabled = true;
                                            _b.label = 1;
                                        case 1:
                                            _b.trys.push([1, 3, 4, 5]);
                                            factor = selectedFactor();
                                            options = { factorId: factor.id };
                                            if (factor.factor_type === 'phone')
                                                options.channel = channelSelect.value || 'whatsapp';
                                            return [4 /*yield*/, FX.client.auth.mfa.challenge(options)];
                                        case 2:
                                            _a = _b.sent(), data = _a.data, error = _a.error;
                                            if (error)
                                                throw error;
                                            challengeId = data.id;
                                            msg.textContent = factor.factor_type === 'phone'
                                                ? "Code sent using ".concat(channelSelect.value === 'whatsapp' ? 'WhatsApp' : 'SMS', ". Check your phone.")
                                                : 'Open your authenticator app and enter the current code.';
                                            msg.dataset.kind = 'success';
                                            return [3 /*break*/, 5];
                                        case 3:
                                            error_1 = _b.sent();
                                            msg.textContent = (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || 'Could not send a verification code. Try SMS or contact support.';
                                            msg.dataset.kind = 'error';
                                            return [3 /*break*/, 5];
                                        case 4:
                                            busy = false;
                                            resendButton.disabled = false;
                                            return [7 /*endfinally*/];
                                        case 5: return [2 /*return*/];
                                    }
                                });
                            }); };
                            resendButton.onclick = send;
                            verifyButton.onclick = function () { return __awaiter(_this, void 0, void 0, function () {
                                var code, factor, error, _a, verifiedAal, verifiedAalError, error_2;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            code = codeInput.value.trim();
                                            if (!/^\d{6}$/.test(code)) {
                                                msg.textContent = 'Enter the 6-digit verification code.';
                                                msg.dataset.kind = 'error';
                                                return [2 /*return*/];
                                            }
                                            if (!challengeId) {
                                                msg.textContent = 'Send a verification code first.';
                                                msg.dataset.kind = 'error';
                                                return [2 /*return*/];
                                            }
                                            if (busy)
                                                return [2 /*return*/];
                                            busy = true;
                                            verifyButton.disabled = true;
                                            _b.label = 1;
                                        case 1:
                                            _b.trys.push([1, 4, 5, 6]);
                                            factor = selectedFactor();
                                            return [4 /*yield*/, FX.client.auth.mfa.verify({ factorId: factor.id, challengeId: challengeId, code: code })];
                                        case 2:
                                            error = (_b.sent()).error;
                                            if (error)
                                                throw error;
                                            return [4 /*yield*/, FX.client.auth.mfa.getAuthenticatorAssuranceLevel()];
                                        case 3:
                                            _a = _b.sent(), verifiedAal = _a.data, verifiedAalError = _a.error;
                                            if (verifiedAalError)
                                                throw verifiedAalError;
                                            if ((verifiedAal === null || verifiedAal === void 0 ? void 0 : verifiedAal.currentLevel) !== 'aal2')
                                                throw new Error('Frnxup could not confirm the second verification step. Please try again.');
                                            panel.hidden = true;
                                            if (loginForm)
                                                loginForm.hidden = false;
                                            resolve(true);
                                            return [3 /*break*/, 6];
                                        case 4:
                                            error_2 = _b.sent();
                                            msg.textContent = (error_2 === null || error_2 === void 0 ? void 0 : error_2.message) || 'The code is incorrect or expired. Try again.';
                                            msg.dataset.kind = 'error';
                                            return [3 /*break*/, 6];
                                        case 5:
                                            busy = false;
                                            verifyButton.disabled = false;
                                            return [7 /*endfinally*/];
                                        case 6: return [2 /*return*/];
                                    }
                                });
                            }); };
                            panel.querySelector('#login-mfa-signout').onclick = function () { return __awaiter(_this, void 0, void 0, function () {
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, FX.client.auth.signOut({ scope: 'local' })];
                                        case 1:
                                            _a.sent();
                                            location.replace('/Auth/index.html');
                                            return [2 /*return*/];
                                    }
                                });
                            }); };
                            if (factors.length === 1)
                                factorSelect.disabled = true;
                            // Start with WhatsApp for phone factors; members can switch to SMS if needed.
                            if (selectedFactor().factor_type === 'phone')
                                send();
                            else
                                msg.textContent = 'Enter the code from your authenticator app.';
                        }).finally(function () { loginMfaPromise = null; });
                        return [2 /*return*/, loginMfaPromise];
                }
            });
        });
    }
    var accountStatusFromUrl = new URLSearchParams(location.search).get('accountStatus');
    if (accountStatusFromUrl === 'banned' || accountStatusFromUrl === 'suspended') {
        try {
            sessionStorage.setItem('frnxup_restricted_status', accountStatusFromUrl);
            sessionStorage.removeItem('frnxup_appeal_ticket');
        }
        catch (_) { }
        location.replace("/Auth/restricted.html?status=".concat(encodeURIComponent(accountStatusFromUrl)));
    }
    if (new URLSearchParams(location.search).get('appealSubmitted') === '1') {
        setMessage('#login-msg', 'Your account appeal was submitted securely. The Frnxup team will review it. You will be contacted through your verified email.', 'success');
    }
    var readableSignupError = function (error) {
        var message = String((error === null || error === void 0 ? void 0 : error.message) || error || '').trim();
        var lower = "".concat((error === null || error === void 0 ? void 0 : error.code) || '', " ").concat(message).toLowerCase();
        if (lower.includes('permanently banned from frnxup') || lower.includes('banned_account_identities') || lower.includes('account permanently banned')) {
            return 'This email, phone number or username is associated with an account permanently banned from Frnxup. Contact frnxup support at frnxup@gmail.com.';
        }
        if (lower.includes('frnxup registration is temporarily disabled') || lower.includes('registration is temporarily disabled')) {
            return 'New account registration is temporarily disabled by Frnxup administrators.';
        }
        if (lower.includes('user already registered') || lower.includes('already been registered') || lower.includes('email_exists')) {
            return 'This email may already have a Frnxup account. Try logging in or use Forgot password.';
        }
        if (lower.includes('password') && (lower.includes('weak') || lower.includes('short') || lower.includes('at least'))) {
            return 'Please choose a stronger password that meets the password requirements.';
        }
        if (lower.includes('invalid email') || lower.includes('email address')) {
            return 'Please check that your email address is valid.';
        }
        if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('email_send_rate_limit')) {
            return 'Too many registration or confirmation emails were requested. Please wait a little and try again.';
        }
        if (lower.includes('failed to fetch') || lower.includes('network') || lower.includes('load failed') || lower.includes('connection')) {
            return 'A network problem interrupted registration. Your entries are still here. Check your connection and try again.';
        }
        if (lower.includes('frnxup_signup_timeout')) {
            return 'Frnxup has not received a response yet. Your entries are still here. Check your email or try logging in before submitting again.';
        }
        if (lower.includes('database error saving new user') || lower.includes('error creating user') || lower.includes('trigger')) {
            return 'Frnxup could not register this account. The email, phone number or username may be blocked by an account safety restriction, or the signup service may be temporarily unavailable. Contact Frnxup support at frnxup@gmail.com if you believe this is a mistake.';
        }
        if (message)
            return message.slice(0, 240);
        return 'Unable to create your account. Your entries are still here; please try again.';
    };
    var waitForSignup = function (promise, milliseconds) { return new Promise(function (resolve) {
        var settled = false;
        var timer = setTimeout(function () {
            if (settled)
                return;
            settled = true;
            var timeout = new Error('FRNXUP_SIGNUP_TIMEOUT');
            timeout.code = 'FRNXUP_SIGNUP_TIMEOUT';
            resolve({ timeout: timeout, value: null });
        }, milliseconds);
        Promise.resolve(promise).then(function (value) {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            resolve({ value: value, timeout: null });
        }, function (error) {
            if (settled)
                return;
            settled = true;
            clearTimeout(timer);
            resolve({ error: error, timeout: null });
        });
    }); };
    // Avoid creating duplicate accounts if a previous mobile-network request is
    // still being processed after the visible request timed out.
    var pendingSignupRequest = null;
    var signupForm = $('#signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', function (event) { return __awaiter(void 0, void 0, void 0, function () {
            var usernameField, emailField, passwordField, button, username, email, password, originalLabel, confirmationUrl, signupRequest_1, outcome, _a, data, error, error_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        if (pendingSignupRequest) {
                            setMessage('#signup-msg', 'Your previous registration request is still processing. Please check your email or try logging in before submitting again.', 'info');
                            return [2 /*return*/];
                        }
                        usernameField = $('#username');
                        emailField = $('#signup-email');
                        passwordField = $('#new-password');
                        button = $('#signup');
                        username = ((usernameField === null || usernameField === void 0 ? void 0 : usernameField.value) || '').trim().replace(/^@/, '').toLowerCase();
                        email = ((emailField === null || emailField === void 0 ? void 0 : emailField.value) || '').trim().toLowerCase();
                        password = (passwordField === null || passwordField === void 0 ? void 0 : passwordField.value) || '';
                        // Validate before disabling the button or making any network request.
                        if (!/^[a-z0-9_]{3,24}$/.test(username)) {
                            setMessage('#signup-msg', 'Username must be 3–24 characters using letters, numbers or underscore.', 'error');
                            usernameField === null || usernameField === void 0 ? void 0 : usernameField.focus();
                            return [2 /*return*/];
                        }
                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
                            setMessage('#signup-msg', 'Enter a valid email address.', 'error');
                            emailField === null || emailField === void 0 ? void 0 : emailField.focus();
                            return [2 /*return*/];
                        }
                        if (password.length < 8) {
                            setMessage('#signup-msg', 'Password must contain at least 8 characters.', 'error');
                            passwordField === null || passwordField === void 0 ? void 0 : passwordField.focus();
                            return [2 /*return*/];
                        }
                        if (!FX.client) {
                            setMessage('#signup-msg', 'The registration service is unavailable. Please reload the page and try again.', 'error');
                            return [2 /*return*/];
                        }
                        if (navigator.onLine === false) {
                            setMessage('#signup-msg', 'Your device appears to be offline. Connect to the internet and try again. Your entries will remain here.', 'error');
                            return [2 /*return*/];
                        }
                        saveRememberChoice();
                        originalLabel = (button === null || button === void 0 ? void 0 : button.textContent) || 'Create account';
                        if (button) {
                            button.disabled = true;
                            button.setAttribute('aria-busy', 'true');
                            button.textContent = 'Creating account…';
                        }
                        setMessage('#signup-msg', 'Creating your Frnxup account…', 'info');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, 4, 5]);
                        confirmationUrl = new URL('/Auth/confirmed.html', location.origin);
                        confirmationUrl.searchParams.set('next', nextPath());
                        signupRequest_1 = FX.client.auth.signUp({
                            email: email,
                            password: password,
                            options: {
                                emailRedirectTo: confirmationUrl.toString(),
                                data: { username: username }
                            }
                        });
                        pendingSignupRequest = signupRequest_1;
                        signupRequest_1.finally(function () {
                            if (pendingSignupRequest === signupRequest_1)
                                pendingSignupRequest = null;
                        }).catch(function () { });
                        return [4 /*yield*/, waitForSignup(signupRequest_1, 30000)];
                    case 2:
                        outcome = _b.sent();
                        if (outcome.timeout)
                            throw outcome.timeout;
                        if (outcome.error)
                            throw outcome.error;
                        _a = outcome.value || {}, data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(data === null || data === void 0 ? void 0 : data.user))
                            throw new Error('Frnxup did not return a new account record. Please try again.');
                        // Supabase can return an empty identities array for an email that is
                        // already registered, rather than returning an explicit error.
                        if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
                            setMessage('#signup-msg', 'This email may already have a Frnxup account. Try logging in or use Forgot password.', 'error');
                            return [2 /*return*/];
                        }
                        if (data.session) {
                            setMessage('#signup-msg', 'Your account is ready. Opening Frnxup…', 'success');
                            location.replace(nextPath());
                            return [2 /*return*/];
                        }
                        setMessage('#signup-msg', "Account created. Check ".concat(email, " for the confirmation email, then return here to log in."), 'success');
                        return [3 /*break*/, 5];
                    case 3:
                        error_3 = _b.sent();
                        setMessage('#signup-msg', readableSignupError(error_3), 'error');
                        return [3 /*break*/, 5];
                    case 4:
                        if (button) {
                            button.disabled = false;
                            button.removeAttribute('aria-busy');
                            button.textContent = originalLabel;
                        }
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        }); });
        // This flag is set only after a working submit handler has been attached.
        window.__FRNXUP_SIGNUP_HANDLER_READY = true;
        window.dispatchEvent(new Event('frnxup-signup-handler-ready'));
    }
    // A member who is already signed in does not need to see the access forms.
    if (accountStatusFromUrl !== 'banned' && accountStatusFromUrl !== 'suspended' && ($('#login-form') || signupForm)) {
        if (typeof FX.loadUser === 'function') {
            FX.loadUser().then(function (user) { return __awaiter(void 0, void 0, void 0, function () {
                var _a, aal, aalError, error_4;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            if (!user)
                                return [2 /*return*/];
                            _d.label = 1;
                        case 1:
                            _d.trys.push([1, 7, , 8]);
                            if (!$('#login-form')) return [3 /*break*/, 3];
                            return [4 /*yield*/, runLoginMfaGate()];
                        case 2:
                            _d.sent();
                            return [3 /*break*/, 5];
                        case 3:
                            if (!((_c = (_b = FX.client) === null || _b === void 0 ? void 0 : _b.auth) === null || _c === void 0 ? void 0 : _c.mfa)) return [3 /*break*/, 5];
                            return [4 /*yield*/, FX.client.auth.mfa.getAuthenticatorAssuranceLevel()];
                        case 4:
                            _a = _d.sent(), aal = _a.data, aalError = _a.error;
                            if (aalError)
                                throw aalError;
                            if ((aal === null || aal === void 0 ? void 0 : aal.nextLevel) === 'aal2' && (aal === null || aal === void 0 ? void 0 : aal.currentLevel) !== 'aal2') {
                                location.replace("/Auth/index.html?next=".concat(encodeURIComponent(nextPath())));
                                return [2 /*return*/];
                            }
                            _d.label = 5;
                        case 5: return [4 /*yield*/, FX.loadProfile()];
                        case 6:
                            _d.sent();
                            location.replace(nextPath());
                            return [3 /*break*/, 8];
                        case 7:
                            error_4 = _d.sent();
                            setMessage('#login-msg', (error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || 'Frnxup could not verify your second security factor.', 'error');
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/];
                    }
                });
            }); }).catch(function () { });
        }
    }
    // Restricted accounts are redirected to a dedicated static screen only
    // after the server verifies their password and current account status.
    var loginForm = $('#login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function (event) { return __awaiter(void 0, void 0, void 0, function () {
            var identity, password, button, originalLabel, data, sessionError, _a, current, userError, _b, accountProfile, statusError, diagnostic, _1, loginAlertError, _2, error_5;
            var _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        event.preventDefault();
                        try {
                            sessionStorage.removeItem('frnxup_appeal_ticket');
                            sessionStorage.removeItem('frnxup_restricted_status');
                        }
                        catch (_) { }
                        identity = (((_c = $('#identity')) === null || _c === void 0 ? void 0 : _c.value) || '').trim();
                        password = ((_d = $('#password')) === null || _d === void 0 ? void 0 : _d.value) || '';
                        if (!identity || !password)
                            return [2 /*return*/, setMessage('#login-msg', 'Enter your email or username and password.', 'error')];
                        if (!FX.client)
                            return [2 /*return*/, setMessage('#login-msg', 'Supabase is not configured. Check js/config.js.', 'error')];
                        if (navigator.onLine === false)
                            return [2 /*return*/, setMessage('#login-msg', 'You appear to be offline. Connect to the internet and try again.', 'error')];
                        saveRememberChoice();
                        button = $('#login');
                        originalLabel = (button === null || button === void 0 ? void 0 : button.textContent) || 'Log in securely';
                        if (button) {
                            button.disabled = true;
                            button.setAttribute('aria-busy', 'true');
                            button.textContent = 'Checking account…';
                        }
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 19, 20, 21]);
                        return [4 /*yield*/, FX.invoke('username-login', {
                                identifier: identity,
                                username: identity,
                                password: password
                            })];
                    case 2:
                        data = _e.sent();
                        if (!((data === null || data === void 0 ? void 0 : data.restricted) && (data === null || data === void 0 ? void 0 : data.appeal_ticket) && ['suspended', 'banned'].includes(data.account_status))) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.auth.signOut().catch(function () { })];
                    case 3:
                        _e.sent();
                        try {
                            sessionStorage.setItem('frnxup_appeal_ticket', data.appeal_ticket);
                            sessionStorage.setItem('frnxup_restricted_status', data.account_status);
                        }
                        catch (_) {
                            throw new Error('Your browser could not securely open the account restriction page. Enable site storage and try again.');
                        }
                        location.replace("/Auth/restricted.html?status=".concat(encodeURIComponent(data.account_status)));
                        return [2 /*return*/];
                    case 4:
                        if (!(data === null || data === void 0 ? void 0 : data.access_token) || !(data === null || data === void 0 ? void 0 : data.refresh_token)) {
                            throw new Error((data === null || data === void 0 ? void 0 : data.error) || 'Frnxup could not complete sign-in. Please check your details and try again.');
                        }
                        return [4 /*yield*/, FX.client.auth.setSession({
                                access_token: data.access_token,
                                refresh_token: data.refresh_token
                            })];
                    case 5:
                        sessionError = (_e.sent()).error;
                        if (sessionError)
                            throw sessionError;
                        // Complete MFA before reading profiles: the opt-in RLS policy blocks
                        // AAL1 reads for accounts that have a verified second factor.
                        return [4 /*yield*/, runLoginMfaGate()];
                    case 6:
                        // Complete MFA before reading profiles: the opt-in RLS policy blocks
                        // AAL1 reads for accounts that have a verified second factor.
                        _e.sent();
                        return [4 /*yield*/, FX.client.auth.getUser()];
                    case 7:
                        _a = _e.sent(), current = _a.data, userError = _a.error;
                        if (userError || !(current === null || current === void 0 ? void 0 : current.user))
                            throw userError || new Error('Your sign-in could not be confirmed. Please try again.');
                        return [4 /*yield*/, FX.client
                                .from('profiles').select('account_status').eq('id', current.user.id).maybeSingle()];
                    case 8:
                        _b = _e.sent(), accountProfile = _b.data, statusError = _b.error;
                        if (statusError) {
                            diagnostic = statusError.code ? " (code: ".concat(statusError.code, ")") : '';
                            throw new Error("Your password was accepted, but Frnxup could not verify your account status".concat(diagnostic, ". Please try again. If this continues, contact frnxup@gmail.com."));
                        }
                        if (!!accountProfile) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.auth.signOut()];
                    case 9:
                        _e.sent();
                        throw new Error('Frnxup could not find the account profile linked to this login. Contact frnxup@gmail.com for help.');
                    case 10:
                        if (!(accountProfile.account_status !== 'active')) return [3 /*break*/, 12];
                        return [4 /*yield*/, FX.client.auth.signOut()];
                    case 11:
                        _e.sent();
                        throw new Error('Frnxup could not complete this sign-in because the account status changed. Please try again.');
                    case 12:
                        _e.trys.push([12, 14, , 15]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_log_activity', {
                                p_action: 'sign_in',
                                p_entity_type: 'auth',
                                p_entity_id: '/Auth/index.html',
                                p_details: { method: identity.includes('@') ? 'email' : 'username' }
                            })];
                    case 13:
                        _e.sent();
                        return [3 /*break*/, 15];
                    case 14:
                        _1 = _e.sent();
                        return [3 /*break*/, 15];
                    case 15:
                        _e.trys.push([15, 17, , 18]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_create_login_notification')];
                    case 16:
                        loginAlertError = (_e.sent()).error;
                        if (loginAlertError)
                            console.warn('Frnxup login alert was not recorded:', loginAlertError.message);
                        return [3 /*break*/, 18];
                    case 17:
                        _2 = _e.sent();
                        return [3 /*break*/, 18];
                    case 18:
                        location.replace(nextPath());
                        return [3 /*break*/, 21];
                    case 19:
                        error_5 = _e.sent();
                        setMessage('#login-msg', (error_5 === null || error_5 === void 0 ? void 0 : error_5.message) || 'Unable to sign in. Please try again.', 'error');
                        return [3 /*break*/, 21];
                    case 20:
                        if (button) {
                            button.disabled = false;
                            button.removeAttribute('aria-busy');
                            button.textContent = originalLabel;
                        }
                        return [7 /*endfinally*/];
                    case 21: return [2 /*return*/];
                }
            });
        }); });
    }
})();
