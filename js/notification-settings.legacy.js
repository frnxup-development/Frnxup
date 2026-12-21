var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
    var $ = function (selector) { return document.querySelector(selector); };
    var preferenceFields = [
        'message_sound_enabled',
        'login_alerts_enabled',
        'login_sound_enabled',
        'vibration_enabled',
        'device_notifications_enabled'
    ];
    var controls = {
        message_sound_enabled: '#message-sound-enabled',
        login_alerts_enabled: '#login-alerts-enabled',
        login_sound_enabled: '#login-sound-enabled',
        vibration_enabled: '#vibration-enabled',
        device_notifications_enabled: '#device-notifications-enabled'
    };
    var currentUser = null;
    function setStatus(selector, message, isError) {
        var node = $(selector);
        if (!node)
            return;
        node.textContent = message;
        node.classList.toggle('is-error', !!isError);
    }
    function notificationPermissionText() {
        if (typeof window.Notification !== 'function')
            return 'This browser does not provide device notification permission. In-app sound and supported vibration can still work.';
        if (window.Notification.permission === 'granted')
            return 'Device notification permission is enabled.';
        if (window.Notification.permission === 'denied')
            return 'Notifications are blocked by your browser or phone settings. Allow notifications for Frnxup in your device settings.';
        return 'Permission has not been requested yet. Tap “Enable device notifications” to allow Frnxup alerts.';
    }
    function saveSettings(showToast) {
        return __awaiter(this, void 0, void 0, function () {
            var values, error;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!currentUser)
                            throw new Error('Please sign in to update notification settings.');
                        values = {};
                        preferenceFields.forEach(function (key) { values[key] = $(controls[key]).checked; });
                        return [4 /*yield*/, FX.client.from('frnxup_user_preferences').upsert(__assign(__assign({ user_id: currentUser.id }, values), { updated_at: new Date().toISOString() }), { onConflict: 'user_id' })];
                    case 1:
                        error = (_d.sent()).error;
                        if (error)
                            throw error;
                        (_b = (_a = window.FXAlertTools) === null || _a === void 0 ? void 0 : _a.updatePreferences) === null || _b === void 0 ? void 0 : _b.call(_a, values);
                        setStatus('#notification-settings-status', 'Your notification preferences have been saved.', false);
                        if (showToast)
                            (_c = FX.toast) === null || _c === void 0 ? void 0 : _c.call(FX, 'Notification settings saved.');
                        return [2 /*return*/, values];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var saveButton, _a, data, error, prefs_1, error_1;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    saveButton = $('#save-notification-settings');
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 4, , 5]);
                    return [4 /*yield*/, FX.loadUser()];
                case 2:
                    _b.sent();
                    if (!FX.user) {
                        location.replace("/Auth/index.html?next=".concat(encodeURIComponent(location.pathname + location.search)));
                        return [2 /*return*/];
                    }
                    currentUser = FX.user;
                    return [4 /*yield*/, FX.client.from('frnxup_user_preferences')
                            .select(preferenceFields.join(','))
                            .eq('user_id', currentUser.id)
                            .maybeSingle()];
                case 3:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    prefs_1 = data || {};
                    preferenceFields.forEach(function (key) { $(controls[key]).checked = prefs_1[key] !== false; });
                    setStatus('#device-notification-status', notificationPermissionText(), false);
                    return [3 /*break*/, 5];
                case 4:
                    error_1 = _b.sent();
                    setStatus('#notification-settings-status', (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || 'Could not load notification settings.', true);
                    return [2 /*return*/];
                case 5:
                    saveButton.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var error_2;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    saveButton.disabled = true;
                                    setStatus('#notification-settings-status', 'Saving…', false);
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 3, 4, 5]);
                                    return [4 /*yield*/, saveSettings(true)];
                                case 2:
                                    _a.sent();
                                    return [3 /*break*/, 5];
                                case 3:
                                    error_2 = _a.sent();
                                    setStatus('#notification-settings-status', (error_2 === null || error_2 === void 0 ? void 0 : error_2.message) || 'Could not save your settings.', true);
                                    return [3 /*break*/, 5];
                                case 4:
                                    saveButton.disabled = false;
                                    return [7 /*endfinally*/];
                                case 5: return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#test-message-sound').addEventListener('click', function () {
                        var _a, _b;
                        var played = (_b = (_a = window.FXAlertTools) === null || _a === void 0 ? void 0 : _a.playTestSound) === null || _b === void 0 ? void 0 : _b.call(_a);
                        if (!played)
                            setStatus('#notification-settings-status', 'This device could not play the test tone. Check its media volume and try again.', true);
                        else
                            setStatus('#notification-settings-status', 'Playing the Frnxup test tone.', false);
                    });
                    $('#test-vibration').addEventListener('click', function () {
                        var _a, _b;
                        var vibrated = (_b = (_a = window.FXAlertTools) === null || _a === void 0 ? void 0 : _a.testVibration) === null || _b === void 0 ? void 0 : _b.call(_a);
                        setStatus('#vibration-test-result', vibrated ? 'Vibration test sent.' : 'Vibration is not supported or is disabled on this device.', !vibrated);
                    });
                    $('#enable-device-notifications').addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var permission, error_3;
                        var _a, _b;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0: return [4 /*yield*/, ((_b = (_a = window.FXAlertTools) === null || _a === void 0 ? void 0 : _a.requestDevicePermission) === null || _b === void 0 ? void 0 : _b.call(_a))];
                                case 1:
                                    permission = _c.sent();
                                    setStatus('#device-notification-status', notificationPermissionText(), permission !== 'granted');
                                    if (!(permission === 'granted')) return [3 /*break*/, 6];
                                    $('#device-notifications-enabled').checked = true;
                                    _c.label = 2;
                                case 2:
                                    _c.trys.push([2, 4, , 5]);
                                    return [4 /*yield*/, saveSettings(false)];
                                case 3:
                                    _c.sent();
                                    return [3 /*break*/, 5];
                                case 4:
                                    error_3 = _c.sent();
                                    setStatus('#notification-settings-status', (error_3 === null || error_3 === void 0 ? void 0 : error_3.message) || 'Permission was granted, but the preference could not be saved.', true);
                                    return [3 /*break*/, 5];
                                case 5: return [3 /*break*/, 7];
                                case 6:
                                    if (permission === 'unsupported') {
                                        setStatus('#device-notification-status', notificationPermissionText(), true);
                                    }
                                    _c.label = 7;
                                case 7: return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#test-device-notification').addEventListener('click', function () {
                        var _a, _b;
                        var result = (_b = (_a = window.FXAlertTools) === null || _a === void 0 ? void 0 : _a.sendTestDeviceNotification) === null || _b === void 0 ? void 0 : _b.call(_a);
                        if (result === 'granted' || result === 'default') {
                            setStatus('#device-notification-status', 'Allow device notifications first, then try the test again.', true);
                        }
                        else if (result === 'denied') {
                            setStatus('#device-notification-status', notificationPermissionText(), true);
                        }
                        else if (result === 'unsupported') {
                            setStatus('#device-notification-status', 'This browser does not support notification banners from this page.', true);
                        }
                        else {
                            setStatus('#device-notification-status', 'Test notification sent.', false);
                        }
                    });
                    return [2 /*return*/];
            }
        });
    }); });
})();
