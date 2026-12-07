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
    var $ = function (selector) { return document.querySelector(selector); };
    var id = new URLSearchParams(location.search).get('id');
    var setHref = function (selector, href) { var node = $(selector); if (node)
        node.href = href; };
    function init() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, page, error, pageUrl, error_1, host;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!id) {
                            location.replace('/Pages/index.html');
                            return [2 /*return*/];
                        }
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 4, , 5]);
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            throw new Error('Frnxup could not connect. Refresh and try again.');
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        _d.sent();
                        if (!FX.user) {
                            location.href = "/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search));
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', id).maybeSingle()];
                    case 3:
                        _a = _d.sent(), page = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!page || page.owner_user_id !== FX.user.id) {
                            location.replace((page === null || page === void 0 ? void 0 : page.slug) ? "/Pages/page.html?slug=".concat(encodeURIComponent(page.slug)) : '/Pages/index.html');
                            return [2 /*return*/];
                        }
                        document.title = "More options \u00B7 ".concat(page.name, " \u00B7 Frnxup");
                        $('#fx-page-more-description').textContent = "More ways to manage ".concat(page.name, ", review activity and grow your Page community.");
                        pageUrl = "/Pages/page.html?id=".concat(encodeURIComponent(page.id));
                        setHref('#fx-page-more-back', pageUrl);
                        setHref('#fx-more-all-tools', "/Pages/actions.html?id=".concat(encodeURIComponent(page.id)));
                        setHref('#fx-more-activity', "/Pages/activity-log.html?id=".concat(encodeURIComponent(page.id)));
                        setHref('#fx-more-insights', "".concat(pageUrl, "&panel=insights"));
                        setHref('#fx-more-settings', "".concat(pageUrl, "&panel=settings"));
                        setHref('#fx-more-invite-friends', "".concat(pageUrl, "&panel=invite"));
                        setHref('#fx-more-personal', '/Dashboard/index.html');
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _d.sent();
                        host = $('#fx-page-more-main');
                        if (host)
                            host.innerHTML = "<section class=\"fx-page-more-hero\"><span class=\"fx-page-more-kicker\">PAGE TOOLS</span><h1>More options unavailable</h1><p>".concat((((_c = window.FX) === null || _c === void 0 ? void 0 : _c.esc) || (function (value) { return String(value).replace(/[&<>"']/g, function (char) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]); }); }))(error_1.message || 'The Page options could not be loaded.'), "</p><a class=\"fx-page-more-back\" href=\"/Pages/index.html\">\u2190 Back to Your Pages</a></section>");
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init, { once: true });
    else
        init();
})();
