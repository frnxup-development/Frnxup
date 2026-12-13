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
    var descriptors = [['member_minimum_age', 'Minimum signup age', 'Whole years; the member must be older than this age.', 10, 99], ['member_max_linked_emails', 'Maximum linked email addresses', 'Maximum number of addresses each member may link, including the primary address.', 1, 10], ['member_username_cooldown_days', 'Username change cooldown (days)', 'Minimum days between username changes.', 1, 365]];
    var toggles = [['member_require_phone_on_signup', 'Require phone at signup', 'When disabled, members may add and verify a phone later.'], ['member_require_state_lga', 'Require state and LGA', 'Country is always required.'], ['member_allow_other_name', 'Allow optional other name', 'Show the optional other-name field during signup and profile editing.'], ['member_allow_public_name', 'Enable public name visibility (master switch)', 'Master switch for first-name and surname visibility.'], ['member_allow_public_first_name', 'Allow public first names', 'Members may choose to show or hide their first name.'], ['member_allow_public_surname', 'Allow public surnames', 'Members may choose to show or hide their surname.'], ['member_allow_public_email', 'Allow public email visibility', 'When disabled, email addresses are never returned by the public profile RPC.'], ['member_birthday_announcements_enabled', 'Enable automatic birthday announcements', 'Uses members’ private birth dates and their selected audience.'], ['member_country_events_enabled', 'Enable country-specific celebrations', 'Show country-specific events according to the member’s saved country.']];
    function esc(v) { return FX.esc(v); }
    function item(k, label, desc, val) { var d = document.createElement('div'); d.className = 'member-setting'; var b = document.createElement('b'); b.textContent = label; var s = document.createElement('small'); s.textContent = desc; var input = document.createElement('input'); input.type = 'number'; input.min = String(val[0]); input.max = String(val[1]); input.step = '1'; input.value = String(val[2]); input.setAttribute('data-key', k); d.appendChild(b); d.appendChild(s); d.appendChild(input); return d; }
    function toggle(k, label, desc, val) { var d = document.createElement('label'); d.className = 'member-setting'; var b = document.createElement('b'); b.textContent = label; var s = document.createElement('small'); s.textContent = desc; var input = document.createElement('input'); input.type = 'checkbox'; input.checked = val !== false; input.setAttribute('data-key', k); d.appendChild(b); d.appendChild(s); d.appendChild(input); return d; }
    function load() {
        return __awaiter(this, void 0, void 0, function () { var box, access, data, values, e_1; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    box = document.getElementById('member-profile-settings');
                    box.textContent = 'Loading settings…';
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 5, , 6]);
                    return [4 /*yield*/, FX.loadUser()];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, FX.admin('verify_access')];
                case 3:
                    access = _a.sent();
                    if (!access || !access.ok || ['owner', 'admin'].indexOf(access.role) === -1)
                        throw new Error('Active administrator permission required.');
                    return [4 /*yield*/, FX.admin('get_member_profile_settings')];
                case 4:
                    data = _a.sent(), values = data.settings || {};
                    box.innerHTML = '';
                    descriptors.forEach(function (x) { box.appendChild(item(x[0], x[1], x[2], x.slice(3).concat([values[x[0]] === undefined ? x[3] : values[x[0]]]))); });
                    toggles.forEach(function (x) { box.appendChild(toggle(x[0], x[1], x[2], values[x[0]])); });
                    box.querySelectorAll('[data-key]').forEach(function (el) { el.addEventListener('change', function () {
                        return __awaiter(this, void 0, void 0, function () { var key, value, e_2; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    key = el.getAttribute('data-key'), value = el.type === 'checkbox' ? el.checked : Number(el.value);
                                    if (el.type === 'number' && (!Number.isInteger(value) || value < Number(el.min) || value > Number(el.max))) {
                                        el.value = el.defaultValue;
                                        status('Enter a whole number from ' + el.min + ' to ' + el.max + '.');
                                        return [2 /*return*/];
                                    }
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, , 4]);
                                    return [4 /*yield*/, FX.admin('set_member_profile_setting', { key: key, value: value })];
                                case 2:
                                    _a.sent();
                                    el.defaultValue = String(value);
                                    status('Saved ' + key.replace(/_/g, ' ') + '.');
                                    return [3 /*break*/, 4];
                                case 3:
                                    e_2 = _a.sent();
                                    status(e_2.message || 'Could not save this setting.');
                                    if (el.type === 'checkbox')
                                        el.checked = !el.checked;
                                    return [3 /*break*/, 4];
                                case 4: return [2 /*return*/];
                            }
                        }); });
                    }); });
                    status('Settings loaded.');
                    return [3 /*break*/, 6];
                case 5:
                    e_1 = _a.sent();
                    box.textContent = e_1.message || 'Could not load settings.';
                    status(box.textContent);
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        }); });
    }
    function status(t) { var el = document.getElementById('member-setting-status'); if (el)
        el.textContent = t; }
    document.addEventListener('DOMContentLoaded', function () { load(); var refresh = document.getElementById('admin-refresh'); if (refresh)
        refresh.addEventListener('click', load); });
    window.refreshMemberProfileAdmin = load;
})();
