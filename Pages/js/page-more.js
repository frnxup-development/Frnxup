(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const id = new URLSearchParams(location.search).get('id');
  const setHref = (selector, href) => { const node = $(selector); if (node) node.href = href; };

  async function init() {
    if (!id) { location.replace('/Pages/index.html'); return; }
    try {
      if (!window.FX?.client) throw new Error('Frnxup could not connect. Refresh and try again.');
      await FX.loadUser();
      if (!FX.user) { location.href = `/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`; return; }
      const { data: page, error } = await FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!page || page.owner_user_id !== FX.user.id) { location.replace(page?.slug ? `/Pages/page.html?slug=${encodeURIComponent(page.slug)}` : '/Pages/index.html'); return; }

      document.title = `More options · ${page.name} · Frnxup`;
      $('#fx-page-more-description').textContent = `More ways to manage ${page.name}, review activity and grow your Page community.`;
      const pageUrl = `/Pages/page.html?id=${encodeURIComponent(page.id)}`;
      setHref('#fx-page-more-back', pageUrl);
      setHref('#fx-more-all-tools', `/Pages/actions.html?id=${encodeURIComponent(page.id)}`);
      setHref('#fx-more-activity', `/Pages/activity-log.html?id=${encodeURIComponent(page.id)}`);
      setHref('#fx-more-insights', `${pageUrl}&panel=insights`);
      setHref('#fx-more-settings', `${pageUrl}&panel=settings`);
      setHref('#fx-more-invite-friends', `${pageUrl}&panel=invite`);
      setHref('#fx-more-personal', '/Dashboard/index.html');
    } catch (error) {
      const host = $('#fx-page-more-main');
      if (host) host.innerHTML = `<section class="fx-page-more-hero"><span class="fx-page-more-kicker">PAGE TOOLS</span><h1>More options unavailable</h1><p>${(window.FX?.esc || (value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))))(error.message || 'The Page options could not be loaded.')}</p><a class="fx-page-more-back" href="/Pages/index.html">← Back to Your Pages</a></section>`;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once:true });
  else init();
})();
