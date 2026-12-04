(() => {
  'use strict';
  const year = document.getElementById('fx-language-year');
  const status = document.getElementById('fx-language-status');
  if (year) year.textContent = String(new Date().getFullYear());

  const updateStatus = () => {
    const select = document.getElementById('fx-language-select');
    const languageName = select?.selectedOptions?.[0]?.textContent || 'your selected language';
    // Keep the source message in English so the shared page translator can
    // translate it normally instead of translating an already translated phrase.
    if (status) status.textContent = `Your preferred language is now ${languageName}.`;
  };
  document.addEventListener('frnxup:languagechange', updateStatus);
})();
