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
(function () {
    'use strict';
    var $ = function (s) { return document.querySelector(s); }, esc = function (v) { return FX.esc(v); };
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var params, slug, id, q, _a, page, error, own, menu, ctaHost, u, highlightHost, highlights, _b, _c, storiesHost, stories, _d, _e;
            var _this = this;
            var _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        if (!FX.client)
                            return [2 /*return*/];
                        params = new URLSearchParams(location.search), slug = params.get('slug'), id = params.get('id');
                        if (!slug && !id)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _g.sent();
                        q = FX.client.from('frnxup_pages').select('*').eq('status', 'active');
                        q = slug ? q.eq('slug', slug) : q.eq('id', id);
                        return [4 /*yield*/, q.maybeSingle()];
                    case 2:
                        _a = _g.sent(), page = _a.data, error = _a.error;
                        if (error || !page)
                            return [2 /*return*/];
                        own = ((_f = FX.user) === null || _f === void 0 ? void 0 : _f.id) === page.owner_user_id;
                        if (own) {
                            menu = $('#public-owner-actions');
                            if (menu) {
                                menu.hidden = false;
                                menu.href = "/Pages/actions.html?id=".concat(encodeURIComponent(page.id));
                            }
                        }
                        ctaHost = $('#public-page-cta-host');
                        if (ctaHost && page.action_button_enabled && page.action_button_label && page.action_button_url) {
                            try {
                                u = new URL(page.action_button_url);
                                if (['https:', 'http:'].includes(u.protocol)) {
                                    ctaHost.innerHTML = "<a class=\"pa-public-cta\" href=\"".concat(esc(u.href), "\" target=\"_blank\" rel=\"noopener noreferrer\">").concat(esc(page.action_button_label), " \u2197</a>");
                                }
                            }
                            catch (_) { }
                        }
                        highlightHost = $('#public-page-highlights');
                        if (!highlightHost) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('frnxup_page_highlights').select('id,title,media_path').eq('page_id', page.id).order('created_at', { ascending: false }).limit(12)];
                    case 3:
                        highlights = (_g.sent()).data;
                        if (!(highlights === null || highlights === void 0 ? void 0 : highlights.length)) return [3 /*break*/, 5];
                        _b = highlightHost;
                        _c = "<section class=\"pa-public-highlights\"><h2>Highlights</h2><div>".concat;
                        return [4 /*yield*/, Promise.all(highlights.map(function (item) { return __awaiter(_this, void 0, void 0, function () { var url; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, FX.mediaUrl(item.media_path)];
                                    case 1:
                                        url = _a.sent();
                                        return [2 /*return*/, url ? "<figure><img loading=\"lazy\" src=\"".concat(esc(url), "\" alt=\"").concat(esc(item.title), "\"><figcaption>").concat(esc(item.title), "</figcaption></figure>") : ''];
                                }
                            }); }); }))];
                    case 4:
                        _b.innerHTML = _c.apply("<section class=\"pa-public-highlights\"><h2>Highlights</h2><div>", [(_g.sent()).join(''), "</div></section>"]);
                        _g.label = 5;
                    case 5:
                        storiesHost = $('#public-page-stories');
                        if (!storiesHost) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.client.from('frnxup_page_stories').select('id,caption,media_path,media_type,created_at').eq('page_id', page.id).gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(10)];
                    case 6:
                        stories = (_g.sent()).data;
                        if (!(stories === null || stories === void 0 ? void 0 : stories.length)) return [3 /*break*/, 8];
                        _d = storiesHost;
                        _e = "<section class=\"pa-public-stories\"><h2>Page stories</h2><div>".concat;
                        return [4 /*yield*/, Promise.all(stories.map(function (s) { return __awaiter(_this, void 0, void 0, function () { var url; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, FX.mediaUrl(s.media_path)];
                                    case 1:
                                        url = _a.sent();
                                        return [2 /*return*/, url ? "<article>".concat(s.media_type === 'video' ? "<video controls playsinline src=\"".concat(esc(url), "\"></video>") : "<img loading=\"lazy\" src=\"".concat(esc(url), "\" alt=\"Page story\">"), "<p>").concat(esc(s.caption || ''), "</p><small>Expires ").concat(esc(FX.time(s.expires_at)), "</small></article>") : ''];
                                }
                            }); }); }))];
                    case 7:
                        _d.innerHTML = _e.apply("<section class=\"pa-public-stories\"><h2>Page stories</h2><div>", [(_g.sent()).join(''), "</div></section>"]);
                        _g.label = 8;
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', function () { return init().catch(function () { }); }, { once: true });
    else
        init().catch(function () { });
})();
