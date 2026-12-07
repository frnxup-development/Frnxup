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
    var sizes = [{ value: 15, label: 'Standard', hint: 'Compact reading' }, { value: 16, label: 'Comfortable', hint: 'Recommended default' }, { value: 17, label: 'Large', hint: 'A little larger' }, { value: 18, label: 'Extra Large', hint: 'More readable' }, { value: 20, label: 'Very Large', hint: 'Larger text' }, { value: 22, label: 'Maximum', hint: 'Largest option' }];
    var fonts = [{ value: 'System Default', hint: 'Uses your device font' }, { value: 'Inter', hint: 'Clean and modern' }, { value: 'Manrope', hint: 'Soft and balanced' }, { value: 'Poppins', hint: 'Rounded and friendly' }, { value: 'Nunito Sans', hint: 'Warm and readable' }, { value: 'Open Sans', hint: 'Familiar and clear' }];
    var $ = function (s) { return document.querySelector(s); };
    var selectedSize = 16, selectedFont = 'Manrope';
    var apply = function () { if (window.applyFrnxupPreferences) {
        window.applyFrnxupPreferences(selectedSize, selectedFont);
        return;
    } document.documentElement.style.setProperty('--fx-font-size', "".concat(selectedSize, "px")); document.documentElement.style.setProperty('--fx-font-scale', String(selectedSize / 16)); document.documentElement.style.setProperty('--fx-font-family', selectedFont === 'System Default' ? 'system-ui,sans-serif' : "".concat(selectedFont, ",sans-serif")); };
    function render() {
        $('#font-size-options').innerHTML = sizes.map(function (s) { return "<button class=\"fx-choice\" type=\"button\" data-size=\"".concat(s.value, "\" aria-pressed=\"").concat(selectedSize === s.value, "\"><b>").concat(s.label, "</b><small>").concat(s.value, "px \u00B7 ").concat(s.hint, "</small></button>"); }).join('');
        $('#font-family-options').innerHTML = fonts.map(function (f) { return "<button class=\"fx-choice\" type=\"button\" data-font=\"".concat(f.value, "\" aria-pressed=\"").concat(selectedFont === f.value, "\"><b style=\"font-family:").concat(f.value === 'System Default' ? 'system-ui' : "'".concat(f.value, "'"), ",sans-serif\">").concat(f.value, "</b><small>").concat(f.hint, "</small></button>"); }).join('');
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var status, _a, data, error, e_1;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    status = $('#page-settings-status');
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 4, , 5]);
                    return [4 /*yield*/, FX.loadUser()];
                case 2:
                    _b.sent();
                    if (!FX.user)
                        throw new Error('Please sign in to save your page settings.');
                    return [4 /*yield*/, FX.client.from('frnxup_user_preferences').select('font_size,font_family').eq('user_id', FX.user.id).maybeSingle()];
                case 3:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    selectedSize = Number(data === null || data === void 0 ? void 0 : data.font_size) || 16;
                    selectedFont = (data === null || data === void 0 ? void 0 : data.font_family) || 'Manrope';
                    render();
                    apply();
                    return [3 /*break*/, 5];
                case 4:
                    e_1 = _b.sent();
                    status.textContent = e_1.message || 'Unable to load page preferences.';
                    render();
                    return [3 /*break*/, 5];
                case 5:
                    $('#font-size-options').addEventListener('click', function (e) { var b = e.target.closest('[data-size]'); if (!b)
                        return; selectedSize = Number(b.dataset.size); render(); apply(); });
                    $('#font-family-options').addEventListener('click', function (e) { var b = e.target.closest('[data-font]'); if (!b)
                        return; selectedFont = b.dataset.font; render(); apply(); });
                    $('#save-page-settings').addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () { var button, error, e_2; var _a; return __generator(this, function (_b) {
                        switch (_b.label) {
                            case 0:
                                button = $('#save-page-settings');
                                button.disabled = true;
                                status.textContent = 'Saving…';
                                _b.label = 1;
                            case 1:
                                _b.trys.push([1, 3, 4, 5]);
                                return [4 /*yield*/, FX.client.from('frnxup_user_preferences').update({ font_size: selectedSize, font_family: selectedFont, updated_at: new Date().toISOString() }).eq('user_id', FX.user.id)];
                            case 2:
                                error = (_b.sent()).error;
                                if (error)
                                    throw error;
                                localStorage.setItem('frnxup:appearance:v1', JSON.stringify({ font_size: selectedSize, font_family: selectedFont }));
                                status.textContent = 'Your page preferences have been saved.';
                                (_a = FX.toast) === null || _a === void 0 ? void 0 : _a.call(FX, 'Page settings saved.');
                                return [3 /*break*/, 5];
                            case 3:
                                e_2 = _b.sent();
                                status.textContent = e_2.message || 'Could not save preferences.';
                                return [3 /*break*/, 5];
                            case 4:
                                button.disabled = false;
                                return [7 /*endfinally*/];
                            case 5: return [2 /*return*/];
                        }
                    }); }); });
                    return [2 /*return*/];
            }
        });
    }); });
})();
