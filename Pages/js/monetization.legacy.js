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
    var money = function (minor, currency) { currency = currency === 'USD' ? 'USD' : 'NGN'; return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(Number(minor || 0) / 100); };
    var number = function (value) { return Number(value || 0).toLocaleString(); };
    var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
    function message(text, error) { var host = $('#fx-monetization-message'); host.textContent = text || ''; host.hidden = !text; host.classList.toggle('is-error', !!error); }
    function statusLabel(status) { return ({ not_eligible: 'Not yet eligible', submitted: 'Application submitted', under_review: 'Application under review', approved: 'Monetization approved', restricted: 'Monetization restricted', suspended: 'Monetization suspended', terminated: 'Monetization terminated', rejected: 'Application not approved' })[status] || 'Monetization status'; }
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
            host.innerHTML = '<div class="fx-monetization-empty">No earnings have been recorded yet.</div>';
            return;
        }
        host.innerHTML = rows.map(function (entry) {
            var positive = Number(entry.amount_kobo || 0) >= 0;
            return '<article class="fx-monetization-history-row"><div><strong>' + (positive ? '+' : '−') + money(Math.abs(Number(entry.amount_kobo || 0)), entry.currency_code || 'NGN') + '</strong><small>' + esc(entry.description) + ' · ' + esc(new Date(entry.created_at).toLocaleDateString()) + '</small></div><em>' + esc(String(entry.entry_type || '').replace(/_/g, ' ')) + '</em></article>';
        }).join('');
    }
    function renderPayouts(rows) {
        var host = $('#fx-monetization-payout-history');
        if (!rows || !rows.length) {
            host.innerHTML = '<div class="fx-monetization-empty">No payout requests yet.</div>';
            return;
        }
        host.innerHTML = rows.map(function (p) {
            return '<article class="fx-monetization-history-row"><div><strong>' + money(p.amount_kobo, p.currency_code || 'NGN') + '</strong><small>' + esc(new Date(p.created_at).toLocaleDateString()) + '</small></div><em>' + esc(String(p.status || '').replace(/_/g, ' ')) + '</em></article>';
        }).join('');
    }
    function render(data) {
        dashboard = data;
        var e = data.eligibility || {}, m = e.metrics || {}, status = data.status || 'not_eligible';
        $('#fx-monetization-page-name').textContent = data.page_name || page.name;
        $('#fx-monetization-status-title').textContent = statusLabel(status);
        $('#fx-monetization-status-copy').textContent = status === 'approved' ? 'Your Page is approved. Earnings are based on validated Creator Feeds advertising revenue.' : status === 'submitted' || status === 'under_review' ? 'Your application is with the Frnxup review team. You will be notified when a decision is made.' : status === 'rejected' ? ((data.application && data.application.review_note) || 'Your application was not approved. Review the feedback and eligibility requirements before reapplying.') : status === 'suspended' || status === 'restricted' || status === 'terminated' ? 'Your monetization access is currently limited. Check the notice from Frnxup support.' : (!data.program_enabled ? 'The Frnxup Monetization programme is not open yet. You can review the requirements while the programme is being prepared.' : (!data.applications_open ? 'Applications are temporarily closed. Keep building an authentic community of supporters and check again later.' : e.eligible ? 'Your Page meets the published eligibility checks. You can submit an application for administrator review.' : 'Your Page must meet every mandatory eligibility requirement before applying.'));
        $('#fx-monetization-status-icon').textContent = status === 'approved' ? '✓' : status === 'submitted' || status === 'under_review' ? '◷' : '◇';
        $('#fx-monetization-supporters').textContent = number(m.qualified_supporters || m.qualified_followers);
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
        if (status === 'not_eligible' && data.can_apply && e.eligible)
            $('#fx-monetization-status-title').textContent = 'Eligible to apply';
        if (status === 'approved') {
            $('#fx-monetization-available').textContent = money(data.earnings && data.earnings.available_kobo, 'NGN');
            $('#fx-monetization-reserved').textContent = money(data.earnings && data.earnings.reserved_kobo, 'NGN');
            $('#fx-monetization-paid').textContent = money(data.earnings && data.earnings.paid_kobo, 'NGN');
            $('#fx-monetization-available-usd').textContent = money(data.earnings && data.earnings.available_usd_cents, 'USD');
            $('#fx-monetization-reserved-usd').textContent = money(data.earnings && data.earnings.reserved_usd_cents, 'USD');
            $('#fx-monetization-paid-usd').textContent = money(data.earnings && data.earnings.paid_usd_cents, 'USD');
            var method = data.payout_method;
            if (method) {
                $('#fx-monetization-method-view').innerHTML = '<b>Payout destination</b><br>' + esc(method.account_name) + ' · ' + esc(method.bank_name) + ' · ' + esc(method.masked_account) + '<br><small>Status: ' + esc(method.verification_status) + (method.verification_note ? ' · ' + esc(method.verification_note) : '') + '</small>' + (method.verification_status === 'pending' || method.verification_status === 'rejected' || method.verification_status === 'verified' ? '<br><button type="button" class="fx-monetization-button secondary" id="fx-monetization-change-method">' + (method.verification_status === 'verified' ? 'Change payout destination' : 'Replace payout destination') + '</button>' : '');
                $('#fx-monetization-method-form').hidden = true;
                $('#fx-monetization-payout-form').hidden = method.verification_status !== 'verified' || Number(data.earnings.available_kobo || 0) < Number(data.minimum_payout_kobo || 0);
            }
            else {
                $('#fx-monetization-method-view').textContent = 'Add a verified bank destination to request creator payouts.';
                $('#fx-monetization-method-form').hidden = false;
                $('#fx-monetization-payout-form').hidden = true;
            }
            $('#fx-monetization-payout-minimum').textContent = 'Minimum NGN payout: ' + money(data.minimum_payout_kobo, 'NGN') + '. Trusted, verified creators may use automatic payout when enabled; flagged requests go to manual review.';
            renderPayouts(data.payouts || []);
            renderEarnings(data.earning_history || []);
        }
        if (status === 'not_eligible' && !e.eligible && data.program_enabled)
            message('Your Page is not eligible yet. Likes and comments do not replace the requirements above.', false);
        else if (!data.program_enabled)
            message('Monetization is currently disabled by Frnxup administrators.', false);
        else
            message('', false);
    }
    function renderApplicationTracker(data) {
        var host = $('#fx-monetization-application-tracker');
        var status = data.status || 'not_eligible';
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
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var params, result, response, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 6, , 7]);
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
                        return [4 /*yield*/, FX.client.rpc('frnxup_monetization_creator_dashboard_v2', { p_page_id: page.id })];
                    case 3:
                        response = _a.sent();
                        if (response.error)
                            throw response.error;
                        dashboard = response.data || {};
                        render(dashboard);
                        if (!(dashboard.status === 'approved' && !$('#fx-monetization-method-form').hidden)) return [3 /*break*/, 5];
                        return [4 /*yield*/, loadPayoutBanks()];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_1 = _a.sent();
                        message(error_1 && error_1.message ? error_1.message : 'Creator monetization could not be loaded. Apply the included Supabase migration and try again.', true);
                        $('#fx-monetization-status-title').textContent = 'Unable to load monetization';
                        $('#fx-monetization-status-copy').textContent = 'Check your Page access and database migration status.';
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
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
                        return [4 /*yield*/, init()];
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
                        return [4 /*yield*/, init()];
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
    $('#fx-monetization-method-view').addEventListener('click', function (event) {
        if (event.target && event.target.id === 'fx-monetization-change-method') {
            $('#fx-monetization-method-form').hidden = false;
            event.target.hidden = true;
            loadPayoutBanks().catch(function (error) { message(error.message || 'Bank list could not be loaded.', true); });
        }
    });
    $('#fx-monetization-bank').addEventListener('change', function (event) {
        var option = event.target.options[event.target.selectedIndex];
        $('#fx-monetization-method-form').elements.bank_name.value = option ? option.getAttribute('data-bank-name') || option.textContent : '';
    });
    function loadPayoutBanks() {
        return __awaiter(this, void 0, void 0, function () {
            var select, result, banks;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        select = $('#fx-monetization-bank');
                        if (select.dataset.loaded === '1')
                            return [2 /*return*/];
                        select.innerHTML = '<option value="">Loading supported banks…</option>';
                        return [4 /*yield*/, FX.client.functions.invoke('frnxup-creator-payout-banks', { body: {} })];
                    case 1:
                        result = _a.sent();
                        if (result.error || (result.data && result.data.error))
                            throw new Error((result.data && result.data.error) || (result.error && result.error.message) || 'Supported banks could not be loaded.');
                        banks = result.data && result.data.banks || [];
                        if (!banks.length)
                            throw new Error('No supported payout banks were returned.');
                        select.innerHTML = '<option value="">Choose your bank</option>' + banks.map(function (bank) {
                            return '<option value="' + esc(bank.code) + '" data-bank-name="' + esc(bank.name) + '">' + esc(bank.name) + '</option>';
                        }).join('');
                        select.dataset.loaded = '1';
                        return [2 /*return*/];
                }
            });
        });
    }
    $('#fx-monetization-method-form').addEventListener('submit', function (event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, button, result, error_4;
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
                        return [4 /*yield*/, FX.client.functions.invoke('frnxup-creator-payout-recipient', { body: {
                                    page_id: page.id, bank_code: form.elements.bank_code.value.trim(), account_number: form.elements.account_number.value.trim(),
                                    account_name: form.elements.account_name.value.trim(), bank_name: form.elements.bank_name.value.trim()
                                } })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        if (result.data && result.data.error)
                            throw new Error(result.data.error);
                        message((result.data && result.data.message) || 'Payout destination submitted for verification.', false);
                        return [4 /*yield*/, init()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_4 = _a.sent();
                        message(error_4.message || 'Payout destination could not be registered.', true);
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
    $('#fx-monetization-payout-form').addEventListener('submit', function (event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, button, naira, result, transfer, error_5;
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
                        _a.trys.push([1, 7, 8, 9]);
                        naira = Number(form.elements.amount.value);
                        if (!isFinite(naira) || naira <= 0 || naira * 100 > Number.MAX_SAFE_INTEGER)
                            throw new Error('Enter a valid payout amount.');
                        return [4 /*yield*/, FX.client.rpc('frnxup_monetization_request_payout', { p_page_id: page.id, p_amount_kobo: Math.round(naira * 100) })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        if (!(result.data && result.data.auto_approved)) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.functions.invoke('frnxup-creator-payout', { body: { payout_id: result.data.payout_id } })];
                    case 3:
                        transfer = _a.sent();
                        if (transfer.error || (transfer.data && transfer.data.error))
                            message((transfer.data && transfer.data.error) || transfer.error.message || 'Payout approved but provider transfer did not start. Frnxup will review it.', true);
                        else
                            message((transfer.data && transfer.data.message) || 'Payout approved and sent to the payment provider.', false);
                        return [3 /*break*/, 5];
                    case 4:
                        message('Payout request submitted for Frnxup review.', false);
                        _a.label = 5;
                    case 5:
                        form.reset();
                        return [4 /*yield*/, init()];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 9];
                    case 7:
                        error_5 = _a.sent();
                        message(error_5.message || 'Payout request could not be submitted.', true);
                        return [3 /*break*/, 9];
                    case 8:
                        busy = false;
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    });
    document.addEventListener('DOMContentLoaded', init, { once: true });
})();
