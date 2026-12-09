(function () {
  'use strict';
  var root = document.getElementById('fx-am-root');
  if (!root || window.__frnxupAccountManagementReady) return;
  window.__frnxupAccountManagementReady = true;
  var accountHost = document.getElementById('fx-am-account-card');
  var pagesHost = document.getElementById('fx-am-pages-list');
  var messageHost = document.getElementById('fx-am-message');
  var otherAccountButton = document.getElementById('fx-am-other-account');
  var loadedPages = [];
  var user = null;
  var profile = null;
  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  };
  function tell(text, isError) {
    if (!messageHost) return;
    messageHost.textContent = text || '';
    messageHost.style.color = isError ? '#b54758' : '';
  }
  function setActivePage(id) {
    if (window.FX && typeof FX.setActivePage === 'function') FX.setActivePage(id || null);
  }
  function redirectLogin() {
    var next = location.pathname + location.search;
    location.replace('/Auth/index.html?next=' + encodeURIComponent(next));
  }
  function accountAvatar(path, name) {
    var fallback = esc((String(name || 'F').trim().charAt(0) || 'F').toUpperCase());
    if (path && /^https?:\/\//i.test(String(path))) return '<span class="fx-am-avatar"><img src="' + esc(path) + '" alt="' + fallback + '"></span>';
    return '<span class="fx-am-avatar">' + (path ? '<img data-am-avatar="' + esc(path) + '" alt="' + fallback + '">' : fallback) + '</span>';
  }
  function hydrateAvatars() {
    if (!window.FX || typeof FX.mediaUrl !== 'function') return;
    var images = root.querySelectorAll('img[data-am-avatar]');
    Array.prototype.forEach.call(images, function (image) {
      var path = image.getAttribute('data-am-avatar');
      FX.mediaUrl(path).then(function (url) {
        if (url) image.src = url;
        else if (image.parentNode) image.parentNode.textContent = image.alt || 'F';
      }).catch(function () { if (image.parentNode) image.parentNode.textContent = image.alt || 'F'; });
    });
  }
  function renderAccount() {
    var name = profile && (profile.display_name || profile.full_name || profile.username) || user.email || 'Your Frnxup account';
    var avatar = profile && (profile.avatar_path || profile.avatar_url) || '';
    var pageActive = window.FX && typeof FX.activePageId === 'function' ? FX.activePageId() : null;
    accountHost.innerHTML = '<div class="fx-am-account-card ' + (!pageActive ? 'is-active' : '') + '">' + accountAvatar(avatar && String(avatar).indexOf('http') !== 0 ? avatar : '', name) + '<span class="fx-am-identity-copy"><b>' + esc(name) + '</b><small>' + esc(profile && profile.username ? '@' + profile.username : user.email || 'Personal Frnxup account') + '</small>' + (!pageActive ? '<span class="fx-am-current-tag">CURRENT ACCOUNT</span>' : '<span class="fx-am-status">Personal account</span>') + '</span><button type="button" id="fx-am-use-account" class="fx-am-button ' + (!pageActive ? 'secondary' : 'primary') + '" ' + (!pageActive ? 'disabled' : '') + '>' + (!pageActive ? 'Currently active' : 'Switch to account') + '</button></div>';
    var useAccount = document.getElementById('fx-am-use-account');
    if (useAccount) useAccount.addEventListener('click', function () {
      useAccount.disabled = true;
      setActivePage(null);
      location.assign('/index.html');
    });
  }
  function renderPages() {
    var activeId = window.FX && typeof FX.activePageId === 'function' ? String(FX.activePageId() || '') : '';
    if (!loadedPages.length) {
      pagesHost.innerHTML = '<div class="fx-am-empty"><b>You do not have a Frnxup Page yet.</b><p>Create a Page and it will appear here, connected to your personal account.</p><a class="fx-am-button primary" href="/Pages/create.html">＋ Create a Page</a><p style="margin-top:10px"><a href="/Pages/index.html">Open Page invitations and followed Pages</a></p></div>';
      return;
    }
    pagesHost.innerHTML = loadedPages.map(function (page) {
      var active = activeId === String(page.id);
      var name = page.name || 'Frnxup Page';
      var status = String(page.status || 'active').toLowerCase();
      return '<article class="fx-am-page-card ' + (active ? 'is-active' : '') + '" data-am-page-card="' + esc(page.id) + '"><button type="button" class="fx-am-page-main" data-am-open-page="' + esc(page.id) + '">' + accountAvatar(page.avatar_path || '', name) + '<span class="fx-am-identity-copy"><b>' + esc(name) + '</b><small>' + (page.slug ? '@' + esc(page.slug) : 'Frnxup Page') + ' · Owned by your personal account</small>' + (active ? '<span class="fx-am-current-tag">CURRENT PAGE · OPEN CREATOR FEED</span>' : '<span class="fx-am-status">' + esc(status === 'active' ? 'Tap to open creator feed' : status) + '</span>') + '</span></button><span class="fx-am-page-actions"><button type="button" class="fx-am-button secondary" data-am-manage-page="' + esc(page.id) + '">Manage Page</button></span></article>';
    }).join('');
  }
  function load() {
    if (!window.FX || !FX.client) {
      accountHost.innerHTML = '<div class="fx-am-loading">Frnxup could not connect. Refresh this page to try again.</div>';
      pagesHost.innerHTML = '';
      return;
    }
    accountHost.innerHTML = '<div class="fx-am-loading">Loading your Frnxup account…</div>';
    pagesHost.innerHTML = '<div class="fx-am-loading">Loading your Pages…</div>';
    Promise.resolve(FX.loadUser()).then(function (loadedUser) {
      user = loadedUser || FX.user;
      if (!user) { redirectLogin(); throw new Error('Please sign in to manage your account.'); }
      return Promise.all([
        Promise.resolve(FX.loadProfile()).catch(function () { return FX.profile || null; }),
        FX.client.from('frnxup_pages').select('id,name,slug,avatar_path,status,created_at,owner_user_id').eq('owner_user_id', user.id).eq('status', 'active').order('created_at', { ascending: false })
      ]);
    }).then(function (results) {
      profile = results[0] || FX.profile || {};
      var pagesResult = results[1];
      if (pagesResult.error) throw pagesResult.error;
      loadedPages = pagesResult.data || [];
      renderAccount();
      renderPages();
      hydrateAvatars();
      tell('Your personal account and its Pages are ready to switch.');
    }).catch(function (error) {
      if (error && error.message && error.message.indexOf('Please sign in') === 0) return;
      accountHost.innerHTML = '<div class="fx-am-loading">' + esc(error && error.message || 'Your account could not be loaded.') + '</div>';
      pagesHost.innerHTML = '<div class="fx-am-empty"><b>Pages could not be loaded.</b><p>Check your connection and retry.</p><button type="button" class="fx-am-button secondary" id="fx-am-retry">Try again</button></div>';
      var retry = document.getElementById('fx-am-retry');
      if (retry) retry.addEventListener('click', function () { tell(''); load(); });
      tell('The account list did not load. No account or Page has been changed.', true);
    });
  }
  root.addEventListener('click', function (event) {
    var openButton = event.target.closest('[data-am-open-page]');
    var manageButton = event.target.closest('[data-am-manage-page]');
    var selected = openButton || manageButton;
    if (!selected) return;
    var pageId = selected.getAttribute(openButton ? 'data-am-open-page' : 'data-am-manage-page');
    var page = loadedPages.filter(function (item) { return String(item.id) === String(pageId); })[0];
    if (!page || String(page.owner_user_id) !== String(user && user.id) || String(page.status).toLowerCase() !== 'active') {
      tell('This Page is not active or is not attached to your account.', true);
      return;
    }
    selected.disabled = true;
    tell('Opening ' + (page.name || 'your Page') + '…');
    FX.client.from('frnxup_pages').select('id').eq('id', page.id).eq('owner_user_id', user.id).eq('status', 'active').maybeSingle().then(function (result) {
      if (result.error || !result.data) throw result.error || new Error('Page ownership could not be verified.');
      setActivePage(page.id);
      location.assign(openButton ? '/Pages/creators-feed.html' : '/Pages/page.html?id=' + encodeURIComponent(page.id));
    }).catch(function (error) {
      selected.disabled = false;
      tell(error && error.message || 'Could not open this Page. Try again.', true);
    });
  });
  if (otherAccountButton) otherAccountButton.addEventListener('click', function () {
    if (!window.FX || !FX.client || !FX.client.auth) return;
    if (!window.confirm('You will sign out of this Frnxup account and then sign in with another account. Continue?')) return;
    otherAccountButton.disabled = true;
    otherAccountButton.textContent = 'Signing out…';
    setActivePage(null);
    FX.client.auth.signOut().then(function (result) {
      if (result && result.error) throw result.error;
      location.assign('/Auth/index.html?next=' + encodeURIComponent('/Account/account-management.html'));
    }).catch(function (error) {
      otherAccountButton.disabled = false;
      otherAccountButton.textContent = 'Sign in to another account';
      tell(error && error.message || 'Could not sign out safely. Try again.', true);
    });
  });
  load();
})();
