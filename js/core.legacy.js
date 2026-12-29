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
    var _a;
    var cfg = window.FRNXUP_CONFIG || {};
    var configured = !!(cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes('YOUR-PROJECT') && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes('YOUR_'));
    var REMEMBER_DEVICE_KEY = 'frnxup_remember_device';
    var SAVED_ACCOUNTS_KEY = 'frnxup_saved_accounts_v1';
    var ACTIVE_ACCOUNT_KEY = 'frnxup_active_saved_account_v1';
    var SAVED_SESSION_PREFIX = 'frnxup_saved_account_session_v1_';
    function readSavedAccountIndex() {
        try {
            var parsed = JSON.parse(localStorage.getItem(SAVED_ACCOUNTS_KEY) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        }
        catch (_) {
            return [];
        }
    }
    function writeSavedAccountIndex(records) { try {
        localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(records || []));
        return true;
    }
    catch (_) {
        return false;
    } }
    function savedAccountRecord(id) { return readSavedAccountIndex().find(function (record) { return String(record.id) === String(id); }) || null; }
    function isSavedAccountId(id) { return !!(id && savedAccountRecord(id)); }
    function activeSavedAccountId() { try {
        return localStorage.getItem(ACTIVE_ACCOUNT_KEY) || '';
    }
    catch (_) {
        return '';
    } }
    function savedAccountStorageKey(id, key) { return "".concat(SAVED_SESSION_PREFIX).concat(String(id), ":").concat(String(key || '')); }
    function parseStoredSession(value) { var _a; try {
        var parsed = typeof value === 'string' ? JSON.parse(value) : value;
        return ((_a = parsed === null || parsed === void 0 ? void 0 : parsed.user) === null || _a === void 0 ? void 0 : _a.id) ? parsed : null;
    }
    catch (_) {
        return null;
    } }
    function removeSavedAccountStorage(id) {
        var prefix = "".concat(SAVED_SESSION_PREFIX).concat(String(id), ":");
        try {
            for (var i = localStorage.length - 1; i >= 0; i--) {
                var key = localStorage.key(i);
                if (key && key.indexOf(prefix) === 0)
                    localStorage.removeItem(key);
            }
        }
        catch (_) { }
    }
    function clearLegacyAuthStorage(key) { try {
        if (key)
            localStorage.removeItem(key);
    }
    catch (_) { } try {
        if (key)
            sessionStorage.removeItem(key);
    }
    catch (_) { } }
    // Each explicitly saved account has an isolated Supabase storage namespace.
    // Only refreshable auth sessions are stored; passwords are never persisted.
    var authStorage = {
        getItem: function (key) {
            try {
                var activeId = activeSavedAccountId();
                if (activeId && isSavedAccountId(activeId))
                    return localStorage.getItem(savedAccountStorageKey(activeId, key));
                if (activeId)
                    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                var choice = localStorage.getItem(REMEMBER_DEVICE_KEY);
                var localValue = localStorage.getItem(key);
                var sessionValue = sessionStorage.getItem(key);
                var legacy = choice === '1' ? localValue : choice === '0' ? sessionValue : (localValue !== null ? localValue : sessionValue);
                var parsed = parseStoredSession(legacy);
                if (parsed && isSavedAccountId(parsed.user.id)) {
                    localStorage.setItem(savedAccountStorageKey(parsed.user.id, key), legacy);
                    localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(parsed.user.id));
                    clearLegacyAuthStorage(key);
                }
                return legacy;
            }
            catch (_) {
                return null;
            }
        },
        setItem: function (key, value) {
            var _a;
            try {
                var parsed = parseStoredSession(value);
                var userId = ((_a = parsed === null || parsed === void 0 ? void 0 : parsed.user) === null || _a === void 0 ? void 0 : _a.id) || null;
                if (userId && isSavedAccountId(userId)) {
                    localStorage.setItem(savedAccountStorageKey(userId, key), value);
                    localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(userId));
                    try {
                        sessionStorage.removeItem(key);
                    }
                    catch (_) { }
                    try {
                        localStorage.removeItem(key);
                    }
                    catch (_) { }
                    return;
                }
                var activeId = activeSavedAccountId();
                if (!userId && activeId && isSavedAccountId(activeId)) {
                    localStorage.setItem(savedAccountStorageKey(activeId, key), value);
                    return;
                }
                if (activeId && userId && String(activeId) !== String(userId))
                    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                var remember = localStorage.getItem(REMEMBER_DEVICE_KEY) === '1';
                var target = remember ? localStorage : sessionStorage;
                var other = remember ? sessionStorage : localStorage;
                target.setItem(key, value);
                other.removeItem(key);
            }
            catch (_) { }
        },
        removeItem: function (key) {
            try {
                var activeId = activeSavedAccountId();
                if (activeId && isSavedAccountId(activeId)) {
                    localStorage.removeItem(savedAccountStorageKey(activeId, key));
                    if (/-auth-token$/.test(String(key || '')))
                        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                    return;
                }
            }
            catch (_) { }
            clearLegacyAuthStorage(key);
        }
    };
    // Observe Supabase transport failures globally as well as inside each widget.
    // Local components still classify individual 401/403/404 responses themselves.
    var observedFetch = function (input, init) { return __awaiter(void 0, void 0, void 0, function () {
        var requestUrl, isSupabaseRequest, response, error_1;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    requestUrl = typeof input === 'string' ? input : ((input === null || input === void 0 ? void 0 : input.url) || '');
                    isSupabaseRequest = !!cfg.SUPABASE_URL && requestUrl.startsWith(cfg.SUPABASE_URL);
                    _d.label = 1;
                case 1:
                    _d.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, window.fetch(input, init)];
                case 2:
                    response = _d.sent();
                    if (isSupabaseRequest && (response.status >= 500 || response.status === 429)) {
                        window.__frnxupTransportFailed = true;
                        (_a = window.FXStates) === null || _a === void 0 ? void 0 : _a.banner('server', 'Frnxup is having trouble responding. Some content may be temporarily unavailable.');
                    }
                    else if (isSupabaseRequest && response.ok && window.__frnxupTransportFailed) {
                        window.__frnxupTransportFailed = false;
                        (_b = window.FXStates) === null || _b === void 0 ? void 0 : _b.banner('online', 'Connection restored. Frnxup is responding again.', 3500);
                    }
                    return [2 /*return*/, response];
                case 3:
                    error_1 = _d.sent();
                    if (isSupabaseRequest) {
                        window.__frnxupTransportFailed = true;
                        (_c = window.FXStates) === null || _c === void 0 ? void 0 : _c.banner(navigator.onLine === false ? 'offline' : 'connection', navigator.onLine === false ? 'You are offline. Frnxup will retry when your connection returns.' : 'Frnxup could not reach its service. Check your connection and try again.');
                    }
                    throw error_1;
                case 4: return [2 /*return*/];
            }
        });
    }); };
    var client = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
        global: { fetch: observedFetch }
    }) : null;
    // A member's saved session is read locally first so the app does not wait for
    // profile/settings requests before opening the page. Supabase RLS still
    // validates every protected data request on the server.
    var authStorageKey = (function () {
        try {
            return "sb-".concat(new URL(cfg.SUPABASE_URL).hostname.split('.')[0], "-auth-token");
        }
        catch (_) {
            return null;
        }
    })();
    function readStoredSession() {
        if (!authStorageKey)
            return null;
        try {
            var raw = authStorage.getItem(authStorageKey);
            if (!raw)
                return null;
            var parsed = JSON.parse(raw);
            return parsed && parsed.access_token && parsed.user ? parsed : null;
        }
        catch (_) {
            return null;
        }
    }
    function tokenIsFresh(session, minimumSeconds) {
        if (minimumSeconds === void 0) { minimumSeconds = 15; }
        var token = session === null || session === void 0 ? void 0 : session.access_token;
        if (!token)
            return false;
        try {
            var payloadPart = token.split('.')[1];
            if (!payloadPart)
                return false;
            var base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
            var payload = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')));
            var exp = Number(payload.exp || session.expires_at || 0);
            return Number.isFinite(exp) && exp > (Date.now() / 1000) + minimumSeconds;
        }
        catch (_) {
            return false;
        }
    }
    function withTimeout(task, milliseconds, fallback) {
        if (fallback === void 0) { fallback = null; }
        return new Promise(function (resolve) {
            var settled = false;
            var timer = setTimeout(function () {
                if (!settled) {
                    settled = true;
                    resolve(fallback);
                }
            }, milliseconds);
            Promise.resolve(task).then(function (value) {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    resolve(value);
                }
            }).catch(function () {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    resolve(fallback);
                }
            });
        });
    }
    // Every member-facing page is private. Authentication and administration pages remain public entry points.
    function requiresAccountSession(pathname) {
        var path = String(pathname || '/');
        // Language preferences are safe to configure without signing in. Keep this
        // page public while still allowing signed-in visitors to sync their choice.
        if (path === '/language.html' || path.endsWith('/language.html') || path === '/Account/account-management.html')
            return false;
        return !(path === '/Auth' || path.startsWith('/Auth/') || path === '/Admin' || path.startsWith('/Admin/'));
    }
    var isChallengeArenaPage = function () { return /\/Edu-Afrika\/challenges\.html$/.test(location.pathname); };
    function loginDestination() {
        var next = location.pathname + location.search + location.hash;
        return "/Auth/index.html?next=".concat(encodeURIComponent(next || '/'));
    }
    function safeNextPath() {
        return location.pathname + location.search + location.hash;
    }
    function mfaSessionReadyForDatabase() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, sessionData, sessionError, _b, aal, error, _1;
            var _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        if (!((_d = (_c = client === null || client === void 0 ? void 0 : client.auth) === null || _c === void 0 ? void 0 : _c.mfa) === null || _d === void 0 ? void 0 : _d.getAuthenticatorAssuranceLevel))
                            return [2 /*return*/, true];
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, client.auth.getSession()];
                    case 2:
                        _a = _f.sent(), sessionData = _a.data, sessionError = _a.error;
                        if (sessionError || !((_e = sessionData === null || sessionData === void 0 ? void 0 : sessionData.session) === null || _e === void 0 ? void 0 : _e.user))
                            return [2 /*return*/, true];
                        return [4 /*yield*/, client.auth.mfa.getAuthenticatorAssuranceLevel()];
                    case 3:
                        _b = _f.sent(), aal = _b.data, error = _b.error;
                        // This is only a UI preflight. Supabase RLS is the authoritative MFA
                        // enforcement layer. A disabled/unavailable optional MFA endpoint must
                        // never block accounts that have not enrolled a verified factor.
                        if (error || !aal)
                            return [2 /*return*/, true];
                        return [2 /*return*/, !(aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2')];
                    case 4:
                        _1 = _f.sent();
                        return [2 /*return*/, true];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    var mediaUrlPathByUrl = new Map();
    var profileAvatarUrlCache = new Map();
    var profileAvatarUrlInflight = new Map();
    var FX = {
        client: client,
        configured: configured,
        user: null, profile: null, settings: {},
        qs: function (selector, rootNode) {
            if (rootNode === void 0) { rootNode = document; }
            return rootNode.querySelector(selector);
        },
        qsa: function (selector, rootNode) {
            if (rootNode === void 0) { rootNode = document; }
            return __spreadArray([], __read(rootNode.querySelectorAll(selector)), false);
        },
        esc: function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]); }); },
        toast: function (message) {
            var el = document.getElementById('fx-toast');
            if (!el) {
                el = document.createElement('div');
                el.id = 'fx-toast';
                el.className = 'toast';
                document.body.append(el);
            }
            el.textContent = message;
            el.classList.add('show');
            clearTimeout(this._toastTimer);
            this._toastTimer = setTimeout(function () { return el.classList.remove('show'); }, 3600);
        },
        time: function (value) { if (!value)
            return ''; var date = new Date(value); return isNaN(+date) ? '' : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); },
        relative: function (value) { if (!value)
            return ''; var elapsed = Math.max(0, Date.now() - new Date(value).getTime()); var minutes = Math.floor(elapsed / 60000); if (minutes < 1)
            return 'just now'; if (minutes < 60)
            return "".concat(minutes, "m ago"); var hours = Math.floor(minutes / 60); if (hours < 24)
            return "".concat(hours, "h ago"); return "".concat(Math.floor(hours / 24), "d ago"); },
        loadSettings: function () {
            return __awaiter(this, void 0, void 0, function () {
                var _this = this;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!client)
                                return [2 /*return*/, this.settings];
                            return [4 /*yield*/, mfaSessionReadyForDatabase()];
                        case 1:
                            if (!(_a.sent()))
                                return [2 /*return*/, this.settings];
                            if (this._settingsLoaded)
                                return [2 /*return*/, this.settings];
                            if (this._settingsPromise)
                                return [2 /*return*/, this._settingsPromise];
                            this._settingsPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                                var result;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, withTimeout(client.from('site_settings').select('key,value'), 2500, null)];
                                        case 1:
                                            result = _a.sent();
                                            if (result && !result.error) {
                                                this.settings = Object.fromEntries((result.data || []).map(function (item) { return [item.key, item.value]; }));
                                                this._settingsLoaded = true;
                                            }
                                            return [2 /*return*/, this.settings];
                                    }
                                });
                            }); })();
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, , 4, 5]);
                            return [4 /*yield*/, this._settingsPromise];
                        case 3: return [2 /*return*/, _a.sent()];
                        case 4:
                            this._settingsPromise = null;
                            return [7 /*endfinally*/];
                        case 5: return [2 /*return*/];
                    }
                });
            });
        },
        enabled: function (key) { return this.settings[key] !== false; },
        session: function () {
            return __awaiter(this, void 0, void 0, function () { var _a, data, error; return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!client)
                            return [2 /*return*/, null];
                        return [4 /*yield*/, client.auth.getSession()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        return [2 /*return*/, error ? null : (data.session || null)];
                }
            }); });
        },
        getRememberDevice: function () {
            try {
                var choice = localStorage.getItem(REMEMBER_DEVICE_KEY);
                if (choice === '1')
                    return true;
                if (choice === '0')
                    return false;
                var projectRef = new URL(cfg.SUPABASE_URL).hostname.split('.')[0];
                return !!localStorage.getItem("sb-".concat(projectRef, "-auth-token"));
            }
            catch (_) {
                return false;
            }
        },
        setRememberDevice: function (remember) {
            try {
                localStorage.setItem(REMEMBER_DEVICE_KEY, remember ? '1' : '0');
            }
            catch (_) { }
        },
        getSavedAccounts: function () { return readSavedAccountIndex().slice(); },
        isAccountSaved: function (id) { return isSavedAccountId(id); },
        getActiveSavedAccountId: function () { return activeSavedAccountId(); },
        clearSavedAccountSession: function (id) {
            if (!id)
                return false;
            removeSavedAccountStorage(id);
            if (activeSavedAccountId() === String(id)) {
                try {
                    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                }
                catch (_) { }
            }
            return true;
        },
        hasSavedAccountSession: function (id) {
            var _a;
            if (!id || !authStorageKey)
                return false;
            try {
                var saved = parseStoredSession(localStorage.getItem(savedAccountStorageKey(id, authStorageKey)));
                return !!((saved === null || saved === void 0 ? void 0 : saved.refresh_token) && ((_a = saved === null || saved === void 0 ? void 0 : saved.user) === null || _a === void 0 ? void 0 : _a.id) === id);
            }
            catch (_) {
                return false;
            }
        },
        saveCurrentAccount: function () {
            return __awaiter(this, arguments, void 0, function (profileOverride) {
                var _a, data, error, session, accountUser, existing, meta, profile, record, records;
                if (profileOverride === void 0) { profileOverride = null; }
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!client)
                                throw new Error('Frnxup is not connected. Please refresh and try again.');
                            return [4 /*yield*/, client.auth.getSession()];
                        case 1:
                            _a = _b.sent(), data = _a.data, error = _a.error;
                            if (error)
                                throw error;
                            session = data === null || data === void 0 ? void 0 : data.session;
                            accountUser = session === null || session === void 0 ? void 0 : session.user;
                            if (!(accountUser === null || accountUser === void 0 ? void 0 : accountUser.id) || !session.refresh_token)
                                throw new Error('Your active login could not be saved. Please sign in again.');
                            existing = savedAccountRecord(accountUser.id);
                            meta = accountUser.user_metadata || {};
                            profile = profileOverride || this.profile || {};
                            record = {
                                id: String(accountUser.id), email: accountUser.email || (existing === null || existing === void 0 ? void 0 : existing.email) || '',
                                display_name: profile.display_name || profile.full_name || profile.username || meta.display_name || meta.full_name || meta.name || accountUser.email || 'Frnxup account',
                                username: profile.username || meta.username || (existing === null || existing === void 0 ? void 0 : existing.username) || '',
                                avatar_path: profile.avatar_path || meta.avatar_path || (existing === null || existing === void 0 ? void 0 : existing.avatar_path) || '',
                                avatar_url: profile.avatar_url || meta.avatar_url || (existing === null || existing === void 0 ? void 0 : existing.avatar_url) || '',
                                created_at: (existing === null || existing === void 0 ? void 0 : existing.created_at) || new Date().toISOString(), last_used_at: new Date().toISOString()
                            };
                            records = readSavedAccountIndex().filter(function (item) { return String(item.id) !== String(accountUser.id); });
                            records.unshift(record);
                            try {
                                localStorage.setItem(savedAccountStorageKey(accountUser.id, authStorageKey), JSON.stringify(session));
                                if (!writeSavedAccountIndex(records))
                                    throw new Error('Your browser could not save the account list. Check that site storage is enabled.');
                                localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(accountUser.id));
                                clearLegacyAuthStorage(authStorageKey);
                                this.user = accountUser;
                                this.sessionPresent = true;
                                this._fastSessionReady = true;
                                return [2 /*return*/, record];
                            }
                            catch (error) {
                                try {
                                    localStorage.removeItem(savedAccountStorageKey(accountUser.id, authStorageKey));
                                }
                                catch (_) { }
                                throw error;
                            }
                            return [2 /*return*/];
                    }
                });
            });
        },
        activateSavedAccount: function (id) {
            var _a;
            if (!isSavedAccountId(id) || !authStorageKey)
                return false;
            try {
                var saved = parseStoredSession(localStorage.getItem(savedAccountStorageKey(id, authStorageKey)));
                if (!(saved === null || saved === void 0 ? void 0 : saved.refresh_token) || ((_a = saved === null || saved === void 0 ? void 0 : saved.user) === null || _a === void 0 ? void 0 : _a.id) !== id)
                    return false;
                localStorage.setItem(ACTIVE_ACCOUNT_KEY, String(id));
                clearLegacyAuthStorage(authStorageKey);
                this.setActivePage(null, true);
                var records = readSavedAccountIndex();
                records.forEach(function (record) { if (String(record.id) === String(id))
                    record.last_used_at = new Date().toISOString(); });
                writeSavedAccountIndex(records);
                return true;
            }
            catch (_) {
                return false;
            }
        },
        removeSavedAccount: function (id) {
            if (!id)
                return false;
            var records = readSavedAccountIndex();
            var next = records.filter(function (record) { return String(record.id) !== String(id); });
            if (next.length === records.length)
                return false;
            removeSavedAccountStorage(id);
            if (activeSavedAccountId() === String(id)) {
                try {
                    localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                }
                catch (_) { }
                clearLegacyAuthStorage(authStorageKey);
            }
            if (!writeSavedAccountIndex(next))
                throw new Error('Your saved account list could not be updated.');
            return true;
        },
        clearSavedAccounts: function () {
            var records = readSavedAccountIndex();
            records.forEach(function (record) { return removeSavedAccountStorage(record.id); });
            try {
                for (var i = localStorage.length - 1; i >= 0; i--) {
                    var key = localStorage.key(i);
                    if (key && key.indexOf(SAVED_SESSION_PREFIX) === 0)
                        localStorage.removeItem(key);
                }
                localStorage.removeItem(SAVED_ACCOUNTS_KEY);
                localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
            }
            catch (_) { }
            clearLegacyAuthStorage(authStorageKey);
            this.setActivePage(null, true);
            return true;
        },
        prepareForAnotherAccountLogin: function () {
            return __awaiter(this, void 0, void 0, function () {
                var savedCurrent, data, result;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!(client === null || client === void 0 ? void 0 : client.auth))
                                throw new Error('Frnxup authentication is unavailable. Refresh and try again.');
                            savedCurrent = !!(this.user && isSavedAccountId(this.user.id));
                            if (!savedCurrent) return [3 /*break*/, 2];
                            return [4 /*yield*/, client.auth.getSession()];
                        case 1:
                            data = (_b.sent()).data;
                            if ((_a = data === null || data === void 0 ? void 0 : data.session) === null || _a === void 0 ? void 0 : _a.refresh_token)
                                localStorage.setItem(savedAccountStorageKey(this.user.id, authStorageKey), JSON.stringify(data.session));
                            // Do not revoke the refresh token for a saved account; the next page
                            // restores it from its isolated namespace when the user selects it.
                            try {
                                localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                            }
                            catch (_) { }
                            clearLegacyAuthStorage(authStorageKey);
                            return [3 /*break*/, 4];
                        case 2:
                            try {
                                localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
                            }
                            catch (_) { }
                            return [4 /*yield*/, client.auth.signOut({ scope: 'local' })];
                        case 3:
                            result = _b.sent();
                            if (result === null || result === void 0 ? void 0 : result.error)
                                throw result.error;
                            clearLegacyAuthStorage(authStorageKey);
                            _b.label = 4;
                        case 4:
                            this.setActivePage(null, true);
                            this.user = null;
                            this.profile = null;
                            this.sessionPresent = false;
                            this._fastSessionReady = false;
                            this._profileLoadedUserId = null;
                            return [2 /*return*/, true];
                    }
                });
            });
        },
        checkSessionFast: function () {
            return __awaiter(this, void 0, void 0, function () {
                var cached, result, session;
                var _this = this;
                var _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!client)
                                return [2 /*return*/, null];
                            if (this._fastSessionReady && this.user)
                                return [2 /*return*/, this.user];
                            cached = readStoredSession();
                            if (cached && tokenIsFresh(cached)) {
                                this.user = cached.user;
                                this.profile = null;
                                this.sessionPresent = true;
                                this._fastSessionReady = true;
                                // Let Supabase complete initialization/refresh in the background.
                                withTimeout(client.auth.getSession(), 5000, null).then(function (result) {
                                    var _a, _b, _c;
                                    if ((_b = (_a = result === null || result === void 0 ? void 0 : result.data) === null || _a === void 0 ? void 0 : _a.session) === null || _b === void 0 ? void 0 : _b.user) {
                                        _this.user = result.data.session.user;
                                        _this.sessionPresent = true;
                                    }
                                    else if (result && !((_c = result.data) === null || _c === void 0 ? void 0 : _c.session)) {
                                        _this.user = null;
                                        _this.profile = null;
                                        _this.sessionPresent = false;
                                        if (requiresAccountSession(location.pathname) && !isChallengeArenaPage() && !FX._forcedAccessRedirect)
                                            location.replace(loginDestination());
                                    }
                                });
                                return [2 /*return*/, this.user];
                            }
                            return [4 /*yield*/, withTimeout(client.auth.getSession(), 6500, null)];
                        case 1:
                            result = _b.sent();
                            session = ((_a = result === null || result === void 0 ? void 0 : result.data) === null || _a === void 0 ? void 0 : _a.session) || null;
                            if ((session === null || session === void 0 ? void 0 : session.user) && tokenIsFresh(session, 5)) {
                                this.user = session.user;
                                this.profile = null;
                                this.sessionPresent = true;
                                this._fastSessionReady = true;
                                return [2 /*return*/, this.user];
                            }
                            this.user = null;
                            this.profile = null;
                            this.sessionPresent = false;
                            return [2 /*return*/, null];
                    }
                });
            });
        },
        startPresence: function () {
            if (!client || !this.user || typeof client.channel !== 'function')
                return null;
            if (this._presenceChannel && this._presenceUserId === this.user.id)
                return this._presenceChannel;
            this.stopPresence();
            var userId = this.user.id;
            var channel = client.channel('frnxup-online-presence', { config: { presence: { key: userId } } });
            this._presenceChannel = channel;
            this._presenceUserId = userId;
            if (channel && typeof channel.on === 'function') {
                var notify = function () { try {
                    document.dispatchEvent(new Event('frnxup:presence-sync'));
                }
                catch (_) { } };
                channel.on('presence', { event: 'sync' }, notify);
                channel.on('presence', { event: 'join' }, notify);
                channel.on('presence', { event: 'leave' }, notify);
            }
            channel.subscribe(function (status) {
                if (status === 'SUBSCRIBED') {
                    Promise.resolve(channel.track({ user_id: userId, online_at: new Date().toISOString() })).catch(function () { });
                }
            });
            return channel;
        },
        stopPresence: function () {
            var channel = this._presenceChannel;
            this._presenceChannel = null;
            this._presenceUserId = null;
            if (channel && client && typeof client.removeChannel === 'function') {
                try {
                    client.removeChannel(channel);
                }
                catch (_) {
                    try {
                        channel.unsubscribe();
                    }
                    catch (ignore) { }
                }
            }
        },
        loadUser: function () {
            return __awaiter(this, void 0, void 0, function () {
                var _this = this;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!client)
                                return [2 /*return*/, null];
                            if (this.user && this._fastSessionReady) {
                                // Return the authenticated member immediately. Profile/settings hydrate
                                // in the background so mobile users can start using the page sooner.
                                this.startPresence();
                                this.loadProfile().catch(function () { });
                                return [2 /*return*/, this.user];
                            }
                            if (this._loadUserPromise)
                                return [2 /*return*/, this._loadUserPromise];
                            this._loadUserPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                                var user;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, this.checkSessionFast()];
                                        case 1:
                                            user = _a.sent();
                                            if (user) {
                                                this.startPresence();
                                                this.loadProfile().catch(function () { });
                                            }
                                            return [2 /*return*/, user];
                                    }
                                });
                            }); })();
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, , 3, 4]);
                            return [4 /*yield*/, this._loadUserPromise];
                        case 2: return [2 /*return*/, _a.sent()];
                        case 3:
                            this._loadUserPromise = null;
                            return [7 /*endfinally*/];
                        case 4: return [2 /*return*/];
                    }
                });
            });
        },
        accountRestrictionMessage: function (status) {
            if (status === 'banned')
                return 'This account is banned from using Frnxup, contact Frnxup support at frnxup@gmail.com.';
            if (status === 'suspended')
                return 'This account has been suspended by Frnxup administrators. Submit an appeal at /Auth/appeal.html or contact Frnxup support at frnxup@gmail.com.';
            return 'This account cannot currently access Frnxup. Contact support at frnxup@gmail.com.';
        },
        blockRestrictedAccount: function (status) {
            return __awaiter(this, void 0, void 0, function () {
                var state, _2, target;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            state = status === 'banned' ? 'banned' : 'suspended';
                            this._forcedAccessRedirect = true;
                            this.user = null;
                            this.profile = null;
                            this.sessionPresent = false;
                            this._fastSessionReady = false;
                            this._profileLoadedUserId = null;
                            try {
                                sessionStorage.setItem('frnxup_account_restricted', state);
                            }
                            catch (_) { }
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 4, , 5]);
                            if (!client) return [3 /*break*/, 3];
                            return [4 /*yield*/, client.auth.signOut()];
                        case 2:
                            _a.sent();
                            _a.label = 3;
                        case 3: return [3 /*break*/, 5];
                        case 4:
                            _2 = _a.sent();
                            return [3 /*break*/, 5];
                        case 5:
                            target = "/Auth/index.html?accountStatus=".concat(encodeURIComponent(state));
                            if (!(location.pathname === '/Auth/index.html' && new URLSearchParams(location.search).get('accountStatus') === state)) {
                                location.replace(target);
                            }
                            return [2 /*return*/, null];
                    }
                });
            });
        },
        verifyAccountStatus: function () {
            return __awaiter(this, void 0, void 0, function () {
                var userId, _a, data, error;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (!client || !this.user)
                                return [2 /*return*/, null];
                            userId = this.user.id;
                            return [4 /*yield*/, client.from('profiles').select('account_status').eq('id', userId).maybeSingle()];
                        case 1:
                            _a = _b.sent(), data = _a.data, error = _a.error;
                            if (error || !data)
                                return [2 /*return*/, null];
                            if (data.account_status !== 'active')
                                return [2 /*return*/, this.blockRestrictedAccount(data.account_status)];
                            return [2 /*return*/, data.account_status];
                    }
                });
            });
        },
        loadProfile: function () {
            return __awaiter(this, void 0, void 0, function () {
                var userId;
                var _this = this;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!client || !this.user)
                                return [2 /*return*/, null];
                            return [4 /*yield*/, mfaSessionReadyForDatabase()];
                        case 1:
                            // Never issue profile reads on an AAL1 session when the account has
                            // opted into MFA. This also protects background callers of loadProfile.
                            if (!(_a.sent()))
                                return [2 /*return*/, null];
                            userId = this.user.id;
                            if (this._profileLoadedUserId === userId)
                                return [2 /*return*/, this.profile];
                            if (this._profilePromise && this._profilePromiseUserId === userId)
                                return [2 /*return*/, this._profilePromise];
                            this._profilePromiseUserId = userId;
                            this._profilePromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                                var _a, result;
                                var _b, _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0: return [4 /*yield*/, Promise.all([
                                                withTimeout(client.from('profiles').select('*').eq('id', userId).maybeSingle(), 2500, null),
                                                this.loadSettings()
                                            ])];
                                        case 1:
                                            _a = __read.apply(void 0, [_d.sent(), 1]), result = _a[0];
                                            if (!(((_b = this.user) === null || _b === void 0 ? void 0 : _b.id) === userId)) return [3 /*break*/, 3];
                                            this.profile = result && !result.error ? (result.data || null) : null;
                                            if (result)
                                                this._profileLoadedUserId = userId;
                                            if (!(((_c = this.profile) === null || _c === void 0 ? void 0 : _c.account_status) && this.profile.account_status !== 'active')) return [3 /*break*/, 3];
                                            return [4 /*yield*/, this.blockRestrictedAccount(this.profile.account_status)];
                                        case 2:
                                            _d.sent();
                                            return [2 /*return*/, null];
                                        case 3: return [2 /*return*/, this.profile];
                                    }
                                });
                            }); })();
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, , 4, 5]);
                            return [4 /*yield*/, this._profilePromise];
                        case 3: return [2 /*return*/, _a.sent()];
                        case 4:
                            if (this._profilePromiseUserId === userId) {
                                this._profilePromise = null;
                                this._profilePromiseUserId = null;
                            }
                            return [7 /*endfinally*/];
                        case 5: return [2 /*return*/];
                    }
                });
            });
        },
        requireAuth: function () {
            return __awaiter(this, void 0, void 0, function () {
                var user;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, this.loadUser()];
                        case 1:
                            user = _a.sent();
                            if (!user) {
                                this.showAuthNotice('Please sign in to use this feature.');
                                return [2 /*return*/, null];
                            }
                            return [2 /*return*/, user];
                    }
                });
            });
        },
        showAuthNotice: function (message, destination) {
            if (destination === void 0) { destination = '/Auth/index.html'; }
            var main = document.querySelector('main');
            if (!main)
                return;
            var notice = document.getElementById('fx-auth-notice');
            if (!notice) {
                notice = document.createElement('div');
                notice.id = 'fx-auth-notice';
                notice.className = 'auth-state-notice';
                main.prepend(notice);
            }
            var next = encodeURIComponent(location.pathname + location.search + location.hash);
            var href = destination.includes('?') ? destination : "".concat(destination, "?next=").concat(next);
            notice.textContent = '';
            var text = document.createElement('span');
            text.textContent = "".concat(message, " ");
            var link = document.createElement('a');
            link.href = href;
            link.textContent = 'Sign in';
            notice.append(text, link);
        },
        trackActivity: function (action_1) {
            return __awaiter(this, arguments, void 0, function (action, entityType, entityId, details) {
                var error, _3;
                if (entityType === void 0) { entityType = null; }
                if (entityId === void 0) { entityId = null; }
                if (details === void 0) { details = {}; }
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!client || !this.user)
                                return [2 /*return*/, false];
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, client.rpc('frnxup_log_activity', {
                                    p_action: String(action || 'activity').slice(0, 48),
                                    p_entity_type: entityType ? String(entityType).slice(0, 48) : null,
                                    p_entity_id: entityId == null ? null : String(entityId).slice(0, 160),
                                    p_details: details && typeof details === 'object' ? details : {}
                                })];
                        case 2:
                            error = (_a.sent()).error;
                            return [2 /*return*/, !error];
                        case 3:
                            _3 = _a.sent();
                            return [2 /*return*/, false];
                        case 4: return [2 /*return*/];
                    }
                });
            });
        },
        invoke: function (name, body) {
            return __awaiter(this, void 0, void 0, function () {
                var _a, data, error, message, detail, _4, thrown;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!client)
                                throw new Error('Connect your Frnxup Supabase project first. See README.md.');
                            return [4 /*yield*/, client.functions.invoke(name, { body: body })];
                        case 1:
                            _a = _c.sent(), data = _a.data, error = _a.error;
                            if (!error) return [3 /*break*/, 6];
                            message = error.message || 'The server request failed.';
                            detail = null;
                            _c.label = 2;
                        case 2:
                            _c.trys.push([2, 4, , 5]);
                            return [4 /*yield*/, ((_b = error.context) === null || _b === void 0 ? void 0 : _b.json())];
                        case 3:
                            detail = _c.sent();
                            if (detail === null || detail === void 0 ? void 0 : detail.error)
                                message = detail.error;
                            return [3 /*break*/, 5];
                        case 4:
                            _4 = _c.sent();
                            return [3 /*break*/, 5];
                        case 5:
                            thrown = new Error(message);
                            if (detail && typeof detail === 'object') {
                                thrown.code = detail.code || null;
                                thrown.diagnostics = detail.database_error || null;
                                thrown.project_ref = detail.project_ref || null;
                                thrown.auth_user_id = detail.auth_user_id || null;
                                thrown.server_detail = detail;
                            }
                            throw thrown;
                        case 6:
                            if (data === null || data === void 0 ? void 0 : data.error)
                                throw new Error(data.error);
                            return [2 /*return*/, data];
                    }
                });
            });
        },
        upload: function (file_1) {
            return __awaiter(this, arguments, void 0, function (file, folder) {
                var limits, max, type, isMessageDocument, ext, documentMimeTypes, contentType, path, error;
                if (folder === void 0) { folder = 'posts'; }
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!this.enabled('uploads_enabled'))
                                throw new Error('Media uploads are temporarily disabled by Frnxup administrators.');
                            if (!client || !this.user)
                                throw new Error('Please sign in first.');
                            if (!file)
                                return [2 /*return*/, null];
                            limits = { avatars: 5 * 1024 * 1024, covers: 12 * 1024 * 1024, 'pages-avatar': 5 * 1024 * 1024, 'pages-cover': 12 * 1024 * 1024, messages: 30 * 1024 * 1024, statuses: 60 * 1024 * 1024, posts: 100 * 1024 * 1024, market: 15 * 1024 * 1024, verification: 10 * 1024 * 1024, ads: 50 * 1024 * 1024 };
                            max = limits[folder] || 30 * 1024 * 1024;
                            if (file.size > max)
                                throw new Error("File is too large. The limit for ".concat(folder, " is ").concat(Math.round(max / 1024 / 1024), " MB."));
                            type = file.type || '';
                            if (['avatars', 'covers', 'pages-avatar', 'pages-cover'].includes(folder) && !type.startsWith('image/'))
                                throw new Error('Please select an image file.');
                            if (['posts', 'statuses'].includes(folder) && !(type.startsWith('image/') || type.startsWith('video/')))
                                throw new Error('Please select an image or video file.');
                            if (folder === 'market' && !type.startsWith('image/'))
                                throw new Error('Marketplace listing photographs must be image files.');
                            if (folder === 'ads' && !(type.startsWith('image/') || type.startsWith('video/')))
                                throw new Error('Advertisement media must be an image or video file.');
                            isMessageDocument = folder === 'messages' && /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(file.name || '');
                            if (folder === 'messages' && !(type.startsWith('image/') || type.startsWith('video/') || type.startsWith('audio/') || isMessageDocument))
                                throw new Error('Unsupported message attachment. Choose an image, video, audio file or supported document.');
                            ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
                            documentMimeTypes = {
                                pdf: 'application/pdf', doc: 'application/msword',
                                docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                                xls: 'application/vnd.ms-excel',
                                xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                                ppt: 'application/vnd.ms-powerpoint',
                                pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
                                txt: 'text/plain', csv: 'text/csv', odt: 'application/vnd.oasis.opendocument.text',
                                ods: 'application/vnd.oasis.opendocument.spreadsheet', odp: 'application/vnd.oasis.opendocument.presentation'
                            };
                            contentType = isMessageDocument ? (documentMimeTypes[ext] || file.type || 'application/octet-stream') : (file.type || 'application/octet-stream');
                            path = "".concat(this.user.id, "/").concat(folder, "/").concat(Date.now(), "-").concat(crypto.randomUUID(), ".").concat(ext);
                            return [4 /*yield*/, client.storage.from('frnxup-media').upload(path, file, { upsert: false, contentType: contentType })];
                        case 1:
                            error = (_a.sent()).error;
                            if (error)
                                throw error;
                            return [2 /*return*/, path];
                    }
                });
            });
        },
        trackMediaUrl: function (path, url) {
            var objectPath = String(path || '').trim();
            var mediaUrl = String(url || '').trim();
            if (!objectPath || !mediaUrl)
                return mediaUrl;
            try {
                var key = new URL(mediaUrl, location.href).href;
                mediaUrlPathByUrl.set(key, objectPath);
                if (mediaUrlPathByUrl.size > 1500)
                    mediaUrlPathByUrl.delete(mediaUrlPathByUrl.keys().next().value);
            }
            catch (_) { }
            return mediaUrl;
        },
        mediaUrl: function (path) {
            return __awaiter(this, void 0, void 0, function () {
                var objectPath, _a, data, error, _5;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            objectPath = String(path || '').trim();
                            if (!objectPath || !client)
                                return [2 /*return*/, ''];
                            _b.label = 1;
                        case 1:
                            _b.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, client.storage.from('frnxup-media').createSignedUrl(objectPath, 3600)];
                        case 2:
                            _a = _b.sent(), data = _a.data, error = _a.error;
                            if (error || !(data === null || data === void 0 ? void 0 : data.signedUrl))
                                return [2 /*return*/, ''];
                            return [2 /*return*/, FX.trackMediaUrl(objectPath, data.signedUrl)];
                        case 3:
                            _5 = _b.sent();
                            return [2 /*return*/, ''];
                        case 4: return [2 /*return*/];
                    }
                });
            });
        },
        profileAvatarUrl: function (profileOrPath_1) {
            return __awaiter(this, arguments, void 0, function (profileOrPath, ownerId) {
                var raw, path, url, stored, candidates, cacheKey, cached, pending;
                var _this = this;
                if (ownerId === void 0) { ownerId = ''; }
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            raw = String(typeof profileOrPath === 'string'
                                ? profileOrPath
                                : ((profileOrPath === null || profileOrPath === void 0 ? void 0 : profileOrPath.avatar_path) || (profileOrPath === null || profileOrPath === void 0 ? void 0 : profileOrPath.avatar_url) || '')).trim();
                            if (!raw)
                                return [2 /*return*/, ''];
                            path = raw;
                            try {
                                if (/^(?:https?:)?\/\//i.test(raw) || raw.charAt(0) === '/') {
                                    url = new URL(raw, location.href);
                                    stored = url.pathname.match(/\/storage\/v1\/object\/(?:sign|public|authenticated)\/frnxup-media\/(.+)$/i);
                                    if (stored)
                                        path = decodeURIComponent(stored[1]);
                                    else if (url.protocol === 'https:' || url.origin === location.origin)
                                        return [2 /*return*/, url.href];
                                    else
                                        return [2 /*return*/, ''];
                                }
                                else if (/^(?:data:image\/|blob:)/i.test(raw)) {
                                    return [2 /*return*/, raw];
                                }
                            }
                            catch (_) {
                                return [2 /*return*/, ''];
                            }
                            path = String(path || '').replace(/^\/+/, '').replace(/^frnxup-media\//i, '').split('?')[0];
                            if (!path)
                                return [2 /*return*/, ''];
                            candidates = [path];
                            if (ownerId && /^avatars\//i.test(path) && path.indexOf(String(ownerId) + '/') !== 0)
                                candidates.push(String(ownerId) + '/' + path);
                            if (ownerId && !path.includes('/') && !/^[0-9a-f-]{36}$/i.test(path))
                                candidates.push(String(ownerId) + '/avatars/' + path);
                            cacheKey = String(ownerId || '') + ':' + path;
                            cached = profileAvatarUrlCache.get(cacheKey);
                            if (cached && cached.expiresAt > Date.now())
                                return [2 /*return*/, cached.url];
                            if (profileAvatarUrlInflight.has(cacheKey))
                                return [2 /*return*/, profileAvatarUrlInflight.get(cacheKey)];
                            pending = (function () { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b, candidate, url, e_1_1;
                                var e_1, _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _d.trys.push([0, 5, 6, 7]);
                                            _a = __values(__spreadArray([], __read(new Set(candidates)), false)), _b = _a.next();
                                            _d.label = 1;
                                        case 1:
                                            if (!!_b.done) return [3 /*break*/, 4];
                                            candidate = _b.value;
                                            return [4 /*yield*/, FX.mediaUrl(candidate)];
                                        case 2:
                                            url = _d.sent();
                                            if (url) {
                                                profileAvatarUrlCache.set(cacheKey, { url: url, expiresAt: Date.now() + 50 * 60 * 1000 });
                                                return [2 /*return*/, url];
                                            }
                                            _d.label = 3;
                                        case 3:
                                            _b = _a.next();
                                            return [3 /*break*/, 1];
                                        case 4: return [3 /*break*/, 7];
                                        case 5:
                                            e_1_1 = _d.sent();
                                            e_1 = { error: e_1_1 };
                                            return [3 /*break*/, 7];
                                        case 6:
                                            try {
                                                if (_b && !_b.done && (_c = _a.return)) _c.call(_a);
                                            }
                                            finally { if (e_1) throw e_1.error; }
                                            return [7 /*endfinally*/];
                                        case 7: return [2 /*return*/, ''];
                                    }
                                });
                            }); })();
                            profileAvatarUrlInflight.set(cacheKey, pending);
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, , 3, 4]);
                            return [4 /*yield*/, pending];
                        case 2: return [2 /*return*/, _a.sent()];
                        case 3:
                            profileAvatarUrlInflight.delete(cacheKey);
                            return [7 /*endfinally*/];
                        case 4: return [2 /*return*/];
                    }
                });
            });
        },
        conversationMemberProfiles: function (conversationIds_1) {
            return __awaiter(this, arguments, void 0, function (conversationIds, userIds) {
                var ids, members, _a, data, error;
                var _b;
                if (userIds === void 0) { userIds = null; }
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!client || !((_b = this.user) === null || _b === void 0 ? void 0 : _b.id))
                                return [2 /*return*/, []];
                            ids = Array.isArray(conversationIds) ? __spreadArray([], __read(new Set(conversationIds.filter(Boolean))), false) : [];
                            members = Array.isArray(userIds) ? __spreadArray([], __read(new Set(userIds.filter(Boolean))), false) : null;
                            if (!ids.length)
                                return [2 /*return*/, []];
                            return [4 /*yield*/, client.rpc('frnxup_conversation_member_profiles', {
                                    p_conversation_ids: ids,
                                    p_user_ids: (members === null || members === void 0 ? void 0 : members.length) ? members : null
                                })];
                        case 1:
                            _a = _c.sent(), data = _a.data, error = _a.error;
                            if (error)
                                throw error;
                            return [2 /*return*/, Array.isArray(data) ? data : []];
                    }
                });
            });
        },
        relatedMemberProfiles: function (userIds) {
            return __awaiter(this, void 0, void 0, function () {
                var ids, _a, data, error;
                var _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            if (!client || !((_b = this.user) === null || _b === void 0 ? void 0 : _b.id))
                                return [2 /*return*/, []];
                            ids = Array.isArray(userIds) ? __spreadArray([], __read(new Set(userIds.filter(Boolean))), false) : [];
                            if (!ids.length)
                                return [2 /*return*/, []];
                            return [4 /*yield*/, client.rpc('frnxup_related_member_profiles', { p_user_ids: ids })];
                        case 1:
                            _a = _c.sent(), data = _a.data, error = _a.error;
                            if (error)
                                throw error;
                            return [2 /*return*/, Array.isArray(data) ? data : []];
                    }
                });
            });
        },
        profileLink: function (id) {
            return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
                return [2 /*return*/, "../Dashboard/profile.html?id=".concat(encodeURIComponent(id))];
            }); });
        },
        activePageId: function () { try {
            return localStorage.getItem('frnxup_active_page_id') || null;
        }
        catch (_) {
            return null;
        } },
        setActivePage: function (pageId, intentionalClear) {
            if (intentionalClear === void 0) { intentionalClear = false; }
            try {
                if (pageId) {
                    localStorage.setItem('frnxup_active_page_id', String(pageId));
                    return true;
                }
                if (intentionalClear !== true)
                    return false;
                localStorage.removeItem('frnxup_active_page_id');
                return true;
            }
            catch (_) {
                return false;
            }
        },
        setMessage: function (element, message, kind) {
            if (kind === void 0) { kind = 'info'; }
            if (typeof element === 'string')
                element = document.querySelector(element);
            if (element) {
                element.textContent = message;
                element.dataset.kind = kind;
            }
        },
        admin: function (action_1) {
            return __awaiter(this, arguments, void 0, function (action, params) {
                var staffToken;
                if (params === void 0) { params = {}; }
                return __generator(this, function (_a) {
                    staffToken = null;
                    try {
                        staffToken = sessionStorage.getItem('frnxup_admin_staff_session');
                    }
                    catch (_) { }
                    return [2 /*return*/, this.invoke('admin-control', __assign(__assign({}, params), { action: action, staff_session_token: staffToken }))];
                });
            });
        }
    };
    window.FX = FX;
    // Shared Frnxup profile fallback. It only fills user-avatar slots that have
    // no uploaded image; it does not touch suggestion rails or their swipe logic.
    (function (FX) {
        if (!FX || window.__FRNXUP_DEFAULT_AVATAR_INSTALLED)
            return;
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
            if (!node || !node.querySelectorAll)
                return false;
            if (node.style && /url\s*\(/i.test(node.style.backgroundImage || ''))
                return true;
            var images = node.querySelectorAll('img');
            for (var i = 0; i < images.length; i++) {
                if (!images[i].classList.contains('fx-default-avatar-image'))
                    return true;
            }
            return false;
        }
        function removeMarker(node) {
            if (!node || !node.classList)
                return;
            var defaults = node.querySelectorAll ? node.querySelectorAll('.fx-default-avatar-image') : [];
            for (var i = 0; i < defaults.length; i++) {
                if (defaults[i].parentNode)
                    defaults[i].parentNode.removeChild(defaults[i]);
            }
            node.classList.remove('fx-has-default-avatar');
            if (node.getAttribute('data-fx-default-avatar-applied') === '1') {
                node.removeAttribute('data-fx-default-avatar-applied');
            }
        }
        function hasExcludedAncestor(node) {
            var current = node;
            while (current && current !== document) {
                if (current.classList && (current.classList.contains('fx-sponsored-ad') || current.hasAttribute('data-ad-card')))
                    return true;
                current = current.parentNode;
            }
            return false;
        }
        function applyOne(node) {
            if (!node || node.nodeType !== 1 || !document.documentElement.contains(node))
                return;
            // Some renderers use the image element itself as the avatar slot. Never
            // replace an uploaded image or try to append children to an IMG element.
            if (String(node.tagName || '').toLowerCase() === 'img')
                return;
            if (hasExcludedAncestor(node))
                return;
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
            if (!root)
                return;
            if (root.nodeType === 1 && root.matches && root.matches(selectors))
                applyOne(root);
            if (!root.querySelectorAll)
                return;
            var found = root.querySelectorAll(selectors);
            for (var i = 0; i < found.length; i++)
                applyOne(found[i]);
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
            if (!failed || String(failed.tagName || '').toLowerCase() !== 'img' || failed.classList.contains('fx-default-avatar-image'))
                return;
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
                    if (failed.parentNode)
                        failed.parentNode.removeChild(failed);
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
                        if (added[j].nodeType === 1)
                            scan(added[j]);
                    }
                }
            });
            observer.observe(document.documentElement, { childList: true, subtree: true });
            window.__FRNXUP_DEFAULT_AVATAR_OBSERVER = observer;
        }
    })(window.FX);
    try {
        window.addEventListener('storage', function (event) { if ((event === null || event === void 0 ? void 0 : event.key) === ACTIVE_ACCOUNT_KEY && event.oldValue !== event.newValue)
            location.reload(); });
    }
    catch (_) { }
    // Unified, theme-aware content state manager. Feature pages render real states
    // instead of treating connection failures as empty collections.
    var FXStates = (function () {
        var base = '/Asset/States/';
        var icons = {
            loading: 'loading.gif', offline: 'offline.gif', connection: 'connection.gif',
            server: 'server.gif', slow: 'slow.gif', empty: 'empty.gif', unavailable: 'unavailable.gif',
            permission: 'permission.gif', auth: 'permission.gif', image: 'image.gif', video: 'video.gif',
            upload: 'upload.gif', success: 'success.gif', configuration: 'server.gif'
        };
        var copy = {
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
        var retryRecords = new Map();
        var retryDelays = [3000, 7000, 15000];
        var banner = null;
        var bannerTimer = null;
        function el(target) {
            if (!target)
                return null;
            if (typeof target === 'string')
                return document.querySelector(target);
            return target.nodeType === 1 ? target : null;
        }
        function text(value, fallback) {
            if (fallback === void 0) { fallback = ''; }
            return String(value !== null && value !== void 0 ? value : fallback);
        }
        function stateMarkup(type, options) {
            var _a;
            if (options === void 0) { options = {}; }
            var key = icons[type] ? type : 'unavailable';
            var _b = __read(copy[key], 2), defaultTitle = _b[0], defaultMessage = _b[1];
            var reducedMotion = !!((_a = window.matchMedia) === null || _a === void 0 ? void 0 : _a.call(window, '(prefers-reduced-motion: reduce)').matches);
            var iconFile = reducedMotion ? icons[key].replace(/\.gif$/, '.png') : icons[key];
            var title = FX.esc(text(options.title, defaultTitle));
            var message = FX.esc(text(options.message, defaultMessage));
            var detail = options.detail ? "<small class=\"fx-state-detail\">".concat(FX.esc(options.detail), "</small>") : '';
            var button = options.retry ? "<button type=\"button\" class=\"fx-state-retry\" data-fx-state-retry>".concat(FX.esc(options.retryLabel || 'Try again'), "</button>") : '';
            var href = options.href ? "<a class=\"fx-state-link\" href=\"".concat(FX.esc(options.href), "\">").concat(FX.esc(options.linkLabel || 'Sign in'), "</a>") : '';
            return "<section class=\"fx-state-card".concat(options.compact ? ' is-compact' : '').concat(options.inline ? ' is-inline' : '', "\" data-fx-state-card=\"").concat(key, "\" role=\"").concat(['offline', 'connection', 'server', 'slow', 'permission', 'auth', 'unavailable'].includes(key) ? 'alert' : 'status', "\" aria-live=\"").concat(['offline', 'connection', 'server', 'slow', 'permission', 'auth', 'unavailable'].includes(key) ? 'assertive' : 'polite', "\"><img class=\"fx-state-gif\" src=\"").concat(base).concat(iconFile, "?v=20261204-soft-purple-states-v2\" alt=\"\" width=\"88\" height=\"88\" loading=\"eager\" decoding=\"async\"><div class=\"fx-state-copy\"><b>").concat(title, "</b><span>").concat(message, "</span>").concat(detail).concat(button).concat(href, "</div></section>");
        }
        function render(target, type, options) {
            if (options === void 0) { options = {}; }
            var host = el(target);
            if (!host)
                return null;
            var key = icons[type] ? type : 'unavailable';
            var preserve = options.preserve === true || (host.dataset.fxHasContent === 'true' && ['offline', 'connection', 'server', 'slow'].includes(key));
            host.dataset.fxState = key;
            if (preserve) {
                var warning = host.querySelector(':scope > .fx-state-warning');
                if (!warning) {
                    warning = document.createElement('div');
                    warning.className = 'fx-state-warning';
                    host.prepend(warning);
                }
                warning.innerHTML = stateMarkup(key, __assign(__assign({}, options), { compact: true, inline: true }));
            }
            else {
                host.innerHTML = stateMarkup(key, options);
            }
            return host;
        }
        function loading(target, options) {
            if (options === void 0) { options = {}; }
            return render(target, 'loading', options);
        }
        function empty(target, options) {
            if (options === void 0) { options = {}; }
            return render(target, 'empty', options);
        }
        function success(target, options) {
            if (options === void 0) { options = {}; }
            var host = render(target, 'success', { title: options.title || copy.success[0], message: options.message || copy.success[1], compact: options.compact !== false });
            if (host)
                setTimeout(function () { if (host.dataset.fxState === 'success') {
                    host.replaceChildren();
                    delete host.dataset.fxState;
                } }, options.duration || 3200);
            return host;
        }
        function loaded(target) {
            var host = el(target);
            if (!host)
                return;
            host.dataset.fxHasContent = 'true';
            delete host.dataset.fxState;
            host.querySelectorAll(':scope > .fx-state-warning').forEach(function (node) { return node.remove(); });
            var record = retryRecords.get(host);
            if (record) {
                if (record.timer)
                    clearTimeout(record.timer);
                record.count = 0;
                record.failed = false;
            }
        }
        function clearUpload(target) {
            var original = el(target);
            if (!original)
                return;
            var host = ['P', 'SPAN', 'SMALL', 'LABEL'].includes(original.tagName) ? original.nextElementSibling : original;
            if (host === null || host === void 0 ? void 0 : host.matches('[data-fx-upload-state-slot]'))
                host.remove();
            else if (host) {
                host.replaceChildren();
                delete host.dataset.fxState;
            }
            var record = host ? retryRecords.get(host) : null;
            if (record === null || record === void 0 ? void 0 : record.timer)
                clearTimeout(record.timer);
            if (record) {
                record.failed = false;
                record.count = 0;
                record.timer = null;
            }
            if (['P', 'SPAN', 'SMALL', 'LABEL'].includes(original.tagName))
                original.textContent = '';
        }
        function classify(error) {
            var _a;
            var message = text((error === null || error === void 0 ? void 0 : error.message) || error, '').toLowerCase();
            var code = text(error === null || error === void 0 ? void 0 : error.code, '').toUpperCase();
            var status = Number((error === null || error === void 0 ? void 0 : error.status) || (error === null || error === void 0 ? void 0 : error.statusCode) || ((_a = error === null || error === void 0 ? void 0 : error.context) === null || _a === void 0 ? void 0 : _a.status) || 0);
            if (typeof navigator !== 'undefined' && navigator.onLine === false)
                return 'offline';
            if (/invalid api key|supabase.*not configured|missing.*supabase|configuration.*missing|schema cache|relation .* does not exist|function .* does not exist|could not find the .* function|bucket .* not found|table .* not found/.test(message) || ['42P01', '42883', 'PGRST202', 'PGRST205'].includes(code))
                return 'configuration';
            if (status === 401 || /jwt|token.*expired|session.*expired|not authenticated/.test(message) || code === 'PGRST301')
                return 'auth';
            if (status === 403 || code === '42501' || /permission denied|not allowed|row-level security|insufficient privilege|forbidden/.test(message))
                return 'permission';
            if (status >= 500 || status === 429 || /^5\d\d$/.test(code) || /internal server|bad gateway|service unavailable|gateway timeout|rate limit|too many requests/.test(message))
                return 'server';
            if ((error === null || error === void 0 ? void 0 : error.name) === 'AbortError' || (error === null || error === void 0 ? void 0 : error.name) === 'TimeoutError' || /timeout|timed out|deadline exceeded/.test(message))
                return 'slow';
            if (/failed to fetch|network error|network request|load failed|connection refused|could not connect|connection.*failed|network.*failed|internet disconnected|fetch failed|offline/.test(message))
                return 'connection';
            return 'unavailable';
        }
        function retryable(type) { return ['offline', 'connection', 'server', 'slow'].includes(type); }
        function scheduleRetry(host, callback, type) {
            var _this = this;
            if (!callback || !retryable(type))
                return;
            var record = retryRecords.get(host);
            if (!record) {
                record = { count: 0, timer: null, callback: callback, failed: true };
                retryRecords.set(host, record);
            }
            record.callback = callback;
            record.failed = true;
            if (record.timer || record.count >= retryDelays.length || (type === 'offline' && navigator.onLine === false))
                return;
            var delay = retryDelays[record.count++];
            record.timer = setTimeout(function () { return __awaiter(_this, void 0, void 0, function () {
                var _6;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            record.timer = null;
                            if (!record.failed || !record.callback)
                                return [2 /*return*/];
                            if (navigator.onLine === false)
                                return [2 /*return*/];
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, record.callback({ automatic: true })];
                        case 2:
                            _a.sent();
                            return [3 /*break*/, 4];
                        case 3:
                            _6 = _a.sent();
                            return [3 /*break*/, 4];
                        case 4: return [2 /*return*/];
                    }
                });
            }); }, delay);
        }
        function fail(target, error, options) {
            if (options === void 0) { options = {}; }
            var host = el(target);
            if (!host)
                return null;
            var type = classify(error);
            var _a = __read(copy[type], 2), title = _a[0], message = _a[1];
            var friendly = options.message || message;
            var retry = typeof options.retry === 'function' ? options.retry : null;
            if (retry) {
                var record = retryRecords.get(host) || { count: 0, timer: null, callback: retry, failed: true };
                record.callback = retry;
                record.failed = retryable(type);
                retryRecords.set(host, record);
            }
            render(host, type, {
                title: options.title || title,
                message: friendly,
                detail: options.showDetail ? ((error === null || error === void 0 ? void 0 : error.message) || '') : '',
                retry: !!retry,
                retryLabel: options.retryLabel || 'Try again',
                href: type === 'auth' ? '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search) : null
            });
            if (retry)
                scheduleRetry(host, retry, type);
            return type;
        }
        function failInline(target, error, options) {
            if (options === void 0) { options = {}; }
            var original = el(target);
            if (!original)
                return null;
            var host = ['P', 'SPAN', 'SMALL', 'LABEL'].includes(original.tagName) ? (function () {
                var _a;
                original.textContent = '';
                var slot = ((_a = original.nextElementSibling) === null || _a === void 0 ? void 0 : _a.matches('[data-fx-upload-state-slot]')) ? original.nextElementSibling : null;
                if (!slot) {
                    slot = document.createElement('div');
                    slot.dataset.fxUploadStateSlot = 'true';
                    slot.className = 'fx-upload-state-slot';
                    original.insertAdjacentElement('afterend', slot);
                }
                return slot;
            })() : original;
            var type = classify(error);
            var _a = __read(copy[type], 2), title = _a[0], message = _a[1];
            var retry = typeof options.retry === 'function' ? options.retry : null;
            if (retry) {
                var record = retryRecords.get(host) || { count: 0, timer: null, callback: retry, failed: retryable(type) };
                record.callback = retry;
                record.failed = retryable(type);
                retryRecords.set(host, record);
            }
            render(host, type, { title: options.title || title, message: options.message || message, detail: options.showDetail ? ((error === null || error === void 0 ? void 0 : error.message) || '') : '', retry: !!retry, retryLabel: options.retryLabel || 'Try again' });
            if (retry)
                scheduleRetry(host, retry, type);
            return type;
        }
        function failUpload(target, error, options) {
            var _a;
            if (options === void 0) { options = {}; }
            var original = el(target);
            if (!original)
                return null;
            var host = original;
            // Message placeholders are often <p>/<span>; put the card in a valid sibling div.
            if (['P', 'SPAN', 'SMALL', 'LABEL'].includes(original.tagName)) {
                original.textContent = '';
                host = ((_a = original.nextElementSibling) === null || _a === void 0 ? void 0 : _a.matches('[data-fx-upload-state-slot]')) ? original.nextElementSibling : null;
                if (!host) {
                    host = document.createElement('div');
                    host.dataset.fxUploadStateSlot = 'true';
                    host.className = 'fx-upload-state-slot';
                    original.insertAdjacentElement('afterend', host);
                }
            }
            var kind = classify(error);
            var retry = typeof options.retry === 'function' ? options.retry : null;
            if (retry) {
                var record = retryRecords.get(host) || { count: 0, timer: null, callback: retry, failed: true };
                record.callback = retry;
                record.failed = retryable(kind);
                retryRecords.set(host, record);
            }
            render(host, 'upload', {
                title: options.title || 'Upload could not be completed',
                message: options.message || (kind === 'permission' ? 'Frnxup could not save this file because access was denied. Check your account permissions and try again.' : kind === 'auth' ? 'Your sign-in may have expired. Sign in again, then retry the upload.' : kind === 'offline' ? copy.offline[1] : kind === 'slow' ? copy.slow[1] : kind === 'server' ? copy.server[1] : 'The file was not saved. Check your connection and file, then try again.'),
                detail: options.showDetail ? ((error === null || error === void 0 ? void 0 : error.message) || '') : '',
                retry: !!retry,
                retryLabel: options.retryLabel || 'Try upload again'
            });
            if (retry)
                scheduleRetry(host, retry, kind);
            return kind;
        }
        function run(target_1, task_1) {
            return __awaiter(this, arguments, void 0, function (target, task, options) {
                var host, result, error_2;
                if (options === void 0) { options = {}; }
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            host = el(target);
                            if (!host || typeof task !== 'function')
                                return [2 /*return*/];
                            if (host.dataset.fxHasContent !== 'true')
                                loading(host, options.loading || {});
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 5, , 6]);
                            return [4 /*yield*/, task()];
                        case 2:
                            result = _a.sent();
                            loaded(host);
                            if (!(typeof options.render === 'function')) return [3 /*break*/, 4];
                            return [4 /*yield*/, options.render(result, host)];
                        case 3:
                            _a.sent();
                            _a.label = 4;
                        case 4:
                            if (options.emptyWhen && options.emptyWhen(result))
                                empty(host, options.empty || {});
                            return [2 /*return*/, result];
                        case 5:
                            error_2 = _a.sent();
                            fail(host, error_2, __assign(__assign({}, options), { retry: function () { return run(host, task, options); } }));
                            return [2 /*return*/, undefined];
                        case 6: return [2 /*return*/];
                    }
                });
            });
        }
        function showBanner(kind, message, duration) {
            if (duration === void 0) { duration = 0; }
            if (!document.body)
                return;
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
            if (bannerTimer)
                clearTimeout(bannerTimer);
            if (duration)
                bannerTimer = setTimeout(function () { return banner === null || banner === void 0 ? void 0 : banner.classList.remove('is-visible'); }, duration);
        }
        function retryFailed() {
            retryRecords.forEach(function (record, host) {
                if (!host.isConnected || !record.failed || typeof record.callback !== 'function')
                    return;
                if (record.timer)
                    clearTimeout(record.timer);
                record.timer = null;
                record.count = 0;
                Promise.resolve(record.callback({ automatic: true })).catch(function () { });
            });
        }
        function initConnectivity() {
            if (!document.body)
                return;
            if (navigator.onLine === false)
                showBanner('offline', 'You are offline. Frnxup will keep your loaded content and retry when you reconnect.');
            window.addEventListener('offline', function () {
                showBanner('offline', 'You are offline. Check your internet connection. Existing content is being kept.');
                retryRecords.forEach(function (record, host) { if (host.isConnected && record.failed)
                    render(host, 'offline', { preserve: host.dataset.fxHasContent === 'true', retry: true }); });
            });
            window.addEventListener('online', function () {
                showBanner('online', 'Connection restored. Refreshing sections that did not load…', 5000);
                retryFailed();
            });
        }
        if (document.readyState === 'loading')
            document.addEventListener('DOMContentLoaded', initConnectivity, { once: true });
        else
            initConnectivity();
        document.addEventListener('click', function (event) {
            var _a;
            var button = event.target.closest('[data-fx-state-retry]');
            if (!button)
                return;
            var host = button.closest('[data-fx-state]') || ((_a = button.closest('[data-fx-state-card]')) === null || _a === void 0 ? void 0 : _a.parentElement);
            if (!host)
                return;
            var record = retryRecords.get(host);
            if (!(record === null || record === void 0 ? void 0 : record.callback))
                return;
            button.disabled = true;
            button.textContent = 'Trying…';
            record.count = 0;
            Promise.resolve(record.callback({ automatic: false })).finally(function () { if (button.isConnected)
                button.disabled = false; });
        });
        function mediaConnected(media) {
            if (typeof media.isConnected === 'boolean')
                return media.isConnected;
            return !!(document.documentElement && document.documentElement.contains(media));
        }
        function mediaSourceKey(value) {
            try {
                return new URL(String(value || ''), location.href).href;
            }
            catch (_) {
                return String(value || '');
            }
        }
        function mediaObjectPath(media) {
            var e_2, _a;
            var explicit = media.getAttribute('data-fx-media-object-path');
            if (explicit)
                return explicit;
            var candidates = [media.currentSrc, media.src, media.getAttribute('src')];
            try {
                for (var candidates_1 = __values(candidates), candidates_1_1 = candidates_1.next(); !candidates_1_1.done; candidates_1_1 = candidates_1.next()) {
                    var candidate = candidates_1_1.value;
                    var key = mediaSourceKey(candidate);
                    if (key && mediaUrlPathByUrl.has(key))
                        return mediaUrlPathByUrl.get(key);
                }
            }
            catch (e_2_1) { e_2 = { error: e_2_1 }; }
            finally {
                try {
                    if (candidates_1_1 && !candidates_1_1.done && (_a = candidates_1.return)) _a.call(candidates_1);
                }
                finally { if (e_2) throw e_2.error; }
            }
            return '';
        }
        function hasComponentFallback(media) {
            // Components with a deliberate fallback (for example Page cover/avatar) own
            // their own error state. Do not place a second global card beside them.
            return typeof media.onerror === 'function' || media.hasAttribute('onerror');
        }
        function mediaContext(media) {
            var bits = [media.id, media.className, media.alt];
            var node = media.parentElement;
            for (var i = 0; node && i < 3; i++, node = node.parentElement) {
                bits.push(typeof node.className === 'string' ? node.className : '');
                if (node.getAttribute)
                    bits.push(node.getAttribute('aria-label') || '');
            }
            return bits.join(' ').toLowerCase();
        }
        function makeMediaPlaceholder(media) {
            if (!media || !media.parentNode || media.dataset.fxMediaFailed === 'true')
                return;
            if (media.hidden || (media.closest && media.closest('[hidden]')))
                return;
            var isVideo = media instanceof HTMLVideoElement;
            var context = mediaContext(media);
            var isAvatar = !isVideo && /avatar|profile[-_ ]?(photo|picture|image)|user[-_ ]?photo|member[-_ ]?photo/.test(context);
            var isCover = !isVideo && !isAvatar && /cover|banner|hero[-_ ]?image|header[-_ ]?image/.test(context);
            var kind = isVideo ? 'video' : isAvatar ? 'avatar' : isCover ? 'cover' : 'image';
            var label = kind === 'avatar' ? 'Profile photo unavailable' : kind === 'cover' ? 'Cover photo unavailable' : kind === 'video' ? 'Video unavailable' : 'Image unavailable';
            var placeholder = document.createElement('div');
            placeholder.className = "fx-media-placeholder is-".concat(kind);
            placeholder.setAttribute('role', 'img');
            placeholder.setAttribute('aria-label', label);
            placeholder.dataset.fxMediaPlaceholder = kind;
            var computed = window.getComputedStyle ? window.getComputedStyle(media) : null;
            var rect = media.getBoundingClientRect ? media.getBoundingClientRect() : null;
            var width = rect && rect.width > 0 ? rect.width : 0;
            var height = rect && rect.height > 0 ? rect.height : 0;
            var css = placeholder.style;
            css.boxSizing = 'border-box';
            if (width)
                css.width = "".concat(width, "px");
            else if (computed && computed.width && computed.width !== 'auto')
                css.width = computed.width;
            if (height)
                css.height = "".concat(height, "px");
            else if (computed && computed.height && computed.height !== 'auto')
                css.height = computed.height;
            if (computed) {
                ['minWidth', 'minHeight', 'maxWidth', 'maxHeight', 'position', 'top', 'right', 'bottom', 'left', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf', 'gridArea', 'zIndex', 'borderRadius'].forEach(function (prop) {
                    var value = computed[prop];
                    if (value && value !== 'auto' && value !== 'none')
                        css[prop] = value;
                });
                if (computed.position === 'absolute' || computed.position === 'fixed') {
                    if (computed.inset && computed.inset !== 'auto')
                        css.inset = computed.inset;
                }
            }
            if (!height && !css.minHeight)
                css.minHeight = kind === 'cover' ? '120px' : kind === 'avatar' ? '44px' : '92px';
            if (!width)
                css.width = kind === 'avatar' ? '100%' : '100%';
            var inner = '';
            if (kind === 'avatar') {
                var alt = String(media.alt || '').replace(/^(profile|user|member|page)\s*(picture|photo|avatar)?\s*(of)?\s*/i, '').replace(/\s*(profile picture|profile photo|avatar|photo|image)$/i, '').trim();
                var initial = (alt || 'F').charAt(0).toUpperCase();
                inner = "<span class=\"fx-media-placeholder-letter\" aria-hidden=\"true\">".concat(FX.esc(initial), "</span>");
            }
            else {
                var glyph = kind === 'video'
                    ? '<path d="M9 6.8v10.4L18 12 9 6.8Z" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.5"/>'
                    : '<rect x="3.2" y="4" width="17.6" height="16" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8.3" cy="9" r="1.5" fill="currentColor"/><path d="m4.5 18 5.2-5 3.2 2.8 2.3-2.1 4.3 4.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
                inner = "<span class=\"fx-media-placeholder-icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" focusable=\"false\">".concat(glyph, "</svg></span><span class=\"fx-media-placeholder-label\">").concat(label, "</span>");
            }
            placeholder.innerHTML = inner;
            media.dataset.fxMediaFailed = 'true';
            media.replaceWith(placeholder);
        }
        function handleMediaFailure(media, event) {
            return __awaiter(this, void 0, void 0, function () {
                var path, attempts, fresh, current, _7;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement))
                                return [2 /*return*/];
                            if (media.dataset.fxStateAsset || /\/Asset\/States\//.test(media.currentSrc || media.src || ''))
                                return [2 /*return*/];
                            if (media.dataset.fxMediaFailed === 'true' || !mediaConnected(media))
                                return [2 /*return*/];
                            if (hasComponentFallback(media))
                                return [2 /*return*/];
                            if (event && event.stopImmediatePropagation)
                                event.stopImmediatePropagation();
                            path = mediaObjectPath(media);
                            attempts = Number(media.dataset.fxMediaRetryAttempt || 0);
                            if (!(path && attempts < 1 && typeof FX.mediaUrl === 'function')) return [3 /*break*/, 4];
                            media.dataset.fxMediaRetryAttempt = '1';
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4 /*yield*/, FX.mediaUrl(path)];
                        case 2:
                            fresh = _a.sent();
                            current = media.currentSrc || media.src || '';
                            if (fresh && fresh !== current && mediaConnected(media)) {
                                media.addEventListener('load', function () {
                                    delete media.dataset.fxMediaRetryAttempt;
                                    delete media.dataset.fxMediaFailed;
                                }, { once: true });
                                media.addEventListener('loadeddata', function () {
                                    delete media.dataset.fxMediaRetryAttempt;
                                    delete media.dataset.fxMediaFailed;
                                }, { once: true });
                                media.src = fresh;
                                return [2 /*return*/];
                            }
                            return [3 /*break*/, 4];
                        case 3:
                            _7 = _a.sent();
                            return [3 /*break*/, 4];
                        case 4:
                            makeMediaPlaceholder(media);
                            return [2 /*return*/];
                    }
                });
            });
        }
        document.addEventListener('error', function (event) {
            var media = event.target;
            if (!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement))
                return;
            void handleMediaFailure(media, event);
        }, true);
        // Catch media that failed before the shared listener was installed.
        var scanFailedMedia = function () { return document.querySelectorAll('img,video').forEach(function (media) {
            if (media instanceof HTMLImageElement && media.complete && media.naturalWidth === 0 && (media.currentSrc || media.src))
                void handleMediaFailure(media);
            else if (media instanceof HTMLVideoElement && media.error)
                void handleMediaFailure(media);
        }); };
        if (document.readyState === 'loading')
            document.addEventListener('DOMContentLoaded', scanFailedMedia, { once: true });
        else
            scanFailedMedia();
        return { render: render, loading: loading, empty: empty, loaded: loaded, success: success, fail: fail, failInline: failInline, failUpload: failUpload, clearUpload: clearUpload, classify: classify, run: run, banner: showBanner, retryFailed: retryFailed };
    })();
    window.FXStates = FXStates;
    FX.states = FXStates;
    // Upgrade ordinary form/status messages too: connection and access failures
    // become the same visual states, while validation feedback stays plain text.
    var baseSetMessage = FX.setMessage.bind(FX);
    FX.setMessage = function (target, message, kind) {
        var _a;
        if (kind === void 0) { kind = 'info'; }
        var original = typeof target === 'string' ? document.querySelector(target) : target;
        var inlineTarget = original && ['P', 'SPAN', 'SMALL', 'LABEL'].includes(original.tagName);
        var value = String(message !== null && message !== void 0 ? message : '');
        var lower = value.toLowerCase();
        var successMessage = kind === 'success' || (!/\bnot\b|\bno\b|\bcould not\b|\bfailed\b|\berror\b/.test(lower) && /\b(saved|sent|updated|created|published|completed|approved|unblocked|removed|deleted|confirmed|uploaded|added)\b/.test(lower));
        var connectionFailure = kind === 'error' && /(offline|no internet|network|connection|failed to fetch|load failed|timeout|timed out|unavailable|permission denied|row-level security|forbidden|unauthorized|jwt|session.*expired|not authenticated|not found|server error|internal server)/.test(lower);
        if (inlineTarget && (successMessage || connectionFailure)) {
            baseSetMessage(target, value, kind);
            if (successMessage) {
                original.textContent = '';
                var host = ((_a = original.nextElementSibling) === null || _a === void 0 ? void 0 : _a.matches('[data-fx-upload-state-slot]')) ? original.nextElementSibling : (function () { var node = document.createElement('div'); node.dataset.fxUploadStateSlot = 'true'; node.className = 'fx-upload-state-slot'; original.insertAdjacentElement('afterend', node); return node; })();
                FXStates.success(host, { title: 'Done', message: value, compact: true, duration: 2800 });
            }
            else {
                FXStates.failInline(original, new Error(value), { title: 'This action could not be completed' });
            }
            return;
        }
        if (inlineTarget)
            FXStates.clearUpload(original);
        baseSetMessage(target, message, kind);
    };
    var fxStateStyles = document.createElement('link');
    fxStateStyles.rel = 'stylesheet';
    fxStateStyles.href = '/Css/content-states.css?v=20261214-media-fallback-v1';
    document.head.appendChild(fxStateStyles);
    if ((_a = client === null || client === void 0 ? void 0 : client.auth) === null || _a === void 0 ? void 0 : _a.onAuthStateChange) {
        client.auth.onAuthStateChange(function (event, session) {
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
                if (requiresAccountSession(location.pathname) && !isChallengeArenaPage() && !FX._forcedAccessRedirect)
                    location.replace(loginDestination());
            }
            else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
                FX.user = (session === null || session === void 0 ? void 0 : session.user) || null;
                FX.profile = null;
                FX.sessionPresent = !!(session === null || session === void 0 ? void 0 : session.user);
                FX._loadUserResolved = false;
                FX._loadUserPromise = null;
                FX._fastSessionReady = !!(session === null || session === void 0 ? void 0 : session.user);
                FX._profileLoadedUserId = null;
                FX._profilePromise = null;
                FX._profilePromiseUserId = null;
                if (FX.user)
                    FX.startPresence();
            }
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var protectedPage, user, _8, _a, aal, aalError, _9;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    protectedPage = requiresAccountSession(location.pathname);
                    if (!protectedPage) {
                        document.documentElement.classList.remove('fx-auth-pending');
                        if (window.__frnxupAuthGateTimer)
                            clearTimeout(window.__frnxupAuthGateTimer);
                        return [2 /*return*/];
                    }
                    if (!client) {
                        document.documentElement.dataset.backend = 'unconfigured';
                        location.replace(loginDestination());
                        return [2 /*return*/];
                    }
                    document.documentElement.dataset.backend = 'connected';
                    user = null;
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 3, , 4]);
                    return [4 /*yield*/, FX.checkSessionFast()];
                case 2:
                    user = _b.sent();
                    return [3 /*break*/, 4];
                case 3:
                    _8 = _b.sent();
                    document.documentElement.dataset.backend = 'degraded';
                    return [3 /*break*/, 4];
                case 4:
                    if (!user) {
                        // Challenge Arena has its own retryable session restoration and secure
                        // EDU-token verification. Do not bounce an already registered student
                        // to Frnxup login merely because the first mobile auth read timed out.
                        if (isChallengeArenaPage()) {
                            document.documentElement.dataset.authState = 'pending';
                            document.documentElement.classList.remove('fx-auth-pending');
                            return [2 /*return*/];
                        }
                        location.replace(loginDestination());
                        return [2 /*return*/];
                    }
                    _b.label = 5;
                case 5:
                    _b.trys.push([5, 7, , 8]);
                    return [4 /*yield*/, client.auth.mfa.getAuthenticatorAssuranceLevel()];
                case 6:
                    _a = _b.sent(), aal = _a.data, aalError = _a.error;
                    // Only redirect for a positive AAL1 -> AAL2 result. If the optional MFA
                    // endpoint is unavailable, keep ordinary sessions working; RLS remains
                    // responsible for protecting tables for users who actually enrolled MFA.
                    if (!aalError && (aal === null || aal === void 0 ? void 0 : aal.nextLevel) === 'aal2' && (aal === null || aal === void 0 ? void 0 : aal.currentLevel) !== 'aal2') {
                        location.replace(loginDestination());
                        return [2 /*return*/];
                    }
                    return [3 /*break*/, 8];
                case 7:
                    _9 = _b.sent();
                    return [3 /*break*/, 8];
                case 8: 
                // Verify the authoritative profile status before revealing a protected page.
                // The database also enforces this status through restrictive RLS policies.
                return [4 /*yield*/, FX.loadProfile()];
                case 9:
                    // Verify the authoritative profile status before revealing a protected page.
                    // The database also enforces this status through restrictive RLS policies.
                    _b.sent();
                    if (!FX.user)
                        return [2 /*return*/];
                    FX.startPresence();
                    if (window.__frnxupAuthGateTimer)
                        clearTimeout(window.__frnxupAuthGateTimer);
                    document.documentElement.classList.remove('fx-auth-pending');
                    FX.trackActivity('page_view', 'page', location.pathname, {
                        title: String(document.title || '').slice(0, 120)
                    });
                    // Re-check periodically so a member suspended while already online is signed
                    // out promptly; RLS blocks their data access immediately after the DB change.
                    if (!window.__FRNXUP_ACCOUNT_STATUS_MONITOR) {
                        window.__FRNXUP_ACCOUNT_STATUS_MONITOR = setInterval(function () { return FX.verifyAccountStatus().catch(function () { }); }, 45000);
                    }
                    // Maintenance status is non-critical and must never delay first paint.
                    Promise.resolve(FX.profile).then(function () {
                        var _a;
                        if (FX.settings.maintenance_mode === true && !['owner', 'admin'].includes((_a = FX.profile) === null || _a === void 0 ? void 0 : _a.role)) {
                            if (!document.querySelector('.maintenance-banner')) {
                                var banner = document.createElement('div');
                                banner.className = 'maintenance-banner';
                                banner.textContent = 'Frnxup is temporarily in maintenance mode. Some features may be unavailable.';
                                document.body.prepend(banner);
                            }
                        }
                    });
                    return [2 /*return*/];
            }
        });
    }); });
})();
