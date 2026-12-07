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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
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
    var $ = function (s) { return document.querySelector(s); };
    var safeUrl = function (value) { var v = String(value || ''); return v.startsWith('/Asset/celebrations/') || /^https:\/\//i.test(v) ? v : ''; };
    var dateFmt = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    var dayLabel = function (n) { return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : "In ".concat(n, " days"); };
    var friends = [];
    var animationsEnabled = true;
    function getFriends() {
        return __awaiter(this, void 0, void 0, function () { var id, _a, rows, error, ids, _b, data, pe; return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    id = FX.user.id;
                    return [4 /*yield*/, FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(id, ",user_b.eq.").concat(id))];
                case 1:
                    _a = _c.sent(), rows = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    ids = __spreadArray([], __read(new Set((rows || []).map(function (r) { return r.user_a === id ? r.user_b : r.user_a; }))), false);
                    if (!ids.length) {
                        $('#card-recipient').innerHTML = '<option value="">No accepted friends yet</option>';
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name').in('id', ids).eq('account_status', 'active').order('display_name')];
                case 2:
                    _b = _c.sent(), data = _b.data, pe = _b.error;
                    if (pe)
                        throw pe;
                    friends = data || [];
                    $('#card-recipient').innerHTML = '<option value="">Choose a friend</option>' + friends.map(function (f) { return "<option value=\"".concat(f.id, "\">").concat(FX.esc(f.display_name || f.username || 'Frnxup friend'), " (@").concat(FX.esc(f.username || 'member'), ")</option>"); }).join('');
                    return [2 /*return*/];
            }
        }); });
    }
    function eventCard(e) { var img = safeUrl(e.image_url), gif = animationsEnabled ? safeUrl(e.animation_url) : ''; var media = gif ? "<img src=\"".concat(gif, "\" alt=\"").concat(FX.esc(e.title), " celebration animation\" loading=\"lazy\">") : img ? "<img src=\"".concat(img, "\" alt=\"").concat(FX.esc(e.title), "\" loading=\"lazy\">") : "<div class=\"fx-event-decor\" aria-hidden=\"true\">".concat(FX.esc(e.emoji || '🎉'), "</div>"); return "<article class=\"fx-event-card\" style=\"--event-accent:".concat(FX.esc(e.accent || '#76519B'), "\"><div class=\"fx-event-art ").concat(img || gif ? 'has-image' : '', "\">").concat(media, "</div><div class=\"fx-event-copy\"><span class=\"fx-event-pill\">").concat(FX.esc(e.category)).concat(e.is_provisional ? ' · provisional date' : '', "</span><h3>").concat(FX.esc(e.emoji || '🎉'), " ").concat(FX.esc(e.title), "</h3><div class=\"fx-event-countdown\">").concat(dayLabel(e.days_until), " \u00B7 ").concat(dateFmt.format(new Date("".concat(e.event_date, "T12:00:00"))), "</div><p>").concat(FX.esc(e.greeting_body || e.source_note || 'A special occasion recognised by Frnxup.'), "</p>").concat(e.is_provisional ? "<small class=\"muted\">".concat(FX.esc(e.source_note || 'Date may change after local confirmation.'), "</small>") : '', "</div></article>"); }
    function loadEvents() {
        return __awaiter(this, void 0, void 0, function () { var host, _a, data, error; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    host = $('#fx-event-calendar');
                    host.innerHTML = '<div class="empty">Loading events…</div>';
                    return [4 /*yield*/, FX.client.rpc('frnxup_get_celebrations_for_user', { p_days: 365 })];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    if (!(data === null || data === void 0 ? void 0 : data.length)) {
                        host.innerHTML = '<div class="empty">No upcoming events match your current preferences. You can change your country or event categories below.</div>';
                        return [2 /*return*/];
                    }
                    host.innerHTML = data.sort(function (a, b) { return a.days_until - b.days_until; }).map(eventCard).join('');
                    return [2 /*return*/];
            }
        }); });
    }
    function loadPrefs() {
        return __awaiter(this, void 0, void 0, function () { var _a, data, error, p, country, location, name_1, codeMatch_1, choices, exact; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, FX.client.from('frnxup_user_preferences').select('*').eq('user_id', FX.user.id).maybeSingle()];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    p = data || {};
                    animationsEnabled = p.event_animations_enabled !== false;
                    try {
                        localStorage.setItem('frnxup:celebrations:v1', JSON.stringify({ event_animations_enabled: animationsEnabled }));
                    }
                    catch (_) { }
                    $('#pref-celebrations').checked = p.celebrations_enabled !== false;
                    $('#pref-dashboard').checked = p.event_dashboard_enabled !== false;
                    $('#pref-notifications').checked = p.event_notifications_enabled !== false;
                    $('#pref-dms').checked = p.event_dms_enabled !== false;
                    $('#pref-awareness').checked = p.awareness_dms_enabled === true;
                    $('#pref-religious').checked = p.religious_events_enabled !== false;
                    $('#pref-animations').checked = p.event_animations_enabled !== false;
                    $('#pref-reminders').checked = p.event_reminders_enabled !== false;
                    country = p.country_code || '';
                    if (!(!country || country === 'GLOBAL')) return [3 /*break*/, 3];
                    return [4 /*yield*/, FX.client.from('profile_locations').select('country').eq('profile_id', FX.user.id).maybeSingle()];
                case 2:
                    location = (_b.sent()).data;
                    name_1 = String((location === null || location === void 0 ? void 0 : location.country) || '').trim().toLocaleLowerCase();
                    codeMatch_1 = name_1.match(/\(([A-Z]{2})\)$/);
                    choices = __spreadArray([], __read($('#pref-country').options), false);
                    exact = choices.find(function (o) { return o.value !== 'GLOBAL' && o.textContent.trim().toLocaleLowerCase() === name_1; });
                    country = (exact === null || exact === void 0 ? void 0 : exact.value) || (codeMatch_1 && choices.some(function (o) { return o.value === codeMatch_1[1]; }) ? codeMatch_1[1] : (country || 'GLOBAL'));
                    _b.label = 3;
                case 3:
                    $('#pref-country').value = country || 'GLOBAL';
                    $('#pref-timezone').value = p.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Lagos';
                    return [2 /*return*/];
            }
        }); });
    }
    function savePrefs(e) {
        return __awaiter(this, void 0, void 0, function () { var status, timezone, row, user_id, fields, error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    e.preventDefault();
                    status = $('#fx-event-preferences-status');
                    status.textContent = 'Saving…';
                    timezone = $('#pref-timezone').value.trim() || 'Africa/Lagos';
                    try {
                        new Intl.DateTimeFormat('en', { timeZone: timezone }).format(new Date());
                    }
                    catch (_) {
                        status.textContent = 'Enter a valid IANA timezone, such as Africa/Lagos.';
                        return [2 /*return*/];
                    }
                    row = { user_id: FX.user.id, celebrations_enabled: $('#pref-celebrations').checked, event_dashboard_enabled: $('#pref-dashboard').checked, event_notifications_enabled: $('#pref-notifications').checked, event_dms_enabled: $('#pref-dms').checked, awareness_dms_enabled: $('#pref-awareness').checked, religious_events_enabled: $('#pref-religious').checked, event_animations_enabled: $('#pref-animations').checked, event_reminders_enabled: $('#pref-reminders').checked, country_code: $('#pref-country').value, timezone: timezone, updated_at: new Date().toISOString() };
                    user_id = row.user_id, fields = __rest(row, ["user_id"]);
                    return [4 /*yield*/, FX.client.from('frnxup_user_preferences').update(fields).eq('user_id', user_id)];
                case 1:
                    error = (_a.sent()).error;
                    if (error) {
                        status.textContent = error.message;
                        return [2 /*return*/];
                    }
                    status.textContent = 'Celebration preferences saved.';
                    return [4 /*yield*/, loadEvents()];
                case 2:
                    _a.sent();
                    return [2 /*return*/];
            }
        }); });
    }
    var themes = { birthday: ['Happy Birthday!', 'Wishing you a joyful birthday and a wonderful year ahead.', '🎂', '#B86B9B', '/Asset/celebrations/birthday-card.svg'], christmas: ['Merry Christmas!', 'May your home be filled with peace, warmth and beautiful memories.', '🎄', '#397653', '/Asset/celebrations/christmas-card.svg'], eid: ['Eid Mubarak!', 'May this celebration bring peace, gratitude and blessings to you and your loved ones.', '🌙', '#B08A43', '/Asset/celebrations/eid-card.svg'], easter: ['Happy Easter!', 'Wishing you renewal, hope and peace.', '🌷', '#7D65A7', '/Asset/celebrations/easter-card.svg'], valentine: ['Sending love and friendship', 'May your day be filled with kindness, friendship and love.', '💝', '#C45D8B', '/Asset/celebrations/birthday-card.svg'], graduation: ['Congratulations, Graduate!', 'Your hard work has opened a new door. Keep shining!', '🎓', '#5B7198', '/Asset/celebrations/new-year-card.svg'], congratulations: ['Congratulations!', 'Celebrating your achievement and wishing you even more success.', '🎉', '#76519B', '/Asset/celebrations/new-year-card.svg'], custom: ['A special greeting', 'Thinking of you and sending warm wishes.', '✨', '#76519B', '/Asset/celebrations/new-year-card.svg'] };
    function renderCardPreview() { var t = themes[$('#card-theme').value] || themes.custom; var image = safeUrl(t[4]); var title = $('#card-title').value.trim() || t[0]; var body = $('#card-body').value.trim() || t[1]; var emoji = $('#card-emoji').value.trim() || t[2]; var accent = $('#card-accent').value || t[3]; $('#fx-card-preview').innerHTML = "<article class=\"fx-system-card\" style=\"--card-accent:".concat(FX.esc(accent), "\">").concat(image ? "<img src=\"".concat(image, "\" alt=\"Greeting card preview\">") : '', "<span class=\"fx-system-label\">FRNXUP CELEBRATION CARD PREVIEW</span><h4>").concat(FX.esc(emoji), " ").concat(FX.esc(title), "</h4><p>").concat(FX.esc(body), "</p></article>"); }
    $('#card-theme').addEventListener('change', function () { var t = themes[$('#card-theme').value]; $('#card-title').value = t[0]; $('#card-body').value = t[1]; $('#card-emoji').value = t[2]; $('#card-accent').value = t[3]; renderCardPreview(); });
    ['card-title', 'card-body', 'card-emoji', 'card-accent'].forEach(function (id) { return $('#' + id).addEventListener('input', renderCardPreview); });
    function sendCard(e) {
        return __awaiter(this, void 0, void 0, function () { var status, btn, error, err_1; var _a, _b; return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    e.preventDefault();
                    status = $('#fx-card-status');
                    btn = e.submitter;
                    btn.disabled = true;
                    status.textContent = 'Sending your card…';
                    _c.label = 1;
                case 1:
                    _c.trys.push([1, 3, 4, 5]);
                    return [4 /*yield*/, FX.client.rpc('frnxup_send_celebration_card', { p_friend_id: $('#card-recipient').value, p_title: $('#card-title').value.trim(), p_body: $('#card-body').value.trim(), p_emoji: $('#card-emoji').value.trim(), p_accent: $('#card-accent').value, p_image_url: ((_a = themes[$('#card-theme').value]) === null || _a === void 0 ? void 0 : _a[4]) || null })];
                case 2:
                    error = (_c.sent()).error;
                    if (error)
                        throw error;
                    status.textContent = 'Your celebration card has been sent in Direct Messages.';
                    (_b = FX.toast) === null || _b === void 0 ? void 0 : _b.call(FX, 'Greeting card sent.');
                    return [3 /*break*/, 5];
                case 3:
                    err_1 = _c.sent();
                    status.textContent = err_1.message || 'The card could not be sent.';
                    return [3 /*break*/, 5];
                case 4:
                    btn.disabled = false;
                    return [7 /*endfinally*/];
                case 5: return [2 /*return*/];
            }
        }); });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () { var e_1; return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 4, , 5]);
                return [4 /*yield*/, FX.loadUser()];
            case 1:
                _a.sent();
                if (!FX.user)
                    throw new Error('Sign in to view your celebrations.');
                return [4 /*yield*/, loadPrefs()];
            case 2:
                _a.sent();
                renderCardPreview();
                return [4 /*yield*/, Promise.all([loadEvents(), getFriends()])];
            case 3:
                _a.sent();
                return [3 /*break*/, 5];
            case 4:
                e_1 = _a.sent();
                $('#fx-event-calendar').innerHTML = "<div class=\"empty\">".concat(FX.esc(e_1.message || 'Celebrations could not be loaded.'), "</div>");
                return [3 /*break*/, 5];
            case 5:
                $('#fx-event-preferences').addEventListener('submit', savePrefs);
                $('#fx-celebration-studio').addEventListener('submit', sendCard);
                return [2 /*return*/];
        }
    }); }); });
})();
