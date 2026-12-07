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
    var byId = function (id) { return document.getElementById(id); };
    var text = function (value) { return String(value !== null && value !== void 0 ? value : '').trim(); };
    function showMessage(message, kind, diagnostic) {
        if (kind === void 0) { kind = 'info'; }
        if (diagnostic === void 0) { diagnostic = ''; }
        var host = byId('create-page-message');
        var extra = byId('create-page-diagnostic');
        if (host) {
            host.textContent = message;
            host.classList.remove('is-error', 'is-success', 'is-info');
            host.classList.add(kind === 'error' ? 'is-error' : kind === 'success' ? 'is-success' : 'is-info');
        }
        if (extra) {
            extra.hidden = !diagnostic;
            extra.textContent = diagnostic;
        }
    }
    function errorDetails(error) {
        if (!error)
            return 'No error details were returned.';
        var parts = [];
        if (error.code)
            parts.push("Code: ".concat(error.code));
        if (error.message)
            parts.push(error.message);
        if (error.details)
            parts.push("Details: ".concat(error.details));
        if (error.hint)
            parts.push("Hint: ".concat(error.hint));
        return parts.join(' · ') || String(error);
    }
    function friendlyError(error) {
        var code = String((error === null || error === void 0 ? void 0 : error.code) || '');
        var message = String((error === null || error === void 0 ? void 0 : error.message) || '');
        if (code === '23505')
            return 'That Page link is already in use. Change the personalized link and try again.';
        if (code === '42501' || /row-level security|permission denied/i.test(message)) {
            return 'Supabase blocked Page creation. Run the included Pages database repair SQL, then try again.';
        }
        if (code === '23514')
            return 'Some Page details do not meet the database requirements. Check the name, category and link.';
        if (code === '42P01' || /relation .* does not exist/i.test(message))
            return 'The Pages database table is missing. Run the included Pages database repair SQL.';
        if (/Invalid API key|JWT|not authenticated|session/i.test(message))
            return 'Your sign-in session could not be verified. Sign in again, then retry. Your form entries are still here.';
        if (/Failed to fetch|NetworkError|fetch failed/i.test(message))
            return 'Frnxup could not reach Supabase. Check your internet connection and try again. Your form entries are still here.';
        return message || 'Your Page could not be created. Your form entries are still here.';
    }
    function setBusy(button, busy) {
        button.disabled = busy;
        button.setAttribute('aria-busy', busy ? 'true' : 'false');
        button.textContent = busy ? 'Creating…' : 'Create Page';
    }
    function wireSlug(nameInput, slugInput) {
        nameInput.addEventListener('input', function () {
            if (slugInput.dataset.userEdited === 'true')
                return;
            slugInput.value = nameInput.value
                .toLowerCase()
                .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 40);
        });
        slugInput.addEventListener('input', function () {
            slugInput.dataset.userEdited = 'true';
            slugInput.value = slugInput.value.toLowerCase()
                .replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-')
                .slice(0, 40);
        });
    }
    function createPage(button) {
        return __awaiter(this, void 0, void 0, function () {
            var nameInput, slugInput, categoryInput, aboutInput, name, slug, category, about, _a, sessionResult, sessionError, user, payload, _b, data, error, pageId, confirmResult, error_1;
            var _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        nameInput = byId('new-page-name');
                        slugInput = byId('new-page-slug');
                        categoryInput = byId('new-page-category');
                        aboutInput = byId('new-page-about');
                        name = text(nameInput === null || nameInput === void 0 ? void 0 : nameInput.value);
                        slug = text(slugInput === null || slugInput === void 0 ? void 0 : slugInput.value).toLowerCase();
                        category = text(categoryInput === null || categoryInput === void 0 ? void 0 : categoryInput.value) || 'Other';
                        about = text(aboutInput === null || aboutInput === void 0 ? void 0 : aboutInput.value);
                        // Client validation gives immediate feedback without triggering form navigation.
                        if (name.length < 2 || name.length > 80) {
                            showMessage('Page name must contain between 2 and 80 characters.', 'error');
                            nameInput === null || nameInput === void 0 ? void 0 : nameInput.focus();
                            return [2 /*return*/];
                        }
                        if (!/^[a-z0-9-]{3,40}$/.test(slug)) {
                            showMessage('Page link must contain 3–40 lowercase letters, numbers or hyphens.', 'error');
                            slugInput === null || slugInput === void 0 ? void 0 : slugInput.focus();
                            return [2 /*return*/];
                        }
                        if (category.length > 80 || about.length > 3000) {
                            showMessage('Category must be 80 characters or fewer and description 3,000 characters or fewer.', 'error');
                            return [2 /*return*/];
                        }
                        if (!((_c = window.FX) === null || _c === void 0 ? void 0 : _c.client)) {
                            showMessage('Frnxup is not connected to Supabase. Check /js/config.js and reload the page.', 'error');
                            return [2 /*return*/];
                        }
                        setBusy(button, true);
                        showMessage('Checking your sign-in and saving your Page…');
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 6, , 7]);
                        return [4 /*yield*/, FX.client.auth.getSession()];
                    case 2:
                        _a = _f.sent(), sessionResult = _a.data, sessionError = _a.error;
                        if (sessionError)
                            throw sessionError;
                        user = (_d = sessionResult === null || sessionResult === void 0 ? void 0 : sessionResult.session) === null || _d === void 0 ? void 0 : _d.user;
                        if (!(user === null || user === void 0 ? void 0 : user.id)) {
                            FX.showAuthNotice('Sign in to create and manage your Pages.');
                            throw new Error('You are signed out. Sign in and return to this form; your entries will remain here.');
                        }
                        payload = {
                            owner_user_id: user.id,
                            name: name,
                            slug: slug,
                            category: category,
                            about: about,
                            status: 'active'
                        };
                        return [4 /*yield*/, FX.client
                                .from('frnxup_pages')
                                .insert(payload)
                                .select('id,slug,name')
                                .single()];
                    case 3:
                        _b = _f.sent(), data = _b.data, error = _b.error;
                        if (error)
                            throw error;
                        pageId = data === null || data === void 0 ? void 0 : data.id;
                        if (!!pageId) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .select('id,slug').eq('owner_user_id', user.id).eq('slug', slug).maybeSingle()];
                    case 4:
                        confirmResult = _f.sent();
                        if (confirmResult.error)
                            throw confirmResult.error;
                        pageId = (_e = confirmResult.data) === null || _e === void 0 ? void 0 : _e.id;
                        _f.label = 5;
                    case 5:
                        if (!pageId)
                            throw new Error('Supabase did not return a saved Page ID. No redirect was made; check Your Pages before retrying.');
                        try {
                            FX.setActivePage(pageId);
                        }
                        catch (_) { }
                        showMessage('Your Page was created successfully. Opening its dashboard…', 'success');
                        button.textContent = 'Created';
                        // Redirect only after the database confirms a persisted row.
                        window.location.assign("/Pages/page.html?id=".concat(encodeURIComponent(pageId)));
                        return [3 /*break*/, 7];
                    case 6:
                        error_1 = _f.sent();
                        showMessage(friendlyError(error_1), 'error', errorDetails(error_1));
                        setBusy(button, false);
                        try {
                            FX.toast(friendlyError(error_1));
                        }
                        catch (_) { }
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function init() {
        var _a;
        var button = byId('create-page-submit');
        var form = byId('create-page-form');
        var nameInput = byId('new-page-name');
        var slugInput = byId('new-page-slug');
        if (!button || !form || !nameInput || !slugInput)
            return;
        // Belt-and-braces: prevent any accidental native form submission.
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            event.stopPropagation();
            showMessage('Use the Create Page button to save this Page.', 'info');
        }, true);
        button.addEventListener('click', function () { return createPage(button); });
        wireSlug(nameInput, slugInput);
        if (!((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client)) {
            showMessage('Frnxup could not connect to Supabase. Confirm that /js/config.js is configured.', 'error');
        }
        else {
            showMessage('Complete the details above, then select Create Page.', 'info');
        }
    }
    window.addEventListener('error', function (event) {
        if (byId('create-page-form')) {
            showMessage('The Create Page script encountered an error. Refresh the page; your form entries have not been submitted.', 'error', event.message || 'Page script error');
        }
    });
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init, { once: true });
    else
        init();
})();
