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
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var EDU_SESSION_KEY = 'frnxup_edu_student_session_v2';
    var EDU_SESSION_LEGACY_KEY = 'frnxup_edu_student_session_v1';
    var state = {
        user: null, password: '', displayName: 'Student', examTypes: [], activeExam: null, competitionMode: 'scheduled',
        subjects: [], programmes: [], challenge: null, challengeCode: '', currentIndex: 0,
        directory: [], directoryHasMore: false, directoryQuery: '', selectedOpponent: null, invitations: [], modalInviteId: null, modalMode: '', popupSeen: new Set(),
        profile: null, matchProfiles: null, pendingCreation: null, currentTurnAnswer: '', currentTurnQuestionId: null,
        musicEnabled: true, musicUserDisabled: false, musicContext: null, musicMaster: null, musicTimer: null, musicStep: 0, musicBlocked: false,
        voiceEnabled: true, voiceQueue: [], voiceSpeaking: false, voiceUnlocked: false, lastAnnouncedTurnKey: '', lastFeedbackAnnouncedKey: '', completedVoiceChallengeId: '', lastSpokenQuestionKey: '', lastAutoOpenedChallengeId: '',
        realtimeChannel: null, realtimeChallengeId: null, realtimeReady: false, realtimeRefreshPending: false,
        timer: null, poller: null, polling: false, lastIdlePollAt: 0, directorySearchTimer: null, deadlineChecking: false, turnDeadlineChecking: false, saveTimers: new Map(), pendingSaves: new Map(), saveErrors: new Set(), serverOffsetMs: 0, busy: false
    };
    var escapeHtml = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? FX.esc(String(value !== null && value !== void 0 ? value : '')) : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var showGlobal = function (text, kind) {
        if (kind === void 0) { kind = 'error'; }
        var box = $('eca-global-message');
        box.textContent = text || '';
        box.hidden = !text;
        box.dataset.kind = kind;
    };
    var feedback = function (id, text, kind) {
        if (kind === void 0) { kind = ''; }
        var box = $(id);
        if (!box)
            return;
        box.textContent = text || '';
        box.dataset.kind = kind;
    };
    var setBusy = function (id, busy, label) {
        if (label === void 0) { label = 'Please wait…'; }
        var button = $(id);
        if (!button)
            return;
        if (busy) {
            button.dataset.oldText = button.textContent;
            button.textContent = label;
            button.disabled = true;
        }
        else {
            button.textContent = button.dataset.oldText || button.textContent;
            button.disabled = false;
            delete button.dataset.oldText;
        }
    };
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
    function displayError(error) { return (error === null || error === void 0 ? void 0 : error.message) || 'The request could not be completed. Please try again.'; }
    function subjectName(code) { var _a; return ((_a = state.subjects.find(function (x) { return x.code === code; })) === null || _a === void 0 ? void 0 : _a.name) || code || 'Subject'; }
    function selectedProgramme() { var _a; var id = ((_a = $('eca-programme')) === null || _a === void 0 ? void 0 : _a.value) || ''; return state.programmes.find(function (p) { return p.id === id; }) || null; }
    function selectedSubjects() { return __spreadArray([], __read($('eca-subjects').querySelectorAll('input[type="checkbox"]:checked')), false).map(function (input) { return input.value; }); }
    function readStudentSession() {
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
            return sessionStorage.getItem(EDU_SESSION_LEGACY_KEY) || localStorage.getItem(EDU_SESSION_LEGACY_KEY) || '';
        }
        catch (_) {
            return '';
        }
    }
    function writeStudentSession(token) {
        var saved = false;
        try {
            sessionStorage.setItem(EDU_SESSION_KEY, token);
            saved = true;
        }
        catch (_) { }
        try {
            localStorage.setItem(EDU_SESSION_KEY, token);
            saved = true;
        }
        catch (_) { }
        if (!saved)
            throw new Error('This browser could not keep your secure EDU-AFRIKA session. Enable site storage and try again.');
        try {
            sessionStorage.removeItem(EDU_SESSION_LEGACY_KEY);
            localStorage.removeItem(EDU_SESSION_LEGACY_KEY);
        }
        catch (_) { }
    }
    function clearStudentSession() {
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
    function restoreStudentSession() {
        return __awaiter(this, void 0, void 0, function () {
            var token, validation;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        token = readStudentSession();
                        if (!token)
                            return [2 /*return*/, false];
                        return [4 /*yield*/, rpc('edu_student_session_validate', { p_session_token: token })];
                    case 1:
                        validation = _a.sent();
                        if (!(validation === null || validation === void 0 ? void 0 : validation.valid)) {
                            clearStudentSession();
                            return [2 /*return*/, false];
                        }
                        state.password = token;
                        writeStudentSession(token);
                        return [2 /*return*/, true];
                }
            });
        });
    }
    function openArena() {
        return __awaiter(this, void 0, void 0, function () {
            var saved, voice;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        try {
                            saved = localStorage.getItem('frnxup_edu_competition_music');
                            if (saved === 'off') {
                                state.musicEnabled = false;
                                state.musicUserDisabled = true;
                            }
                            else if (saved === 'on') {
                                state.musicEnabled = true;
                                state.musicUserDisabled = false;
                            }
                            voice = localStorage.getItem('frnxup_edu_competition_voice');
                            if (voice === 'off')
                                state.voiceEnabled = false;
                            else if (voice === 'on')
                                state.voiceEnabled = true;
                        }
                        catch (_) { }
                        $('eca-auth-panel').hidden = true;
                        $('eca-app').hidden = false;
                        initialiseScheduleInput();
                        return [4 /*yield*/, Promise.all([loadExams(), loadDirectory('')])];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, refreshScheduledStart()];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, Promise.all([loadInvitations(false), loadCurrent(false), loadLeaderboard(), loadStats(), loadChallengeHistory()])];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, handleIncomingCodeLink()];
                    case 4:
                        _a.sent();
                        startPolling();
                        return [2 /*return*/];
                }
            });
        });
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, _1, refreshed, _2, verified, _3, _4, _5, profile, portal, error_1, error_2;
            var _b, _c, _d, _e, _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        if (!(FX === null || FX === void 0 ? void 0 : FX.configured) || !(FX === null || FX === void 0 ? void 0 : FX.client)) {
                            showGlobal('Frnxup is not connected to Supabase. Check js/config.js and reload this page.');
                            return [2 /*return*/];
                        }
                        _g.label = 1;
                    case 1:
                        _g.trys.push([1, 30, , 31]);
                        _a = state;
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        _a.user = _g.sent();
                        if (!!state.user) return [3 /*break*/, 15];
                        // On slower mobile devices auth hydration or token refresh can finish
                        // after this page's DOM is ready. Retry the session, then refresh with
                        // the stored refresh token before treating the member as signed out.
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 900); })];
                    case 3:
                        // On slower mobile devices auth hydration or token refresh can finish
                        // after this page's DOM is ready. Retry the session, then refresh with
                        // the stored refresh token before treating the member as signed out.
                        _g.sent();
                        _g.label = 4;
                    case 4:
                        _g.trys.push([4, 6, , 7]);
                        return [4 /*yield*/, FX.client.auth.getSession()];
                    case 5:
                        data = (_g.sent()).data;
                        state.user = ((_b = data === null || data === void 0 ? void 0 : data.session) === null || _b === void 0 ? void 0 : _b.user) || null;
                        return [3 /*break*/, 7];
                    case 6:
                        _1 = _g.sent();
                        return [3 /*break*/, 7];
                    case 7:
                        if (!!state.user) return [3 /*break*/, 11];
                        _g.label = 8;
                    case 8:
                        _g.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, FX.client.auth.refreshSession()];
                    case 9:
                        refreshed = _g.sent();
                        state.user = ((_d = (_c = refreshed === null || refreshed === void 0 ? void 0 : refreshed.data) === null || _c === void 0 ? void 0 : _c.session) === null || _d === void 0 ? void 0 : _d.user) || null;
                        return [3 /*break*/, 11];
                    case 10:
                        _2 = _g.sent();
                        return [3 /*break*/, 11];
                    case 11:
                        if (!!state.user) return [3 /*break*/, 15];
                        _g.label = 12;
                    case 12:
                        _g.trys.push([12, 14, , 15]);
                        return [4 /*yield*/, FX.client.auth.getUser()];
                    case 13:
                        verified = _g.sent();
                        state.user = ((_e = verified === null || verified === void 0 ? void 0 : verified.data) === null || _e === void 0 ? void 0 : _e.user) || null;
                        return [3 /*break*/, 15];
                    case 14:
                        _3 = _g.sent();
                        return [3 /*break*/, 15];
                    case 15:
                        if (state.user) {
                            // Keep the shared Frnxup auth helper in sync when this retry restores
                            // a session that its first fast-read did not see.
                            FX.user = state.user;
                            FX.sessionPresent = true;
                            FX._fastSessionReady = true;
                        }
                        if (!state.user) {
                            showGlobal('Your Frnxup sign-in could not be restored in this tab. Open Frnxup, confirm that you are signed in, then reopen the competition link. Your EDU-AFRIKA account has not been changed.');
                            return [2 /*return*/];
                        }
                        _g.label = 16;
                    case 16:
                        _g.trys.push([16, 18, , 19]);
                        return [4 /*yield*/, FX.loadProfile()];
                    case 17:
                        _g.sent();
                        return [3 /*break*/, 19];
                    case 18:
                        _4 = _g.sent();
                        return [3 /*break*/, 19];
                    case 19:
                        _g.trys.push([19, 21, , 22]);
                        return [4 /*yield*/, FX.verifyAccountStatus()];
                    case 20:
                        _g.sent();
                        return [3 /*break*/, 22];
                    case 21:
                        _5 = _g.sent();
                        return [3 /*break*/, 22];
                    case 22:
                        profile = FX.profile || {};
                        state.profile = profile;
                        state.displayName = profile.display_name || profile.username || ((_f = state.user.user_metadata) === null || _f === void 0 ? void 0 : _f.display_name) || 'Student';
                        $('eca-user-chip').textContent = state.displayName;
                        return [4 /*yield*/, rpc('edu_portal_status')];
                    case 23:
                        portal = _g.sent();
                        if (!portal || typeof portal.registered !== 'boolean')
                            throw new Error('EDU-AFRIKA could not confirm your registration. Your account has not been changed. Please refresh and try again.');
                        if (!portal.registered) {
                            $('eca-auth-note').textContent = 'This Frnxup account has not created an EDU-AFRIKA account yet. Register in the student workspace first.';
                            $('eca-password').disabled = true;
                            $('eca-login').hidden = true;
                            $('eca-register-link').hidden = false;
                            $('eca-auth-panel').hidden = false;
                            return [2 /*return*/];
                        }
                        _g.label = 24;
                    case 24:
                        _g.trys.push([24, 28, , 29]);
                        return [4 /*yield*/, restoreStudentSession()];
                    case 25:
                        if (!_g.sent()) return [3 /*break*/, 27];
                        return [4 /*yield*/, openArena()];
                    case 26:
                        _g.sent();
                        return [2 /*return*/];
                    case 27: return [3 /*break*/, 29];
                    case 28:
                        error_1 = _g.sent();
                        showGlobal("Your saved EDU-AFRIKA session could not be checked: ".concat(displayError(error_1), ". Your session has been retained; retry the page or sign in below."));
                        return [3 /*break*/, 29];
                    case 29:
                        $('eca-auth-panel').hidden = false;
                        return [3 /*break*/, 31];
                    case 30:
                        error_2 = _g.sent();
                        showGlobal(displayError(error_2));
                        return [3 /*break*/, 31];
                    case 31: return [2 /*return*/];
                }
            });
        });
    }
    function login() {
        return __awaiter(this, void 0, void 0, function () {
            var password, session, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        password = $('eca-password').value.trim();
                        if (!password) {
                            feedback('eca-auth-note', 'Enter your EDU-AFRIKA password.', 'error');
                            return [2 /*return*/];
                        }
                        setBusy('eca-login', true, 'Verifying student…');
                        showGlobal('');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_student_session_start', { p_password: password })];
                    case 2:
                        session = _a.sent();
                        if (!(session === null || session === void 0 ? void 0 : session.session_token))
                            throw new Error('EDU-AFRIKA could not establish a secure student session. Please try again.');
                        state.password = session.session_token;
                        writeStudentSession(session.session_token);
                        $('eca-password').value = '';
                        return [4 /*yield*/, openArena()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_3 = _a.sent();
                        feedback('eca-auth-note', displayError(error_3), 'error');
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy('eca-login', false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function updateMarkModeControls() {
        var _a;
        var mode = ((_a = $('eca-mark-mode')) === null || _a === void 0 ? void 0 : _a.value) || 'subject';
        var hint = $('eca-mark-mode-hint');
        if (hint)
            hint.textContent = mode === 'subject'
                ? 'Set one value from 1–5 marks for each selected subject. That value is applied to every question in that subject, and both competitors receive the same marking scheme.'
                : 'Use the marks already assigned to each question by the EDU-AFRIKA question bank.';
    }
    function setCompetitionMode(mode) {
        state.competitionMode = mode === 'scheduled' ? 'scheduled' : 'instant';
        document.querySelectorAll('[data-competition-mode]').forEach(function (button) {
            var active = button.dataset.competitionMode === state.competitionMode;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        var scheduled = state.competitionMode === 'scheduled';
        $('eca-schedule-wrap').hidden = !scheduled;
        $('eca-mode-hint').textContent = scheduled
            ? 'Choose a start time at least 15 minutes from now. Your friend must accept the invitation; the server starts the shared countdown at the agreed time.'
            : 'Your friend receives an in-app invitation and a Frnxup direct message containing the private AFRK code. The exam countdown starts as soon as they accept.';
        $('eca-mode-hint').classList.toggle('eca-instant-hint', !scheduled);
        $('eca-create').textContent = scheduled ? 'Send quiz challenge invitation →' : 'Send instant challenge →';
        updateCreateState();
    }
    function handleIncomingCodeLink() {
        return __awaiter(this, void 0, void 0, function () {
            var url, code, panel;
            return __generator(this, function (_a) {
                try {
                    url = new URL(location.href);
                }
                catch (_) {
                    return [2 /*return*/];
                }
                code = String(url.searchParams.get('code') || '').trim().toUpperCase();
                if (!/^AFRK-[0-9]{4}-[0-9]{4}$/.test(code))
                    return [2 /*return*/];
                $('eca-code').value = code;
                try {
                    url.searchParams.delete('code');
                    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
                }
                catch (_) { }
                feedback('eca-join-feedback', 'Your invitation code is ready. Review it below and press “Accept challenge” to start the competition.', 'success');
                panel = document.querySelector('.eca-join-panel');
                panel === null || panel === void 0 ? void 0 : panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
                $('eca-code').focus({ preventScroll: true });
                return [2 /*return*/];
            });
        });
    }
    function toLocalDateTimeValue(date) {
        var pad = function (n) { return String(n).padStart(2, '0'); };
        return "".concat(date.getFullYear(), "-").concat(pad(date.getMonth() + 1), "-").concat(pad(date.getDate()), "T").concat(pad(date.getHours()), ":").concat(pad(date.getMinutes()));
    }
    function initialiseScheduleInput() {
        var input = $('eca-scheduled-at');
        if (!input)
            return;
        var now = new Date();
        var minMs = Math.ceil((now.getTime() + 15 * 60 * 1000) / 60000) * 60000;
        input.min = toLocalDateTimeValue(new Date(minMs));
        input.max = toLocalDateTimeValue(new Date(Math.floor((now.getTime() + 30 * 24 * 60 * 60 * 1000) / 60000) * 60000));
        input.value = toLocalDateTimeValue(new Date(now.getTime() + 60 * 60 * 1000));
        updateCreateState();
    }
    function loadDirectory() {
        return __awaiter(this, arguments, void 0, function (search, append) {
            var query, rows, batch, error_4;
            if (search === void 0) { search = ''; }
            if (append === void 0) { append = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.password)
                            return [2 /*return*/];
                        query = String(search || '').trim();
                        if (!append) {
                            state.directory = [];
                            state.directoryHasMore = false;
                            state.directoryQuery = query;
                            $('eca-directory-list').innerHTML = '<p class="eca-muted">Loading registered EDU-AFRIKA students…</p>';
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_challenge_student_directory', { p_password: state.password, p_search: query || null, p_limit: 100, p_offset: append ? state.directory.length : 0 })];
                    case 2:
                        rows = _a.sent();
                        batch = Array.isArray(rows) ? rows : [];
                        state.directory = append ? state.directory.concat(batch) : batch;
                        state.directoryHasMore = batch.length === 100;
                        renderDirectory();
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _a.sent();
                        $('eca-directory-list').innerHTML = "<p class=\"eca-error-inline\">".concat(escapeHtml(displayError(error_4)), "</p>");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function renderDirectory() {
        var host = $('eca-directory-list');
        if (!host)
            return;
        if (!state.directory.length) {
            host.innerHTML = '<p class="eca-muted">No matching EDU-AFRIKA students were found. Try another username or name.</p>';
            return;
        }
        host.innerHTML = state.directory.map(function (person) {
            var _a;
            var isSelected = ((_a = state.selectedOpponent) === null || _a === void 0 ? void 0 : _a.user_id) === person.user_id;
            return "<article class=\"eca-directory-card ".concat(isSelected ? 'is-selected' : '', "\"><div class=\"eca-directory-avatar\">").concat(escapeHtml((person.username || 'S').slice(0, 1).toUpperCase()), "</div><div class=\"eca-directory-person\"><b>@").concat(escapeHtml(person.username), "</b><span>").concat(escapeHtml(person.display_name || 'EDU-AFRIKA Student'), "</span></div><span class=\"eca-friend-badge ").concat(person.is_friend ? 'is-friend' : 'is-not-friend', "\">").concat(person.is_friend ? 'FRNXUP FRIEND' : 'NOT A FRIEND', "</span>").concat(person.is_friend ? "<button class=\"eca-btn ".concat(isSelected ? 'eca-dark' : 'eca-outline', "\" type=\"button\" data-select-student=\"").concat(escapeHtml(person.user_id), "\">").concat(isSelected ? 'Selected' : 'Choose friend', "</button>") : '<span class="eca-friend-note">Connect on Frnxup first</span>', "</article>");
        }).join('');
        host.querySelectorAll('[data-select-student]').forEach(function (button) { return button.addEventListener('click', function () {
            var person = state.directory.find(function (item) { return item.user_id === button.dataset.selectStudent; });
            if (!(person === null || person === void 0 ? void 0 : person.is_friend))
                return;
            state.selectedOpponent = person;
            var chip = $('eca-selected-student');
            chip.hidden = false;
            chip.innerHTML = "<span>SELECTED OPPONENT</span><b>@".concat(escapeHtml(person.username), "</b><small>").concat(escapeHtml(person.display_name || 'EDU-AFRIKA Student'), "</small><button id=\"eca-clear-selected\" type=\"button\" aria-label=\"Remove selected student\">\u00D7</button>");
            $('eca-clear-selected').addEventListener('click', function () { state.selectedOpponent = null; chip.hidden = true; renderDirectory(); updateCreateState(); });
            renderDirectory();
            updateCreateState();
        }); });
        if (state.directoryHasMore) {
            var more = document.createElement('button');
            more.type = 'button';
            more.className = 'eca-btn eca-outline eca-load-more';
            more.textContent = 'Load more students';
            more.addEventListener('click', function () { return loadDirectory(state.directoryQuery, true); });
            host.appendChild(more);
        }
    }
    function loadInvitations() {
        return __awaiter(this, arguments, void 0, function (silent) {
            var result, error_5;
            var _a;
            if (silent === void 0) { silent = false; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!state.password)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_challenge_my_invitations', { p_password: state.password })];
                    case 2:
                        result = _b.sent();
                        state.invitations = Array.isArray(result === null || result === void 0 ? void 0 : result.items) ? result.items : [];
                        renderInvitations();
                        if (((_a = state.challenge) === null || _a === void 0 ? void 0 : _a.status) === 'waiting')
                            renderChallenge();
                        maybeShowInvitationPopup();
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _b.sent();
                        if (!silent)
                            $('eca-invitations-list').innerHTML = "<p class=\"eca-error-inline\">".concat(escapeHtml(displayError(error_5)), "</p>");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function formatSchedule(value) {
        var date = new Date(value);
        return Number.isFinite(date.getTime()) ? date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Time not available';
    }
    function renderInvitations() {
        var host = $('eca-invitations-list');
        if (!host)
            return;
        var items = state.invitations;
        if (!items.length) {
            host.innerHTML = '<p class="eca-muted">No quiz invitations yet. Choose a Frnxup friend above to start an instant competition or schedule a quiz.</p>';
            return;
        }
        host.innerHTML = items.map(function (item) {
            var incoming = item.direction === 'incoming';
            var statusLabel = item.status.replaceAll('_', ' ').toUpperCase();
            var time = item.status === 'reschedule_requested' ? item.proposed_at : item.scheduled_at;
            var isInstant = item.invite_mode === 'instant';
            var action = '';
            if (incoming && item.status === 'pending')
                action = "<button class=\"eca-btn eca-primary\" data-open-invite=\"".concat(item.id, "\" data-mode=\"incoming\" type=\"button\">").concat(isInstant ? 'Accept & start' : 'Review invitation', "</button>");
            else if (!incoming && item.status === 'reschedule_requested')
                action = "<button class=\"eca-btn eca-primary\" data-open-invite=\"".concat(item.id, "\" data-mode=\"outgoing\" type=\"button\">Review new time</button>");
            else if (item.status === 'accepted')
                action = '<span class="eca-invite-confirmed">TIME AGREED</span>';
            else if (item.status === 'started')
                action = '<span class="eca-invite-confirmed is-live">CHALLENGE STARTED</span>';
            return "<article class=\"eca-invitation-row\"><div class=\"eca-invitation-icon\">".concat(isInstant ? '⚡' : incoming ? '✉' : '◷', "</div><div class=\"eca-invitation-copy\"><b>").concat(incoming ? 'From' : 'To', " @").concat(escapeHtml(item.other_username || 'student'), "</b><span>").concat(escapeHtml(item.exam_code), " \u00B7 ").concat(Number(item.question_count), " questions \u00B7 ").concat(Number(item.duration_minutes), " min</span><small>").concat(isInstant ? 'Instant challenge · starts when accepted' : item.status === 'reschedule_requested' ? 'Proposed: ' + escapeHtml(formatSchedule(time)) : 'Scheduled: ' + escapeHtml(formatSchedule(time)), "</small></div><span class=\"eca-invitation-status status-").concat(escapeHtml(item.status), "\">").concat(escapeHtml(statusLabel), "</span>").concat(action, "</article>");
        }).join('');
        host.querySelectorAll('[data-open-invite]').forEach(function (button) { return button.addEventListener('click', function () {
            var invite = state.invitations.find(function (item) { return item.id === button.dataset.openInvite; });
            if (invite)
                openInviteModal(invite, button.dataset.mode);
        }); });
    }
    function maybeShowInvitationPopup() {
        var _a;
        var params = new URLSearchParams(location.search);
        if (params.has('code'))
            return;
        if (!$('eca-invite-modal').hidden)
            return;
        var requestedId = params.get('invite');
        var requested = requestedId ? state.invitations.find(function (item) { return item.id === requestedId && item.status === 'pending'; }) : null;
        var incoming = requestedId ? requested : state.invitations.find(function (item) { return item.direction === 'incoming' && item.status === 'pending'; });
        var proposed = state.invitations.find(function (item) { return item.direction === 'outgoing' && item.status === 'reschedule_requested'; });
        var invite = incoming || (requestedId ? null : proposed);
        if (!invite)
            return;
        var key = "".concat(invite.id, ":").concat(invite.status, ":").concat(invite.proposed_at || '');
        if ((_a = state.popupSeen) === null || _a === void 0 ? void 0 : _a.has(key))
            return;
        state.popupSeen = state.popupSeen || new Set();
        state.popupSeen.add(key);
        if (requestedId) {
            params.delete('invite');
            try {
                history.replaceState(history.state, '', location.pathname + (params.toString() ? "?".concat(params.toString()) : '') + location.hash);
            }
            catch (_) { }
        }
        openInviteModal(invite, invite.direction === 'incoming' ? 'incoming' : 'outgoing');
    }
    function openInviteModal(invite, mode) {
        var _a;
        state.modalInviteId = invite.id;
        state.modalMode = mode;
        state.popupSeen = state.popupSeen || new Set();
        state.popupSeen.add("".concat(invite.id, ":").concat(invite.status, ":").concat(invite.proposed_at || ''));
        var incoming = mode === 'incoming';
        var instant = incoming && invite.invite_mode === 'instant';
        $('eca-invite-modal-title').textContent = instant ? 'INSTANT EDU-AFRIKA CHALLENGE' : incoming ? 'A STUDENT FROM EDU-AFRIKA INVITES YOU ON QUIZ CHALLENGE' : 'YOUR FRIEND PROPOSED A NEW QUIZ TIME';
        $('eca-invite-modal-body').textContent = instant ? "@".concat(invite.other_username, " has challenged you to an instant EDU-AFRIKA competition. Accept to start the shared exam countdown immediately. The private code has also been sent to your Frnxup direct messages.") : incoming ? "@".concat(invite.other_username, " invited you to compete in EDU-AFRIKA. Accept the invitation or suggest another day and time.") : "@".concat(invite.other_username, " suggested a different start time. Confirm the proposed time or keep the original arrangement.");
        $('eca-invite-modal-meta').innerHTML = "<b>".concat(escapeHtml(invite.exam_code), "</b><span>").concat(Number(invite.question_count), " questions \u00B7 ").concat(Number(invite.duration_minutes), " minute countdown</span><span>").concat(instant ? 'Starts immediately after acceptance' : mode === 'outgoing' ? 'Proposed: ' + escapeHtml(formatSchedule(invite.proposed_at)) : 'Scheduled: ' + escapeHtml(formatSchedule(invite.scheduled_at)), "</span>");
        $('eca-reschedule-wrap').hidden = true;
        if (instant) {
            $('eca-invite-modal-actions').innerHTML = '<button id="eca-modal-accept-instant" class="eca-btn eca-primary" type="button">Accept challenge & enter code</button><button id="eca-modal-decline-instant" class="eca-btn eca-danger" type="button">Decline challenge</button>';
            $('eca-modal-accept-instant').addEventListener('click', function () { return acceptInstantInvitation(invite.id); });
            $('eca-modal-decline-instant').addEventListener('click', function () { return respondInvitation('decline'); });
        }
        else if (incoming) {
            $('eca-invite-modal-actions').innerHTML = '<button id="eca-modal-accept" class="eca-btn eca-primary" type="button">Accept challenge</button><button id="eca-modal-open-reschedule" class="eca-btn eca-outline" type="button">Reschedule challenge to other time</button><button id="eca-modal-decline" class="eca-btn eca-danger" type="button">Decline</button>';
            $('eca-modal-accept').addEventListener('click', function () { return respondInvitation('accept'); });
            $('eca-modal-open-reschedule').addEventListener('click', showRescheduleForm);
            $('eca-modal-decline').addEventListener('click', function () { return respondInvitation('decline'); });
        }
        else {
            $('eca-invite-modal-actions').innerHTML = '<button id="eca-modal-accept-new" class="eca-btn eca-primary" type="button">Accept proposed time</button><button id="eca-modal-decline-new" class="eca-btn eca-outline" type="button">Keep original time</button>';
            $('eca-modal-accept-new').addEventListener('click', function () { return respondInvitation('accept_reschedule'); });
            $('eca-modal-decline-new').addEventListener('click', function () { return respondInvitation('decline_reschedule'); });
        }
        $('eca-invite-modal').hidden = false;
        (_a = $('eca-modal-accept')) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function showRescheduleForm() {
        var invite = state.invitations.find(function (item) { return item.id === state.modalInviteId; });
        if (!invite)
            return;
        var now = new Date();
        var proposed = new Date(Math.max(now.getTime() + 24 * 60 * 60 * 1000, new Date(invite.scheduled_at).getTime() + 60 * 60 * 1000));
        var input = $('eca-reschedule-time');
        input.min = toLocalDateTimeValue(new Date(Math.ceil((now.getTime() + 15 * 60 * 1000) / 60000) * 60000));
        input.max = toLocalDateTimeValue(new Date(Math.floor((now.getTime() + 30 * 24 * 60 * 60 * 1000) / 60000) * 60000));
        input.value = toLocalDateTimeValue(proposed);
        $('eca-reschedule-wrap').hidden = false;
        $('eca-invite-modal-actions').innerHTML = '<button id="eca-modal-send-reschedule" class="eca-btn eca-primary" type="button">Send new time proposal</button><button id="eca-modal-back" class="eca-btn eca-outline" type="button">Back</button>';
        $('eca-modal-send-reschedule').addEventListener('click', function () { return respondInvitation('reschedule'); });
        $('eca-modal-back').addEventListener('click', function () { return openInviteModal(invite, 'incoming'); });
    }
    function maskChallengeCodeInput(input) {
        var digits = String(input.value || '').toUpperCase().replace(/[^0-9]/g, '').slice(0, 8);
        input.value = digits.length > 4 ? "AFRK-".concat(digits.slice(0, 4), "-").concat(digits.slice(4)) : digits ? "AFRK-".concat(digits) : '';
    }
    function acceptInstantInvitation(invitationId) {
        var _a;
        if (!invitationId)
            return;
        var actions = $('eca-invite-modal-actions');
        var suggested = ((_a = $('eca-code')) === null || _a === void 0 ? void 0 : _a.value) || '';
        actions.innerHTML = "<div class=\"eca-accept-code-panel\"><label for=\"eca-modal-challenge-code\">Enter the private challenge code</label><input id=\"eca-modal-challenge-code\" class=\"eca-input eca-code-input\" maxlength=\"14\" autocapitalize=\"characters\" autocomplete=\"off\" placeholder=\"AFRK-XXXX-XXXX\" value=\"".concat(escapeHtml(suggested), "\"><small>Find this code in the EDU-AFRIKA invitation notification or in your Frnxup direct message from the challenger.</small><button id=\"eca-modal-confirm-code\" class=\"eca-btn eca-primary\" type=\"button\">Verify code & start exam</button><button id=\"eca-modal-back-accept\" class=\"eca-btn eca-outline\" type=\"button\">Back</button><p id=\"eca-modal-code-feedback\" class=\"eca-feedback\" aria-live=\"polite\"></p></div>");
        var input = $('eca-modal-challenge-code');
        input.addEventListener('input', function () { return maskChallengeCodeInput(input); });
        input.focus();
        $('eca-modal-confirm-code').addEventListener('click', function () { return completeInstantAcceptance(input.value, 'eca-modal-confirm-code', 'eca-modal-code-feedback'); });
        input.addEventListener('keydown', function (event) { if (event.key === 'Enter')
            completeInstantAcceptance(input.value, 'eca-modal-confirm-code', 'eca-modal-code-feedback'); });
        $('eca-modal-back-accept').addEventListener('click', function () {
            var invite = state.invitations.find(function (item) { return item.id === invitationId; });
            if (invite)
                openInviteModal(invite, 'incoming');
        });
    }
    function showCurrentInstantCodeForm() {
        var _a;
        var host = $('eca-current-instant-code-wrap');
        if (!host)
            return;
        var suggested = ((_a = $('eca-code')) === null || _a === void 0 ? void 0 : _a.value) || '';
        host.innerHTML = "<div class=\"eca-accept-code-panel\"><label for=\"eca-current-challenge-code\">Enter the private challenge code from your invitation or direct message</label><input id=\"eca-current-challenge-code\" class=\"eca-input eca-code-input\" maxlength=\"14\" autocapitalize=\"characters\" autocomplete=\"off\" placeholder=\"AFRK-XXXX-XXXX\" value=\"".concat(escapeHtml(suggested), "\"><button id=\"eca-current-confirm-code\" class=\"eca-btn eca-primary\" type=\"button\">Verify code & start exam</button><p id=\"eca-current-code-feedback\" class=\"eca-feedback\" aria-live=\"polite\"></p></div>");
        var input = $('eca-current-challenge-code');
        input.addEventListener('input', function () { return maskChallengeCodeInput(input); });
        input.focus();
        $('eca-current-confirm-code').addEventListener('click', function () { return completeInstantAcceptance(input.value, 'eca-current-confirm-code', 'eca-current-code-feedback'); });
        input.addEventListener('keydown', function (event) { if (event.key === 'Enter')
            completeInstantAcceptance(input.value, 'eca-current-confirm-code', 'eca-current-code-feedback'); });
    }
    function completeInstantAcceptance(rawCode, buttonId, feedbackId) {
        return __awaiter(this, void 0, void 0, function () {
            var code, result, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        code = String(rawCode || '').trim().toUpperCase();
                        if (!/^AFRK-[0-9]{4}-[0-9]{4}$/.test(code)) {
                            feedback(feedbackId, 'Enter the full challenge code in this format: AFRK-XXXX-XXXX.', 'error');
                            return [2 /*return*/];
                        }
                        setBusy(buttonId, true, 'Verifying code…');
                        feedback(feedbackId, '');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_challenge_accept_code', { p_password: state.password, p_challenge_code: code })];
                    case 2:
                        result = _a.sent();
                        if ((result === null || result === void 0 ? void 0 : result.ok) === false)
                            throw new Error(result.message || 'This challenge code could not be accepted.');
                        state.challengeCode = '';
                        closeInviteModal();
                        showGlobal((result === null || result === void 0 ? void 0 : result.message) || 'Challenge accepted. Your shared exam countdown has started.', 'success');
                        return [4 /*yield*/, Promise.all([loadInvitations(false), loadCurrent(false)])];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_6 = _a.sent();
                        feedback(feedbackId, displayError(error_6), 'error');
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy(buttonId, false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function respondInvitation(action) {
        return __awaiter(this, void 0, void 0, function () {
            var id, args, value, proposed, buttons, result, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        id = state.modalInviteId;
                        if (!id)
                            return [2 /*return*/];
                        args = { p_password: state.password, p_invitation_id: id, p_action: action, p_proposed_at: null };
                        if (action === 'reschedule') {
                            value = $('eca-reschedule-time').value;
                            proposed = value ? new Date(value) : null;
                            if (!proposed || !Number.isFinite(proposed.getTime()) || proposed.getTime() < Date.now() + 15 * 60 * 1000 || proposed.getTime() > Date.now() + 30 * 24 * 60 * 60 * 1000) {
                                showGlobal('Choose another date and time at least 15 minutes from now and within 30 days.');
                                return [2 /*return*/];
                            }
                            args.p_proposed_at = proposed.toISOString();
                        }
                        buttons = __spreadArray([], __read($('eca-invite-modal-actions').querySelectorAll('button')), false);
                        buttons.forEach(function (button) { return button.disabled = true; });
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, rpc('edu_challenge_respond_invitation', args)];
                    case 2:
                        result = _a.sent();
                        closeInviteModal();
                        showGlobal((result === null || result === void 0 ? void 0 : result.message) || 'Invitation updated.', 'success');
                        return [4 /*yield*/, loadInvitations(false)];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, loadCurrent(false)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_7 = _a.sent();
                        showGlobal(displayError(error_7));
                        buttons.forEach(function (button) { return button.disabled = false; });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function closeInviteModal() {
        $('eca-invite-modal').hidden = true;
        state.modalInviteId = null;
        state.modalMode = '';
    }
    function loadExams() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('edu_exam_types')
                            .select('code,name,category,requires_course_selection,course_selection_label,is_active')
                            .eq('is_active', true).order('sort_order').order('name')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        state.examTypes = data || [];
                        $('eca-exam').innerHTML = '<option value="">Choose an examination</option>' + state.examTypes.map(function (x) { return "<option value=\"".concat(escapeHtml(x.code), "\">").concat(escapeHtml(x.name), " \u00B7 ").concat(escapeHtml(x.category || 'Examination'), "</option>"); }).join('');
                        $('eca-subjects').innerHTML = '<p class="eca-muted">Choose an examination first.</p>';
                        $('eca-exam').addEventListener('change', function () { return loadSubjects($('eca-exam').value); });
                        $('eca-programme').addEventListener('change', function () { return loadProgrammeSubjects(); });
                        $('eca-count').addEventListener('change', updateCreateState);
                        $('eca-code').addEventListener('input', function () {
                            var raw = $('eca-code').value.replace(/\D/g, '').slice(0, 8);
                            $('eca-code').value = raw.length > 4 ? "AFRK-".concat(raw.slice(0, 4), "-").concat(raw.slice(4)) : raw ? "AFRK-".concat(raw) : '';
                        });
                        updateCreateState();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadSubjects(examCode) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, subjects, programmes, needsProgramme, error_8;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        state.activeExam = state.examTypes.find(function (x) { return x.code === examCode; }) || null;
                        state.subjects = [];
                        state.programmes = [];
                        $('eca-subject-count').textContent = '0 selected';
                        $('eca-create').disabled = true;
                        if (!state.activeExam) {
                            $('eca-subjects').innerHTML = '<p class="eca-muted">Choose an examination first.</p>';
                            $('eca-programme-wrap').hidden = true;
                            return [2 /*return*/];
                        }
                        $('eca-subjects').innerHTML = '<p class="eca-muted">Loading approved subjects…</p>';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                rpc('edu_available_subjects', { p_exam_code: examCode, p_programme_id: null }),
                                rpc('edu_get_exam_programmes', { p_exam_code: examCode })
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_b.sent(), 2]), subjects = _a[0], programmes = _a[1];
                        state.subjects = Array.isArray(subjects) ? subjects : [];
                        state.programmes = Array.isArray(programmes) ? programmes : [];
                        needsProgramme = !!state.activeExam.requires_course_selection || state.programmes.length > 0;
                        $('eca-programme-wrap').hidden = !needsProgramme;
                        $('eca-programme').innerHTML = '<option value="">Choose an approved combination</option>' + state.programmes.map(function (p) {
                            var label = "".concat(p.name || p.programme_name || p.code).concat(p.institution_name ? " \u00B7 ".concat(p.institution_name) : '').concat(p.syllabus_year ? " \u00B7 ".concat(p.syllabus_year) : '');
                            return "<option value=\"".concat(escapeHtml(p.id), "\">").concat(escapeHtml(label), "</option>");
                        }).join('');
                        $('eca-programme-hint').textContent = state.programmes.length ? 'The approved programme controls which subjects are valid for both competitors.' : 'No approved course combinations are published yet. An administrator must verify and publish one before this exam can be challenged.';
                        if (needsProgramme) {
                            $('eca-subjects').innerHTML = '<p class="eca-muted">Choose your approved course or subject combination first.</p>';
                        }
                        else
                            renderSubjectChoices(state.subjects, []);
                        return [3 /*break*/, 4];
                    case 3:
                        error_8 = _b.sent();
                        $('eca-subjects').innerHTML = "<p class=\"eca-error-inline\">".concat(escapeHtml(displayError(error_8)), "</p>");
                        return [3 /*break*/, 4];
                    case 4:
                        updateCreateState();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadProgrammeSubjects() {
        return __awaiter(this, void 0, void 0, function () {
            var programme, rows, required, rules, totalMin, totalMax, groupNotes, missing, error_9;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        programme = selectedProgramme();
                        if (!programme) {
                            $('eca-subjects').innerHTML = '<p class="eca-muted">Choose your approved course or subject combination first.</p>';
                            updateCreateState();
                            return [2 /*return*/];
                        }
                        $('eca-subjects').innerHTML = '<p class="eca-muted">Loading subjects for this combination…</p>';
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_available_subjects', { p_exam_code: state.activeExam.code, p_programme_id: programme.id })];
                    case 2:
                        rows = _e.sent();
                        state.subjects = Array.isArray(rows) ? rows : [];
                        required = programme.required_subject_codes || [];
                        renderSubjectChoices(state.subjects, required, programme.allowed_subject_codes || []);
                        rules = programme.selection_rules || {};
                        totalMin = Number((_b = (_a = rules.total_min) !== null && _a !== void 0 ? _a : programme.min_subject_count) !== null && _b !== void 0 ? _b : 1);
                        totalMax = Number((_d = (_c = rules.total_max) !== null && _c !== void 0 ? _c : programme.max_subject_count) !== null && _d !== void 0 ? _d : 12);
                        groupNotes = (Array.isArray(rules.groups) ? rules.groups : []).map(function (group) {
                            var _a, _b;
                            var codes = Array.isArray(group.subject_codes) ? group.subject_codes : [];
                            var min = Number((_a = group.min_select) !== null && _a !== void 0 ? _a : 0), max = Number((_b = group.max_select) !== null && _b !== void 0 ? _b : codes.length);
                            return "".concat(group.label || 'Subject group', ": ").concat(min === max ? "choose ".concat(min) : "choose ".concat(min, "\u2013").concat(max), " from ").concat(codes.join(', '));
                        });
                        $('eca-programme-hint').textContent = "".concat(programme.instructions || 'Select only subjects approved for this combination.', " Choose ").concat(totalMin, "\u2013").concat(totalMax, " subjects in total.").concat(groupNotes.length ? ' ' + groupNotes.join(' · ') : '');
                        missing = required.filter(function (code) { return !state.subjects.some(function (x) { return x.code === code && Number(x.question_count || 0) > 0; }); });
                        if (missing.length)
                            $('eca-programme-hint').textContent = "Required subjects without available questions: ".concat(missing.join(', '), ". Please contact the EDU-AFRIKA administrators. ") + $('eca-programme-hint').textContent;
                        return [3 /*break*/, 4];
                    case 3:
                        error_9 = _e.sent();
                        $('eca-subjects').innerHTML = "<p class=\"eca-error-inline\">".concat(escapeHtml(displayError(error_9)), "</p>");
                        return [3 /*break*/, 4];
                    case 4:
                        updateCreateState();
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderSubjectChoices(rows, required, allowed) {
        if (required === void 0) { required = []; }
        if (allowed === void 0) { allowed = []; }
        var filtered = allowed.length ? rows.filter(function (x) { return allowed.includes(x.code); }) : rows;
        if (!filtered.length) {
            $('eca-subjects').innerHTML = '<p class="eca-muted">No approved published questions are available for this examination and course combination yet.</p>';
            return;
        }
        $('eca-subjects').innerHTML = filtered.map(function (row) {
            var isRequired = required.includes(row.code);
            var count = Number(row.question_count || 0);
            return "<label class=\"eca-subject-option ".concat(isRequired ? 'is-required' : '', "\"><input type=\"checkbox\" value=\"").concat(escapeHtml(row.code), "\" ").concat(isRequired ? 'checked disabled' : '', " ").concat(count <= 0 ? 'disabled' : '', "><span><b>").concat(escapeHtml(row.name || row.code), "</b><small>").concat(count.toLocaleString(), " approved questions").concat(isRequired ? ' · REQUIRED' : '', "</small></span></label>");
        }).join('');
        $('eca-subjects').querySelectorAll('input').forEach(function (input) { return input.addEventListener('change', updateCreateState); });
        updateCreateState();
    }
    function updateCreateState() {
        var _a, _b;
        var picked = selectedSubjects();
        $('eca-subject-count').textContent = "".concat(picked.length, " selected");
        var programmeRequired = !!state.activeExam && (!!state.activeExam.requires_course_selection || state.programmes.length > 0);
        var programOk = !programmeRequired || !!selectedProgramme();
        var when = ((_a = $('eca-scheduled-at')) === null || _a === void 0 ? void 0 : _a.value) ? new Date($('eca-scheduled-at').value) : null;
        var scheduleOk = state.competitionMode === 'instant' || (!!when && Number.isFinite(when.getTime()) && when.getTime() >= Date.now() + 15 * 60 * 1000 && when.getTime() <= Date.now() + 30 * 24 * 60 * 60 * 1000);
        $('eca-create').disabled = state.busy || !state.activeExam || picked.length < 1 || picked.length > 12 || !programOk || !((_b = state.selectedOpponent) === null || _b === void 0 ? void 0 : _b.is_friend) || !scheduleOk;
    }
    function createChallenge() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, subjects, programme, selected, scheduledInput, scheduledDate, instant, prepared, preview, error_10, _6;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        exam = state.activeExam;
                        subjects = selectedSubjects();
                        programme = selectedProgramme();
                        selected = state.selectedOpponent;
                        scheduledInput = ((_a = $('eca-scheduled-at')) === null || _a === void 0 ? void 0 : _a.value) || '';
                        scheduledDate = scheduledInput ? new Date(scheduledInput) : null;
                        instant = state.competitionMode === 'instant';
                        if (!(selected === null || selected === void 0 ? void 0 : selected.is_friend)) {
                            feedback('eca-create-feedback', 'Choose an accepted Frnxup friend from the student directory first.', 'error');
                            return [2 /*return*/];
                        }
                        if (!instant && (!scheduledDate || !Number.isFinite(scheduledDate.getTime()) || scheduledDate.getTime() < Date.now() + 15 * 60 * 1000 || scheduledDate.getTime() > Date.now() + 30 * 24 * 60 * 60 * 1000)) {
                            feedback('eca-create-feedback', 'Choose a date and time at least 15 minutes from now and within the next 30 days.', 'error');
                            return [2 /*return*/];
                        }
                        if (!exam || !subjects.length) {
                            feedback('eca-create-feedback', 'Choose an examination and at least one subject.', 'error');
                            return [2 /*return*/];
                        }
                        if ((exam.requires_course_selection || state.programmes.length > 0) && !programme) {
                            feedback('eca-create-feedback', 'Choose an approved course or subject combination.', 'error');
                            return [2 /*return*/];
                        }
                        state.busy = true;
                        updateCreateState();
                        setBusy('eca-create', true, instant ? 'Preparing competition paper…' : 'Preparing scheduled paper…');
                        feedback('eca-create-feedback', '');
                        prepared = null;
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 6, 11, 12]);
                        return [4 /*yield*/, rpc('edu_challenge_create', {
                                p_password: state.password, p_exam_code: exam.code, p_subject_codes: subjects,
                                p_question_count: Number($('eca-count').value), p_duration_minutes: Number($('eca-duration').value),
                                p_programme_id: (programme === null || programme === void 0 ? void 0 : programme.id) || null
                            })];
                    case 2:
                        prepared = _e.sent();
                        state.pendingCreation = {
                            prepared: prepared,
                            selected: selected,
                            instant: instant,
                            scheduledAt: (scheduledDate === null || scheduledDate === void 0 ? void 0 : scheduledDate.toISOString()) || null,
                            competitionFormat: ((_b = $('eca-question-format')) === null || _b === void 0 ? void 0 : _b.value) || 'same',
                            markMode: ((_c = $('eca-mark-mode')) === null || _c === void 0 ? void 0 : _c.value) || 'subject',
                            turnTimeout: Number(((_d = $('eca-turn-timeout')) === null || _d === void 0 ? void 0 : _d.value) || 60),
                            examName: exam.name || exam.code
                        };
                        if (!(state.pendingCreation.markMode === 'subject')) return [3 /*break*/, 4];
                        return [4 /*yield*/, rpc('edu_challenge_question_preview', { p_password: state.password, p_challenge_id: prepared.challenge_id })];
                    case 3:
                        preview = _e.sent();
                        if (!Array.isArray(preview) || preview.length !== Number($('eca-count').value))
                            throw new Error('The prepared question list could not be verified. Cancel this challenge and try again.');
                        state.pendingCreation.preview = preview;
                        renderSubjectMarkEditor(preview);
                        $('eca-custom-marks-modal').hidden = false;
                        $('eca-custom-marks-confirm').focus();
                        feedback('eca-create-feedback', 'Your question paper is ready. Set the mark value for each subject before sending the invitation.', 'success');
                        return [2 /*return*/];
                    case 4: return [4 /*yield*/, finalizePreparedChallenge({})];
                    case 5:
                        _e.sent();
                        return [3 /*break*/, 12];
                    case 6:
                        error_10 = _e.sent();
                        if (!(prepared === null || prepared === void 0 ? void 0 : prepared.challenge_id)) return [3 /*break*/, 10];
                        _e.label = 7;
                    case 7:
                        _e.trys.push([7, 9, , 10]);
                        return [4 /*yield*/, rpc('edu_challenge_cancel', { p_password: state.password, p_challenge_id: prepared.challenge_id })];
                    case 8:
                        _e.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        _6 = _e.sent();
                        return [3 /*break*/, 10];
                    case 10:
                        state.pendingCreation = null;
                        $('eca-custom-marks-modal').hidden = true;
                        feedback('eca-create-feedback', displayError(error_10), 'error');
                        return [3 /*break*/, 12];
                    case 11:
                        state.busy = false;
                        setBusy('eca-create', false);
                        updateCreateState();
                        return [7 /*endfinally*/];
                    case 12: return [2 /*return*/];
                }
            });
        });
    }
    function renderSubjectMarkEditor(rows) {
        var grouped = new Map();
        (Array.isArray(rows) ? rows : []).forEach(function (row) {
            var code = String(row.subject_code || '').trim();
            if (!code)
                return;
            if (!grouped.has(code))
                grouped.set(code, { code: code, name: row.subject_name || code, count: 0, bankMarks: 0 });
            var item = grouped.get(code);
            item.count += 1;
            item.bankMarks += Number(row.marks) || 1;
        });
        var subjects = __spreadArray([], __read(grouped.values()), false);
        if (!subjects.length)
            throw new Error('No subject sections were found in the prepared question paper. Cancel this challenge and try again.');
        var host = $('eca-custom-marks-list');
        host.innerHTML = subjects.map(function (item) {
            var initial = Math.max(1, Math.min(5, Math.round(item.bankMarks / item.count) || 1));
            return "<label class=\"eca-subject-mark-row\"><span><b>".concat(escapeHtml(item.name), "</b><small>").concat(item.count, " ").concat(item.count === 1 ? 'question' : 'questions', " \u00B7 one mark value for this subject</small><small class=\"eca-subject-mark-subtotal\" data-subject-subtotal>Subtotal: ").concat((item.count * initial).toLocaleString(), " marks</small></span><select class=\"eca-input\" data-subject-code=\"").concat(escapeHtml(item.code), "\" data-question-count=\"").concat(item.count, "\" aria-label=\"Marks per question for ").concat(escapeHtml(item.name), "\">").concat([1, 2, 3, 4, 5].map(function (mark) { return "<option value=\"".concat(mark, "\" ").concat(mark === initial ? 'selected' : '', ">").concat(mark, " ").concat(mark === 1 ? 'mark' : 'marks', " per question</option>"); }).join(''), "</select></label>");
        }).join('');
        $('eca-custom-marks-count').textContent = "".concat(subjects.length, " subjects \u00B7 ").concat(rows.length, " questions");
        host.querySelectorAll('select[data-subject-code]').forEach(function (select) { return select.addEventListener('change', updateSubjectMarksTotal); });
        updateSubjectMarksTotal();
    }
    function updateSubjectMarksTotal() {
        var selects = __spreadArray([], __read($('eca-custom-marks-list').querySelectorAll('select[data-subject-code]')), false);
        var total = selects.reduce(function (sum, select) {
            var _a;
            var subtotal = Number(select.value || 0) * Number(select.dataset.questionCount || 0);
            var label = (_a = select.closest('.eca-subject-mark-row')) === null || _a === void 0 ? void 0 : _a.querySelector('[data-subject-subtotal]');
            if (label)
                label.textContent = "Subtotal: ".concat(subtotal.toLocaleString(), " marks");
            return sum + subtotal;
        }, 0);
        $('eca-custom-marks-total').textContent = "".concat(total.toLocaleString(), " total possible marks");
    }
    function getSubjectMarkMap() {
        var result = {};
        $('eca-custom-marks-list').querySelectorAll('select[data-subject-code]').forEach(function (select) { result[String(select.dataset.subjectCode)] = Number(select.value); });
        return result;
    }
    function finalizePreparedChallenge(subjectMarks) {
        return __awaiter(this, void 0, void 0, function () {
            var pending, finalizeButton, marks, error_11, _7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pending = state.pendingCreation;
                        if (!pending)
                            return [2 /*return*/];
                        state.busy = true;
                        updateCreateState();
                        finalizeButton = $('eca-custom-marks-confirm');
                        if (finalizeButton) {
                            finalizeButton.disabled = true;
                            finalizeButton.textContent = 'Securing paper & sending…';
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 12, 17, 18]);
                        if (!(pending.markMode === 'subject')) return [3 /*break*/, 3];
                        marks = subjectMarks && Object.keys(subjectMarks).length ? subjectMarks : getSubjectMarkMap();
                        if (!Object.keys(marks).length)
                            throw new Error('Choose a mark value for every selected subject.');
                        return [4 /*yield*/, rpc('edu_challenge_configure_subject_marks', {
                                p_password: state.password,
                                p_challenge_id: pending.prepared.challenge_id,
                                p_competition_format: pending.competitionFormat,
                                p_subject_marks: marks,
                                p_turn_timeout_seconds: pending.turnTimeout
                            })];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, rpc('edu_challenge_configure', {
                            p_password: state.password,
                            p_challenge_id: pending.prepared.challenge_id,
                            p_competition_format: pending.competitionFormat,
                            p_mark_mode: 'bank',
                            p_default_marks: 1,
                            p_question_marks: {},
                            p_turn_timeout_seconds: pending.turnTimeout
                        })];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        if (!pending.instant) return [3 /*break*/, 7];
                        return [4 /*yield*/, rpc('edu_challenge_send_instant_invite', {
                                p_password: state.password, p_challenge_id: pending.prepared.challenge_id,
                                p_opponent_id: pending.selected.user_id, p_challenge_code: pending.prepared.challenge_code
                            })];
                    case 6:
                        _a.sent();
                        state.challengeCode = pending.prepared.challenge_code || '';
                        try {
                            sessionStorage.setItem("edu_challenge_code_".concat(pending.prepared.challenge_id), state.challengeCode);
                        }
                        catch (_) { }
                        feedback('eca-create-feedback', "Instant challenge sent to @".concat(pending.selected.username, ". Both students will answer ").concat(pending.competitionFormat === 'same' ? 'the same questions' : 'their allocated half', " in alternating turns."), 'success');
                        return [3 /*break*/, 9];
                    case 7: return [4 /*yield*/, rpc('edu_challenge_send_invite', {
                            p_password: state.password, p_challenge_id: pending.prepared.challenge_id,
                            p_opponent_id: pending.selected.user_id, p_scheduled_at: pending.scheduledAt
                        })];
                    case 8:
                        _a.sent();
                        state.challengeCode = '';
                        feedback('eca-create-feedback', "Scheduled invitation sent to @".concat(pending.selected.username, "."), 'success');
                        _a.label = 9;
                    case 9:
                        state.pendingCreation = null;
                        $('eca-custom-marks-modal').hidden = true;
                        $('eca-selected-student').hidden = true;
                        state.selectedOpponent = null;
                        renderDirectory();
                        updateCreateState();
                        return [4 /*yield*/, loadInvitations(false)];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, loadCurrent(false)];
                    case 11:
                        _a.sent();
                        return [3 /*break*/, 18];
                    case 12:
                        error_11 = _a.sent();
                        _a.label = 13;
                    case 13:
                        _a.trys.push([13, 15, , 16]);
                        return [4 /*yield*/, rpc('edu_challenge_cancel', { p_password: state.password, p_challenge_id: pending.prepared.challenge_id })];
                    case 14:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 15:
                        _7 = _a.sent();
                        return [3 /*break*/, 16];
                    case 16:
                        state.pendingCreation = null;
                        $('eca-custom-marks-modal').hidden = true;
                        feedback('eca-create-feedback', displayError(error_11), 'error');
                        return [3 /*break*/, 18];
                    case 17:
                        state.busy = false;
                        updateCreateState();
                        if (finalizeButton) {
                            finalizeButton.disabled = false;
                            finalizeButton.textContent = 'Confirm subject marks & send invitation →';
                        }
                        return [7 /*endfinally*/];
                    case 18: return [2 /*return*/];
                }
            });
        });
    }
    function cancelPreparedChallenge() {
        return __awaiter(this, void 0, void 0, function () {
            var pending, error_12;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pending = state.pendingCreation;
                        if (!pending)
                            return [2 /*return*/];
                        $('eca-custom-marks-cancel').disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, rpc('edu_challenge_cancel', { p_password: state.password, p_challenge_id: pending.prepared.challenge_id })];
                    case 2:
                        _a.sent();
                        state.pendingCreation = null;
                        $('eca-custom-marks-modal').hidden = true;
                        feedback('eca-create-feedback', 'The prepared challenge was cancelled. No invitation was sent.', '');
                        return [3 /*break*/, 5];
                    case 3:
                        error_12 = _a.sent();
                        feedback('eca-custom-marks-feedback', displayError(error_12), 'error');
                        return [3 /*break*/, 5];
                    case 4:
                        $('eca-custom-marks-cancel').disabled = false;
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function cancelInvitation() {
        return __awaiter(this, void 0, void 0, function () {
            var invite, error_13;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.challenge || !state.challenge.is_creator || !confirm('Cancel this quiz challenge invitation? Your friend will be notified.'))
                            return [2 /*return*/];
                        setBusy('eca-cancel-invite', true, 'Cancelling…');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 8, 9, 10]);
                        invite = state.invitations.find(function (item) { return item.challenge_id === state.challenge.id && item.direction === 'outgoing'; });
                        if (!invite) return [3 /*break*/, 3];
                        return [4 /*yield*/, rpc('edu_challenge_cancel_invitation', { p_password: state.password, p_invitation_id: invite.id })];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, rpc('edu_challenge_cancel', { p_password: state.password, p_challenge_id: state.challenge.id })];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        state.challengeCode = '';
                        try {
                            sessionStorage.removeItem("edu_challenge_code_".concat(state.challenge.id));
                        }
                        catch (_) { }
                        return [4 /*yield*/, loadInvitations(false)];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, loadCurrent(false)];
                    case 7:
                        _a.sent();
                        return [3 /*break*/, 10];
                    case 8:
                        error_13 = _a.sent();
                        showGlobal(displayError(error_13));
                        return [3 /*break*/, 10];
                    case 9:
                        setBusy('eca-cancel-invite', false);
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function joinChallenge() {
        return __awaiter(this, void 0, void 0, function () {
            var code, joined, error_14;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        code = $('eca-code').value.trim().toUpperCase();
                        if (!/^AFRK-[0-9]{4}-[0-9]{4}$/.test(code)) {
                            feedback('eca-join-feedback', 'Enter the full code in this format: AFRK-XXXX-XXXX.', 'error');
                            return [2 /*return*/];
                        }
                        setBusy('eca-join', true, 'Checking challenge…');
                        feedback('eca-join-feedback', '');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_challenge_accept_code', { p_password: state.password, p_challenge_code: code })];
                    case 2:
                        joined = _a.sent();
                        if ((joined === null || joined === void 0 ? void 0 : joined.ok) === false)
                            throw new Error(joined.message || 'This challenge could not be accepted.');
                        $('eca-code').value = '';
                        feedback('eca-join-feedback', (joined === null || joined === void 0 ? void 0 : joined.message) || 'Challenge accepted. Your shared exam countdown has started.', 'success');
                        state.challengeCode = '';
                        return [4 /*yield*/, Promise.all([loadInvitations(false), loadCurrent(false)])];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_14 = _a.sent();
                        feedback('eca-join-feedback', displayError(error_14), 'error');
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy('eca-join', false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function loadCurrent(silent) {
        return __awaiter(this, void 0, void 0, function () {
            var result, serverTime, next, signature, before, after, error_15;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, rpc('edu_challenge_current', { p_password: state.password })];
                    case 1:
                        result = _a.sent();
                        if (result === null || result === void 0 ? void 0 : result.server_now) {
                            serverTime = Date.parse(result.server_now);
                            if (Number.isFinite(serverTime))
                                state.serverOffsetMs = serverTime - Date.now();
                        }
                        if (!(result === null || result === void 0 ? void 0 : result.active)) {
                            state.challenge = null;
                            $('eca-current').hidden = true;
                            unsubscribeChallengeRealtime();
                            state.currentTurnQuestionId = null;
                            state.currentTurnAnswer = '';
                            return [2 /*return*/, true];
                        }
                        next = result.challenge;
                        if (!next)
                            return [2 /*return*/, true];
                        if (['waiting', 'active'].includes(next.status))
                            subscribeChallengeRealtime(next.id);
                        else
                            unsubscribeChallengeRealtime();
                        if (!state.challenge || state.challenge.id !== next.id) {
                            state.challengeCode = state.challengeCode || getStoredCode(next.id);
                            state.challenge = next;
                            state.currentIndex = 0;
                            renderChallenge();
                        }
                        else {
                            signature = function (c) { var _a, _b, _c, _d, _e; return [c.status, c.is_me_submitted, c.creator_submitted, c.opponent_submitted, c.opponent_id, c.winner_id, ((_a = c.turn_state) === null || _a === void 0 ? void 0 : _a.turn_number) || 0, ((_b = c.turn_state) === null || _b === void 0 ? void 0 : _b.current_student_id) || '', ((_c = c.turn_state) === null || _c === void 0 ? void 0 : _c.current_question_id) || '', ((_e = (_d = c.turn_state) === null || _d === void 0 ? void 0 : _d.last_feedback) === null || _e === void 0 ? void 0 : _e.question_id) || '', c.my_answered_count || 0, c.opponent_answered_count || 0, c.my_marks || 0, c.opponent_marks || 0, c.my_score || 0, c.opponent_score || 0].join('|'); };
                            before = signature(state.challenge);
                            after = signature(next);
                            state.challenge = next;
                            if (before !== after) {
                                renderChallenge();
                                if (['completed', 'forfeited'].includes(next.status)) {
                                    void loadLeaderboard();
                                    void loadStats();
                                    void loadChallengeHistory();
                                }
                            }
                            else if (next.status === 'active')
                                updateCountdown();
                            else if (!silent)
                                renderChallenge();
                        }
                        updateStatsFromChallenge(next);
                        return [2 /*return*/, true];
                    case 2:
                        error_15 = _a.sent();
                        if (!silent)
                            showGlobal(displayError(error_15));
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function getStoredCode(id) { try {
        return sessionStorage.getItem("edu_challenge_code_".concat(id)) || '';
    }
    catch (_) {
        return '';
    } }
    function renderChallenge() {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        var c = state.challenge;
        var host = $('eca-current-host');
        if (!c) {
            $('eca-current').hidden = true;
            return;
        }
        $('eca-current').hidden = false;
        if (c.status === 'waiting') {
            stopCompetitionMusic(false);
            var invite = state.invitations.find(function (item) { return item.challenge_id === c.id; });
            if ((invite === null || invite === void 0 ? void 0 : invite.invite_mode) === 'instant') {
                var code = state.challengeCode || getStoredCode(c.id);
                var incoming = invite.direction === 'incoming';
                host.innerHTML = incoming ? "<div class=\"eca-room-head\"><div><span class=\"eca-eyebrow\">INSTANT COMPETITION INVITATION</span><h2>Challenge from @".concat(escapeHtml(invite.other_username || 'your friend'), "</h2><p>Enter the private AFRK code from your invitation or Frnxup direct message to accept and start the shared countdown.</p></div><span class=\"eca-status waiting\">WAITING</span></div><div class=\"eca-room-summary\"><span>").concat(escapeHtml(c.exam_code), "</span><span>").concat(Number(c.question_count), " questions</span><span>").concat(Number(c.duration_minutes), " minute countdown</span></div><div class=\"eca-room-actions\"><button id=\"eca-accept-current-instant\" class=\"eca-btn eca-primary\" type=\"button\">Accept challenge & enter code</button></div><div id=\"eca-current-instant-code-wrap\"></div>") : "<div class=\"eca-room-head\"><div><span class=\"eca-eyebrow\">INSTANT CHALLENGE SENT</span><h2>Waiting for @".concat(escapeHtml(invite.other_username || 'your friend'), "</h2><p>Your friend has received an in-app invitation and a direct message containing the code. The exam starts as soon as they accept.</p></div><span class=\"eca-status waiting\">WAITING</span></div><div class=\"eca-invite-code\"><small>PRIVATE CHALLENGE CODE</small><strong>").concat(code ? escapeHtml(code) : 'AFRK-••••-••••', "</strong><div>").concat(code ? '<button id="eca-copy-code" class="eca-btn eca-outline" type="button">Copy code</button><button id="eca-share-code" class="eca-btn eca-primary" type="button">Share code</button>' : '<span class="eca-muted">The code is sent directly to your friend. It is shown to you only in the creation session.</span>', "</div></div><div class=\"eca-room-summary\"><span>").concat(escapeHtml(c.exam_code), "</span><span>").concat(Number(c.question_count), " questions</span><span>").concat(Number(c.duration_minutes), " minute countdown</span></div><div class=\"eca-room-actions\"><button id=\"eca-cancel-invite\" class=\"eca-btn eca-danger\" type=\"button\">Cancel invitation</button></div>");
                (_a = $('eca-accept-current-instant')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', showCurrentInstantCodeForm);
                (_b = $('eca-copy-code')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', copyCode);
                (_c = $('eca-share-code')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', shareCode);
                (_d = $('eca-cancel-invite')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', cancelInvitation);
                stopTimer();
                return;
            }
            if (!invite) {
                var code = state.challengeCode;
                host.innerHTML = "<div class=\"eca-room-head\"><div><span class=\"eca-eyebrow\">CODE-BASED INVITATION</span><h2>Waiting for your challenger</h2><p>Your Frnxup friend can still use the AFRK code for this older invitation.</p></div><span class=\"eca-status waiting\">WAITING</span></div><div class=\"eca-invite-code\"><small>YOUR PRIVATE CHALLENGE CODE</small><strong>".concat(code ? escapeHtml(code) : 'AFRK-••••-••••', "</strong><div>").concat(code ? '<button id="eca-copy-code" class="eca-btn eca-outline" type="button">Copy code</button><button id="eca-share-code" class="eca-btn eca-primary" type="button">Share invitation</button>' : '<span class="eca-muted">The code is shown only once. If unavailable, cancel this invitation and create a new one.</span>', "</div></div><div class=\"eca-room-summary\"><span>").concat(escapeHtml(c.exam_code), "</span><span>").concat(Number(c.question_count), " questions</span><span>").concat(Number(c.duration_minutes), " minute countdown</span></div><div class=\"eca-room-actions\">").concat(c.is_creator ? '<button id="eca-cancel-invite" class="eca-btn eca-danger" type="button">Cancel invitation</button>' : '', "</div>");
                (_e = $('eca-copy-code')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', copyCode);
                (_f = $('eca-share-code')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', shareCode);
                (_g = $('eca-cancel-invite')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', cancelInvitation);
                stopTimer();
                return;
            }
            var scheduled = (invite === null || invite === void 0 ? void 0 : invite.scheduled_at) ? new Date(invite.scheduled_at).toLocaleString() : '';
            var statusText = (invite === null || invite === void 0 ? void 0 : invite.status) === 'accepted' ? 'The challenge is confirmed. It starts automatically at the agreed time.' : (invite === null || invite === void 0 ? void 0 : invite.status) === 'reschedule_requested' ? (invite.direction === 'outgoing' ? 'Your friend suggested a different time. Review it in Quiz invitations & schedules.' : 'Your proposed new time is awaiting confirmation.') : ((invite === null || invite === void 0 ? void 0 : invite.direction) === 'incoming' ? 'You received this invitation. Accept it or suggest another time in the notification below.' : 'Invitation sent. Waiting for your friend to accept or suggest another time.');
            var target = (invite === null || invite === void 0 ? void 0 : invite.other_username) ? "@".concat(invite.other_username) : 'your invited friend';
            host.innerHTML = "<div class=\"eca-room-head\"><div><span class=\"eca-eyebrow\">SCHEDULED QUIZ CHALLENGE</span><h2>Challenge with ".concat(escapeHtml(target), "</h2><p>").concat(escapeHtml(statusText), "</p></div><span class=\"eca-status waiting\">").concat(escapeHtml(((invite === null || invite === void 0 ? void 0 : invite.status) || 'waiting').replaceAll('_', ' ').toUpperCase()), "</span></div>\n        <div class=\"eca-invite-code\"><small>AGREED QUIZ START TIME</small><strong class=\"eca-scheduled-display\">").concat(scheduled ? escapeHtml(scheduled) : 'Waiting for invitation details', "</strong><div><span class=\"eca-muted\">Both students will see the same server-controlled countdown when the scheduled start time arrives.</span></div></div>\n        <div class=\"eca-room-summary\"><span>").concat(escapeHtml(c.exam_code), "</span><span>").concat(Number(c.question_count), " questions</span><span>").concat(Number(c.duration_minutes), " minute countdown</span>").concat(invite ? "<span>".concat(escapeHtml(invite.status.replaceAll('_', ' ')), "</span>") : '', "</div>\n        <div class=\"eca-room-actions\">").concat(c.is_creator ? '<button id="eca-cancel-invite" class="eca-btn eca-danger" type="button">Cancel invitation</button>' : '', "</div>");
            (_h = $('eca-cancel-invite')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', cancelInvitation);
            stopTimer();
        }
        else if (c.status === 'active') {
            renderMatch();
            startCountdown();
            if (state.lastAutoOpenedChallengeId !== c.id) {
                state.lastAutoOpenedChallengeId = c.id;
                requestAnimationFrame(function () { var _a; return (_a = $('eca-current')) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
            }
        }
        else if (c.status === 'completed' || c.status === 'forfeited') {
            renderResult();
            stopTimer();
            stopCompetitionMusic(false);
            state.challengeCode = '';
            try {
                sessionStorage.removeItem("edu_challenge_code_".concat(c.id));
            }
            catch (_) { }
        }
        else if (c.status === 'expired' || c.status === 'cancelled') {
            host.innerHTML = "<div class=\"eca-result-banner neutral\"><span>\u231B</span><div><h2>Challenge ".concat(c.status, "</h2><p>This invitation is no longer active. Create a new challenge or enter another student's code.</p></div></div>");
            stopTimer();
            stopCompetitionMusic(false);
        }
    }
    function copyCode() {
        return __awaiter(this, void 0, void 0, function () {
            var _8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.challengeCode)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, navigator.clipboard.writeText(state.challengeCode)];
                    case 2:
                        _a.sent();
                        feedback('eca-create-feedback', 'Challenge code copied.', 'success');
                        return [3 /*break*/, 4];
                    case 3:
                        _8 = _a.sent();
                        window.prompt('Copy your challenge code:', state.challengeCode);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function shareCode() {
        return __awaiter(this, void 0, void 0, function () {
            var text, inviteUrl, error_16;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.challengeCode)
                            return [2 /*return*/];
                        text = "Join my EDU-AFRIKA exam challenge on Frnxup. Open the invitation and accept with this private code: ".concat(state.challengeCode);
                        inviteUrl = new URL('/Edu-Afrika/challenges.html', location.origin);
                        inviteUrl.searchParams.set('mode', 'instant');
                        inviteUrl.searchParams.set('code', state.challengeCode);
                        if (!navigator.share) return [3 /*break*/, 7];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 6]);
                        return [4 /*yield*/, navigator.share({ title: 'EDU-AFRIKA Challenge', text: text, url: inviteUrl.href })];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 3:
                        error_16 = _a.sent();
                        if (!((error_16 === null || error_16 === void 0 ? void 0 : error_16.name) !== 'AbortError')) return [3 /*break*/, 5];
                        return [4 /*yield*/, copyCode()];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5: return [3 /*break*/, 6];
                    case 6: return [3 /*break*/, 9];
                    case 7: return [4 /*yield*/, copyCode()];
                    case 8:
                        _a.sent();
                        _a.label = 9;
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function eduAvatarMarkup(key) {
        var gradientId = "eca-avatar-gradient-".concat(key);
        return "<svg viewBox=\"0 0 100 100\" class=\"eca-avatar-illustration\" aria-hidden=\"true\" focusable=\"false\"><defs><linearGradient id=\"".concat(gradientId, "\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6E4A91\"/><stop offset=\"1\" stop-color=\"#2E1A43\"/></linearGradient></defs><circle cx=\"50\" cy=\"50\" r=\"49\" fill=\"url(#").concat(gradientId, ")\"/><circle cx=\"50\" cy=\"39\" r=\"16\" fill=\"#F5EAFB\"/><path d=\"M18 88c3-19 15-29 32-29s29 10 32 29\" fill=\"#F5EAFB\"/><path d=\"M20 28 50 13l30 15-30 15z\" fill=\"#E8C46B\"/><path d=\"M36 36v9c8 7 20 7 28 0v-9L50 43z\" fill=\"#D5A94D\"/><path d=\"M79 29v19\" stroke=\"#E8C46B\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"79\" cy=\"50\" r=\"3\" fill=\"#E8C46B\"/></svg>");
    }
    function setPlayerAvatar(slot, url, name) {
        var host = document.querySelector("[data-player-avatar=\"".concat(slot, "\"]"));
        if (!host)
            return;
        host.replaceChildren();
        if (url) {
            var img = document.createElement('img');
            img.src = url;
            img.alt = "".concat(name, " profile picture");
            img.loading = 'eager';
            img.decoding = 'async';
            img.addEventListener('error', function () { host.innerHTML = eduAvatarMarkup(slot); }, { once: true });
            host.appendChild(img);
        }
        else
            host.innerHTML = eduAvatarMarkup(slot);
        host.setAttribute('aria-label', "".concat(name, " profile picture"));
    }
    function hydrateMatchAvatars(challenge) {
        return __awaiter(this, void 0, void 0, function () {
            var challengeId, cached, meName_1, opponentName_1, myId, opponentId, ids, profiles, _a, data, error, error_17, byId, mine, opponent, meName, opponentName, meUrl, opponentUrl, _9, _10, meNameNode, opponentNameNode;
            var _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        challengeId = challenge === null || challenge === void 0 ? void 0 : challenge.id;
                        if (!challengeId)
                            return [2 /*return*/];
                        if (((_b = state.matchProfiles) === null || _b === void 0 ? void 0 : _b.challengeId) === challengeId) {
                            cached = state.matchProfiles;
                            setPlayerAvatar('me', cached.meUrl, cached.meName);
                            setPlayerAvatar('opponent', cached.opponentUrl, cached.opponentName);
                            meName_1 = document.querySelector('[data-player-name="me"]');
                            if (meName_1)
                                meName_1.textContent = cached.meName;
                            opponentName_1 = document.querySelector('[data-player-name="opponent"]');
                            if (opponentName_1)
                                opponentName_1.textContent = cached.opponentName;
                            return [2 /*return*/];
                        }
                        myId = (_c = state.user) === null || _c === void 0 ? void 0 : _c.id;
                        opponentId = challenge.creator_id === myId ? challenge.opponent_id : challenge.creator_id;
                        ids = [myId, opponentId].filter(Boolean);
                        profiles = [];
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids)];
                    case 2:
                        _a = _f.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        profiles = data || [];
                        return [3 /*break*/, 4];
                    case 3:
                        error_17 = _f.sent();
                        console.warn('Could not load competitor profile photos:', displayError(error_17));
                        return [3 /*break*/, 4];
                    case 4:
                        if (((_d = state.challenge) === null || _d === void 0 ? void 0 : _d.id) !== challengeId)
                            return [2 /*return*/];
                        byId = new Map(profiles.map(function (profile) { return [profile.id, profile]; }));
                        mine = byId.get(myId) || state.profile || {};
                        opponent = byId.get(opponentId) || {};
                        meName = mine.display_name || mine.username || state.displayName || 'You';
                        opponentName = opponent.display_name || opponent.username || challenge.opponent_name || 'Opponent';
                        meUrl = '', opponentUrl = '';
                        _f.label = 5;
                    case 5:
                        _f.trys.push([5, 8, , 9]);
                        if (!mine.avatar_path) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.mediaUrl(mine.avatar_path)];
                    case 6:
                        meUrl = _f.sent();
                        _f.label = 7;
                    case 7: return [3 /*break*/, 9];
                    case 8:
                        _9 = _f.sent();
                        return [3 /*break*/, 9];
                    case 9:
                        _f.trys.push([9, 12, , 13]);
                        if (!opponent.avatar_path) return [3 /*break*/, 11];
                        return [4 /*yield*/, FX.mediaUrl(opponent.avatar_path)];
                    case 10:
                        opponentUrl = _f.sent();
                        _f.label = 11;
                    case 11: return [3 /*break*/, 13];
                    case 12:
                        _10 = _f.sent();
                        return [3 /*break*/, 13];
                    case 13:
                        if (((_e = state.challenge) === null || _e === void 0 ? void 0 : _e.id) !== challengeId)
                            return [2 /*return*/];
                        state.matchProfiles = { challengeId: challengeId, meUrl: meUrl, opponentUrl: opponentUrl, meName: meName, opponentName: opponentName };
                        setPlayerAvatar('me', meUrl, meName);
                        setPlayerAvatar('opponent', opponentUrl, opponentName);
                        meNameNode = document.querySelector('[data-player-name="me"]');
                        if (meNameNode)
                            meNameNode.textContent = meName;
                        opponentNameNode = document.querySelector('[data-player-name="opponent"]');
                        if (opponentNameNode)
                            opponentNameNode.textContent = opponentName;
                        return [2 /*return*/];
                }
            });
        });
    }
    function playCompetitionTone(frequency, duration, type, volume) {
        var ctx = state.musicContext, master = state.musicMaster;
        if (!ctx || !master)
            return;
        var now = ctx.currentTime;
        var oscillator = ctx.createOscillator();
        var gain = ctx.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.02);
    }
    function playCompetitionMusicStep() {
        var notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 587.33, 659.25, 783.99, 698.46, 659.25, 587.33, 493.88];
        var bass = [130.81, 130.81, 164.81, 164.81, 146.83, 146.83, 196.00, 196.00];
        var step = state.musicStep++ % notes.length;
        playCompetitionTone(notes[step], 0.48, 'triangle', 0.042);
        if (step % 2 === 0)
            playCompetitionTone(bass[Math.floor(step / 2) % bass.length], 0.62, 'sine', 0.018);
    }
    function setCompetitionMusic(enabled_1) {
        return __awaiter(this, arguments, void 0, function (enabled, persist) {
            var toggle, caption, AudioContextClass, error_18;
            if (persist === void 0) { persist = true; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        toggle = $('eca-music-toggle');
                        caption = $('eca-music-caption');
                        if (!enabled) {
                            state.musicEnabled = false;
                            state.musicBlocked = false;
                            if (persist)
                                state.musicUserDisabled = true;
                            if (state.musicTimer)
                                clearInterval(state.musicTimer);
                            state.musicTimer = null;
                            if (state.musicMaster && state.musicContext) {
                                try {
                                    state.musicMaster.gain.setTargetAtTime(0.0001, state.musicContext.currentTime, 0.08);
                                }
                                catch (_) { }
                            }
                            if (persist) {
                                try {
                                    localStorage.setItem('frnxup_edu_competition_music', 'off');
                                }
                                catch (_) { }
                            }
                            if (toggle)
                                toggle.checked = false;
                            if (caption)
                                caption.textContent = 'Music off';
                            return [2 /*return*/];
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        AudioContextClass = window.AudioContext || window.webkitAudioContext;
                        if (!AudioContextClass)
                            throw new Error('Audio playback is not supported by this browser.');
                        if (!state.musicContext) {
                            state.musicContext = new AudioContextClass();
                            state.musicMaster = state.musicContext.createGain();
                            state.musicMaster.gain.value = 0.0001;
                            state.musicMaster.connect(state.musicContext.destination);
                        }
                        return [4 /*yield*/, state.musicContext.resume()];
                    case 2:
                        _a.sent();
                        state.musicMaster.gain.cancelScheduledValues(state.musicContext.currentTime);
                        state.musicMaster.gain.setTargetAtTime(0.34, state.musicContext.currentTime, 0.12);
                        state.musicEnabled = true;
                        state.musicBlocked = false;
                        if (persist)
                            state.musicUserDisabled = false;
                        if (!state.musicTimer) {
                            state.musicStep = 0;
                            playCompetitionMusicStep();
                            state.musicTimer = setInterval(playCompetitionMusicStep, 620);
                        }
                        if (persist) {
                            try {
                                localStorage.setItem('frnxup_edu_competition_music', 'on');
                            }
                            catch (_) { }
                        }
                        if (toggle)
                            toggle.checked = true;
                        if (caption)
                            caption.textContent = 'Music on';
                        return [3 /*break*/, 4];
                    case 3:
                        error_18 = _a.sent();
                        state.musicEnabled = false;
                        state.musicBlocked = true;
                        if (toggle)
                            toggle.checked = false;
                        if (caption)
                            caption.textContent = 'Tap to enable music';
                        if (!persist)
                            console.info('Competition music needs a tap to start:', displayError(error_18));
                        else if (caption)
                            caption.textContent = 'Music unavailable — tap to retry';
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function stopCompetitionMusic(closeContext) {
        if (closeContext === void 0) { closeContext = false; }
        if (state.musicTimer)
            clearInterval(state.musicTimer);
        state.musicTimer = null;
        if (state.musicMaster && state.musicContext) {
            try {
                state.musicMaster.gain.setTargetAtTime(0.0001, state.musicContext.currentTime, 0.08);
            }
            catch (_) { }
        }
        if (closeContext && state.musicContext) {
            try {
                void state.musicContext.close();
            }
            catch (_) { }
            state.musicContext = null;
            state.musicMaster = null;
        }
    }
    function chooseCompetitionVoice() {
        if (!('speechSynthesis' in window))
            return null;
        var voices = window.speechSynthesis.getVoices() || [];
        return voices.find(function (v) { return /^en-NG$/i.test(v.lang); })
            || voices.find(function (v) { return /^en-GB$/i.test(v.lang); })
            || voices.find(function (v) { return /^en(-|$)/i.test(v.lang); })
            || null;
    }
    function pumpVoiceQueue() {
        if (!state.voiceEnabled || !state.voiceUnlocked || state.voiceSpeaking || !state.voiceQueue.length)
            return;
        if (!('speechSynthesis' in window))
            return;
        var text = state.voiceQueue.shift();
        var utterance = new SpeechSynthesisUtterance(text);
        var voice = chooseCompetitionVoice();
        if (voice)
            utterance.voice = voice;
        utterance.lang = (voice === null || voice === void 0 ? void 0 : voice.lang) || 'en-GB';
        utterance.rate = 0.96;
        utterance.pitch = 1;
        utterance.volume = 1;
        state.voiceSpeaking = true;
        if (state.musicMaster && state.musicContext && state.musicEnabled) {
            try {
                state.musicMaster.gain.setTargetAtTime(0.065, state.musicContext.currentTime, 0.12);
            }
            catch (_) { }
        }
        var finish = function () {
            state.voiceSpeaking = false;
            if (state.musicMaster && state.musicContext && state.musicEnabled) {
                try {
                    state.musicMaster.gain.setTargetAtTime(0.34, state.musicContext.currentTime, 0.22);
                }
                catch (_) { }
            }
            pumpVoiceQueue();
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        try {
            window.speechSynthesis.speak(utterance);
        }
        catch (_) {
            finish();
        }
    }
    function enqueueVoice(text) {
        if (!state.voiceEnabled || !text || !('speechSynthesis' in window))
            return;
        state.voiceQueue.push(String(text));
        pumpVoiceQueue();
    }
    function unlockCompetitionVoice() {
        var _a;
        if (!state.voiceUnlocked) {
            state.voiceUnlocked = true;
            try {
                (_a = window.speechSynthesis) === null || _a === void 0 ? void 0 : _a.resume();
            }
            catch (_) { }
            pumpVoiceQueue();
        }
        // The first tap can happen on the login screen, before the competition
        // audio context is created. Keep listening for genuine user gestures so
        // browser-blocked music can be resumed once the Arena is actually open.
        if (state.musicBlocked && !state.musicUserDisabled)
            void setCompetitionMusic(true, false);
    }
    function stopCompetitionVoice() {
        state.voiceQueue.length = 0;
        state.voiceSpeaking = false;
        if ('speechSynthesis' in window) {
            try {
                window.speechSynthesis.cancel();
            }
            catch (_) { }
        }
        if (state.musicMaster && state.musicContext && state.musicEnabled) {
            try {
                state.musicMaster.gain.setTargetAtTime(0.34, state.musicContext.currentTime, 0.18);
            }
            catch (_) { }
        }
    }
    function setCompetitionVoice(enabled, persist) {
        var _a;
        if (persist === void 0) { persist = true; }
        state.voiceEnabled = !!enabled;
        if (persist) {
            try {
                localStorage.setItem('frnxup_edu_competition_voice', enabled ? 'on' : 'off');
            }
            catch (_) { }
        }
        var toggle = $('eca-voice-toggle');
        if (toggle)
            toggle.checked = state.voiceEnabled;
        document.querySelectorAll('.eca-voice-label').forEach(function (label) { label.textContent = state.voiceEnabled ? 'Voice on' : 'Voice off'; });
        if (!state.voiceEnabled)
            stopCompetitionVoice();
        else if (!('speechSynthesis' in window)) {
            state.voiceEnabled = false;
            if (toggle)
                toggle.checked = false;
            showGlobal('Question voice is not supported by this browser. Your written questions and answer options remain available.', 'warning');
        }
        else {
            try {
                window.speechSynthesis.resume();
            }
            catch (_) { }
            ;
            if (((_a = state.challenge) === null || _a === void 0 ? void 0 : _a.status) === 'active' && ['same', 'half'].includes(state.challenge.competition_format)) {
                state.lastAnnouncedTurnKey = '';
                handleTurnAnnouncements(state.challenge);
            }
        }
    }
    function questionSpeechText(q) {
        var options = Array.isArray(q === null || q === void 0 ? void 0 : q.options) ? q.options : [];
        var choices = options.map(function (option, index) {
            var key = typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index));
            var text = typeof option === 'string' ? option : option.text;
            return "".concat(key, ". ").concat(text || '');
        }).join('. ');
        return "".concat(subjectName(q === null || q === void 0 ? void 0 : q.subject_code), ". Question ").concat((q === null || q === void 0 ? void 0 : q.order) || '', ". ").concat((q === null || q === void 0 ? void 0 : q.question) || '', ". ").concat(choices ? "Answer options. ".concat(choices) : '');
    }
    function readCompetitionQuestion(q) {
        var _a;
        if (!q || !state.voiceEnabled)
            return;
        var key = "".concat(((_a = state.challenge) === null || _a === void 0 ? void 0 : _a.id) || '', ":").concat(q.id || q.order || '');
        if (state.lastSpokenQuestionKey === key)
            return;
        state.lastSpokenQuestionKey = key;
        enqueueVoice(questionSpeechText(q));
    }
    function handleTurnAnnouncements(c) {
        var _a;
        var turn = c === null || c === void 0 ? void 0 : c.turn_state;
        if (!turn)
            return;
        var feedbackRow = turn.last_feedback;
        if (feedbackRow && feedbackRow.my_correct !== undefined && feedbackRow.my_correct !== null) {
            var feedbackKey = "".concat(c.id, ":").concat(feedbackRow.question_id, ":").concat(feedbackRow.my_correct);
            if (feedbackKey !== state.lastFeedbackAnnouncedKey) {
                state.lastFeedbackAnnouncedKey = feedbackKey;
                if (feedbackRow.timed_out)
                    enqueueVoice('Your answering time is over. The next turn is beginning.');
                else if (feedbackRow.my_correct === true)
                    enqueueVoice('Correct answer.');
                else
                    enqueueVoice("Not quite. The correct answer is ".concat(feedbackRow.correct_answer || 'shown on your screen', "."));
                if (feedbackRow.explanation)
                    enqueueVoice("Explanation. ".concat(feedbackRow.explanation));
            }
        }
        if (!turn.current_student_id)
            return;
        var turnKey = "".concat(c.id, ":").concat(turn.turn_number, ":").concat(turn.current_student_id);
        if (turnKey === state.lastAnnouncedTurnKey)
            return;
        state.lastAnnouncedTurnKey = turnKey;
        if (turn.is_my_turn) {
            enqueueVoice('It is your turn.');
            var q = (_a = c.questions) === null || _a === void 0 ? void 0 : _a[0];
            if (q)
                enqueueVoice(questionSpeechText(q));
        }
        else {
            enqueueVoice('Wait, it is not your turn.');
            enqueueVoice('Your opponent is now answering.');
        }
    }
    function renderMatch() {
        var c = state.challenge;
        if ((c === null || c === void 0 ? void 0 : c.competition_format) === 'same' || (c === null || c === void 0 ? void 0 : c.competition_format) === 'half')
            renderTurnMatch();
        else
            renderLegacyMatch();
    }
    function turnDraftKey(challengeId, questionId) { return "frnxup_edu_challenge_draft_".concat(challengeId, "_").concat(questionId); }
    function readTurnDraft(challengeId, questionId) {
        if (state.currentTurnQuestionId === questionId)
            return state.currentTurnAnswer;
        try {
            return localStorage.getItem(turnDraftKey(challengeId, questionId)) || '';
        }
        catch (_) {
            return '';
        }
    }
    function saveTurnDraft(challengeId, questionId, answer) {
        state.currentTurnQuestionId = questionId;
        state.currentTurnAnswer = answer;
        try {
            localStorage.setItem(turnDraftKey(challengeId, questionId), answer);
        }
        catch (_) { }
    }
    function renderTurnMatch() {
        var _a, _b, _c, _d, _e, _f, _g, _h;
        var c = state.challenge;
        var turn = c.turn_state || {};
        var host = $('eca-current-host');
        var myTurn = turn.is_my_turn === true;
        var q = myTurn ? (_a = c.questions) === null || _a === void 0 ? void 0 : _a[0] : null;
        var myDone = Number(turn.my_completed_count || 0);
        var opponentDone = Number(turn.opponent_completed_count || 0);
        var myTotal = Number(turn.my_question_count || c.my_question_count || 0);
        var opponentTotal = Number(turn.opponent_question_count || myTotal);
        var timeout = Number(c.turn_timeout_seconds || 60);
        var playerText = myTurn ? 'YOUR TURN' : turn.current_student_id ? 'OPPONENT’S TURN' : 'PREPARING NEXT TURN';
        var opponentTurn = !myTurn && !!turn.current_student_id;
        var myMarks = Number(c.my_marks || 0), myPossible = Number(c.my_possible_marks || 0);
        var opponentMarks = Number(c.opponent_marks || 0), opponentPossible = Number(c.opponent_possible_marks || 0);
        var myPercent = Number(c.my_score || 0), opponentPercent = Number(c.opponent_score || 0);
        host.innerHTML = "<div id=\"eca-connection-status\" class=\"eca-connection-status\" role=\"status\" aria-live=\"polite\" hidden></div><div class=\"eca-room-head\"><div><span class=\"eca-eyebrow\">LIVE TURN-BY-TURN COMPETITION</span><h2>".concat(escapeHtml(c.exam_code), " challenge</h2><p>").concat(c.competition_format === 'same' ? 'Both students answer the same paper, one at a time.' : 'Each student answers their allocated half, one question per turn.', "</p></div><div class=\"eca-live-side\"><label class=\"eca-music-control\" for=\"eca-music-toggle\"><input id=\"eca-music-toggle\" type=\"checkbox\" ").concat(state.musicEnabled ? 'checked' : '', "><span class=\"eca-music-switch\" aria-hidden=\"true\"></span><span id=\"eca-music-caption\">").concat(state.musicEnabled ? 'Music on' : 'Music off', "</span></label><label class=\"eca-voice-control\" for=\"eca-voice-toggle\"><input id=\"eca-voice-toggle\" type=\"checkbox\" ").concat(state.voiceEnabled ? 'checked' : '', "><span class=\"eca-voice-label\">").concat(state.voiceEnabled ? 'Voice on' : 'Voice off', "</span></label><button id=\"eca-voice-replay\" class=\"eca-btn eca-outline eca-small\" type=\"button\" ").concat(!myTurn || !q ? 'disabled' : '', ">Read again</button><div class=\"eca-live-count\"><small>EXAM TIME LEFT</small><strong id=\"eca-live-timer\">--:--</strong></div></div></div>\n      <div class=\"eca-competition-layout\" aria-label=\"Live competition between two Frnxup students\">\n        <aside class=\"eca-player-rail eca-player-rail-me ").concat(myTurn ? 'is-turn-active' : '', "\" aria-label=\"Your Frnxup profile and score\"><div class=\"eca-player-card\"><div class=\"eca-player-avatar\" data-player-avatar=\"me\">").concat(eduAvatarMarkup('me'), "</div><div class=\"eca-player-details\"><span>YOU \u00B7 ").concat(c.is_creator ? 'CHALLENGER' : 'INVITED STUDENT', "</span><b data-player-name=\"me\">").concat(escapeHtml(state.displayName || 'You'), "</b><small>").concat(myDone, "/").concat(myTotal, " answered</small></div></div><div class=\"eca-player-points\"><small>YOUR POINTS</small><strong>").concat(myMarks.toLocaleString(), "/").concat(myPossible.toLocaleString(), "</strong><small>").concat(myPercent.toFixed(1), "% \u00B7 ").concat(myDone, " completed</small></div></aside>\n        <main class=\"eca-center-stage\"><div class=\"eca-match-strip\"><span>").concat(Number(c.question_count), " total questions</span><span>").concat(timeout, "-second turns</span><span>").concat(playerText, "</span><span>").concat(escapeHtml(c.competition_format === 'same' ? 'Same question paper' : 'Half question paper'), "</span></div>\n          ").concat(myTurn && q ? "<section class=\"eca-turn-indicator is-your-turn\" aria-live=\"polite\"><div><span class=\"eca-eyebrow\">YOUR TURN</span><h3>It is your turn. Answer carefully.</h3><p>Submit your answer before the turn timer reaches zero.</p></div><div class=\"eca-turn-clock\"><small>TURN TIME LEFT</small><strong id=\"eca-turn-timer\">--</strong></div></section>\n            <section class=\"eca-turn-question\"><div class=\"eca-question-meta\"><span>Question ".concat(Number(q.order || turn.current_question_order || 1), " of ").concat(myTotal, "</span><span>").concat(Number(q.marks) || 1, " ").concat(Number(q.marks) === 1 ? 'mark' : 'marks', "</span></div><span class=\"eca-subject-label\">").concat(escapeHtml(subjectName(q.subject_code)), " \u00B7 ").concat(q.question_type === 'mcq' ? 'MULTIPLE CHOICE' : 'FILL IN THE GAP', "</span><h3>").concat(escapeHtml(q.question), "</h3><div id=\"eca-turn-answer-list\" class=\"eca-answer-list\"></div><div class=\"eca-turn-actions\"><button id=\"eca-turn-submit\" class=\"eca-btn eca-primary\" type=\"button\">Submit answer \u2192</button><span class=\"eca-muted\">Once submitted, your answer is locked.</span></div><p id=\"eca-turn-feedback\" class=\"eca-feedback\" aria-live=\"polite\"></p></section>") :
            "<section class=\"eca-turn-indicator is-waiting\" aria-live=\"polite\"><div><span class=\"eca-eyebrow\">".concat(escapeHtml(playerText), "</span><h3>WAIT \u2014 NOT YOUR TURN</h3><p>Please wait while ").concat(escapeHtml(c.opponent_name || 'your opponent'), " answers. Your turn will begin automatically.</p></div><div class=\"eca-turn-clock\"><small>NEXT TURN IN</small><strong id=\"eca-turn-timer\">--</strong></div></section><div class=\"eca-wait-note\">Do not refresh repeatedly. Your competition reconnects automatically if you lose connection. If the active player does not answer before the turn deadline, the unanswered question is recorded and the next turn begins.</div>"), "\n          ").concat(((_b = turn.last_feedback) === null || _b === void 0 ? void 0 : _b.my_correct) !== undefined && ((_c = turn.last_feedback) === null || _c === void 0 ? void 0 : _c.my_correct) !== null ? "<div class=\"eca-turn-feedback ".concat(turn.last_feedback.my_correct ? 'is-correct' : 'is-incorrect', "\"><b>").concat(turn.last_feedback.my_correct ? 'Correct answer.' : 'Review the correct answer', "</b><p>Correct answer: ").concat(escapeHtml(turn.last_feedback.correct_answer || 'Not available'), "</p>").concat(turn.last_feedback.explanation ? "<small>".concat(escapeHtml(turn.last_feedback.explanation), "</small>") : '', "</div>") : '', "\n          <div class=\"eca-forfeit-row\"><span>Leaving or closing the page does not automatically forfeit. Your current turn deadline continues on the server.</span><button id=\"eca-forfeit\" class=\"eca-btn eca-danger\" type=\"button\">Give up / Forfeit</button></div>\n        </main>\n        <aside class=\"eca-player-rail eca-player-rail-opponent ").concat(opponentTurn ? 'is-turn-active' : '', "\" aria-label=\"Opponent Frnxup profile and score\"><div class=\"eca-player-card\"><div class=\"eca-player-avatar\" data-player-avatar=\"opponent\">").concat(eduAvatarMarkup('opponent'), "</div><div class=\"eca-player-details\"><span>OPPONENT</span><b data-player-name=\"opponent\">").concat(escapeHtml(c.opponent_name || 'Opponent'), "</b><small>").concat(opponentDone, "/").concat(opponentTotal, " answered</small></div></div><div class=\"eca-player-points\"><small>OPPONENT POINTS</small><strong>").concat(opponentMarks.toLocaleString(), "/").concat(opponentPossible.toLocaleString(), "</strong><small>").concat(opponentPercent.toFixed(1), "% \u00B7 ").concat(opponentDone, " completed</small></div></aside>\n      </div>");
        (_d = $('eca-music-toggle')) === null || _d === void 0 ? void 0 : _d.addEventListener('change', function (event) { void setCompetitionMusic(event.target.checked, true); });
        (_e = $('eca-voice-toggle')) === null || _e === void 0 ? void 0 : _e.addEventListener('change', function (event) { return setCompetitionVoice(event.target.checked, true); });
        (_f = $('eca-voice-replay')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function () { if (q)
            enqueueVoice(questionSpeechText(q)); });
        (_g = $('eca-forfeit')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', forfeitChallenge);
        (_h = $('eca-turn-submit')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', submitTurnAnswer);
        if (q) {
            if (state.currentTurnQuestionId && state.currentTurnQuestionId !== q.id) {
                try {
                    localStorage.removeItem(turnDraftKey(c.id, state.currentTurnQuestionId));
                }
                catch (_) { }
            }
            var draft_1 = readTurnDraft(c.id, q.id);
            state.currentTurnQuestionId = q.id;
            state.currentTurnAnswer = draft_1;
            var options = Array.isArray(q.options) ? q.options : [];
            $('eca-turn-answer-list').innerHTML = q.question_type === 'mcq'
                ? options.map(function (option, index) {
                    var key = typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index));
                    var text = typeof option === 'string' ? option : option.text;
                    return "<label class=\"eca-answer\"><input type=\"radio\" name=\"eca-turn-answer\" value=\"".concat(escapeHtml(key), "\" ").concat(draft_1 === key ? 'checked' : '', "><span><b>").concat(escapeHtml(key), ".</b> ").concat(escapeHtml(text || ''), "</span></label>");
                }).join('')
                : "<input class=\"eca-input\" id=\"eca-turn-fill-answer\" type=\"text\" maxlength=\"1000\" autocomplete=\"off\" placeholder=\"Type your answer\" value=\"".concat(escapeHtml(draft_1), "\">");
            if (q.question_type === 'mcq')
                $('eca-turn-answer-list').querySelectorAll('input[type="radio"]').forEach(function (input) { return input.addEventListener('change', function () { return saveTurnDraft(c.id, q.id, input.value); }); });
            else
                $('eca-turn-fill-answer').addEventListener('input', function (event) { return saveTurnDraft(c.id, q.id, event.target.value); });
        }
        else if (state.currentTurnQuestionId !== turn.current_question_id) {
            if (state.currentTurnQuestionId) {
                try {
                    localStorage.removeItem(turnDraftKey(c.id, state.currentTurnQuestionId));
                }
                catch (_) { }
            }
            state.currentTurnQuestionId = null;
            state.currentTurnAnswer = '';
        }
        if (state.musicEnabled && !state.musicBlocked)
            void setCompetitionMusic(true, false);
        if (navigator.onLine === false)
            setConnectionStatus(false);
        void hydrateMatchAvatars(c);
        handleTurnAnnouncements(c);
        updateCountdown();
    }
    function submitTurnAnswer() {
        return __awaiter(this, void 0, void 0, function () {
            var c, q, selected, fill, answer, error_19;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        c = state.challenge;
                        q = (_a = c === null || c === void 0 ? void 0 : c.questions) === null || _a === void 0 ? void 0 : _a[0];
                        if (!q || ((_b = c.turn_state) === null || _b === void 0 ? void 0 : _b.is_my_turn) !== true)
                            return [2 /*return*/];
                        selected = document.querySelector('input[name="eca-turn-answer"]:checked');
                        fill = $('eca-turn-fill-answer');
                        answer = q.question_type === 'mcq' ? ((selected === null || selected === void 0 ? void 0 : selected.value) || state.currentTurnAnswer || '') : ((_d = (_c = fill === null || fill === void 0 ? void 0 : fill.value) !== null && _c !== void 0 ? _c : state.currentTurnAnswer) !== null && _d !== void 0 ? _d : '');
                        if (!String(answer).trim() && !confirm('Submit this question without an answer? It will be marked unanswered.'))
                            return [2 /*return*/];
                        setBusy('eca-turn-submit', true, 'Submitting answer…');
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 4, 6, 7]);
                        return [4 /*yield*/, rpc('edu_challenge_submit_turn', {
                                p_password: state.password, p_challenge_id: c.id, p_question_id: q.id, p_answer: String(answer).slice(0, 1000)
                            })];
                    case 2:
                        _e.sent();
                        try {
                            localStorage.removeItem(turnDraftKey(c.id, q.id));
                        }
                        catch (_) { }
                        state.currentTurnAnswer = '';
                        state.currentTurnQuestionId = null;
                        enqueueVoice('Your answer has been submitted.');
                        return [4 /*yield*/, loadCurrent(false)];
                    case 3:
                        _e.sent();
                        return [3 /*break*/, 7];
                    case 4:
                        error_19 = _e.sent();
                        feedback('eca-turn-feedback', displayError(error_19), 'error');
                        return [4 /*yield*/, loadCurrent(true)];
                    case 5:
                        _e.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        setBusy('eca-turn-submit', false);
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function renderLegacyMatch() {
        var _a, _b;
        var c = state.challenge;
        var qs = Array.isArray(c.questions) ? c.questions : [];
        var host = $('eca-current-host');
        if (!qs.length) {
            host.innerHTML = '<p class="eca-muted">Loading the challenge questions…</p>';
            return;
        }
        state.currentIndex = Math.min(state.currentIndex, qs.length - 1);
        var submitted = !!c.is_me_submitted;
        var myLabel = state.displayName || 'You';
        host.innerHTML = "<div class=\"eca-room-head\"><div><span class=\"eca-eyebrow\">LIVE HEAD-TO-HEAD</span><h2>".concat(escapeHtml(c.exam_code), " challenge</h2><p>Compete fairly, answer carefully and watch the shared countdown.</p></div><div class=\"eca-live-side\"><label class=\"eca-music-control\" for=\"eca-music-toggle\"><input id=\"eca-music-toggle\" type=\"checkbox\" ").concat(state.musicEnabled ? 'checked' : '', "><span class=\"eca-music-switch\" aria-hidden=\"true\"></span><span id=\"eca-music-caption\">").concat(state.musicEnabled ? 'Music on' : 'Music off', "</span></label><label class=\"eca-voice-control\" for=\"eca-voice-toggle\"><input id=\"eca-voice-toggle\" type=\"checkbox\" ").concat(state.voiceEnabled ? 'checked' : '', "><span class=\"eca-voice-label\">").concat(state.voiceEnabled ? 'Voice on' : 'Voice off', "</span></label><button id=\"eca-voice-replay\" class=\"eca-btn eca-outline eca-small\" type=\"button\">Read again</button><div class=\"eca-live-count\"><small>TIME LEFT</small><strong id=\"eca-live-timer\">--:--</strong></div></div></div>\n      <div class=\"eca-player-pair\" aria-label=\"Students competing\"><div class=\"eca-player-card\"><div class=\"eca-player-avatar\" data-player-avatar=\"me\">").concat(eduAvatarMarkup('me'), "</div><div class=\"eca-player-details\"><span>YOU \u00B7 ").concat(c.is_creator ? 'CHALLENGER' : 'INVITED STUDENT', "</span><b data-player-name=\"me\">").concat(escapeHtml(myLabel), "</b></div></div><div class=\"eca-player-vs\">VS</div><div class=\"eca-player-card eca-player-opponent\"><div class=\"eca-player-avatar\" data-player-avatar=\"opponent\">").concat(eduAvatarMarkup('opponent'), "</div><div class=\"eca-player-details\"><span>OPPONENT</span><b data-player-name=\"opponent\">").concat(escapeHtml(c.opponent_name || 'Opponent'), "</b></div></div></div>\n      <div class=\"eca-match-strip\"><span>").concat(Number(c.question_count), " questions</span><span>").concat(Number(c.duration_minutes), " minutes</span><span>").concat(submitted ? 'Your answers submitted' : 'Your answers auto-save', "</span><span>").concat(c.creator_submitted || c.opponent_submitted ? 'One player has submitted' : '', "</span></div>\n      <div class=\"eca-match-grid\"><aside class=\"eca-question-nav\"><b>Questions</b><div id=\"eca-question-nav\">").concat(qs.map(function (q, i) { return "<button type=\"button\" data-index=\"".concat(i, "\" class=\"").concat(i === state.currentIndex ? 'is-current' : '', " ").concat(String(q.answer || '').trim() ? 'is-answered' : '', "\">").concat(i + 1, "</button>"); }).join(''), "</div><small>Purple = answered</small></aside>\n        <div class=\"eca-question-stage\"><div class=\"eca-question-meta\"><span id=\"eca-question-position\"></span><span id=\"eca-question-mark\"></span></div><div id=\"eca-question-card\" class=\"eca-question-card\"></div><div class=\"eca-question-controls\"><button id=\"eca-prev\" class=\"eca-btn eca-outline\" type=\"button\">\u2190 Previous</button><button id=\"eca-next\" class=\"eca-btn eca-primary\" type=\"button\">Next \u2192</button></div>\n        <div class=\"eca-submit-row\"><span id=\"eca-answer-count\"></span><button id=\"eca-submit\" class=\"eca-btn eca-submit\" type=\"button\" ").concat(submitted ? 'disabled' : '', ">").concat(submitted ? 'Answers submitted ✓' : 'Submit my answers', "</button></div><p id=\"eca-save-note\" class=\"eca-feedback\" aria-live=\"polite\"></p></div></div>\n      ").concat(submitted ? '<div class="eca-wait-note">Your answers are locked. You will see the final score when your opponent submits or the countdown ends.</div>' : '<div class="eca-warning-note">You can give up at any time. Giving up immediately awards the win to your opponent, even if your score is higher.</div>', "\n      <div class=\"eca-forfeit-row\"><span>Leaving or closing this page does not automatically count as giving up. Use the button below to forfeit.</span><button id=\"eca-forfeit\" class=\"eca-btn eca-danger\" type=\"button\">Give up / Forfeit</button></div>");
        $('eca-music-toggle').addEventListener('change', function (event) { void setCompetitionMusic(event.target.checked, true); });
        (_a = $('eca-voice-toggle')) === null || _a === void 0 ? void 0 : _a.addEventListener('change', function (event) { return setCompetitionVoice(event.target.checked, true); });
        (_b = $('eca-voice-replay')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { var _a, _b; var q = (_b = (_a = state.challenge) === null || _a === void 0 ? void 0 : _a.questions) === null || _b === void 0 ? void 0 : _b[state.currentIndex]; if (q)
            readCompetitionQuestion(q); });
        if (state.musicEnabled && !state.musicBlocked)
            void setCompetitionMusic(true, false);
        void hydrateMatchAvatars(c);
        host.querySelectorAll('#eca-question-nav button').forEach(function (btn) { return btn.addEventListener('click', function () { flushPending(); state.currentIndex = Number(btn.dataset.index); renderQuestion(); }); });
        $('eca-prev').addEventListener('click', function () { flushPending(); state.currentIndex = Math.max(0, state.currentIndex - 1); renderQuestion(); });
        $('eca-next').addEventListener('click', function () { flushPending(); state.currentIndex = Math.min(qs.length - 1, state.currentIndex + 1); renderQuestion(); });
        $('eca-submit').addEventListener('click', submitAnswers);
        $('eca-forfeit').addEventListener('click', forfeitChallenge);
        renderQuestion();
        updateCountdown();
    }
    function renderQuestion() {
        var c = state.challenge;
        var qs = Array.isArray(c === null || c === void 0 ? void 0 : c.questions) ? c.questions : [];
        var q = qs[state.currentIndex];
        if (!q)
            return;
        $('eca-question-position').textContent = "Question ".concat(state.currentIndex + 1, " of ").concat(qs.length);
        $('eca-question-mark').textContent = "".concat(Number(q.marks) || 1, " ").concat(Number(q.marks) === 1 ? 'mark' : 'marks');
        var answers = '';
        if (q.question_type === 'mcq') {
            var opts = Array.isArray(q.options) ? q.options : [];
            answers = opts.map(function (option, index) {
                var key = typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index));
                var text = typeof option === 'string' ? option : option.text;
                return "<label class=\"eca-answer\"><input type=\"radio\" name=\"eca-answer-".concat(escapeHtml(q.id), "\" value=\"").concat(escapeHtml(key), "\" ").concat(q.answer === key ? 'checked' : '', " ").concat(c.is_me_submitted ? 'disabled' : '', "><span><b>").concat(escapeHtml(key), ".</b> ").concat(escapeHtml(text || ''), "</span></label>");
            }).join('');
        }
        else {
            answers = "<input class=\"eca-input\" id=\"eca-fill-answer\" type=\"text\" maxlength=\"1000\" autocomplete=\"off\" placeholder=\"Type your answer\" value=\"".concat(escapeHtml(q.answer || ''), "\" ").concat(c.is_me_submitted ? 'disabled' : '', ">");
        }
        $('eca-question-card').innerHTML = "<span class=\"eca-subject-label\">".concat(escapeHtml(subjectName(q.subject_code)), " \u00B7 ").concat(q.question_type === 'mcq' ? 'MULTIPLE CHOICE' : 'FILL IN THE GAP', "</span><h3>").concat(escapeHtml(q.question), "</h3><div class=\"eca-answer-list\">").concat(answers, "</div>");
        readCompetitionQuestion(q);
        if (!c.is_me_submitted) {
            if (q.question_type === 'mcq')
                $('eca-question-card').querySelectorAll('input[type="radio"]').forEach(function (input) { return input.addEventListener('change', function () { q.answer = input.value; updateAnswerCount(); void saveAnswer(q.id, input.value); }); });
            else {
                var input_1 = $('eca-fill-answer');
                input_1.addEventListener('input', function () { q.answer = input_1.value; scheduleSave(q.id, input_1.value); updateAnswerCount(); });
                input_1.addEventListener('blur', function () { return saveAnswer(q.id, input_1.value); });
            }
        }
        $('eca-prev').disabled = state.currentIndex === 0;
        $('eca-next').disabled = state.currentIndex === qs.length - 1;
        $('eca-next').textContent = state.currentIndex === qs.length - 1 ? 'Last question' : 'Next →';
        updateAnswerCount();
    }
    function updateAnswerCount() {
        var _a, _b;
        var qs = ((_a = state.challenge) === null || _a === void 0 ? void 0 : _a.questions) || [];
        $('eca-answer-count').textContent = "".concat(qs.filter(function (q) { return String(q.answer || '').trim(); }).length, " of ").concat(qs.length, " answered");
        (_b = $('eca-question-nav')) === null || _b === void 0 ? void 0 : _b.querySelectorAll('button').forEach(function (btn, i) {
            var _a;
            btn.classList.toggle('is-current', i === state.currentIndex);
            btn.classList.toggle('is-answered', !!String(((_a = qs[i]) === null || _a === void 0 ? void 0 : _a.answer) || '').trim());
        });
    }
    function scheduleSave(questionId, answer) {
        clearTimeout(state.saveTimers.get(questionId));
        state.saveTimers.set(questionId, setTimeout(function () { return saveAnswer(questionId, answer); }, 400));
    }
    function saveAnswer(questionId, answer) {
        return __awaiter(this, void 0, void 0, function () {
            var previous, task, error_20;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.password || !state.challenge || state.challenge.status !== 'active' || state.challenge.is_me_submitted)
                            return [2 /*return*/];
                        clearTimeout(state.saveTimers.get(questionId));
                        state.saveTimers.delete(questionId);
                        $('eca-save-note').textContent = 'Saving…';
                        previous = state.pendingSaves.get(questionId) || Promise.resolve();
                        task = previous.catch(function () { }).then(function () { return rpc('edu_challenge_save_answer', { p_password: state.password, p_challenge_id: state.challenge.id, p_question_id: questionId, p_answer: answer }); });
                        state.pendingSaves.set(questionId, task);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, task];
                    case 2:
                        _a.sent();
                        state.saveErrors.delete(questionId);
                        $('eca-save-note').textContent = 'Answer saved securely.';
                        return [3 /*break*/, 5];
                    case 3:
                        error_20 = _a.sent();
                        state.saveErrors.add(questionId);
                        $('eca-save-note').textContent = displayError(error_20);
                        return [3 /*break*/, 5];
                    case 4:
                        if (state.pendingSaves.get(questionId) === task)
                            state.pendingSaves.delete(questionId);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function flushPending() {
        var _a, _b;
        var q = (_b = (_a = state.challenge) === null || _a === void 0 ? void 0 : _a.questions) === null || _b === void 0 ? void 0 : _b[state.currentIndex];
        if (!q)
            return;
        if (state.saveTimers.has(q.id)) {
            clearTimeout(state.saveTimers.get(q.id));
            state.saveTimers.delete(q.id);
            void saveAnswer(q.id, q.answer || '');
        }
    }
    function submitAnswers() {
        return __awaiter(this, void 0, void 0, function () {
            var pending, _loop_1, _a, _b, _c, questionId, timer, error_21;
            var e_1, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (!state.challenge)
                            return [2 /*return*/];
                        if (!confirm('Submit and lock your answers? You cannot change them after submission.'))
                            return [2 /*return*/];
                        setBusy('eca-submit', true, 'Submitting answers…');
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 5, 6, 7]);
                        pending = [];
                        _loop_1 = function (questionId, timer) {
                            clearTimeout(timer);
                            var question = state.challenge.questions.find(function (q) { return q.id === questionId; });
                            if (question)
                                pending.push(saveAnswer(questionId, question.answer || ''));
                        };
                        try {
                            for (_a = __values(state.saveTimers.entries()), _b = _a.next(); !_b.done; _b = _a.next()) {
                                _c = __read(_b.value, 2), questionId = _c[0], timer = _c[1];
                                _loop_1(questionId, timer);
                            }
                        }
                        catch (e_1_1) { e_1 = { error: e_1_1 }; }
                        finally {
                            try {
                                if (_b && !_b.done && (_d = _a.return)) _d.call(_a);
                            }
                            finally { if (e_1) throw e_1.error; }
                        }
                        state.saveTimers.clear();
                        return [4 /*yield*/, Promise.all(__spreadArray(__spreadArray([], __read(pending), false), __read(state.pendingSaves.values()), false))];
                    case 2:
                        _e.sent();
                        if (state.saveErrors.size)
                            throw new Error('One or more answers could not be saved. Check your connection and try submitting again.');
                        return [4 /*yield*/, rpc('edu_challenge_submit', { p_password: state.password, p_challenge_id: state.challenge.id })];
                    case 3:
                        _e.sent();
                        return [4 /*yield*/, loadCurrent(false)];
                    case 4:
                        _e.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        error_21 = _e.sent();
                        showGlobal(displayError(error_21));
                        return [3 /*break*/, 7];
                    case 6:
                        setBusy('eca-submit', false);
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function forfeitChallenge() {
        return __awaiter(this, void 0, void 0, function () {
            var error_22;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.challenge)
                            return [2 /*return*/];
                        if (!confirm('Give up this challenge? Your opponent will be declared the winner immediately, even if you currently have more points. You will receive no XP for a forfeited loss.'))
                            return [2 /*return*/];
                        setBusy('eca-forfeit', true, 'Recording forfeit…');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_challenge_forfeit', { p_password: state.password, p_challenge_id: state.challenge.id })];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, loadCurrent(false)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_22 = _a.sent();
                        showGlobal(displayError(error_22));
                        return [3 /*break*/, 6];
                    case 5:
                        setBusy('eca-forfeit', false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function renderResult() {
        var c = state.challenge;
        var meWon = !!c.i_won;
        var draw = !!c.is_draw;
        var title = draw ? 'It is a draw' : meWon ? 'Victory! You won the challenge' : 'Challenge lost';
        var detail = draw ? 'Both students finished with the same score. Each receives a draw reward.' : meWon ? 'Your opponent forfeited or you earned the higher score. Your win has been recorded.' : 'Your opponent earned the win. Use the review of your practice performance to prepare for the next challenge.';
        if (c.result_kind === 'forfeit' && !meWon)
            detail = 'You gave up. Your opponent wins automatically, even if your score was higher.';
        if (c.result_kind === 'forfeit' && meWon)
            detail = 'Your opponent gave up. You are the winner automatically, regardless of the points on the scoreboard.';
        var reward = c.reward || {};
        var badges = Array.isArray(reward.badge_codes) ? reward.badge_codes : [];
        var myPossible = Number(c.my_possible_marks || 0);
        var oppPossible = Number(c.opponent_possible_marks || 0);
        var myPercent = Number(c.my_score || 0);
        var oppPercent = Number(c.opponent_score || 0);
        var myMarks = Number(c.my_marks || 0);
        var oppMarks = Number(c.opponent_marks || 0);
        var myRows = Array.isArray(c.my_subject_scores) ? c.my_subject_scores : [];
        var opponentRows = Array.isArray(c.opponent_subject_scores) ? c.opponent_subject_scores : [];
        var myMap = new Map(myRows.map(function (row) { return [row.subject_code, row]; }));
        var oppMap = new Map(opponentRows.map(function (row) { return [row.subject_code, row]; }));
        var subjectCodes = __spreadArray([], __read(new Set(__spreadArray(__spreadArray([], __read(myRows), false), __read(opponentRows), false).map(function (row) { return row.subject_code; }))), false);
        var subjectRows = subjectCodes.map(function (code) {
            var row = myMap.get(code) || {};
            var other = oppMap.get(code) || {};
            return "<div class=\"eca-subject-result-row\"><b>".concat(escapeHtml(row.subject_name || other.subject_name || code), "</b><span>You: <strong>").concat(Number(row.earned_marks || 0).toLocaleString(), "/").concat(Number(row.possible_marks || 0).toLocaleString(), "</strong><small>").concat(Number(row.percentage || 0).toFixed(1), "%</small></span><span>Opponent: <strong>").concat(Number(other.earned_marks || 0).toLocaleString(), "/").concat(Number(other.possible_marks || 0).toLocaleString(), "</strong><small>").concat(Number(other.percentage || 0).toFixed(1), "%</small></span></div>");
        }).join('');
        $('eca-current-host').innerHTML = "<div class=\"eca-result-banner ".concat(draw ? 'neutral' : meWon ? 'win' : 'loss', "\"><span>").concat(draw ? '🤝' : meWon ? '🏆' : '📘', "</span><div><span class=\"eca-eyebrow\">CHALLENGE RESULT</span><h2>").concat(title, "</h2><p>").concat(detail, "</p></div></div>\n      <div class=\"eca-final-score eca-marks-final\"><div><small>YOUR MARKS</small><b>").concat(myMarks.toLocaleString(), "/").concat(myPossible.toLocaleString(), "</b><span>").concat(myPercent.toFixed(2), "%</span></div><div class=\"eca-versus\">VS</div><div><small>").concat(escapeHtml(c.opponent_name || 'Opponent'), " \u00B7 MARKS</small><b>").concat(oppMarks.toLocaleString(), "/").concat(oppPossible.toLocaleString(), "</b><span>").concat(oppPercent.toFixed(2), "%</span></div></div>\n      ").concat(subjectRows ? "<section class=\"eca-subject-results\"><h3>Separate subject performance</h3><div class=\"eca-subject-result-head\"><span>SUBJECT</span><span>YOUR RESULT</span><span>OPPONENT RESULT</span></div>".concat(subjectRows, "</section>") : '', "\n      <div class=\"eca-reward-grid\"><div><small>XP EARNED</small><b>+").concat(Number(reward.xp_delta || 0), "</b></div><div><small>RATING CHANGE</small><b>").concat(Number(reward.rating_delta || 0) > 0 ? '+' : '').concat(Number(reward.rating_delta || 0), "</b></div><div><small>CORRECT ANSWERS</small><b>").concat(Number(reward.correct_count || 0), "</b></div></div>\n      ").concat(badges.length ? "<div class=\"eca-badges\"><b>Achievement unlocked</b>".concat(badges.map(function (b) { return "<span>\uD83C\uDFC5 ".concat(escapeHtml(b.replaceAll('_', ' ')), "</span>"); }).join(''), "</div>") : '', "\n      <div class=\"eca-room-actions\"><button id=\"eca-new-challenge\" class=\"eca-btn eca-primary\" type=\"button\">Create another challenge</button><a href=\"/Edu-Afrika/index.html\" class=\"eca-btn eca-outline\">Back to study workspace</a></div>");
        if (state.completedVoiceChallengeId !== c.id) {
            state.completedVoiceChallengeId = c.id;
            enqueueVoice('Competition completed.');
        }
        $('eca-new-challenge').addEventListener('click', function () { state.challenge = null; state.challengeCode = ''; state.lastAnnouncedTurnKey = ''; state.lastFeedbackAnnouncedKey = ''; state.completedVoiceChallengeId = ''; $('eca-current').hidden = true; window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }
    function startCountdown() { stopTimer(); tickTimer(); state.timer = setInterval(tickTimer, 1000); }
    function stopTimer() { if (state.timer)
        clearInterval(state.timer); state.timer = null; }
    function tickTimer() {
        var c = state.challenge;
        if (!c || c.status !== 'active')
            return;
        var target = new Date(c.ends_at).getTime();
        var remaining = Math.max(0, Math.ceil((target - (Date.now() + state.serverOffsetMs)) / 1000));
        var minutes = Math.floor(remaining / 60).toString().padStart(2, '0');
        var seconds = (remaining % 60).toString().padStart(2, '0');
        var timer = $('eca-live-timer');
        if (timer) {
            timer.textContent = "".concat(minutes, ":").concat(seconds);
            timer.classList.toggle('is-low', remaining <= 60);
        }
        var turn = c.turn_state;
        var turnTimer = $('eca-turn-timer');
        if (turnTimer && (turn === null || turn === void 0 ? void 0 : turn.turn_deadline)) {
            var turnRemaining = Math.max(0, Math.ceil((Date.parse(turn.turn_deadline) - (Date.now() + state.serverOffsetMs)) / 1000));
            turnTimer.textContent = "".concat(turnRemaining, "s");
            turnTimer.classList.toggle('is-low', turnRemaining <= 10);
            if (turnRemaining <= 0 && !state.turnDeadlineChecking) {
                state.turnDeadlineChecking = true;
                void loadCurrent(true).finally(function () { state.turnDeadlineChecking = false; });
            }
        }
        if (remaining <= 0 && !state.deadlineChecking) {
            state.deadlineChecking = true;
            void loadCurrent(true).finally(function () { state.deadlineChecking = false; });
        }
    }
    function updateCountdown() { tickTimer(); }
    function refreshScheduledStart() {
        return __awaiter(this, void 0, void 0, function () {
            var error_23;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, rpc('edu_challenge_start_due', { p_password: state.password })];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        error_23 = _a.sent();
                        if (!String(displayError(error_23)).includes('function'))
                            console.warn('Scheduled challenge check:', displayError(error_23));
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function startPolling() {
        var _this = this;
        if (state.poller)
            clearTimeout(state.poller);
        var poll = function () { return __awaiter(_this, void 0, void 0, function () {
            var loaded, results, delay;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!!state.polling) return [3 /*break*/, 9];
                        if (!(navigator.onLine === false)) return [3 /*break*/, 1];
                        setConnectionStatus(false);
                        return [3 /*break*/, 9];
                    case 1:
                        state.polling = true;
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, , 8, 9]);
                        loaded = false;
                        if (!(((_a = state.challenge) === null || _a === void 0 ? void 0 : _a.status) === 'active')) return [3 /*break*/, 4];
                        return [4 /*yield*/, loadCurrent(true)];
                    case 3:
                        loaded = _c.sent();
                        return [3 /*break*/, 7];
                    case 4: return [4 /*yield*/, refreshScheduledStart()];
                    case 5:
                        _c.sent();
                        return [4 /*yield*/, Promise.all([loadInvitations(true), loadCurrent(true)])];
                    case 6:
                        results = _c.sent();
                        loaded = results[1] === true;
                        _c.label = 7;
                    case 7:
                        setConnectionStatus(loaded);
                        return [3 /*break*/, 9];
                    case 8:
                        state.polling = false;
                        return [7 /*endfinally*/];
                    case 9:
                        delay = ((_b = state.challenge) === null || _b === void 0 ? void 0 : _b.status) === 'active' ? 1600 : 8000;
                        state.poller = setTimeout(poll, delay);
                        return [2 /*return*/];
                }
            });
        }); };
        void poll();
    }
    function setConnectionStatus(online) {
        var node = $('eca-connection-status');
        if (!node)
            return;
        if (!online) {
            node.hidden = false;
            node.textContent = 'Connection interrupted. Your turn is saved on the server; EDU-AFRIKA will reconnect automatically.';
            node.dataset.state = 'offline';
        }
        else if (node.dataset.state === 'offline') {
            node.hidden = false;
            node.textContent = 'Connection restored. Synchronizing the current turn…';
            node.dataset.state = 'restored';
        }
        else if (node.dataset.state === 'restored') {
            node.hidden = true;
            node.textContent = '';
            node.dataset.state = '';
        }
    }
    function unsubscribeChallengeRealtime() {
        var old = state.realtimeChannel;
        state.realtimeChannel = null;
        state.realtimeChallengeId = null;
        state.realtimeReady = false;
        if (old && FX.client) {
            try {
                void FX.client.removeChannel(old);
            }
            catch (_) { }
        }
    }
    function subscribeChallengeRealtime(challengeId) {
        var _a;
        if (!challengeId || !((_a = FX.client) === null || _a === void 0 ? void 0 : _a.channel))
            return;
        if (state.realtimeChallengeId === challengeId && state.realtimeChannel)
            return;
        unsubscribeChallengeRealtime();
        try {
            var topic = "edu-challenge:".concat(challengeId);
            var channel = FX.client.channel(topic)
                .on('broadcast', { event: 'turn_update' }, function () {
                if (state.realtimeRefreshPending)
                    return;
                state.realtimeRefreshPending = true;
                setTimeout(function () { state.realtimeRefreshPending = false; if (!state.polling && navigator.onLine !== false)
                    void loadCurrent(true); }, 75);
            })
                .subscribe(function (status) { state.realtimeReady = status === 'SUBSCRIBED'; });
            state.realtimeChannel = channel;
            state.realtimeChallengeId = challengeId;
        }
        catch (error) {
            console.info('Challenge Realtime unavailable; fast polling remains enabled.', displayError(error));
        }
    }
    function updateStatsFromChallenge(c) { if (c === null || c === void 0 ? void 0 : c.rating)
        renderStats(c.rating); }
    function renderStats(stats) {
        $('eca-my-stats').innerHTML = "<div><small>CHALLENGE RATING</small><b>".concat(Number(stats.rating || 1000).toLocaleString(), "</b></div><div><small>TOTAL XP</small><b>").concat(Number(stats.total_xp || 0).toLocaleString(), "</b></div><div><small>WINS</small><b>").concat(Number(stats.wins || 0).toLocaleString(), "</b></div><div><small>WIN STREAK</small><b>").concat(Number(stats.win_streak || 0).toLocaleString(), "</b></div>");
    }
    function renderChallengeHistory(rows) {
        var host = $('eca-history-list');
        if (!Array.isArray(rows) || !rows.length) {
            host.innerHTML = '<p class="eca-muted">No completed competitions yet. Your results will be saved here after your first match.</p>';
            return;
        }
        host.innerHTML = rows.map(function (row) {
            var won = !!row.did_win;
            var draw = !!row.is_draw;
            var result = draw ? 'DRAW' : won ? 'VICTORY' : 'DEFEAT';
            var when = row.completed_at ? new Date(row.completed_at).toLocaleString() : 'Completed competition';
            var myRows = Array.isArray(row.my_subject_scores) ? row.my_subject_scores : [];
            var oppRows = Array.isArray(row.opponent_subject_scores) ? row.opponent_subject_scores : [];
            var mine = new Map(myRows.map(function (item) { return [item.subject_code, item]; }));
            var theirs = new Map(oppRows.map(function (item) { return [item.subject_code, item]; }));
            var codes = __spreadArray([], __read(new Set(__spreadArray(__spreadArray([], __read(myRows), false), __read(oppRows), false).map(function (item) { return item.subject_code; }))), false);
            var breakdown = codes.map(function (code) {
                var a = mine.get(code) || {}, b = theirs.get(code) || {};
                return "<div class=\"eca-history-subject\"><b>".concat(escapeHtml(a.subject_name || b.subject_name || code), "</b><span>You ").concat(Number(a.earned_marks || 0).toLocaleString(), "/").concat(Number(a.possible_marks || 0).toLocaleString(), " (").concat(Number(a.percentage || 0).toFixed(1), "%)</span><span>Opponent ").concat(Number(b.earned_marks || 0).toLocaleString(), "/").concat(Number(b.possible_marks || 0).toLocaleString(), " (").concat(Number(b.percentage || 0).toFixed(1), "%)</span></div>");
            }).join('');
            var myMarks = Number(row.my_marks || 0), myPossible = Number(row.my_possible_marks || 0);
            var opponentMarks = Number(row.opponent_marks || 0), opponentPossible = Number(row.opponent_possible_marks || 0);
            return "<article class=\"eca-history-item\"><div class=\"eca-history-top\"><div><span class=\"eca-eyebrow\">".concat(escapeHtml(row.exam_name || row.exam_code || 'EDU-AFRIKA'), "</span><h3>vs ").concat(escapeHtml(row.opponent_name || 'Opponent'), "</h3><small>").concat(escapeHtml(when), " \u00B7 ").concat(row.competition_format === 'half' ? 'Half Question Paper' : row.competition_format === 'same' ? 'Same Question Paper' : 'Earlier competition format', "</small></div><b class=\"eca-history-result ").concat(draw ? 'is-draw' : won ? 'is-win' : 'is-loss', "\">").concat(result, "</b></div><div class=\"eca-history-scores\"><div><small>YOUR RESULT</small><strong>").concat(myMarks.toLocaleString(), "/").concat(myPossible.toLocaleString(), "</strong><span>").concat(Number(row.my_percentage || 0).toFixed(2), "%</span></div><b>VS</b><div><small>OPPONENT</small><strong>").concat(opponentMarks.toLocaleString(), "/").concat(opponentPossible.toLocaleString(), "</strong><span>").concat(Number(row.opponent_percentage || 0).toFixed(2), "%</span></div></div>").concat(breakdown ? "<details class=\"eca-history-details\"><summary>View subject-by-subject results</summary><div class=\"eca-history-subjects\">".concat(breakdown, "</div></details>") : '', "</article>");
        }).join('');
    }
    function loadChallengeHistory() {
        return __awaiter(this, void 0, void 0, function () {
            var rows, error_24;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, rpc('edu_challenge_history', { p_password: state.password, p_limit: 10 })];
                    case 1:
                        rows = _a.sent();
                        renderChallengeHistory(rows);
                        return [3 /*break*/, 3];
                    case 2:
                        error_24 = _a.sent();
                        $('eca-history-list').innerHTML = "<p class=\"eca-error-inline\">".concat(escapeHtml(displayError(error_24)), "</p>");
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    function loadStats() {
        return __awaiter(this, void 0, void 0, function () { var _a, error_25; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 2, , 3]);
                    _a = renderStats;
                    return [4 /*yield*/, rpc('edu_challenge_my_stats', { p_password: state.password })];
                case 1:
                    _a.apply(void 0, [_b.sent()]);
                    return [3 /*break*/, 3];
                case 2:
                    error_25 = _b.sent();
                    showGlobal(displayError(error_25));
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        }); });
    }
    function loadLeaderboard() {
        return __awaiter(this, void 0, void 0, function () {
            var rows, error_26;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, rpc('edu_challenge_leaderboard', { p_password: state.password })];
                    case 1:
                        rows = _a.sent();
                        if (!Array.isArray(rows) || !rows.length) {
                            $('eca-leaderboard-list').innerHTML = '<p class="eca-muted">No challenge victories yet. Create the first match and claim the top spot.</p>';
                            return [2 /*return*/];
                        }
                        $('eca-leaderboard-list').innerHTML = "<div class=\"eca-board-head\"><span>RANK / STUDENT</span><span>RATING</span><span>XP</span><span>W-L-D</span></div>" + rows.map(function (row, i) { return "<div class=\"eca-board-row ".concat(row.is_me ? 'is-me' : '', "\"><div><b class=\"eca-rank\">").concat(i + 1, "</b><span>").concat(escapeHtml(row.name)).concat(row.is_me ? '<small>YOU</small>' : '', "</span></div><b>").concat(Number(row.rating || 1000).toLocaleString(), "</b><b>").concat(Number(row.total_xp || 0).toLocaleString(), "</b><span>").concat(Number(row.wins || 0), "-").concat(Number(row.losses || 0), "-").concat(Number(row.draws || 0), "</span></div>"); }).join('');
                        return [3 /*break*/, 3];
                    case 2:
                        error_26 = _a.sent();
                        $('eca-leaderboard-list').innerHTML = "<p class=\"eca-error-inline\">".concat(escapeHtml(displayError(error_26)), "</p>");
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () {
        var _a, _b, _c, _d, _e;
        // Speech synthesis on mobile browsers may need a user gesture. Queue the
        // first turn/question announcements until the student's first tap or key.
        document.addEventListener('pointerdown', unlockCompetitionVoice, { capture: true, passive: true });
        document.addEventListener('touchstart', unlockCompetitionVoice, { capture: true, passive: true });
        document.addEventListener('keydown', unlockCompetitionVoice, { capture: true });
        $('eca-login').addEventListener('click', login);
        $('eca-password').addEventListener('keydown', function (event) { if (event.key === 'Enter')
            login(); });
        $('eca-toggle-password').addEventListener('click', function () { var input = $('eca-password'); input.type = input.type === 'password' ? 'text' : 'password'; $('eca-toggle-password').textContent = input.type === 'password' ? 'Show' : 'Hide'; });
        $('eca-create').addEventListener('click', createChallenge);
        (_a = $('eca-mark-mode')) === null || _a === void 0 ? void 0 : _a.addEventListener('change', updateMarkModeControls);
        updateMarkModeControls();
        (_b = $('eca-custom-marks-confirm')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { return finalizePreparedChallenge(getSubjectMarkMap()); });
        (_c = $('eca-custom-marks-cancel')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', cancelPreparedChallenge);
        (_d = $('eca-custom-marks-modal')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function (event) { if (event.target.id === 'eca-custom-marks-modal')
            cancelPreparedChallenge(); });
        document.querySelectorAll('[data-competition-mode]').forEach(function (button) { return button.addEventListener('click', function () { return setCompetitionMode(button.dataset.competitionMode); }); });
        $('eca-join').addEventListener('click', joinChallenge);
        $('eca-refresh-board').addEventListener('click', loadLeaderboard);
        (_e = $('eca-refresh-history')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', loadChallengeHistory);
        $('eca-refresh-directory').addEventListener('click', function () { return loadDirectory($('eca-directory-search').value); });
        $('eca-refresh-invitations').addEventListener('click', function () { return loadInvitations(false); });
        $('eca-directory-search').addEventListener('input', function () { clearTimeout(state.directorySearchTimer); state.directorySearchTimer = setTimeout(function () { return loadDirectory($('eca-directory-search').value); }, 300); });
        $('eca-scheduled-at').addEventListener('input', updateCreateState);
        $('eca-scheduled-at').addEventListener('change', updateCreateState);
        var requestedMode = new URLSearchParams(location.search).get('mode');
        setCompetitionMode(requestedMode === 'instant' ? 'instant' : 'scheduled');
        $('eca-invite-modal-close').addEventListener('click', closeInviteModal);
        $('eca-invite-modal').addEventListener('click', function (event) { if (event.target.id === 'eca-invite-modal')
            closeInviteModal(); });
        document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !$('eca-invite-modal').hidden)
            closeInviteModal(); });
        window.addEventListener('offline', function () { return setConnectionStatus(false); });
        window.addEventListener('online', function () { setConnectionStatus(true); if (state.password)
            void loadCurrent(true); });
        init();
    });
    window.addEventListener('beforeunload', function () { stopTimer(); stopCompetitionMusic(true); stopCompetitionVoice(); if (state.poller)
        clearTimeout(state.poller); unsubscribeChallengeRealtime(); });
})();
