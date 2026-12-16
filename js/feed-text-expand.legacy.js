/* Shared four-line preview for long user-generated post text across Frnxup. */
(function () {
  'use strict';
  var selectors = [
    '.post-text:not(.fx-post-caption)',
    '.fx-room-message-body',
    '.fx-own-post-body',
    '.fx-page-post-text',
    '[data-fx-post-text]'
  ].join(',');

  function isLong(node) {
    var text = (node.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length > 180) return true;
    if (!node.clientWidth || !window.getComputedStyle) return false;
    var style = window.getComputedStyle(node);
    var lineHeight = parseFloat(style.lineHeight);
    if (!Number.isFinite(lineHeight)) lineHeight = (parseFloat(style.fontSize) || 14) * 1.45;
    return node.scrollHeight > lineHeight * 4 + 6;
  }

  function shouldSkip(node) {
    return !node || node.dataset.fxTextExpand === '1' || node.closest('.fx-post-caption') ||
      node.querySelector('button,input,textarea,select,video,audio,iframe,[contenteditable="true"]');
  }

  function enhance(node) {
    if (shouldSkip(node) || !isLong(node)) return;
    var copy = document.createElement('div');
    copy.className = 'fx-expand-copy';
    while (node.firstChild) copy.appendChild(node.firstChild);
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'fx-expand-toggle';
    toggle.textContent = 'See all';
    toggle.setAttribute('aria-expanded', 'false');
    node.appendChild(copy);
    node.appendChild(toggle);
    node.classList.add('fx-expandable-text', 'is-collapsed');
    node.dataset.fxTextExpand = '1';
  }

  function scan(root) {
    if (!root) return;
    if (root.nodeType === 1 && root.matches && root.matches(selectors)) enhance(root);
    if (root.querySelectorAll) root.querySelectorAll(selectors).forEach(enhance);
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.fx-expand-toggle');
    if (!button) return;
    var container = button.closest('.fx-expandable-text');
    if (!container) return;
    var expanded = container.classList.toggle('is-expanded');
    container.classList.toggle('is-collapsed', !expanded);
    button.textContent = expanded ? 'See less' : 'See all';
    button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  });

  function observe() {
    scan(document.body);
    if (!document.body || !window.MutationObserver) return;
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        record.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) scan(node);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', observe, { once: true });
  else observe();
})();
