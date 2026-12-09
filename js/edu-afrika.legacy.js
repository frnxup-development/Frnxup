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
    var $ = function (id) { return document.getElementById(id); };
    var state = { user: null, email: '', name: 'Student', sessionToken: '', pendingPassword: '', flaggedQuestions: new Set(), exams: [], subjects: [], programmes: [], activeExam: null, programmeRequired: false, requiredMissing: [], questions: [], attempt: null, currentIndex: 0, timer: null, timerEnabled: true, autoAdvancing: false, timerVersion: 0, saveTimers: new Map(), examTypes: [], history: [], topicKey: '', topics: [] };
    var EDU_SESSION_KEY = 'frnxup_edu_student_session_v2';
    var EDU_SESSION_LEGACY_KEY = 'frnxup_edu_student_session_v1';
    var sections = ['edu-loading', 'edu-create-panel', 'edu-login-panel', 'edu-password-issued', 'edu-workspace', 'edu-exam-view', 'edu-result-view'];
    var show = function (id) { sections.forEach(function (key) { if ($(key))
        $(key).hidden = key !== id; }); };
    var errText = function (error) { return (error === null || error === void 0 ? void 0 : error.message) || 'The request could not be completed. Please try again.'; };
    function message(text, kind) {
        if (kind === void 0) { kind = 'error'; }
        var box = $('edu-error');
        box.textContent = text || '';
        box.hidden = !text;
        box.dataset.kind = kind;
    }
    function toast(text) {
        var box = $('edu-toast');
        box.textContent = text;
        box.classList.add('show');
        clearTimeout(state.toastTimer);
        state.toastTimer = setTimeout(function () { return box.classList.remove('show'); }, 3000);
    }
    function rpc(name_1) {
        return __awaiter(this, arguments, void 0, function (name, args) {
            var _a, data, error;
            var _b;
            if (args === void 0) { args = {}; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            throw new Error('Frnxup is not connected to Supabase.');
                        return [4 /*yield*/, FX.client.rpc(name, args)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, data];
                }
            });
        });
    }
    function readEduSession() {
        // Prefer the current-tab token, then the short-lived cross-tab backup. The
        // server remains authoritative and validates the token on every restoration.
        try {
            var current = sessionStorage.getItem(EDU_SESSION_KEY);
            if (current)
                return current;
        }
        catch (_) { }
        try {
            var shared = localStorage.getItem(EDU_SESSION_KEY);
            if (shared)
                return shared;
        }
        catch (_) { }
        try {
            var legacy = sessionStorage.getItem(EDU_SESSION_LEGACY_KEY) || localStorage.getItem(EDU_SESSION_LEGACY_KEY);
            return legacy || '';
        }
        catch (_) {
            return '';
        }
    }
    function writeEduSession(token) {
        var stored = false;
        try {
            sessionStorage.setItem(EDU_SESSION_KEY, token);
            stored = true;
        }
        catch (_) { }
        // This is an opaque, random, server-validated token (never the EDU password).
        // localStorage allows recovery if the exam information page opens a new tab.
        try {
            localStorage.setItem(EDU_SESSION_KEY, token);
            stored = true;
        }
        catch (_) { }
        if (!stored)
            throw new Error('This browser could not keep your secure EDU session. Enable site storage and try again.');
        try {
            sessionStorage.removeItem(EDU_SESSION_LEGACY_KEY);
        }
        catch (_) { }
        try {
            localStorage.removeItem(EDU_SESSION_LEGACY_KEY);
        }
        catch (_) { }
    }
    function clearEduSession() {
        state.sessionToken = '';
        try {
            sessionStorage.removeItem(EDU_SESSION_KEY);
            sessionStorage.removeItem(EDU_SESSION_LEGACY_KEY);
        }
        catch (_) { }
        try {
            localStorage.removeItem(EDU_SESSION_KEY);
            localStorage.removeItem(EDU_SESSION_LEGACY_KEY);
        }
        catch (_) { }
    }
    function validateAndRestoreEduSession() {
        return __awaiter(this, arguments, void 0, function (candidate) {
            var validation;
            if (candidate === void 0) { candidate = readEduSession(); }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!candidate)
                            return [2 /*return*/, false];
                        return [4 /*yield*/, rpc('edu_student_session_validate', { p_session_token: candidate })];
                    case 1:
                        validation = _a.sent();
                        if (!(validation === null || validation === void 0 ? void 0 : validation.valid))
                            return [2 /*return*/, false];
                        state.sessionToken = candidate;
                        writeEduSession(candidate);
                        return [2 /*return*/, true];
                }
            });
        });
    }
    function activateEduSession(password) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, rpc('edu_student_session_start', { p_password: password })];
                    case 1:
                        result = _a.sent();
                        if (!(result === null || result === void 0 ? void 0 : result.session_token))
                            throw new Error('EDU-AFRIKA could not establish a secure session. Please sign in again.');
                        state.sessionToken = result.session_token;
                        try {
                            writeEduSession(result.session_token);
                        }
                        catch (error) {
                            state.sessionToken = '';
                            throw error;
                        }
                        state.pendingPassword = '';
                        return [2 /*return*/, result];
                }
            });
        });
    }
    function setBusy(button, busy, label) {
        if (label === void 0) { label = 'Please wait…'; }
        if (!button)
            return;
        if (busy) {
            button.dataset.originalLabel = button.textContent;
            button.textContent = label;
            button.disabled = true;
        }
        else {
            button.textContent = button.dataset.originalLabel || button.textContent;
            button.disabled = false;
            delete button.dataset.originalLabel;
        }
    }
    function formatDate(value) {
        if (!value)
            return '';
        var date = new Date(value);
        return Number.isNaN(+date) ? '' : date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    }
    function examName(code) { var _a; return ((_a = state.examTypes.find(function (x) { return x.code === code; })) === null || _a === void 0 ? void 0 : _a.name) || code || 'Practice test'; }
    function subjectName(code) { var _a; return ((_a = state.subjects.find(function (x) { return x.code === code; })) === null || _a === void 0 ? void 0 : _a.name) || code; }
    function hideMessageSoon() { setTimeout(function () { return message(''); }, 4200); }
    function showAuthPanel(mode, notice) {
        if (notice === void 0) { notice = ''; }
        show(mode === 'create' ? 'edu-create-panel' : 'edu-login-panel');
        if (notice)
            message(notice, 'info');
        else
            message('');
        if (mode !== 'create')
            setTimeout(function () { var _a; return (_a = $('edu-login-password')) === null || _a === void 0 ? void 0 : _a.focus(); }, 0);
    }
    function isDuplicateStudentError(error) {
        return /already\s+(exists|registered)|duplicate key|unique constraint|account already/i.test(errText(error));
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, status, savedSession, restoreError_1, error_1, savedSession, sessionError_1;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        show('edu-loading');
                        message('');
                        if (window.__frnxupAuthGateTimer)
                            clearTimeout(window.__frnxupAuthGateTimer);
                        if (!(FX === null || FX === void 0 ? void 0 : FX.configured) || !(FX === null || FX === void 0 ? void 0 : FX.client)) {
                            show('edu-login-panel');
                            $('edu-login-panel').hidden = true;
                            message('Frnxup is not connected to Supabase. Check the public settings in js/config.js and reload this page.');
                            return [2 /*return*/];
                        }
                        _a = state;
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.user = _e.sent();
                        if (!state.user)
                            return [2 /*return*/]; // core.js sends signed-out visitors to the Frnxup sign-in page.
                        return [4 /*yield*/, FX.loadProfile()];
                    case 2:
                        _e.sent();
                        return [4 /*yield*/, FX.verifyAccountStatus()];
                    case 3:
                        _e.sent();
                        state.email = state.user.email || '';
                        state.name = ((_b = FX.profile) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = FX.profile) === null || _c === void 0 ? void 0 : _c.username) || ((_d = state.user.user_metadata) === null || _d === void 0 ? void 0 : _d.display_name) || 'Student';
                        $('edu-top-email').textContent = state.email;
                        $('edu-create-email').value = state.email;
                        $('edu-login-email').value = state.email;
                        _e.label = 4;
                    case 4:
                        _e.trys.push([4, 14, , 21]);
                        return [4 /*yield*/, rpc('edu_portal_status')];
                    case 5:
                        status = _e.sent();
                        // A missing/malformed status must never be interpreted as a new student.
                        if (!status || typeof status.registered !== 'boolean') {
                            throw new Error('EDU-AFRIKA could not confirm your student registration status. Your existing account has not been changed.');
                        }
                        state.name = (status === null || status === void 0 ? void 0 : status.display_name) || state.name;
                        $('edu-student-name').textContent = state.name;
                        $('edu-top-email').textContent = (status === null || status === void 0 ? void 0 : status.email) || state.email;
                        if (!(status === null || status === void 0 ? void 0 : status.registered)) return [3 /*break*/, 12];
                        savedSession = readEduSession();
                        if (!savedSession) return [3 /*break*/, 11];
                        _e.label = 6;
                    case 6:
                        _e.trys.push([6, 10, , 11]);
                        return [4 /*yield*/, validateAndRestoreEduSession(savedSession)];
                    case 7:
                        if (!_e.sent()) return [3 /*break*/, 9];
                        return [4 /*yield*/, unlockWorkspace()];
                    case 8:
                        _e.sent();
                        return [2 /*return*/];
                    case 9:
                        clearEduSession();
                        return [3 /*break*/, 11];
                    case 10:
                        restoreError_1 = _e.sent();
                        // A temporary portal-status/session validation failure must not
                        // silently discard a still-valid token or force a false login bounce.
                        show('edu-login-panel');
                        message("Your EDU-AFRIKA session could not be verified yet: ".concat(errText(restoreError_1), " Please retry sign-in only if this continues."));
                        return [2 /*return*/];
                    case 11:
                        show('edu-login-panel');
                        $('edu-login-password').focus();
                        return [3 /*break*/, 13];
                    case 12:
                        clearEduSession();
                        show('edu-create-panel');
                        _e.label = 13;
                    case 13: return [3 /*break*/, 21];
                    case 14:
                        error_1 = _e.sent();
                        savedSession = readEduSession();
                        if (!savedSession) return [3 /*break*/, 20];
                        _e.label = 15;
                    case 15:
                        _e.trys.push([15, 19, , 20]);
                        return [4 /*yield*/, validateAndRestoreEduSession(savedSession)];
                    case 16:
                        if (!_e.sent()) return [3 /*break*/, 18];
                        // edu_portal_status can fail during a transient request error even
                        // while the student's own server-validated session is still good.
                        return [4 /*yield*/, unlockWorkspace()];
                    case 17:
                        // edu_portal_status can fail during a transient request error even
                        // while the student's own server-validated session is still good.
                        _e.sent();
                        return [2 /*return*/];
                    case 18:
                        clearEduSession();
                        return [3 /*break*/, 20];
                    case 19:
                        sessionError_1 = _e.sent();
                        show('edu-login-panel');
                        message("Your secure EDU session could not be checked: ".concat(errText(sessionError_1), ". Your saved token has been retained; retry the page shortly."));
                        return [2 /*return*/];
                    case 20:
                        showAuthPanel('login', "We could not verify your EDU-AFRIKA registration right now: ".concat(errText(error_1), ". Your account has not been changed. Sign in or use \u201CForgot password\u201D for an existing account. Use \u201CCreate a student account\u201D only when you are sure you have never registered."));
                        return [3 /*break*/, 21];
                    case 21: return [2 /*return*/];
                }
            });
        });
    }
    function displayIssuedPassword(password) {
        if (!password)
            throw new Error('The password could not be generated. Please try again.');
        state.pendingPassword = password; // The password remains in memory only until the student confirms it is saved.
        clearEduSession();
        $('edu-issued-password-value').textContent = password;
        $('edu-password-saved').checked = false;
        $('edu-continue-issued').disabled = true;
        $('edu-copy-password').textContent = 'Copy';
        message('');
        show('edu-password-issued');
    }
    function createAccount() {
        return __awaiter(this, void 0, void 0, function () {
            var button, data, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('edu-create-account');
                        if (!$('edu-confirm-account').checked) {
                            message('Please confirm that you will save the one-time password before creating your account.');
                            return [2 /*return*/];
                        }
                        setBusy(button, true, 'Creating account…');
                        message('');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, rpc('edu_register_student')];
                    case 2:
                        data = _a.sent();
                        displayIssuedPassword(data === null || data === void 0 ? void 0 : data.password);
                        toast('Your EDU-AFRIKA account has been created.');
                        return [3 /*break*/, 5];
                    case 3:
                        error_2 = _a.sent();
                        if (isDuplicateStudentError(error_2)) {
                            showAuthPanel('login', 'An EDU-AFRIKA account already exists for this Frnxup profile. Sign in with your existing password or use Forgot password to generate a replacement.');
                        }
                        else {
                            message(errText(error_2));
                        }
                        return [3 /*break*/, 5];
                    case 4:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function login() {
        return __awaiter(this, void 0, void 0, function () {
            var button, password, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('edu-login-button');
                        password = $('edu-login-password').value.trim();
                        if (!password) {
                            message('Enter your EDU-AFRIKA password.');
                            return [2 /*return*/];
                        }
                        setBusy(button, true, 'Signing in…');
                        message('');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, activateEduSession(password)];
                    case 2:
                        _a.sent();
                        $('edu-login-password').value = '';
                        return [4 /*yield*/, unlockWorkspace()];
                    case 3:
                        _a.sent();
                        toast('You are signed in to EDU-AFRIKA.');
                        return [3 /*break*/, 6];
                    case 4:
                        error_3 = _a.sent();
                        message(errText(error_3));
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function recoverPassword() {
        return __awaiter(this, void 0, void 0, function () {
            var button, data, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, window.FrnxupPrompts.confirm('Generate a new EDU-AFRIKA password for the Frnxup account that is currently signed in? Your old EDU password will stop working.')];
                    case 1:
                        if (!(_a.sent()))
                            return [2 /*return*/];
                        button = $('edu-recover-button');
                        setBusy(button, true, 'Generating password…');
                        message('');
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_recover_password')];
                    case 3:
                        data = _a.sent();
                        displayIssuedPassword(data === null || data === void 0 ? void 0 : data.password);
                        toast('A new EDU-AFRIKA password has been generated.');
                        return [3 /*break*/, 6];
                    case 4:
                        error_4 = _a.sent();
                        message(errText(error_4));
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function renderStudentProfilePhoto() {
        return __awaiter(this, void 0, void 0, function () {
            var profile, initials, initialsNode, picture, topAvatar, url, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        profile = FX.profile || {};
                        initials = String(profile.display_name || profile.username || state.name || 'S').trim().slice(0, 1).toUpperCase() || 'S';
                        initialsNode = $('edu-profile-initials');
                        picture = $('edu-profile-picture');
                        topAvatar = $('edu-top-avatar');
                        if (initialsNode)
                            initialsNode.textContent = initials;
                        if (picture) {
                            picture.hidden = true;
                            picture.removeAttribute('src');
                        }
                        if (topAvatar) {
                            topAvatar.hidden = true;
                            topAvatar.removeAttribute('src');
                        }
                        if (!profile.avatar_path || !FX.mediaUrl)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.mediaUrl(profile.avatar_path)];
                    case 2:
                        url = _a.sent();
                        if (!url)
                            return [2 /*return*/];
                        if (picture) {
                            picture.src = url;
                            picture.hidden = false;
                        }
                        if (topAvatar) {
                            topAvatar.src = url;
                            topAvatar.hidden = false;
                        }
                        if (initialsNode)
                            initialsNode.hidden = true;
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _a.sent();
                        console.warn('EDU-AFRIKA profile photo could not be loaded:', error_5);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function unlockWorkspace() {
        return __awaiter(this, void 0, void 0, function () {
            var error_6, error_7, _a, _b, task, error_8, e_1_1;
            var e_1, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        message('');
                        show('edu-workspace');
                        $('edu-student-name').textContent = state.name;
                        $('edu-top-email').textContent = state.email;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, renderStudentProfilePhoto()];
                    case 2:
                        _d.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_6 = _d.sent();
                        console.warn('EDU-AFRIKA profile initialisation failed:', error_6);
                        return [3 /*break*/, 4];
                    case 4:
                        _d.trys.push([4, 6, , 7]);
                        return [4 /*yield*/, loadCatalog()];
                    case 5:
                        _d.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_7 = _d.sent();
                        console.warn('EDU-AFRIKA exam catalogue could not load:', error_7);
                        showCatalogFailure(error_7);
                        return [3 /*break*/, 7];
                    case 7:
                        _d.trys.push([7, 14, 15, 16]);
                        _a = __values([loadHistory, loadStudentAnalytics, loadRewardSummary, checkActiveAttempt]), _b = _a.next();
                        _d.label = 8;
                    case 8:
                        if (!!_b.done) return [3 /*break*/, 13];
                        task = _b.value;
                        _d.label = 9;
                    case 9:
                        _d.trys.push([9, 11, , 12]);
                        return [4 /*yield*/, task()];
                    case 10:
                        _d.sent();
                        return [3 /*break*/, 12];
                    case 11:
                        error_8 = _d.sent();
                        console.warn("EDU-AFRIKA ".concat(task.name, " failed:"), error_8);
                        return [3 /*break*/, 12];
                    case 12:
                        _b = _a.next();
                        return [3 /*break*/, 8];
                    case 13: return [3 /*break*/, 16];
                    case 14:
                        e_1_1 = _d.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 16];
                    case 15:
                        try {
                            if (_b && !_b.done && (_c = _a.return)) _c.call(_a);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 16: return [2 /*return*/];
                }
            });
        });
    }
    function showCatalogFailure(error) {
        var select = $('edu-exam-type');
        if (select) {
            select.disabled = true;
            select.innerHTML = '<option value="">Examination list temporarily unavailable</option>';
        }
        var meta = $('edu-exam-meta');
        if (meta)
            meta.textContent = "We could not load examination types. ".concat(errText(error));
        var retry = $('edu-reload-exams');
        if (retry)
            retry.hidden = false;
    }
    function loadCatalog() {
        return __awaiter(this, void 0, void 0, function () {
            var select, meta, retry, rows, directError, result, error_9, rpcError, fallback, error_10, requestedExam_1, error_11, error_12;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        select = $('edu-exam-type');
                        meta = $('edu-exam-meta');
                        retry = $('edu-reload-exams');
                        if (select) {
                            select.disabled = true;
                            select.innerHTML = '<option value="">Loading examinations…</option>';
                        }
                        if (meta)
                            meta.textContent = 'Loading the examination catalogue…';
                        if (retry)
                            retry.hidden = true;
                        rows = null;
                        directError = null;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('edu_exam_types')
                                .select('code,name,category,duration_minutes,default_question_count,requires_course_selection,course_selection_label')
                                .eq('is_active', true).order('sort_order').order('name')];
                    case 2:
                        result = _a.sent();
                        directError = result.error || null;
                        if (!directError && Array.isArray(result.data) && result.data.length)
                            rows = result.data;
                        return [3 /*break*/, 4];
                    case 3:
                        error_9 = _a.sent();
                        directError = error_9;
                        return [3 /*break*/, 4];
                    case 4:
                        rpcError = null;
                        if (!(!rows || !rows.length)) return [3 /*break*/, 8];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, rpc('edu_get_exam_catalogue')];
                    case 6:
                        fallback = _a.sent();
                        if (Array.isArray(fallback) && fallback.length)
                            rows = fallback;
                        return [3 /*break*/, 8];
                    case 7:
                        error_10 = _a.sent();
                        rpcError = error_10;
                        return [3 /*break*/, 8];
                    case 8:
                        state.examTypes = Array.isArray(rows) ? rows : [];
                        if (select) {
                            select.innerHTML = '<option value="">Choose your examination</option>' + state.examTypes.map(function (x) { return "<option value=\"".concat(FX.esc(x.code), "\">").concat(FX.esc(x.name), " \u00B7 ").concat(FX.esc(x.category || 'Examination'), "</option>"); }).join('');
                            select.disabled = state.examTypes.length === 0;
                        }
                        if (!state.examTypes.length) return [3 /*break*/, 18];
                        if (meta)
                            meta.textContent = "".concat(state.examTypes.length, " examination options are available.");
                        if (retry)
                            retry.hidden = true;
                        $('edu-subject-list').innerHTML = '<p class="edu-muted">Choose an examination to view subjects with approved questions.</p>';
                        requestedExam_1 = (new URLSearchParams(location.search).get('exam') || '').toUpperCase();
                        if (!(requestedExam_1 && state.examTypes.some(function (x) { return x.code === requestedExam_1; }))) return [3 /*break*/, 13];
                        select.value = requestedExam_1;
                        _a.label = 9;
                    case 9:
                        _a.trys.push([9, 11, , 12]);
                        return [4 /*yield*/, loadSubjects(requestedExam_1)];
                    case 10:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 11:
                        error_11 = _a.sent();
                        console.warn('EDU-AFRIKA subjects could not load:', error_11);
                        return [3 /*break*/, 12];
                    case 12:
                        requestAnimationFrame(function () { var _a; return (_a = $('edu-selection-panel')) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
                        _a.label = 13;
                    case 13:
                        updateExamPageLink();
                        _a.label = 14;
                    case 14:
                        _a.trys.push([14, 16, , 17]);
                        return [4 /*yield*/, loadRevisionTopics()];
                    case 15:
                        _a.sent();
                        return [3 /*break*/, 17];
                    case 16:
                        error_12 = _a.sent();
                        console.warn('EDU-AFRIKA revision topics could not load:', error_12);
                        return [3 /*break*/, 17];
                    case 17: return [2 /*return*/];
                    case 18:
                        updateExamPageLink();
                        if (retry)
                            retry.hidden = false;
                        if (meta) {
                            if (directError || rpcError) {
                                meta.textContent = "No examination list could be loaded. ".concat(errText(rpcError || directError), " Tap \u201CReload examination list\u201D to retry.");
                            }
                            else {
                                meta.textContent = 'No examination types are currently active. Please contact the EDU-AFRIKA administrator or reload the list.';
                            }
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadSubjects(examCode) {
        return __awaiter(this, void 0, void 0, function () {
            var host, exam, _a, available, programmeRows, needsCombination, error_13;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('edu-subject-list');
                        host.innerHTML = '<p class="edu-muted">Loading eligible subjects and course combinations…</p>';
                        state.subjects = [];
                        state.programmes = [];
                        state.topicKey = '';
                        state.topics = [];
                        if ($('edu-revision-topic'))
                            $('edu-revision-topic').innerHTML = '<option value="">Choose a topic</option>';
                        if ($('edu-revision-topic-wrap'))
                            $('edu-revision-topic-wrap').hidden = ((_b = $('edu-exam-mode')) === null || _b === void 0 ? void 0 : _b.value) !== 'revision';
                        state.activeExam = state.examTypes.find(function (x) { return x.code === examCode; }) || null;
                        state.programmeRequired = !!((_c = state.activeExam) === null || _c === void 0 ? void 0 : _c.requires_course_selection);
                        state.requiredMissing = [];
                        $('edu-subject-count').textContent = '0 selected';
                        $('edu-start-button').disabled = true;
                        exam = state.activeExam;
                        if (!examCode || !exam) {
                            host.innerHTML = '<p class="edu-muted">Choose an examination to view subjects.</p>';
                            $('edu-exam-meta').textContent = '';
                            $('edu-programme-wrap').hidden = true;
                            $('edu-manual-path-wrap').hidden = false;
                            return [2 /*return*/];
                        }
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                rpc('edu_available_subjects', { p_exam_code: examCode, p_programme_id: null }),
                                rpc('edu_get_exam_programmes', { p_exam_code: examCode })
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_d.sent(), 2]), available = _a[0], programmeRows = _a[1];
                        state.subjects = Array.isArray(available) ? available : [];
                        state.programmes = Array.isArray(programmeRows) ? programmeRows : [];
                        $('edu-exam-meta').textContent = "".concat(exam.category, " \u00B7 ").concat(exam.duration_minutes, " minutes \u00B7 Up to 400 questions");
                        needsCombination = state.programmeRequired || state.programmes.length > 0;
                        $('edu-programme-wrap').hidden = !needsCombination;
                        $('edu-manual-path-wrap').hidden = needsCombination;
                        if (needsCombination) {
                            $('edu-programme-label').textContent = exam.course_selection_label || 'Course / subject combination';
                            $('edu-programme-select').innerHTML = '<option value="">Choose your course / combination</option>' + state.programmes.map(function (p) {
                                var label = "".concat(p.name).concat(p.institution_name ? " \u00B7 ".concat(p.institution_name) : '').concat(p.syllabus_year ? " \u00B7 ".concat(p.syllabus_year) : '');
                                return "<option value=\"".concat(FX.esc(p.id), "\">").concat(FX.esc(label), "</option>");
                            }).join('');
                            $('edu-programme-select').value = '';
                            $('edu-programme-help').textContent = state.programmes.length
                                ? 'Your selected programme controls the allowed subject combination. Required subjects are locked; optional subjects can be selected where permitted.'
                                : 'No verified course combinations have been published for this examination yet. An EDU-AFRIKA administrator must verify and publish the combinations before students can start.';
                            host.innerHTML = '<p class="edu-muted">Choose your course / subject combination first. The matching subjects will appear here.</p>';
                            $('edu-study-path').value = '';
                        }
                        else {
                            $('edu-programme-select').innerHTML = '<option value="">Choose your course / combination</option>';
                            if (!state.subjects.length) {
                                host.innerHTML = '<p class="edu-muted">No published questions are available for this examination yet. Please check again after the EDU-AFRIKA administrators publish the subject question bank.</p>';
                            }
                            else {
                                host.innerHTML = state.subjects.map(function (subject) { var _a; var unique = Number(subject.question_count) || 0; var rows = Number((_a = subject.published_row_count) !== null && _a !== void 0 ? _a : unique) || 0; var duplicates = Number(subject.duplicate_row_count) || 0; return "<label class=\"edu-subject-option\"><input type=\"checkbox\" value=\"".concat(FX.esc(subject.code), "\" ").concat(Number(subject.unused_question_count || 0) <= 0 ? 'disabled' : '', "><span>").concat(FX.esc(subject.name), "<small>").concat(unique.toLocaleString(), " unique published \u00B7 ").concat(Number(subject.unused_question_count) || 0, " available to you \u00B7 ").concat(Number(subject.new_question_count) || 0, " new \u00B7 unlimited repeat practice").concat(duplicates ? " \u00B7 ".concat(duplicates.toLocaleString(), " duplicate row(s) excluded") : '').concat(rows > unique ? " \u00B7 ".concat(rows.toLocaleString(), " published records total") : '', "</small></span></label>"); }).join('');
                                host.querySelectorAll('input').forEach(function (input) { return input.addEventListener('change', updateSelection); });
                                applyStudyPath();
                            }
                        }
                        $('edu-question-count').value = String(Math.min(400, Math.max(10, Number(exam.default_question_count || 20))));
                        updateExamPageLink();
                        updateSelection();
                        loadRevisionTopics();
                        return [3 /*break*/, 4];
                    case 3:
                        error_13 = _d.sent();
                        host.innerHTML = "<p class=\"edu-muted\">".concat(FX.esc(errText(error_13)), "</p>");
                        $('edu-programme-wrap').hidden = true;
                        $('edu-manual-path-wrap').hidden = false;
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function selectedProgramme() {
        var _a;
        var id = ((_a = $('edu-programme-select')) === null || _a === void 0 ? void 0 : _a.value) || '';
        return state.programmes.find(function (p) { return p.id === id; }) || null;
    }
    function renderProgrammeSubjects() {
        return __awaiter(this, void 0, void 0, function () {
            var programme, host, scopedRows, error_14, availableMap, required, allowed, visible, rules, groups, renderSubject, rows, groupedCodes, _loop_1, groups_1, groups_1_1, group, ungrouped, rule;
            var e_2, _a;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        programme = selectedProgramme();
                        host = $('edu-subject-list');
                        state.requiredMissing = [];
                        if (!programme) {
                            host.innerHTML = '<p class="edu-muted">Choose your course / subject combination first.</p>';
                            $('edu-programme-help').textContent = state.programmes.length
                                ? 'Your selected programme controls the allowed subject combination.'
                                : 'No verified course combinations have been published for this examination yet.';
                            updateSelection();
                            return [2 /*return*/];
                        }
                        host.innerHTML = '<p class="edu-muted">Loading questions for your selected course combination…</p>';
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_available_subjects', { p_exam_code: state.activeExam.code, p_programme_id: programme.id })];
                    case 2:
                        scopedRows = _d.sent();
                        if (((_b = selectedProgramme()) === null || _b === void 0 ? void 0 : _b.id) !== programme.id)
                            return [2 /*return*/];
                        state.subjects = Array.isArray(scopedRows) ? scopedRows : [];
                        return [3 /*break*/, 4];
                    case 3:
                        error_14 = _d.sent();
                        host.innerHTML = "<p class=\"edu-muted\">".concat(FX.esc(errText(error_14)), "</p>");
                        return [2 /*return*/];
                    case 4:
                        availableMap = new Map(state.subjects.map(function (x) { return [x.code, x]; }));
                        required = new Set(programme.required_subject_codes || []);
                        allowed = new Set(programme.allowed_subject_codes || []);
                        visible = state.subjects.filter(function (s) { return allowed.has(s.code); });
                        state.requiredMissing = __spreadArray([], __read(required), false).filter(function (code) { var _a; return !availableMap.has(code) || Number(((_a = availableMap.get(code)) === null || _a === void 0 ? void 0 : _a.unused_question_count) || 0) <= 0; });
                        rules = programme.selection_rules || {};
                        groups = Array.isArray(rules.groups) ? rules.groups : [];
                        renderSubject = function (subject) {
                            var _a;
                            var isRequired = required.has(subject.code);
                            var count = Number(subject.question_count) || 0;
                            var fresh = Number(subject.unused_question_count) || 0;
                            var newCount = Number(subject.new_question_count) || 0;
                            var rows = Number((_a = subject.published_row_count) !== null && _a !== void 0 ? _a : count) || 0;
                            var duplicates = Number(subject.duplicate_row_count) || 0;
                            return "<label class=\"edu-subject-option ".concat(isRequired ? 'is-required' : '', "\"><input type=\"checkbox\" value=\"").concat(FX.esc(subject.code), "\" ").concat(isRequired ? 'checked disabled' : '', " ").concat(fresh <= 0 ? 'disabled' : '', "><span>").concat(FX.esc(subject.name)).concat(isRequired ? '<small class="edu-required-tag">REQUIRED</small>' : '', "<small>").concat(count.toLocaleString(), " unique published \u00B7 ").concat(fresh.toLocaleString(), " available to you \u00B7 ").concat(newCount.toLocaleString(), " new \u00B7 unlimited repeat practice").concat(duplicates ? " \u00B7 ".concat(duplicates.toLocaleString(), " duplicate row(s) excluded") : '').concat(rows > count ? " \u00B7 ".concat(rows.toLocaleString(), " published records total") : '', "</small></span></label>");
                        };
                        rows = '';
                        groupedCodes = new Set();
                        _loop_1 = function (group) {
                            var codes = Array.isArray(group.subject_codes) ? group.subject_codes : [];
                            codes.forEach(function (code) { return groupedCodes.add(code); });
                            var groupSubjects = visible.filter(function (subject) { return codes.includes(subject.code); });
                            var min = Number(group.min_select || 0), max = Number((_c = group.max_select) !== null && _c !== void 0 ? _c : codes.length);
                            rows += "<section class=\"edu-subject-group\"><div><b>".concat(FX.esc(group.label || 'Subject group'), "</b><small>Choose ").concat(min === max ? min : "".concat(min, "\u2013").concat(max), " subject(s) \u00B7 ").concat(groupSubjects.length, " available in this question bank</small></div><div class=\"edu-subject-group-options\">").concat(groupSubjects.map(renderSubject).join('') || '<p class="edu-muted">No eligible published questions are currently available in this group.</p>', "</div></section>");
                        };
                        try {
                            for (groups_1 = __values(groups), groups_1_1 = groups_1.next(); !groups_1_1.done; groups_1_1 = groups_1.next()) {
                                group = groups_1_1.value;
                                _loop_1(group);
                            }
                        }
                        catch (e_2_1) { e_2 = { error: e_2_1 }; }
                        finally {
                            try {
                                if (groups_1_1 && !groups_1_1.done && (_a = groups_1.return)) _a.call(groups_1);
                            }
                            finally { if (e_2) throw e_2.error; }
                        }
                        ungrouped = visible.filter(function (subject) { return !groupedCodes.has(subject.code); });
                        if (ungrouped.length)
                            rows += "".concat(groups.length ? '<section class="edu-subject-group"><div><b>Other allowed subjects</b><small>Subject options outside configured groups</small></div>' : '', "<div class=\"edu-subject-group-options\">").concat(ungrouped.map(renderSubject).join(''), "</div>").concat(groups.length ? '</section>' : '');
                        if (!groups.length)
                            rows = visible.map(renderSubject).join('');
                        host.innerHTML = rows || '<p class="edu-muted">No published questions exist for this course combination yet.</p>';
                        host.querySelectorAll('input:not(:disabled)').forEach(function (input) { return input.addEventListener('change', updateSelection); });
                        rule = "".concat(programme.instructions || 'Select only subjects approved for this combination.', " Subject count: ").concat(programme.min_subject_count, "\u2013").concat(programme.max_subject_count, ".");
                        $('edu-programme-help').textContent = rule;
                        if (state.requiredMissing.length) {
                            $('edu-selection-message').textContent = "The question bank is missing required subject(s): ".concat(state.requiredMissing.join(', '), ". Administrators must publish questions for these subjects.");
                        }
                        updateSelection();
                        return [2 /*return*/];
                }
            });
        });
    }
    function examSlug(code) { return String(code || '').toLowerCase().replace(/_/g, '-'); }
    function updateExamPageLink() {
        var _a;
        var button = $('edu-open-exam-page');
        var code = (_a = $('edu-exam-type')) === null || _a === void 0 ? void 0 : _a.value;
        if (!button)
            return;
        button.disabled = !code;
        button.dataset.examCode = code || '';
    }
    function selectedSubjects() { return __spreadArray([], __read($('edu-subject-list').querySelectorAll('input[type="checkbox"]:checked')), false).map(function (input) { return input.value; }); }
    function applyStudyPath() {
        var _a;
        var recommendations = {
            SCIENCE_HEALTH: ['ENGLISH', 'MATHEMATICS', 'BIOLOGY', 'CHEMISTRY', 'PHYSICS'],
            ENGINEERING_TECH: ['ENGLISH', 'MATHEMATICS', 'PHYSICS', 'CHEMISTRY', 'FURTHER_MATHS', 'COMPUTER_STUDIES', 'TECH_DRAWING'],
            BUSINESS_ACCOUNTING: ['ENGLISH', 'MATHEMATICS', 'ECONOMICS', 'COMMERCE', 'ACCOUNTING', 'BUSINESS_STUDIES'],
            ARTS_HUMANITIES: ['ENGLISH', 'LITERATURE', 'GOVERNMENT', 'HISTORY', 'GEOGRAPHY', 'CIVIC_EDUCATION'],
            LAW_SOCIAL: ['ENGLISH', 'LITERATURE', 'GOVERNMENT', 'HISTORY', 'ECONOMICS', 'CIVIC_EDUCATION'],
            AGRICULTURE: ['ENGLISH', 'MATHEMATICS', 'BIOLOGY', 'CHEMISTRY', 'AGRIC_SCIENCE', 'GEOGRAPHY'],
            EDUCATION: ['ENGLISH', 'MATHEMATICS', 'BIOLOGY', 'GOVERNMENT', 'LITERATURE', 'HISTORY'],
            GENERAL: ['ENGLISH', 'MATHEMATICS', 'GENERAL_KNOWLEDGE']
        };
        var path = (_a = $('edu-study-path')) === null || _a === void 0 ? void 0 : _a.value;
        var suggested = recommendations[path] || [];
        var available = $('edu-subject-list').querySelectorAll('input[type="checkbox"]');
        available.forEach(function (input) { input.checked = suggested.includes(input.value); });
        updateSelection();
    }
    function loadRevisionTopics() {
        return __awaiter(this, void 0, void 0, function () {
            var wrap, select, isRevision, selected, key, previous, rows, error_15;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        wrap = $('edu-revision-topic-wrap');
                        select = $('edu-revision-topic');
                        if (!wrap || !select)
                            return [2 /*return*/];
                        isRevision = ((_a = $('edu-exam-mode')) === null || _a === void 0 ? void 0 : _a.value) === 'revision';
                        wrap.hidden = !isRevision;
                        if (!isRevision)
                            return [2 /*return*/];
                        selected = selectedSubjects();
                        if (!state.activeExam || !selected.length) {
                            state.topicKey = '';
                            state.topics = [];
                            select.innerHTML = '<option value="">Choose subjects first</option>';
                            return [2 /*return*/];
                        }
                        key = "".concat(state.activeExam.code, "|").concat(selected.slice().sort().join(','));
                        if (state.topicKey === key)
                            return [2 /*return*/];
                        state.topicKey = key;
                        previous = select.value;
                        select.innerHTML = '<option value="">Loading topics…</option>';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_available_topics', { p_exam_code: state.activeExam.code, p_subject_codes: selected, p_programme_id: ((_b = selectedProgramme()) === null || _b === void 0 ? void 0 : _b.id) || null })];
                    case 2:
                        rows = _c.sent();
                        if (state.topicKey !== key)
                            return [2 /*return*/];
                        state.topics = Array.isArray(rows) ? rows : [];
                        select.innerHTML = '<option value="">Choose a topic</option>' + state.topics.map(function (t) { return "<option value=\"".concat(FX.esc(t.topic_code), "\">").concat(FX.esc(t.topic_name), " \u00B7 ").concat(Number(t.unused_question_count || 0).toLocaleString(), " available \u00B7 ").concat(Number(t.new_question_count || 0).toLocaleString(), " new \u00B7 repeat unlimited</option>"); }).join('');
                        if (state.topics.some(function (t) { return t.topic_code === previous; }))
                            select.value = previous;
                        if (!state.topics.length)
                            $('edu-selection-message').textContent = 'No eligible approved questions are available for these subjects by topic. Ask an administrator to publish more topic-tagged questions.';
                        updateSelection();
                        return [3 /*break*/, 4];
                    case 3:
                        error_15 = _c.sent();
                        if (state.topicKey === key) {
                            state.topicKey = '';
                            select.innerHTML = '<option value="">Topics could not be loaded</option>';
                            $('edu-selection-message').textContent = errText(error_15);
                        }
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function availableQuestionCount(selected) {
        if (selected === void 0) { selected = selectedSubjects(); }
        return selected.reduce(function (total, code) {
            var subject = state.subjects.find(function (row) { return row.code === code; });
            return total + Math.max(0, Number(subject === null || subject === void 0 ? void 0 : subject.unused_question_count) || 0);
        }, 0);
    }
    function syncQuestionCountToAvailability(selected) {
        if (selected === void 0) { selected = selectedSubjects(); }
        var select = $('edu-question-count');
        var hint = $('edu-question-cap-hint');
        if (!select)
            return availableQuestionCount(selected);
        var available = availableQuestionCount(selected);
        select.querySelectorAll('option[data-available-count="true"]').forEach(function (option) { return option.remove(); });
        if (!available) {
            if (hint)
                hint.textContent = selected.length ? 'No published questions are currently available for this selection.' : 'Choose a subject to see how many published questions are available.';
            return 0;
        }
        var current = Math.max(1, Number(select.value) || 20);
        if (current > available) {
            var option = __spreadArray([], __read(select.options), false).find(function (item) { return Number(item.value) === available; });
            if (!option) {
                option = document.createElement('option');
                option.value = String(available);
                option.dataset.availableCount = 'true';
                option.textContent = "".concat(available, " available question").concat(available === 1 ? '' : 's');
                select.add(option, select.options[0] || null);
            }
            select.value = String(available);
            if (hint)
                hint.textContent = "Only ".concat(available, " published question").concat(available === 1 ? ' is' : 's are', " available for your selected subject").concat(selected.length === 1 ? '' : 's', ". Your CBT will use all ").concat(available, ".");
        }
        else if (hint) {
            hint.textContent = "".concat(available, " published question").concat(available === 1 ? '' : 's', " available. Your selected paper size is ").concat(current, ".");
        }
        return available;
    }
    function updateSelection() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        var selected = selectedSubjects();
        var mcq = $('edu-type-mcq').checked;
        var gap = $('edu-type-gap').checked;
        var exam = state.activeExam;
        var programme = selectedProgramme();
        var limit = programme ? Number(programme.max_subject_count || 12) : 12;
        var minimum = programme ? Number(programme.min_subject_count || 1) : 1;
        var needsProgramme = !!(exam === null || exam === void 0 ? void 0 : exam.requires_course_selection) || state.programmes.length > 0;
        var issue = '';
        if (needsProgramme && !programme)
            issue = state.programmes.length ? 'Choose your course / subject combination.' : 'This examination is waiting for administrators to verify and publish its course combinations.';
        else if (state.requiredMissing.length)
            issue = "Required subjects are not available yet: ".concat(state.requiredMissing.join(', '), ".");
        else if (selected.length < Number((_b = (_a = programme === null || programme === void 0 ? void 0 : programme.selection_rules) === null || _a === void 0 ? void 0 : _a.total_min) !== null && _b !== void 0 ? _b : minimum) || selected.length > Number((_d = (_c = programme === null || programme === void 0 ? void 0 : programme.selection_rules) === null || _c === void 0 ? void 0 : _c.total_max) !== null && _d !== void 0 ? _d : limit))
            issue = programme ? "Select between ".concat(Number((_f = (_e = programme === null || programme === void 0 ? void 0 : programme.selection_rules) === null || _e === void 0 ? void 0 : _e.total_min) !== null && _f !== void 0 ? _f : minimum), " and ").concat(Number((_h = (_g = programme === null || programme === void 0 ? void 0 : programme.selection_rules) === null || _g === void 0 ? void 0 : _g.total_max) !== null && _h !== void 0 ? _h : limit), " subjects for this combination.") : 'Select at least one subject.';
        else if (programme && (((_j = programme.selection_rules) === null || _j === void 0 ? void 0 : _j.groups) || []).some(function (group) { var _a; var count = selected.filter(function (code) { return (group.subject_codes || []).includes(code); }).length; return count < Number(group.min_select || 0) || count > Number((_a = group.max_select) !== null && _a !== void 0 ? _a : (group.subject_codes || []).length); })) {
            var unmet_1 = (((_k = programme.selection_rules) === null || _k === void 0 ? void 0 : _k.groups) || []).find(function (group) { var _a; var count = selected.filter(function (code) { return (group.subject_codes || []).includes(code); }).length; return count < Number(group.min_select || 0) || count > Number((_a = group.max_select) !== null && _a !== void 0 ? _a : (group.subject_codes || []).length); });
            var count_1 = selected.filter(function (code) { return (unmet_1.subject_codes || []).includes(code); }).length;
            issue = "".concat(unmet_1.label || 'Subject group', ": select between ").concat(Number(unmet_1.min_select || 0), " and ").concat(Number((_l = unmet_1.max_select) !== null && _l !== void 0 ? _l : (unmet_1.subject_codes || []).length), " subjects. You selected ").concat(count_1, ".");
        }
        else if (selected.length > 12)
            issue = 'A maximum of 12 subjects can be selected.';
        else if (!mcq && !gap)
            issue = 'Choose at least one question format.';
        else if (((_m = $('edu-exam-mode')) === null || _m === void 0 ? void 0 : _m.value) === 'revision' && !((_o = $('edu-revision-topic')) === null || _o === void 0 ? void 0 : _o.value))
            issue = state.topics.length ? 'Choose a topic for Revision Mode.' : 'No available topic questions were found for these subjects.';
        else if (selected.some(function (code) { var _a; return !(Number((_a = state.subjects.find(function (x) { return x.code === code; })) === null || _a === void 0 ? void 0 : _a.unused_question_count) > 0); }))
            issue = 'One or more selected subjects have no eligible published questions available. Ask an administrator to publish questions or choose another subject.';
        $('edu-subject-count').textContent = "".concat(selected.length, " selected");
        var availableCount = syncQuestionCountToAvailability(selected);
        if (selected.length && availableCount < selected.length && !issue)
            issue = 'The selected subjects do not have enough published questions to create an examination.';
        var hasActiveAttempt = !!((_p = state.pendingAttempt) === null || _p === void 0 ? void 0 : _p.attempt_id);
        // An unfinished attempt takes precedence over the current selection state:
        // the student must always be able to reopen it from the prominent CBT button.
        $('edu-start-button').disabled = hasActiveAttempt ? false : (!!issue || !exam);
        if (!$('edu-start-button').dataset.originalLabel && !$('edu-start-button').dataset.starting) {
            $('edu-start-button').textContent = hasActiveAttempt ? 'Resume current CBT →' : 'Start CBT — answer questions →';
        }
        var count = Number($('edu-question-count').value || 20);
        if (count > 400)
            $('edu-question-count').value = '400';
        updateExamPageLink();
        var noNewQuestionsRemain = selected.length > 0 && selected.every(function (code) { var _a; return Number(((_a = state.subjects.find(function (row) { return row.code === code; })) === null || _a === void 0 ? void 0 : _a.new_question_count) || 0) === 0; });
        $('edu-selection-message').textContent = hasActiveAttempt
            ? 'You have an unfinished examination. Select Resume current CBT to continue where you stopped.'
            : issue || (noNewQuestionsRemain ? 'You have practised all new questions in this selection. Start CBT again for an unlimited repeat attempt with a freshly shuffled question order and option order.' : '');
        if (((_q = $('edu-exam-mode')) === null || _q === void 0 ? void 0 : _q.value) === 'revision' && !hasActiveAttempt)
            loadRevisionTopics();
    }
    function checkActiveAttempt() {
        return __awaiter(this, void 0, void 0, function () {
            var data, _1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, rpc('edu_get_active_attempt', { p_password: state.sessionToken })];
                    case 1:
                        data = _a.sent();
                        if (data === null || data === void 0 ? void 0 : data.active) {
                            $('edu-resume-banner').hidden = false;
                            $('edu-resume-caption').textContent = "".concat(examName(data.exam_code), " \u00B7 ").concat(data.question_count, " questions \u00B7 started ").concat(formatDate(data.started_at));
                            state.pendingAttempt = data;
                            $('edu-start-button').disabled = false;
                            $('edu-start-button').textContent = 'Resume current CBT →';
                            $('edu-selection-message').textContent = 'You have an unfinished examination. Select Resume current CBT to continue where you stopped.';
                        }
                        else {
                            $('edu-resume-banner').hidden = true;
                            state.pendingAttempt = null;
                            updateSelection();
                        }
                        return [3 /*break*/, 3];
                    case 2:
                        _1 = _a.sent();
                        $('edu-resume-banner').hidden = true;
                        state.pendingAttempt = null;
                        updateSelection();
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function loadHistory() {
        return __awaiter(this, void 0, void 0, function () {
            var history, percentages, error_16;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, rpc('edu_get_student_history', { p_password: state.sessionToken })];
                    case 1:
                        history = _a.sent();
                        state.history = Array.isArray(history) ? history : [];
                        $('edu-attempt-total').textContent = String(state.history.filter(function (x) { return !['in_progress', 'paused'].includes(x.status); }).length);
                        percentages = state.history.filter(function (x) { return x.earned_marks !== null && Number(x.total_marks) > 0; }).map(function (x) { return Number(x.earned_marks) / Number(x.total_marks) * 100; });
                        $('edu-best-score').textContent = percentages.length ? "".concat(Math.round(Math.max.apply(Math, __spreadArray([], __read(percentages), false))), "%") : '—';
                        if (!state.history.length)
                            $('edu-history-list').innerHTML = '<p class="edu-muted">No completed practice tests yet. Start your first test when you are ready.</p>';
                        else
                            $('edu-history-list').innerHTML = state.history.slice(0, 7).map(function (item) {
                                var pct = item.earned_marks === null || !Number(item.total_marks) ? '—' : "".concat(Math.round(Number(item.earned_marks) / Number(item.total_marks) * 100), "%");
                                return "<div class=\"edu-history-item\"><div><b>".concat(FX.esc(examName(item.exam_code)), "</b><span>").concat(FX.esc((item.subject_codes || []).map(subjectName).join(', ')), " \u00B7 ").concat(formatDate(item.started_at), " \u00B7 ").concat(FX.esc(item.status), "</span></div><strong class=\"edu-history-score\">").concat(pct, "</strong></div>");
                            }).join('');
                        return [3 /*break*/, 3];
                    case 2:
                        error_16 = _a.sent();
                        $('edu-history-list').innerHTML = "<p class=\"edu-muted\">".concat(FX.esc(errText(error_16)), "</p>");
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function loadStudentAnalytics() {
        return __awaiter(this, void 0, void 0, function () {
            var host, topicHost, _a, rows, topicRows, values, topics, error_17;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('edu-student-analytics');
                        topicHost = $('edu-topic-analytics');
                        if (!host)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                rpc('edu_get_student_analytics', { p_password: state.sessionToken }),
                                rpc('edu_get_student_topic_analytics', { p_password: state.sessionToken })
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_b.sent(), 2]), rows = _a[0], topicRows = _a[1];
                        values = Array.isArray(rows) ? rows : [];
                        if (!values.length)
                            host.innerHTML = '<p class="edu-muted">Complete a test to unlock subject analytics.</p>';
                        else
                            host.innerHTML = values.map(function (x) { return "<div class=\"edu-analytics-row\"><span>".concat(FX.esc(subjectName(x.subject_code)), "</span><b>").concat(Number(x.accuracy || 0).toFixed(1), "%</b><small>").concat(Number(x.correct || 0), " / ").concat(Number(x.attempted || 0), " correct</small><i><em style=\"width:").concat(Math.max(0, Math.min(100, Number(x.accuracy) || 0)), "%\"></em></i></div>"); }).join('');
                        if (topicHost) {
                            topics = Array.isArray(topicRows) ? topicRows : [];
                            topicHost.innerHTML = topics.length ? topics.map(function (x) { return "<div class=\"edu-analytics-row\"><span>".concat(FX.esc(subjectName(x.subject_code)), " \u00B7 ").concat(FX.esc(x.topic_name || x.topic_code), "</span><b>").concat(Number(x.accuracy || 0).toFixed(1), "%</b><small>").concat(Number(x.correct || 0), " / ").concat(Number(x.attempted || 0), " correct</small><i><em style=\"width:").concat(Math.max(0, Math.min(100, Number(x.accuracy) || 0)), "%\"></em></i></div>"); }).join('') : '<p class="edu-muted">Topic analytics will appear after you complete topic-tagged questions.</p>';
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        error_17 = _b.sent();
                        host.innerHTML = "<p class=\"edu-muted\">".concat(FX.esc(errText(error_17)), "</p>");
                        if (topicHost)
                            topicHost.innerHTML = '<p class="edu-muted">Topic analytics are unavailable until the latest EDU-AFRIKA database migration is installed.</p>';
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadRewardSummary() {
        return __awaiter(this, void 0, void 0, function () {
            var points, badges, note, summary, items, error_18;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        points = $('edu-reward-total-points'), badges = $('edu-reward-badges'), note = $('edu-reward-summary-note');
                        if (!points || !badges)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_get_student_reward_summary', {})];
                    case 2:
                        summary = _a.sent();
                        points.textContent = Number((summary === null || summary === void 0 ? void 0 : summary.total_points) || 0).toLocaleString();
                        items = [['💎', 'Diamond', summary === null || summary === void 0 ? void 0 : summary.diamond_count], ['🪙', 'Gold', summary === null || summary === void 0 ? void 0 : summary.gold_count], ['🥈', 'Silver', summary === null || summary === void 0 ? void 0 : summary.silver_count], ['🥉', 'Bronze', summary === null || summary === void 0 ? void 0 : summary.bronze_count], ['⚙️', 'Aluminum', summary === null || summary === void 0 ? void 0 : summary.aluminium_count], ['🌹', 'Flower', summary === null || summary === void 0 ? void 0 : summary.flower_count]];
                        badges.innerHTML = items.map(function (_a) {
                            var _b = __read(_a, 3), emoji = _b[0], label = _b[1], count = _b[2];
                            return "<span title=\"".concat(label, "\">").concat(emoji, " ").concat(label, " ").concat(Number(count || 0).toLocaleString(), "</span>");
                        }).join('');
                        note.textContent = Number((summary === null || summary === void 0 ? void 0 : summary.completed_awards) || 0) ? "".concat(Number(summary.completed_awards).toLocaleString(), " completed award(s). Points are earned once per examination per day; badges are recorded for every completed attempt.") : 'Complete a practice examination to earn your first achievement.';
                        return [3 /*break*/, 4];
                    case 3:
                        error_18 = _a.sent();
                        points.textContent = '—';
                        note.textContent = 'Your rewards will appear after the rewards database migration is installed.';
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function openDedicatedExamPage(attemptId, startParams) {
        if (startParams === void 0) { startParams = null; }
        var url = '/Edu-Afrika/exam-questions-interface.html';
        if (attemptId) {
            try {
                sessionStorage.setItem('edu-afrika-current-attempt', String(attemptId));
            }
            catch (_) { }
            url += "?attempt=".concat(encodeURIComponent(attemptId), "&build=20261205-unlimited-repeat-v4");
        }
        else if (startParams instanceof URLSearchParams) {
            startParams.set('build', '20261205-unlimited-repeat-v4');
            url += "?".concat(startParams.toString());
        }
        else {
            throw new Error('Choose an examination and subject before opening the question interface.');
        }
        // The dedicated CBT page owns attempt creation and question rendering. Any
        // database issue is reported there instead of leaving the Start button idle.
        window.location.href = url;
    }
    function startExam() {
        return __awaiter(this, void 0, void 0, function () {
            var button, issue, restored, sessionError_2, selected, availableCount, configuredCount, requestedCount, types, timerEnabled, startParams;
            var _a, _b, _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        button = $('edu-start-button');
                        if (button.dataset.starting === 'true')
                            return [2 /*return*/];
                        // An unfinished attempt always wins over a new selection and must remain
                        // reachable, even if an older page version left the button disabled.
                        if ((_a = state.pendingAttempt) === null || _a === void 0 ? void 0 : _a.attempt_id) {
                            button.disabled = false;
                            openDedicatedExamPage(state.pendingAttempt.attempt_id);
                            return [2 /*return*/];
                        }
                        if (button.disabled) {
                            issue = $('edu-selection-message').textContent || 'Choose an examination and at least one eligible subject first.';
                            if (issue)
                                toast(issue);
                            return [2 /*return*/];
                        }
                        $('edu-selection-message').textContent = '';
                        if (!!state.sessionToken) return [3 /*break*/, 4];
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, validateAndRestoreEduSession()];
                    case 2:
                        restored = _h.sent();
                        if (!restored) {
                            $('edu-selection-message').textContent = 'Your EDU-AFRIKA session needs sign-in. Your exam and subject choices are still selected; sign in below, then press Start CBT again.';
                            $('edu-login-panel').hidden = false;
                            $('edu-login-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
                            (_b = $('edu-login-password')) === null || _b === void 0 ? void 0 : _b.focus();
                            return [2 /*return*/];
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        sessionError_2 = _h.sent();
                        $('edu-selection-message').textContent = "Your secure EDU-AFRIKA session could not be checked: ".concat(errText(sessionError_2), ". Please sign in again below; your selected exam and subjects will remain on this page.");
                        $('edu-login-panel').hidden = false;
                        $('edu-login-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
                        return [2 /*return*/];
                    case 4:
                        selected = selectedSubjects();
                        availableCount = availableQuestionCount(selected);
                        configuredCount = Math.max(1, Number($('edu-question-count').value || 20));
                        requestedCount = Math.min(configuredCount, availableCount);
                        types = [$('edu-type-mcq').checked ? 'mcq' : null, $('edu-type-gap').checked ? 'fill_gap' : null].filter(Boolean);
                        if (!selected.length || selected.length > 12) {
                            $('edu-selection-message').textContent = 'Select between one and twelve subjects, within your exam combination rules.';
                            return [2 /*return*/];
                        }
                        if (!types.length) {
                            $('edu-selection-message').textContent = 'Choose at least one question format.';
                            return [2 /*return*/];
                        }
                        if (!availableCount || requestedCount < selected.length) {
                            $('edu-selection-message').textContent = 'There are not enough published questions for the selected subjects yet. Ask the EDU-AFRIKA administrator to publish more questions.';
                            return [2 /*return*/];
                        }
                        timerEnabled = $('edu-question-timer-toggle').checked;
                        try {
                            localStorage.setItem('edu-afrika-question-timer', timerEnabled ? 'on' : 'off');
                        }
                        catch (_) { }
                        startParams = new URLSearchParams();
                        startParams.set('start', '1');
                        startParams.set('exam', $('edu-exam-type').value);
                        startParams.set('subjects', JSON.stringify(selected));
                        startParams.set('count', String(requestedCount));
                        startParams.set('types', types.join(','));
                        startParams.set('timer', timerEnabled ? '1' : '0');
                        startParams.set('programme', ((_c = $('edu-programme-select')) === null || _c === void 0 ? void 0 : _c.value) || '');
                        startParams.set('mode', ((_d = $('edu-exam-mode')) === null || _d === void 0 ? void 0 : _d.value) || 'practice');
                        startParams.set('topic', ((_e = $('edu-exam-mode')) === null || _e === void 0 ? void 0 : _e.value) === 'revision' ? (((_f = $('edu-revision-topic')) === null || _f === void 0 ? void 0 : _f.value) || '') : '');
                        startParams.set('repeat', ((_g = $('edu-repeat-answered-toggle')) === null || _g === void 0 ? void 0 : _g.checked) ? '1' : '0');
                        button.dataset.starting = 'true';
                        setBusy(button, true, 'Opening your exam questions…');
                        $('edu-selection-message').textContent = "Opening your dedicated CBT interface with ".concat(requestedCount, " published question").concat(requestedCount === 1 ? '' : 's', "\u2026");
                        openDedicatedExamPage(null, startParams);
                        return [2 /*return*/];
                }
            });
        });
    }
    function launchAttempt(data) {
        state.attempt = data;
        state.questions = (data.questions || []).map(function (q) { return (__assign(__assign({}, q), { answer: q.answer || '' })); });
        var flagKey = "edu-afrika-flagged-".concat(data.attempt_id);
        try {
            var savedFlags = JSON.parse(sessionStorage.getItem(flagKey) || '[]');
            state.flaggedQuestions = new Set(Array.isArray(savedFlags) ? savedFlags.filter(function (id) { return state.questions.some(function (q) { return q.id === id; }); }) : []);
        }
        catch (_) {
            state.flaggedQuestions = new Set();
        }
        document.body.classList.add('edu-exam-active');
        state.timerEnabled = data.question_timer_enabled !== undefined ? !!data.question_timer_enabled : localStorage.getItem('edu-afrika-question-timer') !== 'off';
        $('edu-question-timer-toggle').checked = state.timerEnabled;
        var savedIndex = Number(localStorage.getItem("edu-afrika-current-".concat(data.attempt_id)) || 0);
        state.currentIndex = Math.min(Math.max(0, savedIndex), Math.max(0, state.questions.length - 1));
        $('edu-resume-banner').hidden = true;
        $('edu-workspace').hidden = true;
        $('edu-result-view').hidden = true;
        $('edu-exam-view').hidden = false;
        $('edu-exam-heading').textContent = examName(data.exam_code);
        $('edu-exam-subheading').textContent = "".concat(data.programme_name ? "".concat(data.programme_name, " \u00B7 ") : '').concat(data.question_count, " questions \u00B7 ").concat(Number(data.total_marks).toFixed(2).replace(/\.00$/, ''), " total marks \u00B7 ").concat(state.timerEnabled ? '30 seconds per question' : 'question timer OFF', " \u00B7 ").concat((data.exam_mode || 'practice').toUpperCase(), " MODE");
        renderQuestionNav();
        renderCurrentQuestion();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function renderQuestionNav() {
        $('edu-question-numbers').innerHTML = state.questions.map(function (q, index) {
            var answered = !!String(q.answer || '').trim();
            var flagged = state.flaggedQuestions.has(q.id);
            return "<button type=\"button\" class=\"".concat(index === state.currentIndex ? 'is-current ' : '').concat(answered ? 'is-answered ' : 'is-unanswered ').concat(flagged ? 'is-flagged' : '', "\" data-question-index=\"").concat(index, "\" aria-label=\"Question ").concat(index + 1).concat(answered ? ', answered' : ', unanswered').concat(flagged ? ', marked for review' : '', "\" title=\"Question ").concat(index + 1).concat(flagged ? ' · Marked for review' : '', "\">").concat(index + 1).concat(flagged ? '<i aria-hidden="true">⚑</i>' : '', "</button>");
        }).join('');
        $('edu-question-numbers').querySelectorAll('button').forEach(function (button) { return button.addEventListener('click', function () { return goToQuestion(Number(button.dataset.questionIndex)); }); });
    }
    function renderCurrentQuestion() {
        var q = state.questions[state.currentIndex];
        if (!q)
            return;
        $('edu-question-position').textContent = "Question ".concat(state.currentIndex + 1, " of ").concat(state.questions.length);
        $('edu-question-mark').textContent = "".concat(Number(q.marks).toLocaleString(), " ").concat(Number(q.marks) === 1 ? 'mark' : 'marks');
        var flagButton = $('edu-flag-question');
        if (flagButton) {
            var flagged = state.flaggedQuestions.has(q.id);
            flagButton.textContent = flagged ? '⚑ Marked for review' : '⚐ Mark for review';
            flagButton.setAttribute('aria-pressed', flagged ? 'true' : 'false');
            flagButton.classList.toggle('is-flagged', flagged);
        }
        var position = Math.round(((state.currentIndex + 1) / state.questions.length) * 100);
        $('edu-progress-bar').style.width = "".concat(position, "%");
        var typeLabel = q.question_type === 'mcq' ? 'MULTIPLE CHOICE' : 'FILL IN THE GAP';
        var answers = '';
        if (q.question_type === 'mcq') {
            var options = Array.isArray(q.options) ? q.options : [];
            answers = options.map(function (option, index) {
                var key = typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index));
                var text = typeof option === 'string' ? option : option.text;
                return "<label class=\"edu-answer-option\"><input type=\"radio\" name=\"edu-answer-".concat(FX.esc(q.id), "\" value=\"").concat(FX.esc(key), "\" ").concat(q.answer === key ? 'checked' : '', "><span><b>").concat(FX.esc(key), ".</b> ").concat(FX.esc(text || ''), "</span></label>");
            }).join('');
        }
        else {
            answers = "<input class=\"edu-input edu-fill-input\" id=\"edu-fill-answer\" type=\"text\" maxlength=\"1000\" autocomplete=\"off\" placeholder=\"Type your answer here\" value=\"".concat(FX.esc(q.answer || ''), "\">");
        }
        $('edu-question-card').innerHTML = "<span class=\"edu-question-subject\">".concat(FX.esc(subjectName(q.subject_code)), " \u00B7 ").concat(typeLabel, "</span><h3>").concat(FX.esc(q.question), "</h3><div class=\"edu-answer-list\">").concat(answers, "</div>");
        if (q.question_type === 'mcq') {
            $('edu-question-card').querySelectorAll('input[type="radio"]').forEach(function (input) { return input.addEventListener('change', function () { return setAnswer(q.id, input.value); }); });
        }
        else {
            var input_1 = $('edu-fill-answer');
            var timer_1;
            input_1.addEventListener('input', function () { clearTimeout(timer_1); q.answer = input_1.value; updateAnsweredState(); timer_1 = setTimeout(function () { return saveAnswer(q.id, input_1.value); }, 450); });
            input_1.addEventListener('blur', function () { return saveAnswer(q.id, input_1.value); });
        }
        $('edu-question-prev').disabled = state.currentIndex === 0;
        $('edu-question-next').textContent = state.currentIndex === state.questions.length - 1 ? 'Last question' : 'Next →';
        $('edu-question-next').disabled = state.currentIndex === state.questions.length - 1;
        updateAnsweredState();
        startQuestionTimer();
    }
    function updateAnsweredState() {
        var answered = state.questions.filter(function (q) { return String(q.answer || '').trim(); }).length;
        $('edu-answered-count').textContent = "".concat(answered, " of ").concat(state.questions.length, " answered");
        $('edu-question-numbers').querySelectorAll('button').forEach(function (button, index) {
            var question = state.questions[index];
            var answered = !!String((question === null || question === void 0 ? void 0 : question.answer) || '').trim();
            var flagged = !!question && state.flaggedQuestions.has(question.id);
            button.classList.toggle('is-current', index === state.currentIndex);
            button.classList.toggle('is-answered', answered);
            button.classList.toggle('is-unanswered', !answered);
            button.classList.toggle('is-flagged', flagged);
            button.setAttribute('aria-label', "Question ".concat(index + 1).concat(answered ? ', answered' : ', unanswered').concat(flagged ? ', marked for review' : ''));
            var marker = button.querySelector('i');
            if (flagged && !marker)
                button.insertAdjacentHTML('beforeend', '<i aria-hidden="true">⚑</i>');
            if (!flagged && marker)
                marker.remove();
        });
    }
    function toggleCurrentQuestionFlag() {
        var _a;
        var question = state.questions[state.currentIndex];
        if (!question || !((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id))
            return;
        if (state.flaggedQuestions.has(question.id))
            state.flaggedQuestions.delete(question.id);
        else
            state.flaggedQuestions.add(question.id);
        try {
            sessionStorage.setItem("edu-afrika-flagged-".concat(state.attempt.attempt_id), JSON.stringify(__spreadArray([], __read(state.flaggedQuestions), false)));
        }
        catch (_) { }
        var button = $('edu-flag-question');
        var flagged = state.flaggedQuestions.has(question.id);
        if (button) {
            button.textContent = flagged ? '⚑ Marked for review' : '⚐ Mark for review';
            button.setAttribute('aria-pressed', flagged ? 'true' : 'false');
            button.classList.toggle('is-flagged', flagged);
        }
        updateAnsweredState();
    }
    function setAnswer(questionId, answer) {
        var q = state.questions.find(function (x) { return x.id === questionId; });
        if (!q)
            return;
        q.answer = answer;
        updateAnsweredState();
        saveAnswer(questionId, answer);
    }
    function saveAnswer(questionId_1, answer_1) {
        return __awaiter(this, arguments, void 0, function (questionId, answer, silent) {
            var error_19;
            if (silent === void 0) { silent = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.sessionToken || !questionId)
                            return [2 /*return*/];
                        if (!silent)
                            $('edu-save-state').textContent = 'Saving answer…';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_save_answer', { p_password: state.sessionToken, p_attempt_item_id: questionId, p_answer: answer })];
                    case 2:
                        _a.sent();
                        if (!silent) {
                            $('edu-save-state').textContent = 'Answers are being saved automatically.';
                            $('edu-save-state').classList.add('edu-save-note');
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        error_19 = _a.sent();
                        if (!silent) {
                            $('edu-save-state').textContent = errText(error_19);
                            $('edu-save-state').classList.remove('edu-save-note');
                        }
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function goToQuestion(index) {
        var _a;
        if (index < 0 || index >= state.questions.length)
            return;
        state.currentIndex = index;
        try {
            if ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id)
                localStorage.setItem("edu-afrika-current-".concat(state.attempt.attempt_id), String(index));
        }
        catch (_) { }
        renderQuestionNav();
        renderCurrentQuestion();
    }
    function questionTimerKey() {
        var question = state.questions[state.currentIndex];
        return state.attempt && question ? "edu-afrika-timer-".concat(state.attempt.attempt_id, "-").concat(question.id) : '';
    }
    function startQuestionTimer() {
        return __awaiter(this, void 0, void 0, function () {
            var label, value, timerBox, question, version, timing, error_20, expiresAtServer, serverNow, expiry, tick;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        clearInterval(state.timer);
                        label = $('edu-timer-label');
                        value = $('edu-timer-value');
                        timerBox = value === null || value === void 0 ? void 0 : value.parentElement;
                        question = state.questions[state.currentIndex];
                        version = ++state.timerVersion;
                        if (!state.timerEnabled) {
                            label.textContent = 'QUESTION TIMER · OFF';
                            value.textContent = 'OFF';
                            timerBox === null || timerBox === void 0 ? void 0 : timerBox.classList.remove('is-low');
                            return [2 /*return*/];
                        }
                        if (!question || !((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id))
                            return [2 /*return*/];
                        label.textContent = 'QUESTION TIMER · SYNCING';
                        value.textContent = '··';
                        timerBox === null || timerBox === void 0 ? void 0 : timerBox.classList.remove('is-low');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_open_question', { p_password: state.sessionToken, p_attempt_item_id: question.id })];
                    case 2:
                        timing = _c.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_20 = _c.sent();
                        if (version !== state.timerVersion)
                            return [2 /*return*/];
                        label.textContent = 'TIMER SYNC ERROR';
                        value.textContent = '—';
                        $('edu-save-state').textContent = "Timer could not be verified: ".concat(errText(error_20), ". Reopen the question or resume the exam.");
                        $('edu-save-state').classList.remove('edu-save-note');
                        return [2 /*return*/];
                    case 4:
                        if (version !== state.timerVersion || ((_b = state.questions[state.currentIndex]) === null || _b === void 0 ? void 0 : _b.id) !== question.id)
                            return [2 /*return*/];
                        if (!(timing === null || timing === void 0 ? void 0 : timing.timer_enabled) || !(timing === null || timing === void 0 ? void 0 : timing.expires_at)) {
                            label.textContent = 'QUESTION TIMER · OFF';
                            value.textContent = 'OFF';
                            return [2 /*return*/];
                        }
                        expiresAtServer = Date.parse(timing.expires_at);
                        serverNow = Date.parse(timing.server_now || new Date().toISOString());
                        if (!Number.isFinite(expiresAtServer) || !Number.isFinite(serverNow)) {
                            label.textContent = 'TIMER SYNC ERROR';
                            value.textContent = '—';
                            return [2 /*return*/];
                        }
                        expiry = Date.now() + Math.max(0, expiresAtServer - serverNow);
                        label.textContent = "QUESTION TIMER \u00B7 ".concat(Number(timing.seconds || 30), " SEC");
                        tick = function () { return __awaiter(_this, void 0, void 0, function () {
                            var seconds;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        if (version !== state.timerVersion || ((_a = state.questions[state.currentIndex]) === null || _a === void 0 ? void 0 : _a.id) !== question.id) {
                                            clearInterval(state.timer);
                                            return [2 /*return*/];
                                        }
                                        seconds = Math.max(0, Math.ceil((expiry - Date.now()) / 1000));
                                        value.textContent = "00:".concat(String(seconds).padStart(2, '0'));
                                        timerBox === null || timerBox === void 0 ? void 0 : timerBox.classList.toggle('is-low', seconds <= 10);
                                        if (!(seconds <= 0)) return [3 /*break*/, 7];
                                        clearInterval(state.timer);
                                        if (state.autoAdvancing)
                                            return [2 /*return*/];
                                        state.autoAdvancing = true;
                                        _b.label = 1;
                                    case 1:
                                        _b.trys.push([1, , 6, 7]);
                                        // The server deadline is authoritative. A save after expiry is rejected;
                                        // answers previously saved before the deadline remain in the attempt.
                                        return [4 /*yield*/, saveAnswer(question.id, String(question.answer || ''), true)];
                                    case 2:
                                        // The server deadline is authoritative. A save after expiry is rejected;
                                        // answers previously saved before the deadline remain in the attempt.
                                        _b.sent();
                                        if (!(state.currentIndex < state.questions.length - 1)) return [3 /*break*/, 3];
                                        toast("Time elapsed. Moving to question ".concat(state.currentIndex + 2, "."));
                                        state.currentIndex += 1;
                                        try {
                                            localStorage.setItem("edu-afrika-current-".concat(state.attempt.attempt_id), String(state.currentIndex));
                                        }
                                        catch (_) { }
                                        renderQuestionNav();
                                        renderCurrentQuestion();
                                        return [3 /*break*/, 5];
                                    case 3:
                                        toast('The final question time has elapsed. Submitting your examination.');
                                        return [4 /*yield*/, submitExam(true)];
                                    case 4:
                                        _b.sent();
                                        _b.label = 5;
                                    case 5: return [3 /*break*/, 7];
                                    case 6:
                                        state.autoAdvancing = false;
                                        return [7 /*endfinally*/];
                                    case 7: return [2 /*return*/];
                                }
                            });
                        }); };
                        tick();
                        state.timer = setInterval(tick, 250);
                        return [2 /*return*/];
                }
            });
        });
    }
    function clearAttemptTimerKeys(attemptId) {
        if (!attemptId)
            return;
        try {
            var prefix = "edu-afrika-timer-".concat(attemptId, "-");
            for (var i = localStorage.length - 1; i >= 0; i--) {
                var key = localStorage.key(i);
                if (key && (key.startsWith(prefix) || key === "edu-afrika-current-".concat(attemptId)))
                    localStorage.removeItem(key);
            }
        }
        catch (_) { }
    }
    function resumeExam() {
        return __awaiter(this, void 0, void 0, function () {
            var data, error_21;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.pendingAttempt)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_get_active_attempt', { p_password: state.sessionToken })];
                    case 2:
                        data = _a.sent();
                        if (!(data === null || data === void 0 ? void 0 : data.active)) {
                            $('edu-resume-banner').hidden = true;
                            toast('There is no unfinished exam to resume.');
                            return [2 /*return*/];
                        }
                        openDedicatedExamPage(data.attempt_id);
                        return [3 /*break*/, 4];
                    case 3:
                        error_21 = _a.sent();
                        message(errText(error_21));
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function submitExam() {
        return __awaiter(this, arguments, void 0, function (auto) {
            var unanswered, flagged, submitMessage, _a, button, completedAttemptId, answers, data, error_22;
            var _b;
            if (auto === void 0) { auto = false; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!((_b = state.attempt) === null || _b === void 0 ? void 0 : _b.attempt_id) || state.submitting)
                            return [2 /*return*/];
                        unanswered = state.questions.filter(function (q) { return !String(q.answer || '').trim(); }).length;
                        flagged = state.flaggedQuestions.size;
                        submitMessage = "Submit this examination now?\n\n".concat(unanswered, " unanswered question(s)").concat(flagged ? "\n".concat(flagged, " question(s) marked for review") : '', ". You will not be able to change your answers after submission.");
                        _a = !auto;
                        if (!_a) return [3 /*break*/, 2];
                        return [4 /*yield*/, window.FrnxupPrompts.confirm(submitMessage)];
                    case 1:
                        _a = !(_c.sent());
                        _c.label = 2;
                    case 2:
                        if (_a)
                            return [2 /*return*/];
                        state.submitting = true;
                        button = $('edu-submit-exam');
                        if (button)
                            setBusy(button, true, 'Submitting…');
                        clearInterval(state.timer);
                        completedAttemptId = state.attempt.attempt_id;
                        answers = Object.fromEntries(state.questions.map(function (q) { return [q.id, String(q.answer || '')]; }));
                        _c.label = 3;
                    case 3:
                        _c.trys.push([3, 8, 9, 10]);
                        return [4 /*yield*/, rpc('edu_submit_exam', { p_password: state.sessionToken, p_attempt_id: state.attempt.attempt_id, p_answers: answers })];
                    case 4:
                        data = _c.sent();
                        clearAttemptTimerKeys(completedAttemptId);
                        showResult(data);
                        return [4 /*yield*/, loadHistory()];
                    case 5:
                        _c.sent();
                        return [4 /*yield*/, loadStudentAnalytics()];
                    case 6:
                        _c.sent();
                        return [4 /*yield*/, loadRewardSummary()];
                    case 7:
                        _c.sent();
                        return [3 /*break*/, 10];
                    case 8:
                        error_22 = _c.sent();
                        message(errText(error_22));
                        clearInterval(state.timer);
                        if (auto && button)
                            button.disabled = false;
                        return [3 /*break*/, 10];
                    case 9:
                        state.submitting = false;
                        if (button)
                            setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function showResult(data) {
        var _a, _b, _c;
        var completedAttemptId = ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id) || (data === null || data === void 0 ? void 0 : data.attempt_id) || '';
        state.lastResult = data;
        state.lastExamCode = ((_b = state.attempt) === null || _b === void 0 ? void 0 : _b.exam_code) || state.lastExamCode;
        state.lastSubjectCodes = ((_c = state.attempt) === null || _c === void 0 ? void 0 : _c.subject_codes) || [];
        $('edu-share-feedback').textContent = '';
        $('edu-workspace').hidden = true;
        $('edu-exam-view').hidden = true;
        $('edu-result-view').hidden = false;
        document.body.classList.remove('edu-exam-active');
        $('edu-result-percent').textContent = "".concat(Number(data.percentage || 0).toFixed(1).replace(/\.0$/, ''), "%");
        $('edu-score-circle').style.setProperty('--score', "".concat(Math.max(0, Math.min(100, Number(data.percentage || 0))), "%"));
        $('edu-result-earned').textContent = Number(data.earned_marks || 0).toFixed(2).replace(/\.00$/, '');
        $('edu-result-total').textContent = Number(data.total_marks || 0).toFixed(2).replace(/\.00$/, '');
        $('edu-result-status').textContent = data.status === 'time_up' ? 'Time up' : 'Submitted';
        $('edu-result-title').textContent = 'Well done. Your result is ready.';
        var review = Array.isArray(data.review) ? data.review : [];
        $('edu-review-list').innerHTML = review.map(function (item, index) { return "<article class=\"edu-review-item\"><h4>".concat(index + 1, ". ").concat(FX.esc(item.question), "</h4><p class=\"").concat(item.is_correct ? 'is-correct' : 'is-wrong', "\">").concat(item.is_correct ? '✓ Correct' : '✕ Not correct', " \u00B7 ").concat(Number(item.marks_awarded || 0), " / ").concat(Number(item.marks || 0), " marks</p><p><b>Your answer:</b> ").concat(FX.esc(item.your_answer || 'No answer'), "</p><p><b>Correct answer:</b> ").concat(FX.esc(item.correct_answer || ''), "</p>").concat(item.explanation ? "<p><b>Explanation:</b> ".concat(FX.esc(item.explanation), "</p>") : '').concat(item.id ? "<details class=\"edu-report-question\"><summary>Report a problem with this question</summary><select data-report-reason=\"".concat(FX.esc(item.id), "\" class=\"edu-input\"><option value=\"wrong_answer\">Answer may be incorrect</option><option value=\"ambiguous\">Question is ambiguous</option><option value=\"typo\">Typographical error</option><option value=\"out_of_syllabus\">Outside the syllabus</option><option value=\"duplicate\">Duplicate question</option><option value=\"other\">Other issue</option></select><textarea data-report-details=\"").concat(FX.esc(item.id), "\" class=\"edu-input\" rows=\"2\" placeholder=\"Describe the issue (optional)\"></textarea><button type=\"button\" class=\"edu-button edu-button-quiet\" data-report-submit=\"").concat(FX.esc(item.id), "\">Send report</button></details>") : '', "</article>"); }).join('') || '<p class="edu-muted">No answer review is available for this attempt.</p>';
        try {
            if (completedAttemptId)
                sessionStorage.removeItem("edu-afrika-flagged-".concat(completedAttemptId));
        }
        catch (_) { }
        state.flaggedQuestions = new Set();
        state.attempt = null;
        state.questions = [];
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function reportQuestion(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, itemId, reason, details, error_23;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        button = event.target.closest('[data-report-submit]');
                        if (!button)
                            return [2 /*return*/];
                        itemId = button.dataset.reportSubmit;
                        reason = ((_a = document.querySelector("[data-report-reason=\"".concat(CSS.escape(itemId), "\"]"))) === null || _a === void 0 ? void 0 : _a.value) || 'other';
                        details = ((_b = document.querySelector("[data-report-details=\"".concat(CSS.escape(itemId), "\"]"))) === null || _b === void 0 ? void 0 : _b.value) || '';
                        setBusy(button, true, 'Sending…');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_report_question', { p_password: state.sessionToken, p_attempt_item_id: itemId, p_reason: reason, p_details: details })];
                    case 2:
                        _c.sent();
                        button.textContent = 'Report sent';
                        button.disabled = true;
                        toast('Thank you. The question has been sent to the EDU-AFRIKA review team.');
                        return [3 /*break*/, 4];
                    case 3:
                        error_23 = _c.sent();
                        toast(errText(error_23));
                        setBusy(button, false);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function scoreShareText() {
        var _a;
        var percentage = $('edu-result-percent').textContent;
        var exam = ((_a = state.lastResult) === null || _a === void 0 ? void 0 : _a.exam_code) ? examName(state.lastResult.exam_code) : examName(state.lastExamCode);
        var subjects = (state.lastSubjectCodes || []).map(subjectName).join(', ');
        return "I scored ".concat(percentage, " in my ").concat(exam, " practice test on EDU-AFRIKA by Frnxup").concat(subjects ? " (".concat(subjects, ")") : '', ". Keep practising and keep improving!\nhttps://frnxup.com/Edu-Afrika/index.html");
    }
    function shareScoreWithFriends() {
        return __awaiter(this, void 0, void 0, function () {
            var button, body, error, error_24;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('edu-share-friends');
                        if (!state.lastResult) {
                            toast('There is no completed score to share.');
                            return [2 /*return*/];
                        }
                        setBusy(button, true, 'Sharing…');
                        $('edu-share-feedback').textContent = '';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        body = "\uD83C\uDF93 EDU-AFRIKA PRACTICE RESULT\n".concat(state.name, " scored ").concat($('edu-result-percent').textContent, " in ").concat(examName(state.lastExamCode), ".\nMarks: ").concat($('edu-result-earned').textContent, " / ").concat($('edu-result-total').textContent, ".\nPractise with EDU-AFRIKA on Frnxup: https://frnxup.com/Edu-Afrika/index.html");
                        return [4 /*yield*/, FX.client.from('posts').insert({ user_id: state.user.id, body: body, visibility: 'friends', status: 'published' })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        $('edu-share-feedback').textContent = 'Your score has been shared with your Frnxup friends.';
                        toast('Score shared with your Frnxup friends.');
                        return [3 /*break*/, 5];
                    case 3:
                        error_24 = _a.sent();
                        $('edu-share-feedback').textContent = "Could not post to your friends: ".concat(errText(error_24), ". You can use Share score\u2026 instead.");
                        return [3 /*break*/, 5];
                    case 4:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function shareScoreExternally() {
        return __awaiter(this, void 0, void 0, function () {
            var text, error_25;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!state.lastResult) {
                            toast('There is no completed score to share.');
                            return [2 /*return*/];
                        }
                        text = scoreShareText();
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 8, , 9]);
                        if (!navigator.share) return [3 /*break*/, 3];
                        return [4 /*yield*/, navigator.share({ title: 'My EDU-AFRIKA practice score', text: text, url: 'https://frnxup.com/Edu-Afrika/index.html' })];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 7];
                    case 3:
                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 5];
                        return [4 /*yield*/, navigator.clipboard.writeText(text)];
                    case 4:
                        _b.sent();
                        toast('Score copied. You can now share it.');
                        return [3 /*break*/, 7];
                    case 5: return [4 /*yield*/, window.FrnxupPrompts.prompt('Copy your score message:', text)];
                    case 6:
                        _b.sent();
                        _b.label = 7;
                    case 7: return [3 /*break*/, 9];
                    case 8:
                        error_25 = _b.sent();
                        if ((error_25 === null || error_25 === void 0 ? void 0 : error_25.name) !== 'AbortError')
                            toast('Sharing could not be opened on this device.');
                        return [3 /*break*/, 9];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function resetFromWorkspace() {
        return __awaiter(this, void 0, void 0, function () {
            var button, data, error_26;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, window.FrnxupPrompts.confirm('Generate a new EDU-AFRIKA password? Your current password will stop working immediately.')];
                    case 1:
                        if (!(_a.sent()))
                            return [2 /*return*/];
                        button = $('edu-reset-password');
                        setBusy(button, true, 'Generating…');
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_recover_password')];
                    case 3:
                        data = _a.sent();
                        displayIssuedPassword(data === null || data === void 0 ? void 0 : data.password);
                        return [3 /*break*/, 6];
                    case 4:
                        error_26 = _a.sent();
                        toast(errText(error_26));
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function copyIssuedPassword() {
        return __awaiter(this, void 0, void 0, function () {
            var password, _2, temporary, copied;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        password = $('edu-issued-password-value').textContent;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, navigator.clipboard.writeText(password)];
                    case 2:
                        _a.sent();
                        $('edu-copy-password').textContent = 'Copied';
                        toast('Password copied. Save it somewhere private.');
                        return [3 /*break*/, 4];
                    case 3:
                        _2 = _a.sent();
                        temporary = document.createElement('textarea');
                        temporary.value = password;
                        temporary.style.position = 'fixed';
                        temporary.style.opacity = '0';
                        document.body.appendChild(temporary);
                        temporary.select();
                        copied = document.execCommand('copy');
                        temporary.remove();
                        $('edu-copy-password').textContent = copied ? 'Copied' : 'Select & copy';
                        toast(copied ? 'Password copied.' : 'Select the password and copy it manually.');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () {
        var _a, _b, _c, _d;
        $('edu-question-timer-toggle').checked = localStorage.getItem('edu-afrika-question-timer') !== 'off';
        $('edu-repeat-answered-toggle').checked = localStorage.getItem('edu-afrika-repeat-answered-first') === 'on';
        $('edu-create-account').addEventListener('click', createAccount);
        (_a = $('edu-show-login')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { return showAuthPanel('login', 'Enter your existing EDU-AFRIKA password. Forgot password is available below.'); });
        (_b = $('edu-show-create')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { return showAuthPanel('create', 'Create an account only if this Frnxup profile has never registered for EDU-AFRIKA.'); });
        (_c = $('edu-reload-exams')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
            var button, error_27;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('edu-reload-exams');
                        setBusy(button, true, 'Reloading…');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, loadCatalog()];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 3:
                        error_27 = _a.sent();
                        showCatalogFailure(error_27);
                        return [3 /*break*/, 5];
                    case 4:
                        setBusy(button, false);
                        if (state.examTypes.length)
                            button.hidden = true;
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        }); });
        $('edu-login-button').addEventListener('click', login);
        $('edu-login-password').addEventListener('keydown', function (event) { if (event.key === 'Enter')
            login(); });
        $('edu-recover-button').addEventListener('click', recoverPassword);
        $('edu-toggle-password').addEventListener('click', function () { var input = $('edu-login-password'); var showPassword = input.type === 'password'; input.type = showPassword ? 'text' : 'password'; $('edu-toggle-password').textContent = showPassword ? 'Hide' : 'Show'; });
        $('edu-password-saved').addEventListener('change', function () { $('edu-continue-issued').disabled = !$('edu-password-saved').checked; });
        $('edu-copy-password').addEventListener('click', copyIssuedPassword);
        $('edu-continue-issued').addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
            var button, error_28;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!$('edu-password-saved').checked)
                            return [2 /*return*/];
                        if (!state.pendingPassword) {
                            show('edu-login-panel');
                            message('For your security, sign in with your EDU-AFRIKA password to continue.');
                            return [2 /*return*/];
                        }
                        button = $('edu-continue-issued');
                        setBusy(button, true, 'Opening your workspace…');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, activateEduSession(state.pendingPassword)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, unlockWorkspace()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_28 = _a.sent();
                        message(errText(error_28));
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        }); });
        $('edu-exam-type').addEventListener('change', function (event) { loadSubjects(event.target.value); updateExamPageLink(); state.topicKey = ''; loadRevisionTopics(); });
        $('edu-programme-select').addEventListener('change', function () { state.topicKey = ''; state.topics = []; renderProgrammeSubjects(); });
        $('edu-open-exam-page').addEventListener('click', function () {
            var code = $('edu-open-exam-page').dataset.examCode;
            if (code)
                location.assign("/Edu-Afrika/exams/".concat(examSlug(code), ".html"));
        });
        $('edu-question-timer-toggle').addEventListener('change', function (event) { return localStorage.setItem('edu-afrika-question-timer', event.target.checked ? 'on' : 'off'); });
        $('edu-repeat-answered-toggle').addEventListener('change', function (event) { return localStorage.setItem('edu-afrika-repeat-answered-first', event.target.checked ? 'on' : 'off'); });
        $('edu-share-friends').addEventListener('click', shareScoreWithFriends);
        $('edu-share-externally').addEventListener('click', shareScoreExternally);
        $('edu-study-path').addEventListener('change', applyStudyPath);
        $('edu-review-list').addEventListener('click', reportQuestion);
        $('edu-subject-list').addEventListener('change', updateSelection);
        $('edu-type-mcq').addEventListener('change', updateSelection);
        $('edu-type-gap').addEventListener('change', updateSelection);
        $('edu-question-count').addEventListener('change', updateSelection);
        $('edu-exam-mode').addEventListener('change', function () { if ($('edu-revision-topic-wrap'))
            $('edu-revision-topic-wrap').hidden = $('edu-exam-mode').value !== 'revision'; if ($('edu-revision-topic'))
            $('edu-revision-topic').value = ''; state.topicKey = ''; state.topics = []; loadRevisionTopics(); updateSelection(); });
        $('edu-revision-topic').addEventListener('change', updateSelection);
        $('edu-start-button').addEventListener('click', startExam);
        window.addEventListener('storage', function (event) {
            if (event.key === EDU_SESSION_KEY && !event.newValue) {
                state.sessionToken = '';
                updateSelection();
            }
        });
        $('edu-resume-button').addEventListener('click', resumeExam);
        $('edu-reset-password').addEventListener('click', resetFromWorkspace);
        $('edu-question-prev').addEventListener('click', function () { return goToQuestion(state.currentIndex - 1); });
        $('edu-question-next').addEventListener('click', function () { return goToQuestion(state.currentIndex + 1); });
        $('edu-submit-exam').addEventListener('click', function () { return submitExam(false); });
        $('edu-back-workspace').addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    document.body.classList.remove('edu-exam-active');
                    show('edu-workspace');
                    return [4 /*yield*/, loadHistory()];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, checkActiveAttempt()];
                case 2:
                    _a.sent();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return [2 /*return*/];
            }
        }); }); });
        (_d = $('edu-flag-question')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', toggleCurrentQuestionFlag);
        init().catch(function (error) { show('edu-login-panel'); message(errText(error)); });
    });
})();
