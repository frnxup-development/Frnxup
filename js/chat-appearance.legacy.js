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
(function () {
    'use strict';
    var $ = function (selector) { return document.querySelector(selector); };
    var conversationId = new URLSearchParams(location.search).get('id');
    var mediaBucket = 'frnxup-media';
    var MAX_IMAGE_BYTES = 8 * 1024 * 1024;
    var THEMES = [
        { id: 'lavender-bloom', name: 'Frnxup Signature', background: 'url("/Asset/frnxup-default-chat-wallpaper.jpg")' },
        { id: 'midnight-neon', name: 'Midnight Neon', background: 'radial-gradient(circle at 78% 18%,rgba(255,40,158,.52),transparent 31%),linear-gradient(145deg,#080d26 0%,#241047 54%,#40145d 100%)' },
        { id: 'ocean-glass', name: 'Ocean Glass', background: 'radial-gradient(circle at 20% 18%,rgba(255,255,255,.55),transparent 26%),linear-gradient(145deg,#dff8ff 0%,#91d9f5 48%,#c2eaff 100%)' },
        { id: 'sunset-glow', name: 'Sunset Glow', background: 'radial-gradient(circle at 80% 16%,rgba(255,239,170,.76),transparent 28%),linear-gradient(155deg,#ffd4ae 0%,#f68aa5 52%,#a958aa 100%)' },
        { id: 'emerald-garden', name: 'Emerald Garden', background: 'radial-gradient(circle at 22% 22%,rgba(179,255,205,.42),transparent 30%),linear-gradient(145deg,#dff6e7 0%,#8cc8a5 55%,#e8fff1 100%)' },
        { id: 'rose-petal', name: 'Rose Petal', background: 'radial-gradient(circle at 22% 24%,rgba(255,255,255,.68),transparent 27%),linear-gradient(145deg,#fff0f4 0%,#f6bfd0 52%,#ffe7ef 100%)' },
        { id: 'carbon-gold', name: 'Carbon Gold', background: 'repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 16px),linear-gradient(145deg,#16171c 0%,#34313a 58%,#6b512d 100%)' },
        { id: 'cosmic-blue', name: 'Cosmic Blue', background: 'radial-gradient(circle at 72% 22%,rgba(111,179,255,.62),transparent 24%),radial-gradient(circle at 22% 80%,rgba(109,80,211,.52),transparent 33%),linear-gradient(145deg,#071a42 0%,#163d83 54%,#171b56 100%)' },
        { id: 'soft-hearts', name: 'Soft Hearts', background: 'radial-gradient(circle at 20% 20%,rgba(255,255,255,.75),transparent 27%),linear-gradient(145deg,#fff1f8 0%,#f8c8e2 52%,#f5e3ff 100%)' },
        { id: 'forest-mist', name: 'Forest Mist', background: 'radial-gradient(circle at 80% 14%,rgba(222,244,212,.52),transparent 28%),linear-gradient(145deg,#dce8d3 0%,#93a88b 54%,#e4eddb 100%)' },
        { id: 'tropical-shore', name: 'Tropical Shore', background: 'radial-gradient(ellipse at 18% 24%,rgba(255,255,255,.7),transparent 27%),linear-gradient(165deg,#c9f3f2 0%,#8fd4d8 48%,#f5e6c8 100%)' },
        { id: 'city-lights', name: 'City Lights', background: 'radial-gradient(circle at 14% 24%,rgba(255,215,130,.46),transparent 4%),radial-gradient(circle at 76% 18%,rgba(255,202,113,.5),transparent 5%),linear-gradient(145deg,#101a37 0%,#35446c 56%,#1e2445 100%)' },
        { id: 'blue-wave', name: 'Blue Wave', background: 'radial-gradient(ellipse at 12% 100%,rgba(255,255,255,.55),transparent 35%),linear-gradient(145deg,#e7f5ff 0%,#8dbdf0 54%,#d5e9ff 100%)' },
        { id: 'ruby-rose', name: 'Ruby Rose', background: 'radial-gradient(circle at 82% 15%,rgba(255,190,190,.45),transparent 25%),linear-gradient(145deg,#4b0c26 0%,#9f244b 52%,#e46d7e 100%)' },
        { id: 'golden-hour', name: 'Golden Hour', background: 'radial-gradient(circle at 78% 20%,rgba(255,255,220,.75),transparent 30%),linear-gradient(145deg,#fff0c2 0%,#f2c36b 52%,#e28b43 100%)' }
    ];
    var COLORS = [
        { name: 'Frnxup purple', value: '#7027C8' }, { name: 'Blue', value: '#2475E8' },
        { name: 'Teal', value: '#0C9C9A' }, { name: 'Green', value: '#32A852' },
        { name: 'Amber', value: '#E59A16' }, { name: 'Coral', value: '#EF593D' },
        { name: 'Red', value: '#E7354D' }, { name: 'Pink', value: '#D92A91' },
        { name: 'Violet', value: '#9C55D7' }, { name: 'Cyan', value: '#22AFC8' },
        { name: 'Indigo', value: '#3456C7' }, { name: 'Gold', value: '#C58A18' },
        { name: 'Brown', value: '#92604A' }, { name: 'Slate', value: '#667085' }
    ];
    var FONT_STYLES = [
        { id: 'system', name: 'System Default', family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
        { id: 'roboto', name: 'Roboto', family: 'Roboto, "Arial", sans-serif' },
        { id: 'inter', name: 'Inter', family: 'Inter, system-ui, sans-serif' },
        { id: 'arial', name: 'Arial', family: 'Arial, Helvetica, sans-serif' },
        { id: 'segoe', name: 'Segoe UI', family: '"Segoe UI", Tahoma, sans-serif' },
        { id: 'verdana', name: 'Verdana', family: 'Verdana, Geneva, sans-serif' },
        { id: 'trebuchet', name: 'Trebuchet MS', family: '"Trebuchet MS", Arial, sans-serif' },
        { id: 'georgia', name: 'Georgia', family: 'Georgia, "Times New Roman", serif' },
        { id: 'times', name: 'Times New Roman', family: '"Times New Roman", Times, serif' },
        { id: 'courier', name: 'Courier New', family: '"Courier New", Courier, monospace' }
    ];
    var FONT_SIZES = [
        { id: 'very-small', name: 'Very small', value: 11 },
        { id: 'small', name: 'Small', value: 12 },
        { id: 'normal', name: 'Normal', value: 14 },
        { id: 'large', name: 'Large', value: 16 },
        { id: 'very-large', name: 'Very large', value: 18 },
        { id: 'extra-large', name: 'Extra large', value: 20 }
    ];
    function activeFont() { return FONT_STYLES.find(function (font) { return font.id === state.fontFamily; }) || FONT_STYLES[0]; }
    function activeFontSize() { return FONT_SIZES.find(function (size) { return size.id === state.fontSize; }) || FONT_SIZES[2]; }
    function localFontPreferenceKey() { var _a; return "frnxup:chat-font-preferences:v1:".concat(((_a = state.user) === null || _a === void 0 ? void 0 : _a.id) || 'guest', ":").concat(conversationId || 'none'); }
    function readLocalFontPreferences() {
        try {
            return JSON.parse(localStorage.getItem(localFontPreferenceKey()) || '{}');
        }
        catch (_) {
            return {};
        }
    }
    function writeLocalFontPreferences() {
        try {
            localStorage.setItem(localFontPreferenceKey(), JSON.stringify({ font_family: state.fontFamily, font_size: state.fontSize }));
        }
        catch (_) { }
    }
    var state = {
        user: null, themeId: 'lavender-bloom', color: '#7027C8', backgroundPath: null,
        fontFamily: 'system', fontSize: 'normal',
        backgroundUrl: '', photoFile: null, objectUrl: '', x: 50, y: 50, scale: 100, dim: 16,
        oldBackgroundPath: null, imageWidth: 0, imageHeight: 0, customMode: false, saving: false, loaded: false
    };
    function hexToRgb(hex) {
        var clean = String(hex || '').replace('#', '');
        return { r: parseInt(clean.slice(0, 2), 16), g: parseInt(clean.slice(2, 4), 16), b: parseInt(clean.slice(4, 6), 16) };
    }
    function shade(hex, amount) {
        var rgb = hexToRgb(hex);
        var factor = 1 - amount;
        return '#' + [rgb.r, rgb.g, rgb.b].map(function (value) { return Math.max(0, Math.min(255, Math.round(value * factor))).toString(16).padStart(2, '0'); }).join('');
    }
    function activeTheme() { return THEMES.find(function (theme) { return theme.id === state.themeId; }) || THEMES[0]; }
    function status(message, isError) {
        if (isError === void 0) { isError = false; }
        var host = $('#fx-chat-appearance-status');
        if (!host)
            return;
        host.textContent = message || '';
        host.classList.toggle('is-error', !!isError);
    }
    function renderThemeChoices() {
        var host = $('#fx-chat-theme-grid');
        if (!host)
            return;
        host.innerHTML = THEMES.map(function (theme, index) { return "\n      <button type=\"button\" class=\"fx-appearance-theme".concat(!state.customMode && state.themeId === theme.id ? ' is-selected' : '', "\" data-theme-id=\"").concat(theme.id, "\" role=\"option\" aria-selected=\"").concat(!state.customMode && state.themeId === theme.id, "\" aria-label=\"").concat(theme.name, "\">\n        <span class=\"fx-appearance-theme-art\" style=\"background:").concat(theme.background, "\"></span>\n        <span class=\"fx-appearance-theme-name\">").concat(theme.name, "</span><span class=\"fx-appearance-theme-number\">").concat(index + 1, "</span>\n        <span class=\"fx-appearance-selected-mark\" aria-hidden=\"true\">\u2713</span>\n      </button>"); }).join('');
    }
    function renderColorChoices() {
        var host = $('#fx-chat-color-grid');
        if (!host)
            return;
        host.innerHTML = COLORS.map(function (color) { return "\n      <button type=\"button\" class=\"fx-appearance-color".concat(state.color.toLowerCase() === color.value.toLowerCase() ? ' is-selected' : '', "\" data-color=\"").concat(color.value, "\" style=\"--swatch:").concat(color.value, "\" role=\"option\" aria-selected=\"").concat(state.color.toLowerCase() === color.value.toLowerCase(), "\" aria-label=\"").concat(color.name, "\" title=\"").concat(color.name, "\"><span aria-hidden=\"true\">\u2713</span></button>"); }).join('');
    }
    function setThemeControls() {
        var custom = !!(state.customMode || state.photoFile || state.backgroundPath);
        $('#fx-chat-photo-controls').hidden = !custom;
        $('#fx-chat-photo-x').value = String(state.x);
        $('#fx-chat-photo-y').value = String(state.y);
        $('#fx-chat-photo-scale').value = String(state.scale);
        $('#fx-chat-photo-dim').value = String(state.dim);
        $('#fx-chat-custom-photo').classList.toggle('is-selected', custom);
    }
    function rememberImageDimensions(url) {
        state.imageWidth = 0;
        state.imageHeight = 0;
        if (!url)
            return;
        var image = new Image();
        image.onload = function () {
            if (state.backgroundUrl !== url)
                return;
            state.imageWidth = image.naturalWidth || image.width;
            state.imageHeight = image.naturalHeight || image.height;
            applyPreview();
        };
        image.src = url;
    }
    function backgroundSizeFor(element, fallback) {
        if (!state.backgroundUrl || !state.imageWidth || !state.imageHeight || !element)
            return fallback;
        var width = Math.max(1, element.clientWidth);
        var height = Math.max(1, element.clientHeight);
        var cover = Math.max(width / state.imageWidth, height / state.imageHeight) * (state.scale / 100);
        return "".concat(Math.ceil(state.imageWidth * cover), "px ").concat(Math.ceil(state.imageHeight * cover), "px");
    }
    function wallpaperImage() {
        if (!state.backgroundUrl)
            return '';
        var safeUrl = JSON.stringify(state.backgroundUrl);
        var overlay = Math.max(0, Math.min(0.65, Number(state.dim) / 100));
        return "linear-gradient(rgba(20,12,34,".concat(overlay, "),rgba(20,12,34,").concat(overlay, ")),url(").concat(safeUrl, ")");
    }
    function applyPreview() {
        var card = $('#chat-card');
        var messages = $('#chat-messages');
        var preview = $('#fx-chat-appearance-preview');
        if (!card || !messages)
            return;
        var color = state.color || '#7027C8';
        var background = activeTheme().background;
        card.classList.add('fx-has-chat-appearance');
        card.style.setProperty('--fx-chat-accent', color);
        card.style.setProperty('--fx-chat-accent-dark', shade(color, 0.2));
        card.style.setProperty('--fx-chat-accent-soft', "".concat(color, "20"));
        card.style.setProperty('--fx-chat-outgoing-text', '#ffffff');
        card.style.setProperty('--fx-chat-font-family', activeFont().family);
        card.style.setProperty('--fx-chat-font-size', "".concat(activeFontSize().value, "px"));
        card.dataset.chatTheme = state.themeId;
        card.dataset.chatFontFamily = state.fontFamily;
        card.dataset.chatFontSize = state.fontSize;
        if (preview) {
            preview.style.fontFamily = activeFont().family;
            preview.style.fontSize = "".concat(activeFontSize().value, "px");
        }
        var fontFamilyControl = $('#fx-chat-font-family');
        var fontSizeControl = $('#fx-chat-font-size');
        if (fontFamilyControl)
            fontFamilyControl.value = state.fontFamily;
        if (fontSizeControl)
            fontSizeControl.value = state.fontSize;
        messages.style.backgroundImage = state.backgroundUrl ? wallpaperImage() : background;
        messages.style.backgroundColor = '#4B0AB8';
        messages.style.backgroundSize = backgroundSizeFor(messages, 'cover');
        messages.style.backgroundPosition = state.backgroundUrl ? "".concat(state.x, "% ").concat(state.y, "%") : 'center';
        messages.style.backgroundRepeat = 'no-repeat';
        if (preview) {
            preview.style.backgroundImage = state.backgroundUrl ? wallpaperImage() : background;
            preview.style.backgroundSize = backgroundSizeFor(preview, 'cover');
            preview.style.backgroundPosition = "".concat(state.x, "% ").concat(state.y, "%");
            preview.style.setProperty('--fx-preview-color', color);
            preview.style.setProperty('--fx-preview-color-dark', shade(color, 0.2));
        }
        document.querySelectorAll('#chat-messages .message-bubble.mine').forEach(function (bubble) {
            bubble.style.background = "linear-gradient(135deg,".concat(color, ",").concat(shade(color, 0.2), ")");
            bubble.style.color = '#fff';
        });
    }
    function resetBubbleInlineStyles() {
        document.querySelectorAll('#chat-messages .message-bubble.mine').forEach(function (bubble) {
            bubble.style.removeProperty('background');
            bubble.style.removeProperty('color');
        });
    }
    function loadCurrentPreferences() {
        return __awaiter(this, void 0, void 0, function () {
            var result, fontColumnsAvailable, data, error, localFonts, _a, signed, signedError;
            var _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        status('Loading your saved chat appearance…');
                        return [4 /*yield*/, FX.client.from('conversation_chat_preferences')
                                .select('theme_id,color_hex,background_path,background_position_x,background_position_y,background_scale,background_dim,font_family,font_size')
                                .eq('conversation_id', conversationId).eq('user_id', state.user.id).maybeSingle()];
                    case 1:
                        result = _f.sent();
                        fontColumnsAvailable = true;
                        if (!(result.error && /font_family|font_size|schema cache|column .* does not exist/i.test(result.error.message || ''))) return [3 /*break*/, 3];
                        fontColumnsAvailable = false;
                        return [4 /*yield*/, FX.client.from('conversation_chat_preferences')
                                .select('theme_id,color_hex,background_path,background_position_x,background_position_y,background_scale,background_dim')
                                .eq('conversation_id', conversationId).eq('user_id', state.user.id).maybeSingle()];
                    case 2:
                        result = _f.sent();
                        _f.label = 3;
                    case 3:
                        data = result.data, error = result.error;
                        if (error)
                            throw error;
                        localFonts = readLocalFontPreferences();
                        state.fontFamily = (fontColumnsAvailable && (data === null || data === void 0 ? void 0 : data.font_family)) || localFonts.font_family || 'system';
                        state.fontSize = (fontColumnsAvailable && (data === null || data === void 0 ? void 0 : data.font_size)) || localFonts.font_size || 'normal';
                        if (!FONT_STYLES.some(function (font) { return font.id === state.fontFamily; }))
                            state.fontFamily = 'system';
                        if (!FONT_SIZES.some(function (size) { return size.id === state.fontSize; }))
                            state.fontSize = 'normal';
                        state.themeId = (data === null || data === void 0 ? void 0 : data.theme_id) || 'lavender-bloom';
                        state.color = (data === null || data === void 0 ? void 0 : data.color_hex) || '#7027C8';
                        state.backgroundPath = (data === null || data === void 0 ? void 0 : data.background_path) || null;
                        state.oldBackgroundPath = state.backgroundPath;
                        state.customMode = !!state.backgroundPath;
                        state.x = Number((_b = data === null || data === void 0 ? void 0 : data.background_position_x) !== null && _b !== void 0 ? _b : 50);
                        state.y = Number((_c = data === null || data === void 0 ? void 0 : data.background_position_y) !== null && _c !== void 0 ? _c : 50);
                        state.scale = Number((_d = data === null || data === void 0 ? void 0 : data.background_scale) !== null && _d !== void 0 ? _d : 100);
                        state.dim = Number((_e = data === null || data === void 0 ? void 0 : data.background_dim) !== null && _e !== void 0 ? _e : 16);
                        state.photoFile = null;
                        state.backgroundUrl = '';
                        if (!state.backgroundPath) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.storage.from(mediaBucket).createSignedUrl(state.backgroundPath, 3600)];
                    case 4:
                        _a = _f.sent(), signed = _a.data, signedError = _a.error;
                        if (signedError)
                            throw signedError;
                        state.backgroundUrl = signed.signedUrl;
                        rememberImageDimensions(state.backgroundUrl);
                        return [3 /*break*/, 6];
                    case 5:
                        state.imageWidth = 0;
                        state.imageHeight = 0;
                        _f.label = 6;
                    case 6:
                        state.loaded = true;
                        renderThemeChoices();
                        renderColorChoices();
                        setThemeControls();
                        applyPreview();
                        status('Your changes are ready to preview.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function openPanel() {
        var _a;
        var panel = $('#fx-chat-appearance-panel');
        if (!panel)
            return;
        panel.hidden = false;
        document.body.classList.add('fx-chat-appearance-open');
        var menu = $('#chat-settings-menu');
        if (menu)
            menu.hidden = true;
        var menuTrigger = $('#chat-settings-trigger');
        if (menuTrigger)
            menuTrigger.setAttribute('aria-expanded', 'false');
        if (!state.loaded) {
            loadCurrentPreferences().catch(function (error) {
                var _a;
                status(error.message || 'Could not load your chat appearance settings.', true);
                if ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.toast)
                    FX.toast(error.message || 'Could not load chat appearance settings.');
            });
        }
        (_a = $('#fx-chat-appearance-close')) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function closePanel() {
        var _a;
        var panel = $('#fx-chat-appearance-panel');
        if (panel)
            panel.hidden = true;
        document.body.classList.remove('fx-chat-appearance-open');
        if (state.objectUrl)
            URL.revokeObjectURL(state.objectUrl);
        state.objectUrl = '';
        state.photoFile = null;
        if (state.loaded) {
            loadCurrentPreferences().catch(function () { resetBubbleInlineStyles(); });
        }
        (_a = $('#chat-settings-trigger')) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function resetDraft() {
        if (state.objectUrl)
            URL.revokeObjectURL(state.objectUrl);
        state.objectUrl = '';
        state.photoFile = null;
        state.backgroundUrl = '';
        state.backgroundPath = null;
        state.imageWidth = 0;
        state.imageHeight = 0;
        state.customMode = false;
        state.themeId = 'lavender-bloom';
        state.color = '#7027C8';
        state.fontFamily = 'system';
        state.fontSize = 'normal';
        state.x = 50;
        state.y = 50;
        state.scale = 100;
        state.dim = 16;
        renderThemeChoices();
        renderColorChoices();
        setThemeControls();
        applyPreview();
        status('Default appearance selected. Save changes to apply it.');
    }
    function compressImage(file) {
        return __awaiter(this, void 0, void 0, function () {
            var bitmap, _1, maxSide, ratio, canvas_1, context, blob, outputType, extension;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        bitmap = null;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, , 9, 10]);
                        if (!('createImageBitmap' in window)) return [3 /*break*/, 5];
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, createImageBitmap(file)];
                    case 3:
                        bitmap = _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _1 = _a.sent();
                        bitmap = null;
                        return [3 /*break*/, 5];
                    case 5:
                        if (!!bitmap) return [3 /*break*/, 7];
                        return [4 /*yield*/, new Promise(function (resolve, reject) {
                                var image = new Image();
                                var tempUrl = URL.createObjectURL(file);
                                image.onload = function () { URL.revokeObjectURL(tempUrl); resolve(image); };
                                image.onerror = function () { URL.revokeObjectURL(tempUrl); reject(new Error('This image could not be opened.')); };
                                image.src = tempUrl;
                            })];
                    case 6:
                        bitmap = _a.sent();
                        _a.label = 7;
                    case 7:
                        maxSide = 1800;
                        ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
                        canvas_1 = document.createElement('canvas');
                        canvas_1.width = Math.max(1, Math.round(bitmap.width * ratio));
                        canvas_1.height = Math.max(1, Math.round(bitmap.height * ratio));
                        context = canvas_1.getContext('2d');
                        if (!context)
                            throw new Error('Image editing is not supported in this browser.');
                        context.drawImage(bitmap, 0, 0, canvas_1.width, canvas_1.height);
                        return [4 /*yield*/, new Promise(function (resolve) { return canvas_1.toBlob(resolve, 'image/webp', 0.84); })];
                    case 8:
                        blob = _a.sent();
                        if (!blob)
                            throw new Error('The selected image could not be prepared.');
                        outputType = blob.type && /^image\//i.test(blob.type) ? blob.type : 'image/jpeg';
                        extension = outputType === 'image/jpeg' ? 'jpg' : outputType.split('/')[1] || 'jpg';
                        return [2 /*return*/, new File([blob], "chat-background-".concat(Date.now(), ".").concat(extension), { type: outputType })];
                    case 9:
                        if (bitmap && typeof bitmap.close === 'function')
                            bitmap.close();
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                }
            });
        });
    }
    function savePreferences() {
        return __awaiter(this, void 0, void 0, function () {
            var saveButton, uploadedPath, prepared, extension, path, uploadError, payload, saveResult, fontSavedToDatabase, oldPath, _2, _a, signed, signedError, error_1, _3;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (state.saving)
                            return [2 /*return*/];
                        state.saving = true;
                        saveButton = $('#fx-chat-appearance-save');
                        saveButton.disabled = true;
                        saveButton.textContent = 'Saving…';
                        uploadedPath = null;
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 15, 20, 21]);
                        if (!state.user || !conversationId)
                            throw new Error('Open a conversation while signed in to save its appearance.');
                        if (!state.photoFile) return [3 /*break*/, 4];
                        status('Preparing your gallery photo…');
                        return [4 /*yield*/, compressImage(state.photoFile)];
                    case 2:
                        prepared = _e.sent();
                        extension = prepared.type === 'image/jpeg' ? 'jpg' : prepared.type.split('/')[1] || 'jpg';
                        path = "".concat(state.user.id, "/chat-backgrounds/").concat(conversationId, "/").concat(Date.now(), "-").concat(Math.random().toString(36).slice(2, 8), ".").concat(extension);
                        return [4 /*yield*/, FX.client.storage.from(mediaBucket).upload(path, prepared, { contentType: prepared.type, cacheControl: '3600', upsert: false })];
                    case 3:
                        uploadError = (_e.sent()).error;
                        if (uploadError)
                            throw uploadError;
                        uploadedPath = path;
                        state.backgroundPath = path;
                        _e.label = 4;
                    case 4:
                        payload = {
                            conversation_id: conversationId, user_id: state.user.id, theme_id: state.themeId,
                            color_hex: state.color, background_path: state.backgroundPath,
                            background_position_x: state.x, background_position_y: state.y,
                            background_scale: state.scale, background_dim: state.dim,
                            font_family: state.fontFamily, font_size: state.fontSize,
                            updated_at: new Date().toISOString()
                        };
                        return [4 /*yield*/, FX.client.from('conversation_chat_preferences').upsert(payload, { onConflict: 'conversation_id,user_id' })];
                    case 5:
                        saveResult = _e.sent();
                        fontSavedToDatabase = true;
                        if (!(saveResult.error && /font_family|font_size|schema cache|column .* does not exist/i.test(saveResult.error.message || ''))) return [3 /*break*/, 7];
                        fontSavedToDatabase = false;
                        delete payload.font_family;
                        delete payload.font_size;
                        return [4 /*yield*/, FX.client.from('conversation_chat_preferences').upsert(payload, { onConflict: 'conversation_id,user_id' })];
                    case 6:
                        saveResult = _e.sent();
                        _e.label = 7;
                    case 7:
                        if (saveResult.error)
                            throw saveResult.error;
                        writeLocalFontPreferences();
                        oldPath = state.oldBackgroundPath;
                        if (!(oldPath && oldPath !== state.backgroundPath)) return [3 /*break*/, 11];
                        _e.label = 8;
                    case 8:
                        _e.trys.push([8, 10, , 11]);
                        return [4 /*yield*/, FX.client.storage.from(mediaBucket).remove([oldPath])];
                    case 9:
                        _e.sent();
                        return [3 /*break*/, 11];
                    case 10:
                        _2 = _e.sent();
                        return [3 /*break*/, 11];
                    case 11:
                        state.oldBackgroundPath = state.backgroundPath;
                        state.photoFile = null;
                        if (state.objectUrl)
                            URL.revokeObjectURL(state.objectUrl);
                        state.objectUrl = '';
                        state.customMode = !!state.backgroundPath;
                        if (!state.backgroundPath) return [3 /*break*/, 13];
                        return [4 /*yield*/, FX.client.storage.from(mediaBucket).createSignedUrl(state.backgroundPath, 3600)];
                    case 12:
                        _a = _e.sent(), signed = _a.data, signedError = _a.error;
                        if (!signedError && (signed === null || signed === void 0 ? void 0 : signed.signedUrl)) {
                            state.backgroundUrl = signed.signedUrl;
                            rememberImageDimensions(state.backgroundUrl);
                        }
                        else {
                            state.backgroundUrl = '';
                            status('Your theme was saved. Your gallery background will load again when you reopen the chat.');
                        }
                        return [3 /*break*/, 14];
                    case 13:
                        state.backgroundUrl = '';
                        state.imageWidth = 0;
                        state.imageHeight = 0;
                        _e.label = 14;
                    case 14:
                        applyPreview();
                        if (!((_b = $('#fx-chat-appearance-status')) === null || _b === void 0 ? void 0 : _b.textContent.includes('will load again'))) {
                            status(fontSavedToDatabase ? 'Chat appearance and font settings saved for this conversation.' : 'Chat appearance saved. Font settings are saved on this device until the chat-font migration is applied.');
                        }
                        if ((_c = window.FX) === null || _c === void 0 ? void 0 : _c.toast)
                            FX.toast(fontSavedToDatabase ? 'Chat appearance saved.' : 'Chat appearance saved. Font settings are saved on this device.');
                        setTimeout(closePanel, 650);
                        return [3 /*break*/, 21];
                    case 15:
                        error_1 = _e.sent();
                        if (!uploadedPath) return [3 /*break*/, 19];
                        _e.label = 16;
                    case 16:
                        _e.trys.push([16, 18, , 19]);
                        return [4 /*yield*/, FX.client.storage.from(mediaBucket).remove([uploadedPath])];
                    case 17:
                        _e.sent();
                        return [3 /*break*/, 19];
                    case 18:
                        _3 = _e.sent();
                        return [3 /*break*/, 19];
                    case 19:
                        if (uploadedPath)
                            state.backgroundPath = state.oldBackgroundPath;
                        status(error_1.message || 'Could not save chat appearance.', true);
                        if ((_d = window.FX) === null || _d === void 0 ? void 0 : _d.toast)
                            FX.toast(error_1.message || 'Could not save chat appearance.');
                        return [3 /*break*/, 21];
                    case 20:
                        state.saving = false;
                        saveButton.disabled = false;
                        saveButton.textContent = 'Save changes';
                        return [7 /*endfinally*/];
                    case 21: return [2 /*return*/];
                }
            });
        });
    }
    function bind() {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        document.addEventListener('click', function (event) {
            if (event.target.closest('[data-chat-appearance-open]')) {
                event.preventDefault();
                openPanel();
            }
        });
        (_a = $('#fx-chat-appearance-close')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', closePanel);
        (_b = $('#fx-chat-appearance-panel')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function (event) {
            if (event.target === $('#fx-chat-appearance-panel'))
                closePanel();
        });
        (_c = $('#fx-chat-theme-grid')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function (event) {
            var button = event.target.closest('[data-theme-id]');
            if (!button)
                return;
            if (state.objectUrl)
                URL.revokeObjectURL(state.objectUrl);
            state.objectUrl = '';
            state.photoFile = null;
            state.backgroundUrl = '';
            state.backgroundPath = null;
            state.imageWidth = 0;
            state.imageHeight = 0;
            state.customMode = false;
            state.themeId = button.dataset.themeId;
            state.imageWidth = 0;
            state.imageHeight = 0;
            renderThemeChoices();
            setThemeControls();
            applyPreview();
            status("".concat(activeTheme().name, " selected. Save to apply it."));
        });
        (_d = $('#fx-chat-color-grid')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function (event) {
            var button = event.target.closest('[data-color]');
            if (!button)
                return;
            state.color = button.dataset.color;
            renderColorChoices();
            applyPreview();
            status('Chat color updated in the preview.');
        });
        (_e = $('#fx-chat-font-family')) === null || _e === void 0 ? void 0 : _e.addEventListener('change', function (event) {
            state.fontFamily = FONT_STYLES.some(function (font) { return font.id === event.target.value; }) ? event.target.value : 'system';
            applyPreview();
            status("".concat(FONT_STYLES.find(function (font) { return font.id === state.fontFamily; }).name, " selected. Save to apply it."));
        });
        (_f = $('#fx-chat-font-size')) === null || _f === void 0 ? void 0 : _f.addEventListener('change', function (event) {
            state.fontSize = FONT_SIZES.some(function (size) { return size.id === event.target.value; }) ? event.target.value : 'normal';
            applyPreview();
            status("".concat(FONT_SIZES.find(function (size) { return size.id === state.fontSize; }).name, " text selected. Save to apply it."));
        });
        (_g = $('#fx-chat-custom-photo')) === null || _g === void 0 ? void 0 : _g.addEventListener('click', function () { var _a; return (_a = $('#fx-chat-background-file')) === null || _a === void 0 ? void 0 : _a.click(); });
        (_h = $('#fx-chat-background-file')) === null || _h === void 0 ? void 0 : _h.addEventListener('change', function (event) {
            var _a;
            var file = (_a = event.target.files) === null || _a === void 0 ? void 0 : _a[0];
            event.target.value = '';
            if (!file)
                return;
            if (!/^image\/(jpeg|png|webp|gif|heic|heif)$/i.test(file.type))
                return status('Choose a JPG, PNG, WebP, GIF or supported HEIC image.', true);
            if (file.size > MAX_IMAGE_BYTES)
                return status('Choose an image smaller than 8 MB.', true);
            if (state.objectUrl)
                URL.revokeObjectURL(state.objectUrl);
            state.objectUrl = URL.createObjectURL(file);
            state.photoFile = file;
            state.backgroundUrl = state.objectUrl;
            state.backgroundPath = null;
            state.themeId = 'lavender-bloom';
            state.customMode = true;
            rememberImageDimensions(state.backgroundUrl);
            renderThemeChoices();
            setThemeControls();
            applyPreview();
            status('Gallery photo selected. Adjust its position, zoom and dimming, then save.');
        });
        [['fx-chat-photo-x', 'x'], ['fx-chat-photo-y', 'y'], ['fx-chat-photo-scale', 'scale'], ['fx-chat-photo-dim', 'dim']].forEach(function (_a) {
            var _b;
            var _c = __read(_a, 2), id = _c[0], key = _c[1];
            (_b = $("#".concat(id))) === null || _b === void 0 ? void 0 : _b.addEventListener('input', function (event) { state[key] = Number(event.target.value); applyPreview(); });
        });
        (_j = $('#fx-chat-appearance-reset')) === null || _j === void 0 ? void 0 : _j.addEventListener('click', resetDraft);
        (_k = $('#fx-chat-appearance-save')) === null || _k === void 0 ? void 0 : _k.addEventListener('click', savePreferences);
        window.addEventListener('resize', function () { applyPreview(); });
        document.addEventListener('keydown', function (event) {
            var _a;
            if (event.key === 'Escape' && !((_a = $('#fx-chat-appearance-panel')) === null || _a === void 0 ? void 0 : _a.hidden))
                closePanel();
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var _a, error_2;
        var _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    if (!$('#fx-chat-appearance-panel') || !conversationId || !((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                        return [2 /*return*/];
                    _d.label = 1;
                case 1:
                    _d.trys.push([1, 4, , 5]);
                    _a = state;
                    return [4 /*yield*/, FX.loadUser()];
                case 2:
                    _a.user = _d.sent();
                    if (!state.user)
                        return [2 /*return*/];
                    bind();
                    // Load at page entry too, so previously saved personalization is visible immediately.
                    return [4 /*yield*/, loadCurrentPreferences()];
                case 3:
                    // Load at page entry too, so previously saved personalization is visible immediately.
                    _d.sent();
                    return [3 /*break*/, 5];
                case 4:
                    error_2 = _d.sent();
                    if ((_c = window.FX) === null || _c === void 0 ? void 0 : _c.toast)
                        FX.toast(error_2.message || 'Chat appearance settings could not be initialized.');
                    return [3 /*break*/, 5];
                case 5: return [2 /*return*/];
            }
        });
    }); });
})();
