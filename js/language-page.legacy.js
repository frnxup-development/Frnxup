/* Small behaviours for the standalone Frnxup language settings page. */
(function () {
    'use strict';
    var year = document.getElementById('fx-language-year');
    var status = document.getElementById('fx-language-status');
    function updateYear() {
        if (year)
            year.textContent = String(new Date().getFullYear());
    }
    function updateLanguageStatus(event) {
        var _a;
        var languageName = (_a = event === null || event === void 0 ? void 0 : event.detail) === null || _a === void 0 ? void 0 : _a.languageName;
        if (!status || !languageName)
            return;
        status.textContent = "Language changed to ".concat(languageName, ". Your preference is saved on this device.");
    }
    function init() {
        updateYear();
        document.addEventListener('frnxup:languagechange', updateLanguageStatus);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    }
    else {
        init();
    }
})();
