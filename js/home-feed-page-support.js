(function () {
  'use strict';

  var boundRoots = [];
  var activeTasks = [];
  var timersStarted = false;

  function qsAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function getSlug(href) {
    try {
      var parsed = new URL(href, location.origin);
      return parsed.searchParams.get('slug') || '';
    } catch (_) {
      var match = String(href || '').match(/[?&]slug=([^&]+)/);
      if (!match) return '';
      try { return decodeURIComponent(match[1].replace(/\+/g, ' ')); } catch (__) { return match[1]; }
    }
  }

  function footerClock() {
    var dateNode = document.getElementById('fx-home-footer-date');
    var timeNode = document.getElementById('fx-home-footer-time');
    var yearNode = document.getElementById('fx-home-footer-year');
    if (!dateNode && !timeNode && !yearNode) return;
    function update() {
      var now = new Date();
      try {
        if (dateNode) dateNode.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }).format(now);
        if (timeNode) timeNode.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(now);
      } catch (_) {
        if (dateNode) dateNode.textContent = now.toDateString();
        if (timeNode) timeNode.textContent = now.toLocaleTimeString();
      }
      if (yearNode) yearNode.textContent = String(now.getFullYear());
    }
    update();
    if (!timersStarted) {
      timersStarted = true;
      window.setInterval(update, 60000);
    }
  }

  function setAuthorLinks(card, slug) {
    var dashboardUrl = '/Pages/dashboard.html?slug=' + encodeURIComponent(slug);
    var links = qsAll('a.avatar, .post-head-copy .fx-post-author-line b a, .fx-page-post-author-line .fx-page-author-link', card);
    links.forEach(function (link) {
      link.href = dashboardUrl;
      link.setAttribute('data-fx-page-dashboard-link', '');
      link.setAttribute('aria-label', 'Open this Frnxup Page dashboard');
    });
    var reelName = card.querySelector('.fx-feed-reel-creator > b');
    if (reelName && !reelName.querySelector('a')) {
      var authorLink = document.createElement('a');
      authorLink.className = 'fx-page-dashboard-author';
      authorLink.href = dashboardUrl;
      authorLink.setAttribute('data-fx-page-dashboard-link', '');
      authorLink.textContent = reelName.textContent || 'Frnxup Page';
      reelName.textContent = '';
      reelName.appendChild(authorLink);
    }
  }

  function replaceBadge(anchor, page, supporting, ownerId) {
    var card = anchor.closest('.post-card, [data-page-post]');
    if (card) setAuthorLinks(card, page.slug);
    if (ownerId && page.owner_user_id && ownerId === page.owner_user_id) {
      if (anchor.parentNode) anchor.parentNode.removeChild(anchor);
      return;
    }
    var button = document.createElement('button');
    button.type = 'button';
    button.className = anchor.className;
    button.setAttribute('data-fx-page-support-toggle', '');
    button.setAttribute('data-fx-support-page', page.id);
    button.setAttribute('data-fx-supporting', supporting ? '1' : '0');
    button.setAttribute('aria-pressed', supporting ? 'true' : 'false');
    button.textContent = supporting ? 'Supporting' : 'SUPPORT';
    button.title = supporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
    button.setAttribute('aria-label', button.title);
    if (anchor.parentNode) anchor.parentNode.replaceChild(button, anchor);
  }

  async function processRoot(root) {
    if (!root || !window.FX || !FX.client) return;
    var anchors = qsAll('a.fx-post-support-badge[href], a.fx-page-support-badge[href]', root);
    var entries = [];
    var slugs = [];
    anchors.forEach(function (anchor) {
      if (anchor.getAttribute('data-fx-support-pending') === '1' || anchor.getAttribute('data-fx-support-processed') === '1') return;
      var slug = getSlug(anchor.getAttribute('href'));
      var card = anchor.closest('.post-card, [data-page-post]');
      if (!slug || !card) {
        anchor.setAttribute('data-fx-support-processed', '1');
        return;
      }
      anchor.setAttribute('data-fx-support-pending', '1');
      var ownerId = card.getAttribute('data-owner') || '';
      entries.push({ anchor: anchor, card: card, slug: slug, ownerId: ownerId });
      if (slugs.indexOf(slug) < 0) slugs.push(slug);
    });
    if (!entries.length) return;

    var pagesResult;
    try {
      pagesResult = await FX.client.from('frnxup_pages')
        .select('id,slug,owner_user_id')
        .in('slug', slugs)
        .eq('status', 'active')
        .eq('visibility_mode', 'public');
    } catch (error) {
      entries.forEach(function (entry) {
        entry.anchor.removeAttribute('data-fx-support-pending');
        entry.anchor.setAttribute('data-fx-support-processed', '1');
      });
      return;
    }
    var pageRows = pagesResult && pagesResult.data ? pagesResult.data : [];
    var pageBySlug = new Map();
    pageRows.forEach(function (page) { pageBySlug.set(page.slug, page); });
    var pageIds = pageRows.map(function (page) { return page.id; }).filter(Boolean);
    var supportedIds = {};
    if (FX.user && pageIds.length) {
      try {
        var followResult = await FX.client.from('frnxup_page_followers')
          .select('page_id').eq('user_id', FX.user.id).in('page_id', pageIds);
        if (followResult && !followResult.error) {
          (followResult.data || []).forEach(function (row) { supportedIds[row.page_id] = true; });
        }
      } catch (_) { /* The first display stays on SUPPORT; a click will report any write failure. */ }
    }
    entries.forEach(function (entry) {
      var page = pageBySlug.get(entry.slug);
      if (page) replaceBadge(entry.anchor, page, !!supportedIds[page.id], entry.ownerId);
      else {
        entry.anchor.removeAttribute('data-fx-support-pending');
        entry.anchor.setAttribute('data-fx-support-processed', '1');
      }
    });
  }

  function attachRoot(root) {
    if (!root || boundRoots.indexOf(root) >= 0) return;
    boundRoots.push(root);
    if (window.MutationObserver) {
      var observer = new MutationObserver(function () { processRoot(root); });
      observer.observe(root, { childList: true, subtree: true });
    }
    processRoot(root);
  }

  function attach() {
    attachRoot(document.getElementById('feed-list'));
    attachRoot(document.getElementById('page-feed'));
    footerClock();
  }

  document.addEventListener('click', function (event) {
    var button = event.target && event.target.closest ? event.target.closest('button[data-fx-page-support-toggle]') : null;
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    if (button.getAttribute('data-fx-support-busy') === '1') return;
    if (!window.FX || !FX.client || !FX.user) {
      location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
      return;
    }
    var pageId = button.getAttribute('data-fx-support-page');
    if (!pageId) return;
    var wasSupporting = button.getAttribute('data-fx-supporting') === '1';
    var nextSupporting = !wasSupporting;
    button.setAttribute('data-fx-support-busy', '1');
    button.setAttribute('data-fx-supporting', nextSupporting ? '1' : '0');
    button.setAttribute('aria-pressed', nextSupporting ? 'true' : 'false');
    button.textContent = nextSupporting ? 'Supporting' : 'SUPPORT';
    button.title = nextSupporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
    button.setAttribute('aria-label', button.title);
    button.disabled = true;
    (async function () {
      try {
        var result;
        if (nextSupporting) {
          result = await FX.client.from('frnxup_page_followers').upsert(
            { page_id: pageId, user_id: FX.user.id },
            { onConflict: 'page_id,user_id', ignoreDuplicates: true }
          );
        } else {
          result = await FX.client.from('frnxup_page_followers').delete()
            .eq('page_id', pageId).eq('user_id', FX.user.id);
        }
        if (result && result.error) throw result.error;
      } catch (error) {
        button.setAttribute('data-fx-supporting', wasSupporting ? '1' : '0');
        button.setAttribute('aria-pressed', wasSupporting ? 'true' : 'false');
        button.textContent = wasSupporting ? 'Supporting' : 'SUPPORT';
        button.title = wasSupporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
        button.setAttribute('aria-label', button.title);
        if (window.FX && FX.toast) FX.toast(error && error.message ? error.message : 'Your support status could not be updated.');
      } finally {
        button.removeAttribute('data-fx-support-busy');
        button.disabled = false;
      }
    })();
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
