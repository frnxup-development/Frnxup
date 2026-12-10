/* Creator Feed context resolver.
   Creator Feeds are a shared stream of Page-authored posts. A Page identity is
   resolved only for publishing; viewers without a Page can still browse. */
(function () {
  'use strict';
  if (window.FXCreatorFeedPromise) return;

  function requestedPageId() {
    try {
      var params = new URLSearchParams(location.search || '');
      return params.get('page_id') || params.get('page') || '';
    } catch (_) { return ''; }
  }

  window.FXCreatorFeedPromise = Promise.resolve().then(function () {
    if (!window.FX || !FX.client) throw new Error('Frnxup could not connect to your account.');
    return FX.loadUser();
  }).then(function () {
    if (!FX.user) {
      var next = location.pathname + location.search;
      location.replace('/Auth/index.html?next=' + encodeURIComponent(next));
      throw new Error('Sign in to open Frnxup Creator Feeds.');
    }

    var requested = requestedPageId();
    var active = FX.activePageId ? FX.activePageId() : null;
    return FX.client.from('frnxup_pages')
      .select('id,owner_user_id,name,slug,avatar_path,cover_path,status,visibility_mode,is_primary,created_at')
      .eq('owner_user_id', FX.user.id)
      .eq('status', 'active')
      .order('is_primary', { ascending: false })
      .order('created_at', { ascending: true })
      .then(function (result) {
        if (result.error) throw result.error;
        var pages = result.data || [];
        if (!pages.length) {
          FX.setActivePage(null);
          window.FXCreatorPage = null;
          window.FXCreatorFeedPageId = null;
          window.FXCreatorAvatarUrl = '';
          return null;
        }

        var page = null;
        var preferred = requested || active;
        if (preferred) {
          page = pages.filter(function (item) { return String(item.id) === String(preferred); })[0] || null;
        }
        /* A stale saved Page ID should not strand the Creator Feed. Fall back
           to the member's primary Page, or their first active Page. */
        if (!page && !requested) page = pages[0];
        if (!page) {
          FX.setActivePage(null);
          window.FXCreatorPage = null;
          window.FXCreatorFeedPageId = null;
          window.FXCreatorAvatarUrl = '';
          return null;
        }

        FX.setActivePage(page.id);
        window.FXCreatorPage = page;
        window.FXCreatorFeedPageId = page.id;
        window.FXCreatorAvatarUrl = '';
        if (!page.avatar_path) return page;
        return FX.mediaUrl(page.avatar_path).then(function (url) {
          window.FXCreatorAvatarUrl = url || '';
          return page;
        }).catch(function () { return page; });
      });
  });
})();
