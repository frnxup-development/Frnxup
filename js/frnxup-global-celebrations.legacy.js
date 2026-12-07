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
(function () {
    var safeUrl = function (value) { var v = String(value || ''); return v.startsWith('/Asset/celebrations/') || /^https:\/\//i.test(v) ? v : ''; };
    var dayText = function (n) { return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : "In ".concat(n, " days"); };
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? FX.esc(value) : String(value || ''); };
    function cardHtml(e) { var gif = safeUrl(e.animation_url), img = safeUrl(e.image_url), media = gif ? "<img src=\"".concat(gif, "\" alt=\"").concat(esc(e.title), " animation\" loading=\"lazy\">") : img ? "<img src=\"".concat(img, "\" alt=\"").concat(esc(e.title), "\" loading=\"lazy\">") : ''; return "<article class=\"fx-event-card\" style=\"--event-accent:".concat(esc(e.accent || '#76519B'), "\"><div class=\"fx-event-art ").concat(media ? 'has-image' : '', "\">").concat(media || "<div class=\"fx-event-decor\">".concat(esc(e.emoji || '🎉'), "</div>"), "</div><div class=\"fx-event-copy\"><span class=\"fx-event-pill\">").concat(esc(e.category), "</span><h3>").concat(esc(e.emoji || '🎉'), " ").concat(esc(e.title), "</h3><div class=\"fx-event-countdown\">").concat(dayText(e.days_until), "</div><p>").concat(esc(e.greeting_body || 'A special moment to celebrate.'), "</p><a class=\"button subtle\" href=\"/Dashboard/celebrations.html\">View celebration \u2197</a></div></article>"); }
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            var main, host, birthdayCard, _a, eventsRes, prefRes, birthRes, timezone, dateParts, today, birthday, birthdayArt, list, top;
            var _b, _c, _d, _e, _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _j.sent();
                        if (!FX.user)
                            return [2 /*return*/];
                        main = document.querySelector('.fx-dashboard-content');
                        if (!main)
                            return [2 /*return*/];
                        host = document.createElement('section');
                        host.className = 'fx-celebration-panel fx-dashboard-celebrations';
                        host.id = 'fx-dashboard-celebrations';
                        host.innerHTML = '<div class="empty">Loading your celebrations…</div>';
                        birthdayCard = document.getElementById('fx-birthday-card');
                        if (birthdayCard === null || birthdayCard === void 0 ? void 0 : birthdayCard.parentNode)
                            birthdayCard.after(host);
                        else
                            main.prepend(host);
                        return [4 /*yield*/, Promise.all([FX.client.rpc('frnxup_get_celebrations_for_user', { p_days: 45 }), FX.client.from('frnxup_user_preferences').select('timezone,event_animations_enabled,event_dashboard_enabled,celebrations_enabled').eq('user_id', FX.user.id).maybeSingle(), FX.client.from('frnxup_private_birthday').select('birth_date,visibility').eq('user_id', FX.user.id).maybeSingle()])];
                    case 2:
                        _a = __read.apply(void 0, [_j.sent(), 3]), eventsRes = _a[0], prefRes = _a[1], birthRes = _a[2];
                        if (((_c = prefRes.data) === null || _c === void 0 ? void 0 : _c.event_dashboard_enabled) === false) {
                            host.hidden = true;
                            return [2 /*return*/];
                        }
                        if (eventsRes.error) {
                            host.innerHTML = '<div class="empty">Your celebration calendar is temporarily unavailable. Open Celebrations to retry.</div>';
                            return [2 /*return*/];
                        }
                        timezone = ((_d = prefRes.data) === null || _d === void 0 ? void 0 : _d.timezone) || 'Africa/Lagos';
                        dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
                        today = dateParts;
                        birthday = '';
                        if (((_e = prefRes.data) === null || _e === void 0 ? void 0 : _e.celebrations_enabled) !== false && ((_f = birthRes.data) === null || _f === void 0 ? void 0 : _f.birth_date) && String(birthRes.data.birth_date).slice(5) === today.slice(5)) {
                            birthdayArt = ((_g = prefRes.data) === null || _g === void 0 ? void 0 : _g.event_animations_enabled) === false ? '/Asset/celebrations/birthday-card.svg' : '/Asset/celebrations/birthday-confetti.gif';
                            birthday = "<div class=\"fx-celebration-card\" style=\"--card-accent:#B86B9B;background:linear-gradient(135deg,#8f557e,#c787a8)\"><img src=\"".concat(birthdayArt, "\" alt=\"Birthday flowers and greeting artwork\" loading=\"lazy\"><div style=\"font-size:2.5rem\">\uD83C\uDF82 \uD83C\uDF38 \uD83C\uDF89</div><h3>Happy Birthday!</h3><p>Frnxup celebrates you today. Wishing you happiness, good health and a wonderful year ahead.</p><a class=\"button subtle\" href=\"/Dashboard/profile-settings.html\">Review birthday privacy</a></div>");
                        }
                        list = (eventsRes.data || []).sort(function (a, b) { return a.days_until - b.days_until; });
                        if (((_h = prefRes.data) === null || _h === void 0 ? void 0 : _h.event_animations_enabled) === false)
                            list = list.map(function (e) { return (__assign(__assign({}, e), { animation_url: null })); });
                        top = list.slice(0, 3);
                        host.innerHTML = "<div class=\"panel-head\"><div><span class=\"eyebrow\">FRNXUP CELEBRATIONS</span><h2>Your moments to celebrate</h2><p class=\"muted\">Worldwide greetings and occasions selected for your country.</p></div><a class=\"button subtle\" href=\"/Dashboard/celebrations.html\">View all</a></div>".concat(birthday ? "<div style=\"margin:12px 0\">".concat(birthday, "</div>") : '').concat(top.length ? "<div class=\"fx-event-grid\">".concat(top.map(cardHtml).join(''), "</div>") : '<p class="muted">No events in the next 45 days. Your celebration settings are available here.</p>', "<div class=\"fx-event-actions\"><a class=\"button subtle\" href=\"/Dashboard/celebrations.html\">Open Celebration Studio</a><a class=\"button subtle\" href=\"/Dashboard/close-friends.html\">Manage Close Friends</a></div>");
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return start().catch(function () { }); });
})();
