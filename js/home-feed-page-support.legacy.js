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
    var boundRoots = [];
    var activeTasks = [];
    var timersStarted = false;
    function qsAll(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }
    function getSlug(href) {
        try {
            var parsed = new URL(href, location.origin);
            return parsed.searchParams.get('slug') || '';
        }
        catch (_) {
            var match = String(href || '').match(/[?&]slug=([^&]+)/);
            if (!match)
                return '';
            try {
                return decodeURIComponent(match[1].replace(/\+/g, ' '));
            }
            catch (__) {
                return match[1];
            }
        }
    }
    function footerClock() {
        var dateNode = document.getElementById('fx-home-footer-date');
        var timeNode = document.getElementById('fx-home-footer-time');
        var yearNode = document.getElementById('fx-home-footer-year');
        if (!dateNode && !timeNode && !yearNode)
            return;
        function update() {
            var now = new Date();
            try {
                if (dateNode)
                    dateNode.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }).format(now);
                if (timeNode)
                    timeNode.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(now);
            }
            catch (_) {
                if (dateNode)
                    dateNode.textContent = now.toDateString();
                if (timeNode)
                    timeNode.textContent = now.toLocaleTimeString();
            }
            if (yearNode)
                yearNode.textContent = String(now.getFullYear());
        }
        update();
        if (!timersStarted) {
            timersStarted = true;
            window.setInterval(update, 60000);
        }
    }
    function setAuthorLinks(card, slug) {
        var dashboardUrl = '/Pages/dashboard.html?slug=' + encodeURIComponent(slug);
        var links = qsAll('a.avatar, .post-head-copy .fx-post-author-line b a, .fx-page-post-author-line .fx-page-author-link', card);
        links.forEach(function (link) {
            link.href = dashboardUrl;
            link.setAttribute('data-fx-page-dashboard-link', '');
            link.setAttribute('aria-label', 'Open this Frnxup Page dashboard');
        });
        var reelName = card.querySelector('.fx-feed-reel-creator > b');
        if (reelName && !reelName.querySelector('a')) {
            var authorLink = document.createElement('a');
            authorLink.className = 'fx-page-dashboard-author';
            authorLink.href = dashboardUrl;
            authorLink.setAttribute('data-fx-page-dashboard-link', '');
            authorLink.textContent = reelName.textContent || 'Frnxup Page';
            reelName.textContent = '';
            reelName.appendChild(authorLink);
        }
    }
    function replaceBadge(anchor, page, supporting, ownerId) {
        var card = anchor.closest('.post-card, [data-page-post]');
        if (card)
            setAuthorLinks(card, page.slug);
        if (ownerId && page.owner_user_id && ownerId === page.owner_user_id) {
            if (anchor.parentNode)
                anchor.parentNode.removeChild(anchor);
            return;
        }
        var button = document.createElement('button');
        button.type = 'button';
        button.className = anchor.className;
        button.setAttribute('data-fx-page-support-toggle', '');
        button.setAttribute('data-fx-support-page', page.id);
        button.setAttribute('data-fx-supporting', supporting ? '1' : '0');
        button.setAttribute('aria-pressed', supporting ? 'true' : 'false');
        button.textContent = supporting ? 'Supporting' : 'SUPPORT';
        button.title = supporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
        button.setAttribute('aria-label', button.title);
        if (anchor.parentNode)
            anchor.parentNode.replaceChild(button, anchor);
    }
    function processRoot(root) {
        return __awaiter(this, void 0, void 0, function () {
            var anchors, entries, slugs, pagesResult, error_1, pageRows, pageBySlug, pageIds, supportedIds, followResult, _1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!root || !window.FX || !FX.client)
                            return [2 /*return*/];
                        anchors = qsAll('a.fx-post-support-badge[href], a.fx-page-support-badge[href]', root);
                        entries = [];
                        slugs = [];
                        anchors.forEach(function (anchor) {
                            if (anchor.getAttribute('data-fx-support-pending') === '1' || anchor.getAttribute('data-fx-support-processed') === '1')
                                return;
                            var slug = getSlug(anchor.getAttribute('href'));
                            var card = anchor.closest('.post-card, [data-page-post]');
                            if (!slug || !card) {
                                anchor.setAttribute('data-fx-support-processed', '1');
                                return;
                            }
                            anchor.setAttribute('data-fx-support-pending', '1');
                            var ownerId = card.getAttribute('data-owner') || '';
                            entries.push({ anchor: anchor, card: card, slug: slug, ownerId: ownerId });
                            if (slugs.indexOf(slug) < 0)
                                slugs.push(slug);
                        });
                        if (!entries.length)
                            return [2 /*return*/];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('frnxup_pages')
                                .select('id,slug,owner_user_id')
                                .in('slug', slugs)
                                .eq('status', 'active')
                                .eq('visibility_mode', 'public')];
                    case 2:
                        pagesResult = _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        entries.forEach(function (entry) {
                            entry.anchor.removeAttribute('data-fx-support-pending');
                            entry.anchor.setAttribute('data-fx-support-processed', '1');
                        });
                        return [2 /*return*/];
                    case 4:
                        pageRows = pagesResult && pagesResult.data ? pagesResult.data : [];
                        pageBySlug = new Map();
                        pageRows.forEach(function (page) { pageBySlug.set(page.slug, page); });
                        pageIds = pageRows.map(function (page) { return page.id; }).filter(Boolean);
                        supportedIds = {};
                        if (!(FX.user && pageIds.length)) return [3 /*break*/, 8];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 7, , 8]);
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers')
                                .select('page_id').eq('user_id', FX.user.id).in('page_id', pageIds)];
                    case 6:
                        followResult = _a.sent();
                        if (followResult && !followResult.error) {
                            (followResult.data || []).forEach(function (row) { supportedIds[row.page_id] = true; });
                        }
                        return [3 /*break*/, 8];
                    case 7:
                        _1 = _a.sent();
                        return [3 /*break*/, 8];
                    case 8:
                        entries.forEach(function (entry) {
                            var page = pageBySlug.get(entry.slug);
                            if (page)
                                replaceBadge(entry.anchor, page, !!supportedIds[page.id], entry.ownerId);
                            else {
                                entry.anchor.removeAttribute('data-fx-support-pending');
                                entry.anchor.setAttribute('data-fx-support-processed', '1');
                            }
                        });
                        return [2 /*return*/];
                }
            });
        });
    }
    function attachRoot(root) {
        if (!root || boundRoots.indexOf(root) >= 0)
            return;
        boundRoots.push(root);
        if (window.MutationObserver) {
            var observer = new MutationObserver(function () { processRoot(root); });
            observer.observe(root, { childList: true, subtree: true });
        }
        processRoot(root);
    }
    function attach() {
        attachRoot(document.getElementById('feed-list'));
        attachRoot(document.getElementById('page-feed'));
        footerClock();
    }
    document.addEventListener('click', function (event) {
        var button = event.target && event.target.closest ? event.target.closest('button[data-fx-page-support-toggle]') : null;
        if (!button)
            return;
        event.preventDefault();
        event.stopPropagation();
        if (button.getAttribute('data-fx-support-busy') === '1')
            return;
        if (!window.FX || !FX.client || !FX.user) {
            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
            return;
        }
        var pageId = button.getAttribute('data-fx-support-page');
        if (!pageId)
            return;
        var wasSupporting = button.getAttribute('data-fx-supporting') === '1';
        var nextSupporting = !wasSupporting;
        button.setAttribute('data-fx-support-busy', '1');
        button.setAttribute('data-fx-supporting', nextSupporting ? '1' : '0');
        button.setAttribute('aria-pressed', nextSupporting ? 'true' : 'false');
        button.textContent = nextSupporting ? 'Supporting' : 'SUPPORT';
        button.title = nextSupporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
        button.setAttribute('aria-label', button.title);
        button.disabled = true;
        (function () {
            return __awaiter(this, void 0, void 0, function () {
                var result, error_2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            _a.trys.push([0, 5, 6, 7]);
                            if (!nextSupporting) return [3 /*break*/, 2];
                            return [4 /*yield*/, FX.client.from('frnxup_page_followers').upsert({ page_id: pageId, user_id: FX.user.id }, { onConflict: 'page_id,user_id', ignoreDuplicates: true })];
                        case 1:
                            result = _a.sent();
                            return [3 /*break*/, 4];
                        case 2: return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete()
                                .eq('page_id', pageId).eq('user_id', FX.user.id)];
                        case 3:
                            result = _a.sent();
                            _a.label = 4;
                        case 4:
                            if (result && result.error)
                                throw result.error;
                            return [3 /*break*/, 7];
                        case 5:
                            error_2 = _a.sent();
                            button.setAttribute('data-fx-supporting', wasSupporting ? '1' : '0');
                            button.setAttribute('aria-pressed', wasSupporting ? 'true' : 'false');
                            button.textContent = wasSupporting ? 'Supporting' : 'SUPPORT';
                            button.title = wasSupporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
                            button.setAttribute('aria-label', button.title);
                            if (window.FX && FX.toast)
                                FX.toast(error_2 && error_2.message ? error_2.message : 'Your support status could not be updated.');
                            return [3 /*break*/, 7];
                        case 6:
                            button.removeAttribute('data-fx-support-busy');
                            button.disabled = false;
                            return [7 /*endfinally*/];
                        case 7: return [2 /*return*/];
                    }
                });
            });
        })();
    });
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', attach);
    else
        attach();
})();
