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
    var host = document.getElementById('public-score-list');
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); };
    function load() {
        return __awaiter(this, void 0, void 0, function () {
            var cfg, client, _a, data, error, rows, error_1;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        cfg = window.FRNXUP_CONFIG || {};
                        if (!((_b = window.supabase) === null || _b === void 0 ? void 0 : _b.createClient) || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY)
                            throw new Error('The public results service is not configured.');
                        client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
                        return [4 /*yield*/, client.rpc('edu_public_score_leaderboard', { p_limit: 100 })];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        rows = Array.isArray(data) ? data : [];
                        if (!rows.length) {
                            host.innerHTML = '<div class="public-score-heading"><p class="public-score-empty">No students have chosen to share a result yet. Student results remain private by default.</p></div>';
                            return [2 /*return*/];
                        }
                        host.innerHTML = rows.map(function (r, i) { var profile = Array.isArray(r.subject_performance) ? r.subject_performance : []; var detail = profile.map(function (x) { return "".concat(esc(x.subject_name || x.subject_code), ": ").concat(Number(x.accuracy || 0).toFixed(1), "% (").concat(Number(x.correct || 0), "/").concat(Number(x.attempted || 0), ")"); }).join(' · '); return "<article class=\"public-score-row\"><div class=\"public-score-medal\">".concat(esc(r.reward_emoji || '🌹'), "</div><div><h2>").concat(i + 1, ". ").concat(esc(r.public_name), "</h2><p>").concat(esc(r.exam_name || r.exam_code), " \u00B7 ").concat(esc((r.subject_names || []).join(', ') || 'Exam practice'), " \u00B7 ").concat(esc(r.reward_label || 'Achievement'), "</p><p>").concat(Number(r.correct_answers || 0), " / ").concat(Number(r.total_questions || 0), " correct \u00B7 ").concat(r.shared_at ? "Shared ".concat(new Date(r.shared_at).toLocaleDateString()) : '', "</p>").concat(detail ? "<p class=\"public-score-performance\">Subject performance: ".concat(detail, "</p>") : '', "</div><div class=\"public-score-score\"><div class=\"public-score-percent\">").concat(Number(r.percentage || 0).toFixed(1), "%</div><div class=\"public-score-points\">").concat(Number(r.points_earned || 0), " points</div></div></article>"); }).join('');
                        return [3 /*break*/, 3];
                    case 2:
                        error_1 = _c.sent();
                        host.innerHTML = "<div class=\"public-score-heading\"><p class=\"public-score-empty\">".concat(esc(error_1.message || 'Could not load public achievements.'), "</p></div>");
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    load();
})();
