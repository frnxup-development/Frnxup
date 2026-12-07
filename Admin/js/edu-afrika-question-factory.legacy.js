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
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? window.FX.esc(value !== null && value !== void 0 ? value : '') : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); };
    var running = false, stopRequested = false, currentJobId = null, started = false;
    var feedback = function (message, good) {
        if (good === void 0) { good = false; }
        var el = $('edu-ai-factory-feedback');
        if (el) {
            el.textContent = message || '';
            el.style.color = good ? '#b9e8ca' : '#ffc9b8';
        }
    };
    function textOf(id) { var _a, _b, _c; var el = $(id); return ((_c = (_b = (_a = el === null || el === void 0 ? void 0 : el.selectedOptions) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.textContent) === null || _c === void 0 ? void 0 : _c.trim()) || (el === null || el === void 0 ? void 0 : el.value) || ''; }
    function selectedPayload() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        var provider = ((_a = $('edu-ai-provider-select')) === null || _a === void 0 ? void 0 : _a.value) || '', exam = ((_b = $('edu-ai-exam')) === null || _b === void 0 ? void 0 : _b.value) || '', subject = ((_c = $('edu-ai-subject')) === null || _c === void 0 ? void 0 : _c.value) || '', topic = ((_d = $('edu-ai-topic')) === null || _d === void 0 ? void 0 : _d.value) || '';
        if (!provider || !exam || !subject || !topic)
            throw new Error('Choose an enabled AI provider, one examination, one subject and one active syllabus topic in the AI Production Centre above.');
        var target = Number($('edu-ai-factory-target').value || 3000000), batch = Number($('edu-ai-factory-batch-size').value || 25);
        if (!Number.isInteger(target) || target < 1 || target > 3000000)
            throw new Error('The target must be a whole number between 1 and 3,000,000.');
        return { p_exam_code: exam, p_subject_code: subject, p_topic_code: topic, p_programme_id: ((_e = $('edu-ai-programme')) === null || _e === void 0 ? void 0 : _e.value) || null, p_provider_code: provider, p_target_count: target, p_batch_size: batch, p_format: ((_f = $('edu-ai-format')) === null || _f === void 0 ? void 0 : _f.value) || 'mixed', p_difficulty: ((_g = $('edu-ai-difficulty')) === null || _g === void 0 ? void 0 : _g.value) || 'mixed', p_syllabus_year: Number(((_h = $('edu-ai-year')) === null || _h === void 0 ? void 0 : _h.value) || 0) || null, p_second_pass_check: !!((_j = $('edu-ai-second-pass')) === null || _j === void 0 ? void 0 : _j.checked) };
    }
    function invokeBatch(job, count) {
        return __awaiter(this, void 0, void 0, function () {
            var staffToken, payload, _a, data, error, message, detail, _1;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        staffToken = null;
                        try {
                            staffToken = sessionStorage.getItem('frnxup_admin_staff_session');
                        }
                        catch (_) { }
                        payload = { provider_code: job.provider_code, exam_code: job.exam_code, exam_name: textOf('edu-ai-exam'), subject_code: job.subject_code, subject_name: textOf('edu-ai-subject'), programme_id: job.programme_id || null, programme_name: textOf('edu-ai-programme'), topic_code: job.topic_code, count: count, format: job.generation_format, difficulty: job.difficulty, syllabus_year: job.syllabus_year || null, second_pass_check: !!job.second_pass_check, staff_session_token: staffToken };
                        return [4 /*yield*/, window.FX.client.functions.invoke('edu-afrika-generate-questions', { body: payload })];
                    case 1:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (!error) return [3 /*break*/, 6];
                        message = error.message || 'The AI generation request failed.';
                        _d.label = 2;
                    case 2:
                        _d.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, ((_c = (_b = error.context) === null || _b === void 0 ? void 0 : _b.json) === null || _c === void 0 ? void 0 : _c.call(_b))];
                    case 3:
                        detail = _d.sent();
                        if (detail === null || detail === void 0 ? void 0 : detail.error)
                            message = detail.error;
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _d.sent();
                        return [3 /*break*/, 5];
                    case 5: throw new Error(message);
                    case 6:
                        if (data === null || data === void 0 ? void 0 : data.error)
                            throw new Error(data.error);
                        return [2 /*return*/, data || {}];
                }
            });
        });
    }
    function refreshOverview() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, overviewResult, capacityResult, data, c, capacity, rows, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('edu-ai-factory-table');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                window.FX.client.rpc('edu_admin_question_factory_overview'),
                                window.FX.client.rpc('edu_admin_question_bank_capacity')
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_b.sent(), 2]), overviewResult = _a[0], capacityResult = _a[1];
                        if (overviewResult.error)
                            throw overviewResult.error;
                        data = overviewResult.data;
                        if (!capacityResult.error && capacityResult.data) {
                            c = capacityResult.data, capacity = $('edu-ai-factory-capacity');
                            if (capacity)
                                capacity.innerHTML = "<div class=\"capacity-card\"><small>Estimated question rows</small><b>".concat(Number(c.estimated_question_rows || 0).toLocaleString(), "</b></div><div class=\"capacity-card\"><small>Question-bank table size</small><b>").concat(esc(c.total_size_pretty || '—'), "</b></div><div class=\"capacity-card\"><small>Estimated average row</small><b>").concat(Number(c.avg_row_bytes || 0).toLocaleString(), " bytes</b></div><div class=\"capacity-card\"><small>Queued / running jobs</small><b>").concat(Number(c.active_jobs || 0).toLocaleString(), "</b></div><div class=\"capacity-note\">Relation-size readings include indexes and are database estimates. This is a capacity monitor, not a promise that the current project can store the full long-term multi-billion target without further infrastructure scaling.</div>");
                        }
                        rows = Array.isArray(data) ? data : [];
                        if (!rows.length) {
                            host.innerHTML = '<p class="edu-admin-empty">No topic targets have been configured yet.</p>';
                            return [2 /*return*/];
                        }
                        host.innerHTML = "<table class=\"admin-table\"><thead><tr><th>Exam / Subject / Topic</th><th>Target / bank count</th><th>Published / drafts</th><th>Latest job progress</th><th>Status / action</th></tr></thead><tbody>".concat(rows.map(function (r) { var target = Number(r.target_questions || 0), current = Number(r.current_count || 0), pct = target ? Math.min(100, current / target * 100) : 0; return "<tr><td><b>".concat(esc(r.exam_code), " \u00B7 ").concat(esc(r.subject_code), "</b><small>").concat(esc(r.topic_code), "</small></td><td><b>").concat(current.toLocaleString(), " / ").concat(target.toLocaleString(), "</b><small>").concat(Number(r.rejected_count || 0).toLocaleString(), " rejected / excluded</small></td><td>").concat(Number(r.published_count || 0).toLocaleString(), " published<small>").concat(Number(r.draft_count || 0).toLocaleString(), " drafts awaiting approval</small></td><td class=\"edu-ai-factory-progress\"><progress max=\"100\" value=\"").concat(pct, "\"></progress><small>").concat(pct.toFixed(2), "% \u00B7 ").concat(esc(r.job_status || 'target saved'), "</small><small>").concat(Number(r.job_accepted || 0).toLocaleString(), " accepted in latest job \u00B7 ").concat(Number(r.job_generated || 0).toLocaleString(), " generated</small></td><td><b>").concat(esc(String(r.job_status || 'target saved').toUpperCase()), "</b>").concat(r.job_error ? "<small>".concat(esc(r.job_error), "</small>") : '', "<div class=\"edu-ai-factory-row-actions\">").concat(['paused', 'failed'].includes(r.job_status) ? "<button type=\"button\" class=\"admin-action\" data-factory-resume=\"".concat(esc(r.latest_job), "\">Resume</button>") : '', "</div></td></tr>"); }).join(''), "</tbody></table>");
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _b.sent();
                        host.innerHTML = "<p class=\"edu-admin-empty\">Factory progress is unavailable: ".concat(esc(error_1.message), ". Apply the EDU-AFRIKA factory migration first.</p>");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function runWorker() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, job, error, remaining, count, result, _b, finished, finishError, batchError_1, _c, finished, finishError, error_2;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (running)
                            return [2 /*return*/];
                        running = true;
                        stopRequested = false;
                        $('edu-ai-factory-start').disabled = true;
                        $('edu-ai-factory-pause').disabled = false;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 15, 16, 18]);
                        _d.label = 2;
                    case 2:
                        if (!!stopRequested) return [3 /*break*/, 14];
                        return [4 /*yield*/, window.FX.client.rpc('edu_admin_claim_question_factory_job')];
                    case 3:
                        _a = _d.sent(), job = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!job) {
                            feedback('No queued generation batches remain. Any paused topic jobs can be resumed from the progress table.', true);
                            return [3 /*break*/, 14];
                        }
                        currentJobId = job.id;
                        remaining = Math.max(0, Number(job.target_question_count) - Number(job.starting_question_count) - Number(job.accepted_count));
                        if (!!remaining) return [3 /*break*/, 5];
                        return [4 /*yield*/, window.FX.client.rpc('edu_admin_finish_question_factory_batch', { p_job_id: job.id, p_generated: 0, p_accepted: 0, p_duplicates: 0, p_invalid: 0, p_error: '' })];
                    case 4:
                        _d.sent();
                        currentJobId = null;
                        return [3 /*break*/, 2];
                    case 5:
                        count = Math.min(Number(job.batch_size) || 25, remaining);
                        feedback("Generating ".concat(count, " ").concat(job.subject_code, " questions for ").concat(job.topic_code, ". This batch is being checked and saved as unpublished drafts\u2026"));
                        _d.label = 6;
                    case 6:
                        _d.trys.push([6, 10, , 13]);
                        return [4 /*yield*/, invokeBatch(job, count)];
                    case 7:
                        result = _d.sent();
                        return [4 /*yield*/, window.FX.client.rpc('edu_admin_finish_question_factory_batch', { p_job_id: job.id, p_generated: Number(result.generated || 0), p_accepted: Number(result.accepted || 0), p_duplicates: Number(result.duplicate_count || 0), p_invalid: Number(result.invalid_count || 0), p_error: '' })];
                    case 8:
                        _b = _d.sent(), finished = _b.data, finishError = _b.error;
                        if (finishError)
                            throw finishError;
                        feedback("".concat(Number(result.accepted || 0), " question(s) saved in batch ").concat(String(result.batch_id || '').slice(0, 8), ". Topic progress: ").concat(Number((finished === null || finished === void 0 ? void 0 : finished.progress_percent) || 0).toFixed(2), "%. Status: ").concat(String((finished === null || finished === void 0 ? void 0 : finished.status) || 'queued').toUpperCase(), "."), true);
                        return [4 /*yield*/, refreshOverview()];
                    case 9:
                        _d.sent();
                        if (['completed', 'paused', 'failed'].includes(finished === null || finished === void 0 ? void 0 : finished.status)) {
                            currentJobId = null;
                            if (finished.status === 'paused')
                                feedback('Generation paused by a provider quota, error or repeated empty batches. Review the provider settings and resume when ready.', false);
                            if (stopRequested)
                                return [3 /*break*/, 14];
                        }
                        return [3 /*break*/, 13];
                    case 10:
                        batchError_1 = _d.sent();
                        return [4 /*yield*/, window.FX.client.rpc('edu_admin_finish_question_factory_batch', { p_job_id: job.id, p_generated: 0, p_accepted: 0, p_duplicates: 0, p_invalid: 0, p_error: batchError_1.message || 'Generation batch failed' })];
                    case 11:
                        _c = _d.sent(), finished = _c.data, finishError = _c.error;
                        currentJobId = null;
                        return [4 /*yield*/, refreshOverview()];
                    case 12:
                        _d.sent();
                        if (finishError)
                            throw new Error("".concat(batchError_1.message, ". Queue status could not be updated: ").concat(finishError.message));
                        feedback("Batch failed: ".concat(batchError_1.message, ". ").concat((finished === null || finished === void 0 ? void 0 : finished.status) === 'paused' ? 'The job is paused and can be resumed after the problem is fixed.' : 'The queue will retry using another batch.'), false);
                        if ((finished === null || finished === void 0 ? void 0 : finished.status) === 'paused')
                            return [3 /*break*/, 14];
                        return [3 /*break*/, 13];
                    case 13:
                        if (stopRequested)
                            return [3 /*break*/, 14];
                        return [3 /*break*/, 2];
                    case 14: return [3 /*break*/, 18];
                    case 15:
                        error_2 = _d.sent();
                        feedback("Question factory stopped: ".concat(error_2.message), false);
                        return [3 /*break*/, 18];
                    case 16:
                        running = false;
                        currentJobId = null;
                        $('edu-ai-factory-start').disabled = false;
                        $('edu-ai-factory-pause').disabled = true;
                        return [4 /*yield*/, refreshOverview()];
                    case 17:
                        _d.sent();
                        return [7 /*endfinally*/];
                    case 18: return [2 /*return*/];
                }
            });
        });
    }
    function queueAndRun() {
        return __awaiter(this, void 0, void 0, function () {
            var args, _a, data, error, error_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 6, , 7]);
                        if (running)
                            return [2 /*return*/];
                        args = selectedPayload();
                        $('edu-ai-factory-start').disabled = true;
                        feedback('Saving topic target and creating a persistent generation job…');
                        return [4 /*yield*/, window.FX.client.rpc('edu_admin_queue_question_factory_job', args)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(Number(data === null || data === void 0 ? void 0 : data.remaining_count) === 0)) return [3 /*break*/, 3];
                        feedback(data.message || 'This topic has already reached the target.', true);
                        return [4 /*yield*/, refreshOverview()];
                    case 2:
                        _b.sent();
                        $('edu-ai-factory-start').disabled = false;
                        return [2 /*return*/];
                    case 3:
                        feedback(data.message || 'Question factory job queued.', true);
                        return [4 /*yield*/, refreshOverview()];
                    case 4:
                        _b.sent();
                        $('edu-ai-factory-start').disabled = false;
                        return [4 /*yield*/, runWorker()];
                    case 5:
                        _b.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_3 = _b.sent();
                        feedback(error_3.message || 'Could not queue the topic job.', false);
                        $('edu-ai-factory-start').disabled = false;
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function resumeJob(id) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, window.FX.client.rpc('edu_admin_resume_question_factory_job', { p_job_id: id })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        feedback('Topic job resumed. The worker will continue from the saved accepted-question count.', true);
                        return [4 /*yield*/, refreshOverview()];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, runWorker()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_4 = _a.sent();
                        feedback(error_4.message, false);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function bind() {
        var _this = this;
        var _a, _b, _c, _d;
        (_a = $('edu-ai-factory-start')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', queueAndRun);
        (_b = $('edu-ai-factory-pause')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    stopRequested = true;
                    if (!currentJobId) return [3 /*break*/, 2];
                    return [4 /*yield*/, window.FX.client.rpc('edu_admin_pause_question_factory_job', { p_job_id: currentJobId })];
                case 1:
                    error = (_a.sent()).error;
                    if (error)
                        feedback("Pause request: ".concat(error.message));
                    else
                        feedback('Pause requested. The current in-flight batch may finish; no additional batch will be started.', true);
                    return [3 /*break*/, 3];
                case 2:
                    feedback('Pause requested.');
                    _a.label = 3;
                case 3: return [2 /*return*/];
            }
        }); }); });
        (_c = $('edu-ai-factory-refresh')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', refreshOverview);
        (_d = $('edu-ai-factory-table')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function (event) { var button = event.target.closest('[data-factory-resume]'); if (button)
            resumeJob(button.dataset.factoryResume); });
        window.addEventListener('eduAiBatchCreated', refreshOverview);
    }
    var tries = 0;
    function start() {
        return __awaiter(this, void 0, void 0, function () { var access, error_5; var _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    if (started)
                        return [2 /*return*/];
                    if (!((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client)) {
                        if (++tries < 50)
                            setTimeout(start, 150);
                        return [2 /*return*/];
                    }
                    started = true;
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 5, , 6]);
                    return [4 /*yield*/, window.FX.loadUser()];
                case 2:
                    _b.sent();
                    return [4 /*yield*/, window.FX.admin('verify_access')];
                case 3:
                    access = _b.sent();
                    if (!(access === null || access === void 0 ? void 0 : access.ok) || !access.staff_session_valid || !['admin', 'owner'].includes(access.role))
                        throw new Error('An active administrator or owner session is required.');
                    bind();
                    return [4 /*yield*/, refreshOverview()];
                case 4:
                    _b.sent();
                    return [3 /*break*/, 6];
                case 5:
                    error_5 = _b.sent();
                    feedback(error_5.message, false);
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        }); });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
})();
