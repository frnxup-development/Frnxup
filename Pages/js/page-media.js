(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const aliases = { videos: 'reels', reel: 'reels', mention: 'mentions' };
  const rawFilter = document.body?.dataset.pageMediaFilter || params.get('tab') || 'all';
  const filter = aliases[rawFilter] || rawFilter;
  const allowed = ['all', 'photos', 'reels', 'mentions'];
  const tab = allowed.includes(filter) ? filter : 'all';

  async function redirectToUnifiedPage() {
    try {
      if (!window.FX?.client) throw new Error('Frnxup is not connected. Refresh and try again.');
      await FX.loadUser();
      let id = params.get('id');
      const slug = params.get('slug');
      if (!id && !slug) id = FX.activePageId?.() || null;
      if (!id && !slug) throw new Error('The Page link is incomplete. Open the Page from your Pages list.');

      let query = FX.client.from('frnxup_pages').select('id,owner_user_id,slug,status').eq('status', 'active');
      query = slug ? query.eq('slug', slug) : query.eq('id', id);
      const { data: page, error } = await query.maybeSingle();
      if (error) throw error;
      if (!page) throw new Error('This Page is unavailable. It may have been removed or suspended.');

      const owner = !!FX.user && FX.user.id === page.owner_user_id;
      const destination = owner
        ? `/Pages/dashboard.html?id=${encodeURIComponent(page.id)}&tab=${encodeURIComponent(tab)}`
        : `/Pages/view.html?slug=${encodeURIComponent(page.slug)}&tab=${encodeURIComponent(tab)}`;
      location.replace(destination);
    } catch (error) {
      const host = document.querySelector('#page-media-list') || document.querySelector('main');
      if (window.FXStates?.fail) FXStates.fail(host, error, { retry: redirectToUnifiedPage, title: 'Page could not be opened' });
      else if (host) host.textContent = error?.message || 'This Page could not be opened.';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', redirectToUnifiedPage, { once: true });
  else redirectToUnifiedPage();
})();
