(function () {
  'use strict';
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var currentUserId = null;
  var cachedMatches = [];
  var fbReadyPromise = null;
  var fbInitialized = false;
  var MAX_BATCH = 20;
  var cfg = window.FRNXUP_CONFIG || {};

  function setStatus(message, kind) {
    var host = $('#fx-facebook-status');
    if (!host) return;
    host.className = 'fx-facebook-status' + (kind ? ' is-' + kind : '');
    host.textContent = message;
  }

  function setBusy(button, busy, busyText) {
    if (!button) return;
    if (busy) {
      button.disabled = true;
      button.setAttribute('data-fx-original-text', button.textContent);
      button.textContent = busyText || 'Please wait…';
    } else {
      button.disabled = false;
      var old = button.getAttribute('data-fx-original-text');
      if (old) button.textContent = old;
      button.removeAttribute('data-fx-original-text');
    }
  }

  function edgeCall(body) {
    return window.FX.client.functions.invoke('frnxup-facebook-friends', { body: body }).then(function (result) {
      if (result.error) {
        var error = result.error;
        var context = error.context;
        if (context && typeof context.json === 'function') {
          return context.json().then(function (details) {
            throw new Error(details && details.error ? details.error : error.message || 'The Facebook request failed.');
          }).catch(function (parseError) {
            if (parseError && parseError.message && parseError.message !== 'Unexpected end of JSON input') throw parseError;
            throw new Error(error.message || 'The Facebook request failed.');
          });
        }
        throw new Error(error.message || 'The Facebook request failed.');
      }
      if (result.data && result.data.error) throw new Error(result.data.error);
      return result.data || {};
    });
  }

  function profileUrl(profile) {
    return '/Dashboard/profile.html?id=' + encodeURIComponent(profile.id);
  }

  function makeAvatar(profile) {
    var initials = String(profile.display_name || profile.username || 'F').trim().slice(0, 2).toUpperCase();
    var photoPromise = profile.avatar_path && window.FX.mediaUrl
      ? Promise.resolve(window.FX.mediaUrl(profile.avatar_path)).catch(function () { return ''; })
      : Promise.resolve('');
    return photoPromise.then(function (photo) {
      return '<a class="fx-facebook-match-avatar" href="' + profileUrl(profile) + '" aria-label="View profile">' +
        (photo ? '<img src="' + window.FX.esc(photo) + '" alt="' + window.FX.esc(profile.display_name || 'Frnxup member') + '" loading="lazy" decoding="async" onerror="this.remove()">' : window.FX.esc(initials)) +
        '</a>';
    });
  }

  function setSelectionControls() {
    var checks = Array.prototype.slice.call(document.querySelectorAll('[data-fx-fb-select]'));
    var count = checks.filter(function (el) { return el.checked; }).length;
    var send = $('#fx-facebook-send-selected');
    if (send) {
      send.disabled = count === 0;
      send.textContent = count ? 'Send ' + count + ' request' + (count === 1 ? '' : 's') : 'Send requests';
    }
    var all = $('#fx-facebook-select-all');
    if (all) {
      all.checked = checks.length > 0 && checks.every(function (el) { return el.checked; });
      all.indeterminate = count > 0 && count < checks.length;
    }
  }

  function renderMatchRows(matches, includeSelection) {
    if (!matches || !matches.length) return Promise.resolve('');
    var requestPromise = window.FX.client.from('friend_requests')
      .select('id,sender_id,receiver_id').eq('status', 'pending')
      .or('sender_id.eq.' + currentUserId + ',receiver_id.eq.' + currentUserId);
    var friendshipPromise = window.FX.client.from('friendships')
      .select('user_a,user_b').or('user_a.eq.' + currentUserId + ',user_b.eq.' + currentUserId);
    return Promise.all([requestPromise, friendshipPromise]).then(function (results) {
      var requestResult = results[0];
      var friendshipResult = results[1];
      if (requestResult.error || friendshipResult.error) throw requestResult.error || friendshipResult.error;
      var friendIds = {};
      (friendshipResult.data || []).forEach(function (row) {
        friendIds[row.user_a === currentUserId ? row.user_b : row.user_a] = true;
      });
      var requestsByMember = {};
      (requestResult.data || []).forEach(function (row) {
        requestsByMember[row.sender_id === currentUserId ? row.receiver_id : row.sender_id] = row;
      });
      return Promise.all(matches.map(function (profile) {
        return makeAvatar(profile).then(function (avatarHtml) {
          var request = requestsByMember[profile.id];
          var action = '';
          var checkbox = '';
          if (friendIds[profile.id] || profile.already_friends) {
            action = '<span class="fx-facebook-match-state">Already friends</span>';
          } else if (request && request.sender_id === currentUserId) {
            action = '<button class="button subtle" type="button" data-fx-fb-cancel="' + window.FX.esc(request.id) + '">Cancel request</button>';
          } else if (request) {
            action = '<button class="button primary" type="button" data-fx-fb-accept="' + window.FX.esc(request.id) + '">Accept request</button>';
          } else {
            if (includeSelection) checkbox = '<input class="fx-facebook-match-select" type="checkbox" data-fx-fb-select="' + window.FX.esc(profile.id) + '" aria-label="Select ' + window.FX.esc(profile.display_name || profile.username) + '">';
            action = '<button class="button primary" type="button" data-fx-fb-add="' + window.FX.esc(profile.id) + '">Add friend</button>';
          }
          return '<article class="fx-facebook-match">' + checkbox + avatarHtml +
            '<div class="fx-facebook-match-copy"><b>' + window.FX.esc(profile.display_name || profile.username || 'Frnxup member') + '</b><small>@' + window.FX.esc(profile.username || 'member') + '</small></div>' +
            '<div class="fx-facebook-match-actions"><a class="button subtle" href="' + profileUrl(profile) + '">Profile</a>' + action + '</div></article>';
        });
      })).then(function (rows) { return rows.join(''); });
    });
  }

  function renderMatches(matches, importedCount) {
    cachedMatches = Array.isArray(matches) ? matches : [];
    var panel = $('#fx-facebook-results-card');
    var host = $('#fx-facebook-matches');
    var note = $('#fx-facebook-results-note');
    var tools = $('#fx-facebook-selection-tools');
    if (!panel || !host) return Promise.resolve();
    panel.hidden = false;
    if (note) {
      note.textContent = String(importedCount || 0) + ' eligible Facebook friend(s) were returned; ' + cachedMatches.length + ' discoverable Frnxup account(s) matched. Select up to 20 per batch to send requests.';
    }
    if (!cachedMatches.length) {
      host.innerHTML = '<div class="empty">No eligible Facebook friends matched a discoverable Frnxup account yet. Your Facebook friends must also have used Facebook Login with this same app and allowed the required permission. You can still share a Frnxup invitation below.</div>';
      if (tools) tools.hidden = true;
      return Promise.resolve();
    }
    if (tools) tools.hidden = false;
    return renderMatchRows(cachedMatches, true).then(function (html) {
      host.innerHTML = html;
      setSelectionControls();
    }).catch(function (error) {
      host.innerHTML = '<div class="empty">Friend matches were found, but their request status could not be loaded. ' + window.FX.esc(error.message || '') + '</div>';
    });
  }

  function renderContactMatches(matches) {
    var panel = $('#fx-contact-results-card');
    var host = $('#fx-contact-matches');
    if (!panel || !host) return Promise.resolve();
    panel.hidden = false;
    if (!matches || !matches.length) {
      host.innerHTML = '<div class="empty">None of the selected contacts matched a Frnxup member who has enabled contact discovery. Share a signup invitation with them instead.</div>';
      return Promise.resolve();
    }
    return renderMatchRows(matches, false).then(function (html) {
      host.innerHTML = html;
    }).catch(function (error) {
      host.innerHTML = '<div class="empty">Contact matches were found, but their request status could not be loaded. ' + window.FX.esc(error.message || '') + '</div>';
    });
  }

  function loadStatus() {
    return edgeCall({ action: 'status' }).then(function (data) {
      var connect = $('#fx-facebook-connect');
      var sync = $('#fx-facebook-sync');
      var disconnect = $('#fx-facebook-disconnect');
      var manage = $('#fx-facebook-manage-link');
      if (data.connected) {
        if (connect) connect.hidden = true;
        if (sync) sync.hidden = false;
        if (disconnect) disconnect.hidden = false;
        if (manage) manage.hidden = false;
        setStatus('Facebook is connected. Last synced: ' + (data.last_synced_at ? new Date(data.last_synced_at).toLocaleString() : 'not yet') + '. ' + Number(data.imported_count || 0) + ' eligible friend(s) imported.', 'success');
        return renderMatches(data.matches || [], data.imported_count || 0);
      }
      if (connect) connect.hidden = false;
      if (sync) sync.hidden = true;
      if (disconnect) disconnect.hidden = true;
      if (manage) manage.hidden = false;
      var panel = $('#fx-facebook-results-card');
      if (panel) panel.hidden = true;
      setStatus('Facebook is not connected. Connect to discover eligible Facebook friends who already use Frnxup.', 'info');
    });
  }

  function loadFacebookSDK() {
    if (window.FB) {
      try {
        if (!fbInitialized) {
          window.FB.init({ appId: String(cfg.FACEBOOK_APP_ID), cookie: false, xfbml: false, version: String(cfg.FACEBOOK_GRAPH_VERSION || 'v27.0') });
          fbInitialized = true;
        }
        return Promise.resolve(window.FB);
      } catch (error) { return Promise.reject(error); }
    }
    if (fbReadyPromise) return fbReadyPromise;
    fbReadyPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var timer = window.setTimeout(function () {
        if (!settled) { settled = true; fbReadyPromise = null; reject(new Error('Facebook could not load. Check your internet connection or browser settings.')); }
      }, 18000);
      window.fbAsyncInit = function () {
        try {
          window.FB.init({ appId: String(cfg.FACEBOOK_APP_ID), cookie: false, xfbml: false, version: String(cfg.FACEBOOK_GRAPH_VERSION || 'v27.0') });
          fbInitialized = true;
          if (!settled) { settled = true; window.clearTimeout(timer); resolve(window.FB); }
        } catch (error) {
          if (!settled) { settled = true; window.clearTimeout(timer); fbReadyPromise = null; reject(error); }
        }
      };
      var script = document.createElement('script');
      script.async = true;
      script.defer = true;
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.onerror = function () {
        if (!settled) { settled = true; window.clearTimeout(timer); fbReadyPromise = null; reject(new Error('Facebook SDK could not be loaded. Check whether your browser or network blocks connect.facebook.net.')); }
      };
      document.head.appendChild(script);
    });
    return fbReadyPromise;
  }

  function connectFacebook(button) {
    var appId = String(cfg.FACEBOOK_APP_ID || '').trim();
    if (!/^\d{5,30}$/.test(appId)) {
      setStatus('Facebook is not configured yet. Add your Meta App ID to FACEBOOK_APP_ID in js/config.legacy.js and js/config.js, then deploy the Edge Function secrets.', 'error');
      return;
    }
    if (!window.FB || !fbInitialized) {
      setBusy(button, true, 'Loading Facebook…');
      loadFacebookSDK().then(function () {
        setBusy(button, false);
        setStatus('Facebook is ready. Tap Connect Facebook again to open its authorization window.', 'info');
      }).catch(function (error) {
        fbReadyPromise = null;
        setBusy(button, false);
        setStatus(error.message || 'Facebook could not be opened.', 'error');
      });
      return;
    }
    setBusy(button, true, 'Opening Facebook…');
    // FB.login is called synchronously in the user's click handler so browsers
    // that block unsolicited popups still allow the Meta authorization dialog.
    window.FB.login(function (response) {
      if (!response || !response.authResponse || !response.authResponse.accessToken) {
        setBusy(button, false);
        setStatus('Facebook authorization was cancelled or not granted. You can try again whenever you are ready.', 'error');
        return;
      }
      setStatus('Facebook authorized the connection. Frnxup is checking eligible friends securely…', 'info');
      edgeCall({ action: 'sync', access_token: response.authResponse.accessToken }).then(function (data) {
        setBusy(button, false);
        if (button && button.id === 'fx-facebook-connect') button.hidden = true;
        var sync = $('#fx-facebook-sync');
        var disconnect = $('#fx-facebook-disconnect');
        var manage = $('#fx-facebook-manage-link');
        if (sync) sync.hidden = false;
        if (disconnect) disconnect.hidden = false;
        if (manage) manage.hidden = false;
        setStatus(data.message || 'Facebook friends synced successfully.', data.imported_count ? 'success' : 'info');
        return renderMatches(data.matches || [], data.imported_count || 0);
      }).catch(function (error) {
        setBusy(button, false);
        setStatus(error.message || 'Facebook friends could not be imported. Please try again.', 'error');
      });
    }, { scope: 'public_profile,user_friends', return_scopes: true, auth_type: 'rerequest' });
  }

  function addFriend(memberId, button) {
    setBusy(button, true, 'Sending…');
    window.FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: memberId }).then(function (result) {
      if (result.error) throw result.error;
      window.FX.toast('Friend request sent.');
      return loadStatus();
    }).catch(function (error) {
      setBusy(button, false);
      window.FX.toast(error.message || 'The friend request could not be sent.');
    });
  }

  function sendSelected() {
    var checks = Array.prototype.slice.call(document.querySelectorAll('[data-fx-fb-select]:checked'));
    var ids = checks.map(function (el) { return el.getAttribute('data-fx-fb-select'); }).filter(Boolean).slice(0, MAX_BATCH);
    if (!ids.length) return;
    var button = $('#fx-facebook-send-selected');
    setBusy(button, true, 'Sending requests…');
    var index = 0;
    var sent = 0;
    var failed = 0;
    function next() {
      if (index >= ids.length) {
        setBusy(button, false);
        window.FX.toast(sent + ' friend request(s) sent' + (failed ? '; ' + failed + ' could not be sent.' : '.'));
        return loadStatus();
      }
      var id = ids[index++];
      window.FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id }).then(function (result) {
        if (result.error) failed++; else sent++;
        next();
      }).catch(function () { failed++; next(); });
    }
    next();
  }

  function handleAccept(requestId, button) {
    setBusy(button, true, 'Accepting…');
    window.FX.client.rpc('respond_friend_request', { p_request_id: requestId, p_accept: true }).then(function (result) {
      if (result.error) throw result.error;
      window.FX.toast('Friend request accepted.');
      return loadStatus();
    }).catch(function (error) {
      setBusy(button, false);
      window.FX.toast(error.message || 'The friend request could not be accepted.');
    });
  }

  function handleCancel(requestId, button) {
    setBusy(button, true, 'Cancelling…');
    window.FX.client.from('friend_requests').delete().eq('id', requestId).eq('sender_id', currentUserId).eq('status', 'pending').then(function (result) {
      if (result.error) throw result.error;
      window.FX.toast('Friend request cancelled.');
      return loadStatus();
    }).catch(function (error) {
      setBusy(button, false);
      window.FX.toast(error.message || 'The friend request could not be cancelled.');
    });
  }

  function disconnectFacebook(button) {
    if (!window.confirm('Disconnect Facebook from Frnxup? Your imported Facebook match data will be deleted. Your existing Frnxup friendships and pending friend requests will remain.')) return;
    setBusy(button, true, 'Disconnecting…');
    edgeCall({ action: 'disconnect' }).then(function () {
      setBusy(button, false);
      window.FX.toast('Facebook disconnected. Your imported Facebook data has been removed.');
      return loadStatus();
    }).catch(function (error) {
      setBusy(button, false);
      setStatus(error.message || 'Facebook could not be disconnected.', 'error');
    });
  }

  function inviteUrl() {
    var origin = window.location.origin || (window.location.protocol + '//' + window.location.host);
    return origin + '/Auth/signup.html?source=facebook-friends-invite';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', 'readonly');
        field.style.position = 'absolute';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        field.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(field);
        if (ok) resolve(); else reject(new Error('Copy was not available in this browser.'));
      } catch (error) { reject(error); }
    });
  }

  function shareInvite() {
    var url = inviteUrl();
    var payload = { title: 'Join me on Frnxup', text: 'Let’s connect on Frnxup. Create your account and find me there.', url: url };
    if (navigator.share) {
      navigator.share(payload).then(function () {
        window.FX.toast('Invitation shared.');
      }).catch(function (error) {
        if (error && error.name !== 'AbortError') copyText(url).then(function () { window.FX.toast('Invitation link copied.'); }).catch(function () { window.FX.toast('Share this link: ' + url); });
      });
    } else {
      copyText(url).then(function () { window.FX.toast('Frnxup signup link copied. Share it with your friends.'); })
        .catch(function () { window.FX.toast('Share this Frnxup signup link: ' + url); });
    }
  }

  function setContactStatus(message, kind) {
    var host = $('#fx-contact-status');
    if (!host) return;
    host.textContent = message;
    host.className = kind ? 'is-' + kind : '';
  }

  function loadContactPreference() {
    var toggle = $('#fx-contact-discoverable');
    if (!toggle) return Promise.resolve();
    return window.FX.client.from('frnxup_contact_discovery_preferences')
      .select('enabled').eq('user_id', currentUserId).maybeSingle()
      .then(function (result) {
        if (result.error) throw result.error;
        toggle.checked = !!(result.data && result.data.enabled);
      }).catch(function (error) {
        setContactStatus('Your contact discovery preference could not be loaded: ' + (error.message || ''), 'error');
      });
  }

  function updateContactPreference(toggle) {
    var previous = !toggle.checked;
    toggle.disabled = true;
    window.FX.client.rpc('frnxup_set_contact_discovery_enabled', { p_enabled: toggle.checked }).then(function (result) {
      if (result.error) throw result.error;
      setContactStatus(toggle.checked ? 'People can now find you using your verified email or phone when they choose contacts.' : 'Contact discovery is off. People will no longer find you through this feature.', 'success');
    }).catch(function (error) {
      toggle.checked = previous;
      setContactStatus(error.message || 'Your contact discovery setting could not be saved.', 'error');
    }).then(function () { toggle.disabled = false; });
  }

  function chooseContacts(button) {
    if (!navigator.contacts || typeof navigator.contacts.select !== 'function') {
      setContactStatus('This browser does not support the device Contacts Picker. Use Share Frnxup invitation instead, or try a supported mobile browser over HTTPS.', 'info');
      return;
    }
    setBusy(button, true, 'Opening contacts…');
    var picker;
    try { picker = navigator.contacts.select(['email', 'tel'], { multiple: true }); }
    catch (error) { setBusy(button, false); setContactStatus(error.message || 'The contacts picker could not be opened.', 'error'); return; }
    Promise.resolve(picker).then(function (contacts) {
      var emails = [];
      var phones = [];
      (contacts || []).forEach(function (contact) {
        (Array.isArray(contact.email) ? contact.email : contact.email ? [contact.email] : []).forEach(function (value) {
          var email = String(value || '').trim().toLowerCase();
          if (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) emails.push(email);
        });
        (Array.isArray(contact.tel) ? contact.tel : contact.tel ? [contact.tel] : []).forEach(function (value) {
          var phone = String(value || '').replace(/[^0-9]/g, '');
          if (phone.length >= 7 && phone.length <= 15) phones.push(phone);
        });
      });
      emails = Array.from(new Set(emails)).slice(0, 100);
      phones = Array.from(new Set(phones)).slice(0, 100);
      if (!emails.length && !phones.length) throw new Error('The selected contacts did not include usable email addresses or phone numbers.');
      setContactStatus('Checking ' + (emails.length + phones.length) + ' selected contact detail(s) securely…', 'info');
      return edgeCall({ action: 'match_contacts', emails: emails, phones: phones }).then(function (data) {
        setContactStatus(data.message || 'Contact matching is complete.', data.matched_count ? 'success' : 'info');
        return renderContactMatches(data.matches || []);
      });
    }).catch(function (error) {
      if (error && error.name === 'AbortError') setContactStatus('Contact selection was cancelled.', 'info');
      else setContactStatus(error.message || 'Contacts could not be checked. Please try again.', 'error');
    }).then(function () { setBusy(button, false); });
  }

  function initialize() {
    var connect = $('#fx-facebook-connect');
    var sync = $('#fx-facebook-sync');
    var disconnect = $('#fx-facebook-disconnect');
    var send = $('#fx-facebook-send-selected');
    var share = $('#fx-facebook-share-invite');
    var contactButton = $('#fx-find-contact-friends');
    var contactToggle = $('#fx-contact-discoverable');
    var appId = String(cfg.FACEBOOK_APP_ID || '').trim();
    if (!/^\d{5,30}$/.test(appId)) {
      setStatus('Facebook connection needs your Meta App ID and server secrets before it can be enabled. See README-FACEBOOK-FRIEND-DISCOVERY.md in the patch ZIP.', 'info');
      if (connect) connect.title = 'Configure the Meta App ID to enable Facebook connection';
    }

    window.FX.loadUser().then(function () {
      if (!window.FX.user) {
        setStatus('Sign in to Frnxup to connect Facebook and manage friend matches.', 'info');
        if (connect) { connect.disabled = true; connect.textContent = 'Sign in to continue'; }
        var signup = $('#fx-facebook-connect-note');
        if (signup) signup.innerHTML = 'Your Facebook connection is linked to your signed-in Frnxup account. <a href="/Auth/index.html?next=%2FFriends%2Ffacebook-friends.html">Sign in</a> to continue.';
        return;
      }
      currentUserId = window.FX.user.id;
      if (/^\d{5,30}$/.test(String(cfg.FACEBOOK_APP_ID || '').trim())) {
        loadFacebookSDK().catch(function () { /* SDK loading errors are shown when the user connects. */ });
      }
      if (!window.FX.client) {
        setStatus('Frnxup could not connect to its account service. Refresh the page and try again.', 'error');
        return;
      }
      loadStatus().catch(function (error) {
        setStatus(error.message || 'Your Facebook connection status could not be loaded.', 'error');
      });
      loadContactPreference();
    }).catch(function (error) {
      setStatus(error.message || 'Frnxup could not check your login. Please refresh.', 'error');
    });

    if (connect) connect.addEventListener('click', function () { connectFacebook(connect); });
    if (sync) sync.addEventListener('click', function () { connectFacebook(sync); });
    if (disconnect) disconnect.addEventListener('click', function () { disconnectFacebook(disconnect); });
    if (send) send.addEventListener('click', sendSelected);
    if (share) share.addEventListener('click', shareInvite);
    if (contactButton) {
      if (!navigator.contacts || typeof navigator.contacts.select !== 'function') {
        contactButton.disabled = true;
        contactButton.textContent = 'Contacts not supported here';
        setContactStatus('This browser does not provide a Contacts Picker. You can still share the Frnxup signup invitation below.');
      } else contactButton.addEventListener('click', function () { chooseContacts(contactButton); });
    }
    if (contactToggle) contactToggle.addEventListener('change', function () { updateContactPreference(contactToggle); });

    document.addEventListener('change', function (event) {
      var target = event.target;
      if (target && target.id === 'fx-facebook-select-all') {
        var checks = Array.prototype.slice.call(document.querySelectorAll('[data-fx-fb-select]'));
        var eligible = target.checked ? checks.slice(0, MAX_BATCH) : [];
        checks.forEach(function (item) { item.checked = eligible.indexOf(item) !== -1; });
        if (target.checked && checks.length > MAX_BATCH) window.FX.toast('Select all chose the first ' + MAX_BATCH + ' matches. Send another batch for the remaining people.');
        setSelectionControls();
      } else if (target && target.hasAttribute('data-fx-fb-select')) {
        var selected = document.querySelectorAll('[data-fx-fb-select]:checked');
        if (selected.length > MAX_BATCH) {
          target.checked = false;
          window.FX.toast('You can send up to ' + MAX_BATCH + ' friend requests in one batch.');
        }
        setSelectionControls();
      }
    });

    document.addEventListener('click', function (event) {
      var target = event.target;
      while (target && target !== document && !(target.tagName && target.tagName.toLowerCase() === 'button')) target = target.parentNode;
      if (!target || target === document) return;
      if (target.getAttribute('data-fx-fb-add')) addFriend(target.getAttribute('data-fx-fb-add'), target);
      else if (target.getAttribute('data-fx-fb-accept')) handleAccept(target.getAttribute('data-fx-fb-accept'), target);
      else if (target.getAttribute('data-fx-fb-cancel')) handleCancel(target.getAttribute('data-fx-fb-cancel'), target);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
})();
