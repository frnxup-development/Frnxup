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
    var money = function (k) { return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(k || 0) / 100); };
    var toast = function (msg) { var el = $('#ads-toast'); if (!el)
        return; el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function () { return el.classList.remove('show'); }, 4000); };
    var statusLabel = function (s) { return ({ draft: 'Draft', pending_payment: 'Awaiting payment', pending_review: 'Under review', approved: 'Approved', active: 'Active', paused: 'Paused', completed: 'Completed', rejected: 'Rejected', cancelled: 'Cancelled' }[s] || s || 'Unknown'); };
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
    var business = null, campaigns = [], promotedPost = null, previewObjectUrl = null, promotedMediaUrl = '';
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
                    case 0: return [4 /*yield*/, FX.client.from('ad_platform_settings').select('payment_instructions,minimum_campaign_kobo,ads_enabled').eq('id', true).maybeSingle()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            $('#payment-instructions').textContent = 'Payment instructions are currently unavailable.';
                            return [2 /*return*/];
                        }
                        $('#payment-instructions').textContent = (data === null || data === void 0 ? void 0 : data.payment_instructions) || 'Contact Frnxup support for current advertising payment instructions.';
                        input = $('#campaign-form [name=total_budget]');
                        if (input && (data === null || data === void 0 ? void 0 : data.minimum_campaign_kobo))
                            input.min = Math.ceil(data.minimum_campaign_kobo / 100);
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
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadSummary() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, v;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_ads_business_summary')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        v = data || {};
                        $('#ads-stats').innerHTML = "<article><small>Campaigns</small><b>".concat(Number(v.campaign_count || 0).toLocaleString(), "</b></article><article><small>Paid impressions</small><b>").concat(Number(v.impressions || 0).toLocaleString(), "</b></article><article><small>Paid clicks</small><b>").concat(Number(v.clicks || 0).toLocaleString(), "</b></article><article><small>Recorded ad spend</small><b>").concat(money(v.spend_kobo || 0), "</b></article><article><small>Ad likes</small><b>").concat(Number(v.likes || 0).toLocaleString(), "</b></article><article><small>Ad comments</small><b>").concat(Number(v.comments || 0).toLocaleString(), "</b></article><article><small>Ad saves</small><b>").concat(Number(v.saves || 0).toLocaleString(), "</b></article><article><small>Ad shares</small><b>").concat(Number(v.shares || 0).toLocaleString(), "</b></article>");
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadCampaigns() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#campaign-list');
                        return [4 /*yield*/, FX.client.from('ad_campaigns').select('id,campaign_name,total_budget_kobo,status,objective,ad_format,created_at,admin_notes,source_post_id,ad_creatives(review_status,review_notes)').order('created_at', { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        campaigns = data || [];
                        if (!campaigns.length) {
                            host.innerHTML = '<p class="fx-ads-muted">You have not created any campaigns yet.</p>';
                            return [2 /*return*/];
                        }
                        host.innerHTML = campaigns.map(function (c) { return "<article class=\"fx-ads-campaign\"><div><h3>".concat(FX.esc(c.campaign_name), "</h3><p>").concat(FX.esc(c.objective), " \u00B7 ").concat(FX.esc(String(c.ad_format || '').replaceAll('_', ' ')), " \u00B7 ").concat(new Date(c.created_at).toLocaleDateString(), "</p>").concat(c.source_post_id ? '<span class="fx-ads-source-tag">Promoted Page post</span>' : '').concat(c.admin_notes ? "<small class=\"fx-ads-campaign-note\">Frnxup review: ".concat(FX.esc(c.admin_notes), "</small>") : '').concat((c.ad_creatives || []).filter(function (x) { return x.review_notes; }).map(function (x) { return "<small class=\"fx-ads-campaign-note\">Creative review: ".concat(FX.esc(x.review_notes), "</small>"); }).join(''), "</div><div class=\"fx-ads-campaign-side\"><b>").concat(money(c.total_budget_kobo), "</b><span class=\"fx-ads-pill ").concat(FX.esc(c.status), "\">").concat(FX.esc(statusLabel(c.status)), "</span>").concat(c.status === 'draft' || c.status === 'rejected' ? "<button class=\"button subtle\" data-submit-campaign=\"".concat(c.id, "\">Submit campaign</button>") : '').concat(c.status === 'pending_payment' ? "<button class=\"button subtle\" data-pay-campaign=\"".concat(c.id, "\">Submit payment details</button>") : '').concat(['active', 'approved', 'pending_review'].includes(c.status) ? "<button class=\"button subtle\" data-pause-campaign=\"".concat(c.id, "\">Pause campaign</button>") : '', "</div></article>"); }).join('');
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
        var card = document.createElement('article');
        card.className = 'fx-ads-feed-preview';
        var top = document.createElement('div');
        top.className = 'fx-ads-feed-preview-head';
        var businessName = document.createElement('b');
        businessName.textContent = (business === null || business === void 0 ? void 0 : business.business_name) || 'Your business';
        var sponsored = document.createElement('small');
        sponsored.textContent = 'Sponsored · Advertisement';
        top.append(businessName, sponsored);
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
        cta.textContent = form.elements.call_to_action.value || 'Learn more';
        card.append(cta);
        var foot = document.createElement('small');
        foot.className = 'fx-ads-preview-caption';
        foot.textContent = 'Preview only — the advert will not be published until payment and Frnxup review are complete.';
        host.append(card, foot);
        if (file && file.size) {
            var name = document.createElement('small');
            name.textContent = "".concat(file.name, " \u00B7 ").concat((file.size / 1024 / 1024).toFixed(1), " MB");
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
            var form, f, amount, start, end, url, file, mediaPath, mediaType, uploadedPath, button, type, format, _a, c, error, creativeError, next, e_4, _1;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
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
                        amount = Math.round(Number(f.get('total_budget')) * 100);
                        if (!Number.isFinite(amount) || amount < 100000) {
                            toast('Minimum campaign budget is ₦1,000.');
                            return [2 /*return*/];
                        }
                        start = f.get('starts_at') ? new Date(f.get('starts_at') + 'T00:00:00').toISOString() : null;
                        end = f.get('ends_at') ? new Date(f.get('ends_at') + 'T23:59:59').toISOString() : null;
                        if (start && end && new Date(end) <= new Date(start)) {
                            toast('End date must be after start date.');
                            return [2 /*return*/];
                        }
                        url = safeUrl(String(f.get('destination_url') || ''));
                        if (f.get('destination_url') && !url) {
                            toast('Destination URL must use HTTPS.');
                            return [2 /*return*/];
                        }
                        file = f.get('creative_file');
                        mediaPath = String(f.get('media_path') || '').trim();
                        mediaType = String(f.get('media_type') || 'image');
                        uploadedPath = null;
                        button = $('#campaign-create');
                        button.disabled = true;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 9, 14, 15]);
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
                        uploadedPath = _c.sent();
                        mediaPath = uploadedPath;
                        _c.label = 3;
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
                                target_category: String(f.get('target_category') || '').trim() || null, total_budget_kobo: amount,
                                starts_at: start, ends_at: end, status: 'draft', source_post_id: ((_b = promotedPost === null || promotedPost === void 0 ? void 0 : promotedPost.post) === null || _b === void 0 ? void 0 : _b.id) || null
                            }).select().single()];
                    case 4:
                        _a = _c.sent(), c = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, FX.client.from('ad_creatives').insert({
                                campaign_id: c.id, headline: String(f.get('headline')).trim(), body: String(f.get('body') || '').trim(),
                                media_path: mediaPath || null, media_type: mediaType, call_to_action: String(f.get('call_to_action')),
                                destination_url: url
                            })];
                    case 5:
                        creativeError = (_c.sent()).error;
                        if (!creativeError) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.client.from('ad_campaigns').delete().eq('id', c.id)];
                    case 6:
                        _c.sent();
                        throw creativeError;
                    case 7: return [4 /*yield*/, loadCampaigns()];
                    case 8:
                        _c.sent();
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
                        clearCreativePreview();
                        $('#creative-upload-progress').hidden = true;
                        toast('Campaign draft saved. Submit it when ready.');
                        return [3 /*break*/, 15];
                    case 9:
                        e_4 = _c.sent();
                        if (!uploadedPath) return [3 /*break*/, 13];
                        _c.label = 10;
                    case 10:
                        _c.trys.push([10, 12, , 13]);
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove([uploadedPath])];
                    case 11:
                        _c.sent();
                        return [3 /*break*/, 13];
                    case 12:
                        _1 = _c.sent();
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
    function openPayment(id) {
        var c = campaigns.find(function (x) { return x.id === id; });
        if (!c)
            return;
        var form = $('#payment-form');
        form.reset();
        form.elements.campaign_id.value = id;
        form.elements.amount.value = (Number(c.total_budget_kobo) / 100).toFixed(0);
        $('#payment-campaign-label').textContent = "".concat(c.campaign_name, " \u00B7 ").concat(money(c.total_budget_kobo));
        $('#ads-modal').hidden = false;
    }
    function submitCampaign(id) {
        return __awaiter(this, void 0, void 0, function () {
            var error, e_5;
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
                        e_5 = _a.sent();
                        toast(e_5.message || 'Campaign could not be submitted.');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function pauseCampaign(id) {
        return __awaiter(this, void 0, void 0, function () {
            var error, e_6;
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
                        e_6 = _a.sent();
                        toast(e_6.message || 'Campaign could not be paused.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function paystackCheckout() {
        return __awaiter(this, void 0, void 0, function () {
            var form, campaignId, button, _a, data, error, checkoutUrl, e_7;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        form = $('#payment-form'), campaignId = form.elements.campaign_id.value, button = $('#paystack-checkout');
                        if (!campaignId)
                            return [2 /*return*/];
                        button.disabled = true;
                        button.textContent = 'Connecting to Paystack…';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.functions.invoke('frnxup-ads-paystack-initialize', { body: { campaign_id: campaignId } })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        checkoutUrl = safeUrl(data === null || data === void 0 ? void 0 : data.authorization_url);
                        if (!checkoutUrl)
                            throw new Error((data === null || data === void 0 ? void 0 : data.error) || 'Paystack checkout could not be started.');
                        location.href = checkoutUrl;
                        return [3 /*break*/, 4];
                    case 3:
                        e_7 = _b.sent();
                        toast(e_7.message || 'Paystack checkout is not available. You can submit a bank-transfer reference instead.');
                        button.disabled = false;
                        button.textContent = 'Pay securely with Paystack';
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function submitPayment(event) {
        return __awaiter(this, void 0, void 0, function () {
            var form, f, id, campaign, amount, error, e_8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        form = event.currentTarget, f = new FormData(form), id = String(f.get('campaign_id'));
                        campaign = campaigns.find(function (x) { return x.id === id; });
                        if (!campaign)
                            return [2 /*return*/];
                        amount = Math.round(Number(f.get('amount')) * 100);
                        if (amount < Number(campaign.total_budget_kobo)) {
                            toast('Payment claim must cover the full campaign budget.');
                            return [2 /*return*/];
                        }
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.from('ad_campaign_payments').insert({ campaign_id: id, business_id: business.id, payer_user_id: FX.user.id, amount_kobo: amount, payment_method: 'bank_transfer', payment_reference: String(f.get('reference') || '').trim() || null, payer_note: String(f.get('note') || '').trim() || null, status: 'submitted' })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        $('#ads-modal').hidden = true;
                        return [4 /*yield*/, loadCampaigns()];
                    case 3:
                        _a.sent();
                        toast('Payment details submitted for manual verification.');
                        return [3 /*break*/, 5];
                    case 4:
                        e_8 = _a.sent();
                        toast(e_8.message || 'Payment details could not be submitted.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var e_9;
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
                    if (new URLSearchParams(location.search).get('payment') === 'return')
                        showAlert('You returned from checkout. Payment confirmation is processed securely by the Paystack webhook; refresh to see the updated campaign status.', 'info');
                    return [4 /*yield*/, Promise.all([loadSummary(), loadCampaigns()])];
                case 5:
                    _a.sent();
                    $('#business-form').addEventListener('submit', saveBusiness);
                    $('#business-close').addEventListener('click', closeBusiness);
                    $('#campaign-form').addEventListener('submit', createCampaign);
                    $('#creative-file').addEventListener('change', previewCreativeFile);
                    ['headline', 'body', 'call_to_action', 'media_type'].forEach(function (name) { return $('#campaign-form').elements[name].addEventListener('input', renderCreativePreview); });
                    $('#payment-form').addEventListener('submit', submitPayment);
                    $('#paystack-checkout').addEventListener('click', paystackCheckout);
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
                        var submit = e.target.closest('[data-submit-campaign]'), pay = e.target.closest('[data-pay-campaign]'), pause = e.target.closest('[data-pause-campaign]');
                        if (submit)
                            submitCampaign(submit.dataset.submitCampaign);
                        if (pay)
                            openPayment(pay.dataset.payCampaign);
                        if (pause)
                            pauseCampaign(pause.dataset.pauseCampaign);
                    });
                    renderCreativePreview();
                    $('#ads-modal-close').addEventListener('click', function () { return $('#ads-modal').hidden = true; });
                    $('#ads-modal').addEventListener('click', function (e) { if (e.target.id === 'ads-modal')
                        $('#ads-modal').hidden = true; });
                    return [3 /*break*/, 7];
                case 6:
                    e_9 = _a.sent();
                    showAlert(e_9.message || 'Advertising workspace could not load.', 'error');
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        });
    }); });
})();
