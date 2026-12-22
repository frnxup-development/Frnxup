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
    var state = {};
    var names = { paystack: 'Paystack', flutterwave: 'Flutterwave', monnify: 'Monnify / Moniepoint', opay: 'OPay', palmpay: 'PalmPay' };
    var descriptions = { paystack: 'Cards and Nigerian bank transfer; USD cards only when your Paystack merchant profile and USD settlement are approved.', flutterwave: 'Cards, Nigerian bank transfer, OPay checkout and USSD; currency and channel access depend on merchant approval.', monnify: 'NGN cards, unique virtual bank-transfer accounts and Pay with Moniepoint. This provider is currently configured for NGN only.', opay: 'OPay-hosted OPay Wallet, bank transfer, bank account and USSD payment channels. These local methods are NGN-only.', palmpay: 'PalmPay-hosted checkout for PalmPay wallet and bank transfer in NGN.' };
    function esc(v) { return FX.esc(v == null ? '' : String(v)); }
    function money(minor, c) { return new Intl.NumberFormat(c === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: c, maximumFractionDigits: 2 }).format(Number(minor || 0) / 100); }
    function toast(s) { var h = $('#payment-hub-toast'); h.textContent = s; h.classList.add('show'); setTimeout(function () { h.classList.remove('show'); }, 3500); }
    function rpc(name, args) {
        return __awaiter(this, void 0, void 0, function () { var r; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, FX.client.rpc(name, args || {})];
                case 1:
                    r = _a.sent();
                    if (r.error)
                        throw r.error;
                    return [2 /*return*/, r.data];
            }
        }); });
    }
    function renderProviders(rows) { var host = $('#provider-cards'); host.innerHTML = (rows || []).map(function (p) { return '<article class="fx-ph-provider"><div><h3>' + esc(names[p.provider] || p.provider) + '</h3><p>' + esc(descriptions[p.provider] || 'Configured payment provider.') + '</p><span class="fx-ph-pill ' + (p.enabled ? 'on' : '') + '">' + (p.enabled ? 'Enabled' : 'Paused') + '</span></div><label title="Enable provider"><input class="fx-ph-toggle" type="checkbox" data-provider="' + esc(p.provider) + '" ' + (p.enabled ? 'checked' : '') + ' aria-label="Enable ' + esc(p.provider) + '"></label></article>'; }).join('') || '<div class="fx-ph-empty">No payment providers are registered. Apply the Payment Hub database migration first.</div>'; }
    function renderMethods(methods) { var host = $('#checkout-methods'); host.innerHTML = (methods || []).map(function (m) { return '<span class="fx-ph-method"><b>' + esc(m.label) + '</b> · ' + esc((m.currencies || []).join(' / ')) + '<br><small>' + esc(m.description || '') + '</small></span>'; }).join('') || '<div class="fx-ph-empty">No checkout methods are live. Add the provider secrets in Supabase, then enable the provider here.</div>'; }
    function renderTransactions(rows) { var host = $('#transaction-list'); if (!rows || !rows.length) {
        host.innerHTML = '<div class="fx-ph-empty">No payment transactions have been created yet.</div>';
        return;
    } host.innerHTML = '<table class="admin-table"><thead><tr><th>Reference</th><th>Provider / Method</th><th>Amount</th><th>Status</th><th>Created</th><th>Verified</th></tr></thead><tbody>' + rows.map(function (t) { return '<tr><td><b>' + esc(t.merchant_reference) + '</b><br><small>' + esc(t.user_id) + '</small></td><td>' + esc(t.provider) + '<br><small>' + esc(t.payment_method) + '</small></td><td class="fx-ph-table-money">' + money(t.amount_minor, t.currency_code) + '<span class="fx-ph-currency">' + esc(t.currency_code) + '</span></td><td>' + esc(String(t.status || '').replaceAll('_', ' ')) + '<br><small>' + esc(t.provider_status || '') + '</small></td><td>' + new Date(t.created_at).toLocaleString() + '</td><td>' + (t.paid_at ? new Date(t.paid_at).toLocaleString() : '—') + '</td></tr>'; }).join('') + '</tbody></table>'; }
    function refresh() {
        return __awaiter(this, void 0, void 0, function () { var data, rows, ngn, usd, pending, failed, methods; var _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, rpc('frnxup_payment_admin_overview')];
                case 1:
                    data = _b.sent();
                    state = data || {};
                    rows = state.transactions || [];
                    ngn = rows.filter(function (t) { return t.currency_code === 'NGN' && t.status === 'successful'; }).reduce(function (s, t) { return s + Number(t.amount_minor || 0); }, 0);
                    usd = rows.filter(function (t) { return t.currency_code === 'USD' && t.status === 'successful'; }).reduce(function (s, t) { return s + Number(t.amount_minor || 0); }, 0);
                    pending = rows.filter(function (t) { return ['pending', 'under_review'].indexOf(t.status) >= 0; }).length;
                    failed = rows.filter(function (t) { return ['failed', 'expired', 'refunded'].indexOf(t.status) >= 0; }).length;
                    $('#payment-stats').innerHTML = '<article><small>Successful NGN receipts</small><b>' + money(ngn, 'NGN') + '</b><span>Recent 100 transactions</span></article><article><small>Successful USD receipts</small><b>' + money(usd, 'USD') + '</b><span>Recent 100 transactions</span></article><article><small>Awaiting verification</small><b>' + pending + '</b><span>Pending / review</span></article><article><small>Failed / closed</small><b>' + failed + '</b><span>Failed, expired or refunded</span></article>';
                    renderProviders(state.providers || []);
                    renderTransactions(rows);
                    return [4 /*yield*/, FX.client.functions.invoke('frnxup-payment-methods', { method: 'GET' })];
                case 2:
                    methods = _b.sent();
                    renderMethods(((_a = methods.data) === null || _a === void 0 ? void 0 : _a.methods) || []);
                    return [2 /*return*/];
            }
        }); });
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () { var access; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _a.sent();
                    if (!FX.user) {
                        location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname));
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, FX.admin('verify_access')];
                case 2:
                    access = _a.sent();
                    if (!(access === null || access === void 0 ? void 0 : access.ok) || !access.staff_session_valid || !['admin', 'owner'].includes(access.role))
                        throw new Error('Only a signed-in administrator or owner can manage payment providers.');
                    FX.adminRole = access.role;
                    return [4 /*yield*/, refresh()];
                case 3:
                    _a.sent();
                    $('#provider-cards').addEventListener('change', function (e) {
                        return __awaiter(this, void 0, void 0, function () { var provider, old, err_1; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    provider = e.target.dataset.provider;
                                    if (!provider)
                                        return [2 /*return*/];
                                    old = e.target.checked;
                                    e.target.disabled = true;
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 4, 5, 6]);
                                    return [4 /*yield*/, rpc('frnxup_payment_admin_set_provider', { p_provider: provider, p_enabled: old })];
                                case 2:
                                    _a.sent();
                                    toast((names[provider] || provider) + (old ? ' enabled.' : ' paused.'));
                                    return [4 /*yield*/, refresh()];
                                case 3:
                                    _a.sent();
                                    return [3 /*break*/, 6];
                                case 4:
                                    err_1 = _a.sent();
                                    e.target.checked = !old;
                                    toast(err_1.message || 'Provider setting could not be saved.');
                                    return [3 /*break*/, 6];
                                case 5:
                                    e.target.disabled = false;
                                    return [7 /*endfinally*/];
                                case 6: return [2 /*return*/];
                            }
                        }); });
                    });
                    $('#payment-refresh').addEventListener('click', function () { refresh().then(function () { toast('Payment Hub refreshed.'); }).catch(function (e) { toast(e.message); }); });
                    return [2 /*return*/];
            }
        }); });
    }
    document.addEventListener('DOMContentLoaded', function () { init().catch(function (e) { var w = $('#admin-warning'); w.textContent = e.message || 'Payment Hub could not load.'; w.classList.add('admin-warning-error'); }); });
})();
