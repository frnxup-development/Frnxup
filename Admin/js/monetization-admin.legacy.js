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
    var $ = function (s) { return document.querySelector(s); };
    var state = null, busy = false;
    var esc = function (v) { return FX.esc(v == null ? '' : String(v)); };
    var money = function (minor, currency) { currency = currency === 'USD' ? 'USD' : 'NGN'; return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(Number(minor || 0) / 100); };
    var date = function (v) { if (!v)
        return '—'; var d = new Date(v); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString(); };
    var pill = function (v) { var value = String(v || 'unknown'); var tone = /approved|paid|verified|clear|trusted|finalized|resolved/.test(value) ? 'good' : /rejected|suspended|terminated|critical|high|failed|restricted/.test(value) ? 'bad' : 'warn'; return '<span class="fx-m-admin-pill ' + tone + '">' + esc(value.replace(/_/g, ' ')) + '</span>'; };
    function toast(text) { var host = $('#admin-toast'); if (!host)
        return; host.textContent = text; host.classList.add('show'); window.setTimeout(function () { host.classList.remove('show'); }, 3600); }
    function table(headers, rows) { return '<table class="admin-table fx-m-admin-table"><thead><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows || '<tr><td colspan="' + headers.length + '" class="fx-m-admin-empty">No records found.</td></tr>') + '</tbody></table>'; }
    function rpc(name, args) {
        return __awaiter(this, void 0, void 0, function () { var result; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, FX.client.rpc(name, args || {})];
                case 1:
                    result = _a.sent();
                    if (result.error)
                        throw result.error;
                    return [2 /*return*/, result.data];
            }
        }); });
    }
    function action(label, entity, actionName, id, tone) { return '<button type="button" class="admin-action ' + (tone || 'action-green') + '" data-m-action="' + esc(entity + ':' + actionName) + '" data-id="' + esc(id) + '">' + esc(label) + '</button>'; }
    function renderStats() {
        var settings = state.settings || {};
        var apps = state.applications || [], creators = state.accounts || [], payouts = state.payouts || [];
        var openApps = apps.filter(function (a) { return ['submitted', 'under_review'].indexOf(a.status) >= 0; }).length;
        var openPayouts = payouts.filter(function (p) { return ['under_review', 'approved', 'processing', 'requires_action'].indexOf(p.status) >= 0; }).length;
        $('#fx-m-admin-stats').innerHTML = '<article><small>Programme</small><b>' + (settings.program_enabled ? 'ON' : 'OFF') + '</b><span>' + (settings.applications_open ? 'Applications open' : 'Applications closed') + '</span></article>' +
            '<article><small>Open applications</small><b>' + openApps.toLocaleString() + '</b><span>Submitted or under review</span></article>' +
            '<article><small>Approved creators</small><b>' + creators.filter(function (a) { return a.status === 'approved'; }).length.toLocaleString() + '</b><span>Creator Pages</span></article>' +
            '<article><small>Pending payouts</small><b>' + openPayouts.toLocaleString() + '</b><span>Awaiting review or provider result</span></article>';
        var notice = $('#fx-m-admin-notice');
        notice.textContent = settings.program_enabled ? (settings.applications_open ? 'The programme is enabled and accepting applications. Keep revenue reconciliation and payout-provider controls current.' : 'The programme is enabled, but applications are closed. Existing approved creators and payout controls remain available.') : 'The programme is OFF. Creator applications and earnings are disabled until an administrator enables the programme.';
    }
    function loadSettingsForm() {
        var s = state.settings || {}, f = $('#fx-m-settings-form');
        ['program_enabled', 'applications_open', 'automatic_payouts_enabled', 'paystack_transfers_enabled'].forEach(function (k) { f.elements[k].checked = !!s[k]; });
        ['min_page_age_days', 'min_supporters', 'min_qualified_views', 'min_qualified_watch_minutes', 'min_public_posting_days', 'activity_window_days', 'min_viewer_account_age_days', 'creator_pool_percent'].forEach(function (k) { f.elements[k].value = s[k] == null ? '' : s[k]; });
        f.elements.min_supporters.value = s.min_supporters == null ? (s.min_followers || 500) : s.min_supporters;
        f.elements.min_qualified_watch_minutes.value = s.min_qualified_watch_minutes == null ? 120 : s.min_qualified_watch_minutes;
        f.elements.minimum_payout_naira.value = Number(s.minimum_payout_kobo || 500000) / 100;
        f.elements.minimum_payout_usd.value = Number(s.minimum_payout_usd_cents || 5000) / 100;
    }
    function renderApplications() {
        var rows = (state.applications || []).map(function (a) {
            var reqs = (a.eligibility && a.eligibility.requirements || []).map(function (r) { return (r.passed ? '✓ ' : '○ ') + r.label + ': ' + r.current + ' / ' + r.required; }).join('<br>');
            var actions = '<div class="fx-m-admin-actions">' + (['submitted', 'under_review'].indexOf(a.status) >= 0 ? (a.status === 'submitted' ? action('Start review', 'app', 'review', a.id) : '') + action('Approve', 'app', 'approve', a.id) + action('Reject', 'app', 'reject', a.id, 'action-yellow') : 'Decision recorded') + '</div>';
            var profile = '<b>' + esc(a.content_category || 'other').replace(/_/g, ' ') + '</b> · ' + esc(a.content_format || 'mixed') + (a.portfolio_url ? '<br><a href="' + esc(a.portfolio_url) + '" target="_blank" rel="noopener noreferrer">Open portfolio ↗</a>' : '<br><small>No portfolio link supplied</small>');
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td><small>' + esc(a.display_name || a.username || 'Creator') + '</small><br><small>' + date(a.created_at) + '</small></td><td>' + pill(a.status) + '<br><small>' + esc(a.application_note || 'No note supplied') + '</small></td><td><small>' + profile + '</small></td><td><small>' + reqs + '</small></td><td>' + actions + '</td></tr>';
        }).join('');
        $('#fx-m-applications').innerHTML = table(['Creator Page', 'Applicant', 'Application', 'Creator profile', 'Eligibility recheck', 'Review'], rows);
    }
    function renderAppeals() {
        var rows = (state.appeals || []).filter(function (a) { return a.status === 'submitted'; }).map(function (a) {
            var controls = '<div class="fx-m-admin-actions">' + action('Reopen application', 'appeal', 'reopen', a.id) + action('Uphold decision', 'appeal', 'uphold', a.id, 'action-yellow') + '</div>';
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small></td><td><small>' + esc(a.appeal_note) + '</small></td><td>' + date(a.created_at) + '</td><td>' + controls + '</td></tr>';
        }).join('');
        $('#fx-m-appeals').innerHTML = table(['Creator Page', 'Appeal evidence', 'Submitted', 'Decision'], rows);
    }
    function renderMethods() {
        var rows = (state.payout_methods || []).map(function (m) {
            var actions = '<div class="fx-m-admin-actions">';
            if (m.active && m.verification_status === 'pending')
                actions += action('Verify destination', 'method', 'verify', m.id) + action('Reject', 'method', 'reject', m.id, 'action-yellow');
            actions += '</div>';
            return '<tr><td><b>' + esc(m.page_name) + '</b><br><small>@' + esc(m.username) + '</small></td><td>' + esc(m.account_name) + '<br><small>' + esc(m.bank_name) + ' · ' + esc(m.masked_account) + '</small></td><td>' + pill(m.verification_status) + (m.active ? '' : '<br><small>Inactive destination</small>') + (m.verification_note ? '<br><small>' + esc(m.verification_note) + '</small>' : '') + '</td><td>' + date(m.created_at) + '</td><td>' + actions + '</td></tr>';
        }).join('');
        $('#fx-m-methods').innerHTML = table(['Creator', 'Destination', 'Verification', 'Added', 'Action'], rows);
    }
    function renderCreators() {
        var rows = (state.accounts || []).map(function (a) {
            var buttons = '<div class="fx-m-admin-actions">';
            if (a.status === 'approved')
                buttons += action('Restrict', 'creator', 'restrict', a.page_id, 'action-yellow') + action('Suspend', 'creator', 'suspend', a.page_id, 'action-yellow') + action('Terminate', 'creator', 'terminate', a.page_id, 'action-red');
            else if (a.status === 'restricted' || a.status === 'suspended')
                buttons += action('Restore', 'creator', 'restore', a.page_id);
            buttons += a.payout_trust_level === 'trusted' ? action('Set manual payout', 'creator', 'manual', a.page_id, 'action-yellow') : action('Mark trusted', 'creator', 'trust', a.page_id);
            buttons += '</div>';
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td>' + pill(a.status) + '<br><small>' + esc(a.status_reason || '') + '</small></td><td>' + pill(a.payout_trust_level) + '<br>' + pill(a.risk_status) + '<br><small>Active flags: ' + Number(a.active_flags || 0) + '</small></td><td>' + date(a.approved_at) + '</td><td>' + buttons + '</td></tr>';
        }).join('');
        $('#fx-m-creators').innerHTML = table(['Creator Page', 'Monetization status', 'Payout trust / risk', 'Approved', 'Controls'], rows);
    }
    function renderFlags() {
        var rows = (state.risk_flags || []).map(function (f) {
            var actions = f.status === 'active' ? '<div class="fx-m-admin-actions">' + action('Resolve', 'flag', 'resolve', f.id) + action('Dismiss', 'flag', 'dismiss', f.id, 'action-yellow') + '</div>' : '—';
            return '<tr><td><b>' + esc(f.page_name) + '</b><br><small>@' + esc(f.username) + '</small><br><small>' + esc(f.page_id) + '</small></td><td>' + esc(f.reason_code) + '<br>' + pill(f.severity) + '</td><td>' + pill(f.status) + '<br><small>' + esc(f.details) + '</small></td><td>' + date(f.created_at) + '</td><td>' + actions + '</td></tr>';
        }).join('');
        $('#fx-m-risk-flags').innerHTML = table(['Creator Page', 'Reason / severity', 'Investigation', 'Created', 'Action'], rows);
    }
    function renderPayouts() {
        var rows = (state.payouts || []).map(function (p) {
            var controls = '<div class="fx-m-admin-actions">';
            if (p.status === 'under_review')
                controls += action('Approve', 'payout', 'approve', p.id) + action('Reject', 'payout', 'reject', p.id, 'action-yellow');
            if (p.status === 'failed' || p.status === 'requires_action')
                controls += action('Approve retry', 'payout', 'retry', p.id);
            if (p.status === 'approved')
                controls += action('Send via Paystack', 'payout', 'send', p.id) + action('Record manual payment', 'payout', 'manual_paid', p.id, 'action-yellow');
            if (p.status === 'under_review' || p.status === 'requires_action')
                controls += action('Record manual payment', 'payout', 'manual_paid', p.id, 'action-yellow');
            controls += '</div>';
            var method = p.payout_method || {};
            return '<tr><td><b>' + esc(p.page_name) + '</b><br><small>@' + esc(p.username) + '</small><br><small>' + esc(p.id) + '</small></td><td><b>' + money(p.amount_kobo, p.currency_code || 'NGN') + '</b><br>' + pill(p.status) + '<br><small>' + (p.auto_approved ? 'Automatically approved (trusted)' : 'Manual review') + '</small></td><td>' + esc(method.account_name) + '<br><small>' + esc(method.bank_name) + ' · ' + esc(method.masked_account) + '</small><br>' + pill(method.verification_status) + '</td><td>' + date(p.created_at) + '<br><small>' + esc(p.provider_reference || '') + '</small><br><small>' + esc(p.review_note || '') + '</small></td><td>' + controls + '</td></tr>';
        }).join('');
        $('#fx-m-payouts').innerHTML = table(['Creator', 'Requested amount', 'Destination', 'Request / provider', 'Action'], rows);
    }
    function renderPeriods() {
        var rows = (state.revenue_periods || []).map(function (p) {
            var controls = p.status === 'draft' ? action('Finalize allocation', 'period', 'finalize', p.id) : '—';
            return '<tr><td><b>' + esc(p.period_start) + ' – ' + esc(p.period_end) + '</b><br>' + pill(p.status) + '<br><small>' + esc(p.currency_code || 'NGN') + '</small></td><td>' + money(p.net_ad_revenue_kobo, p.currency_code || 'NGN') + '</td><td>' + Number(p.creator_pool_percent).toFixed(2) + '%<br><b>' + money(p.creator_pool_kobo, p.currency_code || 'NGN') + '</b></td><td><small>' + esc(p.reconciliation_note) + '</small><br><small>' + date(p.created_at) + '</small></td><td>' + controls + '</td></tr>';
        }).join('');
        $('#fx-m-revenue-periods').innerHTML = table(['Period', 'Reconciled net ad revenue', 'Creator pool', 'Accounting note', 'Action'], rows);
    }
    function refresh() {
        return __awaiter(this, void 0, void 0, function () {
            var data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, rpc('frnxup_monetization_admin_overview_v2')];
                    case 1:
                        data = _a.sent();
                        state = data || {};
                        renderStats();
                        loadSettingsForm();
                        renderApplications();
                        renderAppeals();
                        renderMethods();
                        renderCreators();
                        renderFlags();
                        renderPayouts();
                        renderPeriods();
                        return [2 /*return*/];
                }
            });
        });
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, refresh()];
                    case 1:
                        _a.sent();
                        $('#fx-m-settings-form').addEventListener('submit', function (event) {
                            return __awaiter(this, void 0, void 0, function () {
                                var f, b, naira, usdMinimum, error_1;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            event.preventDefault();
                                            if (busy)
                                                return [2 /*return*/];
                                            busy = true;
                                            f = event.currentTarget, b = f.querySelector('button[type="submit"]');
                                            b.disabled = true;
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 5, 6, 7]);
                                            naira = Number(f.elements.minimum_payout_naira.value);
                                            if (!Number.isFinite(naira) || naira < 100 || naira * 100 > Number.MAX_SAFE_INTEGER)
                                                throw new Error('Enter a valid minimum payout amount.');
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_save_settings_v2', {
                                                    p_program_enabled: f.elements.program_enabled.checked, p_applications_open: f.elements.applications_open.checked,
                                                    p_automatic_payouts_enabled: f.elements.automatic_payouts_enabled.checked, p_paystack_transfers_enabled: f.elements.paystack_transfers_enabled.checked,
                                                    p_min_page_age_days: Number(f.elements.min_page_age_days.value), p_min_supporters: Number(f.elements.min_supporters.value),
                                                    p_min_qualified_views: Number(f.elements.min_qualified_views.value), p_min_qualified_watch_minutes: Number(f.elements.min_qualified_watch_minutes.value), p_min_public_posting_days: Number(f.elements.min_public_posting_days.value),
                                                    p_activity_window_days: Number(f.elements.activity_window_days.value), p_min_viewer_account_age_days: Number(f.elements.min_viewer_account_age_days.value),
                                                    p_minimum_payout_kobo: Math.round(naira * 100), p_creator_pool_percent: Number(f.elements.creator_pool_percent.value)
                                                })];
                                        case 2:
                                            _a.sent();
                                            usdMinimum = Number(f.elements.minimum_payout_usd.value);
                                            if (!Number.isFinite(usdMinimum) || usdMinimum < 1 || usdMinimum * 100 > Number.MAX_SAFE_INTEGER)
                                                throw new Error('Enter a valid USD minimum payout.');
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_set_usd_minimum', { p_minimum_usd_cents: Math.round(usdMinimum * 100) })];
                                        case 3:
                                            _a.sent();
                                            toast('Monetization settings saved.');
                                            return [4 /*yield*/, refresh()];
                                        case 4:
                                            _a.sent();
                                            return [3 /*break*/, 7];
                                        case 5:
                                            error_1 = _a.sent();
                                            toast(error_1.message || 'Settings could not be saved.');
                                            return [3 /*break*/, 7];
                                        case 6:
                                            busy = false;
                                            b.disabled = false;
                                            return [7 /*endfinally*/];
                                        case 7: return [2 /*return*/];
                                    }
                                });
                            });
                        });
                        $('#fx-m-risk-form').addEventListener('submit', function (event) {
                            return __awaiter(this, void 0, void 0, function () {
                                var f, b, error_2;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            event.preventDefault();
                                            if (busy)
                                                return [2 /*return*/];
                                            busy = true;
                                            f = event.currentTarget, b = f.querySelector('button[type="submit"]');
                                            b.disabled = true;
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 4, 5, 6]);
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_flag_risk', { p_page_id: f.elements.page_id.value.trim(), p_reason_code: f.elements.reason_code.value, p_severity: f.elements.severity.value, p_details: f.elements.details.value.trim() })];
                                        case 2:
                                            _a.sent();
                                            f.reset();
                                            toast('Risk flag created and creator payout trust moved to manual review.');
                                            return [4 /*yield*/, refresh()];
                                        case 3:
                                            _a.sent();
                                            return [3 /*break*/, 6];
                                        case 4:
                                            error_2 = _a.sent();
                                            toast(error_2.message || 'Risk flag could not be created.');
                                            return [3 /*break*/, 6];
                                        case 5:
                                            busy = false;
                                            b.disabled = false;
                                            return [7 /*endfinally*/];
                                        case 6: return [2 /*return*/];
                                    }
                                });
                            });
                        });
                        $('#fx-m-adjust-form').addEventListener('submit', function (event) {
                            return __awaiter(this, void 0, void 0, function () {
                                var f, b, amount, error_3;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            event.preventDefault();
                                            if (busy)
                                                return [2 /*return*/];
                                            busy = true;
                                            f = event.currentTarget, b = f.querySelector('button[type="submit"]');
                                            b.disabled = true;
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 4, 5, 6]);
                                            amount = Number(f.elements.amount.value);
                                            if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount * 100) > Number.MAX_SAFE_INTEGER)
                                                throw new Error('Enter a non-zero signed adjustment amount.');
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_adjust_earnings', { p_page_id: f.elements.page_id.value.trim(), p_amount_minor: Math.round(amount * 100), p_currency_code: f.elements.currency_code.value, p_description: f.elements.description.value.trim() })];
                                        case 2:
                                            _a.sent();
                                            f.reset();
                                            toast('Audited creator ledger adjustment posted.');
                                            return [4 /*yield*/, refresh()];
                                        case 3:
                                            _a.sent();
                                            return [3 /*break*/, 6];
                                        case 4:
                                            error_3 = _a.sent();
                                            toast(error_3.message || 'Earnings adjustment could not be posted.');
                                            return [3 /*break*/, 6];
                                        case 5:
                                            busy = false;
                                            b.disabled = false;
                                            return [7 /*endfinally*/];
                                        case 6: return [2 /*return*/];
                                    }
                                });
                            });
                        });
                        $('#fx-m-revenue-form').addEventListener('submit', function (event) {
                            return __awaiter(this, void 0, void 0, function () {
                                var f, b, amount, error_4;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            event.preventDefault();
                                            if (busy)
                                                return [2 /*return*/];
                                            busy = true;
                                            f = event.currentTarget, b = f.querySelector('button[type="submit"]');
                                            b.disabled = true;
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 4, 5, 6]);
                                            amount = Number(f.elements.net_revenue.value);
                                            if (!Number.isFinite(amount) || amount < 0 || amount * 100 > Number.MAX_SAFE_INTEGER)
                                                throw new Error('Enter a valid reconciled net advertising revenue amount.');
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_create_revenue_period', { p_start: f.elements.period_start.value, p_end: f.elements.period_end.value, p_net_ad_revenue_minor: Math.round(amount * 100), p_currency_code: f.elements.currency_code.value, p_note: f.elements.note.value.trim() })];
                                        case 2:
                                            _a.sent();
                                            f.reset();
                                            toast('Reconciled revenue period created as a draft. Review the creator pool before finalizing.');
                                            return [4 /*yield*/, refresh()];
                                        case 3:
                                            _a.sent();
                                            return [3 /*break*/, 6];
                                        case 4:
                                            error_4 = _a.sent();
                                            toast(error_4.message || 'Revenue period could not be created.');
                                            return [3 /*break*/, 6];
                                        case 5:
                                            busy = false;
                                            b.disabled = false;
                                            return [7 /*endfinally*/];
                                        case 6: return [2 /*return*/];
                                    }
                                });
                            });
                        });
                        document.querySelector('main').addEventListener('click', function (event) {
                            return __awaiter(this, void 0, void 0, function () {
                                var b, parts, entity, actionName, id, note, transfer, error_5;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            b = event.target.closest('[data-m-action]');
                                            if (!b || busy)
                                                return [2 /*return*/];
                                            parts = b.dataset.mAction.split(':'), entity = parts[0], actionName = parts[1], id = b.dataset.id, note = '';
                                            if (['reject', 'restrict', 'suspend', 'terminate', 'manual_paid', 'resolve', 'dismiss', 'uphold'].indexOf(actionName) >= 0) {
                                                note = window.prompt(actionName === 'reject' ? 'Enter the reason for rejection:' : actionName === 'manual_paid' ? 'Enter the verified manual bank transfer reference / reconciliation note:' : 'Optional administrator note:') || '';
                                                if (actionName === 'reject' && !note.trim())
                                                    return [2 /*return*/];
                                                if (actionName === 'manual_paid' && !note.trim())
                                                    return [2 /*return*/];
                                            }
                                            if (actionName === 'send' && !window.confirm('Send this approved creator payout through Paystack?'))
                                                return [2 /*return*/];
                                            if (actionName === 'finalize' && !window.confirm('Finalize this revenue period and credit creator earnings using qualified Page visitor-days? This action cannot be repeated.'))
                                                return [2 /*return*/];
                                            if (actionName === 'reopen' && !window.confirm('Reopen this application for a fresh eligibility and administrator review?'))
                                                return [2 /*return*/];
                                            if (actionName === 'uphold' && !note.trim())
                                                return [2 /*return*/];
                                            b.disabled = true;
                                            busy = true;
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 19, 20, 21]);
                                            if (!(entity === 'app')) return [3 /*break*/, 3];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_application', { p_application_id: id, p_action: actionName, p_note: note || null })];
                                        case 2:
                                            _a.sent();
                                            return [3 /*break*/, 17];
                                        case 3:
                                            if (!(entity === 'appeal')) return [3 /*break*/, 5];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_appeal', { p_appeal_id: id, p_action: actionName, p_note: note || null })];
                                        case 4:
                                            _a.sent();
                                            return [3 /*break*/, 17];
                                        case 5:
                                            if (!(entity === 'creator')) return [3 /*break*/, 7];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_set_creator', { p_page_id: id, p_action: actionName, p_note: note || null })];
                                        case 6:
                                            _a.sent();
                                            return [3 /*break*/, 17];
                                        case 7:
                                            if (!(entity === 'method')) return [3 /*break*/, 9];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_verify_payout_method', { p_method_id: id, p_action: actionName, p_note: note || null })];
                                        case 8:
                                            _a.sent();
                                            return [3 /*break*/, 17];
                                        case 9:
                                            if (!(entity === 'flag')) return [3 /*break*/, 11];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_resolve_risk', { p_flag_id: id, p_action: actionName, p_note: note || null })];
                                        case 10:
                                            _a.sent();
                                            return [3 /*break*/, 17];
                                        case 11:
                                            if (!(entity === 'payout' && actionName === 'send')) return [3 /*break*/, 13];
                                            return [4 /*yield*/, FX.client.functions.invoke('frnxup-creator-payout', { body: { payout_id: id } })];
                                        case 12:
                                            transfer = _a.sent();
                                            if (transfer.error || (transfer.data && transfer.data.error))
                                                throw new Error((transfer.data && transfer.data.error) || transfer.error.message || 'Paystack transfer could not be started.');
                                            return [3 /*break*/, 17];
                                        case 13:
                                            if (!(entity === 'payout')) return [3 /*break*/, 15];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_payout', { p_payout_id: id, p_action: actionName === 'manual_paid' ? 'mark_paid' : actionName, p_note: note || null })];
                                        case 14:
                                            _a.sent();
                                            return [3 /*break*/, 17];
                                        case 15:
                                            if (!(entity === 'period')) return [3 /*break*/, 17];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_finalize_revenue_period', { p_period_id: id })];
                                        case 16:
                                            _a.sent();
                                            _a.label = 17;
                                        case 17:
                                            toast('Monetization action completed.');
                                            return [4 /*yield*/, refresh()];
                                        case 18:
                                            _a.sent();
                                            return [3 /*break*/, 21];
                                        case 19:
                                            error_5 = _a.sent();
                                            toast(error_5.message || 'Monetization action could not be completed.');
                                            b.disabled = false;
                                            return [3 /*break*/, 21];
                                        case 20:
                                            busy = false;
                                            return [7 /*endfinally*/];
                                        case 21: return [2 /*return*/];
                                    }
                                });
                            });
                        });
                        return [2 /*return*/];
                }
            });
        });
    }
    window.initFrnxupMonetizationAdmin = init;
    window.refreshFrnxupMonetizationAdmin = refresh;
})();
