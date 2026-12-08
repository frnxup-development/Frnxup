(function () {
  'use strict';

  var observedRoots = [];
  var footerClockStarted = false;

  function list(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function pageDashboardUrl(page) {
    return '/Pages/dashboard.html?slug=' + encodeURIComponent(page.slug);
  }

  function pagePublicUrl(page) {
    return '/Pages/view.html?slug=' + encodeURIComponent(page.slug);
  }

  function authorLine(card) {
    return card.querySelector('.fx-post-author-line, .fx-page-post-author-line');
  }

  function setAuthorLinks(card, page) {
    var url = pageDashboardUrl(page);
    var links = list('a.avatar, .post-head-copy .fx-post-author-line b a, .fx-page-post-author-line .fx-page-author-link', card);
    links.forEach(function (link) {
      if (link.classList.contains('fx-post-support-badge') || link.classList.contains('fx-page-support-badge')) return;
      link.href = url;
      link.setAttribute('data-fx-page-dashboard-link', '');
      link.setAttribute('aria-label', 'Open this Frnxup Page dashboard');
      link.title = 'Open Frnxup Page dashboard';
    });

    var reelName = card.querySelector('.fx-feed-reel-creator > b');
    if (reelName && !reelName.querySelector('a')) {
      var authorLink = document.createElement('a');
      authorLink.className = 'fx-page-dashboard-author';
      authorLink.href = url;
      authorLink.setAttribute('data-fx-page-dashboard-link', '');
      authorLink.textContent = reelName.textContent || 'Frnxup Page';
      reelName.textContent = '';
      reelName.appendChild(authorLink);
    } else if (reelName) {
      var reelLink = reelName.querySelector('a');
      if (reelLink) {
        reelLink.href = url;
        reelLink.setAttribute('data-fx-page-dashboard-link', '');
        reelLink.title = 'Open Frnxup Page dashboard';
      }
    }
  }

  function findBadge(card) {
    return card.querySelector('a.fx-post-support-badge, a.fx-page-support-badge, button[data-fx-page-support-toggle]');
  }

  function createBadge(card, page) {
    var badge = findBadge(card);
    if (badge) return badge;

    var line = authorLine(card);
    var isPagePost = card.hasAttribute('data-page-post');
    var className = isPagePost ? 'fx-page-support-badge' : 'fx-post-support-badge';

    badge = document.createElement('a');
    badge.className = className;
    badge.href = pagePublicUrl(page);
    badge.textContent = 'SUPPORT';
    badge.setAttribute('aria-label', 'Support this Frnxup Page');
    badge.title = 'Support this Frnxup Page';

    if (line) {
      line.appendChild(badge);
      return badge;
    }

    var reelCreator = card.querySelector('.fx-feed-reel-creator');
    var reelName = reelCreator ? reelCreator.querySelector('b') : null;
    if (reelCreator && reelName) {
      reelCreator.insertBefore(badge, reelName.nextSibling);
      return badge;
    }

    return null;
  }

  function replaceBadge(card, page, badge, isSupporting) {
    var viewerOwnsPage = !!(window.FX && FX.user && page.owner_user_id && FX.user.id === page.owner_user_id);

    // The former condition compared the post author with the Page owner. Those
    // IDs are normally equal, so it hid SUPPORT for every viewer. Only hide it
    // from the actual Page owner, who cannot support their own Page.
    if (viewerOwnsPage) {
      if (badge && badge.parentNode) badge.parentNode.removeChild(badge);
      return;
    }

    setAuthorLinks(card, page);
    if (badge && badge.tagName === 'BUTTON' && badge.hasAttribute('data-fx-page-support-toggle')) {
      badge.setAttribute('data-fx-support-page', page.id);
      badge.setAttribute('data-fx-supporting', isSupporting ? '1' : '0');
      badge.setAttribute('aria-pressed', isSupporting ? 'true' : 'false');
      badge.textContent = isSupporting ? 'Supporting' : 'SUPPORT';
      return;
    }

    var button = document.createElement('button');
    button.type = 'button';
    button.className = badge ? badge.className : (card.hasAttribute('data-page-post') ? 'fx-page-support-badge' : 'fx-post-support-badge');
    button.setAttribute('data-fx-page-support-toggle', '');
    button.setAttribute('data-fx-support-page', page.id);
    button.setAttribute('data-fx-supporting', isSupporting ? '1' : '0');
    button.setAttribute('aria-pressed', isSupporting ? 'true' : 'false');
    button.textContent = isSupporting ? 'Supporting' : 'SUPPORT';
    button.title = isSupporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
    button.setAttribute('aria-label', button.title);
    if (badge && badge.parentNode) badge.parentNode.replaceChild(button, badge);
    else {
      var line = authorLine(card);
      if (line) line.appendChild(button);
    }
  }

  function processRoot(root) {
    if (!root || !window.FX || !FX.client) return;
    var cards = list('.post-card[data-owner], [data-page-post][data-owner]', root);
    var candidates = [];
    var ownerIds = [];

    cards.forEach(function (card) {
      if (card.getAttribute('data-fx-page-support-scan') === 'done' || card.getAttribute('data-fx-page-support-scan') === 'pending') return;
      var ownerId = card.getAttribute('data-owner');
      if (!ownerId) return;
      card.setAttribute('data-fx-page-support-scan', 'pending');
      candidates.push({ card: card, ownerId: ownerId });
      if (ownerIds.indexOf(ownerId) < 0) ownerIds.push(ownerId);
    });
    if (!candidates.length) return;

    FX.client.from('frnxup_pages')
      .select('id,slug,owner_user_id,name,status,visibility_mode,is_primary,created_at')
      .in('owner_user_id', ownerIds)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .then(function (result) {
        if (result && result.error) throw result.error;
        var pagesByOwner = {};
        (result && result.data ? result.data : []).forEach(function (page) {
          // The RLS policy already limits other members to public Pages. This
          // extra check also hides a viewer's own non-public Pages from badges.
          if (page.visibility_mode && page.visibility_mode !== 'public') return;
          var previous = pagesByOwner[page.owner_user_id];
          if (!previous || page.is_primary || (!previous.is_primary && String(page.created_at) > String(previous.created_at))) {
            pagesByOwner[page.owner_user_id] = page;
          }
        });

        var pageIds = [];
        Object.keys(pagesByOwner).forEach(function (ownerId) {
          if (pageIds.indexOf(pagesByOwner[ownerId].id) < 0) pageIds.push(pagesByOwner[ownerId].id);
        });

        var supportRequest = Promise.resolve({ data: [], error: null });
        if (FX.user && pageIds.length) {
          supportRequest = FX.client.from('frnxup_page_followers')
            .select('page_id')
            .eq('user_id', FX.user.id)
            .in('page_id', pageIds);
        }
        function applySupportState(supportResult) {
          var supported = {};
          if (supportResult && !supportResult.error) {
            (supportResult.data || []).forEach(function (row) { supported[row.page_id] = true; });
          }
          candidates.forEach(function (item) {
            var card = item.card;
            var page = pagesByOwner[item.ownerId];
            if (page && page.slug) {
              setAuthorLinks(card, page);
              var badge = createBadge(card, page);
              if (badge) replaceBadge(card, page, badge, !!supported[page.id]);
            }
            card.setAttribute('data-fx-page-support-scan', 'done');
          });
        }
        return Promise.resolve(supportRequest).then(applySupportState, function () {
          // A supporter-list read failure must not suppress the SUPPORT badge.
          applySupportState({ data: [], error: null });
        });
      })
      .catch(function (error) {
        candidates.forEach(function (item) {
          item.card.removeAttribute('data-fx-page-support-scan');
        });
        if (window.console && console.warn) console.warn('Frnxup Page badge lookup failed:', error);
      });
  }

  function attachRoot(root) {
    if (!root || observedRoots.indexOf(root) >= 0) return;
    observedRoots.push(root);
    processRoot(root);
    if (window.MutationObserver) {
      var observer = new MutationObserver(function () { processRoot(root); });
      observer.observe(root, { childList: true, subtree: true });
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
      } catch (error) {
        if (dateNode) dateNode.textContent = now.toDateString();
        if (timeNode) timeNode.textContent = now.toLocaleTimeString();
      }
      if (yearNode) yearNode.textContent = String(now.getFullYear());
    }
    update();
    if (!footerClockStarted) {
      footerClockStarted = true;
      window.setInterval(update, 60000);
    }
  }

  function rotateComposerPlaceholder() {
    var button = document.getElementById('open-post');
    if (!button || button.getAttribute('data-fx-rotating-placeholder') === '1') return;
    var phrases = [
      "What's on your mind?",
      'Be part of Frnxup',
      'Share your ideas with your Frnxup friends.'
    ];
    if (button.disabled) return;
    button.setAttribute('data-fx-rotating-placeholder', '1');
    button.setAttribute('aria-label', 'Open the post composer');
    var index = 0;
    button.textContent = phrases[0];
    window.setInterval(function () {
      var modal = document.getElementById('post-modal');
      if (button.disabled || document.hidden || (modal && modal.classList.contains('open'))) return;
      button.classList.add('fx-placeholder-out');
      window.setTimeout(function () {
        index = (index + 1) % phrases.length;
        button.textContent = phrases[index];
        button.classList.remove('fx-placeholder-out');
      }, 190);
    }, 3600);
  }

  function attach() {
    attachRoot(document.getElementById('feed-list'));
    attachRoot(document.getElementById('page-feed'));
    attachRoot(document.getElementById('profile-posts'));
    footerClock();
    rotateComposerPlaceholder();
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var button = target && target.closest ? target.closest('button[data-fx-page-support-toggle]') : null;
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

    var request;
    if (nextSupporting) {
      request = FX.client.from('frnxup_page_followers').upsert(
        { page_id: pageId, user_id: FX.user.id },
        { onConflict: 'page_id,user_id', ignoreDuplicates: true }
      );
    } else {
      request = FX.client.from('frnxup_page_followers').delete()
        .eq('page_id', pageId).eq('user_id', FX.user.id);
    }
    Promise.resolve(request).then(function (result) {
      if (result && result.error) throw result.error;
    }).catch(function (error) {
      button.setAttribute('data-fx-supporting', wasSupporting ? '1' : '0');
      button.setAttribute('aria-pressed', wasSupporting ? 'true' : 'false');
      button.textContent = wasSupporting ? 'Supporting' : 'SUPPORT';
      button.title = wasSupporting ? 'Click again to stop supporting this Page' : 'Click to support this Page';
      button.setAttribute('aria-label', button.title);
      if (window.FX && FX.toast) FX.toast(error && error.message ? error.message : 'Your support status could not be updated.');
    }).then(function () {
      button.removeAttribute('data-fx-support-busy');
      button.disabled = false;
    });
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach);
  else attach();
})();
