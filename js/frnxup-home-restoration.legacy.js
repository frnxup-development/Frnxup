(function () {
  'use strict';
  var button = document.getElementById('open-post');
  var prompt = button && button.querySelector('[data-fx-composer-prompt]');
  if (!button || !prompt) return;

  var phrases = [
    "What's on your mind?",
    'Be part of Frnxup',
    'Make your thoughts known.'
  ];
  var index = 0;
  var reducedMotion = false;
  try {
    reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (_) {}

  window.setInterval(function () {
    if (document.hidden || !document.documentElement.contains(prompt) || button.disabled) return;
    index = (index + 1) % phrases.length;
    if (reducedMotion) {
      prompt.textContent = phrases[index];
      return;
    }
    prompt.classList.add('is-changing');
    window.setTimeout(function () {
      if (!document.documentElement.contains(prompt)) return;
      prompt.textContent = phrases[index];
      prompt.classList.remove('is-changing');
    }, 240);
  }, 3200);
})();
