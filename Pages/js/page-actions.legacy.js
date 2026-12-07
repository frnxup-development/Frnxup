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
    var $ = function (selector, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(selector);
    };
    var esc = function (value) { return FX.esc(value); };
    var params = new URLSearchParams(location.search);
    var pageId = params.get('id') || FX.activePageId();
    var action = document.body.dataset.pageAction || 'actions';
    var page = null;
    var root = $('#page-action-content');
    var link = function (name, id) {
        if (id === void 0) { id = pageId; }
        return "/Pages/".concat(name, ".html?id=").concat(encodeURIComponent(id || ''));
    };
    var dashboard = function () { return link('dashboard'); };
    var shareUrl = function () { return "".concat(location.origin, "/Pages/view.html?slug=").concat(encodeURIComponent(page.slug)); };
    var menuItems = [
        ['📣', 'Advertise', 'Create an advertising enquiry for this Page.', 'advertise'],
        ['◉', 'Page status', 'Check whether the Page is public or hidden.', 'status'],
        ['▣', 'Add action button', 'Add a call-to-action button to the public Page.', 'action-button'],
        ['▤', 'Archive', 'Restore posts you have archived.', 'archive'],
        ['☷', 'Activity log', 'Review recent Page management activity.', 'activity-log'],
        ['▧', 'Review posts and tags', 'Review Page posts and posts mentioning this Page.', 'review-posts'],
        ['✦', 'Add highlights', 'Add featured photos to the Page.', 'highlights'],
        ['⌕', 'Search', 'Search posts published by this Page.', 'search'],
        ['♧', 'Invite people to support', 'Invite Frnxup members to support this Page.', 'invite'],
        ['↗', 'Copy Link to Page', 'Share the Page using its public link.', 'share'],
        ['◎', 'Change profile picture', 'Upload or replace the Page profile picture.', 'profile-photo'],
        ['▰', 'Change cover picture', 'Upload or replace the Page cover picture.', 'cover-photo'],
        ['＋', 'Create a post', 'Publish a text, photo or video post as this Page.', 'create-post'],
        ['♙', 'Manage supporters', 'View or remove Page supporters.', 'followers'],
        ['✎', 'Edit Page details', 'Change the Page name, category and description.', 'edit-details'],
        ['⚙', 'Page settings', 'Control supporter count and public visibility.', 'settings'],
        ['◷', 'Add to story', 'Share a photo or video story for 24 hours.', 'story'],
        ['↩', 'Switch to personal account', 'Leave Page mode and return to your personal account.', 'switch-account']
    ];
    function stateError(host, error, retry) { if (host)
        FXStates.fail(host, error, { retry: retry, title: 'Could not load this Page section' }); }
    function stateEmpty(host, title, text) { if (host)
        FXStates.empty(host, { title: title, message: text }); }
    function message(text, kind) {
        if (kind === void 0) { kind = 'info'; }
        var node = $('#action-message');
        if (!node) {
            FX.toast(text);
            return;
        }
        node.textContent = text;
        node.dataset.kind = kind;
    }
    function frame(title, description, body) {
        if (!root)
            return;
        root.innerHTML = "<a class=\"pa-back\" href=\"".concat(dashboard(), "\">\u2039 Back to Page dashboard</a>\n      <header class=\"pa-heading\"><span>PAGE MANAGEMENT</span><h1>").concat(esc(title), "</h1><p>").concat(esc(description), "</p></header>").concat(body, "\n      <p id=\"action-message\" class=\"pa-message\" role=\"status\" aria-live=\"polite\"></p>");
    }
    function log(actionName, details) {
        if (details === void 0) { details = {}; }
        return FX.client.from('frnxup_page_activity').insert({ page_id: page.id, actor_id: FX.user.id, action: actionName, details: details });
    }
    function safeUrl(value) {
        try {
            var u = new URL(value);
            return ['https:', 'http:'].includes(u.protocol) ? u.href : '';
        }
        catch (_) {
            return '';
        }
    }
    function loadPage() {
        return __awaiter(this, void 0, void 0, function () {
            var user, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!FX.client)
                            throw new Error('Frnxup is not connected to Supabase. Check /js/config.js.');
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _b.sent();
                        if (!(user === null || user === void 0 ? void 0 : user.id)) {
                            FX.showAuthNotice('Sign in to manage your Page.');
                            throw new Error('Please sign in, then return to this Page action.');
                        }
                        if (!pageId)
                            throw new Error('The Page ID is missing. Open this action from your Page dashboard.');
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('*').eq('id', pageId).eq('owner_user_id', user.id).maybeSingle()];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!data)
                            throw new Error('This Page could not be found or you do not own it.');
                        page = data;
                        return [2 /*return*/, page];
                }
            });
        });
    }
    function menu() {
        var cards = menuItems.map(function (_a) {
            var _b = __read(_a, 4), icon = _b[0], title = _b[1], desc = _b[2], file = _b[3];
            return "<a class=\"pa-action-card\" href=\"".concat(link(file), "\"><span class=\"pa-action-icon\">").concat(icon, "</span><span><b>").concat(esc(title), "</b><small>").concat(esc(desc), "</small></span><strong>\u203A</strong></a>");
        }).join('');
        frame('Page actions', 'Open each Page tool on its own screen. Your Page dashboard remains separate.', "<section class=\"pa-menu-grid\">".concat(cards, "</section>"));
    }
    function imageEditor(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var avatar, field, folder, current, _a, title, input;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        avatar = kind === 'profile-photo';
                        field = avatar ? 'avatar_path' : 'cover_path';
                        folder = avatar ? 'pages-avatar' : 'pages-cover';
                        if (!page[field]) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.mediaUrl(page[field])];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = '';
                        _b.label = 3;
                    case 3:
                        current = _a;
                        title = avatar ? 'Page profile picture' : 'Page cover picture';
                        frame(title, avatar ? 'Choose a square image that members can recognize easily.' : 'Choose a wide image that represents your Page.');
                        root.querySelector('.pa-heading').insertAdjacentHTML('afterend', "\n      <section class=\"pa-panel\">\n        <div class=\"pa-photo-preview ".concat(avatar ? 'is-avatar' : 'is-cover', "\" id=\"photo-preview\">").concat(current ? "<img src=\"".concat(esc(current), "\" alt=\"Current Page ").concat(avatar ? 'profile' : 'cover', "\">") : "<span>".concat(avatar ? esc(page.name.slice(0, 1).toUpperCase()) : 'Your Page cover will appear here', "</span>"), "</div>\n        <label class=\"pa-label\" for=\"page-photo-file\">").concat(avatar ? 'Select profile picture' : 'Select cover picture', "</label>\n        <input class=\"pa-input\" type=\"file\" id=\"page-photo-file\" accept=\"image/jpeg,image/png,image/webp,image/gif\">\n        <small class=\"pa-help\">").concat(avatar ? 'JPG, PNG, WebP or GIF · maximum 5 MB.' : 'JPG, PNG, WebP or GIF · maximum 12 MB.', "</small>\n        <div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"button\" id=\"save-page-photo\">Save picture</button><a class=\"pa-secondary\" href=\"").concat(dashboard(), "\">Cancel</a></div>\n      </section>"));
                        input = $('#page-photo-file');
                        input.addEventListener('change', function () {
                            var _a;
                            var file = (_a = input.files) === null || _a === void 0 ? void 0 : _a[0];
                            if (!file)
                                return;
                            var url = URL.createObjectURL(file);
                            $('#photo-preview').innerHTML = "<img src=\"".concat(url, "\" alt=\"Selected Page image\">");
                        });
                        $('#save-page-photo').onclick = function () { return __awaiter(_this, void 0, void 0, function () {
                            var file, button, path, error, e_1;
                            var _a;
                            var _b;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        file = (_b = input.files) === null || _b === void 0 ? void 0 : _b[0];
                                        if (!file)
                                            return [2 /*return*/, message('Choose an image first.', 'error')];
                                        button = $('#save-page-photo');
                                        button.disabled = true;
                                        button.textContent = 'Uploading…';
                                        _c.label = 1;
                                    case 1:
                                        _c.trys.push([1, 5, , 6]);
                                        return [4 /*yield*/, FX.upload(file, folder)];
                                    case 2:
                                        path = _c.sent();
                                        return [4 /*yield*/, FX.client.from('frnxup_pages').update((_a = {}, _a[field] = path, _a)).eq('id', page.id).eq('owner_user_id', FX.user.id)];
                                    case 3:
                                        error = (_c.sent()).error;
                                        if (error)
                                            throw error;
                                        return [4 /*yield*/, log(avatar ? 'profile_picture_updated' : 'cover_picture_updated', { file_name: file.name })];
                                    case 4:
                                        _c.sent();
                                        message('Picture saved successfully.', 'success');
                                        FX.toast("".concat(title, " updated."));
                                        setTimeout(function () { return location.assign(dashboard()); }, 650);
                                        return [3 /*break*/, 6];
                                    case 5:
                                        e_1 = _c.sent();
                                        FXStates.failUpload($('#action-message'), e_1, { retry: function () { return $('#save-page-photo').click(); } });
                                        button.disabled = false;
                                        button.textContent = 'Save picture';
                                        return [3 /*break*/, 6];
                                    case 6: return [2 /*return*/];
                                }
                            });
                        }); };
                        return [2 /*return*/];
                }
            });
        });
    }
    function createPost() {
        var _this = this;
        frame('Create a Page post', 'Publish an update in your Page identity. Photos or one video can be attached.', "\n      <form class=\"pa-panel\" id=\"page-post-form\">\n        <label class=\"pa-label\" for=\"post-text\">Post text</label><textarea class=\"pa-input\" id=\"post-text\" maxlength=\"5000\" rows=\"6\" placeholder=\"What's happening with your Page?\"></textarea>\n        <label class=\"pa-label\" for=\"post-files\">Photos or video</label><input class=\"pa-input\" id=\"post-files\" type=\"file\" accept=\"image/*,video/*\" multiple>\n        <small class=\"pa-help\">Up to 20 photos, or one video. Photos and video cannot be mixed in one post.</small><div id=\"post-preview\" class=\"pa-preview-grid\"></div>\n        <div class=\"pa-buttons\"><button class=\"pa-primary\" id=\"publish-page-post\" type=\"submit\">Publish post</button><a class=\"pa-secondary\" href=\"".concat(dashboard(), "\">Cancel</a></div>\n      </form>"));
        var input = $('#post-files');
        input.onchange = function () { var host = $('#post-preview'); host.replaceChildren(); __spreadArray([], __read((input.files || [])), false).forEach(function (f) { var url = URL.createObjectURL(f), el = document.createElement(f.type.startsWith('video/') ? 'video' : 'img'); el.src = url; if (el.tagName === 'VIDEO') {
            el.controls = true;
            el.playsInline = true;
        } host.append(el); }); };
        $('#page-post-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () {
            var files, videos, body, btn, uploaded, postId, files_1, files_1_1, file, path, e_2_1, first, _a, data, error, uploaded_1, uploaded_1_1, item, mediaError, e_3_1, err_1;
            var e_2, _b, e_3, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        e.preventDefault();
                        files = __spreadArray([], __read((input.files || [])), false), videos = files.filter(function (f) { return f.type.startsWith('video/'); });
                        if (files.length > 20 || videos.length > 1 || (videos.length && files.length > 1) || files.some(function (f) { return !f.type.startsWith('image/') && !f.type.startsWith('video/'); }))
                            return [2 /*return*/, message('Choose up to 20 photos OR one video.', 'error')];
                        body = $('#post-text').value.trim();
                        if (!body && !files.length)
                            return [2 /*return*/, message('Write something or attach media before publishing.', 'error')];
                        btn = $('#publish-page-post');
                        btn.disabled = true;
                        btn.textContent = 'Publishing…';
                        uploaded = [], postId = null;
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 20, , 25]);
                        _d.label = 2;
                    case 2:
                        _d.trys.push([2, 7, 8, 9]);
                        files_1 = __values(files), files_1_1 = files_1.next();
                        _d.label = 3;
                    case 3:
                        if (!!files_1_1.done) return [3 /*break*/, 6];
                        file = files_1_1.value;
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 4:
                        path = _d.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _d.label = 5;
                    case 5:
                        files_1_1 = files_1.next();
                        return [3 /*break*/, 3];
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        e_2_1 = _d.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 9];
                    case 8:
                        try {
                            if (files_1_1 && !files_1_1.done && (_b = files_1.return)) _b.call(files_1);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 9:
                        first = uploaded[0] || null;
                        return [4 /*yield*/, FX.client.from('posts').insert({ user_id: FX.user.id, page_id: page.id, body: body, media_path: (first === null || first === void 0 ? void 0 : first.media_path) || null, media_type: (first === null || first === void 0 ? void 0 : first.media_type) || null, visibility: 'public' }).select('id').single()];
                    case 10:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = data.id;
                        _d.label = 11;
                    case 11:
                        _d.trys.push([11, 16, 17, 18]);
                        uploaded_1 = __values(uploaded), uploaded_1_1 = uploaded_1.next();
                        _d.label = 12;
                    case 12:
                        if (!!uploaded_1_1.done) return [3 /*break*/, 15];
                        item = uploaded_1_1.value;
                        return [4 /*yield*/, FX.client.from('post_media').insert(__assign({ post_id: postId }, item))];
                    case 13:
                        mediaError = (_d.sent()).error;
                        if (mediaError)
                            throw mediaError;
                        _d.label = 14;
                    case 14:
                        uploaded_1_1 = uploaded_1.next();
                        return [3 /*break*/, 12];
                    case 15: return [3 /*break*/, 18];
                    case 16:
                        e_3_1 = _d.sent();
                        e_3 = { error: e_3_1 };
                        return [3 /*break*/, 18];
                    case 17:
                        try {
                            if (uploaded_1_1 && !uploaded_1_1.done && (_c = uploaded_1.return)) _c.call(uploaded_1);
                        }
                        finally { if (e_3) throw e_3.error; }
                        return [7 /*endfinally*/];
                    case 18: return [4 /*yield*/, log('post_published', { post_id: postId, media_count: uploaded.length })];
                    case 19:
                        _d.sent();
                        message('Your Page post has been published.', 'success');
                        FX.toast('Page post published.');
                        setTimeout(function () { return location.assign(dashboard()); }, 700);
                        return [3 /*break*/, 25];
                    case 20:
                        err_1 = _d.sent();
                        if (!postId) return [3 /*break*/, 22];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId)];
                    case 21:
                        _d.sent();
                        _d.label = 22;
                    case 22:
                        if (!uploaded.length) return [3 /*break*/, 24];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (x) { return x.media_path; }))];
                    case 23:
                        _d.sent();
                        _d.label = 24;
                    case 24:
                        FXStates.failUpload($('#action-message'), err_1, { retry: function () { return $('#page-post-form').requestSubmit(); } });
                        btn.disabled = false;
                        btn.textContent = 'Publish post';
                        return [3 /*break*/, 25];
                    case 25: return [2 /*return*/];
                }
            });
        }); };
    }
    function switchAccount() {
        var _this = this;
        frame('Switch to personal account', 'This ends Page mode on this device. Your Page and its posts remain unchanged.', "<section class=\"pa-panel\"><div class=\"pa-notice\"><b>What happens next?</b><p>You will return to your personal Frnxup dashboard. You can switch back to this Page at any time.</p></div><div class=\"pa-buttons\"><button class=\"pa-primary\" id=\"confirm-switch-personal\" type=\"button\">Switch to personal account</button><a class=\"pa-secondary\" href=\"".concat(dashboard(), "\">Stay on this Page</a></div></section>"));
        $('#confirm-switch-personal').onclick = function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, log('switched_to_personal_account')];
                case 1:
                    _a.sent();
                    FX.setActivePage(null);
                    location.assign('/Dashboard/index.html');
                    return [2 /*return*/];
            }
        }); }); };
    }
    function sharePage() {
        var _this = this;
        var url = shareUrl();
        frame('Share your Page', 'Copy the Page link or use your phone’s share sheet to send it to people.', "<section class=\"pa-panel\"><label class=\"pa-label\" for=\"page-share-url\">Public Page link</label><input class=\"pa-input\" id=\"page-share-url\" readonly value=\"".concat(esc(url), "\"><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"button\" id=\"copy-page-link\">Copy link</button><button class=\"pa-secondary\" type=\"button\" id=\"native-share-page\">Share\u2026</button></div><p class=\"pa-help\">Anyone with access to this Page can open the link. ").concat(page.visibility_mode === 'hidden' ? 'This Page is currently hidden; make it public in Page status before sharing.' : '', "</p></section>"));
        $('#copy-page-link').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var _1; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, navigator.clipboard.writeText(url)];
                case 1:
                    _a.sent();
                    message('Page link copied.', 'success');
                    return [3 /*break*/, 3];
                case 2:
                    _1 = _a.sent();
                    $('#page-share-url').select();
                    message('Select and copy the link above.', 'info');
                    return [3 /*break*/, 3];
                case 3: return [2 /*return*/];
            }
        }); }); };
        $('#native-share-page').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var e_4; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 5, , 6]);
                    if (!navigator.share) return [3 /*break*/, 2];
                    return [4 /*yield*/, navigator.share({ title: page.name, text: "Visit ".concat(page.name, " on Frnxup"), url: url })];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 4];
                case 2: return [4 /*yield*/, navigator.clipboard.writeText(url)];
                case 3:
                    _a.sent();
                    message('Page link copied.', 'success');
                    _a.label = 4;
                case 4: return [3 /*break*/, 6];
                case 5:
                    e_4 = _a.sent();
                    if (e_4.name !== 'AbortError')
                        message('Your browser could not open the share sheet. Copy the link instead.', 'error');
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        }); }); };
    }
    function followers() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, rows, error, ids, _b, members, memberError, map, _c;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        frame('Manage supporters', 'Review the members who support this Page. Removing a supporter does not block their personal account.', "<section class=\"pa-panel\"><div id=\"page-followers-list\" class=\"pa-list\"><p>Loading supporters\u2026</p></div></section>");
                        host = $('#page-followers-list');
                        FXStates.loading(host, { title: 'Loading Page supporters', message: 'Fetching members who support this Page.' });
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').select('user_id,created_at').eq('page_id', page.id).order('created_at', { ascending: false })];
                    case 1:
                        _a = _d.sent(), rows = _a.data, error = _a.error;
                        if (error) {
                            stateError(host, error, followers);
                            return [2 /*return*/];
                        }
                        if (!(rows === null || rows === void 0 ? void 0 : rows.length)) {
                            stateEmpty(host, 'No supporters yet', 'This Page does not have any supporters yet.');
                            return [2 /*return*/];
                        }
                        ids = rows.map(function (x) { return x.user_id; });
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids)];
                    case 2:
                        _b = _d.sent(), members = _b.data, memberError = _b.error;
                        if (memberError) {
                            stateError(host, memberError, followers);
                            return [2 /*return*/];
                        }
                        map = new Map((members || []).map(function (m) { return [m.id, m]; }));
                        _c = host;
                        return [4 /*yield*/, Promise.all(rows.map(function (row) { return __awaiter(_this, void 0, void 0, function () { var m, avatar, _a; return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        m = map.get(row.user_id) || {};
                                        if (!m.avatar_path) return [3 /*break*/, 2];
                                        return [4 /*yield*/, FX.mediaUrl(m.avatar_path)];
                                    case 1:
                                        _a = _b.sent();
                                        return [3 /*break*/, 3];
                                    case 2:
                                        _a = '';
                                        _b.label = 3;
                                    case 3:
                                        avatar = _a;
                                        return [2 /*return*/, "<article class=\"pa-member-row\"><div class=\"pa-member-avatar\">".concat(avatar ? "<img src=\"".concat(esc(avatar), "\" alt=\"\">") : esc((m.display_name || m.username || 'F').slice(0, 1).toUpperCase()), "</div><div class=\"pa-member-copy\"><b>").concat(esc(m.display_name || m.username || 'Frnxup member'), "</b><small>@").concat(esc(m.username || 'member'), " \u00B7 ").concat(esc(FX.relative(row.created_at)), "</small></div><button type=\"button\" class=\"pa-secondary\" data-remove-follower=\"").concat(esc(row.user_id), "\">Remove</button></article>")];
                                }
                            }); }); })).then(function (x) { return x.join(''); })];
                    case 3:
                        _c.innerHTML = _d.sent();
                        FXStates.loaded(host);
                        host.querySelectorAll('[data-remove-follower]').forEach(function (button) { return button.onclick = function () { return __awaiter(_this, void 0, void 0, function () { var removeError; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!confirm('Remove this member from your Page supporters?'))
                                        return [2 /*return*/];
                                    button.disabled = true;
                                    return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', page.id).eq('user_id', button.dataset.removeFollower)];
                                case 1:
                                    removeError = (_a.sent()).error;
                                    if (removeError) {
                                        message(removeError.message, 'error');
                                        button.disabled = false;
                                        return [2 /*return*/];
                                    }
                                    return [4 /*yield*/, log('follower_removed', { user_id: button.dataset.removeFollower })];
                                case 2:
                                    _a.sent();
                                    button.closest('.pa-member-row').remove();
                                    if (!host.querySelector('.pa-member-row'))
                                        host.innerHTML = '<p class="pa-empty">This Page does not have any supporters yet.</p>';
                                    return [2 /*return*/];
                            }
                        }); }); }; });
                        return [2 /*return*/];
                }
            });
        });
    }
    function editDetails() {
        var _this = this;
        frame('Edit Page details', 'Update the information shown on your public Page.', "<form class=\"pa-panel\" id=\"edit-page-form\"><label class=\"pa-label\" for=\"edit-name\">Page name</label><input class=\"pa-input\" id=\"edit-name\" required maxlength=\"80\" value=\"".concat(esc(page.name), "\"><label class=\"pa-label\" for=\"edit-slug\">Page link slug</label><input class=\"pa-input\" id=\"edit-slug\" required minlength=\"3\" maxlength=\"40\" pattern=\"[a-z0-9-]{3,40}\" value=\"").concat(esc(page.slug), "\"><label class=\"pa-label\" for=\"edit-category\">Category</label><input class=\"pa-input\" id=\"edit-category\" maxlength=\"80\" value=\"").concat(esc(page.category || 'Other'), "\"><label class=\"pa-label\" for=\"edit-about\">Description</label><textarea class=\"pa-input\" id=\"edit-about\" maxlength=\"3000\" rows=\"5\">").concat(esc(page.about || ''), "</textarea><label class=\"pa-label\" for=\"edit-location\">Location</label><input class=\"pa-input\" id=\"edit-location\" maxlength=\"120\" value=\"").concat(esc(page.location || ''), "\"><label class=\"pa-label\" for=\"edit-website\">Website</label><input class=\"pa-input\" id=\"edit-website\" type=\"url\" maxlength=\"240\" value=\"").concat(esc(page.website || ''), "\"><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"submit\">Save Page details</button><a class=\"pa-secondary\" href=\"").concat(dashboard(), "\">Cancel</a></div></form>"));
        $('#edit-page-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var payload, btn, error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    e.preventDefault();
                    payload = { name: $('#edit-name').value.trim(), slug: $('#edit-slug').value.trim().toLowerCase(), category: $('#edit-category').value.trim() || 'Other', about: $('#edit-about').value.trim(), location: $('#edit-location').value.trim() || null, website: $('#edit-website').value.trim() || null };
                    if (payload.name.length < 2 || !/^[a-z0-9-]{3,40}$/.test(payload.slug))
                        return [2 /*return*/, message('Check the Page name and link format.', 'error')];
                    btn = e.submitter;
                    btn.disabled = true;
                    return [4 /*yield*/, FX.client.from('frnxup_pages').update(payload).eq('id', page.id).eq('owner_user_id', FX.user.id)];
                case 1:
                    error = (_a.sent()).error;
                    btn.disabled = false;
                    if (error)
                        return [2 /*return*/, message(error.message, 'error')];
                    Object.assign(page, payload);
                    return [4 /*yield*/, log('page_details_updated', { fields: Object.keys(payload) })];
                case 2:
                    _a.sent();
                    message('Page details saved.', 'success');
                    setTimeout(function () { return location.assign(dashboard()); }, 650);
                    return [2 /*return*/];
            }
        }); }); };
    }
    function settings() {
        var _this = this;
        frame('Page settings', 'Control your supporter count and public discoverability.', "<form class=\"pa-panel\" id=\"page-settings-form\"><label class=\"pa-check\"><input id=\"show-follower-count\" type=\"checkbox\" ".concat(page.follower_count_visible ? 'checked' : '', "><span><b>Show supporter count publicly</b><small>When disabled, only you can see the exact count.</small></span></label><label class=\"pa-label\" for=\"page-visibility\">Page visibility</label><select class=\"pa-input\" id=\"page-visibility\"><option value=\"public\" ").concat(page.visibility_mode !== 'hidden' ? 'selected' : '', ">Public \u2014 anyone can view and support</option><option value=\"hidden\" ").concat(page.visibility_mode === 'hidden' ? 'selected' : '', ">Hidden \u2014 only you can view and manage it</option></select><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"submit\">Save settings</button><a class=\"pa-secondary\" href=\"").concat(dashboard(), "\">Cancel</a></div></form>"));
        $('#page-settings-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var payload, btn, error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    e.preventDefault();
                    payload = { follower_count_visible: $('#show-follower-count').checked, visibility_mode: $('#page-visibility').value };
                    btn = e.submitter;
                    btn.disabled = true;
                    return [4 /*yield*/, FX.client.from('frnxup_pages').update(payload).eq('id', page.id).eq('owner_user_id', FX.user.id)];
                case 1:
                    error = (_a.sent()).error;
                    btn.disabled = false;
                    if (error)
                        return [2 /*return*/, message(error.message, 'error')];
                    Object.assign(page, payload);
                    return [4 /*yield*/, log('page_settings_updated', payload)];
                case 2:
                    _a.sent();
                    message('Page settings saved.', 'success');
                    return [2 /*return*/];
            }
        }); }); };
    }
    function status() {
        var statusText = page.status === 'active' ? 'Active' : 'Not active';
        var visText = page.visibility_mode === 'hidden' ? 'Hidden from public' : 'Public';
        frame('Page status', 'Check whether visitors can discover your Page and whether it is active on Frnxup.', "<section class=\"pa-panel\"><div class=\"pa-status-grid\"><div><small>FRNXUP STATUS</small><b class=\"pa-status-pill ".concat(page.status === 'active' ? 'is-good' : 'is-warning', "\">").concat(esc(statusText), "</b></div><div><small>VISIBILITY</small><b class=\"pa-status-pill ").concat(page.visibility_mode === 'hidden' ? 'is-warning' : 'is-good', "\">").concat(esc(visText), "</b></div><div><small>CREATED</small><b>").concat(esc(FX.time(page.created_at)), "</b></div><div><small>PAGE SLUG</small><b>@").concat(esc(page.slug), "</b></div></div><p class=\"pa-help\">Page account status is controlled by Frnxup moderation. You can change public visibility in the Page settings screen.</p><div class=\"pa-buttons\"><a class=\"pa-primary\" href=\"").concat(link('settings'), "\">Change visibility</a><a class=\"pa-secondary\" href=\"").concat(dashboard(), "\">Back to Page</a></div></section>"));
    }
    function actionButton() {
        var _this = this;
        frame('Add action button', 'Add a helpful call-to-action to the public Page, such as Contact, Visit website or Learn more.', "<form class=\"pa-panel\" id=\"cta-form\"><label class=\"pa-check\"><input type=\"checkbox\" id=\"cta-enabled\" ".concat(page.action_button_enabled ? 'checked' : '', "><span><b>Show action button on public Page</b><small>Visitors will see this button near the Page support controls.</small></span></label><label class=\"pa-label\" for=\"cta-label\">Button label</label><select id=\"cta-label\" class=\"pa-input\"><option ").concat(page.action_button_label === 'Contact' ? 'selected' : '', ">Contact</option><option ").concat(page.action_button_label === 'Visit website' ? 'selected' : '', ">Visit website</option><option ").concat(page.action_button_label === 'Shop now' ? 'selected' : '', ">Shop now</option><option ").concat(page.action_button_label === 'Learn more' ? 'selected' : '', ">Learn more</option><option ").concat(page.action_button_label === 'Book now' ? 'selected' : '', ">Book now</option><option ").concat(page.action_button_label === 'Sign up' ? 'selected' : '', ">Sign up</option></select><label class=\"pa-label\" for=\"cta-url\">Destination URL</label><input class=\"pa-input\" type=\"url\" id=\"cta-url\" placeholder=\"https://example.com\" value=\"").concat(esc(page.action_button_url || ''), "\"><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"submit\">Save action button</button><a class=\"pa-secondary\" href=\"").concat(dashboard(), "\">Cancel</a></div></form>"));
        $('#cta-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var enabled, url, payload, btn, error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    e.preventDefault();
                    enabled = $('#cta-enabled').checked, url = safeUrl($('#cta-url').value.trim());
                    if (enabled && !url)
                        return [2 /*return*/, message('Enter a valid http:// or https:// destination URL.', 'error')];
                    payload = { action_button_enabled: enabled, action_button_label: $('#cta-label').value, action_button_url: url || null };
                    btn = e.submitter;
                    btn.disabled = true;
                    return [4 /*yield*/, FX.client.from('frnxup_pages').update(payload).eq('id', page.id)];
                case 1:
                    error = (_a.sent()).error;
                    btn.disabled = false;
                    if (error)
                        return [2 /*return*/, message(error.message, 'error')];
                    Object.assign(page, payload);
                    return [4 /*yield*/, log('action_button_updated', payload)];
                case 2:
                    _a.sent();
                    message('Public action button saved.', 'success');
                    return [2 /*return*/];
            }
        }); }); };
    }
    function invite() {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                frame('Invite people to support', 'Enter a Frnxup username. The member will receive an invitation to support your Page.', "<form class=\"pa-panel\" id=\"invite-form\"><label class=\"pa-label\" for=\"invite-username\">Frnxup username</label><input class=\"pa-input\" id=\"invite-username\" placeholder=\"username\" maxlength=\"24\" autocomplete=\"off\" required><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"submit\">Send invitation</button><a class=\"pa-secondary\" href=\"".concat(dashboard(), "\">Cancel</a></div></form><section class=\"pa-panel\"><h2>Recent invitations sent</h2><div id=\"sent-invites\" class=\"pa-list\">Loading\u2026</div></section>"));
                $('#invite-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () {
                    var username, btn, _a, member, lookupError, error;
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                e.preventDefault();
                                username = $('#invite-username').value.trim().replace(/^@/, '');
                                if (!/^[A-Za-z0-9_]{3,24}$/.test(username))
                                    return [2 /*return*/, message('Enter a valid Frnxup username.', 'error')];
                                btn = e.submitter;
                                btn.disabled = true;
                                return [4 /*yield*/, FX.client.from('profiles').select('id,username').ilike('username', username).maybeSingle()];
                            case 1:
                                _a = _b.sent(), member = _a.data, lookupError = _a.error;
                                if (lookupError) {
                                    btn.disabled = false;
                                    return [2 /*return*/, message(lookupError.message, 'error')];
                                }
                                if (!member) {
                                    btn.disabled = false;
                                    return [2 /*return*/, message('No Frnxup member was found with that username.', 'error')];
                                }
                                if (member.id === FX.user.id) {
                                    btn.disabled = false;
                                    return [2 /*return*/, message('You cannot invite yourself.', 'error')];
                                }
                                return [4 /*yield*/, FX.client.from('frnxup_page_invitations').upsert({ page_id: page.id, invited_user_id: member.id, invited_by: FX.user.id, status: 'pending' }, { onConflict: 'page_id,invited_user_id' })];
                            case 2:
                                error = (_b.sent()).error;
                                btn.disabled = false;
                                if (error)
                                    return [2 /*return*/, message(error.message, 'error')];
                                return [4 /*yield*/, log('page_invitation_sent', { username: member.username })];
                            case 3:
                                _b.sent();
                                $('#invite-username').value = '';
                                message("Invitation sent to @".concat(member.username, "."), 'success');
                                loadSentInvites();
                                return [2 /*return*/];
                        }
                    });
                }); };
                loadSentInvites();
                return [2 /*return*/];
            });
        });
    }
    function loadSentInvites() {
        return __awaiter(this, void 0, void 0, function () { var host, _a, data, error; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    host = $('#sent-invites');
                    if (!host)
                        return [2 /*return*/];
                    return [4 /*yield*/, FX.client.from('frnxup_page_invitations').select('id,status,created_at,member:profiles!frnxup_page_invitations_invited_user_id_fkey(username,display_name)').eq('page_id', page.id).order('created_at', { ascending: false }).limit(30)];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error) {
                        stateError(host, error, loadSentInvites);
                        return [2 /*return*/];
                    }
                    if (!(data === null || data === void 0 ? void 0 : data.length)) {
                        stateEmpty(host, 'No invitations sent', 'You have not sent any invitations yet.');
                        return [2 /*return*/];
                    }
                    host.innerHTML = data.map(function (x) { var _a, _b, _c; return "<div class=\"pa-list-row\"><span><b>".concat(esc(((_a = x.member) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = x.member) === null || _b === void 0 ? void 0 : _b.username) || 'Frnxup member'), "</b><small>@").concat(esc(((_c = x.member) === null || _c === void 0 ? void 0 : _c.username) || 'member'), " \u00B7 ").concat(esc(x.status), "</small></span></div>"); }).join('');
                    FXStates.loaded(host);
                    return [2 /*return*/];
            }
        }); });
    }
    function advertise() {
        var _this = this;
        frame('Advertise with this Page', 'Send an advertising enquiry. A request is not a paid or active campaign; the Frnxup advertising team must review it.', "<form class=\"pa-panel\" id=\"ad-request-form\"><label class=\"pa-label\" for=\"ad-goal\">Campaign objective</label><select class=\"pa-input\" id=\"ad-goal\"><option>Grow Page supporters</option><option>Promote a product or service</option><option>Promote an event</option><option>Drive visits to a website</option><option>Brand awareness</option></select><label class=\"pa-label\" for=\"ad-budget\">Proposed budget (optional)</label><input class=\"pa-input\" id=\"ad-budget\" maxlength=\"80\" placeholder=\"e.g. \u20A620,000\"><label class=\"pa-label\" for=\"ad-destination\">Destination link (optional)</label><input class=\"pa-input\" id=\"ad-destination\" type=\"url\" placeholder=\"https://example.com\"><label class=\"pa-label\" for=\"ad-notes\">Campaign details</label><textarea class=\"pa-input\" id=\"ad-notes\" maxlength=\"1500\" rows=\"4\" placeholder=\"Tell us what you want to promote.\"></textarea><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"submit\">Submit advertising enquiry</button><a class=\"pa-secondary\" href=\"".concat(dashboard(), "\">Cancel</a></div></form>"));
        $('#ad-request-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var dest, btn, error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    e.preventDefault();
                    dest = $('#ad-destination').value.trim();
                    if (dest && !safeUrl(dest))
                        return [2 /*return*/, message('Destination link must begin with http:// or https://.', 'error')];
                    btn = e.submitter;
                    btn.disabled = true;
                    return [4 /*yield*/, FX.client.from('frnxup_page_ad_requests').insert({ page_id: page.id, owner_user_id: FX.user.id, objective: $('#ad-goal').value, budget_label: $('#ad-budget').value.trim() || null, destination_url: dest || null, notes: $('#ad-notes').value.trim() || null })];
                case 1:
                    error = (_a.sent()).error;
                    btn.disabled = false;
                    if (error)
                        return [2 /*return*/, message(error.message, 'error')];
                    return [4 /*yield*/, log('advertising_enquiry_created', { objective: $('#ad-goal').value })];
                case 2:
                    _a.sent();
                    message('Advertising enquiry submitted for review. No payment has been taken.', 'success');
                    e.target.reset();
                    return [2 /*return*/];
            }
        }); }); };
    }
    function archivedPosts() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        frame('Page archive', 'Restore a post to make it visible on your Page again.', "<section class=\"pa-panel\"><div id=\"archive-list\" class=\"pa-list\">Loading archived posts\u2026</div></section>");
                        host = $('#archive-list');
                        FXStates.loading(host, { title: 'Loading Page archive', message: 'Fetching posts that have been archived.' });
                        return [4 /*yield*/, FX.client.from('frnxup_page_post_archive').select('post_id,archived_at,post:posts(id,body,created_at,media_type)').eq('page_id', page.id).order('archived_at', { ascending: false })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            stateError(host, error, archivedPosts);
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            stateEmpty(host, 'No archived posts', 'There are no archived Page posts.');
                            return [2 /*return*/];
                        }
                        host.innerHTML = data.map(function (x) { var _a; return "<article class=\"pa-post-row\"><b>".concat(esc((((_a = x.post) === null || _a === void 0 ? void 0 : _a.body) || 'Media post').slice(0, 180)), "</b><small>Archived ").concat(esc(FX.relative(x.archived_at)), "</small><button class=\"pa-secondary\" type=\"button\" data-restore-post=\"").concat(esc(x.post_id), "\">Restore post</button></article>"); }).join('');
                        host.querySelectorAll('[data-restore-post]').forEach(function (btn) { return btn.onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    btn.disabled = true;
                                    return [4 /*yield*/, FX.client.from('frnxup_page_post_archive').delete().eq('page_id', page.id).eq('post_id', btn.dataset.restorePost)];
                                case 1:
                                    error = (_a.sent()).error;
                                    if (error) {
                                        btn.disabled = false;
                                        return [2 /*return*/, message(error.message, 'error')];
                                    }
                                    return [4 /*yield*/, log('post_restored', { post_id: btn.dataset.restorePost })];
                                case 2:
                                    _a.sent();
                                    btn.closest('.pa-post-row').remove();
                                    if (!host.querySelector('.pa-post-row'))
                                        host.innerHTML = '<p class="pa-empty">There are no archived Page posts.</p>';
                                    return [2 /*return*/];
                            }
                        }); }); }; });
                        return [2 /*return*/];
                }
            });
        });
    }
    function reviewPosts() {
        return __awaiter(this, void 0, void 0, function () {
            function load() {
                return __awaiter(this, arguments, void 0, function (tab) {
                    var query, _a, data, error, archived, arcs;
                    var _this = this;
                    if (tab === void 0) { tab = 'own'; }
                    return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                FXStates.loading(host, { title: tab === 'own' ? 'Loading Page posts' : 'Loading Page mentions', message: 'Fetching posts for this review section.' });
                                query = FX.client.from('posts').select('id,body,media_type,created_at,user_id').eq('status', 'published').order('created_at', { ascending: false }).limit(40);
                                if (tab === 'own')
                                    query = query.eq('page_id', page.id);
                                else
                                    query = query.ilike('body', "%@".concat(page.slug, "%")).is('page_id', null);
                                return [4 /*yield*/, query];
                            case 1:
                                _a = _b.sent(), data = _a.data, error = _a.error;
                                if (error) {
                                    stateError(host, error, function () { return load(tab); });
                                    return [2 /*return*/];
                                }
                                if (!(data === null || data === void 0 ? void 0 : data.length)) {
                                    stateEmpty(host, tab === 'own' ? 'No Page posts' : 'No mentions found', tab === 'own' ? 'This Page has not published any posts yet.' : 'No public posts mentioning @' + page.slug + ' were found.');
                                    return [2 /*return*/];
                                }
                                archived = new Set();
                                if (!(tab === 'own')) return [3 /*break*/, 3];
                                return [4 /*yield*/, FX.client.from('frnxup_page_post_archive').select('post_id').eq('page_id', page.id)];
                            case 2:
                                arcs = (_b.sent()).data;
                                archived = new Set((arcs || []).map(function (a) { return a.post_id; }));
                                _b.label = 3;
                            case 3:
                                host.innerHTML = data.map(function (p) { return "<article class=\"pa-post-row\"><b>".concat(esc((p.body || 'Media post').slice(0, 220)), "</b><small>").concat(tab === 'own' ? 'Page post' : 'Public mention', " \u00B7 ").concat(esc(FX.relative(p.created_at)), "</small>").concat(tab === 'own' ? "<button type=\"button\" class=\"pa-secondary\" data-archive-post=\"".concat(esc(p.id), "\" ").concat(archived.has(p.id) ? 'disabled' : '', ">").concat(archived.has(p.id) ? 'Archived' : 'Archive post', "</button>") : "<span class=\"pa-help\">Posted by a Frnxup member</span>", "</article>"); }).join('');
                                host.querySelectorAll('[data-archive-post]').forEach(function (btn) { return btn.onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            btn.disabled = true;
                                            return [4 /*yield*/, FX.client.from('frnxup_page_post_archive').insert({ page_id: page.id, post_id: btn.dataset.archivePost, archived_by: FX.user.id })];
                                        case 1:
                                            error = (_a.sent()).error;
                                            if (error) {
                                                btn.disabled = false;
                                                return [2 /*return*/, message(error.message, 'error')];
                                            }
                                            return [4 /*yield*/, log('post_archived', { post_id: btn.dataset.archivePost })];
                                        case 2:
                                            _a.sent();
                                            btn.textContent = 'Archived';
                                            message('Post moved to the Page archive.', 'success');
                                            return [2 /*return*/];
                                    }
                                }); }); }; });
                                return [2 /*return*/];
                        }
                    });
                });
            }
            var host;
            return __generator(this, function (_a) {
                frame('Review posts and tags', 'Archive posts from this Page, or review public posts that mention its @slug.', "<section class=\"pa-panel\"><div class=\"pa-tabs\"><button type=\"button\" class=\"active\" data-review-tab=\"own\">Page posts</button><button type=\"button\" data-review-tab=\"mentions\">Mentions</button></div><div id=\"review-post-list\" class=\"pa-list\">Loading\u2026</div></section>");
                host = $('#review-post-list');
                root.querySelectorAll('[data-review-tab]').forEach(function (btn) { return btn.onclick = function () { root.querySelectorAll('[data-review-tab]').forEach(function (x) { return x.classList.toggle('active', x === btn); }); load(btn.dataset.reviewTab); }; });
                load();
                return [2 /*return*/];
            });
        });
    }
    function highlights() {
        return __awaiter(this, void 0, void 0, function () {
            var input;
            var _this = this;
            return __generator(this, function (_a) {
                frame('Page highlights', 'Add featured images to introduce important products, events or information.', "<form class=\"pa-panel\" id=\"highlight-form\"><label class=\"pa-label\" for=\"highlight-title\">Highlight title</label><input class=\"pa-input\" id=\"highlight-title\" maxlength=\"80\" required placeholder=\"e.g. Latest updates\"><label class=\"pa-label\" for=\"highlight-file\">Highlight image</label><input class=\"pa-input\" id=\"highlight-file\" type=\"file\" accept=\"image/*\" required><div id=\"highlight-preview\" class=\"pa-preview-grid\"></div><button class=\"pa-primary\" type=\"submit\">Add highlight</button></form><section class=\"pa-panel\"><h2>Current highlights</h2><div id=\"highlight-list\" class=\"pa-highlight-grid\">Loading\u2026</div></section>");
                input = $('#highlight-file');
                input.onchange = function () { var _a; var file = (_a = input.files) === null || _a === void 0 ? void 0 : _a[0]; if (file) {
                    var img = document.createElement('img');
                    img.src = URL.createObjectURL(file);
                    $('#highlight-preview').replaceChildren(img);
                } };
                $('#highlight-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var file, title, btn, path, error, err_2; var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            e.preventDefault();
                            file = (_a = input.files) === null || _a === void 0 ? void 0 : _a[0], title = $('#highlight-title').value.trim();
                            if (!file || !file.type.startsWith('image/'))
                                return [2 /*return*/, message('Choose an image for this highlight.', 'error')];
                            btn = e.submitter;
                            btn.disabled = true;
                            btn.textContent = 'Uploading…';
                            _b.label = 1;
                        case 1:
                            _b.trys.push([1, 6, 7, 8]);
                            return [4 /*yield*/, FX.upload(file, 'pages-highlights')];
                        case 2:
                            path = _b.sent();
                            return [4 /*yield*/, FX.client.from('frnxup_page_highlights').insert({ page_id: page.id, owner_user_id: FX.user.id, title: title, media_path: path, media_type: 'image' })];
                        case 3:
                            error = (_b.sent()).error;
                            if (error)
                                throw error;
                            return [4 /*yield*/, log('highlight_added', { title: title })];
                        case 4:
                            _b.sent();
                            e.target.reset();
                            $('#highlight-preview').replaceChildren();
                            FXStates.clearUpload($('#action-message'));
                            message('Highlight added.', 'success');
                            return [4 /*yield*/, loadHighlights()];
                        case 5:
                            _b.sent();
                            return [3 /*break*/, 8];
                        case 6:
                            err_2 = _b.sent();
                            FXStates.failUpload($('#action-message'), err_2, { retry: function () { return $('#highlight-form').requestSubmit(); } });
                            return [3 /*break*/, 8];
                        case 7:
                            btn.disabled = false;
                            btn.textContent = 'Add highlight';
                            return [7 /*endfinally*/];
                        case 8: return [2 /*return*/];
                    }
                }); }); };
                loadHighlights();
                return [2 /*return*/];
            });
        });
    }
    function loadHighlights() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, _b;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#highlight-list');
                        if (!host)
                            return [2 /*return*/];
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading Page highlights', message: 'Fetching featured images for this Page.' });
                        return [4 /*yield*/, FX.client.from('frnxup_page_highlights').select('*').eq('page_id', page.id).order('created_at', { ascending: false })];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            stateError(host, error, loadHighlights);
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            stateEmpty(host, 'No highlights yet', 'No highlights have been added to this Page.');
                            return [2 /*return*/];
                        }
                        _b = host;
                        return [4 /*yield*/, Promise.all(data.map(function (h) { return __awaiter(_this, void 0, void 0, function () { var url; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, FX.mediaUrl(h.media_path)];
                                    case 1:
                                        url = _a.sent();
                                        return [2 /*return*/, "<article class=\"pa-highlight-card\">".concat(url ? "<img src=\"".concat(esc(url), "\" alt=\"\">") : '', "<b>").concat(esc(h.title), "</b><button type=\"button\" class=\"pa-secondary\" data-delete-highlight=\"").concat(esc(h.id), "\">Remove</button></article>")];
                                }
                            }); }); })).then(function (x) { return x.join(''); })];
                    case 2:
                        _b.innerHTML = _c.sent();
                        FXStates.loaded(host);
                        host.querySelectorAll('[data-delete-highlight]').forEach(function (btn) { return btn.onclick = function () { return __awaiter(_this, void 0, void 0, function () { var error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!confirm('Remove this highlight?'))
                                        return [2 /*return*/];
                                    btn.disabled = true;
                                    return [4 /*yield*/, FX.client.from('frnxup_page_highlights').delete().eq('id', btn.dataset.deleteHighlight).eq('page_id', page.id)];
                                case 1:
                                    error = (_a.sent()).error;
                                    if (error) {
                                        btn.disabled = false;
                                        return [2 /*return*/, message(error.message, 'error')];
                                    }
                                    return [4 /*yield*/, log('highlight_removed', { highlight_id: btn.dataset.deleteHighlight })];
                                case 2:
                                    _a.sent();
                                    loadHighlights();
                                    return [2 /*return*/];
                            }
                        }); }); }; });
                        return [2 /*return*/];
                }
            });
        });
    }
    function search() {
        var _this = this;
        frame('Search Page posts', 'Search text published by this Page.', "<section class=\"pa-panel\"><form id=\"page-search-form\" class=\"pa-search\"><input class=\"pa-input\" id=\"page-search-query\" maxlength=\"100\" placeholder=\"Search Page posts\u2026\" required><button class=\"pa-primary\" type=\"submit\">Search</button></form><div id=\"page-search-results\" class=\"pa-list\"></div></section>");
        $('#page-search-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var term, host, _a, data, error; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    e.preventDefault();
                    term = $('#page-search-query').value.trim();
                    if (term.length < 2)
                        return [2 /*return*/, message('Enter at least two characters.', 'error')];
                    host = $('#page-search-results');
                    FXStates.loading(host, { title: 'Searching Page posts', message: 'Looking for matching public posts.' });
                    return [4 /*yield*/, FX.client.from('posts').select('id,body,created_at,media_type').eq('page_id', page.id).eq('status', 'published').ilike('body', "%".concat(term.replace(/[%_]/g, '\\$&'), "%")).order('created_at', { ascending: false }).limit(50)];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error) {
                        stateError(host, error, function () { return $('#page-search-form').requestSubmit(); });
                        return [2 /*return*/];
                    }
                    if (!(data === null || data === void 0 ? void 0 : data.length)) {
                        stateEmpty(host, 'No matching posts', 'Try another search term.');
                        return [2 /*return*/];
                    }
                    host.innerHTML = data.map(function (p) { return "<article class=\"pa-post-row\"><b>".concat(esc(p.body || 'Media post'), "</b><small>").concat(esc(FX.relative(p.created_at)), "</small></article>"); }).join('');
                    FXStates.loaded(host);
                    return [2 /*return*/];
            }
        }); }); };
    }
    function story() {
        return __awaiter(this, void 0, void 0, function () {
            var input;
            var _this = this;
            return __generator(this, function (_a) {
                frame('Add to Page story', 'Share one photo or video with your Page supporters. Stories expire automatically after 24 hours.', "<form class=\"pa-panel\" id=\"page-story-form\"><label class=\"pa-label\" for=\"story-caption\">Caption (optional)</label><textarea class=\"pa-input\" id=\"story-caption\" maxlength=\"500\" rows=\"3\"></textarea><label class=\"pa-label\" for=\"story-file\">Photo or video</label><input class=\"pa-input\" id=\"story-file\" type=\"file\" accept=\"image/*,video/*\" required><div id=\"story-preview\" class=\"pa-preview-grid\"></div><div class=\"pa-buttons\"><button class=\"pa-primary\" type=\"submit\">Share story</button><a class=\"pa-secondary\" href=\"".concat(dashboard(), "\">Cancel</a></div></form>"));
                input = $('#story-file');
                input.onchange = function () { var _a; var f = (_a = input.files) === null || _a === void 0 ? void 0 : _a[0]; if (!f)
                    return; var url = URL.createObjectURL(f), el = document.createElement(f.type.startsWith('video/') ? 'video' : 'img'); el.src = url; if (el.tagName === 'VIDEO') {
                    el.controls = true;
                    el.playsInline = true;
                } $('#story-preview').replaceChildren(el); };
                $('#page-story-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var f, btn, path, error, err_3; var _a; return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            e.preventDefault();
                            f = (_a = input.files) === null || _a === void 0 ? void 0 : _a[0];
                            if (!f || (!f.type.startsWith('image/') && !f.type.startsWith('video/')))
                                return [2 /*return*/, message('Choose a photo or video.', 'error')];
                            btn = e.submitter;
                            btn.disabled = true;
                            btn.textContent = 'Uploading…';
                            _b.label = 1;
                        case 1:
                            _b.trys.push([1, 5, , 6]);
                            return [4 /*yield*/, FX.upload(f, 'pages-stories')];
                        case 2:
                            path = _b.sent();
                            return [4 /*yield*/, FX.client.from('frnxup_page_stories').insert({ page_id: page.id, owner_user_id: FX.user.id, media_path: path, media_type: f.type.startsWith('video/') ? 'video' : 'image', caption: $('#story-caption').value.trim() })];
                        case 3:
                            error = (_b.sent()).error;
                            if (error)
                                throw error;
                            return [4 /*yield*/, log('story_published', { media_type: f.type.startsWith('video/') ? 'video' : 'image' })];
                        case 4:
                            _b.sent();
                            message('Your Page story is live for 24 hours.', 'success');
                            setTimeout(function () { return location.assign(dashboard()); }, 700);
                            return [3 /*break*/, 6];
                        case 5:
                            err_3 = _b.sent();
                            FXStates.failUpload($('#action-message'), err_3, { retry: function () { return $('#page-story-form').requestSubmit(); } });
                            btn.disabled = false;
                            btn.textContent = 'Share story';
                            return [3 /*break*/, 6];
                        case 6: return [2 /*return*/];
                    }
                }); }); };
                return [2 /*return*/];
            });
        });
    }
    function activity() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        frame('Page activity log', 'Review recent actions carried out by Page administrators.', "<section class=\"pa-panel\"><div id=\"page-activity-list\" class=\"pa-list\">Loading activity\u2026</div></section>");
                        host = $('#page-activity-list');
                        FXStates.loading(host, { title: 'Loading Page activity', message: 'Fetching recent management actions.' });
                        return [4 /*yield*/, FX.client.from('frnxup_page_activity').select('action,details,created_at').eq('page_id', page.id).order('created_at', { ascending: false }).limit(100)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            stateError(host, error, activity);
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            stateEmpty(host, 'No activity recorded', 'No Page actions have been recorded yet.');
                            return [2 /*return*/];
                        }
                        host.innerHTML = data.map(function (row) { return "<article class=\"pa-list-row\"><span><b>".concat(esc(row.action.replace(/_/g, ' ')), "</b><small>").concat(esc(FX.time(row.created_at)), "</small></span><small>").concat(esc(JSON.stringify(row.details || {}).slice(0, 160)), "</small></article>"); }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function advertiseHistory() {
        return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
            return [2 /*return*/];
        }); });
    }
    var views = { actions: menu, 'profile-photo': function () { return imageEditor('profile-photo'); }, 'cover-photo': function () { return imageEditor('cover-photo'); }, 'create-post': createPost, 'switch-account': switchAccount, share: sharePage, followers: followers, 'edit-details': editDetails, settings: settings, status: status, 'action-button': actionButton, invite: invite, advertise: advertise, archive: archivedPosts, 'review-posts': reviewPosts, highlights: highlights, search: search, story: story, 'activity-log': activity };
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 5, , 6]);
                        return [4 /*yield*/, loadPage()];
                    case 1:
                        _a.sent();
                        document.title = "".concat(page.name, " \u00B7 ").concat(action.replace(/-/g, ' '), " \u00B7 Frnxup");
                        if (!views[action]) return [3 /*break*/, 3];
                        return [4 /*yield*/, views[action]()];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        menu();
                        _a.label = 4;
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        error_1 = _a.sent();
                        if (root)
                            FXStates.fail(root, error_1, { retry: init, title: 'Page action could not be loaded' });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init, { once: true });
    else
        init();
})();
