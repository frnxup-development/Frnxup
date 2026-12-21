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
(function () {
    var _a, _b, _c;
    var shell = document.querySelector('[data-frnxup-shell]');
    // Load the saved-language layer on every page using the shared layout so a
    // preference selected in the home footer continues across Frnxup navigation.
    var layoutScriptUrl = ((_a = document.currentScript) === null || _a === void 0 ? void 0 : _a.src) || new URL('js/layout.js', location.origin).href;
    var appRootUrl = new URL('../', layoutScriptUrl);
    if (!document.querySelector('script[data-frnxup-language-layer]')) {
        var languageScript = document.createElement('script');
        languageScript.src = new URL('language.js?v=20261204-language-60-v1', layoutScriptUrl).href;
        languageScript.async = false;
        languageScript.dataset.frnxupLanguageLayer = '';
        document.head.appendChild(languageScript);
    }
    if (!document.getElementById('fx-frnxup-preferences-css')) {
        var prefCss = document.createElement('link');
        prefCss.id = 'fx-frnxup-preferences-css';
        prefCss.rel = 'stylesheet';
        prefCss.href = new URL('Css/frnxup-preferences.css?v=20261209-page-identity-creators-v2', appRootUrl).href;
        document.head.appendChild(prefCss);
    }
    if (!document.getElementById('fx-second-header-layout-css')) {
        var headerCss = document.createElement('link');
        headerCss.id = 'fx-second-header-layout-css';
        headerCss.rel = 'stylesheet';
        headerCss.href = new URL('Css/second-header-layout.css?v=20261216-notification-bell-shake-v1', appRootUrl).href;
        document.head.appendChild(headerCss);
    }
    var loadSharedScript = function (marker, file) {
        if (document.querySelector("script[data-".concat(marker, "]")) || __spreadArray([], __read(document.scripts), false).some(function (el) { return el.src.includes(file); }))
            return;
        var node = document.createElement('script');
        node.src = new URL("js/".concat(file, "?v=20261209-page-identity-creators-v2"), appRootUrl).href;
        node.async = false;
        node.dataset[marker.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = '';
        document.body.appendChild(node);
    };
    loadSharedScript('frnxupPreferencesLayer', 'frnxup-preferences.js');
    loadSharedScript('frnxupCelebrationsLayer', 'frnxup-global-celebrations.js');
    if (!shell)
        return;
    // Resolve shared navigation routes from this app's own folder. This keeps
    // links correct when Frnxup is deployed below a domain subpath.
    var scriptUrl = document.currentScript && document.currentScript.src;
    var appRoot = scriptUrl
        ? new URL('../', scriptUrl)
        : new URL('/', location.origin);
    var appHref = function (path) { return new URL(String(path || '').replace(/^\/+/, ''), appRoot).href; };
    var routePath = function (path) { return new URL(String(path || '').replace(/^\/+/, ''), appRoot).pathname; };
    var isDashboard = document.body.classList.contains('user-dashboard');
    // Load the one drawer stylesheet centrally so every page using this layout
    // receives the same navigation without adding a second page-specific menu.
    if (!document.getElementById('fx-unified-sidebar-css')) {
        var styleLink = document.createElement('link');
        styleLink.id = 'fx-unified-sidebar-css';
        styleLink.rel = 'stylesheet';
        styleLink.href = "".concat(appHref('/Css/unified-sidebar.css'), "?v=20261209-lavender-menu-trigger-v1");
        document.head.appendChild(styleLink);
    }
    var icons = {
        home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
        friends: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.6V20"/>',
        messages: '<path d="M12 3.2c-5 0-9 3.5-9 8.2 0 2.6 1.3 4.9 3.5 6.4V21l3.2-1.7c.7.2 1.5.3 2.3.3 5 0 9-3.5 9-8.2s-4-8.2-9-8.2Z"/><path d="m7.3 13.6 3.4-3.6 2.4 2.2 3.6-2.3-3.4 3.6-2.4-2.2-3.6 2.3Z"/>',
        rooms: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M8 13h5M8 17h3"/>',
        notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
        reel: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3zM7 5l3-3M14 5l3-3M7 19l3 3M14 19l3 3"/>',
        market: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 12h.01M15 12h.01"/>',
        analytics: '<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M17 6h3v3"/>',
        ads: '<path d="M3 11v2a2 2 0 0 0 2 2h2l3 5h2l-2-5h2l8 3V6l-8 3H5a2 2 0 0 0-2 2Z"/><path d="M19 10a3 3 0 0 1 0 4"/>',
        profile: '<circle cx="12" cy="8" r="3.5"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        edit: '<path d="m15 5 4 4M4 20l4.2-.9L19 8.3a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z"/>',
        pages: '<path d="M4 10h16v10H4z"/><path d="m3 10 1.5-6h15L21 10"/><path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M9 20v-5h6v5"/>',
        memory: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 3.1-.2-.1a1.7 1.7 0 0 0-1.8.2l-.2.1h-3.6l-.1-.2a1.7 1.7 0 0 0-1.5-1l-.2-.1-1.8-3.1.1-.2a1.7 1.7 0 0 0 .1-1.8l-.1-.2v-3.6l.2-.1a1.7 1.7 0 0 0 1-1.5l.1-.2 3.1-1.8.2.1a1.7 1.7 0 0 0 1.8.1l.2-.1h3.6l.1.2a1.7 1.7 0 0 0 1.5 1l.2.1 1.8 3.1-.1.2a1.7 1.7 0 0 0-.1 1.8l.1.2z"/>',
        birthday: '<path d="M4 11h16v9H4zM3 20h18M8 11V8a2 2 0 0 1 4 0v3M14 11V8a2 2 0 0 1 4 0v3"/><path d="M12 4c-1.5-1.8 1.6-2.5 0-4"/>',
        celebrations: '<path d="M12 3v3M12 18v3M4.5 4.5l2.1 2.1m10.8 10.8 2.1 2.1M3 12h3m12 0h3M4.5 19.5l2.1-2.1M17.4 6.6l2.1-2.1"/><path d="M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/>',
        friendsHeart: '<path d="M12 20s-7-4.3-7-9.1A4 4 0 0 1 12 8a4 4 0 0 1 7 2.9C19 15.7 12 20 12 20Z"/><path d="M4 4h4M6 2v4M18 3h3M19.5 1.5v3"/>',
        education: '<path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 11v5c3.2 2.5 6.8 2.5 10 0v-5M21 9v6"/>',
        privacy: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
        help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1.2 1.1-1.9 1.4-1.9 3M12 17h.01"/>',
        theme: '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/>',
        logout: '<path d="M10 17l5-5-5-5M15 12H3M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
        login: '<path d="M14 17l5-5-5-5M19 12H7M12 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6"/>',
        close: '<path d="m6 6 12 12M18 6 6 18"/>'
    };
    var icon = function (name) { return "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\">".concat(icons[name] || '', "</svg>"); };
    // The home feed uses the compact six-destination shortcut row. The dashboard
    // has its own search/action bar, so its legacy header is not injected (this
    // also prevents duplicate hamburger IDs and duplicate menu buttons).
    var creatorHeaderMode = document.body.dataset.fxCreatorsFeed === '1' || document.body.dataset.fxCreatorAnalytics === '1';
    var homeDestination = creatorHeaderMode ? '/Pages/creators-feed.html' : '/index.html';
    var headerLinks = [
        ['Home', homeDestination, 'home'],
        ['Friends', '/Friends/index.html', 'friends'],
        ['Messages', '/Messages/index.html', 'messages'],
        ['Reels', '/Reels/index.html', 'reel'],
        ['Notifications', '/Notifications/index.html', 'notifications'],
        creatorHeaderMode ? ['Frnxup Creators Analytics', '/Pages/creators-analytics.html', 'analytics'] : ['Frnxup Market', '/Market/index.html', 'market']
    ];
    var current = location.pathname;
    var activeFor = function (key) {
        if (key === 'home')
            return creatorHeaderMode ? current === routePath('/Pages/creators-feed.html') : (current === appRoot.pathname || current === routePath('/index.html'));
        if (key === 'friends')
            return current.startsWith(routePath('/Friends/'));
        if (key === 'messages')
            return current.startsWith(routePath('/Messages/'));
        if (key === 'rooms')
            return current.startsWith(routePath('/Rooms/'));
        if (key === 'notifications')
            return current.startsWith(routePath('/Notifications/'));
        if (key === 'reel')
            return current.startsWith(routePath('/Reels/'));
        if (key === 'pages')
            return current.startsWith(routePath('/Pages/'));
        if (key === 'market')
            return current.startsWith(routePath('/Market/'));
        if (key === 'analytics')
            return current.startsWith(routePath('/Pages/creators-analytics.html'));
        if (key === 'ads')
            return current.startsWith(routePath('/Ads/'));
        return false;
    };
    if (isDashboard) {
        shell.replaceChildren();
    }
    else {
        shell.innerHTML = "\n      <header class=\"brand-header\">\n        <a class=\"brand\" href=\"".concat(appHref(homeDestination), "\"><img src=\"").concat(appHref('/Asset/frnxup-mark.svg'), "\" alt=\"\"><span>Frnxup</span></a>\n        <button class=\"menu-button fx-menu-trigger\" id=\"fx-global-menu-trigger\" data-fx-sidebar-trigger type=\"button\" aria-label=\"Open navigation\" aria-controls=\"fx-unified-sidebar\" aria-expanded=\"false\"><span aria-hidden=\"true\">\u2630</span></button>\n      </header>\n      <header class=\"action-header\">\n        <nav class=\"action-nav\" aria-label=\"Main shortcuts\">\n          ").concat(headerLinks.map(function (_a) {
            var _b = __read(_a, 3), label = _b[0], url = _b[1], key = _b[2];
            return "<a class=\"action-link ".concat(activeFor(key) ? 'selected' : '', "\" href=\"").concat(appHref(url), "\" title=\"").concat(label, "\" aria-label=\"").concat(label, "\" ").concat(activeFor(key) ? 'aria-current="page"' : '', ">").concat(icon(key)).concat(key === 'friends' ? '<span class="fx-nav-badge" id="fx-nav-friends-badge" hidden></span>' : key === 'messages' ? '<span class="fx-nav-badge" id="fx-nav-messages-badge" hidden></span>' : key === 'notifications' ? '<span class="fx-nav-badge" id="fx-nav-notifications-badge" hidden></span>' : '', "</a>");
        }).join(''), "\n        </nav>\n      </header>");
    }
    var sidebar = document.createElement('aside');
    sidebar.id = 'fx-unified-sidebar';
    sidebar.className = 'fx-unified-sidebar';
    sidebar.setAttribute('aria-label', 'Frnxup navigation');
    sidebar.setAttribute('aria-hidden', 'true');
    sidebar.inert = true;
    sidebar.innerHTML = "\n    <div class=\"fx-sidebar-head\">\n      <a class=\"fx-sidebar-brand\" href=\"".concat(appHref(homeDestination), "\"><img src=\"").concat(appHref('/Asset/frnxup-mark.svg'), "\" alt=\"\"><span>Frnxup</span></a>\n      <button class=\"fx-sidebar-close\" type=\"button\" aria-label=\"Close navigation\">\u00D7</button>\n    </div>\n    <a class=\"fx-sidebar-account\" id=\"fx-sidebar-account\" href=\"").concat(appHref('/Dashboard/profile.html'), "\" hidden>\n      <span class=\"fx-sidebar-avatar\" id=\"fx-sidebar-avatar\">F</span>\n      <span class=\"fx-sidebar-account-copy\"><b id=\"fx-sidebar-name\">Frnxup member</b><small id=\"fx-sidebar-handle\">View your profile</small></span>\n      ").concat(icon('profile'), "\n    </a>\n    <nav class=\"fx-sidebar-scroll\" aria-label=\"Sidebar links\">\n      <div class=\"fx-sidebar-group\">\n        <span class=\"fx-sidebar-label\">Main menu</span>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"home\" href=\"").concat(appHref(homeDestination), "\">").concat(icon('home'), "<span>Home</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"friends\" href=\"").concat(appHref('/Friends/index.html'), "\">").concat(icon('friends'), "<span>Friends</span><span class=\"fx-sidebar-badge\" id=\"fx-sidebar-friends-badge\" hidden></span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"messages\" href=\"").concat(appHref('/Messages/index.html'), "\">").concat(icon('messages'), "<span>Messages</span><span class=\"fx-sidebar-badge\" id=\"fx-sidebar-messages-badge\" hidden></span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"rooms\" href=\"").concat(appHref('/Rooms/index.html'), "\">").concat(icon('rooms'), "<span>Rooms</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"notifications\" href=\"").concat(appHref('/Notifications/index.html'), "\">").concat(icon('notifications'), "<span>Notifications</span><span class=\"fx-sidebar-badge\" id=\"fx-sidebar-notifications-badge\" hidden></span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"reels\" href=\"").concat(appHref('/Reels/index.html'), "\">").concat(icon('reel'), "<span>Reels</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"market\" href=\"").concat(appHref('/Market/index.html'), "\">").concat(icon('market'), "<span>Frnxup Market</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"ads\" href=\"").concat(appHref('/Ads/index.html'), "\">").concat(icon('ads'), "<span>Advertise on Frnxup</span></a>\n      </div>\n      <div class=\"fx-sidebar-group\">\n        <span class=\"fx-sidebar-label\">Your Frnxup</span>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"dashboard\" href=\"").concat(appHref('/Dashboard/index.html'), "\">").concat(icon('profile'), "<span>Dashboard</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"profile\" href=\"").concat(appHref('/Dashboard/profile.html'), "\">").concat(icon('profile'), "<span>Your profile</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"profile-settings\" href=\"").concat(appHref('/Dashboard/profile-settings.html'), "\">").concat(icon('edit'), "<span>Edit profile</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"account-management\" href=\"").concat(appHref('/Account/account-management.html'), "\">").concat(icon('profile'), "<span>Account management</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"memories\" href=\"").concat(appHref('/Dashboard/memories.html'), "\">").concat(icon('memory'), "<span>Your memories</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"page-settings\" href=\"").concat(appHref('/Dashboard/page-settings.html'), "\">").concat(icon('settings'), "<span>Page Settings</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"notification-settings\" href=\"").concat(appHref('/Dashboard/notification-settings.html'), "\">").concat(icon('settings'), "<span>Notification settings</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"birthdays\" href=\"").concat(appHref('/Dashboard/frnxup-birthday-page.html'), "\">").concat(icon('birthday'), "<span>Birthdays</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"celebrations\" href=\"").concat(appHref('/Dashboard/celebrations.html'), "\">").concat(icon('celebrations'), "<span>Celebration</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"close-friends\" href=\"").concat(appHref('/Dashboard/close-friends.html'), "\">").concat(icon('friendsHeart'), "<span>Close Friends</span></a>\n      </div>\n      <div class=\"fx-sidebar-group\">\n        <span class=\"fx-sidebar-label\">Learning &amp; support</span>\n        <a class=\"fx-sidebar-link fx-sidebar-edu\" data-sidebar-route=\"education\" href=\"").concat(appHref('/Edu-Afrika/index.html'), "\">").concat(icon('education'), "<span>EDU-AFRIKA</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"privacy\" href=\"").concat(appHref('/Dashboard/privacy.html'), "\">").concat(icon('privacy'), "<span>Privacy &amp; security</span></a>\n        <a class=\"fx-sidebar-link\" data-sidebar-route=\"help\" href=\"").concat(appHref('/help.html'), "\">").concat(icon('help'), "<span>Help &amp; support</span></a>\n      </div>\n    </nav>\n    <div class=\"fx-sidebar-footer\">\n      <button class=\"fx-sidebar-theme\" type=\"button\" data-theme-toggle aria-pressed=\"false\">").concat(icon('theme'), "<span>Switch appearance</span></button>\n      <a class=\"fx-sidebar-link fx-sidebar-auth\" id=\"fx-sidebar-login\" href=\"").concat(appHref('/Auth/index.html'), "\">").concat(icon('login'), "<span>Log in / Sign up</span></a>\n      <button class=\"fx-sidebar-logout\" id=\"fx-sidebar-logout\" type=\"button\" hidden>").concat(icon('logout'), "<span>Sign out</span></button>\n    </div>");
    var backdrop = document.createElement('div');
    backdrop.className = 'fx-sidebar-backdrop';
    backdrop.id = 'fx-sidebar-backdrop';
    backdrop.hidden = true;
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.append(backdrop, sidebar);
    // Set the active state for links in the shared sidebar.
    var sidebarRoutes = {
        home: function () { return current === appRoot.pathname || current === routePath('/index.html'); },
        friends: function () { return current.startsWith(routePath('/Friends/')); },
        messages: function () { return current.startsWith(routePath('/Messages/')); },
        rooms: function () { return current.startsWith(routePath('/Rooms/')); },
        notifications: function () { return current.startsWith(routePath('/Notifications/')); },
        reels: function () { return current.startsWith(routePath('/Reels/')); },
        market: function () { return current.startsWith(routePath('/Market/')); },
        dashboard: function () { return current === routePath('/Dashboard/index.html'); },
        profile: function () { return current === routePath('/Dashboard/profile.html'); },
        'profile-settings': function () { return current === routePath('/Dashboard/profile-settings.html'); },
        'account-management': function () { return current === routePath('/Account/account-management.html'); },
        pages: function () { return current.startsWith(routePath('/Pages/')); },
        memories: function () { return current === routePath('/Dashboard/memories.html'); },
        'page-settings': function () { return current === routePath('/Dashboard/page-settings.html'); },
        'notification-settings': function () { return current === routePath('/Dashboard/notification-settings.html'); },
        birthdays: function () { return current === routePath('/Dashboard/frnxup-birthday-page.html'); },
        celebrations: function () { return current === routePath('/Dashboard/celebrations.html'); },
        'close-friends': function () { return current === routePath('/Dashboard/close-friends.html'); },
        education: function () { return current.startsWith(routePath('/Edu-Afrika/')); },
        privacy: function () { return current === routePath('/Dashboard/privacy.html') || current === routePath('/Dashboard/security.html'); },
        help: function () { return current === routePath('/help.html'); }
    };
    sidebar.querySelectorAll('[data-sidebar-route]').forEach(function (link) {
        var _a;
        var route = link.dataset.sidebarRoute;
        if ((_a = sidebarRoutes[route]) === null || _a === void 0 ? void 0 : _a.call(sidebarRoutes)) {
            link.classList.add('is-active');
            link.setAttribute('aria-current', 'page');
        }
    });
    var triggers = __spreadArray([], __read(document.querySelectorAll('[data-fx-sidebar-trigger]')), false);
    // The member dashboard owns its search bar and visible hamburger. Attach it
    // to this same drawer; do not add another header/menu button to that page.
    if (isDashboard) {
        var dashboardTrigger = document.querySelector('.user-dashboard .fx-topbar .fx-menu-trigger');
        if (dashboardTrigger && !triggers.includes(dashboardTrigger)) {
            dashboardTrigger.setAttribute('data-fx-sidebar-trigger', '');
            dashboardTrigger.setAttribute('aria-controls', 'fx-unified-sidebar');
            dashboardTrigger.setAttribute('aria-expanded', 'false');
            triggers.push(dashboardTrigger);
        }
    }
    var isOpen = false;
    var ownsHistoryEntry = false;
    var pendingNavigation = null;
    var lastTrigger = null;
    function setTriggersExpanded(expanded) {
        triggers.forEach(function (trigger) {
            trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            trigger.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
        });
    }
    function openSidebar(trigger) {
        var _a;
        if (isOpen)
            return;
        isOpen = true;
        lastTrigger = trigger || lastTrigger;
        sidebar.classList.add('is-open');
        sidebar.setAttribute('aria-hidden', 'false');
        sidebar.inert = false;
        backdrop.hidden = false;
        backdrop.setAttribute('aria-hidden', 'false');
        backdrop.classList.add('is-open');
        document.body.classList.add('fx-sidebar-open');
        setTriggersExpanded(true);
        try {
            window.history.pushState(__assign(__assign({}, (window.history.state || {})), { fxSidebarOpen: true }), '', window.location.href);
            ownsHistoryEntry = true;
        }
        catch (_) {
            ownsHistoryEntry = false;
        }
        (_a = sidebar.querySelector('.fx-sidebar-close')) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true });
    }
    function closeSidebar(fromHistory, restoreFocus) {
        if (fromHistory === void 0) { fromHistory = false; }
        if (restoreFocus === void 0) { restoreFocus = true; }
        if (!isOpen)
            return;
        isOpen = false;
        sidebar.classList.remove('is-open');
        sidebar.setAttribute('aria-hidden', 'true');
        sidebar.inert = true;
        backdrop.classList.remove('is-open');
        backdrop.setAttribute('aria-hidden', 'true');
        backdrop.hidden = true;
        document.body.classList.remove('fx-sidebar-open');
        setTriggersExpanded(false);
        var removeHistoryEntry = ownsHistoryEntry && !fromHistory;
        ownsHistoryEntry = false;
        if (removeHistoryEntry) {
            try {
                window.history.back();
            }
            catch (_) { }
        }
        if (restoreFocus && (lastTrigger === null || lastTrigger === void 0 ? void 0 : lastTrigger.isConnected))
            lastTrigger.focus({ preventScroll: true });
    }
    triggers.forEach(function (trigger) { return trigger.addEventListener('click', function (event) {
        event.preventDefault();
        if (isOpen)
            closeSidebar();
        else
            openSidebar(trigger);
    }); });
    (_b = sidebar.querySelector('.fx-sidebar-close')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { return closeSidebar(); });
    backdrop.addEventListener('click', function () { return closeSidebar(); });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && isOpen) {
            event.preventDefault();
            closeSidebar();
        }
    });
    window.addEventListener('popstate', function () {
        if (pendingNavigation) {
            var destination = pendingNavigation;
            pendingNavigation = null;
            window.location.assign(destination);
            return;
        }
        if (isOpen)
            closeSidebar(true);
    });
    // Remove the temporary drawer history entry before following a link, so
    // the phone's Back button does not land on a stale duplicate page state.
    sidebar.addEventListener('click', function (event) {
        var link = event.target.closest('a[href]');
        if (!link)
            return;
        var modified = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank';
        if (modified)
            return;
        if (ownsHistoryEntry) {
            event.preventDefault();
            pendingNavigation = link.href;
            closeSidebar(true, false);
            ownsHistoryEntry = false;
            try {
                window.history.back();
            }
            catch (_) {
                window.location.assign(link.href);
            }
            window.setTimeout(function () {
                if (pendingNavigation) {
                    var destination = pendingNavigation;
                    pendingNavigation = null;
                    window.location.assign(destination);
                }
            }, 180);
        }
        else {
            closeSidebar(true, false);
        }
    });
    function setBadge(elementId, count, description) {
        var _a;
        var node = document.getElementById(elementId);
        if (!node)
            return;
        var value = Number(count || 0);
        node.textContent = value > 99 ? '99+' : String(value);
        node.hidden = value < 1;
        node.setAttribute('aria-label', value ? "".concat(value, " unread ").concat(description) : "No unread ".concat(description));
        if (elementId === 'fx-nav-notifications-badge') {
            var link = ((_a = node.closest) === null || _a === void 0 ? void 0 : _a.call(node, '.action-link')) || node.parentElement;
            var bell = link === null || link === void 0 ? void 0 : link.querySelector('svg');
            bell === null || bell === void 0 ? void 0 : bell.classList.toggle('fx-notification-bell-shake', value > 0);
            if (link)
                link.setAttribute('aria-label', value ? "Notifications, ".concat(value, " unread") : 'Notifications');
        }
    }
    function setTopCount(elementId, count) {
        var node = document.getElementById(elementId);
        if (!node)
            return;
        var value = Number(count || 0);
        node.textContent = value > 99 ? '99+' : String(value);
    }
    function refreshSidebarIdentity() {
        return __awaiter(this, void 0, void 0, function () {
            var profile, account, nameNode, handleNode, avatarNode_1, name, initial_1, avatarUrl, image, _1, _2;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client) || !((_b = window.FX) === null || _b === void 0 ? void 0 : _b.user))
                            return [2 /*return*/];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 7, , 8]);
                        return [4 /*yield*/, ((_c = FX.loadProfile) === null || _c === void 0 ? void 0 : _c.call(FX))];
                    case 2:
                        profile = (_d.sent()) || FX.profile || {};
                        account = document.getElementById('fx-sidebar-account');
                        nameNode = document.getElementById('fx-sidebar-name');
                        handleNode = document.getElementById('fx-sidebar-handle');
                        avatarNode_1 = document.getElementById('fx-sidebar-avatar');
                        name = profile.display_name || profile.username || FX.user.email || 'Frnxup member';
                        if (nameNode)
                            nameNode.textContent = name;
                        if (handleNode)
                            handleNode.textContent = profile.username ? "@".concat(profile.username) : 'View your profile';
                        if (!avatarNode_1) return [3 /*break*/, 6];
                        avatarNode_1.replaceChildren();
                        initial_1 = String(name).trim().charAt(0).toUpperCase() || 'F';
                        avatarNode_1.textContent = initial_1;
                        if (!(profile.avatar_path && FX.mediaUrl)) return [3 /*break*/, 6];
                        _d.label = 3;
                    case 3:
                        _d.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, FX.mediaUrl(profile.avatar_path)];
                    case 4:
                        avatarUrl = _d.sent();
                        if (avatarUrl) {
                            image = document.createElement('img');
                            image.src = avatarUrl;
                            image.alt = '';
                            image.onerror = function () { avatarNode_1.replaceChildren(); avatarNode_1.textContent = initial_1; };
                            avatarNode_1.replaceChildren(image);
                        }
                        return [3 /*break*/, 6];
                    case 5:
                        _1 = _d.sent();
                        return [3 /*break*/, 6];
                    case 6:
                        if (account)
                            account.hidden = false;
                        return [3 /*break*/, 8];
                    case 7:
                        _2 = _d.sent();
                        return [3 /*break*/, 8];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function updateSidebarAuthState(isSignedIn) {
        var login = document.getElementById('fx-sidebar-login');
        var logout = document.getElementById('fx-sidebar-logout');
        if (login)
            login.hidden = !!isSignedIn;
        if (logout)
            logout.hidden = !isSignedIn;
    }
    (_c = document.getElementById('fx-sidebar-logout')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var button, _3, error, error_1;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    button = event.currentTarget;
                    if (!((_a = window.FX) === null || _a === void 0 ? void 0 : _a.client))
                        return [2 /*return*/];
                    button.disabled = true;
                    _d.label = 1;
                case 1:
                    _d.trys.push([1, 7, , 8]);
                    _d.label = 2;
                case 2:
                    _d.trys.push([2, 4, , 5]);
                    return [4 /*yield*/, ((_b = FX.trackActivity) === null || _b === void 0 ? void 0 : _b.call(FX, 'sign_out', 'auth', location.pathname))];
                case 3:
                    _d.sent();
                    return [3 /*break*/, 5];
                case 4:
                    _3 = _d.sent();
                    return [3 /*break*/, 5];
                case 5: return [4 /*yield*/, FX.client.auth.signOut()];
                case 6:
                    error = (_d.sent()).error;
                    if (error)
                        throw error;
                    window.location.href = appHref('/index.html');
                    return [3 /*break*/, 8];
                case 7:
                    error_1 = _d.sent();
                    button.disabled = false;
                    (_c = FX.toast) === null || _c === void 0 ? void 0 : _c.call(FX, error_1.message || 'Unable to sign out. Please try again.');
                    return [3 /*break*/, 8];
                case 8: return [2 /*return*/];
            }
        });
    }); });
    var headerBadgeTimer = null;
    var scheduleHeaderBadgeRefresh = function () {
        if (headerBadgeTimer)
            window.clearTimeout(headerBadgeTimer);
        headerBadgeTimer = window.setTimeout(refreshHeaderBadges, 250);
    };
    window.addEventListener('frnxup:notifications-updated', scheduleHeaderBadgeRefresh);
    window.addEventListener('focus', scheduleHeaderBadgeRefresh);
    document.addEventListener('visibilitychange', function () { if (!document.hidden)
        scheduleHeaderBadgeRefresh(); });
    function refreshHeaderBadges() {
        return __awaiter(this, void 0, void 0, function () {
            var _4, uid, _a, friendCount, notificationCount, messageCount;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client)) {
                            updateSidebarAuthState(false);
                            return [2 /*return*/];
                        }
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        _c.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _4 = _c.sent();
                        return [2 /*return*/];
                    case 4:
                        if (!FX.user) {
                            updateSidebarAuthState(false);
                            return [2 /*return*/];
                        }
                        updateSidebarAuthState(true);
                        uid = FX.user.id;
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('friend_requests').select('id', { count: 'exact', head: true }).eq('receiver_id', uid).eq('status', 'pending'),
                                FX.client.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', uid).is('read_at', null),
                                FX.client.from('message_receipts').select('id', { count: 'exact', head: true }).eq('user_id', uid).is('read_at', null)
                            ])];
                    case 5:
                        _a = __read.apply(void 0, [_c.sent(), 3]), friendCount = _a[0], notificationCount = _a[1], messageCount = _a[2];
                        if (!friendCount.error) {
                            setBadge('fx-nav-friends-badge', friendCount.count, 'friend requests');
                            setBadge('fx-sidebar-friends-badge', friendCount.count, 'friend requests');
                        }
                        if (!notificationCount.error) {
                            setBadge('fx-nav-notifications-badge', notificationCount.count, 'notifications');
                            setBadge('fx-sidebar-notifications-badge', notificationCount.count, 'notifications');
                            setTopCount('fx-top-notifications', notificationCount.count);
                        }
                        if (!messageCount.error) {
                            setBadge('fx-nav-messages-badge', messageCount.count, 'messages');
                            setBadge('fx-sidebar-messages-badge', messageCount.count, 'messages');
                            setTopCount('fx-top-messages', messageCount.count);
                        }
                        refreshSidebarIdentity();
                        return [2 /*return*/];
                }
            });
        });
    }
    // Real-time message/login alerts. These use the existing notifications table,
    // so message delivery remains owned by the database trigger and its RLS rules.
    var notificationAlertPrefs = {
        message_sound_enabled: true,
        login_alerts_enabled: true,
        login_sound_enabled: true,
        vibration_enabled: true,
        device_notifications_enabled: true
    };
    var notificationAudioContext = null;
    function unlockNotificationAudio() {
        try {
            var AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass)
                return null;
            if (!notificationAudioContext)
                notificationAudioContext = new AudioContextClass();
            if (notificationAudioContext.state === 'suspended') {
                var resumed = notificationAudioContext.resume();
                if (resumed && typeof resumed.catch === 'function')
                    resumed.catch(function () { });
            }
            return notificationAudioContext;
        }
        catch (_) {
            return null;
        }
    }
    window.addEventListener('pointerdown', unlockNotificationAudio, { passive: true });
    window.addEventListener('keydown', unlockNotificationAudio);
    function playNotificationTone(kind, force) {
        if (!force && !notificationAlertPrefs.message_sound_enabled)
            return false;
        var context = unlockNotificationAudio();
        if (!context)
            return false;
        var scheduleTone = function () {
            if (context.state !== 'running')
                return;
            var notes = kind === 'login' ? [784, 988, 1175] : [660, 880];
            var spacing = kind === 'login' ? 0.13 : 0.12;
            var start = context.currentTime + 0.015;
            notes.forEach(function (frequency, index) {
                var oscillator = context.createOscillator();
                var gain = context.createGain();
                var noteStart = start + index * spacing;
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(frequency, noteStart);
                gain.gain.setValueAtTime(0.0001, noteStart);
                gain.gain.exponentialRampToValueAtTime(0.105, noteStart + 0.018);
                gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.105);
                oscillator.connect(gain);
                gain.connect(context.destination);
                oscillator.start(noteStart);
                oscillator.stop(noteStart + 0.11);
            });
        };
        if (context.state === 'suspended') {
            context.resume().then(scheduleTone).catch(function () { });
            return true;
        }
        if (context.state !== 'running')
            return false;
        scheduleTone();
        return true;
    }
    function vibrateForNotification(kind, force) {
        if (!force && !notificationAlertPrefs.vibration_enabled)
            return false;
        try {
            if (typeof navigator.vibrate !== 'function')
                return false;
            return navigator.vibrate(kind === 'login' ? [120, 55, 120, 55, 190] : [90, 45, 90]);
        }
        catch (_) {
            return false;
        }
    }
    function notificationDestination(row) {
        if (row && row.target_type === 'security')
            return '/Dashboard/account-security.html';
        if (row && row.target_type === 'conversation' && row.target_id) {
            return "/Messages/chat.html?id=".concat(encodeURIComponent(row.target_id));
        }
        return '/Notifications/index.html';
    }
    function browserNotificationCopy(row) {
        var type = String(row && row.type || '').toLowerCase();
        if (type === 'security_new_login') {
            return { title: 'Frnxup login alert', body: 'A successful sign-in to your account was recorded.' };
        }
        if (type === 'message_request') {
            return { title: 'New Frnxup message request', body: 'Someone wants to start a conversation with you.' };
        }
        return { title: 'New message on Frnxup', body: 'You received a new message.' };
    }
    function showBrowserNotification(row, userId) {
        if (!notificationAlertPrefs.device_notifications_enabled)
            return;
        if (typeof window.Notification !== 'function' || window.Notification.permission !== 'granted')
            return;
        var copy = browserNotificationCopy(row);
        try {
            var notice_1 = new window.Notification(copy.title, {
                body: copy.body,
                icon: new URL('/Asset/frnxup-mark.svg', location.origin).href,
                tag: "frnxup-".concat(String(row.id || Date.now())),
                renotify: false
            });
            notice_1.onclick = function () {
                try {
                    notice_1.close();
                }
                catch (_) { }
                try {
                    window.focus();
                }
                catch (_) { }
                location.assign(notificationDestination(row));
            };
        }
        catch (_) { /* Some mobile WebViews do not implement the Notification constructor. */ }
    }
    function handleNotificationInsert(payload, userId) {
        if (!payload || payload.eventType !== 'INSERT' || !payload.new)
            return;
        var row = payload.new;
        if (String(row.user_id || '') !== String(userId || ''))
            return;
        var type = String(row.type || '').toLowerCase();
        var isMessage = type === 'new_message' || type === 'message_request';
        var isLogin = type === 'security_new_login';
        if (!isMessage && !isLogin)
            return;
        if (isLogin && !notificationAlertPrefs.login_alerts_enabled)
            return;
        // Avoid double chimes when multiple Frnxup tabs on the same device are open.
        var seenKey = "frnxup:notification-alert-seen:".concat(userId, ":").concat(row.id);
        try {
            if (localStorage.getItem(seenKey))
                return;
            localStorage.setItem(seenKey, String(Date.now()));
        }
        catch (_) { /* Local storage may be disabled; alerts still work in this tab. */ }
        var activeConversation = isMessage && row.target_type === 'conversation' && row.target_id &&
            /\/Messages\/chat\.html$/i.test(location.pathname) &&
            new URLSearchParams(location.search).get('id') === String(row.target_id);
        var shouldAlert = document.hidden || !activeConversation;
        if (!shouldAlert)
            return;
        var alertKind = isLogin ? 'login' : 'message';
        if (isMessage && notificationAlertPrefs.message_sound_enabled)
            playNotificationTone(alertKind, false);
        if (isLogin && notificationAlertPrefs.login_sound_enabled)
            playNotificationTone(alertKind, true);
        vibrateForNotification(alertKind, false);
        if (document.hidden || !document.hasFocus()) {
            showBrowserNotification(row, userId);
        }
        else {
            var copy = browserNotificationCopy(row);
            if (window.FX && typeof FX.toast === 'function')
                FX.toast(copy.title + ': ' + copy.body);
        }
        scheduleHeaderBadgeRefresh();
    }
    function loadNotificationAlertPreferences(userId) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, _5;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, FX.client.from('frnxup_user_preferences')
                                .select('message_sound_enabled,login_alerts_enabled,login_sound_enabled,vibration_enabled,device_notifications_enabled')
                                .eq('user_id', userId).maybeSingle()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (!error && data)
                            Object.assign(notificationAlertPrefs, data);
                        return [3 /*break*/, 3];
                    case 2:
                        _5 = _b.sent();
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    window.FXAlertTools = {
        playTestSound: function () { return playNotificationTone('message', true); },
        testVibration: function () { return vibrateForNotification('message', true); },
        updatePreferences: function (values) { return Object.assign(notificationAlertPrefs, values || {}); },
        requestDevicePermission: function () { return __awaiter(void 0, void 0, void 0, function () {
            var _6;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (typeof window.Notification !== 'function')
                            return [2 /*return*/, 'unsupported'];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, window.Notification.requestPermission()];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        _6 = _a.sent();
                        return [2 /*return*/, 'denied'];
                    case 4: return [2 /*return*/];
                }
            });
        }); },
        sendTestDeviceNotification: function () {
            if (typeof window.Notification !== 'function')
                return 'unsupported';
            if (window.Notification.permission !== 'granted')
                return window.Notification.permission;
            try {
                var notice = new window.Notification('Frnxup notifications are ready', {
                    body: 'Your device can now show Frnxup notification banners.',
                    icon: new URL('/Asset/frnxup-mark.svg', location.origin).href,
                    tag: 'frnxup-device-notification-test'
                });
                return notice;
            }
            catch (_) {
                return 'unsupported';
            }
        }
    };
    if (!document.getElementById('fx-header-badge-style')) {
        var badgeStyle = document.createElement('style');
        badgeStyle.id = 'fx-header-badge-style';
        badgeStyle.textContent = '.action-link{position:relative}.action-link .fx-nav-badge{display:grid!important;place-items:center;position:absolute;top:5px;right:2px;min-width:18px;height:18px;padding:0 4px;border:2px solid #252426;border-radius:999px;background:#ed334c;color:#fff;font:800 10px/1 Manrope,Arial,sans-serif;box-sizing:border-box;z-index:2}.action-link .fx-nav-badge[hidden]{display:none!important}@media(max-width:700px){.action-link .fx-nav-badge{top:4px;right:0;min-width:17px;height:17px;font-size:9px}}';
        document.head.appendChild(badgeStyle);
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var _7, activeId, activePage, banner, _8;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 10, , 11]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _b.sent();
                    if (!(FX.user && FX.client)) return [3 /*break*/, 7];
                    _b.label = 2;
                case 2:
                    _b.trys.push([2, 4, , 5]);
                    return [4 /*yield*/, FX.client.rpc('frnxup_check_social_reminders')];
                case 3:
                    _b.sent();
                    return [3 /*break*/, 5];
                case 4:
                    _7 = _b.sent();
                    return [3 /*break*/, 5];
                case 5: return [4 /*yield*/, loadNotificationAlertPreferences(FX.user.id)];
                case 6:
                    _b.sent();
                    refreshHeaderBadges();
                    window.setInterval(refreshHeaderBadges, 45000);
                    try {
                        FX.client.channel("fx-header-alerts-".concat(FX.user.id))
                            .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: "user_id=eq.".concat(FX.user.id) }, scheduleHeaderBadgeRefresh)
                            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: "user_id=eq.".concat(FX.user.id) }, function (payload) { return handleNotificationInsert(payload, FX.user.id); })
                            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'friend_requests', filter: "receiver_id=eq.".concat(FX.user.id) }, scheduleHeaderBadgeRefresh)
                            .on('postgres_changes', { event: '*', schema: 'public', table: 'message_receipts', filter: "user_id=eq.".concat(FX.user.id) }, scheduleHeaderBadgeRefresh)
                            .subscribe();
                    }
                    catch (_) { }
                    return [3 /*break*/, 8];
                case 7:
                    updateSidebarAuthState(false);
                    _b.label = 8;
                case 8:
                    activeId = (_a = FX.activePageId) === null || _a === void 0 ? void 0 : _a.call(FX);
                    if (!FX.user || !activeId || !shell || document.body.dataset.fxCreatorsFeed === '1' || document.body.dataset.fxCreatorAnalytics === '1')
                        return [2 /*return*/];
                    return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name').eq('id', activeId).eq('owner_user_id', FX.user.id).eq('status', 'active').maybeSingle()];
                case 9:
                    activePage = (_b.sent()).data;
                    if (!activePage) {
                        FX.setActivePage(null);
                        return [2 /*return*/];
                    }
                    banner = document.createElement('div');
                    banner.className = 'fx-active-page-banner';
                    banner.innerHTML = "<span>Posting as <b>".concat(FX.esc(activePage.name), "</b></span><a href=\"").concat(appHref('/Pages/dashboard.html'), "?id=").concat(encodeURIComponent(activePage.id), "\">Open Page</a><button type=\"button\">Switch to personal account</button>");
                    banner.querySelector('button').addEventListener('click', function () { FX.setActivePage(null); location.reload(); });
                    shell.insertAdjacentElement('afterend', banner);
                    return [3 /*break*/, 11];
                case 10:
                    _8 = _b.sent();
                    return [3 /*break*/, 11];
                case 11: return [2 /*return*/];
            }
        });
    }); });
})();
