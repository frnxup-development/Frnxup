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
    var $ = function (s) { return document.querySelector(s); };
    var view = document.body.dataset.view;
    function toast(m) { $('#admin-toast').textContent = m; $('#admin-toast').classList.add('show'); setTimeout(function () { return $('#admin-toast').classList.remove('show'); }, 3500); }
    function table(headers, rows) { return "<table class=\"admin-table\"><thead><tr>".concat(headers.map(function (h) { return "<th>".concat(h, "</th>"); }).join(''), "</tr></thead><tbody>").concat(rows || '', "</tbody></table>"); }
    function actionTone(label, action, kind) {
        var a = String(action || '').toLowerCase(), t = String(label || '').toLowerCase();
        if (['delete-user', 'delete-post', 'delete-comment'].includes(a) || /permanently delete|delete member|ban permanently/.test(t))
            return 'action-red';
        if (/(suspend|hide|reject|dismiss|remove|uphold|disable|pause|cancel)/.test(t) || ['remove-admin', 'set-member-status', 'suspend-group', 'set-page-status', 'set-market-listing-status', 'reject-market-boost', 'reject-verification', 'dismiss-report', 'dismiss-market-report', 'uphold-appeal'].includes(a))
            return 'action-yellow';
        if (/(approve|verify|activate|reactivate|restore|resolve|reinstate|publish|confirm|save|create|add staff|mark sold)/.test(t) || /(approve|verify|activate|reactivate|restore|resolve|reinstate|publish|create)/.test(a))
            return 'action-green';
        return 'action-green';
    }
    function actions(id, buttons) { return "<div class=\"action-cell\">".concat(buttons.map(function (_a) {
        var _b = __read(_a, 4), label = _b[0], act = _b[1], kind = _b[2], next = _b[3];
        return "<button type=\"button\" class=\"admin-action ".concat(actionTone(label, act, kind), "\" data-id=\"").concat(FX.esc(id), "\" data-action=\"").concat(FX.esc(act), "\" data-next=\"").concat(FX.esc(next || ''), "\" title=\"").concat(FX.esc(label), "\">").concat(FX.esc(label), "</button>");
    }).join(''), "</div>"); }
    function ensureAdmin() {
        return __awaiter(this, void 0, void 0, function () {
            var access;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.sent();
                        if (!FX.user) {
                            location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname + location.search));
                            throw new Error('Redirecting to administrator sign in…');
                        }
                        return [4 /*yield*/, FX.admin('verify_access')];
                    case 2:
                        access = _a.sent();
                        if (!(access === null || access === void 0 ? void 0 : access.ok) || access.account_status !== 'active' || !['admin', 'owner', 'moderator'].includes(access.role))
                            throw new Error('This account does not have active administrator permission.');
                        if (!access.staff_session_valid) {
                            location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname + location.search));
                            throw new Error('Complete the separate staff sign-in to continue.');
                        }
                        FX.adminRole = access.role;
                        if (view === 'admins' && access.role !== 'owner')
                            throw new Error('Only the platform owner can manage administrator roles.');
                        if (['ads', 'monetization', 'members', 'settings', 'payments', 'market-boosts', 'audit', 'appeals', 'verification', 'edu-afrika', 'events', 'posts-interactions-flow', 'music-library', 'payment-hub', 'monetization-integrity'].includes(view) && !['owner', 'admin'].includes(access.role))
                            throw new Error('This administrator page is restricted to admins and the owner.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function installAdminNav() {
        var e_1, _a, e_2, _b;
        var nav = document.querySelector('.admin-side nav');
        if (!nav)
            return;
        var pages = [
            ['index.html', '▦ Overview', 'DASHBOARD'], ['control-room.html', '⌘ Action control room', 'DASHBOARD'], ['edu-afrika.html', '🎓 EDU-AFRIKA Exam Automation Room', 'LEARNING & EXAMINATIONS'],
            ['members.html', '♙ Members', 'PEOPLE & ACCESS'], ['admins.html', '♜ Administrators', 'PEOPLE & ACCESS'], ['staff-management.html', '＋ Add staff / manage roles', 'PEOPLE & ACCESS'],
            ['content.html', '▤ Posts', 'MODERATION'], ['comments.html', '▧ Comments', 'MODERATION'], ['posts-interactions-flow.html', '▣ Posts Interactions Flow', 'MODERATION'], ['music-library.html', '♫ Music Library', 'CONTENT & LICENSING'], ['reports.html', '⚑ Reports', 'MODERATION'], ['verification.html', '✓ Verification', 'MODERATION'], ['appeals.html', '↗ Appeals', 'MODERATION'],
            ['groups.html', '◉ Groups & chats', 'COMMUNITY'], ['rooms.html', '# Rooms', 'COMMUNITY'], ['pages.html', '▣ Frnxup Pages', 'COMMUNITY'],
            ['ads.html', '📣 Frnxup Ads', 'MARKET & FINANCE'], ['monetization.html', '₦ Creator Monetization', 'MARKET & FINANCE'], ['monetization-integrity.html', '◇ Monetization Integrity Centre', 'MARKET & FINANCE'], ['market.html', '🛍 Market listings', 'MARKET & FINANCE'], ['market-reports.html', '⚑ Market reports', 'MARKET & FINANCE'], ['market-boosts.html', '🚀 Market boosts', 'MARKET & FINANCE'], ['payments.html', '₦ Payments', 'MARKET & FINANCE'], ['payment-hub.html', '💳 Payment Hub', 'MARKET & FINANCE'],
            ['activity.html', '▤ Site activity', 'OPERATIONS'], ['audit-logs.html', '▧ Admin audit logs', 'OPERATIONS'], ['events.html', '🎉 Celebrations & Events Manager', 'OPERATIONS'], ['settings.html', '⚙ Site settings', 'OPERATIONS'],
            ['../index.html', '↩ Return to website', 'WEBSITE']
        ];
        var existing = new Map(__spreadArray([], __read(nav.querySelectorAll('a')), false).map(function (a) { return [a.getAttribute('href'), a]; }));
        try {
            for (var pages_1 = __values(pages), pages_1_1 = pages_1.next(); !pages_1_1.done; pages_1_1 = pages_1.next()) {
                var _c = __read(pages_1_1.value, 1), href = _c[0];
                if (!existing.has(href)) {
                    var a = document.createElement('a');
                    a.href = href;
                    existing.set(href, a);
                }
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (pages_1_1 && !pages_1_1.done && (_a = pages_1.return)) _a.call(pages_1);
            }
            finally { if (e_1) throw e_1.error; }
        }
        var role = FX.adminRole || 'guest';
        var ownerOnly = new Set(['admins.html', 'staff-management.html', 'settings.html']);
        var adminOnly = new Set(['ads.html', 'members.html', 'verification.html', 'appeals.html', 'market-boosts.html', 'payments.html', 'audit-logs.html', 'edu-afrika.html', 'events.html', 'posts-interactions-flow.html', 'music-library.html', 'monetization.html', 'monetization-integrity.html', 'payment-hub.html']);
        var moderatorHidden = new Set(['members.html', 'admins.html', 'verification.html', 'appeals.html', 'audit-logs.html', 'market-boosts.html', 'payments.html', 'settings.html', 'events.html', 'posts-interactions-flow.html', 'music-library.html']);
        nav.replaceChildren();
        var groupName = '';
        var groupNode = null;
        try {
            for (var pages_2 = __values(pages), pages_2_1 = pages_2.next(); !pages_2_1.done; pages_2_1 = pages_2.next()) {
                var _d = __read(pages_2_1.value, 3), href = _d[0], label = _d[1], group = _d[2];
                var a = existing.get(href);
                if (!a)
                    continue;
                var key = href.split('/').pop();
                var permitted = (!ownerOnly.has(key) || role === 'owner') && (!adminOnly.has(key) || ['owner', 'admin'].includes(role)) && !(role === 'moderator' && moderatorHidden.has(key));
                a.hidden = !permitted;
                if (!permitted)
                    continue;
                if (group !== groupName) {
                    groupNode = document.createElement('div');
                    groupNode.className = 'admin-nav-group';
                    var title = document.createElement('span');
                    title.className = 'admin-nav-label';
                    title.textContent = group;
                    groupNode.appendChild(title);
                    nav.appendChild(groupNode);
                    groupName = group;
                }
                a.textContent = label;
                a.classList.toggle('active', href === location.pathname.split('/').pop() || ((href === 'index.html') && location.pathname.endsWith('/Admin/')));
                a.setAttribute('aria-current', a.classList.contains('active') ? 'page' : 'false');
                groupNode.appendChild(a);
            }
        }
        catch (e_2_1) { e_2 = { error: e_2_1 }; }
        finally {
            try {
                if (pages_2_1 && !pages_2_1.done && (_b = pages_2.return)) _b.call(pages_2);
            }
            finally { if (e_2) throw e_2.error; }
        }
        nav.dataset.organized = 'true';
        document.querySelectorAll('[data-owner-only]').forEach(function (el) { el.hidden = role !== 'owner'; });
        document.querySelectorAll('[data-admin-only]').forEach(function (el) { el.hidden = !['owner', 'admin'].includes(role); });
        // Build a slide-out mobile sidebar; keep desktop navigation fixed and visible.
        var side = document.querySelector('.admin-side');
        if (side && !document.querySelector('.admin-nav-backdrop')) {
            var backdrop_1 = document.createElement('button');
            backdrop_1.type = 'button';
            backdrop_1.className = 'admin-nav-backdrop';
            backdrop_1.setAttribute('aria-label', 'Close administrator navigation');
            document.body.appendChild(backdrop_1);
        }
        var header = document.querySelector('.admin-main > header');
        if (header && !header.querySelector('.admin-menu-toggle')) {
            var menu_1 = document.createElement('button');
            menu_1.type = 'button';
            menu_1.className = 'admin-menu-toggle';
            menu_1.setAttribute('aria-label', 'Open administrator navigation');
            menu_1.setAttribute('aria-expanded', 'false');
            menu_1.textContent = '☰';
            header.insertBefore(menu_1, header.firstChild);
        }
        var menu = document.querySelector('.admin-menu-toggle'), backdrop = document.querySelector('.admin-nav-backdrop');
        var close = function () { document.body.classList.remove('admin-nav-open'); menu === null || menu === void 0 ? void 0 : menu.setAttribute('aria-expanded', 'false'); menu === null || menu === void 0 ? void 0 : menu.setAttribute('aria-label', 'Open administrator navigation'); };
        var open = function () { document.body.classList.add('admin-nav-open'); menu === null || menu === void 0 ? void 0 : menu.setAttribute('aria-expanded', 'true'); menu === null || menu === void 0 ? void 0 : menu.setAttribute('aria-label', 'Close administrator navigation'); };
        if (menu && !menu.dataset.bound) {
            menu.dataset.bound = '1';
            menu.addEventListener('click', function () { return document.body.classList.contains('admin-nav-open') ? close() : open(); });
        }
        if (backdrop && !backdrop.dataset.bound) {
            backdrop.dataset.bound = '1';
            backdrop.addEventListener('click', close);
        }
        if (!nav.dataset.closeBound) {
            nav.dataset.closeBound = '1';
            nav.addEventListener('click', function (e) { if (e.target.closest('a'))
                close(); });
        }
        if (!document.body.dataset.adminEscapeBound) {
            document.body.dataset.adminEscapeBound = '1';
            document.addEventListener('keydown', function (e) { if (e.key === 'Escape')
                close(); });
        }
    }
    function adminErrorDetails(err) {
        var detail = (err === null || err === void 0 ? void 0 : err.server_detail) || {};
        var lines = [(err === null || err === void 0 ? void 0 : err.message) || String(err || 'Unknown error')];
        if (detail.code || (err === null || err === void 0 ? void 0 : err.code))
            lines.push('Code: ' + (detail.code || err.code));
        if (detail.details)
            lines.push('Details: ' + detail.details);
        if (detail.hint)
            lines.push('Hint: ' + detail.hint);
        if (detail.action)
            lines.push('Action: ' + detail.action);
        if ((detail.code || (err === null || err === void 0 ? void 0 : err.code)) === '42501')
            lines.push('Administrator database access is not fully configured. Run the matching service-role grants SQL migration in Supabase SQL Editor, then reload this page.');
        return lines.join('\n');
    }
    function showPageError(err, operation) {
        if (operation === void 0) { operation = 'Page data'; }
        var target = (view === 'overview' ? document.getElementById('stats-grid') : null) || document.getElementById('admin-table') || document.querySelector('.admin-main');
        if (!target)
            return;
        var retry = function () { var _a; return view === 'overview' ? overview() : loadSection(((_a = $('#admin-search')) === null || _a === void 0 ? void 0 : _a.value) || ''); };
        FXStates.fail(target, err, { title: "".concat(operation, " could not be loaded"), retry: retry });
        var copy = target.querySelector('.fx-state-copy');
        if (copy) {
            var details = document.createElement('details');
            details.className = 'fx-admin-error-details';
            var summary = document.createElement('summary');
            summary.textContent = 'Technical details';
            var pre = document.createElement('pre');
            pre.textContent = adminErrorDetails(err);
            details.append(summary, pre);
            copy.appendChild(details);
        }
    }
    function clearAdminError() { var _a; (_a = document.getElementById('admin-error-detail')) === null || _a === void 0 ? void 0 : _a.remove(); }
    function showAdminError(err, operation) {
        if (operation === void 0) { operation = 'Request'; }
        var panel = document.getElementById('admin-error-detail') || document.createElement('section');
        panel.id = 'admin-error-detail';
        panel.className = 'admin-error-detail';
        FXStates.fail(panel, err, { title: "".concat(operation, " could not be completed"), message: 'Frnxup could not complete this administrator action. Check the details and try again.' });
        var copy = panel.querySelector('.fx-state-copy');
        if (copy) {
            var details = document.createElement('details');
            details.className = 'fx-admin-error-details';
            var summary = document.createElement('summary');
            summary.textContent = 'Technical details';
            var pre = document.createElement('pre');
            pre.textContent = adminErrorDetails(err);
            details.append(summary, pre);
            var dismiss = document.createElement('button');
            dismiss.type = 'button';
            dismiss.className = 'admin-action action-yellow';
            dismiss.textContent = 'Dismiss';
            dismiss.addEventListener('click', clearAdminError);
            copy.append(details, dismiss);
        }
        var main = document.querySelector('.admin-main');
        if (main && !panel.isConnected)
            main.insertBefore(panel, main.firstChild);
        toast((err === null || err === void 0 ? void 0 : err.message) || 'The administrator action could not be completed.');
    }
    function call(action_1) {
        return __awaiter(this, arguments, void 0, function (action, params) {
            if (params === void 0) { params = {}; }
            return __generator(this, function (_a) {
                return [2 /*return*/, FX.admin(action, params)];
            });
        });
    }
    function overview() {
        return __awaiter(this, void 0, void 0, function () {
            var panels, d, s;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        panels = [['#stats-grid', 'Loading platform statistics'], ['#recent-members', 'Loading recent members'], ['#recent-reports', 'Loading recent reports'], ['#recent-activity', 'Loading recent activity'], ['#site-switches', 'Loading platform settings']];
                        panels.forEach(function (_a) {
                            var _b = __read(_a, 2), selector = _b[0], title = _b[1];
                            var host = $(selector);
                            if (host && host.dataset.fxHasContent !== 'true')
                                FXStates.loading(host, { title: title, message: 'Retrieving the latest administrator dashboard information.' });
                        });
                        return [4 /*yield*/, call('dashboard_summary')];
                    case 1:
                        d = _a.sent();
                        $('#stats-grid').innerHTML = [['Members', d.members], ['Published posts', d.posts], ['Open reports', d.open_reports], ['Active rooms', d.rooms], ['Tracked activities', d.activity], ['Frnxup Pages', d.pages], ['Market listings', d.market_listings], ['Boosts awaiting review', d.market_boost_requests], ['Confirmed boost receipts', "\u20A6".concat(Number(d.market_boost_revenue || 0).toLocaleString())], ['Boost payments pending', "\u20A6".concat(Number(d.market_boost_pending || 0).toLocaleString())]].map(function (_a) {
                            var _b = __read(_a, 2), a = _b[0], b = _b[1];
                            return "<article><small>".concat(a, "</small><b>").concat(b !== null && b !== void 0 ? b : 0, "</b><span>Live database count</span></article>");
                        }).join('');
                        $('#recent-members').innerHTML = table(['Member', 'Joined', 'Status'], (d.recent_members || []).map(function (m) { return "<tr><td>".concat(FX.esc(m.display_name || m.username), "<span class=\"sub\">@").concat(FX.esc(m.username), "</span></td><td>").concat(FX.time(m.created_at), "</td><td>").concat(FX.esc(m.account_status), "</td></tr>"); }).join(''));
                        $('#recent-reports').innerHTML = table(['Type', 'Reason', 'Status'], (d.recent_reports || []).map(function (r) { return "<tr><td>".concat(FX.esc(r.target_type), "</td><td>").concat(FX.esc(r.reason).slice(0, 70), "</td><td>").concat(FX.esc(r.status), "</td></tr>"); }).join(''));
                        s = d.settings || {};
                        $('#site-switches').innerHTML = ['registration_enabled', 'posting_enabled', 'comments_enabled', 'reactions_enabled', 'polls_enabled', 'statuses_enabled', 'friend_requests_enabled', 'messaging_enabled', 'groups_enabled', 'rooms_enabled', 'uploads_enabled', 'market_enabled', 'market_boosts_enabled', 'maintenance_mode'].map(function (k) { return "<label class=\"switch-card\">".concat(k.replaceAll('_', ' '), "<input type=\"checkbox\" data-setting=\"").concat(k, "\" ").concat(s[k] === false ? '' : 'checked', " ").concat(FX.adminRole === 'owner' ? '' : 'disabled', "></label>"); }).join('');
                        if ($('#recent-activity'))
                            $('#recent-activity').innerHTML = table(['Member', 'Activity', 'Target', 'Time'], (d.recent_activity || []).map(function (x) { var _a, _b; return "<tr><td>".concat(FX.esc(((_a = x.profile) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = x.profile) === null || _b === void 0 ? void 0 : _b.username) || x.actor_id || 'Unknown / system'), "</td><td>").concat(FX.esc(x.action), "</td><td>").concat(FX.esc(x.entity_type || '—'), " \u00B7 ").concat(FX.esc(x.entity_id || '—'), "</td><td>").concat(FX.time(x.created_at), "</td></tr>"); }).join(''));
                        ['#stats-grid', '#recent-members', '#recent-reports', '#recent-activity', '#site-switches'].forEach(function (selector) { return FXStates.loaded($(selector)); });
                        $('#site-switches').onchange = function (e) { return __awaiter(_this, void 0, void 0, function () { var k, err_1; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    k = e.target.dataset.setting;
                                    if (!k)
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, , 4]);
                                    return [4 /*yield*/, call('set_setting', { key: k, value: e.target.checked })];
                                case 2:
                                    _a.sent();
                                    toast('Platform setting updated.');
                                    return [3 /*break*/, 4];
                                case 3:
                                    err_1 = _a.sent();
                                    toast(err_1.message);
                                    e.target.checked = !e.target.checked;
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        }); }); };
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadSection() {
        return __awaiter(this, arguments, void 0, function (q) {
            var adminHost, data, headers, rows, _a, modeData, error, selected, cards_1, radios, updateCards_1, mode, _b, sm, mode;
            var _this = this;
            if (q === void 0) { q = ''; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        adminHost = $('#admin-table');
                        if (adminHost && adminHost.dataset.fxHasContent !== 'true')
                            FXStates.loading(adminHost, { title: 'Loading administrator records', message: 'Checking the latest information from Frnxup.' });
                        data = [];
                        headers = [], rows = '';
                        if (!(view === 'posts-interactions-flow')) return [3 /*break*/, 2];
                        $('#filter-bar').style.display = 'none';
                        $('#section-heading').textContent = 'Posts Interactions Flow';
                        $('#section-hint').textContent = 'Choose how individual photos and videos appear across Live Feed, Rooms and Frnxup Pages.';
                        return [4 /*yield*/, FX.client.rpc('frnxup_get_posts_interactions_flow')];
                    case 1:
                        _a = _c.sent(), modeData = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        selected = modeData === 'stacked' ? 'stacked' : 'gallery';
                        adminHost.innerHTML = "<div class=\"fx-flow-admin\"><div class=\"fx-flow-admin-intro\"><span class=\"badge\">PLATFORM-WIDE DISPLAY SETTING</span><h3>Manage individual photo and video interactions</h3><p>Choose one presentation for multi-photo and multi-video posts. Your selection applies consistently to Live Feed posts, Room posts and Frnxup Pages posts.</p></div><div class=\"fx-flow-admin-options\"><label class=\"fx-flow-admin-option\" data-flow-card=\"gallery\"><input type=\"radio\" name=\"posts-interactions-flow\" value=\"gallery\" ".concat(selected === 'gallery' ? 'checked' : '', "><span class=\"fx-flow-admin-choice\"><b>Option A \u00B7 Gallery + Full-screen Viewer</b><span>Show media in a clean gallery. Members open any photo or video to see its own Like, Comment, Save and Share controls, then swipe between items.</span><span class=\"fx-flow-mini-gallery\"><i>\u25A7</i><i>\u25A7</i><i>\u25A7</i><i>\u25A7</i></span></span></label><label class=\"fx-flow-admin-option\" data-flow-card=\"stacked\"><input type=\"radio\" name=\"posts-interactions-flow\" value=\"stacked\" ").concat(selected === 'stacked' ? 'checked' : '', "><span class=\"fx-flow-admin-choice\"><b>Option B \u00B7 Individual Stacked Media Cards</b><span>Show every photo or video separately, with its own Like, Comment, Save and Share bar directly underneath each item.</span><span class=\"fx-flow-mini-stacked\"><i>PHOTO / VIDEO <small>\u2665 24\u3000\u25A2 8\u3000\u25A3\u3000\u2197</small></i><i>PHOTO / VIDEO <small>\u2665 16\u3000\u25A2 5\u3000\u25A3\u3000\u2197</small></i></span></span></label></div><div class=\"fx-flow-admin-preserve\"><b>Existing posts interaction design stays unchanged</b><span>The current post-level interaction bar remains in place. This setting adds separate interactions only to individual items inside multi-media posts. Single-media and older posts keep their current design.</span></div><div class=\"fx-flow-admin-save-row\"><span id=\"posts-flow-status\" role=\"status\">Current setting: ").concat(selected === 'gallery' ? 'Option A · Gallery + Full-screen Viewer' : 'Option B · Individual Stacked Media Cards', "</span><button id=\"save-posts-flow\" class=\"admin-action\" type=\"button\">Save Posts Interactions Flow</button></div></div>");
                        FXStates.loaded(adminHost);
                        cards_1 = __spreadArray([], __read(adminHost.querySelectorAll('[data-flow-card]')), false), radios = __spreadArray([], __read(adminHost.querySelectorAll('input[name="posts-interactions-flow"]')), false);
                        updateCards_1 = function () { return cards_1.forEach(function (card) { var _a; return card.classList.toggle('selected', (_a = card.querySelector('input')) === null || _a === void 0 ? void 0 : _a.checked); }); };
                        radios.forEach(function (radio) { return radio.addEventListener('change', updateCards_1); });
                        updateCards_1();
                        adminHost.querySelector('#save-posts-flow').addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () { var button, choice, _a, data_1, error_2, saved, error_1; var _b; return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0:
                                    button = event.currentTarget, choice = ((_b = adminHost.querySelector('input[name="posts-interactions-flow"]:checked')) === null || _b === void 0 ? void 0 : _b.value) || 'gallery';
                                    button.disabled = true;
                                    button.textContent = 'Saving…';
                                    _c.label = 1;
                                case 1:
                                    _c.trys.push([1, 3, 4, 5]);
                                    return [4 /*yield*/, FX.client.rpc('frnxup_set_posts_interactions_flow', { p_mode: choice })];
                                case 2:
                                    _a = _c.sent(), data_1 = _a.data, error_2 = _a.error;
                                    if (error_2)
                                        throw error_2;
                                    saved = data_1 === 'stacked' ? 'stacked' : 'gallery';
                                    adminHost.querySelector('#posts-flow-status').textContent = "Saved platform-wide setting: ".concat(saved === 'gallery' ? 'Option A · Gallery + Full-screen Viewer' : 'Option B · Individual Stacked Media Cards');
                                    toast('Posts Interactions Flow saved. The selected layout will be used across Live Feed, Rooms and Pages.');
                                    return [3 /*break*/, 5];
                                case 3:
                                    error_1 = _c.sent();
                                    toast(error_1.message || 'Posts Interactions Flow could not be saved.');
                                    return [3 /*break*/, 5];
                                case 4:
                                    button.disabled = false;
                                    button.textContent = 'Save Posts Interactions Flow';
                                    return [7 /*endfinally*/];
                                case 5: return [2 /*return*/];
                            }
                        }); }); });
                        return [2 /*return*/];
                    case 2:
                        if (!(view === 'members')) return [3 /*break*/, 4];
                        return [4 /*yield*/, call('list_members', { q: q })];
                    case 3:
                        data = _c.sent();
                        headers = ['Member', 'Email / phone', 'Joined', 'Status', 'Role', 'Actions'];
                        rows = data.items.map(function (m) { var protectedAccount = m.role === 'owner' || (FX.adminRole !== 'owner' && m.role !== 'member'); var ops = []; if (!protectedAccount && ['owner', 'admin'].includes(FX.adminRole)) {
                            if (m.account_status === 'active')
                                ops.push(['Suspend', 'set-member-status', 'danger', 'suspended'], ['Ban permanently', 'set-member-status', 'danger', 'banned']);
                            else {
                                ops.push(['Reactivate', 'set-member-status', '', 'active']);
                                if (m.account_status !== 'banned')
                                    ops.push(['Ban permanently', 'set-member-status', 'danger', 'banned']);
                            }
                        } if (['owner', 'admin'].includes(FX.adminRole) && m.role === 'member')
                            ops.push(['Delete member', 'delete-user', 'danger']); return "<tr><td>".concat(FX.esc(m.display_name || m.username), "<span class=\"sub\">@").concat(FX.esc(m.username), " \u00B7 ").concat(m.id, "</span></td><td>").concat(FX.esc(m.email || m.phone || '—'), "</td><td>").concat(FX.time(m.created_at), "</td><td>").concat(FX.esc(m.account_status), "</td><td>").concat(FX.esc(m.role), "</td><td>").concat(actions(m.id, ops), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 4:
                        if (!(view === 'content' || view === 'comments')) return [3 /*break*/, 9];
                        mode = view === 'comments' ? 'comments' : (document.body.dataset.contentTab || 'posts');
                        if (!(mode === 'comments')) return [3 /*break*/, 6];
                        return [4 /*yield*/, call('list_comments', { q: q })];
                    case 5:
                        _b = _c.sent();
                        return [3 /*break*/, 8];
                    case 6: return [4 /*yield*/, call('list_posts', { q: q })];
                    case 7:
                        _b = _c.sent();
                        _c.label = 8;
                    case 8:
                        data = _b;
                        headers = mode === 'comments' ? ['Comment', 'Author', 'Post', 'Date', 'Status', 'Actions'] : ['Post', 'Author', 'Date', 'Visibility / status', 'Actions'];
                        rows = mode === 'comments' ? data.items.map(function (c) { var _a; return "<tr><td>".concat(FX.esc((c.body || '').slice(0, 110)), "</td><td>").concat(FX.esc(((_a = c.profiles) === null || _a === void 0 ? void 0 : _a.username) || c.user_id), "</td><td>").concat(FX.esc(c.post_id), "</td><td>").concat(FX.time(c.created_at), "</td><td>").concat(FX.esc(c.status), "</td><td>").concat(actions(c.id, __spreadArray([[c.status === 'published' ? 'Hide' : 'Restore', 'set-comment-status', c.status === 'published' ? 'danger' : '', c.status === 'published' ? 'hidden' : 'published']], __read((FX.adminRole === 'moderator' ? [] : [['Delete', 'delete-comment', 'danger']])), false)), "</td></tr>"); }).join('') : data.items.map(function (p) { var _a; return "<tr><td>".concat(FX.esc((p.body || '[Media post]').slice(0, 110)), "</td><td>").concat(FX.esc(((_a = p.profiles) === null || _a === void 0 ? void 0 : _a.username) || p.user_id), "</td><td>").concat(FX.time(p.created_at), "</td><td>").concat(FX.esc(p.visibility), " / ").concat(FX.esc(p.status), "</td><td>").concat(actions(p.id, __spreadArray([[p.status === 'published' ? 'Hide' : 'Restore', 'set-post-status', p.status === 'published' ? 'danger' : '', p.status === 'published' ? 'hidden' : 'published']], __read((FX.adminRole === 'moderator' ? [] : [['Delete', 'delete-post', 'danger']])), false)), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 9:
                        if (!(view === 'groups')) return [3 /*break*/, 11];
                        return [4 /*yield*/, call('list_groups', { q: q })];
                    case 10:
                        data = _c.sent();
                        headers = ['Group', 'Created by', 'Members', 'Status', 'Actions'];
                        rows = data.items.map(function (g) { return "<tr><td>".concat(FX.esc(g.title || 'Untitled group'), "<span class=\"sub\">").concat(g.id, "</span></td><td>").concat(FX.esc(g.created_by), "</td><td>").concat(g.member_count, "</td><td>").concat(FX.esc(g.status), "</td><td>").concat(actions(g.id, [['Suspend', 'suspend-group', 'danger'], ['Reactivate', 'reactivate-group']]), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 11:
                        if (!(view === 'pages')) return [3 /*break*/, 13];
                        return [4 /*yield*/, call('list_pages', { q: q })];
                    case 12:
                        data = _c.sent();
                        headers = ['Page', 'Owner', 'Supporters', 'Created', 'Status', 'Actions'];
                        rows = data.items.map(function (p) { var _a, _b, _c; return "<tr><td><b>".concat(FX.esc(p.name), "</b><span class=\"sub\">").concat(FX.esc(p.slug), "</span></td><td>").concat(FX.esc(((_a = p.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = p.profiles) === null || _b === void 0 ? void 0 : _b.username) || p.owner_user_id), "<span class=\"sub\">").concat(FX.esc(((_c = p.profiles) === null || _c === void 0 ? void 0 : _c.username) || ''), "</span></td><td>").concat(p.follower_count || 0).concat(p.follower_count_visible ? '' : ' · hidden publicly', "</td><td>").concat(FX.time(p.created_at), "</td><td>").concat(FX.esc(p.status), "</td><td>").concat(actions(p.id, [[p.status === 'active' ? 'Suspend' : 'Activate', 'set-page-status', p.status === 'active' ? 'danger' : '', p.status === 'active' ? 'suspended' : 'active'], ['Remove', 'remove-page', 'danger']]), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 13:
                        if (!(view === 'market-boosts')) return [3 /*break*/, 15];
                        return [4 /*yield*/, call('list_market_boosts', { q: q })];
                    case 14:
                        data = _c.sent();
                        headers = ['Listing / payer', 'Duration', 'Amount', 'Payment reference', 'Status', 'Submitted', 'Actions'];
                        rows = data.items.map(function (x) { var _a, _b, _c; return "<tr><td><b>".concat(FX.esc(((_a = x.listing) === null || _a === void 0 ? void 0 : _a.title) || x.listing_id), "</b><span class=\"sub\">").concat(FX.esc(((_b = x.payer) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = x.payer) === null || _c === void 0 ? void 0 : _c.username) || x.payer_id), "</span></td><td>").concat(x.duration_weeks, " week").concat(x.duration_weeks === 1 ? '' : 's', "</td><td>\u20A6").concat(Number(x.amount_ngn || 0).toLocaleString(), "</td><td>").concat(FX.esc(x.payment_reference || 'Not supplied'), "</td><td>").concat(FX.esc(x.status), "</td><td>").concat(FX.time(x.created_at), "</td><td>").concat(x.status === 'pending_review' ? actions(x.id, [['Verify payment & activate', 'review-market-boost'], ['Reject', 'reject-market-boost', 'danger']]) : '—', "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 15:
                        if (!(view === 'payments')) return [3 /*break*/, 17];
                        return [4 /*yield*/, call('list_market_payments', { q: q })];
                    case 16:
                        data = _c.sent();
                        sm = data.summary || {};
                        $('#payment-summary').innerHTML = [['Confirmed receipts', "\u20A6".concat(Number(sm.received_ngn || 0).toLocaleString())], ['Awaiting verification', "\u20A6".concat(Number(sm.pending_ngn || 0).toLocaleString())], ['Confirmed payments', sm.received_count || 0], ['Rejected requests', sm.rejected_count || 0]].map(function (_a) {
                            var _b = __read(_a, 2), a = _b[0], b = _b[1];
                            return "<article><small>".concat(a, "</small><b>").concat(b, "</b></article>");
                        }).join('');
                        headers = ['Item / payer', 'Amount', 'Payment reference', 'Status', 'Reviewed by', 'Date', 'Actions'];
                        rows = data.items.map(function (x) { var _a, _b, _c, _d, _e; return "<tr><td><b>".concat(FX.esc(((_a = x.listing) === null || _a === void 0 ? void 0 : _a.title) || x.listing_id), "</b><span class=\"sub\">").concat(FX.esc(((_b = x.payer) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = x.payer) === null || _c === void 0 ? void 0 : _c.username) || x.payer_id), "</span></td><td>\u20A6").concat(Number(x.amount_ngn || 0).toLocaleString(), "</td><td>").concat(FX.esc(x.payment_reference || 'Not supplied'), "</td><td>").concat(FX.esc(x.status), "</td><td>").concat(FX.esc(((_d = x.reviewer) === null || _d === void 0 ? void 0 : _d.display_name) || ((_e = x.reviewer) === null || _e === void 0 ? void 0 : _e.username) || '—'), "</td><td>").concat(FX.time(x.created_at), "</td><td>").concat(x.status === 'pending_review' ? actions(x.id, [['Confirm received & activate', 'review-market-boost'], ['Reject', 'reject-market-boost', 'danger']]) : '—', "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 17:
                        if (!(view === 'market-reports')) return [3 /*break*/, 19];
                        return [4 /*yield*/, call('list_market_reports', { q: q })];
                    case 18:
                        data = _c.sent();
                        headers = ['Listing', 'Reporter', 'Reason', 'Status', 'Submitted', 'Actions'];
                        rows = data.items.map(function (x) { var _a, _b; return "<tr><td>".concat(FX.esc(((_a = x.listing) === null || _a === void 0 ? void 0 : _a.title) || x.listing_id), "</td><td>").concat(FX.esc(((_b = x.reporter) === null || _b === void 0 ? void 0 : _b.username) || x.reporter_id), "</td><td>").concat(FX.esc(x.reason), "</td><td>").concat(FX.esc(x.status), "</td><td>").concat(FX.time(x.created_at), "</td><td>").concat(actions(x.id, [['Resolve', 'resolve-market-report'], ['Dismiss', 'dismiss-market-report', 'danger']]), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 19:
                        if (!(view === 'market')) return [3 /*break*/, 26];
                        mode = document.body.dataset.marketTab || 'listings';
                        if (!(mode === 'listings')) return [3 /*break*/, 21];
                        return [4 /*yield*/, call('list_market_listings', { q: q })];
                    case 20:
                        data = _c.sent();
                        headers = ['Listing', 'Seller', 'Price', 'Category / condition', 'Location', 'Status', 'Actions'];
                        rows = data.items.map(function (x) { var _a, _b; return "<tr><td><b>".concat(FX.esc(x.title), "</b><span class=\"sub\">").concat(x.id, "</span></td><td>").concat(FX.esc(((_a = x.seller) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = x.seller) === null || _b === void 0 ? void 0 : _b.username) || x.seller_id), "</td><td>\u20A6").concat(Number(x.price || 0).toLocaleString(), "</td><td>").concat(FX.esc(x.category), "<span class=\"sub\">").concat(FX.esc(x.condition), "</span></td><td>").concat(FX.esc(x.location_name), "</td><td>").concat(FX.esc(x.status), "</td><td>").concat(actions(x.id, [[x.status === 'published' ? 'Hide' : 'Publish', 'set-market-listing-status', x.status === 'published' ? 'danger' : '', x.status === 'published' ? 'hidden' : 'published'], ['Mark sold', 'set-market-listing-status', '', 'sold'], ['Remove', 'set-market-listing-status', 'danger', 'removed']]), "</td></tr>"); }).join('');
                        return [3 /*break*/, 25];
                    case 21:
                        if (!(mode === 'boosts')) return [3 /*break*/, 23];
                        return [4 /*yield*/, call('list_market_boosts', { q: q })];
                    case 22:
                        data = _c.sent();
                        headers = ['Listing / payer', 'Duration', 'Amount', 'Payment reference', 'Status', 'Date', 'Actions'];
                        rows = data.items.map(function (x) { var _a, _b, _c; return "<tr><td><b>".concat(FX.esc(((_a = x.listing) === null || _a === void 0 ? void 0 : _a.title) || x.listing_id), "</b><span class=\"sub\">").concat(FX.esc(((_b = x.payer) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = x.payer) === null || _c === void 0 ? void 0 : _c.username) || x.payer_id), "</span></td><td>").concat(x.duration_weeks, " week").concat(x.duration_weeks === 1 ? '' : 's', "</td><td>\u20A6").concat(Number(x.amount_ngn || 0).toLocaleString(), "</td><td>").concat(FX.esc(x.payment_reference || 'Not supplied'), "</td><td>").concat(FX.esc(x.status), "</td><td>").concat(FX.time(x.created_at), "</td><td>").concat(x.status === 'pending_review' ? actions(x.id, [['Verify payment & activate', 'review-market-boost'], ['Reject', 'reject-market-boost', 'danger']]) : '—', "</td></tr>"); }).join('');
                        return [3 /*break*/, 25];
                    case 23: return [4 /*yield*/, call('list_market_reports', { q: q })];
                    case 24:
                        data = _c.sent();
                        headers = ['Listing', 'Reporter', 'Reason', 'Status', 'Submitted', 'Actions'];
                        rows = data.items.map(function (x) { var _a, _b; return "<tr><td>".concat(FX.esc(((_a = x.listing) === null || _a === void 0 ? void 0 : _a.title) || x.listing_id), "</td><td>").concat(FX.esc(((_b = x.reporter) === null || _b === void 0 ? void 0 : _b.username) || x.reporter_id), "</td><td>").concat(FX.esc(x.reason), "</td><td>").concat(FX.esc(x.status), "</td><td>").concat(FX.time(x.created_at), "</td><td>").concat(actions(x.id, [['Resolve', 'resolve-market-report'], ['Dismiss', 'dismiss-market-report', 'danger']]), "</td></tr>"); }).join('');
                        _c.label = 25;
                    case 25: return [3 /*break*/, 42];
                    case 26:
                        if (!(view === 'rooms')) return [3 /*break*/, 28];
                        return [4 /*yield*/, call('list_rooms', { q: q })];
                    case 27:
                        data = _c.sent();
                        headers = ['Room', 'Category', 'Visibility', 'Members', 'Status', 'Actions'];
                        rows = data.items.map(function (r) { return "<tr><td>".concat(FX.esc(r.name), "<span class=\"sub\">").concat(r.id, "</span></td><td>").concat(FX.esc(r.category), "</td><td>").concat(FX.esc(r.visibility), "</td><td>").concat(r.member_count || 0, "</td><td>").concat(FX.esc(r.status), "</td><td>").concat(actions(r.id, [['Edit', 'edit-room'], [r.status === 'active' ? 'Suspend' : 'Activate', 'toggle-room', r.status === 'active' ? 'danger' : '']]), "</td></tr>"); }).join('');
                        $('#section-actions').innerHTML = '<button class="admin-action" id="new-room">＋ Create room</button>';
                        $('#new-room').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var name, description, category, e_3; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    name = prompt('Room name');
                                    if (!name)
                                        return [2 /*return*/];
                                    description = prompt('Room description') || '';
                                    category = prompt('Category (e.g. Education, Technology, Sports)') || 'General';
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, , 4]);
                                    return [4 /*yield*/, call('create_room', { name: name, description: description, category: category })];
                                case 2:
                                    _a.sent();
                                    toast('Room created.');
                                    loadSection(q);
                                    return [3 /*break*/, 4];
                                case 3:
                                    e_3 = _a.sent();
                                    toast(e_3.message);
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        }); }); };
                        return [3 /*break*/, 42];
                    case 28:
                        if (!(view === 'reports')) return [3 /*break*/, 30];
                        return [4 /*yield*/, call('list_reports', { q: q })];
                    case 29:
                        data = _c.sent();
                        headers = ['Report', 'Reporter', 'Target', 'Submitted', 'Actions'];
                        rows = data.items.map(function (r) { return "<tr><td>".concat(FX.esc(r.reason), "<span class=\"sub\">").concat(FX.esc(r.status), "</span></td><td>").concat(FX.esc(r.reporter_id), "</td><td>").concat(FX.esc(r.target_type), " \u00B7 ").concat(FX.esc(r.target_id), "</td><td>").concat(FX.time(r.created_at), "</td><td>").concat(actions(r.id, [['Inspect reported item', 'inspect-report'], ['Resolve', 'resolve-report'], ['Dismiss', 'dismiss-report']]), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 30:
                        if (!(view === 'verification')) return [3 /*break*/, 32];
                        return [4 /*yield*/, call('list_verifications', { q: q })];
                    case 31:
                        data = _c.sent();
                        headers = ['Applicant', 'Document / note', 'Submitted', 'Status', 'Actions'];
                        rows = data.items.map(function (v) { return "<tr><td>".concat(FX.esc(v.user_id), "</td><td>").concat(FX.esc(v.note || '—'), "</td><td>").concat(FX.time(v.created_at), "</td><td>").concat(FX.esc(v.status), "</td><td>").concat(actions(v.id, [['Approve', 'approve-verification'], ['Reject', 'reject-verification', 'danger']]), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 32:
                        if (!(view === 'appeals')) return [3 /*break*/, 34];
                        return [4 /*yield*/, call('list_appeals', { q: q })];
                    case 33:
                        data = _c.sent();
                        headers = ['Reference', 'Appeal status', 'Member', 'Email', 'Appeal letter', 'Documents', 'Submitted', 'Account controls'];
                        rows = data.items.map(function (a) { var _a, _b, _c, _d, _e, _f, _g; var docs = (a.documents || []).map(function (d) { return d.url ? "<a class=\"admin-action\" href=\"".concat(FX.esc(d.url), "\" target=\"_blank\" rel=\"noopener\">").concat(FX.esc(d.label || 'View document'), "</a>") : "<span class=\"sub\">".concat(FX.esc(d.label || 'Document unavailable'), "</span>"); }).join('<br>') || '—'; var statusLabel = ({ pending: 'Pending', rejected: 'Appeal rejected', upheld: 'Appeal rejected', approved: 'Appeal approved', reactivated: 'Frnxup user reactivated', reinstated: 'Frnxup user reactivated' })[a.status] || a.status; var appealOps = []; if (a.status === 'pending') {
                            appealOps.push(['Reject appeal', 'reject-appeal', 'danger'], ['Approve appeal', 'approve-appeal']);
                        }
                        else if (a.status === 'approved' && ((_a = a.member) === null || _a === void 0 ? void 0 : _a.account_status) !== 'active') {
                            appealOps.push(['Reactivate user', 'reactivate-appeal']);
                        } var accountOps = []; if (((_b = a.member) === null || _b === void 0 ? void 0 : _b.account_status) === 'active')
                            accountOps.push(['Suspend', 'set-member-status', 'danger', 'suspended'], ['Ban permanently', 'set-member-status', 'danger', 'banned']);
                        else {
                            accountOps.push(['Reactivate account', 'set-member-status', '', 'active']);
                            if (((_c = a.member) === null || _c === void 0 ? void 0 : _c.account_status) !== 'banned')
                                accountOps.push(['Ban permanently', 'set-member-status', 'danger', 'banned']);
                        } accountOps.push(['Delete user', 'delete-user', 'danger']); return "<tr><td><b>".concat(FX.esc(a.reference_number || 'Legacy appeal'), "</b></td><td><b>").concat(FX.esc(statusLabel), "</b>").concat(a.review_note ? "<span class=\"sub\">".concat(FX.esc(a.review_note), "</span>") : '', "</td><td>").concat(FX.esc(((_d = a.member) === null || _d === void 0 ? void 0 : _d.display_name) || ((_e = a.member) === null || _e === void 0 ? void 0 : _e.username) || a.user_id), "<span class=\"sub\">@").concat(FX.esc(((_f = a.member) === null || _f === void 0 ? void 0 : _f.username) || 'unknown'), " \u00B7 ").concat(FX.esc(((_g = a.member) === null || _g === void 0 ? void 0 : _g.account_status) || 'profile unavailable'), "</span></td><td>").concat(FX.esc(a.email || '—'), "</td><td style=\"min-width:220px;white-space:pre-wrap\">").concat(FX.esc(a.reason), "</td><td>").concat(docs, "</td><td>").concat(FX.time(a.created_at), "</td><td>").concat(appealOps.length ? actions(a.id, appealOps) : '—').concat(actions(a.user_id, accountOps), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 34:
                        if (!(view === 'admins')) return [3 /*break*/, 36];
                        return [4 /*yield*/, call('list_admins', { q: q })];
                    case 35:
                        data = _c.sent();
                        headers = ['Staff member', 'Role', 'Staff ID', 'Staff setup', 'Status', 'Actions'];
                        rows = data.items.map(function (a) { return "<tr><td>".concat(FX.esc(a.display_name || a.username), "<span class=\"sub\">@").concat(FX.esc(a.username), "</span></td><td>").concat(FX.esc(a.role), "</td><td>").concat(FX.esc(a.staff_id || '—'), "</td><td>").concat(FX.esc(a.staff_status || 'not enrolled'), "</td><td>").concat(FX.esc(a.account_status), "</td><td>").concat(a.role === 'owner' ? '—' : actions(a.id, [['Remove role', 'remove-admin', 'danger']]), "</td></tr>"); }).join('');
                        $('#section-actions').innerHTML = FX.adminRole === 'owner' ? '<a class="admin-action" href="staff-management.html">＋ Add administrator / moderator</a>' : '';
                        return [3 /*break*/, 42];
                    case 36:
                        if (!(view === 'settings')) return [3 /*break*/, 38];
                        return [4 /*yield*/, call('get_settings')];
                    case 37:
                        data = _c.sent();
                        $('#filter-bar').style.display = 'none';
                        $('#admin-table').innerHTML = Object.entries(data.settings || {}).map(function (_a) {
                            var _b = __read(_a, 2), k = _b[0], v = _b[1];
                            return "<label class=\"switch-card\" style=\"margin:8px 0\">".concat(FX.esc(k.replaceAll('_', ' ')), "<input type=\"checkbox\" data-setting=\"").concat(FX.esc(k), "\" ").concat(v === false ? '' : 'checked', " ").concat(FX.adminRole === 'owner' ? '' : 'disabled', "></label>");
                        }).join('');
                        FXStates.loaded($('#admin-table'));
                        $('#admin-table').onchange = function (e) { return __awaiter(_this, void 0, void 0, function () { var k, err_2; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    k = e.target.dataset.setting;
                                    if (!k)
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, , 4]);
                                    return [4 /*yield*/, call('set_setting', { key: k, value: e.target.checked })];
                                case 2:
                                    _a.sent();
                                    toast('Site setting saved.');
                                    return [3 /*break*/, 4];
                                case 3:
                                    err_2 = _a.sent();
                                    toast(err_2.message);
                                    e.target.checked = !e.target.checked;
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        }); }); };
                        return [2 /*return*/];
                    case 38:
                        if (!(view === 'audit')) return [3 /*break*/, 40];
                        return [4 /*yield*/, call('list_audit_logs', { q: q })];
                    case 39:
                        data = _c.sent();
                        headers = ['Administrator', 'Action', 'Target', 'Details', 'Time'];
                        rows = data.items.map(function (a) { return "<tr><td>".concat(FX.esc(a.actor_id), "</td><td>").concat(FX.esc(a.action), "</td><td>").concat(FX.esc(a.target_type || '—'), " \u00B7 ").concat(FX.esc(a.target_id || '—'), "</td><td>").concat(FX.esc(JSON.stringify(a.details || {})).slice(0, 90), "</td><td>").concat(FX.time(a.created_at), "</td></tr>"); }).join('');
                        return [3 /*break*/, 42];
                    case 40:
                        if (!(view === 'activity')) return [3 /*break*/, 42];
                        return [4 /*yield*/, call('list_site_activity', { q: q })];
                    case 41:
                        data = _c.sent();
                        headers = ['Member', 'Activity', 'Page / record', 'Details', 'Time'];
                        rows = data.items.map(function (a) { var _a, _b; return "<tr><td>".concat(FX.esc(((_a = a.profile) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = a.profile) === null || _b === void 0 ? void 0 : _b.username) || a.actor_id || 'Unknown / system'), "<span class=\"sub\">").concat(FX.esc(a.actor_id || ''), "</span></td><td>").concat(FX.esc(a.action), "</td><td>").concat(FX.esc(a.entity_type || '—'), "<span class=\"sub\">").concat(FX.esc(a.entity_id || '—'), "</span></td><td>").concat(FX.esc(JSON.stringify(a.details || {})).slice(0, 110), "</td><td>").concat(FX.time(a.created_at), "</td></tr>"); }).join('');
                        _c.label = 42;
                    case 42:
                        if (rows) {
                            $('#admin-table').innerHTML = table(headers, rows);
                            FXStates.loaded($('#admin-table'));
                        }
                        else
                            FXStates.empty($('#admin-table'), { title: 'No records found', message: q ? 'Try changing your search or clearing the filter.' : 'There are currently no records in this section.' });
                        return [2 /*return*/];
                }
            });
        });
    }
    function handleAction(action_1, id_1, next_1) {
        return __awaiter(this, arguments, void 0, function (action, id, next, button) {
            var status, note, note, name, r, target, c, review_note, status, e_4;
            var _a, _b;
            if (button === void 0) { button = null; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (button) {
                            button.disabled = true;
                            button.dataset.oldText = button.textContent;
                            button.textContent = 'Working…';
                        }
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 52, 53, 54]);
                        if (!(action === 'set-member-status')) return [3 /*break*/, 3];
                        if (next === 'banned' && !confirm('Permanently ban this Frnxup account? Its email, phone and username will remain protected against re-registration.'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('set_member_status', { user_id: id, status: next || 'suspended' })];
                    case 2:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 3:
                        if (!(action === 'make-admin')) return [3 /*break*/, 5];
                        return [4 /*yield*/, call('set_member_role', { user_id: id, role: 'admin' })];
                    case 4:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 5:
                        if (!(action === 'make-moderator')) return [3 /*break*/, 7];
                        return [4 /*yield*/, call('set_member_role', { user_id: id, role: 'moderator' })];
                    case 6:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 7:
                        if (!(action === 'delete-user')) return [3 /*break*/, 9];
                        if (!confirm('Permanently delete this member and their Auth account? This cannot be undone.'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('delete_member', { user_id: id })];
                    case 8:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 9:
                        if (!(action === 'set-post-status')) return [3 /*break*/, 11];
                        return [4 /*yield*/, call('moderate_post', { post_id: id, status: next || 'hidden' })];
                    case 10:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 11:
                        if (!(action === 'set-comment-status')) return [3 /*break*/, 13];
                        return [4 /*yield*/, call('moderate_comment', { comment_id: id, status: next || 'hidden' })];
                    case 12:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 13:
                        if (!(action === 'hide-post')) return [3 /*break*/, 15];
                        return [4 /*yield*/, call('moderate_post', { post_id: id, status: 'hidden' })];
                    case 14:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 15:
                        if (!(action === 'hide-comment')) return [3 /*break*/, 17];
                        return [4 /*yield*/, call('moderate_comment', { comment_id: id, status: 'hidden' })];
                    case 16:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 17:
                        if (!(action === 'delete-comment')) return [3 /*break*/, 19];
                        if (!confirm('Permanently delete this comment?'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('moderate_comment', { comment_id: id, status: 'deleted' })];
                    case 18:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 19:
                        if (!(action === 'delete-post')) return [3 /*break*/, 21];
                        if (!confirm('Permanently delete this post?'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('moderate_post', { post_id: id, status: 'deleted' })];
                    case 20:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 21:
                        if (!(action === 'suspend-group' || action === 'reactivate-group')) return [3 /*break*/, 23];
                        return [4 /*yield*/, call('set_group_status', { conversation_id: id, status: action === 'suspend-group' ? 'suspended' : 'active' })];
                    case 22:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 23:
                        if (!(action === 'toggle-room')) return [3 /*break*/, 25];
                        return [4 /*yield*/, call('set_room_status', { room_id: id })];
                    case 24:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 25:
                        if (!(action === 'set-page-status')) return [3 /*break*/, 27];
                        return [4 /*yield*/, call('set_page_status', { page_id: id, status: next || 'suspended' })];
                    case 26:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 27:
                        if (!(action === 'remove-page')) return [3 /*break*/, 29];
                        if (!confirm('Remove this Page from public view? Its posts and supporters are retained for review.'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('set_page_status', { page_id: id, status: 'removed' })];
                    case 28:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 29:
                        if (!(action === 'set-market-listing-status')) return [3 /*break*/, 31];
                        status = next || 'hidden';
                        if (status === 'removed' && !confirm('Remove this Marketplace listing from public view?'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('set_market_listing_status', { listing_id: id, status: status })];
                    case 30:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 31:
                        if (!(action === 'review-market-boost' || action === 'reject-market-boost')) return [3 /*break*/, 33];
                        if (action === 'review-market-boost' && !confirm('Confirm that you have independently verified receipt of this payment through your bank or configured payment provider. This action activates the item boost.'))
                            return [2 /*return*/];
                        note = prompt('Optional payment / review note:') || '';
                        return [4 /*yield*/, call('review_market_boost', { boost_id: id, status: action === 'review-market-boost' ? 'active' : 'rejected', review_note: note })];
                    case 32:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 33:
                        if (!(action === 'resolve-market-report' || action === 'dismiss-market-report')) return [3 /*break*/, 35];
                        note = prompt('Optional moderation note:') || '';
                        return [4 /*yield*/, call('review_market_report', { report_id: id, status: action === 'resolve-market-report' ? 'resolved' : 'dismissed', resolution_note: note })];
                    case 34:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 35:
                        if (!(action === 'edit-room')) return [3 /*break*/, 39];
                        name = prompt('New room name');
                        if (!name) return [3 /*break*/, 37];
                        return [4 /*yield*/, call('update_room', { room_id: id, name: name })];
                    case 36:
                        _c.sent();
                        return [3 /*break*/, 38];
                    case 37: return [2 /*return*/];
                    case 38: return [3 /*break*/, 50];
                    case 39:
                        if (!(action === 'inspect-report')) return [3 /*break*/, 41];
                        return [4 /*yield*/, call('inspect_report', { report_id: id })];
                    case 40:
                        r = _c.sent();
                        target = r.target || {};
                        c = target.content || {};
                        alert("REPORT REVIEW\nReason: ".concat(((_a = r.report) === null || _a === void 0 ? void 0 : _a.reason) || '', "\nTarget: ").concat(target.target_type || '', "\nVisibility: ").concat(c.visibility || 'Not applicable', "\nStatus: ").concat(c.status || 'Not available', "\n\nReported content / details:\n").concat(c.body || c.description || c.name || c.title || c.notice || 'No content is available.'));
                        return [3 /*break*/, 50];
                    case 41:
                        if (!(action === 'resolve-report' || action === 'dismiss-report')) return [3 /*break*/, 43];
                        return [4 /*yield*/, call('resolve_report', { report_id: id, status: action === 'resolve-report' ? 'resolved' : 'dismissed' })];
                    case 42:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 43:
                        if (!(action === 'approve-verification' || action === 'reject-verification')) return [3 /*break*/, 45];
                        return [4 /*yield*/, call('update_verification', { verification_id: id, status: action === 'approve-verification' ? 'approved' : 'rejected' })];
                    case 44:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 45:
                        if (!(action === 'reject-appeal' || action === 'approve-appeal' || action === 'reactivate-appeal')) return [3 /*break*/, 47];
                        review_note = prompt('Optional note for the appeal record (do not include sensitive ID numbers):') || '';
                        if (action === 'reject-appeal' && !confirm('Reject this appeal and keep the account restricted?'))
                            return [2 /*return*/];
                        if (action === 'approve-appeal' && !confirm('Approve this appeal? The account remains restricted until you complete reactivation.'))
                            return [2 /*return*/];
                        if (action === 'reactivate-appeal' && !confirm('Reactivate this approved Frnxup member account now?'))
                            return [2 /*return*/];
                        status = action === 'reject-appeal' ? 'rejected' : action === 'approve-appeal' ? 'approved' : 'reactivated';
                        return [4 /*yield*/, call('update_appeal', { appeal_id: id, status: status, review_note: review_note })];
                    case 46:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 47:
                        if (!(action === 'remove-admin')) return [3 /*break*/, 49];
                        if (!confirm('Remove this staff member’s administrator/moderator access? They will return to a normal Frnxup member account.'))
                            return [2 /*return*/];
                        return [4 /*yield*/, call('remove_admin', { user_id: id })];
                    case 48:
                        _c.sent();
                        return [3 /*break*/, 50];
                    case 49: throw new Error('This action is not available in the current administrator page.');
                    case 50:
                        clearAdminError();
                        toast('Action completed successfully.');
                        return [4 /*yield*/, loadSection(((_b = $('#admin-search')) === null || _b === void 0 ? void 0 : _b.value) || '')];
                    case 51:
                        _c.sent();
                        return [3 /*break*/, 54];
                    case 52:
                        e_4 = _c.sent();
                        showAdminError(e_4, action.replaceAll('-', ' '));
                        return [3 /*break*/, 54];
                    case 53:
                        if (button) {
                            button.disabled = false;
                            button.textContent = button.dataset.oldText || button.textContent;
                            delete button.dataset.oldText;
                        }
                        return [7 /*endfinally*/];
                    case 54: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var sideFoot, b, e_5, e_6, e_7, e_8, e_9, e_10, warning;
        var _a, _b, _c, _d, _e, _f;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    _g.trys.push([0, 27, , 28]);
                    installAdminNav();
                    return [4 /*yield*/, ensureAdmin()];
                case 1:
                    _g.sent();
                    installAdminNav();
                    sideFoot = document.querySelector('.side-foot');
                    if (sideFoot && !document.getElementById('admin-signout')) {
                        b = document.createElement('button');
                        b.id = 'admin-signout';
                        b.type = 'button';
                        b.textContent = 'Sign out';
                        b.className = 'admin-signout';
                        b.onclick = function () { return __awaiter(void 0, void 0, void 0, function () { var _1, _2; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 2, , 3]);
                                    return [4 /*yield*/, FX.trackActivity('sign_out', 'auth', location.pathname, { area: 'admin' })];
                                case 1:
                                    _a.sent();
                                    return [3 /*break*/, 3];
                                case 2:
                                    _1 = _a.sent();
                                    return [3 /*break*/, 3];
                                case 3:
                                    _a.trys.push([3, 5, , 6]);
                                    return [4 /*yield*/, FX.admin('staff_logout')];
                                case 4:
                                    _a.sent();
                                    return [3 /*break*/, 6];
                                case 5:
                                    _2 = _a.sent();
                                    return [3 /*break*/, 6];
                                case 6:
                                    try {
                                        sessionStorage.removeItem('frnxup_admin_staff_session');
                                    }
                                    catch (_) { }
                                    return [4 /*yield*/, FX.client.auth.signOut()];
                                case 7:
                                    _a.sent();
                                    location.replace('/Admin/login.html');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        sideFoot.appendChild(b);
                    }
                    // Install page controls before loading data so a failed table query never disables navigation.
                    (_a = $('#admin-refresh')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { var _a, _b, _c, _d; if (view === 'overview')
                        overview().catch(function (e) { return showPageError(e, 'Dashboard'); });
                    else if (view === 'control-room')
                        location.reload();
                    else if (view === 'edu-afrika')
                        (_a = window.refreshEduAfrikaAdmin) === null || _a === void 0 ? void 0 : _a.call(window).catch(function (e) { return showPageError(e, 'EDU-AFRIKA data'); });
                    else if (view === 'ads')
                        (_b = window.refreshFrnxupAdsAdmin) === null || _b === void 0 ? void 0 : _b.call(window).catch(function (e) { return showPageError(e, 'Frnxup Ads data'); });
                    else if (view === 'monetization')
                        (_c = window.refreshFrnxupMonetizationAdmin) === null || _c === void 0 ? void 0 : _c.call(window).catch(function (e) { return showPageError(e, 'Creator Monetization data'); });
                    else
                        loadSection(((_d = $('#admin-search')) === null || _d === void 0 ? void 0 : _d.value) || '').catch(function (e) { return showPageError(e, 'Page data'); }); });
                    (_b = $('#admin-search-btn')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { return loadSection($('#admin-search').value).catch(function (e) { return showPageError(e, 'Search'); }); });
                    (_c = $('#admin-table')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function (e) { var b = e.target.closest('[data-action]'); if (b)
                        handleAction(b.dataset.action, b.dataset.id, b.dataset.next, b); });
                    document.querySelectorAll('[data-content-tab]').forEach(function (b) { return b.addEventListener('click', function () { var _a; document.body.dataset.contentTab = b.dataset.contentTab; document.querySelectorAll('[data-content-tab]').forEach(function (x) { return x.classList.toggle('active', x === b); }); loadSection(((_a = $('#admin-search')) === null || _a === void 0 ? void 0 : _a.value) || '').catch(function (e) { return showPageError(e, 'Content data'); }); }); });
                    document.querySelectorAll('[data-market-tab]').forEach(function (b) { return b.addEventListener('click', function () { var _a; document.body.dataset.marketTab = b.dataset.marketTab; document.querySelectorAll('[data-market-tab]').forEach(function (x) { return x.classList.toggle('active', x === b); }); loadSection(((_a = $('#admin-search')) === null || _a === void 0 ? void 0 : _a.value) || '').catch(function (e) { return showPageError(e, 'Marketplace data'); }); }); });
                    if (!(view === 'overview')) return [3 /*break*/, 6];
                    _g.label = 2;
                case 2:
                    _g.trys.push([2, 4, , 5]);
                    return [4 /*yield*/, overview()];
                case 3:
                    _g.sent();
                    return [3 /*break*/, 5];
                case 4:
                    e_5 = _g.sent();
                    showPageError(e_5, 'Dashboard data');
                    return [3 /*break*/, 5];
                case 5: return [3 /*break*/, 26];
                case 6:
                    if (!(view === 'control-room')) return [3 /*break*/, 7];
                    return [3 /*break*/, 26];
                case 7:
                    if (!(view === 'edu-afrika')) return [3 /*break*/, 12];
                    _g.label = 8;
                case 8:
                    _g.trys.push([8, 10, , 11]);
                    return [4 /*yield*/, ((_d = window.initEduAfrikaAdmin) === null || _d === void 0 ? void 0 : _d.call(window))];
                case 9:
                    _g.sent();
                    return [3 /*break*/, 11];
                case 10:
                    e_6 = _g.sent();
                    showPageError(e_6, 'EDU-AFRIKA setup');
                    return [3 /*break*/, 11];
                case 11: return [3 /*break*/, 26];
                case 12:
                    if (!(view === 'ads')) return [3 /*break*/, 17];
                    _g.label = 13;
                case 13:
                    _g.trys.push([13, 15, , 16]);
                    return [4 /*yield*/, ((_e = window.initFrnxupAdsAdmin) === null || _e === void 0 ? void 0 : _e.call(window))];
                case 14:
                    _g.sent();
                    return [3 /*break*/, 16];
                case 15:
                    e_7 = _g.sent();
                    showPageError(e_7, 'Frnxup Ads setup');
                    return [3 /*break*/, 16];
                case 16: return [3 /*break*/, 26];
                case 17:
                    if (!(view === 'monetization')) return [3 /*break*/, 22];
                    _g.label = 18;
                case 18:
                    _g.trys.push([18, 20, , 21]);
                    return [4 /*yield*/, ((_f = window.initFrnxupMonetizationAdmin) === null || _f === void 0 ? void 0 : _f.call(window))];
                case 19:
                    _g.sent();
                    return [3 /*break*/, 21];
                case 20:
                    e_8 = _g.sent();
                    showPageError(e_8, 'Creator Monetization setup');
                    return [3 /*break*/, 21];
                case 21: return [3 /*break*/, 26];
                case 22:
                    if (!(view === 'monetization-integrity')) return [3 /*break*/, 23];
                    return [3 /*break*/, 26];
                case 23:
                    _g.trys.push([23, 25, , 26]);
                    return [4 /*yield*/, loadSection()];
                case 24:
                    _g.sent();
                    return [3 /*break*/, 26];
                case 25:
                    e_9 = _g.sent();
                    showPageError(e_9, 'Page data');
                    return [3 /*break*/, 26];
                case 26: return [3 /*break*/, 28];
                case 27:
                    e_10 = _g.sent();
                    warning = $('#admin-warning');
                    if (warning) {
                        warning.textContent = e_10.message;
                        warning.classList.add('admin-warning-error');
                    }
                    showAdminError(e_10, 'Administrator access');
                    return [3 /*break*/, 28];
                case 28: return [2 /*return*/];
            }
        });
    }); });
})();
