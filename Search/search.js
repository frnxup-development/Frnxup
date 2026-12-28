(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const input = $('fx-search-input');
  const recentKey = 'frnxup_search_recent_v1';
  const maxRecent = 8;
  const state = { category: 'all', term: '', results: null, debounce: 0, viewId: 0, user: null, trending: { reels: [], content: [] } };

  const esc = (value) => window.FX?.esc ? FX.esc(String(value ?? '')) : String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const likeValue = (term) => `%${String(term).replace(/[\\%_]/g, '\\$&')}%`;
  const notify = (message) => {
    if (window.FX?.toast) FX.toast(message);
    else { const toast = $('fx-toast'); if (toast) { toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2600); } }
  };
  const avatarMarkup = (row, imageUrl, sizeClass = '') => `<span class="fx-result-avatar ${sizeClass}"><span class="fx-avatar-fallback" role="img" aria-label="Frnxup default avatar"></span>${imageUrl ? `<img class="fx-avatar-photo" src="${esc(imageUrl)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</span>`;
  const getMediaUrl = async (path) => { if (!path || !window.FX?.mediaUrl) return ''; try { return await FX.mediaUrl(path); } catch (_) { return ''; } };
  const byId = (rows) => new Map((rows || []).map((row) => [String(row.id), row]));

  function readRecent() {
    try { const rows = JSON.parse(localStorage.getItem(recentKey) || '[]'); return Array.isArray(rows) ? rows.filter((x) => typeof x === 'string').slice(0, maxRecent) : []; }
    catch (_) { return []; }
  }
  function writeRecent(rows) { try { localStorage.setItem(recentKey, JSON.stringify(rows.slice(0, maxRecent))); } catch (_) {} }
  function renderRecent() {
    const rows = readRecent();
    $('fx-recent-section').hidden = !rows.length;
    $('fx-recent-list').innerHTML = rows.map((term) => `<span class="fx-recent-chip"><button type="button" data-use-recent="${esc(term)}" aria-label="Search ${esc(term)} again"><span aria-hidden="true">⌕</span><span>${esc(term)}</span></button><button type="button" data-remove-recent="${esc(term)}" aria-label="Remove ${esc(term)} from recent searches">×</button></span>`).join('');
  }
  function saveRecent(term) {
    const clean = term.trim();
    if (clean.length < 2) return;
    const rows = [clean, ...readRecent().filter((value) => value.toLowerCase() !== clean.toLowerCase())].slice(0, maxRecent);
    writeRecent(rows); renderRecent();
  }

  function setHomeVisible(show) {
    $('fx-search-home').hidden = !show;
    $('fx-search-results').hidden = show;
  }
  function setSearchBusy(busy) {
    $('fx-search-submit').disabled = !!busy;
    $('fx-search-submit').classList.toggle('is-loading', !!busy);
  }
  function setClearVisibility() { $('fx-search-clear').hidden = !input.value; }
  function syncCategoryUI() {
    document.querySelectorAll('[data-search-shortcut]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.searchShortcut === state.category ? 'true' : 'false'));
    document.querySelectorAll('[data-search-filter]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.searchFilter === state.category ? 'true' : 'false'));
  }
  const categoryPlaceholder = (category) => ({friends:'Search friends by name or username…',rooms:'Search public Rooms…',creators:'Search Frnxup Creators…',reels:'Search Reels and video captions…',content:'Search posts and community content…',pages:'Search Frnxup Pages…'})[category] || 'Search friends, creators, Rooms, Reels and content…';

  async function loadCircleSuggestions() {
    const host = $('fx-circle-suggestions');
    try {
      const { data, error } = await FX.client.rpc('frnxup_friend_suggestions', { p_limit: 10 });
      if (error) throw error;
      const suggestions = (data || []).filter((person) => person.id && String(person.id) !== String(FX.user.id)).slice(0, 10);
      if (!suggestions.length) { host.innerHTML = '<div class="fx-search-empty">Your Frnxup Circle is growing. Check back for new people to connect with.</div>'; return; }
      const ids = suggestions.map((person) => person.id);
      const [profileResult, friendState] = await Promise.all([fetchProfiles(ids), loadFriendState(ids)]);
      const profiles = byId(profileResult);
      const cards = await Promise.all(suggestions.map(async (suggestion) => {
        const profile = { ...suggestion, ...(profiles.get(String(suggestion.id)) || {}) };
        const image = await getMediaUrl(profile.avatar_path);
        const relationship = friendState.get(String(profile.id));
        return `<article class="fx-circle-card"><a class="fx-circle-profile-link" href="/Dashboard/profile.html?id=${encodeURIComponent(profile.id)}" aria-label="View ${esc(profile.display_name || profile.username || 'Frnxup member')} profile">${avatarMarkup(profile, image, 'fx-circle-avatar')}</a><b class="fx-circle-name">${esc(profile.display_name || profile.username || 'Frnxup member')}</b><small class="fx-circle-meta">${Number(profile.mutual_friends || 0) ? `${Number(profile.mutual_friends)} mutual ${Number(profile.mutual_friends) === 1 ? 'friend' : 'friends'}` : `@${esc(profile.username || 'member')}`}</small><a class="fx-circle-profile-action" href="/Dashboard/profile.html?id=${encodeURIComponent(profile.id)}">Profile</a>${friendButton(profile.id, relationship)}</article>`;
      }));
      host.innerHTML = cards.join('');
    } catch (error) {
      console.warn('Your Frnxup Circle could not be loaded:', error?.message || error);
      host.innerHTML = '<div class="fx-search-empty">Your Frnxup Circle suggestions are temporarily unavailable. Please try again later.</div>';
    }
  }

  async function fetchProfiles(ids) {
    const cleanIds = [...new Set((ids || []).filter(Boolean).map(String))];
    if (!cleanIds.length) return [];
    const { data, error } = await FX.client.from('profiles').select('id,username,display_name,avatar_path,is_verified,profile_visibility,account_status').in('id', cleanIds).eq('account_status', 'active');
    if (error) throw error;
    return data || [];
  }

  async function loadFriendState(ids) {
    const cleanIds = [...new Set((ids || []).filter(Boolean).map(String))];
    const result = new Map();
    if (!cleanIds.length) return result;
    const [friends, requests] = await Promise.all([
      FX.client.from('friendships').select('user_a,user_b').or(`user_a.eq.${FX.user.id},user_b.eq.${FX.user.id}`),
      FX.client.from('friend_requests').select('id,sender_id,receiver_id').eq('status', 'pending').or(`sender_id.eq.${FX.user.id},receiver_id.eq.${FX.user.id}`)
    ]);
    if (friends.error) throw friends.error;
    if (requests.error) throw requests.error;
    const friendIds = new Set((friends.data || []).map((row) => String(row.user_a) === String(FX.user.id) ? String(row.user_b) : String(row.user_a)));
    const pending = new Map();
    (requests.data || []).forEach((row) => pending.set(String(row.sender_id) === String(FX.user.id) ? String(row.receiver_id) : String(row.sender_id), row));
    cleanIds.forEach((id) => {
      if (friendIds.has(id)) result.set(id, { kind: 'friend' });
      else if (pending.has(id)) {
        const request = pending.get(id);
        result.set(id, { kind: request.sender_id === FX.user.id ? 'sent' : 'received', requestId: request.id });
      } else result.set(id, { kind: 'none' });
    });
    return result;
  }

  function friendButton(id, relationship) {
    const status = relationship?.kind || 'none';
    if (status === 'friend') return '<button class="fx-add-friend is-secondary" type="button" disabled>Friends ✓</button>';
    if (status === 'sent') return `<button class="fx-add-friend is-secondary" type="button" data-fx-cancel-request="${esc(relationship.requestId)}" data-fx-target-id="${esc(id)}">Cancel request</button>`;
    if (status === 'received') return `<button class="fx-add-friend" type="button" data-fx-accept-request="${esc(relationship.requestId)}">Accept</button>`;
    return `<button class="fx-add-friend" type="button" data-fx-add-friend="${esc(id)}">Add friend</button>`;
  }

  async function searchMembers(term) {
    const pattern = likeValue(term);
    const [byName, byUsername] = await Promise.all([
      FX.client.from('profiles').select('id,username,display_name,avatar_path,is_verified,profile_visibility,account_status').eq('account_status', 'active').eq('profile_visibility', 'public').neq('id', FX.user.id).ilike('display_name', pattern).order('display_name').limit(16),
      FX.client.from('profiles').select('id,username,display_name,avatar_path,is_verified,profile_visibility,account_status').eq('account_status', 'active').eq('profile_visibility', 'public').neq('id', FX.user.id).ilike('username', pattern).order('username').limit(16)
    ]);
    if (byName.error) throw byName.error;
    if (byUsername.error) throw byUsername.error;
    return [...new Map([...(byName.data || []), ...(byUsername.data || [])].map((row) => [String(row.id), row])).values()].slice(0, 16);
  }

  async function searchRooms(term) {
    const pattern = likeValue(term);
    const [byName, byDescription] = await Promise.all([
      FX.client.from('rooms').select('id,name,description,category,visibility,status,member_count,created_by,avatar_path').eq('status', 'active').eq('visibility', 'public').ilike('name', pattern).order('member_count', { ascending: false }).limit(12),
      FX.client.from('rooms').select('id,name,description,category,visibility,status,member_count,created_by,avatar_path').eq('status', 'active').eq('visibility', 'public').ilike('description', pattern).order('member_count', { ascending: false }).limit(12)
    ]);
    if (byName.error) throw byName.error;
    if (byDescription.error) throw byDescription.error;
    return [...new Map([...(byName.data || []), ...(byDescription.data || [])].map((row) => [String(row.id), row])).values()].slice(0, 12);
  }

  async function searchPages(term) {
    const pattern = likeValue(term);
    const [byName, bySlug] = await Promise.all([
      FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').ilike('name', pattern).order('created_at', { ascending: false }).limit(16),
      FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').ilike('slug', pattern).order('created_at', { ascending: false }).limit(16)
    ]);
    if (byName.error) throw byName.error;
    if (bySlug.error) throw bySlug.error;
    return [...new Map([...(byName.data || []), ...(bySlug.data || [])].map((row) => [String(row.id), row])).values()].slice(0, 20);
  }

  async function searchPosts(term, onlyReels = false) {
    let query = FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,status,created_at').eq('status', 'published').eq('visibility', 'public').ilike('body', likeValue(term)).order('created_at', { ascending: false }).limit(24);
    if (onlyReels) query = query.eq('media_type', 'video');
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async function searchCreators(term, members, matchingPages) {
    const memberIds = (members || []).map((member) => member.id);
    let byOwners = { data: [], error: null };
    if (memberIds.length) {
      byOwners = await FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').in('owner_user_id', memberIds).eq('status', 'active').eq('visibility_mode', 'public').eq('is_primary', true).limit(16);
      if (byOwners.error) throw byOwners.error;
    }
    return [...new Map([...(matchingPages || []).filter((page) => page.is_primary), ...(byOwners.data || [])].map((page) => [String(page.id), page])).values()].slice(0, 16);
  }

  async function enrichPosts(posts) {
    if (!posts?.length) return [];
    const ids = posts.map((post) => post.id);
    const userIds = [...new Set(posts.map((post) => post.user_id).filter(Boolean))];
    const pageIds = [...new Set(posts.map((post) => post.page_id).filter(Boolean))];
    const [profiles, pages, mediaResult, reactionResult, commentResult, viewResult] = await Promise.all([
      userIds.length ? fetchProfiles(userIds) : [],
      pageIds.length ? FX.client.from('frnxup_pages').select('id,name,slug,avatar_path,owner_user_id').in('id', pageIds) : Promise.resolve({ data: [], error: null }),
      FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true }),
      FX.client.from('post_reactions').select('post_id').in('post_id', ids),
      FX.client.from('post_comments').select('post_id').eq('status', 'published').in('post_id', ids),
      FX.client.from('frnxup_reel_views').select('post_id').in('post_id', ids)
    ]);
    if (pages.error) throw pages.error;
    if (mediaResult.error) throw mediaResult.error;
    if (reactionResult.error) throw reactionResult.error;
    if (commentResult.error) throw commentResult.error;
    const profileMap = byId(profiles);
    const pageMap = byId(pages.data || []);
    const mediaMap = new Map();
    (mediaResult.data || []).forEach((row) => { if (!mediaMap.has(row.post_id)) mediaMap.set(row.post_id, []); mediaMap.get(row.post_id).push(row); });
    const metric = new Map();
    const add = (rows, key, weight) => (rows || []).forEach((row) => metric.set(String(row.post_id), (metric.get(String(row.post_id)) || 0) + weight));
    add(reactionResult.data, 'post_id', 1);
    add(commentResult.data, 'post_id', 2);
    if (!viewResult.error) add(viewResult.data, 'post_id', 0.25);
    const hydrated = await Promise.all(posts.map(async (post) => {
      const profile = profileMap.get(String(post.user_id));
      const page = post.page_id ? pageMap.get(String(post.page_id)) : null;
      const profileIsPublic = profile?.profile_visibility === 'public';
      const media = mediaMap.get(post.id) || [];
      const chosen = media[0] || (post.media_path ? { media_path: post.media_path, media_type: post.media_type } : null);
      const [avatarUrl, mediaUrl] = await Promise.all([getMediaUrl(page?.avatar_path || (profileIsPublic ? profile?.avatar_path : null)), getMediaUrl(chosen?.media_path)]);
      return { ...post, author: page?.name || (profileIsPublic ? profile?.display_name || profile?.username : 'Frnxup member'), handle: profileIsPublic ? profile?.username || page?.slug || 'member' : page?.slug || 'member', authorId: post.user_id, authorUrl: page ? `/Pages/view.html?slug=${encodeURIComponent(page.slug)}` : (profileIsPublic ? `/Dashboard/profile.html?id=${encodeURIComponent(post.user_id)}` : ''), avatarUrl, mediaType: chosen?.media_type || post.media_type, mediaUrl, trendScore: metric.get(String(post.id)) || 0 };
    }));
    return hydrated.sort((a, b) => b.trendScore - a.trendScore || Date.parse(b.created_at) - Date.parse(a.created_at));
  }

  async function loadRoomMembership(roomRows) {
    const ids = (roomRows || []).map((room) => room.id);
    if (!ids.length) return new Map();
    const { data, error } = await FX.client.from('room_members').select('room_id,status').eq('user_id', FX.user.id).in('room_id', ids);
    if (error) throw error;
    return new Map((data || []).map((row) => [String(row.room_id), row.status]));
  }

  async function loadSupportMembership(pages) {
    const result = new Map();
    await Promise.all((pages || []).map(async (page) => {
      try {
        const { data, error } = await FX.client.rpc('frnxup_is_page_follower', { p_page_id: page.id });
        if (error) throw error;
        result.set(String(page.id), !!data);
      } catch (error) {
        console.warn('Creator support status could not be checked:', error?.message || error);
        result.set(String(page.id), false);
      }
    }));
    return result;
  }

  function resultSection(title, key, rows, body) {
    if (!rows?.length) return '';
    return `<section class="fx-result-group" data-result-group="${key}"><div class="fx-result-group-head"><h2>${title}</h2><span>${rows.length} ${rows.length === 1 ? 'result' : 'results'}</span></div><div class="fx-result-list">${body}</div></section>`;
  }

  async function renderPeopleResults(rows) {
    if (!rows.length) return '';
    const ids = rows.map((row) => row.id);
    const [friendState, profileRows] = await Promise.all([loadFriendState(ids), Promise.resolve(rows)]);
    const html = await Promise.all(profileRows.map(async (person) => {
      const image = await getMediaUrl(person.avatar_path);
      const rel = friendState.get(String(person.id));
      return `<article class="fx-result-row">${avatarMarkup(person, image)}<div class="fx-result-copy"><b>${esc(person.display_name || person.username)}</b><small>@${esc(person.username || 'member')} ${person.is_verified ? '<span class="fx-verified-mark" title="Verified">✓</span>' : ''}</small></div><div class="fx-result-actions"><a class="fx-result-link" href="/Dashboard/profile.html?id=${encodeURIComponent(person.id)}">Profile</a>${friendButton(person.id, rel)}</div></article>`;
    }));
    return html.join('');
  }

  async function renderCreatorResults(pages) {
    if (!pages.length) return '';
    const ownerIds = [...new Set(pages.map((page) => page.owner_user_id).filter(Boolean))];
    const [profiles, supported] = await Promise.all([fetchProfiles(ownerIds), loadSupportMembership(pages)]);
    const profileMap = byId(profiles);
    const html = await Promise.all(pages.map(async (page) => {
      const owner = profileMap.get(String(page.owner_user_id)) || {};
      const ownerProfileIsPublic = owner.profile_visibility === 'public';
      const display = ownerProfileIsPublic ? owner.display_name || owner.username || page.name : page.name;
      const image = await getMediaUrl(page.avatar_path || (ownerProfileIsPublic ? owner.avatar_path : null));
      const isOwner = String(page.owner_user_id) === String(FX.user.id);
      const isSupported = supported.get(String(page.id));
      const count = page.follower_count_visible ? await FX.client.rpc('frnxup_page_follower_count', { p_page_id: page.id }).then((r) => r.error ? null : r.data) : null;
      return `<article class="fx-result-row">${avatarMarkup({ name: display }, image)}<div class="fx-result-copy"><b>${esc(display)} <span class="fx-creator-label">✦ Frnxup Creator</span></b><small>@${esc(ownerProfileIsPublic ? owner.username || page.slug : page.slug)} · ${esc(page.name)}</small>${count !== null && count !== undefined ? `<small>${Number(count).toLocaleString()} supporters</small>` : ''}</div><div class="fx-result-actions"><a class="fx-result-link" href="/Pages/view.html?slug=${encodeURIComponent(page.slug)}">View</a>${isOwner ? '<button class="fx-support-action" type="button" disabled>Your Page</button>' : `<button class="fx-support-action ${isSupported ? 'is-supporting' : ''}" type="button" data-fx-support-page="${esc(page.id)}" data-fx-supported="${isSupported ? '1' : '0'}">${isSupported ? 'Supporting ✓' : 'Support'}</button>`}</div></article>`;
    }));
    return html.join('');
  }

  async function renderRoomResults(rooms, membership) {
    const cards = await Promise.all(rooms.map(async (room) => {
      const image = await getMediaUrl(room.avatar_path);
      const status = membership.get(String(room.id));
      let action = `<button class="fx-room-action" type="button" data-fx-join-room="${esc(room.id)}">Join Room</button>`;
      if (status === 'active') action = '<button class="fx-room-action is-secondary" type="button" disabled>Joined ✓</button>';
      else if (status === 'pending') action = '<button class="fx-room-action is-secondary" type="button" disabled>Request pending</button>';
      else if (status === 'removed' || status === 'banned') action = '<button class="fx-room-action is-secondary" type="button" disabled>Unavailable</button>';
      return `<article class="fx-result-row">${avatarMarkup({ name: room.name }, image)}<div class="fx-result-copy"><b>${esc(room.name)}</b><small>${esc(room.category || 'Community')} · ${Number(room.member_count || 0).toLocaleString()} members</small><p>${esc(room.description || 'A public Frnxup Room.')}</p></div><div class="fx-result-actions"><a class="fx-result-link" href="/Rooms/view.html?id=${encodeURIComponent(room.id)}">Open</a>${action}</div></article>`;
    }));
    return cards.join('');
  }

  async function renderPageResults(pages) {
    if (!pages.length) return '';
    const html = await Promise.all(pages.map(async (page) => {
      const image = await getMediaUrl(page.avatar_path);
      return `<article class="fx-result-row">${avatarMarkup({ name: page.name }, image)}<div class="fx-result-copy"><b>${esc(page.name)}</b><small>${esc(page.category || 'Frnxup Page')} · /${esc(page.slug)}</small><p>${esc(page.about || 'Discover this Frnxup Page.')}</p></div><div class="fx-result-actions"><a class="fx-result-link" href="/Pages/view.html?slug=${encodeURIComponent(page.slug)}">Open Page</a></div></article>`;
    }));
    return html.join('');
  }

  function renderPostCards(posts, kind) {
    return posts.map((post, index) => {
      const isReel = kind === 'reels' || post.mediaType === 'video';
      const link = isReel ? `/Reels/index.html?post=${encodeURIComponent(post.id)}` : `/index.html#fx-post-${encodeURIComponent(post.id)}`;
      const thumb = post.mediaUrl ? (isReel ? `<video src="${esc(post.mediaUrl)}" muted playsinline preload="metadata"></video>` : `<img src="${esc(post.mediaUrl)}" alt="" loading="lazy" decoding="async">`) : '';
      const media = post.mediaType ? `<a class="fx-search-media-thumb" href="${link}" aria-label="Open ${isReel ? 'Reel' : 'post'}">${thumb}<span class="fx-search-play">${isReel ? '▶' : '↗'}</span><span class="fx-search-rank">${index < 3 ? `#${index + 1} Trending` : (isReel ? 'Reel' : 'Post')}</span></a>` : '';
      const copy = `<div class="fx-search-card-copy"><b>${esc(post.author)}${isReel ? ' · Reel' : ''}</b><small>${esc(post.handle.startsWith('@') ? post.handle : `@${post.handle}`)} · ${new Date(post.created_at).toLocaleDateString()}</small><p>${esc(post.body || (isReel ? 'Watch this trending Reel.' : 'Shared with the Frnxup community.'))}</p><a class="fx-search-post-open" href="${link}">${isReel ? 'Watch Reel' : 'Open post'} ↗</a></div>`;
      if (media) return `<article class="fx-search-media-card">${media}${copy}</article>`;
      return `<article class="fx-search-post-card">${copy}</article>`;
    }).join('');
  }

  function renderResultGroups(data) {
    const groups = [];
    const category = state.category;
    if (category === 'all' || category === 'friends') groups.push(resultSection('Friends', 'friends', data.people, data.peopleHtml));
    if (category === 'all' || category === 'rooms') groups.push(resultSection('Rooms', 'rooms', data.rooms, data.roomsHtml));
    if (category === 'all' || category === 'creators') groups.push(resultSection('Frnxup Creators', 'creators', data.creators, data.creatorsHtml));
    if (category === 'all' || category === 'reels') groups.push(resultSection('Trending Reels', 'reels', data.reels, renderPostCards(data.reels, 'reels')));
    if (category === 'all' || category === 'content') groups.push(resultSection('Content', 'content', data.content, renderPostCards(data.content, 'content')));
    if (category === 'all' || category === 'pages') groups.push(resultSection('Pages', 'pages', data.pages, data.pagesHtml));
    const visible = groups.filter(Boolean).join('');
    $('fx-search-result-groups').innerHTML = visible || '<div class="fx-search-empty">No matches found. Try a different name, Room, creator or topic.</div>';
    $('fx-results-title').textContent = state.term ? `Results for “${state.term}”` : `Explore ${category === 'all' ? 'Frnxup' : category === 'creators' ? 'Frnxup Creators' : category}`;
    $('fx-results-subtitle').textContent = state.term ? (category === 'all' ? 'Friends, Rooms, Creators, Reels, content and Pages matching your search.' : `Showing ${category} results matching your search.`) : 'Discover public people, communities and content across Frnxup.';
  }

  async function runSearch(term, category = state.category) {
    const clean = term.trim();
    if (clean.length < 2) { state.viewId += 1; state.term = ''; state.results = null; setSearchBusy(false); setHomeVisible(true); return; }
    const viewId = ++state.viewId;
    state.term = clean;
    state.category = category;
    syncCategoryUI();
    input.placeholder = categoryPlaceholder(category);
    setHomeVisible(false);
    setSearchBusy(true);
    $('fx-search-result-groups').innerHTML = '<div class="fx-search-loading">Searching Frnxup…</div>';
    try {
      const needPeople = category === 'all' || category === 'friends' || category === 'creators';
      const [people, rooms, pages, posts] = await Promise.all([
        needPeople ? searchMembers(clean) : Promise.resolve([]),
        category === 'all' || category === 'rooms' ? searchRooms(clean) : Promise.resolve([]),
        category === 'all' || category === 'pages' || category === 'creators' ? searchPages(clean) : Promise.resolve([]),
        category === 'all' || category === 'reels' || category === 'content' ? searchPosts(clean) : Promise.resolve([])
      ]);
      const creators = (category === 'all' || category === 'creators') ? await searchCreators(clean, people, pages) : [];
      const reels = posts.filter((post) => post.media_type === 'video');
      const content = posts.filter((post) => post.media_type !== 'video');
      const [roomMembership, enhancedPosts] = await Promise.all([
        rooms.length ? loadRoomMembership(rooms) : new Map(),
        (reels.length || content.length) ? enrichPosts([...reels, ...content]) : []
      ]);
      const finalReels = enhancedPosts.filter((post) => post.mediaType === 'video').slice(0, 8);
      const finalContent = enhancedPosts.filter((post) => post.mediaType !== 'video').slice(0, 8);
      const [peopleHtml, creatorsHtml, pagesHtml] = await Promise.all([
        renderPeopleResults(people),
        renderCreatorResults(creators),
        renderPageResults(pages)
      ]);
      if (viewId !== state.viewId) return;
      state.results = {
        people, rooms, pages, creators, reels: finalReels, content: finalContent,
        peopleHtml, creatorsHtml, pagesHtml,
        roomsHtml: await renderRoomResults(rooms, roomMembership)
      };
      renderResultGroups(state.results);
      saveRecent(clean);
    } catch (error) {
      if (viewId !== state.viewId) return;
      console.error('Frnxup search failed:', error);
      $('fx-search-result-groups').innerHTML = `<div class="fx-search-error">Search could not be completed. ${esc(error?.message || 'Please check your connection and try again.')}</div>`;
    } finally { if (viewId === state.viewId) setSearchBusy(false); }
  }

  async function browseCategory(category) {
    const viewId = ++state.viewId;
    setSearchBusy(false);
    state.category = category;
    state.term = '';
    setHomeVisible(false);
    $('fx-results-title').textContent = category === 'all' ? 'Explore Frnxup' : `Explore ${category === 'creators' ? 'Frnxup Creators' : category}`;
    $('fx-results-subtitle').textContent = 'Discover public people, communities and content across Frnxup.';
    $('fx-search-result-groups').innerHTML = '<div class="fx-search-loading">Loading discoveries…</div>';
    syncCategoryUI();
    try {
      const blank = { people: [], rooms: [], pages: [], creators: [], reels: [], content: [], peopleHtml: '', creatorsHtml: '', pagesHtml: '', roomsHtml: '' };
      if (category === 'all') { if (viewId === state.viewId) setHomeVisible(true); return; }
      if (category === 'reels' || category === 'content') {
        blank[category] = state.trending[category] || [];
      } else if (category === 'friends') {
        const { data, error } = await FX.client.rpc('frnxup_friend_suggestions', { p_limit: 20 });
        if (error) throw error;
        const profiles = await fetchProfiles((data || []).map((item) => item.id));
        const profileMap = byId(profiles);
        blank.people = (data || []).map((item) => ({ ...item, ...(profileMap.get(String(item.id)) || {}) })).filter((item) => String(item.id) !== String(FX.user.id));
        blank.peopleHtml = await renderPeopleResults(blank.people);
      } else if (category === 'rooms') {
        const { data, error } = await FX.client.from('rooms').select('id,name,description,category,visibility,status,member_count,created_by,avatar_path').eq('status', 'active').eq('visibility', 'public').order('member_count', { ascending: false }).limit(20);
        if (error) throw error;
        blank.rooms = data || [];
        blank.roomsHtml = await renderRoomResults(blank.rooms, await loadRoomMembership(blank.rooms));
      } else if (category === 'creators') {
        const { data, error } = await FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').eq('is_primary', true).order('created_at', { ascending: false }).limit(20);
        if (error) throw error;
        blank.creators = data || [];
        blank.creatorsHtml = await renderCreatorResults(blank.creators);
      } else if (category === 'pages') {
        const { data, error } = await FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false }).limit(20);
        if (error) throw error;
        blank.pages = data || [];
        blank.pagesHtml = await renderPageResults(blank.pages);
      }
      if (viewId !== state.viewId) return;
      state.results = blank;
      renderResultGroups(blank);
    } catch (error) {
      if (viewId !== state.viewId) return;
      console.error('Frnxup category discovery failed:', error);
      $('fx-search-result-groups').innerHTML = `<div class="fx-search-error">This category could not be loaded. ${esc(error?.message || 'Please try again.')}</div>`;
    }
  }

  async function loadTrending() {
    const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,status,created_at').eq('status', 'published').eq('visibility', 'public').gte('created_at', cutoff).order('created_at', { ascending: false }).limit(50);
    if (error) throw error;
    const rows = data || [];
    const reels = rows.filter((post) => post.media_type === 'video');
    const content = rows.filter((post) => post.media_type !== 'video');
    const [enrichedReels, enrichedContent] = await Promise.all([
      reels.length ? enrichPosts(reels) : [],
      content.length ? enrichPosts(content) : []
    ]);
    const topReels = enrichedReels.slice(0, 8);
    const topContent = enrichedContent.slice(0, 6);
    state.trending = { reels: topReels, content: topContent };
    $('fx-trending-reels').innerHTML = topReels.length ? renderPostCards(topReels, 'reels') : '<div class="fx-search-empty">Trending Reels will appear here as your community shares more videos.</div>';
    $('fx-trending-content').innerHTML = topContent.length ? renderPostCards(topContent, 'content') : '<div class="fx-search-empty">Trending content from your community will appear here.</div>';
    const tagCounts = new Map();
    rows.forEach((post) => (String(post.body || '').match(/#[\p{L}\p{N}_]{2,30}/gu) || []).forEach((tag) => tagCounts.set(tag.toLowerCase(), (tagCounts.get(tag.toLowerCase()) || 0) + 1)));
    const topics = [...tagCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    $('fx-trending-topics').innerHTML = topics.length ? topics.map(([tag]) => `<button class="fx-trending-topic" type="button" data-search-topic="${esc(tag)}"># ${esc(tag.slice(1))}</button>`).join('') : '<span class="fx-topic-placeholder">Popular topics from public posts will appear here.</span>';
  }

  async function changeSupport(button) {
    const pageId = button.dataset.fxSupportPage;
    const isSupported = button.dataset.fxSupported === '1';
    button.disabled = true;
    try {
      const result = isSupported
        ? await FX.client.from('frnxup_page_followers').delete().eq('page_id', pageId).eq('user_id', FX.user.id)
        : await FX.client.from('frnxup_page_followers').upsert({ page_id: pageId, user_id: FX.user.id }, { onConflict: 'page_id,user_id', ignoreDuplicates: true });
      if (result.error) throw result.error;
      button.dataset.fxSupported = isSupported ? '0' : '1';
      button.classList.toggle('is-supporting', !isSupported);
      button.textContent = isSupported ? 'Support' : 'Supporting ✓';
      notify(isSupported ? 'You stopped supporting this Frnxup Creator.' : 'You are now supporting this Frnxup Creator.');
    } catch (error) { notify(error?.message || 'Could not update your support. Please try again.'); }
    finally { button.disabled = false; }
  }

  async function handleAction(event) {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.useRecent !== undefined) { input.value = button.dataset.useRecent; setClearVisibility(); await runSearch(input.value, 'all'); return; }
    if (button.dataset.removeRecent !== undefined) { writeRecent(readRecent().filter((value) => value !== button.dataset.removeRecent)); renderRecent(); return; }
    if (button.dataset.searchTopic !== undefined) { input.value = button.dataset.searchTopic; setClearVisibility(); await runSearch(input.value, 'all'); return; }
    if (button.dataset.searchShortcut || button.dataset.openCategory) { const nextCategory = button.dataset.searchShortcut || button.dataset.openCategory; state.category = nextCategory; syncCategoryUI(); input.placeholder = categoryPlaceholder(nextCategory); if (state.term) await runSearch(state.term, nextCategory); else await browseCategory(nextCategory); return; }
    if (button.dataset.fxSupportPage) { await changeSupport(button); return; }
    if (button.dataset.fxAddFriend) {
      button.disabled = true;
      try {
        const { data, error } = await FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: button.dataset.fxAddFriend });
        if (error) throw error;
        if (!data) throw new Error('The friend request could not be confirmed.');
        button.textContent = 'Cancel request'; button.dataset.fxCancelRequest = data; button.dataset.fxTargetId = button.dataset.fxAddFriend; delete button.dataset.fxAddFriend; button.classList.add('is-secondary'); notify('Friend request sent.');
      } catch (error) { button.disabled = false; notify(error?.message || 'Could not send friend request.'); }
      return;
    }
    if (button.dataset.fxAcceptRequest) {
      button.disabled = true;
      try {
        const { error } = await FX.client.rpc('respond_friend_request', { p_request_id: button.dataset.fxAcceptRequest, p_accept: true });
        if (error) throw error;
        button.textContent = 'Friends ✓'; button.disabled = true; button.removeAttribute('data-fx-accept-request'); button.classList.add('is-secondary'); notify('Friend request accepted.');
      } catch (error) { button.disabled = false; notify(error?.message || 'Could not accept the request.'); }
      return;
    }
    if (button.dataset.fxCancelRequest) {
      button.disabled = true;
      try {
        const { error } = await FX.client.from('friend_requests').delete().eq('id', button.dataset.fxCancelRequest).eq('sender_id', FX.user.id);
        if (error) throw error;
        button.textContent = 'Add friend'; button.dataset.fxAddFriend = button.dataset.fxTargetId || '';
        if (!button.dataset.fxAddFriend) { button.textContent = 'Request cancelled'; button.disabled = true; }
        delete button.dataset.fxCancelRequest; button.classList.remove('is-secondary'); notify('Friend request cancelled.');
      } catch (error) { button.disabled = false; notify(error?.message || 'Could not cancel request.'); }
      return;
    }
    if (button.dataset.fxJoinRoom) {
      const roomId = button.dataset.fxJoinRoom;
      button.disabled = true; button.textContent = 'Joining…';
      try {
        const { data, error } = await FX.client.rpc('join_room', { p_room_id: roomId });
        if (error) throw error;
        const status = String(data || '').toLowerCase();
        if (status === 'active') { button.textContent = 'Joined ✓'; notify('You have joined this Room.'); }
        else if (status === 'pending') { button.textContent = 'Request pending'; notify('Your request has been sent to the Room moderators.'); }
        else throw new Error('Frnxup could not confirm your Room request.');
        button.classList.add('is-secondary');
      } catch (error) { button.disabled = false; button.textContent = 'Join Room'; notify(error?.message || 'Could not join this Room.'); }
    }
  }

  function attachEvents() {
    $('fx-search-form').addEventListener('submit', (event) => { event.preventDefault(); if (input.value.trim().length >= 2) runSearch(input.value, state.category); });
    $('fx-search-submit').addEventListener('click', () => { if (input.value.trim().length >= 2) runSearch(input.value, state.category); else input.focus(); });
    input.addEventListener('input', () => {
      state.viewId += 1; setSearchBusy(false);
      setClearVisibility(); clearTimeout(state.debounce);
      const term = input.value.trim();
      if (term.length < 2) { state.viewId += 1; state.term = ''; setSearchBusy(false); setHomeVisible(true); return; }
      state.debounce = setTimeout(() => runSearch(term, state.category), 320);
    });
    $('fx-search-clear').addEventListener('click', () => { state.viewId += 1; input.value = ''; setClearVisibility(); state.term = ''; state.results = null; state.category = 'all'; setSearchBusy(false); syncCategoryUI(); input.placeholder = categoryPlaceholder('all'); setHomeVisible(true); input.focus(); });
    $('fx-clear-recent').addEventListener('click', () => { writeRecent([]); renderRecent(); });
    $('fx-recent-list').addEventListener('click', handleAction);
    $('fx-trending-topics').addEventListener('click', handleAction);
    $('fx-search-home').addEventListener('click', handleAction);
    $('fx-search-result-groups').addEventListener('click', handleAction);
    $('fx-search-filters').addEventListener('click', (event) => {
      const button = event.target.closest('[data-search-filter]'); if (!button) return;
      state.category = button.dataset.searchFilter;
      syncCategoryUI(); input.placeholder = categoryPlaceholder(state.category);
      if (state.term) runSearch(state.term, state.category); else browseCategory(state.category);
    });
  }

  async function start() {
    if (!window.FX?.client || !window.FX?.loadUser) {
      $('fx-circle-suggestions').innerHTML = '<div class="fx-search-error">Frnxup could not connect. Refresh this page to try again.</div>';
      return;
    }
    try {
      state.user = await FX.loadUser();
      if (!state.user) {
        const next = location.pathname + location.search + location.hash;
        location.replace(`/Auth/index.html?next=${encodeURIComponent(next)}`);
        return;
      }
      attachEvents();
      syncCategoryUI();
      input.placeholder = categoryPlaceholder('all');
      renderRecent();
      setClearVisibility();
      const startupResults = await Promise.allSettled([loadCircleSuggestions(), loadTrending()]);
      if (startupResults[1].status === 'rejected') {
        console.warn('Trending discovery could not be loaded:', startupResults[1].reason?.message || startupResults[1].reason);
        $('fx-trending-reels').innerHTML = '<div class="fx-search-error">Trending Reels are temporarily unavailable. Please try again later.</div>';
        $('fx-trending-content').innerHTML = '<div class="fx-search-error">Trending content is temporarily unavailable. Please try again later.</div>';
        $('fx-trending-topics').innerHTML = '<span class="fx-topic-placeholder">Trending topics are temporarily unavailable.</span>';
      }
      const params = new URLSearchParams(location.search);
      const initialQuery = params.get('q');
      const requestedType = params.get('type');
      const validTypes = ['all', 'friends', 'rooms', 'creators', 'reels', 'content', 'pages'];
      if (initialQuery) { input.value = initialQuery; setClearVisibility(); await runSearch(initialQuery, validTypes.includes(requestedType) ? requestedType : 'all'); }
    } catch (error) {
      console.error('Search page startup failed:', error);
      $('fx-search-home').innerHTML = `<div class="fx-search-error">The Search page could not be loaded. ${esc(error?.message || 'Please refresh and try again.')}</div>`;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
