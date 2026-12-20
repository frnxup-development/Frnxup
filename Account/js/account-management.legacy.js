(function () {
  'use strict';
  var root = document.getElementById('fx-am-root');
  if (!root || window.__frnxupAccountManagementReady) return;
  window.__frnxupAccountManagementReady = true;
  var accountHost = document.getElementById('fx-am-account-card');
  var pagesHost = document.getElementById('fx-am-pages-list');
  var savedHost = document.getElementById('fx-am-saved-accounts');
  var messageHost = document.getElementById('fx-am-message');
  var otherAccountButton = document.getElementById('fx-am-other-account');
  var removeAllButton = document.getElementById('fx-am-remove-all');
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
  function setActivePage(id, intentionalClear) {
    if (window.FX && typeof FX.setActivePage === 'function') FX.setActivePage(id || null, intentionalClear === true);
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
  function isSaved(id) { return !!(window.FX && typeof FX.isAccountSaved === 'function' && FX.isAccountSaved(id)); }
  function renderAccount() {
    if (!user) {
      accountHost.innerHTML = '<div class="fx-am-empty"><b>No personal account is active on this browser.</b><p>Choose a saved account below or add another Frnxup account.</p><button type="button" class="fx-am-button primary" id="fx-am-add-from-empty">＋ Add an account</button></div>';
      var add = document.getElementById('fx-am-add-from-empty');
      if (add) add.addEventListener('click', function () { location.assign('/Auth/index.html?next=' + encodeURIComponent('/Account/account-management.html')); });
      return;
    }
    var name = profile && (profile.display_name || profile.full_name || profile.username) || user.email || 'Your Frnxup account';
    var avatar = profile && (profile.avatar_path || profile.avatar_url) || '';
    var pageActive = window.FX && typeof FX.activePageId === 'function' ? FX.activePageId() : null;
    var saved = isSaved(user.id);
    var action = pageActive
      ? '<button type="button" id="fx-am-use-account" class="fx-am-button primary">Switch to personal account</button>'
      : saved
        ? '<span class="fx-am-current-tag">SAVED ON THIS DEVICE</span>'
        : '<button type="button" id="fx-am-current-save" class="fx-am-button secondary">Save this account</button>';
    accountHost.innerHTML = '<div class="fx-am-account-card ' + (!pageActive ? 'is-active' : '') + '">' + accountAvatar(avatar, name) + '<span class="fx-am-identity-copy"><b>' + esc(name) + '</b><small>' + esc(profile && profile.username ? '@' + profile.username : user.email || 'Personal Frnxup account') + '</small>' + (!pageActive ? '<span class="fx-am-status">' + (saved ? 'Current personal account · quick switching enabled' : 'Current personal account · not saved for quick switching') + '</span>' : '<span class="fx-am-status">Personal account</span>') + '</span>' + action + '</div>';
    var useAccount = document.getElementById('fx-am-use-account');
    if (useAccount) useAccount.addEventListener('click', function () { useAccount.disabled = true; setActivePage(null, true); location.assign('/index.html'); });
    var saveAccount = document.getElementById('fx-am-current-save');
    if (saveAccount) saveAccount.addEventListener('click', function () { saveCurrentAccount(saveAccount); });
  }
  function renderSavedAccounts() {
    var records = window.FX && typeof FX.getSavedAccounts === 'function' ? FX.getSavedAccounts() : [];
    if (!records.length) {
      savedHost.innerHTML = '<div class="fx-am-empty"><b>No accounts saved yet.</b><p>Save an account on this device to switch to it with one tap next time.</p></div>';
      if (removeAllButton) removeAllButton.hidden = true;
      return;
    }
    if (removeAllButton) removeAllButton.hidden = false;
    savedHost.innerHTML = records.map(function (record) {
      var active = !!(user && String(user.id) === String(record.id));
      var hasSession = FX.hasSavedAccountSession(record.id);
      var name = record.display_name || record.username || record.email || 'Frnxup account';
      var status = active ? 'CURRENTLY ACTIVE' : (hasSession ? 'READY TO SWITCH' : 'SIGN-IN REQUIRED');
      var button = active
        ? '<button type="button" class="fx-am-button secondary" disabled>Currently active</button>'
        : hasSession
          ? '<button type="button" class="fx-am-button primary" data-am-switch-account="' + esc(record.id) + '">Switch account</button>'
          : '<button type="button" class="fx-am-button primary" data-am-reauth-account="' + esc(record.id) + '">Sign in again</button>';
      return '<article class="fx-am-saved-card ' + (active ? 'is-active' : '') + '">' + accountAvatar(record.avatar_path || record.avatar_url || '', name) + '<span class="fx-am-identity-copy"><b>' + esc(name) + '</b><small>' + esc(record.username ? '@' + record.username : record.email || 'Saved Frnxup account') + '</small><span class="fx-am-status">' + status + '</span></span><span class="fx-am-saved-actions">' + button + '<button type="button" class="fx-am-button secondary" data-am-remove-account="' + esc(record.id) + '">Remove</button></span></article>';
    }).join('');
    hydrateAvatars();
  }
  function renderPages() {
    if (!user) {
      pagesHost.innerHTML = '<div class="fx-am-empty"><b>Sign in to manage your Pages.</b><p>Your Pages remain attached to their owning personal account.</p></div>';
      return;
    }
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
  function closeSaveDialog(overlay) { if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay); }
  function showSaveDialog(title, message, saveLabel, skipLabel, onSave, onSkip) {
    var overlay = document.createElement('div');
    overlay.className = 'fx-am-dialog-backdrop';
    overlay.setAttribute('role', 'presentation');
    overlay.innerHTML = '<section class="fx-am-dialog" role="dialog" aria-modal="true" aria-labelledby="fx-am-dialog-title"><span class="fx-am-dialog-icon">✓</span><h2 id="fx-am-dialog-title">' + esc(title) + '</h2><p>' + esc(message) + '</p><div class="fx-am-dialog-actions"><button type="button" class="fx-am-button primary" id="fx-am-dialog-save">' + esc(saveLabel) + '</button><button type="button" class="fx-am-button secondary" id="fx-am-dialog-skip">' + esc(skipLabel) + '</button></div><small>Your password is never saved. You can remove saved accounts at any time.</small></section>';
    document.body.appendChild(overlay);
    var save = overlay.querySelector('#fx-am-dialog-save');
    var skip = overlay.querySelector('#fx-am-dialog-skip');
    save.addEventListener('click', function () {
      save.disabled = true; skip.disabled = true; save.textContent = 'Saving account…';
      Promise.resolve(FX.saveCurrentAccount(profile)).then(function () {
        closeSaveDialog(overlay);
        renderAccount(); renderSavedAccounts();
        if (onSave) onSave();
      }).catch(function (error) {
        save.disabled = false; skip.disabled = false; save.textContent = saveLabel;
        tell(error && error.message || 'This account could not be saved on this device.', true);
      });
    });
    skip.addEventListener('click', function () { closeSaveDialog(overlay); if (onSkip) onSkip(); });
  }
  function saveCurrentAccount(button) {
    if (button) { button.disabled = true; button.textContent = 'Saving…'; }
    Promise.resolve(FX.saveCurrentAccount(profile)).then(function () {
      renderAccount(); renderSavedAccounts(); tell('This account is saved on this device. You can now switch to it without entering your password.');
    }).catch(function (error) {
      if (button) { button.disabled = false; button.textContent = 'Save this account'; }
      tell(error && error.message || 'This account could not be saved. Check browser storage and try again.', true);
    });
  }
  function maybePromptToSaveAccount() {
    if (!user || isSaved(user.id)) return;
    var promptKey = 'frnxup_save_account_prompted_' + String(user.id);
    try { if (sessionStorage.getItem(promptKey) === '1') return; sessionStorage.setItem(promptKey, '1'); } catch (_) { }
    showSaveDialog('Save this account on this device?', 'Save this login so you can select it from Account Management next time without entering your login details. This is optional and only saves a Supabase session, never your password.', 'Save account', 'Not now', function () { tell('Account saved. It is now available for one-tap switching.'); }, function () { tell('This account was not saved. You can save it later from Account Management.'); });
  }
  function beginAnotherAccountLogin() {
    if (!user) { location.assign('/Auth/index.html?next=' + encodeURIComponent('/Account/account-management.html')); return; }
    function continueToLogin() {
      if (otherAccountButton) { otherAccountButton.disabled = true; otherAccountButton.textContent = 'Signing out securely…'; }
      setActivePage(null, true);
      Promise.resolve(FX.prepareForAnotherAccountLogin()).then(function () {
        location.assign('/Auth/index.html?next=' + encodeURIComponent('/Account/account-management.html'));
      }).catch(function (error) {
        if (otherAccountButton) { otherAccountButton.disabled = false; otherAccountButton.textContent = 'Add another account'; }
        tell(error && error.message || 'Could not safely prepare another account login. Try again.', true);
      });
    }
    if (!isSaved(user.id)) {
      showSaveDialog('Save this account before switching?', 'You can keep this account on the device for one-tap switching, or continue without saving it.', 'Save and continue', 'Continue without saving', function () { continueToLogin(); }, function () { continueToLogin(); });
    } else {
      if (window.confirm('Sign out of this account and add another? Your saved account will remain available for one-tap switching.')) continueToLogin();
    }
  }
  function requireSavedAccountReauthentication() {
    function continueToReauth() {
      if (!user) {
        location.assign('/Auth/index.html?reauth=1&next=' + encodeURIComponent('/Account/account-management.html'));
        return;
      }
      Promise.resolve(FX.prepareForAnotherAccountLogin()).then(function () {
        location.assign('/Auth/index.html?reauth=1&next=' + encodeURIComponent('/Account/account-management.html'));
      }).catch(function (error) {
        tell(error && error.message || 'Could not safely prepare sign-in. Try again.', true);
      });
    }
    if (user && !isSaved(user.id)) {
      showSaveDialog('Save your current account first?', 'You are about to sign in to another saved account. Save the current account so you can switch back without entering its login details.', 'Save and continue', 'Continue without saving', continueToReauth, continueToReauth);
    } else {
      continueToReauth();
    }
  }
  function activateAndSwitchSavedAccount(id, revokeUnsavedCurrent) {
    function finishSwitch() {
      if (!FX.activateSavedAccount(id)) {
        requireSavedAccountReauthentication();
        return;
      }
      location.assign('/Account/account-management.html?verifySavedAccount=1');
    }
    if (revokeUnsavedCurrent && user && !isSaved(user.id) && FX.client && FX.client.auth) {
      Promise.resolve(FX.client.auth.signOut({ scope: 'local' })).then(function (result) {
        if (result && result.error) throw result.error;
        finishSwitch();
      }).catch(function (error) { tell(error && error.message || 'Could not safely close the current account session.', true); });
      return;
    }
    finishSwitch();
  }
  function switchSavedAccount(id) {
    if (user && !isSaved(user.id)) {
      showSaveDialog('Save your current account before switching?', 'You are switching to another saved account. Save this current login so you can return to it later without entering your login details.', 'Save and switch', 'Switch without saving', function () { activateAndSwitchSavedAccount(id, false); }, function () { activateAndSwitchSavedAccount(id, true); });
      return;
    }
    activateAndSwitchSavedAccount(id, false);
  }
  function removeSavedAccount(id) {
    var records = FX.getSavedAccounts();
    var record = records.filter(function (item) { return String(item.id) === String(id); })[0];
    if (!record) return;
    var name = record.display_name || record.email || 'this account';
    if (!window.confirm('Remove ' + name + ' from saved accounts on this device? This does not delete the Frnxup account itself.')) return;
    var removingCurrent = !!(user && String(user.id) === String(id));
    try {
      FX.removeSavedAccount(id);
      if (removingCurrent) {
        Promise.resolve(FX.client.auth.signOut({ scope: 'local' })).then(function () { location.assign('/Auth/index.html'); }).catch(function () { location.assign('/Auth/index.html'); });
      } else {
        renderSavedAccounts();
        tell('The saved account was removed from this device. The Frnxup account itself was not deleted.');
      }
    } catch (error) { tell(error && error.message || 'The saved account could not be removed.', true); }
  }
  function removeAllAccounts() {
    if (!window.confirm('Sign out and remove every saved Frnxup account from this device? This will not delete any Frnxup account.')) return;
    try {
      FX.clearSavedAccounts();
      Promise.resolve(FX.client && FX.client.auth ? FX.client.auth.signOut({ scope: 'local' }) : null).then(function () {
        location.assign('/Auth/index.html');
      }).catch(function () { location.assign('/Auth/index.html'); });
    } catch (error) { tell(error && error.message || 'Saved accounts could not be removed.', true); }
  }
  function isSavedSessionVerificationRequired() {
    try { return new URLSearchParams(location.search).get('verifySavedAccount') === '1'; }
    catch (_) { return /(?:^|[?&])verifySavedAccount=1(?:&|$)/.test(location.search || ''); }
  }
  function invalidateSelectedSavedSession(id, reason) {
    var message = 'That saved session has expired or was revoked. Select Sign in again to verify this account. Your other saved accounts are unchanged.';
    return Promise.resolve(FX.client && FX.client.auth ? FX.client.auth.signOut({ scope: 'local' }) : null)
      .catch(function () { return null; })
      .then(function () {
        if (id && typeof FX.clearSavedAccountSession === 'function') FX.clearSavedAccountSession(id);
        user = null; profile = null; loadedPages = [];
        FX.user = null; FX.profile = null;
        var error = new Error(reason || message);
        error.savedSessionInvalid = true;
        throw error;
      });
  }
  function verifySelectedSavedSession(expectedId) {
    if (!expectedId || !FX.client || !FX.client.auth || typeof FX.client.auth.getUser !== 'function') {
      return invalidateSelectedSavedSession(expectedId, 'This saved account could not be verified. Select Sign in again. Your other saved accounts are unchanged.');
    }
    return Promise.resolve(FX.client.auth.getUser()).then(function (result) {
      var verifiedUser = result && result.data && result.data.user;
      var error = result && result.error;
      var errorName = String(error && (error.name || error.code) || '');
      var errorText = String(error && (error.message || error) || '').toLowerCase();
      var status = Number(error && (error.status || error.statusCode) || 0);
      var definitiveAuthFailure = !error || status === 400 || status === 401 || status === 403 ||
        /authsessionmissingerror|invalid.*(jwt|token)|(?:jwt|token).*(invalid|expired)|refresh token.*(not found|invalid|expired|revoked)|session.*(missing|not found|expired)|not authenticated/.test((errorName + ' ' + errorText).toLowerCase());
      if (verifiedUser && String(verifiedUser.id) === String(expectedId)) return verifiedUser;
      if ((verifiedUser && String(verifiedUser.id) !== String(expectedId)) || definitiveAuthFailure) {
        return invalidateSelectedSavedSession(expectedId);
      }
      // A connection failure is not proof that the saved login is invalid.
      // Keep its credentials and allow the user to retry without losing other sessions.
      throw error || new Error('Frnxup could not verify this saved session because of a connection problem.');
    });
  }
  function loadAuthenticatedAccount() {
    return Promise.all([
      Promise.resolve(FX.loadProfile()).catch(function () { return FX.profile || null; }),
      FX.client.from('frnxup_pages').select('id,name,slug,avatar_path,status,created_at,owner_user_id').eq('owner_user_id', user.id).eq('status', 'active').order('created_at', { ascending: false })
    ]).then(function (results) {
      profile = results[0] || FX.profile || {};
      var pagesResult = results[1];
      if (pagesResult.error) throw pagesResult.error;
      loadedPages = pagesResult.data || [];
      renderAccount(); renderSavedAccounts(); renderPages(); hydrateAvatars();
      if (isSaved(user.id)) FX.saveCurrentAccount(profile).then(function () { renderAccount(); renderSavedAccounts(); }).catch(function () {});
      if (isSavedSessionVerificationRequired()) {
        location.replace('/index.html');
        return;
      }
      tell('Your personal account, saved logins and Pages are ready to manage.');
      maybePromptToSaveAccount();
    });
  }
  function load() {
    if (!window.FX || !FX.client) {
      accountHost.innerHTML = '<div class="fx-am-loading">Frnxup could not connect. Refresh this page to try again.</div>';
      pagesHost.innerHTML = '';
      savedHost.innerHTML = '';
      return;
    }
    accountHost.innerHTML = '<div class="fx-am-loading">Loading your Frnxup account…</div>';
    pagesHost.innerHTML = '<div class="fx-am-loading">Loading your Pages…</div>';
    Promise.resolve(FX.loadUser()).then(function (loadedUser) {
      user = loadedUser || FX.user || null;
      if (!user) {
        profile = null; loadedPages = [];
        renderAccount(); renderSavedAccounts(); renderPages(); hydrateAvatars();
        if (isSavedSessionVerificationRequired()) {
          var activeSavedId = typeof FX.getActiveSavedAccountId === 'function' ? FX.getActiveSavedAccountId() : '';
          return invalidateSelectedSavedSession(activeSavedId).catch(function (error) {
            if (error && error.savedSessionInvalid) throw error;
            renderSavedAccounts();
            var connectionError = new Error('Frnxup could not verify this saved session because of a connection problem. Your saved account has not been removed. Check your connection and try again.');
            connectionError.savedSessionNetworkFailure = true;
            throw connectionError;
          });
        }
        return null;
      }
      if (isSavedSessionVerificationRequired()) {
        var expectedId = typeof FX.getActiveSavedAccountId === 'function' ? FX.getActiveSavedAccountId() : '';
        return verifySelectedSavedSession(expectedId).then(function (verifiedUser) {
          user = verifiedUser;
          FX.user = verifiedUser;
          return loadAuthenticatedAccount();
        });
      }
      return loadAuthenticatedAccount();
    }).catch(function (error) {
      if (error && error.savedSessionInvalid) {
        renderAccount(); renderSavedAccounts(); renderPages();
        tell(error.message || 'That saved session has expired or was revoked. Select Sign in again. Your other saved accounts are unchanged.', true);
        return;
      }
      accountHost.innerHTML = '<div class="fx-am-loading">' + esc(error && error.message || 'Your account could not be loaded.') + '</div>';
      pagesHost.innerHTML = '<div class="fx-am-empty"><b>Pages could not be loaded.</b><p>Check your connection and retry.</p><button type="button" class="fx-am-button secondary" id="fx-am-retry">Try again</button></div>';
      var retry = document.getElementById('fx-am-retry');
      if (retry) retry.addEventListener('click', function () { tell(''); load(); });
      renderSavedAccounts();
      tell(error && error.savedSessionNetworkFailure
        ? error.message
        : 'The account list did not load. No account or Page has been changed.', true);
    });
  }
  root.addEventListener('click', function (event) {
    var target = event.target;
    while (target && target !== root && target.nodeType === 1 && !target.getAttribute('data-am-open-page') && !target.getAttribute('data-am-manage-page') && !target.getAttribute('data-am-switch-account') && !target.getAttribute('data-am-reauth-account') && !target.getAttribute('data-am-remove-account')) target = target.parentNode;
    if (!target || target === root) return;
    var switchId = target.getAttribute('data-am-switch-account');
    var reauthId = target.getAttribute('data-am-reauth-account');
    var removeId = target.getAttribute('data-am-remove-account');
    if (switchId) { target.disabled = true; switchSavedAccount(switchId); return; }
    if (reauthId) { requireSavedAccountReauthentication(); return; }
    if (removeId) { removeSavedAccount(removeId); return; }
    var openButton = target.getAttribute('data-am-open-page') ? target : null;
    var manageButton = target.getAttribute('data-am-manage-page') ? target : null;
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
  if (otherAccountButton) otherAccountButton.addEventListener('click', beginAnotherAccountLogin);
  if (removeAllButton) removeAllButton.addEventListener('click', removeAllAccounts);
  load();
})();
