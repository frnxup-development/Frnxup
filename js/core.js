(() => {
  const cfg = window.FRNXUP_CONFIG || {};
  const configured = !!(cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes('YOUR-PROJECT') && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes('YOUR_'));
  const REMEMBER_DEVICE_KEY = 'frnxup_remember_device';
  const SAVED_ACCOUNTS_KEY = 'frnxup_saved_accounts_v1';
  const ACTIVE_ACCOUNT_KEY = 'frnxup_active_saved_account_v1';
  const SAVED_SESSION_PREFIX = 'frnxup_saved_account_session_v1_';
  function readSavedAccountIndex() {
    try { const parsed = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || '[]'); return Array.isArray(parsed) ? parsed : []; }
    catch (_) { return []; }
  }
  function writeSavedAccountIndex(records) { try { localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(records || [])); return true; } catch (_) { return false; } }
  function savedAccountRecord(id) { return readSavedAccountIndex().find(record => String(record.id) === String(id)) || null; }
  function isSavedAccountId(id) { return !!(id && savedAccountRecord(id)); }
  function activeSavedAccountId() { try { return localStorage.getItem(ACTIVE_ACCOUNT_KEY) || ''; } catch (_) { return ''; } }
  function savedAccountStorageKey(id, key) { return `${SAVED_SESSION_PREFIX}${String(id)}:${String(key || '')}`; }
  function parseStoredSession(value) { try { const parsed = typeof value === 'string' ? JSON.parse(value) : value; return parsed?.user?.id ? parsed : null; } catch (_) { return null; } }
  function removeSavedAccountStorage(id) {
    const prefix = `${SAVED_SESSION_PREFIX}${String(id)}:`;
    try { for (let i = localStorage.length - 1; i >= 0; i--) { const key = localStorage.key(i); if (key && key.indexOf(prefix) === 0) localStorage.removeItem(key); } } catch (_) {}
  }
  function clearLegacyAuthStorage(key) { try { if (key) localStorage.removeItem(key); } catch (_) {} try { if (key) sessionStorage.removeItem(key); } catch (_) {} }
  // Each explicitly saved account has an isolated Supabase storage namespace.
  // Only refreshable auth sessions are stored; passwords are never persisted.
  const authStorage = {
    getItem(key) {
      try {
        const activeId = activeSavedAccountId();
        if (activeId && isSavedAccountId(activeId)) return localStorage.getItem(savedAccountStorageKey(activeId, key));
        if (activeId) localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
        const choice = localStorage.getItem(REMEMBER_DEVICE_KEY);
        const localValue = localStorage.getItem(key);
        const sessionValue = sessionStorage.getItem(key);
        const legacy = choice === '1' ? localValue : choice === '0' ? sessionValue : (localValue !== null ? localValue : sessionValue);
        const parsed = parseStoredSession(legacy);
        if (parsed && isSavedAccountId(parsed.user.id)) {
          localStorage.setItem(savedAccountStorageKey(parsed.user.id, key), legacy);
          localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(parsed.user.id));
          clearLegacyAuthStorage(key);
        }
        return legacy;
      } catch (_) { return null; }
    },
    setItem(key, value) {
      try {
        const parsed = parseStoredSession(value);
        const userId = parsed?.user?.id || null;
        if (userId && isSavedAccountId(userId)) {
          localStorage.setItem(savedAccountStorageKey(userId, key), value);
          localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(userId));
          try { sessionStorage.removeItem(key); } catch (_) {}
          try { localStorage.removeItem(key); } catch (_) {}
          return;
        }
        const activeId = activeSavedAccountId();
        if (!userId && activeId && isSavedAccountId(activeId)) { localStorage.setItem(savedAccountStorageKey(activeId, key), value); return; }
        if (activeId && userId && String(activeId) !== String(userId)) localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
        const remember = localStorage.getItem(REMEMBER_DEVICE_KEY) === '1';
        const target = remember ? localStorage : sessionStorage;
        const other = remember ? sessionStorage : localStorage;
        target.setItem(key, value); other.removeItem(key);
      } catch (_) {}
    },
    removeItem(key) {
      try {
        const activeId = activeSavedAccountId();
        if (activeId && isSavedAccountId(activeId)) {
          localStorage.removeItem(savedAccountStorageKey(activeId, key));
          if (/-auth-token$/.test(String(key || ''))) localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
          return;
        }
      } catch (_) {}
      clearLegacyAuthStorage(key);
    }
  };

  // Observe Supabase transport failures globally as well as inside each widget.
  // Local components still classify individual 401/403/404 responses themselves.
  const observedFetch = async (input, init) => {
    const requestUrl = typeof input === 'string' ? input : (input?.url || '');
    const isSupabaseRequest = !!cfg.SUPABASE_URL && requestUrl.startsWith(cfg.SUPABASE_URL);
    try {
      const response = await window.fetch(input, init);
      if (isSupabaseRequest && (response.status >= 500 || response.status === 429)) {
        window.__frnxupTransportFailed = true;
        window.FXStates?.banner('server', 'Frnxup is having trouble responding. Some content may be temporarily unavailable.');
      } else if (isSupabaseRequest && response.ok && window.__frnxupTransportFailed) {
        window.__frnxupTransportFailed = false;
        window.FXStates?.banner('online', 'Connection restored. Frnxup is responding again.', 3500);
      }
      return response;
    } catch (error) {
      if (isSupabaseRequest) {
        window.__frnxupTransportFailed = true;
        window.FXStates?.banner(navigator.onLine === false ? 'offline' : 'connection', navigator.onLine === false ? 'You are offline. Frnxup will retry when your connection returns.' : 'Frnxup could not reach its service. Check your connection and try again.');
      }
      throw error;
    }
  };
  const client = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
    auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    global: { fetch: observedFetch }
  }) : null;

  // A member's saved session is read locally first so the app does not wait for
  // profile/settings requests before opening the page. Supabase RLS still
  // validates every protected data request on the server.
  const authStorageKey = (() => {
    try { return `sb-${new URL(cfg.SUPABASE_URL).hostname.split('.')[0]}-auth-token`; }
    catch (_) { return null; }
  })();

  function readStoredSession() {
    if (!authStorageKey) return null;
    try {
      const raw = authStorage.getItem(authStorageKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.access_token && parsed.user ? parsed : null;
    } catch (_) { return null; }
  }

  function tokenIsFresh(session, minimumSeconds = 15) {
    const token = session?.access_token;
    if (!token) return false;
    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) return false;
      const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
      const exp = Number(payload.exp || session.expires_at || 0);
      return Number.isFinite(exp) && exp > (Date.now() / 1000) + minimumSeconds;
    } catch (_) { return false; }
  }

  function withTimeout(task, milliseconds, fallback = null) {
    return new Promise(resolve => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; resolve(fallback); }
      }, milliseconds);
      Promise.resolve(task).then(value => {
        if (!settled) { settled = true; clearTimeout(timer); resolve(value); }
      }).catch(() => {
        if (!settled) { settled = true; clearTimeout(timer); resolve(fallback); }
      });
    });
  }

  // Every member-facing page is private. Authentication and administration pages remain public entry points.
  function requiresAccountSession(pathname) {
    const path = String(pathname || '/');
    // Language preferences are safe to configure without signing in. Keep this
    // page public while still allowing signed-in visitors to sync their choice.
    if (path === '/language.html' || path.endsWith('/language.html') || path === '/Account/account-management.html') return false;
    return !(path === '/Auth' || path.startsWith('/Auth/') || path === '/Admin' || path.startsWith('/Admin/'));
  }
  const isChallengeArenaPage = () => /\/Edu-Afrika\/challenges\.html$/.test(location.pathname);
  function loginDestination() {
    const next = location.pathname + location.search + location.hash;
    return `/Auth/index.html?next=${encodeURIComponent(next || '/')}`;
  }
  function safeNextPath() {
    return location.pathname + location.search + location.hash;
  }
  async function mfaSessionReadyForDatabase() {
    if (!client?.auth?.mfa?.getAuthenticatorAssuranceLevel) return true;
    try {
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (sessionError || !sessionData?.session?.user) return true;
      const { data: aal, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      // This is only a UI preflight. Supabase RLS is the authoritative MFA
      // enforcement layer. A disabled/unavailable optional MFA endpoint must
      // never block accounts that have not enrolled a verified factor.
      if (error || !aal) return true;
      return !(aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2');
    } catch (_) { return true; }
  }
  const mediaUrlPathByUrl = new Map();
  const profileAvatarUrlCache = new Map();
  const profileAvatarUrlInflight = new Map();
  const FX = {
    client, configured, user: null, profile: null, settings: {},
    qs: (selector, rootNode = document) => rootNode.querySelector(selector),
    qsa: (selector, rootNode = document) => [...rootNode.querySelectorAll(selector)],
    esc: value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])),
    toast(message) {
      let el = document.getElementById('fx-toast');
      if (!el) { el = document.createElement('div'); el.id = 'fx-toast'; el.className = 'toast'; document.body.append(el); }
      el.textContent = message; el.classList.add('show'); clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
    },
    time(value) { if (!value) return ''; const date = new Date(value); return isNaN(+date) ? '' : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); },
    relative(value) { if (!value) return ''; const elapsed = Math.max(0, Date.now() - new Date(value).getTime()); const minutes = Math.floor(elapsed / 60000); if (minutes < 1) return 'just now'; if (minutes < 60) return `${minutes}m ago`; const hours = Math.floor(minutes / 60); if (hours < 24) return `${hours}h ago`; return `${Math.floor(hours / 24)}d ago`; },
    async loadSettings() {
      if (!client) return this.settings;
      if (!(await mfaSessionReadyForDatabase())) return this.settings;
      if (this._settingsLoaded) return this.settings;
      if (this._settingsPromise) return this._settingsPromise;
      this._settingsPromise = (async () => {
        const result = await withTimeout(client.from('site_settings').select('key,value'), 2500, null);
        if (result && !result.error) {
          this.settings = Object.fromEntries((result.data || []).map(item => [item.key, item.value]));
          this._settingsLoaded = true;
        }
        return this.settings;
      })();
      try { return await this._settingsPromise; }
      finally { this._settingsPromise = null; }
    },
    enabled(key) { return this.settings[key] !== false; },
    async session() { if (!client) return null; const { data, error } = await client.auth.getSession(); return error ? null : (data.session || null); },
    getRememberDevice() {
      try {
        const choice = localStorage.getItem(REMEMBER_DEVICE_KEY);
        if (choice === '1') return true;
        if (choice === '0') return false;
        const projectRef = new URL(cfg.SUPABASE_URL).hostname.split('.')[0];
        return !!localStorage.getItem(`sb-${projectRef}-auth-token`);
      } catch (_) { return false; }
    },
    setRememberDevice(remember) {
      try { localStorage.setItem(REMEMBER_DEVICE_KEY, remember ? '1' : '0'); } catch (_) {}
    },
    getSavedAccounts() { return readSavedAccountIndex().slice(); },
    isAccountSaved(id) { return isSavedAccountId(id); },
    getActiveSavedAccountId() { return activeSavedAccountId(); },
    clearSavedAccountSession(id) {
      if (!id) return false;
      removeSavedAccountStorage(id);
      if (activeSavedAccountId() === String(id)) { try { localStorage.removeItem(ACTIVE_ACCOUNT_KEY); } catch (_) {} }
      return true;
    },
    hasSavedAccountSession(id) {
      if (!id || !authStorageKey) return false;
      try { const saved = parseStoredSession(localStorage.getItem(savedAccountStorageKey(id, authStorageKey))); return !!(saved?.refresh_token && saved?.user?.id === id); }
      catch (_) { return false; }
    },
    async saveCurrentAccount(profileOverride = null) {
      if (!client) throw new Error('Frnxup is not connected. Please refresh and try again.');
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      const session = data?.session;
      const accountUser = session?.user;
      if (!accountUser?.id || !session.refresh_token) throw new Error('Your active login could not be saved. Please sign in again.');
      const existing = savedAccountRecord(accountUser.id);
      const meta = accountUser.user_metadata || {};
      const profile = profileOverride || this.profile || {};
      const record = {
        id: String(accountUser.id), email: accountUser.email || existing?.email || '',
        display_name: profile.display_name || profile.full_name || profile.username || meta.display_name || meta.full_name || meta.name || accountUser.email || 'Frnxup account',
        username: profile.username || meta.username || existing?.username || '',
        avatar_path: profile.avatar_path || meta.avatar_path || existing?.avatar_path || '',
        avatar_url: profile.avatar_url || meta.avatar_url || existing?.avatar_url || '',
        created_at: existing?.created_at || new Date().toISOString(), last_used_at: new Date().toISOString()
      };
      const records = readSavedAccountIndex().filter(item => String(item.id) !== String(accountUser.id));
      records.unshift(record);
      try {
        localStorage.setItem(savedAccountStorageKey(accountUser.id, authStorageKey), JSON.stringify(session));
        if (!writeSavedAccountIndex(records)) throw new Error('Your browser could not save the account list. Check that site storage is enabled.');
        localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(accountUser.id));
        clearLegacyAuthStorage(authStorageKey);
        this.user = accountUser; this.sessionPresent = true; this._fastSessionReady = true;
        return record;
      } catch (error) {
        try { localStorage.removeItem(savedAccountStorageKey(accountUser.id, authStorageKey)); } catch (_) {}
        throw error;
      }
    },
    activateSavedAccount(id) {
      if (!isSavedAccountId(id) || !authStorageKey) return false;
      try {
        const saved = parseStoredSession(localStorage.getItem(savedAccountStorageKey(id, authStorageKey)));
        if (!saved?.refresh_token || saved?.user?.id !== id) return false;
        localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(id));
        clearLegacyAuthStorage(authStorageKey);
        this.setActivePage(null, true);
        const records = readSavedAccountIndex();
        records.forEach(record => { if (String(record.id) === String(id)) record.last_used_at = new Date().toISOString(); });
        writeSavedAccountIndex(records);
        return true;
      } catch (_) { return false; }
    },
    removeSavedAccount(id) {
      if (!id) return false;
      const records = readSavedAccountIndex();
      const next = records.filter(record => String(record.id) !== String(id));
      if (next.length === records.length) return false;
      removeSavedAccountStorage(id);
      if (activeSavedAccountId() === String(id)) { try { localStorage.removeItem(ACTIVE_ACCOUNT_KEY); } catch (_) {} clearLegacyAuthStorage(authStorageKey); }
      if (!writeSavedAccountIndex(next)) throw new Error('Your saved account list could not be updated.');
      return true;
    },
    clearSavedAccounts() {
      const records = readSavedAccountIndex();
      records.forEach(record => removeSavedAccountStorage(record.id));
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) { const key = localStorage.key(i); if (key && key.indexOf(SAVED_SESSION_PREFIX) === 0) localStorage.removeItem(key); }
        localStorage.removeItem(SAVED_ACCOUNTS_KEY); localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      } catch (_) {}
      clearLegacyAuthStorage(authStorageKey); this.setActivePage(null, true);
      return true;
    },
    async prepareForAnotherAccountLogin() {
      if (!client?.auth) throw new Error('Frnxup authentication is unavailable. Refresh and try again.');
      const savedCurrent = !!(this.user && isSavedAccountId(this.user.id));
      if (savedCurrent) {
        const { data } = await client.auth.getSession();
        if (data?.session?.refresh_token) localStorage.setItem(savedAccountStorageKey(this.user.id, authStorageKey), JSON.stringify(data.session));
        // Do not revoke the refresh token for a saved account; the next page
        // restores it from its isolated namespace when the user selects it.
        try { localStorage.removeItem(ACTIVE_ACCOUNT_KEY); } catch (_) {}
        clearLegacyAuthStorage(authStorageKey);
      } else {
        try { localStorage.removeItem(ACTIVE_ACCOUNT_KEY); } catch (_) {}
        const result = await client.auth.signOut({ scope: 'local' });
        if (result?.error) throw result.error;
        clearLegacyAuthStorage(authStorageKey);
      }
      this.setActivePage(null, true);
      this.user = null; this.profile = null; this.sessionPresent = false; this._fastSessionReady = false; this._profileLoadedUserId = null;
      return true;
    },
    async checkSessionFast() {
      if (!client) return null;
      if (this._fastSessionReady && this.user) return this.user;

      // Most returning members are authenticated by a still-valid saved token.
      // Reading it locally avoids a blocking network round-trip on mobile.
      const cached = readStoredSession();
      if (cached && tokenIsFresh(cached)) {
        this.user = cached.user;
        this.profile = null;
        this.sessionPresent = true;
        this._fastSessionReady = true;
        // Let Supabase complete initialization/refresh in the background.
        withTimeout(client.auth.getSession(), 5000, null).then(result => {
          if (result?.data?.session?.user) {
            this.user = result.data.session.user;
            this.sessionPresent = true;
          } else if (result && !result.data?.session) {
            this.user = null;
            this.profile = null;
            this.sessionPresent = false;
            if (requiresAccountSession(location.pathname) && !isChallengeArenaPage() && !FX._forcedAccessRedirect) location.replace(loginDestination());
          }
        });
        return this.user;
      }

      // First-time visitors and near-expired sessions may need Supabase to
      // initialize or refresh the session. Never leave the screen waiting forever.
      const result = await withTimeout(client.auth.getSession(), 6500, null);
      const session = result?.data?.session || null;
      if (session?.user && tokenIsFresh(session, 5)) {
        this.user = session.user;
        this.profile = null;
        this.sessionPresent = true;
        this._fastSessionReady = true;
        return this.user;
      }
      this.user = null;
      this.profile = null;
      this.sessionPresent = false;
      return null;
    },
    startPresence() {
      if (!client || !this.user || typeof client.channel !== 'function') return null;
      if (this._presenceChannel && this._presenceUserId === this.user.id) return this._presenceChannel;
      this.stopPresence();
      const userId = this.user.id;
      const channel = client.channel('frnxup-online-presence', { config: { presence: { key: userId } } });
      this._presenceChannel = channel;
      this._presenceUserId = userId;
      if (channel && typeof channel.on === 'function') {
        const notify = () => { try { document.dispatchEvent(new Event('frnxup:presence-sync')); } catch (_) {} };
        channel.on('presence', { event: 'sync' }, notify);
        channel.on('presence', { event: 'join' }, notify);
        channel.on('presence', { event: 'leave' }, notify);
      }
      channel.subscribe(status => {
        if (status === 'SUBSCRIBED') {
          Promise.resolve(channel.track({ user_id: userId, online_at: new Date().toISOString() })).catch(() => {});
        }
      });
      return channel;
    },
    stopPresence() {
      const channel = this._presenceChannel;
      this._presenceChannel = null;
      this._presenceUserId = null;
      if (channel && client && typeof client.removeChannel === 'function') {
        try { client.removeChannel(channel); } catch (_) { try { channel.unsubscribe(); } catch (ignore) {} }
      }
    },
    async loadUser() {
      if (!client) return null;
      if (this.user && this._fastSessionReady) {
        // Return the authenticated member immediately. Profile/settings hydrate
        // in the background so mobile users can start using the page sooner.
        this.startPresence();
        this.loadProfile().catch(() => {});
        return this.user;
      }
      if (this._loadUserPromise) return this._loadUserPromise;

      this._loadUserPromise = (async () => {
        const user = await this.checkSessionFast();
        if (user) {
          this.startPresence();
          this.loadProfile().catch(() => {});
        }
        return user;
      })();
      try { return await this._loadUserPromise; }
      finally { this._loadUserPromise = null; }
    },
    accountRestrictionMessage(status) {
      if (status === 'banned') return 'This account is banned from using Frnxup, contact Frnxup support at frnxup@gmail.com.';
      if (status === 'suspended') return 'This account has been suspended by Frnxup administrators. Submit an appeal at /Auth/appeal.html or contact Frnxup support at frnxup@gmail.com.';
      return 'This account cannot currently access Frnxup. Contact support at frnxup@gmail.com.';
    },
    async blockRestrictedAccount(status) {
      const state = status === 'banned' ? 'banned' : 'suspended';
      this._forcedAccessRedirect = true;
      this.user = null;
      this.profile = null;
      this.sessionPresent = false;
      this._fastSessionReady = false;
      this._profileLoadedUserId = null;
      try { sessionStorage.setItem('frnxup_account_restricted', state); } catch (_) {}
      try { if (client) await client.auth.signOut(); } catch (_) {}
      const target = `/Auth/index.html?accountStatus=${encodeURIComponent(state)}`;
      if (!(location.pathname === '/Auth/index.html' && new URLSearchParams(location.search).get('accountStatus') === state)) {
        location.replace(target);
      }
      return null;
    },
    async verifyAccountStatus() {
      if (!client || !this.user) return null;
      const userId = this.user.id;
      const { data, error } = await client.from('profiles').select('account_status').eq('id', userId).maybeSingle();
      if (error || !data) return null;
      if (data.account_status !== 'active') return this.blockRestrictedAccount(data.account_status);
      return data.account_status;
    },
    async loadProfile() {
      if (!client || !this.user) return null;
      // Never issue profile reads on an AAL1 session when the account has
      // opted into MFA. This also protects background callers of loadProfile.
      if (!(await mfaSessionReadyForDatabase())) return null;
      const userId = this.user.id;
      if (this._profileLoadedUserId === userId) return this.profile;
      if (this._profilePromise && this._profilePromiseUserId === userId) return this._profilePromise;

      this._profilePromiseUserId = userId;
      this._profilePromise = (async () => {
        const [result] = await Promise.all([
          withTimeout(client.from('profiles').select('*').eq('id', userId).maybeSingle(), 2500, null),
          this.loadSettings()
        ]);
        if (this.user?.id === userId) {
          this.profile = result && !result.error ? (result.data || null) : null;
          if (result) this._profileLoadedUserId = userId;
          if (this.profile?.account_status && this.profile.account_status !== 'active') {
            await this.blockRestrictedAccount(this.profile.account_status);
            return null;
          }
        }
        return this.profile;
      })();

      try { return await this._profilePromise; }
      finally {
        if (this._profilePromiseUserId === userId) {
          this._profilePromise = null;
          this._profilePromiseUserId = null;
        }
      }
    },
    async requireAuth() {
      const user = await this.loadUser();
      if (!user) {
        this.showAuthNotice('Please sign in to use this feature.');
        return null;
      }
      return user;
    },
    showAuthNotice(message, destination = '/Auth/index.html') {
      const main = document.querySelector('main');
      if (!main) return;
      let notice = document.getElementById('fx-auth-notice');
      if (!notice) {
        notice = document.createElement('div');
        notice.id = 'fx-auth-notice';
        notice.className = 'auth-state-notice';
        main.prepend(notice);
      }
      const next = encodeURIComponent(location.pathname + location.search + location.hash);
      const href = destination.includes('?') ? destination : `${destination}?next=${next}`;
      notice.textContent = '';
      const text = document.createElement('span');
      text.textContent = `${message} `;
      const link = document.createElement('a');
      link.href = href;
      link.textContent = 'Sign in';
      notice.append(text, link);
    },
    async trackActivity(action, entityType = null, entityId = null, details = {}) {
      if (!client || !this.user) return false;
      try {
        const { error } = await client.rpc('frnxup_log_activity', {
          p_action: String(action || 'activity').slice(0, 48),
          p_entity_type: entityType ? String(entityType).slice(0, 48) : null,
          p_entity_id: entityId == null ? null : String(entityId).slice(0, 160),
          p_details: details && typeof details === 'object' ? details : {}
        });
        return !error;
      } catch (_) { return false; }
    },
    async invoke(name, body) {
      if (!client) throw new Error('Connect your Frnxup Supabase project first. See README.md.');
      const { data, error } = await client.functions.invoke(name, { body });
      if (error) {
        let message = error.message || 'The server request failed.';
        let detail = null;
        try { detail = await error.context?.json(); if (detail?.error) message = detail.error; } catch (_) {}
        // Preserve safe diagnostic fields so the Admin login can display database lookup details.
        const thrown = new Error(message);
        if (detail && typeof detail === 'object') {
          thrown.code = detail.code || null;
          thrown.diagnostics = detail.database_error || null;
          thrown.project_ref = detail.project_ref || null;
          thrown.auth_user_id = detail.auth_user_id || null;
          thrown.server_detail = detail;
        }
        throw thrown;
      }
      if (data?.error) throw new Error(data.error);
      return data;
    },
    async upload(file, folder = 'posts') {
      if (!this.enabled('uploads_enabled')) throw new Error('Media uploads are temporarily disabled by Frnxup administrators.');
      if (!client || !this.user) throw new Error('Please sign in first.');
      if (!file) return null;
      const limits = { avatars: 5 * 1024 * 1024, covers: 12 * 1024 * 1024, 'pages-avatar': 5 * 1024 * 1024, 'pages-cover': 12 * 1024 * 1024, messages: 30 * 1024 * 1024, statuses: 60 * 1024 * 1024, posts: 100 * 1024 * 1024, market: 15 * 1024 * 1024, verification: 10 * 1024 * 1024, ads: 50 * 1024 * 1024 };
      const max = limits[folder] || 30 * 1024 * 1024;
      if (file.size > max) throw new Error(`File is too large. The limit for ${folder} is ${Math.round(max / 1024 / 1024)} MB.`);
      const type = file.type || '';
      if (['avatars', 'covers', 'pages-avatar', 'pages-cover'].includes(folder) && !type.startsWith('image/')) throw new Error('Please select an image file.');
      if (['posts', 'statuses'].includes(folder) && !(type.startsWith('image/') || type.startsWith('video/'))) throw new Error('Please select an image or video file.');
      if (folder === 'market' && !type.startsWith('image/')) throw new Error('Marketplace listing photographs must be image files.');
      if (folder === 'ads' && !(type.startsWith('image/') || type.startsWith('video/'))) throw new Error('Advertisement media must be an image or video file.');
      const isMessageDocument = folder === 'messages' && /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(file.name || '');
      if (folder === 'messages' && !(type.startsWith('image/') || type.startsWith('video/') || type.startsWith('audio/') || isMessageDocument)) throw new Error('Unsupported message attachment. Choose an image, video, audio file or supported document.');
      const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
      const documentMimeTypes = {
        pdf: 'application/pdf', doc: 'application/msword',
        docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        xls: 'application/vnd.ms-excel',
        xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ppt: 'application/vnd.ms-powerpoint',
        pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        txt: 'text/plain', csv: 'text/csv', odt: 'application/vnd.oasis.opendocument.text',
        ods: 'application/vnd.oasis.opendocument.spreadsheet', odp: 'application/vnd.oasis.opendocument.presentation'
      };
      const contentType = isMessageDocument ? (documentMimeTypes[ext] || file.type || 'application/octet-stream') : (file.type || 'application/octet-stream');
      const path = `${this.user.id}/${folder}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error } = await client.storage.from('frnxup-media').upload(path, file, { upsert: false, contentType });
      if (error) throw error;
      return path;
    },
    trackMediaUrl(path, url) {
      const objectPath = String(path || '').trim();
      const mediaUrl = String(url || '').trim();
      if (!objectPath || !mediaUrl) return mediaUrl;
      try {
        const key = new URL(mediaUrl, location.href).href;
        mediaUrlPathByUrl.set(key, objectPath);
        if (mediaUrlPathByUrl.size > 1500) mediaUrlPathByUrl.delete(mediaUrlPathByUrl.keys().next().value);
      } catch (_) {}
      return mediaUrl;
    },
    async mediaUrl(path) {
      const objectPath = String(path || '').trim();
      if (!objectPath || !client) return '';
      try {
        const { data, error } = await client.storage.from('frnxup-media').createSignedUrl(objectPath, 3600);
        if (error || !data?.signedUrl) return '';
        return FX.trackMediaUrl(objectPath, data.signedUrl);
      } catch (_) { return ''; }
    },
    async profileAvatarUrl(profileOrPath, ownerId = '') {
      const raw = String(typeof profileOrPath === 'string'
        ? profileOrPath
        : (profileOrPath?.avatar_path || profileOrPath?.avatar_url || '')).trim();
      if (!raw) return '';
      let path = raw;
      try {
        if (/^(?:https?:)?\/\//i.test(raw) || raw.charAt(0) === '/') {
          const url = new URL(raw, location.href);
          const stored = url.pathname.match(/\/storage\/v1\/object\/(?:sign|public|authenticated)\/frnxup-media\/(.+)$/i);
          if (stored) path = decodeURIComponent(stored[1]);
          else if (url.protocol === 'https:' || url.origin === location.origin) return url.href;
          else return '';
        } else if (/^(?:data:image\/|blob:)/i.test(raw)) {
          return raw;
        }
      } catch (_) { return ''; }
      path = String(path || '').replace(/^\/+/, '').replace(/^frnxup-media\//i, '').split('?')[0];
      if (!path) return '';
      const candidates = [path];
      if (ownerId && /^avatars\//i.test(path) && path.indexOf(String(ownerId) + '/') !== 0) candidates.push(String(ownerId) + '/' + path);
      if (ownerId && !path.includes('/') && !/^[0-9a-f-]{36}$/i.test(path)) candidates.push(String(ownerId) + '/avatars/' + path);
      const cacheKey = String(ownerId || '') + ':' + path;
      const cached = profileAvatarUrlCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) return cached.url;
      if (profileAvatarUrlInflight.has(cacheKey)) return profileAvatarUrlInflight.get(cacheKey);
      const pending = (async () => {
        for (const candidate of [...new Set(candidates)]) {
          const url = await FX.mediaUrl(candidate);
          if (url) {
            profileAvatarUrlCache.set(cacheKey, { url, expiresAt: Date.now() + 50 * 60 * 1000 });
            return url;
          }
        }
        return '';
      })();
      profileAvatarUrlInflight.set(cacheKey, pending);
      try { return await pending; }
      finally { profileAvatarUrlInflight.delete(cacheKey); }
    },
    async conversationMemberProfiles(conversationIds, userIds = null) {
      if (!client || !this.user?.id) return [];
      const ids = Array.isArray(conversationIds) ? [...new Set(conversationIds.filter(Boolean))] : [];
      const members = Array.isArray(userIds) ? [...new Set(userIds.filter(Boolean))] : null;
      if (!ids.length) return [];
      const { data, error } = await client.rpc('frnxup_conversation_member_profiles', {
        p_conversation_ids: ids,
        p_user_ids: members?.length ? members : null
      });
      if (error) throw error;
      return Array.isArray(data) ? data : [];
    },
    async relatedMemberProfiles(userIds) {
      if (!client || !this.user?.id) return [];
      const ids = Array.isArray(userIds) ? [...new Set(userIds.filter(Boolean))] : [];
      if (!ids.length) return [];
      const { data, error } = await client.rpc('frnxup_related_member_profiles', { p_user_ids: ids });
      if (error) throw error;
      return Array.isArray(data) ? data : [];
    },
    async profileLink(id) { return `../Dashboard/profile.html?id=${encodeURIComponent(id)}`; },
    activePageId() { try { return localStorage.getItem('frnxup_active_page_id') || null; } catch (_) { return null; } },
    setActivePage(pageId, intentionalClear = false) {
      try {
        if (pageId) { localStorage.setItem('frnxup_active_page_id', String(pageId)); return true; }
        if (intentionalClear !== true) return false;
        localStorage.removeItem('frnxup_active_page_id');
        return true;
      } catch (_) { return false; }
    },
    setMessage(element, message, kind = 'info') { if (typeof element === 'string') element = document.querySelector(element); if (element) { element.textContent = message; element.dataset.kind = kind; } },
    async admin(action, params = {}) { let staffToken = null; try { staffToken = sessionStorage.getItem('frnxup_admin_staff_session'); } catch (_) {} return this.invoke('admin-control', { ...params, action, staff_session_token: staffToken }); }
  };
  window.FX = FX;
  // Shared Frnxup profile fallback. It only fills user-avatar slots that have
  // no uploaded image; it does not touch suggestion rails or their swipe logic.
  (function (FX) {
    if (!FX || window.__FRNXUP_DEFAULT_AVATAR_INSTALLED) return;
    window.__FRNXUP_DEFAULT_AVATAR_INSTALLED = true;
    var avatarAsset = '/Asset/frnxup-default-avatar.jpg?v=20261216-square-default-avatar-v2';
    var selectors = [
      '.fx-story-initial', '.fx-home-suggestion-photo', '.fx-person-suggestion-avatar',
      '.suggestion-avatar', '.fx-friend-avatar', '.fx-unified-avatar', '.fx-comment-avatar',
      '.fx-notification-avatar', '.fx-birthday-avatar', '.fx-profile-avatar',
      '.fx-profile-reels-avatar', '.fx-facebook-match-avatar', '.fx-composer-friend-avatar',
      '.fx-reels-creator-avatar', '.fx-page-supporter-avatar', '.fx-page-invite-avatar',
      '.pa-member-avatar', '.market-seller-avatar',
      '.fx-identity-row[data-fx-identity-kind="account"] .fx-identity-avatar',
      '.fx-am-account-card .fx-am-avatar', '.fx-am-saved-card .fx-am-avatar',
      '.fx-own-post-head .avatar', '.post-header .avatar', '.fx-top-user .avatar',
      '.fx-room-ownerline .avatar', '.fx-room-composer-avatar',
      '.fx-create-post-identity .avatar', '.fx-room-member .avatar', '.message-row .avatar',
      '.chat-friend-row .avatar', '.fx-facebook-avatar', '.fx-account-avatar',
      '.fx-home-composer-avatar', '#composer-avatar', '#composer-modal-avatar',
      '#dash-avatar', '#profile-avatar', '#fx-top-avatar', '#fx-sidebar-avatar',
      '#fx-composer-avatar', '#chat-avatar', '#fx-edit-avatar-preview'
    ].join(',');

    function hasPhoto(node) {
      if (!node || !node.querySelectorAll) return false;
      if (node.style && /url\s*\(/i.test(node.style.backgroundImage || '')) return true;
      var images = node.querySelectorAll('img');
      for (var i = 0; i < images.length; i++) {
        if (!images[i].classList.contains('fx-default-avatar-image')) return true;
      }
      return false;
    }

    function removeMarker(node) {
      if (!node || !node.classList) return;
      var defaults = node.querySelectorAll ? node.querySelectorAll('.fx-default-avatar-image') : [];
      for (var i = 0; i < defaults.length; i++) {
        if (defaults[i].parentNode) defaults[i].parentNode.removeChild(defaults[i]);
      }
      node.classList.remove('fx-has-default-avatar');
      if (node.getAttribute('data-fx-default-avatar-applied') === '1') {
        node.removeAttribute('data-fx-default-avatar-applied');
      }
    }

    function hasExcludedAncestor(node) {
      var current = node;
      while (current && current !== document) {
        if (current.classList && (current.classList.contains('fx-sponsored-ad') || current.hasAttribute('data-ad-card'))) return true;
        current = current.parentNode;
      }
      return false;
    }

    function applyOne(node) {
      if (!node || node.nodeType !== 1 || !document.documentElement.contains(node)) return;
      // Some renderers use the image element itself as the avatar slot. Never
      // replace an uploaded image or try to append children to an IMG element.
      if (String(node.tagName || '').toLowerCase() === 'img') return;
      if (hasExcludedAncestor(node)) return;
      if (hasPhoto(node)) {
        removeMarker(node);
        return;
      }
      if (node.querySelector && node.querySelector('.fx-default-avatar-image')) {
        node.classList.add('fx-has-default-avatar');
        return;
      }
      var image = document.createElement('img');
      image.className = 'fx-default-avatar-image';
      image.src = avatarAsset;
      image.alt = '';
      image.setAttribute('aria-hidden', 'true');
      image.setAttribute('draggable', 'false');
      node.innerHTML = '';
      node.appendChild(image);
      node.classList.add('fx-has-default-avatar');
      node.setAttribute('data-fx-default-avatar-applied', '1');
    }

    function scan(root) {
      if (!root) return;
      if (root.nodeType === 1 && root.matches && root.matches(selectors)) applyOne(root);
      if (!root.querySelectorAll) return;
      var found = root.querySelectorAll(selectors);
      for (var i = 0; i < found.length; i++) applyOne(found[i]);
    }

    FX.defaultAvatarUrl = avatarAsset;
    FX.defaultAvatarMarkup = function () {
      return '<img class="fx-default-avatar-image" src="' + avatarAsset + '" alt="" aria-hidden="true" draggable="false">';
    };
    FX.applyDefaultAvatars = scan;

    var styles = document.createElement('link');
    styles.rel = 'stylesheet';
    styles.href = '/Css/frnxup-default-avatar.css?v=20261216-square-default-avatar-v1';
    document.head.appendChild(styles);

    scan(document);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { scan(document); });
    }
    document.addEventListener('error', function (event) {
      var failed = event.target;
      if (!failed || String(failed.tagName || '').toLowerCase() !== 'img' || failed.classList.contains('fx-default-avatar-image')) return;
      if (failed.classList.contains('fx-story-avatar') && failed.parentNode) {
        var storyFallback = document.createElement('span');
        storyFallback.className = (failed.className || 'fx-story-avatar') + ' fx-has-default-avatar';
        storyFallback.innerHTML = FX.defaultAvatarMarkup();
        failed.parentNode.replaceChild(storyFallback, failed);
        return;
      }
      if (failed.matches && failed.matches(selectors) && failed.parentNode) {
        var directFallback = document.createElement('span');
        directFallback.className = (failed.className || 'avatar') + ' fx-has-default-avatar';
        directFallback.innerHTML = FX.defaultAvatarMarkup();
        failed.parentNode.replaceChild(directFallback, failed);
        return;
      }
      var parent = failed.parentNode;
      while (parent && parent !== document) {
        if (parent.nodeType === 1 && parent.matches && parent.matches(selectors)) {
          if (failed.parentNode) failed.parentNode.removeChild(failed);
          scan(parent);
          return;
        }
        parent = parent.parentNode;
      }
    }, true);

    if (window.MutationObserver && document.documentElement) {
      var observer = new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          scan(records[i].target);
          var added = records[i].addedNodes || [];
          for (var j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) scan(added[j]);
          }
        }
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      window.__FRNXUP_DEFAULT_AVATAR_OBSERVER = observer;
    }
  })(window.FX);

  try { window.addEventListener('storage', event => { if (event?.key === ACTIVE_ACCOUNT_KEY && event.oldValue !== event.newValue) location.reload(); }); } catch (_) {}
  // Unified, theme-aware content state manager. Feature pages render real states
  // instead of treating connection failures as empty collections.
  const FXStates = (() => {
    const base = '/Asset/States/';
    const icons = {
      loading: 'loading.gif', offline: 'offline.gif', connection: 'connection.gif',
      server: 'server.gif', slow: 'slow.gif', empty: 'empty.gif', unavailable: 'unavailable.gif',
      permission: 'permission.gif', auth: 'permission.gif', image: 'image.gif', video: 'video.gif',
      upload: 'upload.gif', success: 'success.gif', configuration: 'server.gif'
    };
    const copy = {
      loading: ['Loading your content…', 'Frnxup is checking for the latest updates.'],
      offline: ['You are offline', 'Your device has no internet connection. Check your network and try again.'],
      connection: ['Could not connect to Frnxup', 'The request did not reach the Frnxup service. Your existing content has been kept.'],
      server: ['Frnxup service is temporarily unavailable', 'The server returned an error. Please try again shortly.'],
      slow: ['Your connection is taking longer than expected', 'The request timed out before the content could finish loading.'],
      empty: ['Nothing here yet', 'There is no content to show in this section right now.'],
      unavailable: ['This content is unavailable', 'The requested content could not be found or loaded.'],
      permission: ['Access is restricted', 'Your account does not have permission to view this content.'],
      auth: ['Your sign-in needs attention', 'Your session may have expired. Sign in again to continue.'],
      image: ['Image could not be loaded', 'The image file may have been moved or is temporarily unavailable.'],
      video: ['Video could not be loaded', 'The video file may have been moved or is temporarily unavailable.'],
      upload: ['Upload could not be completed', 'Check your connection and file, then try uploading again.'],
      success: ['Connection restored', 'Frnxup is connected again.'],
      configuration: ['Frnxup is not connected', 'The website has not been configured with its Supabase connection details.']
    };
    const retryRecords = new Map();
    const retryDelays = [3000, 7000, 15000];
    let banner = null;
    let bannerTimer = null;

    function el(target) {
      if (!target) return null;
      if (typeof target === 'string') return document.querySelector(target);
      return target.nodeType === 1 ? target : null;
    }
    function text(value, fallback = '') { return String(value ?? fallback); }
    function stateMarkup(type, options = {}) {
      const key = icons[type] ? type : 'unavailable';
      const [defaultTitle, defaultMessage] = copy[key];
      const reducedMotion = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const iconFile = reducedMotion ? icons[key].replace(/\.gif$/, '.png') : icons[key];
      const title = FX.esc(text(options.title, defaultTitle));
      const message = FX.esc(text(options.message, defaultMessage));
      const detail = options.detail ? `<small class="fx-state-detail">${FX.esc(options.detail)}</small>` : '';
      const button = options.retry ? `<button type="button" class="fx-state-retry" data-fx-state-retry>${FX.esc(options.retryLabel || 'Try again')}</button>` : '';
      const href = options.href ? `<a class="fx-state-link" href="${FX.esc(options.href)}">${FX.esc(options.linkLabel || 'Sign in')}</a>` : '';
      return `<section class="fx-state-card${options.compact ? ' is-compact' : ''}${options.inline ? ' is-inline' : ''}" data-fx-state-card="${key}" role="${['offline','connection','server','slow','permission','auth','unavailable'].includes(key) ? 'alert' : 'status'}" aria-live="${['offline','connection','server','slow','permission','auth','unavailable'].includes(key) ? 'assertive' : 'polite'}"><img class="fx-state-gif" src="${base}${iconFile}?v=20261204-soft-purple-states-v2" alt="" width="88" height="88" loading="eager" decoding="async"><div class="fx-state-copy"><b>${title}</b><span>${message}</span>${detail}${button}${href}</div></section>`;
    }
    function render(target, type, options = {}) {
      const host = el(target);
      if (!host) return null;
      const key = icons[type] ? type : 'unavailable';
      const preserve = options.preserve === true || (host.dataset.fxHasContent === 'true' && ['offline','connection','server','slow'].includes(key));
      host.dataset.fxState = key;
      if (preserve) {
        let warning = host.querySelector(':scope > .fx-state-warning');
        if (!warning) {
          warning = document.createElement('div');
          warning.className = 'fx-state-warning';
          host.prepend(warning);
        }
        warning.innerHTML = stateMarkup(key, { ...options, compact: true, inline: true });
      } else {
        host.innerHTML = stateMarkup(key, options);
      }
      return host;
    }
    function loading(target, options = {}) { return render(target, 'loading', options); }
    function empty(target, options = {}) { return render(target, 'empty', options); }
    function success(target, options = {}) {
      const host = render(target, 'success', { title: options.title || copy.success[0], message: options.message || copy.success[1], compact: options.compact !== false });
      if (host) setTimeout(() => { if (host.dataset.fxState === 'success') { host.replaceChildren(); delete host.dataset.fxState; } }, options.duration || 3200);
      return host;
    }
    function loaded(target) {
      const host = el(target);
      if (!host) return;
      host.dataset.fxHasContent = 'true';
      delete host.dataset.fxState;
      host.querySelectorAll(':scope > .fx-state-warning').forEach(node => node.remove());
      const record = retryRecords.get(host);
      if (record) {
        if (record.timer) clearTimeout(record.timer);
        record.count = 0;
        record.failed = false;
      }
    }
    function clearUpload(target) {
      const original = el(target);
      if (!original) return;
      const host = ['P','SPAN','SMALL','LABEL'].includes(original.tagName) ? original.nextElementSibling : original;
      if (host?.matches('[data-fx-upload-state-slot]')) host.remove();
      else if (host) { host.replaceChildren(); delete host.dataset.fxState; }
      const record = host ? retryRecords.get(host) : null;
      if (record?.timer) clearTimeout(record.timer);
      if (record) { record.failed = false; record.count = 0; record.timer = null; }
      if (['P','SPAN','SMALL','LABEL'].includes(original.tagName)) original.textContent = '';
    }
    function classify(error) {
      const message = text(error?.message || error, '').toLowerCase();
      const code = text(error?.code, '').toUpperCase();
      const status = Number(error?.status || error?.statusCode || error?.context?.status || 0);
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
      if (/invalid api key|supabase.*not configured|missing.*supabase|configuration.*missing|schema cache|relation .* does not exist|function .* does not exist|could not find the .* function|bucket .* not found|table .* not found/.test(message) || ['42P01','42883','PGRST202','PGRST205'].includes(code)) return 'configuration';
      if (status === 401 || /jwt|token.*expired|session.*expired|not authenticated/.test(message) || code === 'PGRST301') return 'auth';
      if (status === 403 || code === '42501' || /permission denied|not allowed|row-level security|insufficient privilege|forbidden/.test(message)) return 'permission';
      if (status >= 500 || status === 429 || /^5\d\d$/.test(code) || /internal server|bad gateway|service unavailable|gateway timeout|rate limit|too many requests/.test(message)) return 'server';
      if (error?.name === 'AbortError' || error?.name === 'TimeoutError' || /timeout|timed out|deadline exceeded/.test(message)) return 'slow';
      if (/failed to fetch|network error|network request|load failed|connection refused|could not connect|connection.*failed|network.*failed|internet disconnected|fetch failed|offline/.test(message)) return 'connection';
      return 'unavailable';
    }
    function retryable(type) { return ['offline','connection','server','slow'].includes(type); }
    function scheduleRetry(host, callback, type) {
      if (!callback || !retryable(type)) return;
      let record = retryRecords.get(host);
      if (!record) { record = { count: 0, timer: null, callback, failed: true }; retryRecords.set(host, record); }
      record.callback = callback;
      record.failed = true;
      if (record.timer || record.count >= retryDelays.length || (type === 'offline' && navigator.onLine === false)) return;
      const delay = retryDelays[record.count++];
      record.timer = setTimeout(async () => {
        record.timer = null;
        if (!record.failed || !record.callback) return;
        if (navigator.onLine === false) return;
        try { await record.callback({ automatic: true }); }
        catch (_) { /* The retried operation renders its own actual state. */ }
      }, delay);
    }
    function fail(target, error, options = {}) {
      const host = el(target);
      if (!host) return null;
      const type = classify(error);
      const [title, message] = copy[type];
      const friendly = options.message || message;
      const retry = typeof options.retry === 'function' ? options.retry : null;
      if (retry) {
        const record = retryRecords.get(host) || { count: 0, timer: null, callback: retry, failed: true };
        record.callback = retry;
        record.failed = retryable(type);
        retryRecords.set(host, record);
      }
      render(host, type, {
        title: options.title || title,
        message: friendly,
        detail: options.showDetail ? (error?.message || '') : '',
        retry: !!retry,
        retryLabel: options.retryLabel || 'Try again',
        href: type === 'auth' ? '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search) : null
      });
      if (retry) scheduleRetry(host, retry, type);
      return type;
    }
    function failInline(target, error, options = {}) {
      const original = el(target);
      if (!original) return null;
      const host = ['P','SPAN','SMALL','LABEL'].includes(original.tagName) ? (() => {
        original.textContent = '';
        let slot = original.nextElementSibling?.matches('[data-fx-upload-state-slot]') ? original.nextElementSibling : null;
        if (!slot) { slot = document.createElement('div'); slot.dataset.fxUploadStateSlot = 'true'; slot.className = 'fx-upload-state-slot'; original.insertAdjacentElement('afterend', slot); }
        return slot;
      })() : original;
      const type = classify(error);
      const [title, message] = copy[type];
      const retry = typeof options.retry === 'function' ? options.retry : null;
      if (retry) { const record = retryRecords.get(host) || { count: 0, timer: null, callback: retry, failed: retryable(type) }; record.callback = retry; record.failed = retryable(type); retryRecords.set(host, record); }
      render(host, type, { title: options.title || title, message: options.message || message, detail: options.showDetail ? (error?.message || '') : '', retry: !!retry, retryLabel: options.retryLabel || 'Try again' });
      if (retry) scheduleRetry(host, retry, type);
      return type;
    }
    function failUpload(target, error, options = {}) {
      const original = el(target);
      if (!original) return null;
      let host = original;
      // Message placeholders are often <p>/<span>; put the card in a valid sibling div.
      if (['P', 'SPAN', 'SMALL', 'LABEL'].includes(original.tagName)) {
        original.textContent = '';
        host = original.nextElementSibling?.matches('[data-fx-upload-state-slot]') ? original.nextElementSibling : null;
        if (!host) {
          host = document.createElement('div');
          host.dataset.fxUploadStateSlot = 'true';
          host.className = 'fx-upload-state-slot';
          original.insertAdjacentElement('afterend', host);
        }
      }
      const kind = classify(error);
      const retry = typeof options.retry === 'function' ? options.retry : null;
      if (retry) {
        const record = retryRecords.get(host) || { count: 0, timer: null, callback: retry, failed: true };
        record.callback = retry;
        record.failed = retryable(kind);
        retryRecords.set(host, record);
      }
      render(host, 'upload', {
        title: options.title || 'Upload could not be completed',
        message: options.message || (kind === 'permission' ? 'Frnxup could not save this file because access was denied. Check your account permissions and try again.' : kind === 'auth' ? 'Your sign-in may have expired. Sign in again, then retry the upload.' : kind === 'offline' ? copy.offline[1] : kind === 'slow' ? copy.slow[1] : kind === 'server' ? copy.server[1] : 'The file was not saved. Check your connection and file, then try again.'),
        detail: options.showDetail ? (error?.message || '') : '',
        retry: !!retry,
        retryLabel: options.retryLabel || 'Try upload again'
      });
      if (retry) scheduleRetry(host, retry, kind);
      return kind;
    }
    async function run(target, task, options = {}) {
      const host = el(target);
      if (!host || typeof task !== 'function') return;
      if (host.dataset.fxHasContent !== 'true') loading(host, options.loading || {});
      try {
        const result = await task();
        loaded(host);
        if (typeof options.render === 'function') await options.render(result, host);
        if (options.emptyWhen && options.emptyWhen(result)) empty(host, options.empty || {});
        return result;
      } catch (error) {
        fail(host, error, { ...options, retry: () => run(host, task, options) });
        return undefined;
      }
    }
    function showBanner(kind, message, duration = 0) {
      if (!document.body) return;
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'fx-connectivity-banner';
        banner.className = 'fx-connectivity-banner';
        banner.setAttribute('role', 'status');
        banner.setAttribute('aria-live', 'polite');
        document.body.prepend(banner);
      }
      banner.dataset.kind = kind;
      banner.textContent = message;
      banner.classList.add('is-visible');
      if (bannerTimer) clearTimeout(bannerTimer);
      if (duration) bannerTimer = setTimeout(() => banner?.classList.remove('is-visible'), duration);
    }
    function retryFailed() {
      retryRecords.forEach((record, host) => {
        if (!host.isConnected || !record.failed || typeof record.callback !== 'function') return;
        if (record.timer) clearTimeout(record.timer);
        record.timer = null;
        record.count = 0;
        Promise.resolve(record.callback({ automatic: true })).catch(() => {});
      });
    }
    function initConnectivity() {
      if (!document.body) return;
      if (navigator.onLine === false) showBanner('offline', 'You are offline. Frnxup will keep your loaded content and retry when you reconnect.');
      window.addEventListener('offline', () => {
        showBanner('offline', 'You are offline. Check your internet connection. Existing content is being kept.');
        retryRecords.forEach((record, host) => { if (host.isConnected && record.failed) render(host, 'offline', { preserve: host.dataset.fxHasContent === 'true', retry: true }); });
      });
      window.addEventListener('online', () => {
        showBanner('online', 'Connection restored. Refreshing sections that did not load…', 5000);
        retryFailed();
      });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initConnectivity, { once: true });
    else initConnectivity();
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-fx-state-retry]');
      if (!button) return;
      const host = button.closest('[data-fx-state]') || button.closest('[data-fx-state-card]')?.parentElement;
      if (!host) return;
      const record = retryRecords.get(host);
      if (!record?.callback) return;
      button.disabled = true;
      button.textContent = 'Trying…';
      record.count = 0;
      Promise.resolve(record.callback({ automatic: false })).finally(() => { if (button.isConnected) button.disabled = false; });
    });
    function mediaConnected(media) {
      if (typeof media.isConnected === 'boolean') return media.isConnected;
      return !!(document.documentElement && document.documentElement.contains(media));
    }
    function mediaSourceKey(value) {
      try { return new URL(String(value || ''), location.href).href; }
      catch (_) { return String(value || ''); }
    }
    function mediaObjectPath(media) {
      const explicit = media.getAttribute('data-fx-media-object-path');
      if (explicit) return explicit;
      const candidates = [media.currentSrc, media.src, media.getAttribute('src')];
      for (const candidate of candidates) {
        const key = mediaSourceKey(candidate);
        if (key && mediaUrlPathByUrl.has(key)) return mediaUrlPathByUrl.get(key);
      }
      return '';
    }
    function hasComponentFallback(media) {
      // Components with a deliberate fallback (for example Page cover/avatar) own
      // their own error state. Do not place a second global card beside them.
      return typeof media.onerror === 'function' || media.hasAttribute('onerror');
    }
    function mediaContext(media) {
      const bits = [media.id, media.className, media.alt];
      let node = media.parentElement;
      for (let i = 0; node && i < 3; i++, node = node.parentElement) {
        bits.push(typeof node.className === 'string' ? node.className : '');
        if (node.getAttribute) bits.push(node.getAttribute('aria-label') || '');
      }
      return bits.join(' ').toLowerCase();
    }
    function makeMediaPlaceholder(media) {
      if (!media || !media.parentNode || media.dataset.fxMediaFailed === 'true') return;
      if (media.hidden || (media.closest && media.closest('[hidden]'))) return;
      const isVideo = media instanceof HTMLVideoElement;
      const context = mediaContext(media);
      const isAvatar = !isVideo && /avatar|profile[-_ ]?(photo|picture|image)|user[-_ ]?photo|member[-_ ]?photo/.test(context);
      const isCover = !isVideo && !isAvatar && /cover|banner|hero[-_ ]?image|header[-_ ]?image/.test(context);
      const kind = isVideo ? 'video' : isAvatar ? 'avatar' : isCover ? 'cover' : 'image';
      const label = kind === 'avatar' ? 'Profile photo unavailable' : kind === 'cover' ? 'Cover photo unavailable' : kind === 'video' ? 'Video unavailable' : 'Image unavailable';
      const placeholder = document.createElement('div');
      placeholder.className = `fx-media-placeholder is-${kind}`;
      placeholder.setAttribute('role', 'img');
      placeholder.setAttribute('aria-label', label);
      placeholder.dataset.fxMediaPlaceholder = kind;

      const computed = window.getComputedStyle ? window.getComputedStyle(media) : null;
      const rect = media.getBoundingClientRect ? media.getBoundingClientRect() : null;
      const width = rect && rect.width > 0 ? rect.width : 0;
      const height = rect && rect.height > 0 ? rect.height : 0;
      const css = placeholder.style;
      css.boxSizing = 'border-box';
      if (width) css.width = `${width}px`;
      else if (computed && computed.width && computed.width !== 'auto') css.width = computed.width;
      if (height) css.height = `${height}px`;
      else if (computed && computed.height && computed.height !== 'auto') css.height = computed.height;
      if (computed) {
        ['minWidth','minHeight','maxWidth','maxHeight','position','top','right','bottom','left','marginTop','marginRight','marginBottom','marginLeft','flex','flexGrow','flexShrink','flexBasis','alignSelf','gridArea','zIndex','borderRadius'].forEach(prop => {
          const value = computed[prop];
          if (value && value !== 'auto' && value !== 'none') css[prop] = value;
        });
        if (computed.position === 'absolute' || computed.position === 'fixed') {
          if (computed.inset && computed.inset !== 'auto') css.inset = computed.inset;
        }
      }
      if (!height && !css.minHeight) css.minHeight = kind === 'cover' ? '120px' : kind === 'avatar' ? '44px' : '92px';
      if (!width) css.width = kind === 'avatar' ? '100%' : '100%';

      let inner = '';
      if (kind === 'avatar') {
        const alt = String(media.alt || '').replace(/^(profile|user|member|page)\s*(picture|photo|avatar)?\s*(of)?\s*/i, '').replace(/\s*(profile picture|profile photo|avatar|photo|image)$/i, '').trim();
        const initial = (alt || 'F').charAt(0).toUpperCase();
        inner = `<span class="fx-media-placeholder-letter" aria-hidden="true">${FX.esc(initial)}</span>`;
      } else {
        const glyph = kind === 'video'
          ? '<path d="M9 6.8v10.4L18 12 9 6.8Z" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.5"/>'
          : '<rect x="3.2" y="4" width="17.6" height="16" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8.3" cy="9" r="1.5" fill="currentColor"/><path d="m4.5 18 5.2-5 3.2 2.8 2.3-2.1 4.3 4.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
        inner = `<span class="fx-media-placeholder-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${glyph}</svg></span><span class="fx-media-placeholder-label">${label}</span>`;
      }
      placeholder.innerHTML = inner;
      media.dataset.fxMediaFailed = 'true';
      media.replaceWith(placeholder);
    }
    async function handleMediaFailure(media, event) {
      if (!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement)) return;
      if (media.dataset.fxStateAsset || /\/Asset\/States\//.test(media.currentSrc || media.src || '')) return;
      if (media.dataset.fxMediaFailed === 'true' || !mediaConnected(media)) return;
      if (hasComponentFallback(media)) return;
      if (event && event.stopImmediatePropagation) event.stopImmediatePropagation();

      // Supabase signed URLs can expire or fail transiently. Refresh a known
      // Storage object once before replacing the media with a visual fallback.
      const path = mediaObjectPath(media);
      const attempts = Number(media.dataset.fxMediaRetryAttempt || 0);
      if (path && attempts < 1 && typeof FX.mediaUrl === 'function') {
        media.dataset.fxMediaRetryAttempt = '1';
        try {
          const fresh = await FX.mediaUrl(path);
          const current = media.currentSrc || media.src || '';
          if (fresh && fresh !== current && mediaConnected(media)) {
            media.addEventListener('load', () => {
              delete media.dataset.fxMediaRetryAttempt;
              delete media.dataset.fxMediaFailed;
            }, { once: true });
            media.addEventListener('loadeddata', () => {
              delete media.dataset.fxMediaRetryAttempt;
              delete media.dataset.fxMediaFailed;
            }, { once: true });
            media.src = fresh;
            return;
          }
        } catch (_) { /* Render the compact fallback below. */ }
      }
      makeMediaPlaceholder(media);
    }
    document.addEventListener('error', event => {
      const media = event.target;
      if (!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement)) return;
      void handleMediaFailure(media, event);
    }, true);
    // Catch media that failed before the shared listener was installed.
    const scanFailedMedia = () => document.querySelectorAll('img,video').forEach(media => {
      if (media instanceof HTMLImageElement && media.complete && media.naturalWidth === 0 && (media.currentSrc || media.src)) void handleMediaFailure(media);
      else if (media instanceof HTMLVideoElement && media.error) void handleMediaFailure(media);
    });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scanFailedMedia, { once: true });
    else scanFailedMedia();
    return { render, loading, empty, loaded, success, fail, failInline, failUpload, clearUpload, classify, run, banner: showBanner, retryFailed };
  })();
  window.FXStates = FXStates;
  FX.states = FXStates;
  // Upgrade ordinary form/status messages too: connection and access failures
  // become the same visual states, while validation feedback stays plain text.
  const baseSetMessage = FX.setMessage.bind(FX);
  FX.setMessage = function(target, message, kind = 'info') {
    const original = typeof target === 'string' ? document.querySelector(target) : target;
    const inlineTarget = original && ['P','SPAN','SMALL','LABEL'].includes(original.tagName);
    const value = String(message ?? '');
    const lower = value.toLowerCase();
    const successMessage = kind === 'success' || (!/\bnot\b|\bno\b|\bcould not\b|\bfailed\b|\berror\b/.test(lower) && /\b(saved|sent|updated|created|published|completed|approved|unblocked|removed|deleted|confirmed|uploaded|added)\b/.test(lower));
    const connectionFailure = kind === 'error' && /(offline|no internet|network|connection|failed to fetch|load failed|timeout|timed out|unavailable|permission denied|row-level security|forbidden|unauthorized|jwt|session.*expired|not authenticated|not found|server error|internal server)/.test(lower);
    if (inlineTarget && (successMessage || connectionFailure)) {
      baseSetMessage(target, value, kind);
      if (successMessage) {
        original.textContent = '';
        const host = original.nextElementSibling?.matches('[data-fx-upload-state-slot]') ? original.nextElementSibling : (() => { const node=document.createElement('div');node.dataset.fxUploadStateSlot='true';node.className='fx-upload-state-slot';original.insertAdjacentElement('afterend',node);return node; })();
        FXStates.success(host,{title:'Done',message:value,compact:true,duration:2800});
      } else {
        FXStates.failInline(original,new Error(value),{title:'This action could not be completed'});
      }
      return;
    }
    if (inlineTarget) FXStates.clearUpload(original);
    baseSetMessage(target, message, kind);
  };
  const fxStateStyles = document.createElement('link');
  fxStateStyles.rel = 'stylesheet';
  fxStateStyles.href = '/Css/content-states.css?v=20261214-media-fallback-v1';
  document.head.appendChild(fxStateStyles);

  if (client?.auth?.onAuthStateChange) {
    client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        FX.stopPresence();
        FX.user = null;
        FX.profile = null;
        FX.sessionPresent = false;
        FX._loadUserResolved = true;
        FX._loadUserPromise = null;
        FX._fastSessionReady = false;
        FX._profileLoadedUserId = null;
        FX.profile = null;
        if (requiresAccountSession(location.pathname) && !isChallengeArenaPage() && !FX._forcedAccessRedirect) location.replace(loginDestination());
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        FX.user = session?.user || null;
        FX.profile = null;
        FX.sessionPresent = !!session?.user;
        FX._loadUserResolved = false;
        FX._loadUserPromise = null;
        FX._fastSessionReady = !!session?.user;
        FX._profileLoadedUserId = null;
        FX._profilePromise = null;
        FX._profilePromiseUserId = null;
        if (FX.user) FX.startPresence();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const protectedPage = requiresAccountSession(location.pathname);
    if (!protectedPage) {
      document.documentElement.classList.remove('fx-auth-pending');
      if (window.__frnxupAuthGateTimer) clearTimeout(window.__frnxupAuthGateTimer);
      return;
    }

    if (!client) {
      document.documentElement.dataset.backend = 'unconfigured';
      location.replace(loginDestination());
      return;
    }

    document.documentElement.dataset.backend = 'connected';
    let user = null;
    try { user = await FX.checkSessionFast(); }
    catch (_) { document.documentElement.dataset.backend = 'degraded'; }

    if (!user) {
      // Challenge Arena has its own retryable session restoration and secure
      // EDU-token verification. Do not bounce an already registered student
      // to Frnxup login merely because the first mobile auth read timed out.
      if (isChallengeArenaPage()) {
        document.documentElement.dataset.authState = 'pending';
        document.documentElement.classList.remove('fx-auth-pending');
        return;
      }
      location.replace(loginDestination());
      return;
    }

    // Step up opted-in members before exposing any protected member page.
    // The matching restrictive RLS migration enforces this on database access too.
    try {
      const { data: aal, error: aalError } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
      // Only redirect for a positive AAL1 -> AAL2 result. If the optional MFA
      // endpoint is unavailable, keep ordinary sessions working; RLS remains
      // responsible for protecting tables for users who actually enrolled MFA.
      if (!aalError && aal?.nextLevel === 'aal2' && aal?.currentLevel !== 'aal2') {
        location.replace(loginDestination());
        return;
      }
    } catch (_) {
      // Do not lock out non-MFA members because an optional MFA preflight failed.
    }

    // Verify the authoritative profile status before revealing a protected page.
    // The database also enforces this status through restrictive RLS policies.
    await FX.loadProfile();
    if (!FX.user) return;
    FX.startPresence();
    if (window.__frnxupAuthGateTimer) clearTimeout(window.__frnxupAuthGateTimer);
    document.documentElement.classList.remove('fx-auth-pending');
    FX.trackActivity('page_view', 'page', location.pathname, {
      title: String(document.title || '').slice(0, 120)
    });

    // Re-check periodically so a member suspended while already online is signed
    // out promptly; RLS blocks their data access immediately after the DB change.
    if (!window.__FRNXUP_ACCOUNT_STATUS_MONITOR) {
      window.__FRNXUP_ACCOUNT_STATUS_MONITOR = setInterval(() => FX.verifyAccountStatus().catch(() => {}), 45000);
    }

    // Maintenance status is non-critical and must never delay first paint.
    Promise.resolve(FX.profile).then(() => {
      if (FX.settings.maintenance_mode === true && !['owner', 'admin'].includes(FX.profile?.role)) {
        if (!document.querySelector('.maintenance-banner')) {
          const banner = document.createElement('div');
          banner.className = 'maintenance-banner';
          banner.textContent = 'Frnxup is temporarily in maintenance mode. Some features may be unavailable.';
          document.body.prepend(banner);
        }
      }
    });
  });
})();
