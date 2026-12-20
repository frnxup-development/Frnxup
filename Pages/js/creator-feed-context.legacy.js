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
          window.FXCreatorPage = null;
          window.FXCreatorFeedPageId = null;
          window.FXCreatorAvatarUrl = '';
          return null;
        }

        var page = null;
        // Prefer an explicitly requested Page, then the saved Page identity.
        // Never silently move to another Page just because a lookup returned
        // an empty set; the member controls identity changes.
        if (requested) {
          page = pages.filter(function (item) { return String(item.id) === String(requested); })[0] || null;
        }
        if (!page && active) {
          page = pages.filter(function (item) { return String(item.id) === String(active); })[0] || null;
        }
        if (!page && !requested && !active) page = pages[0] || null;
        if (!page) {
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
