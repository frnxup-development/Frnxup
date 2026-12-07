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
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? window.FX.esc(value !== null && value !== void 0 ? value : '') : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var providers = [];
    var configs = [];
    var busy = false;
    var publishBusy = false;
    var selectedAiQuestionIds = new Set();
    function setFeedback(id, message, good) {
        if (good === void 0) { good = false; }
        var el = $(id);
        if (el) {
            el.textContent = message || '';
            el.style.color = good ? '#CAAEDE' : '#ffb8b8';
        }
        if (id === 'edu-ai-publish-feedback') {
            var topStatus = $('edu-ai-workflow-status');
            if (topStatus) {
                topStatus.textContent = message || '';
                topStatus.style.color = good ? '#D0B7E1' : '#ffc1a8';
            }
        }
    }
    function setButtonBusy(id, state, label) {
        var el = $(id);
        if (!el)
            return;
        if (state) {
            el.dataset.previousText = el.textContent;
            el.textContent = label || 'Working…';
            el.disabled = true;
        }
        else {
            el.textContent = el.dataset.previousText || el.textContent;
            el.disabled = false;
            delete el.dataset.previousText;
        }
    }
    function selectedProvider() { return providers.find(function (p) { var _a; return p.code === ((_a = $('edu-ai-provider-select')) === null || _a === void 0 ? void 0 : _a.value); }) || null; }
    function savedConfig(code) { return configs.find(function (c) { return c.provider_code === code; }) || null; }
    function invoke(payload) {
        return __awaiter(this, void 0, void 0, function () {
            var staffToken, _a, data, error, message, detail, _1;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            throw new Error('Frnxup database client is not ready. Refresh the admin page and sign in again.');
                        staffToken = null;
                        try {
                            staffToken = sessionStorage.getItem('frnxup_admin_staff_session');
                        }
                        catch (_) { }
                        return [4 /*yield*/, FX.client.functions.invoke('edu-afrika-generate-questions', { body: __assign(__assign({}, payload), { staff_session_token: staffToken }) })];
                    case 1:
                        _a = _e.sent(), data = _a.data, error = _a.error;
                        if (!error) return [3 /*break*/, 6];
                        message = error.message || 'The AI service request failed.';
                        _e.label = 2;
                    case 2:
                        _e.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, ((_d = (_c = error.context) === null || _c === void 0 ? void 0 : _c.json) === null || _d === void 0 ? void 0 : _d.call(_c))];
                    case 3:
                        detail = _e.sent();
                        if (detail === null || detail === void 0 ? void 0 : detail.error)
                            message = detail.error;
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _e.sent();
                        return [3 /*break*/, 5];
                    case 5: throw new Error(message);
                    case 6:
                        if (data === null || data === void 0 ? void 0 : data.error)
                            throw new Error(data.error);
                        return [2 /*return*/, data];
                }
            });
        });
    }
    function renderProviderDirectory() {
        var host = $('edu-ai-provider-directory');
        if (!host)
            return;
        if (!providers.length) {
            host.innerHTML = '<p class="edu-admin-empty">Provider directory is unavailable. Check the Edge Function deployment.</p>';
            return;
        }
        host.innerHTML = providers.map(function (p) {
            var config = p.config || savedConfig(p.code);
            var tag = p.accessLabel || 'Check provider pricing / account eligibility';
            return "<article class=\"edu-ai-provider-card\"><header><b>".concat(esc(p.name), "</b><span class=\"edu-ai-provider-tag\">").concat(tag, "</span></header><p>").concat(esc(p.freeAccess || 'Check provider pricing and eligibility.'), "</p><div><a href=\"").concat(esc(p.keyUrl), "\" target=\"_blank\" rel=\"noopener noreferrer\">API key / console \u2197</a><a href=\"").concat(esc(p.website), "\" target=\"_blank\" rel=\"noopener noreferrer\">Website \u2197</a><a href=\"").concat(esc(p.docsUrl), "\" target=\"_blank\" rel=\"noopener noreferrer\">Docs \u2197</a></div><small class=\"").concat((config === null || config === void 0 ? void 0 : config.is_enabled) ? 'is-configured' : '', "\">").concat(config ? (config.is_enabled ? "Configured \u00B7 key ending ".concat(esc(config.key_last_four || '••••')) : 'Saved but disabled') : 'Not configured', "</small><button type=\"button\" data-ai-provider-pick=\"").concat(esc(p.code), "\">").concat(config ? 'Manage provider' : 'Configure provider', "</button></article>");
        }).join('');
    }
    function showSelectedProvider() {
        var _a, _b, _c, _d;
        var p = selectedProvider();
        if (!p)
            return;
        var config = p.config || savedConfig(p.code);
        $('edu-ai-provider-model').value = (config === null || config === void 0 ? void 0 : config.model) || p.model || '';
        $('edu-ai-provider-base-url').value = (config === null || config === void 0 ? void 0 : config.api_base_url) || p.baseUrl || '';
        $('edu-ai-provider-key').value = '';
        $('edu-ai-provider-enabled').checked = config ? !!config.is_enabled : true;
        $('edu-ai-input-rate').value = (_a = config === null || config === void 0 ? void 0 : config.input_cost_per_million) !== null && _a !== void 0 ? _a : '';
        $('edu-ai-output-rate').value = (_b = config === null || config === void 0 ? void 0 : config.output_cost_per_million) !== null && _b !== void 0 ? _b : '';
        $('edu-ai-daily-batch-limit').value = (_c = config === null || config === void 0 ? void 0 : config.daily_batch_limit) !== null && _c !== void 0 ? _c : '';
        $('edu-ai-daily-question-limit').value = (_d = config === null || config === void 0 ? void 0 : config.daily_question_limit) !== null && _d !== void 0 ? _d : '';
        $('edu-ai-cloudflare-account').value = (config === null || config === void 0 ? void 0 : config.account_id) || '';
        $('edu-ai-cloudflare-account-wrap').hidden = p.code !== 'cloudflare';
        $('edu-ai-provider-free-note').textContent = (p.freeAccess || 'Review the provider pricing and account conditions before generating.') + (p.code === 'alibaba' ? ' IMPORTANT: replace YOUR_WORKSPACE_ID in the base URL with your Model Studio workspace ID and use the matching region.' : '');
        var keyLink = $('edu-ai-provider-key-link');
        keyLink.href = p.keyUrl;
        keyLink.hidden = !p.keyUrl;
        var docsLink = $('edu-ai-provider-docs-link');
        docsLink.href = p.docsUrl;
        docsLink.hidden = !p.docsUrl;
        $('edu-ai-provider-config-status').textContent = config ? "".concat(config.is_enabled ? 'Enabled' : 'Disabled', " \u00B7 key ending ").concat(config.key_last_four || '••••', " \u00B7 test: ").concat(config.last_test_status || 'not tested').concat(config.last_test_message ? ' · ' + config.last_test_message : '') : 'API key not configured yet.';
        setFeedback('edu-ai-provider-feedback', '');
    }
    function loadProviders() {
        return __awaiter(this, void 0, void 0, function () {
            var select, data, preferred, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        select = $('edu-ai-provider-select');
                        if (!select)
                            return [2 /*return*/];
                        select.innerHTML = '<option value="">Loading providers…</option>';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, invoke({ action: 'list' })];
                    case 2:
                        data = _a.sent();
                        providers = Array.isArray(data.providers) ? data.providers : [];
                        configs = providers.map(function (p) { return p.config; }).filter(Boolean);
                        select.innerHTML = '<option value="">Choose an AI provider</option>' + providers.map(function (p) { return "<option value=\"".concat(esc(p.code), "\">").concat(esc(p.name)).concat(p.config ? (p.config.is_enabled ? ' · configured' : ' · disabled') : ' · not configured', "</option>"); }).join('');
                        if (providers.length) {
                            preferred = providers.find(function (p) { var _a; return (_a = p.config) === null || _a === void 0 ? void 0 : _a.is_enabled; }) || providers[0];
                            select.value = preferred.code;
                            showSelectedProvider();
                        }
                        renderProviderDirectory();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        select.innerHTML = '<option value="">Provider list could not be loaded</option>';
                        $('edu-ai-provider-directory').innerHTML = "<p class=\"edu-admin-empty\">".concat(esc(error_1.message), ". Deploy the updated <code>edu-afrika-generate-questions</code> Edge Function and apply the AI Production Centre migration.</p>");
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function saveProvider() {
        return __awaiter(this, void 0, void 0, function () {
            var p, result, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (busy)
                            return [2 /*return*/];
                        p = selectedProvider();
                        if (!p) {
                            setFeedback('edu-ai-provider-feedback', 'Choose a provider.');
                            return [2 /*return*/];
                        }
                        busy = true;
                        setButtonBusy('edu-ai-provider-save', true, 'Encrypting and saving…');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, invoke({
                                action: 'save_provider', provider_code: p.code,
                                model: $('edu-ai-provider-model').value.trim(),
                                api_base_url: $('edu-ai-provider-base-url').value.trim(),
                                api_key: $('edu-ai-provider-key').value.trim(),
                                account_id: $('edu-ai-cloudflare-account').value.trim(),
                                input_cost_per_million: $('edu-ai-input-rate').value === '' ? null : Number($('edu-ai-input-rate').value),
                                output_cost_per_million: $('edu-ai-output-rate').value === '' ? null : Number($('edu-ai-output-rate').value),
                                daily_batch_limit: $('edu-ai-daily-batch-limit').value === '' ? null : Number($('edu-ai-daily-batch-limit').value),
                                daily_question_limit: $('edu-ai-daily-question-limit').value === '' ? null : Number($('edu-ai-daily-question-limit').value),
                                is_enabled: $('edu-ai-provider-enabled').checked,
                            })];
                    case 2:
                        result = _a.sent();
                        $('edu-ai-provider-key').value = '';
                        setFeedback('edu-ai-provider-feedback', result.message || 'Provider configuration saved securely.', true);
                        return [4 /*yield*/, loadProviders()];
                    case 3:
                        _a.sent();
                        $('edu-ai-provider-select').value = p.code;
                        showSelectedProvider();
                        return [3 /*break*/, 6];
                    case 4:
                        error_2 = _a.sent();
                        setFeedback('edu-ai-provider-feedback', error_2.message);
                        return [3 /*break*/, 6];
                    case 5:
                        busy = false;
                        setButtonBusy('edu-ai-provider-save', false);
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function testProvider() {
        return __awaiter(this, void 0, void 0, function () {
            var p, result, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (busy)
                            return [2 /*return*/];
                        p = selectedProvider();
                        if (!p) {
                            setFeedback('edu-ai-provider-feedback', 'Choose a provider.');
                            return [2 /*return*/];
                        }
                        busy = true;
                        setButtonBusy('edu-ai-provider-test', true, 'Testing API connection…');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 6, 7]);
                        return [4 /*yield*/, invoke({ action: 'test_provider', provider_code: p.code })];
                    case 2:
                        result = _a.sent();
                        setFeedback('edu-ai-provider-feedback', result.message || 'Provider connection succeeded.', true);
                        return [4 /*yield*/, loadProviders()];
                    case 3:
                        _a.sent();
                        $('edu-ai-provider-select').value = p.code;
                        showSelectedProvider();
                        return [3 /*break*/, 7];
                    case 4:
                        error_3 = _a.sent();
                        setFeedback('edu-ai-provider-feedback', error_3.message);
                        return [4 /*yield*/, loadProviders()];
                    case 5:
                        _a.sent();
                        $('edu-ai-provider-select').value = p.code;
                        showSelectedProvider();
                        return [3 /*break*/, 7];
                    case 6:
                        busy = false;
                        setButtonBusy('edu-ai-provider-test', false);
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function optionText(question) {
        if (!Array.isArray(question.options) || !question.options.length)
            return 'Fill in the gap';
        return question.options.map(function (o) { return "".concat(o.key || '', ". ").concat(o.text || ''); }).join(' · ');
    }
    function applyReviewFilters() {
        var _a, _b;
        var host = $('edu-ai-review-queue');
        if (!host)
            return;
        var needle = (((_a = $('edu-ai-review-search')) === null || _a === void 0 ? void 0 : _a.value) || '').trim().toLowerCase();
        var status = ((_b = $('edu-ai-review-filter')) === null || _b === void 0 ? void 0 : _b.value) || 'all';
        var items = __spreadArray([], __read(host.querySelectorAll('.edu-ai-review-item')), false);
        var visible = 0;
        items.forEach(function (item) {
            var statusMatch = status === 'all' || item.dataset.reviewStatus === status;
            var searchMatch = !needle || (item.dataset.search || '').includes(needle);
            var show = statusMatch && searchMatch;
            item.hidden = !show;
            if (show)
                visible++;
        });
        var note = $('edu-ai-review-visible');
        if (note)
            note.textContent = "".concat(visible.toLocaleString(), " of ").concat(items.length.toLocaleString(), " draft(s) shown");
        updateBulkPublishButton();
    }
    function updateBulkPublishButton() {
        var _a;
        var button = $('edu-ai-publish-approved');
        if (!button)
            return;
        var items = __spreadArray([], __read(document.querySelectorAll('#edu-ai-review-queue .edu-ai-review-item')), false);
        var selectedItems = items.filter(function (item) {
            var box = $('[data-ai-select-id]', item);
            return box && selectedAiQuestionIds.has(box.dataset.aiSelectId);
        });
        var approvedCount = items.filter(function (item) { return item.dataset.canPublish === 'true'; }).length;
        var directReleaseEnabled = !!((_a = $('edu-ai-skip-review')) === null || _a === void 0 ? void 0 : _a.checked);
        var selectedEligible = selectedItems.filter(function (item) { return directReleaseEnabled || item.dataset.canPublish === 'true'; }).length;
        var count = selectedItems.length ? selectedEligible : approvedCount;
        button.disabled = publishBusy || count === 0;
        button.textContent = publishBusy ? 'Publishing…' : selectedItems.length
            ? "PUBLISH SELECTED TO STUDENTS".concat(count ? " (".concat(count.toLocaleString(), ")") : '')
            : "PUBLISH APPROVED TO STUDENTS".concat(count ? " (".concat(count.toLocaleString(), ")") : '');
        button.title = selectedItems.length
            ? 'Publishes the selected approved questions, or directly releases selected drafts when the administrator override is enabled.'
            : 'Publishes all approved unpublished AI questions across the complete question bank. Select draft/review items to use direct release.';
        var status = $('edu-ai-workflow-status');
        if (status && !status.textContent)
            status.textContent = "".concat(items.length.toLocaleString(), " unpublished AI draft(s) available");
    }
    function fetchAllUnpublishedAIDrafts() {
        return __awaiter(this, void 0, void 0, function () {
            var all, pageSize, offset, _a, data, error, page;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        all = [];
                        pageSize = 250;
                        offset = 0;
                        _b.label = 1;
                    case 1: return [4 /*yield*/, FX.client.from('edu_questions')
                            .select('id,subject_code,exam_codes,topic_code,review_status,is_active,ai_syllabus_mapping_id,ai_reviewed_by')
                            .eq('source_type', 'ai_draft').eq('is_active', false)
                            .in('review_status', ['draft', 'review', 'approved'])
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
    function publishApprovedDraftsToStudents() {
        return __awaiter(this, void 0, void 0, function () {
            var button, feedbackId, published, allDrafts, selected, chosen, directReleaseEnabled, directRelease, approvalEligible, eligible, skipped, examSummary, warning, confirmed, batchSize, allowedStatuses, offset, batch, _a, data, error, error_4, _2;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        button = $('edu-ai-publish-approved');
                        feedbackId = 'edu-ai-publish-feedback';
                        if (publishBusy || !button)
                            return [2 /*return*/];
                        publishBusy = true;
                        updateBulkPublishButton();
                        setFeedback(feedbackId, 'Collecting unpublished AI questions across the complete question bank…');
                        published = 0;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 8, 9, 14]);
                        return [4 /*yield*/, fetchAllUnpublishedAIDrafts()];
                    case 2:
                        allDrafts = _d.sent();
                        selected = __spreadArray([], __read(selectedAiQuestionIds), false);
                        chosen = selected.length
                            ? allDrafts.filter(function (q) { return selectedAiQuestionIds.has(q.id); })
                            : allDrafts.filter(function (q) { return q.review_status === 'approved' && !!q.ai_reviewed_by; });
                        directReleaseEnabled = !!((_b = $('edu-ai-skip-review')) === null || _b === void 0 ? void 0 : _b.checked);
                        directRelease = selected.length > 0 && directReleaseEnabled &&
                            chosen.some(function (q) { return q.review_status !== 'approved' || !q.ai_reviewed_by; });
                        if (!chosen.length) {
                            setFeedback(feedbackId, selected.length
                                ? 'The selected questions are no longer unpublished. Refresh the queue and select them again.'
                                : 'No approved unpublished AI questions are waiting to be published. Select draft/review questions to use the enabled direct-release option.', false);
                            return [2 /*return*/];
                        }
                        approvalEligible = directRelease
                            ? chosen
                            : chosen.filter(function (q) { return q.review_status === 'approved' && !!q.ai_reviewed_by; });
                        eligible = approvalEligible.filter(function (q) { return !!q.subject_code && Array.isArray(q.exam_codes) && q.exam_codes.length > 0; });
                        skipped = chosen.length - eligible.length;
                        if (!eligible.length) {
                            setFeedback(feedbackId, "".concat(chosen.length.toLocaleString(), " selected question(s) cannot be published because their subject or examination destination is missing. Syllabus verification is not required."), false);
                            return [2 /*return*/];
                        }
                        examSummary = __spreadArray([], __read(new Set(eligible.flatMap(function (q) { return q.exam_codes || []; }))), false).sort().join(', ');
                        warning = directRelease
                            ? '\n\nDIRECT RELEASE IS ENABLED. Manual approval is being bypassed for the selected draft/review questions; this action is recorded. Syllabus verification is not required. Structural question checks still apply.'
                            : '\n\nOnly questions with a recorded approval will be published. Syllabus verification is not required.';
                        confirmed = window.confirm("Publish ".concat(eligible.length.toLocaleString(), " AI question(s) to the EDU-AFRIKA student page?\n\n") +
                            "".concat(skipped.toLocaleString(), " selected question(s) will be skipped.").concat(warning, "\n\n") +
                            "Examination destinations: ".concat(examSummary || 'As tagged on each question', ".\n\n") +
                            "Students can use the questions after refreshing EDU-AFRIKA. This does not start an examination.");
                        if (!confirmed) {
                            setFeedback(feedbackId, 'Publication cancelled. No questions were changed.', false);
                            return [2 /*return*/];
                        }
                        batchSize = 100;
                        allowedStatuses = directRelease ? ['draft', 'review', 'approved'] : ['approved'];
                        offset = 0;
                        _d.label = 3;
                    case 3:
                        if (!(offset < eligible.length)) return [3 /*break*/, 6];
                        batch = eligible.slice(offset, offset + batchSize).map(function (q) { return q.id; });
                        return [4 /*yield*/, FX.client.from('edu_questions').update({
                                review_status: 'published', is_active: true,
                                publication_override: directRelease,
                                publication_override_by: directRelease ? (((_c = FX.user) === null || _c === void 0 ? void 0 : _c.id) || null) : null,
                                publication_override_at: directRelease ? new Date().toISOString() : null,
                                updated_at: new Date().toISOString()
                            }).in('id', batch).eq('source_type', 'ai_draft').eq('is_active', false).in('review_status', allowedStatuses).select('id')];
                    case 4:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        published += (data || []).length;
                        setFeedback(feedbackId, "Publishing questions\u2026 ".concat(published.toLocaleString(), " of ").concat(eligible.length.toLocaleString(), "."), true);
                        _d.label = 5;
                    case 5:
                        offset += batchSize;
                        return [3 /*break*/, 3];
                    case 6:
                        eligible.forEach(function (q) { return selectedAiQuestionIds.delete(q.id); });
                        return [4 /*yield*/, Promise.all([loadReviewQueue(), loadHistory()])];
                    case 7:
                        _d.sent();
                        if (typeof window.refreshEduAfrikaAdmin === 'function')
                            window.refreshEduAfrikaAdmin().catch(function () { });
                        setFeedback(feedbackId, "Success: ".concat(published.toLocaleString(), " question(s) are now active in the student question bank. ").concat(skipped.toLocaleString(), " question(s) were skipped."), true);
                        return [3 /*break*/, 14];
                    case 8:
                        error_4 = _d.sent();
                        setFeedback(feedbackId, "".concat(published.toLocaleString(), " question(s) were published before an error occurred: ").concat(error_4.message || 'Unable to complete publication', ". Refresh the queue and retry the remaining drafts."), false);
                        return [3 /*break*/, 14];
                    case 9:
                        publishBusy = false;
                        _d.label = 10;
                    case 10:
                        _d.trys.push([10, 12, , 13]);
                        return [4 /*yield*/, loadReviewQueue()];
                    case 11:
                        _d.sent();
                        return [3 /*break*/, 13];
                    case 12:
                        _2 = _d.sent();
                        updateBulkPublishButton();
                        return [3 /*break*/, 13];
                    case 13: return [7 /*endfinally*/];
                    case 14: return [2 /*return*/];
                }
            });
        });
    }
    function renderReviewQueue(rows) {
        var _a;
        var host = $('edu-ai-review-queue');
        if (!host)
            return;
        var reviewCount = rows.filter(function (q) { return q.review_status === 'review'; }).length;
        var approvedCount = rows.filter(function (q) { return q.review_status === 'approved'; }).length;
        var countBadge = $('edu-ai-review-count');
        if (countBadge)
            countBadge.textContent = "".concat(rows.length.toLocaleString(), " DRAFTS \u00B7 ").concat(reviewCount.toLocaleString(), " TO REVIEW \u00B7 ").concat(approvedCount.toLocaleString(), " APPROVED");
        if (!rows.length) {
            host.innerHTML = '<p class="edu-admin-empty">No unpublished AI drafts are waiting for review or publication.</p>';
            var note = $('edu-ai-review-visible');
            if (note)
                note.textContent = '0 drafts';
            updateBulkPublishButton();
            return;
        }
        var directReleaseEnabled = !!((_a = $('edu-ai-skip-review')) === null || _a === void 0 ? void 0 : _a.checked);
        host.innerHTML = rows.map(function (q) {
            var flags = Array.isArray(q.ai_quality_flags) ? q.ai_quality_flags : [];
            var options = optionText(q);
            var syllabusStatus = String(q.current_syllabus_verification_status || q.ai_syllabus_verification_status || 'not required').replace(/_/g, ' ').toUpperCase();
            var canPublish = q.review_status === 'approved' && !!q.ai_reviewed_by;
            var sourceCandidate = q.current_syllabus_source_url || q.ai_syllabus_source_url || '';
            var safeSyllabusUrl = /^https?:\/\//i.test(String(sourceCandidate)) ? String(sourceCandidate) : '';
            var syllabusSource = safeSyllabusUrl ? "<a href=\"".concat(esc(safeSyllabusUrl), "\" target=\"_blank\" rel=\"noopener noreferrer\">Optional syllabus reference \u2197</a>") : '<span>Syllabus verification is not required for publication</span>';
            var exams = (q.exam_codes || []).join(', ');
            var searchable = [q.question_text, q.subject_code, exams, q.topic_code, q.correct_answer, q.ai_provider_code].join(' ').toLowerCase();
            var quickAction = q.review_status === 'draft'
                ? "<button type=\"button\" class=\"edu-ai-quick-action\" data-ai-review-action=\"review\" data-id=\"".concat(esc(q.id), "\">Send to review</button>")
                : q.review_status === 'review'
                    ? "<button type=\"button\" class=\"edu-ai-quick-action\" data-ai-review-action=\"approve\" data-id=\"".concat(esc(q.id), "\">Approve question</button>")
                    : canPublish
                        ? "<button type=\"button\" class=\"edu-ai-quick-action is-publish\" data-ai-review-action=\"publish\" data-id=\"".concat(esc(q.id), "\">Publish to students</button>")
                        : "<button type=\"button\" class=\"edu-ai-quick-action\" data-ai-review-action=\"approve\" data-id=\"".concat(esc(q.id), "\">Record approval</button>");
            var directAction = directReleaseEnabled && !canPublish
                ? "<button type=\"button\" class=\"edu-ai-direct-action\" data-ai-review-action=\"direct_publish\" data-id=\"".concat(esc(q.id), "\">Direct release to students</button>") : '';
            var actions = "<button type=\"button\" data-ai-review-action=\"edit\" data-id=\"".concat(esc(q.id), "\">Edit</button><button type=\"button\" data-ai-review-action=\"draft\" data-id=\"").concat(esc(q.id), "\">Save as draft</button><button type=\"button\" data-ai-review-action=\"review\" data-id=\"").concat(esc(q.id), "\">Send to review</button>").concat(!canPublish ? "<button type=\"button\" data-ai-review-action=\"approve\" data-id=\"".concat(esc(q.id), "\">Approve</button>") : '').concat(canPublish ? "<button type=\"button\" class=\"edu-publish-row\" data-ai-review-action=\"publish\" data-id=\"".concat(esc(q.id), "\">Publish to students</button>") : '').concat(directAction, "<button type=\"button\" class=\"is-danger\" data-ai-review-action=\"reject\" data-id=\"").concat(esc(q.id), "\">Reject</button>");
            var statusLabel = String(q.review_status || 'draft').toUpperCase();
            return "<div class=\"edu-ai-review-item\" data-can-publish=\"".concat(canPublish ? 'true' : 'false', "\" data-review-status=\"").concat(esc(q.review_status || 'draft'), "\" data-search=\"").concat(esc(searchable), "\"><label class=\"edu-ai-review-select\"><input type=\"checkbox\" class=\"edu-ai-review-select-box\" data-ai-select-id=\"").concat(esc(q.id), "\" ").concat(selectedAiQuestionIds.has(q.id) ? 'checked' : '', "><span>Select</span></label><details class=\"edu-ai-review-card\"><summary class=\"edu-ai-review-summary\"><span class=\"edu-ai-review-summary-main\"><span class=\"edu-ai-review-summary-meta\"><span class=\"edu-admin-status ").concat(q.review_status === 'approved' ? '' : 'is-off', "\">").concat(esc(statusLabel), "</span><b>").concat(esc(q.subject_code), " \u00B7 ").concat(esc(exams), "</b><small>").concat(esc(q.topic_code || 'No topic'), " \u00B7 ").concat(esc(q.difficulty || '—'), "</small></span><strong>").concat(esc(q.question_text), "</strong></span><span class=\"edu-ai-review-summary-actions\">").concat(quickAction, "</span><small class=\"edu-ai-review-summary-date\">").concat(esc(q.ai_provider_code || 'AI'), " \u00B7 ").concat(esc(q.created_at || ''), "</small></summary><div class=\"edu-ai-review-content\"><p>").concat(esc(options), "</p><div class=\"edu-ai-review-answer\"><b>Proposed answer: ").concat(esc(q.correct_answer), "</b><span>Explanation: ").concat(esc(q.explanation || 'No explanation supplied'), "</span><small>Topic: ").concat(esc(q.topic_code || '—'), " \u00B7 Difficulty: ").concat(esc(q.difficulty || '—'), " \u00B7 Marks: ").concat(Number(q.marks || 0), "</small></div><div class=\"edu-ai-syllabus-verification\"><b>Syllabus metadata: ").concat(esc(syllabusStatus), " \u00B7 informational only</b>").concat(syllabusSource, "</div><div class=\"edu-ai-quality-flags\"><b>Quality-control flags</b>").concat(flags.length ? flags.map(function (flag) { return "<span>".concat(esc(flag), "</span>"); }).join('') : '<span>No automated quality flags recorded. Academic approval is recommended before normal publication.</span>', "</div><footer class=\"edu-row-actions\">").concat(actions, "</footer></div></details></div>");
        }).join('');
        applyReviewFilters();
        updateBulkPublishButton();
    }
    function loadReviewQueue() {
        return __awaiter(this, void 0, void 0, function () {
            var host, rows, pageSize, offset, _a, data, error, page, liveIds;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('edu-ai-review-queue');
                        if (!host)
                            return [2 /*return*/];
                        host.innerHTML = '<p class="edu-admin-empty">Loading AI question review queue…</p>';
                        rows = [];
                        pageSize = 200;
                        offset = 0;
                        _b.label = 1;
                    case 1: return [4 /*yield*/, FX.client.from('edu_questions')
                            .select('id,question_text,subject_code,exam_codes,question_type,options,correct_answer,explanation,marks,difficulty,topic_code,review_status,is_active,ai_reviewed_by,ai_quality_flags,ai_provider_code,ai_model,ai_syllabus_verification_status,ai_syllabus_source_url,created_at')
                            .eq('source_type', 'ai_draft').eq('is_active', false).in('review_status', ['draft', 'review', 'approved'])
                            .order('created_at', { ascending: false }).range(offset, offset + pageSize - 1)];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        page = data || [];
                        rows.push.apply(rows, __spreadArray([], __read(page), false));
                        if (page.length < pageSize)
                            return [3 /*break*/, 4];
                        _b.label = 3;
                    case 3:
                        offset += pageSize;
                        return [3 /*break*/, 1];
                    case 4:
                        liveIds = new Set(rows.map(function (q) { return q.id; }));
                        __spreadArray([], __read(selectedAiQuestionIds), false).forEach(function (id) { if (!liveIds.has(id))
                            selectedAiQuestionIds.delete(id); });
                        renderReviewQueue(rows.map(function (q) { return (__assign(__assign({}, q), { current_syllabus_verification_status: q.ai_syllabus_verification_status || 'not required', current_syllabus_source_url: q.ai_syllabus_source_url || '' })); }));
                        return [2 /*return*/];
                }
            });
        });
    }
    function editInQuestionBank(id, text, status) {
        var source = $('edu-bank-source');
        var statusFilter = $('edu-bank-status');
        var search = $('edu-bank-search');
        if (source)
            source.value = 'ai_draft';
        if (statusFilter)
            statusFilter.value = status || 'review';
        if (search)
            search.value = '';
        ['edu-bank-subject', 'edu-bank-exam', 'edu-bank-type'].forEach(function (filterId) { var node = $(filterId); if (node)
            node.value = ''; });
        var searchButton = $('edu-bank-search-button');
        if (searchButton)
            searchButton.click();
        var editor = $('edu-question-form');
        setTimeout(function () {
            var rowButton = document.querySelector("[data-edu-action=\"edit\"][data-id=\"".concat(CSS.escape(id), "\"]"));
            if (rowButton)
                rowButton.click();
            else if (editor)
                editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 450);
    }
    function reviewAction(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, action, id, _a, question, loadError, actorId, reviewedAt, patch, error, error_5;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        button = event.target.closest('[data-ai-review-action]');
                        if (!button)
                            return [2 /*return*/];
                        event.preventDefault();
                        event.stopPropagation();
                        action = button.dataset.aiReviewAction;
                        id = button.dataset.id;
                        return [4 /*yield*/, FX.client.from('edu_questions').select('id,question_text,subject_code,exam_codes,topic_code,review_status,ai_syllabus_mapping_id,ai_reviewed_by').eq('id', id).single()];
                    case 1:
                        _a = _e.sent(), question = _a.data, loadError = _a.error;
                        if (loadError) {
                            window.alert(loadError.message);
                            return [2 /*return*/];
                        }
                        if (action === 'edit') {
                            editInQuestionBank(id, question.question_text, question.review_status);
                            return [2 /*return*/];
                        }
                        if (action === 'publish' && (question.review_status !== 'approved' || !question.ai_reviewed_by)) {
                            window.alert('Approve this question first. After approval, use Publish to students. Syllabus verification is not required.');
                            return [2 /*return*/];
                        }
                        if ((action === 'publish' || action === 'direct_publish') && (!question.subject_code || !Array.isArray(question.exam_codes) || !question.exam_codes.length)) {
                            window.alert('Assign this question to a subject and at least one examination before publishing. Syllabus verification is not required.');
                            return [2 /*return*/];
                        }
                        if (action === 'direct_publish' && !((_b = $('edu-ai-skip-review')) === null || _b === void 0 ? void 0 : _b.checked)) {
                            window.alert('Enable the administrator direct-release option first.');
                            return [2 /*return*/];
                        }
                        if (action === 'draft' && !window.confirm('Move this question back to Draft? It will remain inactive and unavailable to students.'))
                            return [2 /*return*/];
                        if (action === 'review' && !window.confirm('Send this question to the review queue? It will remain inactive until approved and published.'))
                            return [2 /*return*/];
                        if (action === 'approve' && !window.confirm('Approve this question after checking its wording, options, answer and explanation? It will remain inactive until you select Publish to students. Syllabus verification is not required.'))
                            return [2 /*return*/];
                        if (action === 'publish' && !window.confirm('Publish this approved question to students now? It will become active and eligible for future student examinations.'))
                            return [2 /*return*/];
                        if (action === 'direct_publish' && !window.confirm('DIRECT RELEASE: Publish this selected AI question to students without the normal approval step? This administrator override will be recorded. Syllabus verification is not required.'))
                            return [2 /*return*/];
                        if (action === 'reject' && !window.confirm('Reject this AI-generated draft? It will remain in the bank but cannot be delivered to students.'))
                            return [2 /*return*/];
                        button.disabled = true;
                        _e.label = 2;
                    case 2:
                        _e.trys.push([2, 5, 6, 7]);
                        actorId = ((_d = (_c = window.FX) === null || _c === void 0 ? void 0 : _c.user) === null || _d === void 0 ? void 0 : _d.id) || null;
                        reviewedAt = new Date().toISOString();
                        patch = action === 'draft'
                            ? { review_status: 'draft', is_active: false, ai_reviewed_by: null, ai_reviewed_at: null, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: reviewedAt }
                            : action === 'review'
                                ? { review_status: 'review', is_active: false, ai_reviewed_by: null, ai_reviewed_at: null, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: reviewedAt }
                                : action === 'approve'
                                    ? { review_status: 'approved', is_active: false, ai_reviewed_by: actorId, ai_reviewed_at: reviewedAt, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: reviewedAt }
                                    : action === 'publish'
                                        ? { review_status: 'published', is_active: true, ai_reviewed_by: actorId, ai_reviewed_at: reviewedAt, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: reviewedAt }
                                        : action === 'direct_publish'
                                            ? { review_status: 'published', is_active: true, publication_override: true, publication_override_by: actorId, publication_override_at: reviewedAt, updated_at: reviewedAt }
                                            : { review_status: 'rejected', is_active: false, ai_reviewed_by: actorId, ai_reviewed_at: reviewedAt, publication_override: false, publication_override_by: null, publication_override_at: null, updated_at: reviewedAt };
                        return [4 /*yield*/, FX.client.from('edu_questions').update(patch).eq('id', id)];
                    case 3:
                        error = (_e.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, Promise.all([loadReviewQueue(), loadHistory()])];
                    case 4:
                        _e.sent();
                        if (typeof window.refreshEduAfrikaAdmin === 'function')
                            window.refreshEduAfrikaAdmin().catch(function () { });
                        setFeedback('edu-ai-provider-feedback', action === 'publish' ? 'Question published to students.' : action === 'direct_publish' ? 'Question directly released to students. The administrator override has been recorded.' : action === 'approve' ? 'Question approved. Use Publish to students to release it; syllabus verification is not required.' : action === 'review' ? 'Question sent to the review queue.' : action === 'draft' ? 'Question saved as an inactive draft.' : 'Question rejected and kept inactive.', true);
                        return [3 /*break*/, 7];
                    case 5:
                        error_5 = _e.sent();
                        window.alert(error_5.message || 'Unable to update this question.');
                        return [3 /*break*/, 7];
                    case 6:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function renderHistory(rows) {
        var host = $('edu-ai-history-table');
        var totalDrafts = rows.reduce(function (sum, r) { return sum + Number(r.accepted_count || 0); }, 0);
        var totalTokens = rows.reduce(function (sum, r) { return sum + Number(r.total_tokens || 0); }, 0);
        var totalDuplicates = rows.reduce(function (sum, r) { return sum + Number(r.duplicate_count || 0); }, 0);
        var pricedRows = rows.filter(function (r) { return r.estimated_cost_usd !== null && r.estimated_cost_usd !== undefined; });
        var estimatedCost = pricedRows.reduce(function (sum, r) { return sum + Number(r.estimated_cost_usd || 0); }, 0);
        $('edu-ai-usage-summary').innerHTML = [
            ['Generation batches', rows.length], ['Saved drafts', totalDrafts], ['Tokens reported', totalTokens.toLocaleString()], ['Duplicates blocked', totalDuplicates], ['Estimated cost (USD)', pricedRows.length ? '$' + estimatedCost.toFixed(4) : 'Unavailable']
        ].map(function (_a) {
            var _b = __read(_a, 2), label = _b[0], value = _b[1];
            return "<article><small>".concat(esc(label), "</small><b>").concat(esc(value), "</b></article>");
        }).join('');
        if (!rows.length) {
            host.innerHTML = '<p class="edu-admin-empty">No AI generation batches have been recorded yet.</p>';
            return;
        }
        host.innerHTML = "<table class=\"admin-table\"><thead><tr><th>Created</th><th>Provider / model</th><th>Destination</th><th>Requested / accepted</th><th>Duplicates / invalid</th><th>Tokens</th><th>Estimated cost (USD)</th><th>Status</th></tr></thead><tbody>".concat(rows.map(function (r) { return "<tr><td>".concat(esc(new Date(r.created_at).toLocaleString()), "<small>Batch ").concat(esc(String(r.id).slice(0, 8)), "</small></td><td><b>").concat(esc(r.provider_name), "</b><small>").concat(esc(r.model), "</small></td><td>").concat(esc(r.exam_code), "<small>").concat(esc(r.subject_code)).concat(r.programme_id ? ' · programme' : '').concat(r.topic_code ? ' · ' + esc(r.topic_code) : '', "</small></td><td>").concat(Number(r.requested_count || 0), " / <b>").concat(Number(r.accepted_count || 0), "</b></td><td>").concat(Number(r.duplicate_count || 0), " / ").concat(Number(r.invalid_count || 0), "</td><td>").concat(Number(r.total_tokens || 0).toLocaleString(), "<small>Input ").concat(Number(r.input_tokens || 0).toLocaleString(), " \u00B7 Output ").concat(Number(r.output_tokens || 0).toLocaleString(), "</small></td><td>").concat(r.estimated_cost_usd === null || r.estimated_cost_usd === undefined ? 'Unavailable' : '$' + Number(r.estimated_cost_usd).toFixed(6), "</td><td><span class=\"edu-admin-status ").concat(r.status === 'completed' ? '' : 'is-off', "\">").concat(esc(String(r.status || '').toUpperCase()), "</span>").concat(r.error_message ? "<small>".concat(esc(r.error_message), "</small>") : '', "</td></tr>"); }).join(''), "</tbody></table>");
    }
    function loadHistory() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('edu-ai-history-table');
                        host.innerHTML = '<p class="edu-admin-empty">Loading AI generation history…</p>';
                        return [4 /*yield*/, FX.client.from('edu_ai_generation_batches')
                                .select('id,provider_name,model,exam_code,subject_code,programme_id,topic_code,requested_count,generated_count,accepted_count,duplicate_count,invalid_count,status,input_tokens,output_tokens,total_tokens,duration_ms,estimated_cost_usd,error_message,created_at')
                                .order('created_at', { ascending: false }).limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        renderHistory(data || []);
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshAll() {
        return __awaiter(this, void 0, void 0, function () {
            var tasks, failed;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.allSettled([loadProviders(), loadReviewQueue(), loadHistory()])];
                    case 1:
                        tasks = _a.sent();
                        failed = tasks.filter(function (t) { return t.status === 'rejected'; });
                        if (failed.length)
                            console.warn('Some EDU-AFRIKA AI production panels could not refresh:', failed.map(function (x) { return x.reason; }));
                        return [2 /*return*/];
                }
            });
        });
    }
    function bind() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
        (_a = $('edu-ai-provider-select')) === null || _a === void 0 ? void 0 : _a.addEventListener('change', showSelectedProvider);
        (_b = $('edu-ai-provider-save')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', saveProvider);
        (_c = $('edu-ai-provider-test')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', testProvider);
        (_d = $('edu-ai-provider-directory')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function (event) {
            var button = event.target.closest('[data-ai-provider-pick]');
            if (!button)
                return;
            $('edu-ai-provider-select').value = button.dataset.aiProviderPick;
            showSelectedProvider();
            $('edu-ai-provider-select').scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        (_e = $('edu-ai-review-queue')) === null || _e === void 0 ? void 0 : _e.addEventListener('click', reviewAction);
        (_f = $('edu-ai-review-queue')) === null || _f === void 0 ? void 0 : _f.addEventListener('change', function (event) {
            var box = event.target.closest('[data-ai-select-id]');
            if (!box)
                return;
            if (box.checked)
                selectedAiQuestionIds.add(box.dataset.aiSelectId);
            else
                selectedAiQuestionIds.delete(box.dataset.aiSelectId);
            updateBulkPublishButton();
        });
        (_g = $('edu-ai-publish-approved')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', publishApprovedDraftsToStudents);
        (_h = $('edu-ai-select-all-visible')) === null || _h === void 0 ? void 0 : _h.addEventListener('click', function () {
            document.querySelectorAll('#edu-ai-review-queue .edu-ai-review-item:not([hidden]) [data-ai-select-id]').forEach(function (box) { box.checked = true; selectedAiQuestionIds.add(box.dataset.aiSelectId); });
            updateBulkPublishButton();
        });
        (_j = $('edu-ai-clear-selection')) === null || _j === void 0 ? void 0 : _j.addEventListener('click', function () {
            selectedAiQuestionIds.clear();
            document.querySelectorAll('#edu-ai-review-queue [data-ai-select-id]').forEach(function (box) { box.checked = false; });
            updateBulkPublishButton();
        });
        (_k = $('edu-ai-skip-review')) === null || _k === void 0 ? void 0 : _k.addEventListener('change', function () { return loadReviewQueue().catch(function (e) { return setFeedback('edu-ai-provider-feedback', e.message); }); });
        (_l = $('edu-ai-review-search')) === null || _l === void 0 ? void 0 : _l.addEventListener('input', applyReviewFilters);
        (_m = $('edu-ai-review-filter')) === null || _m === void 0 ? void 0 : _m.addEventListener('change', applyReviewFilters);
        (_o = $('edu-ai-review-refresh')) === null || _o === void 0 ? void 0 : _o.addEventListener('click', function () { return loadReviewQueue().catch(function (e) { return setFeedback('edu-ai-provider-feedback', e.message); }); });
        (_p = $('edu-ai-history-refresh')) === null || _p === void 0 ? void 0 : _p.addEventListener('click', function () { return loadHistory().catch(function (e) { $('edu-ai-history-table').innerHTML = "<p class=\"edu-admin-empty\">".concat(esc(e.message), "</p>"); }); });
        (_q = $('admin-refresh')) === null || _q === void 0 ? void 0 : _q.addEventListener('click', function () { return refreshAll(); });
        window.addEventListener('eduAiBatchCreated', function () { loadReviewQueue().catch(function () { }); loadHistory().catch(function () { }); });
        window.addEventListener('eduAiReviewUpdated', function () { loadReviewQueue().catch(function () { }); loadHistory().catch(function () { }); });
    }
    var startAttempts = 0;
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            var access, error_6, host;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client)) {
                            if (++startAttempts < 40)
                                setTimeout(start, 150);
                            return [2 /*return*/];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, window.FX.loadUser()];
                    case 2:
                        _b.sent();
                        return [4 /*yield*/, window.FX.admin('verify_access')];
                    case 3:
                        access = _b.sent();
                        if (!(access === null || access === void 0 ? void 0 : access.ok) || !access.staff_session_valid || !['admin', 'owner'].includes(access.role))
                            throw new Error('An active Frnxup admin/owner staff session is required.');
                        bind();
                        refreshAll();
                        return [3 /*break*/, 5];
                    case 4:
                        error_6 = _b.sent();
                        host = $('edu-ai-provider-directory');
                        if (host)
                            host.innerHTML = "<p class=\"edu-admin-empty\">".concat(esc(error_6.message || 'Admin authentication is required to open the AI Production Centre.'), "</p>");
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
})();
