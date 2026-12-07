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
document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
    var host, error_1, _a, data, error, ids, _b, mediaRows, mediaError, byPost, all, urls, urlMap;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                host = document.querySelector('#fx-memories-list');
                if (!host)
                    return [2 /*return*/];
                _c.label = 1;
            case 1:
                _c.trys.push([1, 3, , 4]);
                return [4 /*yield*/, FX.loadUser()];
            case 2:
                _c.sent();
                return [3 /*break*/, 4];
            case 3:
                error_1 = _c.sent();
                FXStates.fail(host, error_1, { retry: function () { return location.reload(); } });
                return [2 /*return*/];
            case 4:
                if (!FX.client) {
                    FXStates.render(host, 'configuration');
                    return [2 /*return*/];
                }
                if (!FX.user) {
                    FXStates.render(host, 'auth', { title: 'Sign in to view your memories', message: 'Your monthly and yearly memories are private to your account.', href: '/Auth/index.html?next=%2FDashboard%2Fmemories.html' });
                    return [2 /*return*/];
                }
                FXStates.loading(host, { title: 'Finding your memories', message: 'Looking through your own posts for monthly and yearly moments.' });
                return [4 /*yield*/, FX.client.rpc('frnxup_my_memories', { p_limit: 60 })];
            case 5:
                _a = _c.sent(), data = _a.data, error = _a.error;
                if (error) {
                    FXStates.fail(host, error, { retry: function () { return location.reload(); }, title: 'Memories could not be loaded' });
                    return [2 /*return*/];
                }
                if (!(data === null || data === void 0 ? void 0 : data.length)) {
                    FXStates.empty(host, { title: 'No memories for today yet', message: 'When one of your own posts reaches a monthly or yearly anniversary, it will appear here.' });
                    return [2 /*return*/];
                }
                ids = data.map(function (row) { return row.id; });
                return [4 /*yield*/, FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true })];
            case 6:
                _b = _c.sent(), mediaRows = _b.data, mediaError = _b.error;
                if (mediaError) {
                    FXStates.fail(host, mediaError, { retry: function () { return location.reload(); }, title: 'Memory photos could not be loaded' });
                    return [2 /*return*/];
                }
                byPost = new Map();
                (mediaRows || []).forEach(function (row) { if (!byPost.has(row.post_id))
                    byPost.set(row.post_id, []); byPost.get(row.post_id).push(row); });
                data.forEach(function (row) { if (!byPost.has(row.id) && row.media_path)
                    byPost.set(row.id, [{ post_id: row.id, media_path: row.media_path, media_type: row.media_type || 'image', sort_order: 1 }]); });
                all = __spreadArray([], __read(byPost.values()), false).flat();
                return [4 /*yield*/, Promise.all(all.map(function (row) { return FX.mediaUrl(row.media_path); }))];
            case 7:
                urls = _c.sent(), urlMap = new Map(all.map(function (row, index) { return [row.media_path, urls[index]]; }));
                host.innerHTML = data.map(function (row) {
                    var _a;
                    var assets = (byPost.get(row.id) || []).map(function (media) { var _a; return ({ url: urlMap.get(media.media_path), type: media.media_type, name: "frnxup-memory-".concat(row.id, "-").concat(media.sort_order, ".").concat((((_a = media.media_path) === null || _a === void 0 ? void 0 : _a.split('.').pop()) || (media.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); }).filter(function (x) { return x.url; });
                    var collage = ((_a = window.FXMediaTools) === null || _a === void 0 ? void 0 : _a.collage(assets, "memory-".concat(row.id), 'Memory post media')) || '';
                    var kind = row.memory_kind === 'yearly' ? 'A year ago today' : 'A month ago today';
                    return "<article class=\"fx-memory-card\"><div class=\"fx-memory-card-top\"><span class=\"fx-memory-flower\">".concat(row.memory_kind === 'yearly' ? '🌷' : '🌼', "</span><span class=\"fx-memory-kind\">").concat(kind, "</span><time>").concat(FX.esc(FX.time(row.created_at)), "</time></div>").concat(row.body ? "<p>".concat(FX.esc(row.body), "</p>") : '').concat(collage, "<a class=\"button subtle\" href=\"/Posts/view.html?id=").concat(encodeURIComponent(row.id), "\">View original post \u2197</a></article>");
                }).join('');
                FXStates.loaded(host);
                return [2 /*return*/];
        }
    });
}); });
// Celebration greeting cards are archived separately from social-post memories.
document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
    var host, _a, data, error, safe_1, animationsEnabled_1, error_2;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                host = document.querySelector('#fx-celebration-memories');
                if (!host)
                    return [2 /*return*/];
                _b.label = 1;
            case 1:
                _b.trys.push([1, 4, , 5]);
                return [4 /*yield*/, FX.loadUser()];
            case 2:
                _b.sent();
                if (!FX.user) {
                    host.innerHTML = '<div class="empty">Sign in to view your celebration memories.</div>';
                    return [2 /*return*/];
                }
                return [4 /*yield*/, FX.client.from('frnxup_celebration_memories').select('id,occasion_key,card_title,card_body,emoji,accent,image_url,animation_url,celebration_date,received_at').eq('user_id', FX.user.id).order('received_at', { ascending: false }).limit(100)];
            case 3:
                _a = _b.sent(), data = _a.data, error = _a.error;
                if (error)
                    throw error;
                if (!(data === null || data === void 0 ? void 0 : data.length)) {
                    host.innerHTML = '<div class="empty">Your celebration cards will be saved here when Frnxup sends them.</div>';
                    return [2 /*return*/];
                }
                safe_1 = function (u) { return String(u || '').startsWith('/Asset/celebrations/') || /^https:\/\//i.test(String(u || '')) ? u : ''; };
                animationsEnabled_1 = true;
                try {
                    animationsEnabled_1 = JSON.parse(localStorage.getItem('frnxup:celebrations:v1') || '{"event_animations_enabled":true}').event_animations_enabled !== false;
                }
                catch (_) { }
                host.innerHTML = data.map(function (row) { var media = (animationsEnabled_1 ? safe_1(row.animation_url) : '') || safe_1(row.image_url); return "<article class=\"fx-memory-celebration\" style=\"--event-accent:".concat(FX.esc(row.accent || '#76519B'), "\"><span class=\"fx-event-pill\">").concat(FX.esc(row.occasion_key || 'celebration'), "</span><h3>").concat(FX.esc(row.emoji || '🎉'), " ").concat(FX.esc(row.card_title), "</h3>").concat(media ? "<img src=\"".concat(media, "\" alt=\"Celebration greeting\" loading=\"lazy\">") : '', "<p>").concat(FX.esc(row.card_body || ''), "</p><small class=\"muted\">Received ").concat(FX.esc(FX.time(row.received_at)), "</small></article>"); }).join('');
                return [3 /*break*/, 5];
            case 4:
                error_2 = _b.sent();
                host.innerHTML = "<div class=\"empty\">".concat(FX.esc(error_2.message || 'Celebration memories could not be loaded.'), "</div>");
                return [3 /*break*/, 5];
            case 5: return [2 /*return*/];
        }
    });
}); });
