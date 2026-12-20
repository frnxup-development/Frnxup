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
    if (window.__frnxupIdentitySwitcherInstalled)
        return;
    window.__frnxupIdentitySwitcherInstalled = true;
    var esc = function (value) { return window.FX && FX.esc ? FX.esc(value == null ? '' : String(value)) : String(value || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); };
    var modalId = 'fx-identity-switcher';
    var activeRequest = false;
    function close() { var modal = document.getElementById(modalId); if (modal) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('fx-identity-modal-open');
    } }
    function avatarMarkup(path, name) {
        var fallback = esc(String(name || 'F').trim().charAt(0).toUpperCase() || 'F');
        return '<span class="fx-identity-avatar">' + (path ? '<img data-avatar-path="' + esc(path) + '" alt="">' : fallback) + '</span>';
    }
    function ensureModal() {
        var existing = document.getElementById(modalId);
        if (existing)
            return existing;
        var modal = document.createElement('div');
        modal.id = modalId;
        modal.className = 'fx-identity-backdrop';
        modal.setAttribute('aria-hidden', 'true');
        modal.innerHTML = '<section class="fx-identity-sheet" role="dialog" aria-modal="true" aria-labelledby="fx-identity-title"><div class="fx-identity-grabber"></div><header><div><small>FRNXUP IDENTITY</small><h2 id="fx-identity-title">Switch accounts</h2></div><button class="fx-identity-close" type="button" aria-label="Close">×</button></header><p class="fx-identity-help">Switch between your personal account and a Page you own. Every Frnxup Page stays connected to its owner account.</p><div class="fx-identity-list" id="fx-identity-list"><div class="fx-identity-loading">Loading your account and Pages…</div></div><footer><a href="/Pages/index.html">Manage your Pages</a><a class="fx-identity-create" href="/Pages/create.html">＋ Create a Page</a></footer></section>';
        document.body.appendChild(modal);
        modal.addEventListener('click', function (event) { if (event.target === modal || event.target.closest('.fx-identity-close'))
            close(); });
        document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && modal.classList.contains('is-open'))
            close(); });
        return modal;
    }
    function signAndBuild() {
        return __awaiter(this, void 0, void 0, function () {
            var list, next, profile, currentPageId, result, pages, accountName, accountAvatar, html, images, i, url, _1, error_1, retry;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (activeRequest)
                            return [2 /*return*/];
                        activeRequest = true;
                        list = document.getElementById('fx-identity-list');
                        if (list)
                            list.innerHTML = '<div class="fx-identity-loading">Loading your account and Pages…</div>';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 11, 12, 13]);
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        _a.sent();
                        if (!FX.user || !FX.client) {
                            next = location.pathname + location.search;
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(next);
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.loadProfile()];
                    case 3:
                        profile = _a.sent();
                        profile = profile || FX.profile || {};
                        currentPageId = FX.activePageId ? FX.activePageId() : null;
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,slug,avatar_path,status,created_at,owner_user_id').eq('owner_user_id', FX.user.id).eq('status', 'active').order('created_at', { ascending: true })];
                    case 4:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        pages = result.data || [];
                        var selectedPage = pages.filter(function (item) { return String(item.id) === String(currentPageId || ''); })[0];
                        var switchButton = document.getElementById('fx-switch-identity-open');
                        if (switchButton) {
                            switchButton.innerHTML = selectedPage
                                ? '<span class="fx-switch-identity-icon" aria-hidden="true">⇄</span><span><b>' + esc(selectedPage.name) + '</b><small>Page identity active · Switch</small></span><span class="fx-switch-identity-chevron">›</span>'
                                : '<span class="fx-switch-identity-icon" aria-hidden="true">⇄</span><span><b>Switch account / Page</b><small>Personal account and Pages</small></span><span class="fx-switch-identity-chevron">›</span>';
                        }
                        accountName = profile.display_name || profile.username || FX.user.email || 'Your Frnxup account';
                        accountAvatar = avatarMarkup(profile.avatar_path, accountName);
                        html = '<button type="button" class="fx-identity-row ' + (!currentPageId ? 'is-selected' : '') + '" data-fx-identity-kind="account"><span class="fx-identity-row-avatar">' + accountAvatar + '</span><span class="fx-identity-row-copy"><b>' + esc(accountName) + '</b><small>Personal account</small></span><span class="fx-identity-check">' + (!currentPageId ? '✓' : '') + '</span></button>';
                        if (pages.length) {
                            html += '<div class="fx-identity-section-label">YOUR FRNXUP PAGES</div>';
                            html += pages.map(function (page) {
                                var selected = String(currentPageId || '') === String(page.id);
                                return '<button type="button" class="fx-identity-row ' + (selected ? 'is-selected' : '') + '" data-fx-identity-kind="page" data-fx-page-id="' + esc(page.id) + '"><span class="fx-identity-row-avatar">' + avatarMarkup(page.avatar_path, page.name) + '</span><span class="fx-identity-row-copy"><b>' + esc(page.name) + '</b><small>Frnxup Page · owned by ' + esc(accountName) + '</small></span><span class="fx-identity-check">' + (selected ? '✓' : '') + '</span></button>';
                            }).join('');
                        }
                        else {
                            html += '<div class="fx-identity-empty">You do not have a Frnxup Page yet. Create one and it will appear here under your account.</div>';
                        }
                        if (!list) return [3 /*break*/, 10];
                        list.innerHTML = html;
                        images = list.querySelectorAll('img[data-avatar-path]');
                        i = 0;
                        _a.label = 5;
                    case 5:
                        if (!(i < images.length)) return [3 /*break*/, 10];
                        _a.label = 6;
                    case 6:
                        _a.trys.push([6, 8, , 9]);
                        return [4 /*yield*/, FX.mediaUrl(images[i].dataset.avatarPath)];
                    case 7:
                        url = _a.sent();
                        if (url)
                            images[i].src = url;
                        else
                            images[i].parentNode.textContent = (images[i].alt || 'F').slice(0, 1).toUpperCase();
                        return [3 /*break*/, 9];
                    case 8:
                        _1 = _a.sent();
                        images[i].parentNode.textContent = 'F';
                        return [3 /*break*/, 9];
                    case 9:
                        i++;
                        return [3 /*break*/, 5];
                    case 10: return [3 /*break*/, 13];
                    case 11:
                        error_1 = _a.sent();
                        if (list)
                            list.innerHTML = '<div class="fx-identity-empty">' + esc(error_1 && error_1.message ? error_1.message : 'Your account identities could not be loaded. Try again.') + '</div><button type="button" class="fx-identity-retry" id="fx-identity-retry">Try again</button>';
                        retry = document.getElementById('fx-identity-retry');
                        if (retry)
                            retry.addEventListener('click', signAndBuild);
                        return [3 /*break*/, 13];
                    case 12:
                        activeRequest = false;
                        return [7 /*endfinally*/];
                    case 13: return [2 /*return*/];
                }
            });
        });
    }
    function open() {
        var modal = ensureModal();
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('fx-identity-modal-open');
        signAndBuild();
    }
    function install() {
        if (!document.getElementById('fx-page-identity-switcher-css')) {
            var css = document.createElement('link');
            css.id = 'fx-page-identity-switcher-css';
            css.rel = 'stylesheet';
            css.href = '/Css/page-identity-switcher.legacy.css?v=20261209-page-identity-v2';
            document.head.appendChild(css);
        }
        var account = document.getElementById('fx-sidebar-account');
        if (!account)
            return false;
        var button = document.getElementById('fx-switch-identity-open');
        if (!button) {
            button = document.createElement('button');
            button.type = 'button';
            button.id = 'fx-switch-identity-open';
            button.className = 'fx-switch-identity-open';
            button.innerHTML = '<span class="fx-switch-identity-icon" aria-hidden="true">⇄</span><span><b>Switch account / Page</b><small>Personal account and Pages</small></span><span class="fx-switch-identity-chevron">›</span>';
            account.insertAdjacentElement('afterend', button);
            button.addEventListener('click', open);
        }
        button.hidden = !!account.hidden;
        if (!account.__fxIdentityVisibilityObserver && window.MutationObserver) {
            account.__fxIdentityVisibilityObserver = new MutationObserver(function () { button.hidden = !!account.hidden; });
            account.__fxIdentityVisibilityObserver.observe(account, { attributes: true, attributeFilter: ['hidden'] });
        }
        ensureModal();
        return true;
    }
    if (!install()) {
        var count = 0;
        var timer = window.setInterval(function () { count++; if (install() || count > 30)
            window.clearInterval(timer); }, 100);
    }
    document.addEventListener('click', function (event) {
        var row = event.target.closest('[data-fx-identity-kind]');
        if (!row || !document.getElementById(modalId) || !document.getElementById(modalId).classList.contains('is-open'))
            return;
        if (row.disabled)
            return;
        row.disabled = true;
        if (row.dataset.fxIdentityKind === 'account') {
            FX.setActivePage(null, true);
            close();
            window.location.assign('/index.html');
            return;
        }
        var pageId = row.dataset.fxPageId;
        if (!pageId) {
            row.disabled = false;
            return;
        }
        // Re-check ownership before switching; a Page is never a standalone login identity.
        FX.client.from('frnxup_pages').select('id').eq('id', pageId).eq('owner_user_id', FX.user.id).eq('status', 'active').maybeSingle().then(function (result) {
            if (result.error || !result.data)
                throw result.error || new Error('This Page is not attached to your account.');
            FX.setActivePage(pageId);
            close();
            window.location.assign('/Pages/creators-feed.html');
        }).catch(function (error) { row.disabled = false; FX.toast(error.message || 'Could not switch to this Page.'); });
    });
})();
