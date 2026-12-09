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
    if (window.FXCreatorFeedPromise)
        return;
    window.FXCreatorFeedPromise = (function () {
        return __awaiter(this, void 0, void 0, function () {
            var next, pageId, result, _a, _1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!window.FX || !FX.client)
                            throw new Error('Frnxup could not connect to your account.');
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _b.sent();
                        if (!FX.user) {
                            next = location.pathname + location.search;
                            location.replace('/Auth/index.html?next=' + encodeURIComponent(next));
                            throw new Error('Sign in to open your Frnxup Page feed.');
                        }
                        pageId = FX.activePageId ? FX.activePageId() : null;
                        if (!pageId) {
                            location.replace('/Pages/index.html?choose=1');
                            throw new Error('Select a Frnxup Page connected to your account.');
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,cover_path,status,visibility_mode').eq('id', pageId).eq('owner_user_id', FX.user.id).eq('status', 'active').maybeSingle()];
                    case 2:
                        result = _b.sent();
                        if (result.error)
                            throw result.error;
                        if (!result.data) {
                            FX.setActivePage(null);
                            location.replace('/Pages/index.html?choose=1');
                            throw new Error('This Page is not attached to your account. Choose one of your own Pages.');
                        }
                        // Keep the current Page as the active posting identity for every
                        // composer opened from this Creator feed.
                        if (FX.setActivePage)
                            FX.setActivePage(result.data.id);
                        window.FXCreatorPage = result.data;
                        window.FXCreatorAvatarUrl = '';
                        if (!result.data.avatar_path) return [3 /*break*/, 6];
                        _b.label = 3;
                    case 3:
                        _b.trys.push([3, 5, , 6]);
                        _a = window;
                        return [4 /*yield*/, FX.mediaUrl(result.data.avatar_path)];
                    case 4:
                        _a.FXCreatorAvatarUrl = (_b.sent()) || '';
                        return [3 /*break*/, 6];
                    case 5:
                        _1 = _b.sent();
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/, result.data];
                }
            });
        });
    })();
})();
