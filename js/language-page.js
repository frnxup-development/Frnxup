(() => {
  'use strict';
  const year = document.getElementById('fx-language-year');
  const status = document.getElementById('fx-language-status');
  if (year) year.textContent = String(new Date().getFullYear());

  const selectedName = () => {
    const select = document.getElementById('fx-language-select');
    return select?.selectedOptions?.[0]?.textContent || 'your selected language';
  };
  document.addEventListener('frnxup:languagechange', () => {
    if (status) status.textContent = `Your preferred language is now ${selectedName()}.`;
  });
})();
