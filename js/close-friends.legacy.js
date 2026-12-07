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
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
(function () {
    var $ = function (s) { return document.querySelector(s); };
    var friends = [], selected = new Set();
    var esc = FX.esc;
    function row(p, isSelected) { var _a, _b; var name = p.display_name || p.username || 'Frnxup friend'; var avatar = p.avatar_path ? "<span class=\"fx-friend-avatar\" data-avatar=\"".concat(esc(p.avatar_path), "\">").concat(esc(((_a = name[0]) === null || _a === void 0 ? void 0 : _a.toUpperCase()) || 'F'), "</span>") : "<span class=\"fx-friend-avatar\">".concat(esc(((_b = name[0]) === null || _b === void 0 ? void 0 : _b.toUpperCase()) || 'F'), "</span>"); return "<article class=\"fx-friend-row\">".concat(avatar, "<span><b>").concat(esc(name), "</b><small class=\"muted\">@").concat(esc(p.username || 'member'), "</small></span><button type=\"button\" class=\"button ").concat(isSelected ? 'subtle' : 'primary', "\" data-").concat(isSelected ? 'remove' : 'add', "=\"").concat(p.id, "\">").concat(isSelected ? 'Remove' : 'Add', "</button></article>"); }
    function load() {
        return __awaiter(this, void 0, void 0, function () { var id, _a, fr, cl, ids, _b, data, error; return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    id = FX.user.id;
                    return [4 /*yield*/, Promise.all([FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(id, ",user_b.eq.").concat(id)), FX.client.from('frnxup_close_friends').select('friend_id').eq('owner_id', id)])];
                case 1:
                    _a = __read.apply(void 0, [_c.sent(), 2]), fr = _a[0], cl = _a[1];
                    if (fr.error)
                        throw fr.error;
                    if (cl.error)
                        throw cl.error;
                    ids = __spreadArray([], __read(new Set((fr.data || []).map(function (r) { return r.user_a === id ? r.user_b : r.user_a; }))), false);
                    selected = new Set((cl.data || []).map(function (r) { return r.friend_id; }));
                    if (!ids.length) return [3 /*break*/, 3];
                    return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).eq('account_status', 'active').order('display_name')];
                case 2:
                    _b = _c.sent(), data = _b.data, error = _b.error;
                    if (error)
                        throw error;
                    friends = data || [];
                    return [3 /*break*/, 4];
                case 3:
                    friends = [];
                    _c.label = 4;
                case 4:
                    render();
                    return [2 /*return*/];
            }
        }); });
    }
    function render() {
        return __awaiter(this, void 0, void 0, function () {
            var chosen, q, available, _a, _b, node, path, url, img, _1, e_1_1;
            var e_1, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        chosen = friends.filter(function (f) { return selected.has(f.id); });
                        $('#fx-close-friends-selected').innerHTML = chosen.length ? chosen.map(function (p) { return row(p, true); }).join('') : '<div class="empty">You have not selected any close friends yet.</div>';
                        q = $('#fx-friend-search').value.trim().toLowerCase();
                        available = friends.filter(function (f) { return !selected.has(f.id) && (!q || "".concat(f.display_name, " ").concat(f.username).toLowerCase().includes(q)); });
                        $('#fx-close-friends-available').innerHTML = available.length ? available.map(function (p) { return row(p, false); }).join('') : '<div class="empty">No more friends match your search.</div>';
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 8, 9, 10]);
                        _a = __values(document.querySelectorAll('[data-avatar]')), _b = _a.next();
                        _d.label = 2;
                    case 2:
                        if (!!_b.done) return [3 /*break*/, 7];
                        node = _b.value;
                        path = node.dataset.avatar;
                        _d.label = 3;
                    case 3:
                        _d.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 4:
                        url = _d.sent();
                        if (url) {
                            img = document.createElement('img');
                            img.src = url;
                            img.alt = '';
                            img.className = 'fx-friend-avatar';
                            node.replaceWith(img);
                        }
                        return [3 /*break*/, 6];
                    case 5:
                        _1 = _d.sent();
                        return [3 /*break*/, 6];
                    case 6:
                        _b = _a.next();
                        return [3 /*break*/, 2];
                    case 7: return [3 /*break*/, 10];
                    case 8:
                        e_1_1 = _d.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 10];
                    case 9:
                        try {
                            if (_b && !_b.done && (_c = _a.return)) _c.call(_a);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function change(id, add) {
        return __awaiter(this, void 0, void 0, function () { var status, result; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    status = $('#fx-close-friends-status');
                    status.textContent = add ? 'Adding friend…' : 'Removing friend…';
                    if (!add) return [3 /*break*/, 2];
                    return [4 /*yield*/, FX.client.from('frnxup_close_friends').insert({ owner_id: FX.user.id, friend_id: id })];
                case 1:
                    result = _a.sent();
                    return [3 /*break*/, 4];
                case 2: return [4 /*yield*/, FX.client.from('frnxup_close_friends').delete().eq('owner_id', FX.user.id).eq('friend_id', id)];
                case 3:
                    result = _a.sent();
                    _a.label = 4;
                case 4:
                    if (result.error) {
                        status.textContent = result.error.message;
                        return [2 /*return*/];
                    }
                    status.textContent = add ? 'Friend added to your private Close Friends list.' : 'Friend removed.';
                    return [4 /*yield*/, load()];
                case 5:
                    _a.sent();
                    return [2 /*return*/];
            }
        }); });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () { var e_2; return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 3, , 4]);
                return [4 /*yield*/, FX.loadUser()];
            case 1:
                _a.sent();
                if (!FX.user)
                    throw new Error('Sign in to manage your Close Friends.');
                return [4 /*yield*/, load()];
            case 2:
                _a.sent();
                return [3 /*break*/, 4];
            case 3:
                e_2 = _a.sent();
                $('#fx-close-friends-available').textContent = e_2.message;
                return [3 /*break*/, 4];
            case 4:
                $('#fx-friend-search').addEventListener('input', render);
                document.body.addEventListener('click', function (e) { var add = e.target.closest('[data-add]'), remove = e.target.closest('[data-remove]'); if (add)
                    change(add.dataset.add, true); if (remove)
                    change(remove.dataset.remove, false); });
                return [2 /*return*/];
        }
    }); }); });
})();
