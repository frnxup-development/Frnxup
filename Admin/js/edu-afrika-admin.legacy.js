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
    var $ = function (id) { return document.getElementById(id); };
    var exams = [], subjects = [], questions = [], programmes = [], blueprints = [], topics = [], topicExamMappings = [], aiDrafts = [];
    var questionPage = 0, questionTotal = 0;
    var questionPageSize = 50;
    var selectedQuestionIds = new Set();
    var bankSearchTimer = null, bankPublishBusy = false;
    var esc = function (value) { return FX.esc(value !== null && value !== void 0 ? value : ''); };
    function notify(text) {
        var toast = $('edu-admin-toast');
        toast.textContent = text;
        toast.classList.add('show');
        clearTimeout(notify.timer);
        notify.timer = setTimeout(function () { return toast.classList.remove('show'); }, 3600);
    }
    function feedback(id, text, good) {
        if (good === void 0) { good = false; }
        var node = $(id);
        if (!node)
            return;
        node.textContent = text || '';
        node.style.color = good ? '#D0B7E1' : '#ffb6b6';
    }
    function setBusy(button, busy, label) {
        if (label === void 0) { label = 'Saving…'; }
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
    }
    function examLabel(code) { var _a; return ((_a = exams.find(function (x) { return x.code === code; })) === null || _a === void 0 ? void 0 : _a.name) || code; }
    function subjectLabel(code) { var _a; return ((_a = subjects.find(function (x) { return x.code === code; })) === null || _a === void 0 ? void 0 : _a.name) || code; }
    function optionsHTML(rows, valueKey, labelKey, placeholder) {
        return "<option value=\"\">".concat(esc(placeholder), "</option>") + rows.map(function (x) { return "<option value=\"".concat(esc(x[valueKey]), "\">").concat(esc(x[labelKey]), "</option>"); }).join('');
    }
    function selectedValues(select) { return __spreadArray([], __read(select.selectedOptions), false).map(function (x) { return x.value; }); }
    function loadCatalogs() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, examResult, subjectResult, activeSubjects, examOptions;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            FX.client.from('edu_exam_types').select('code,name,category,is_active,duration_minutes,default_question_count,logo_url,requires_course_selection,course_selection_label').order('sort_order').order('name'),
                            FX.client.from('edu_subjects').select('code,name,category,is_active').order('sort_order').order('name')
                        ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), examResult = _a[0], subjectResult = _a[1];
                        if (examResult.error)
                            throw examResult.error;
                        if (subjectResult.error)
                            throw subjectResult.error;
                        exams = examResult.data || [];
                        subjects = subjectResult.data || [];
                        activeSubjects = subjects.filter(function (x) { return x.is_active; });
                        $('edu-question-subject').innerHTML = optionsHTML(activeSubjects, 'code', 'name', 'Select subject');
                        $('edu-ai-subject').innerHTML = optionsHTML(activeSubjects, 'code', 'name', 'Choose a subject or use bulk selection');
                        $('edu-ai-bulk-subjects').innerHTML = activeSubjects.map(function (x) { return "<option value=\"".concat(esc(x.code), "\">").concat(esc(x.name), " \u00B7 ").concat(esc(x.code), "</option>"); }).join('');
                        $('edu-blueprint-subject').innerHTML = optionsHTML(activeSubjects, 'code', 'name', 'Choose subject');
                        examOptions = exams.filter(function (x) { return x.is_active; });
                        if ($('edu-bank-subject'))
                            $('edu-bank-subject').innerHTML = optionsHTML(activeSubjects, 'code', 'name', 'All subjects');
                        if ($('edu-bank-exam'))
                            $('edu-bank-exam').innerHTML = optionsHTML(examOptions, 'code', 'name', 'All examinations');
                        $('edu-logo-exam').innerHTML = optionsHTML(exams, 'code', 'name', 'Choose an examination');
                        $('edu-coverage-exam').innerHTML = optionsHTML(examOptions, 'code', 'name', 'Choose an examination');
                        if (examOptions.length)
                            $('edu-coverage-exam').value = examOptions[0].code;
                        if ($('edu-reuse-exam')) {
                            $('edu-reuse-exam').innerHTML = optionsHTML(examOptions, 'code', 'name', 'Choose an examination');
                            if (examOptions.length)
                                $('edu-reuse-exam').value = examOptions[0].code;
                        }
                        $('edu-programme-exam').innerHTML = optionsHTML(examOptions, 'code', 'name', 'Choose examination');
                        $('edu-ai-exam').innerHTML = optionsHTML(examOptions, 'code', 'name', 'Choose examination');
                        $('edu-blueprint-exam').innerHTML = optionsHTML(examOptions, 'code', 'name', 'Choose examination');
                        $('edu-exam-checks').innerHTML = ['Nigerian examination', 'International examination', 'Professional / certification'].map(function (category) {
                            var group = exams.filter(function (x) { return x.category === category; });
                            if (!group.length)
                                return '';
                            return "<div class=\"edu-exam-category\"><b>".concat(esc(category), "</b>").concat(group.map(function (x) { return "<label><input type=\"checkbox\" value=\"".concat(esc(x.code), "\" ").concat(x.is_active ? '' : 'disabled', "><span>").concat(esc(x.name)).concat(x.is_active ? '' : ' (inactive)', "</span></label>"); }).join(''), "</div>");
                        }).join('');
                        $('edu-programme-required').innerHTML = activeSubjects.map(function (x) { return "<option value=\"".concat(esc(x.code), "\">").concat(esc(x.name), "</option>"); }).join('');
                        $('edu-topic-subject').innerHTML = optionsHTML(activeSubjects, 'code', 'name', 'Choose subject');
                        $('edu-ai-topic').innerHTML = '<option value="">Any topic / balanced subject coverage</option>';
                        $('edu-programme-allowed').innerHTML = activeSubjects.map(function (x) { return "<option value=\"".concat(esc(x.code), "\">").concat(esc(x.name), "</option>"); }).join('');
                        refreshBlueprintProgrammeOptions();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadStats() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, fallback, entries;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('edu_admin_analytics')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (!error) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.rpc('edu_admin_summary')];
                    case 2:
                        fallback = _b.sent();
                        if (fallback.error)
                            throw fallback.error;
                        data = fallback.data || {};
                        _b.label = 3;
                    case 3:
                        entries = [
                            ['Students', data === null || data === void 0 ? void 0 : data.students, 'EDU-AFRIKA registrations'],
                            ['Question bank', data === null || data === void 0 ? void 0 : data.questions, 'All stored questions'],
                            ['Questions generated', data === null || data === void 0 ? void 0 : data.generated_questions, 'Accepted AI-generated questions'],
                            ['Drafts', data === null || data === void 0 ? void 0 : data.draft_questions, 'Not yet submitted for review'],
                            ['Awaiting review', data === null || data === void 0 ? void 0 : data.review_questions, 'Academic review queue'],
                            ['Approved · unpublished', data === null || data === void 0 ? void 0 : data.approved_questions, 'Ready for publication checks'],
                            ['Published · deliverable', data === null || data === void 0 ? void 0 : data.published_questions, 'Valid questions available to students'],
                            ['Blocked by syllabus', data === null || data === void 0 ? void 0 : data.blocked_questions, 'Approved AI questions awaiting mapping verification'],
                            ['Rejected', data === null || data === void 0 ? void 0 : data.rejected_questions, 'Not eligible for student delivery'],
                            ['Invalid published', data === null || data === void 0 ? void 0 : data.invalid_published_questions, 'Legacy rows excluded from student delivery'],
                            ['Never issued', data === null || data === void 0 ? void 0 : data.unused_questions, 'Published questions not yet served to any learner'],
                            ['Questions issued', data === null || data === void 0 ? void 0 : data.question_deliveries, 'Per-student, per-exam delivery records'],
                            ['Active exams', data === null || data === void 0 ? void 0 : data.active_attempts, 'Currently in progress'],
                            ['Question reports', data === null || data === void 0 ? void 0 : data.open_reports, 'Awaiting administrator review']
                        ];
                        entries.splice(12, 0, ['Topics', data === null || data === void 0 ? void 0 : data.topics, 'Syllabus and revision topics']);
                        $('edu-admin-stats').innerHTML = entries.map(function (_a) {
                            var _b = __read(_a, 3), label = _b[0], value = _b[1], caption = _b[2];
                            return "<article><small>".concat(esc(label), "</small><b>").concat(Number(value || 0).toLocaleString(), "</b><span>").concat(esc(caption), "</span></article>");
                        }).join('');
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadQuestionReuseSettings() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, select, _a, data, error, note, error_1, note;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        exam = (_b = $('edu-reuse-exam')) === null || _b === void 0 ? void 0 : _b.value;
                        select = $('edu-reuse-limit');
                        if (!exam || !select)
                            return [2 /*return*/];
                        select.disabled = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, FX.client.from('edu_question_reuse_settings')
                                .select('max_deliveries_per_student').eq('exam_code', exam).maybeSingle()];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        select.value = String((data === null || data === void 0 ? void 0 : data.max_deliveries_per_student) || 2);
                        note = $('edu-reuse-feedback');
                        if (note)
                            note.textContent = "Current policy for ".concat(exam, ": maximum ").concat(select.value, " delivery/deliveries of each question to one learner.");
                        return [3 /*break*/, 5];
                    case 3:
                        error_1 = _c.sent();
                        note = $('edu-reuse-feedback');
                        if (note)
                            note.textContent = "Repetition settings unavailable: ".concat(error_1.message || 'Apply the EDU-AFRIKA question repair migration.');
                        return [3 /*break*/, 5];
                    case 4:
                        select.disabled = false;
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function saveQuestionReuseSettings() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, limit, note, button, error, error_2;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        exam = (_a = $('edu-reuse-exam')) === null || _a === void 0 ? void 0 : _a.value;
                        limit = Number((_b = $('edu-reuse-limit')) === null || _b === void 0 ? void 0 : _b.value);
                        note = $('edu-reuse-feedback');
                        button = $('edu-reuse-save');
                        if (!exam || !Number.isInteger(limit) || limit < 1 || limit > 10) {
                            if (note)
                                note.textContent = 'Choose an examination and a repetition limit from 1 to 10.';
                            return [2 /*return*/];
                        }
                        if (button) {
                            button.disabled = true;
                            button.textContent = 'Saving…';
                        }
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('edu_question_reuse_settings').upsert({
                                exam_code: exam, max_deliveries_per_student: limit, updated_by: ((_c = FX.user) === null || _c === void 0 ? void 0 : _c.id) || null, updated_at: new Date().toISOString()
                            }, { onConflict: 'exam_code' })];
                    case 2:
                        error = (_d.sent()).error;
                        if (error)
                            throw error;
                        if (note)
                            note.textContent = "Saved: each learner can receive the same ".concat(exam, " question at most ").concat(limit, " time(s). Fresh questions are preferred first.");
                        return [4 /*yield*/, loadCoverage()];
                    case 3:
                        _d.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_2 = _d.sent();
                        if (note)
                            note.textContent = "Could not save repetition policy: ".concat(error_2.message || 'Unknown error');
                        return [3 /*break*/, 6];
                    case 5:
                        if (button) {
                            button.disabled = false;
                            button.textContent = 'Save repetition policy';
                        }
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function loadCoverage() {
        return __awaiter(this, void 0, void 0, function () {
            var examCode, host, _a, data, error, rows, error_3;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        examCode = (_b = $('edu-coverage-exam')) === null || _b === void 0 ? void 0 : _b.value;
                        host = $('edu-coverage-table');
                        if (!host) {
                            console.warn('[EDU-AFRIKA] Question coverage panel is not present in this page version.');
                            return [2 /*return*/];
                        }
                        if (!examCode) {
                            host.innerHTML = '<p class="edu-admin-empty">Choose an examination to inspect its question supply.</p>';
                            return [2 /*return*/];
                        }
                        host.innerHTML = '<p class="edu-admin-empty">Checking published student-delivery eligibility…</p>';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('edu_admin_question_coverage', { p_exam_code: examCode })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        rows = Array.isArray(data) ? data : [];
                        if (!rows.length) {
                            host.innerHTML = '<p class="edu-admin-empty">No coverage records were returned. Check that the EDU-AFRIKA question repair migration has been installed.</p>';
                            return [2 /*return*/];
                        }
                        host.innerHTML = "<table class=\"admin-table\"><thead><tr><th>Course / combination</th><th>Subject</th><th>Total</th><th>AI generated</th><th>Draft</th><th>Awaiting review</th><th>Approved</th><th>Published & deliverable</th><th>Never issued</th><th>Ever issued</th><th>Rejected</th><th>Blocked</th><th>Invalid published</th><th>Student delivery check</th><th>Per-student cap</th></tr></thead><tbody>".concat(rows.map(function (r) {
                            var _a;
                            var never = Number((_a = r.never_issued_count) !== null && _a !== void 0 ? _a : r.unused_count) || 0;
                            var ever = Number(r.ever_issued_count) || 0;
                            var published = Number(r.published_count) || 0;
                            var ready = !!r.student_delivery_ready;
                            var status = !r.programme_verified ? ['Course mapping not verified', 'is-empty'] : !r.programme_active ? ['Course mapping inactive', 'is-empty'] : published > 0 && ready ? ['Eligible for student delivery', 'is-ready'] : ['No valid published questions', 'is-empty'];
                            return "<tr><td>".concat(esc(r.programme_name || 'General question pool'), "<small>").concat(r.programme_verified ? 'Verified' : 'Not verified', " \u00B7 ").concat(r.programme_active ? 'Active' : 'Inactive', "</small></td><td><b>").concat(esc(r.subject_name || r.subject_code), "</b><small>").concat(esc(r.subject_code), "</small></td><td>").concat(Number(r.total_questions || 0).toLocaleString(), "</td><td>").concat(Number(r.generated_count || 0).toLocaleString(), "</td><td>").concat(Number(r.draft_count || 0).toLocaleString(), "</td><td>").concat(Number(r.review_count || 0).toLocaleString(), "</td><td>").concat(Number(r.approved_count || 0).toLocaleString(), "</td><td><b>").concat(published.toLocaleString(), "</b><small>Available to new learners</small></td><td>").concat(never.toLocaleString(), "</td><td>").concat(ever.toLocaleString(), "</td><td>").concat(Number(r.rejected_count || 0).toLocaleString(), "</td><td>").concat(Number(r.blocked_count || 0).toLocaleString(), "</td><td>").concat(Number(r.invalid_published_count || 0).toLocaleString(), "</td><td><span class=\"edu-coverage-status ").concat(status[1], "\">").concat(status[0], "</span></td><td>").concat(Number(r.repeat_limit) || 2, "\u00D7</td></tr>");
                        }).join(''), "</tbody></table><p class=\"edu-syllabus-hint\">The delivery check uses the same active, published, structurally-valid and verified-AI-mapping criteria as the student exam engine. \u201CNever issued\u201D is a bank-wide historical count; availability for an individual learner is calculated from that learner\u2019s own history.</p>");
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _c.sent();
                        host.innerHTML = "<p class=\"edu-admin-empty\">Coverage could not be loaded: ".concat(esc(error_3.message || 'Unknown error'), ". Apply the latest EDU-AFRIKA question repair migration.</p>");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadPerformanceAnalytics() {
        return __awaiter(this, void 0, void 0, function () {
            var totalsHost, examsHost, subjectsHost, dailyHost, _a, data, error, totals, entries, examsRows, subjectRows, dailyRows, error_4;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        totalsHost = $('edu-performance-totals');
                        examsHost = $('edu-performance-exams');
                        subjectsHost = $('edu-performance-subjects');
                        dailyHost = $('edu-performance-daily');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('edu_admin_performance_analytics')];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        totals = (data === null || data === void 0 ? void 0 : data.totals) || {};
                        entries = [
                            ['Students', totals.students],
                            ['Completed attempts', totals.completed_attempts],
                            ['Average score', totals.average_score == null ? '—' : "".concat(Number(totals.average_score).toFixed(1), "%")],
                            ['Open question reports', totals.open_question_reports]
                        ];
                        if (totalsHost)
                            totalsHost.innerHTML = entries.map(function (_a) {
                                var _b = __read(_a, 2), label = _b[0], value = _b[1];
                                return "<article><small>".concat(esc(label), "</small><b>").concat(esc(value !== null && value !== void 0 ? value : 0), "</b></article>");
                            }).join('');
                        examsRows = Array.isArray(data === null || data === void 0 ? void 0 : data.exams) ? data.exams : [];
                        if (examsHost)
                            examsHost.innerHTML = examsRows.length ? "<table class=\"admin-table\"><thead><tr><th>Examination</th><th>Completed</th><th>Average score</th></tr></thead><tbody>".concat(examsRows.map(function (x) { return "<tr><td>".concat(esc(x.exam_name || x.exam_code), "</td><td>").concat(Number(x.attempts || 0).toLocaleString(), "</td><td><b>").concat(x.average_score == null ? '—' : "".concat(Number(x.average_score).toFixed(1), "%"), "</b></td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">Completed examinations will appear here.</p>';
                        subjectRows = Array.isArray(data === null || data === void 0 ? void 0 : data.subjects) ? data.subjects : [];
                        if (subjectsHost)
                            subjectsHost.innerHTML = subjectRows.length ? "<table class=\"admin-table\"><thead><tr><th>Subject</th><th>Answered</th><th>Correct</th><th>Accuracy</th></tr></thead><tbody>".concat(subjectRows.map(function (x) { return "<tr><td>".concat(esc(x.subject_name || x.subject_code), "</td><td>").concat(Number(x.answered || 0).toLocaleString(), "</td><td>").concat(Number(x.correct || 0).toLocaleString(), "</td><td><b>").concat(x.accuracy == null ? '—' : "".concat(Number(x.accuracy).toFixed(1), "%"), "</b></td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">Subject accuracy will appear after students complete tests.</p>';
                        dailyRows = Array.isArray(data === null || data === void 0 ? void 0 : data.daily) ? data.daily : [];
                        if (dailyHost)
                            dailyHost.innerHTML = dailyRows.length ? "<table class=\"admin-table\"><thead><tr><th>Date</th><th>Completed</th><th>Average score</th></tr></thead><tbody>".concat(dailyRows.map(function (x) { return "<tr><td>".concat(esc(x.day), "</td><td>").concat(Number(x.attempts || 0).toLocaleString(), "</td><td>").concat(x.average_score == null ? '—' : "".concat(Number(x.average_score).toFixed(1), "%"), "</td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">No completed examinations in the last 30 days.</p>';
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _b.sent();
                        if (totalsHost)
                            totalsHost.innerHTML = "<p class=\"edu-admin-empty\">Performance analytics unavailable: ".concat(esc(error_4.message || 'Apply the EDU-AFRIKA scoring & analytics migration (part 07).'), "</p>");
                        [examsHost, subjectsHost, dailyHost].forEach(function (node) { if (node)
                            node.innerHTML = ''; });
                        console.warn('[EDU-AFRIKA] Performance analytics are unavailable; core setup will continue.', error_4);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function getQuestionBankQuery(columns, withCount) {
        var _a, _b, _c, _d, _e, _f;
        if (withCount === void 0) { withCount = false; }
        var search = (((_a = $('edu-bank-search')) === null || _a === void 0 ? void 0 : _a.value) || '').trim().replace(/[^A-Za-z0-9 _-]/g, ' ').replace(/\s+/g, ' ').trim();
        var type = ((_b = $('edu-bank-type')) === null || _b === void 0 ? void 0 : _b.value) || '', status = ((_c = $('edu-bank-status')) === null || _c === void 0 ? void 0 : _c.value) || '';
        var source = ((_d = $('edu-bank-source')) === null || _d === void 0 ? void 0 : _d.value) || '';
        var subject = ((_e = $('edu-bank-subject')) === null || _e === void 0 ? void 0 : _e.value) || '', exam = ((_f = $('edu-bank-exam')) === null || _f === void 0 ? void 0 : _f.value) || '';
        var query = withCount
            ? FX.client.from('edu_questions').select(columns, { count: 'exact' })
            : FX.client.from('edu_questions').select(columns);
        query = query.order('created_at', { ascending: false });
        if (search)
            query = query.or("question_text.ilike.%".concat(search, "%,subject_code.ilike.%").concat(search, "%,topic_code.ilike.%").concat(search, "%,source_reference.ilike.%").concat(search, "%"));
        if (subject)
            query = query.eq('subject_code', subject);
        if (exam)
            query = query.contains('exam_codes', [exam]);
        if (type)
            query = query.eq('question_type', type);
        if (status)
            query = query.eq('review_status', status);
        if (source)
            query = query.eq('source_type', source);
        return query;
    }
    function fetchQuestionRowsForCurrentFilters() {
        return __awaiter(this, arguments, void 0, function (columns) {
            var all, pageSize, offset, _a, data, error, page;
            if (columns === void 0) { columns = 'id,is_active,review_status,source_type'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        all = [];
                        pageSize = 500;
                        offset = 0;
                        _b.label = 1;
                    case 1: return [4 /*yield*/, getQuestionBankQuery(columns).range(offset, offset + pageSize - 1)];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        page = data || [];
                        all.push.apply(all, __spreadArray([], __read(page), false));
                        if (page.length < pageSize)
                            return [3 /*break*/, 4];
                        _b.label = 3;
                    case 3:
                        offset += pageSize;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, all];
                }
            });
        });
    }
    function fetchQuestions() {
        return __awaiter(this, void 0, void 0, function () {
            var from, _a, data, error, count, lastPage;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        from = questionPage * questionPageSize;
                        return [4 /*yield*/, getQuestionBankQuery('id,question_text,subject_code,exam_codes,question_type,options,correct_answer,accepted_answers,explanation,marks,difficulty,is_active,review_status,source_type,source_year,source_reference,topic_code,programme_ids,ai_syllabus_mapping_id,ai_syllabus_verification_status,ai_reviewed_by,created_at', true).range(from, from + questionPageSize - 1)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error, count = _a.count;
                        if (error)
                            throw error;
                        questionTotal = Number(count || 0);
                        lastPage = Math.max(0, Math.ceil(questionTotal / questionPageSize) - 1);
                        if (questionPage > lastPage) {
                            questionPage = lastPage;
                            return [2 /*return*/, fetchQuestions()];
                        }
                        questions = data || [];
                        renderQuestions();
                        return [2 /*return*/];
                }
            });
        });
    }
    function updateQuestionSelectionUI() {
        var countNode = $('edu-bank-selected-count');
        if (countNode)
            countNode.textContent = "".concat(selectedQuestionIds.size.toLocaleString(), " question(s) selected");
        var publishButton = $('edu-bank-publish-selected');
        if (publishButton)
            publishButton.disabled = bankPublishBusy || selectedQuestionIds.size === 0;
        var publishDraftsButton = $('edu-bank-publish-selected-drafts');
        if (publishDraftsButton)
            publishDraftsButton.disabled = bankPublishBusy || selectedQuestionIds.size === 0;
        var selectDraftsButton = $('edu-bank-select-all-drafts');
        if (selectDraftsButton)
            selectDraftsButton.disabled = bankPublishBusy;
        var publishAllDraftsButton = $('edu-bank-publish-all-drafts');
        if (publishAllDraftsButton)
            publishAllDraftsButton.disabled = bankPublishBusy;
        var pageCheck = $('edu-bank-select-page');
        if (pageCheck) {
            var ids = questions.map(function (q) { return q.id; });
            var checked = ids.length > 0 && ids.every(function (id) { return selectedQuestionIds.has(id); });
            pageCheck.checked = checked;
            pageCheck.indeterminate = !checked && ids.some(function (id) { return selectedQuestionIds.has(id); });
        }
    }
    function renderQuestions() {
        var _a, _b;
        var pageCount = Math.max(1, Math.ceil(questionTotal / questionPageSize));
        questionPage = Math.min(questionPage, pageCount - 1);
        $('edu-bank-count').textContent = "".concat(questionTotal.toLocaleString(), " MATCHING QUESTIONS");
        if (!questions.length) {
            $('edu-question-table').innerHTML = '<div class="edu-admin-empty">No questions are currently shown for this view. Nothing was changed or deleted. <button type="button" class="admin-action action-green" data-bank-reset>SHOW ALL SAVED QUESTIONS</button></div>';
            updateQuestionSelectionUI();
            return;
        }
        var rows = questions.map(function (q) {
            var short = (q.question_text || '').length > 125 ? q.question_text.slice(0, 122) + '…' : q.question_text;
            var examNames = (q.exam_codes || []).map(examLabel).join(', ');
            var status = "<span class=\"edu-admin-status ".concat(q.review_status === 'published' && q.is_active ? '' : 'is-off', "\">").concat(esc((q.review_status || 'draft').toUpperCase())).concat(q.is_active ? ' · ACTIVE' : '', "</span>");
            var isAiDraft = q.source_type === 'ai_draft';
            var needsApproval = !q.is_active && (q.review_status !== 'approved' || (isAiDraft && !q.ai_reviewed_by));
            var publishBlocked = q.review_status !== 'approved' || (isAiDraft && !q.ai_reviewed_by);
            var stageAction = "<button type=\"button\" data-edu-action=\"draft\" data-id=\"".concat(esc(q.id), "\">Draft</button><button type=\"button\" data-edu-action=\"review\" data-id=\"").concat(esc(q.id), "\">Review</button>").concat(needsApproval ? "<button type=\"button\" data-edu-action=\"approve\" data-id=\"".concat(esc(q.id), "\">").concat(q.review_status === 'approved' ? 'Record approval' : 'Approve', "</button>") : '').concat(q.review_status === 'published' && q.is_active ? "<button type=\"button\" data-edu-action=\"unpublish\" data-id=\"".concat(esc(q.id), "\">Unpublish</button>") : "<button type=\"button\" class=\"edu-publish-row\" data-edu-action=\"publish\" data-id=\"".concat(esc(q.id), "\" ").concat(publishBlocked ? 'disabled title="Approve the question and record an AI reviewer before publishing"' : '', ">Publish</button>"));
            return "<tr><td><input type=\"checkbox\" class=\"edu-bank-row-select\" data-question-id=\"".concat(esc(q.id), "\" aria-label=\"Select question\" ").concat(selectedQuestionIds.has(q.id) ? 'checked' : '', "></td><td class=\"edu-question-cell\"><b>").concat(esc(short), "</b><small>").concat(esc(q.difficulty), " \u00B7 ").concat(esc(q.question_type === 'mcq' ? 'Multiple choice' : 'Fill in the gap'), " \u00B7 ").concat(esc(q.source_type || 'admin_authored'), " ").concat(q.source_year ? '· ' + esc(q.source_year) : '').concat(isAiDraft ? ' · AI draft' : '', "</small></td><td>").concat(esc(subjectLabel(q.subject_code)), "<small>").concat(esc(q.topic_code || ''), "</small></td><td>").concat((q.programme_ids || []).length ? esc((q.programme_ids || []).map(function (id) { var _a; return ((_a = programmes.find(function (p) { return p.id === id; })) === null || _a === void 0 ? void 0 : _a.programme_name) || 'Programme'; }).join(', ')) : 'General', "</td><td>").concat(esc(examNames), "</td><td>").concat(Number(q.marks).toLocaleString(), "</td><td>").concat(status, "</td><td><div class=\"edu-row-actions\"><button type=\"button\" data-edu-action=\"edit\" data-id=\"").concat(esc(q.id), "\">Edit</button>").concat(stageAction, "<button type=\"button\" class=\"is-danger\" data-edu-action=\"delete\" data-id=\"").concat(esc(q.id), "\">Delete</button></div></td></tr>");
        }).join('');
        var first = questionTotal ? questionPage * questionPageSize + 1 : 0, last = Math.min(questionTotal, (questionPage + 1) * questionPageSize);
        $('edu-question-table').innerHTML = "<table class=\"admin-table\"><thead><tr><th><input type=\"checkbox\" id=\"edu-bank-select-page\" aria-label=\"Select all questions on this page\"></th><th>Question</th><th>Subject / topic</th><th>Course scope</th><th>Examination(s)</th><th>Marks</th><th>Review status</th><th>Actions</th></tr></thead><tbody>".concat(rows, "</tbody></table><div class=\"edu-pagination\"><span>Showing ").concat(first, "\u2013").concat(last, " of ").concat(questionTotal, " \u00B7 Page ").concat(questionPage + 1, " of ").concat(pageCount, "</span><button type=\"button\" id=\"edu-question-prev-page\" ").concat(questionPage === 0 ? 'disabled' : '', ">Previous</button><button type=\"button\" id=\"edu-question-next-page\" ").concat(questionPage >= pageCount - 1 ? 'disabled' : '', ">Next</button></div>");
        (_a = $('edu-question-prev-page')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { questionPage = Math.max(0, questionPage - 1); fetchQuestions().catch(function (error) { return notify(error.message); }); });
        (_b = $('edu-question-next-page')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { questionPage = Math.min(pageCount - 1, questionPage + 1); fetchQuestions().catch(function (error) { return notify(error.message); }); });
        updateQuestionSelectionUI();
    }
    function fetchVerifiedQuestionMappingIds(rows) {
        return __awaiter(this, void 0, void 0, function () {
            var aiRows, ids, mapRows, offset, page, _a, data, error, topicIds, topicRows, offset, page, _b, data, error, mapById, topicById, verified;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        aiRows = (rows || []).filter(function (q) { return q.source_type === 'ai_draft' && q.ai_syllabus_mapping_id; });
                        ids = __spreadArray([], __read(new Set(aiRows.map(function (q) { return q.ai_syllabus_mapping_id; }))), false);
                        mapRows = [];
                        offset = 0;
                        _c.label = 1;
                    case 1:
                        if (!(offset < ids.length)) return [3 /*break*/, 4];
                        page = ids.slice(offset, offset + 150);
                        return [4 /*yield*/, FX.client.from('edu_subject_topic_exam_map')
                                .select('id,is_active,verification_status,subject_code,exam_code,topic_id').in('id', page)];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        mapRows.push.apply(mapRows, __spreadArray([], __read((data || [])), false));
                        _c.label = 3;
                    case 3:
                        offset += 150;
                        return [3 /*break*/, 1];
                    case 4:
                        topicIds = __spreadArray([], __read(new Set(mapRows.map(function (m) { return m.topic_id; }).filter(Boolean))), false);
                        topicRows = [];
                        offset = 0;
                        _c.label = 5;
                    case 5:
                        if (!(offset < topicIds.length)) return [3 /*break*/, 8];
                        page = topicIds.slice(offset, offset + 150);
                        return [4 /*yield*/, FX.client.from('edu_subject_topics')
                                .select('id,subject_code,topic_code,is_active').in('id', page)];
                    case 6:
                        _b = _c.sent(), data = _b.data, error = _b.error;
                        if (error)
                            throw error;
                        topicRows.push.apply(topicRows, __spreadArray([], __read((data || [])), false));
                        _c.label = 7;
                    case 7:
                        offset += 150;
                        return [3 /*break*/, 5];
                    case 8:
                        mapById = new Map(mapRows.map(function (m) { return [m.id, m]; }));
                        topicById = new Map(topicRows.map(function (t) { return [t.id, t]; }));
                        verified = new Set();
                        aiRows.forEach(function (q) {
                            var m = mapById.get(q.ai_syllabus_mapping_id);
                            var t = m && topicById.get(m.topic_id);
                            var verifiedStatus = ['reviewed', 'official_source_verified'].includes(String((m === null || m === void 0 ? void 0 : m.verification_status) || '').toLowerCase());
                            var examMatch = Array.isArray(q.exam_codes) && q.exam_codes.includes(m === null || m === void 0 ? void 0 : m.exam_code);
                            if ((m === null || m === void 0 ? void 0 : m.is_active) && verifiedStatus && m.subject_code === q.subject_code && examMatch && (t === null || t === void 0 ? void 0 : t.is_active) && t.subject_code === q.subject_code && t.topic_code === q.topic_code) {
                                verified.add(m.id);
                            }
                        });
                        return [2 /*return*/, verified];
                }
            });
        });
    }
    function publishQuestionRecords(records_1, skipReview_1) {
        return __awaiter(this, arguments, void 0, function (records, skipReview, feedbackId) {
            var candidates, eligible, skipped, verified_1, warning, button, allButton, published, batchSize, offset, batch, ids, _a, data, error, error_5;
            var _b;
            if (feedbackId === void 0) { feedbackId = 'edu-bank-publish-feedback'; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        candidates = (records || []).filter(function (q) { return !q.is_active && ['draft', 'review', 'approved'].includes(q.review_status); });
                        eligible = skipReview ? candidates : candidates.filter(function (q) { return q.review_status === 'approved'; });
                        skipped = Math.max(0, candidates.length - eligible.length);
                        if (!eligible.length) return [3 /*break*/, 2];
                        return [4 /*yield*/, fetchVerifiedQuestionMappingIds(eligible)];
                    case 1:
                        verified_1 = _c.sent();
                        eligible = eligible.filter(function (q) { return q.source_type !== 'ai_draft' || ((skipReview || !!q.ai_reviewed_by) && q.ai_syllabus_mapping_id && verified_1.has(q.ai_syllabus_mapping_id)); });
                        skipped = candidates.length - eligible.length;
                        _c.label = 2;
                    case 2:
                        if (!eligible.length) {
                            feedback(feedbackId, skipReview ? 'No unpublished, non-rejected questions were found in this selection.' : 'No questions meet the publication requirements. Approve them (or explicitly authorize direct release) and ensure every AI question has an active, verified mapping matching its subject, examination and topic.', false);
                            return [2 /*return*/];
                        }
                        warning = skipReview
                            ? '\n\nDIRECT RELEASE IS ENABLED: manual approval is being bypassed, but AI syllabus mapping verification remains mandatory. Only proceed after an administrator has checked and authorized these questions.'
                            : '\n\nOnly Approved questions will be published. AI-generated questions must also have an active, subject/exam/topic-matched mapping marked Reviewed or Official source verified.';
                        if (!window.confirm("Publish ".concat(eligible.length.toLocaleString(), " question(s) to the EDU-AFRIKA student page?").concat(skipped ? "\n".concat(skipped.toLocaleString(), " question(s) will be skipped.") : '').concat(warning, "\n\nThe delivery check will refresh after publication. This does not start an examination."))) {
                            feedback(feedbackId, 'Publication cancelled. No questions were changed.', false);
                            return [2 /*return*/];
                        }
                        bankPublishBusy = true;
                        button = $('edu-bank-publish-selected'), allButton = $('edu-bank-publish-filtered');
                        if (button) {
                            button.disabled = true;
                            button.textContent = 'Publishing…';
                        }
                        if (allButton) {
                            allButton.disabled = true;
                            allButton.textContent = 'Publishing…';
                        }
                        published = 0;
                        _c.label = 3;
                    case 3:
                        _c.trys.push([3, 9, 10, 11]);
                        batchSize = 100;
                        offset = 0;
                        _c.label = 4;
                    case 4:
                        if (!(offset < eligible.length)) return [3 /*break*/, 7];
                        batch = eligible.slice(offset, offset + batchSize);
                        ids = batch.map(function (q) { return q.id; });
                        return [4 /*yield*/, FX.client.from('edu_questions')
                                .update({ review_status: 'published', is_active: true, publication_override: skipReview, publication_override_by: skipReview ? (((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id) || null) : null, publication_override_at: skipReview ? new Date().toISOString() : null, updated_at: new Date().toISOString() })
                                .in('id', ids).eq('is_active', false).in('review_status', skipReview ? ['draft', 'review', 'approved'] : ['approved']).select('id')];
                    case 5:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        published += (data || []).length;
                        feedback(feedbackId, "Publishing questions\u2026 ".concat(published.toLocaleString(), " of ").concat(eligible.length.toLocaleString(), "."), true);
                        _c.label = 6;
                    case 6:
                        offset += batchSize;
                        return [3 /*break*/, 4];
                    case 7:
                        eligible.forEach(function (q) { return selectedQuestionIds.delete(q.id); });
                        return [4 /*yield*/, Promise.all([fetchQuestions(), loadStats(), loadCoverage()])];
                    case 8:
                        _c.sent();
                        window.dispatchEvent(new CustomEvent('eduAiReviewUpdated'));
                        feedback(feedbackId, published === eligible.length
                            ? "Success: ".concat(published.toLocaleString(), " question(s) published. ").concat(skipped.toLocaleString(), " skipped. Live student-delivery coverage has been refreshed.")
                            : "Published ".concat(published.toLocaleString(), " of ").concat(eligible.length.toLocaleString(), ". Refresh the bank and check any rows whose status changed."), published === eligible.length);
                        return [3 /*break*/, 11];
                    case 9:
                        error_5 = _c.sent();
                        feedback(feedbackId, "".concat(published.toLocaleString(), " question(s) were published before the error: ").concat(error_5.message || 'Unknown error', ". Refresh the bank and retry remaining questions."), false);
                        return [3 /*break*/, 11];
                    case 10:
                        bankPublishBusy = false;
                        if (button) {
                            button.textContent = 'PUBLISH SELECTED (APPROVED)';
                            button.disabled = selectedQuestionIds.size === 0;
                        }
                        if (allButton) {
                            allButton.textContent = 'Publish approved matching filters';
                            allButton.disabled = false;
                        }
                        updateQuestionSelectionUI();
                        return [7 /*endfinally*/];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function publishSelectedBankQuestions() {
        return __awaiter(this, void 0, void 0, function () {
            var ids, records, offset, page, _a, data, error, error_6;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (bankPublishBusy || !selectedQuestionIds.size)
                            return [2 /*return*/];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 7, , 8]);
                        ids = __spreadArray([], __read(selectedQuestionIds), false);
                        records = [];
                        offset = 0;
                        _c.label = 2;
                    case 2:
                        if (!(offset < ids.length)) return [3 /*break*/, 5];
                        page = ids.slice(offset, offset + 300);
                        return [4 /*yield*/, FX.client.from('edu_questions').select('id,is_active,review_status,source_type,ai_syllabus_mapping_id,ai_reviewed_by,subject_code,exam_codes,topic_code').in('id', page)];
                    case 3:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        records.push.apply(records, __spreadArray([], __read((data || [])), false));
                        _c.label = 4;
                    case 4:
                        offset += 300;
                        return [3 /*break*/, 2];
                    case 5: return [4 /*yield*/, publishQuestionRecords(records, !!((_b = $('edu-bank-skip-review')) === null || _b === void 0 ? void 0 : _b.checked))];
                    case 6:
                        _c.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        error_6 = _c.sent();
                        feedback('edu-bank-publish-feedback', error_6.message || 'Could not load the selected questions.');
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function fetchAllUnpublishedQuestionRows() {
        return __awaiter(this, void 0, void 0, function () {
            var all, pageSize, offset, _a, data, error, page;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        all = [];
                        pageSize = 500;
                        offset = 0;
                        _b.label = 1;
                    case 1: return [4 /*yield*/, FX.client.from('edu_questions')
                            .select('id,is_active,review_status,source_type,ai_syllabus_mapping_id,ai_reviewed_by,subject_code,exam_codes,topic_code')
                            .eq('is_active', false).in('review_status', ['draft', 'review', 'approved'])
                            .order('created_at', { ascending: false }).range(offset, offset + pageSize - 1)];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        page = data || [];
                        all.push.apply(all, __spreadArray([], __read(page), false));
                        if (page.length < pageSize)
                            return [3 /*break*/, 4];
                        _b.label = 3;
                    case 3:
                        offset += pageSize;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, all];
                }
            });
        });
    }
    function selectAllDraftQuestions() {
        return __awaiter(this, void 0, void 0, function () {
            var button, drafts, error_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (bankPublishBusy)
                            return [2 /*return*/];
                        button = $('edu-bank-select-all-drafts');
                        if (button) {
                            button.disabled = true;
                            button.textContent = 'Finding all drafts…';
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, fetchAllUnpublishedQuestionRows()];
                    case 2:
                        drafts = _a.sent();
                        selectedQuestionIds.clear();
                        drafts.forEach(function (q) { return selectedQuestionIds.add(q.id); });
                        updateQuestionSelectionUI();
                        renderQuestions();
                        feedback('edu-bank-publish-feedback', drafts.length
                            ? "".concat(drafts.length.toLocaleString(), " unpublished question(s) selected across the full bank. Choose PUBLISH SELECTED UNPUBLISHED to send them to students.")
                            : 'There are no unpublished questions to select.', !!drafts.length);
                        return [3 /*break*/, 5];
                    case 3:
                        error_7 = _a.sent();
                        feedback('edu-bank-publish-feedback', error_7.message || 'Could not collect all draft questions.');
                        return [3 /*break*/, 5];
                    case 4:
                        if (button) {
                            button.disabled = bankPublishBusy;
                            button.textContent = 'SELECT ALL UNPUBLISHED';
                        }
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function publishSelectedDraftQuestions() {
        return __awaiter(this, void 0, void 0, function () {
            var ids, records, offset, page, _a, data, error, drafts, error_8;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (bankPublishBusy || !selectedQuestionIds.size)
                            return [2 /*return*/];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 7, , 8]);
                        ids = __spreadArray([], __read(selectedQuestionIds), false);
                        records = [];
                        offset = 0;
                        _c.label = 2;
                    case 2:
                        if (!(offset < ids.length)) return [3 /*break*/, 5];
                        page = ids.slice(offset, offset + 300);
                        return [4 /*yield*/, FX.client.from('edu_questions').select('id,is_active,review_status,source_type,ai_syllabus_mapping_id,ai_reviewed_by,subject_code,exam_codes,topic_code').in('id', page)];
                    case 3:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        records.push.apply(records, __spreadArray([], __read((data || [])), false));
                        _c.label = 4;
                    case 4:
                        offset += 300;
                        return [3 /*break*/, 2];
                    case 5:
                        drafts = records.filter(function (q) { return !q.is_active && ['draft', 'review', 'approved'].includes(q.review_status); });
                        if (!drafts.length) {
                            feedback('edu-bank-publish-feedback', 'The current selection contains no unpublished questions. Select Draft, Review or Approved rows.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, publishQuestionRecords(drafts, !!((_b = $('edu-bank-skip-review')) === null || _b === void 0 ? void 0 : _b.checked))];
                    case 6:
                        _c.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        error_8 = _c.sent();
                        feedback('edu-bank-publish-feedback', error_8.message || 'Could not load the selected draft questions.');
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function publishAllDraftQuestions() {
        return __awaiter(this, void 0, void 0, function () {
            var button, drafts, error_9;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (bankPublishBusy)
                            return [2 /*return*/];
                        button = $('edu-bank-publish-all-drafts');
                        if (button) {
                            button.disabled = true;
                            button.textContent = 'Collecting all drafts…';
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, fetchAllUnpublishedQuestionRows()];
                    case 2:
                        drafts = _b.sent();
                        if (!drafts.length) {
                            feedback('edu-bank-publish-feedback', 'There are no unpublished Draft, Review or Approved questions to publish.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, publishQuestionRecords(drafts, !!((_a = $('edu-bank-skip-review')) === null || _a === void 0 ? void 0 : _a.checked))];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_9 = _b.sent();
                        feedback('edu-bank-publish-feedback', error_9.message || 'Could not collect all draft questions.');
                        return [3 /*break*/, 6];
                    case 5:
                        if (button && !bankPublishBusy) {
                            button.disabled = false;
                            button.textContent = 'PUBLISH ALL UNPUBLISHED TO STUDENTS';
                        }
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function publishAllMatchingBankQuestions() {
        return __awaiter(this, void 0, void 0, function () {
            var button, records, error_10;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (bankPublishBusy)
                            return [2 /*return*/];
                        button = $('edu-bank-publish-filtered');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, 5, 6]);
                        if (button) {
                            button.disabled = true;
                            button.textContent = 'Collecting all matching questions…';
                        }
                        return [4 /*yield*/, fetchQuestionRowsForCurrentFilters('id,is_active,review_status,source_type,ai_syllabus_mapping_id,ai_reviewed_by,subject_code,exam_codes,topic_code')];
                    case 2:
                        records = _b.sent();
                        if (!records.length) {
                            feedback('edu-bank-publish-feedback', 'No questions match the filters currently applied. Use SHOW ALL SAVED to clear them, or use PUBLISH ALL DRAFTS TO STUDENTS to publish drafts across the entire bank.');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, publishQuestionRecords(records, !!((_a = $('edu-bank-skip-review')) === null || _a === void 0 ? void 0 : _a.checked))];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_10 = _b.sent();
                        feedback('edu-bank-publish-feedback', error_10.message || 'Could not load matching questions.');
                        return [3 /*break*/, 6];
                    case 5:
                        if (button && !bankPublishBusy) {
                            button.disabled = false;
                            button.textContent = 'Publish all matching filters';
                        }
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function clearQuestionBankFilters() {
        ['edu-bank-search', 'edu-bank-subject', 'edu-bank-exam', 'edu-bank-type', 'edu-bank-status', 'edu-bank-source'].forEach(function (id) {
            var node = $(id);
            if (node)
                node.value = '';
        });
        questionPage = 0;
    }
    function handleQuestionSelection(event) {
        var rowBox = event.target.closest('.edu-bank-row-select');
        if (rowBox) {
            if (rowBox.checked)
                selectedQuestionIds.add(rowBox.dataset.questionId);
            else
                selectedQuestionIds.delete(rowBox.dataset.questionId);
            updateQuestionSelectionUI();
            return;
        }
        if (event.target.id === 'edu-bank-select-page') {
            questions.forEach(function (q) { return event.target.checked ? selectedQuestionIds.add(q.id) : selectedQuestionIds.delete(q.id); });
            renderQuestions();
        }
    }
    function refreshQuestionTopicOptions(selected) {
        var _a;
        if (selected === void 0) { selected = ''; }
        var subject = (_a = $('edu-question-subject')) === null || _a === void 0 ? void 0 : _a.value;
        var available = topics.filter(function (t) { return t.subject_code === subject; });
        $('edu-question-topic').innerHTML = '<option value="">No topic selected</option>' + available.map(function (t) { return "<option value=\"".concat(esc(t.topic_code), "\" ").concat(t.is_active ? '' : 'disabled', ">").concat(esc(t.topic_name)).concat(t.syllabus_year ? " \u00B7 ".concat(t.syllabus_year) : '').concat(t.is_active ? '' : ' · inactive', "</option>"); }).join('');
        if (selected && available.some(function (t) { return t.topic_code === selected; }))
            $('edu-question-topic').value = selected;
    }
    function refreshAITopicOptions(selected) {
        var _a, _b;
        if (selected === void 0) { selected = ''; }
        var subject = (_a = $('edu-ai-subject')) === null || _a === void 0 ? void 0 : _a.value;
        var exam = (_b = $('edu-ai-exam')) === null || _b === void 0 ? void 0 : _b.value;
        var mappedIds = new Set(topicExamMappings.filter(function (m) { return m.exam_code === exam && m.is_active; }).map(function (m) { return m.topic_id; }));
        var list = topics.filter(function (t) { return t.subject_code === subject && t.is_active && (!exam || mappedIds.has(t.id)); });
        $('edu-ai-topic').innerHTML = '<option value="">Any mapped topic / balanced subject coverage</option>' + list.map(function (t) { return "<option value=\"".concat(esc(t.topic_code), "\">").concat(esc(t.topic_name)).concat(t.syllabus_year ? " \u00B7 ".concat(t.syllabus_year) : '', "</option>"); }).join('');
        if (selected && list.some(function (t) { return t.topic_code === selected; }))
            $('edu-ai-topic').value = selected;
    }
    function loadExamTopicMappings() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, _a, data, error;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        exam = (_b = $('edu-ai-exam')) === null || _b === void 0 ? void 0 : _b.value;
                        if (!exam) {
                            topicExamMappings = [];
                            refreshAITopicOptions('');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('edu_subject_topic_exam_map')
                                .select('id,topic_id,subject_code,exam_code,syllabus_year,is_active,verification_status')
                                .eq('exam_code', exam).eq('is_active', true).limit(1000)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        topicExamMappings = data || [];
                        refreshAITopicOptions('');
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadTopics() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('edu_subject_topics')
                            .select('id,subject_code,topic_code,topic_name,syllabus_year,is_active,created_at,topic_description,learning_outcomes,source_status,source_reference')
                            .order('subject_code').order('topic_name').limit(1000)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        topics = data || [];
                        return [4 /*yield*/, loadExamTopicMappings()];
                    case 2:
                        _b.sent();
                        $('edu-topic-table').innerHTML = topics.length ? "<table class=\"admin-table\"><thead><tr><th>Subject</th><th>Topic</th><th>Year</th><th>Source status</th><th>Status</th><th>Action</th></tr></thead><tbody>".concat(topics.map(function (t) { return "<tr><td>".concat(esc(subjectLabel(t.subject_code)), "</td><td><b>").concat(esc(t.topic_name), "</b><small>").concat(esc(t.topic_code)).concat(t.topic_description ? "<br>".concat(esc(t.topic_description)) : '', "</small></td><td>").concat(t.syllabus_year || 'Any year', "</td><td>").concat(esc(t.source_status || 'draft'), "</td><td><span class=\"edu-admin-status ").concat(t.is_active ? '' : 'is-off', "\">").concat(t.is_active ? 'ACTIVE' : 'INACTIVE', "</span></td><td><div class=\"edu-row-actions\"><button type=\"button\" data-topic-action=\"edit\" data-id=\"").concat(esc(t.id), "\">Edit</button><button type=\"button\" data-topic-action=\"toggle\" data-id=\"").concat(esc(t.id), "\">").concat(t.is_active ? 'Deactivate' : 'Activate', "</button></div></td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">No subject topics yet. Use the bulk CSV import or add topics above.</p>';
                        refreshQuestionTopicOptions($('edu-question-topic').value);
                        refreshAITopicOptions($('edu-ai-topic').value);
                        return [2 /*return*/];
                }
            });
        });
    }
    function resetTopicForm() {
        $('edu-topic-form').reset();
        $('edu-topic-id').value = '';
        $('edu-topic-active').checked = true;
        $('edu-topic-save').textContent = 'Save topic';
        $('edu-topic-cancel').hidden = true;
        feedback('edu-topic-feedback', '');
    }
    function editTopic(id) {
        var t = topics.find(function (x) { return x.id === id; });
        if (!t)
            return;
        $('edu-topic-id').value = t.id;
        $('edu-topic-subject').value = t.subject_code;
        $('edu-topic-code').value = t.topic_code;
        $('edu-topic-name').value = t.topic_name;
        $('edu-topic-year').value = t.syllabus_year || '';
        $('edu-topic-active').checked = !!t.is_active;
        $('edu-topic-description').value = t.topic_description || '';
        $('edu-topic-outcomes').value = Array.isArray(t.learning_outcomes) ? t.learning_outcomes.join('\n') : '';
        $('edu-topic-save').textContent = 'Update topic';
        $('edu-topic-cancel').hidden = false;
        $('edu-topic-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function saveTopic(event) {
        return __awaiter(this, void 0, void 0, function () {
            var subject, code, name, payload, id, button, result, _a, mappingError, error_11;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        subject = $('edu-topic-subject').value;
                        code = $('edu-topic-code').value.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
                        name = $('edu-topic-name').value.trim();
                        if (!subject || !code || !name) {
                            feedback('edu-topic-feedback', 'Choose a subject and enter a topic code and name.');
                            return [2 /*return*/];
                        }
                        payload = { subject_code: subject, topic_code: code, topic_name: name, syllabus_year: Number($('edu-topic-year').value) || 2026, is_active: $('edu-topic-active').checked, topic_description: $('edu-topic-description').value.trim(), learning_outcomes: $('edu-topic-outcomes').value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 20), source_status: 'draft', source_reference: 'Administrator-maintained EDU-AFRIKA topic outline; verify against current official syllabus', updated_at: new Date().toISOString() };
                        id = $('edu-topic-id').value;
                        button = $('edu-topic-save');
                        setBusy(button, true, id ? 'Updating…' : 'Saving…');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 9, 10, 11]);
                        if (!id) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('edu_subject_topics').update(payload).eq('id', id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('edu_subject_topics').insert(payload)];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error)
                            throw result.error;
                        if (!id) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.client.from('edu_subject_topic_exam_map').update({ subject_code: subject, verification_status: 'draft', review_note: 'Topic content or subject was edited. Re-check this topic against the selected examination syllabus before re-verifying.', updated_at: new Date().toISOString() }).eq('topic_id', id)];
                    case 6:
                        mappingError = (_b.sent()).error;
                        if (mappingError)
                            throw mappingError;
                        _b.label = 7;
                    case 7:
                        resetTopicForm();
                        return [4 /*yield*/, loadTopics()];
                    case 8:
                        _b.sent();
                        feedback('edu-topic-feedback', id ? 'Topic updated. Existing examination mappings were returned to Draft for re-verification.' : 'Topic saved. You can now map it to examination destinations.', true);
                        notify('Subject topic saved.');
                        return [3 /*break*/, 11];
                    case 9:
                        error_11 = _b.sent();
                        feedback('edu-topic-feedback', error_11.message || 'Could not save topic.');
                        return [3 /*break*/, 11];
                    case 10:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function topicAction(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, topic, nextActive, error, mappingError, error_12;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('[data-topic-action]');
                        if (!button)
                            return [2 /*return*/];
                        topic = topics.find(function (t) { return t.id === button.dataset.id; });
                        if (!topic)
                            return [2 /*return*/];
                        if (button.dataset.topicAction === 'edit') {
                            editTopic(topic.id);
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, 7, 8]);
                        nextActive = !topic.is_active;
                        return [4 /*yield*/, FX.client.from('edu_subject_topics').update({ is_active: nextActive, updated_at: new Date().toISOString() }).eq('id', topic.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        if (!!nextActive) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('edu_subject_topic_exam_map').update({ is_active: false, verification_status: 'draft', review_note: 'Topic deactivated. Re-enable and re-verify each examination mapping before generation or publication.', updated_at: new Date().toISOString() }).eq('topic_id', topic.id)];
                    case 3:
                        mappingError = (_a.sent()).error;
                        if (mappingError)
                            throw mappingError;
                        _a.label = 4;
                    case 4: return [4 /*yield*/, loadTopics()];
                    case 5:
                        _a.sent();
                        notify(topic.is_active ? 'Topic deactivated and all examination mappings disabled.' : 'Topic activated. Re-enable suitable examination mappings in the Syllabus Manager.');
                        return [3 /*break*/, 8];
                    case 6:
                        error_12 = _a.sent();
                        notify(error_12.message || 'Could not update topic.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function toggleQuestionFields() {
        var mcq = $('edu-question-type').value === 'mcq';
        $('edu-mcq-fields').hidden = !mcq;
        $('edu-fill-fields').hidden = mcq;
        $('edu-correct-mcq').required = mcq;
        $('edu-correct-fill').required = !mcq;
    }
    function resetQuestionForm() {
        $('edu-question-form').reset();
        $('edu-question-id').value = '';
        $('edu-question-marks').value = '1';
        $('edu-question-difficulty').value = 'medium';
        $('edu-question-active').checked = false;
        $('edu-question-type').value = 'mcq';
        refreshQuestionTopicOptions('');
        $('edu-question-source-type').value = 'admin_authored';
        $('edu-question-form-heading').textContent = '＋ Add question to the question bank';
        $('edu-question-save').textContent = 'Save as draft';
        $('edu-question-cancel').hidden = true;
        $('edu-exam-checks').querySelectorAll('input[type=checkbox]').forEach(function (input) { return input.checked = false; });
        refreshQuestionProgrammeOptions();
        toggleQuestionFields();
        feedback('edu-question-feedback', '');
    }
    function editQuestion(id) {
        var q = questions.find(function (x) { return x.id === id; });
        if (!q)
            return;
        $('edu-question-id').value = q.id;
        $('edu-question-type').value = q.question_type;
        $('edu-question-subject').value = q.subject_code;
        $('edu-question-marks').value = q.marks;
        $('edu-question-difficulty').value = q.difficulty;
        $('edu-question-text').value = q.question_text;
        $('edu-question-explanation').value = q.explanation || '';
        $('edu-question-active').checked = !!q.is_active && q.review_status === 'published';
        refreshQuestionTopicOptions(q.topic_code || '');
        $('edu-exam-checks').querySelectorAll('input[type=checkbox]').forEach(function (input) { return input.checked = (q.exam_codes || []).includes(input.value); });
        refreshQuestionProgrammeOptions(q.programme_ids || []);
        $('edu-question-source-type').value = q.source_type || 'admin_authored';
        $('edu-question-year').value = q.source_year || '';
        $('edu-question-source-reference').value = q.source_reference || '';
        ['A', 'B', 'C', 'D'].forEach(function (key) { var option = (q.options || []).find(function (x) { return (x.key || x.id) === key; }); $("edu-option-".concat(key.toLowerCase())).value = (option === null || option === void 0 ? void 0 : option.text) || ''; });
        $('edu-correct-mcq').value = q.correct_answer || 'A';
        $('edu-correct-fill').value = q.correct_answer || '';
        $('edu-accepted-fill').value = (q.accepted_answers || []).join(' | ');
        $('edu-question-form-heading').textContent = '✎ Edit question';
        $('edu-question-save').textContent = 'Update question';
        $('edu-question-cancel').hidden = false;
        toggleQuestionFields();
        $('edu-question-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function saveQuestion(event) {
        return __awaiter(this, void 0, void 0, function () {
            var id, type, examCodes, subject, prompt, options, correct, publish, existingQuestion, isAiDraft, payload, button, result, error_13;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        id = $('edu-question-id').value;
                        type = $('edu-question-type').value;
                        examCodes = __spreadArray([], __read($('edu-exam-checks').querySelectorAll('input[type=checkbox]:checked')), false).map(function (input) { return input.value; });
                        subject = $('edu-question-subject').value;
                        prompt = $('edu-question-text').value.trim();
                        if (!subject || !examCodes.length || !prompt) {
                            feedback('edu-question-feedback', 'Select a subject, at least one examination and enter a question.');
                            return [2 /*return*/];
                        }
                        options = [], correct = '';
                        if (type === 'mcq') {
                            options = ['A', 'B', 'C', 'D'].map(function (key) { return ({ key: key, text: $("edu-option-".concat(key.toLowerCase())).value.trim() }); }).filter(function (x) { return x.text; });
                            correct = $('edu-correct-mcq').value;
                            if (options.length < 2) {
                                feedback('edu-question-feedback', 'A multiple-choice question needs at least two answer options.');
                                return [2 /*return*/];
                            }
                            if (!options.some(function (x) { return x.key === correct; })) {
                                feedback('edu-question-feedback', 'The correct option must be one of the options you entered.');
                                return [2 /*return*/];
                            }
                            if (options.length !== 4) {
                                feedback('edu-question-feedback', 'Use all four options for a standard MCQ.');
                                return [2 /*return*/];
                            }
                        }
                        else {
                            correct = $('edu-correct-fill').value.trim();
                            if (!correct) {
                                feedback('edu-question-feedback', 'Enter the correct fill-in answer.');
                                return [2 /*return*/];
                            }
                        }
                        publish = $('edu-question-active').checked;
                        existingQuestion = id ? questions.find(function (x) { return x.id === id; }) : null;
                        isAiDraft = (existingQuestion === null || existingQuestion === void 0 ? void 0 : existingQuestion.source_type) === 'ai_draft';
                        payload = __assign(__assign({ question_text: prompt, subject_code: subject, exam_codes: examCodes, question_type: type, options: options, correct_answer: correct, accepted_answers: type === 'fill_gap' ? $('edu-accepted-fill').value.split('|').map(function (x) { return x.trim(); }).filter(Boolean) : [], explanation: $('edu-question-explanation').value.trim(), marks: Number($('edu-question-marks').value), difficulty: $('edu-question-difficulty').value, is_active: false, review_status: isAiDraft ? 'review' : publish ? 'approved' : 'draft', source_type: isAiDraft ? 'ai_draft' : $('edu-question-source-type').value, source_year: Number($('edu-question-year').value) || null, source_reference: $('edu-question-source-reference').value.trim(), topic_code: $('edu-question-topic').value.trim(), programme_ids: selectedValues($('edu-question-programmes')), updated_at: new Date().toISOString() }, (isAiDraft ? { ai_reviewed_by: null, ai_reviewed_at: null } : {})), { publication_override: false, publication_override_by: null, publication_override_at: null });
                        if (!Number.isFinite(payload.marks) || payload.marks <= 0) {
                            feedback('edu-question-feedback', 'Enter a valid mark value greater than zero.');
                            return [2 /*return*/];
                        }
                        button = $('edu-question-save');
                        setBusy(button, true, id ? 'Updating…' : 'Saving…');
                        feedback('edu-question-feedback', '');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 7, 8, 9]);
                        result = void 0;
                        if (!id) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('edu_questions').update(payload).eq('id', id)];
                    case 2:
                        result = _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('edu_questions').insert(__assign(__assign({}, payload), { created_by: FX.user.id }))];
                    case 4:
                        result = _a.sent();
                        _a.label = 5;
                    case 5:
                        if (result.error)
                            throw result.error;
                        resetQuestionForm();
                        return [4 /*yield*/, Promise.all([fetchQuestions(), loadStats(), loadCoverage()])];
                    case 6:
                        _a.sent();
                        feedback('edu-question-feedback', id ? 'Question updated successfully.' : 'Question added to the bank.', true);
                        if (isAiDraft)
                            window.dispatchEvent(new CustomEvent('eduAiReviewUpdated'));
                        notify(id ? 'Question updated.' : 'Question added to the question bank.');
                        return [3 /*break*/, 9];
                    case 7:
                        error_13 = _a.sent();
                        feedback('edu-question-feedback', error_13.message || 'The question could not be saved.');
                        return [3 /*break*/, 9];
                    case 8:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function tableAction(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, q, action, payload, verifiedIds, result, error_14;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('[data-edu-action]');
                        if (!button)
                            return [2 /*return*/];
                        q = questions.find(function (x) { return x.id === button.dataset.id; });
                        if (!q)
                            return [2 /*return*/];
                        action = button.dataset.eduAction;
                        if (action === 'edit') {
                            editQuestion(q.id);
                            return [2 /*return*/];
                        }
                        if (action === 'delete' && !confirm('Permanently delete this question from the EDU-AFRIKA question bank? Existing attempt snapshots remain available.'))
                            return [2 /*return*/];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 14, 15, 16]);
                        payload = void 0;
                        if (!(action === 'toggle')) return [3 /*break*/, 2];
                        payload = { is_active: !q.is_active, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: new Date().toISOString() };
                        return [3 /*break*/, 8];
                    case 2:
                        if (!(action === 'draft')) return [3 /*break*/, 3];
                        payload = __assign(__assign({ review_status: 'draft', is_active: false, updated_at: new Date().toISOString() }, (q.source_type === 'ai_draft' ? { ai_reviewed_by: null, ai_reviewed_at: null } : {})), { publication_override: false, publication_override_by: null, publication_override_at: null });
                        return [3 /*break*/, 8];
                    case 3:
                        if (!(action === 'review')) return [3 /*break*/, 4];
                        payload = __assign(__assign({ review_status: 'review', is_active: false, updated_at: new Date().toISOString() }, (q.source_type === 'ai_draft' ? { ai_reviewed_by: null, ai_reviewed_at: null } : {})), { publication_override: false, publication_override_by: null, publication_override_at: null });
                        return [3 /*break*/, 8];
                    case 4:
                        if (!(action === 'publish')) return [3 /*break*/, 7];
                        if (q.review_status !== 'approved')
                            throw new Error('Approve this question before publishing it to students.');
                        if (!(q.source_type === 'ai_draft')) return [3 /*break*/, 6];
                        if (!q.ai_syllabus_mapping_id)
                            throw new Error('This AI draft has no linked examination-topic mapping. Link it to the correct syllabus topic before publishing.');
                        return [4 /*yield*/, fetchVerifiedQuestionMappingIds([q])];
                    case 5:
                        verifiedIds = _a.sent();
                        if (!verifiedIds.has(q.ai_syllabus_mapping_id))
                            throw new Error('Verify that the topic-to-examination mapping is active and matches this subject, exam and topic before publishing.');
                        _a.label = 6;
                    case 6:
                        payload = { review_status: 'published', is_active: true, updated_at: new Date().toISOString() };
                        return [3 /*break*/, 8];
                    case 7:
                        if (action === 'approve')
                            payload = __assign(__assign({ review_status: 'approved', is_active: false }, (q.source_type === 'ai_draft' ? { ai_reviewed_by: FX.user.id, ai_reviewed_at: new Date().toISOString() } : {})), { publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: new Date().toISOString() });
                        else if (action === 'unpublish')
                            payload = { review_status: 'approved', is_active: false, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: new Date().toISOString() };
                        _a.label = 8;
                    case 8:
                        result = void 0;
                        if (!(action === 'delete')) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.from('edu_questions').delete().eq('id', q.id)];
                    case 9:
                        result = _a.sent();
                        return [3 /*break*/, 12];
                    case 10: return [4 /*yield*/, FX.client.from('edu_questions').update(payload).eq('id', q.id)];
                    case 11:
                        result = _a.sent();
                        _a.label = 12;
                    case 12:
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, Promise.all([fetchQuestions(), loadStats(), loadCoverage()])];
                    case 13:
                        _a.sent();
                        if (q.source_type === 'ai_draft')
                            window.dispatchEvent(new CustomEvent('eduAiReviewUpdated'));
                        notify(action === 'delete' ? 'Question deleted.' : action === 'publish' ? 'Question published to students.' : action === 'draft' ? 'Question saved as an inactive draft.' : action === 'review' ? 'Question moved to the review queue.' : action === 'approve' ? 'Question approved and kept inactive until publication.' : action === 'unpublish' ? 'Question removed from student delivery.' : "Question ".concat(q.is_active ? 'deactivated' : 'activated', "."));
                        return [3 /*break*/, 16];
                    case 14:
                        error_14 = _a.sent();
                        notify(error_14.message || 'Unable to update this question.');
                        return [3 /*break*/, 16];
                    case 15:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 16: return [2 /*return*/];
                }
            });
        });
    }
    function uploadExamLogo(event) {
        return __awaiter(this, void 0, void 0, function () {
            var code, file, node, allowed, ext, button, path, uploadError, data, updateError, error_15;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        code = $('edu-logo-exam').value;
                        file = (_a = $('edu-logo-file').files) === null || _a === void 0 ? void 0 : _a[0];
                        node = $('edu-logo-feedback');
                        if (!code || !file || !$('edu-logo-confirm').checked) {
                            node.textContent = 'Choose an exam, logo file and confirm approved use.';
                            return [2 /*return*/];
                        }
                        if (file.size > 2 * 1024 * 1024) {
                            node.textContent = 'Logo file must be 2 MB or smaller.';
                            return [2 /*return*/];
                        }
                        allowed = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg' };
                        ext = allowed[file.type];
                        if (!ext) {
                            node.textContent = 'Use PNG, JPG, WEBP or SVG.';
                            return [2 /*return*/];
                        }
                        button = $('edu-logo-upload');
                        setBusy(button, true, 'Uploading…');
                        node.textContent = '';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, 6, 7]);
                        path = "".concat(code, "/official-logo.").concat(ext);
                        return [4 /*yield*/, FX.client.storage.from('edu-afrika-exam-logos').upload(path, file, { upsert: true, contentType: file.type, cacheControl: '3600' })];
                    case 2:
                        uploadError = (_b.sent()).error;
                        if (uploadError)
                            throw uploadError;
                        data = FX.client.storage.from('edu-afrika-exam-logos').getPublicUrl(path).data;
                        return [4 /*yield*/, FX.client.from('edu_exam_types').update({ logo_url: data.publicUrl, updated_at: new Date().toISOString() }).eq('code', code)];
                    case 3:
                        updateError = (_b.sent()).error;
                        if (updateError)
                            throw updateError;
                        node.textContent = 'Official logo uploaded. The dedicated exam page now uses this file.';
                        notify('Exam logo uploaded successfully.');
                        return [4 /*yield*/, loadCatalogs()];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        error_15 = _b.sent();
                        node.textContent = error_15.message || 'Logo upload failed. Run the EDU-AFRIKA logo migration and try again.';
                        return [3 /*break*/, 7];
                    case 6:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    // Course / subject-combination manager --------------------------------------
    function refreshQuestionProgrammeOptions(selected) {
        var _a;
        if (selected === void 0) { selected = []; }
        var questionSelect = $('edu-question-programmes');
        var aiSelect = $('edu-ai-programme');
        var examCodes = __spreadArray([], __read($('edu-exam-checks').querySelectorAll('input[type=checkbox]:checked')), false).map(function (x) { return x.value; });
        var eligible = programmes.filter(function (p) { return !examCodes.length || examCodes.includes(p.exam_code); });
        if (questionSelect) {
            questionSelect.innerHTML = eligible.map(function (p) { return "<option value=\"".concat(esc(p.id), "\">").concat(esc(examLabel(p.exam_code)), " \u00B7 ").concat(esc(p.programme_name)).concat(p.institution_name ? ' · ' + esc(p.institution_name) : '', "</option>"); }).join('');
            __spreadArray([], __read(questionSelect.options), false).forEach(function (o) { return o.selected = selected.includes(o.value); });
        }
        if (aiSelect) {
            var exam_1 = (_a = $('edu-ai-exam')) === null || _a === void 0 ? void 0 : _a.value;
            var rows = programmes.filter(function (p) { return p.exam_code === exam_1; });
            aiSelect.innerHTML = '<option value="">General question · all combinations</option>' + rows.map(function (p) { return "<option value=\"".concat(esc(p.id), "\">").concat(esc(p.programme_name)).concat(p.institution_name ? ' · ' + esc(p.institution_name) : '', "</option>"); }).join('');
        }
    }
    function loadProgrammes() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('edu_exam_programmes').select('*').order('exam_code').order('programme_name')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        programmes = data || [];
                        refreshQuestionProgrammeOptions();
                        $('edu-programme-table').innerHTML = programmes.length ? "<table class=\"admin-table\"><thead><tr><th>Examination</th><th>Programme / institution</th><th>Subjects</th><th>Status</th><th>Actions</th></tr></thead><tbody>".concat(programmes.map(function (p) { var _a; return "<tr><td>".concat(esc(examLabel(p.exam_code)), "</td><td><b>").concat(esc(p.programme_name), "</b><small>").concat(esc(p.institution_name || p.programme_type), " \u00B7 ").concat(esc(p.programme_code), "</small></td><td>").concat((p.required_subject_codes || []).map(subjectLabel).map(esc).join(', ') || 'No fixed subjects', "<small>").concat((p.allowed_subject_codes || []).length, " allowed \u00B7 ").concat(p.min_subject_count, "\u2013").concat(p.max_subject_count).concat((((_a = p.selection_rules) === null || _a === void 0 ? void 0 : _a.groups) || []).length ? ' · ' + (p.selection_rules.groups || []).length + ' subject groups' : '', "</small></td><td><span class=\"edu-admin-status ").concat(p.is_active && p.is_verified ? '' : 'is-off', "\">").concat(p.is_verified ? 'VERIFIED' : 'DRAFT').concat(p.is_active ? ' · LIVE' : '', "</span></td><td><div class=\"edu-row-actions\"><button type=\"button\" data-programme-action=\"edit\" data-id=\"").concat(esc(p.id), "\">Edit</button><button type=\"button\" data-programme-action=\"toggle\" data-id=\"").concat(esc(p.id), "\">").concat(p.is_active ? 'Unpublish' : 'Publish', "</button><button type=\"button\" class=\"is-danger\" data-programme-action=\"delete\" data-id=\"").concat(esc(p.id), "\">Delete</button></div></td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">No course combinations configured. Add one above.</p>';
                        refreshBlueprintProgrammeOptions();
                        return [2 /*return*/];
                }
            });
        });
    }
    function resetProgrammeForm() {
        $('edu-programme-form').reset();
        $('edu-programme-id').value = '';
        $('edu-programme-min').value = '1';
        $('edu-programme-max').value = '4';
        $('edu-programme-verified').checked = false;
        $('edu-programme-active').checked = false;
        $('edu-programme-required').selectedIndex = -1;
        $('edu-programme-allowed').selectedIndex = -1;
        $('edu-programme-rules').value = '';
        $('edu-programme-save').textContent = 'Save course combination';
        $('edu-programme-cancel').hidden = true;
        feedback('edu-programme-feedback', '');
    }
    function editProgramme(id) {
        var p = programmes.find(function (x) { return x.id === id; });
        if (!p)
            return;
        $('edu-programme-id').value = p.id;
        $('edu-programme-exam').value = p.exam_code;
        $('edu-programme-code').value = p.programme_code;
        $('edu-programme-name').value = p.programme_name;
        $('edu-programme-type').value = p.programme_type;
        $('edu-programme-institution').value = p.institution_name || '';
        $('edu-programme-year').value = p.syllabus_year || '';
        $('edu-programme-min').value = p.min_subject_count;
        $('edu-programme-max').value = p.max_subject_count;
        $('edu-programme-instructions').value = p.instructions || '';
        $('edu-programme-rules').value = p.selection_rules && Object.keys(p.selection_rules).length ? JSON.stringify(p.selection_rules, null, 2) : '';
        $('edu-programme-source').value = p.source_url || '';
        $('edu-programme-verification').value = p.verification_note || '';
        var req = new Set(p.required_subject_codes || []), allowed = new Set(p.allowed_subject_codes || []);
        __spreadArray([], __read($('edu-programme-required').options), false).forEach(function (o) { return o.selected = req.has(o.value); });
        __spreadArray([], __read($('edu-programme-allowed').options), false).forEach(function (o) { return o.selected = allowed.has(o.value); });
        $('edu-programme-verified').checked = !!p.is_verified;
        $('edu-programme-active').checked = !!p.is_active;
        $('edu-programme-save').textContent = 'Update course combination';
        $('edu-programme-cancel').hidden = false;
        $('edu-programme-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function normalizeSelectionRules(raw, allowed, minSubjects, maxSubjects) {
        if (!String(raw || '').trim())
            return { groups: [] };
        var rules;
        try {
            rules = JSON.parse(raw);
        }
        catch (_) {
            throw new Error('Subject-group rules must be valid JSON.');
        }
        if (!rules || Array.isArray(rules) || typeof rules !== 'object')
            throw new Error('Subject-group rules must be a JSON object.');
        if (rules.groups !== undefined && !Array.isArray(rules.groups))
            throw new Error('The selection_rules groups property must be an array.');
        var totalMin = rules.total_min === undefined ? minSubjects : Number(rules.total_min);
        var totalMax = rules.total_max === undefined ? maxSubjects : Number(rules.total_max);
        if (!Number.isInteger(totalMin) || !Number.isInteger(totalMax) || totalMin < minSubjects || totalMax > maxSubjects || totalMax < totalMin)
            throw new Error("Subject-group total_min/total_max must fit the programme limits (".concat(minSubjects, "\u2013").concat(maxSubjects, ")."));
        var seen = new Set();
        var groups = (rules.groups || []).map(function (g, i) {
            var e_1, _a;
            var _b, _c;
            var label = String((g === null || g === void 0 ? void 0 : g.label) || '').trim();
            var key = String((g === null || g === void 0 ? void 0 : g.key) || "group_".concat(i + 1)).trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
            var codes = Array.isArray(g === null || g === void 0 ? void 0 : g.subject_codes) ? g.subject_codes.map(function (x) { return String(x).trim().toUpperCase(); }) : [];
            var low = Number((_b = g === null || g === void 0 ? void 0 : g.min_select) !== null && _b !== void 0 ? _b : 0), high = Number((_c = g === null || g === void 0 ? void 0 : g.max_select) !== null && _c !== void 0 ? _c : codes.length);
            if (!label || !codes.length || new Set(codes).size !== codes.length)
                throw new Error("Subject group ".concat(i + 1, " needs a label and unique subject codes."));
            if (!Number.isInteger(low) || !Number.isInteger(high) || low < 0 || high < low || high > codes.length)
                throw new Error("Check min_select/max_select for subject group \u201C".concat(label, "\u201D."));
            try {
                for (var codes_1 = __values(codes), codes_1_1 = codes_1.next(); !codes_1_1.done; codes_1_1 = codes_1.next()) {
                    var code = codes_1_1.value;
                    if (!allowed.includes(code))
                        throw new Error("Subject ".concat(code, " in group \u201C").concat(label, "\u201D is not in the allowed-subject list."));
                    if (seen.has(code))
                        throw new Error("Subject ".concat(code, " appears in more than one subject group. Group lists must not overlap."));
                    seen.add(code);
                }
            }
            catch (e_1_1) { e_1 = { error: e_1_1 }; }
            finally {
                try {
                    if (codes_1_1 && !codes_1_1.done && (_a = codes_1.return)) _a.call(codes_1);
                }
                finally { if (e_1) throw e_1.error; }
            }
            return { key: key, label: label, subject_codes: codes, min_select: low, max_select: high };
        });
        if (groups.length && seen.size !== allowed.length)
            throw new Error('When subject groups are used, every allowed subject must appear in exactly one group.');
        if (new Set(allowed).size !== allowed.length)
            throw new Error('The allowed-subject list contains duplicate subject codes.');
        return { total_min: totalMin, total_max: totalMax, groups: groups };
    }
    function saveProgramme(event) {
        return __awaiter(this, void 0, void 0, function () {
            var required, allowed, min, max, verified, active, examCode, institution, sourceUrl, verificationNote, syllabusYear, selectionRules, payload, id, button, result, _a, error_16;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        required = selectedValues($('edu-programme-required'));
                        allowed = selectedValues($('edu-programme-allowed'));
                        min = Number($('edu-programme-min').value), max = Number($('edu-programme-max').value);
                        if (!required.every(function (x) { return allowed.includes(x); })) {
                            feedback('edu-programme-feedback', 'Every required subject must also be in the allowed-subject list.');
                            return [2 /*return*/];
                        }
                        if (!allowed.length || min < 1 || max < min || max > 12 || min > allowed.length) {
                            feedback('edu-programme-feedback', 'Check subject lists and min/max subject limits.');
                            return [2 /*return*/];
                        }
                        verified = $('edu-programme-verified').checked;
                        active = $('edu-programme-active').checked;
                        examCode = $('edu-programme-exam').value;
                        institution = $('edu-programme-institution').value.trim();
                        sourceUrl = $('edu-programme-source').value.trim();
                        verificationNote = $('edu-programme-verification').value.trim();
                        syllabusYear = Number($('edu-programme-year').value) || null;
                        if (active && !verified) {
                            feedback('edu-programme-feedback', 'A combination must be verified before it can be published to students.');
                            return [2 /*return*/];
                        }
                        if (verified && (!sourceUrl || !verificationNote)) {
                            feedback('edu-programme-feedback', 'Add the official source URL and a verification note before marking this combination verified.');
                            return [2 /*return*/];
                        }
                        if (verified && ['JAMB', 'POST_UTME'].includes(examCode) && !institution) {
                            feedback('edu-programme-feedback', 'JAMB and Post-UTME combinations must be verified for a named institution.');
                            return [2 /*return*/];
                        }
                        if (verified && ['JAMB', 'WAEC', 'NECO', 'NABTEB'].includes(examCode) && !syllabusYear) {
                            feedback('edu-programme-feedback', 'Add the examination / syllabus year before verifying this combination.');
                            return [2 /*return*/];
                        }
                        try {
                            selectionRules = normalizeSelectionRules($('edu-programme-rules').value, allowed, min, max);
                        }
                        catch (error) {
                            feedback('edu-programme-feedback', error.message);
                            return [2 /*return*/];
                        }
                        payload = { exam_code: examCode, programme_code: $('edu-programme-code').value.trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_'), programme_name: $('edu-programme-name').value.trim(), programme_type: $('edu-programme-type').value, institution_name: institution, syllabus_year: syllabusYear, required_subject_codes: required, allowed_subject_codes: allowed, min_subject_count: min, max_subject_count: max, instructions: $('edu-programme-instructions').value.trim(), selection_rules: selectionRules, source_url: sourceUrl, verification_note: verificationNote, is_verified: verified, is_active: active, updated_at: new Date().toISOString() };
                        id = $('edu-programme-id').value;
                        button = $('edu-programme-save');
                        setBusy(button, true, id ? 'Updating…' : 'Saving…');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, 8, 9]);
                        if (!id) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('edu_exam_programmes').update(payload).eq('id', id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('edu_exam_programmes').insert(__assign(__assign({}, payload), { created_by: FX.user.id }))];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error)
                            throw result.error;
                        resetProgrammeForm();
                        return [4 /*yield*/, Promise.all([loadProgrammes(), loadStats()])];
                    case 6:
                        _b.sent();
                        feedback('edu-programme-feedback', 'Course combination saved.', true);
                        notify('Course / subject combination saved.');
                        return [3 /*break*/, 9];
                    case 7:
                        error_16 = _b.sent();
                        feedback('edu-programme-feedback', error_16.message || 'Could not save programme.');
                        return [3 /*break*/, 9];
                    case 8:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function programmeAction(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, p, action, result, error_17;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('[data-programme-action]');
                        if (!button)
                            return [2 /*return*/];
                        p = programmes.find(function (x) { return x.id === button.dataset.id; });
                        if (!p)
                            return [2 /*return*/];
                        action = button.dataset.programmeAction;
                        if (action === 'edit') {
                            editProgramme(p.id);
                            return [2 /*return*/];
                        }
                        if (action === 'toggle' && !p.is_active && !p.is_verified) {
                            notify('This combination is not verified yet. Edit it, confirm the official source and mark it verified before publishing.');
                            return [2 /*return*/];
                        }
                        if (action === 'delete' && !confirm('Delete this course combination? Existing attempts keep their saved course snapshot, but questions scoped to this programme will no longer be served. Unpublishing is safer than deleting.'))
                            return [2 /*return*/];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 7, 8, 9]);
                        result = void 0;
                        if (!(action === 'delete')) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('edu_exam_programmes').delete().eq('id', p.id)];
                    case 2:
                        result = _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('edu_exam_programmes').update({ is_active: !p.is_active, updated_at: new Date().toISOString() }).eq('id', p.id)];
                    case 4:
                        result = _a.sent();
                        _a.label = 5;
                    case 5:
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, loadProgrammes()];
                    case 6:
                        _a.sent();
                        notify(action === 'delete' ? 'Course combination deleted.' : "Course combination ".concat(p.is_active ? 'unpublished' : 'published', "."));
                        return [3 /*break*/, 9];
                    case 7:
                        error_17 = _a.sent();
                        notify(error_17.message || 'Unable to update course combination.');
                        return [3 /*break*/, 9];
                    case 8:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    // AI question generation ----------------------------------------------------
    function generateAIDrafts(event) {
        return __awaiter(this, void 0, void 0, function () {
            function summarizeSubject(subject, chunks, requested) {
                var sum = function (key) { return chunks.reduce(function (total, row) { return total + Number((row === null || row === void 0 ? void 0 : row[key]) || 0); }, 0); };
                var batchIds = chunks.map(function (row) { return row === null || row === void 0 ? void 0 : row.batch_id; }).filter(Boolean);
                var allChunksComplete = chunks.length === Math.ceil(requested / requestChunkSize);
                return __assign(__assign({}, (chunks[chunks.length - 1] || {})), { subject_name: subject.name, requested: requested, generated: sum('generated'), accepted: sum('accepted'), duplicate_count: sum('duplicate_count'), invalid_count: sum('invalid_count'), input_tokens: sum('input_tokens'), output_tokens: sum('output_tokens'), duration_ms: sum('duration_ms'), status: allChunksComplete ? 'completed' : 'partial', questions: chunks.flatMap(function (row) { return Array.isArray(row === null || row === void 0 ? void 0 : row.questions) ? row.questions : []; }).slice(0, 5), batch_id: batchIds[0] || null, batch_ids: batchIds, completed_chunks: chunks.length, total_chunks: Math.ceil(requested / requestChunkSize) });
            }
            function renderGenerationPreview(partial, errorText) {
                if (partial === void 0) { partial = false; }
                if (errorText === void 0) { errorText = ''; }
                var accepted = results.reduce(function (sum, x) { return sum + Number(x.accepted || 0); }, 0);
                var duplicates = results.reduce(function (sum, x) { return sum + Number(x.duplicate_count || 0); }, 0);
                var invalid = results.reduce(function (sum, x) { return sum + Number(x.invalid_count || 0); }, 0);
                var tokens = results.reduce(function (sum, x) { return sum + Number(x.input_tokens || 0) + Number(x.output_tokens || 0); }, 0);
                var batches = results.reduce(function (sum, x) { return sum + Number(x.completed_chunks || 1); }, 0);
                var preview = results.map(function (r) {
                    var samples = (r.questions || []).map(function (q) { var _a; return "<details class=\"edu-ai-preview-question\"><summary>".concat(esc(q.question_text), "</summary><div class=\"edu-ai-preview-question-body\"><p>").concat(esc(((_a = q.options) === null || _a === void 0 ? void 0 : _a.map(function (o) { return "".concat(o.key, ". ").concat(o.text); }).join(' · ')) || 'Fill in the gap'), "</p><small>Topic: ").concat(esc(q.topic_code || '—'), " \u00B7 ").concat(esc(q.difficulty || ''), "</small><small>Syllabus mapping: ").concat(esc((q.ai_syllabus_verification_status || 'draft').replace(/_/g, ' ').toUpperCase())).concat(q.ai_syllabus_source_url ? " \u00B7 <a href=\"".concat(esc(q.ai_syllabus_source_url), "\" target=\"_blank\" rel=\"noopener noreferrer\">Source \u2197</a>") : '', "</small><small>Proposed answer: ").concat(esc(q.correct_answer), " \u00B7 Flags: ").concat(esc((q.ai_quality_flags || []).join(', ')), "</small></div></details>"); }).join('');
                    var stats = "".concat(Number(r.accepted || 0), " saved \u00B7 ").concat(Number(r.duplicate_count || 0), " duplicates blocked \u00B7 ").concat(Number(r.invalid_count || 0), " invalid \u00B7 ").concat(Number(r.generated || 0), " returned");
                    var batchLabels = (r.batch_ids || [r.batch_id]).filter(Boolean).map(function (id) { return esc(id); }).join(', ');
                    var batchInfo = batchLabels ? "<small>Batch IDs: ".concat(batchLabels, "</small>") : '';
                    var chunkInfo = r.total_chunks > 1 ? " \u00B7 ".concat(Number(r.completed_chunks || 0), " of ").concat(Number(r.total_chunks || 0), " sub-batches completed") : '';
                    return "<details class=\"edu-ai-destination-result\"><summary><span><b>".concat(esc(r.subject_name), " \u00B7 ").concat(esc(r.exam_code), " ").concat(r.programme_id ? '· programme destination' : '', "</b><small>").concat(stats, " \u00B7 ").concat(esc(r.status || '')).concat(chunkInfo, "</small></span><span class=\"edu-compact-view-hint\">View batch \u2304</span></summary><div class=\"edu-ai-destination-body\">").concat(samples || '<small>No sample questions were accepted for this destination.</small>').concat(batchInfo, "</div></details>");
                }).join('');
                $('edu-ai-preview').innerHTML = "<div class=\"edu-preview-head\"><b>".concat(partial ? 'Partial generation' : 'Generation completed', " \u00B7 ").concat(accepted.toLocaleString(), " draft(s) saved</b><span>").concat(results.length, " subject destination(s) \u00B7 ").concat(batches, " short batch(es) \u00B7 ").concat(tokens.toLocaleString(), " reported tokens</span></div>").concat(preview).concat(partial && errorText ? "<p class=\"edu-admin-empty\">".concat(esc(errorText), " Previously completed batches remain saved above.</p>") : '', "<small>Every accepted question is saved as an inactive AI draft. Syllabus mapping approval is not required; question quality review and publication follow the existing EDU-AFRIKA workflow.</small>");
                $('edu-ai-preview').hidden = false;
                return { accepted: accepted, duplicates: duplicates, invalid: invalid, tokens: tokens, batches: batches };
            }
            var exam, bulkCodes, subjectCodes, providerCode, count, selectedProgrammeId, selectedProgramme, button, results, requestChunkSize, _loop_1, index, totals, error_18, totals;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        event.preventDefault();
                        exam = exams.find(function (x) { return x.code === $('edu-ai-exam').value; });
                        if (!exam) {
                            feedback('edu-ai-feedback', 'Choose an examination destination.');
                            return [2 /*return*/];
                        }
                        bulkCodes = selectedValues($('edu-ai-bulk-subjects')).filter(Boolean);
                        subjectCodes = bulkCodes.length ? bulkCodes : [$('edu-ai-subject').value].filter(Boolean);
                        if (!subjectCodes.length) {
                            feedback('edu-ai-feedback', 'Choose one subject or select one or more bulk subject destinations.');
                            return [2 /*return*/];
                        }
                        if (subjectCodes.length > 10) {
                            feedback('edu-ai-feedback', 'Select no more than 10 subjects per bulk generation run.');
                            return [2 /*return*/];
                        }
                        providerCode = (_a = $('edu-ai-provider-select')) === null || _a === void 0 ? void 0 : _a.value;
                        if (!providerCode) {
                            feedback('edu-ai-feedback', 'Select an AI provider in Step 1 and save its API configuration.');
                            return [2 /*return*/];
                        }
                        count = Number($('edu-ai-count').value);
                        if (!Number.isInteger(count) || count < 1 || count > 100) {
                            feedback('edu-ai-feedback', 'Generate between 1 and 100 questions per selected subject.');
                            return [2 /*return*/];
                        }
                        selectedProgrammeId = $('edu-ai-programme').value || null;
                        selectedProgramme = programmes.find(function (p) { return p.id === selectedProgrammeId; }) || null;
                        button = $('edu-ai-generate');
                        setBusy(button, true, 'Generating short AI batches…');
                        feedback('edu-ai-feedback', 'Large requests are divided into short batches of 10 questions to prevent provider timeouts.');
                        $('edu-ai-preview').hidden = true;
                        results = [];
                        requestChunkSize = 10;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 6, 7, 8]);
                        _loop_1 = function (index) {
                            var subject, chosenTopic, staffSessionToken, completedChunks, chunkTotal, topicSeed, offset, chunkIndex, chunkCount, firstQuestion, lastQuestion, _e, data, error, message, payload, _1, chunkError_1;
                            return __generator(this, function (_f) {
                                switch (_f.label) {
                                    case 0:
                                        subject = subjects.find(function (x) { return x.code === subjectCodes[index]; });
                                        if (!subject || !subject.is_active)
                                            throw new Error("Subject destination ".concat(subjectCodes[index], " is missing or inactive."));
                                        chosenTopic = subjectCodes.length === 1 ? topics.find(function (t) { return t.subject_code === subject.code && t.topic_code === $('edu-ai-topic').value; }) : null;
                                        staffSessionToken = null;
                                        try {
                                            staffSessionToken = sessionStorage.getItem('frnxup_admin_staff_session');
                                        }
                                        catch (_) { }
                                        completedChunks = [];
                                        chunkTotal = Math.ceil(count / requestChunkSize);
                                        topicSeed = Date.now() % 100000;
                                        offset = 0;
                                        _f.label = 1;
                                    case 1:
                                        if (!(offset < count)) return [3 /*break*/, 11];
                                        chunkIndex = Math.floor(offset / requestChunkSize);
                                        chunkCount = Math.min(requestChunkSize, count - offset);
                                        firstQuestion = offset + 1;
                                        lastQuestion = offset + chunkCount;
                                        feedback('edu-ai-feedback', "Generating ".concat(subject.name, " \u00B7 questions ").concat(firstQuestion, "\u2013").concat(lastQuestion, " of ").concat(count, " \u00B7 subject ").concat(index + 1, " of ").concat(subjectCodes.length, " \u00B7 batch ").concat(chunkIndex + 1, " of ").concat(chunkTotal, "\u2026"));
                                        _f.label = 2;
                                    case 2:
                                        _f.trys.push([2, 9, , 10]);
                                        return [4 /*yield*/, FX.client.functions.invoke('edu-afrika-generate-questions', { body: {
                                                    action: 'generate', staff_session_token: staffSessionToken, provider_code: providerCode, exam_code: exam.code, exam_name: exam.name,
                                                    subject_code: subject.code, subject_name: subject.name, topic_code: (chosenTopic === null || chosenTopic === void 0 ? void 0 : chosenTopic.topic_code) || '',
                                                    topic_name: (chosenTopic === null || chosenTopic === void 0 ? void 0 : chosenTopic.topic_name) || '', programme_id: selectedProgrammeId,
                                                    programme_name: (selectedProgramme === null || selectedProgramme === void 0 ? void 0 : selectedProgramme.programme_name) || '', count: chunkCount, topic_offset: topicSeed + (chunkIndex * 24), format: $('edu-ai-format').value,
                                                    difficulty: $('edu-ai-difficulty').value, syllabus_year: Number($('edu-ai-year').value) || null,
                                                    second_pass_check: $('edu-ai-second-pass').checked
                                                } })];
                                    case 3:
                                        _e = _f.sent(), data = _e.data, error = _e.error;
                                        if (!error) return [3 /*break*/, 8];
                                        message = error.message || 'AI generation failed.';
                                        _f.label = 4;
                                    case 4:
                                        _f.trys.push([4, 6, , 7]);
                                        return [4 /*yield*/, ((_c = (_b = error.context) === null || _b === void 0 ? void 0 : _b.json) === null || _c === void 0 ? void 0 : _c.call(_b))];
                                    case 5:
                                        payload = _f.sent();
                                        if (payload === null || payload === void 0 ? void 0 : payload.error)
                                            message = payload.error;
                                        return [3 /*break*/, 7];
                                    case 6:
                                        _1 = _f.sent();
                                        return [3 /*break*/, 7];
                                    case 7: throw new Error(message);
                                    case 8:
                                        if (data === null || data === void 0 ? void 0 : data.error)
                                            throw new Error(data.error);
                                        completedChunks.push(data);
                                        return [3 /*break*/, 10];
                                    case 9:
                                        chunkError_1 = _f.sent();
                                        if (completedChunks.length)
                                            results.push(summarizeSubject(subject, completedChunks, count));
                                        throw new Error("".concat(subject.name, " \u00B7 questions ").concat(firstQuestion, "\u2013").concat(lastQuestion, ": ").concat(chunkError_1.message || 'AI generation failed.'));
                                    case 10:
                                        offset += requestChunkSize;
                                        return [3 /*break*/, 1];
                                    case 11:
                                        results.push(summarizeSubject(subject, completedChunks, count));
                                        return [2 /*return*/];
                                }
                            });
                        };
                        index = 0;
                        _d.label = 2;
                    case 2:
                        if (!(index < subjectCodes.length)) return [3 /*break*/, 5];
                        return [5 /*yield**/, _loop_1(index)];
                    case 3:
                        _d.sent();
                        _d.label = 4;
                    case 4:
                        index++;
                        return [3 /*break*/, 2];
                    case 5:
                        totals = renderGenerationPreview(false);
                        feedback('edu-ai-feedback', "".concat(totals.accepted, " drafts saved across ").concat(results.length, " subject destination(s). ").concat(totals.duplicates, " exact duplicates blocked; ").concat(totals.invalid, " rows failed validation."), true);
                        window.dispatchEvent(new CustomEvent('eduAiBatchCreated', { detail: results }));
                        return [3 /*break*/, 8];
                    case 6:
                        error_18 = _d.sent();
                        if (results.length) {
                            totals = renderGenerationPreview(true, error_18.message || 'AI generation stopped.');
                            feedback('edu-ai-feedback', "".concat(totals.accepted, " draft(s) were saved before generation stopped. ").concat(error_18.message || 'AI generation failed.', " Completed batches remain in the review queue."), false);
                            window.dispatchEvent(new CustomEvent('eduAiBatchCreated', { detail: results }));
                        }
                        else {
                            feedback('edu-ai-feedback', error_18.message || 'AI generation failed. Check the Edge Function deployment, encryption secret, provider configuration and provider quota.');
                        }
                        return [3 /*break*/, 8];
                    case 7:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    // CSV bulk import -----------------------------------------------------------
    function parseCSV(text) {
        var rows = [];
        var row = [], cell = '', quoted = false;
        for (var i = 0; i < text.length; i++) {
            var c = text[i], next = text[i + 1];
            if (c === '"' && quoted && next === '"') {
                cell += '"';
                i++;
            }
            else if (c === '"') {
                quoted = !quoted;
            }
            else if (c === ',' && !quoted) {
                row.push(cell);
                cell = '';
            }
            else if ((c === '\n' || c === '\r') && !quoted) {
                if (c === '\r' && next === '\n')
                    i++;
                row.push(cell);
                if (row.some(function (x) { return x.trim(); }))
                    rows.push(row);
                row = [];
                cell = '';
            }
            else
                cell += c;
        }
        row.push(cell);
        if (row.some(function (x) { return x.trim(); }))
            rows.push(row);
        if (rows.length < 2)
            return [];
        var headers = rows.shift().map(function (x) { return x.trim().toLowerCase(); });
        return rows.map(function (values) { return Object.fromEntries(headers.map(function (h, i) { return [h, (values[i] || '').trim()]; })); });
    }
    function listValue(value) { return String(value || '').split(/[;|]/).map(function (x) { return x.trim().toUpperCase(); }).filter(Boolean); }
    function importProgrammesCSV(event) {
        return __awaiter(this, void 0, void 0, function () {
            var file, button, rows, _a, examSet_1, subjectSet_1, accepted_1, errors_1, seen_1, existingKeys_1, i, error, summary, error_19;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        event.preventDefault();
                        file = (_b = $('edu-programme-import-file').files) === null || _b === void 0 ? void 0 : _b[0];
                        if (!file) {
                            feedback('edu-programme-import-feedback', 'Choose a programme CSV file.');
                            return [2 /*return*/];
                        }
                        if (file.size > 5 * 1024 * 1024) {
                            feedback('edu-programme-import-feedback', 'Programme CSV must be 5 MB or smaller.');
                            return [2 /*return*/];
                        }
                        button = $('edu-programme-import-button');
                        setBusy(button, true, 'Validating…');
                        feedback('edu-programme-import-feedback', '');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 8, 9, 10]);
                        _a = parseCSV;
                        return [4 /*yield*/, file.text()];
                    case 2:
                        rows = _a.apply(void 0, [_c.sent()]);
                        if (!rows.length)
                            throw new Error('The file is empty or missing a header row.');
                        examSet_1 = new Set(exams.map(function (x) { return x.code; }));
                        subjectSet_1 = new Set(subjects.map(function (x) { return x.code; }));
                        accepted_1 = [], errors_1 = [], seen_1 = new Set();
                        existingKeys_1 = new Set(programmes.map(function (p) { return [p.exam_code, p.programme_code, p.institution_name || ''].join('|'); }));
                        rows.forEach(function (r, index) {
                            var line = index + 2, exam = String(r.exam_code || '').trim().toUpperCase(), code = String(r.programme_code || '').trim().toUpperCase().replace(/[^A-Z0-9_]+/g, '_'), name = String(r.programme_name || '').trim();
                            var type = String(r.programme_type || 'course').trim().toLowerCase();
                            var required = listValue(r.required_subject_codes), allowed = listValue(r.allowed_subject_codes);
                            var min = Number(r.min_subject_count || 1), max = Number(r.max_subject_count || 4), institution = String(r.institution_name || '').trim();
                            var key = [exam, code, institution].join('|');
                            if (!examSet_1.has(exam) || !code || !name) {
                                errors_1.push("Line ".concat(line, ": unknown exam or missing programme code/name."));
                                return;
                            }
                            if (!['course', 'stream', 'trade', 'module', 'level', 'specialization', 'track'].includes(type)) {
                                errors_1.push("Line ".concat(line, ": invalid programme_type."));
                                return;
                            }
                            if (!allowed.length || new Set(allowed).size !== allowed.length || required.some(function (x) { return !allowed.includes(x); }) || allowed.some(function (x) { return !subjectSet_1.has(x); })) {
                                errors_1.push("Line ".concat(line, ": allowed subjects must be valid subject codes and include every required subject."));
                                return;
                            }
                            if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min || max > 12 || min > allowed.length) {
                                errors_1.push("Line ".concat(line, ": invalid subject count limits."));
                                return;
                            }
                            if (seen_1.has(key)) {
                                errors_1.push("Line ".concat(line, ": duplicate programme in this file."));
                                return;
                            }
                            seen_1.add(key);
                            if (existingKeys_1.has(key)) {
                                errors_1.push("Line ".concat(line, ": this programme already exists. Edit the existing row instead of importing over its verification status."));
                                return;
                            }
                            var selectionRules;
                            try {
                                selectionRules = normalizeSelectionRules(r.selection_rules || '', allowed, min, max);
                            }
                            catch (error) {
                                errors_1.push("Line ".concat(line, ": ").concat(error.message));
                                return;
                            }
                            accepted_1.push({ exam_code: exam, programme_code: code, programme_name: name, programme_type: type, institution_name: institution, syllabus_year: Number(r.syllabus_year) || null, required_subject_codes: required, allowed_subject_codes: allowed, min_subject_count: min, max_subject_count: max, instructions: String(r.instructions || '').slice(0, 1200), selection_rules: selectionRules, source_url: String(r.source_url || '').slice(0, 500), verification_note: String(r.verification_note || 'Imported as an unverified draft. Confirm current official rules before publishing.').slice(0, 1000), is_verified: false, is_active: false, created_by: FX.user.id, updated_at: new Date().toISOString() });
                        });
                        if (!accepted_1.length)
                            throw new Error("No valid combinations to import. ".concat(errors_1.slice(0, 4).join(' · ')));
                        i = 0;
                        _c.label = 3;
                    case 3:
                        if (!(i < accepted_1.length)) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.from('edu_exam_programmes').insert(accepted_1.slice(i, i + 100))];
                    case 4:
                        error = (_c.sent()).error;
                        if (error)
                            throw error;
                        _c.label = 5;
                    case 5:
                        i += 100;
                        return [3 /*break*/, 3];
                    case 6:
                        summary = "Imported ".concat(accepted_1.length, " course combinations as unpublished drafts; ").concat(rows.length - accepted_1.length, " row(s) skipped.");
                        $('edu-programme-import-preview').innerHTML = "<b>".concat(esc(summary), "</b>").concat(errors_1.length ? "<ul>".concat(errors_1.slice(0, 20).map(function (x) { return "<li>".concat(esc(x), "</li>"); }).join(''), "</ul>") : '<p>No validation errors.</p>');
                        $('edu-programme-import-preview').hidden = false;
                        feedback('edu-programme-import-feedback', summary, true);
                        return [4 /*yield*/, Promise.all([loadProgrammes(), loadStats()])];
                    case 7:
                        _c.sent();
                        notify(summary);
                        return [3 /*break*/, 10];
                    case 8:
                        error_19 = _c.sent();
                        feedback('edu-programme-import-feedback', error_19.message || 'Programme import failed.');
                        return [3 /*break*/, 10];
                    case 9:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function downloadProgrammeTemplate() {
        var headers = ['exam_code', 'programme_code', 'programme_name', 'programme_type', 'institution_name', 'syllabus_year', 'required_subject_codes', 'allowed_subject_codes', 'min_subject_count', 'max_subject_count', 'instructions', 'selection_rules', 'source_url', 'verification_note'];
        var sample = ['JAMB', 'COMPUTER_SCIENCE_UNI_X', 'Computer Science', 'course', 'Example University', 2027, 'ENGLISH;MATHEMATICS;PHYSICS;CHEMISTRY', 'ENGLISH;MATHEMATICS;PHYSICS;CHEMISTRY', 4, 4, 'Verify against current official course/institution rules before publishing.', '{}', 'https://eligibility.jamb.gov.ng/', 'Draft only; pending official verification.'];
        var csv = [headers, sample].map(function (row) { return row.map(function (x) { return "\"".concat(String(x).replace(/"/g, '""'), "\""); }).join(','); }).join('\r\n');
        var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = 'edu-afrika-programme-import-template.csv';
        a.click();
        URL.revokeObjectURL(url);
    }
    function importCSV(event) {
        return __awaiter(this, void 0, void 0, function () {
            var file, button, rows, _a, subjectSet_2, examSet_2, existing, seen_2, accepted_2, errors_2, i, error, summary, error_20;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        event.preventDefault();
                        file = (_b = $('edu-import-file').files) === null || _b === void 0 ? void 0 : _b[0];
                        if (!file) {
                            feedback('edu-import-feedback', 'Choose a CSV file.');
                            return [2 /*return*/];
                        }
                        if (file.size > 10 * 1024 * 1024) {
                            feedback('edu-import-feedback', 'CSV file must be 10 MB or smaller.');
                            return [2 /*return*/];
                        }
                        button = $('edu-import-button');
                        setBusy(button, true, 'Validating CSV…');
                        feedback('edu-import-feedback', '');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 9, 10, 11]);
                        _a = parseCSV;
                        return [4 /*yield*/, file.text()];
                    case 2:
                        rows = _a.apply(void 0, [_c.sent()]);
                        if (!rows.length)
                            throw new Error('The CSV is empty or missing a header row.');
                        subjectSet_2 = new Set(subjects.map(function (x) { return x.code; }));
                        examSet_2 = new Set(exams.map(function (x) { return x.code; }));
                        existing = new Set(questions.map(function (q) { return "".concat(q.subject_code, "|").concat(q.question_text.trim().toLowerCase().replace(/\s+/g, ' ')); }));
                        seen_2 = new Set(existing);
                        accepted_2 = [], errors_2 = [];
                        rows.forEach(function (r, index) {
                            var line = index + 2;
                            var subject = String(r.subject_code || '').toUpperCase();
                            var examCodes = listValue(r.exam_codes);
                            var programmeCodes = listValue(r.programme_codes);
                            var type = String(r.question_type || 'mcq').toLowerCase();
                            var prompt = String(r.question_text || '').trim();
                            if (!subjectSet_2.has(subject)) {
                                errors_2.push("Line ".concat(line, ": unknown subject ").concat(subject || '(empty)'));
                                return;
                            }
                            if (!examCodes.length || examCodes.some(function (x) { return !examSet_2.has(x); })) {
                                errors_2.push("Line ".concat(line, ": unknown or missing exam code"));
                                return;
                            }
                            if (!['mcq', 'fill_gap'].includes(type) || prompt.length < 5) {
                                errors_2.push("Line ".concat(line, ": invalid question format or text"));
                                return;
                            }
                            var duplicateKey = "".concat(subject, "|").concat(prompt.toLowerCase().replace(/\s+/g, ' '));
                            if (seen_2.has(duplicateKey)) {
                                errors_2.push("Line ".concat(line, ": duplicate question skipped"));
                                return;
                            }
                            seen_2.add(duplicateKey);
                            var options = [], correct = String(r.correct_answer || '').trim();
                            if (type === 'mcq') {
                                options = ['A', 'B', 'C', 'D'].map(function (key) { return ({ key: key, text: String(r["option_".concat(key.toLowerCase())] || '').trim() }); }).filter(function (x) { return x.text; });
                                if (options.length < 2 || !options.some(function (x) { return x.key === correct.toUpperCase(); })) {
                                    errors_2.push("Line ".concat(line, ": MCQ needs at least two options and a correct option key"));
                                    return;
                                }
                                correct = correct.toUpperCase();
                            }
                            else if (!correct) {
                                errors_2.push("Line ".concat(line, ": fill-in question is missing its correct answer"));
                                return;
                            }
                            var source = ['past_question', 'adapted_practice', 'admin_authored'].includes(r.source_type) ? r.source_type : 'bulk_import';
                            var scopedProgrammes = programmeCodes.length ? programmes.filter(function (p) { return examCodes.includes(p.exam_code) && programmeCodes.includes(p.programme_code); }) : [];
                            var missingProgrammeCodes = programmeCodes.filter(function (code) { return !scopedProgrammes.some(function (p) { return p.programme_code === code; }); });
                            if (missingProgrammeCodes.length) {
                                errors_2.push("Line ".concat(line, ": unknown programme code(s) for the selected examination(s): ").concat(missingProgrammeCodes.join(', ')));
                                return;
                            }
                            accepted_2.push({ question_text: prompt, subject_code: subject, exam_codes: examCodes, question_type: type, options: type === 'mcq' ? options : [], correct_answer: correct, accepted_answers: type === 'fill_gap' ? listValue(r.accepted_answers) : [], explanation: String(r.explanation || '').slice(0, 3000), marks: Math.max(.25, Math.min(100, Number(r.marks) || 1)), difficulty: ['easy', 'medium', 'hard'].includes(String(r.difficulty || '').toLowerCase()) ? String(r.difficulty).toLowerCase() : 'medium', topic_code: String(r.topic_code || '').slice(0, 120), programme_ids: __spreadArray([], __read(new Set(scopedProgrammes.map(function (p) { return p.id; }))), false), source_type: source, source_year: Number(r.source_year) || null, source_reference: String(r.source_reference || $('edu-import-note').value || '').slice(0, 500), is_active: false, review_status: 'review', created_by: FX.user.id });
                        });
                        if (!accepted_2.length)
                            throw new Error("No valid rows to import. ".concat(errors_2.slice(0, 4).join(' · ')));
                        i = 0;
                        _c.label = 3;
                    case 3:
                        if (!(i < accepted_2.length)) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.from('edu_questions').insert(accepted_2.slice(i, i + 100))];
                    case 4:
                        error = (_c.sent()).error;
                        if (error)
                            throw error;
                        _c.label = 5;
                    case 5:
                        i += 100;
                        return [3 /*break*/, 3];
                    case 6: return [4 /*yield*/, FX.client.from('edu_question_imports').insert({ uploaded_by: FX.user.id, file_name: file.name, import_type: 'csv', total_rows: rows.length, accepted_rows: accepted_2.length, rejected_rows: rows.length - accepted_2.length, status: 'completed', details: { errors: errors_2.slice(0, 100), note: $('edu-import-note').value } })];
                    case 7:
                        _c.sent();
                        summary = "Imported ".concat(accepted_2.length, " questions to review; ").concat(rows.length - accepted_2.length, " row(s) skipped.");
                        feedback('edu-import-feedback', summary, true);
                        $('edu-import-preview').innerHTML = "<b>".concat(esc(summary), "</b>").concat(errors_2.length ? "<ul>".concat(errors_2.slice(0, 15).map(function (x) { return "<li>".concat(esc(x), "</li>"); }).join(''), "</ul>") : '<p>No row validation errors.</p>');
                        $('edu-import-preview').hidden = false;
                        return [4 /*yield*/, Promise.all([fetchQuestions(), loadStats()])];
                    case 8:
                        _c.sent();
                        notify(summary);
                        return [3 /*break*/, 11];
                    case 9:
                        error_20 = _c.sent();
                        feedback('edu-import-feedback', error_20.message || 'CSV import failed.');
                        return [3 /*break*/, 11];
                    case 10:
                        setBusy(button, false);
                        return [7 /*endfinally*/];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function downloadTemplate() {
        var headers = ['exam_codes', 'subject_code', 'question_type', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'accepted_answers', 'explanation', 'marks', 'difficulty', 'topic_code', 'programme_codes', 'source_type', 'source_year', 'source_reference'];
        var sample = ['JAMB;WAEC', 'MATHEMATICS', 'mcq', 'What is 2 + 2?', '3', '4', '5', '6', 'B', '', 'The sum of two and two is four.', '1', 'easy', 'Arithmetic', '', 'admin_authored', '2026', 'Original practice sample'];
        var csv = [headers, sample].map(function (row) { return row.map(function (x) { return "\"".concat(String(x).replace(/"/g, '""'), "\""); }).join(','); }).join('\r\n');
        var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = 'edu-afrika-question-import-template.csv';
        a.click();
        URL.revokeObjectURL(url);
    }
    // Blueprint and report administration --------------------------------------
    function refreshBlueprintProgrammeOptions() {
        var _a;
        var exam = (_a = $('edu-blueprint-exam')) === null || _a === void 0 ? void 0 : _a.value;
        var rows = programmes.filter(function (p) { return !exam || p.exam_code === exam; });
        if ($('edu-blueprint-programme'))
            $('edu-blueprint-programme').innerHTML = '<option value="">General exam blueprint</option>' + rows.map(function (p) { return "<option value=\"".concat(esc(p.id), "\">").concat(esc(p.programme_name)).concat(p.institution_name ? ' · ' + esc(p.institution_name) : '', "</option>"); }).join('');
    }
    function loadBlueprints() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('edu_exam_blueprints').select('*').order('exam_code').order('subject_code')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        blueprints = data || [];
                        $('edu-blueprint-table').innerHTML = blueprints.length ? "<table class=\"admin-table\"><thead><tr><th>Exam / combination</th><th>Subject</th><th>Difficulty mix</th><th>Subject share</th></tr></thead><tbody>".concat(blueprints.map(function (b) { var p = programmes.find(function (x) { return x.id === b.programme_id; }); return "<tr><td>".concat(esc(examLabel(b.exam_code)), "<small>").concat(esc((p === null || p === void 0 ? void 0 : p.programme_name) || 'General'), "</small></td><td>").concat(esc(subjectLabel(b.subject_code)), "</td><td>Easy ").concat(b.easy_percent, "% \u00B7 Intermediate ").concat(b.medium_percent, "% \u00B7 Advanced ").concat(b.hard_percent, "%</td><td>").concat(Number(b.subject_share_percent), "%</td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">No custom blueprints. The engine uses equal subject weighting and a 30/50/20 difficulty mix by default.</p>';
                        return [2 /*return*/];
                }
            });
        });
    }
    function saveBlueprint(event) {
        return __awaiter(this, void 0, void 0, function () {
            var exam, programme, subject, easy, medium, hard, share, payload, query, _a, existing, findError, result, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        event.preventDefault();
                        exam = $('edu-blueprint-exam').value, programme = $('edu-blueprint-programme').value || null, subject = $('edu-blueprint-subject').value;
                        easy = Number($('edu-blueprint-easy').value), medium = Number($('edu-blueprint-medium').value), hard = Number($('edu-blueprint-hard').value), share = Number($('edu-blueprint-share').value);
                        if (!exam || !subject || easy + medium + hard !== 100) {
                            feedback('edu-blueprint-feedback', 'Choose an exam and subject. Difficulty percentages must add up to exactly 100.');
                            return [2 /*return*/];
                        }
                        payload = { exam_code: exam, programme_id: programme, subject_code: subject, easy_percent: easy, medium_percent: medium, hard_percent: hard, subject_share_percent: share, updated_by: FX.user.id, updated_at: new Date().toISOString() };
                        query = FX.client.from('edu_exam_blueprints').select('id').eq('exam_code', exam).eq('subject_code', subject);
                        query = programme ? query.eq('programme_id', programme) : query.is('programme_id', null);
                        return [4 /*yield*/, query.maybeSingle()];
                    case 1:
                        _a = _c.sent(), existing = _a.data, findError = _a.error;
                        if (findError) {
                            feedback('edu-blueprint-feedback', findError.message);
                            return [2 /*return*/];
                        }
                        if (!existing) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('edu_exam_blueprints').update(payload).eq('id', existing.id)];
                    case 2:
                        _b = _c.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('edu_exam_blueprints').insert(payload)];
                    case 4:
                        _b = _c.sent();
                        _c.label = 5;
                    case 5:
                        result = _b;
                        if (result.error) {
                            feedback('edu-blueprint-feedback', result.error.message);
                            return [2 /*return*/];
                        }
                        feedback('edu-blueprint-feedback', 'Blueprint saved. The exam engine will use this difficulty mix and subject share.', true);
                        notify('Examination blueprint saved.');
                        return [4 /*yield*/, loadBlueprints()];
                    case 6:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadReports() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('edu_question_reports').select('id,attempt_item_id,reported_by,reason,details,status,admin_note,created_at').order('created_at', { ascending: false }).limit(300)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        rows = data || [];
                        $('edu-report-count').textContent = "".concat(rows.length, " REPORTS");
                        $('edu-report-table').innerHTML = rows.length ? "<table class=\"admin-table\"><thead><tr><th>Reason</th><th>Details</th><th>Status</th><th>Reported</th><th>Action</th></tr></thead><tbody>".concat(rows.map(function (r) { return "<tr><td>".concat(esc(r.reason), "</td><td>").concat(esc(r.details || 'No extra details'), "<small>Question: ").concat(esc(r.attempt_item_id), "</small></td><td>").concat(esc(r.status), "</td><td>").concat(new Date(r.created_at).toLocaleDateString(), "</td><td><select data-report-status=\"").concat(esc(r.id), "\"><option value=\"open\" ").concat(r.status === 'open' ? 'selected' : '', ">Open</option><option value=\"reviewing\" ").concat(r.status === 'reviewing' ? 'selected' : '', ">Reviewing</option><option value=\"resolved\" ").concat(r.status === 'resolved' ? 'selected' : '', ">Resolved</option><option value=\"dismissed\" ").concat(r.status === 'dismissed' ? 'selected' : '', ">Dismissed</option></select><button type=\"button\" data-report-save=\"").concat(esc(r.id), "\">Save</button></td></tr>"); }).join(''), "</tbody></table>") : '<p class="edu-admin-empty">No student question reports yet.</p>';
                        return [2 /*return*/];
                }
            });
        });
    }
    function saveReportStatus(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, id, status, error, error_21;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        button = event.target.closest('[data-report-save]');
                        if (!button)
                            return [2 /*return*/];
                        id = button.dataset.reportSave;
                        status = ((_a = document.querySelector("[data-report-status=\"".concat(CSS.escape(id), "\"]"))) === null || _a === void 0 ? void 0 : _a.value) || 'open';
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('edu_question_reports').update({ status: status, reviewed_by: FX.user.id, reviewed_at: new Date().toISOString() }).eq('id', id)];
                    case 2:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        notify('Question report status updated.');
                        return [4 /*yield*/, Promise.all([loadReports(), loadStats()])];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_21 = _b.sent();
                        notify(error_21.message || 'Could not update report.');
                        return [3 /*break*/, 6];
                    case 5:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    window.initEduAfrikaAdmin = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_22, target, stats;
            var _a, _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        _f.trys.push([0, 5, , 6]);
                        return [4 /*yield*/, loadCatalogs()];
                    case 1:
                        _f.sent();
                        return [4 /*yield*/, loadTopics()];
                    case 2:
                        _f.sent();
                        clearQuestionBankFilters();
                        return [4 /*yield*/, Promise.all([loadProgrammes(), loadStats(), fetchQuestions()])];
                    case 3:
                        _f.sent();
                        return [4 /*yield*/, Promise.all([loadBlueprints(), loadReports(), loadCoverage(), loadPerformanceAnalytics(), loadQuestionReuseSettings()])];
                    case 4:
                        _f.sent();
                        $('edu-question-type').addEventListener('change', toggleQuestionFields);
                        $('edu-question-subject').addEventListener('change', function () { return refreshQuestionTopicOptions(''); });
                        $('edu-exam-checks').addEventListener('change', function () { return refreshQuestionProgrammeOptions(selectedValues($('edu-question-programmes'))); });
                        $('edu-ai-exam').addEventListener('change', function () { refreshQuestionProgrammeOptions(); loadExamTopicMappings().catch(function (error) { return notify(error.message || 'Could not load exam topic mappings.'); }); });
                        $('edu-ai-subject').addEventListener('change', function () { return refreshAITopicOptions(''); });
                        $('edu-topic-form').addEventListener('submit', saveTopic);
                        $('edu-topic-cancel').addEventListener('click', resetTopicForm);
                        $('edu-topic-table').addEventListener('click', topicAction);
                        $('edu-logo-form').addEventListener('submit', uploadExamLogo);
                        $('edu-question-form').addEventListener('submit', saveQuestion);
                        $('edu-question-cancel').addEventListener('click', resetQuestionForm);
                        $('edu-question-table').addEventListener('click', tableAction);
                        $('edu-bank-search-button').addEventListener('click', function () { questionPage = 0; fetchQuestions().catch(function (error) { return notify(error.message); }); });
                        $('edu-bank-search').addEventListener('keydown', function (event) { if (event.key === 'Enter') {
                            event.preventDefault();
                            questionPage = 0;
                            fetchQuestions().catch(function (error) { return notify(error.message); });
                        } });
                        $('edu-bank-search').addEventListener('input', function () { clearTimeout(bankSearchTimer); bankSearchTimer = setTimeout(function () { questionPage = 0; fetchQuestions().catch(function (error) { return notify(error.message); }); }, 350); });
                        ['edu-bank-subject', 'edu-bank-exam', 'edu-bank-type', 'edu-bank-status', 'edu-bank-source'].forEach(function (id) { return $(id).addEventListener('change', function () { questionPage = 0; fetchQuestions().catch(function (error) { return notify(error.message); }); }); });
                        $('edu-bank-reset-filters').addEventListener('click', function () { clearQuestionBankFilters(); fetchQuestions().catch(function (error) { return notify(error.message); }); });
                        $('edu-question-table').addEventListener('click', function (event) {
                            if (event.target.closest('[data-bank-reset]')) {
                                clearQuestionBankFilters();
                                fetchQuestions().catch(function (error) { return notify(error.message || 'Could not reload all saved questions.'); });
                            }
                        });
                        $('edu-question-table').addEventListener('change', handleQuestionSelection);
                        $('edu-bank-clear-selection').addEventListener('click', function () { selectedQuestionIds.clear(); renderQuestions(); });
                        $('edu-bank-publish-selected').addEventListener('click', publishSelectedBankQuestions);
                        $('edu-bank-publish-filtered').addEventListener('click', publishAllMatchingBankQuestions);
                        (_a = $('edu-bank-select-all-drafts')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', selectAllDraftQuestions);
                        (_b = $('edu-bank-publish-selected-drafts')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', publishSelectedDraftQuestions);
                        (_c = $('edu-bank-publish-all-drafts')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', publishAllDraftQuestions);
                        $('edu-programme-form').addEventListener('submit', saveProgramme);
                        $('edu-programme-cancel').addEventListener('click', resetProgrammeForm);
                        $('edu-programme-table').addEventListener('click', programmeAction);
                        $('edu-programme-import-form').addEventListener('submit', importProgrammesCSV);
                        $('edu-coverage-exam').addEventListener('change', loadCoverage);
                        (_d = $('edu-reuse-exam')) === null || _d === void 0 ? void 0 : _d.addEventListener('change', loadQuestionReuseSettings);
                        (_e = $('edu-reuse-save')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', saveQuestionReuseSettings);
                        $('edu-coverage-refresh').addEventListener('click', loadCoverage);
                        $('edu-programme-template').addEventListener('click', downloadProgrammeTemplate);
                        $('edu-ai-form').addEventListener('submit', generateAIDrafts);
                        $('edu-import-form').addEventListener('submit', importCSV);
                        $('edu-download-template').addEventListener('click', downloadTemplate);
                        $('edu-blueprint-form').addEventListener('submit', saveBlueprint);
                        $('edu-blueprint-exam').addEventListener('change', refreshBlueprintProgrammeOptions);
                        $('edu-report-table').addEventListener('click', saveReportStatus);
                        toggleQuestionFields();
                        return [3 /*break*/, 6];
                    case 5:
                        error_22 = _f.sent();
                        target = $('edu-question-table');
                        if (target)
                            target.innerHTML = "<div class=\"edu-admin-empty\">EDU-AFRIKA setup could not be loaded: ".concat(esc(error_22.message), "<br><br>Run the base EDU-AFRIKA migration, exam-upgrade migration, then intelligent-engine SQL files 01, 02 and 03 in order, then refresh this page.</div>");
                        stats = $('edu-admin-stats');
                        if (stats)
                            stats.innerHTML = '<article><small>Setup required</small><b>!</b><span>Run the EDU-AFRIKA database migrations in Supabase.</span></article>';
                        throw error_22;
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    window.refreshEduAfrikaAdmin = function () {
        return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, Promise.all([loadStats(), fetchQuestions(), loadProgrammes(), loadBlueprints(), loadReports(), loadTopics(), loadCoverage(), loadPerformanceAnalytics(), loadQuestionReuseSettings()])];
                case 1:
                    _a.sent();
                    notify('EDU-AFRIKA data refreshed.');
                    return [2 /*return*/];
            }
        }); });
    };
})();
