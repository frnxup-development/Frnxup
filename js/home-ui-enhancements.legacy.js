(function () {
    'use strict';
    var toggle = document.getElementById('post-tools-toggle');
    var panel = document.getElementById('post-tools-panel');
    if (toggle && panel) {
        var setExpanded_1 = function (expanded) {
            toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            panel.hidden = !expanded;
            toggle.classList.toggle('is-expanded', expanded);
        };
        toggle.addEventListener('click', function () {
            setExpanded_1(toggle.getAttribute('aria-expanded') !== 'true');
        });
        setExpanded_1(false);
    }
    var clock = document.getElementById('fx-footer-local-datetime');
    var year = document.getElementById('fx-footer-year');
    if (!clock)
        return;
    var locales = {
        en: 'en-NG', yo: 'yo-NG', ha: 'ha-NG', ig: 'ig-NG', pcm: 'en-NG',
        fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT', sw: 'sw-KE', ar: 'ar',
        de: 'de-DE', it: 'it-IT', nl: 'nl-NL', tr: 'tr-TR', hi: 'hi-IN',
        ur: 'ur-PK', ja: 'ja-JP', ru: 'ru-RU', ko: 'ko-KR', 'zh-CN': 'zh-CN'
    };
    var updateClock = function () {
        var now = new Date();
        var language = 'en';
        try {
            language = localStorage.getItem('frnxup_language') || 'en';
        }
        catch (_) { }
        var locale = locales[language] || 'en-NG';
        try {
            var date = new Intl.DateTimeFormat(locale, {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
            }).format(now);
            var time = new Intl.DateTimeFormat(locale, {
                hour: 'numeric', minute: '2-digit'
            }).format(now);
            clock.textContent = "".concat(date, " \u00B7 ").concat(time);
        }
        catch (_) {
            clock.textContent = now.toLocaleString();
        }
        clock.dateTime = now.toISOString();
        if (year)
            year.textContent = String(now.getFullYear());
    };
    updateClock();
    window.setInterval(updateClock, 30000);
    document.addEventListener('frnxup:languagechange', updateClock);
})();
