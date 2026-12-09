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
    var $$ = function (selector, root) {
        if (root === void 0) { root = document; }
        return __spreadArray([], __read(root.querySelectorAll(selector)), false);
    };
    var params = new URLSearchParams(location.search);
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? FX.esc(value == null ? '' : String(value)) : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var tabNames = { all: 'Posts', photos: 'Photos', reels: 'Reels', mentions: 'Mentions' };
    var page = null;
    var pageAvatarUrl = '';
    var supportDestinationUrl = '';
    var isOwner = false;
    var isSupporting = false;
    var activeTab = 'all';
    var feedRequest = 0;
    var postCache = new Map();
    var inviteGroups = { friends: [], suggested: [] };
    var inviteStatuses = new Map();
    var supportingIds = new Set();
    var activeInviteGroup = 'friends';
    var inviteSearch = '';
    var canonicalUrl = function (currentPage) { return "".concat(location.origin, "/Pages/page.html?slug=").concat(encodeURIComponent(currentPage.slug)); };
    var profileUrl = function (userId) { return "/Dashboard/profile.html?id=".concat(encodeURIComponent(userId)); };
    var currentPageUrl = function () { return page ? (page.slug ? canonicalUrl(page) : "".concat(location.origin, "/Pages/page.html?id=").concat(encodeURIComponent(page.id))) : location.href; };
    function resolveSupportDestination() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, primaryPage, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!page) {
                            supportDestinationUrl = '';
                            return [2 /*return*/];
                        }
                        supportDestinationUrl = currentPageUrl();
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .select('slug').eq('owner_user_id', page.owner_user_id).eq('status', 'active').eq('visibility_mode', 'public')
                                .order('is_primary', { ascending: false }).order('created_at', { ascending: false }).limit(1).maybeSingle()];
                    case 1:
                        _a = _b.sent(), primaryPage = _a.data, error = _a.error;
                        if (!error && (primaryPage === null || primaryPage === void 0 ? void 0 : primaryPage.slug))
                            supportDestinationUrl = "".concat(location.origin, "/Pages/page.html?slug=").concat(encodeURIComponent(primaryPage.slug));
                        return [2 /*return*/];
                }
            });
        });
    }
    function showToast(message) {
        try {
            FX.toast(message);
        }
        catch (_) {
            var host = $('#fx-toast');
            if (host)
                host.textContent = message;
        }
    }
    function showModal(id) {
        var modal = document.getElementById(id);
        if (!modal)
            return;
        modal.hidden = false;
        document.body.classList.add('fx-page-modal-open');
        var focusable = $('input:not([type=hidden]),textarea,select,button', modal);
        focusable === null || focusable === void 0 ? void 0 : focusable.focus({ preventScroll: true });
    }
    function closeModal(modal) {
        if (!modal)
            return;
        modal.hidden = true;
        if (!$('.fx-page-modal-backdrop:not([hidden])'))
            document.body.classList.remove('fx-page-modal-open');
    }
    function setOwnerVisibility() {
        $$('[data-owner-only]').forEach(function (element) { element.hidden = !isOwner; });
        $$('[data-visitor-only]').forEach(function (element) { element.hidden = isOwner; });
        $('#page-back-link').href = isOwner ? '/Pages/index.html?choose=1' : '/index.html';
        $('#page-mode-label').textContent = isOwner ? 'YOUR FRNXUP PAGE' : 'FRNXUP PAGE';
    }
    function safeWebUrl(value) {
        var input = String(value || '').trim();
        if (!input)
            return '';
        try {
            var url = new URL(input);
            return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
        }
        catch (_) {
            return '';
        }
    }
    function fetchPage() {
        return __awaiter(this, void 0, void 0, function () {
            var id, slug, query, _a, data, error, owns;
            var _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            throw new Error('Frnxup could not connect to Supabase. Refresh and try again.');
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _f.sent();
                        id = params.get('id');
                        slug = params.get('slug');
                        if (!id && !slug && FX.user)
                            id = ((_c = FX.activePageId) === null || _c === void 0 ? void 0 : _c.call(FX)) || null;
                        if (!id && !slug) {
                            location.replace('/Pages/index.html');
                            return [2 /*return*/, null];
                        }
                        query = FX.client.from('frnxup_pages').select('*');
                        query = slug ? query.eq('slug', slug) : query.eq('id', id);
                        return [4 /*yield*/, query.maybeSingle()];
                    case 2:
                        _a = _f.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!data)
                            throw new Error('This Page could not be found. It may have been removed or its link may have changed.');
                        owns = !!FX.user && FX.user.id === data.owner_user_id;
                        if (data.status !== 'active' && !owns)
                            throw new Error('This Page is unavailable. It may have been suspended or removed.');
                        if (!owns && data.visibility_mode && data.visibility_mode !== 'public')
                            throw new Error('This Page is currently hidden by its owner.');
                        if (!owns && data.status !== 'active')
                            throw new Error('This Page is unavailable.');
                        page = data;
                        isOwner = owns;
                        // SUPPORT always points to the owner's primary active public Page.
                        // If there is no primary Page or the lookup is unavailable, use this Page.
                        return [4 /*yield*/, resolveSupportDestination()];
                    case 3:
                        // SUPPORT always points to the owner's primary active public Page.
                        // If there is no primary Page or the lookup is unavailable, use this Page.
                        _f.sent();
                        if (isOwner) {
                            FX.setActivePage(page.id);
                            (_d = FX.trackActivity) === null || _d === void 0 ? void 0 : _d.call(FX, 'page_dashboard_view', 'frnxup_page', page.id);
                        }
                        else {
                            (_e = FX.trackActivity) === null || _e === void 0 ? void 0 : _e.call(FX, 'page_view', 'frnxup_page', page.id);
                        }
                        return [2 /*return*/, page];
                }
            });
        });
    }
    function getSupporterCount() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!page)
                            return [2 /*return*/, null];
                        if (!isOwner && page.follower_count_visible === false)
                            return [2 /*return*/, null];
                        return [4 /*yield*/, FX.client.rpc('frnxup_page_follower_count', { p_page_id: page.id })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            return [2 /*return*/, null];
                        return [2 /*return*/, Number(data || 0)];
                }
            });
        });
    }
    function loadPageImages() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, coverUrl, avatarUrl, cover, coverPlaceholder, avatar;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            page.cover_path ? FX.mediaUrl(page.cover_path) : Promise.resolve(''),
                            page.avatar_path ? FX.mediaUrl(page.avatar_path) : Promise.resolve('')
                        ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), coverUrl = _a[0], avatarUrl = _a[1];
                        pageAvatarUrl = avatarUrl || '';
                        cover = $('#page-cover-image');
                        coverPlaceholder = $('#page-cover-placeholder');
                        cover.hidden = !coverUrl;
                        cover.src = coverUrl || '';
                        coverPlaceholder.hidden = !!coverUrl;
                        cover.onerror = function () { cover.hidden = true; coverPlaceholder.hidden = false; };
                        avatar = $('#page-avatar-image');
                        avatar.hidden = !avatarUrl;
                        avatar.src = avatarUrl || '';
                        $('#page-avatar-fallback').hidden = !!avatarUrl;
                        $('#page-avatar-fallback').textContent = (page.name || 'F').slice(0, 1).toUpperCase();
                        avatar.onerror = function () { avatar.hidden = true; $('#page-avatar-fallback').hidden = false; };
                        $('#page-composer-avatar').textContent = (page.name || 'F').slice(0, 1).toUpperCase();
                        if ($('#page-post-modal-avatar'))
                            $('#page-post-modal-avatar').textContent = (page.name || 'F').slice(0, 1).toUpperCase();
                        if ($('#page-post-author-name'))
                            $('#page-post-author-name').textContent = page.name || 'Your Page';
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderPageDetails() {
        document.title = "".concat(page.name, " \u00B7 Frnxup Page");
        $('#page-name').textContent = page.name;
        $('#page-category').textContent = page.category || 'Frnxup Page';
        $('#page-category-about').textContent = page.category || 'Frnxup Page';
        $('#page-handle').textContent = "@".concat(page.slug);
        $('#page-about-short').textContent = page.about || '';
        $('#page-about-short').hidden = !page.about;
        $('#page-about-full').textContent = page.about || 'This Page has not added an introduction yet.';
        $('#page-location').textContent = page.location || '';
        $('#page-location-row').hidden = !page.location;
        var website = safeWebUrl(page.website);
        $('#page-website-row').hidden = !website;
        if (website) {
            $('#page-website').href = website;
            $('#page-website').textContent = page.website;
        }
        $('#page-primary-pill').hidden = !(isOwner && page.is_primary);
        var moreLink = $('#page-more-button');
        if (moreLink)
            moreLink.href = "/Pages/more.html?id=".concat(encodeURIComponent(page.id));
        setOwnerVisibility();
        updateSupporterCount();
        renderCustomCta();
    }
    function updateSupporterCount() {
        return __awaiter(this, void 0, void 0, function () {
            var count, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getSupporterCount()];
                    case 1:
                        count = _a.sent();
                        text = count === null ? 'Supporters' : "".concat(count.toLocaleString(), " supporters");
                        $('#page-supporter-count').textContent = text;
                        $('#page-community-count').textContent = count === null ? 'Hidden' : count.toLocaleString();
                        $('#page-community-copy').textContent = count === null
                            ? 'The Page owner has chosen not to show the public supporter count.'
                            : 'People who support this Page are part of its community.';
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderCustomCta() {
        var host = $('#page-custom-cta');
        var url = page.action_button_enabled ? safeWebUrl(page.action_button_url) : '';
        if (!url) {
            host.hidden = true;
            host.innerHTML = '';
            return;
        }
        var link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = page.action_button_label || 'Learn more';
        host.innerHTML = '';
        host.appendChild(link);
        host.hidden = false;
    }
    function loadSupportState() {
        return __awaiter(this, void 0, void 0, function () {
            var button, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        button = $('#page-support-button');
                        if (isOwner || !button)
                            return [2 /*return*/];
                        if (!FX.user) {
                            isSupporting = false;
                            updateSupportButton();
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers')
                                .select('page_id').eq('page_id', page.id).eq('user_id', FX.user.id).maybeSingle()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        isSupporting = !!data;
                        updateSupportButton();
                        return [2 /*return*/];
                }
            });
        });
    }
    function updateSupportButton() {
        var button = $('#page-support-button');
        if (!button)
            return;
        button.textContent = isSupporting ? '✓ Supporting' : '＋ Support Page';
        button.classList.toggle('is-supporting', isSupporting);
        button.setAttribute('aria-pressed', isSupporting ? 'true' : 'false');
    }
    function toggleSupport() {
        return __awaiter(this, void 0, void 0, function () {
            var button, error, error, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button = $('#page-support-button');
                        if (!FX.user) {
                            location.href = "/Auth/index.html?next=".concat(encodeURIComponent("/Pages/page.html?slug=".concat(page.slug)));
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 7, 8, 9]);
                        if (!isSupporting) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', page.id).eq('user_id', FX.user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        isSupporting = false;
                        showToast('You stopped supporting this Page.');
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('frnxup_page_followers').upsert({ page_id: page.id, user_id: FX.user.id }, { onConflict: 'page_id,user_id', ignoreDuplicates: true })];
                    case 4:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        isSupporting = true;
                        showToast('You are now supporting this Page.');
                        _a.label = 5;
                    case 5:
                        updateSupportButton();
                        return [4 /*yield*/, updateSupporterCount()];
                    case 6:
                        _a.sent();
                        return [3 /*break*/, 9];
                    case 7:
                        error_1 = _a.sent();
                        showToast(error_1.message || 'The support action could not be completed.');
                        return [3 /*break*/, 9];
                    case 8:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function sharePage() {
        return __awaiter(this, void 0, void 0, function () {
            var url, error_2;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = currentPageUrl();
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, , 8]);
                        if (!navigator.share) return [3 /*break*/, 3];
                        return [4 /*yield*/, navigator.share({ title: page.name, text: "Visit ".concat(page.name, " on Frnxup"), url: url })];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 3:
                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 5];
                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                    case 4:
                        _b.sent();
                        showToast('Page link copied.');
                        return [3 /*break*/, 6];
                    case 5:
                        window.prompt('Copy your Page link', url);
                        _b.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        error_2 = _b.sent();
                        if ((error_2 === null || error_2 === void 0 ? void 0 : error_2.name) !== 'AbortError')
                            showToast('The Page link could not be shared.');
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function updateTabUI(tab) {
        activeTab = ['all', 'photos', 'reels', 'mentions'].includes(tab) ? tab : 'all';
        $$('#page-tabs [data-page-tab]').forEach(function (button) {
            var selected = button.dataset.pageTab === activeTab;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-selected', selected ? 'true' : 'false');
            button.tabIndex = selected ? 0 : -1;
        });
        $('#page-feed-title').textContent = tabNames[activeTab];
        $('#page-feed-subtitle').textContent = activeTab === 'all'
            ? 'Updates shared by this Page'
            : activeTab === 'mentions'
                ? "Public posts mentioning @".concat(page.slug)
                : "".concat(activeTab === 'reels' ? 'Videos and Reels' : 'Photos', " shared by this Page");
    }
    function bindTabs() {
        var nav = $('#page-tabs');
        nav.addEventListener('click', function (event) {
            var button = event.target.closest('[data-page-tab]');
            if (!button)
                return;
            event.preventDefault();
            var tab = button.dataset.pageTab;
            if (tab === activeTab)
                return;
            updateTabUI(tab);
            var url = new URL(location.href);
            url.searchParams.set('tab', tab);
            history.pushState({ frnxupPageTab: tab }, '', "".concat(url.pathname).concat(url.search).concat(url.hash));
            renderFeed(tab);
        });
        nav.addEventListener('keydown', function (event) {
            var _a, _b;
            if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key))
                return;
            var buttons = $$('[data-page-tab]', nav);
            var index = buttons.indexOf(document.activeElement);
            var nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
            event.preventDefault();
            (_a = buttons[nextIndex]) === null || _a === void 0 ? void 0 : _a.focus();
            (_b = buttons[nextIndex]) === null || _b === void 0 ? void 0 : _b.click();
        });
        window.addEventListener('popstate', function () {
            var tab = new URLSearchParams(location.search).get('tab') || 'all';
            updateTabUI(tab);
            renderFeed(activeTab);
        });
        var initial = new URLSearchParams(location.search).get('tab') || 'all';
        updateTabUI(initial);
        var url = new URL(location.href);
        if (!url.searchParams.has('tab')) {
            url.searchParams.set('tab', activeTab);
            history.replaceState({ frnxupPageTab: activeTab }, '', "".concat(url.pathname).concat(url.search).concat(url.hash));
        }
    }
    function postMediaItems(post, mediaByPost) {
        var items = mediaByPost.get(post.id) || [];
        if (!items.length && post.media_path)
            items = [{ media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1 }];
        return items.map(function (item) { return (__assign(__assign({}, item), { type: String(item.media_type || '').toLowerCase() === 'video' || String(item.media_type || '').toLowerCase() === 'reel'
                || /\.(mp4|mov|webm|m4v)(?:$|\?)/i.test(item.media_path || '') ? 'video' : 'image' })); });
    }
    function renderFeed() {
        return __awaiter(this, arguments, void 0, function (filter) {
            var host, requestId, isCurrent, query, _a, posts, error, messages, postIds, _b, mediaResult, reactionsResult, commentsResult, actionCounts, dependentError, mediaRows, mediaByPost, reactionsByPost, commentCounts, enriched, filtered, allMedia, signed, urlByPath, profilesById, supportUrlsByUser, userIds, _c, profilesResult, pagesResult, cards;
            var _this = this;
            var _d, _e, _f;
            if (filter === void 0) { filter = activeTab; }
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        host = $('#page-feed');
                        if (!host || !page)
                            return [2 /*return*/];
                        requestId = ++feedRequest;
                        isCurrent = function () { return requestId === feedRequest; };
                        FXStates.loading(host, { title: "Loading ".concat(tabNames[filter]), message: 'Loading this Page timeline.' });
                        query = FX.client.from('posts')
                            .select('id,user_id,page_id,body,media_path,media_type,visibility,status,created_at')
                            .eq('status', 'published')
                            .order('created_at', { ascending: false })
                            .limit(60);
                        if (filter === 'mentions') {
                            query = query.is('page_id', null).eq('visibility', 'public').ilike('body', "%@".concat(page.slug, "%"));
                        }
                        else {
                            query = query.eq('page_id', page.id);
                            if (!isOwner)
                                query = query.eq('visibility', 'public');
                        }
                        return [4 /*yield*/, query];
                    case 1:
                        _a = _g.sent(), posts = _a.data, error = _a.error;
                        if (!isCurrent())
                            return [2 /*return*/];
                        if (error) {
                            FXStates.fail(host, error, { retry: function () { return renderFeed(filter); }, title: 'Page posts could not be loaded' });
                            return [2 /*return*/];
                        }
                        if (!(posts === null || posts === void 0 ? void 0 : posts.length)) {
                            messages = {
                                all: 'This Page has not shared any posts yet. New updates will appear here.',
                                photos: 'Photos published by this Page will appear here.',
                                reels: 'Videos and Reels published by this Page will appear here.',
                                mentions: "Public posts mentioning @".concat(page.slug, " will appear here.")
                            };
                            FXStates.empty(host, { title: "No ".concat(filter === 'all' ? 'posts' : filter, " yet"), message: messages[filter] || messages.all });
                            return [2 /*return*/];
                        }
                        postIds = posts.map(function (post) { return post.id; });
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('post_media').select('id,post_id,media_path,media_type,sort_order').in('post_id', postIds).order('sort_order', { ascending: true }),
                                FX.user ? FX.client.from('post_reactions').select('post_id,user_id,reaction').in('post_id', postIds) : Promise.resolve({ data: [], error: null }),
                                FX.client.from('post_comments').select('post_id').in('post_id', postIds).eq('status', 'published'),
                                ((_d = window.FXPostReactions) === null || _d === void 0 ? void 0 : _d.loadCounts(postIds)) || Promise.resolve(new Map())
                            ])];
                    case 2:
                        _b = __read.apply(void 0, [_g.sent(), 4]), mediaResult = _b[0], reactionsResult = _b[1], commentsResult = _b[2], actionCounts = _b[3];
                        if (!isCurrent())
                            return [2 /*return*/];
                        dependentError = (_e = [mediaResult, commentsResult].find(function (result) { return result === null || result === void 0 ? void 0 : result.error; })) === null || _e === void 0 ? void 0 : _e.error;
                        if (dependentError) {
                            FXStates.fail(host, dependentError, { retry: function () { return renderFeed(filter); }, title: 'Page post interactions could not be loaded' });
                            return [2 /*return*/];
                        }
                        mediaRows = mediaResult.data || [];
                        mediaByPost = new Map();
                        mediaRows.forEach(function (row) {
                            if (!mediaByPost.has(row.post_id))
                                mediaByPost.set(row.post_id, []);
                            mediaByPost.get(row.post_id).push(row);
                        });
                        reactionsByPost = new Map();
                        ((reactionsResult === null || reactionsResult === void 0 ? void 0 : reactionsResult.error) ? [] : ((reactionsResult === null || reactionsResult === void 0 ? void 0 : reactionsResult.data) || [])).forEach(function (row) {
                            if (!reactionsByPost.has(row.post_id))
                                reactionsByPost.set(row.post_id, []);
                            reactionsByPost.get(row.post_id).push(row);
                        });
                        commentCounts = new Map();
                        (commentsResult.data || []).forEach(function (row) { return commentCounts.set(row.post_id, (commentCounts.get(row.post_id) || 0) + 1); });
                        enriched = posts.map(function (post) { return (__assign(__assign({}, post), { media: postMediaItems(post, mediaByPost) })); });
                        filtered = enriched.filter(function (post) {
                            if (filter === 'all' || filter === 'mentions')
                                return true;
                            return filter === 'photos' ? post.media.some(function (item) { return item.type === 'image'; }) : post.media.some(function (item) { return item.type === 'video'; });
                        });
                        if (!filtered.length) {
                            FXStates.empty(host, { title: "No ".concat(filter, " yet"), message: filter === 'photos' ? 'This Page has not published any photos yet.' : 'This Page has not published any Reels yet.' });
                            return [2 /*return*/];
                        }
                        allMedia = filtered.flatMap(function (post) { return post.media; });
                        return [4 /*yield*/, Promise.all(allMedia.map(function (item) { return FX.mediaUrl(item.media_path); }))];
                    case 3:
                        signed = _g.sent();
                        if (!isCurrent())
                            return [2 /*return*/];
                        urlByPath = new Map(allMedia.map(function (item, index) { return [item.media_path, signed[index]]; }));
                        profilesById = new Map();
                        supportUrlsByUser = new Map();
                        if (!(filter === 'mentions')) return [3 /*break*/, 5];
                        userIds = __spreadArray([], __read(new Set(filtered.map(function (post) { return post.user_id; }).filter(Boolean))), false);
                        if (!userIds.length) return [3 /*break*/, 5];
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', userIds),
                                FX.client.from('frnxup_pages').select('owner_user_id,slug,is_primary,created_at').in('owner_user_id', userIds).eq('status', 'active').eq('visibility_mode', 'public').order('is_primary', { ascending: false }).order('created_at', { ascending: false })
                            ])];
                    case 4:
                        _c = __read.apply(void 0, [_g.sent(), 2]), profilesResult = _c[0], pagesResult = _c[1];
                        if (!isCurrent())
                            return [2 /*return*/];
                        if (!profilesResult.error && profilesResult.data)
                            profilesById = new Map(profilesResult.data.map(function (profile) { return [profile.id, profile]; }));
                        if (!pagesResult.error && pagesResult.data) {
                            pagesResult.data.forEach(function (authorPage) {
                                if (!supportUrlsByUser.has(authorPage.owner_user_id))
                                    supportUrlsByUser.set(authorPage.owner_user_id, "".concat(location.origin, "/Pages/page.html?slug=").concat(encodeURIComponent(authorPage.slug)));
                            });
                        }
                        _g.label = 5;
                    case 5:
                        if (!isCurrent())
                            return [2 /*return*/];
                        postCache = new Map(filtered.map(function (post) { return [post.id, post]; }));
                        return [4 /*yield*/, Promise.all(filtered.map(function (post) { return __awaiter(_this, void 0, void 0, function () {
                                var items, mention, mentionProfile, authorName, avatarUrl, _a, avatar, fallback, mediaFlow, _b, gallery, badgeDestination, authorBadge, meta, ownPost, reactions, ownReaction, engagement, visibleEngagement;
                                var _c, _d, _e, _f, _g;
                                return __generator(this, function (_h) {
                                    switch (_h.label) {
                                        case 0:
                                            items = post.media.filter(function (item) {
                                                if (filter === 'photos')
                                                    return item.type === 'image';
                                                if (filter === 'reels')
                                                    return item.type === 'video';
                                                return true;
                                            }).map(function (item) { return ({
                                                id: item.id,
                                                path: item.media_path,
                                                media_path: item.media_path,
                                                url: urlByPath.get(item.media_path),
                                                type: item.type,
                                                name: "frnxup-page-".concat(post.id, "-").concat(item.sort_order, ".").concat((String(item.media_path || '').split('.').pop() || 'jpg').toLowerCase())
                                            }); });
                                            mention = filter === 'mentions';
                                            mentionProfile = profilesById.get(post.user_id) || {};
                                            authorName = mention ? (mentionProfile.display_name || mentionProfile.username || 'Frnxup member') : page.name;
                                            if (!(mention && mentionProfile.avatar_path)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(mentionProfile.avatar_path)];
                                        case 1:
                                            _a = _h.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = (mention ? '' : pageAvatarUrl);
                                            _h.label = 3;
                                        case 3:
                                            avatarUrl = _a;
                                            avatar = avatarUrl
                                                ? "<img src=\"".concat(esc(avatarUrl), "\" alt=\"\" loading=\"lazy\">")
                                                : esc((authorName || 'F').slice(0, 1).toUpperCase());
                                            fallback = items.filter(function (item) { return item.url; }).map(function (item) { return item.type === 'video'
                                                ? "<video controls playsinline preload=\"metadata\" src=\"".concat(esc(item.url), "\" aria-label=\"Page Reel\"></video>")
                                                : "<img loading=\"lazy\" decoding=\"async\" src=\"".concat(esc(item.url), "\" alt=\"Photo shared by ").concat(esc(authorName), "\">"); }).join('');
                                            if (!(items.length > 1 && window.FXPostMediaInteractions)) return [3 /*break*/, 5];
                                            return [4 /*yield*/, window.FXPostMediaInteractions.render(items, { scope: 'post', parentId: post.id, title: 'Page photos and videos', hideTileActions: true })];
                                        case 4:
                                            _b = _h.sent();
                                            return [3 /*break*/, 6];
                                        case 5:
                                            _b = '';
                                            _h.label = 6;
                                        case 6:
                                            mediaFlow = _b;
                                            gallery = mediaFlow || ((_c = window.FXMediaTools) === null || _c === void 0 ? void 0 : _c.collage(items, "frnxup-page-post-".concat(post.id), 'Page media')) || fallback;
                                            badgeDestination = mention ? supportUrlsByUser.get(post.user_id) : supportDestinationUrl;
                                            authorBadge = badgeDestination ? "<a class=\"fx-page-support-badge\" href=\"".concat(esc(badgeDestination), "\" title=\"Open this member's primary Frnxup Page\">SUPPORT</a>") : '';
                                            meta = mention ? "Mentioned @".concat(esc(page.slug), " \u00B7 ").concat(esc(FX.relative(post.created_at))) : "Page update \u00B7 ".concat(esc(FX.relative(post.created_at)));
                                            ownPost = isOwner && post.page_id === page.id && post.user_id === ((_d = FX.user) === null || _d === void 0 ? void 0 : _d.id);
                                            reactions = reactionsByPost.get(post.id) || [];
                                            ownReaction = ((_e = reactions.find(function (row) { var _a; return row.user_id === ((_a = FX.user) === null || _a === void 0 ? void 0 : _a.id); })) === null || _e === void 0 ? void 0 : _e.reaction) || '';
                                            engagement = ((_f = window.FXPostReactions) === null || _f === void 0 ? void 0 : _f.markup(post.id, reactions, commentCounts.get(post.id) || 0, actionCounts.get(post.id) || {})) || "<div class=\"post-actions\"><button type=\"button\" data-comment=\"".concat(esc(post.id), "\">Comment</button><button type=\"button\" data-share=\"").concat(esc(post.id), "\">Share</button></div>");
                                            visibleEngagement = items.length > 1 && gallery ? '' : engagement;
                                            return [2 /*return*/, "<article class=\"fx-page-feed-card post-card\" data-page-post=\"".concat(esc(post.id), "\" data-post=\"").concat(esc(post.id), "\" data-owner=\"").concat(esc(post.user_id || ''), "\" data-my-reaction=\"").concat(esc(ownReaction), "\">\n        <div class=\"fx-page-post-header\"><div class=\"fx-page-post-avatar\">").concat(avatar, "</div><div class=\"fx-page-post-author\"><div class=\"fx-page-post-author-line\"><strong><a class=\"fx-page-author-link\" href=\"").concat(esc(mention ? profileUrl(post.user_id) : currentPageUrl()), "\">").concat(esc(authorName), "</a></strong>").concat(authorBadge, "</div><small>").concat(meta, "</small></div></div>\n        ").concat(post.body ? "<div class=\"fx-page-post-text\">".concat(esc(post.body), "</div>") : '', "\n        ").concat(gallery ? "<div class=\"fx-page-post-media\">".concat(gallery, "</div>") : '', "\n        ").concat(visibleEngagement, "\n        ").concat(ownPost ? "<div class=\"fx-page-owner-post-tools\"><button type=\"button\" data-edit-page-post=\"".concat(esc(post.id), "\">Edit post</button><button type=\"button\" data-delete-page-post=\"").concat(esc(post.id), "\">Delete post</button>").concat(page.status === 'active' && page.visibility_mode === 'public' && post.visibility === 'public' ? "<a class=\"fx-page-promote-post\" href=\"/Ads/index.html?promote_post=".concat(encodeURIComponent(post.id), "\" aria-label=\"Enhance this post for more visibility\">\u2197 Enhance your post for more visibility</a>") : '', "</div>") : '', "\n      </article>")];
                                    }
                                });
                            }); }))];
                    case 6:
                        cards = _g.sent();
                        if (!isCurrent())
                            return [2 /*return*/];
                        host.innerHTML = cards.join('');
                        (_f = window.FXMusicPlayback) === null || _f === void 0 ? void 0 : _f.scan(host);
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function uploadPageImage(file, folder, column, imageId, fallbackId) {
        return __awaiter(this, void 0, void 0, function () {
            var input, button, path, error, url, image, error_3;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!file)
                            return [2 /*return*/];
                        if (!file.type.startsWith('image/'))
                            throw new Error('Choose an image file.');
                        input = column === 'cover_path' ? $('#page-cover-input') : $('#page-avatar-input');
                        button = column === 'cover_path' ? $('#page-change-cover') : $('#page-change-avatar');
                        if (button)
                            button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, 6, 7]);
                        return [4 /*yield*/, FX.upload(file, folder)];
                    case 2:
                        path = _b.sent();
                        return [4 /*yield*/, FX.client.from('frnxup_pages').update((_a = {}, _a[column] = path, _a)).eq('id', page.id).eq('owner_user_id', FX.user.id)];
                    case 3:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        page[column] = path;
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 4:
                        url = _b.sent();
                        image = document.getElementById(imageId);
                        image.src = url;
                        image.hidden = !url;
                        if (fallbackId)
                            document.getElementById(fallbackId).hidden = !!url;
                        if (column === 'cover_path')
                            $('#page-cover-placeholder').hidden = !!url;
                        if (column === 'avatar_path')
                            pageAvatarUrl = url || '';
                        showToast(column === 'cover_path' ? 'Page cover photo updated.' : 'Page profile picture updated.');
                        return [3 /*break*/, 7];
                    case 5:
                        error_3 = _b.sent();
                        showToast(error_3.message || 'The image could not be uploaded.');
                        return [3 /*break*/, 7];
                    case 6:
                        if (button)
                            button.disabled = false;
                        if (input)
                            input.value = '';
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function openEditPage() {
        $('#edit-page-name').value = page.name || '';
        $('#edit-page-slug').value = page.slug || '';
        $('#edit-page-category').value = page.category || 'Other';
        $('#edit-page-about').value = page.about || '';
        $('#edit-page-location').value = page.location || '';
        $('#edit-page-website').value = page.website || '';
        $('#page-edit-message').textContent = '';
        showModal('page-edit-modal');
    }
    function savePageDetails(event) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, message, submit, error, oldSlug, url, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        payload = {
                            name: $('#edit-page-name').value.trim(),
                            slug: $('#edit-page-slug').value.trim().toLowerCase(),
                            category: $('#edit-page-category').value.trim() || 'Other',
                            about: $('#edit-page-about').value.trim(),
                            location: $('#edit-page-location').value.trim() || null,
                            website: $('#edit-page-website').value.trim() || null
                        };
                        message = $('#page-edit-message');
                        if (payload.name.length < 2 || payload.name.length > 80) {
                            message.textContent = 'Page name must contain 2–80 characters.';
                            return [2 /*return*/];
                        }
                        if (!/^[a-z0-9-]{3,40}$/.test(payload.slug)) {
                            message.textContent = 'Page link must use 3–40 lowercase letters, numbers or hyphens.';
                            return [2 /*return*/];
                        }
                        if (payload.website && !safeWebUrl(payload.website)) {
                            message.textContent = 'Enter a valid http:// or https:// website address.';
                            return [2 /*return*/];
                        }
                        submit = $('button[type="submit"]', $('#page-edit-form'));
                        submit.disabled = true;
                        message.textContent = 'Saving Page details…';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('frnxup_pages').update(payload).eq('id', page.id).eq('owner_user_id', FX.user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        oldSlug = page.slug;
                        Object.assign(page, payload);
                        return [4 /*yield*/, resolveSupportDestination()];
                    case 3:
                        _a.sent();
                        renderPageDetails();
                        closeModal($('#page-edit-modal'));
                        url = new URL(location.href);
                        if (url.searchParams.has('slug') || oldSlug !== page.slug) {
                            url.searchParams.delete('slug');
                            url.searchParams.set('id', page.id);
                        }
                        history.replaceState(history.state, '', "".concat(url.pathname).concat(url.search).concat(url.hash));
                        showToast('Page details saved.');
                        return [3 /*break*/, 6];
                    case 4:
                        error_4 = _a.sent();
                        message.textContent = error_4.code === '23505' ? 'That Page link is already in use. Choose another.' : (error_4.message || 'Page details could not be saved.');
                        return [3 /*break*/, 6];
                    case 5:
                        submit.disabled = false;
                        if (topSubmit)
                            topSubmit.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function openSettings() {
        $('#page-show-supporters').checked = !!page.follower_count_visible;
        $('#page-visibility').value = page.visibility_mode === 'hidden' ? 'hidden' : 'public';
        $('#page-settings-message').textContent = '';
        showModal('page-settings-modal');
    }
    function saveSettings(event) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, submit, error, _a, savedPage, refreshError, error_5;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        payload = {
                            follower_count_visible: $('#page-show-supporters').checked,
                            visibility_mode: $('#page-visibility').value
                        };
                        submit = $('button[type="submit"]', $('#page-settings-form'));
                        submit.disabled = true;
                        $('#page-settings-message').textContent = 'Saving settings…';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, 7, 8]);
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .update(payload).eq('id', page.id).eq('owner_user_id', FX.user.id)];
                    case 2:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .select('follower_count_visible,visibility_mode,is_primary,status').eq('id', page.id).maybeSingle()];
                    case 3:
                        _a = _b.sent(), savedPage = _a.data, refreshError = _a.error;
                        if (refreshError)
                            throw refreshError;
                        Object.assign(page, payload, savedPage || {});
                        return [4 /*yield*/, resolveSupportDestination()];
                    case 4:
                        _b.sent();
                        closeModal($('#page-settings-modal'));
                        renderPageDetails();
                        updatePrimaryControls();
                        return [4 /*yield*/, updateSupporterCount()];
                    case 5:
                        _b.sent();
                        showToast(payload.visibility_mode === 'hidden' ? 'Page hidden. Your Page and content have not been deleted.' : 'Page settings saved.');
                        return [3 /*break*/, 8];
                    case 6:
                        error_5 = _b.sent();
                        $('#page-settings-message').textContent = error_5.message || 'Page settings could not be saved.';
                        return [3 /*break*/, 8];
                    case 7:
                        submit.disabled = false;
                        if (topSubmit)
                            topSubmit.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function updatePrimaryControls() {
        var button = $('#page-primary-button');
        var isPublic = page.status === 'active' && page.visibility_mode === 'public';
        button.disabled = !!page.is_primary || !isPublic;
        $('span', button).textContent = page.is_primary ? 'This is your primary SUPPORT Page' : isPublic ? 'Make primary SUPPORT Page' : 'Make Page public to set primary';
        $('#page-primary-pill').hidden = !(isOwner && page.is_primary);
        $('#page-primary-help').textContent = page.is_primary
            ? 'This is the public Page linked by the SUPPORT badge on your posts.'
            : isPublic
                ? 'Make this your primary Page so the SUPPORT badge on your posts opens here.'
                : 'Only an active, public Page can be linked by your SUPPORT badge.';
    }
    function makePrimary() {
        return __awaiter(this, void 0, void 0, function () {
            var button, _a, data, error, error_6;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        button = $('#page-primary-button');
                        if (button.disabled)
                            return [2 /*return*/];
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_set_primary_page', { p_page_id: page.id })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(data === true || data === 'true'))
                            throw new Error('The primary Page update was not confirmed.');
                        page.is_primary = true;
                        return [4 /*yield*/, resolveSupportDestination()];
                    case 3:
                        _b.sent();
                        updatePrimaryControls();
                        showToast('Primary SUPPORT Page updated.');
                        return [4 /*yield*/, renderFeed(activeTab)];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_6 = _b.sent();
                        button.disabled = false;
                        showToast(error_6.message || 'Could not update your primary Page.');
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function renderSupporters() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, rows, error, ids, _b, profiles, profilesError, profileMap_1, avatars_1, error_7;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#page-supporters-list');
                        FXStates.loading(host, { title: 'Loading supporters', message: 'Fetching members who support this Page.' });
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers')
                                .select('user_id,created_at').eq('page_id', page.id).order('created_at', { ascending: false })];
                    case 2:
                        _a = _c.sent(), rows = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!(rows === null || rows === void 0 ? void 0 : rows.length)) {
                            FXStates.empty(host, { title: 'No supporters yet', message: 'When members support your Page, they will appear here.' });
                            return [2 /*return*/];
                        }
                        ids = rows.map(function (row) { return row.user_id; });
                        return [4 /*yield*/, FX.client.from('profiles')
                                .select('id,username,display_name,avatar_path').in('id', ids)];
                    case 3:
                        _b = _c.sent(), profiles = _b.data, profilesError = _b.error;
                        if (profilesError)
                            throw profilesError;
                        profileMap_1 = new Map((profiles || []).map(function (profile) { return [profile.id, profile]; }));
                        return [4 /*yield*/, Promise.all(rows.map(function (row) {
                                var p = profileMap_1.get(row.user_id);
                                return (p === null || p === void 0 ? void 0 : p.avatar_path) ? FX.mediaUrl(p.avatar_path) : Promise.resolve('');
                            }))];
                    case 4:
                        avatars_1 = _c.sent();
                        host.innerHTML = rows.map(function (row, index) {
                            var p = profileMap_1.get(row.user_id) || {};
                            var name = p.display_name || p.username || 'Frnxup member';
                            var avatar = avatars_1[index] ? "<img src=\"".concat(esc(avatars_1[index]), "\" alt=\"\">") : esc(name.slice(0, 1).toUpperCase());
                            return "<div class=\"fx-page-supporter-row\"><div class=\"fx-page-supporter-avatar\">".concat(avatar, "</div><div class=\"fx-page-supporter-copy\"><strong>").concat(esc(name), "</strong><small>@").concat(esc(p.username || 'member'), " \u00B7 Supporting since ").concat(esc(FX.relative(row.created_at)), "</small></div><a class=\"fx-page-btn fx-page-btn-soft\" href=\"").concat(profileUrl(row.user_id), "\">Profile</a><button type=\"button\" data-remove-supporter=\"").concat(esc(row.user_id), "\">Remove</button></div>");
                        }).join('');
                        FXStates.loaded(host);
                        return [3 /*break*/, 6];
                    case 5:
                        error_7 = _c.sent();
                        FXStates.fail(host, error_7, { retry: renderSupporters, title: 'Supporters could not be loaded' });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function removeSupporter(userId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!confirm('Remove this member from your Page supporters?'))
                            return [2 /*return*/];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', page.id).eq('user_id', userId)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        showToast('Supporter removed.');
                        return [4 /*yield*/, Promise.all([renderSupporters(), updateSupporterCount()])];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_8 = _a.sent();
                        button.disabled = false;
                        showToast(error_8.message || 'The supporter could not be removed.');
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    function createPageInvitation(userId) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.from('frnxup_page_invitations').upsert({
                            page_id: page.id, invited_user_id: userId, invited_by: FX.user.id, status: 'pending'
                        }, { onConflict: 'page_id,invited_user_id' })];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        inviteStatuses.set(userId, 'pending');
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadInviteCandidates() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, friendsResult, suggestionsResult, supportersResult, invitationsResult, friendIds_1, suggestedRows, allIds, profilesResult, _b, profileMap_2, imageRows, avatarMap_1, prepare, error_9;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#page-invite-candidates');
                        if (!host || !isOwner || !FX.user)
                            return [2 /*return*/];
                        FXStates.loading(host, { title: 'Finding people to invite', message: 'Loading your friends and suggested members.' });
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id)).limit(100),
                                FX.client.rpc('frnxup_friend_suggestions', { p_limit: 30 }),
                                FX.client.from('frnxup_page_followers').select('user_id').eq('page_id', page.id),
                                FX.client.from('frnxup_page_invitations').select('invited_user_id,status').eq('page_id', page.id).eq('invited_by', FX.user.id)
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_c.sent(), 4]), friendsResult = _a[0], suggestionsResult = _a[1], supportersResult = _a[2], invitationsResult = _a[3];
                        if (friendsResult.error)
                            throw friendsResult.error;
                        if (suggestionsResult.error)
                            throw suggestionsResult.error;
                        if (supportersResult.error)
                            throw supportersResult.error;
                        if (invitationsResult.error)
                            throw invitationsResult.error;
                        friendIds_1 = __spreadArray([], __read(new Set((friendsResult.data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; }).filter(Boolean))), false);
                        suggestedRows = (suggestionsResult.data || []).filter(function (row) { return (row === null || row === void 0 ? void 0 : row.id) && row.id !== FX.user.id && !friendIds_1.includes(row.id); });
                        allIds = __spreadArray([], __read(new Set(__spreadArray(__spreadArray([], __read(friendIds_1), false), __read(suggestedRows.map(function (row) { return row.id; })), false))), false);
                        if (!allIds.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', allIds)];
                    case 3:
                        _b = _c.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _b = { data: [], error: null };
                        _c.label = 5;
                    case 5:
                        profilesResult = _b;
                        if (profilesResult.error)
                            throw profilesResult.error;
                        profileMap_2 = new Map((profilesResult.data || []).map(function (profile) { return [profile.id, profile]; }));
                        return [4 /*yield*/, Promise.all((profilesResult.data || []).map(function (profile) { return __awaiter(_this, void 0, void 0, function () {
                                var avatarUrl, _a, _1;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            avatarUrl = '';
                                            _b.label = 1;
                                        case 1:
                                            _b.trys.push([1, 5, , 6]);
                                            if (!profile.avatar_path) return [3 /*break*/, 3];
                                            return [4 /*yield*/, FX.mediaUrl(profile.avatar_path)];
                                        case 2:
                                            _a = _b.sent();
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _a = '';
                                            _b.label = 4;
                                        case 4:
                                            avatarUrl = _a;
                                            return [3 /*break*/, 6];
                                        case 5:
                                            _1 = _b.sent();
                                            return [3 /*break*/, 6];
                                        case 6: return [2 /*return*/, [profile.id, avatarUrl]];
                                    }
                                });
                            }); }))];
                    case 6:
                        imageRows = _c.sent();
                        avatarMap_1 = new Map(imageRows);
                        prepare = function (profile) { return (__assign(__assign({}, profile), { avatarUrl: avatarMap_1.get(profile.id) || '' })); };
                        inviteGroups.friends = friendIds_1.map(function (id) { return profileMap_2.get(id); }).filter(Boolean).map(prepare)
                            .sort(function (a, b) { return (a.display_name || a.username || '').localeCompare(b.display_name || b.username || ''); });
                        inviteGroups.suggested = suggestedRows.map(function (row) { return profileMap_2.get(row.id) || row; }).filter(function (profile) { return profile.id; })
                            .map(prepare);
                        supportingIds = new Set((supportersResult.data || []).map(function (row) { return row.user_id; }));
                        inviteStatuses = new Map((invitationsResult.data || []).map(function (row) { return [row.invited_user_id, row.status]; }));
                        renderInviteCandidates();
                        return [3 /*break*/, 8];
                    case 7:
                        error_9 = _c.sent();
                        FXStates.fail(host, error_9, { retry: loadInviteCandidates, title: 'Friend suggestions could not be loaded' });
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function renderInviteCandidates() {
        var host = $('#page-invite-candidates');
        if (!host)
            return;
        var friends = inviteGroups.friends || [];
        var suggested = inviteGroups.suggested || [];
        var friendsCount = $('#page-invite-friends-count');
        var suggestedCount = $('#page-invite-suggested-count');
        if (friendsCount)
            friendsCount.textContent = String(friends.length);
        if (suggestedCount)
            suggestedCount.textContent = String(suggested.length);
        $$('[data-page-invite-group]').forEach(function (button) {
            var active = button.dataset.pageInviteGroup === activeInviteGroup;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        var source = activeInviteGroup === 'suggested' ? suggested : friends;
        var term = inviteSearch.trim().toLowerCase();
        var visible = source.filter(function (profile) { return !term || "".concat(profile.display_name || '', " ").concat(profile.username || '').toLowerCase().includes(term); });
        if (!visible.length) {
            var message = term ? 'No matches. Try another name or username.'
                : activeInviteGroup === 'friends' ? 'Your accepted Frnxup friends will appear here. Find more people from the suggestions list.'
                    : 'There are no new friend suggestions right now. Check back again soon.';
            host.innerHTML = "<div class=\"fx-page-invite-empty\">".concat(esc(message), "</div>");
            FXStates.loaded(host);
            return;
        }
        host.innerHTML = visible.map(function (profile) {
            var name = profile.display_name || profile.username || 'Frnxup member';
            var avatar = profile.avatarUrl
                ? "<img src=\"".concat(esc(profile.avatarUrl), "\" alt=\"\" loading=\"lazy\" decoding=\"async\">")
                : esc(name.slice(0, 1).toUpperCase());
            var status = inviteStatuses.get(profile.id);
            var action = '';
            if (supportingIds.has(profile.id))
                action = '<span class="fx-page-invite-state is-supporting">Supporting</span>';
            else if (status === 'pending')
                action = '<span class="fx-page-invite-state">Invitation sent</span>';
            else
                action = "<button type=\"button\" data-page-invite-candidate=\"".concat(esc(profile.id), "\">Invite</button>");
            return "<article class=\"fx-page-invite-person\"><a class=\"fx-page-invite-avatar\" href=\"".concat(profileUrl(profile.id), "\" aria-label=\"View ").concat(esc(name), "'s profile\">").concat(avatar, "</a><span class=\"fx-page-invite-person-copy\"><b>").concat(esc(name), "</b><small>@").concat(esc(profile.username || 'member'), "</small></span>").concat(action, "</article>");
        }).join('');
        FXStates.loaded(host);
    }
    function inviteCandidate(userId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var profile, error_10;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!userId || !isOwner)
                            return [2 /*return*/];
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, createPageInvitation(userId)];
                    case 2:
                        _a.sent();
                        renderInviteCandidates();
                        profile = __spreadArray(__spreadArray([], __read(inviteGroups.friends), false), __read(inviteGroups.suggested), false).find(function (item) { return item.id === userId; });
                        showToast("Invitation sent to @".concat((profile === null || profile === void 0 ? void 0 : profile.username) || 'your friend', "."));
                        return [3 /*break*/, 4];
                    case 3:
                        error_10 = _a.sent();
                        button.disabled = false;
                        showToast(error_10.message || 'The invitation could not be sent.');
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function sendInvitation(event) {
        return __awaiter(this, void 0, void 0, function () {
            var username, message, submit, _a, friend, lookupError, error_11;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        username = $('#page-invite-username').value.trim().replace(/^@/, '').toLowerCase();
                        message = $('#page-invite-message');
                        if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
                            message.textContent = 'Enter a valid Frnxup username.';
                            return [2 /*return*/];
                        }
                        submit = $('button[type="submit"]', $('#page-invite-form'));
                        submit.disabled = true;
                        message.textContent = 'Finding member…';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username').eq('username', username).maybeSingle()];
                    case 2:
                        _a = _b.sent(), friend = _a.data, lookupError = _a.error;
                        if (lookupError)
                            throw lookupError;
                        if (!friend)
                            throw new Error('That Frnxup username was not found.');
                        if (friend.id === FX.user.id)
                            throw new Error('You cannot invite yourself.');
                        return [4 /*yield*/, createPageInvitation(friend.id)];
                    case 3:
                        _b.sent();
                        $('#page-invite-username').value = '';
                        closeModal($('#page-invite-modal'));
                        renderInviteCandidates();
                        showToast("Invitation sent to @".concat(friend.username, "."));
                        return [3 /*break*/, 6];
                    case 4:
                        error_11 = _b.sent();
                        message.textContent = error_11.message || 'Invitation could not be sent.';
                        return [3 /*break*/, 6];
                    case 5:
                        submit.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function openPostModal() {
        var _a;
        $('#page-post-text').value = '';
        $('#page-post-media').value = '';
        $('#page-post-preview').innerHTML = '';
        $('#page-post-message').textContent = '';
        var pollBuilder = $('#poll-builder');
        if (pollBuilder)
            pollBuilder.hidden = true;
        if ($('#poll-question'))
            $('#poll-question').value = '';
        var pollOptions = $('#poll-options');
        if (pollOptions)
            pollOptions.innerHTML = '<div class="field"><label>Poll options</label><input class="poll-option" maxlength="80" placeholder="Option 1"><input class="poll-option" maxlength="80" placeholder="Option 2"></div>';
        if ($('#poll-duration'))
            $('#poll-duration').value = '7';
        var editor = $('#page-post-modal');
        editor.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) { panel.hidden = true; });
        (_a = editor.querySelector('[data-fx-composer-details]')) === null || _a === void 0 ? void 0 : _a.setAttribute('hidden', '');
        editor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location],[data-fx-meta-background]').forEach(function (input) { input.value = ''; });
        var pageText = $('#page-post-text');
        if (pageText) {
            pageText.style.backgroundColor = '#FBF8FE';
            var count = $('#page-post-content-count');
            if (count)
                count.textContent = '0';
        }
        editor.querySelectorAll('[data-post-bg]').forEach(function (button, index) { return button.classList.toggle('is-active', index === 0); });
        editor.querySelectorAll('[data-fx-tag-list]').forEach(function (host) { host.innerHTML = ''; });
        editor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location],[data-fx-location-input]').forEach(function (input) { input.value = ''; });
        editor.querySelectorAll('[data-fx-feeling]').forEach(function (button) { return button.classList.remove('is-selected'); });
        var topSubmit = editor.querySelector('.fx-create-post-top-submit');
        if (topSubmit)
            topSubmit.disabled = false;
        showModal('page-post-modal');
    }
    function previewPostMedia() {
        var host = $('#page-post-preview');
        host.innerHTML = '';
        __spreadArray([], __read($('#page-post-media').files), false).forEach(function (file) {
            var url = URL.createObjectURL(file);
            var el = document.createElement(file.type.startsWith('video/') ? 'video' : 'img');
            el.src = url;
            if (el.tagName === 'VIDEO') {
                el.controls = true;
                el.playsInline = true;
            }
            host.append(el);
        });
    }
    function createPost(event) {
        return __awaiter(this, void 0, void 0, function () {
            var text, pollActive, pollQuestion, pollOptions, pageLocation, musicTrackId, files, message, submit, topSubmit, uploaded, postId, files_1, files_1_1, file, path, e_1_1, first, _a, post, error, uploaded_1, uploaded_1_1, item, mediaError, e_2_1, musicError, expiresAt, pollError, url, error_12;
            var e_1, _b, e_2, _c;
            var _d, _e, _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        event.preventDefault();
                        text = $('#page-post-text').value.trim();
                        pollActive = !!$('#poll-builder') && !$('#poll-builder').hidden;
                        pollQuestion = $('#poll-question') ? $('#poll-question').value.trim() : '';
                        pollOptions = Array.from(document.querySelectorAll('.poll-option')).map(function (input) { return input.value.trim(); }).filter(Boolean);
                        pageLocation = ((_d = $('#page-post-modal [data-fx-location-input]')) === null || _d === void 0 ? void 0 : _d.value.trim()) || '';
                        musicTrackId = ((_e = window.FXMusicLibrary) === null || _e === void 0 ? void 0 : _e.selectedId($('#page-post-modal'))) || '';
                        files = __spreadArray([], __read($('#page-post-media').files), false);
                        message = $('#page-post-message');
                        if (!text && !files.length && !pollActive && !musicTrackId) {
                            message.textContent = 'Write something, add media, attach music or create a poll.';
                            return [2 /*return*/];
                        }
                        if (pollActive && (pollQuestion.length < 3 || pollOptions.length < 2)) {
                            message.textContent = 'Add a poll question and at least two options.';
                            return [2 /*return*/];
                        }
                        if (files.length > 20 || files.some(function (file) { return !file.type.startsWith('image/') && !file.type.startsWith('video/'); })) {
                            message.textContent = 'Choose up to 20 photos and videos.';
                            return [2 /*return*/];
                        }
                        submit = $('#page-post-submit');
                        topSubmit = $('#page-post-modal .fx-create-post-top-submit');
                        submit.disabled = true;
                        if (topSubmit)
                            topSubmit.disabled = true;
                        message.textContent = 'Publishing your Page post…';
                        uploaded = [];
                        postId = null;
                        _g.label = 1;
                    case 1:
                        _g.trys.push([1, 23, 28, 29]);
                        _g.label = 2;
                    case 2:
                        _g.trys.push([2, 7, 8, 9]);
                        files_1 = __values(files), files_1_1 = files_1.next();
                        _g.label = 3;
                    case 3:
                        if (!!files_1_1.done) return [3 /*break*/, 6];
                        file = files_1_1.value;
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 4:
                        path = _g.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _g.label = 5;
                    case 5:
                        files_1_1 = files_1.next();
                        return [3 /*break*/, 3];
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        e_1_1 = _g.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 9];
                    case 8:
                        try {
                            if (files_1_1 && !files_1_1.done && (_b = files_1.return)) _b.call(files_1);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 9:
                        first = uploaded[0] || null;
                        return [4 /*yield*/, FX.client.from('posts').insert({
                                user_id: FX.user.id, page_id: page.id, body: text || pollQuestion || (musicTrackId ? 'Shared a soundtrack' : ''),
                                media_path: (first === null || first === void 0 ? void 0 : first.media_path) || null, media_type: (first === null || first === void 0 ? void 0 : first.media_type) || null,
                                visibility: 'public', status: 'published', location_label: pageLocation || null
                            }).select('id').single()];
                    case 10:
                        _a = _g.sent(), post = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        _g.label = 11;
                    case 11:
                        _g.trys.push([11, 16, 17, 18]);
                        uploaded_1 = __values(uploaded), uploaded_1_1 = uploaded_1.next();
                        _g.label = 12;
                    case 12:
                        if (!!uploaded_1_1.done) return [3 /*break*/, 15];
                        item = uploaded_1_1.value;
                        return [4 /*yield*/, FX.client.from('post_media').insert(__assign({ post_id: post.id }, item))];
                    case 13:
                        mediaError = (_g.sent()).error;
                        if (mediaError)
                            throw mediaError;
                        _g.label = 14;
                    case 14:
                        uploaded_1_1 = uploaded_1.next();
                        return [3 /*break*/, 12];
                    case 15: return [3 /*break*/, 18];
                    case 16:
                        e_2_1 = _g.sent();
                        e_2 = { error: e_2_1 };
                        return [3 /*break*/, 18];
                    case 17:
                        try {
                            if (uploaded_1_1 && !uploaded_1_1.done && (_c = uploaded_1.return)) _c.call(uploaded_1);
                        }
                        finally { if (e_2) throw e_2.error; }
                        return [7 /*endfinally*/];
                    case 18:
                        if (!musicTrackId) return [3 /*break*/, 20];
                        return [4 /*yield*/, FX.client.from('post_music').insert({ post_id: post.id, track_id: musicTrackId, added_by: FX.user.id })];
                    case 19:
                        musicError = (_g.sent()).error;
                        if (musicError)
                            throw new Error(musicError.message + '. Ensure the Frnxup Music Library migration has been run and this track is licensed for Page posts.');
                        _g.label = 20;
                    case 20:
                        if (!pollActive) return [3 /*break*/, 22];
                        expiresAt = new Date(Date.now() + Number($('#poll-duration').value || 7) * 86400000).toISOString();
                        return [4 /*yield*/, FX.client.from('post_polls').insert({ post_id: post.id, question: pollQuestion, options: pollOptions, expires_at: expiresAt })];
                    case 21:
                        pollError = (_g.sent()).error;
                        if (pollError)
                            throw pollError;
                        _g.label = 22;
                    case 22:
                        closeModal($('#page-post-modal'));
                        $('#page-post-form').reset();
                        (_f = window.FXMusicLibrary) === null || _f === void 0 ? void 0 : _f.clear($('#page-post-modal'));
                        $('#page-post-preview').innerHTML = '';
                        showToast(pollActive ? 'Your Page poll has been published.' : 'Your Page post has been published.');
                        updateTabUI('all');
                        url = new URL(location.href);
                        url.searchParams.set('tab', 'all');
                        history.pushState({ frnxupPageTab: 'all' }, '', "".concat(url.pathname).concat(url.search));
                        renderFeed('all');
                        return [3 /*break*/, 29];
                    case 23:
                        error_12 = _g.sent();
                        if (!postId) return [3 /*break*/, 25];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId)];
                    case 24:
                        _g.sent();
                        _g.label = 25;
                    case 25:
                        if (!uploaded.length) return [3 /*break*/, 27];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (item) { return item.media_path; }))];
                    case 26:
                        _g.sent();
                        _g.label = 27;
                    case 27:
                        message.textContent = error_12.message || 'Your post could not be published. Your text has been kept.';
                        return [3 /*break*/, 29];
                    case 28:
                        submit.disabled = false;
                        if (topSubmit)
                            topSubmit.disabled = false;
                        return [7 /*endfinally*/];
                    case 29: return [2 /*return*/];
                }
            });
        });
    }
    function openEditPost(postId) {
        var post = postCache.get(postId);
        if (!post) {
            showToast('This post is no longer available. Refresh the Page.');
            return;
        }
        $('#edit-post-id').value = post.id;
        $('#edit-post-text').value = post.body || '';
        $('#page-post-edit-message').textContent = '';
        showModal('page-post-edit-modal');
    }
    function saveEditedPost(event) {
        return __awaiter(this, void 0, void 0, function () {
            var postId, body, message, cached, submit, error, error_13;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        event.preventDefault();
                        postId = $('#edit-post-id').value;
                        body = $('#edit-post-text').value.trim();
                        message = $('#page-post-edit-message');
                        cached = postCache.get(postId);
                        if (!cached) {
                            message.textContent = 'The post is no longer available. Refresh and try again.';
                            return [2 /*return*/];
                        }
                        if (!body && !cached.media_path && !((_a = cached.media) === null || _a === void 0 ? void 0 : _a.length)) {
                            message.textContent = 'A post must contain text or media.';
                            return [2 /*return*/];
                        }
                        submit = $('button[type="submit"]', $('#page-post-edit-form'));
                        submit.disabled = true;
                        message.textContent = 'Saving post…';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('posts').update({ body: body }).eq('id', postId).eq('page_id', page.id).eq('user_id', FX.user.id)];
                    case 2:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        closeModal($('#page-post-edit-modal'));
                        showToast('Post updated.');
                        return [4 /*yield*/, renderFeed(activeTab)];
                    case 3:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_13 = _b.sent();
                        message.textContent = error_13.message || 'The post could not be updated.';
                        return [3 /*break*/, 6];
                    case 5:
                        submit.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function deletePost(postId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var post, paths, error, uniquePaths, storageError, error_14;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!confirm('Delete this Page post? This cannot be undone.'))
                            return [2 /*return*/];
                        button.disabled = true;
                        post = postCache.get(postId);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, , 7]);
                        paths = ((post === null || post === void 0 ? void 0 : post.media) || []).map(function (item) { return item.media_path; }).filter(Boolean);
                        if (post === null || post === void 0 ? void 0 : post.media_path)
                            paths.push(post.media_path);
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId).eq('page_id', page.id).eq('user_id', FX.user.id)];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        if (!paths.length) return [3 /*break*/, 4];
                        uniquePaths = __spreadArray([], __read(new Set(paths)), false);
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uniquePaths)];
                    case 3:
                        storageError = (_a.sent()).error;
                        if (storageError)
                            console.warn('Page post media cleanup failed:', storageError.message);
                        _a.label = 4;
                    case 4:
                        showToast('Page post deleted.');
                        return [4 /*yield*/, renderFeed(activeTab)];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_14 = _a.sent();
                        button.disabled = false;
                        showToast(error_14.message || 'The Page post could not be deleted.');
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function loadInsights() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, postsResult, supportersResult, latestResult, supporterCount, postCount, latestText, error_15;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#page-insights-content');
                        FXStates.loading(host, { title: 'Loading Page insights', message: 'Preparing a summary of this Page.' });
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('posts').select('id', { count: 'exact', head: true }).eq('page_id', page.id).eq('status', 'published'),
                                FX.client.rpc('frnxup_page_follower_count', { p_page_id: page.id }),
                                FX.client.from('posts').select('created_at').eq('page_id', page.id).eq('status', 'published').order('created_at', { ascending: false }).limit(1).maybeSingle()
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_c.sent(), 3]), postsResult = _a[0], supportersResult = _a[1], latestResult = _a[2];
                        if (postsResult.error)
                            throw postsResult.error;
                        if (supportersResult.error)
                            throw supportersResult.error;
                        if (latestResult.error)
                            throw latestResult.error;
                        supporterCount = Number(supportersResult.data || 0);
                        postCount = Number(postsResult.count || 0);
                        latestText = ((_b = latestResult.data) === null || _b === void 0 ? void 0 : _b.created_at) ? FX.relative(latestResult.data.created_at) : 'No posts yet';
                        host.innerHTML = "\n        <div class=\"fx-page-insight-tile\"><small>SUPPORTERS</small><strong>".concat(supporterCount.toLocaleString(), "</strong></div>\n        <div class=\"fx-page-insight-tile\"><small>PUBLISHED POSTS</small><strong>").concat(postCount.toLocaleString(), "</strong></div>\n        <div class=\"fx-page-insight-tile\"><small>PAGE STATUS</small><strong>").concat(page.visibility_mode === 'hidden' ? 'Hidden' : page.status === 'active' ? 'Public' : 'Paused', "</strong></div>\n        <div class=\"fx-page-insight-tile\"><small>PRIMARY SUPPORT PAGE</small><strong>").concat(page.is_primary ? 'Yes' : 'No', "</strong></div>\n        <p class=\"fx-page-insight-foot\">Page created ").concat(esc(FX.relative(page.created_at)), ". Latest published post: ").concat(esc(latestText), ". These figures come from your saved Page records.</p>");
                        FXStates.loaded(host);
                        return [3 /*break*/, 4];
                    case 3:
                        error_15 = _c.sent();
                        FXStates.fail(host, error_15, { retry: loadInsights, title: 'Page insights could not be loaded' });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function bindModalClosers() {
        $$('.fx-page-modal-backdrop').forEach(function (backdrop) {
            backdrop.addEventListener('click', function (event) { if (event.target === backdrop)
                closeModal(backdrop); });
        });
        $$('[data-close-modal]').forEach(function (button) { return button.addEventListener('click', function () { return closeModal(button.closest('.fx-page-modal-backdrop')); }); });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                $$('.fx-page-modal-backdrop:not([hidden])').forEach(closeModal);
            }
        });
    }
    function loadPageStories() {
        return __awaiter(this, void 0, void 0, function () {
            var host, result, stories, urls, cards, index, openViewer;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        host = $('#page-story-items');
                        if (!host || !FX.client || !page) return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('frnxup_page_stories').select('id,caption,media_path,media_type,background_color,background_photo,music_track_id,created_at,expires_at,visibility').eq('page_id', page.id).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(20)];
                    case 1:
                        result = _a.sent();
                        if (result.error) { host.innerHTML = '<small class="fx-page-story-empty">Page stories are temporarily unavailable.</small>'; return [2 /*return*/]; }
                        stories = result.data || [];
                        host.innerHTML = '';
                        if (!stories.length) { $('#page-story-rail').hidden = true; return [2 /*return*/]; }
                        return [4 /*yield*/, Promise.all(stories.map(function (story) { return story.media_path ? FX.mediaUrl(story.media_path) : Promise.resolve(''); }))];
                    case 2:
                        urls = _a.sent();
                        cards = stories.map(function (story, storyIndex) {
                            var bg = story.background_color && /^(#([0-9a-f]{3,8})|linear-gradient\(.+\))$/i.test(story.background_color) ? story.background_color : '#8D65B5';
                            var style = urls[storyIndex] && story.media_type === 'image' ? 'background-image:linear-gradient(0deg,#160D20CC,transparent 65%),url("' + urls[storyIndex].replace(/"/g, '%22') + '")' : 'background:' + bg;
                            var preview = story.media_type === 'video' ? '<span class="fx-page-story-play">▶</span>' : (story.caption ? '<span class="fx-page-story-caption">' + esc(story.caption) + '</span>' : '<span class="fx-page-story-caption">Page story</span>');
                            return '<button type="button" class="fx-page-story-card" data-page-story-index="' + storyIndex + '" style="' + style + '">' + preview + '<small>' + esc(FX.relative(story.created_at)) + '</small></button>';
                        });
                        host.innerHTML = cards.join('');
                        $('#page-story-rail').hidden = false;
                        index = 0;
                        openViewer = function () { return __awaiter(_this, void 0, void 0, function () {
                            var story, url, modal, bg, media, body, music, photoBackground, contentStyle;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        story = stories[index]; url = urls[index] || '';
                                        modal = document.querySelector('.fx-story-viewer');
                                        if (!modal) { modal = document.createElement('div'); modal.className = 'fx-story-viewer'; document.body.append(modal); }
                                        bg = story.background_color && /^(#([0-9a-f]{3,8})|linear-gradient\(.+\))$/i.test(story.background_color) ? story.background_color : '#24172F';
                                        photoBackground = !!(story.background_photo && url && story.media_type === 'image'),
                                            contentStyle = photoBackground ? 'background:' + esc(bg) + ';background-image:linear-gradient(180deg,#10091A44,#10091A66),url("' + esc(url).replace(/"/g,'%22') + '");background-size:cover;background-position:center;min-height:min(68vh,620px)' : 'background:' + esc(bg);
                                        media = url && !photoBackground ? (story.media_type === 'video' ? '<video src="' + esc(url) + '" controls autoplay playsinline></video>' : '<img src="' + esc(url) + '" alt="Page story">') : '';
                                        body = story.caption ? '<p>' + esc(story.caption) + '</p>' : '';
                                        music = story.music_track_id ? '<div class="fx-story-attached-music"><button type="button" data-fx-track-play="' + esc(story.music_track_id) + '">🔊</button><span>Frnxup Music Library</span></div>' : '';
                                        modal.innerHTML = '<section class="fx-story-panel"><header><b>' + esc(page.name || 'Frnxup Page') + '</b><small>' + esc(FX.relative(story.created_at)) + '</small><button class="fx-story-close" type="button">×</button></header><div class="fx-story-content" style="' + contentStyle + '">' + body + media + music + '</div><footer><span>' + (index + 1) + ' / ' + stories.length + '</span>' + (url ? '<button type="button" class="fx-story-save">↓ Save to device</button>' : '') + '<button type="button" class="fx-story-prev" ' + (index === 0 ? 'disabled' : '') + '>Previous</button><button type="button" class="fx-story-next" ' + (index >= stories.length - 1 ? 'disabled' : '') + '>Next</button></footer><small class="fx-story-expiry">Expires ' + esc(FX.time(story.expires_at)) + '</small></section>';
                                        modal.classList.add('open');
                                        modal.querySelector('.fx-story-close').onclick = function () { modal.classList.remove('open'); };
                                        modal.querySelector('.fx-story-prev').onclick = function () { if (index > 0) { index--; openViewer(); } };
                                        modal.querySelector('.fx-story-next').onclick = function () { if (index < stories.length - 1) { index++; openViewer(); } };
                                        if (modal.querySelector('.fx-story-save')) modal.querySelector('.fx-story-save').onclick = function () { if (window.FXMediaTools) FXMediaTools.save(url, 'frnxup-page-story-' + story.id); };
                                        return [2 /*return*/];
                                }
                            });
                        }); };
                        host.onclick = function (event) { var card = event.target.closest('[data-page-story-index]'); if (!card) return; index = Number(card.getAttribute('data-page-story-index')) || 0; openViewer(); };
                        return [2 /*return*/];
                }
            });
        });
    }
    function bindActions() {
        var _this = this;
        var _a;
        $('#page-support-button').addEventListener('click', toggleSupport);
        $('#page-share-button').addEventListener('click', sharePage);
        $('#page-create-post-button').addEventListener('click', openPostModal);
        $('#page-composer-open').addEventListener('click', openPostModal);
        var pageStoryButton = $('#page-add-story-button');
        if (pageStoryButton) pageStoryButton.addEventListener('click', function () { if (window.FXStoryCreator) FXStoryCreator.openPage({ id: page.id, name: page.name }); else showToast('Story creator is still loading. Refresh and try again.'); });
        (_a = $('#add-poll-option')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { var fields = document.querySelectorAll('#page-post-form .poll-option'); if (fields.length >= 6)
            return showToast('A poll can have up to six options.'); var input = document.createElement('input'); input.className = 'poll-option'; input.maxLength = 80; input.placeholder = "Option ".concat(fields.length + 1); $('#poll-options').append(input); });
        $('#page-edit-button').addEventListener('click', openEditPage);
        $('#page-change-cover').addEventListener('click', function () { return $('#page-cover-input').click(); });
        $('#page-change-avatar').addEventListener('click', function () { return $('#page-avatar-input').click(); });
        $('#page-cover-input').addEventListener('change', function (event) { var _a; return uploadPageImage((_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0], 'pages-cover', 'cover_path', 'page-cover-image', 'page-cover-placeholder'); });
        $('#page-avatar-input').addEventListener('change', function (event) { var _a; return uploadPageImage((_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0], 'pages-avatar', 'avatar_path', 'page-avatar-image', 'page-avatar-fallback'); });
        $('#page-edit-form').addEventListener('submit', savePageDetails);
        $('#page-settings-button').addEventListener('click', openSettings);
        $('#page-settings-form').addEventListener('submit', saveSettings);
        $('#page-primary-button').addEventListener('click', makePrimary);
        $('#page-switch-personal-button').addEventListener('click', function () { FX.setActivePage(null); location.href = '/Dashboard/index.html'; });
        $('#page-manage-supporters-button').addEventListener('click', function () { showModal('page-supporters-modal'); renderSupporters(); });
        $('#page-invite-button').addEventListener('click', function () {
            var _a;
            (_a = $('#page-invite-discovery')) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' });
            activeInviteGroup = 'friends';
            renderInviteCandidates();
        });
        $('#page-manual-invite-button').addEventListener('click', function () {
            $('#page-invite-message').textContent = '';
            $('#page-invite-username').value = '';
            showModal('page-invite-modal');
        });
        $('#page-invite-form').addEventListener('submit', sendInvitation);
        $('#page-invite-candidates').addEventListener('click', function (event) {
            var button = event.target.closest('[data-page-invite-candidate]');
            if (button)
                inviteCandidate(button.dataset.pageInviteCandidate, button);
        });
        $$('[data-page-invite-group]').forEach(function (button) { return button.addEventListener('click', function () {
            activeInviteGroup = button.dataset.pageInviteGroup;
            renderInviteCandidates();
        }); });
        $('#page-invite-search').addEventListener('input', function (event) {
            inviteSearch = event.target.value || '';
            renderInviteCandidates();
        });
        $('#page-post-media').addEventListener('change', previewPostMedia);
        $('#page-post-form').addEventListener('submit', createPost);
        $('#page-post-edit-form').addEventListener('submit', saveEditedPost);
        $('#page-feed').addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
            var comment, postId, share, postId, url, error_16, edit, remove;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        comment = event.target.closest('[data-comment], [data-page-post-comment]');
                        if (comment) {
                            postId = comment.dataset.comment || comment.dataset.pagePostComment;
                            if (!window.FrnxupComments) {
                                showToast('Comments are unavailable. Refresh and try again.');
                                return [2 /*return*/];
                            }
                            window.FrnxupComments.openModal({ type: 'post', contextId: postId, title: 'Page post comments' });
                            return [2 /*return*/];
                        }
                        share = event.target.closest('[data-share], [data-send]');
                        if (!share) return [3 /*break*/, 9];
                        postId = share.dataset.share || share.dataset.send;
                        url = "".concat(location.origin, "/Posts/view.html?id=").concat(encodeURIComponent(postId));
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, , 8]);
                        if (!(share.hasAttribute('data-send') && navigator.share)) return [3 /*break*/, 3];
                        return [4 /*yield*/, navigator.share({ title: 'Frnxup post', text: 'Check out this Page post on Frnxup', url: url })];
                    case 2:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 3:
                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 5];
                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                    case 4:
                        _b.sent();
                        showToast('Post link copied.');
                        return [3 /*break*/, 6];
                    case 5:
                        window.prompt('Copy this post link', url);
                        _b.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        error_16 = _b.sent();
                        if ((error_16 === null || error_16 === void 0 ? void 0 : error_16.name) !== 'AbortError')
                            showToast('The post link could not be shared.');
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                    case 9:
                        edit = event.target.closest('[data-edit-page-post]');
                        if (edit) {
                            openEditPost(edit.dataset.editPagePost);
                            return [2 /*return*/];
                        }
                        remove = event.target.closest('[data-delete-page-post]');
                        if (remove)
                            deletePost(remove.dataset.deletePagePost, remove);
                        return [2 /*return*/];
                }
            });
        }); });
        bindModalClosers();
    }
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var loadedPage, supportTask, inviteTask, panel, error_17, host;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 7, , 8]);
                        return [4 /*yield*/, fetchPage()];
                    case 1:
                        loadedPage = _b.sent();
                        if (!loadedPage)
                            return [2 /*return*/];
                        renderPageDetails();
                        return [4 /*yield*/, loadPageImages()];
                    case 2:
                        _b.sent();
                        updatePrimaryControls();
                        bindActions();
                        bindTabs();
                        loadPageStories().catch(function () { });
                        supportTask = loadSupportState().catch(function (error) {
                            showToast(error.message || 'Your Page support status could not be checked.');
                            updateSupportButton();
                        });
                        inviteTask = isOwner ? loadInviteCandidates() : Promise.resolve();
                        return [4 /*yield*/, Promise.all([supportTask, renderFeed(activeTab), inviteTask])];
                    case 3:
                        _b.sent();
                        if (!isOwner) return [3 /*break*/, 6];
                        panel = params.get('panel');
                        if (!(panel === 'insights')) return [3 /*break*/, 5];
                        showModal('page-insights-modal');
                        return [4 /*yield*/, loadInsights()];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        if (panel === 'settings')
                            openSettings();
                        else if (panel === 'invite')
                            (_a = $('#page-invite-discovery')) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        _b.label = 6;
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        error_17 = _b.sent();
                        host = $('#page-feed');
                        $('#page-name').textContent = 'Page unavailable';
                        FXStates.fail(host, error_17, { retry: init, title: 'Frnxup Page could not be opened' });
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init, { once: true });
    else
        init();
})();
