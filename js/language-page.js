/* Small behaviours for the standalone Frnxup language settings page. */
(() => {
  'use strict';

  const year = document.getElementById('fx-language-year');
  const status = document.getElementById('fx-language-status');

  function updateYear() {
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function updateLanguageStatus(event) {
    const languageName = event?.detail?.languageName;
    if (!status || !languageName) return;
    status.textContent = `Language changed to ${languageName}. Your preference is saved on this device.`;
  }

  function init() {
    updateYear();
    document.addEventListener('frnxup:languagechange', updateLanguageStatus);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
