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
    var $ = function (s) { return document.querySelector(s); }, money = function (k, c) {
        if (c === void 0) { c = 'NGN'; }
        return new Intl.NumberFormat(c === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: c, maximumFractionDigits: 2 }).format(Number(k || 0) / 100);
    };
    var esc = function (v) { return FX.esc(String(v !== null && v !== void 0 ? v : '')); }, toast = function (m) { var el = $('#admin-toast'); if (!el)
        return; el.textContent = m; el.classList.add('show'); setTimeout(function () { return el.classList.remove('show'); }, 3500); };
    function review(entity_1, id_1, action_1) {
        return __awaiter(this, arguments, void 0, function (entity, id, action, note) {
            var _a, data, error;
            if (note === void 0) { note = ''; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_ads_admin_review', { p_entity: entity, p_id: id, p_action: action, p_note: note || null })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, data];
                }
            });
        });
    }
    function table(headers, rows) { return "<table class=\"admin-table\"><thead><tr>".concat(headers.map(function (x) { return "<th>".concat(x, "</th>"); }).join(''), "</tr></thead><tbody>").concat(rows || '<tr><td colspan="' + headers.length + '">No records found.</td></tr>', "</tbody></table>"); }
    function loadSettings() {
        return __awaiter(this, void 0, void 0, function () { var _a, data, error, f; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, FX.client.from('ad_platform_settings').select('*').eq('id', true).single()];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    f = $('#ad-admin-settings');
                    f.elements.payment_instructions.value = data.payment_instructions || '';
                    f.elements.minimum.value = Number(data.minimum_campaign_kobo || 100000) / 100;
                    f.elements.minimum_usd.value = Number(data.minimum_campaign_usd_cents || 1000) / 100;
                    f.elements.cpm_ngn.value = Number(data.cpm_rate_ngn_kobo_per_1000 || 50000) / 100;
                    f.elements.cpm_usd.value = Number(data.cpm_rate_usd_cents_per_1000 || 500) / 100;
                    f.elements.billing_enabled.checked = data.ads_cpm_billing_enabled !== false;
                    return [2 /*return*/];
            }
        }); });
    }
    function loadBusinesses() {
        return __awaiter(this, void 0, void 0, function () { var _a, data, error; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, FX.client.from('ad_business_accounts').select('id,business_name,business_type,contact_email,contact_phone,verification_status,created_at,closed_at,closure_reason,financial_review_required').order('created_at', { ascending: false }).limit(100)];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    $('#ad-admin-businesses').innerHTML = table(['Business', 'Category', 'Contact', 'Status / financial review', 'Actions'], (data || []).map(function (b) { return "<tr><td><b>".concat(esc(b.business_name), "</b><br><small>").concat(esc(b.id), "</small>").concat(b.closure_reason ? "<br><small>Closure reason: ".concat(esc(b.closure_reason), "</small>") : '', "</td><td>").concat(esc(b.business_type), "</td><td>").concat(esc(b.contact_email || '—'), "<br>").concat(esc(b.contact_phone || ''), "</td><td>").concat(b.closed_at ? "Closed ".concat(new Date(b.closed_at).toLocaleDateString()).concat(b.financial_review_required ? '<br><b>Financial review required</b>' : '') : esc(b.verification_status), "</td><td>").concat(b.closed_at ? (b.financial_review_required ? "<button class=\"admin-action action-green\" data-ad-action=\"business:reconcile\" data-id=\"".concat(b.id, "\">Mark reconciled</button>") : 'Retained for audit') : b.verification_status === 'pending' || b.verification_status === 'rejected' ? "<button class=\"admin-action action-green\" data-ad-action=\"business:approve\" data-id=\"".concat(b.id, "\">Verify</button> <button class=\"admin-action action-yellow\" data-ad-action=\"business:reject\" data-id=\"").concat(b.id, "\">Reject</button>") : b.verification_status === 'verified' ? "<button class=\"admin-action action-yellow\" data-ad-action=\"business:suspend\" data-id=\"".concat(b.id, "\">Suspend</button>") : '—', "</td></tr>"); }).join(''));
                    return [2 /*return*/];
            }
        }); });
    }
    function dateInputValue(value) { if (!value)
        return ''; var d = new Date(value); if (Number.isNaN(d.getTime()))
        return ''; return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
    function loadCampaigns() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('ad_campaigns').select('id,campaign_name,business_id,total_budget_kobo,currency_code,status,objective,ad_format,created_at,admin_notes,source_post_id,starts_at,ends_at,delivery_destinations,ad_business_accounts(business_name,closed_at,financial_review_required)').order('created_at', { ascending: false }).limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        rows = (data || []).map(function (c) {
                            var _a, _b, _c;
                            var placements = Array.isArray(c.delivery_destinations) ? c.delivery_destinations : [];
                            var selected = placements.length === 2 ? 'both' : placements[0] || 'both';
                            var controls = ['pending_review', 'approved'].includes(c.status) ? "<div class=\"fx-ad-approval-controls\" data-campaign-controls=\"".concat(c.id, "\">\n    <label>Feed destination<select data-campaign-destination required>\n     <option value=\"\" ").concat(selected ? '' : 'selected', " disabled>Choose feed destination</option>\n     <option value=\"general_live\" ").concat(selected === 'general_live' ? 'selected' : '', ">General Live Feed only</option>\n     <option value=\"creator_feeds\" ").concat(selected === 'creator_feeds' ? 'selected' : '', ">Creator Feeds only</option>\n     <option value=\"both\" ").concat(selected === 'both' ? 'selected' : '', ">Both feeds</option>\n    </select></label>\n    <small>Approving this campaign also approves its pending advertisement creative(s).</small>\n    <div class=\"fx-ad-date-grid\"><label>Start date<input type=\"date\" data-campaign-start value=\"").concat(dateInputValue(c.starts_at), "\" required></label><label>End date<input type=\"date\" data-campaign-end value=\"").concat(dateInputValue(c.ends_at), "\" required></label></div>\n    <button class=\"admin-action action-green\" data-ad-action=\"campaign:approve\" data-id=\"").concat(c.id, "\">").concat(c.status === 'approved' ? 'Update distribution' : 'Approve campaign & publish', "</button>\n   </div>") : '';
                            var placementLabel = placements.length === 2 ? 'Both feeds' : placements[0] === 'creator_feeds' ? 'Creator Feeds only' : placements[0] === 'general_live' ? 'General Live Feed only' : 'Not selected';
                            var schedule = c.starts_at && c.ends_at ? "".concat(new Date(c.starts_at).toLocaleDateString(), " \u2013 ").concat(new Date(c.ends_at).toLocaleDateString()) : 'Dates not approved';
                            return "<tr><td><b>".concat(esc(c.campaign_name), "</b><br><small>").concat(esc(c.objective), " \u00B7 ").concat(esc(c.ad_format), "</small>").concat(c.source_post_id ? '<br><small>Promoted Page post</small>' : '', "<br><small>").concat(esc(c.admin_notes || ''), "</small></td><td>").concat(esc(((_a = c.ad_business_accounts) === null || _a === void 0 ? void 0 : _a.business_name) || '—')).concat(((_b = c.ad_business_accounts) === null || _b === void 0 ? void 0 : _b.closed_at) ? '<br><b>Business closed</b>' : '').concat(((_c = c.ad_business_accounts) === null || _c === void 0 ? void 0 : _c.financial_review_required) ? '<br><small>Financial review required</small>' : '', "</td><td>").concat(money(c.total_budget_kobo, c.currency_code || 'NGN'), "</td><td>").concat(esc(c.status), "<br><small>").concat(esc(placementLabel), "</small><br><small>").concat(esc(schedule), "</small></td><td>").concat(controls).concat(c.status === 'paused' ? "<button class=\"admin-action action-green\" data-ad-action=\"campaign:activate\" data-id=\"".concat(c.id, "\">Resume</button> ") : '').concat(['approved', 'active'].includes(c.status) ? "<button class=\"admin-action action-yellow\" data-ad-action=\"campaign:pause\" data-id=\"".concat(c.id, "\">Pause</button> ") : '').concat(['pending_review', 'approved', 'active'].includes(c.status) ? "<button class=\"admin-action action-yellow\" data-ad-action=\"campaign:reject\" data-id=\"".concat(c.id, "\">Reject</button>") : '—', "</td></tr>");
                        });
                        $('#ad-admin-campaigns').innerHTML = table(['Campaign', 'Advertiser', 'Budget', 'Status / placement', 'Actions'], rows.join(''));
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadCreatives() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('ad_creatives').select('id,campaign_id,headline,body,media_path,media_type,review_status,review_notes,ad_campaigns(campaign_name)').order('created_at', { ascending: false }).limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, Promise.all((data || []).map(function (c) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b, _c;
                                var _d;
                                return __generator(this, function (_e) {
                                    switch (_e.label) {
                                        case 0:
                                            _a = [__assign({}, c)];
                                            _d = {};
                                            if (!c.media_path) return [3 /*break*/, 4];
                                            if (!String(c.media_path).startsWith('https://')) return [3 /*break*/, 1];
                                            _c = c.media_path;
                                            return [3 /*break*/, 3];
                                        case 1: return [4 /*yield*/, FX.mediaUrl(c.media_path)];
                                        case 2:
                                            _c = _e.sent();
                                            _e.label = 3;
                                        case 3:
                                            _b = (_c);
                                            return [3 /*break*/, 5];
                                        case 4:
                                            _b = '';
                                            _e.label = 5;
                                        case 5: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_d.preview = _b, _d)])))];
                                    }
                                });
                            }); }))];
                    case 2:
                        rows = _b.sent();
                        $('#ad-admin-creatives').innerHTML = table(['Creative', 'Campaign', 'Media', 'Status', 'Actions'], rows.map(function (c) { var _a; return "<tr><td><b>".concat(esc(c.headline), "</b><br>").concat(esc(c.body)).concat(c.review_notes ? "<br><small>Review note: ".concat(esc(c.review_notes), "</small>") : '', "</td><td>").concat(esc(((_a = c.ad_campaigns) === null || _a === void 0 ? void 0 : _a.campaign_name) || c.campaign_id), "</td><td>").concat(c.preview ? "<a href=\"".concat(esc(c.preview), "\" target=\"_blank\" rel=\"noopener\">Preview ").concat(esc(c.media_type), "</a>") : 'Text only', "</td><td>").concat(esc(c.review_status), "</td><td>").concat(c.review_status === 'pending' ? "<button class=\"admin-action action-green\" data-ad-action=\"creative:approve\" data-id=\"".concat(c.id, "\">Approve</button> <button class=\"admin-action action-yellow\" data-ad-action=\"creative:reject\" data-id=\"").concat(c.id, "\">Reject</button>") : '—', "</td></tr>"); }).join(''));
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadPayments() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        return [4 /*yield*/, FX.client.from('ad_campaign_payments').select('id,campaign_id,business_id,amount_kobo,currency_code,payment_method,payment_reference,gateway_reference,payer_note,status,created_at,ad_business_accounts(business_name),ad_campaigns(campaign_name)').order('created_at', { ascending: false }).limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) throw error;
                        rows = (data || []).map(function (p) {
                            var businessName = p.ad_business_accounts && p.ad_business_accounts.business_name || '—';
                            var campaignName = p.ad_campaigns && p.ad_campaigns.campaign_name || '—';
                            var gateway = ['paystack', 'flutterwave', 'monnify', 'opay', 'palmpay', 'payment_hub'].includes(p.payment_method);
                            var openStatus = ['submitted', 'under_review', 'expired', 'failed'].includes(p.status);
                            var action = '—';
                            if (gateway && openStatus) {
                                action = '<button class="admin-action action-green" data-ads-verify-payment data-id="' + esc(p.id) + '">Verify with provider</button><br><small>Server-side verification; do not confirm manually.</small>';
                            } else if (!gateway && ['submitted', 'under_review'].includes(p.status)) {
                                action = '<button class="admin-action action-green" data-ad-action="payment:confirm" data-id="' + esc(p.id) + '">Confirm legacy payment</button> <button class="admin-action action-yellow" data-ad-action="payment:reject" data-id="' + esc(p.id) + '">Reject</button>';
                            }
                            var statusLabel = p.status === 'confirmed' ? 'Verified' : p.status === 'submitted' ? 'Awaiting verification' : p.status === 'under_review' ? 'Under review' : p.status;
                            return '<tr><td>' + money(p.amount_kobo, p.currency_code || 'NGN') + '<br><small>' + esc(p.currency_code || 'NGN') + ' · ' + esc(p.payment_method || 'legacy transfer') + '<br>' + new Date(p.created_at).toLocaleString() + '</small></td><td>' + esc(businessName) + '<br>' + esc(campaignName) + '</td><td>' + esc(p.gateway_reference || p.payment_reference || 'Not supplied') + (p.payer_note ? '<br><small>' + esc(p.payer_note) + '</small>' : '') + '</td><td>' + esc(statusLabel) + '</td><td>' + action + '</td></tr>';
                        }).join('');
                        $('#ad-admin-payments').innerHTML = table(['Payment', 'Business / campaign', 'Reference', 'Status', 'Actions'], rows);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadPerformance() {
        return FX.client.rpc('frnxup_ads_admin_phase4_performance').then(function (result) {
            if (result.error) throw result.error;
            var rows = result.data && result.data.campaigns || [];
            var html = rows.map(function (x) {
                var generalViews = Number(x.general_views || 0);
                var creatorViews = Number(x.creator_views || 0);
                var generalClicks = Number(x.general_clicks || 0);
                var creatorClicks = Number(x.creator_clicks || 0);
                var generalCtr = generalViews ? (generalClicks / generalViews * 100).toFixed(2) + '%' : '—';
                var creatorCtr = creatorViews ? (creatorClicks / creatorViews * 100).toFixed(2) + '%' : '—';
                return '<tr><td><b>' + esc(x.campaign_name || '—') + '</b><br><small>' + esc(x.business_name || '') + ' · ' + esc(x.status || '') + '</small></td>' +
                    '<td>' + Number(x.general_tokens || 0).toLocaleString() + '</td><td>' + Number(x.creator_tokens || 0).toLocaleString() + '</td>' +
                    '<td>' + generalViews.toLocaleString() + '</td><td>' + creatorViews.toLocaleString() + '</td>' +
                    '<td>' + generalClicks.toLocaleString() + '</td><td>' + creatorClicks.toLocaleString() + '</td>' +
                    '<td>' + generalCtr + '</td><td>' + creatorCtr + '</td></tr>';
            }).join('');
            $('#ad-admin-performance').innerHTML = table(
                ['Campaign / advertiser', 'General tokens', 'Creator tokens', 'General verified views', 'Creator verified views', 'General clicks', 'Creator clicks', 'General CTR', 'Creator CTR'],
                html
            );
        }).catch(function (error) {
            console.warn('Phase 4 ad performance report could not be loaded.', error && error.message || error);
            throw error;
        });
    }
    function loadBillingReport() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, campaigns, rows, ngn, usd, billed, historical, entries, ledgerRows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_ads_admin_billing_report')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) throw error;
                        campaigns = data && data.campaigns || [];
                        ngn = Number(data && data.spend_ngn_minor || 0);
                        usd = Number(data && data.spend_usd_cents || 0);
                        billed = Number(data && data.billed_impressions || 0);
                        historical = Number(data && data.historical_unbilled_viewable || 0);
                        entries = data && data.recent_entries || [];
                        rows = campaigns.map(function (c) {
                            var currency = c.currency_code || 'NGN';
                            var balance = Number(c.available_minor || 0);
                            var actions = '<button class="admin-action action-yellow" data-ad-budget-adjust data-id="' + esc(c.campaign_id) + '" data-currency="' + esc(currency) + '">Record refund / credit</button>';
                            return '<tr><td><b>' + esc(c.campaign_name) + '</b><br><small>' + esc(c.business_name || '') + '<br>' + esc(c.status) + '</small></td><td>' + money(c.total_budget_minor, currency) + '</td><td>' + money(c.cpm_rate_minor_per_1000, currency) + ' / 1,000</td><td>' + money(c.spent_minor, currency) + '<br><small>' + Number(c.billed_impressions || 0).toLocaleString() + ' billed views</small></td><td>' + money(balance, currency) + '</td><td>' + money(c.today_spent_minor, currency) + (Number(c.daily_budget_minor || 0) > 0 ? '<br><small>Daily cap ' + money(c.daily_budget_minor, currency) + '</small>' : '<br><small>No daily cap</small>') + '</td><td>' + actions + '</td></tr>';
                        }).join('');
                        ledgerRows = entries.map(function (x) { return '<tr><td>' + new Date(x.created_at).toLocaleString() + '</td><td>' + esc(x.campaign_name || 'Business wallet') + '<br><small>' + esc(x.business_name || '') + '</small></td><td>' + esc(x.entry_type) + '</td><td>' + money(x.amount_minor, x.currency_code || 'NGN') + '</td><td>' + (x.source_impression_id ? '<code>' + esc(x.source_impression_id) + '</code>' : '—') + '</td><td>' + esc(x.description || '') + '</td></tr>'; }).join('');
                        $('#ad-admin-billing').innerHTML = '<div class="fx-ads-stats"><article><small>NGN CPM spend</small><b>' + money(ngn, 'NGN') + '</b></article><article><small>USD CPM spend</small><b>' + money(usd, 'USD') + '</b></article><article><small>Billed impressions</small><b>' + billed.toLocaleString() + '</b></article><article><small>Historical unbilled views</small><b>' + historical.toLocaleString() + '</b></article></div>' + table(['Campaign / advertiser', 'Budget', 'CPM rate', 'Spend / billed impressions', 'Available balance', "Today's spend", 'Finance actions'], rows) + '<h3>Latest financial ledger entries (up to 200)</h3>' + table(['Date', 'Campaign / advertiser', 'Entry', 'Amount', 'Source impression', 'Description'], ledgerRows);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadBillingReconciliation() {
        return FX.client.rpc('frnxup_ads_admin_billing_reconciliation').then(function (result) {
            if (result.error) throw result.error;
            var report = result.data || {};
            var issues = report.issues || [];
            var status = report.status === 'healthy' ? 'No billing integrity issues detected.' : 'Review required: billing integrity exceptions were found.';
            var rows = issues.map(function (x) {
                return '<tr><td><b>' + esc(x.severity || '—') + '</b></td><td>' + esc(x.issue_code || '—') + '</td>' +
                    '<td>' + (x.campaign_id ? '<code>' + esc(x.campaign_id) + '</code>' : '—') + '</td>' +
                    '<td>' + (x.impression_id ? '<code>' + esc(x.impression_id) + '</code>' : '—') + '</td>' +
                    '<td>' + (x.ledger_id ? '<code>' + esc(x.ledger_id) + '</code>' : '—') + '</td>' +
                    '<td><code>' + esc(JSON.stringify(x.details || {})) + '</code></td></tr>';
            }).join('');
            $('#ad-admin-reconciliation').innerHTML = '<div class="fx-ads-stats"><article><small>Audit status</small><b>' + esc(report.status || 'Unavailable') + '</b></article>' +
                '<article><small>Total exceptions</small><b>' + Number(report.issue_count || 0).toLocaleString() + '</b></article>' +
                '<article><small>Critical</small><b>' + Number(report.critical_count || 0).toLocaleString() + '</b></article>' +
                '<article><small>Warnings</small><b>' + Number(report.warning_count || 0).toLocaleString() + '</b></article></div>' +
                '<p class="fx-ads-note">' + status + ' Generated: ' + (report.generated_at ? new Date(report.generated_at).toLocaleString() : '—') +
                '. This report is read-only; it never changes balances, ledger entries or impression records.</p>' +
                table(['Severity', 'Exception', 'Campaign', 'Impression', 'Ledger entry', 'Details'], rows);
        }).catch(function (error) {
            console.warn('Phase 5 billing reconciliation could not be loaded.', error && error.message || error);
            $('#ad-admin-reconciliation').textContent = 'Billing reconciliation unavailable. Apply the Phase 5 SQL migration and refresh this page.';
            throw error;
        });
    }
    function refresh() {
        return __awaiter(this, void 0, void 0, function () { var _a, data, error, v; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, FX.client.rpc('frnxup_ads_admin_summary')];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    v = data || {};
                    $('#ad-admin-stats').innerHTML = "<article><small>Open businesses</small><b>".concat(v.businesses || 0, " <small>(").concat(v.pending_businesses || 0, " pending)</small></b></article><article><small>Closed businesses</small><b>").concat(v.closed_businesses || 0, " <small>(").concat(v.businesses_needing_financial_review || 0, " financial reviews)</small></b></article><article><small>Campaigns / pending review</small><b>").concat(v.pending_campaigns || 0, "</b></article><article><small>Pending payments</small><b>").concat(v.payments_pending || 0, "</b></article><article><small>Confirmed funding \u00B7 NGN</small><b>").concat(money(v.confirmed_funding_ngn_minor || v.confirmed_funding_kobo, 'NGN'), "</b></article><article><small>Confirmed funding \u00B7 USD</small><b>").concat(money(v.confirmed_funding_usd_cents || 0, 'USD'), "</b></article><article><small>Media cleanup queued</small><b>").concat(v.media_cleanup_pending || 0, "</b></article>");
                    return [4 /*yield*/, Promise.all([loadSettings(), loadBusinesses(), loadCampaigns(), loadCreatives(), loadPayments(), loadPerformance(), loadBillingReport(), loadBillingReconciliation()])];
                case 2:
                    _b.sent();
                    return [2 /*return*/];
            }
        }); });
    }
    window.refreshFrnxupAdsAdmin = refresh;
    window.initFrnxupAdsAdmin = function () { return __awaiter(void 0, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, refresh()];
            case 1:
                _c.sent();
                (_a = $('#ad-admin-settings')) === null || _a === void 0 ? void 0 : _a.addEventListener('submit', function (e) { return __awaiter(void 0, void 0, void 0, function () { var f, error, err_1; return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            e.preventDefault();
                            f = new FormData(e.currentTarget);
                            if (f.get('billing_enabled') === 'on' && !window.confirm('Enable CPM billing? Eligible active ads will begin deducting their configured CPM charge from advertiser balances for verified views. Confirm that the CPM rates and live campaigns have been reviewed.'))
                                return [2 /*return*/];
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, FX.client.from('ad_platform_settings').update({ payment_instructions: String(f.get('payment_instructions')).trim(), minimum_campaign_kobo: Math.round(Number(f.get('minimum')) * 100), minimum_campaign_usd_cents: Math.round(Number(f.get('minimum_usd')) * 100), cpm_rate_ngn_kobo_per_1000: Math.round(Number(f.get('cpm_ngn')) * 100), cpm_rate_usd_cents_per_1000: Math.round(Number(f.get('cpm_usd')) * 100), ads_cpm_billing_enabled: f.get('billing_enabled') === 'on', updated_by: FX.user.id, updated_at: new Date().toISOString() }).eq('id', true)];
                        case 2:
                            error = (_a.sent()).error;
                            if (error)
                                throw error;
                            toast('Advertising settings saved.');
                            return [3 /*break*/, 4];
                        case 3:
                            err_1 = _a.sent();
                            toast(err_1.message || 'Settings could not be saved.');
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/];
                    }
                }); }); });
                (_b = document.querySelector('main')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function (e) { return __awaiter(void 0, void 0, void 0, function () { var b, _a, entity, action, note, error, row, destination, start, end, startAt, endAt, error, err_2; var _b, _c, _d; return __generator(this, function (_e) {
                    switch (_e.label) {
                        case 0:
                            b = e.target.closest('[data-ad-action]');
                            if (!b)
                                return [2 /*return*/];
                            _a = __read(b.dataset.adAction.split(':'), 2), entity = _a[0], action = _a[1];
                            note = '';
                            if (action === 'reject' || action === 'suspend' || action === 'pause')
                                note = prompt(action === 'reject' ? 'Enter the reason for this rejection (the advertiser will see it):' : 'Optional note for the audit record:') || '';
                            if (action === 'reject' && !note.trim())
                                return [2 /*return*/];
                            if (action === 'reconcile') {
                                note = prompt('Confirm that outstanding payments, refunds and balances have been checked. Enter the reconciliation note:') || '';
                                if (!note.trim())
                                    return [2 /*return*/];
                            }
                            b.disabled = true;
                            _e.label = 1;
                        case 1:
                            _e.trys.push([1, 9, , 10]);
                            if (!(entity === 'business' && action === 'reconcile')) return [3 /*break*/, 3];
                            return [4 /*yield*/, FX.client.rpc('frnxup_ads_resolve_business_financial_review', { p_business_id: b.dataset.id, p_note: note.trim() })];
                        case 2:
                            error = (_e.sent()).error;
                            if (error)
                                throw error;
                            return [3 /*break*/, 7];
                        case 3:
                            if (!(entity === 'campaign' && action === 'approve')) return [3 /*break*/, 5];
                            row = b.closest('tr'), destination = (_b = row === null || row === void 0 ? void 0 : row.querySelector('[data-campaign-destination]')) === null || _b === void 0 ? void 0 : _b.value, start = (_c = row === null || row === void 0 ? void 0 : row.querySelector('[data-campaign-start]')) === null || _c === void 0 ? void 0 : _c.value, end = (_d = row === null || row === void 0 ? void 0 : row.querySelector('[data-campaign-end]')) === null || _d === void 0 ? void 0 : _d.value;
                            if (!destination || !start || !end)
                                throw new Error('Choose a feed destination, start date and end date.');
                            startAt = new Date(start + 'T00:00:00'), endAt = new Date(end + 'T23:59:59.999');
                            if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime()) || endAt <= startAt)
                                throw new Error('The campaign end date must be after its start date.');
                            return [4 /*yield*/, FX.client.rpc('frnxup_ads_admin_approve_campaign', { p_campaign_id: b.dataset.id, p_destination: destination, p_starts_at: startAt.toISOString(), p_ends_at: endAt.toISOString(), p_note: note || null })];
                        case 4:
                            error = (_e.sent()).error;
                            if (error)
                                throw error;
                            return [3 /*break*/, 7];
                        case 5: return [4 /*yield*/, review(entity, b.dataset.id, action, note)];
                        case 6:
                            _e.sent();
                            _e.label = 7;
                        case 7: return [4 /*yield*/, refresh()];
                        case 8:
                            _e.sent();
                            toast(entity === 'business' && action === 'reconcile' ? 'Business financial review marked reconciled.' : entity === 'campaign' && action === 'approve' ? 'Campaign and pending creative(s) approved for the selected feed destination(s).' : "".concat(entity, " ").concat(action, " completed."));
                            return [3 /*break*/, 10];
                        case 9:
                            err_2 = _e.sent();
                            b.disabled = false;
                            toast(err_2.message || 'Action could not be completed.');
                            return [3 /*break*/, 10];
                        case 10: return [2 /*return*/];
                    }
                }); }); });
                return [2 /*return*/];
        }
    }); }); };
    document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-ads-verify-payment]');
        if (!button) return;
        event.preventDefault();
        var originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'Verifying…';
        FX.client.functions.invoke('frnxup-ads-payment-verify', { body: { payment_id: button.dataset.id } })
            .then(function (result) {
                if (result.error) throw result.error;
                if (result.data && result.data.error) throw new Error(result.data.error);
                var data = result.data || {};
                if (data.verified) toast(data.campaign_status === 'pending_review'
                    ? 'Payment verified. The campaign is now awaiting campaign and creative approval.'
                    : 'Payment verified and recorded.');
                else toast(data.message || 'The provider has not confirmed this payment yet. Check again shortly.');
                return refresh();
            })
            .catch(function (error) { toast(error.message || 'Provider verification could not complete.'); })
            .then(function () { button.disabled = false; button.textContent = originalText; });
    });
    document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-ad-budget-adjust]');
        if (!button) return;
        event.preventDefault();
        var currency = button.dataset.currency || 'NGN';
        var mode = prompt('Enter refund or adjustment. Refund records an external refund already processed; adjustment records a signed credit/debit.', 'adjustment');
        if (!mode) return;
        mode = mode.trim().toLowerCase();
        if (mode !== 'refund' && mode !== 'adjustment') { toast('Choose refund or adjustment.'); return; }
        var raw = prompt(mode === 'refund' ? 'Refund amount (' + currency + ', positive):' : 'Adjustment amount (' + currency + ', use a negative value for a debit):');
        if (raw === null) return;
        var amount = Math.round(Number(raw) * 100);
        if (!Number.isSafeInteger(amount) || amount === 0 || (mode === 'refund' && amount < 0)) { toast('Enter a valid non-zero amount in the campaign currency.'); return; }
        var reason = prompt('Enter the finance/audit reason (at least 8 characters):') || '';
        if (reason.trim().length < 8) { toast('A clear audit reason is required.'); return; }
        button.disabled = true;
        FX.client.rpc('frnxup_ads_admin_budget_adjustment', { p_campaign_id: button.dataset.id, p_entry_type: mode, p_amount_minor: amount, p_reason: reason.trim() })
            .then(function (result) { if (result.error) throw result.error; toast('Financial ledger entry recorded. Complete/retain the external refund evidence separately.'); return refresh(); })
            .catch(function (error) { toast(error.message || 'The financial adjustment could not be recorded.'); })
            .then(function () { button.disabled = false; });
    });
})();
