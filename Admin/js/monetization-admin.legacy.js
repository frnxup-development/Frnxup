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
    var moneyUSD = function (cents) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(cents || 0) / 100); };
    var moneySource = function (minor, currency) {
        currency = currency === 'USD' ? 'USD' : 'NGN';
        return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(Number(minor || 0) / 100);
    };
    var date = function (v) { if (!v)
        return '—'; var d = new Date(v); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString(); };
    var pill = function (v) {
        var value = String(v || 'unknown');
        var tone = /approved|paid|verified|clear|trusted|finalized|monetized|resolved|accepted/.test(value) ? 'good' : /rejected|suspended|terminated|critical|high|failed|restricted|not_eligible/.test(value) ? 'bad' : 'warn';
        return '<span class="fx-m-admin-pill ' + tone + '">' + esc(value.replace(/_/g, ' ')) + '</span>';
    };
    function toast(text) {
        var host = $('#admin-toast');
        if (!host)
            return;
        host.textContent = text;
        host.classList.add('show');
        window.setTimeout(function () { host.classList.remove('show'); }, 3600);
    }
    function table(headers, rows) {
        return '<table class="admin-table fx-m-admin-table"><thead><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows || '<tr><td colspan="' + headers.length + '" class="fx-m-admin-empty">No records found.</td></tr>') + '</tbody></table>';
    }
    function rpc(name, args) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc(name, args || {})];
                    case 1:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        return [2 /*return*/, result.data];
                }
            });
        });
    }
    function action(label, entity, actionName, id, tone) {
        return '<button type="button" class="admin-action ' + (tone || 'action-green') + '" data-m-action="' + esc(entity + ':' + actionName) + '" data-id="' + esc(id) + '">' + esc(label) + '</button>';
    }
    function renderStats() {
        var settings = state.settings || {}, apps = state.applications || [], creators = state.accounts || [];
        var finance = state.usd_finance_summary || {};
        var openApps = apps.filter(function (a) { return ['submitted', 'under_review'].indexOf(a.status) >= 0; }).length;
        $('#fx-m-admin-stats').innerHTML = '<article><small>Programme</small><b>' + (settings.program_enabled ? 'ON' : 'OFF') + '</b><span>' + (settings.applications_open ? 'Applications open' : 'Applications closed') + '</span></article>' +
            '<article><small>Open applications</small><b>' + openApps.toLocaleString() + '</b><span>Submitted or under review</span></article>' +
            '<article><small>Approved creators</small><b>' + creators.filter(function (a) { return a.status === 'approved'; }).length.toLocaleString() + '</b><span>Creator Pages</span></article>' +
            '<article><small>Allocated creator pool</small><b>' + moneyUSD(finance.finalized_creator_pool_usd_cents) + '</b><span>Finalized USD revenue periods</span></article>';
        var notice = $('#fx-m-admin-notice');
        notice.textContent = settings.program_enabled ? (settings.applications_open ? 'The programme is enabled and accepting applications. Creator earnings are USD-only. Reconcile completed Creator Feeds settlements before allocating earnings.' : 'The programme is enabled, but applications are closed. Approved creators may continue to have eligible content reviewed and revenue periods reconciled.') : 'The programme is OFF. Creator applications and new earnings are disabled until an administrator enables the programme. Creator revenue is always denominated in USD.';
    }
    function loadSettingsForm() {
        var s = state.settings || {}, f = $('#fx-m-settings-form');
        f.elements.program_enabled.checked = !!s.program_enabled;
        f.elements.applications_open.checked = !!s.applications_open;
        ['min_page_age_days', 'min_supporters', 'min_qualified_views', 'min_qualified_watch_minutes', 'min_public_posting_days', 'activity_window_days', 'min_viewer_account_age_days', 'creator_pool_percent'].forEach(function (k) {
            f.elements[k].value = s[k] == null ? '' : s[k];
        });
        f.elements.min_supporters.value = s.min_supporters == null ? 500 : s.min_supporters;
        f.elements.min_qualified_watch_minutes.value = s.min_qualified_watch_minutes == null ? 120 : s.min_qualified_watch_minutes;
        f.elements.minimum_payout_usd.value = Number(s.minimum_payout_usd_cents || 5000) / 100;
    }
    function renderApplications() {
        var rows = (state.applications || []).map(function (a) {
            var reqs = (a.eligibility && a.eligibility.requirements || []).map(function (r) { return (r.passed ? '✓ ' : '○ ') + r.label + ': ' + r.current + ' / ' + r.required; }).join('<br>');
            var controls = '<div class="fx-m-admin-actions">' + (['submitted', 'under_review'].indexOf(a.status) >= 0 ? (a.status === 'submitted' ? action('Start review', 'app', 'review', a.id) : '') + action('Approve', 'app', 'approve', a.id) + action('Reject', 'app', 'reject', a.id, 'action-yellow') : 'Decision recorded') + '</div>';
            var profile = '<b>' + esc(a.content_category || 'other').replace(/_/g, ' ') + '</b> · ' + esc(a.content_format || 'mixed') + (a.portfolio_url ? '<br><a href="' + esc(a.portfolio_url) + '" target="_blank" rel="noopener noreferrer">Open portfolio ↗</a>' : '<br><small>No portfolio link supplied</small>');
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td><small>' + esc(a.display_name || a.username || 'Creator') + '</small><br><small>' + date(a.created_at) + '</small></td><td>' + pill(a.status) + '<br><small>' + esc(a.application_note || 'No note supplied') + '</small></td><td><small>' + profile + '</small></td><td><small>' + reqs + '</small></td><td>' + controls + '</td></tr>';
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
    function renderCreators() {
        var rows = (state.accounts || []).map(function (a) {
            var buttons = '<div class="fx-m-admin-actions">';
            if (a.status === 'approved')
                buttons += action('Restrict', 'creator', 'restrict', a.page_id, 'action-yellow') + action('Suspend', 'creator', 'suspend', a.page_id, 'action-yellow') + action('Terminate', 'creator', 'terminate', a.page_id, 'action-red');
            else if (a.status === 'restricted' || a.status === 'suspended')
                buttons += action('Restore', 'creator', 'restore', a.page_id);
            buttons += a.payout_trust_level === 'trusted' ? action('Move to manual review', 'creator', 'manual', a.page_id, 'action-yellow') : action('Mark trusted', 'creator', 'trust', a.page_id);
            buttons += '</div>';
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td>' + pill(a.status) + '<br><small>' + esc(a.status_reason || '') + '</small></td><td>' + pill(a.payout_trust_level) + '<br>' + pill(a.risk_status) + '<br><small>Active flags: ' + Number(a.active_flags || 0) + '</small></td><td>' + date(a.approved_at) + '</td><td>' + buttons + '</td></tr>';
        }).join('');
        $('#fx-m-creators').innerHTML = table(['Creator Page', 'Monetization status', 'Future payout trust / risk', 'Approved', 'Controls'], rows);
    }
    function renderCreatorBalances() {
        var rows = (state.creator_usd_balances || []).map(function (a) {
            var lifetime = Number(a.lifetime_usd_cents || 0), paid = Number(a.paid_usd_cents || 0), reserved = Number(a.reserved_usd_cents || 0);
            var available = Math.max(0, lifetime - paid - reserved);
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td><b>' + moneyUSD(lifetime) + '</b></td><td>' + moneyUSD(available) + '</td><td>' + moneyUSD(reserved) + '</td><td>' + moneyUSD(paid) + '</td></tr>';
        }).join('');
        $('#fx-m-creator-balances').innerHTML = table(['Creator Page', 'Lifetime USD earnings', 'Available USD', 'Reserved USD', 'Paid USD'], rows);
    }
    function renderContentQueue() {
        var rows = (state.content_queue || []).map(function (c) {
            var buttons = '<div class="fx-m-admin-actions">';
            if (c.status === 'under_review')
                buttons += action('Approve for monetization', 'content', 'monetize', c.post_id) + action('Limit', 'content', 'limit', c.post_id, 'action-yellow') + action('Reject', 'content', 'reject', c.post_id, 'action-red');
            else if (c.status === 'monetized')
                buttons += action('Limit', 'content', 'limit', c.post_id, 'action-yellow') + action('Suspend', 'content', 'suspend', c.post_id, 'action-red');
            else if (['limited', 'not_eligible', 'suspended'].indexOf(c.status) >= 0)
                buttons += action('Return to review', 'content', 'restore', c.post_id);
            else
                buttons += '—';
            buttons += '</div>';
            return '<tr><td><b>' + esc(c.page_name) + '</b><br><small>@' + esc(c.username) + '</small><br><small>' + esc(c.page_id) + '</small></td><td><b>' + esc((c.post_body || c.content_type || 'Page content').slice(0, 160)) + '</b><br><small>' + esc(c.content_type || 'content') + ' · ' + date(c.created_at) + '</small></td><td>' + pill(c.status) + '<br><small>' + esc(c.review_note || '') + '</small></td><td>' + Number(c.qualified_ad_impressions || 0).toLocaleString() + ' attributed ad impressions<br>' + Number(c.qualified_unique_viewers || 0).toLocaleString() + ' qualified viewers<br><b>' + Math.floor(Number(c.qualified_watch_seconds || 0) / 60).toLocaleString() + ' viewing minutes</b><br><b>' + moneyUSD(c.lifetime_earned_usd_cents) + ' attributed</b></td><td>' + buttons + '</td></tr>';
        }).join('');
        $('#fx-m-content-queue').innerHTML = table(['Creator Page', 'Content', 'Review status', 'Qualified activity', 'Decision'], rows);
    }
    function renderContentAppeals() {
        var rows = (state.content_appeals || []).map(function (a) {
            var controls = '<div class="fx-m-admin-actions">' + action('Return to fresh review', 'contentappeal', 'restore', a.id) + action('Uphold decision', 'contentappeal', 'uphold', a.id, 'action-yellow') + '</div>';
            return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.post_id) + '</small></td><td>' + pill(a.previous_status) + '<br><small>' + esc(a.appeal_note) + '</small></td><td>' + date(a.created_at) + '</td><td>' + controls + '</td></tr>';
        }).join('');
        $('#fx-m-content-appeals').innerHTML = table(['Creator Page / content', 'Previous decision / evidence', 'Submitted', 'Review'], rows);
    }
    function renderFlags() {
        var rows = (state.risk_flags || []).map(function (f) {
            var controls = f.status === 'active' ? '<div class="fx-m-admin-actions">' + action('Resolve', 'flag', 'resolve', f.id) + action('Dismiss', 'flag', 'dismiss', f.id, 'action-yellow') + '</div>' : '—';
            return '<tr><td><b>' + esc(f.page_name) + '</b><br><small>@' + esc(f.username) + '</small><br><small>' + esc(f.page_id) + '</small></td><td>' + esc(f.reason_code) + '<br>' + pill(f.severity) + '</td><td>' + pill(f.status) + '<br><small>' + esc(f.details) + '</small></td><td>' + date(f.created_at) + '</td><td>' + controls + '</td></tr>';
        }).join('');
        $('#fx-m-risk-flags').innerHTML = table(['Creator Page', 'Reason / severity', 'Investigation', 'Created', 'Action'], rows);
    }
    function renderFinanceSummary() {
        var f = state.usd_finance_summary || {};
        $('#fx-m-usd-finance-summary').innerHTML = '<article><small>Finalized net ad revenue</small><b>' + moneyUSD(f.finalized_net_revenue_usd_cents) + '</b></article>' +
            '<article><small>Draft net ad revenue</small><b>' + moneyUSD(f.draft_net_revenue_usd_cents) + '</b></article>' +
            '<article><small>Finalized creator pool</small><b>' + moneyUSD(f.finalized_creator_pool_usd_cents) + '</b></article>' +
            '<article><small>Allocated to creator ledgers</small><b>' + moneyUSD(f.allocated_usd_cents) + '</b></article>';
    }
    function renderPeriods() {
        var rows = (state.revenue_periods || []).map(function (p) {
            var controls = p.status === 'draft' ? action('Finalize USD allocation', 'period', 'finalize', p.id) : '—';
            var source = moneySource(p.source_net_revenue_minor, p.source_currency_code);
            var fx = p.source_currency_code === 'USD' ? '1.0000000000' : Number(p.fx_rate_to_usd || 0).toFixed(10);
            return '<tr><td><b>' + esc(p.period_start) + ' – ' + esc(p.period_end) + '</b><br>' + pill(p.status) + '</td><td><b>' + moneyUSD(p.net_ad_revenue_usd_cents) + '</b><br><small>Creator-pool currency: USD</small></td><td><b>' + Number(p.creator_pool_percent).toFixed(2) + '% · ' + moneyUSD(p.creator_pool_usd_cents) + '</b></td><td>' + esc(source) + '<br><small>FX USD/source unit: ' + esc(fx) + '</small></td><td><small>' + esc(p.reconciliation_note) + '</small><br><small>' + date(p.created_at) + '</small></td><td>' + controls + '</td></tr>';
        }).join('');
        $('#fx-m-revenue-periods').innerHTML = table(['Period', 'Reconciled net revenue', 'Creator pool', 'Source settlement / FX snapshot', 'Finance note', 'Action'], rows);
    }
    function refresh() {
        return __awaiter(this, void 0, void 0, function () {
            var data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, rpc('frnxup_monetization_admin_overview_v3')];
                    case 1:
                        data = _a.sent();
                        state = data || {};
                        renderStats();
                        loadSettingsForm();
                        renderApplications();
                        renderAppeals();
                        renderCreators();
                        renderCreatorBalances();
                        renderContentQueue();
                        renderContentAppeals();
                        renderFlags();
                        renderFinanceSummary();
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
                                var f, b, usdMinimum, error_1;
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
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_save_settings_v2', {
                                                    p_program_enabled: f.elements.program_enabled.checked,
                                                    p_applications_open: f.elements.applications_open.checked,
                                                    p_automatic_payouts_enabled: false,
                                                    p_paystack_transfers_enabled: false,
                                                    p_min_page_age_days: Number(f.elements.min_page_age_days.value),
                                                    p_min_supporters: Number(f.elements.min_supporters.value),
                                                    p_min_qualified_views: Number(f.elements.min_qualified_views.value),
                                                    p_min_public_posting_days: Number(f.elements.min_public_posting_days.value),
                                                    p_activity_window_days: Number(f.elements.activity_window_days.value),
                                                    p_min_viewer_account_age_days: Number(f.elements.min_viewer_account_age_days.value),
                                                    p_minimum_payout_kobo: Number((state.settings || {}).minimum_payout_kobo || 500000),
                                                    p_creator_pool_percent: Number(f.elements.creator_pool_percent.value),
                                                    p_min_qualified_watch_minutes: Number(f.elements.min_qualified_watch_minutes.value)
                                                })];
                                        case 2:
                                            _a.sent();
                                            usdMinimum = Number(f.elements.minimum_payout_usd.value);
                                            if (!Number.isFinite(usdMinimum) || usdMinimum < 1 || usdMinimum * 100 > Number.MAX_SAFE_INTEGER)
                                                throw new Error('Enter a valid future USD payout minimum.');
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
                                            toast('Integrity flag created. The Page is excluded from allocation while an active flag remains.');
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
                                                throw new Error('Enter a non-zero signed USD adjustment amount.');
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_adjust_earnings', { p_page_id: f.elements.page_id.value.trim(), p_amount_minor: Math.round(amount * 100), p_currency_code: 'USD', p_description: f.elements.description.value.trim() })];
                                        case 2:
                                            _a.sent();
                                            f.reset();
                                            toast('Audited USD creator ledger adjustment posted.');
                                            return [4 /*yield*/, refresh()];
                                        case 3:
                                            _a.sent();
                                            return [3 /*break*/, 6];
                                        case 4:
                                            error_3 = _a.sent();
                                            toast(error_3.message || 'USD ledger adjustment could not be posted.');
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
                        $('#fx-m-revenue-form').elements.source_currency_code.addEventListener('change', function (event) {
                            var fx = $('#fx-m-revenue-form').elements.fx_rate_to_usd;
                            fx.required = event.target.value === 'NGN';
                            fx.disabled = event.target.value === 'USD';
                            fx.value = event.target.value === 'USD' ? '1' : '';
                            $('#fx-m-fx-help').textContent = event.target.value === 'USD' ? 'USD settlements use a fixed rate of 1.0. The reconciled net amount is recorded directly in USD cents.' : 'Enter the approved USD value of one NGN at reconciliation time. This exact snapshot is saved with the period and is not recalculated later.';
                        });
                        $('#fx-m-revenue-form').addEventListener('submit', function (event) {
                            return __awaiter(this, void 0, void 0, function () {
                                var f, b, amount, currency, rate, error_4;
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
                                            amount = Number(f.elements.source_net_revenue.value), currency = f.elements.source_currency_code.value;
                                            if (!Number.isFinite(amount) || amount <= 0 || amount * 100 > Number.MAX_SAFE_INTEGER)
                                                throw new Error('Enter a positive, valid reconciled source-currency amount.');
                                            rate = currency === 'USD' ? 1 : Number(f.elements.fx_rate_to_usd.value);
                                            if (!Number.isFinite(rate) || rate <= 0)
                                                throw new Error('Enter an approved USD-per-NGN exchange-rate snapshot.');
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_create_usd_revenue_period', {
                                                    p_start: f.elements.period_start.value,
                                                    p_end: f.elements.period_end.value,
                                                    p_source_currency_code: currency,
                                                    p_source_net_revenue_minor: Math.round(amount * 100),
                                                    p_fx_rate_to_usd: rate,
                                                    p_note: f.elements.note.value.trim()
                                                })];
                                        case 2:
                                            _a.sent();
                                            f.reset();
                                            f.elements.fx_rate_to_usd.disabled = false;
                                            f.elements.fx_rate_to_usd.required = true;
                                            $('#fx-m-fx-help').textContent = 'For NGN source revenue, enter the approved USD value of one NGN at reconciliation time. This exact snapshot is saved with the period and is not recalculated later. For USD source revenue, the rate is fixed at 1.0.';
                                            toast('USD revenue period created as a draft. Review its source and FX snapshot before finalizing.');
                                            return [4 /*yield*/, refresh()];
                                        case 3:
                                            _a.sent();
                                            return [3 /*break*/, 6];
                                        case 4:
                                            error_4 = _a.sent();
                                            toast(error_4.message || 'USD revenue period could not be created.');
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
                                var button, parts, entity, actionName, id, note, error_5;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            button = event.target.closest('[data-m-action]');
                                            if (!button || busy)
                                                return [2 /*return*/];
                                            parts = button.dataset.mAction.split(':'), entity = parts[0], actionName = parts[1], id = button.dataset.id, note = '';
                                            if (['reject', 'limit', 'suspend', 'uphold', 'resolve', 'dismiss', 'restrict', 'terminate'].indexOf(actionName) >= 0) {
                                                note = window.prompt('Enter the evidence-based administrator note:') || '';
                                                if (['reject', 'uphold'].indexOf(actionName) >= 0 && !note.trim())
                                                    return [2 /*return*/];
                                            }
                                            if (actionName === 'finalize' && !window.confirm('Finalize this USD revenue period and allocate the USD creator pool using verified qualified activity on approved monetized Page content? This is a one-time financial operation.'))
                                                return [2 /*return*/];
                                            if (actionName === 'reopen' && !window.confirm('Return this application to a fresh eligibility and administrator review?'))
                                                return [2 /*return*/];
                                            button.disabled = true;
                                            busy = true;
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 17, 18, 19]);
                                            if (!(entity === 'app')) return [3 /*break*/, 3];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_application', { p_application_id: id, p_action: actionName, p_note: note || null })];
                                        case 2:
                                            _a.sent();
                                            return [3 /*break*/, 15];
                                        case 3:
                                            if (!(entity === 'appeal')) return [3 /*break*/, 5];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_appeal', { p_appeal_id: id, p_action: actionName, p_note: note || null })];
                                        case 4:
                                            _a.sent();
                                            return [3 /*break*/, 15];
                                        case 5:
                                            if (!(entity === 'creator')) return [3 /*break*/, 7];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_set_creator', { p_page_id: id, p_action: actionName, p_note: note || null })];
                                        case 6:
                                            _a.sent();
                                            return [3 /*break*/, 15];
                                        case 7:
                                            if (!(entity === 'flag')) return [3 /*break*/, 9];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_resolve_risk', { p_flag_id: id, p_action: actionName, p_note: note || null })];
                                        case 8:
                                            _a.sent();
                                            return [3 /*break*/, 15];
                                        case 9:
                                            if (!(entity === 'content')) return [3 /*break*/, 11];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_content', { p_post_id: id, p_action: actionName, p_note: note || null })];
                                        case 10:
                                            _a.sent();
                                            return [3 /*break*/, 15];
                                        case 11:
                                            if (!(entity === 'contentappeal')) return [3 /*break*/, 13];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_review_content_appeal', { p_appeal_id: id, p_action: actionName, p_note: note || null })];
                                        case 12:
                                            _a.sent();
                                            return [3 /*break*/, 15];
                                        case 13:
                                            if (!(entity === 'period')) return [3 /*break*/, 15];
                                            return [4 /*yield*/, rpc('frnxup_monetization_admin_finalize_revenue_period', { p_period_id: id })];
                                        case 14:
                                            _a.sent();
                                            _a.label = 15;
                                        case 15:
                                            toast('Monetization action completed.');
                                            return [4 /*yield*/, refresh()];
                                        case 16:
                                            _a.sent();
                                            return [3 /*break*/, 19];
                                        case 17:
                                            error_5 = _a.sent();
                                            toast(error_5.message || 'Monetization action could not be completed.');
                                            button.disabled = false;
                                            return [3 /*break*/, 19];
                                        case 18:
                                            busy = false;
                                            return [7 /*endfinally*/];
                                        case 19: return [2 /*return*/];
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
