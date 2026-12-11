/* Frnxup browser compatibility layer. Keep this file ES5-only and load it first. */
(function (window, document) {
    'use strict';
    var html = document.documentElement;
    var nav = window.navigator || {};
    var rootClass = html.className || '';
    function addClass(name) {
        if ((' ' + (html.className || '') + ' ').indexOf(' ' + name + ' ') === -1) {
            html.className = (html.className ? html.className + ' ' : '') + name;
        }
    }
    function supportsCss(property, value) {
        try {
            return !!(window.CSS && typeof window.CSS.supports === 'function' && window.CSS.supports(property, value));
        }
        catch (_) {
            return false;
        }
    }
    function hasFlexGap() {
        var parent, first, second, result = false;
        try {
            parent = document.createElement('div');
            first = document.createElement('div');
            second = document.createElement('div');
            parent.style.cssText = 'position:absolute;left:-9999px;top:-9999px;display:flex;flex-direction:column;row-gap:1px;visibility:hidden;';
            first.style.cssText = 'height:1px;width:1px;padding:0;margin:0;';
            second.style.cssText = 'height:1px;width:1px;padding:0;margin:0;';
            parent.appendChild(first);
            parent.appendChild(second);
            (document.body || html).appendChild(parent);
            result = parent.scrollHeight === 3;
            parent.parentNode.removeChild(parent);
        }
        catch (_) {
            result = false;
        }
        return result;
    }
    // Set feature classes before the page stylesheets and application scripts run.
    if (!hasFlexGap())
        addClass('fx-no-flex-gap');
    if (!supportsCss('aspect-ratio', '1 / 1'))
        addClass('fx-no-aspect-ratio');
    if (!supportsCss('color', 'color-mix(in srgb, red, blue)'))
        addClass('fx-no-color-mix');
    if (!supportsCss('height', '100dvh'))
        addClass('fx-no-dvh');
    if (!supportsCss('selector(:has(*))'))
        addClass('fx-no-has');
    if (!supportsCss('selector(:is(*))'))
        addClass('fx-no-is');
    if (!supportsCss('width', 'min(1px, 2px)'))
        addClass('fx-no-css-math');
    if (!supportsCss('selector(:focus-visible)'))
        addClass('fx-no-focus-visible');
    // Small ES built-in polyfills used by the shared Frnxup scripts.
    if (!Array.from) {
        Array.from = function (items, mapFunction, thisArg) {
            if (items == null)
                throw new TypeError('Array.from requires an array-like or iterable object.');
            var output = [], index = 0, iteratorMethod = typeof Symbol !== 'undefined' && Symbol.iterator && items[Symbol.iterator], iterator, step;
            if (iteratorMethod) {
                iterator = iteratorMethod.call(items);
                while (!(step = iterator.next()).done)
                    output.push(typeof mapFunction === 'function' ? mapFunction.call(thisArg, step.value, index++) : step.value);
            }
            else {
                var length = Math.min(Math.max(Number(items.length) || 0, 0), 9007199254740991);
                for (; index < length; index += 1)
                    output.push(typeof mapFunction === 'function' ? mapFunction.call(thisArg, items[index], index) : items[index]);
            }
            return output;
        };
    }
    if (!String.prototype.padStart) {
        String.prototype.padStart = function (targetLength, padString) {
            var value = String(this), target = Math.max(0, Number(targetLength) || 0), pad = padString === undefined ? ' ' : String(padString);
            while (value.length < target && pad)
                value = (pad + value).slice(-(target - value.length + value.length));
            return value.slice(-target) || (target === 0 ? '' : value);
        };
    }
    if (!String.prototype.padEnd) {
        String.prototype.padEnd = function (targetLength, padString) {
            var value = String(this), target = Math.max(0, Number(targetLength) || 0), pad = padString === undefined ? ' ' : String(padString);
            while (value.length < target && pad)
                value += pad;
            return value.slice(0, target);
        };
    }
    if (!Number.isInteger)
        Number.isInteger = function (value) { return typeof value === 'number' && isFinite(value) && Math.floor(value) === value; };
    if (!Number.parseInt)
        Number.parseInt = parseInt;
    if (!Array.prototype.includes) {
        Array.prototype.includes = function (search, fromIndex) {
            var length = this.length >>> 0, start = Number(fromIndex) || 0;
            if (start < 0)
                start = Math.max(length + start, 0);
            for (; start < length; start += 1)
                if (this[start] === search || (this[start] !== this[start] && search !== search))
                    return true;
            return false;
        };
    }
    if (!String.prototype.includes) {
        String.prototype.includes = function (search, start) { return this.indexOf(search, start || 0) !== -1; };
    }
    if (!String.prototype.startsWith) {
        String.prototype.startsWith = function (search, position) { return this.substr(position || 0, String(search).length) === String(search); };
    }
    if (!String.prototype.endsWith) {
        String.prototype.endsWith = function (search, length) {
            var value = String(this), end = length === undefined ? value.length : Math.min(Number(length), value.length);
            return value.substring(end - String(search).length, end) === String(search);
        };
    }
    if (!String.prototype.replaceAll) {
        String.prototype.replaceAll = function (search, replacement) {
            if (search instanceof RegExp) {
                if (!search.global)
                    throw new TypeError('replaceAll requires a global RegExp.');
                return String(this).replace(search, replacement);
            }
            return String(this).split(String(search)).join(replacement);
        };
    }
    if (!Array.prototype.find) {
        Array.prototype.find = function (callback, thisArg) {
            for (var i = 0; i < this.length; i += 1)
                if (callback.call(thisArg, this[i], i, this))
                    return this[i];
            return undefined;
        };
    }
    if (!Array.prototype.findIndex) {
        Array.prototype.findIndex = function (callback, thisArg) {
            for (var i = 0; i < this.length; i += 1)
                if (callback.call(thisArg, this[i], i, this))
                    return i;
            return -1;
        };
    }
    if (!Array.prototype.flat) {
        Array.prototype.flat = function (depth) {
            var maxDepth = depth === undefined ? 1 : Number(depth), output = [];
            (function flatten(items, level) {
                for (var i = 0; i < items.length; i += 1) {
                    if (Array.isArray(items[i]) && level < maxDepth)
                        flatten(items[i], level + 1);
                    else
                        output.push(items[i]);
                }
            })(this, 0);
            return output;
        };
    }
    if (!Array.prototype.flatMap) {
        Array.prototype.flatMap = function (callback, thisArg) {
            return this.map(function (item, index, list) { return callback.call(thisArg, item, index, list); }).flat(1);
        };
    }
    if (!Object.entries) {
        Object.entries = function (object) {
            var result = [];
            Object.keys(Object(object)).forEach(function (key) { result.push([key, object[key]]); });
            return result;
        };
    }
    if (!Object.values) {
        Object.values = function (object) { return Object.keys(Object(object)).map(function (key) { return object[key]; }); };
    }
    if (!Object.fromEntries) {
        Object.fromEntries = function (entries) {
            var result = {};
            for (var i = 0; i < entries.length; i += 1)
                result[entries[i][0]] = entries[i][1];
            return result;
        };
    }
    if (!Object.assign) {
        Object.assign = function (target) {
            if (target == null)
                throw new TypeError('Cannot convert undefined or null to object.');
            var output = Object(target);
            for (var i = 1; i < arguments.length; i += 1) {
                var source = arguments[i];
                if (source != null)
                    Object.keys(Object(source)).forEach(function (key) { output[key] = source[key]; });
            }
            return output;
        };
    }
    if (!Number.isFinite)
        Number.isFinite = function (value) { return typeof value === 'number' && isFinite(value); };
    if (!Number.isNaN)
        Number.isNaN = function (value) { return value !== value; };
    // URLSearchParams is absent in a few older Edge releases. Frnxup only
    // needs the common query-string methods, so provide a small ES5 fallback.
    if (!window.URLSearchParams) {
        function decodeParam(value) {
            try { return decodeURIComponent(String(value).replace(/\+/g, ' ')); }
            catch (_) { return String(value).replace(/\+/g, ' '); }
        }
        function encodeParam(value) {
            return encodeURIComponent(String(value)).replace(/%20/g, '+');
        }
        function URLSearchParamsFallback(init) {
            this._pairs = [];
            var source = init == null ? '' : String(init);
            source = source.replace(/^\?/, '');
            if (!source) return;
            var parts = source.split('&');
            for (var i = 0; i < parts.length; i += 1) {
                if (!parts[i]) continue;
                var equalAt = parts[i].indexOf('=');
                var key = equalAt < 0 ? parts[i] : parts[i].slice(0, equalAt);
                var value = equalAt < 0 ? '' : parts[i].slice(equalAt + 1);
                this._pairs.push([decodeParam(key), decodeParam(value)]);
            }
        }
        URLSearchParamsFallback.prototype.get = function (name) {
            name = String(name);
            for (var i = 0; i < this._pairs.length; i += 1) if (this._pairs[i][0] === name) return this._pairs[i][1];
            return null;
        };
        URLSearchParamsFallback.prototype.getAll = function (name) {
            name = String(name);
            var values = [];
            for (var i = 0; i < this._pairs.length; i += 1) if (this._pairs[i][0] === name) values.push(this._pairs[i][1]);
            return values;
        };
        URLSearchParamsFallback.prototype.has = function (name) {
            name = String(name);
            for (var i = 0; i < this._pairs.length; i += 1) if (this._pairs[i][0] === name) return true;
            return false;
        };
        URLSearchParamsFallback.prototype.append = function (name, value) {
            this._pairs.push([String(name), String(value)]);
        };
        URLSearchParamsFallback.prototype.set = function (name, value) {
            name = String(name);
            value = String(value);
            var first = -1, kept = [];
            for (var i = 0; i < this._pairs.length; i += 1) {
                if (this._pairs[i][0] === name) { if (first < 0) first = kept.length; }
                else kept.push(this._pairs[i]);
            }
            if (first < 0) first = kept.length;
            kept.splice(first, 0, [name, value]);
            this._pairs = kept;
        };
        URLSearchParamsFallback.prototype['delete'] = function (name) {
            name = String(name);
            this._pairs = this._pairs.filter(function (pair) { return pair[0] !== name; });
        };
        URLSearchParamsFallback.prototype.forEach = function (callback, thisArg) {
            for (var i = 0; i < this._pairs.length; i += 1) callback.call(thisArg, this._pairs[i][1], this._pairs[i][0], this);
        };
        URLSearchParamsFallback.prototype.toString = function () {
            var output = [];
            for (var i = 0; i < this._pairs.length; i += 1) output.push(encodeParam(this._pairs[i][0]) + '=' + encodeParam(this._pairs[i][1]));
            return output.join('&');
        };
        window.URLSearchParams = URLSearchParamsFallback;
    }
    // Promise.finally is used by a few login and content flows on modern builds.
    if (window.Promise && !window.Promise.prototype.finally) {
        window.Promise.prototype.finally = function (callback) {
            var Constructor = this.constructor || window.Promise;
            var handler = typeof callback === 'function' ? callback : function () { };
            return this.then(function (value) {
                return Constructor.resolve(handler()).then(function () { return value; });
            }, function (reason) {
                return Constructor.resolve(handler()).then(function () { throw reason; });
            });
        };
    }
    if (!window.requestAnimationFrame) {
        window.requestAnimationFrame = function (callback) { return window.setTimeout(function () { callback(new Date().getTime()); }, 16); };
    }
    if (!window.cancelAnimationFrame)
        window.cancelAnimationFrame = function (id) { window.clearTimeout(id); };
    if (!window.matchMedia) {
        window.matchMedia = function (query) {
            return { matches: false, media: query, onchange: null, addListener: function () { }, removeListener: function () { }, addEventListener: function () { }, removeEventListener: function () { }, dispatchEvent: function () { return false; } };
        };
    }
    // randomUUID was added much later than the browser APIs used by Supabase.
    function makeUuid() {
        var bytes = new Uint8Array(16), i, hex = '';
        var secureRandom = false;
        if (window.crypto && window.crypto.getRandomValues) {
            try {
                window.crypto.getRandomValues(bytes);
                secureRandom = true;
            }
            catch (_) {
                secureRandom = false;
            }
        }
        if (!secureRandom)
            for (i = 0; i < bytes.length; i += 1)
                bytes[i] = Math.floor(Math.random() * 256);
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        for (i = 0; i < bytes.length; i += 1) {
            if (i === 4 || i === 6 || i === 8 || i === 10)
                hex += '-';
            hex += ('0' + bytes[i].toString(16)).slice(-2);
        }
        return hex;
    }
    if (window.crypto && !window.crypto.randomUUID) {
        try {
            window.crypto.randomUUID = makeUuid;
        }
        catch (_) {
            try {
                Object.defineProperty(window.crypto, 'randomUUID', { configurable: true, value: makeUuid });
            }
            catch (ignore) { }
        }
    }
    // Clipboard API fallback for browsers without navigator.clipboard.writeText.
    if (!nav.clipboard || typeof nav.clipboard.writeText !== 'function') {
        var clipboardFallback = {
            writeText: function (text) {
                return new Promise(function (resolve, reject) {
                    var field = document.createElement('textarea'), copied = false;
                    field.value = String(text);
                    field.setAttribute('readonly', 'readonly');
                    field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
                    (document.body || html).appendChild(field);
                    field.select();
                    try {
                        copied = !!document.execCommand && document.execCommand('copy');
                    }
                    catch (_) {
                        copied = false;
                    }
                    field.parentNode.removeChild(field);
                    if (copied)
                        resolve();
                    else
                        reject(new Error('Clipboard access is not available in this browser.'));
                });
            }
        };
        try {
            Object.defineProperty(nav, 'clipboard', { configurable: true, value: clipboardFallback });
        }
        catch (_) {
            try {
                nav.clipboard = clipboardFallback;
            }
            catch (ignore) { }
        }
    }
    // Dialog fallback: preserves open/close behaviour even where <dialog> is basic.
    if (window.HTMLDialogElement && window.HTMLDialogElement.prototype) {
        var dialogProto = window.HTMLDialogElement.prototype;
        if (!dialogProto.showModal)
            dialogProto.showModal = function () { this.setAttribute('open', 'open'); this.setAttribute('aria-modal', 'true'); };
        if (!dialogProto.close)
            dialogProto.close = function () { this.removeAttribute('open'); this.removeAttribute('aria-modal'); };
    }
    // Lightweight observer fallbacks. They are intentionally conservative: the
    // native versions remain in use whenever the browser provides them.
    if (!window.ResizeObserver) {
        window.ResizeObserver = function (callback) {
            this.callback = callback;
            this.items = [];
            this._timer = null;
        };
        window.ResizeObserver.prototype.observe = function (element) {
            if (!element)
                return;
            this.items.push(element);
            var self = this;
            this._notify();
            if (!this._timer)
                this._timer = window.setInterval(function () { self._notify(); }, 700);
        };
        window.ResizeObserver.prototype._notify = function () {
            var self = this;
            if (!this.callback)
                return;
            var entries = this.items.map(function (element) {
                var rect = element.getBoundingClientRect ? element.getBoundingClientRect() : { width: element.offsetWidth, height: element.offsetHeight };
                return { target: element, contentRect: { width: rect.width, height: rect.height, top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom } };
            });
            if (entries.length)
                this.callback(entries, this);
        };
        window.ResizeObserver.prototype.unobserve = function (element) { this.items = this.items.filter(function (item) { return item !== element; }); };
        window.ResizeObserver.prototype.disconnect = function () { this.items = []; if (this._timer)
            window.clearInterval(this._timer); this._timer = null; };
    }
    if (!window.IntersectionObserver) {
        window.IntersectionObserver = function (callback, options) {
            this.callback = callback;
            this.options = options || {};
            this.items = [];
            this._boundCheck = this.check.bind(this);
            window.addEventListener('scroll', this._boundCheck, true);
            window.addEventListener('resize', this._boundCheck, false);
        };
        window.IntersectionObserver.prototype.observe = function (element) {
            if (element && this.items.indexOf(element) === -1)
                this.items.push(element);
            this.check();
        };
        window.IntersectionObserver.prototype.unobserve = function (element) { this.items = this.items.filter(function (item) { return item !== element; }); };
        window.IntersectionObserver.prototype.disconnect = function () { this.items = []; window.removeEventListener('scroll', this._boundCheck, true); window.removeEventListener('resize', this._boundCheck, false); };
        window.IntersectionObserver.prototype.check = function () {
            var self = this, height = window.innerHeight || document.documentElement.clientHeight || 0;
            var required = 0, threshold = this.options && this.options.threshold;
            if (typeof threshold === 'number')
                required = threshold;
            else if (threshold && threshold.length)
                required = Math.max.apply(Math, threshold);
            var entries = this.items.map(function (element) {
                var rect = element.getBoundingClientRect(), visible = Math.max(0, Math.min(rect.bottom, height) - Math.max(rect.top, 0));
                var ratio = rect.height > 0 ? visible / rect.height : 0;
                return { target: element, isIntersecting: ratio > 0 && ratio >= required, intersectionRatio: ratio, boundingClientRect: rect, targetRect: rect, time: new Date().getTime() };
            });
            if (entries.length)
                self.callback(entries, self);
        };
    }
    // State classes replace :has() selectors in the compiled CSS.
    function refreshStateClasses() {
        if (!document.body)
            return;
        var hasSheet = !!document.querySelector('.fx-comments-sheet');
        document.body.classList.toggle('fx-has-comments-sheet', hasSheet);
        var noImageNodes = document.querySelectorAll('.avatar, .fx-home-suggestion-profile, .fx-person-suggestion-profile');
        for (var i = 0; i < noImageNodes.length; i += 1) {
            noImageNodes[i].classList.toggle('fx-no-child-img', !noImageNodes[i].querySelector('img'));
        }
        refreshCheckedClasses();
    }
    function refreshCheckedClasses() {
        var selectors = '.cbt-answer-option, .edu-subject-option, .edu-answer-option, .eca-subject-option, .eca-answer';
        var options = document.querySelectorAll(selectors);
        for (var i = 0; i < options.length; i += 1) {
            options[i].classList.toggle('fx-input-checked', !!options[i].querySelector('input:checked'));
        }
    }
    if (document.addEventListener) {
        document.addEventListener('change', function (event) {
            if (event.target && event.target.tagName === 'INPUT')
                refreshCheckedClasses();
        }, true);
        if (document.readyState === 'loading')
            document.addEventListener('DOMContentLoaded', refreshStateClasses);
        else
            refreshStateClasses();
    }
    if (window.MutationObserver) {
        var stateObserver = new MutationObserver(function () {
            if (stateObserver._scheduled)
                return;
            stateObserver._scheduled = true;
            window.setTimeout(function () { stateObserver._scheduled = false; refreshStateClasses(); }, 50);
        });
        stateObserver.observe(html, { childList: true, subtree: true });
    }
    // Supabase v2 requires native fetch and WebSocket. Do not block the page;
    // clearly explain the limit if either essential browser API is missing.
    function showCompatibilityNotice() {
        if (document.getElementById('fx-browser-compat-notice') || !document.body)
            return;
        var notice = document.createElement('div');
        notice.id = 'fx-browser-compat-notice';
        notice.className = 'fx-browser-compat-notice';
        notice.setAttribute('role', 'status');
        notice.innerHTML = '<strong>Some Frnxup features may not work in this browser.</strong> Your browser is missing a required web feature used for secure sign-in. Please update Microsoft Edge, Chrome, Opera or another supported browser.';
        document.body.insertBefore(notice, document.body.firstChild);
    }
    if (!window.Promise || !window.fetch || !window.URL) {
        if (document.readyState === 'loading')
            document.addEventListener('DOMContentLoaded', showCompatibilityNotice);
        else
            showCompatibilityNotice();
    }
    else if (!window.WebSocket) {
        // Sign-in and ordinary data requests can still work without WebSocket;
        // only realtime delivery (for example live updates) is unavailable.
        window.FRNXUP_REALTIME_UNAVAILABLE = true;
    }
    // Expose a small diagnostic object for support investigations.
    window.FRNXUP_BROWSER_COMPAT = {
        legacyMode: !!(html.className && html.className.indexOf('fx-no-') >= 0),
        fetch: typeof window.fetch === 'function',
        webSocket: typeof window.WebSocket === 'function',
        flexGap: !(' ' + (html.className || '') + ' ').match(/ fx-no-flex-gap /),
        randomUUID: !!(window.crypto && typeof window.crypto.randomUUID === 'function'),
        uuid: makeUuid
    };
})(window, document);
