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
    var _a, _b;
    var page = document.currentScript;
    var code = ((page === null || page === void 0 ? void 0 : page.dataset.examCode) || '').toUpperCase();
    var name = (page === null || page === void 0 ? void 0 : page.dataset.examName) || code;
    var officialSite = (page === null || page === void 0 ? void 0 : page.dataset.officialSite) || '';
    var authority = (page === null || page === void 0 ? void 0 : page.dataset.authority) || 'Examination provider';
    var $ = function (id) { return document.getElementById(id); };
    var img = $('exam-official-logo');
    var fallback = $('exam-logo-fallback');
    var label = $('exam-authority');
    if (label)
        label.textContent = authority;
    var toStart = "/Edu-Afrika/index.html?exam=".concat(encodeURIComponent(code));
    (_a = $('exam-prepare-link')) === null || _a === void 0 ? void 0 : _a.setAttribute('href', toStart);
    (_b = $('exam-back-link')) === null || _b === void 0 ? void 0 : _b.setAttribute('href', '/Edu-Afrika/index.html');
    var site = $('exam-official-site');
    if (officialSite) {
        site.href = officialSite;
        site.hidden = false;
    }
    else {
        site.hidden = true;
    }
    function loadLogo() {
        return __awaiter(this, void 0, void 0, function () {
            var cfg, client, _a, data, error, _1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cfg = window.FRNXUP_CONFIG || {};
                        if (!window.supabase || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
                        return [4 /*yield*/, client.from('edu_exam_types').select('name,logo_url,is_active').eq('code', code).eq('is_active', true).maybeSingle()];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!data)
                            return [2 /*return*/];
                        if (data.name)
                            document.title = "".concat(data.name, " preparation \u00B7 EDU-AFRIKA");
                        if (data.logo_url) {
                            img.src = data.logo_url;
                            img.alt = "".concat(data.name || name, " official logo");
                            img.hidden = false;
                            fallback.hidden = true;
                            img.onerror = function () { img.hidden = true; fallback.hidden = false; };
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        _1 = _b.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    loadLogo();
})();
