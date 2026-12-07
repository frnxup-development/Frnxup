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
(function () {
    'use strict';
    var STORAGE_KEY = 'eduAfrikaCompactPanelState.v2';
    var $ = function (selector, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(selector);
    };
    var $$ = function (selector, root) {
        if (root === void 0) { root = document; }
        return __spreadArray([], __read(root.querySelectorAll(selector)), false);
    };
    function readState() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
        }
        catch (_) {
            return {};
        }
    }
    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        }
        catch (_) { }
    }
    function slug(value) {
        return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'section';
    }
    function setPanelOpen(panel, open, persist) {
        if (persist === void 0) { persist = true; }
        var body = $('.edu-compact-panel-body', panel);
        var button = $('.edu-compact-toggle', panel);
        if (!body || !button)
            return;
        body.hidden = !open;
        panel.classList.toggle('is-compact-open', open);
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? '− Collapse' : '+ Expand';
        button.setAttribute('aria-label', "".concat(open ? 'Collapse' : 'Expand', " ").concat(panel.dataset.panelTitle || 'section'));
        if (persist) {
            var state = readState();
            state[panel.dataset.panelKey] = open;
            saveState(state);
        }
    }
    function preparePanel(panel, state) {
        var _a, _b;
        if (panel.dataset.compactReady === 'true')
            return;
        var heading = $(':scope > .panel-head', panel);
        if (!heading)
            return;
        var title = ((_b = (_a = $('h2', heading)) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) || 'EDU-AFRIKA section';
        var key = panel.id || "edu-panel-".concat(slug(title));
        panel.id = key;
        panel.dataset.panelKey = key;
        panel.dataset.panelTitle = title;
        var body = document.createElement('div');
        body.className = 'edu-compact-panel-body';
        __spreadArray([], __read(panel.children), false).forEach(function (child) {
            if (child !== heading)
                body.appendChild(child);
        });
        panel.appendChild(body);
        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'edu-compact-toggle';
        toggle.setAttribute('aria-controls', "".concat(key, "-body"));
        body.id = "".concat(key, "-body");
        toggle.addEventListener('click', function () { return setPanelOpen(panel, body.hidden); });
        heading.appendChild(toggle);
        panel.classList.add('edu-compact-panel');
        panel.dataset.compactReady = 'true';
        var defaultOpen = false;
        var open = Object.prototype.hasOwnProperty.call(state, key) ? !!state[key] : defaultOpen;
        setPanelOpen(panel, open, false);
    }
    function wrapInDetails(node, title, className) {
        var _a;
        if (!node || ((_a = node.parentElement) === null || _a === void 0 ? void 0 : _a.classList.contains('edu-compact-subsection')))
            return null;
        var details = document.createElement('details');
        details.className = "edu-compact-subsection ".concat(className || '').trim();
        var summary = document.createElement('summary');
        summary.textContent = title;
        node.parentNode.insertBefore(details, node);
        details.appendChild(summary);
        details.appendChild(node);
        return details;
    }
    function prepareAiSubsections() {
        var _a;
        var provider = $('.edu-ai-provider-config');
        if (provider)
            wrapInDetails(provider, '⚙ AI provider settings · keys, model, limits and connection test', 'edu-compact-provider-settings');
        var directoryHead = $('.edu-ai-directory-head');
        var directory = $('#edu-ai-provider-directory');
        if (directoryHead && directory && !((_a = directory.parentElement) === null || _a === void 0 ? void 0 : _a.classList.contains('edu-compact-subsection'))) {
            var details = document.createElement('details');
            details.className = 'edu-compact-subsection edu-compact-provider-directory';
            var summary = document.createElement('summary');
            summary.textContent = 'Browse the AI provider directory · 20 options';
            directoryHead.parentNode.insertBefore(details, directoryHead);
            details.appendChild(summary);
            details.appendChild(directoryHead);
            details.appendChild(directory);
        }
    }
    function insertToolbar() {
        var _a;
        var main = $('.admin-main');
        var header = $(':scope > header', main);
        if (!main || !header || $('#edu-compact-toolbar'))
            return;
        var toolbar = document.createElement('nav');
        toolbar.id = 'edu-compact-toolbar';
        toolbar.className = 'edu-compact-toolbar';
        toolbar.setAttribute('aria-label', 'EDU-AFRIKA quick navigation and view controls');
        toolbar.innerHTML = "\n      <div class=\"edu-compact-toolbar-label\"><b>SMART VIEW</b><span>Open only the workspace you need; sections stay compact between visits.</span></div>\n      <div class=\"edu-compact-toolbar-actions\">\n        <button type=\"button\" data-edu-panels=\"expand\">Expand all</button>\n        <button type=\"button\" data-edu-panels=\"collapse\">Collapse all</button>\n        <a href=\"#edu-ai-form\">\uFF0B Generate</a>\n        <a href=\"#edu-ai-review-queue\">\u2713 Review drafts</a>\n        <a href=\"#edu-question-table\">\u25A4 Question bank</a>\n        <a href=\"#edu-topic-form\">Syllabus topics</a>\n        <a href=\"#edu-coverage-table\">Coverage</a>\n      </div>";
        header.insertAdjacentElement('afterend', toolbar);
        var status = document.createElement('span');
        status.id = 'edu-ai-workflow-status';
        status.textContent = 'Choose Generate, Review, Bank or Topics to jump to a workspace';
        (_a = toolbar.querySelector('.edu-compact-toolbar-actions')) === null || _a === void 0 ? void 0 : _a.appendChild(status);
        toolbar.addEventListener('click', function (event) {
            var action = event.target.closest('[data-edu-panels]');
            if (action) {
                var open_1 = action.dataset.eduPanels === 'expand';
                var panels = $$('.edu-compact-panel', main);
                panels.forEach(function (panel) { return setPanelOpen(panel, open_1); });
                return;
            }
            var link = event.target.closest('a[href^="#"]');
            if (!link)
                return;
            var target = $(link.getAttribute('href'));
            var panel = target === null || target === void 0 ? void 0 : target.closest('.edu-compact-panel');
            if (panel)
                setPanelOpen(panel, true);
            if (target)
                setTimeout(function () { return target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
        });
    }
    function bindEditExpansion() {
        document.addEventListener('click', function (event) {
            var action = event.target.closest('[data-ai-review-action="edit"]');
            if (!action)
                return;
            var form = $('#edu-question-form');
            var panel = form === null || form === void 0 ? void 0 : form.closest('.edu-compact-panel');
            if (panel)
                setPanelOpen(panel, true);
        });
    }
    function init() {
        var main = $('.admin-main');
        if (!main)
            return;
        var state = readState();
        $$('.admin-main > section.admin-panel').forEach(function (panel) { return preparePanel(panel, state); });
        insertToolbar();
        prepareAiSubsections();
        bindEditExpansion();
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', init, { once: true });
    else
        init();
})();
