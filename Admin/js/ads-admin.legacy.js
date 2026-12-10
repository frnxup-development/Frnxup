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
    var $ = function (s) { return document.querySelector(s); }, money = function (k) { return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(k || 0) / 100); };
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
    function dateInputValue(value) {
        if (!value) return '';
        var d = new Date(value);
        if (isNaN(d.getTime())) return '';
        return [d.getFullYear(), ('0' + (d.getMonth() + 1)).slice(-2), ('0' + d.getDate()).slice(-2)].join('-');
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
    function loadCampaigns() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, rows;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        return [4 /*yield*/, FX.client.from('ad_campaigns').select('id,campaign_name,business_id,total_budget_kobo,status,objective,ad_format,created_at,admin_notes,source_post_id,starts_at,ends_at,delivery_destinations,ad_business_accounts(business_name,closed_at,financial_review_required)').order('created_at', { ascending: false }).limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) throw error;
                        rows = (data || []).map(function (c) {
                            var destinations = Array.isArray(c.delivery_destinations) ? c.delivery_destinations : [];
                            var selected = destinations.length === 2 ? 'both' : destinations[0] || '';
                            var showControls = c.status === 'pending_review' || c.status === 'approved';
                            var controls = showControls ? '<div class="fx-ad-approval-controls" data-campaign-controls="' + c.id + '">' +
                                '<label>Feed destination<select data-campaign-destination required>' +
                                '<option value="" ' + (selected ? '' : 'selected') + ' disabled>Choose feed destination</option>' +
                                '<option value="general_live" ' + (selected === 'general_live' ? 'selected' : '') + '>General Live Feed only</option>' +
                                '<option value="creator_feeds" ' + (selected === 'creator_feeds' ? 'selected' : '') + '>Creator Feeds only</option>' +
                                '<option value="both" ' + (selected === 'both' ? 'selected' : '') + '>Both feeds</option></select></label>' +
                                '<small>Approving this campaign also approves its pending advertisement creative(s).</small>' +
                                '<div class="fx-ad-date-grid"><label>Start date<input type="date" data-campaign-start value="' + dateInputValue(c.starts_at) + '" required></label>' +
                                '<label>End date<input type="date" data-campaign-end value="' + dateInputValue(c.ends_at) + '" required></label></div>' +
                                '<button class="admin-action action-green" data-ad-action="campaign:approve" data-id="' + c.id + '">' + (c.status === 'approved' ? 'Update distribution' : 'Approve campaign & publish') + '</button></div>' : '';
                            var placement = destinations.length === 2 ? 'Both feeds' : destinations[0] === 'creator_feeds' ? 'Creator Feeds only' : destinations[0] === 'general_live' ? 'General Live Feed only' : 'Not selected';
                            var schedule = c.starts_at && c.ends_at ? new Date(c.starts_at).toLocaleDateString() + ' – ' + new Date(c.ends_at).toLocaleDateString() : 'Dates not approved';
                            var advertiser = c.ad_business_accounts || {};
                            var actionButtons = controls;
                            if (c.status === 'paused') actionButtons += '<button class="admin-action action-green" data-ad-action="campaign:activate" data-id="' + c.id + '">Resume</button> ';
                            if (c.status === 'approved' || c.status === 'active') actionButtons += '<button class="admin-action action-yellow" data-ad-action="campaign:pause" data-id="' + c.id + '">Pause</button> ';
                            if (['pending_review', 'approved', 'active'].indexOf(c.status) >= 0) actionButtons += '<button class="admin-action action-yellow" data-ad-action="campaign:reject" data-id="' + c.id + '">Reject</button>';
                            else if (!controls && !actionButtons) actionButtons = '—';
                            return '<tr><td><b>' + esc(c.campaign_name) + '</b><br><small>' + esc(c.objective) + ' · ' + esc(c.ad_format) + '</small>' + (c.source_post_id ? '<br><small>Promoted Page post</small>' : '') + '<br><small>' + esc(c.admin_notes || '') + '</small></td>' +
                                '<td>' + esc(advertiser.business_name || '—') + (advertiser.closed_at ? '<br><b>Business closed</b>' : '') + (advertiser.financial_review_required ? '<br><small>Financial review required</small>' : '') + '</td>' +
                                '<td>' + money(c.total_budget_kobo) + '</td><td>' + esc(c.status) + '<br><small>' + esc(placement) + '</small><br><small>' + esc(schedule) + '</small></td><td>' + actionButtons + '</td></tr>';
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
        return __awaiter(this, void 0, void 0, function () { var _a, data, error; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, FX.client.from('ad_campaign_payments').select('id,campaign_id,business_id,amount_kobo,payment_reference,payer_note,status,created_at,ad_business_accounts(business_name),ad_campaigns(campaign_name)').order('created_at', { ascending: false }).limit(100)];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    $('#ad-admin-payments').innerHTML = table(['Payment', 'Business / campaign', 'Reference', 'Status', 'Actions'], (data || []).map(function (p) { var _a, _b; return "<tr><td>".concat(money(p.amount_kobo), "<br><small>").concat(new Date(p.created_at).toLocaleString(), "</small></td><td>").concat(esc(((_a = p.ad_business_accounts) === null || _a === void 0 ? void 0 : _a.business_name) || '—'), "<br>").concat(esc(((_b = p.ad_campaigns) === null || _b === void 0 ? void 0 : _b.campaign_name) || '—'), "</td><td>").concat(esc(p.payment_reference || 'Not supplied')).concat(p.payer_note ? "<br><small>".concat(esc(p.payer_note), "</small>") : '', "</td><td>").concat(esc(p.status), "</td><td>").concat(p.status === 'submitted' || p.status === 'under_review' ? "<button class=\"admin-action action-green\" data-ad-action=\"payment:confirm\" data-id=\"".concat(p.id, "\">Confirm received</button> <button class=\"admin-action action-yellow\" data-ad-action=\"payment:reject\" data-id=\"").concat(p.id, "\">Reject</button>") : '—', "</td></tr>"); }).join(''));
                    return [2 /*return*/];
            }
        }); });
    }
    function loadPerformance() {
        return __awaiter(this, void 0, void 0, function () { var _a, im, cl, ca, error, counts; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, Promise.all([FX.client.from('ad_impressions').select('campaign_id,created_at').limit(10000), FX.client.from('ad_clicks').select('campaign_id,created_at').limit(10000), FX.client.from('ad_campaigns').select('id,campaign_name')])];
                case 1:
                    _a = __read.apply(void 0, [_b.sent(), 3]), im = _a[0], cl = _a[1], ca = _a[2];
                    error = im.error || cl.error || ca.error;
                    if (error)
                        throw error;
                    counts = new Map();
                    (ca.data || []).forEach(function (c) { return counts.set(c.id, { name: c.campaign_name, impressions: 0, clicks: 0 }); });
                    (im.data || []).forEach(function (x) { if (counts.has(x.campaign_id))
                        counts.get(x.campaign_id).impressions++; });
                    (cl.data || []).forEach(function (x) { if (counts.has(x.campaign_id))
                        counts.get(x.campaign_id).clicks++; });
                    $('#ad-admin-performance').innerHTML = table(['Campaign', 'Impressions', 'Clicks', 'CTR'], __spreadArray([], __read(counts.values()), false).map(function (x) { return "<tr><td>".concat(esc(x.name), "</td><td>").concat(x.impressions.toLocaleString(), "</td><td>").concat(x.clicks.toLocaleString(), "</td><td>").concat(x.impressions ? ((x.clicks / x.impressions) * 100).toFixed(2) + '%' : '—', "</td></tr>"); }).join(''));
                    return [2 /*return*/];
            }
        }); });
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
                    $('#ad-admin-stats').innerHTML = "<article><small>Open businesses</small><b>".concat(v.businesses || 0, " <small>(").concat(v.pending_businesses || 0, " pending)</small></b></article><article><small>Closed businesses</small><b>").concat(v.closed_businesses || 0, " <small>(").concat(v.businesses_needing_financial_review || 0, " financial reviews)</small></b></article><article><small>Campaigns / pending review</small><b>").concat(v.pending_campaigns || 0, "</b></article><article><small>Pending payments</small><b>").concat(v.payments_pending || 0, "</b></article><article><small>Confirmed funding</small><b>").concat(money(v.confirmed_funding_kobo), "</b></article><article><small>Media cleanup queued</small><b>").concat(v.media_cleanup_pending || 0, "</b></article>");
                    return [4 /*yield*/, Promise.all([loadSettings(), loadBusinesses(), loadCampaigns(), loadCreatives(), loadPayments(), loadPerformance()])];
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
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, FX.client.from('ad_platform_settings').update({ payment_instructions: String(f.get('payment_instructions')).trim(), minimum_campaign_kobo: Math.round(Number(f.get('minimum')) * 100), updated_by: FX.user.id, updated_at: new Date().toISOString() }).eq('id', true)];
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
                (_b = document.querySelector('main')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function (e) { return __awaiter(void 0, void 0, void 0, function () { var b, _a, entity, action, note, error, err_2; return __generator(this, function (_b) {
                    switch (_b.label) {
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
                            if (entity === 'campaign' && action === 'approve') {
                                var row = b.closest('tr');
                                var destination = row && row.querySelector('[data-campaign-destination]') ? row.querySelector('[data-campaign-destination]').value : '';
                                var startDate = row && row.querySelector('[data-campaign-start]') ? row.querySelector('[data-campaign-start]').value : '';
                                var endDate = row && row.querySelector('[data-campaign-end]') ? row.querySelector('[data-campaign-end]').value : '';
                                if (!destination || !startDate || !endDate) { toast('Choose a feed destination, start date and end date.'); return [2 /*return*/]; }
                                var startAt = new Date(startDate + 'T00:00:00');
                                var endAt = new Date(endDate + 'T23:59:59.999');
                                if (isNaN(startAt.getTime()) || isNaN(endAt.getTime()) || endAt <= startAt) { toast('The campaign end date must be after its start date.'); return [2 /*return*/]; }
                                b.disabled = true;
                                FX.client.rpc('frnxup_ads_admin_approve_campaign', { p_campaign_id: b.dataset.id, p_destination: destination, p_starts_at: startAt.toISOString(), p_ends_at: endAt.toISOString(), p_note: null })
                                    .then(function (result) { if (result.error) throw result.error; return refresh(); })
                                    .then(function () { toast('Campaign and pending creative(s) approved for the selected feed destination(s).'); })
                                    .catch(function (err) { b.disabled = false; toast(err.message || 'Campaign approval failed.'); });
                                return [2 /*return*/];
                            }
                            b.disabled = true;
                            _b.label = 1;
                        case 1:
                            _b.trys.push([1, 7, , 8]);
                            if (!(entity === 'business' && action === 'reconcile')) return [3 /*break*/, 3];
                            return [4 /*yield*/, FX.client.rpc('frnxup_ads_resolve_business_financial_review', { p_business_id: b.dataset.id, p_note: note.trim() })];
                        case 2:
                            error = (_b.sent()).error;
                            if (error)
                                throw error;
                            return [3 /*break*/, 5];
                        case 3: return [4 /*yield*/, review(entity, b.dataset.id, action, note)];
                        case 4:
                            _b.sent();
                            _b.label = 5;
                        case 5: return [4 /*yield*/, refresh()];
                        case 6:
                            _b.sent();
                            toast(entity === 'business' && action === 'reconcile' ? 'Business financial review marked reconciled.' : "".concat(entity, " ").concat(action, " completed."));
                            return [3 /*break*/, 8];
                        case 7:
                            err_2 = _b.sent();
                            b.disabled = false;
                            toast(err_2.message || 'Action could not be completed.');
                            return [3 /*break*/, 8];
                        case 8: return [2 /*return*/];
                    }
                }); }); });
                return [2 /*return*/];
        }
    }); }); };
})();
