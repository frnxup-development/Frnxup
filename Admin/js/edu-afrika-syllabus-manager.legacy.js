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
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? window.FX.esc(value !== null && value !== void 0 ? value : '') : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var exams = [], subjects = [], topics = [], maps = [];
    var yearFor = function (topic) { return Number(topic.syllabus_year || 2026); };
    function feedback(message, good) {
        if (good === void 0) { good = false; }
        var el = $('edu-syllabus-feedback');
        if (!el)
            return;
        el.textContent = message || '';
        el.classList.toggle('is-good', !!good);
    }
    function selectedExam() { var _a; return ((_a = $('edu-syllabus-exam')) === null || _a === void 0 ? void 0 : _a.value) || ''; }
    function selectedSubject() { var _a; return ((_a = $('edu-syllabus-subject')) === null || _a === void 0 ? void 0 : _a.value) || ''; }
    function loadBase() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, e, s, t, m, _b, _c, r;
            var e_1, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            FX.client.from('edu_exam_types').select('code,name,is_active').order('sort_order').order('name'),
                            FX.client.from('edu_subjects').select('code,name,is_active').order('sort_order').order('name'),
                            FX.client.from('edu_subject_topics').select('id,subject_code,topic_code,topic_name,syllabus_year,is_active,topic_description,learning_outcomes').order('subject_code').order('topic_name'),
                            FX.client.from('edu_subject_topic_exam_map').select('id,topic_id,subject_code,exam_code,syllabus_year,is_active,verification_status,source_title,source_url,review_note').eq('exam_code', 'WAEC').limit(1000)
                        ])];
                    case 1:
                        _a = __read.apply(void 0, [_e.sent(), 4]), e = _a[0], s = _a[1], t = _a[2], m = _a[3];
                        try {
                            for (_b = __values([e, s, t, m]), _c = _b.next(); !_c.done; _c = _b.next()) {
                                r = _c.value;
                                if (r.error)
                                    throw r.error;
                            }
                        }
                        catch (e_1_1) { e_1 = { error: e_1_1 }; }
                        finally {
                            try {
                                if (_c && !_c.done && (_d = _b.return)) _d.call(_b);
                            }
                            finally { if (e_1) throw e_1.error; }
                        }
                        exams = e.data || [];
                        subjects = s.data || [];
                        topics = t.data || [];
                        maps = m.data || [];
                        $('edu-syllabus-exam').innerHTML = '<option value="">Choose examination</option>' + exams.filter(function (x) { return x.is_active; }).map(function (x) { return "<option value=\"".concat(esc(x.code), "\">").concat(esc(x.name), "</option>"); }).join('');
                        $('edu-syllabus-subject').innerHTML = '<option value="">Choose subject</option>' + subjects.filter(function (x) { return x.is_active; }).map(function (x) { return "<option value=\"".concat(esc(x.code), "\">").concat(esc(x.name), "</option>"); }).join('');
                        if (exams.some(function (x) { return x.code === 'WAEC' && x.is_active; }))
                            $('edu-syllabus-exam').value = 'WAEC';
                        if (subjects.some(function (x) { return x.code === 'BUSINESS_STUDIES' && x.is_active; }))
                            $('edu-syllabus-subject').value = 'BUSINESS_STUDIES';
                        return [4 /*yield*/, renderCoverage()];
                    case 2:
                        _e.sent();
                        return [4 /*yield*/, renderMappings()];
                    case 3:
                        _e.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshMaps() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        exam = selectedExam();
                        if (!exam) {
                            maps = [];
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('edu_subject_topic_exam_map')
                                .select('id,topic_id,subject_code,exam_code,syllabus_year,is_active,verification_status,source_title,source_url,review_note')
                                .eq('exam_code', exam).limit(1000)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        maps = data || [];
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderCoverage() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, host, rows, covered, totalTopics, mappedTopics, missingTopics;
            return __generator(this, function (_a) {
                exam = selectedExam(), host = $('edu-syllabus-coverage');
                if (!exam) {
                    host.innerHTML = '<p class="edu-admin-empty">Choose an examination to inspect its topic coverage.</p>';
                    return [2 /*return*/];
                }
                rows = subjects.filter(function (s) { return s.is_active; }).map(function (s) {
                    var subjectTopics = topics.filter(function (t) { return t.subject_code === s.code && t.is_active; });
                    var mapped = maps.filter(function (m) { return m.exam_code === exam && m.subject_code === s.code && m.is_active && subjectTopics.some(function (t) { return t.id === m.topic_id; }); });
                    var missing = Math.max(0, subjectTopics.length - mapped.length);
                    return { name: s.name, code: s.code, total: subjectTopics.length, mapped: mapped.length, missing: missing };
                });
                covered = rows.filter(function (r) { return r.mapped > 0; }).length;
                totalTopics = rows.reduce(function (a, r) { return a + r.total; }, 0), mappedTopics = rows.reduce(function (a, r) { return a + r.mapped; }, 0);
                missingTopics = Math.max(0, totalTopics - mappedTopics);
                host.innerHTML = "<div class=\"edu-syllabus-summary\"><article><small>Active subjects</small><b>".concat(rows.length, "</b></article><article><small>Subjects with topic routes</small><b>").concat(covered, "</b></article><article><small>Active catalogue topics</small><b>").concat(totalTopics.toLocaleString(), "</b></article><article><small>Active exam mappings</small><b>").concat(mappedTopics.toLocaleString(), "</b></article></div><div class=\"table-wrap\"><table class=\"admin-table\"><thead><tr><th>Subject</th><th>Active topics</th><th>Mapped</th><th>Auto-map on generation</th></tr></thead><tbody>").concat(rows.map(function (r) { return "<tr><td><b>".concat(esc(r.name), "</b><small>").concat(esc(r.code), "</small></td><td>").concat(r.total, "</td><td>").concat(r.mapped, "</td><td>").concat(r.missing ? "<span class=\"edu-admin-status is-off\">".concat(r.missing, " will be created automatically</span>") : '<span class="edu-admin-status">READY</span>', "</td></tr>"); }).join(''), "</tbody></table></div><p class=\"edu-syllabus-hint\">Syllabus approval and source verification are not required. Missing routes are created automatically from active subject topics when AI generation starts.</p>");
                return [2 /*return*/];
            });
        });
    }
    function renderMappings() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, subject, host, rows, mapIndex;
            return __generator(this, function (_a) {
                exam = selectedExam(), subject = selectedSubject(), host = $('edu-syllabus-map-table');
                if (!exam || !subject) {
                    host.innerHTML = '<p class="edu-admin-empty">Choose both an examination and a subject to inspect its automatic topic routes.</p>';
                    return [2 /*return*/];
                }
                rows = topics.filter(function (t) { return t.subject_code === subject; });
                mapIndex = new Map(maps.filter(function (m) { return m.exam_code === exam && m.subject_code === subject; }).map(function (m) { return ["".concat(m.topic_id, ":").concat(m.syllabus_year), m]; }));
                if (!rows.length) {
                    host.innerHTML = '<p class="edu-admin-empty">This subject has no topics yet. Add topics above or import a topic CSV.</p>';
                    return [2 /*return*/];
                }
                host.innerHTML = "<table class=\"admin-table edu-syllabus-map-table\"><thead><tr><th>Topic</th><th>Topic status</th><th>Examination route</th></tr></thead><tbody>".concat(rows.map(function (t) {
                    var y = yearFor(t), m = mapIndex.get("".concat(t.id, ":").concat(y));
                    var route = t.is_active ? ((m === null || m === void 0 ? void 0 : m.is_active) ? 'ACTIVE' : 'AUTO-CREATE ON GENERATION') : 'EXCLUDED · TOPIC INACTIVE';
                    return "<tr data-topic-id=\"".concat(esc(t.id), "\" data-year=\"").concat(y, "\"><td><b>").concat(esc(t.topic_name), "</b><small>").concat(esc(t.topic_code), " \u00B7 ").concat(y, "</small></td><td><span class=\"edu-admin-status ").concat(t.is_active ? '' : 'is-off', "\">").concat(t.is_active ? 'ACTIVE' : 'INACTIVE', "</span></td><td><span class=\"edu-admin-status ").concat(t.is_active ? '' : 'is-off', "\">").concat(route, "</span></td></tr>");
                }).join(''), "</tbody></table><p class=\"edu-syllabus-hint\">No administrator syllabus approval, verification status, source URL or review note is needed. Activate or deactivate topics in the subject topic catalogue; active topics are automatically routed to the selected examination.</p>");
                return [2 /*return*/];
            });
        });
    }
    function mapAll() {
        return __awaiter(this, void 0, void 0, function () {
            var exam, subject, rows, current, payload, i, error, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        exam = selectedExam(), subject = selectedSubject();
                        if (!exam || !subject) {
                            feedback('Choose an examination and subject first.');
                            return [2 /*return*/];
                        }
                        rows = topics.filter(function (t) { return t.subject_code === subject && t.is_active; });
                        if (!rows.length) {
                            feedback('This subject has no active catalogue topics. Add or activate topics in the subject topic catalogue.');
                            return [2 /*return*/];
                        }
                        if (!confirm("Automatically activate ".concat(rows.length, " active topic routes for ").concat(subject, " under ").concat(exam, "? No syllabus approval or verification is required.")))
                            return [2 /*return*/];
                        current = new Map(maps.filter(function (m) { return m.exam_code === exam && m.subject_code === subject; }).map(function (m) { return ["".concat(m.topic_id, ":").concat(m.syllabus_year), m]; }));
                        payload = rows.map(function (t) {
                            var existing = current.get("".concat(t.id, ":").concat(yearFor(t)));
                            return { topic_id: t.id, subject_code: t.subject_code, exam_code: exam, syllabus_year: yearFor(t), is_active: true, verification_status: (existing === null || existing === void 0 ? void 0 : existing.verification_status) || 'draft', source_title: (existing === null || existing === void 0 ? void 0 : existing.source_title) || '', source_url: (existing === null || existing === void 0 ? void 0 : existing.source_url) || '', review_note: (existing === null || existing === void 0 ? void 0 : existing.review_note) || 'Automatically routed from the active subject topic catalogue; no syllabus verification required.', updated_at: new Date().toISOString() };
                        });
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 9, , 10]);
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < payload.length)) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('edu_subject_topic_exam_map').upsert(payload.slice(i, i + 200), { onConflict: 'topic_id,exam_code,syllabus_year' })];
                    case 3:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        _a.label = 4;
                    case 4:
                        i += 200;
                        return [3 /*break*/, 2];
                    case 5: return [4 /*yield*/, refreshMaps()];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, renderCoverage()];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, renderMappings()];
                    case 8:
                        _a.sent();
                        feedback("Automatically activated ".concat(rows.length, " topic routes for ").concat(subject, " under ").concat(exam, ". No syllabus approval or verification is required."), true);
                        return [3 /*break*/, 10];
                    case 9:
                        error_1 = _a.sent();
                        feedback(error_1.message || 'Automatic topic routing failed.');
                        return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function parseCSV(text) {
        var rows = [];
        var row = [], field = '', quoted = false;
        for (var i = 0; i < text.length; i++) {
            var c = text[i];
            if (quoted) {
                if (c === '"' && text[i + 1] === '"') {
                    field += '"';
                    i++;
                }
                else if (c === '"')
                    quoted = false;
                else
                    field += c;
            }
            else if (c === '"')
                quoted = true;
            else if (c === ',') {
                row.push(field);
                field = '';
            }
            else if (c === '\n') {
                row.push(field);
                rows.push(row);
                row = [];
                field = '';
            }
            else if (c !== '\r')
                field += c;
        }
        if (field.length || row.length) {
            row.push(field);
            rows.push(row);
        }
        return rows.filter(function (r) { return r.some(function (x) { return String(x).trim(); }); });
    }
    function importCSV() {
        return __awaiter(this, void 0, void 0, function () {
            var file, button, parsed, _a, headers_1, index_1, _b, _c, key, validSubjects, payload, skipped, _loop_1, _d, _e, values, i, error, error_2;
            var e_2, _f, e_3, _g;
            var _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        file = (_h = $('edu-syllabus-csv').files) === null || _h === void 0 ? void 0 : _h[0];
                        if (!file) {
                            feedback('Choose a CSV file first.');
                            return [2 /*return*/];
                        }
                        button = $('edu-syllabus-import');
                        button.disabled = true;
                        button.textContent = 'Reading CSV…';
                        _j.label = 1;
                    case 1:
                        _j.trys.push([1, 8, 9, 10]);
                        _a = parseCSV;
                        return [4 /*yield*/, file.text()];
                    case 2:
                        parsed = _a.apply(void 0, [_j.sent()]);
                        if (parsed.length < 2)
                            throw new Error('The CSV must contain a header and at least one topic row.');
                        headers_1 = parsed[0].map(function (x) { return x.trim().toLowerCase(); });
                        index_1 = function (key) { return headers_1.indexOf(key); };
                        try {
                            for (_b = __values(['subject_code', 'topic_code', 'topic_name']), _c = _b.next(); !_c.done; _c = _b.next()) {
                                key = _c.value;
                                if (index_1(key) < 0)
                                    throw new Error("Missing required CSV header: ".concat(key));
                            }
                        }
                        catch (e_2_1) { e_2 = { error: e_2_1 }; }
                        finally {
                            try {
                                if (_c && !_c.done && (_f = _b.return)) _f.call(_b);
                            }
                            finally { if (e_2) throw e_2.error; }
                        }
                        validSubjects = new Set(subjects.map(function (s) { return s.code; }));
                        payload = [];
                        skipped = 0;
                        _loop_1 = function (values) {
                            var get = function (k) { var _a; return index_1(k) < 0 ? '' : String((_a = values[index_1(k)]) !== null && _a !== void 0 ? _a : '').trim(); };
                            var subject = get('subject_code').toUpperCase(), code = get('topic_code').toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, ''), name = get('topic_name');
                            if (!validSubjects.has(subject) || !code || !name) {
                                skipped++;
                                return "continue";
                            }
                            var outcomes = get('learning_outcomes').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
                            payload.push({ subject_code: subject, topic_code: code, topic_name: name, syllabus_year: Number(get('syllabus_year')) || 2026, topic_description: get('topic_description'), learning_outcomes: outcomes, source_status: 'draft', source_reference: 'Imported subject topic catalogue record; examination routing is automatic', is_active: true, updated_at: new Date().toISOString() });
                        };
                        try {
                            for (_d = __values(parsed.slice(1)), _e = _d.next(); !_e.done; _e = _d.next()) {
                                values = _e.value;
                                _loop_1(values);
                            }
                        }
                        catch (e_3_1) { e_3 = { error: e_3_1 }; }
                        finally {
                            try {
                                if (_e && !_e.done && (_g = _d.return)) _g.call(_d);
                            }
                            finally { if (e_3) throw e_3.error; }
                        }
                        if (!payload.length)
                            throw new Error('No valid rows found. Check subject_code, topic_code and topic_name.');
                        i = 0;
                        _j.label = 3;
                    case 3:
                        if (!(i < payload.length)) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.from('edu_subject_topics').upsert(payload.slice(i, i + 200), { onConflict: 'subject_code,topic_code,syllabus_year', ignoreDuplicates: true })];
                    case 4:
                        error = (_j.sent()).error;
                        if (error)
                            throw error;
                        _j.label = 5;
                    case 5:
                        i += 200;
                        return [3 /*break*/, 3];
                    case 6: return [4 /*yield*/, loadBase()];
                    case 7:
                        _j.sent();
                        feedback("Imported ".concat(payload.length, " topic rows. ").concat(skipped, " invalid row(s) skipped. Existing topic records were not overwritten."), true);
                        return [3 /*break*/, 10];
                    case 8:
                        error_2 = _j.sent();
                        feedback(error_2.message || 'Topic CSV import failed.');
                        return [3 /*break*/, 10];
                    case 9:
                        button.disabled = false;
                        button.textContent = 'Import topic CSV';
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function downloadTemplate() {
        var rows = [['subject_code', 'topic_code', 'topic_name', 'syllabus_year', 'topic_description', 'learning_outcomes'], ['BUSINESS_STUDIES', 'BUSINESS_ENVIRONMENT', 'Nature, scope and objectives of business', '2026', 'Business context and basic terminology', 'Define business|Explain its objectives|Apply concepts to examples']];
        var csv = rows.map(function (r) { return r.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
        var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        var a = document.createElement('a');
        a.href = url;
        a.download = 'edu-afrika-syllabus-topic-template.csv';
        a.click();
        URL.revokeObjectURL(url);
    }
    function init() {
        var _a;
        if (!$('edu-syllabus-exam') || !((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client))
            return;
        loadBase().catch(function (e) { return feedback("Syllabus manager could not load: ".concat(e.message)); });
        $('edu-syllabus-exam').addEventListener('change', function () { refreshMaps().then(function () { return Promise.all([renderCoverage(), renderMappings()]); }).catch(function (e) { return feedback(e.message); }); });
        $('edu-syllabus-subject').addEventListener('change', renderMappings);
        $('edu-syllabus-load').addEventListener('click', function () { refreshMaps().then(function () { return Promise.all([renderCoverage(), renderMappings()]); }).catch(function (e) { return feedback(e.message); }); });
        $('edu-syllabus-map-all').addEventListener('click', mapAll);
        $('edu-syllabus-import').addEventListener('click', importCSV);
        $('edu-syllabus-template').addEventListener('click', downloadTemplate);
    }
    var originalInit = window.initEduAfrikaAdmin;
    if (typeof originalInit === 'function')
        window.initEduAfrikaAdmin = function () {
            return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, originalInit()];
                    case 1:
                        _a.sent();
                        init();
                        return [2 /*return*/];
                }
            }); });
        };
    else
        document.addEventListener('DOMContentLoaded', function () { var original = window.initEduAfrikaAdmin; if (typeof original === 'function') {
            window.initEduAfrikaAdmin = function () {
                return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, original()];
                        case 1:
                            _a.sent();
                            init();
                            return [2 /*return*/];
                    }
                }); });
            };
        } });
})();
