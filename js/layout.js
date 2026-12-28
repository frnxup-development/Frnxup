(() => {
  const shell = document.querySelector('[data-frnxup-shell]');

  // Load the saved-language layer on every page using the shared layout so a
  // preference selected in the home footer continues across Frnxup navigation.
  const layoutScriptUrl = document.currentScript?.src || new URL('js/layout.js', location.origin).href;
  const appRootUrl = new URL('../', layoutScriptUrl);
  if (!document.querySelector('script[data-frnxup-language-layer]')) {
    const languageScript = document.createElement('script');
    languageScript.src = new URL('language.js?v=20261204-language-60-v1', layoutScriptUrl).href;
    languageScript.async = false;
    languageScript.dataset.frnxupLanguageLayer = '';
    document.head.appendChild(languageScript);
  }
  if (!document.getElementById('fx-frnxup-preferences-css')) {
    const prefCss = document.createElement('link'); prefCss.id='fx-frnxup-preferences-css'; prefCss.rel='stylesheet';
    prefCss.href=new URL('Css/frnxup-preferences.css?v=20261221-celebrations-below-dashboard-v2',appRootUrl).href; document.head.appendChild(prefCss);
  }
  if (!document.getElementById('fx-second-header-layout-css')) {
    const headerCss = document.createElement('link');
    headerCss.id = 'fx-second-header-layout-css';
    headerCss.rel = 'stylesheet';
    headerCss.href = new URL('Css/second-header-layout.css?v=20261222-second-header-3d-icons-v1', appRootUrl).href;
    document.head.appendChild(headerCss);
  }
  const loadSharedScript = (marker,file) => {
    if (document.querySelector(`script[data-${marker}]`) || [...document.scripts].some(el=>el.src.includes(file))) return;
    const node=document.createElement('script'); node.src=new URL(`js/${file}?v=20261221-celebrations-below-dashboard-v2`,appRootUrl).href; node.async=false; node.dataset[marker.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=''; document.body.appendChild(node);
  };
  loadSharedScript('frnxupPreferencesLayer','frnxup-preferences.js');
  loadSharedScript('frnxupCelebrationsLayer','frnxup-global-celebrations.js');
  if (!shell) return;

  // Resolve shared navigation routes from this app's own folder. This keeps
  // links correct when Frnxup is deployed below a domain subpath.
  const scriptUrl = document.currentScript && document.currentScript.src;
  const appRoot = scriptUrl
    ? new URL('../', scriptUrl)
    : new URL('/', location.origin);
  const appHref = (path) => new URL(String(path || '').replace(/^\/+/, ''), appRoot).href;
  const routePath = (path) => new URL(String(path || '').replace(/^\/+/, ''), appRoot).pathname;
  const isDashboard = document.body.classList.contains('user-dashboard');

  // Load the one drawer stylesheet centrally so every page using this layout
  // receives the same navigation without adding a second page-specific menu.
  if (!document.getElementById('fx-unified-sidebar-css')) {
    const styleLink = document.createElement('link');
    styleLink.id = 'fx-unified-sidebar-css';
    styleLink.rel = 'stylesheet';
    styleLink.href = `${appHref('/Css/unified-sidebar.css')}?v=20261222-3d-menu-icons-v1`;
    document.head.appendChild(styleLink);
  }
  if (!document.getElementById('fx-global-search-css')) {
    const searchCss = document.createElement('link');
    searchCss.id = 'fx-global-search-css';
    searchCss.rel = 'stylesheet';
    searchCss.href = new URL('Css/global-search.css?v=20261228-search-discovery-v1', appRootUrl).href;
    document.head.appendChild(searchCss);
  }
  if (!document.getElementById('fx-frnxup-menu-profile-hero-css')) {
    const menuHeroCss = document.createElement('link');
    menuHeroCss.id = 'fx-frnxup-menu-profile-hero-css';
    menuHeroCss.rel = 'stylesheet';
    menuHeroCss.href = `${appHref('/Css/frnxup-menu-profile-hero.legacy.css')}?v=20261221-menu-profile-hero-v3`;
    document.head.appendChild(menuHeroCss);
  }

  const icons = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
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
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[name] || ''}</svg>`;

  // The home feed uses the compact six-destination shortcut row. The dashboard
  // has its own search/action bar, so its legacy header is not injected (this
  // also prevents duplicate hamburger IDs and duplicate menu buttons).
  const creatorHeaderMode = document.body.dataset.fxCreatorsFeed === '1' || document.body.dataset.fxCreatorAnalytics === '1';
  const homeDestination = creatorHeaderMode ? '/Pages/creators-feed.html' : '/index.html';
  const headerLinks = [
    ['Home', homeDestination, 'home'],
    ['Friends', '/Friends/suggestions.html', 'friends'],
    ['Messages', '/Messages/index.html', 'messages'],
    ['Reels', '/Reels/index.html', 'reel'],
    ['Notifications', '/Notifications/index.html', 'notifications'],
    creatorHeaderMode ? ['Frnxup Creators Analytics', '/Pages/creators-analytics.html', 'analytics'] : ['Frnxup Market', '/Market/index.html', 'market']
  ];
  const current = location.pathname;
  const activeFor = (key) => {
    if (key === 'home') return creatorHeaderMode ? current === routePath('/Pages/creators-feed.html') : (current === appRoot.pathname || current === routePath('/index.html'));
    if (key === 'search') return current.startsWith(routePath('/Search/'));
    if (key === 'friends') return current.startsWith(routePath('/Friends/'));
    if (key === 'messages') return current.startsWith(routePath('/Messages/'));
    if (key === 'rooms') return current.startsWith(routePath('/Rooms/'));
    if (key === 'notifications') return current.startsWith(routePath('/Notifications/'));
    if (key === 'reel') return current.startsWith(routePath('/Reels/'));
    if (key === 'pages') return current.startsWith(routePath('/Pages/'));
    if (key === 'market') return current.startsWith(routePath('/Market/'));
    if (key === 'analytics') return current.startsWith(routePath('/Pages/creators-analytics.html'));
    if (key === 'ads') return current.startsWith(routePath('/Ads/'));
    return false;
  };

  if (isDashboard) {
    shell.replaceChildren();
  } else {
    shell.innerHTML = `
      <header class="brand-header">
        <a class="brand" href="${appHref(homeDestination)}"><img src="${appHref('/Asset/frnxup-mark.svg')}" alt=""><span>Frnxup</span></a>
        <a class="fx-global-search-trigger" href="${appHref('/Search/index.html')}" aria-label="Search Frnxup" title="Search Frnxup">${icon('search')}</a>
        <button class="menu-button fx-menu-trigger" id="fx-global-menu-trigger" data-fx-sidebar-trigger type="button" aria-label="Open navigation" aria-controls="fx-unified-sidebar" aria-expanded="false"><img src="${appHref('/Asset/frnxup-menu-button.svg')}" alt="" width="60" height="60" aria-hidden="true"></button>
      </header>
      <header class="action-header">
        <nav class="action-nav" aria-label="Main shortcuts">
          ${headerLinks.map(([label, url, key]) => `<a class="action-link action-link--${key} ${activeFor(key) ? 'selected' : ''}" href="${appHref(url)}" title="${label}" aria-label="${label}" ${activeFor(key) ? 'aria-current="page"' : ''}>${icon(key)}${key==='friends'?'<span class="fx-nav-badge" id="fx-nav-friends-badge" hidden></span>':key==='messages'?'<span class="fx-nav-badge" id="fx-nav-messages-badge" hidden></span>':key==='notifications'?'<span class="fx-nav-badge" id="fx-nav-notifications-badge" hidden></span>':''}</a>`).join('')}
        </nav>
      </header>`;
  }

  const sidebar = document.createElement('aside');
  sidebar.id = 'fx-unified-sidebar';
  sidebar.className = 'fx-unified-sidebar';
  sidebar.setAttribute('aria-label', 'Frnxup navigation');
  sidebar.setAttribute('aria-hidden', 'true');
  sidebar.inert = true;
  sidebar.innerHTML = `
    <div class="fx-sidebar-head">
      <a class="fx-sidebar-brand" href="${appHref(homeDestination)}"><img src="${appHref('/Asset/frnxup-mark.svg')}" alt=""><span>Frnxup</span></a>
      <button class="fx-sidebar-close" type="button" aria-label="Close navigation">×</button>
    </div>
    <a class="fx-sidebar-account" id="fx-sidebar-account" href="${appHref('/Dashboard/profile.html')}" hidden>
      <span class="fx-sidebar-avatar" id="fx-sidebar-avatar">F</span>
      <span class="fx-sidebar-account-copy"><b id="fx-sidebar-name">Frnxup member</b><small id="fx-sidebar-handle">View your profile</small></span>
      ${icon('profile')}
    </a>
    <nav class="fx-sidebar-scroll" aria-label="Sidebar links">
      <div class="fx-sidebar-group">
        <span class="fx-sidebar-label">Main menu</span>
        <a class="fx-sidebar-link" data-sidebar-route="home" href="${appHref(homeDestination)}">${icon('home')}<span>Home</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="search" href="${appHref('/Search/index.html')}">${icon('search')}<span>Search Frnxup</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="friends" href="${appHref('/Friends/index.html')}">${icon('friends')}<span>Friends</span><span class="fx-sidebar-badge" id="fx-sidebar-friends-badge" hidden></span></a>
        <a class="fx-sidebar-link" data-sidebar-route="messages" href="${appHref('/Messages/index.html')}">${icon('messages')}<span>Messages</span><span class="fx-sidebar-badge" id="fx-sidebar-messages-badge" hidden></span></a>
        <a class="fx-sidebar-link" data-sidebar-route="rooms" href="${appHref('/Rooms/index.html')}">${icon('rooms')}<span>Rooms</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="notifications" href="${appHref('/Notifications/index.html')}">${icon('notifications')}<span>Notifications</span><span class="fx-sidebar-badge" id="fx-sidebar-notifications-badge" hidden></span></a>
        <a class="fx-sidebar-link" data-sidebar-route="reels" href="${appHref('/Reels/index.html')}">${icon('reel')}<span>Reels</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="market" href="${appHref('/Market/index.html')}">${icon('market')}<span>Frnxup Market</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="ads" href="${appHref('/Ads/index.html')}">${icon('ads')}<span>Advertise on Frnxup</span></a>
      </div>
      <div class="fx-sidebar-group">
        <span class="fx-sidebar-label">Your Frnxup</span>
        <a class="fx-sidebar-link" data-sidebar-route="dashboard" href="${appHref('/Dashboard/index.html')}">${icon('profile')}<span>Dashboard</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="profile" href="${appHref('/Dashboard/profile.html')}">${icon('profile')}<span>Your profile</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="profile-settings" href="${appHref('/Dashboard/profile-settings.html')}">${icon('edit')}<span>Edit profile</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="account-management" href="${appHref('/Account/account-management.html')}">${icon('profile')}<span>Account management</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="memories" href="${appHref('/Dashboard/memories.html')}">${icon('memory')}<span>Your memories</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="page-settings" href="${appHref('/Dashboard/page-settings.html')}">${icon('settings')}<span>Page Settings</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="notification-settings" href="${appHref('/Dashboard/notification-settings.html')}">${icon('settings')}<span>Notification settings</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="birthdays" href="${appHref('/Dashboard/frnxup-birthday-page.html')}">${icon('birthday')}<span>Birthdays</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="celebrations" href="${appHref('/Dashboard/celebrations.html')}">${icon('celebrations')}<span>Celebration</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="close-friends" href="${appHref('/Dashboard/close-friends.html')}">${icon('friendsHeart')}<span>Close Friends</span></a>
      </div>
      <div class="fx-sidebar-group">
        <span class="fx-sidebar-label">Learning &amp; support</span>
        <a class="fx-sidebar-link fx-sidebar-edu" data-sidebar-route="education" href="${appHref('/Edu-Afrika/index.html')}">${icon('education')}<span>EDU-AFRIKA</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="privacy" href="${appHref('/Dashboard/privacy.html')}">${icon('privacy')}<span>Privacy &amp; security</span></a>
        <a class="fx-sidebar-link" data-sidebar-route="help" href="${appHref('/help.html')}">${icon('help')}<span>Help &amp; support</span></a>
      </div>
    </nav>
    <div class="fx-sidebar-footer">
      <button class="fx-sidebar-theme" type="button" data-theme-toggle aria-pressed="false">${icon('theme')}<span>Switch appearance</span></button>
      <a class="fx-sidebar-link fx-sidebar-auth" id="fx-sidebar-login" href="${appHref('/Auth/index.html')}">${icon('login')}<span>Log in / Sign up</span></a>
      <button class="fx-sidebar-logout" id="fx-sidebar-logout" type="button" hidden>${icon('logout')}<span>Sign out</span></button>
    </div>`;

  const backdrop = document.createElement('div');
  backdrop.className = 'fx-sidebar-backdrop';
  backdrop.id = 'fx-sidebar-backdrop';
  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');
  document.body.append(backdrop, sidebar);

  // Set the active state for links in the shared sidebar.
  const sidebarRoutes = {
    home: () => current === appRoot.pathname || current === routePath('/index.html'),
    search: () => current.startsWith(routePath('/Search/')),
    friends: () => current.startsWith(routePath('/Friends/')),
    messages: () => current.startsWith(routePath('/Messages/')),
    rooms: () => current.startsWith(routePath('/Rooms/')),
    notifications: () => current.startsWith(routePath('/Notifications/')),
    reels: () => current.startsWith(routePath('/Reels/')),
    market: () => current.startsWith(routePath('/Market/')),
    dashboard: () => current === routePath('/Dashboard/index.html'),
    profile: () => current === routePath('/Dashboard/profile.html'),
    'profile-settings': () => current === routePath('/Dashboard/profile-settings.html'),
    'account-management': () => current === routePath('/Account/account-management.html'),
    pages: () => current.startsWith(routePath('/Pages/')),
    memories: () => current === routePath('/Dashboard/memories.html'),
    'page-settings': () => current === routePath('/Dashboard/page-settings.html'),
    'notification-settings': () => current === routePath('/Dashboard/notification-settings.html'),
    birthdays: () => current === routePath('/Dashboard/frnxup-birthday-page.html'),
    celebrations: () => current === routePath('/Dashboard/celebrations.html'),
    'close-friends': () => current === routePath('/Dashboard/close-friends.html'),
    education: () => current.startsWith(routePath('/Edu-Afrika/')),
    privacy: () => current === routePath('/Dashboard/privacy.html') || current === routePath('/Dashboard/security.html'),
    help: () => current === routePath('/help.html')
  };
  sidebar.querySelectorAll('[data-sidebar-route]').forEach((link) => {
    const route = link.dataset.sidebarRoute;
    if (sidebarRoutes[route]?.()) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });

  const triggers = [...document.querySelectorAll('[data-fx-sidebar-trigger]')];
  // The member dashboard owns its search bar and visible hamburger. Attach it
  // to this same drawer; do not add another header/menu button to that page.
  if (isDashboard) {
    const dashboardTrigger = document.querySelector('.user-dashboard .fx-topbar .fx-menu-trigger');
    if (dashboardTrigger && !triggers.includes(dashboardTrigger)) {
      dashboardTrigger.setAttribute('data-fx-sidebar-trigger', '');
      dashboardTrigger.setAttribute('aria-controls', 'fx-unified-sidebar');
      dashboardTrigger.setAttribute('aria-expanded', 'false');
      triggers.push(dashboardTrigger);
    }
  }

  let isOpen = false;
  let ownsHistoryEntry = false;
  let pendingNavigation = null;
  let lastTrigger = null;

  function setTriggersExpanded(expanded) {
    triggers.forEach((trigger) => {
      trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      trigger.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
    });
  }

  function openSidebar(trigger) {
    if (isOpen) return;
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
      window.history.pushState({ ...(window.history.state || {}), fxSidebarOpen: true }, '', window.location.href);
      ownsHistoryEntry = true;
    } catch (_) { ownsHistoryEntry = false; }
    sidebar.querySelector('.fx-sidebar-close')?.focus({ preventScroll: true });
  }

  function closeSidebar(fromHistory = false, restoreFocus = true) {
    if (!isOpen) return;
    isOpen = false;
    sidebar.classList.remove('is-open');
    sidebar.setAttribute('aria-hidden', 'true');
    sidebar.inert = true;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    document.body.classList.remove('fx-sidebar-open');
    setTriggersExpanded(false);
    const removeHistoryEntry = ownsHistoryEntry && !fromHistory;
    ownsHistoryEntry = false;
    if (removeHistoryEntry) {
      try { window.history.back(); } catch (_) {}
    }
    if (restoreFocus && lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
  }

  triggers.forEach((trigger) => trigger.addEventListener('click', (event) => {
    event.preventDefault();
    if (isOpen) closeSidebar();
    else openSidebar(trigger);
  }));
  sidebar.querySelector('.fx-sidebar-close')?.addEventListener('click', () => closeSidebar());
  backdrop.addEventListener('click', () => closeSidebar());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      closeSidebar();
    }
  });
  window.addEventListener('popstate', () => {
    if (pendingNavigation) {
      const destination = pendingNavigation;
      pendingNavigation = null;
      window.location.assign(destination);
      return;
    }
    if (isOpen) closeSidebar(true);
  });

  // Remove the temporary drawer history entry before following a link, so
  // the phone's Back button does not land on a stale duplicate page state.
  sidebar.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const modified = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank';
    if (modified) return;
    if (ownsHistoryEntry) {
      event.preventDefault();
      pendingNavigation = link.href;
      closeSidebar(true, false);
      ownsHistoryEntry = false;
      try { window.history.back(); } catch (_) { window.location.assign(link.href); }
      window.setTimeout(() => {
        if (pendingNavigation) {
          const destination = pendingNavigation;
          pendingNavigation = null;
          window.location.assign(destination);
        }
      }, 180);
    } else {
      closeSidebar(true, false);
    }
  });

  function setBadge(elementId, count, description) {
    const node = document.getElementById(elementId);
    if (!node) return;
    const value = Number(count || 0);
    node.textContent = value > 99 ? '99+' : String(value);
    node.hidden = value < 1;
    node.setAttribute('aria-label', value ? `${value} unread ${description}` : `No unread ${description}`);
    if (elementId === 'fx-nav-notifications-badge') {
      const link = node.closest?.('.action-link') || node.parentElement;
      const bell = link?.querySelector('svg');
      bell?.classList.toggle('fx-notification-bell-shake', value > 0);
      if (link) link.setAttribute('aria-label', value ? `Notifications, ${value} unread` : 'Notifications');
    }
  }

  function setTopCount(elementId, count) {
    const node = document.getElementById(elementId);
    if (!node) return;
    const value = Number(count || 0);
    node.textContent = value > 99 ? '99+' : String(value);
  }

  async function refreshSidebarIdentity() {
    if (!window.FX?.client || !window.FX?.user) return;
    try {
      const profile = await FX.loadProfile?.() || FX.profile || {};
      const account = document.getElementById('fx-sidebar-account');
      const nameNode = document.getElementById('fx-sidebar-name');
      const handleNode = document.getElementById('fx-sidebar-handle');
      const avatarNode = document.getElementById('fx-sidebar-avatar');
      const name = profile.display_name || profile.username || FX.user.email || 'Frnxup member';
      if (nameNode) nameNode.textContent = name;
      if (handleNode) handleNode.textContent = profile.username ? `@${profile.username}` : 'View your profile';
      if (avatarNode) {
        avatarNode.replaceChildren();
        const initial = String(name).trim().charAt(0).toUpperCase() || 'F';
        avatarNode.textContent = initial;
        if (profile.avatar_path && FX.mediaUrl) {
          try {
            const avatarUrl = await FX.mediaUrl(profile.avatar_path);
            if (avatarUrl) {
              const image = document.createElement('img');
              image.src = avatarUrl;
              image.alt = '';
              image.onerror = () => { avatarNode.replaceChildren(); avatarNode.textContent = initial; };
              avatarNode.replaceChildren(image);
            }
          } catch (_) { /* Keep the member's initial as a safe fallback. */ }
        }
      }
      if (account) account.hidden = false;
    } catch (_) { /* Navigation must remain available if profile data is offline. */ }
  }

  function updateSidebarAuthState(isSignedIn) {
    const login = document.getElementById('fx-sidebar-login');
    const logout = document.getElementById('fx-sidebar-logout');
    if (login) login.hidden = !!isSignedIn;
    if (logout) logout.hidden = !isSignedIn;
  }

  document.getElementById('fx-sidebar-logout')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    if (!window.FX?.client) return;
    button.disabled = true;
    try {
      try { await FX.trackActivity?.('sign_out', 'auth', location.pathname); } catch (_) {}
      const { error } = await FX.client.auth.signOut();
      if (error) throw error;
      window.location.href = appHref('/index.html');
    } catch (error) {
      button.disabled = false;
      FX.toast?.(error.message || 'Unable to sign out. Please try again.');
    }
  });

  let headerBadgeTimer = null;
  const scheduleHeaderBadgeRefresh = () => {
    if (headerBadgeTimer) window.clearTimeout(headerBadgeTimer);
    headerBadgeTimer = window.setTimeout(refreshHeaderBadges, 250);
  };
  window.addEventListener('frnxup:notifications-updated', scheduleHeaderBadgeRefresh);
  window.addEventListener('focus', scheduleHeaderBadgeRefresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleHeaderBadgeRefresh(); });

  async function refreshHeaderBadges() {
    if (!window.FX?.client) {
      updateSidebarAuthState(false);
      return;
    }
    try { await FX.loadUser(); } catch (_) { return; }
    if (!FX.user) {
      updateSidebarAuthState(false);
      return;
    }
    updateSidebarAuthState(true);
    const uid = FX.user.id;
    const [friendCount, notificationCount, messageCount] = await Promise.all([
      FX.client.from('friend_requests').select('id', { count: 'exact', head: true }).eq('receiver_id', uid).eq('status', 'pending'),
      FX.client.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', uid).is('read_at', null),
      FX.client.from('message_receipts').select('id', { count: 'exact', head: true }).eq('user_id', uid).is('read_at', null)
    ]);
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
  }

  // Real-time message/login alerts. These use the existing notifications table,
  // so message delivery remains owned by the database trigger and its RLS rules.
  const notificationAlertPrefs = {
    message_sound_enabled: true,
    login_alerts_enabled: true,
    login_sound_enabled: true,
    vibration_enabled: true,
    device_notifications_enabled: true
  };
  let notificationAudioContext = null;

  function unlockNotificationAudio() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!notificationAudioContext) notificationAudioContext = new AudioContextClass();
      if (notificationAudioContext.state === 'suspended') {
        const resumed = notificationAudioContext.resume();
        if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
      }
      return notificationAudioContext;
    } catch (_) { return null; }
  }

  window.addEventListener('pointerdown', unlockNotificationAudio, { passive: true });
  window.addEventListener('keydown', unlockNotificationAudio);

  function playNotificationTone(kind, force) {
    if (!force && !notificationAlertPrefs.message_sound_enabled) return false;
    const context = unlockNotificationAudio();
    if (!context) return false;
    const scheduleTone = () => {
      if (context.state !== 'running') return;
      const notes = kind === 'login' ? [784, 988, 1175] : [660, 880];
      const spacing = kind === 'login' ? 0.13 : 0.12;
      const start = context.currentTime + 0.015;
      notes.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const noteStart = start + index * spacing;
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
      context.resume().then(scheduleTone).catch(() => {});
      return true;
    }
    if (context.state !== 'running') return false;
    scheduleTone();
    return true;
  }

  function vibrateForNotification(kind, force) {
    if (!force && !notificationAlertPrefs.vibration_enabled) return false;
    try {
      if (typeof navigator.vibrate !== 'function') return false;
      return navigator.vibrate(kind === 'login' ? [120, 55, 120, 55, 190] : [90, 45, 90]);
    } catch (_) { return false; }
  }

  function notificationDestination(row) {
    if (row && row.target_type === 'security') return '/Dashboard/account-security.html';
    if (row && row.target_type === 'conversation' && row.target_id) {
      return `/Messages/chat.html?id=${encodeURIComponent(row.target_id)}`;
    }
    return '/Notifications/index.html';
  }

  function browserNotificationCopy(row) {
    const type = String(row && row.type || '').toLowerCase();
    if (type === 'security_new_login') {
      return { title: 'Frnxup login alert', body: 'A successful sign-in to your account was recorded.' };
    }
    if (type === 'message_request') {
      return { title: 'New Frnxup message request', body: 'Someone wants to start a conversation with you.' };
    }
    return { title: 'New message on Frnxup', body: 'You received a new message.' };
  }

  function showBrowserNotification(row, userId) {
    if (!notificationAlertPrefs.device_notifications_enabled) return;
    if (typeof window.Notification !== 'function' || window.Notification.permission !== 'granted') return;
    const copy = browserNotificationCopy(row);
    try {
      const notice = new window.Notification(copy.title, {
        body: copy.body,
        icon: new URL('/Asset/frnxup-mark.svg', location.origin).href,
        tag: `frnxup-${String(row.id || Date.now())}`,
        renotify: false
      });
      notice.onclick = () => {
        try { notice.close(); } catch (_) {}
        try { window.focus(); } catch (_) {}
        location.assign(notificationDestination(row));
      };
    } catch (_) { /* Some mobile WebViews do not implement the Notification constructor. */ }
  }

  function handleNotificationInsert(payload, userId) {
    if (!payload || payload.eventType !== 'INSERT' || !payload.new) return;
    const row = payload.new;
    if (String(row.user_id || '') !== String(userId || '')) return;
    const type = String(row.type || '').toLowerCase();
    const isMessage = type === 'new_message' || type === 'message_request';
    const isLogin = type === 'security_new_login';
    if (!isMessage && !isLogin) return;
    if (isLogin && !notificationAlertPrefs.login_alerts_enabled) return;

    // Avoid double chimes when multiple Frnxup tabs on the same device are open.
    const seenKey = `frnxup:notification-alert-seen:${userId}:${row.id}`;
    try {
      if (localStorage.getItem(seenKey)) return;
      localStorage.setItem(seenKey, String(Date.now()));
    } catch (_) { /* Local storage may be disabled; alerts still work in this tab. */ }

    const activeConversation = isMessage && row.target_type === 'conversation' && row.target_id &&
      /\/Messages\/chat\.html$/i.test(location.pathname) &&
      new URLSearchParams(location.search).get('id') === String(row.target_id);
    const shouldAlert = document.hidden || !activeConversation;
    if (!shouldAlert) return;

    const alertKind = isLogin ? 'login' : 'message';
    if (isMessage && notificationAlertPrefs.message_sound_enabled) playNotificationTone(alertKind, false);
    if (isLogin && notificationAlertPrefs.login_sound_enabled) playNotificationTone(alertKind, true);
    vibrateForNotification(alertKind, false);

    if (document.hidden || !document.hasFocus()) {
      showBrowserNotification(row, userId);
    } else {
      const copy = browserNotificationCopy(row);
      if (window.FX && typeof FX.toast === 'function') FX.toast(copy.title + ': ' + copy.body);
    }
    scheduleHeaderBadgeRefresh();
  }

  async function loadNotificationAlertPreferences(userId) {
    try {
      const { data, error } = await FX.client.from('frnxup_user_preferences')
        .select('message_sound_enabled,login_alerts_enabled,login_sound_enabled,vibration_enabled,device_notifications_enabled')
        .eq('user_id', userId).maybeSingle();
      if (!error && data) Object.assign(notificationAlertPrefs, data);
    } catch (_) { /* Defaults keep existing notifications usable before the SQL patch is applied. */ }
  }

  window.FXAlertTools = {
    playTestSound: () => playNotificationTone('message', true),
    testVibration: () => vibrateForNotification('message', true),
    updatePreferences: values => Object.assign(notificationAlertPrefs, values || {}),
    requestDevicePermission: async () => {
      if (typeof window.Notification !== 'function') return 'unsupported';
      try { return await window.Notification.requestPermission(); }
      catch (_) { return 'denied'; }
    },
    sendTestDeviceNotification: () => {
      if (typeof window.Notification !== 'function') return 'unsupported';
      if (window.Notification.permission !== 'granted') return window.Notification.permission;
      try {
        const notice = new window.Notification('Frnxup notifications are ready', {
          body: 'Your device can now show Frnxup notification banners.',
          icon: new URL('/Asset/frnxup-mark.svg', location.origin).href,
          tag: 'frnxup-device-notification-test'
        });
        return notice;
      } catch (_) { return 'unsupported'; }
    }
  };

  if (!document.getElementById('fx-header-badge-style')) {
    const badgeStyle = document.createElement('style');
    badgeStyle.id = 'fx-header-badge-style';
    badgeStyle.textContent = '.action-link{position:relative}.action-link .fx-nav-badge{display:grid!important;place-items:center;position:absolute;top:5px;right:2px;min-width:18px;height:18px;padding:0 4px;border:2px solid #252426;border-radius:999px;background:#ed334c;color:#fff;font:800 10px/1 Manrope,Arial,sans-serif;box-sizing:border-box;z-index:2}.action-link .fx-nav-badge[hidden]{display:none!important}@media(max-width:700px){.action-link .fx-nav-badge{top:4px;right:0;min-width:17px;height:17px;font-size:9px}}';
    document.head.appendChild(badgeStyle);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      await FX.loadUser();
      if (FX.user && FX.client) {
        try { await FX.client.rpc('frnxup_check_social_reminders'); } catch (_) {}
        await loadNotificationAlertPreferences(FX.user.id);
        refreshHeaderBadges();
        window.setInterval(refreshHeaderBadges, 45000);
        try {
          FX.client.channel(`fx-header-alerts-${FX.user.id}`)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${FX.user.id}` }, scheduleHeaderBadgeRefresh)
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${FX.user.id}` }, payload => handleNotificationInsert(payload, FX.user.id))
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'friend_requests', filter: `receiver_id=eq.${FX.user.id}` }, scheduleHeaderBadgeRefresh)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'message_receipts', filter: `user_id=eq.${FX.user.id}` }, scheduleHeaderBadgeRefresh)
            .subscribe();
        } catch (_) {}
      } else {
        updateSidebarAuthState(false);
      }

      const activeId = FX.activePageId?.();
      if (!FX.user || !activeId || !shell || document.body.dataset.fxCreatorsFeed === '1' || document.body.dataset.fxCreatorAnalytics === '1') return;
      const { data: activePage } = await FX.client.from('frnxup_pages').select('id,name').eq('id', activeId).eq('owner_user_id', FX.user.id).eq('status', 'active').maybeSingle();
      if (!activePage) { FX.setActivePage(null); return; }
      const banner = document.createElement('div');
      banner.className = 'fx-active-page-banner';
      banner.innerHTML = `<span>Posting as <b>${FX.esc(activePage.name)}</b></span><a href="${appHref('/Pages/dashboard.html')}?id=${encodeURIComponent(activePage.id)}">Open Page</a><button type="button">Switch to personal account</button>`;
      banner.querySelector('button').addEventListener('click', () => { FX.setActivePage(null); location.reload(); });
      shell.insertAdjacentElement('afterend', banner);
    } catch (_) { /* A navigation helper must never block the page. */ }
  });
})();
