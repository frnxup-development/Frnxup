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
    var client = null;
    var state = { user: null, token: '', name: 'Student', attempt: null, questions: [], currentIndex: 0, visited: new Set(), expired: new Set(), flagged: new Set(), timer: null, overallTimer: null, timerVersion: 0, autoAdvancing: false, saving: new Map(), submitting: false, toastTimer: null, expiresAt: 0, subjectNames: {}, examName: 'Examination', speechEnabled: true, speechSupported: ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window), startParams: null, alertSoundEnabled: true, audioContext: null, resultAttemptId: null, pauseBusy: false };
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var errText = function (error) { return (error === null || error === void 0 ? void 0 : error.message) || 'The request could not be completed. Please try again.'; };
    function show(id) { ['cbt-loading', 'cbt-error', 'cbt-prestart', 'cbt-exam', 'cbt-result'].forEach(function (key) { if ($(key))
        $(key).hidden = key !== id; }); }
    function setError(title, text) { show('cbt-error'); $('cbt-error-title').textContent = title; $('cbt-error-text').textContent = text; document.documentElement.classList.remove('fx-auth-pending'); }
    function rpc(name_1) {
        return __awaiter(this, arguments, void 0, function (name, args) {
            var _a, data, error;
            if (args === void 0) { args = {}; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!client)
                            throw new Error('The exam service is not connected. Reload this page and try again.');
                        return [4 /*yield*/, client.rpc(name, args)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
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
    function progressKey(kind) { return state.attempt ? "edu-afrika-".concat(kind, "-").concat(state.attempt.attempt_id) : ''; }
    function loadProgress() {
        state.visited = new Set();
        state.expired = new Set();
        try {
            var v = JSON.parse(localStorage.getItem(progressKey('visited')) || '[]');
            if (Array.isArray(v))
                v.forEach(function (n) { var i = Number(n); if (Number.isInteger(i) && i >= 0 && i < state.questions.length)
                    state.visited.add(i); });
        }
        catch (_) { }
        try {
            var v = JSON.parse(localStorage.getItem(progressKey('expired')) || '[]');
            if (Array.isArray(v))
                v.forEach(function (n) { var i = Number(n); if (Number.isInteger(i) && i >= 0 && i < state.questions.length)
                    state.expired.add(i); });
        }
        catch (_) { }
        state.questions.forEach(function (q, index) { if (q.question_expired === true)
            state.expired.add(index); });
    }
    function saveProgress() {
        try {
            localStorage.setItem(progressKey('visited'), JSON.stringify(__spreadArray([], __read(state.visited), false)));
            localStorage.setItem(progressKey('expired'), JSON.stringify(__spreadArray([], __read(state.expired), false)));
        }
        catch (_) { }
    }
    function subjectGroups() {
        var groups = [];
        var byCode = new Map();
        state.questions.forEach(function (q, index) {
            var code = String(q.subject_code || 'UNSPECIFIED');
            if (!byCode.has(code)) {
                var group = { code: code, name: questionName(code), indices: [] };
                byCode.set(code, group);
                groups.push(group);
            }
            byCode.get(code).indices.push(index);
        });
        return groups;
    }
    function subjectIsComplete(group) {
        return group.indices.every(function (index) { var _a; return String(((_a = state.questions[index]) === null || _a === void 0 ? void 0 : _a.answer) || '').trim() !== '' || state.expired.has(index); });
    }
    function canEnterSubject(groupIndex) {
        var groups = subjectGroups();
        for (var i = 0; i < groupIndex; i++)
            if (!subjectIsComplete(groups[i]))
                return false;
        return true;
    }
    function markQuestionExpired(index) { state.expired.add(index); state.visited.add(index); saveProgress(); renderPalette(); renderSubjectProgress(); }
    function renderSubjectProgress() {
        var _a;
        var host = $('cbt-subject-progress');
        if (!host)
            return;
        var groups = subjectGroups();
        if (!groups.length) {
            host.innerHTML = '';
            return;
        }
        var currentCode = (_a = state.questions[state.currentIndex]) === null || _a === void 0 ? void 0 : _a.subject_code;
        var currentGroupIndex = Math.max(0, groups.findIndex(function (g) { return g.code === currentCode; }));
        var current = groups[currentGroupIndex];
        var done = current.indices.filter(function (i) { var _a; return String(((_a = state.questions[i]) === null || _a === void 0 ? void 0 : _a.answer) || '').trim() !== '' || state.expired.has(i); }).length;
        var complete = groups.filter(subjectIsComplete).length;
        host.innerHTML = "<div class=\"cbt-subject-progress-current\"><span class=\"cbt-eyebrow\">CURRENT SUBJECT \u00B7 ".concat(currentGroupIndex + 1, " OF ").concat(groups.length, "</span><b>").concat(esc(current.name), "</b><span>").concat(done, " of ").concat(current.indices.length, " questions completed \u00B7 ").concat(complete, "/").concat(groups.length, " subjects completed</span></div><div class=\"cbt-subject-progress-steps\">").concat(groups.map(function (g, i) { return "<span class=\"".concat(subjectIsComplete(g) ? 'is-complete' : i === currentGroupIndex ? 'is-current' : i < currentGroupIndex ? 'is-previous' : 'is-locked', "\">").concat(i + 1, ". ").concat(esc(g.name), "</span>"); }).join(''), "</div>");
    }
    function setPausedUI(paused) {
        var panel = $('cbt-paused-panel'), layout = $('cbt-layout'), progress = $('cbt-progress-wrap'), subjectProgress = $('cbt-subject-progress');
        if (panel)
            panel.hidden = !paused;
        if (layout)
            layout.hidden = paused;
        if (progress)
            progress.hidden = paused;
        if (subjectProgress)
            subjectProgress.hidden = paused;
        if ($('cbt-pause-toggle'))
            $('cbt-pause-toggle').hidden = paused;
        if ($('cbt-review-open'))
            $('cbt-review-open').hidden = paused;
        if (paused) {
            clearInterval(state.timer);
            clearInterval(state.overallTimer);
            state.timerVersion++;
            if (window.speechSynthesis)
                window.speechSynthesis.cancel();
            $('cbt-total-time').textContent = 'PAUSED';
            $('cbt-question-time').textContent = 'PAUSED';
            $('cbt-question-clock-label').textContent = 'QUESTION TIMER';
        }
        else if ($('cbt-pause-toggle'))
            $('cbt-pause-toggle').textContent = 'Ⅱ Pause exam';
    }
    function toggleExamPause(shouldPause) {
        return __awaiter(this, void 0, void 0, function () {
            var button, q, questionStillOpen, timing, deadline, serverNow, result, result, error_1;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id) || state.submitting || state.pauseBusy)
                            return [2 /*return*/];
                        state.pauseBusy = true;
                        (_b = $('cbt-layout')) === null || _b === void 0 ? void 0 : _b.classList.add('is-pausing');
                        button = shouldPause ? $('cbt-pause-toggle') : $('cbt-resume-toggle');
                        if (button) {
                            button.disabled = true;
                            button.textContent = shouldPause ? 'Saving and pausing…' : 'Resuming…';
                        }
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 10, 11, 12]);
                        if (!shouldPause) return [3 /*break*/, 7];
                        q = state.questions[state.currentIndex];
                        if (!q) return [3 /*break*/, 5];
                        questionStillOpen = true;
                        if (!state.attempt.question_timer_enabled) return [3 /*break*/, 3];
                        return [4 /*yield*/, rpc('edu_open_question', { p_password: state.token, p_attempt_item_id: q.id })];
                    case 2:
                        timing = _d.sent();
                        deadline = Date.parse((timing === null || timing === void 0 ? void 0 : timing.expires_at) || '');
                        serverNow = Date.parse((timing === null || timing === void 0 ? void 0 : timing.server_now) || '');
                        if (Number.isFinite(deadline) && Number.isFinite(serverNow) && deadline <= serverNow)
                            questionStillOpen = false;
                        _d.label = 3;
                    case 3:
                        if (!questionStillOpen) return [3 /*break*/, 5];
                        return [4 /*yield*/, rpc('edu_save_answer', { p_password: state.token, p_attempt_item_id: q.id, p_answer: String(q.answer || '') })];
                    case 4:
                        _d.sent();
                        _d.label = 5;
                    case 5: return [4 /*yield*/, rpc('edu_pause_exam', { p_password: state.token, p_attempt_id: state.attempt.attempt_id, p_attempt_item_id: (q === null || q === void 0 ? void 0 : q.id) || null })];
                    case 6:
                        result = _d.sent();
                        state.attempt.is_paused = true;
                        state.attempt.paused_at = (result === null || result === void 0 ? void 0 : result.paused_at) || new Date().toISOString();
                        setPausedUI(true);
                        toast('Examination paused. Your answers and remaining time are saved.');
                        return [3 /*break*/, 9];
                    case 7: return [4 /*yield*/, rpc('edu_resume_exam', { p_password: state.token, p_attempt_id: state.attempt.attempt_id })];
                    case 8:
                        result = _d.sent();
                        if (result === null || result === void 0 ? void 0 : result.started_at)
                            state.attempt.started_at = result.started_at;
                        state.attempt.is_paused = false;
                        state.attempt.paused_at = null;
                        setPausedUI(false);
                        startOverallTimer();
                        renderCurrentQuestion();
                        toast('Examination resumed. Your countdown continues from where you paused.');
                        _d.label = 9;
                    case 9: return [3 /*break*/, 12];
                    case 10:
                        error_1 = _d.sent();
                        toast("Unable to ".concat(shouldPause ? 'pause' : 'resume', " the examination: ").concat(errText(error_1)));
                        return [3 /*break*/, 12];
                    case 11:
                        state.pauseBusy = false;
                        (_c = $('cbt-layout')) === null || _c === void 0 ? void 0 : _c.classList.remove('is-pausing');
                        if (button) {
                            button.disabled = false;
                            button.textContent = shouldPause ? 'Ⅱ Pause exam' : 'Continue examination →';
                        }
                        return [7 /*endfinally*/];
                    case 12: return [2 /*return*/];
                }
            });
        });
    }
    function createExamClient() {
        var _a;
        var cfg = window.FRNXUP_CONFIG || {};
        if (!((_a = window.supabase) === null || _a === void 0 ? void 0 : _a.createClient) || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
            throw new Error('EDU-AFRIKA is not connected to Supabase. Check js/config.js and reload.');
        }
        var storage = {
            getItem: function (key) {
                try {
                    var choice = localStorage.getItem('frnxup_remember_device');
                    if (choice === '1')
                        return localStorage.getItem(key);
                    if (choice === '0')
                        return sessionStorage.getItem(key);
                    var legacy = localStorage.getItem(key);
                    return legacy !== null ? legacy : sessionStorage.getItem(key);
                }
                catch (_) {
                    try {
                        return sessionStorage.getItem(key);
                    }
                    catch (_) {
                        return null;
                    }
                }
            },
            setItem: function (key, value) {
                try {
                    var remember = localStorage.getItem('frnxup_remember_device') === '1';
                    var target = remember ? localStorage : sessionStorage;
                    var other = remember ? sessionStorage : localStorage;
                    target.setItem(key, value);
                    other.removeItem(key);
                }
                catch (_) {
                    try {
                        sessionStorage.setItem(key, value);
                    }
                    catch (_) { }
                }
            },
            removeItem: function (key) { try {
                localStorage.removeItem(key);
            }
            catch (_) { } try {
                sessionStorage.removeItem(key);
            }
            catch (_) { } }
        };
        client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
            auth: { storage: storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
    }
    function readStartRequest(params) {
        var examCode = String(params.get('exam') || '').trim().toUpperCase();
        var subjects = [];
        try {
            subjects = JSON.parse(params.get('subjects') || '[]');
        }
        catch (_) { }
        var types = String(params.get('types') || 'mcq,fill_gap').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x === 'mcq' || x === 'fill_gap'; });
        var count = Math.min(400, Math.max(1, Number.parseInt(params.get('count') || '20', 10) || 20));
        var mode = String(params.get('mode') || 'practice');
        var topic = String(params.get('topic') || '').trim();
        var programme = String(params.get('programme') || '').trim() || null;
        var timerEnabled = params.get('timer') !== '0';
        var repeatPractice = params.get('repeat') === '1';
        if (!/^[A-Z0-9_-]{2,40}$/.test(examCode))
            throw new Error('The selected examination code is missing or invalid. Return to the student workspace and choose an examination.');
        if (!Array.isArray(subjects) || !subjects.length || subjects.length > 12 || subjects.some(function (x) { return typeof x !== 'string' || !x.trim(); }) || new Set(subjects).size !== subjects.length) {
            throw new Error('Your subject selection is missing or invalid. Return to the student workspace and select at least one subject.');
        }
        if (!types.length || new Set(types).size !== types.length)
            throw new Error('Choose at least one valid question format in the student workspace.');
        if (!['practice', 'timed', 'mock', 'revision', 'challenge'].includes(mode))
            throw new Error('The selected examination mode is not supported.');
        if (mode === 'revision' && !topic)
            throw new Error('Choose a revision topic before starting this examination.');
        if (count < subjects.length)
            throw new Error('The selected question count is lower than the number of selected subjects. Select fewer subjects or publish more questions.');
        return { examCode: examCode, subjects: subjects, types: types, count: count, mode: mode, topic: topic, programme: programme, timerEnabled: timerEnabled, repeatPractice: repeatPractice };
    }
    function createRequestedAttempt(params) {
        return __awaiter(this, void 0, void 0, function () {
            var request, activeTypes, effectiveCount, lastError, _loop_1, tries, state_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        request = readStartRequest(params);
                        activeTypes = request.types.slice();
                        effectiveCount = request.count;
                        lastError = null;
                        _loop_1 = function (tries) {
                            var result, error_2, detail, active, _1, missingFormat_1, remaining, alternate;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        _b.trys.push([0, 2, , 7]);
                                        return [4 /*yield*/, rpc('edu_start_exam', {
                                                p_password: state.token,
                                                p_exam_code: request.examCode,
                                                p_subject_codes: request.subjects,
                                                p_types: activeTypes,
                                                p_question_count: effectiveCount,
                                                p_question_timer_enabled: request.timerEnabled,
                                                p_programme_id: request.programme,
                                                p_exam_mode: request.mode,
                                                p_topic_code: request.mode === 'revision' ? request.topic : null,
                                                p_repeat_practice: request.repeatPractice
                                            })];
                                    case 1:
                                        result = _b.sent();
                                        if (!(result === null || result === void 0 ? void 0 : result.attempt_id))
                                            throw new Error('The exam service did not return an examination ID. Please return to the workspace and try again.');
                                        if (activeTypes.length !== request.types.length)
                                            toast('Your published question bank contains one question format for this selection. The available format has been used.');
                                        if (Number(result.question_count) < effectiveCount)
                                            toast("Your CBT contains ".concat(result.question_count, " published question(s) available to you."));
                                        if (result.allocation_note)
                                            toast(result.allocation_note);
                                        return [2 /*return*/, { value: result.attempt_id }];
                                    case 2:
                                        error_2 = _b.sent();
                                        lastError = error_2;
                                        detail = errText(error_2);
                                        if (!/unfinished examination|already have an unfinished|resume or submit/i.test(detail)) return [3 /*break*/, 6];
                                        _b.label = 3;
                                    case 3:
                                        _b.trys.push([3, 5, , 6]);
                                        return [4 /*yield*/, rpc('edu_get_active_attempt', { p_password: state.token })];
                                    case 4:
                                        active = _b.sent();
                                        if ((active === null || active === void 0 ? void 0 : active.active) && active.attempt_id)
                                            return [2 /*return*/, { value: active.attempt_id }];
                                        return [3 /*break*/, 6];
                                    case 5:
                                        _1 = _b.sent();
                                        return [3 /*break*/, 6];
                                    case 6:
                                        missingFormat_1 = detail.match(/no (?:never-issued|eligible) (mcq|fill_gap) question (?:available|exists|remains)/i);
                                        if (missingFormat_1 && activeTypes.length > 1) {
                                            activeTypes = activeTypes.filter(function (type) { return type !== missingFormat_1[1].toLowerCase(); });
                                            if (activeTypes.length)
                                                return [2 /*return*/, "continue"];
                                        }
                                        remaining = detail.match(/Only\s+(\d+)\s+never-issued unique question/i);
                                        if (remaining && Number(remaining[1]) >= request.subjects.length && Number(remaining[1]) < effectiveCount) {
                                            effectiveCount = Number(remaining[1]);
                                            return [2 /*return*/, "continue"];
                                        }
                                        if (/No approved questions are available|No approved published questions are available/i.test(detail) && activeTypes.length > 1) {
                                            activeTypes = [activeTypes[0]];
                                            return [2 /*return*/, "continue"];
                                        }
                                        if (/No approved questions are available|No approved published questions are available/i.test(detail) && activeTypes.length === 1 && request.types.length > 1) {
                                            alternate = request.types.find(function (type) { return type !== activeTypes[0]; });
                                            if (alternate) {
                                                activeTypes = [alternate];
                                                return [2 /*return*/, "continue"];
                                            }
                                        }
                                        throw error_2;
                                    case 7: return [2 /*return*/];
                                }
                            });
                        };
                        tries = 0;
                        _a.label = 1;
                    case 1:
                        if (!(tries < 6)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(tries)];
                    case 2:
                        state_1 = _a.sent();
                        if (typeof state_1 === "object")
                            return [2 /*return*/, state_1.value];
                        _a.label = 3;
                    case 3:
                        tries++;
                        return [3 /*break*/, 1];
                    case 4: throw lastError || new Error('The published question bank could not fill this examination. Ask the administrator to check the selected exam and subject.');
                }
            });
        });
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, sessionData, sessionError, session, next, login, valid, error_3, params, expectedId, error_4, wasStarting;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 9, , 10]);
                        createExamClient();
                        return [4 /*yield*/, client.auth.getSession()];
                    case 1:
                        _a = _d.sent(), sessionData = _a.data, sessionError = _a.error;
                        if (sessionError)
                            throw sessionError;
                        session = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session;
                        if (!(session === null || session === void 0 ? void 0 : session.user)) {
                            next = encodeURIComponent(location.pathname + location.search + location.hash);
                            $('cbt-error-text').textContent = 'Your Frnxup sign-in could not be restored in this tab. Sign in to Frnxup, then return to this examination.';
                            login = $('cbt-login-link');
                            if (login) {
                                login.hidden = false;
                                login.href = "/Auth/index.html?next=".concat(next);
                            }
                            setError('Your Frnxup sign-in is required', $('cbt-error-text').textContent);
                            return [2 /*return*/];
                        }
                        state.user = session.user;
                        state.name = ((_b = session.user.user_metadata) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = session.user.user_metadata) === null || _c === void 0 ? void 0 : _c.username) || session.user.email || 'Student';
                        $('cbt-student-label').textContent = state.name;
                        valid = false;
                        _d.label = 2;
                    case 2:
                        _d.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, validateToken()];
                    case 3:
                        valid = _d.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_3 = _d.sent();
                        setError('Your EDU-AFRIKA session could not be verified', "".concat(errText(error_3), " Your Frnxup account remains signed in. Return to the student workspace and use Resume exam if this continues."));
                        return [2 /*return*/];
                    case 5:
                        if (!valid) {
                            setError('Your EDU-AFRIKA session needs attention', 'Your Frnxup sign-in is active, but your EDU-AFRIKA session token is missing or expired. Return to the student workspace, sign in to EDU-AFRIKA, then choose Resume exam. This page will not redirect you away automatically.');
                            return [2 /*return*/];
                        }
                        params = new URLSearchParams(location.search);
                        if (!(params.get('start') === '1')) return [3 /*break*/, 7];
                        state.startParams = params;
                        return [4 /*yield*/, renderPrestart(params)];
                    case 6:
                        _d.sent();
                        show('cbt-prestart');
                        return [2 /*return*/];
                    case 7:
                        expectedId = getAttemptId();
                        if (!expectedId) {
                            setError('No examination was selected', 'Choose an examination and subject in the EDU-AFRIKA student workspace, then press Start CBT.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, loadAttempt(expectedId)];
                    case 8:
                        _d.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        error_4 = _d.sent();
                        wasStarting = new URLSearchParams(location.search).get('start') === '1';
                        setError(wasStarting ? 'Your question paper could not be prepared' : 'The examination could not be loaded', "".concat(errText(error_4), " Your student session has not been silently cleared. Return to the EDU-AFRIKA workspace, check the selected exam and published subject questions, then try again."));
                        return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function renderPrestart(params) {
        return __awaiter(this, void 0, void 0, function () {
            var request, examLabel, data, _2, names, data, _3, actualCount, available, rows, topicRow, pools, byCode_1, _4, startButton, warning;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        request = readStartRequest(params);
                        examLabel = request.examCode;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, client.from('edu_exam_types').select('name,duration_minutes').eq('code', request.examCode).maybeSingle()];
                    case 2:
                        data = (_a.sent()).data;
                        if (data === null || data === void 0 ? void 0 : data.name)
                            examLabel = data.name;
                        $('cbt-ready-duration').textContent = (data === null || data === void 0 ? void 0 : data.duration_minutes) ? formatTime(Number(data.duration_minutes) * 60) : 'As configured';
                        return [3 /*break*/, 4];
                    case 3:
                        _2 = _a.sent();
                        $('cbt-ready-duration').textContent = 'As configured';
                        return [3 /*break*/, 4];
                    case 4:
                        names = [];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, client.from('edu_subjects').select('code,name').in('code', request.subjects)];
                    case 6:
                        data = (_a.sent()).data;
                        (data || []).forEach(function (row) { state.subjectNames[row.code] = row.name; names.push(row.name); });
                        return [3 /*break*/, 8];
                    case 7:
                        _3 = _a.sent();
                        return [3 /*break*/, 8];
                    case 8:
                        if (!names.length)
                            names.push.apply(names, __spreadArray([], __read(request.subjects), false));
                        state.examName = examLabel;
                        $('cbt-ready-exam').textContent = examLabel;
                        $('cbt-ready-subjects').textContent = names.join(', ');
                        actualCount = request.count;
                        _a.label = 9;
                    case 9:
                        _a.trys.push([9, 14, , 15]);
                        available = 0;
                        if (!(request.mode === 'revision')) return [3 /*break*/, 11];
                        return [4 /*yield*/, rpc('edu_available_topics', { p_exam_code: request.examCode, p_subject_codes: request.subjects, p_programme_id: request.programme })];
                    case 10:
                        rows = _a.sent();
                        topicRow = (Array.isArray(rows) ? rows : []).find(function (row) { return String(row.topic_code) === request.topic; });
                        available = Number(request.repeatPractice ? ((topicRow === null || topicRow === void 0 ? void 0 : topicRow.question_count) || 0) : ((topicRow === null || topicRow === void 0 ? void 0 : topicRow.unused_question_count) || 0));
                        return [3 /*break*/, 13];
                    case 11: return [4 /*yield*/, rpc('edu_available_subjects', { p_exam_code: request.examCode, p_programme_id: request.programme })];
                    case 12:
                        pools = _a.sent();
                        byCode_1 = new Map((Array.isArray(pools) ? pools : []).map(function (row) { return [row.code, row]; }));
                        available = request.subjects.reduce(function (sum, code) { var row = byCode_1.get(code); return sum + Number(request.repeatPractice ? ((row === null || row === void 0 ? void 0 : row.question_count) || 0) : ((row === null || row === void 0 ? void 0 : row.unused_question_count) || 0)); }, 0);
                        _a.label = 13;
                    case 13:
                        actualCount = Math.min(request.count, available || 0);
                        return [3 /*break*/, 15];
                    case 14:
                        _4 = _a.sent();
                        return [3 /*break*/, 15];
                    case 15:
                        $('cbt-ready-count').textContent = actualCount ? "".concat(actualCount, " question").concat(actualCount === 1 ? '' : 's', " in this paper").concat(actualCount < request.count ? " (".concat(request.count, " requested; pool-limited)") : '') : "".concat(request.count, " questions requested");
                        $('cbt-ready-question-time').textContent = request.timerEnabled ? '30 seconds per question' : 'Off';
                        $('cbt-ready-mode').textContent = request.mode.toUpperCase();
                        $('cbt-prestart-intro').textContent = "This ".concat(examLabel, " practice paper is prepared for ").concat(actualCount || request.count, " question(s) in ").concat(names.join(', '), ". ").concat(request.timerEnabled ? 'Each question has 30 seconds. The system will sound a critical alert when time expires before it moves on.' : 'The per-question timer is off.', " Are you sure you want to start?");
                        $('cbt-ready-sound-enabled').checked = state.alertSoundEnabled;
                        startButton = $('cbt-start-confirm');
                        if (startButton) {
                            startButton.disabled = actualCount === 0;
                            startButton.textContent = actualCount ? 'Start examination →' : 'No eligible published questions';
                        }
                        warning = $('cbt-ready-availability-warning');
                        if (warning) {
                            warning.hidden = !(actualCount > 0 && actualCount < request.count);
                            warning.textContent = "Only ".concat(actualCount, " eligible question(s) are currently available in this published pool. The exam will use all ").concat(actualCount, ".");
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadAttempt(expectedId) {
        return __awaiter(this, void 0, void 0, function () {
            var data, cached, requestedOrder, rank, savedIndex;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        show('cbt-loading');
                        return [4 /*yield*/, rpc('edu_get_active_attempt', { p_password: state.token })];
                    case 1:
                        data = _a.sent();
                        if (!(data === null || data === void 0 ? void 0 : data.active)) {
                            try {
                                cached = sessionStorage.getItem("edu-afrika-result-".concat(expectedId));
                                if (cached) {
                                    renderResult(JSON.parse(cached));
                                    return [2 /*return*/];
                                }
                            }
                            catch (_) { }
                            setError('No active examination was found', 'The attempt is no longer in progress. Return to your student workspace to start another CBT or review your completed attempts.');
                            return [2 /*return*/];
                        }
                        if (String(data.attempt_id) !== String(expectedId)) {
                            setError('This examination link is out of date', 'A different exam is active for this student account. Return to the workspace and use Resume exam to open the active attempt.');
                            return [2 /*return*/];
                        }
                        state.attempt = data;
                        requestedOrder = Array.isArray(data.subject_codes) ? data.subject_codes : [];
                        rank = new Map(requestedOrder.map(function (code, index) { return [String(code), index]; }));
                        state.questions = (data.questions || []).map(function (q) { return (__assign(__assign({}, q), { answer: q.answer || '' })); }).sort(function (a, b) {
                            var ar = rank.has(String(a.subject_code)) ? rank.get(String(a.subject_code)) : 999;
                            var br = rank.has(String(b.subject_code)) ? rank.get(String(b.subject_code)) : 999;
                            return ar - br || Number(a.order || 0) - Number(b.order || 0);
                        });
                        if (!state.questions.length) {
                            setError('No published questions were attached to this attempt', 'The exam attempt exists but has no question items. Ask the EDU-AFRIKA administrator to check the published question bank.');
                            return [2 /*return*/];
                        }
                        loadFlags();
                        loadProgress();
                        savedIndex = Number(localStorage.getItem("edu-afrika-current-".concat(data.attempt_id)) || 0);
                        state.currentIndex = Math.min(Math.max(0, savedIndex), state.questions.length - 1);
                        state.visited.add(state.currentIndex);
                        saveProgress();
                        return [4 /*yield*/, loadLabels()];
                    case 2:
                        _a.sent();
                        renderAttempt();
                        show('cbt-exam');
                        document.body.classList.add('edu-exam-active');
                        if (data.is_paused) {
                            setPausedUI(true);
                            renderCurrentQuestion();
                        }
                        else {
                            setPausedUI(false);
                            startOverallTimer();
                            renderCurrentQuestion();
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function beginPreparedExam() {
        return __awaiter(this, void 0, void 0, function () {
            var button, attemptId, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('cbt-start-confirm');
                        if (!state.startParams || (button === null || button === void 0 ? void 0 : button.disabled))
                            return [2 /*return*/];
                        button.disabled = true;
                        button.textContent = 'Preparing your paper…';
                        state.alertSoundEnabled = $('cbt-ready-sound-enabled').checked;
                        try {
                            localStorage.setItem('edu-afrika-alert-sound-v1', state.alertSoundEnabled ? '1' : '0');
                        }
                        catch (_) { }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, 6, 7]);
                        return [4 /*yield*/, unlockAlertAudio()];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, createRequestedAttempt(state.startParams)];
                    case 3:
                        attemptId = _a.sent();
                        try {
                            sessionStorage.setItem(ACTIVE_ATTEMPT_KEY, String(attemptId));
                        }
                        catch (_) { }
                        history.replaceState(null, '', "".concat(location.pathname, "?attempt=").concat(encodeURIComponent(attemptId)));
                        state.startParams = null;
                        return [4 /*yield*/, loadAttempt(attemptId)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        error_5 = _a.sent();
                        setError('Your question paper could not be prepared', "".concat(errText(error_5), " Your session has not been cleared. Return to the workspace, check the published question pool, and try again."));
                        return [3 /*break*/, 7];
                    case 6:
                        button.disabled = false;
                        button.textContent = 'Start examination →';
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function sleep(ms) { return new Promise(function (resolve) { return setTimeout(resolve, ms); }); }
    function unlockAlertAudio() {
        return __awaiter(this, void 0, void 0, function () {
            var AudioCtx, _5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.alertSoundEnabled)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        AudioCtx = window.AudioContext || window.webkitAudioContext;
                        if (!AudioCtx)
                            return [2 /*return*/];
                        if (!state.audioContext)
                            state.audioContext = new AudioCtx();
                        if (!(state.audioContext.state === 'suspended')) return [3 /*break*/, 3];
                        return [4 /*yield*/, state.audioContext.resume()];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3: return [3 /*break*/, 5];
                    case 4:
                        _5 = _a.sent();
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function playAlertTone(frequency, duration, volume, delay) {
        if (frequency === void 0) { frequency = 880; }
        if (duration === void 0) { duration = 180; }
        if (volume === void 0) { volume = .18; }
        if (delay === void 0) { delay = 0; }
        if (!state.alertSoundEnabled || !state.audioContext || state.audioContext.state !== 'running')
            return;
        try {
            var ctx = state.audioContext, when = ctx.currentTime + delay / 1000, osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(frequency, when);
            gain.gain.setValueAtTime(.0001, when);
            gain.gain.exponentialRampToValueAtTime(volume, when + .015);
            gain.gain.exponentialRampToValueAtTime(.0001, when + duration / 1000);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(when);
            osc.stop(when + duration / 1000 + .02);
        }
        catch (_) { }
    }
    function playCriticalTimeUp() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (!state.alertSoundEnabled)
                            return [2 /*return*/];
                        (_b = (_a = $('cbt-question-time')) === null || _a === void 0 ? void 0 : _a.parentElement) === null || _b === void 0 ? void 0 : _b.classList.add('is-critical');
                        playAlertTone(1040, 220, .22, 0);
                        playAlertTone(780, 220, .22, 280);
                        playAlertTone(1040, 320, .24, 560);
                        return [4 /*yield*/, sleep(1050)];
                    case 1:
                        _e.sent();
                        (_d = (_c = $('cbt-question-time')) === null || _c === void 0 ? void 0 : _c.parentElement) === null || _d === void 0 ? void 0 : _d.classList.remove('is-critical');
                        return [2 /*return*/];
                }
            });
        });
    }
    function initAlertSoundControls() {
        var _this = this;
        var _a;
        try {
            state.alertSoundEnabled = localStorage.getItem('edu-afrika-alert-sound-v1') !== '0';
        }
        catch (_) {
            state.alertSoundEnabled = true;
        }
        var unlockOnGesture = function () { if (state.alertSoundEnabled)
            unlockAlertAudio(); };
        document.addEventListener('pointerdown', unlockOnGesture, { once: true, passive: true });
        document.addEventListener('keydown', unlockOnGesture, { once: true });
        var toggle = $('cbt-alert-sound-toggle');
        if (toggle) {
            updateAlertSoundToggle();
            toggle.addEventListener('click', function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        state.alertSoundEnabled = !state.alertSoundEnabled;
                        try {
                            localStorage.setItem('edu-afrika-alert-sound-v1', state.alertSoundEnabled ? '1' : '0');
                        }
                        catch (_) { }
                        if (!state.alertSoundEnabled) return [3 /*break*/, 2];
                        return [4 /*yield*/, unlockAlertAudio()];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2:
                        updateAlertSoundToggle();
                        return [2 /*return*/];
                }
            }); }); });
        }
        (_a = $('cbt-ready-sound-enabled')) === null || _a === void 0 ? void 0 : _a.addEventListener('change', function (event) { state.alertSoundEnabled = !!event.target.checked; try {
            localStorage.setItem('edu-afrika-alert-sound-v1', state.alertSoundEnabled ? '1' : '0');
        }
        catch (_) { } updateAlertSoundToggle(); });
    }
    function updateAlertSoundToggle() { var b = $('cbt-alert-sound-toggle'); if (!b)
        return; b.textContent = state.alertSoundEnabled ? '🔔 Time-up alert: On' : '🔕 Time-up alert: Off'; b.setAttribute('aria-pressed', state.alertSoundEnabled ? 'true' : 'false'); }
    function loadLabels() {
        return __awaiter(this, void 0, void 0, function () {
            var code, _a, data, error, _6, codes, _b, data, error, _7;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        code = state.attempt.exam_code;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, client.from('edu_exam_types').select('code,name').eq('code', code).maybeSingle()];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (!error && (data === null || data === void 0 ? void 0 : data.name))
                            state.examName = data.name;
                        else
                            state.examName = code || 'Examination';
                        return [3 /*break*/, 4];
                    case 3:
                        _6 = _c.sent();
                        state.examName = code || 'Examination';
                        return [3 /*break*/, 4];
                    case 4:
                        _c.trys.push([4, 7, , 8]);
                        codes = __spreadArray([], __read(new Set(state.questions.map(function (q) { return q.subject_code; }).filter(Boolean))), false);
                        if (!codes.length) return [3 /*break*/, 6];
                        return [4 /*yield*/, client.from('edu_subjects').select('code,name').in('code', codes)];
                    case 5:
                        _b = _c.sent(), data = _b.data, error = _b.error;
                        if (!error)
                            (data || []).forEach(function (row) { return state.subjectNames[row.code] = row.name; });
                        _c.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        _7 = _c.sent();
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function renderAttempt() {
        var subjects = subjectGroups().map(function (group) { return group.name; });
        $('cbt-exam-name').textContent = state.examName;
        $('cbt-exam-detail').textContent = "".concat(subjects.join(' · '), " \u00B7 ").concat(state.questions.length, " questions \u00B7 ").concat(Number(state.attempt.total_marks || 0).toFixed(2).replace(/\.00$/, ''), " total marks \u00B7 ").concat((state.attempt.exam_mode || 'practice').toUpperCase(), " mode");
        $('cbt-attempt-label').textContent = "".concat(state.questions.length, " questions");
        $('cbt-stat-total').textContent = String(state.questions.length);
        $('cbt-palette-range').textContent = "".concat(state.questions.length, " items across ").concat(subjects.length, " subject").concat(subjects.length === 1 ? '' : 's');
        renderPalette();
        renderSubjectProgress();
        updateCounts();
    }
    function renderPalette() {
        var groups = subjectGroups();
        var currentGroupIndex = Math.max(0, groups.findIndex(function (g) { var _a; return g.code === ((_a = state.questions[state.currentIndex]) === null || _a === void 0 ? void 0 : _a.subject_code); }));
        $('cbt-question-palette').innerHTML = groups.map(function (group, groupIndex) {
            var done = group.indices.filter(function (i) { return String(state.questions[i].answer || '').trim() !== '' || state.expired.has(i); }).length;
            var heading = "<div class=\"cbt-palette-subject-label\"><b>".concat(esc(group.name), "</b><small>").concat(done, "/").concat(group.indices.length, " completed</small></div>");
            var buttons = group.indices.map(function (index) {
                var q = state.questions[index], answered = !!String(q.answer || '').trim(), flagged = state.flagged.has(q.id), visited = state.visited.has(index);
                var locked = groupIndex > currentGroupIndex && !canEnterSubject(groupIndex);
                var classes = ['cbt-palette-btn', index === state.currentIndex ? 'is-current' : '', answered ? 'is-answered' : '', flagged ? 'is-flagged' : '', !visited ? 'is-unvisited' : '', state.expired.has(index) ? 'is-expired' : ''].filter(Boolean).join(' ');
                return "<button type=\"button\" class=\"".concat(classes, "\" data-index=\"").concat(index, "\" ").concat(locked ? 'disabled' : '', " aria-label=\"Question ").concat(index + 1).concat(answered ? ', answered' : '').concat(flagged ? ', marked for review' : '').concat(locked ? ', locked until the previous subject is complete' : '', "\" aria-current=\"").concat(index === state.currentIndex ? 'step' : 'false', "\">").concat(index + 1, "</button>");
            }).join('');
            return heading + buttons;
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
        renderSubjectProgress();
    }
    function renderCurrentQuestion() {
        var _a, _b;
        var q = state.questions[state.currentIndex];
        if (!q)
            return;
        state.visited.add(state.currentIndex);
        saveProgress();
        var groups = subjectGroups();
        var groupIndex = Math.max(0, groups.findIndex(function (g) { return g.code === q.subject_code; }));
        $('cbt-position-label').textContent = "".concat(questionName(q.subject_code), " \u00B7 Question ").concat(((_a = groups[groupIndex]) === null || _a === void 0 ? void 0 : _a.indices.indexOf(state.currentIndex)) + 1 || 1, " of ").concat(((_b = groups[groupIndex]) === null || _b === void 0 ? void 0 : _b.indices.length) || state.questions.length, " (overall ").concat(state.currentIndex + 1, "/").concat(state.questions.length, ")");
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
            input_1.addEventListener('input', function () { var _a; if (state.pauseBusy || ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused))
                return; q.answer = input_1.value; updateAnswerIndicator(); updateCounts(); renderPalette(); clearTimeout(debounce_1); debounce_1 = setTimeout(function () { return saveAnswer(q.id, input_1.value); }, 400); });
            input_1.addEventListener('blur', function () { var _a; if (!state.pauseBusy && !((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused))
                saveAnswer(q.id, input_1.value); });
        }
        $('cbt-prev').disabled = state.currentIndex === 0;
        var nextQuestion = state.questions[state.currentIndex + 1];
        $('cbt-next').textContent = !nextQuestion ? 'Finish & Review →' : nextQuestion.subject_code !== q.subject_code ? "Continue to ".concat(questionName(nextQuestion.subject_code), " \u2192") : 'Save & Next →';
        $('cbt-answer-indicator').textContent = String(q.answer || '').trim() ? 'Answered' : 'Not answered';
        $('cbt-answer-indicator').classList.toggle('is-answered', !!String(q.answer || '').trim());
        $('cbt-flag-next').textContent = state.flagged.has(q.id) ? 'Remove review mark & Next' : 'Mark for review & Next';
        $('cbt-save-status').textContent = 'Your answer saves automatically.';
        renderPalette();
        updateCounts();
        renderSubjectProgress();
        if (state.attempt.is_paused) {
            clearInterval(state.timer);
            $('cbt-question-clock-label').textContent = 'QUESTION TIMER';
            $('cbt-question-time').textContent = 'PAUSED';
        }
        else if (state.attempt.question_timer_enabled)
            startQuestionTimer();
        else {
            clearInterval(state.timer);
            $('cbt-question-clock-label').textContent = 'QUESTION TIMER';
            $('cbt-question-time').textContent = 'OFF';
        }
        if (!state.attempt.is_paused && state.speechEnabled)
            window.setTimeout(speakCurrentQuestion, 180);
    }
    function updateAnswerIndicator() { var q = state.questions[state.currentIndex]; var answered = !!String((q === null || q === void 0 ? void 0 : q.answer) || '').trim(); $('cbt-answer-indicator').textContent = answered ? 'Answered' : 'Not answered'; $('cbt-answer-indicator').classList.toggle('is-answered', answered); }
    function setAnswer(id, value) { var _a; if (((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || state.pauseBusy)
        return; var q = state.questions.find(function (x) { return x.id === id; }); if (!q)
        return; q.answer = String(value !== null && value !== void 0 ? value : ''); updateAnswerIndicator(); renderPalette(); updateCounts(); saveAnswer(id, q.answer); }
    function saveAnswer(id_1, value_1) {
        return __awaiter(this, arguments, void 0, function (id, value, silent) {
            var previous, error_6;
            var _a;
            if (silent === void 0) { silent = false; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!state.token || !id || ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || state.pauseBusy)
                            return [2 /*return*/];
                        previous = state.saving.get(id);
                        if (previous)
                            clearTimeout(previous);
                        if (!silent)
                            $('cbt-save-status').textContent = 'Saving answer…';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_save_answer', { p_password: state.token, p_attempt_item_id: id, p_answer: String(value !== null && value !== void 0 ? value : '') })];
                    case 2:
                        _b.sent();
                        if (!silent)
                            $('cbt-save-status').textContent = '✓ Answer saved securely';
                        return [3 /*break*/, 4];
                    case 3:
                        error_6 = _b.sent();
                        if (!silent)
                            $('cbt-save-status').textContent = "Save issue: ".concat(errText(error_6));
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
            var current, target, groups, targetGroup, blocked, remaining;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || state.pauseBusy || index < 0 || index >= state.questions.length)
                            return [2 /*return*/];
                        current = state.questions[state.currentIndex], target = state.questions[index];
                        groups = subjectGroups();
                        targetGroup = groups.findIndex(function (g) { return g.code === (target === null || target === void 0 ? void 0 : target.subject_code); });
                        if (targetGroup > 0 && !canEnterSubject(targetGroup)) {
                            blocked = groups.slice(0, targetGroup).find(function (group) { return !subjectIsComplete(group); });
                            remaining = (blocked === null || blocked === void 0 ? void 0 : blocked.indices.filter(function (i) { var _a; return !String(((_a = state.questions[i]) === null || _a === void 0 ? void 0 : _a.answer) || '').trim() && !state.expired.has(i); }).length) || 0;
                            toast("Complete ".concat((blocked === null || blocked === void 0 ? void 0 : blocked.name) || 'the previous subject', " first. ").concat(remaining, " question(s) still need an answer."));
                            return [2 /*return*/];
                        }
                        if (!(current && state.token)) return [3 /*break*/, 2];
                        return [4 /*yield*/, saveAnswer(current.id, current.answer, true)];
                    case 1:
                        _b.sent();
                        _b.label = 2;
                    case 2:
                        state.currentIndex = index;
                        state.visited.add(index);
                        saveProgress();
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
    function markForReviewAndNext() { var _a; if (((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || state.pauseBusy)
        return; var q = state.questions[state.currentIndex]; if (!q)
        return; if (state.flagged.has(q.id))
        state.flagged.delete(q.id);
    else
        state.flagged.add(q.id); saveFlags(); renderPalette(); if (state.currentIndex < state.questions.length - 1)
        goTo(state.currentIndex + 1);
    else
        openReviewModal(); }
    function clearResponse() { var _a; if (((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || state.pauseBusy)
        return; var q = state.questions[state.currentIndex]; if (!q)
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
                playCriticalTimeUp().finally(function () { toast('Examination time has ended. Submitting your answers.'); submitExam(true); });
            }
        };
        tick();
        state.overallTimer = setInterval(tick, 500);
    }
    function startQuestionTimer() {
        return __awaiter(this, void 0, void 0, function () {
            var q, version, timing, error_7, end, server, localEnd, tick;
            var _this = this;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        clearInterval(state.timer);
                        q = state.questions[state.currentIndex];
                        version = ++state.timerVersion;
                        $('cbt-question-clock-label').textContent = 'QUESTION TIMER';
                        $('cbt-question-time').textContent = 'Sync…';
                        if (!q || !((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id))
                            return [2 /*return*/];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, rpc('edu_open_question', { p_password: state.token, p_attempt_item_id: q.id })];
                    case 2:
                        timing = _d.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_7 = _d.sent();
                        if (version === state.timerVersion) {
                            $('cbt-question-time').textContent = '—';
                            $('cbt-save-status').textContent = "Timer could not be verified: ".concat(errText(error_7));
                        }
                        return [2 /*return*/];
                    case 4:
                        if (version !== state.timerVersion || ((_b = state.attempt) === null || _b === void 0 ? void 0 : _b.is_paused) || ((_c = state.questions[state.currentIndex]) === null || _c === void 0 ? void 0 : _c.id) !== q.id)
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
                            var _a, _b;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        if (version !== state.timerVersion || ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || ((_b = state.questions[state.currentIndex]) === null || _b === void 0 ? void 0 : _b.id) !== q.id) {
                                            clearInterval(state.timer);
                                            return [2 /*return*/];
                                        }
                                        left = Math.max(0, Math.ceil((localEnd - Date.now()) / 1000));
                                        $('cbt-question-time').textContent = "00:".concat(String(left).padStart(2, '0'));
                                        if (!(left <= 0)) return [3 /*break*/, 9];
                                        clearInterval(state.timer);
                                        if (state.autoAdvancing)
                                            return [2 /*return*/];
                                        state.autoAdvancing = true;
                                        _c.label = 1;
                                    case 1:
                                        _c.trys.push([1, , 8, 9]);
                                        markQuestionExpired(state.currentIndex);
                                        return [4 /*yield*/, playCriticalTimeUp()];
                                    case 2:
                                        _c.sent();
                                        if (!(state.currentIndex < state.questions.length - 1)) return [3 /*break*/, 5];
                                        return [4 /*yield*/, saveAnswer(q.id, q.answer, true)];
                                    case 3:
                                        _c.sent();
                                        toast("Question time ended. Moving to question ".concat(state.currentIndex + 2, "."));
                                        return [4 /*yield*/, goTo(state.currentIndex + 1)];
                                    case 4:
                                        _c.sent();
                                        return [3 /*break*/, 7];
                                    case 5:
                                        toast('Final question time ended. Submitting examination.');
                                        return [4 /*yield*/, submitExam(true)];
                                    case 6:
                                        _c.sent();
                                        _c.label = 7;
                                    case 7: return [3 /*break*/, 9];
                                    case 8:
                                        state.autoAdvancing = false;
                                        return [7 /*endfinally*/];
                                    case 9: return [2 /*return*/];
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
        var _a;
        if (((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused) || state.pauseBusy)
            return;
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
            var id, answers, rawResult, result, error_8;
            var _a, _b;
            if (auto === void 0) { auto = false; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id) || state.submitting || state.attempt.is_paused || state.pauseBusy)
                            return [2 /*return*/];
                        if (!auto) {
                            openReviewModal();
                            return [2 /*return*/];
                        }
                        state.submitting = true;
                        clearInterval(state.timer);
                        clearInterval(state.overallTimer);
                        if (window.speechSynthesis)
                            window.speechSynthesis.cancel();
                        $('cbt-modal-submit').disabled = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        id = state.attempt.attempt_id;
                        answers = Object.fromEntries(state.questions.map(function (q) { return [q.id, String(q.answer || '')]; }));
                        return [4 /*yield*/, rpc('edu_submit_exam', { p_password: state.token, p_attempt_id: id, p_answers: answers })];
                    case 2:
                        rawResult = _c.sent();
                        result = __assign(__assign({}, enrichResultForStudy(rawResult)), { attempt_id: id, subject_codes: Array.isArray((_b = state.attempt) === null || _b === void 0 ? void 0 : _b.subject_codes) ? state.attempt.subject_codes.slice() : [] });
                        try {
                            sessionStorage.removeItem(attemptTimerKey());
                            sessionStorage.removeItem(ACTIVE_ATTEMPT_KEY);
                            sessionStorage.setItem("edu-afrika-result-".concat(id), JSON.stringify(result));
                        }
                        catch (_) { }
                        try {
                            localStorage.removeItem("edu-afrika-current-".concat(id));
                            localStorage.removeItem(progressKey('visited'));
                            localStorage.removeItem(progressKey('expired'));
                        }
                        catch (_) { }
                        state.result = result;
                        if (window.speechSynthesis)
                            window.speechSynthesis.cancel();
                        renderResult(result);
                        return [3 /*break*/, 4];
                    case 3:
                        error_8 = _c.sent();
                        $('cbt-modal-submit').disabled = false;
                        $('cbt-save-status').textContent = "Submission issue: ".concat(errText(error_8));
                        toast("Could not submit yet: ".concat(errText(error_8)));
                        state.submitting = false;
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function resolveAnswerForStudy(question, answer) {
        var value = String(answer !== null && answer !== void 0 ? answer : '').trim();
        if (!value)
            return 'No answer submitted';
        if (!question || question.question_type !== 'mcq')
            return value;
        var options = Array.isArray(question.options) ? question.options : [];
        var found = options.find(function (option, index) { return String(typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index))).toUpperCase() === value.toUpperCase(); });
        if (!found)
            return value;
        var key = typeof found === 'string' ? value : (found.key || found.id || value);
        var text = typeof found === 'string' ? found : (found.text || '');
        return "".concat(key, ". ").concat(text);
    }
    function enrichResultForStudy(data) {
        var source = Array.isArray(data === null || data === void 0 ? void 0 : data.review) ? data.review : [];
        return __assign(__assign({}, data), { review: source.map(function (item) {
                var question = state.questions.find(function (q) { return String(q.id) === String(item.id); });
                var studyQuestion = question || { question_type: item.question_type || 'mcq', options: Array.isArray(item.options_snapshot) ? item.options_snapshot : [] };
                var options = Array.isArray(item.options_snapshot) ? item.options_snapshot : ((question === null || question === void 0 ? void 0 : question.options) || []);
                return __assign(__assign({}, item), { question_type: item.question_type || (question === null || question === void 0 ? void 0 : question.question_type) || 'mcq', options_snapshot: options, your_answer_display: item.your_answer_display || resolveAnswerForStudy(studyQuestion, item.your_answer), correct_answer_display: item.correct_answer_display || resolveAnswerForStudy(studyQuestion, item.correct_answer), subject_name: questionName(item.subject_code || (question === null || question === void 0 ? void 0 : question.subject_code) || '') });
            }) });
    }
    function renderResult(data) {
        var _a, _b, _c;
        state.result = data;
        state.resultAttemptId = data.attempt_id || ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.attempt_id) || null;
        show('cbt-result');
        document.body.classList.remove('edu-exam-active');
        $('cbt-result-title').textContent = data.status === 'time_up' ? 'Time is up. Your result is ready.' : 'Your examination has been submitted.';
        $('cbt-result-percent').textContent = "".concat(Number(data.percentage || 0).toFixed(1).replace(/\.0$/, ''), "%");
        $('cbt-result-earned').textContent = Number(data.earned_marks || 0).toFixed(2).replace(/\.00$/, '');
        $('cbt-result-total').textContent = Number(data.total_marks || ((_b = state.attempt) === null || _b === void 0 ? void 0 : _b.total_marks) || 0).toFixed(2).replace(/\.00$/, '');
        $('cbt-result-status').textContent = data.status === 'time_up' ? 'Time up' : 'Submitted';
        var review = Array.isArray(data.review) ? data.review : [];
        var orderedCodes = Array.isArray(data.subject_codes) ? data.subject_codes.slice() : (Array.isArray((_c = state.attempt) === null || _c === void 0 ? void 0 : _c.subject_codes) ? state.attempt.subject_codes.slice() : []);
        var resultGroups = [];
        var resultByCode = new Map();
        orderedCodes.forEach(function (code) { var group = { code: code, items: [] }; resultGroups.push(group); resultByCode.set(code, group); });
        review.forEach(function (item) { var code = String(item.subject_code || 'UNSPECIFIED'); if (item.subject_name && !state.subjectNames[code])
            state.subjectNames[code] = item.subject_name; if (!resultByCode.has(code)) {
            var group = { code: code, items: [] };
            resultByCode.set(code, group);
            resultGroups.push(group);
        } resultByCode.get(code).items.push(item); });
        var fmt = function (n) { return Number(n || 0).toFixed(2).replace(/\.00$/, ''); };
        $('cbt-subject-results').innerHTML = resultGroups.filter(function (g) { return g.items.length; }).map(function (group) {
            var earned = group.items.reduce(function (sum, item) { return sum + Number(item.marks_awarded || 0); }, 0);
            var total = group.items.reduce(function (sum, item) { return sum + Number(item.marks || 0); }, 0);
            var pct = total ? earned / total * 100 : 0;
            return "<article class=\"cbt-subject-result-card\"><span class=\"cbt-eyebrow\">SUBJECT RESULT</span><h2>".concat(esc(questionName(group.code)), "</h2><div class=\"cbt-subject-result-score\"><b>").concat(fmt(earned), " / ").concat(fmt(total), "</b><span>marks</span></div><div class=\"cbt-subject-result-track\"><i style=\"width:").concat(Math.max(0, Math.min(100, pct)), "%\"></i></div><p>").concat(pct.toFixed(1).replace(/\.0$/, ''), "% \u00B7 ").concat(group.items.length, " question(s)</p></article>");
        }).join('');
        $('cbt-result-list').innerHTML = review.length ? resultGroups.filter(function (g) { return g.items.length; }).map(function (group) {
            var items = group.items.map(function (item, index) {
                var options = Array.isArray(item.options_snapshot) ? item.options_snapshot : [];
                var optionsHtml = options.length ? "<ul class=\"cbt-review-options\">".concat(options.map(function (option, i) { var key = typeof option === 'string' ? String.fromCharCode(65 + i) : (option.key || option.id || String.fromCharCode(65 + i)); var text = typeof option === 'string' ? option : option.text; return "<li><b>".concat(esc(key), ".</b> ").concat(esc(text || ''), "</li>"); }).join(''), "</ul>") : '';
                return "<article class=\"cbt-review-item\"><h3>".concat(index + 1, ". ").concat(esc(item.question || 'Question'), "</h3><p class=\"").concat(item.is_correct ? 'correct' : 'incorrect', "\">").concat(item.is_correct ? '✓ Correct' : '✕ Not correct', " \u00B7 ").concat(Number(item.marks_awarded || 0), " / ").concat(Number(item.marks || 0), " marks</p><p><b>Your answer:</b> ").concat(esc(item.your_answer_display || item.your_answer || 'No answer'), "</p><p><b>Correct answer:</b> ").concat(esc(item.correct_answer_display || item.correct_answer || ''), "</p>").concat(optionsHtml).concat(item.explanation ? "<p><b>Explanation:</b> ".concat(esc(item.explanation), "</p>") : '').concat(item.id ? "<details class=\"cbt-report-details\"><summary>Report a problem with this question</summary><select data-report-reason=\"".concat(esc(item.id), "\"><option value=\"wrong_answer\">Answer may be incorrect</option><option value=\"ambiguous\">Question is ambiguous</option><option value=\"typo\">Typographical error</option><option value=\"out_of_syllabus\">Outside the syllabus</option><option value=\"duplicate\">Duplicate question</option><option value=\"other\">Other issue</option></select><textarea data-report-details=\"").concat(esc(item.id), "\" rows=\"2\" placeholder=\"Describe the issue (optional)\"></textarea><button class=\"cbt-button cbt-button-outline\" type=\"button\" data-report-submit=\"").concat(esc(item.id), "\">Send report</button></details>") : '', "</article>");
            }).join('');
            var earned = group.items.reduce(function (sum, item) { return sum + Number(item.marks_awarded || 0); }, 0), total = group.items.reduce(function (sum, item) { return sum + Number(item.marks || 0); }, 0);
            return "<section class=\"cbt-result-subject-review\"><h3>".concat(esc(questionName(group.code)), " \u00B7 ").concat(fmt(earned), " / ").concat(fmt(total), " marks</h3>").concat(items, "</section>");
        }).join('') : '<p>No answer review was returned for this attempt.</p>';
        $('cbt-export-status').textContent = 'Your study copy includes each question, your selected answer, the correct answer, available options and explanations where available.';
        var nameInput = $('cbt-share-public-name');
        if (nameInput && !nameInput.value)
            nameInput.value = String(state.name || 'Student').split('@')[0].slice(0, 60);
        loadAttemptReward(state.resultAttemptId).catch(function (error) { if ($('cbt-reward-description'))
            $('cbt-reward-description').textContent = 'Your award could not be loaded right now. Please refresh the result later.'; console.warn('EDU-AFRIKA reward lookup:', error); });
        $('cbt-review-modal').hidden = true;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function loadAttemptReward(attemptId) {
        return __awaiter(this, void 0, void 0, function () {
            var reward, share, revoke, _8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!attemptId)
                            return [2 /*return*/];
                        return [4 /*yield*/, rpc('edu_get_attempt_reward', { p_attempt_id: attemptId })];
                    case 1:
                        reward = _a.sent();
                        if (!(reward === null || reward === void 0 ? void 0 : reward.reward_code))
                            return [2 /*return*/];
                        $('cbt-reward-emoji').textContent = reward.reward_emoji || '🌹';
                        $('cbt-reward-label').textContent = reward.reward_label || 'Participation Flower';
                        $('cbt-reward-description').textContent = "".concat(Number(reward.percentage || 0).toFixed(1), "% \u00B7 ").concat(reward.reward_description || 'Achievement recorded for this completed examination.');
                        $('cbt-reward-points').textContent = "".concat(Number(reward.points_earned || 0), " points earned");
                        $('cbt-reward-points-note').textContent = reward.points_awarded_today === false ? 'Your badge is recorded. Daily points for this exam have already been awarded today; complete another exam or return tomorrow for the next points award.' : 'Your achievement is recorded in your private student rewards history.';
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, rpc('edu_get_attempt_share_status', { p_session_token: state.token, p_attempt_id: attemptId })];
                    case 3:
                        share = _a.sent();
                        revoke = $('cbt-unshare-score');
                        if (revoke)
                            revoke.hidden = !(share === null || share === void 0 ? void 0 : share.is_public);
                        if ((share === null || share === void 0 ? void 0 : share.is_public) && $('cbt-share-status'))
                            $('cbt-share-status').textContent = 'This result is currently visible on the public achievements page. You can remove it at any time.';
                        return [3 /*break*/, 5];
                    case 4:
                        _8 = _a.sent();
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function shareAttemptScore() {
        return __awaiter(this, void 0, void 0, function () {
            var button, status, consent, name, result, link, error_9;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        button = $('cbt-share-score'), status = $('cbt-share-status'), consent = $('cbt-share-consent'), name = ((_a = $('cbt-share-public-name')) === null || _a === void 0 ? void 0 : _a.value.trim()) || '';
                        if (!state.resultAttemptId) {
                            status.textContent = 'The completed attempt ID is unavailable. Reopen the result from your history and try again.';
                            return [2 /*return*/];
                        }
                        if (!(consent === null || consent === void 0 ? void 0 : consent.checked)) {
                            status.textContent = 'Please tick the consent box before sharing. Your score remains private otherwise.';
                            return [2 /*return*/];
                        }
                        if (name.length < 2 || name.length > 60) {
                            status.textContent = 'Enter a public display name between 2 and 60 characters.';
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        status.textContent = 'Publishing your score…';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, rpc('edu_share_attempt_score', { p_session_token: state.token, p_attempt_id: state.resultAttemptId, p_public_name: name, p_consent: true })];
                    case 2:
                        result = _b.sent();
                        status.textContent = (result === null || result === void 0 ? void 0 : result.message) || 'Your score has been shared.';
                        if (result === null || result === void 0 ? void 0 : result.public_url) {
                            link = document.createElement('a');
                            link.href = result.public_url;
                            link.textContent = 'Open public achievement page';
                            link.className = 'cbt-public-scores-link';
                            link.target = '_blank';
                            link.rel = 'noopener noreferrer';
                            status.append(' ', link);
                        }
                        if ($('cbt-unshare-score'))
                            $('cbt-unshare-score').hidden = false;
                        consent.checked = false;
                        return [3 /*break*/, 5];
                    case 3:
                        error_9 = _b.sent();
                        status.textContent = errText(error_9);
                        return [3 /*break*/, 5];
                    case 4:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function shareAttemptToLiveFeed() {
        return __awaiter(this, void 0, void 0, function () {
            var button, status, consent, result, link, error_10;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('cbt-share-live-feed'), status = $('cbt-feed-share-status'), consent = $('cbt-feed-share-consent');
                        if (!state.resultAttemptId) {
                            status.textContent = 'The completed attempt ID is unavailable. Reopen the result from your history and try again.';
                            return [2 /*return*/];
                        }
                        if (!(consent === null || consent === void 0 ? void 0 : consent.checked)) {
                            status.textContent = 'Please confirm that you want your score and award posted publicly to your Frnxup Live Feed.';
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        status.textContent = 'Publishing your result and reward…';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, rpc('edu_publish_exam_result_to_feed', { p_session_token: state.token, p_attempt_id: state.resultAttemptId, p_consent: true })];
                    case 2:
                        result = _a.sent();
                        status.textContent = (result === null || result === void 0 ? void 0 : result.message) || 'Your score and reward are now on your Frnxup Live Feed.';
                        if (result === null || result === void 0 ? void 0 : result.post_id) {
                            link = document.createElement('a');
                            link.href = '/index.html';
                            link.textContent = 'Open Frnxup Live Feed';
                            link.className = 'cbt-public-scores-link';
                            status.append(' ', link);
                        }
                        consent.checked = false;
                        return [3 /*break*/, 5];
                    case 3:
                        error_10 = _a.sent();
                        status.textContent = errText(error_10);
                        return [3 /*break*/, 5];
                    case 4:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function unshareAttemptScore() {
        return __awaiter(this, void 0, void 0, function () {
            var button, status, result, error_11;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('cbt-unshare-score'), status = $('cbt-share-status');
                        if (!state.resultAttemptId || !button)
                            return [2 /*return*/];
                        return [4 /*yield*/, window.FrnxupPrompts.confirm('Remove this score from the public EDU-AFRIKA achievements page? Your private result and reward record will remain saved.')];
                    case 1:
                        if (!(_a.sent()))
                            return [2 /*return*/];
                        button.disabled = true;
                        status.textContent = 'Removing public score…';
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, 5, 6]);
                        return [4 /*yield*/, rpc('edu_unshare_attempt_score', { p_session_token: state.token, p_attempt_id: state.resultAttemptId })];
                    case 3:
                        result = _a.sent();
                        status.textContent = (result === null || result === void 0 ? void 0 : result.message) || 'Your score is now private.';
                        button.hidden = true;
                        return [3 /*break*/, 6];
                    case 4:
                        error_11 = _a.sent();
                        status.textContent = errText(error_11);
                        return [3 /*break*/, 6];
                    case 5:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    var SPEECH_PREF_KEY = 'edu-afrika-cbt-speech-enabled-v1';
    function initSpeechControls() {
        try {
            state.speechEnabled = localStorage.getItem(SPEECH_PREF_KEY) !== '0';
        }
        catch (_) {
            state.speechEnabled = true;
        }
        var toggle = $('cbt-speech-toggle'), replay = $('cbt-speech-replay');
        if (!state.speechSupported) {
            toggle.disabled = true;
            replay.disabled = true;
            $('cbt-speech-status').textContent = 'Read-aloud is not supported by this browser. Try an up-to-date Chrome browser.';
            return;
        }
        updateSpeechControls();
        toggle.addEventListener('click', function () {
            state.speechEnabled = !state.speechEnabled;
            try {
                localStorage.setItem(SPEECH_PREF_KEY, state.speechEnabled ? '1' : '0');
            }
            catch (_) { }
            if (!state.speechEnabled && window.speechSynthesis)
                window.speechSynthesis.cancel();
            updateSpeechControls();
            if (state.speechEnabled)
                speakCurrentQuestion();
        });
        replay.addEventListener('click', speakCurrentQuestion);
    }
    function updateSpeechControls() {
        var toggle = $('cbt-speech-toggle');
        toggle.textContent = state.speechEnabled ? '🔊 Voice: On' : '🔇 Voice: Off';
        toggle.setAttribute('aria-pressed', state.speechEnabled ? 'true' : 'false');
        $('cbt-speech-status').textContent = state.speechEnabled ? 'Automatic read-aloud is on.' : 'Automatic read-aloud is off.';
    }
    function speakCurrentQuestion() {
        var _a;
        if (!state.speechSupported || !state.speechEnabled || !state.questions.length || $('cbt-exam').hidden)
            return;
        var q = state.questions[state.currentIndex];
        if (!q)
            return;
        var parts = ["Question ".concat(state.currentIndex + 1, "."), String(q.question || 'Question text unavailable.')];
        if (q.question_type === 'mcq' && Array.isArray(q.options)) {
            q.options.forEach(function (option, index) {
                var key = typeof option === 'string' ? String.fromCharCode(65 + index) : (option.key || option.id || String.fromCharCode(65 + index));
                var text = typeof option === 'string' ? option : option.text;
                parts.push("Option ".concat(key, ". ").concat(text || '', "."));
            });
        }
        else
            parts.push('You may type your answer in the answer field.');
        try {
            window.speechSynthesis.cancel();
            window.speechSynthesis.resume();
            var utterance = new SpeechSynthesisUtterance(parts.join(' '));
            var voices = window.speechSynthesis.getVoices();
            utterance.voice = voices.find(function (v) { return /^en-NG$/i.test(v.lang); }) || voices.find(function (v) { return /^en-GB/i.test(v.lang); }) || voices.find(function (v) { return /^en-US/i.test(v.lang); }) || voices.find(function (v) { return /^en-/i.test(v.lang); }) || null;
            utterance.lang = ((_a = utterance.voice) === null || _a === void 0 ? void 0 : _a.lang) || 'en-NG';
            utterance.rate = 0.94;
            utterance.pitch = 1;
            utterance.volume = 1;
            utterance.onerror = function (event) { if (!['canceled', 'interrupted'].includes(event === null || event === void 0 ? void 0 : event.error))
                $('cbt-speech-status').textContent = 'Speech could not start. Tap “Read question again” or check your device text-to-speech settings.'; };
            utterance.onstart = function () { $('cbt-speech-status').textContent = 'Reading question and options aloud…'; };
            utterance.onend = function () { $('cbt-speech-status').textContent = state.speechEnabled ? 'Finished reading. Voice will continue with the next question.' : 'Automatic read-aloud is off.'; };
            window.speechSynthesis.speak(utterance);
        }
        catch (error) {
            $('cbt-speech-status').textContent = 'Your device could not start speech playback.';
        }
    }
    function canvasWrap(ctx, text, maxWidth, font) {
        ctx.font = font;
        var paragraphs = String(text !== null && text !== void 0 ? text : '').split(/\r?\n/);
        var lines = [];
        paragraphs.forEach(function (paragraph) {
            var words = paragraph.split(/\s+/).filter(Boolean);
            var line = '';
            if (!words.length) {
                lines.push('');
                return;
            }
            words.forEach(function (word) { var next = line ? "".concat(line, " ").concat(word) : word; if (ctx.measureText(next).width > maxWidth && line) {
                lines.push(line);
                line = word;
            }
            else
                line = next; });
            if (line)
                lines.push(line);
        });
        return lines;
    }
    function roundedRect(ctx, x, y, w, h, r, fill, stroke) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
        }
        if (stroke) {
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
    function buildStudyCanvases(data) {
        var W = 1240, H = 1754, M = 76, CONTENT = W - M * 2;
        var canvases = [];
        var canvas, ctx, y, pageNo = 0;
        var examTitle = state.examName || data.exam_code || 'EDU-AFRIKA';
        var review = Array.isArray(data.review) ? data.review : [];
        function newPage() {
            canvas = document.createElement('canvas');
            canvas.width = W;
            canvas.height = H;
            ctx = canvas.getContext('2d', { alpha: false });
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#f4eef9';
            ctx.fillRect(0, 0, W, 250);
            ctx.fillStyle = '#4b3562';
            ctx.font = '700 42px Arial, sans-serif';
            ctx.fillText('EDU-AFRIKA · STUDY COPY', M, 82);
            ctx.fillStyle = '#382b45';
            ctx.font = '700 31px Arial, sans-serif';
            ctx.fillText(examTitle, M, 137);
            ctx.fillStyle = '#756b7d';
            ctx.font = '20px Arial, sans-serif';
            ctx.fillText("".concat(String(data.exam_mode || 'practice').toUpperCase(), " MODE  \u00B7  ").concat(review.length, " QUESTIONS  \u00B7  ").concat(new Date().toLocaleDateString()), M, 181);
            roundedRect(ctx, M, 210, CONTENT, 105, 18, '#fbf9fd', '#e5dceb');
            ctx.fillStyle = '#60477a';
            ctx.font = '700 27px Arial, sans-serif';
            ctx.fillText("Score: ".concat(Number(data.percentage || 0).toFixed(1), "%"), M + 24, 254);
            ctx.fillStyle = '#51485a';
            ctx.font = '21px Arial, sans-serif';
            ctx.fillText("".concat(Number(data.earned_marks || 0).toFixed(2), " / ").concat(Number(data.total_marks || 0).toFixed(2), " marks  \u00B7  ").concat(data.status === 'time_up' ? 'Time up' : 'Submitted'), M + 24, 289);
            y = 360;
            pageNo++;
            ctx.fillStyle = '#95899e';
            ctx.font = '16px Arial, sans-serif';
            ctx.fillText("Page ".concat(pageNo), W - M - 80, H - 28);
            canvases.push(canvas);
        }
        function ensure(height) { if (y + height > H - 95)
            newPage(); }
        function drawParagraph(text, font, color, lineHeight, maxWidth, indent) {
            if (indent === void 0) { indent = 0; }
            var lines = canvasWrap(ctx, text, maxWidth - indent, font);
            ctx.font = font;
            ctx.fillStyle = color;
            lines.forEach(function (line) { if (y + lineHeight > H - 90)
                newPage(); ctx.font = font; ctx.fillStyle = color; ctx.fillText(line, M + indent, y); y += lineHeight; });
            return lines.length;
        }
        newPage();
        review.forEach(function (item, index) {
            var options = Array.isArray(item.options_snapshot) ? item.options_snapshot : [];
            var qLines = canvasWrap(ctx, "".concat(index + 1, ". ").concat(item.question || 'Question'), CONTENT - 48, '700 25px Arial, sans-serif');
            var optLines = [];
            options.forEach(function (option, i) { var key = typeof option === 'string' ? String.fromCharCode(65 + i) : (option.key || option.id || String.fromCharCode(65 + i)); var txt = typeof option === 'string' ? option : (option.text || ''); canvasWrap(ctx, "".concat(key, ". ").concat(txt), CONTENT - 80, '19px Arial, sans-serif').forEach(function (line) { return optLines.push(line); }); });
            var you = String(item.your_answer_display || item.your_answer || 'No answer submitted');
            var correct = String(item.correct_answer_display || item.correct_answer || '');
            var exp = String(item.explanation || '');
            var youLines = canvasWrap(ctx, "Your answer: ".concat(you), CONTENT - 52, '20px Arial, sans-serif');
            var correctLines = canvasWrap(ctx, "Correct answer: ".concat(correct), CONTENT - 52, '20px Arial, sans-serif');
            var expLines = exp ? canvasWrap(ctx, "Explanation: ".concat(exp), CONTENT - 52, '18px Arial, sans-serif') : [];
            var needed = 36 + qLines.length * 36 + (options.length ? 12 + optLines.length * 28 : 0) + 18 + youLines.length * 29 + correctLines.length * 29 + (expLines.length ? 12 + expLines.length * 27 : 0) + 35;
            ensure(Math.min(needed, H - 440));
            var startY = y;
            roundedRect(ctx, M, startY, CONTENT, Math.min(needed, H - 440), 16, '#fdfbfe', '#e9e1ef');
            y += 29;
            ctx.fillStyle = item.is_correct ? '#23845d' : '#b24b58';
            ctx.font = '700 17px Arial, sans-serif';
            ctx.fillText(item.is_correct ? 'CORRECT' : 'REVIEW', W - M - 145, y);
            qLines.forEach(function (line) { if (y + 36 > H - 90)
                newPage(); ctx.fillStyle = '#352b40'; ctx.font = '700 25px Arial, sans-serif'; ctx.fillText(line, M + 24, y); y += 36; });
            if (options.length) {
                y += 6;
                optLines.forEach(function (line) { if (y + 28 > H - 90)
                    newPage(); ctx.fillStyle = '#6d6377'; ctx.font = '19px Arial, sans-serif'; ctx.fillText(line, M + 40, y); y += 28; });
            }
            y += 12;
            youLines.forEach(function (line) { if (y + 29 > H - 90)
                newPage(); ctx.fillStyle = '#62576b'; ctx.font = '20px Arial, sans-serif'; ctx.fillText(line, M + 24, y); y += 29; });
            correctLines.forEach(function (line) { if (y + 29 > H - 90)
                newPage(); ctx.fillStyle = '#4b3562'; ctx.font = '700 20px Arial, sans-serif'; ctx.fillText(line, M + 24, y); y += 29; });
            if (expLines.length) {
                y += 8;
                expLines.forEach(function (line) { if (y + 27 > H - 90)
                    newPage(); ctx.fillStyle = '#776d80'; ctx.font = '18px Arial, sans-serif'; ctx.fillText(line, M + 24, y); y += 27; });
            }
            y = Math.max(y, startY + needed) + 22;
        });
        return canvases;
    }
    function blobFromCanvas(canvas, type, quality) { return new Promise(function (resolve, reject) { return canvas.toBlob(function (blob) { return blob ? resolve(blob) : reject(new Error('The study image could not be created on this device.')); }, type, quality); }); }
    function downloadBlob(blob, filename) { var url = URL.createObjectURL(blob); var a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { return URL.revokeObjectURL(url); }, 10000); }
    function concatBytes(parts) { var length = parts.reduce(function (n, p) { return n + p.length; }, 0); var out = new Uint8Array(length); var offset = 0; parts.forEach(function (p) { out.set(p, offset); offset += p.length; }); return out; }
    var encoder = new TextEncoder();
    function ascii(value) { return encoder.encode(value); }
    function canvasJpegBytes(canvas) {
        return __awaiter(this, void 0, void 0, function () { var blob, _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, blobFromCanvas(canvas, 'image/jpeg', 0.94)];
                case 1:
                    blob = _b.sent();
                    _a = Uint8Array.bind;
                    return [4 /*yield*/, blob.arrayBuffer()];
                case 2: return [2 /*return*/, new (_a.apply(Uint8Array, [void 0, _b.sent()]))()];
            }
        }); });
    }
    function createStudyPdf(canvases) {
        return __awaiter(this, void 0, void 0, function () {
            var images, canvases_1, canvases_1_1, page, _a, _b, e_2_1, n, total, objects, kids, i, p, i, pageObj, imgObj, contentObj, bytes, w, h, stream, chunks, offsets, length, i, piece, xrefOffset, xref, i;
            var e_2, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        images = [];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 6, 7, 8]);
                        canvases_1 = __values(canvases), canvases_1_1 = canvases_1.next();
                        _d.label = 2;
                    case 2:
                        if (!!canvases_1_1.done) return [3 /*break*/, 5];
                        page = canvases_1_1.value;
                        _b = (_a = images).push;
                        return [4 /*yield*/, canvasJpegBytes(page)];
                    case 3:
                        _b.apply(_a, [_d.sent()]);
                        _d.label = 4;
                    case 4:
                        canvases_1_1 = canvases_1.next();
                        return [3 /*break*/, 2];
                    case 5: return [3 /*break*/, 8];
                    case 6:
                        e_2_1 = _d.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 8];
                    case 7:
                        try {
                            if (canvases_1_1 && !canvases_1_1.done && (_c = canvases_1.return)) _c.call(canvases_1);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 8:
                        n = images.length, total = 2 + n * 3, objects = new Array(total + 1);
                        objects[1] = ascii('<< /Type /Catalog /Pages 2 0 R >>');
                        kids = [];
                        for (i = 0; i < n; i++) {
                            p = 3 + i * 3;
                            kids.push("".concat(p, " 0 R"));
                        }
                        objects[2] = ascii("<< /Type /Pages /Kids [".concat(kids.join(' '), "] /Count ").concat(n, " >>"));
                        for (i = 0; i < n; i++) {
                            pageObj = 3 + i * 3, imgObj = pageObj + 1, contentObj = pageObj + 2, bytes = images[i], w = canvases[i].width, h = canvases[i].height;
                            objects[pageObj] = ascii("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ".concat(imgObj, " 0 R >> >> /Contents ").concat(contentObj, " 0 R >>"));
                            objects[imgObj] = concatBytes([ascii("<< /Type /XObject /Subtype /Image /Width ".concat(w, " /Height ").concat(h, " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ").concat(bytes.length, " >>\nstream\n")), bytes, ascii('\nendstream')]);
                            stream = ascii('q 595.28 0 0 841.89 0 0 cm /Im0 Do Q');
                            objects[contentObj] = concatBytes([ascii("<< /Length ".concat(stream.length, " >>\nstream\n")), stream, ascii('\nendstream')]);
                        }
                        chunks = [ascii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')], offsets = [0];
                        length = chunks[0].length;
                        for (i = 1; i <= total; i++) {
                            offsets[i] = length;
                            piece = concatBytes([ascii("".concat(i, " 0 obj\n")), objects[i], ascii('\nendobj\n')]);
                            chunks.push(piece);
                            length += piece.length;
                        }
                        xrefOffset = length;
                        xref = "xref\n0 ".concat(total + 1, "\n0000000000 65535 f \n");
                        for (i = 1; i <= total; i++)
                            xref += "".concat(String(offsets[i]).padStart(10, '0'), " 00000 n \n");
                        chunks.push(ascii(xref + "trailer\n<< /Size ".concat(total + 1, " /Root 1 0 R >>\nstartxref\n").concat(xrefOffset, "\n%%EOF")));
                        return [2 /*return*/, new Blob([concatBytes(chunks)], { type: 'application/pdf' })];
                }
            });
        });
    }
    function crc32(bytes) {
        var e_3, _a;
        var crc = 0xffffffff;
        try {
            for (var bytes_1 = __values(bytes), bytes_1_1 = bytes_1.next(); !bytes_1_1.done; bytes_1_1 = bytes_1.next()) {
                var byte = bytes_1_1.value;
                crc ^= byte;
                for (var k = 0; k < 8; k++)
                    crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
            }
        }
        catch (e_3_1) { e_3 = { error: e_3_1 }; }
        finally {
            try {
                if (bytes_1_1 && !bytes_1_1.done && (_a = bytes_1.return)) _a.call(bytes_1);
            }
            finally { if (e_3) throw e_3.error; }
        }
        return (crc ^ 0xffffffff) >>> 0;
    }
    function u16(value) { return new Uint8Array([value & 255, (value >>> 8) & 255]); }
    function u32(value) { return new Uint8Array([value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255]); }
    function createStoredZip(entries) {
        var local = [], central = [];
        var offset = 0;
        var now = new Date(), time = ((now.getHours() << 11) | (now.getMinutes() << 5) | (Math.floor(now.getSeconds() / 2))) & 0xffff, date = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
        entries.forEach(function (entry) {
            var name = encoder.encode(entry.name), data = entry.bytes, crc = crc32(data);
            var header = concatBytes([u32(0x04034b50), u16(20), u16(0), u16(0), u16(time), u16(date), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), name]);
            local.push(header, data);
            var cd = concatBytes([u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(time), u16(date), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset), name]);
            central.push(cd);
            offset += header.length + data.length;
        });
        var centralBytes = concatBytes(central), localBytes = concatBytes(local), end = concatBytes([u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length), u32(centralBytes.length), u32(localBytes.length), u16(0)]);
        return new Blob([localBytes, centralBytes, end], { type: 'application/zip' });
    }
    function exportStudy(format) {
        return __awaiter(this, void 0, void 0, function () {
            var data, pdfButton, jpgButton, canvases, base, blob, entries, i, _a, _b, error_12;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        data = state.result;
                        if (!data || !Array.isArray(data.review) || !data.review.length) {
                            toast('There is no completed answer review to export yet.');
                            return [2 /*return*/];
                        }
                        pdfButton = $('cbt-export-pdf'), jpgButton = $('cbt-export-jpg');
                        pdfButton.disabled = true;
                        jpgButton.disabled = true;
                        $('cbt-export-status').textContent = 'Preparing your study copy…';
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 9, 10, 11]);
                        canvases = buildStudyCanvases(data);
                        base = "EDU-AFRIKA-".concat(String(data.exam_code || 'Exam').replace(/[^a-z0-9_-]/gi, '-'), "-Study-Copy");
                        if (!(format === 'pdf')) return [3 /*break*/, 3];
                        return [4 /*yield*/, createStudyPdf(canvases)];
                    case 2:
                        blob = _d.sent();
                        downloadBlob(blob, "".concat(base, ".pdf"));
                        $('cbt-export-status').textContent = 'Your PDF study copy has been prepared.';
                        return [3 /*break*/, 8];
                    case 3:
                        entries = [];
                        i = 0;
                        _d.label = 4;
                    case 4:
                        if (!(i < canvases.length)) return [3 /*break*/, 7];
                        _b = (_a = entries).push;
                        _c = { name: "".concat(base, "-Page-").concat(String(i + 1).padStart(2, '0'), ".jpg") };
                        return [4 /*yield*/, canvasJpegBytes(canvases[i])];
                    case 5:
                        _b.apply(_a, [(_c.bytes = _d.sent(), _c)]);
                        _d.label = 6;
                    case 6:
                        i++;
                        return [3 /*break*/, 4];
                    case 7:
                        if (entries.length === 1)
                            downloadBlob(new Blob([entries[0].bytes], { type: 'image/jpeg' }), entries[0].name);
                        else
                            downloadBlob(createStoredZip(entries), "".concat(base, "-JPG-Pages.zip"));
                        $('cbt-export-status').textContent = entries.length === 1 ? 'Your JPG study copy has been prepared.' : "Your ".concat(entries.length, " JPG study pages have been packaged together in a ZIP file.");
                        _d.label = 8;
                    case 8: return [3 /*break*/, 11];
                    case 9:
                        error_12 = _d.sent();
                        $('cbt-export-status').textContent = errText(error_12);
                        toast("Export failed: ".concat(errText(error_12)));
                        return [3 /*break*/, 11];
                    case 10:
                        pdfButton.disabled = false;
                        jpgButton.disabled = false;
                        return [7 /*endfinally*/];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function reportQuestion(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, id, reason, details, error_13;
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
                        error_13 = _c.sent();
                        button.disabled = false;
                        button.textContent = 'Send report';
                        toast(errText(error_13));
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () {
        var _a, _b, _c, _d, _e, _f;
        initSpeechControls();
        initAlertSoundControls();
        (_a = $('cbt-start-confirm')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', beginPreparedExam);
        (_b = $('cbt-share-score')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', shareAttemptScore);
        (_c = $('cbt-share-live-feed')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', shareAttemptToLiveFeed);
        (_d = $('cbt-unshare-score')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', unshareAttemptScore);
        $('cbt-export-pdf').addEventListener('click', function () { return exportStudy('pdf'); });
        $('cbt-export-jpg').addEventListener('click', function () { return exportStudy('jpg'); });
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
        (_e = $('cbt-pause-toggle')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', function () { return toggleExamPause(true); });
        (_f = $('cbt-resume-toggle')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function () { return toggleExamPause(false); });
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
            var _a, _b;
            if ((_a = state.attempt) === null || _a === void 0 ? void 0 : _a.is_paused)
                return;
            if ($('cbt-review-modal') && !$('cbt-review-modal').hidden) {
                if (event.key === 'Escape')
                    closeReviewModal();
                return;
            }
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes((_b = document.activeElement) === null || _b === void 0 ? void 0 : _b.tagName))
                return;
            if (event.key === 'ArrowLeft')
                goTo(state.currentIndex - 1);
            if (event.key === 'ArrowRight' && state.currentIndex < state.questions.length - 1)
                goTo(state.currentIndex + 1);
        });
        init().catch(function (error) { return setError('The examination could not be loaded', "".concat(errText(error), " Return to the workspace, check your connection and resume the exam.")); });
    });
})();
