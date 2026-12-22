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
(function () {
    'use strict';
    var $ = function (selector, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(selector);
    };
    var esc = function (value) { return FX.esc(value); };
    var pageUrl = function (page) { return "".concat(location.origin, "/Pages/page.html?slug=").concat(encodeURIComponent(page.slug)); };
    var loadingTimeoutMs = 15000;
    function withTimeout(promise, label) {
        if (label === void 0) { label = 'The request'; }
        var timer;
        return Promise.race([
            Promise.resolve(promise),
            new Promise(function (_, reject) {
                timer = setTimeout(function () { return reject(new Error("".concat(label, " is taking too long. Check your connection and try again."))); }, loadingTimeoutMs);
            })
        ]).finally(function () { return clearTimeout(timer); });
    }
    function showError(host, error, retry) {
        if (!host)
            return;
        FXStates.fail(host, typeof error === 'string' ? new Error(error) : error, { retry: retry, title: 'Could not load this Pages section' });
    }
    function requireMember() {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!FX.client)
                            throw new Error('Frnxup is not connected to Supabase. Check the site configuration.');
                        return [4 /*yield*/, withTimeout(FX.loadUser(), 'Signing in')];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            FX.showAuthNotice('Sign in to create and manage your Pages.');
                            throw new Error('Please sign in to continue.');
                        }
                        return [2 /*return*/, user];
                }
            });
        });
    }
    function getSupporterCount(page) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, _1;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (page.follower_count_visible === false && page.owner_user_id !== ((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id))
                            return [2 /*return*/, null];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, withTimeout(FX.client.rpc('frnxup_page_follower_count', { p_page_id: page.id }), 'Loading supporter count')];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        return [2 /*return*/, error ? null : Number(data || 0)];
                    case 3:
                        _1 = _c.sent();
                        return [2 /*return*/, null];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function buildPageCard(page, mode) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, avatar, cover, count, avatarMarkup, countText, coverStyle, actions;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            page.avatar_path ? FX.mediaUrl(page.avatar_path) : Promise.resolve(''),
                            page.cover_path ? FX.mediaUrl(page.cover_path) : Promise.resolve(''),
                            getSupporterCount(page)
                        ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 3]), avatar = _a[0], cover = _a[1], count = _a[2];
                        avatarMarkup = avatar ? "<img src=\"".concat(esc(avatar), "\" alt=\"").concat(esc(page.name), " profile picture\" loading=\"lazy\">") : "<span>".concat(esc((page.name || 'F').slice(0, 1).toUpperCase()), "</span>");
                        countText = count === null ? 'Supporter count hidden' : "".concat(count.toLocaleString(), " supporters");
                        coverStyle = cover ? "style=\"background-image:url('".concat(esc(cover), "')\"") : '';
                        actions = '';
                        if (mode === 'owned') {
                            actions = "<div class=\"page-primary-control\">".concat(page.is_primary ? '<span class="page-primary-label">✓ Primary Page</span>' : page.status === 'active' && page.visibility_mode === 'public' ? "<button class=\"page-primary-set\" type=\"button\" data-make-primary-page=\"".concat(esc(page.id), "\">Make primary Page</button>") : '<span class="page-primary-note">Make this Page public to set it as primary</span>', "</div><div class=\"page-mini-actions\"><a class=\"page-switch\" href=\"/Pages/page.html?id=").concat(encodeURIComponent(page.id), "\">Open Page</a></div>");
                        }
                        else {
                            actions = "<div class=\"page-mini-actions\"><a class=\"page-switch\" href=\"".concat(esc(pageUrl(page)), "\">Open Page</a><button class=\"page-manage\" type=\"button\" data-unfollow-page=\"").concat(esc(page.id), "\">Stop supporting</button></div>");
                        }
                        return [2 /*return*/, "<article class=\"page-mini-card\"><div class=\"page-mini-cover\" ".concat(coverStyle, "></div><div class=\"page-mini-body\"><div class=\"page-avatar\">").concat(avatarMarkup, "</div><div class=\"page-mini-copy\"><b>").concat(esc(page.name), "</b><small>").concat(esc(page.category || 'Frnxup Page'), " \u00B7 ").concat(countText, "</small></div></div>").concat(actions, "</article>")];
                }
            });
        });
    }
    function renderOwnedPages() {
        return __awaiter(this, void 0, void 0, function () {
            var host, result, pages, keepSelectorOpen, onlyPage, _a, error_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#owned-pages');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your Pages', message: 'Checking Pages you own.' });
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, requireMember()];
                    case 2:
                        _b.sent();
                        return [4 /*yield*/, withTimeout(FX.client.from('frnxup_pages').select('*').eq('owner_user_id', FX.user.id).neq('status', 'removed').order('created_at', { ascending: false }), 'Loading your Pages')];
                    case 3:
                        result = _b.sent();
                        if (result.error)
                            throw result.error;
                        pages = result.data || [];
                        if (!pages.length) {
                            FXStates.empty(host, { title: 'You have not created a Page yet', message: 'Create a public identity for your brand, business or community.' });
                            return [2 /*return*/];
                        }
                        keepSelectorOpen = new URLSearchParams(location.search).get('choose') === '1';
                        onlyPage = pages.length === 1 ? pages[0] : null;
                        if (onlyPage && !keepSelectorOpen) {
                            location.replace("/Pages/page.html?id=".concat(encodeURIComponent(onlyPage.id)));
                            return [2 /*return*/];
                        }
                        _a = host;
                        return [4 /*yield*/, Promise.all(pages.map(function (page) { return buildPageCard(page, 'owned'); }))];
                    case 4:
                        _a.innerHTML = (_b.sent()).join('');
                        FXStates.loaded(host);
                        host.querySelectorAll('[data-make-primary-page]').forEach(function (button) { return button.addEventListener('click', function () { return __awaiter(_this, void 0, void 0, function () {
                            var _a, data, error, error_2;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        button.disabled = true;
                                        _b.label = 1;
                                    case 1:
                                        _b.trys.push([1, 4, , 5]);
                                        return [4 /*yield*/, FX.client.rpc('frnxup_set_primary_page', { p_page_id: button.dataset.makePrimaryPage })];
                                    case 2:
                                        _a = _b.sent(), data = _a.data, error = _a.error;
                                        if (error)
                                            throw error;
                                        if (data !== true && data !== 'true')
                                            throw new Error('Primary Page was not updated.');
                                        FX.toast('Primary Page updated. Your SUPPORT badge will link here.');
                                        return [4 /*yield*/, renderOwnedPages()];
                                    case 3:
                                        _b.sent();
                                        return [3 /*break*/, 5];
                                    case 4:
                                        error_2 = _b.sent();
                                        button.disabled = false;
                                        FX.toast(error_2.message || 'Could not set primary Page.');
                                        return [3 /*break*/, 5];
                                    case 5: return [2 /*return*/];
                                }
                            });
                        }); }); });
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _b.sent();
                        showError(host, error_1, renderOwnedPages);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function renderInvitations() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, cards, error_3;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#page-invitations');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading Page invitations', message: 'Checking invitations sent to your account.' });
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, requireMember()];
                    case 2:
                        _b.sent();
                        return [4 /*yield*/, withTimeout(FX.client.from('frnxup_page_invitations')
                                .select('id,status,created_at,page:frnxup_pages!frnxup_page_invitations_page_id_fkey(id,name,slug,category,avatar_path,cover_path,owner_user_id,follower_count_visible,visibility_mode,is_primary,status)')
                                .eq('invited_user_id', FX.user.id).eq('status', 'pending').order('created_at', { ascending: false }), 'Loading invitations')];
                    case 3:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'No pending invitations', message: 'When someone invites you to support their Page, it will appear here.' });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all(data.map(function (invite) { return __awaiter(_this, void 0, void 0, function () {
                                var page, avatar, _a, photo;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            page = invite.page || {};
                                            if (!page.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(page.avatar_path)];
                                        case 1:
                                            _a = _b.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = '';
                                            _b.label = 3;
                                        case 3:
                                            avatar = _a;
                                            photo = avatar ? "<img src=\"".concat(esc(avatar), "\" alt=\"\" loading=\"lazy\">") : "<span>".concat(esc((page.name || 'F').slice(0, 1).toUpperCase()), "</span>");
                                            return [2 /*return*/, "<article class=\"page-mini-card page-invite-card\"><div class=\"page-mini-body\"><div class=\"page-avatar\">".concat(photo, "</div><div class=\"page-mini-copy\"><b>").concat(esc(page.name || 'Frnxup Page'), "</b><small>").concat(esc(page.category || 'Frnxup Page'), " \u00B7 Invited ").concat(esc(FX.relative(invite.created_at)), "</small></div></div><p class=\"page-invite-copy\">You have been invited to support this Page.</p><div class=\"page-mini-actions\"><button class=\"page-switch\" type=\"button\" data-accept-invite=\"").concat(esc(invite.id), "\">Accept invitation</button><button class=\"page-manage\" type=\"button\" data-decline-invite=\"").concat(esc(invite.id), "\">Decline</button></div></article>")];
                                    }
                                });
                            }); }))];
                    case 4:
                        cards = _b.sent();
                        host.innerHTML = cards.join('');
                        FXStates.loaded(host);
                        host.querySelectorAll('[data-accept-invite]').forEach(function (button) { return button.addEventListener('click', function () { return respondToInvitation(button.dataset.acceptInvite, 'accepted', button); }); });
                        host.querySelectorAll('[data-decline-invite]').forEach(function (button) { return button.addEventListener('click', function () { return respondToInvitation(button.dataset.declineInvite, 'declined', button); }); });
                        return [3 /*break*/, 6];
                    case 5:
                        error_3 = _b.sent();
                        showError(host, error_3, renderInvitations);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function respondToInvitation(invitationId, status, button) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, error_4;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!['accepted', 'declined'].includes(status))
                            return [2 /*return*/];
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, withTimeout(FX.client.rpc('frnxup_respond_page_invitation', {
                                p_invitation_id: invitationId,
                                p_response: status
                            }), 'Updating invitation')];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (data !== true && data !== 'true')
                            throw new Error('The invitation response was not confirmed. Refresh and check your invitations.');
                        FX.toast(status === 'accepted'
                            ? 'Invitation accepted. The Page is now in your Supported Pages.'
                            : 'Invitation declined.');
                        return [4 /*yield*/, renderInvitations()];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_4 = _b.sent();
                        button.disabled = false;
                        showError($('#page-invitations'), error_4, renderInvitations);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function renderFollowedPages() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, pages, _b, error_5;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#followed-pages');
                        if (!host)
                            return [2 /*return*/];
                        FXStates.loading(host, { title: 'Loading supported Pages', message: 'Checking the Pages you support.' });
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, requireMember()];
                    case 2:
                        _c.sent();
                        return [4 /*yield*/, withTimeout(FX.client.from('frnxup_page_followers')
                                .select('page_id,created_at,page:frnxup_pages!frnxup_page_followers_page_id_fkey(id,name,slug,category,avatar_path,cover_path,owner_user_id,follower_count_visible,status)')
                                .eq('user_id', FX.user.id).order('created_at', { ascending: false }), 'Loading supported Pages')];
                    case 3:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        pages = (data || []).map(function (row) { return row.page; }).filter(function (page) { return page && page.status === 'active'; });
                        if (!pages.length) {
                            FXStates.empty(host, { title: 'You are not supporting any Pages yet', message: 'Accept an invitation or support a Page when you visit it.' });
                            return [2 /*return*/];
                        }
                        _b = host;
                        return [4 /*yield*/, Promise.all(pages.map(function (page) { return buildPageCard(page, 'followed'); }))];
                    case 4:
                        _b.innerHTML = (_c.sent()).join('');
                        FXStates.loaded(host);
                        host.querySelectorAll('[data-unfollow-page]').forEach(function (button) { return button.addEventListener('click', function () { return unfollowPage(button.dataset.unfollowPage, button); }); });
                        return [3 /*break*/, 6];
                    case 5:
                        error_5 = _c.sent();
                        showError(host, error_5, renderFollowedPages);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function unfollowPage(pageId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!confirm('Stop supporting this Page? You can support it again later.'))
                            return [2 /*return*/];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', pageId).eq('user_id', FX.user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        FX.toast('You stopped supporting this Page.');
                        return [4 /*yield*/, renderFollowedPages()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_6 = _a.sent();
                        button.disabled = false;
                        FX.toast(error_6.message || 'Could not update Page support.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function setupSlug() {
        var name = $('#new-page-name');
        var slug = $('#new-page-slug');
        if (!name || !slug)
            return;
        name.addEventListener('input', function () {
            if (slug.dataset.edited === 'true')
                return;
            slug.value = name.value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
        });
        slug.addEventListener('input', function () {
            slug.dataset.edited = 'true';
            slug.value = slug.value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-').slice(0, 40);
        });
    }
    function setCreateMessage(message, kind) {
        if (kind === void 0) { kind = 'info'; }
        var host = $('#create-page-message');
        if (!host)
            return;
        host.textContent = message;
        host.classList.remove('is-error', 'is-success', 'is-info');
        host.classList.add(kind === 'error' ? 'is-error' : kind === 'success' ? 'is-success' : 'is-info');
    }
    function explainCreateError(error) {
        var code = (error === null || error === void 0 ? void 0 : error.code) || '';
        var text = String((error === null || error === void 0 ? void 0 : error.message) || error || 'Your Page could not be created.');
        if (code === '23505')
            return 'That personalized Page link is already in use. Choose another link.';
        if (code === '42501')
            return 'Supabase denied Page creation. Run the included Pages SQL migration and confirm that your account is active.';
        if (code === '23514')
            return 'One of the Page details does not meet the database requirements. Check the name and link format.';
        if (code === '42P01' || /relation .* does not exist/i.test(text))
            return 'The Pages database tables are missing. Run the included Supabase Pages migration, then try again.';
        if (code === 'PGRST202' || /frnxup_create_page.*(not found|schema cache)/i.test(text))
            return 'The Page-creation database function is not installed yet. Run the included Supabase Pages migration, wait for it to finish, and try again.';
        if (/Invalid API key|JWT|not authenticated|session/i.test(text))
            return 'Your Frnxup sign-in session could not be verified. Sign in again, then retry. Your form details have been kept.';
        return text;
    }
    function setupCreatePage() {
        var _this = this;
        var form = $('#create-page-form');
        if (!form)
            return;
        var button = $('#create-page-submit');
        var nameInput = $('#new-page-name');
        var slugInput = $('#new-page-slug');
        var categoryInput = $('#new-page-category');
        var aboutInput = $('#new-page-about');
        if (!button || !nameInput || !slugInput || !categoryInput || !aboutInput) {
            setCreateMessage('The Page form is incomplete. Refresh the page or reinstall the Pages update.', 'error');
            return;
        }
        // Attach immediately. Do not wait for an auth/network request; otherwise the
        // browser may perform a normal form submit and clear the member's entries.
        setupSlug();
        var submitting = false;
        form.addEventListener('submit', function (event) { return __awaiter(_this, void 0, void 0, function () {
            var name, slug, category, about, user, _a, data, error, created, pageId_1, error_7;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        event.preventDefault();
                        event.stopPropagation();
                        if (submitting)
                            return [2 /*return*/];
                        name = nameInput.value.trim();
                        slug = slugInput.value.trim().toLowerCase();
                        category = categoryInput.value || 'Other';
                        about = aboutInput.value.trim();
                        if (name.length < 2 || name.length > 80) {
                            setCreateMessage('Page name must contain between 2 and 80 characters.', 'error');
                            nameInput.focus();
                            return [2 /*return*/];
                        }
                        if (!/^[a-z0-9-]{3,40}$/.test(slug)) {
                            setCreateMessage('Page link must be 3–40 characters using lowercase letters, numbers and hyphens only.', 'error');
                            slugInput.focus();
                            return [2 /*return*/];
                        }
                        if (about.length > 3000) {
                            setCreateMessage('Description must be 3,000 characters or fewer.', 'error');
                            aboutInput.focus();
                            return [2 /*return*/];
                        }
                        submitting = true;
                        FXStates.clearUpload('#create-page-message');
                        button.disabled = true;
                        button.setAttribute('aria-busy', 'true');
                        button.textContent = 'Creating…';
                        setCreateMessage('Checking your sign-in and creating your Page…');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 4, , 5]);
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            throw new Error('Frnxup is not connected to Supabase. Check the site configuration.');
                        return [4 /*yield*/, withTimeout(FX.loadUser(), 'Verifying your sign-in')];
                    case 2:
                        user = _c.sent();
                        if (!(user === null || user === void 0 ? void 0 : user.id)) {
                            FX.showAuthNotice('Sign in to create and manage your Pages.');
                            throw new Error('Please sign in to continue. Your form details have been kept.');
                        }
                        return [4 /*yield*/, withTimeout(FX.client.rpc('frnxup_create_page', {
                                p_name: name,
                                p_slug: slug,
                                p_category: category,
                                p_about: about
                            }), 'Saving your Page')];
                    case 3:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        created = Array.isArray(data) ? data[0] : data;
                        pageId_1 = (created === null || created === void 0 ? void 0 : created.id) || (created === null || created === void 0 ? void 0 : created.page_id) || (typeof created === 'string' ? created : null);
                        if (!pageId_1)
                            throw new Error('Frnxup did not confirm the new Page ID. Your entries have been kept. Open Your Pages to check whether it was saved before trying again.');
                        FX.setActivePage(pageId_1);
                        setCreateMessage('Your Page has been created successfully. Opening its dashboard…', 'success');
                        button.textContent = 'Created';
                        setTimeout(function () { location.assign("/Pages/page.html?id=".concat(encodeURIComponent(pageId_1))); }, 450);
                        return [3 /*break*/, 5];
                    case 4:
                        error_7 = _c.sent();
                        setCreateMessage(explainCreateError(error_7), 'error');
                        FXStates.failInline($('#create-page-message'), error_7, { retry: function () { return form.requestSubmit(); }, title: 'Page creation could not be completed', message: explainCreateError(error_7) });
                        submitting = false;
                        button.disabled = false;
                        button.removeAttribute('aria-busy');
                        button.textContent = 'Create Page';
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        }); });
        // Preflight auth status after the handler is already live. This only informs
        // the user; submission still performs its own fresh session check.
        requireMember().then(function () {
            if (!submitting)
                setCreateMessage('Your Page details are ready.');
        }).catch(function (error) {
            if (!submitting)
                setCreateMessage("".concat(error.message || 'Sign in is required.', " You can complete the form; your entries will remain here."), 'error');
        });
    }
    function boot() {
        return __awaiter(this, void 0, void 0, function () {
            var path;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = location.pathname.toLowerCase();
                        if (!path.endsWith('/pages/create.html')) return [3 /*break*/, 1];
                        setupCreatePage();
                        return [3 /*break*/, 7];
                    case 1:
                        if (!path.endsWith('/pages/invitations.html')) return [3 /*break*/, 3];
                        return [4 /*yield*/, renderInvitations()];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 3:
                        if (!path.endsWith('/pages/followed.html')) return [3 /*break*/, 5];
                        return [4 /*yield*/, renderFollowedPages()];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        if (!(path.endsWith('/pages/index.html') || path.endsWith('/pages/'))) return [3 /*break*/, 7];
                        return [4 /*yield*/, renderOwnedPages()];
                    case 6:
                        _a.sent();
                        _a.label = 7;
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { return boot().catch(function (error) { var _a, _b; return (_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.toast) === null || _b === void 0 ? void 0 : _b.call(_a, error.message); }); }, { once: true });
    else
        boot().catch(function (error) { var _a, _b; return (_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.toast) === null || _b === void 0 ? void 0 : _b.call(_a, error.message); });
})();
