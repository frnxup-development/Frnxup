(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const file = location.pathname.split('/').pop().toLowerCase();
  const defaultTabs = { 'all.html':'all', 'photos.html':'photos', 'reels.html':'reels', 'mentions.html':'mentions' };
  const tab = params.get('tab') || defaultTabs[file] || 'all';
  let id = params.get('id');
  const slug = params.get('slug');
  if (!id && !slug) {
    try { id = localStorage.getItem('frnxup_active_page_id'); } catch (_) {}
  }
  if (!id && !slug) {
    location.replace('/Pages/index.html');
    return;
  }
  const target = new URL('/Pages/page.html', location.origin);
  if (slug) target.searchParams.set('slug', slug);
  else target.searchParams.set('id', id);
  target.searchParams.set('tab', ['all','photos','reels','mentions'].includes(tab) ? tab : 'all');
  location.replace(`${target.pathname}${target.search}`);
})();
