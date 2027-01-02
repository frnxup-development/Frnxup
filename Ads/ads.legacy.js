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
    var $ = function (s, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(s);
    };
    var money = function (minor, currency) {
        if (currency === void 0) { currency = 'NGN'; }
        return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: currency === 'USD' ? 'USD' : 'NGN', maximumFractionDigits: 2 }).format(Number(minor || 0) / 100);
    };
    var toast = function (msg) { var el = $('#ads-toast'); if (!el)
        return; el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { return el.classList.remove('show'); }, 4000); };
    var statusLabel = function (s) { return ({ draft: 'Draft', pending_payment: 'Awaiting payment', pending_review: 'Payment confirmed · under review', approved: 'Approved', active: 'Active', paused: 'Paused', completed: 'Completed', rejected: 'Rejected', cancelled: 'Cancelled' }[s] || s || 'Unknown'); };
    var safeUrl = function (value) { if (!value)
        return null; try {
        var u = new URL(value);
        return u.protocol === 'https:' ? u.href : null;
    }
    catch (_) {
        return null;
    } };
    var allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    var allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
    var business = null, campaigns = [], promotedPost = null, previewObjectUrl = null, promotedMediaUrl = '', billingRates = { NGN: 50000, USD: 500 }, campaignMinimums = { NGN: 100000, USD: 1000 };
    function showAlert(message, kind) {
        if (kind === void 0) { kind = 'info'; }
        var el = $('#ads-alert');
        if (!el)
            return;
        el.textContent = message;
        el.className = 'fx-ads-alert ' + kind;
    }
    function setBusinessForm(row) {
        var e_1, _a;
        var form = $('#business-form');
        if (!form)
            return;
        if (!row) {
            form.reset();
            $('#business-save').textContent = 'Register business';
            return;
        }
        try {
            for (var _b = __values(['business_name', 'business_type', 'contact_email', 'contact_phone', 'website_url', 'address']), _c = _b.next(); !_c.done; _c = _b.next()) {
                var key = _c.value;
                if (form.elements[key])
                    form.elements[key].value = row[key] || '';
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_1) throw e_1.error; }
        }
        $('#business-save').textContent = 'Update business profile';
    }
    function loadSettings() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, input;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('ad_platform_settings').select('payment_instructions,minimum_campaign_kobo,minimum_campaign_usd_cents,ads_enabled,cpm_rate_ngn_kobo_per_1000,cpm_rate_usd_cents_per_1000,ads_cpm_billing_enabled').eq('id', true).maybeSingle()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            $('#payment-instructions').textContent = 'Payment instructions are currently unavailable.';
                            return [2 /*return*/];
                        }
                        $('#payment-instructions').textContent = (data === null || data === void 0 ? void 0 : data.payment_instructions) || 'Contact Frnxup support for current advertising payment instructions.';
                        billingRates = { NGN: Number((data === null || data === void 0 ? void 0 : data.cpm_rate_ngn_kobo_per_1000) || 50000), USD: Number((data === null || data === void 0 ? void 0 : data.cpm_rate_usd_cents_per_1000) || 500) };
                        campaignMinimums = { NGN: Number((data === null || data === void 0 ? void 0 : data.minimum_campaign_kobo) || 100000), USD: Number((data === null || data === void 0 ? void 0 : data.minimum_campaign_usd_cents) || 1000) };
                        if ((data === null || data === void 0 ? void 0 : data.ads_cpm_billing_enabled) === false)
                            showAlert('Ads can be delivered and viewable impressions measured without charge. CPM billing remains disabled until Frnxup enables it.', 'info');
                        input = $('#campaign-form [name=total_budget]');
                        if (input && (data === null || data === void 0 ? void 0 : data.minimum_campaign_kobo))
                            input.min = Math.ceil(data.minimum_campaign_kobo / 100);
                        if (input)
                            input.dataset.minimumUsd = String((data === null || data === void 0 ? void 0 : data.minimum_campaign_usd_cents) || 1000);
                        if ((data === null || data === void 0 ? void 0 : data.ads_enabled) === false)
                            showAlert('Frnxup advertising is temporarily paused by the platform administrator. Your existing records remain available.', 'error');
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadBusiness() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, closeButton, locked_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('ad_business_accounts').select('*').is('closed_at', null).maybeSingle()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        business = data || null;
                        closeButton = $('#business-close');
                        if (business) {
                            setBusinessForm(business);
                            locked_1 = business.verification_status === 'verified';
                            $('#business-form').querySelectorAll('input,select').forEach(function (x) { x.disabled = locked_1; });
                            $('#business-save').disabled = locked_1;
                            closeButton.hidden = false;
                            $('#business-status').textContent = business.verification_status;
                            $('#business-status').className = 'fx-ads-pill ' + business.verification_status;
                            $('#campaign-form').querySelectorAll('input,select,textarea,button').forEach(function (x) { x.disabled = false; });
                            showAlert(locked_1 ? 'Your business is verified. You can create, submit and manage campaigns.' : "Business verification status: ".concat(business.verification_status, ". You can prepare drafts, but submission requires verification."), locked_1 ? 'success' : 'info');
                        }
                        else {
                            setBusinessForm(null);
                            closeButton.hidden = true;
                            $('#business-save').disabled = false;
                            $('#business-form').querySelectorAll('input,select').forEach(function (x) { x.disabled = false; });
                            $('#business-status').textContent = 'Not registered';
                            $('#business-status').className = 'fx-ads-pill';
                            $('#campaign-form').querySelectorAll('input,select,textarea,button').forEach(function (x) { x.disabled = true; });
                            showAlert('Register your business first. Frnxup will review your business profile before campaigns can be submitted.', 'info');
                        }
                        syncCtaPicker();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadSummary() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, v, feed, general, creator;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_ads_business_summary')];
                    case 1:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        v = data || {};
                        feed = v.feed_performance || {};
                        general = feed.general_live || {};
                        creator = feed.creator_feeds || {};
                        $('#ads-stats').innerHTML = "<article><small>Campaigns</small><b>".concat(Number(v.campaign_count || 0).toLocaleString(), "</b></article><article><small>Billed impressions</small><b>").concat(Number(v.billed_impressions || 0).toLocaleString(), "</b></article><article><small>Unbilled viewable views</small><b>").concat(Number(v.unbilled_viewable_impressions || 0).toLocaleString(), "</b></article><article><small>Recorded clicks</small><b>").concat(Number(v.clicks || 0).toLocaleString(), "</b></article><article><small>General-feed delivery tokens</small><b>").concat(Number(general.tokens_issued || 0).toLocaleString(), "</b></article><article><small>Creator-feed delivery tokens</small><b>").concat(Number(creator.tokens_issued || 0).toLocaleString(), "</b></article><article><small>General-feed verified views</small><b>").concat(Number(general.viewable_impressions || 0).toLocaleString(), "</b></article><article><small>Creator-feed verified views</small><b>").concat(Number(creator.viewable_impressions || 0).toLocaleString(), "</b></article><article><small>General-feed clicks</small><b>").concat(Number(general.clicks || 0).toLocaleString(), "</b></article><article><small>Creator-feed clicks</small><b>").concat(Number(creator.clicks || 0).toLocaleString(), "</b></article><article><small>Recorded ad spend \u00B7 NGN</small><b>").concat(money((_c = (_b = v.spend_ngn_minor) !== null && _b !== void 0 ? _b : v.spend_kobo) !== null && _c !== void 0 ? _c : 0, 'NGN'), "</b></article><article><small>Recorded ad spend \u00B7 USD</small><b>").concat(money(v.spend_usd_cents || 0, 'USD'), "</b></article><article><small>Ad likes</small><b>").concat(Number(v.likes || 0).toLocaleString(), "</b></article><article><small>Ad comments</small><b>").concat(Number(v.comments || 0).toLocaleString(), "</b></article><article><small>Ad saves</small><b>").concat(Number(v.saves || 0).toLocaleString(), "</b></article><article><small>Ad shares</small><b>").concat(Number(v.shares || 0).toLocaleString(), "</b></article>");
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadCampaigns() {
        return __awaiter(this, void 0, void 0, function () {
            var host, syncError, _a, data, error, _b, billingData, billingError, billingByCampaign;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#campaign-list');
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_sync_my_campaign_payment_statuses')];
                    case 1:
                        syncError = (_c.sent()).error;
                        if (syncError)
                            throw new Error(syncError.message || 'Payment status could not be refreshed. Apply the Frnxup Ads payment-status migration.');
                        return [4 /*yield*/, FX.client.from('ad_campaigns')
                                .select('id,campaign_name,total_budget_kobo,daily_budget_kobo,cpm_rate_minor_per_1000,currency_code,status,objective,ad_format,created_at,admin_notes,source_post_id,ad_creatives(review_status,review_notes),ad_campaign_payments(id,status,amount_kobo,currency_code,payment_method,payment_reference,created_at,reviewed_at)')
                                .order('created_at', { ascending: false })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_business_billing_summary')];
                    case 3:
                        _b = _c.sent(), billingData = _b.data, billingError = _b.error;
                        if (billingError)
                            throw billingError;
                        billingByCampaign = new Map(((billingData === null || billingData === void 0 ? void 0 : billingData.campaigns) || []).map(function (x) { return [x.campaign_id, x]; }));
                        campaigns = (data || []).map(function (c) {
                            var billing = billingByCampaign.get(c.id) || {};
                            return __assign(__assign({}, c), { status: billing.status || c.status, pause_reason: billing.pause_reason || null, billing: billing });
                        });
                        if (!campaigns.length) {
                            host.innerHTML = '<p class="fx-ads-muted">You have not created any campaigns yet.</p>';
                            return [2 /*return*/];
                        }
                        host.innerHTML = campaigns.map(function (c) {
                            var _a, _b, _c, _d, _e;
                            var payments = (c.ad_campaign_payments || []).slice().sort(function (a, b) { return new Date(b.created_at || 0) - new Date(a.created_at || 0); });
                            var currency = c.currency_code || 'NGN';
                            var billing = c.billing || {};
                            var confirmed = Number((_a = billing.funded_minor) !== null && _a !== void 0 ? _a : payments.filter(function (p) { return p.status === 'confirmed' && (p.currency_code || currency) === currency; })
                                .reduce(function (sum, p) { return sum + Number(p.amount_kobo || 0); }, 0));
                            var fundingGap = Number((_b = billing.funding_gap_minor) !== null && _b !== void 0 ? _b : Math.max(0, Number(c.total_budget_kobo || 0) - confirmed));
                            var ledger = billing.recent_entries || [];
                            var spent = Number(billing.spent_minor || 0), available = Number(billing.available_minor || 0);
                            var todaySpent = Number(billing.today_spent_minor || 0);
                            var dailyCap = Number((_d = (_c = c.daily_budget_kobo) !== null && _c !== void 0 ? _c : billing.daily_budget_minor) !== null && _d !== void 0 ? _d : 0);
                            var cpmRate = Number(c.cpm_rate_minor_per_1000 || billing.cpm_rate_minor_per_1000 || billingRates[currency] || 0);
                            var billedViews = Number(billing.billed_impressions || 0);
                            var budgetRemaining = Number((_e = billing.budget_remaining_minor) !== null && _e !== void 0 ? _e : Math.max(0, Number(c.total_budget_kobo || 0) - spent));
                            var billingLine = "<small class=\"fx-ads-billing-progress\">Spent: ".concat(money(spent, currency), " \u00B7 Available: ").concat(money(available, currency), " \u00B7 Budget remaining: ").concat(money(budgetRemaining, currency), " \u00B7 Billed views: ").concat(billedViews.toLocaleString(), " \u00B7 Today: ").concat(money(todaySpent, currency)).concat(dailyCap > 0 ? " / daily cap ".concat(money(dailyCap, currency)) : ' · No daily cap', " \u00B7 CPM: ").concat(money(cpmRate, currency), " / 1,000 verified views</small>");
                            var historyRows = ledger.map(function (x) { return "<small>".concat(FX.esc(x.entry_type), " \u00B7 ").concat(new Date(x.created_at).toLocaleString(), " \u00B7 ").concat(money(x.amount_minor, x.currency_code || currency)).concat(x.description ? " \u00B7 ".concat(FX.esc(x.description)) : '', "</small>"); }).join('');
                            var historyBlock = ledger.length ? "<details class=\"fx-ads-ledger-history\"><summary>Recent financial history (last ".concat(ledger.length, ")</summary>").concat(historyRows, "</details>") : '';
                            var latest = payments[0];
                            var budgetPaused = c.pause_reason === 'budget_exhausted';
                            var manualPaused = c.status === 'paused' && !budgetPaused;
                            var paymentLabel = budgetPaused ? 'Out of budget · Paused' : statusLabel(c.status);
                            if (!budgetPaused && c.status === 'pending_payment') {
                                if ((latest === null || latest === void 0 ? void 0 : latest.status) === 'under_review')
                                    paymentLabel = 'Payment under review';
                                else if (confirmed > 0)
                                    paymentLabel = 'Partially funded · payment verified';
                                else if ((latest === null || latest === void 0 ? void 0 : latest.status) === 'submitted')
                                    paymentLabel = 'Payment submitted · awaiting confirmation';
                                else if ((latest === null || latest === void 0 ? void 0 : latest.status) === 'expired')
                                    paymentLabel = 'Payment attempt expired';
                                else if ((latest === null || latest === void 0 ? void 0 : latest.status) === 'failed')
                                    paymentLabel = 'Payment failed';
                                else
                                    paymentLabel = 'Awaiting payment';
                            }
                            var hasProtectedPayment = payments.some(function (p) { return ['under_review', 'confirmed', 'refunded'].includes(p.status); });
                            var hasOpenPayment = payments.some(function (p) { return ['submitted', 'under_review'].includes(p.status); });
                            var paymentAction = c.status === 'pending_payment' && fundingGap > 0
                                ? (hasOpenPayment ? "<button class=\"button subtle\" type=\"button\" disabled>Payment processing</button>" : "<button class=\"button subtle\" data-pay-campaign=\"".concat(c.id, "\">").concat((latest === null || latest === void 0 ? void 0 : latest.status) === 'failed' || (latest === null || latest === void 0 ? void 0 : latest.status) === 'expired' ? 'Try payment again' : 'Start payment', "</button>"))
                                : '';
                            var verifyAction = latest && ['submitted', 'under_review', 'expired', 'failed'].includes(latest.status)
                                ? "<button class=\"button subtle\" data-verify-payment=\"".concat(latest.id, "\">Refresh payment status</button>") : '';
                            var cancelAction = c.status === 'pending_payment' && !hasProtectedPayment
                                ? "<button class=\"button fx-ads-danger-button fx-ads-cancel-payment\" data-cancel-payment=\"".concat(c.id, "\">Cancel payment process</button>") : '';
                            var fundingLine = confirmed > 0 && c.status === 'pending_payment'
                                ? "<small class=\"fx-ads-funding-progress\">Verified funding: ".concat(money(confirmed, currency), " \u00B7 Still required: ").concat(money(fundingGap, currency), "</small>") : '';
                            var canTopUp = ['active', 'approved', 'paused', 'pending_review'].includes(c.status);
                            var topUpButton = canTopUp && !budgetPaused
                                ? "<button class=\"button subtle\" data-topup-campaign=\"".concat(c.id, "\" ").concat(hasOpenPayment ? 'disabled title="A payment is already awaiting confirmation"' : '', ">").concat(hasOpenPayment ? 'Payment processing' : 'Increase budget', "</button>") : '';
                            var budgetAlert = budgetPaused
                                ? "<div class=\"fx-ads-budget-alert\" role=\"alert\"><strong>Out of budget \u00B7 Ads paused</strong><p>Your campaign has no spendable budget remaining. Top up the campaign to increase its budget and automatically resume delivery after provider confirmation, provided the campaign is still approved, in date and eligible.</p><button class=\"button fx-ads-budget-topup\" data-topup-campaign=\"".concat(c.id, "\" ").concat(hasOpenPayment ? 'disabled' : '', ">").concat(hasOpenPayment ? 'Top-up awaiting confirmation' : 'Top up & resume ads', "</button><a href=\"#campaign-form\">Or create a new campaign with a new budget</a></div>") : '';
                            var manualPauseNote = manualPaused
                                ? "<small class=\"fx-ads-manual-pause-note\">This campaign was paused manually. Adding funds will increase its budget, but it will remain paused until Frnxup reactivates it.</small>" : '';
                            var statusClass = budgetPaused ? 'budget-exhausted' : c.status;
                            return "<article class=\"fx-ads-campaign ".concat(budgetPaused ? 'is-budget-exhausted' : '', "\"><div><h3>").concat(FX.esc(c.campaign_name), "</h3><p>").concat(FX.esc(c.objective), " \u00B7 ").concat(FX.esc(String(c.ad_format || '').replaceAll('_', ' ')), " \u00B7 ").concat(new Date(c.created_at).toLocaleDateString(), "</p>").concat(c.source_post_id ? '<span class="fx-ads-source-tag">Promoted Page post</span>' : '').concat(c.admin_notes ? "<small class=\"fx-ads-campaign-note\">Frnxup review: ".concat(FX.esc(c.admin_notes), "</small>") : '').concat((c.ad_creatives || []).filter(function (x) { return x.review_notes; }).map(function (x) { return "<small class=\"fx-ads-campaign-note\">Creative review: ".concat(FX.esc(x.review_notes), "</small>"); }).join('')).concat(fundingLine).concat(manualPauseNote).concat(billingLine).concat(budgetAlert).concat(historyBlock, "</div><div class=\"fx-ads-campaign-side\"><b>").concat(money(c.total_budget_kobo, currency), "</b><span class=\"fx-ads-pill ").concat(FX.esc(statusClass), "\">").concat(FX.esc(paymentLabel), "</span>").concat(c.status === 'draft' || c.status === 'rejected' ? "<button class=\"button subtle\" data-submit-campaign=\"".concat(c.id, "\">Submit campaign</button>") : '').concat(verifyAction).concat(paymentAction).concat(topUpButton).concat(cancelAction).concat(['active', 'approved', 'pending_review'].includes(c.status) ? "<button class=\"button subtle\" data-pause-campaign=\"".concat(c.id, "\">Pause campaign</button>") : '', "</div></article>");
                        }).join('');
                        return [2 /*return*/];
                }
            });
        });
    }
    function saveBusiness(event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, f, payload, button, result, e_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        form = event.currentTarget, f = new FormData(form);
                        payload = { owner_user_id: FX.user.id, business_name: String(f.get('business_name')).trim(), business_type: String(f.get('business_type')), contact_email: String(f.get('contact_email') || '').trim() || null, contact_phone: String(f.get('contact_phone') || '').trim() || null, website_url: safeUrl(String(f.get('website_url') || '')), address: String(f.get('address') || '').trim() || null };
                        button = $('#business-save');
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 8, 9, 10]);
                        result = void 0;
                        if (!business) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('ad_business_accounts').update(payload).eq('id', business.id).select().single()];
                    case 2:
                        result = _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('ad_business_accounts').insert(payload).select().single()];
                    case 4:
                        result = _a.sent();
                        _a.label = 5;
                    case 5:
                        if (result.error)
                            throw result.error;
                        business = result.data;
                        setBusinessForm(business);
                        return [4 /*yield*/, loadBusiness()];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, loadSummary()];
                    case 7:
                        _a.sent();
                        toast('Business profile saved. It is awaiting Frnxup verification.');
                        return [3 /*break*/, 10];
                    case 8:
                        e_2 = _a.sent();
                        toast(e_2.message || 'Business profile could not be saved.');
                        return [3 /*break*/, 10];
                    case 9:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function closeBusiness() {
        return __awaiter(this, void 0, void 0, function () {
            var accepted, reason, button, _a, data, error, e_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!business)
                            return [2 /*return*/];
                        accepted = confirm('Close this Frnxup advertiser business? Its active advertisements will stop and its campaigns will be paused or cancelled. Financial and campaign records will be retained. You can register another business later.');
                        if (!accepted)
                            return [2 /*return*/];
                        reason = prompt('Optional reason for closing this business:') || '';
                        button = $('#business-close');
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_close_business', { p_reason: reason.trim() || null })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        business = null;
                        return [4 /*yield*/, Promise.all([loadBusiness(), loadSummary(), loadCampaigns()])];
                    case 3:
                        _b.sent();
                        showAlert((data === null || data === void 0 ? void 0 : data.financial_review_required) ? 'Business closed. Any funded balances and payment records have been flagged for Frnxup administrator review.' : 'Business closed. Your historical campaign and payment records have been retained.', 'success');
                        toast('Your advertiser business has been closed.');
                        return [3 /*break*/, 6];
                    case 4:
                        e_3 = _b.sent();
                        toast(e_3.message || 'Business could not be closed.');
                        return [3 /*break*/, 6];
                    case 5:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function clearCreativePreview() {
        if (previewObjectUrl)
            URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = null;
        var host = $('#creative-preview');
        if (host)
            host.replaceChildren();
    }
    function syncCtaPicker() {
        var select = $('#campaign-cta-select');
        var host = $('#ads-cta-picker');
        if (!select || !host || !window.FXAdCta)
            return;
        host.querySelectorAll('[data-cta-value]').forEach(function (button) {
            var selected = button.dataset.ctaValue === select.value;
            button.setAttribute('aria-pressed', selected ? 'true' : 'false');
            button.classList.toggle('is-selected', selected);
            button.disabled = select.disabled;
        });
    }
    function initCtaPicker() {
        var select = $('#campaign-cta-select');
        var host = $('#ads-cta-picker');
        if (!select || !host || !window.FXAdCta)
            return;
        var current = select.value || 'Learn more';
        select.innerHTML = window.FXAdCta.options.map(function (item) { return '<option value="' + window.FXAdCta.escapeHtml(item.label) + '">' + window.FXAdCta.escapeHtml(item.label) + '</option>'; }).join('');
        select.value = window.FXAdCta.options.some(function (item) { return item.label === current; }) ? current : 'Learn more';
        host.replaceChildren();
        window.FXAdCta.options.forEach(function (item) {
            var button = document.createElement('button');
            button.type = 'button';
            button.className = 'fx-ads-cta-option';
            button.dataset.ctaValue = item.label;
            button.setAttribute('aria-label', item.label);
            button.setAttribute('aria-pressed', item.label === select.value ? 'true' : 'false');
            button.innerHTML = window.FXAdCta.buttonMarkup(item.label, 'fx-ads-picker');
            button.addEventListener('click', function () {
                if (select.disabled)
                    return;
                select.value = item.label;
                syncCtaPicker();
                renderCreativePreview();
            });
            host.append(button);
        });
        syncCtaPicker();
    }
    function createPreviewDevice(device, mediaUrl, mediaType, form, label) {
        var pane = document.createElement('section');
        pane.className = 'fx-ads-preview-device fx-ads-preview-device--' + device;
        var heading = document.createElement('h4');
        heading.textContent = device === 'desktop' ? 'Desktop feed preview' : 'Mobile feed preview';
        pane.append(heading);
        var frame = document.createElement('div');
        frame.className = device === 'mobile' ? 'fx-ads-preview-phone' : 'fx-ads-preview-desktop-frame';
        var card = document.createElement('article');
        card.className = 'fx-ads-feed-preview fx-ads-feed-preview--' + device;
        var top = document.createElement('div');
        top.className = 'fx-ads-feed-preview-head';
        var identity = document.createElement('div');
        identity.className = 'fx-ads-preview-identity';
        var businessName = document.createElement('b');
        businessName.textContent = (business && business.business_name) || 'Your business';
        var sponsored = document.createElement('small');
        sponsored.textContent = 'Sponsored · Public';
        identity.append(businessName, sponsored);
        var more = document.createElement('span');
        more.className = 'fx-ads-preview-more';
        more.textContent = '•••';
        top.append(identity, more);
        card.append(top);
        if (mediaUrl) {
            var media = document.createElement(mediaType === 'video' ? 'video' : 'img');
            media.src = mediaUrl;
            media.className = 'fx-ads-preview-media';
            if (media.tagName === 'VIDEO') {
                media.controls = true;
                media.playsInline = true;
            }
            else
                media.alt = 'Advertisement creative preview';
            card.append(media);
        }
        else {
            var placeholder = document.createElement('div');
            placeholder.className = 'fx-ads-preview-placeholder';
            placeholder.textContent = 'Your advertisement image or video will appear here';
            card.append(placeholder);
        }
        var copy = document.createElement('div');
        copy.className = 'fx-ads-feed-preview-copy';
        var headline = document.createElement('b');
        headline.textContent = form.elements.headline.value.trim() || 'Your advertisement headline';
        var body = document.createElement('p');
        body.textContent = form.elements.body.value.trim() || 'Your advertisement text will appear here.';
        copy.append(headline, body);
        card.append(copy);
        var cta = document.createElement('span');
        cta.className = 'fx-ads-feed-preview-cta';
        cta.innerHTML = window.FXAdCta ? window.FXAdCta.buttonMarkup(label, 'fx-ads-preview-cta') : label;
        card.append(cta);
        var actions = document.createElement('div');
        actions.className = 'fx-ads-preview-actions';
        actions.innerHTML = '<span>♡ Like</span><span>Comment</span><span>Share</span>';
        card.append(actions);
        frame.append(card);
        pane.append(frame);
        return pane;
    }
    function renderCreativePreview() {
        var _a, _b;
        var host = $('#creative-preview');
        if (!host)
            return;
        if (previewObjectUrl)
            URL.revokeObjectURL(previewObjectUrl);
        previewObjectUrl = null;
        host.replaceChildren();
        var form = $('#campaign-form');
        var file = (_b = (_a = $('#creative-file')) === null || _a === void 0 ? void 0 : _a.files) === null || _b === void 0 ? void 0 : _b[0];
        var mediaUrl = promotedMediaUrl;
        var mediaType = String(form.elements.media_type.value || 'image');
        if (file && file.size) {
            previewObjectUrl = URL.createObjectURL(file);
            mediaUrl = previewObjectUrl;
            mediaType = file.type.startsWith('video/') ? 'video' : 'image';
        }
        var label = form.elements.call_to_action.value || 'Learn more';
        var previews = document.createElement('div');
        previews.className = 'fx-ads-preview-duo';
        previews.append(createPreviewDevice('desktop', mediaUrl, mediaType, form, label), createPreviewDevice('mobile', mediaUrl, mediaType, form, label));
        host.append(previews);
        var foot = document.createElement('small');
        foot.className = 'fx-ads-preview-caption';
        foot.textContent = 'Live preview · Changes to your headline, text, media and button are reflected here. This preview does not publish or charge you.';
        host.append(foot);
        if (file && file.size) {
            var name = document.createElement('small');
            name.textContent = file.name + ' · ' + (file.size / 1024 / 1024).toFixed(1) + ' MB';
            host.append(name);
        }
    }
    function previewCreativeFile() {
        var _a, _b, _c;
        var file = (_b = (_a = $('#creative-file')) === null || _a === void 0 ? void 0 : _a.files) === null || _b === void 0 ? void 0 : _b[0];
        var form = $('#campaign-form');
        if (file && allowedVideoTypes.includes(file.type)) {
            form.elements.media_type.value = 'video';
            form.elements.ad_format.value = 'feed_video';
        }
        else if (file && allowedImageTypes.includes(file.type)) {
            form.elements.media_type.value = 'image';
            form.elements.ad_format.value = 'feed_image';
        }
        else if (!file && ((_c = promotedPost === null || promotedPost === void 0 ? void 0 : promotedPost.post) === null || _c === void 0 ? void 0 : _c.media_path)) {
            var type = String(promotedPost.post.media_type || '').toLowerCase() === 'video' ? 'video' : 'image';
            form.elements.media_type.value = type;
            form.elements.ad_format.value = type === 'video' ? 'feed_video' : 'feed_image';
        }
        else if (!file) {
            form.elements.media_type.value = 'image';
            form.elements.ad_format.value = 'feed_text';
        }
        renderCreativePreview();
    }
    function loadPromotedPost() {
        return __awaiter(this, void 0, void 0, function () {
            var postId, banner, _a, post, postError, _b, pageRow, pageError, form, type, url, error_1;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        postId = new URLSearchParams(location.search).get('promote_post');
                        if (!postId)
                            return [2 /*return*/];
                        banner = $('#promote-post-banner');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, FX.client.from('posts')
                                .select('id,user_id,page_id,body,media_path,media_type,status,visibility')
                                .eq('id', postId).eq('user_id', FX.user.id).eq('status', 'published').eq('visibility', 'public').maybeSingle()];
                    case 2:
                        _a = _c.sent(), post = _a.data, postError = _a.error;
                        if (postError)
                            throw postError;
                        if (!(post === null || post === void 0 ? void 0 : post.page_id))
                            throw new Error('Only your own published public Frnxup Page posts can be promoted.');
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .select('id,name,slug,owner_user_id,status,visibility_mode').eq('id', post.page_id)
                                .eq('owner_user_id', FX.user.id).eq('status', 'active').eq('visibility_mode', 'public').maybeSingle()];
                    case 3:
                        _b = _c.sent(), pageRow = _b.data, pageError = _b.error;
                        if (pageError)
                            throw pageError;
                        if (!pageRow)
                            throw new Error('The Page must be active and public before one of its posts can be promoted.');
                        promotedPost = { post: post, page: pageRow };
                        form = $('#campaign-form');
                        form.elements.campaign_name.value = "".concat(pageRow.name, " - boosted post").slice(0, 120);
                        form.elements.headline.value = (String(post.body || '').trim().split(/\r?\n/)[0] || "Update from ".concat(pageRow.name)).slice(0, 100);
                        form.elements.body.value = String(post.body || '').slice(0, 500);
                        form.elements.destination_url.value = "".concat(location.origin, "/Pages/page.html?slug=").concat(encodeURIComponent(pageRow.slug));
                        if (!post.media_path) return [3 /*break*/, 5];
                        form.elements.media_path.value = post.media_path;
                        type = String(post.media_type || '').toLowerCase() === 'video' ? 'video' : 'image';
                        form.elements.media_type.value = type;
                        form.elements.ad_format.value = type === 'video' ? 'feed_video' : 'feed_image';
                        return [4 /*yield*/, FX.mediaUrl(post.media_path)];
                    case 4:
                        url = _c.sent();
                        if (url) {
                            promotedMediaUrl = url;
                            renderCreativePreview();
                        }
                        return [3 /*break*/, 6];
                    case 5:
                        form.elements.ad_format.value = 'feed_text';
                        form.elements.media_type.value = 'image';
                        _c.label = 6;
                    case 6:
                        banner.hidden = false;
                        banner.innerHTML = "<b>Promoting a Page post: ".concat(FX.esc(pageRow.name), "</b><span>Your post text, image/video and Page destination have been pre-filled. Review them and choose a budget and audience. The original Page post will not be changed.</span>");
                        showAlert('Your Page post is ready to promote. Confirm the creative, budget, audience and dates before saving the campaign draft.', 'success');
                        return [3 /*break*/, 8];
                    case 7:
                        error_1 = _c.sent();
                        promotedPost = null;
                        banner.hidden = false;
                        banner.textContent = error_1.message || 'The selected Page post could not be loaded for promotion.';
                        showAlert(error_1.message || 'The selected Page post could not be loaded for promotion.', 'error');
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function createCampaign(event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, f, currency, amount, dailyBudget, minNgn, minUsd, minimum, start, end, url, file, mediaPath, mediaType, uploadedPath, button, type, format, _a, c, error, creativeError, next, e_4, _1;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        event.preventDefault();
                        if (!business) {
                            toast('Register a business first.');
                            return [2 /*return*/];
                        }
                        if (business.verification_status !== 'verified') {
                            toast('Your business must be verified before campaign creation.');
                            return [2 /*return*/];
                        }
                        form = event.currentTarget, f = new FormData(form);
                        currency = String(f.get('currency_code') || 'NGN').toUpperCase();
                        amount = Math.round(Number(f.get('total_budget')) * 100);
                        dailyBudget = Math.round(Number(f.get('daily_budget') || 0) * 100);
                        if (!Number.isFinite(dailyBudget) || dailyBudget < 0 || dailyBudget > amount) {
                            toast('Daily spending cap must be zero or less than or equal to the total campaign budget.');
                            return [2 /*return*/];
                        }
                        minNgn = 100000, minUsd = Number(((_b = $('#campaign-form [name=total_budget]')) === null || _b === void 0 ? void 0 : _b.dataset.minimumUsd) || 1000);
                        minimum = currency === 'USD' ? minUsd : minNgn;
                        if (!['NGN', 'USD'].includes(currency) || !Number.isFinite(amount) || amount < minimum) {
                            toast(currency === 'USD' ? 'Minimum campaign budget is $' + (minUsd / 100).toFixed(2) + '.' : 'Minimum campaign budget is ₦1,000.');
                            return [2 /*return*/];
                        }
                        start = f.get('starts_at') ? new Date(f.get('starts_at') + 'T00:00:00').toISOString() : null;
                        end = f.get('ends_at') ? new Date(f.get('ends_at') + 'T23:59:59').toISOString() : null;
                        if (start && end && new Date(end) <= new Date(start)) {
                            toast('End date must be after start date.');
                            return [2 /*return*/];
                        }
                        url = safeUrl(String(f.get('destination_url') || ''));
                        if (!url) {
                            toast('Add a valid HTTPS destination URL for this ad button.');
                            $('#campaign-form [name=destination_url]').focus();
                            return [2 /*return*/];
                        }
                        if (window.FXAdCta) {
                            var ctaIssue = window.FXAdCta.validateDestination(String(f.get('call_to_action') || 'Learn more'), url);
                            if (ctaIssue) {
                                toast(ctaIssue);
                                $('#campaign-form [name=destination_url]').focus();
                                return [2 /*return*/];
                            }
                        }
                        file = f.get('creative_file');
                        mediaPath = String(f.get('media_path') || '').trim();
                        mediaType = String(f.get('media_type') || 'image');
                        uploadedPath = null;
                        button = $('#campaign-create');
                        button.disabled = true;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 9, 14, 15]);
                        if (!(file && file.size)) return [3 /*break*/, 3];
                        type = String(file.type || '').toLowerCase();
                        if (allowedImageTypes.includes(type)) {
                            if (file.size > 10 * 1024 * 1024)
                                throw new Error('Images must be 10 MB or smaller.');
                            mediaType = 'image';
                        }
                        else if (allowedVideoTypes.includes(type)) {
                            if (file.size > 50 * 1024 * 1024)
                                throw new Error('Videos must be 50 MB or smaller.');
                            mediaType = 'video';
                        }
                        else
                            throw new Error('Choose a JPG, PNG, WEBP or GIF image, or an MP4, WEBM or MOV video.');
                        $('#creative-upload-progress').hidden = false;
                        return [4 /*yield*/, FX.upload(file, 'ads')];
                    case 2:
                        uploadedPath = _d.sent();
                        mediaPath = uploadedPath;
                        _d.label = 3;
                    case 3:
                        format = String(f.get('ad_format'));
                        if (mediaPath)
                            format = mediaType === 'video' ? 'feed_video' : 'feed_image';
                        else
                            format = 'feed_text';
                        if (format === 'feed_image' && (!mediaPath || mediaType !== 'image'))
                            throw new Error('Image campaigns need an image creative.');
                        if (format === 'feed_video' && (!mediaPath || mediaType !== 'video'))
                            throw new Error('Video campaigns need a video creative.');
                        return [4 /*yield*/, FX.client.from('ad_campaigns').insert({
                                business_id: business.id, owner_user_id: FX.user.id, campaign_name: String(f.get('campaign_name')).trim(),
                                objective: String(f.get('objective')), ad_format: format, destination_url: url,
                                target_country: String(f.get('target_country') || 'Nigeria').trim(), target_state: String(f.get('target_state') || '').trim() || null,
                                target_category: String(f.get('target_category') || '').trim() || null, total_budget_kobo: amount, daily_budget_kobo: dailyBudget, currency_code: currency,
                                starts_at: start, ends_at: end, status: 'draft', source_post_id: ((_c = promotedPost === null || promotedPost === void 0 ? void 0 : promotedPost.post) === null || _c === void 0 ? void 0 : _c.id) || null
                            }).select().single()];
                    case 4:
                        _a = _d.sent(), c = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, FX.client.from('ad_creatives').insert({
                                campaign_id: c.id, headline: String(f.get('headline')).trim(), body: String(f.get('body') || '').trim(),
                                media_path: mediaPath || null, media_type: mediaType, call_to_action: String(f.get('call_to_action')),
                                destination_url: url
                            })];
                    case 5:
                        creativeError = (_d.sent()).error;
                        if (!creativeError) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.client.from('ad_campaigns').delete().eq('id', c.id)];
                    case 6:
                        _d.sent();
                        throw creativeError;
                    case 7: return [4 /*yield*/, loadCampaigns()];
                    case 8:
                        _d.sent();
                        if (promotedPost) {
                            promotedPost = null;
                            $('#promote-post-banner').hidden = true;
                            next = new URL(location.href);
                            next.searchParams.delete('promote_post');
                            next.searchParams.delete('page_id');
                            history.replaceState({}, '', next.pathname + next.search);
                        }
                        form.reset();
                        promotedMediaUrl = '';
                        syncCtaPicker();
                        renderCreativePreview();
                        $('#creative-upload-progress').hidden = true;
                        toast('Campaign draft saved. Submit it when ready.');
                        return [3 /*break*/, 15];
                    case 9:
                        e_4 = _d.sent();
                        if (!uploadedPath) return [3 /*break*/, 13];
                        _d.label = 10;
                    case 10:
                        _d.trys.push([10, 12, , 13]);
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove([uploadedPath])];
                    case 11:
                        _d.sent();
                        return [3 /*break*/, 13];
                    case 12:
                        _1 = _d.sent();
                        return [3 /*break*/, 13];
                    case 13:
                        toast(e_4.message || 'Campaign could not be created.');
                        return [3 /*break*/, 15];
                    case 14:
                        $('#creative-upload-progress').hidden = true;
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 15: return [2 /*return*/];
                }
            });
        });
    }
    function loadPaymentMethods(currency) {
        return __awaiter(this, void 0, void 0, function () {
            var select, _a, data, error, methods;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        select = $('#payment-method');
                        select.innerHTML = '<option value="">Loading available methods…</option>';
                        return [4 /*yield*/, FX.client.functions.invoke('frnxup-payment-methods', { method: 'GET' })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (data === null || data === void 0 ? void 0 : data.error)
                            throw new Error(data.error);
                        methods = ((data === null || data === void 0 ? void 0 : data.methods) || []).filter(function (m) { return (m.currencies || []).includes(currency); });
                        if (!methods.length) {
                            select.innerHTML = '<option value="">No payment method is currently available for ' + FX.esc(currency) + '</option>';
                            $('#payment-continue').disabled = true;
                            $('#payment-method-description').textContent = 'Frnxup has not enabled a configured provider for this currency yet. Contact support; do not transfer funds to unofficial accounts.';
                            return [2 /*return*/];
                        }
                        select.innerHTML = '<option value="">Choose a payment method</option>' + methods.map(function (m) { return '<option value="' + FX.esc(m.id) + '" data-description="' + FX.esc(m.description || '') + '">' + FX.esc(m.label) + '</option>'; }).join('');
                        $('#payment-continue').disabled = false;
                        $('#payment-method-description').textContent = 'Choose a secure provider checkout. Available methods are limited to the selected currency.';
                        return [2 /*return*/];
                }
            });
        });
    }
    function verifyCampaignPayment(input) {
        return __awaiter(this, void 0, void 0, function () {
            var wantedId, wantedReference, payment, campaigns_1, campaigns_1_1, campaign;
            var e_5, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([loadSummary(), loadCampaigns()])];
                    case 1:
                        _b.sent();
                        wantedId = (input === null || input === void 0 ? void 0 : input.payment_id) ? String(input.payment_id) : '';
                        wantedReference = (input === null || input === void 0 ? void 0 : input.reference) ? String(input.reference) : '';
                        payment = null;
                        try {
                            for (campaigns_1 = __values(campaigns), campaigns_1_1 = campaigns_1.next(); !campaigns_1_1.done; campaigns_1_1 = campaigns_1.next()) {
                                campaign = campaigns_1_1.value;
                                payment = (campaign.ad_campaign_payments || []).find(function (p) {
                                    return (wantedId && p.id === wantedId) || (wantedReference && p.payment_reference === wantedReference);
                                });
                                if (payment)
                                    break;
                            }
                        }
                        catch (e_5_1) { e_5 = { error: e_5_1 }; }
                        finally {
                            try {
                                if (campaigns_1_1 && !campaigns_1_1.done && (_a = campaigns_1.return)) _a.call(campaigns_1);
                            }
                            finally { if (e_5) throw e_5.error; }
                        }
                        if ((payment === null || payment === void 0 ? void 0 : payment.status) === 'confirmed') {
                            showAlert('Payment confirmed by Frnxup. Your campaign funding and budget have been updated.', 'success');
                            toast('Campaign payment confirmed.');
                            return [2 /*return*/, { verified: true, status: 'confirmed' }];
                        }
                        if ((payment === null || payment === void 0 ? void 0 : payment.status) === 'under_review') {
                            showAlert('The provider response needs finance review. The campaign budget has not been increased yet.', 'error');
                            return [2 /*return*/, { verified: false, status: 'under_review' }];
                        }
                        if ((payment === null || payment === void 0 ? void 0 : payment.status) === 'failed' || (payment === null || payment === void 0 ? void 0 : payment.status) === 'expired' || (payment === null || payment === void 0 ? void 0 : payment.status) === 'rejected') {
                            showAlert('This payment was not confirmed. You can start another secure checkout from the campaign card.', 'error');
                            return [2 /*return*/, { verified: false, status: payment.status }];
                        }
                        showAlert('We have not received provider confirmation yet. Your campaign budget will update automatically after the signed provider confirmation is processed. Refresh again shortly.', 'info');
                        return [2 /*return*/, { verified: false, status: (payment === null || payment === void 0 ? void 0 : payment.status) || 'pending' }];
                }
            });
        });
    }
    function openPayment(id, increaseBudget) {
        var _a;
        if (increaseBudget === void 0) { increaseBudget = false; }
        var c = campaigns.find(function (x) { return x.id === id; });
        if (!c)
            return;
        var form = $('#payment-form');
        form.reset();
        form.elements.campaign_id.value = id;
        form.elements.budget_increase.value = increaseBudget ? 'true' : 'false';
        var currency = c.currency_code || 'NGN';
        var billing = c.billing || {};
        var minMinor = Number(campaignMinimums[currency] || (currency === 'USD' ? 1000 : 100000));
        var fundingGap = Number((_a = billing.funding_gap_minor) !== null && _a !== void 0 ? _a : Math.max(0, Number(c.total_budget_kobo || 0) - Number(billing.funded_minor || 0)));
        var amountInput = form.elements.payment_amount;
        var amountMinor = increaseBudget ? minMinor : fundingGap;
        amountInput.value = (amountMinor / 100).toFixed(2);
        amountInput.min = (minMinor / 100).toFixed(2);
        amountInput.step = '0.01';
        amountInput.readOnly = !increaseBudget;
        $('#payment-modal-title').textContent = increaseBudget ? 'Increase campaign budget' : 'Secure campaign payment';
        $('#payment-amount-label').textContent = increaseBudget ? "Amount to add (".concat(currency, ")") : "Remaining campaign funding (".concat(currency, ")");
        $('#payment-budget-note').textContent = increaseBudget
            ? "After Frnxup verifies the payment, this amount is added to the campaign budget and available funding. Minimum top-up: ".concat(money(minMinor, currency), ". A campaign paused for budget exhaustion resumes automatically once its funding is confirmed and it remains eligible. A manually paused campaign stays paused.")
            : "The exact outstanding amount needed to fully fund this campaign. This initial payment does not increase the campaign budget beyond the amount already selected.";
        $('#payment-campaign-label').textContent = "".concat(c.campaign_name, " \u00B7 Current budget ").concat(money(c.total_budget_kobo, currency));
        $('#payment-continue').disabled = true;
        $('#payment-continue').textContent = increaseBudget ? 'Continue to secure top-up' : 'Continue to secure payment';
        $('#ads-modal').hidden = false;
        loadPaymentMethods(currency).catch(function (e) { $('#payment-method').innerHTML = '<option value="">Methods unavailable</option>'; $('#payment-method-description').textContent = e.message || 'Payment methods could not be loaded.'; toast(e.message || 'Payment methods could not be loaded.'); });
    }
    function submitCampaign(id) {
        return __awaiter(this, void 0, void 0, function () {
            var error, e_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_submit_campaign', { p_campaign_id: id })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, loadCampaigns()];
                    case 2:
                        _a.sent();
                        toast('Campaign submitted. Review the payment instructions and submit payment details.');
                        return [3 /*break*/, 4];
                    case 3:
                        e_6 = _a.sent();
                        toast(e_6.message || 'Campaign could not be submitted.');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function pauseCampaign(id) {
        return __awaiter(this, void 0, void 0, function () {
            var error, e_7;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!confirm('Pause this campaign? Its sponsored delivery will stop. Frnxup administrator approval is required to activate it again.'))
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_advertiser_control', { p_campaign_id: id, p_action: 'pause' })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, loadCampaigns()];
                    case 3:
                        _a.sent();
                        toast('Campaign paused.');
                        return [3 /*break*/, 5];
                    case 4:
                        e_7 = _a.sent();
                        toast(e_7.message || 'Campaign could not be paused.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function cancelCampaignPayment(id) {
        return __awaiter(this, void 0, void 0, function () {
            var accepted, _a, data, error, e_8;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        accepted = confirm('Cancel this unpaid checkout and return the saved campaign to draft? Unpaid checkout attempts will be expired, and your campaign and payment history will be kept. You can submit the campaign again later. A provider checkout page may not be remotely voided; if the provider later verifies a completed charge, Frnxup will reconcile it and move the campaign into review.');
                        if (!accepted)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_cancel_campaign_payment', { p_campaign_id: id })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if ((data === null || data === void 0 ? void 0 : data.ok) !== true)
                            throw new Error((data === null || data === void 0 ? void 0 : data.message) || 'The payment process could not be cancelled.');
                        return [4 /*yield*/, loadCampaigns()];
                    case 3:
                        _b.sent();
                        toast('Payment process cancelled. Your campaign is saved as a draft.');
                        return [3 /*break*/, 5];
                    case 4:
                        e_8 = _b.sent();
                        toast(e_8.message || 'Payment process could not be cancelled.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function startSecureCheckout(event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, campaignId, selected, button, campaign, currency, amountMajor, amountMinor, increaseBudget, parts, _a, data, error, checkoutUrl, e_9;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        event.preventDefault();
                        form = event.currentTarget;
                        campaignId = form.elements.campaign_id.value;
                        selected = String(form.elements.payment_method.value || '');
                        button = $('#payment-continue');
                        campaign = campaigns.find(function (x) { return x.id === campaignId; });
                        currency = (campaign === null || campaign === void 0 ? void 0 : campaign.currency_code) || 'NGN';
                        amountMajor = Number(form.elements.payment_amount.value);
                        amountMinor = Math.round(amountMajor * 100);
                        increaseBudget = form.elements.budget_increase.value === 'true';
                        if (!campaign || !selected) {
                            toast('Choose an available payment method.');
                            return [2 /*return*/];
                        }
                        if (!Number.isFinite(amountMajor) || !Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
                            toast('Enter a valid campaign payment amount.');
                            return [2 /*return*/];
                        }
                        if (increaseBudget && amountMinor < Number(campaignMinimums[currency] || (currency === 'USD' ? 1000 : 100000))) {
                            toast('The top-up amount is below the minimum campaign funding amount.');
                            return [2 /*return*/];
                        }
                        if (!increaseBudget && amountMinor !== Number(((_b = campaign.billing) === null || _b === void 0 ? void 0 : _b.funding_gap_minor) || 0)) {
                            toast('The initial payment amount must match the remaining campaign funding. Refresh the campaign and try again.');
                            return [2 /*return*/];
                        }
                        parts = selected.split(':');
                        if (parts.length !== 2) {
                            toast('The selected payment method is invalid.');
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        button.textContent = 'Connecting securely…';
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.functions.invoke('frnxup-ads-campaign-checkout', { body: {
                                    campaign_id: campaignId, amount_minor: amountMinor, budget_increase: increaseBudget, provider: parts[0], method: parts[1]
                                } })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (data === null || data === void 0 ? void 0 : data.error)
                            throw new Error(data.error);
                        checkoutUrl = safeUrl(data === null || data === void 0 ? void 0 : data.checkout_url);
                        if (!checkoutUrl)
                            throw new Error('The provider did not return a valid secure checkout URL.');
                        location.href = checkoutUrl;
                        return [3 /*break*/, 4];
                    case 3:
                        e_9 = _c.sent();
                        toast(e_9.message || 'Secure payment could not be started.');
                        button.disabled = false;
                        button.textContent = increaseBudget ? 'Continue to secure top-up' : 'Continue to secure payment';
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var returnParams, returnReference, verifyError_1, e_10;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 12, , 13]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _a.sent();
                    if (!FX.user) {
                        location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search));
                        return [2 /*return*/];
                    }
                    if (!FX.client)
                        throw new Error('Supabase is not configured.');
                    return [4 /*yield*/, loadSettings()];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, loadBusiness()];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, loadPromotedPost()];
                case 4:
                    _a.sent();
                    returnParams = new URLSearchParams(location.search);
                    if (!(returnParams.get('payment') === 'return')) return [3 /*break*/, 10];
                    returnReference = returnParams.get('ref');
                    if (!returnReference) return [3 /*break*/, 9];
                    showAlert('Checking the provider-confirmed payment status…', 'info');
                    _a.label = 5;
                case 5:
                    _a.trys.push([5, 7, , 8]);
                    return [4 /*yield*/, verifyCampaignPayment({ reference: returnReference })];
                case 6:
                    _a.sent();
                    return [3 /*break*/, 8];
                case 7:
                    verifyError_1 = _a.sent();
                    showAlert(verifyError_1.message || 'Payment verification could not complete. Use Check payment status in your campaign card to retry.', 'error');
                    return [3 /*break*/, 8];
                case 8: return [3 /*break*/, 10];
                case 9:
                    showAlert('Payment return received without a reference. Use Check payment status in your campaign card or contact Frnxup support.', 'info');
                    _a.label = 10;
                case 10: return [4 /*yield*/, Promise.all([loadSummary(), loadCampaigns()])];
                case 11:
                    _a.sent();
                    initCtaPicker();
                    renderCreativePreview();
                    $('#business-form').addEventListener('submit', saveBusiness);
                    $('#business-close').addEventListener('click', closeBusiness);
                    $('#campaign-form').addEventListener('submit', createCampaign);
                    $('#creative-file').addEventListener('change', previewCreativeFile);
                    ['headline', 'body', 'media_type'].forEach(function (name) { return $('#campaign-form').elements[name].addEventListener('input', renderCreativePreview); });
                    $('#campaign-form').elements.call_to_action.addEventListener('change', function () { syncCtaPicker(); renderCreativePreview(); });
                    $('#payment-form').addEventListener('submit', startSecureCheckout);
                    $('#payment-method').addEventListener('change', function (e) { var _a; var o = e.target.options[e.target.selectedIndex]; $('#payment-method-description').textContent = ((_a = o === null || o === void 0 ? void 0 : o.dataset) === null || _a === void 0 ? void 0 : _a.description) || 'Payment method details will be provided by the selected payment provider.'; });
                    $('#payment-form').elements.payment_amount.addEventListener('input', function () { var increase = $('#payment-form').elements.budget_increase.value === 'true'; $('#payment-continue').textContent = increase ? 'Continue to secure top-up' : 'Continue to secure payment'; });
                    $('#campaign-currency').addEventListener('change', function (e) { var c = e.target.value; var input = $('#campaign-form [name=total_budget]'); $('#campaign-budget-label').textContent = 'Total campaign budget (' + c + ')'; input.min = c === 'USD' ? Number(input.dataset.minimumUsd || 1000) / 100 : 1000; input.placeholder = c === 'USD' ? 'e.g. 50.00' : 'e.g. 50000'; input.step = c === 'USD' ? '0.01' : '100'; });
                    $('#ads-refresh').addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () { return __generator(this, function (_a) {
                        switch (_a.label) {
                            case 0: return [4 /*yield*/, loadBusiness()];
                            case 1:
                                _a.sent();
                                return [4 /*yield*/, Promise.all([loadSummary(), loadCampaigns()])];
                            case 2:
                                _a.sent();
                                toast('Advertising workspace refreshed.');
                                return [2 /*return*/];
                        }
                    }); }); });
                    $('#campaign-list').addEventListener('click', function (e) {
                        var submit = e.target.closest('[data-submit-campaign]'), pay = e.target.closest('[data-pay-campaign]'), topup = e.target.closest('[data-topup-campaign]'), pause = e.target.closest('[data-pause-campaign]'), cancel = e.target.closest('[data-cancel-payment]'), verify = e.target.closest('[data-verify-payment]');
                        if (submit)
                            submitCampaign(submit.dataset.submitCampaign);
                        if (pay)
                            openPayment(pay.dataset.payCampaign, false);
                        if (topup && !topup.disabled)
                            openPayment(topup.dataset.topupCampaign, true);
                        if (pause)
                            pauseCampaign(pause.dataset.pauseCampaign);
                        if (cancel)
                            cancelCampaignPayment(cancel.dataset.cancelPayment);
                        if (verify) {
                            verify.disabled = true;
                            verifyCampaignPayment({ payment_id: verify.dataset.verifyPayment }).catch(function (err) { return showAlert(err.message || 'Payment verification failed.', 'error'); }).finally(function () { verify.disabled = false; });
                        }
                    });
                    renderCreativePreview();
                    $('#ads-modal-close').addEventListener('click', function () { return $('#ads-modal').hidden = true; });
                    $('#ads-modal').addEventListener('click', function (e) { if (e.target.id === 'ads-modal')
                        $('#ads-modal').hidden = true; });
                    return [3 /*break*/, 13];
                case 12:
                    e_10 = _a.sent();
                    showAlert(e_10.message || 'Advertising workspace could not load.', 'error');
                    return [3 /*break*/, 13];
                case 13: return [2 /*return*/];
            }
        });
    }); });
})();
