(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const params = new URLSearchParams(location.search);
  const esc = value => window.FX?.esc ? FX.esc(value == null ? '' : String(value)) : String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const tabNames = { all: 'Posts', photos: 'Photos', reels: 'Reels', mentions: 'Mentions' };
  let page = null;
  let pageAvatarUrl = '';
  let supportDestinationUrl = '';
  let isOwner = false;
  let isSupporting = false;
  let activeTab = 'all';
  let feedRequest = 0;
  let postCache = new Map();
  let inviteGroups = { friends: [], suggested: [] };
  let inviteStatuses = new Map();
  let supportingIds = new Set();
  let activeInviteGroup = 'friends';
  let inviteSearch = '';


  const canonicalUrl = currentPage => `${location.origin}/Pages/page.html?slug=${encodeURIComponent(currentPage.slug)}`;
  const profileUrl = userId => `/Dashboard/profile.html?id=${encodeURIComponent(userId)}`;
  const currentPageUrl = () => page ? (page.slug ? canonicalUrl(page) : `${location.origin}/Pages/page.html?id=${encodeURIComponent(page.id)}`) : location.href;

  async function resolveSupportDestination() {
    if (!page) { supportDestinationUrl = ''; return; }
    supportDestinationUrl = currentPageUrl();
    const {data:primaryPage, error} = await FX.client.from('frnxup_pages')
      .select('slug').eq('owner_user_id', page.owner_user_id).eq('status', 'active').eq('visibility_mode', 'public')
      .order('is_primary', {ascending:false}).order('created_at', {ascending:false}).limit(1).maybeSingle();
    if (!error && primaryPage?.slug) supportDestinationUrl = `${location.origin}/Pages/page.html?slug=${encodeURIComponent(primaryPage.slug)}`;
  }

  function showToast(message) {
    try { FX.toast(message); } catch (_) {
      const host = $('#fx-toast');
      if (host) host.textContent = message;
    }
  }

  function showModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.hidden = false;
    document.body.classList.add('fx-page-modal-open');
    const focusable = $('input:not([type=hidden]),textarea,select,button', modal);
    focusable?.focus({preventScroll:true});
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    if (!$('.fx-page-modal-backdrop:not([hidden])')) document.body.classList.remove('fx-page-modal-open');
  }

  function setOwnerVisibility() {
    $$('[data-owner-only]').forEach(element => { element.hidden = !isOwner; });
    $$('[data-visitor-only]').forEach(element => { element.hidden = isOwner; });
    $('#page-back-link').href = isOwner ? '/Pages/index.html?choose=1' : '/index.html';
    $('#page-mode-label').textContent = isOwner ? 'YOUR FRNXUP PAGE' : 'FRNXUP PAGE';
  }

  function safeWebUrl(value) {
    const input = String(value || '').trim();
    if (!input) return '';
    try {
      const url = new URL(input);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch (_) { return ''; }
  }

  async function fetchPage() {
    if (!window.FX?.client) throw new Error('Frnxup could not connect to Supabase. Refresh and try again.');
    await FX.loadUser();
    let id = params.get('id');
    const slug = params.get('slug');
    if (!id && !slug && FX.user) id = FX.activePageId?.() || null;
    if (!id && !slug) {
      location.replace('/Pages/index.html');
      return null;
    }

    let query = FX.client.from('frnxup_pages').select('*');
    query = slug ? query.eq('slug', slug) : query.eq('id', id);
    const {data, error} = await query.maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('This Page could not be found. It may have been removed or its link may have changed.');

    const owns = !!FX.user && FX.user.id === data.owner_user_id;
    if (data.status !== 'active' && !owns) throw new Error('This Page is unavailable. It may have been suspended or removed.');
    if (!owns && data.visibility_mode && data.visibility_mode !== 'public') throw new Error('This Page is currently hidden by its owner.');
    if (!owns && data.status !== 'active') throw new Error('This Page is unavailable.');

    page = data;
    isOwner = owns;
    // SUPPORT always points to the owner's primary active public Page.
    // If there is no primary Page or the lookup is unavailable, use this Page.
    await resolveSupportDestination();
    if (isOwner) {
      FX.setActivePage(page.id);
      FX.trackActivity?.('page_dashboard_view', 'frnxup_page', page.id);
    } else {
      FX.trackActivity?.('page_view', 'frnxup_page', page.id);
      try { FX.client.rpc('frnxup_record_page_view', { p_page_id: page.id }).then(function (result) { if (result && result.error) console.debug('Page view metric not recorded:', result.error.message); }); } catch (_) {}
    }
    return page;
  }

  async function getSupporterCount() {
    if (!page) return null;
    if (!isOwner && page.follower_count_visible === false) return null;
    const {data, error} = await FX.client.rpc('frnxup_page_follower_count', {p_page_id: page.id});
    if (error) return null;
    return Number(data || 0);
  }

  async function loadPageImages() {
    const [coverUrl, avatarUrl] = await Promise.all([
      page.cover_path ? FX.mediaUrl(page.cover_path) : Promise.resolve(''),
      page.avatar_path ? FX.mediaUrl(page.avatar_path) : Promise.resolve('')
    ]);
    pageAvatarUrl = avatarUrl || '';
    const cover = $('#page-cover-image');
    const coverPlaceholder = $('#page-cover-placeholder');
    cover.hidden = !coverUrl;
    cover.src = coverUrl || '';
    coverPlaceholder.hidden = !!coverUrl;
    cover.onerror = () => { cover.hidden = true; coverPlaceholder.hidden = false; };

    const avatar = $('#page-avatar-image');
    avatar.hidden = !avatarUrl;
    avatar.src = avatarUrl || '';
    $('#page-avatar-fallback').hidden = !!avatarUrl;
    $('#page-avatar-fallback').textContent = (page.name || 'F').slice(0, 1).toUpperCase();
    avatar.onerror = () => { avatar.hidden = true; $('#page-avatar-fallback').hidden = false; };
    $('#page-composer-avatar').textContent = (page.name || 'F').slice(0, 1).toUpperCase();
    if ($('#page-post-modal-avatar')) $('#page-post-modal-avatar').textContent = (page.name || 'F').slice(0, 1).toUpperCase();
    if ($('#page-post-author-name')) $('#page-post-author-name').textContent = page.name || 'Your Page';
  }

  function renderPageDetails() {
    document.title = `${page.name} · Frnxup Page`;
    $('#page-name').textContent = page.name;
    $('#page-category').textContent = page.category || 'Frnxup Page';
    $('#page-category-about').textContent = page.category || 'Frnxup Page';
    $('#page-handle').textContent = `@${page.slug}`;
    $('#page-about-short').textContent = page.about || '';
    $('#page-about-short').hidden = !page.about;
    $('#page-about-full').textContent = page.about || 'This Page has not added an introduction yet.';
    $('#page-location').textContent = page.location || '';
    $('#page-location-row').hidden = !page.location;
    const website = safeWebUrl(page.website);
    $('#page-website-row').hidden = !website;
    if (website) {
      $('#page-website').href = website;
      $('#page-website').textContent = page.website;
    }
    $('#page-primary-pill').hidden = !(isOwner && page.is_primary);
    const moreLink = $('#page-more-button');
    if (moreLink) moreLink.href = `/Pages/more.html?id=${encodeURIComponent(page.id)}`;
    setOwnerVisibility();
    updateSupporterCount();
    renderCustomCta();
  }

  async function updateSupporterCount() {
    const count = await getSupporterCount();
    const text = count === null ? 'Supporters' : `${count.toLocaleString()} supporters`;
    $('#page-supporter-count').textContent = text;
    $('#page-community-count').textContent = count === null ? 'Hidden' : count.toLocaleString();
    $('#page-community-copy').textContent = count === null
      ? 'The Page owner has chosen not to show the public supporter count.'
      : 'People who support this Page are part of its community.';
  }

  function renderCustomCta() {
    const host = $('#page-custom-cta');
    const url = page.action_button_enabled ? safeWebUrl(page.action_button_url) : '';
    if (!url) { host.hidden = true; host.innerHTML = ''; return; }
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = page.action_button_label || 'Learn more';
    host.innerHTML = '';
    host.appendChild(link);
    host.hidden = false;
  }

  async function loadSupportState() {
    const button = $('#page-support-button');
    if (isOwner || !button) return;
    if (!FX.user) {
      isSupporting = false;
      updateSupportButton();
      return;
    }
    const {data, error} = await FX.client.from('frnxup_page_followers')
      .select('page_id').eq('page_id', page.id).eq('user_id', FX.user.id).maybeSingle();
    if (error) throw error;
    isSupporting = !!data;
    updateSupportButton();
  }

  function updateSupportButton() {
    const button = $('#page-support-button');
    if (!button) return;
    button.textContent = isSupporting ? '✓ Supporting' : '＋ Support Page';
    button.classList.toggle('is-supporting', isSupporting);
    button.setAttribute('aria-pressed', isSupporting ? 'true' : 'false');
  }

  async function toggleSupport() {
    const button = $('#page-support-button');
    if (!FX.user) {
      location.href = `/Auth/index.html?next=${encodeURIComponent(`/Pages/page.html?slug=${page.slug}`)}`;
      return;
    }
    button.disabled = true;
    try {
      if (isSupporting) {
        const {error} = await FX.client.from('frnxup_page_followers').delete().eq('page_id', page.id).eq('user_id', FX.user.id);
        if (error) throw error;
        isSupporting = false;
        showToast('You stopped supporting this Page.');
      } else {
        const {error} = await FX.client.from('frnxup_page_followers').upsert(
          {page_id: page.id, user_id: FX.user.id},
          {onConflict: 'page_id,user_id', ignoreDuplicates: true}
        );
        if (error) throw error;
        isSupporting = true;
        showToast('You are now supporting this Page.');
      }
      updateSupportButton();
      await updateSupporterCount();
    } catch (error) {
      showToast(error.message || 'The support action could not be completed.');
    } finally { button.disabled = false; }
  }

  async function sharePage() {
    const url = currentPageUrl();
    try {
      if (navigator.share) await navigator.share({title: page.name, text: `Visit ${page.name} on Frnxup`, url});
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); showToast('Page link copied.'); }
      else window.prompt('Copy your Page link', url);
    } catch (error) {
      if (error?.name !== 'AbortError') showToast('The Page link could not be shared.');
    }
  }

  function updateTabUI(tab) {
    activeTab = ['all', 'photos', 'reels', 'mentions'].includes(tab) ? tab : 'all';
    $$('#page-tabs [data-page-tab]').forEach(button => {
      const selected = button.dataset.pageTab === activeTab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', selected ? 'true' : 'false');
      button.tabIndex = selected ? 0 : -1;
    });
    $('#page-feed-title').textContent = tabNames[activeTab];
    $('#page-feed-subtitle').textContent = activeTab === 'all'
      ? 'Updates shared by this Page'
      : activeTab === 'mentions'
        ? `Public posts mentioning @${page.slug}`
        : `${activeTab === 'reels' ? 'Videos and Reels' : 'Photos'} shared by this Page`;
  }

  function bindTabs() {
    const nav = $('#page-tabs');
    nav.addEventListener('click', event => {
      const button = event.target.closest('[data-page-tab]');
      if (!button) return;
      event.preventDefault();
      const tab = button.dataset.pageTab;
      if (tab === activeTab) return;
      updateTabUI(tab);
      const url = new URL(location.href);
      url.searchParams.set('tab', tab);
      history.pushState({frnxupPageTab: tab}, '', `${url.pathname}${url.search}${url.hash}`);
      renderFeed(tab);
    });
    nav.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const buttons = $$('[data-page-tab]', nav);
      const index = buttons.indexOf(document.activeElement);
      const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
      event.preventDefault();
      buttons[nextIndex]?.focus();
      buttons[nextIndex]?.click();
    });
    window.addEventListener('popstate', () => {
      const tab = new URLSearchParams(location.search).get('tab') || 'all';
      updateTabUI(tab);
      renderFeed(activeTab);
    });
    const initial = new URLSearchParams(location.search).get('tab') || 'all';
    updateTabUI(initial);
    const url = new URL(location.href);
    if (!url.searchParams.has('tab')) {
      url.searchParams.set('tab', activeTab);
      history.replaceState({frnxupPageTab: activeTab}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }

  function postMediaItems(post, mediaByPost) {
    let items = mediaByPost.get(post.id) || [];
    if (!items.length && post.media_path) items = [{media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1}];
    return items.map(item => ({
      ...item,
      type: String(item.media_type || '').toLowerCase() === 'video' || String(item.media_type || '').toLowerCase() === 'reel'
        || /\.(mp4|mov|webm|m4v)(?:$|\?)/i.test(item.media_path || '') ? 'video' : 'image'
    }));
  }

  async function renderFeed(filter = activeTab) {
    const host = $('#page-feed');
    if (!host || !page) return;
    const requestId = ++feedRequest;
    const isCurrent = () => requestId === feedRequest;
    FXStates.loading(host, {title: `Loading ${tabNames[filter]}`, message: 'Loading this Page timeline.'});
    let query = FX.client.from('posts')
      .select('id,user_id,page_id,body,media_path,media_type,visibility,status,location_label,location_lat,location_lon,created_at')
      .eq('status', 'published')
      .order('created_at', {ascending: false})
      .limit(60);
    if (filter === 'mentions') {
      query = query.is('page_id', null).eq('visibility', 'public').ilike('body', `%@${page.slug}%`);
    } else {
      query = query.eq('page_id', page.id);
      if (!isOwner) query = query.eq('visibility', 'public');
    }
    const {data:posts, error} = await query;
    if (!isCurrent()) return;
    if (error) { FXStates.fail(host, error, {retry: () => renderFeed(filter), title: 'Page posts could not be loaded'}); return; }
    if (!posts?.length) {
      const messages = {
        all: 'This Page has not shared any posts yet. New updates will appear here.',
        photos: 'Photos published by this Page will appear here.',
        reels: 'Videos and Reels published by this Page will appear here.',
        mentions: `Public posts mentioning @${page.slug} will appear here.`
      };
      FXStates.empty(host, {title: `No ${filter === 'all' ? 'posts' : filter} yet`, message: messages[filter] || messages.all});
      return;
    }

    const postIds = posts.map(post => post.id);
    const [mediaResult, reactionsResult, commentsResult, actionCounts] = await Promise.all([
      FX.client.from('post_media').select('id,post_id,media_path,media_type,sort_order').in('post_id', postIds).order('sort_order', {ascending:true}),
      FX.user ? FX.client.from('post_reactions').select('post_id,user_id,reaction').in('post_id', postIds) : Promise.resolve({data:[],error:null}),
      FX.client.from('post_comments').select('post_id').in('post_id', postIds).eq('status', 'published'),
      window.FXPostReactions?.loadCounts(postIds) || Promise.resolve(new Map())
    ]);
    if (!isCurrent()) return;
    const dependentError = [mediaResult, commentsResult].find(result => result?.error)?.error;
    if (dependentError) { FXStates.fail(host, dependentError, {retry: () => renderFeed(filter), title: 'Page post interactions could not be loaded'}); return; }
    // Reactions are private to authenticated readers under the existing RLS rules.
    // A reaction-query permission issue must not prevent public Page posts from rendering.
    const mediaRows = mediaResult.data || [];
    const mediaByPost = new Map();
    mediaRows.forEach(row => {
      if (!mediaByPost.has(row.post_id)) mediaByPost.set(row.post_id, []);
      mediaByPost.get(row.post_id).push(row);
    });
    const reactionsByPost = new Map();
    (reactionsResult?.error ? [] : (reactionsResult?.data || [])).forEach(row => {
      if (!reactionsByPost.has(row.post_id)) reactionsByPost.set(row.post_id, []);
      reactionsByPost.get(row.post_id).push(row);
    });
    const commentCounts = new Map();
    (commentsResult.data || []).forEach(row => commentCounts.set(row.post_id, (commentCounts.get(row.post_id) || 0) + 1));
    const enriched = posts.map(post => ({...post, media: postMediaItems(post, mediaByPost)}));
    const filtered = enriched.filter(post => {
      if (filter === 'all' || filter === 'mentions') return true;
      return filter === 'photos' ? post.media.some(item => item.type === 'image') : post.media.some(item => item.type === 'video');
    });
    if (!filtered.length) {
      FXStates.empty(host, {title: `No ${filter} yet`, message: filter === 'photos' ? 'This Page has not published any photos yet.' : 'This Page has not published any Reels yet.'});
      return;
    }

    const allMedia = filtered.flatMap(post => post.media);
    const signed = await Promise.all(allMedia.map(item => FX.mediaUrl(item.media_path)));
    if (!isCurrent()) return;
    const urlByPath = new Map(allMedia.map((item, index) => [item.media_path, signed[index]]));
    let profilesById = new Map();
    let supportUrlsByUser = new Map();
    if (filter === 'mentions') {
      const userIds = [...new Set(filtered.map(post => post.user_id).filter(Boolean))];
      if (userIds.length) {
        const [profilesResult, pagesResult] = await Promise.all([
          FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', userIds),
          FX.client.from('frnxup_pages').select('owner_user_id,slug,is_primary,created_at').in('owner_user_id', userIds).eq('status', 'active').eq('visibility_mode', 'public').order('is_primary', {ascending:false}).order('created_at', {ascending:false})
        ]);
        if (!isCurrent()) return;
        if (!profilesResult.error && profilesResult.data) profilesById = new Map(profilesResult.data.map(profile => [profile.id, profile]));
        if (!pagesResult.error && pagesResult.data) {
          pagesResult.data.forEach(authorPage => {
            if (!supportUrlsByUser.has(authorPage.owner_user_id)) supportUrlsByUser.set(authorPage.owner_user_id, `${location.origin}/Pages/page.html?slug=${encodeURIComponent(authorPage.slug)}`);
          });
        }
      }
    }
    if (!isCurrent()) return;

    postCache = new Map(filtered.map(post => [post.id, post]));
    const cards = await Promise.all(filtered.map(async post => {
      const items = post.media.filter(item => {
        if (filter === 'photos') return item.type === 'image';
        if (filter === 'reels') return item.type === 'video';
        return true;
      }).map(item => ({
        id: item.id,
        path: item.media_path,
        media_path: item.media_path,
        url: urlByPath.get(item.media_path),
        type: item.type,
        name: `frnxup-page-${post.id}-${item.sort_order}.${(String(item.media_path || '').split('.').pop() || 'jpg').toLowerCase()}`
      }));
      const mention = filter === 'mentions';
      const mentionProfile = profilesById.get(post.user_id) || {};
      const authorName = mention ? (mentionProfile.display_name || mentionProfile.username || 'Frnxup member') : page.name;
      const avatarUrl = mention && mentionProfile.avatar_path ? await FX.mediaUrl(mentionProfile.avatar_path) : (mention ? '' : pageAvatarUrl);
      const avatar = avatarUrl
        ? `<img src="${esc(avatarUrl)}" alt="" loading="lazy">`
        : esc((authorName || 'F').slice(0, 1).toUpperCase());
      const fallback = items.filter(item => item.url).map(item => item.type === 'video'
        ? `<video controls playsinline preload="metadata" src="${esc(item.url)}" aria-label="Page Reel"></video>`
        : `<img loading="lazy" decoding="async" src="${esc(item.url)}" alt="Photo shared by ${esc(authorName)}">`).join('');
      const mediaFlow = items.length>1 && window.FXPostMediaInteractions
        ? await window.FXPostMediaInteractions.render(items,{scope:'post',parentId:post.id,title:'Page photos and videos',hideTileActions:true}) : '';
      const gallery = mediaFlow || window.FXMediaTools?.collage(items, `frnxup-page-post-${post.id}`, 'Page media') || fallback;
      const badgeDestination = mention ? supportUrlsByUser.get(post.user_id) : supportDestinationUrl;
      const authorBadge = badgeDestination ? `<a class="fx-page-support-badge" href="${esc(badgeDestination)}" title="Open this member's primary Frnxup Page">SUPPORT</a>` : '';
      const meta = mention ? `Mentioned @${esc(page.slug)} · ${esc(FX.relative(post.created_at))}` : `Page update · ${esc(FX.relative(post.created_at))}`;
      const ownPost = isOwner && post.page_id === page.id && post.user_id === FX.user?.id;
      const reactions = reactionsByPost.get(post.id) || [];
      const ownReaction = reactions.find(row => row.user_id === FX.user?.id)?.reaction || '';
      const engagement = window.FXPostReactions?.markup(post.id, reactions, commentCounts.get(post.id) || 0, actionCounts.get(post.id) || {}) || `<div class="post-actions"><button type="button" data-comment="${esc(post.id)}">Comment</button><button type="button" data-share="${esc(post.id)}">Share</button></div>`;
      const visibleEngagement = items.length > 1 && gallery ? '' : engagement;
      return `<article class="fx-page-feed-card post-card" data-page-post="${esc(post.id)}" data-post="${esc(post.id)}" data-owner="${esc(post.user_id || '')}" data-my-reaction="${esc(ownReaction)}">
        <div class="fx-page-post-header"><div class="fx-page-post-avatar">${avatar}</div><div class="fx-page-post-author"><div class="fx-page-post-author-line"><strong><a class="fx-page-author-link" href="${esc(mention ? profileUrl(post.user_id) : currentPageUrl())}">${esc(authorName)}</a></strong>${authorBadge}</div><small>${meta}</small></div></div>
        ${post.body ? `<div class="fx-page-post-text">${window.FXSocialText?.render?window.FXSocialText.render(post.body):esc(post.body)}</div>` : ''}
        ${window.FXSocialText?.locationMarkup?window.FXSocialText.locationMarkup(post.location_label,post.location_lat,post.location_lon):''}
        ${gallery ? `<div class="fx-page-post-media">${gallery}</div>` : ''}
        ${visibleEngagement}
        ${ownPost ? `<div class="fx-page-owner-post-tools"><button type="button" data-edit-page-post="${esc(post.id)}">Edit post</button><button type="button" data-delete-page-post="${esc(post.id)}">Delete post</button>${page.status === 'active' && page.visibility_mode === 'public' && post.visibility === 'public' ? `<a class="fx-page-promote-post" href="/Ads/index.html?promote_post=${encodeURIComponent(post.id)}" aria-label="Enhance this post for more visibility">↗ Enhance your post for more visibility</a>` : ''}</div>` : ''}
      </article>`;
    }));
    if (!isCurrent()) return;
    host.innerHTML = cards.join('');
    window.FXMusicPlayback?.scan(host);
    FXStates.loaded(host);
  }

  async function uploadPageImage(file, folder, column, imageId, fallbackId) {
    if (!file) return;
    if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
    const input = column === 'cover_path' ? $('#page-cover-input') : $('#page-avatar-input');
    const button = column === 'cover_path' ? $('#page-change-cover') : $('#page-change-avatar');
    if (button) button.disabled = true;
    try {
      const path = await FX.upload(file, folder);
      const {error} = await FX.client.from('frnxup_pages').update({[column]: path}).eq('id', page.id).eq('owner_user_id', FX.user.id);
      if (error) throw error;
      page[column] = path;
      const url = await FX.mediaUrl(path);
      const image = document.getElementById(imageId);
      image.src = url;
      image.hidden = !url;
      if (fallbackId) document.getElementById(fallbackId).hidden = !!url;
      if (column === 'cover_path') $('#page-cover-placeholder').hidden = !!url;
      if (column === 'avatar_path') pageAvatarUrl = url || '';
      showToast(column === 'cover_path' ? 'Page cover photo updated.' : 'Page profile picture updated.');
    } catch (error) {
      showToast(error.message || 'The image could not be uploaded.');
    } finally {
      if (button) button.disabled = false;
      if (input) input.value = '';
    }
  }

  function openEditPage() {
    $('#edit-page-name').value = page.name || '';
    $('#edit-page-slug').value = page.slug || '';
    $('#edit-page-category').value = page.category || 'Other';
    $('#edit-page-about').value = page.about || '';
    $('#edit-page-location').value = page.location || '';
    $('#edit-page-website').value = page.website || '';
    $('#page-edit-message').textContent = '';
    showModal('page-edit-modal');
  }

  async function savePageDetails(event) {
    event.preventDefault();
    const payload = {
      name: $('#edit-page-name').value.trim(),
      slug: $('#edit-page-slug').value.trim().toLowerCase(),
      category: $('#edit-page-category').value.trim() || 'Other',
      about: $('#edit-page-about').value.trim(),
      location: $('#edit-page-location').value.trim() || null,
      website: $('#edit-page-website').value.trim() || null
    };
    const message = $('#page-edit-message');
    if (payload.name.length < 2 || payload.name.length > 80) { message.textContent = 'Page name must contain 2–80 characters.'; return; }
    if (!/^[a-z0-9-]{3,40}$/.test(payload.slug)) { message.textContent = 'Page link must use 3–40 lowercase letters, numbers or hyphens.'; return; }
    if (payload.website && !safeWebUrl(payload.website)) { message.textContent = 'Enter a valid http:// or https:// website address.'; return; }
    const submit = $('button[type="submit"]', $('#page-edit-form'));
    submit.disabled = true;
    message.textContent = 'Saving Page details…';
    try {
      const {error} = await FX.client.from('frnxup_pages').update(payload).eq('id', page.id).eq('owner_user_id', FX.user.id);
      if (error) throw error;
      const oldSlug = page.slug;
      Object.assign(page, payload);
      await resolveSupportDestination();
      renderPageDetails();
      closeModal($('#page-edit-modal'));
      const url = new URL(location.href);
      if (url.searchParams.has('slug') || oldSlug !== page.slug) {
        url.searchParams.delete('slug');
        url.searchParams.set('id', page.id);
      }
      history.replaceState(history.state, '', `${url.pathname}${url.search}${url.hash}`);
      showToast('Page details saved.');
    } catch (error) {
      message.textContent = error.code === '23505' ? 'That Page link is already in use. Choose another.' : (error.message || 'Page details could not be saved.');
    } finally { submit.disabled = false; if (topSubmit) topSubmit.disabled = false; }
  }

  function openSettings() {
    $('#page-show-supporters').checked = !!page.follower_count_visible;
    $('#page-visibility').value = page.visibility_mode === 'hidden' ? 'hidden' : 'public';
    $('#page-settings-message').textContent = '';
    showModal('page-settings-modal');
  }

  async function saveSettings(event) {
    event.preventDefault();
    const payload = {
      follower_count_visible: $('#page-show-supporters').checked,
      visibility_mode: $('#page-visibility').value
    };
    const submit = $('button[type="submit"]', $('#page-settings-form'));
    submit.disabled = true;
    $('#page-settings-message').textContent = 'Saving settings…';
    try {
      const {error} = await FX.client.from('frnxup_pages')
        .update(payload).eq('id', page.id).eq('owner_user_id', FX.user.id);
      if (error) throw error;
      // Read the committed row after the primary-page trigger has run. This keeps
      // the UI in sync when hiding a Page automatically selects a replacement.
      const {data:savedPage, error:refreshError} = await FX.client.from('frnxup_pages')
        .select('follower_count_visible,visibility_mode,is_primary,status').eq('id', page.id).maybeSingle();
      if (refreshError) throw refreshError;
      Object.assign(page, payload, savedPage || {});
      await resolveSupportDestination();
      closeModal($('#page-settings-modal'));
      renderPageDetails();
      updatePrimaryControls();
      await updateSupporterCount();
      showToast(payload.visibility_mode === 'hidden' ? 'Page hidden. Your Page and content have not been deleted.' : 'Page settings saved.');
    } catch (error) {
      $('#page-settings-message').textContent = error.message || 'Page settings could not be saved.';
    } finally { submit.disabled = false; if (topSubmit) topSubmit.disabled = false; }
  }

  function updatePrimaryControls() {
    const button = $('#page-primary-button');
    const isPublic = page.status === 'active' && page.visibility_mode === 'public';
    button.disabled = !!page.is_primary || !isPublic;
    $('span', button).textContent = page.is_primary ? 'This is your primary SUPPORT Page' : isPublic ? 'Make primary SUPPORT Page' : 'Make Page public to set primary';
    $('#page-primary-pill').hidden = !(isOwner && page.is_primary);
    $('#page-primary-help').textContent = page.is_primary
      ? 'This is the public Page linked by the SUPPORT badge on your posts.'
      : isPublic
        ? 'Make this your primary Page so the SUPPORT badge on your posts opens here.'
        : 'Only an active, public Page can be linked by your SUPPORT badge.';
  }

  async function makePrimary() {
    const button = $('#page-primary-button');
    if (button.disabled) return;
    button.disabled = true;
    try {
      const {data, error} = await FX.client.rpc('frnxup_set_primary_page', {p_page_id: page.id});
      if (error) throw error;
      if (!(data === true || data === 'true')) throw new Error('The primary Page update was not confirmed.');
      page.is_primary = true;
      await resolveSupportDestination();
      updatePrimaryControls();
      showToast('Primary SUPPORT Page updated.');
      await renderFeed(activeTab);
    } catch (error) {
      button.disabled = false;
      showToast(error.message || 'Could not update your primary Page.');
    }
  }

  async function renderSupporters() {
    const host = $('#page-supporters-list');
    FXStates.loading(host, {title: 'Loading supporters', message: 'Fetching members who support this Page.'});
    try {
      const {data:rows, error} = await FX.client.from('frnxup_page_followers')
        .select('user_id,created_at').eq('page_id', page.id).order('created_at', {ascending:false});
      if (error) throw error;
      if (!rows?.length) { FXStates.empty(host, {title: 'No supporters yet', message: 'When members support your Page, they will appear here.'}); return; }
      const ids = rows.map(row => row.user_id);
      const {data:profiles, error:profilesError} = await FX.client.from('profiles')
        .select('id,username,display_name,avatar_path').in('id', ids);
      if (profilesError) throw profilesError;
      const profileMap = new Map((profiles || []).map(profile => [profile.id, profile]));
      const avatars = await Promise.all(rows.map(row => {
        const p = profileMap.get(row.user_id);
        return p?.avatar_path ? FX.mediaUrl(p.avatar_path) : Promise.resolve('');
      }));
      host.innerHTML = rows.map((row, index) => {
        const p = profileMap.get(row.user_id) || {};
        const name = p.display_name || p.username || 'Frnxup member';
        const avatar = avatars[index] ? `<img src="${esc(avatars[index])}" alt="">` : esc(name.slice(0,1).toUpperCase());
        return `<div class="fx-page-supporter-row"><div class="fx-page-supporter-avatar">${avatar}</div><div class="fx-page-supporter-copy"><strong>${esc(name)}</strong><small>@${esc(p.username || 'member')} · Supporting since ${esc(FX.relative(row.created_at))}</small></div><a class="fx-page-btn fx-page-btn-soft" href="${profileUrl(row.user_id)}">Profile</a><button type="button" data-remove-supporter="${esc(row.user_id)}">Remove</button></div>`;
      }).join('');
      FXStates.loaded(host);
    } catch (error) { FXStates.fail(host, error, {retry: renderSupporters, title: 'Supporters could not be loaded'}); }
  }

  async function removeSupporter(userId, button) {
    if (!confirm('Remove this member from your Page supporters?')) return;
    button.disabled = true;
    try {
      const {error} = await FX.client.from('frnxup_page_followers').delete().eq('page_id', page.id).eq('user_id', userId);
      if (error) throw error;
      showToast('Supporter removed.');
      await Promise.all([renderSupporters(), updateSupporterCount()]);
    } catch (error) {
      button.disabled = false;
      showToast(error.message || 'The supporter could not be removed.');
    }
  }

  async function createPageInvitation(userId) {
    const {error} = await FX.client.from('frnxup_page_invitations').upsert({
      page_id: page.id, invited_user_id: userId, invited_by: FX.user.id, status: 'pending'
    }, {onConflict: 'page_id,invited_user_id'});
    if (error) throw error;
    inviteStatuses.set(userId, 'pending');
  }

  async function loadInviteCandidates() {
    const host = $('#page-invite-candidates');
    if (!host || !isOwner || !FX.user) return;
    FXStates.loading(host, {title:'Finding people to invite', message:'Loading your friends and suggested members.'});
    try {
      const [friendsResult, suggestionsResult, supportersResult, invitationsResult] = await Promise.all([
        FX.client.from('friendships').select('user_a,user_b').or(`user_a.eq.${FX.user.id},user_b.eq.${FX.user.id}`).limit(100),
        FX.client.rpc('frnxup_friend_suggestions', {p_limit:30}),
        FX.client.from('frnxup_page_followers').select('user_id').eq('page_id', page.id),
        FX.client.from('frnxup_page_invitations').select('invited_user_id,status').eq('page_id', page.id).eq('invited_by', FX.user.id)
      ]);
      if (friendsResult.error) throw friendsResult.error;
      if (suggestionsResult.error) throw suggestionsResult.error;
      if (supportersResult.error) throw supportersResult.error;
      if (invitationsResult.error) throw invitationsResult.error;

      const friendIds = [...new Set((friendsResult.data || []).map(row => row.user_a === FX.user.id ? row.user_b : row.user_a).filter(Boolean))];
      const suggestedRows = (suggestionsResult.data || []).filter(row => row?.id && row.id !== FX.user.id && !friendIds.includes(row.id));
      const allIds = [...new Set([...friendIds, ...suggestedRows.map(row => row.id)])];
      const profilesResult = allIds.length
        ? await FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', allIds)
        : {data:[], error:null};
      if (profilesResult.error) throw profilesResult.error;
      const profileMap = new Map((profilesResult.data || []).map(profile => [profile.id, profile]));
      const imageRows = await Promise.all((profilesResult.data || []).map(async profile => {
        let avatarUrl = '';
        try { avatarUrl = profile.avatar_path ? await FX.mediaUrl(profile.avatar_path) : ''; } catch (_) {}
        return [profile.id, avatarUrl];
      }));
      const avatarMap = new Map(imageRows);
      const prepare = profile => ({...profile, avatarUrl:avatarMap.get(profile.id) || ''});
      inviteGroups.friends = friendIds.map(id => profileMap.get(id)).filter(Boolean).map(prepare)
        .sort((a,b) => (a.display_name || a.username || '').localeCompare(b.display_name || b.username || ''));
      inviteGroups.suggested = suggestedRows.map(row => profileMap.get(row.id) || row).filter(profile => profile.id)
        .map(prepare);
      supportingIds = new Set((supportersResult.data || []).map(row => row.user_id));
      inviteStatuses = new Map((invitationsResult.data || []).map(row => [row.invited_user_id, row.status]));
      renderInviteCandidates();
    } catch (error) {
      FXStates.fail(host, error, {retry:loadInviteCandidates, title:'Friend suggestions could not be loaded'});
    }
  }

  function renderInviteCandidates() {
    const host = $('#page-invite-candidates');
    if (!host) return;
    const friends = inviteGroups.friends || [];
    const suggested = inviteGroups.suggested || [];
    const friendsCount = $('#page-invite-friends-count');
    const suggestedCount = $('#page-invite-suggested-count');
    if (friendsCount) friendsCount.textContent = String(friends.length);
    if (suggestedCount) suggestedCount.textContent = String(suggested.length);
    $$('[data-page-invite-group]').forEach(button => {
      const active = button.dataset.pageInviteGroup === activeInviteGroup;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const source = activeInviteGroup === 'suggested' ? suggested : friends;
    const term = inviteSearch.trim().toLowerCase();
    const visible = source.filter(profile => !term || `${profile.display_name || ''} ${profile.username || ''}`.toLowerCase().includes(term));
    if (!visible.length) {
      const message = term ? 'No matches. Try another name or username.'
        : activeInviteGroup === 'friends' ? 'Your accepted Frnxup friends will appear here. Find more people from the suggestions list.'
        : 'There are no new friend suggestions right now. Check back again soon.';
      host.innerHTML = `<div class="fx-page-invite-empty">${esc(message)}</div>`;
      FXStates.loaded(host);
      return;
    }
    host.innerHTML = visible.map(profile => {
      const name = profile.display_name || profile.username || 'Frnxup member';
      const avatar = profile.avatarUrl
        ? `<img src="${esc(profile.avatarUrl)}" alt="" loading="lazy" decoding="async">`
        : esc(name.slice(0,1).toUpperCase());
      const status = inviteStatuses.get(profile.id);
      let action = '';
      if (supportingIds.has(profile.id)) action = '<span class="fx-page-invite-state is-supporting">Supporting</span>';
      else if (status === 'pending') action = '<span class="fx-page-invite-state">Invitation sent</span>';
      else action = `<button type="button" data-page-invite-candidate="${esc(profile.id)}">Invite</button>`;
      return `<article class="fx-page-invite-person"><a class="fx-page-invite-avatar" href="${profileUrl(profile.id)}" aria-label="View ${esc(name)}'s profile">${avatar}</a><span class="fx-page-invite-person-copy"><b>${esc(name)}</b><small>@${esc(profile.username || 'member')}</small></span>${action}</article>`;
    }).join('');
    FXStates.loaded(host);
  }

  async function inviteCandidate(userId, button) {
    if (!userId || !isOwner) return;
    button.disabled = true;
    try {
      await createPageInvitation(userId);
      renderInviteCandidates();
      const profile = [...inviteGroups.friends, ...inviteGroups.suggested].find(item => item.id === userId);
      showToast(`Invitation sent to @${profile?.username || 'your friend'}.`);
    } catch (error) {
      button.disabled = false;
      showToast(error.message || 'The invitation could not be sent.');
    }
  }

  async function sendInvitation(event) {
    event.preventDefault();
    const username = $('#page-invite-username').value.trim().replace(/^@/, '').toLowerCase();
    const message = $('#page-invite-message');
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) { message.textContent = 'Enter a valid Frnxup username.'; return; }
    const submit = $('button[type="submit"]', $('#page-invite-form'));
    submit.disabled = true;
    message.textContent = 'Finding member…';
    try {
      const {data:friend, error:lookupError} = await FX.client.from('profiles').select('id,username').eq('username', username).maybeSingle();
      if (lookupError) throw lookupError;
      if (!friend) throw new Error('That Frnxup username was not found.');
      if (friend.id === FX.user.id) throw new Error('You cannot invite yourself.');
      await createPageInvitation(friend.id);
      $('#page-invite-username').value = '';
      closeModal($('#page-invite-modal'));
      renderInviteCandidates();
      showToast(`Invitation sent to @${friend.username}.`);
    } catch (error) { message.textContent = error.message || 'Invitation could not be sent.'; }
    finally { submit.disabled = false; }
  }

  function openPostModal() {
    $('#page-post-text').value = '';
    $('#page-post-media').value = '';
    $('#page-post-preview').innerHTML = '';
    $('#page-post-message').textContent = '';
    const pollBuilder = $('#poll-builder'); if (pollBuilder) pollBuilder.hidden = true;
    if ($('#poll-question')) $('#poll-question').value = '';
    const pollOptions = $('#poll-options'); if (pollOptions) pollOptions.innerHTML = '<div class="field"><label>Poll options</label><input class="poll-option" maxlength="80" placeholder="Option 1"><input class="poll-option" maxlength="80" placeholder="Option 2"></div>';
    if ($('#poll-duration')) $('#poll-duration').value = '7';
    const editor = $('#page-post-modal');
    editor.querySelectorAll('[data-fx-composer-panel]').forEach(panel => { panel.hidden = true; });
    editor.querySelector('[data-fx-composer-details]')?.setAttribute('hidden', '');
    editor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location],[data-fx-meta-background]').forEach(input => { input.value = ''; });
    const pageText = $('#page-post-text');
    if (pageText) { pageText.style.backgroundColor = '#FBF8FE'; const count = $('#page-post-content-count'); if (count) count.textContent = '0'; }
    editor.querySelectorAll('[data-post-bg]').forEach((button, index) => button.classList.toggle('is-active', index === 0));
    editor.querySelectorAll('[data-fx-tag-list]').forEach(host => { host.innerHTML = ''; });
    editor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location],[data-fx-location-input]').forEach(input => { input.value = ''; });
    editor.querySelectorAll('[data-fx-feeling]').forEach(button => button.classList.remove('is-selected'));
    const topSubmit = editor.querySelector('.fx-create-post-top-submit'); if (topSubmit) topSubmit.disabled = false;
    showModal('page-post-modal');
  }

  function previewPostMedia() {
    const host = $('#page-post-preview');
    host.innerHTML = '';
    [...$('#page-post-media').files].forEach(file => {
      const url = URL.createObjectURL(file);
      const el = document.createElement(file.type.startsWith('video/') ? 'video' : 'img');
      el.src = url;
      if (el.tagName === 'VIDEO') { el.controls = true; el.playsInline = true; }
      host.append(el);
    });
  }

  async function createPost(event) {
    event.preventDefault();
    let text = $('#page-post-text').value.trim();
    const pollActive = !!$('#poll-builder') && !$('#poll-builder').hidden;
    const pollQuestion = $('#poll-question') ? $('#poll-question').value.trim() : '';
    const pollOptions = Array.from(document.querySelectorAll('.poll-option')).map(input => input.value.trim()).filter(Boolean);
    const files = [...$('#page-post-media').files];
    const pageEditor = $('#page-post-modal');
    const composerTools = window.FXComposerTools;
    const selectedFriends = composerTools?.selectedFriends(pageEditor) || [];
    const selectedLocation = composerTools?.selectedLocation(pageEditor) || {label: $('#page-post-modal [data-fx-location-input]')?.value.trim() || '', lat: null, lon: null};
    const musicTrackId = window.FXMusicLibrary?.selectedId(pageEditor) || '';
    text = composerTools?.taggedText(text || pollQuestion || (musicTrackId ? 'Shared a soundtrack' : files.length ? 'Shared photos and videos' : ''), selectedFriends) || (text || pollQuestion || (musicTrackId ? 'Shared a soundtrack' : files.length ? 'Shared photos and videos' : ''));
    const message = $('#page-post-message');
    if (!text && !files.length && !pollActive && !musicTrackId && !selectedFriends.length) { message.textContent = 'Write something, add media, attach music or create a poll.'; return; }
    if (pollActive && (pollQuestion.length < 3 || pollOptions.length < 2)) { message.textContent = 'Add a poll question and at least two options.'; return; }
    if (text.length > 5000) { message.textContent = 'Your text and friend tags exceed the 5,000-character limit.'; return; }
    if (files.length > 20 || files.some(file => !file.type.startsWith('image/') && !file.type.startsWith('video/'))) {
      message.textContent = 'Choose up to 20 photos and videos.'; return;
    }
    const submit = $('#page-post-submit');
    const topSubmit = $('#page-post-modal .fx-create-post-top-submit');
    submit.disabled = true;
    if (topSubmit) topSubmit.disabled = true;
    message.textContent = 'Publishing your Page post…';
    let uploaded = [];
    let postId = null;
    try {
      for (const file of files) {
        const path = await FX.upload(file, 'posts');
        uploaded.push({media_path:path, media_type:file.type.startsWith('video/') ? 'video' : 'image', sort_order:uploaded.length + 1});
      }
      const first = uploaded[0] || null;
      const {data:post, error} = await FX.client.from('posts').insert({
        user_id: FX.user.id, page_id: page.id, body: text || pollQuestion || (musicTrackId ? 'Shared a soundtrack' : ''),
        media_path: first?.media_path || null, media_type: first?.media_type || null,
        visibility: 'public', status: 'published', location_label: selectedLocation.label || null, location_lat: selectedLocation.lat, location_lon: selectedLocation.lon
      }).select('id').single();
      if (error) throw error;
      postId = post.id;
      for (const item of uploaded) {
        const {error:mediaError} = await FX.client.from('post_media').insert({post_id:post.id, ...item});
        if (mediaError) throw mediaError;
      }
      if (musicTrackId) {
        const {error:musicError} = await FX.client.from('post_music').insert({post_id:post.id,track_id:musicTrackId,added_by:FX.user.id});
        if (musicError) throw new Error(musicError.message + '. Ensure the Frnxup Music Library migration has been run and this track is licensed for Page posts.');
      }
      if (pollActive) {
        const expiresAt = new Date(Date.now() + Number($('#poll-duration').value || 7) * 86400000).toISOString();
        const {error:pollError} = await FX.client.from('post_polls').insert({post_id:post.id, question:pollQuestion, options:pollOptions, expires_at:expiresAt});
        if (pollError) throw pollError;
      }
      if (selectedFriends.length) await composerTools.savePostTags(post.id, selectedFriends);
      closeModal($('#page-post-modal'));
      $('#page-post-form').reset();
      composerTools?.reset(pageEditor);
      window.FXMusicLibrary?.clear(pageEditor);
      $('#page-post-preview').innerHTML = '';
      showToast(pollActive ? 'Your Page poll has been published.' : 'Your Page post has been published.');
      updateTabUI('all');
      const url = new URL(location.href); url.searchParams.set('tab', 'all');
      history.pushState({frnxupPageTab:'all'}, '', `${url.pathname}${url.search}`);
      renderFeed('all');
    } catch (error) {
      if (postId) await FX.client.from('posts').delete().eq('id', postId);
      if (uploaded.length) await FX.client.storage.from('frnxup-media').remove(uploaded.map(item => item.media_path));
      message.textContent = error.message || 'Your post could not be published. Your text has been kept.';
    } finally { submit.disabled = false; if (topSubmit) topSubmit.disabled = false; }
  }

  function openEditPost(postId) {
    const post = postCache.get(postId);
    if (!post) { showToast('This post is no longer available. Refresh the Page.'); return; }
    $('#edit-post-id').value = post.id;
    $('#edit-post-text').value = post.body || '';
    $('#page-post-edit-message').textContent = '';
    showModal('page-post-edit-modal');
  }

  async function saveEditedPost(event) {
    event.preventDefault();
    const postId = $('#edit-post-id').value;
    const body = $('#edit-post-text').value.trim();
    const message = $('#page-post-edit-message');
    const cached = postCache.get(postId);
    if (!cached) { message.textContent = 'The post is no longer available. Refresh and try again.'; return; }
    if (!body && !cached.media_path && !(cached.media?.length)) { message.textContent = 'A post must contain text or media.'; return; }
    const submit = $('button[type="submit"]', $('#page-post-edit-form'));
    submit.disabled = true;
    message.textContent = 'Saving post…';
    try {
      const {error} = await FX.client.from('posts').update({body}).eq('id', postId).eq('page_id', page.id).eq('user_id', FX.user.id);
      if (error) throw error;
      closeModal($('#page-post-edit-modal'));
      showToast('Post updated.');
      await renderFeed(activeTab);
    } catch (error) { message.textContent = error.message || 'The post could not be updated.'; }
    finally { submit.disabled = false; }
  }

  async function deletePost(postId, button) {
    if (!confirm('Delete this Page post? This cannot be undone.')) return;
    button.disabled = true;
    const post = postCache.get(postId);
    try {
      const paths = (post?.media || []).map(item => item.media_path).filter(Boolean);
      if (post?.media_path) paths.push(post.media_path);
      const {error} = await FX.client.from('posts').delete().eq('id', postId).eq('page_id', page.id).eq('user_id', FX.user.id);
      if (error) throw error;
      if (paths.length) {
        const uniquePaths = [...new Set(paths)];
        const {error:storageError} = await FX.client.storage.from('frnxup-media').remove(uniquePaths);
        if (storageError) console.warn('Page post media cleanup failed:', storageError.message);
      }
      showToast('Page post deleted.');
      await renderFeed(activeTab);
    } catch (error) {
      button.disabled = false;
      showToast(error.message || 'The Page post could not be deleted.');
    }
  }

  async function loadInsights() {
    const host = $('#page-insights-content');
    FXStates.loading(host, {title: 'Loading Page insights', message: 'Preparing a summary of this Page.'});
    try {
      const [postsResult, supportersResult, latestResult] = await Promise.all([
        FX.client.from('posts').select('id', {count: 'exact', head: true}).eq('page_id', page.id).eq('status', 'published'),
        FX.client.rpc('frnxup_page_follower_count', {p_page_id: page.id}),
        FX.client.from('posts').select('created_at').eq('page_id', page.id).eq('status', 'published').order('created_at', {ascending: false}).limit(1).maybeSingle()
      ]);
      if (postsResult.error) throw postsResult.error;
      if (supportersResult.error) throw supportersResult.error;
      if (latestResult.error) throw latestResult.error;
      const supporterCount = Number(supportersResult.data || 0);
      const postCount = Number(postsResult.count || 0);
      const latestText = latestResult.data?.created_at ? FX.relative(latestResult.data.created_at) : 'No posts yet';
      host.innerHTML = `
        <div class="fx-page-insight-tile"><small>SUPPORTERS</small><strong>${supporterCount.toLocaleString()}</strong></div>
        <div class="fx-page-insight-tile"><small>PUBLISHED POSTS</small><strong>${postCount.toLocaleString()}</strong></div>
        <div class="fx-page-insight-tile"><small>PAGE STATUS</small><strong>${page.visibility_mode === 'hidden' ? 'Hidden' : page.status === 'active' ? 'Public' : 'Paused'}</strong></div>
        <div class="fx-page-insight-tile"><small>PRIMARY SUPPORT PAGE</small><strong>${page.is_primary ? 'Yes' : 'No'}</strong></div>
        <p class="fx-page-insight-foot">Page created ${esc(FX.relative(page.created_at))}. Latest published post: ${esc(latestText)}. These figures come from your saved Page records.</p>`;
      FXStates.loaded(host);
    } catch (error) {
      FXStates.fail(host, error, {retry: loadInsights, title: 'Page insights could not be loaded'});
    }
  }

  function bindModalClosers() {
    $$('.fx-page-modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', event => { if (event.target === backdrop) closeModal(backdrop); });
    });
    $$('[data-close-modal]').forEach(button => button.addEventListener('click', () => closeModal(button.closest('.fx-page-modal-backdrop'))));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        $$('.fx-page-modal-backdrop:not([hidden])').forEach(closeModal);
      }
    });
  }

  function bindActions() {
    $('#page-support-button').addEventListener('click', toggleSupport);
    $('#page-share-button').addEventListener('click', sharePage);
    $('#page-create-post-button').addEventListener('click', openPostModal);
    $('#page-composer-open').addEventListener('click', openPostModal);
    $('#add-poll-option')?.addEventListener('click', () => { const fields = document.querySelectorAll('#page-post-form .poll-option'); if (fields.length >= 6) return showToast('A poll can have up to six options.'); const input = document.createElement('input'); input.className = 'poll-option'; input.maxLength = 80; input.placeholder = `Option ${fields.length + 1}`; $('#poll-options').append(input); });
    $('#page-edit-button').addEventListener('click', openEditPage);
    $('#page-change-cover').addEventListener('click', () => $('#page-cover-input').click());
    $('#page-change-avatar').addEventListener('click', () => $('#page-avatar-input').click());
    $('#page-cover-input').addEventListener('change', event => uploadPageImage(event.target.files?.[0], 'pages-cover', 'cover_path', 'page-cover-image', 'page-cover-placeholder'));
    $('#page-avatar-input').addEventListener('change', event => uploadPageImage(event.target.files?.[0], 'pages-avatar', 'avatar_path', 'page-avatar-image', 'page-avatar-fallback'));
    $('#page-edit-form').addEventListener('submit', savePageDetails);
    $('#page-settings-button').addEventListener('click', openSettings);
    $('#page-settings-form').addEventListener('submit', saveSettings);
    $('#page-primary-button').addEventListener('click', makePrimary);
    $('#page-switch-personal-button').addEventListener('click', () => { FX.setActivePage(null); location.href = '/Dashboard/index.html'; });
    $('#page-manage-supporters-button').addEventListener('click', () => { showModal('page-supporters-modal'); renderSupporters(); });
    $('#page-invite-button').addEventListener('click', () => {
      $('#page-invite-discovery')?.scrollIntoView({behavior:'smooth', block:'start'});
      activeInviteGroup = 'friends';
      renderInviteCandidates();
    });
    $('#page-manual-invite-button').addEventListener('click', () => {
      $('#page-invite-message').textContent = '';
      $('#page-invite-username').value = '';
      showModal('page-invite-modal');
    });
    $('#page-invite-form').addEventListener('submit', sendInvitation);
    $('#page-invite-candidates').addEventListener('click', event => {
      const button = event.target.closest('[data-page-invite-candidate]');
      if (button) inviteCandidate(button.dataset.pageInviteCandidate, button);
    });
    $$('[data-page-invite-group]').forEach(button => button.addEventListener('click', () => {
      activeInviteGroup = button.dataset.pageInviteGroup;
      renderInviteCandidates();
    }));
    $('#page-invite-search').addEventListener('input', event => {
      inviteSearch = event.target.value || '';
      renderInviteCandidates();
    });
    $('#page-post-media').addEventListener('change', previewPostMedia);
    $('#page-post-form').addEventListener('submit', createPost);
    $('#page-post-edit-form').addEventListener('submit', saveEditedPost);

    $('#page-feed').addEventListener('click', async event => {
      const comment = event.target.closest('[data-comment], [data-page-post-comment]');
      if (comment) {
        const postId = comment.dataset.comment || comment.dataset.pagePostComment;
        if (!window.FrnxupComments) { showToast('Comments are unavailable. Refresh and try again.'); return; }
        window.FrnxupComments.openModal({type:'post', contextId:postId, title:'Page post comments'});
        return;
      }
      const share = event.target.closest('[data-share], [data-send]');
      if (share) {
        const postId = share.dataset.share || share.dataset.send;
        const url = `${location.origin}/Posts/view.html?id=${encodeURIComponent(postId)}`;
        try {
          if (share.hasAttribute('data-send') && navigator.share) await navigator.share({title:'Frnxup post',text:'Check out this Page post on Frnxup',url});
          else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); showToast('Post link copied.'); }
          else window.prompt('Copy this post link', url);
        } catch (error) { if (error?.name !== 'AbortError') showToast('The post link could not be shared.'); }
        return;
      }
      const edit = event.target.closest('[data-edit-page-post]');
      if (edit) { openEditPost(edit.dataset.editPagePost); return; }
      const remove = event.target.closest('[data-delete-page-post]');
      if (remove) deletePost(remove.dataset.deletePagePost, remove);
    });
    bindModalClosers();
  }

  async function init() {
    try {
      const loadedPage = await fetchPage();
      if (!loadedPage) return;
      renderPageDetails();
      await loadPageImages();
      updatePrimaryControls();
      bindActions();
      bindTabs();
      const supportTask = loadSupportState().catch(error => {
        showToast(error.message || 'Your Page support status could not be checked.');
        updateSupportButton();
      });
      const inviteTask = isOwner ? loadInviteCandidates() : Promise.resolve();
      await Promise.all([supportTask, renderFeed(activeTab), inviteTask]);
      if (isOwner) {
        const panel = params.get('panel');
        if (panel === 'insights') { showModal('page-insights-modal'); await loadInsights(); }
        else if (panel === 'settings') openSettings();
        else if (panel === 'invite') $('#page-invite-discovery')?.scrollIntoView({behavior:'smooth', block:'start'});
      }
    } catch (error) {
      const host = $('#page-feed');
      $('#page-name').textContent = 'Page unavailable';
      FXStates.fail(host, error, {retry: init, title: 'Frnxup Page could not be opened'});
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
