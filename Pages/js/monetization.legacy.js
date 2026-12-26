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
    var $ = function (selector) { return document.querySelector(selector); };
    var pageId = '', page = null, dashboard = null, busy = false;
    var number = function (value) { return Number(value || 0).toLocaleString(); };
    var moneyUSD = function (cents) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(cents || 0) / 100); };
    var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
    function message(text, error) {
        var host = $('#fx-monetization-message');
        host.textContent = text || '';
        host.hidden = !text;
        host.classList.toggle('is-error', !!error);
    }
    function statusLabel(status) {
        return ({ not_eligible: 'Not yet eligible', submitted: 'Application submitted', under_review: 'Application under review', approved: 'Monetization approved', restricted: 'Monetization restricted', suspended: 'Monetization suspended', terminated: 'Monetization terminated', rejected: 'Application not approved' })[status] || 'Monetization status';
    }
    function renderRequirements(data) {
        var host = $('#fx-monetization-requirements'), rows = data.requirements || [];
        host.innerHTML = rows.map(function (r) {
            var current = Number(r.current || 0), required = Number(r.required || 0), pass = !!r.passed;
            var pct = required > 0 ? Math.max(0, Math.min(100, current / required * 100)) : (pass ? 100 : 0);
            var value = r.unit === 'check' ? (pass ? 'Verified' : 'Required') : number(current) + ' / ' + number(required) + ' ' + esc(r.unit || '');
            return '<article class="fx-monetization-requirement ' + (pass ? 'is-passed' : '') + '"><div><b>' + esc(r.label) + '</b><br><small>' + value + (r.note ? '<br>' + esc(r.note) : '') + '</small></div><span class="fx-req-state">' + (pass ? '✓ Met' : 'Not met') + '</span><div class="fx-req-bar"><i style="width:' + pct + '%"></i></div></article>';
        }).join('') || '<div class="fx-monetization-empty">Eligibility requirements are not available.</div>';
    }
    function renderEarnings(rows) {
        var host = $('#fx-monetization-earning-history');
        if (!rows || !rows.length) {
            host.innerHTML = '<div class="fx-monetization-empty">No USD earnings have been recorded yet.</div>';
            return;
        }
        host.innerHTML = rows.map(function (entry) {
            var cents = Number(entry.amount_usd_cents != null ? entry.amount_usd_cents : entry.amount_kobo || 0);
            var positive = cents >= 0;
            return '<article class="fx-monetization-history-row"><div><strong>' + (positive ? '+' : '−') + moneyUSD(Math.abs(cents)) + '</strong><small>' + esc(entry.description) + ' · ' + esc(new Date(entry.created_at).toLocaleDateString()) + (Number(entry.qualified_ad_impressions || 0) ? ' · ' + number(entry.qualified_ad_impressions) + ' attributed ad impressions' : '') + '</small></div><em>' + esc(String(entry.entry_type || '').replace(/_/g, ' ')) + '</em></article>';
        }).join('');
    }
    function renderEarningsChart(rows) {
        var host = $('#fx-monetization-earnings-chart');
        if (!host)
            return;
        rows = rows || [];
        if (!rows.length) {
            host.innerHTML = '<div class="fx-monetization-empty">Your earnings trend will appear after the first reconciled revenue allocation.</div>';
            return;
        }
        var max = Math.max.apply(null, rows.map(function (row) { return Number(row.amount_usd_cents || 0); }).concat([1]));
        host.innerHTML = '<div class="fx-monetization-chart-list" role="img" aria-label="Daily validated creator earnings in US dollars for the last 30 days">' + rows.map(function (row) {
            var amount = Number(row.amount_usd_cents || 0);
            var width = Math.max(2, Math.min(100, amount / max * 100));
            return '<div class="fx-monetization-chart-row"><span class="fx-monetization-chart-day">' + esc(row.day) + '</span><span class="fx-monetization-chart-track"><i style="width:' + width.toFixed(2) + '%"></i></span><b>' + moneyUSD(amount) + '</b></div>';
        }).join('') + '</div>';
    }
    function contentStatus(status) {
        return ({ under_review: 'Under review', monetized: 'Monetized', limited: 'Limited', not_eligible: 'Not eligible', suspended: 'Suspended', appeal_pending: 'Appeal pending' })[status] || 'Review';
    }
    function renderContent(rows) {
        var host = $('#fx-monetization-content-list');
        if (!host)
            return;
        if (!rows || !rows.length) {
            host.innerHTML = '<div class="fx-monetization-empty">Your eligible Page posts will appear here after monetization approval. New content is reviewed before it can earn.</div>';
            return;
        }
        host.innerHTML = '<div class="fx-monetization-content-list">' + rows.map(function (item) {
            var title = (item.body_preview || '').trim();
            if (!title)
                title = String(item.content_type || 'Page content').replace(/_/g, ' ');
            var watch = Math.floor(Number(item.qualified_watch_seconds || 0) / 60);
            var appeal = item.can_appeal ? '<button type="button" class="fx-monetization-button secondary" data-content-appeal="' + esc(item.post_id) + '">Appeal decision</button>' : '';
            return '<article class="fx-monetization-content-item"><div class="fx-monetization-content-main"><b>' +
                esc(title.slice(0, 150)) + '</b><small>' + esc(String(item.content_type || 'content').replace(/_/g, ' ')) +
                ' · ' + esc(item.post_created_at ? new Date(item.post_created_at).toLocaleDateString() : '') +
                '</small><small>' + number(item.qualified_ad_impressions) + ' attributed ad impressions · ' + number(item.qualified_unique_viewers) +
                ' qualified viewers · ' + number(watch) + ' qualified minutes</small><small class="fx-monetization-content-earned">Attributed content earnings: ' +
                moneyUSD(item.lifetime_earned_usd_cents) + '</small>' +
                (item.review_note ? '<small class="fx-monetization-review-note">' + esc(item.review_note) + '</small>' : '') +
                '</div><div class="fx-monetization-content-state"><span class="fx-monetization-state fx-state-' + esc(item.status) + '">' +
                esc(contentStatus(item.status)) + '</span>' + appeal + '</div></article>';
        }).join('') + '</div>';
    }
    function renderIntegrity(data) {
        var panel = $('#fx-monetization-integrity-panel');
        if (!panel)
            return;
        data = data || {};
        var caseId = data.id || '';
        var status = data.status || '';
        var held = Number(data.held_usd_cents || 0);
        var appealStatus = data.appeal_status || '';
        panel.hidden = !caseId;
        if (!caseId)
            return;
        var copy = status === 'open' || status === 'in_review'
            ? 'Frnxup is reviewing unusual monetization activity on this Page. These signals are not a final finding. A reviewer will assess the evidence before making a decision.'
            : status === 'awaiting_creator'
                ? 'Frnxup has requested additional information. Please provide relevant context or evidence below so the review team can consider it.'
                : status === 'confirmed_violation'
                    ? 'A monetization policy decision has been recorded for this Page. You may submit one appeal with relevant evidence for an independent review.'
                    : 'Your monetization integrity review is being updated.';
        $('#fx-monetization-integrity-copy').textContent = copy;
        $('#fx-monetization-integrity-status').textContent = 'Review status: ' + status.replace(/_/g, ' ');
        $('#fx-monetization-integrity-held').textContent = 'USD earnings currently held: ' + moneyUSD(held);
        var form = $('#fx-monetization-integrity-appeal-form');
        form.hidden = !data.can_appeal || appealStatus === 'submitted';
        var appealCopy = appealStatus === 'submitted'
            ? 'Your integrity appeal has been submitted and is awaiting administrator review.'
            : appealStatus === 'accepted'
                ? 'Your appeal was accepted. The associated USD hold has been released where applicable.'
                : appealStatus === 'declined'
                    ? 'Your appeal was reviewed and the original decision was upheld.'
                    : status === 'open' || status === 'in_review'
                        ? 'You do not need to appeal while the review is still in progress.'
                        : data.can_appeal ? 'You may submit one appeal for this integrity case.' : 'The review team will update this notice if any action is required.';
        $('#fx-monetization-integrity-appeal-status').textContent = appealCopy;
    }
    function renderApplicationTracker(data) {
        var host = $('#fx-monetization-application-tracker'), status = data.status || 'not_eligible';
        if (!data.application) {
            host.hidden = true;
            host.innerHTML = '';
            return;
        }
        host.hidden = false;
        var steps = [
            ['Application submitted', ['submitted', 'under_review', 'approved', 'rejected'].indexOf(status) >= 0],
            ['Frnxup review', ['under_review', 'approved', 'rejected'].indexOf(status) >= 0],
            [status === 'approved' ? 'Monetization approved' : status === 'rejected' ? 'Decision issued' : 'Decision pending', ['approved', 'rejected'].indexOf(status) >= 0]
        ];
        host.innerHTML = '<div class="fx-monetization-tracker-title"><b>Application progress</b><small>Submitted ' + esc(data.application.created_at ? new Date(data.application.created_at).toLocaleDateString() : '') + '</small></div><div class="fx-monetization-tracker-steps">' + steps.map(function (step) { return '<div class="fx-monetization-tracker-step ' + (step[1] ? 'is-done' : '') + '"><span>' + (step[1] ? '✓' : '○') + '</span><b>' + esc(step[0]) + '</b></div>'; }).join('') + '</div>';
    }
    function render(data) {
        dashboard = data;
        var e = data.eligibility || {}, m = e.metrics || {}, status = data.status || 'not_eligible';
        $('#fx-monetization-page-name').textContent = data.page_name || page.name;
        $('#fx-monetization-status-title').textContent = statusLabel(status);
        $('#fx-monetization-status-copy').textContent = status === 'approved' ? 'Your Page is approved. Eligible creator revenue is calculated and recorded in US dollars.' : status === 'submitted' || status === 'under_review' ? 'Your application is with the Frnxup review team. You will be notified when a decision is made.' : status === 'rejected' ? ((data.application && data.application.review_note) || 'Your application was not approved. Review the feedback and eligibility requirements before reapplying.') : status === 'suspended' || status === 'restricted' || status === 'terminated' ? 'Your monetization access is currently limited. Check the notice from Frnxup support.' : (!data.program_enabled ? 'The Frnxup Monetization programme is not open yet. You can review the requirements while the programme is being prepared.' : (!data.applications_open ? 'Applications are temporarily closed. Keep building an authentic community of supporters and check again later.' : e.eligible ? 'Your Page meets the published eligibility checks. You can submit an application for administrator review.' : 'Your Page must meet every mandatory eligibility requirement before applying.'));
        $('#fx-monetization-status-icon').textContent = status === 'approved' ? '✓' : status === 'submitted' || status === 'under_review' ? '◷' : '◇';
        $('#fx-monetization-supporters').textContent = number(m.qualified_supporters);
        $('#fx-monetization-watch-time').textContent = number(m.qualified_watch_minutes) + ' min';
        $('#fx-monetization-views').textContent = number(m.qualified_views);
        $('#fx-monetization-age').textContent = number(m.page_age_days) + ' days';
        $('#fx-monetization-post-days').textContent = number(m.public_posting_days);
        renderRequirements(e);
        $('#fx-monetization-application-panel').hidden = !(data.can_apply && status !== 'approved');
        renderApplicationTracker(data);
        var appealPanel = $('#fx-monetization-appeal-panel');
        appealPanel.hidden = !(data.can_appeal || (data.appeal && data.appeal.status));
        if (data.appeal && data.appeal.status) {
            $('#fx-monetization-appeal-status').textContent = data.appeal.status === 'submitted' ? 'Your appeal is awaiting administrator review.' : data.appeal.status === 'accepted' ? 'Your appeal was accepted. The original application has returned to the review queue.' : data.appeal.status === 'declined' ? 'Your appeal was reviewed and the original decision was upheld.' : 'Appeal status: ' + data.appeal.status.replace(/_/g, ' ');
        }
        else
            $('#fx-monetization-appeal-status').textContent = data.application && data.application.review_note ? 'Decision feedback: ' + data.application.review_note : '';
        $('#fx-monetization-appeal-form').hidden = !data.can_appeal || !!(data.appeal && data.appeal.status === 'submitted');
        $('#fx-monetization-earnings-panel').hidden = status !== 'approved';
        $('#fx-monetization-content-panel').hidden = status !== 'approved';
        renderIntegrity(data.integrity || {});
        if (status === 'approved') {
            var earnings = data.earnings || {};
            $('#fx-monetization-available-usd').textContent = moneyUSD(earnings.available_usd_cents);
            $('#fx-monetization-lifetime-usd').textContent = moneyUSD(earnings.lifetime_usd_cents);
            $('#fx-monetization-reserved-usd').textContent = moneyUSD(earnings.reserved_usd_cents);
            $('#fx-monetization-paid-usd').textContent = moneyUSD(earnings.paid_usd_cents);
            $('#fx-monetization-payout-status').textContent = data.payout_note || 'Creator earnings are denominated in USD.';
            renderEarnings(data.earning_history || []);
            renderEarningsChart(data.daily_earnings || []);
            renderContent(data.content || []);
        }
        if (status === 'not_eligible' && !e.eligible && data.program_enabled)
            message('Your Page is not eligible yet. Reactions and comments do not replace the requirements above.', false);
        else if (!data.program_enabled)
            message('Monetization is currently disabled by Frnxup administrators.', false);
        else
            message('', false);
    }
    function loadDashboard() {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_monetization_creator_dashboard_v4', { p_page_id: page.id })];
                    case 1:
                        response = _a.sent();
                        if (response.error)
                            throw response.error;
                        dashboard = response.data || {};
                        render(dashboard);
                        return [2 /*return*/];
                }
            });
        });
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var params, result, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.sent();
                        if (!FX.user) {
                            location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search));
                            return [2 /*return*/];
                        }
                        params = new URLSearchParams(location.search);
                        pageId = params.get('id') || (FX.activePageId && FX.activePageId()) || '';
                        if (!pageId) {
                            location.replace('/Pages/index.html?choose=1');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', pageId).eq('owner_user_id', FX.user.id).maybeSingle()];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        if (!result.data)
                            throw new Error('This Page is not attached to your signed-in account.');
                        page = result.data;
                        $('#fx-monetization-back').href = '/Pages/page.html?id=' + encodeURIComponent(page.id);
                        if ($('#fx8-open-memberships')) $('#fx8-open-memberships').href = '/Pages/monetization-memberships.html?id=' + encodeURIComponent(page.id);
                        // Carry the verified creator Page ID into every phase/tool link.
                        var phaseLinks = document.querySelectorAll('[data-phase-link]');
                        for (var phaseIndex = 0; phaseIndex < phaseLinks.length; phaseIndex++) {
                            var phaseHref = phaseLinks[phaseIndex].getAttribute('href') || '';
                            if (!phaseHref || phaseHref.charAt(0) === '#' || /(?:^|[?&])id=/.test(phaseHref)) continue;
                            var hashIndex = phaseHref.indexOf('#');
                            var phaseHash = hashIndex >= 0 ? phaseHref.slice(hashIndex) : '';
                            var phasePath = hashIndex >= 0 ? phaseHref.slice(0, hashIndex) : phaseHref;
                            phaseLinks[phaseIndex].setAttribute('href', phasePath + (phasePath.indexOf('?') >= 0 ? '&' : '?') + 'id=' + encodeURIComponent(page.id) + phaseHash);
                        }
                        return [4 /*yield*/, loadDashboard()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _a.sent();
                        message(error_1 && error_1.message ? error_1.message : 'Creator monetization could not be loaded. Apply the included Supabase migration and try again.', true);
                        $('#fx-monetization-status-title').textContent = 'Unable to load monetization';
                        $('#fx-monetization-status-copy').textContent = 'Check your Page access and database migration status.';
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    $('#fx-monetization-application-form').addEventListener('submit', function (event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, form, result, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        if (busy)
                            return [2 /*return*/];
                        busy = true;
                        button = event.currentTarget.querySelector('button[type="submit"]');
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        form = event.currentTarget;
                        return [4 /*yield*/, FX.client.rpc('frnxup_monetization_apply_v2', {
                                p_page_id: page.id, p_content_category: form.elements.content_category.value,
                                p_content_format: form.elements.content_format.value, p_portfolio_url: form.elements.portfolio_url.value.trim(),
                                p_confirm_content_rights: form.elements.content_rights.checked,
                                p_confirm_authentic_engagement: form.elements.authentic_engagement.checked,
                                p_confirm_policy_compliance: form.elements.policy_compliance.checked, p_application_note: form.elements.application_note.value || ''
                            })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        FX.toast('Your monetization application has been submitted.');
                        return [4 /*yield*/, loadDashboard()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_2 = _a.sent();
                        message(error_2.message || 'Application could not be submitted.', true);
                        return [3 /*break*/, 6];
                    case 5:
                        busy = false;
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    });
    $('#fx-monetization-appeal-form').addEventListener('submit', function (event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, button, result, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        if (busy)
                            return [2 /*return*/];
                        busy = true;
                        form = event.currentTarget, button = form.querySelector('button[type="submit"]');
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_monetization_submit_appeal', {
                                p_application_id: dashboard && dashboard.application && dashboard.application.id,
                                p_appeal_note: form.elements.appeal_note.value.trim()
                            })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        form.reset();
                        FX.toast('Your monetization appeal has been submitted.');
                        return [4 /*yield*/, loadDashboard()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_3 = _a.sent();
                        message(error_3.message || 'Your appeal could not be submitted.', true);
                        return [3 /*break*/, 6];
                    case 5:
                        busy = false;
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    });
    $('#fx-monetization-integrity-appeal-form').addEventListener('submit', function (event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, button, result, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        if (busy)
                            return [2 /*return*/];
                        form = event.currentTarget, button = form.querySelector('button[type="submit"]');
                        if (!dashboard || !dashboard.integrity || !dashboard.integrity.id)
                            return [2 /*return*/];
                        busy = true;
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_monetization_submit_integrity_appeal', {
                                p_case_id: dashboard.integrity.id,
                                p_appeal_note: form.elements.appeal_note.value.trim()
                            })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        form.reset();
                        FX.toast('Your integrity appeal has been submitted.');
                        return [4 /*yield*/, loadDashboard()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_4 = _a.sent();
                        message(error_4.message || 'Your integrity appeal could not be submitted.', true);
                        return [3 /*break*/, 6];
                    case 5:
                        busy = false;
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    });
    $('#fx-monetization-content-list').addEventListener('click', function (event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, note, result, error_5;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = event.target.closest('[data-content-appeal]');
                        if (!button || busy)
                            return [2 /*return*/];
                        note = window.prompt('Explain why this content decision should be reviewed (10–2,000 characters):');
                        if (note == null || note.trim().length < 10)
                            return [2 /*return*/];
                        busy = true;
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_monetization_submit_content_appeal', { p_post_id: button.getAttribute('data-content-appeal'), p_appeal_note: note.trim() })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        FX.toast('Your content appeal has been submitted.');
                        return [4 /*yield*/, loadDashboard()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_5 = _a.sent();
                        message(error_5.message || 'The content appeal could not be submitted.', true);
                        button.disabled = false;
                        return [3 /*break*/, 6];
                    case 5:
                        busy = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    });
    document.addEventListener('DOMContentLoaded', init, { once: true });
})();
