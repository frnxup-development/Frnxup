(function () {
    var KEY = 'frnxup-theme';
    var root = document.documentElement;
    var read = function () {
        try {
            return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light';
        }
        catch (_) {
            return 'light';
        }
    };
    var apply = function (value) {
        var theme = value === 'dark' ? 'dark' : 'light';
        root.classList.toggle('dark', theme === 'dark');
        root.dataset.theme = theme;
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta)
            meta.content = theme === 'dark' ? '#110916' : '#F9F6FB';
        return theme;
    };
    apply(read());
    var syncThemeColor = function () { return apply(read()); };
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', syncThemeColor, { once: true });
    else
        syncThemeColor();
    window.FRNXUP_THEME = {
        get: read,
        apply: apply,
        toggle: function () {
            var next = root.classList.contains('dark') ? 'light' : 'dark';
            try {
                localStorage.setItem(KEY, next);
            }
            catch (_) { }
            apply(next);
            return next;
        }
    };
    document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-theme-toggle]');
        if (!button)
            return;
        event.preventDefault();
        var next = window.FRNXUP_THEME.toggle();
        button.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
        button.setAttribute('aria-label', next === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance');
    });
})();
