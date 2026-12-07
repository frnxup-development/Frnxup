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
    var SIZE_OPTIONS = [15, 16, 17, 18, 20, 22];
    var FONT_OPTIONS = ['System Default', 'Inter', 'Manrope', 'Poppins', 'Nunito Sans', 'Open Sans'];
    var STORAGE = 'frnxup:appearance:v1';
    var CELEBRATION_STORAGE = 'frnxup:celebrations:v1';
    var fontStacks = {
        'System Default': 'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
        Inter: 'Inter,Arial,sans-serif', Manrope: 'Manrope,Arial,sans-serif', Poppins: 'Poppins,Arial,sans-serif',
        'Nunito Sans': '"Nunito Sans",Arial,sans-serif', 'Open Sans': '"Open Sans",Arial,sans-serif'
    };
    function apply(size, family) {
        var px = SIZE_OPTIONS.includes(Number(size)) ? Number(size) : 16;
        var name = FONT_OPTIONS.includes(family) ? family : 'Manrope';
        document.documentElement.style.setProperty('--fx-font-size', "".concat(px, "px"));
        document.documentElement.style.setProperty('--fx-font-scale', String(px / 16));
        document.documentElement.style.setProperty('--fx-font-family', fontStacks[name]);
        document.documentElement.dataset.fxFontFamily = name;
        document.documentElement.dataset.fxFontSize = String(px);
    }
    window.applyFrnxupPreferences = apply;
    try {
        var cached = JSON.parse(localStorage.getItem(STORAGE) || 'null');
        if (cached)
            apply(cached.font_size, cached.font_family);
    }
    catch (_) { }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var _a, data, error, _1;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                        return [2 /*return*/];
                    _c.label = 1;
                case 1:
                    _c.trys.push([1, 4, , 5]);
                    return [4 /*yield*/, FX.loadUser()];
                case 2:
                    _c.sent();
                    if (!FX.user)
                        return [2 /*return*/];
                    return [4 /*yield*/, FX.client.from('frnxup_user_preferences').select('font_size,font_family,event_animations_enabled').eq('user_id', FX.user.id).maybeSingle()];
                case 3:
                    _a = _c.sent(), data = _a.data, error = _a.error;
                    if (!error && data) {
                        apply(data.font_size, data.font_family);
                        localStorage.setItem(STORAGE, JSON.stringify(data));
                        localStorage.setItem(CELEBRATION_STORAGE, JSON.stringify({ event_animations_enabled: data.event_animations_enabled !== false }));
                    }
                    return [3 /*break*/, 5];
                case 4:
                    _1 = _c.sent();
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); });
})();
