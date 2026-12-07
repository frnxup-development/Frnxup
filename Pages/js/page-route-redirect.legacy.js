(function () {
    'use strict';
    var params = new URLSearchParams(location.search);
    var file = location.pathname.split('/').pop().toLowerCase();
    var defaultTabs = { 'all.html': 'all', 'photos.html': 'photos', 'reels.html': 'reels', 'mentions.html': 'mentions' };
    var tab = params.get('tab') || defaultTabs[file] || 'all';
    var id = params.get('id');
    var slug = params.get('slug');
    if (!id && !slug) {
        try {
            id = localStorage.getItem('frnxup_active_page_id');
        }
        catch (_) { }
    }
    if (!id && !slug) {
        location.replace('/Pages/index.html');
        return;
    }
    var target = new URL('/Pages/page.html', location.origin);
    if (slug)
        target.searchParams.set('slug', slug);
    else
        target.searchParams.set('id', id);
    target.searchParams.set('tab', ['all', 'photos', 'reels', 'mentions'].includes(tab) ? tab : 'all');
    location.replace("".concat(target.pathname).concat(target.search));
})();
