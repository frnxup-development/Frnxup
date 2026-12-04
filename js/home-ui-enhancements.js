(() => {
  'use strict';

  const toggle = document.getElementById('post-tools-toggle');
  const panel = document.getElementById('post-tools-panel');
  if (toggle && panel) {
    const setExpanded = (expanded) => {
      toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      panel.hidden = !expanded;
      toggle.classList.toggle('is-expanded', expanded);
    };
    toggle.addEventListener('click', () => {
      setExpanded(toggle.getAttribute('aria-expanded') !== 'true');
    });
    setExpanded(false);
  }

  const clock = document.getElementById('fx-footer-local-datetime');
  const year = document.getElementById('fx-footer-year');
  if (!clock) return;

  const locales = {
    en: 'en-NG', yo: 'yo-NG', ha: 'ha-NG', ig: 'ig-NG', pcm: 'en-NG',
    fr: 'fr-FR', es: 'es-ES', pt: 'pt-PT', sw: 'sw-KE', ar: 'ar',
    de: 'de-DE', it: 'it-IT', nl: 'nl-NL', tr: 'tr-TR', hi: 'hi-IN',
    ur: 'ur-PK', ja: 'ja-JP', ru: 'ru-RU', ko: 'ko-KR', 'zh-CN': 'zh-CN'
  };

  const updateClock = () => {
    const now = new Date();
    let language = 'en';
    try { language = localStorage.getItem('frnxup_language') || 'en'; } catch (_) {}
    const locale = locales[language] || 'en-NG';
    try {
      const date = new Intl.DateTimeFormat(locale, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      }).format(now);
      const time = new Intl.DateTimeFormat(locale, {
        hour: 'numeric', minute: '2-digit'
      }).format(now);
      clock.textContent = `${date} · ${time}`;
    } catch (_) {
      clock.textContent = now.toLocaleString();
    }
    clock.dateTime = now.toISOString();
    if (year) year.textContent = String(now.getFullYear());
  };

  updateClock();
  window.setInterval(updateClock, 30000);
  document.addEventListener('frnxup:languagechange', updateClock);
})();
