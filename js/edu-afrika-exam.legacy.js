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
    var SESSION_KEY = 'frnxup_edu_student_session_v2';
    var LEGACY_SESSION_KEY = 'frnxup_edu_student_session_v1';
    var ACTIVE_ATTEMPT_KEY = 'edu-afrika-current-attempt';
    var state = { user: null, token: '', name: 'Student', attempt: null, questions: [], currentIndex: 0, visited: new Set(), flagged: new Set(), timer: null, overallTimer: null, timerVersion: 0, autoAdvancing: false, saving: new Map(), submitting: false, toastTimer: null, expiresAt: 0, subjectNames: {}, examName: 'Examination' };
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? FX.esc(value !== null && value !== void 0 ? value : '') : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var errText = function (error) { return (error === null || error === void 0 ? void 0 : error.message) || 'The request could not be completed. Please try again.'; };
    function show(id) { ['cbt-loading', 'cbt-error', 'cbt-exam', 'cbt-result'].forEach(function (key) { if ($(key))
        $(key).hidden = key !== id; }); }
    function setError(title, text) { show('cbt-error'); $('cbt-error-title').textContent = title; $('cbt-error-text').textContent = text; document.documentElement.classList.remove('fx-auth-pending'); }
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
    function readToken() {
        try {
            var value = sessionStorage.getItem(SESSION_KEY);
            if (value)
                return value;
        }
        catch (_) { }
        try {
            var value = localStorage.getItem(SESSION_KEY);
            if (value)
                return value;
        }
        catch (_) { }
        try {
            return sessionStorage.getItem(LEGACY_SESSION_KEY) || localStorage.getItem(LEGACY_SESSION_KEY) || '';
        }
        catch (_) {
            return '';
        }
    }
    function writeToken(token) { var saved = false; try {
        sessionStorage.setItem(SESSION_KEY, token);
        saved = true;
    }
    catch (_) { } try {
        localStorage.setItem(SESSION_KEY, token);
        saved = true;
    }
    catch (_) { } if (!saved)
        throw new Error('Your secure EDU session could not be kept in this browser. Enable site storage and retry.'); }
    function validateToken() {
        return __awaiter(this, void 0, void 0, function () { var token, result; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    token = readToken();
                    if (!token)
                        return [2 /*return*/, false];
                    return [4 /*yield*/, rpc('edu_student_session_validate', { p_session_token: token })];
                case 1:
                    result = _a.sent();
                    if (!(result === null || result === void 0 ? void 0 : result.valid))
                        return [2 /*return*/, false];
                    state.token = token;
                    writeToken(token);
                    return [2 /*return*/, true];
            }
        }); });
    }
    function toast(text) { var node = $('cbt-toast'); node.textContent = text; node.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer = setTimeout(function () { return node.classList.remove('show'); }, 3200); }
    function getAttemptId() { var urlId = new URLSearchParams(location.search).get('attempt'); if (urlId)
        return urlId; try {
        return sessionStorage.getItem(ACTIVE_ATTEMPT_KEY) || '';
    }
    catch (_) {
        return '';
    } }
    function questionName(code) { return state.subjectNames[code] || code || 'Subject'; }
    function formatTime(seconds) { var safe = Math.max(0, Math.floor(seconds)); var h = Math.floor(safe / 3600), m = Math.floor((safe % 3600) / 60), s = safe % 60; return h > 0 ? "".concat(String(h).padStart(2, '0'), ":").concat(String(m).padStart(2, '0'), ":").concat(String(s).padStart(2, '0')) : "".concat(String(m).padStart(2, '0'), ":").concat(String(s).padStart(2, '0')); }
    function attemptTimerKey() { return state.attempt ? "edu-afrika-flagged-".concat(state.attempt.attempt_id) : ''; }
    function loadFlags() { try {
        var saved = JSON.parse(sessionStorage.getItem(attemptTimerKey()) || '[]');
        state.flagged = new Set(Array.isArray(saved) ? saved : []);
    }
    catch (_) {
        state.flagged = new Set();
    } }
    function saveFlags() { try {
        sessionStorage.setItem(attemptTimerKey(), JSON.stringify(__spreadArray([], __read(state.flagged), false)));
    }
    catch (_) { } }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, valid, error_1, expectedId, data, cached, savedIndex;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (window.__frnxupAuthGateTimer)
                            clearTimeout(window.__frnxupAuthGateTimer);
                        if (!(FX === null || FX === void 0 ? void 0 : FX.configured) || !(FX === null || FX === void 0 ? void 0 : FX.client)) {
                            setError('EDU-AFRIKA is not connected', 'Please check the Frnxup Supabase configuration, then reload this page.');
                            return [2 /*return*/];
                        }
                        _a = state;
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.user = _e.sent();
                        if (!state.user) {
                            setError('Your Frnxup sign-in is required', 'Your Frnxup account session is not available. Sign in to Frnxup, then return to your exam.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.loadProfile()];
                    case 2:
                        _e.sent();
                        return [4 /*yield*/, FX.verifyAccountStatus()];
                    case 3:
                        _e.sent();
                        state.name = ((_b = FX.profile) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = FX.profile) === null || _c === void 0 ? void 0 : _c.username) || ((_d = state.user.user_metadata) === null || _d === void 0 ? void 0 : _d.display_name) || 'Student';
                        $('cbt-student-label').textContent = state.name;
                        valid = false;
                        _e.label = 4;
                    case 4:
                        _e.trys.push([4, 6, , 7]);
                        return [4 /*yield*/, validateToken()];
                    case 5:
                        valid = _e.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_1 = _e.sent();
                        setError('Your EDU-AFRIKA session could not be verified', "".concat(errText(error_1), " Your sign-in token has been retained. Reload this exam page to retry, or return to the workspace if the problem continues."));
                        return [2 /*return*/];
                    case 7:
                        if (!valid) {
                            setError('Your EDU-AFRIKA session has expired', 'The Frnxup session is still available, but the separate EDU-AFRIKA session is missing or expired. Return to the student workspace, sign in to EDU-AFRIKA once, then resume the pending exam.');
                            return [2 /*return*/];
                        }
                        expectedId = getAttemptId();
                        if (!expectedId) {
                            setError('No examination was selected', 'Choose an examination and subject in the EDU-AFRIKA student workspace, then press Start CBT.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, rpc('edu_get_active_attempt', { p_password: state.token })];
                    case 8:
                        data = _e.sent();
                        if (!(data === null || data === void 0 ? void 0 : data.active)) {
                            try {
                                cached = sessionStorage.getItem("edu-afrika-result-".concat(expectedId));
                                if (cached) {
                                    renderResult(JSON.parse(cached));
                                    document.documentElement.classList.remove('fx-auth-pending');
                                    return [2 /*return*/];
                                }
                            }
                            catch (_) { }
                            setError('No active examination was found', 'This attempt is no longer in progress. Return to the student workspace to start a new test or check your completed attempts.');
                            return [2 /*return*/];
                        }
                        if (String(data.attempt_id) !== String(expectedId)) {
                            setError('This exam link is out of date', 'A different examination is currently active for this student account. Return to the workspace and use Resume exam to open the active attempt.');
                            return [2 /*return*/];
                        }
                        state.attempt = data;
                        state.questions = (data.questions || []).map(function (q) { return (__assign(__assign({}, q), { answer: q.answer || '' })); });
                        if (!state.questions.length) {
                            setError('No questions were returned', 'The active attempt has no question items. Please contact the EDU-AFRIKA administrator before starting another test.');
                            return [2 /*return*/];
                        }
                        loadFlags();
                        savedIndex = Number(localStorage.getItem("edu-afrika-current-".concat(data.attempt_id)) || 0);
                        state.currentIndex = Math.min(Math.max(0, savedIndex), state.questions.length - 1);
                        state.visited.add(state.currentIndex);
                        return [4 /*yield*/, loadLabels()];
                    case 9:
                        _e.sent();
                        renderAttempt();
                        show('cbt-exam');
                        document.body.classList.add('edu-exam-active');
                        document.documentElement.classList.remove('fx-auth-pending');
                        startOverallTimer();
                        renderCurrentQuestion();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadLabels() {
        return __awaiter(this, void 0, void 0, function () {
            var code, _a, data, error, _1, codes, _b, data, error, _2;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        code = state.attempt.exam_code;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('edu_exam_types').select('code,name').eq('code', code).maybeSingle()];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (!error && (data === null || data === void 0 ? void 0 : data.name))
                            state.examName = data.name;
                        else
                            state.examName = code || 'Examination';
                        return [3 /*break*/, 4];
                    case 3:
                        _1 = _c.sent();
                        state.examName = code || 'Examination';
                        return [3 /*break*/, 4];
                    case 4:
                        _c.trys.push([4, 7, , 8]);
                        codes = __spreadArray([], __read(new Set(state.questions.map(function (q) { return q.subject_code; }).filter(Boolean))), false);
                        if (!codes.length) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.from('edu_subjects').select('code,name').in('code', codes)];
                    case 5:
                        _b = _c.sent(), data = _b.data, error = _b.error;
                        if (!error)
                            (data || []).forEach(function (row) { return state.subjectNames[row.code] = row.name; });
                        _c.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        _2 = _c.sent();
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function renderAttempt() {
        var subjects = __spreadArray([], __read(new Set(state.questions.map(function (q) { return q.subject_code; }).filter(Boolean))), false).map(questionName);
        $('cbt-exam-name').textContent = state.examName;
        $('cbt-exam-detail').textContent = "".concat(subjects.join(' · '), " \u00B7 ").concat(state.questions.length, " questions \u00B7 ").concat(Number(state.attempt.total_marks || 0).toFixed(2).replace(/\.00$/, ''), " total marks \u00B7 ").concat((state.attempt.exam_mode || 'practice').toUpperCase(), " mode");
        $('cbt-attempt-label').textContent = "".concat(state.questions.length, " questions");
        $('cbt-stat-total').textContent = String(state.questions.length);
        $('cbt-palette-range').textContent = "".concat(state.questions.length, " items");
        renderPalette();
        updateCounts();
    }
    function renderPalette() {
        $('cbt-question-palette').innerHTML = state.questions.map(function (q, index) {
            var answered = !!String(q.answer || '').trim(), flagged = state.flagged.has(q.id), visited = state.visited.has(index);
            var classes = ['cbt-palette-btn', index === state.currentIndex ? 'is-current' : '', answered ? 'is-answered' : '', flagged ? 'is-flagged' : '', !visited ? 'is-unvisited' : ''].filter(Boolean).join(' ');
            return "<button type=\"button\" class=\"".concat(classes, "\" data-index=\"").concat(index, "\" aria-label=\"Question ").concat(index + 1).concat(answered ? ', answered' : '').concat(flagged ? ', marked for review' : '', "\" aria-current=\"").concat(index === state.currentIndex ? 'step' : 'false', "\">").concat(index + 1, "</button>");
        }).join('');
    }
    function updateCounts() {
        var answered = state.questions.filter(function (q) { return String(q.answer || '').trim(); }).length;
        var unanswered = state.questions.length - answered;
        var flagged = state.flagged.size;
        $('cbt-stat-answered').textContent = String(answered);
        $('cbt-stat-unanswered').textContent = String(unanswered);
        $('cbt-stat-flagged').textContent = String(flagged);
        $('cbt-progress-label').textContent = "".concat(Math.round(answered / state.questions.length * 100), "% answered");
        $('cbt-progress-fill').style.width = "".concat(Math.max(0, Math.min(100, answered / state.questions.length * 100)), "%");
    }
    function renderCurrentQuestion() {
        var q = state.questions[state.currentIndex];
        if (!q)
            return;
        state.visited.add(state.currentIndex);
        $('cbt-position-label').textContent = "Question ".concat(state.currentIndex + 1, " of ").concat(state.questions.length);
        $('cbt-question-number').textContent = "Question ".concat(state.currentIndex + 1);
        $('cbt-question-subject').textContent = "".concat(questionName(q.subject_code)).concat(q.question_type === 'mcq' ? ' · MULTIPLE CHOICE' : ' · FILL IN THE GAP').toUpperCase();
        $('cbt-question-marks').textContent = "".concat(Number(q.marks || 1), " ").concat(Number(q.marks || 1) === 1 ? 'mark' : 'marks');
        $('cbt-question-text').textContent = q.question || 'Question text is unavailable.';
        if (q.question_type === 'mcq') {
            var options = Array.isArray(q.options) ? q.options : [];
            $('cbt-answer-options').innerHTML = options.map(function (option, index) {
                var key = typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index));
                var text = typeof option === 'string' ? option : option.text;
                return "<label class=\"cbt-answer-option\"><input type=\"radio\" name=\"cbt-answer-".concat(esc(q.id), "\" value=\"").concat(esc(key), "\" ").concat(q.answer === key ? 'checked' : '', "><span><b>").concat(esc(key), ".</b> ").concat(esc(text || ''), "</span></label>");
            }).join('');
            $('cbt-answer-options').querySelectorAll('input[type="radio"]').forEach(function (input) { return input.addEventListener('change', function () { return setAnswer(q.id, input.value); }); });
        }
        else {
            $('cbt-answer-options').innerHTML = "<input class=\"cbt-fill-input\" id=\"cbt-fill-input\" type=\"text\" maxlength=\"1000\" autocomplete=\"off\" placeholder=\"Type your answer here\" value=\"".concat(esc(q.answer || ''), "\">");
            var input_1 = $('cbt-fill-input');
            var debounce_1;
            input_1.addEventListener('input', function () { q.answer = input_1.value; updateAnswerIndicator(); updateCounts(); renderPalette(); clearTimeout(debounce_1); debounce_1 = setTimeout(function () { return saveAnswer(q.id, input_1.value); }, 400); });
            input_1.addEventListener('blur', function () { return saveAnswer(q.id, input_1.value); });
        }
        $('cbt-prev').disabled = state.currentIndex === 0;
        $('cbt-next').textContent = state.currentIndex === state.questions.length - 1 ? 'Finish & Review →' : 'Save & Next →';
        $('cbt-answer-indicator').textContent = String(q.answer || '').trim() ? 'Answered' : 'Not answered';
        $('cbt-answer-indicator').classList.toggle('is-answered', !!String(q.answer || '').trim());
        $('cbt-flag-next').textContent = state.flagged.has(q.id) ? 'Remove review mark & Next' : 'Mark for review & Next';
        $('cbt-save-status').textContent = 'Your answer saves automatically.';
        renderPalette();
        updateCounts();
        if (state.attempt.question_timer_enabled)
            startQuestionTimer();
        else {
            clearInterval(state.timer);
            $('cbt-question-clock-label').textContent = 'QUESTION TIMER';
            $('cbt-question-time').textContent = 'OFF';
        }
    }
    function updateAnswerIndicator() { var q = state.questions[state.currentIndex]; var answered = !!String((q === null || q === void 0 ? void 0 : q.answer) || '').trim(); $('cbt-answer-indicator').textContent = answered ? 'Answered' : 'Not answered'; $('cbt-answer-indicator').classList.toggle('is-answered', answered); }
    function setAnswer(id, value) { var q = state.questions.find(function (x) { return x.id === id; }); if (!q)
        return; q.answer = String(value !== null && value !== void 0 ? value : ''); updateAnswerIndicator(); renderPalette(); updateCounts(); saveAnswer(id, q.answer); }
    function saveAnswer(id_1, value_1) {
        return __awaiter(this, arguments, void 0, function (id, value, silent) {
            var previous, error_2;
            if (silent === void 0) { silent = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.token || !id)
                            return [2 /*return*/];
                        previous = state.saving.get(id);
                        if (previous)
                            clearTimeout(previous);
                        if (!silent)
                            $('cbt-save-status').textContent = 'Saving answer…';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_save_answer', { p_password: state.token, p_attempt_item_id: id, p_answer: String(value !== null && value !== void 0 ? value : '') })];
                    case 2:
                        _a.sent();
                        if (!silent)
                            $('cbt-save-status').textContent = '✓ Answer saved securely';
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        if (!silent)
                            $('cbt-save-status').textContent = "Save issue: ".concat(errText(error_2));
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function saveAllAnswers() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, q, e_1_1;
            var e_1, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 5, 6, 7]);
                        _a = __values(state.questions), _b = _a.next();
                        _d.label = 1;
                    case 1:
                        if (!!_b.done) return [3 /*break*/, 4];
                        q = _b.value;
                        return [4 /*yield*/, rpc('edu_save_answer', { p_password: state.token, p_attempt_item_id: q.id, p_answer: String(q.answer || '') })];
                    case 2:
                        _d.sent();
                        _d.label = 3;
                    case 3:
                        _b = _a.next();
                        return [3 /*break*/, 1];
                    case 4: return [3 /*break*/, 7];
                    case 5:
                        e_1_1 = _d.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 7];
                    case 6:
                        try {
                            if (_b && !_b.done && (_c = _a.return)) _c.call(_a);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function goTo(index) {
        return __awaiter(this, void 0, void 0, function () {
            var current;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (index < 0 || index >= state.questions.length)
                            return [2 /*return*/];
                        current = state.questions[state.currentIndex];
                        if (!(current && state.token)) return [3 /*break*/, 2];
                        return [4 /*yield*/, saveAnswer(current.id, current.answer, true)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2:
                        state.currentIndex = index;
                        state.visited.add(index);
                        try {
                            localStorage.setItem("edu-afrika-current-".concat(state.attempt.attempt_id), String(index));
                        }
                        catch (_) { }
                        renderCurrentQuestion();
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                        return [2 /*return*/];
                }
            });
        });
    }
    function markForReviewAndNext() { var q = state.questions[state.currentIndex]; if (!q)
        return; if (state.flagged.has(q.id))
        state.flagged.delete(q.id);
    else
        state.flagged.add(q.id); saveFlags(); renderPalette(); if (state.currentIndex < state.questions.length - 1)
        goTo(state.currentIndex + 1);
    else
        openReviewModal(); }
    function clearResponse() { var q = state.questions[state.currentIndex]; if (!q)
        return; q.answer = ''; saveAnswer(q.id, ''); renderCurrentQuestion(); }
    function startOverallTimer() {
        clearInterval(state.overallTimer);
        var started = Date.parse(state.attempt.started_at || '');
        var minutes = Number(state.attempt.duration_minutes || 60);
        state.expiresAt = (Number.isFinite(started) && started > 0 ? started : Date.now()) + minutes * 60000;
        var tick = function () {
            var _a;
            var left = Math.max(0, Math.ceil((state.expiresAt - Date.now()) / 1000));
            $('cbt-total-time').textContent = formatTime(left);
            (_a = document.querySelector('.cbt-total-clock')) === null || _a === void 0 ? void 0 : _a.classList.toggle('is-low', left <= 300);
            if (left <= 0) {
                clearInterval(state.overallTimer);
                toast('Examination time has ended. Submitting your answers.');
                submitExam(true);
            }
        };
        tick();
        state.overallTimer = setInterval(tick, 500);
    }
    function startQuestionTimer() {
        return __awaiter(this, void 0, void 0, function () {
            var q, version, timing, error_3, end, server, localEnd, tick;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        clearInterval(state.timer);
                        q = state.questions[state.currentIndex];
                        version = ++state.timerVersion;
                        $('cbt-question-clock-label').textContent = 'QUESTION TIMER';
                        $('cbt-question-time').textContent = 'Sync…';
                        if (!q || !((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id))
                            return [2 /*return*/];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_open_question', { p_password: state.token, p_attempt_item_id: q.id })];
                    case 2:
                        timing = _c.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _c.sent();
                        if (version === state.timerVersion) {
                            $('cbt-question-time').textContent = '—';
                            $('cbt-save-status').textContent = "Timer could not be verified: ".concat(errText(error_3));
                        }
                        return [2 /*return*/];
                    case 4:
                        if (version !== state.timerVersion || ((_b = state.questions[state.currentIndex]) === null || _b === void 0 ? void 0 : _b.id) !== q.id)
                            return [2 /*return*/];
                        if (!(timing === null || timing === void 0 ? void 0 : timing.timer_enabled) || !(timing === null || timing === void 0 ? void 0 : timing.expires_at)) {
                            $('cbt-question-time').textContent = 'OFF';
                            return [2 /*return*/];
                        }
                        end = Date.parse(timing.expires_at), server = Date.parse(timing.server_now || new Date().toISOString());
                        if (!Number.isFinite(end) || !Number.isFinite(server)) {
                            $('cbt-question-time').textContent = '—';
                            return [2 /*return*/];
                        }
                        localEnd = Date.now() + Math.max(0, end - server);
                        tick = function () { return __awaiter(_this, void 0, void 0, function () {
                            var left;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        if (version !== state.timerVersion || ((_a = state.questions[state.currentIndex]) === null || _a === void 0 ? void 0 : _a.id) !== q.id) {
                                            clearInterval(state.timer);
                                            return [2 /*return*/];
                                        }
                                        left = Math.max(0, Math.ceil((localEnd - Date.now()) / 1000));
                                        $('cbt-question-time').textContent = "00:".concat(String(left).padStart(2, '0'));
                                        if (!(left <= 0)) return [3 /*break*/, 7];
                                        clearInterval(state.timer);
                                        if (state.autoAdvancing)
                                            return [2 /*return*/];
                                        state.autoAdvancing = true;
                                        _b.label = 1;
                                    case 1:
                                        _b.trys.push([1, , 6, 7]);
                                        if (!(state.currentIndex < state.questions.length - 1)) return [3 /*break*/, 3];
                                        return [4 /*yield*/, saveAnswer(q.id, q.answer, true)];
                                    case 2:
                                        _b.sent();
                                        toast("Question time ended. Moving to question ".concat(state.currentIndex + 2, "."));
                                        goTo(state.currentIndex + 1);
                                        return [3 /*break*/, 5];
                                    case 3:
                                        toast('Final question time ended. Submitting examination.');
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
    function openReviewModal() {
        var answered = state.questions.filter(function (q) { return String(q.answer || '').trim(); }).length;
        var unanswered = state.questions.length - answered;
        $('cbt-modal-answered').textContent = String(answered);
        $('cbt-modal-unanswered').textContent = String(unanswered);
        $('cbt-modal-flagged').textContent = String(state.flagged.size);
        $('cbt-modal-message').textContent = unanswered || state.flagged.size ? "".concat(unanswered, " question(s) are unanswered and ").concat(state.flagged.size, " are marked for review. You can return to any question below.") : 'All questions have been answered. You can submit your examination now.';
        var important = state.questions.map(function (q, index) { return ({ q: q, index: index }); }).filter(function (x) { return !String(x.q.answer || '').trim() || state.flagged.has(x.q.id); });
        $('cbt-modal-items').innerHTML = important.length ? important.map(function (_a) {
            var q = _a.q, index = _a.index;
            return "<button type=\"button\" data-jump=\"".concat(index, "\" class=\"").concat(state.flagged.has(q.id) ? 'is-flagged' : '', "\">Q").concat(index + 1).concat(!String(q.answer || '').trim() ? ' ·' : '', "</button>");
        }).join('') : '<p class="cbt-modal-clear">No unanswered or flagged questions.</p>';
        $('cbt-review-modal').hidden = false;
        $('cbt-modal-submit').focus();
    }
    function closeReviewModal() { $('cbt-review-modal').hidden = true; $('cbt-review-open').focus(); }
    function submitExam() {
        return __awaiter(this, arguments, void 0, function (auto) {
            var id, answers, result, error_4;
            var _a;
            if (auto === void 0) { auto = false; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id) || state.submitting)
                            return [2 /*return*/];
                        if (!auto) {
                            openReviewModal();
                            return [2 /*return*/];
                        }
                        state.submitting = true;
                        clearInterval(state.timer);
                        clearInterval(state.overallTimer);
                        $('cbt-modal-submit').disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        id = state.attempt.attempt_id;
                        answers = Object.fromEntries(state.questions.map(function (q) { return [q.id, String(q.answer || '')]; }));
                        return [4 /*yield*/, rpc('edu_submit_exam', { p_password: state.token, p_attempt_id: id, p_answers: answers })];
                    case 2:
                        result = _b.sent();
                        try {
                            sessionStorage.removeItem(attemptTimerKey());
                            sessionStorage.removeItem(ACTIVE_ATTEMPT_KEY);
                            sessionStorage.setItem("edu-afrika-result-".concat(id), JSON.stringify(result));
                        }
                        catch (_) { }
                        try {
                            localStorage.removeItem("edu-afrika-current-".concat(id));
                        }
                        catch (_) { }
                        state.result = result;
                        renderResult(result);
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _b.sent();
                        $('cbt-modal-submit').disabled = false;
                        $('cbt-save-status').textContent = "Submission issue: ".concat(errText(error_4));
                        toast("Could not submit yet: ".concat(errText(error_4)));
                        state.submitting = false;
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function renderResult(data) {
        var _a;
        show('cbt-result');
        document.body.classList.remove('edu-exam-active');
        $('cbt-result-title').textContent = data.status === 'time_up' ? 'Time is up. Your result is ready.' : 'Your examination has been submitted.';
        $('cbt-result-percent').textContent = "".concat(Number(data.percentage || 0).toFixed(1).replace(/\.0$/, ''), "%");
        $('cbt-result-earned').textContent = Number(data.earned_marks || 0).toFixed(2).replace(/\.00$/, '');
        $('cbt-result-total').textContent = Number(data.total_marks || ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.total_marks) || 0).toFixed(2).replace(/\.00$/, '');
        $('cbt-result-status').textContent = data.status === 'time_up' ? 'Time up' : 'Submitted';
        var review = Array.isArray(data.review) ? data.review : [];
        $('cbt-result-list').innerHTML = review.length ? review.map(function (item, index) { return "<article class=\"cbt-review-item\"><h3>".concat(index + 1, ". ").concat(esc(item.question || 'Question'), "</h3><p class=\"").concat(item.is_correct ? 'correct' : 'incorrect', "\">").concat(item.is_correct ? '✓ Correct' : '✕ Not correct', " \u00B7 ").concat(Number(item.marks_awarded || 0), " / ").concat(Number(item.marks || 0), " marks</p><p><b>Your answer:</b> ").concat(esc(item.your_answer || 'No answer'), "</p><p><b>Correct answer:</b> ").concat(esc(item.correct_answer || ''), "</p>").concat(item.explanation ? "<p><b>Explanation:</b> ".concat(esc(item.explanation), "</p>") : '').concat(item.id ? "<details class=\"cbt-report-details\"><summary>Report a problem with this question</summary><select data-report-reason=\"".concat(esc(item.id), "\"><option value=\"wrong_answer\">Answer may be incorrect</option><option value=\"ambiguous\">Question is ambiguous</option><option value=\"typo\">Typographical error</option><option value=\"out_of_syllabus\">Outside the syllabus</option><option value=\"duplicate\">Duplicate question</option><option value=\"other\">Other issue</option></select><textarea data-report-details=\"").concat(esc(item.id), "\" rows=\"2\" placeholder=\"Describe the issue (optional)\"></textarea><button class=\"cbt-button cbt-button-outline\" type=\"button\" data-report-submit=\"").concat(esc(item.id), "\">Send report</button></details>") : '', "</article>"); }).join('') : '<p>No answer review was returned for this attempt.</p>';
        $('cbt-review-modal').hidden = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function reportQuestion(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, id, reason, details, error_5;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        button = event.target.closest('[data-report-submit]');
                        if (!button)
                            return [2 /*return*/];
                        id = button.dataset.reportSubmit;
                        reason = ((_a = document.querySelector("[data-report-reason=\"".concat(CSS.escape(id), "\"]"))) === null || _a === void 0 ? void 0 : _a.value) || 'other';
                        details = ((_b = document.querySelector("[data-report-details=\"".concat(CSS.escape(id), "\"]"))) === null || _b === void 0 ? void 0 : _b.value) || '';
                        button.disabled = true;
                        button.textContent = 'Sending…';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_report_question', { p_password: state.token, p_attempt_item_id: id, p_reason: reason, p_details: details })];
                    case 2:
                        _c.sent();
                        button.textContent = 'Report sent';
                        toast('Your question report has been sent to the EDU-AFRIKA review team.');
                        return [3 /*break*/, 4];
                    case 3:
                        error_5 = _c.sent();
                        button.disabled = false;
                        button.textContent = 'Send report';
                        toast(errText(error_5));
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () {
        $('cbt-question-palette').addEventListener('click', function (event) { var button = event.target.closest('[data-index]'); if (button)
            goTo(Number(button.dataset.index)); });
        $('cbt-prev').addEventListener('click', function () { return goTo(state.currentIndex - 1); });
        $('cbt-next').addEventListener('click', function () { if (state.currentIndex < state.questions.length - 1)
            goTo(state.currentIndex + 1);
        else
            openReviewModal(); });
        $('cbt-flag-next').addEventListener('click', markForReviewAndNext);
        $('cbt-clear').addEventListener('click', clearResponse);
        $('cbt-review-open').addEventListener('click', openReviewModal);
        $('cbt-modal-x').addEventListener('click', closeReviewModal);
        $('cbt-modal-return').addEventListener('click', closeReviewModal);
        $('cbt-modal-submit').addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
            var unanswered, flagged, confirmText;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (state.submitting)
                            return [2 /*return*/];
                        unanswered = state.questions.filter(function (q) { return !String(q.answer || '').trim(); }).length;
                        flagged = state.flagged.size;
                        confirmText = "Submit this examination now?\n\n".concat(unanswered, " unanswered question(s).\n").concat(flagged, " marked for review.\nYou will not be able to change your answers afterwards.");
                        return [4 /*yield*/, window.FrnxupPrompts.confirm(confirmText)];
                    case 1:
                        if (!(_a.sent()))
                            return [2 /*return*/];
                        submitExam(true);
                        return [2 /*return*/];
                }
            });
        }); });
        $('cbt-review-modal').addEventListener('click', function (event) { if (event.target.matches('[data-close-modal]'))
            closeReviewModal(); var jump = event.target.closest('[data-jump]'); if (jump) {
            closeReviewModal();
            goTo(Number(jump.dataset.jump));
        } });
        $('cbt-result-list').addEventListener('click', reportQuestion);
        document.addEventListener('keydown', function (event) {
            var _a;
            if ($('cbt-review-modal') && !$('cbt-review-modal').hidden) {
                if (event.key === 'Escape')
                    closeReviewModal();
                return;
            }
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes((_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.tagName))
                return;
            if (event.key === 'ArrowLeft')
                goTo(state.currentIndex - 1);
            if (event.key === 'ArrowRight' && state.currentIndex < state.questions.length - 1)
                goTo(state.currentIndex + 1);
        });
        init().catch(function (error) { return setError('The examination could not be loaded', "".concat(errText(error), " Return to the workspace, check your connection and resume the exam.")); });
    });
})();
