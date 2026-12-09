/* Frnxup branded prompt system: async dialogs and non-blocking alerts. */
(function () {
    'use strict';
    if (window.FrnxupPrompts)
        return;
    var state = { queue: [], active: false };
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); };
    var css = "\n  .fxp-layer{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:18px;background:rgba(24,13,35,.58);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);opacity:0;animation:fxp-in .18s ease forwards}\n  .fxp-dialog{width:min(100%,520px);border:1px solid rgba(164,111,230,.42);border-radius:26px;overflow:hidden;background:var(--fxp-card,#fff);color:var(--fxp-text,#21152e);box-shadow:0 24px 80px rgba(38,15,65,.28);transform:translateY(12px) scale(.985);animation:fxp-pop .22s ease forwards;font:inherit}\n  .fxp-head{height:78px;display:flex;align-items:center;justify-content:center;position:relative;background:linear-gradient(115deg,#f4eaff,#e7d3ff 55%,#f8f1ff)}\n  .fxp-mark{width:54px;height:54px;border-radius:18px;background:linear-gradient(145deg,#c99af8,#7828c8);display:grid;place-items:center;color:white;font-size:30px;font-weight:900;box-shadow:0 7px 18px #8b45c744}\n  .fxp-close{position:absolute;right:14px;top:13px;border:0;border-radius:50%;width:38px;height:38px;background:#fff9;color:#6321a8;font-size:25px;cursor:pointer}\n  .fxp-body{padding:23px 26px 25px}.fxp-title{font-size:clamp(19px,4vw,24px);font-weight:800;margin:0 0 9px}.fxp-message{font-size:15.5px;line-height:1.55;color:var(--fxp-muted,#62576d);margin:0;white-space:pre-wrap;overflow-wrap:anywhere}\n  .fxp-input{display:block;width:100%;box-sizing:border-box;margin-top:16px;padding:13px 14px;border:1px solid #d8c4ec;border-radius:13px;background:var(--fxp-input,#fff);color:inherit;font:inherit;outline:none}.fxp-input:focus{border-color:#9a55dc;box-shadow:0 0 0 3px #a66ce52b}\n  .fxp-actions{display:flex;justify-content:flex-end;gap:11px;margin-top:23px}.fxp-btn{min-width:112px;padding:12px 18px;border-radius:999px;border:1px solid #cba8f3;background:#f7efff;color:#6422a8;font:inherit;font-weight:750;cursor:pointer}.fxp-btn.primary{border-color:transparent;background:linear-gradient(135deg,#a65be7,#7023c4);color:#fff;box-shadow:0 6px 16px #7829c633}.fxp-btn:focus-visible,.fxp-close:focus-visible{outline:3px solid #b88ae8;outline-offset:2px}\n  .fxp-toast-host{position:fixed;z-index:2147483001;top:calc(12px + env(safe-area-inset-top));right:14px;display:grid;gap:10px;width:min(390px,calc(100vw - 28px));pointer-events:none}.fxp-toast{pointer-events:auto;display:grid;grid-template-columns:38px 1fr 28px;align-items:center;gap:10px;padding:13px 14px;border:1px solid #dbc7f1;border-radius:17px;background:var(--fxp-card,#fff);color:var(--fxp-text,#21152e);box-shadow:0 12px 35px #2b16442b;animation:fxp-toast-in .22s ease}.fxp-toast-icon{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#f0e1ff;color:#7023c4;font-size:19px;font-weight:900}.fxp-toast.success .fxp-toast-icon{background:#e2f8e9;color:#168343}.fxp-toast.error .fxp-toast-icon{background:#ffe4eb;color:#c51e50}.fxp-toast.warning .fxp-toast-icon{background:#fff1d6;color:#a86500}.fxp-toast b{display:block;font-size:14px;margin-bottom:2px}.fxp-toast p{font-size:13px;line-height:1.35;margin:0;color:var(--fxp-muted,#62576d)}.fxp-toast button{border:0;background:transparent;color:inherit;font-size:20px;cursor:pointer}\n  @keyframes fxp-in{to{opacity:1}}@keyframes fxp-pop{to{transform:none}}@keyframes fxp-toast-in{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}\n  @media(prefers-color-scheme:dark){.fxp-dialog,.fxp-toast{--fxp-card:#211c28;--fxp-text:#f7f1fc;--fxp-muted:#c4b8cf;--fxp-input:#17121d;border-color:#51396a}.fxp-head{background:linear-gradient(115deg,#32233f,#49305e,#30233b)}.fxp-btn:not(.primary){background:#352740;color:#e7d5fa;border-color:#684c7f}}\n  @media(max-width:520px){.fxp-layer{padding:14px;align-items:center}.fxp-dialog{border-radius:22px}.fxp-body{padding:20px 19px 21px}.fxp-actions{gap:8px}.fxp-btn{min-width:0;flex:1;padding:12px 10px}}\n  @media(prefers-reduced-motion:reduce){.fxp-layer,.fxp-dialog,.fxp-toast{animation:none;opacity:1;transform:none}}\n  ";
    var style = document.createElement('style');
    style.id = 'frnxup-prompt-styles';
    style.textContent = css;
    document.head.appendChild(style);
    function ensureToastHost() { var host = document.querySelector('.fxp-toast-host'); if (!host) {
        host = document.createElement('div');
        host.className = 'fxp-toast-host';
        host.setAttribute('aria-live', 'polite');
        host.setAttribute('aria-atomic', 'false');
        document.body.appendChild(host);
    } return host; }
    function toast(message, type, title) {
        if (type === void 0) { type = 'info'; }
        var host = ensureToastHost();
        var names = { success: 'Success', error: 'Something went wrong', warning: 'Please note', info: 'Frnxup' };
        var symbols = { success: '✓', error: '!', warning: '!', info: 'i' };
        var node = document.createElement('div');
        node.className = "fxp-toast ".concat(type);
        node.innerHTML = "<span class=\"fxp-toast-icon\" aria-hidden=\"true\">".concat(symbols[type] || 'i', "</span><div><b>").concat(esc(title || names[type] || 'Frnxup'), "</b><p>").concat(esc(message), "</p></div><button type=\"button\" aria-label=\"Dismiss\">\u00D7</button>");
        var remove = function () { return node.remove(); };
        node.querySelector('button').addEventListener('click', remove);
        host.appendChild(node);
        window.setTimeout(remove, type === 'error' ? 6500 : 4200);
        return node;
    }
    function dialog(_a) {
        var _b = _a.title, title = _b === void 0 ? 'Frnxup' : _b, _c = _a.message, message = _c === void 0 ? '' : _c, _d = _a.kind, kind = _d === void 0 ? 'info' : _d, _e = _a.input, input = _e === void 0 ? false : _e, _f = _a.defaultValue, defaultValue = _f === void 0 ? '' : _f, _g = _a.placeholder, placeholder = _g === void 0 ? '' : _g, _h = _a.multiline, multiline = _h === void 0 ? false : _h, _j = _a.confirmText, confirmText = _j === void 0 ? 'Continue' : _j, _k = _a.cancelText, cancelText = _k === void 0 ? 'Cancel' : _k, _l = _a.showCancel, showCancel = _l === void 0 ? true : _l;
        return new Promise(function (resolve) { var _a; var layer = document.createElement('div'); layer.className = 'fxp-layer'; layer.innerHTML = "<section class=\"fxp-dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"fxp-title\"><header class=\"fxp-head\"><div class=\"fxp-mark\" aria-hidden=\"true\">F</div><button class=\"fxp-close\" type=\"button\" aria-label=\"Close\">\u00D7</button></header><div class=\"fxp-body\"><h2 class=\"fxp-title\" id=\"fxp-title\">".concat(esc(title), "</h2><p class=\"fxp-message\">").concat(esc(message), "</p>").concat(input ? (multiline ? "<textarea class=\"fxp-input\" rows=\"4\" placeholder=\"".concat(esc(placeholder), "\">").concat(esc(defaultValue), "</textarea>") : "<input class=\"fxp-input\" type=\"text\" value=\"".concat(esc(defaultValue), "\" placeholder=\"").concat(esc(placeholder), "\">")) : '', "<div class=\"fxp-actions\">").concat(showCancel ? "<button class=\"fxp-btn\" data-choice=\"cancel\">".concat(esc(cancelText), "</button>") : '', "<button class=\"fxp-btn primary\" data-choice=\"ok\">").concat(esc(confirmText), "</button></div></div></section>"); var finish = function (value) { layer.remove(); resolve(value); }; layer.addEventListener('click', function (e) { if (e.target === layer)
            finish(input ? null : false); }); layer.querySelector('.fxp-close').addEventListener('click', function () { return finish(input ? null : false); }); (_a = layer.querySelector('[data-choice="cancel"]')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () { return finish(input ? null : false); }); layer.querySelector('[data-choice="ok"]').addEventListener('click', function () { return finish(input ? layer.querySelector('.fxp-input').value : true); }); var key = function (e) { if (e.key === 'Escape') {
            e.preventDefault();
            finish(input ? null : false);
            document.removeEventListener('keydown', key);
        } if (e.key === 'Enter' && !multiline && input) {
            e.preventDefault();
            finish(layer.querySelector('.fxp-input').value);
            document.removeEventListener('keydown', key);
        } }; document.addEventListener('keydown', key); document.body.appendChild(layer); var focus = layer.querySelector('.fxp-input') || layer.querySelector('[data-choice="ok"]'); focus === null || focus === void 0 ? void 0 : focus.focus(); if (input && !multiline)
            focus === null || focus === void 0 ? void 0 : focus.select(); });
    }
    var api = { toast: toast, success: function (m) { return toast(m, 'success'); }, error: function (m) { return toast(m, 'error'); }, warning: function (m) { return toast(m, 'warning'); }, info: function (m) { return toast(m, 'info'); }, confirm: function (message, options) {
            if (options === void 0) { options = {}; }
            return dialog({ title: options.title || 'Are you sure?', message: message, kind: 'confirm', confirmText: options.confirmText || 'Confirm', cancelText: options.cancelText || 'Cancel' });
        }, prompt: function (message, defaultValue, options) {
            if (defaultValue === void 0) { defaultValue = ''; }
            if (options === void 0) { options = {}; }
            return dialog({ title: options.title || 'Your response', message: message, input: true, defaultValue: defaultValue, placeholder: options.placeholder || '', multiline: !!options.multiline, confirmText: options.confirmText || 'Save', cancelText: options.cancelText || 'Cancel' });
        }, alert: function (message, options) {
            if (options === void 0) { options = {}; }
            return dialog({ title: options.title || 'Frnxup', message: message, confirmText: options.confirmText || 'OK', showCancel: false }).then(function () { return true; });
        } };
    window.FrnxupPrompts = api;
    if (window.FX) {
        window.FX.toast = function (message, type) { return toast(message, type === 'error' ? 'error' : type === 'success' ? 'success' : 'info'); };
    }
    // Route non-blocking alert calls through the branded toast system. Confirm and
    // prompt are migrated to async calls at their source so user choice is never guessed.
    window.alert = function (message) { return toast(message, 'info'); };
    document.addEventListener('click', function (event) { var _a; var el = event.target.closest('[data-fx-prompt-dismiss]'); if (el)
        (_a = el.closest('.fxp-toast')) === null || _a === void 0 ? void 0 : _a.remove(); });
})();
