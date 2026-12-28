(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = (value) => FX.esc(String(value ?? ''));
  const feed = $('#reels-feed');
  const uploadModal = $('#reel-upload-modal');
  const fileInput = $('#reel-file');
  const publishButton = $('#reel-publish');
  const uploadMessage = $('#reel-upload-message');
  const previewWrap = $('#reel-selected-media');
  const captionInput = $('#reel-caption');
  const searchInput = $('#reel-search-input');
  const searchPanel = $('#reel-search-panel');
  const optionsModal = $('#reel-options-modal');
  const optionsSupport = $('#reel-option-support');
  let reels = [];
  let observer = null;
  let selectedItems = [];
  let selectedMusicTrackId = '';
  let popularTracks = [];
  let currentOptionsReel = null;
  let allowMultiple = true;
  let createRequested = new URLSearchParams(location.search).get('create') === '1';
  const viewedThisSession = new Set();
  const HIDDEN_REELS_KEY = 'frnxup_reels_not_interested_v1';
  const INTERESTED_REELS_KEY = 'frnxup_reels_interested_v1';

  function readIds(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];
    } catch (_) { return []; }
  }

  function writeIds(key, values) {
    try { localStorage.setItem(key, JSON.stringify([...new Set(values)])); } catch (_) { /* Storage may be disabled. */ }
  }

  function showLoading() {
    feed.innerHTML = '<div class="fx-reels-loading"><span class="fx-reels-spinner"></span><b>Loading Reels</b><small>Finding videos from your Frnxup community.</small></div>';
  }

  function showError(message) {
    feed.innerHTML = `<div class="fx-reels-empty"><div class="empty-icon">⚠</div><h2>Reels could not load</h2><p>${esc(message || 'Check your connection and try again.')}</p><button type="button" id="reels-retry">Try again</button></div>`;
    $('#reels-retry')?.addEventListener('click', loadReels);
  }

  function showEmpty() {
    feed.innerHTML = '<div class="fx-reels-empty"><div class="empty-icon">▶</div><h2>Your Reels feed is ready</h2><p>There are no published public videos to watch yet. Be the first to share a short video with the Frnxup community.</p><button type="button" id="reels-empty-create">＋ Create a Reel</button></div>';
    $('#reels-empty-create')?.addEventListener('click', openUpload);
  }

  function formatCount(value) {
    const count = Number(value || 0);
    if (count >= 1000000) return `${(count / 1000000).toFixed(count >= 10000000 ? 0 : 1).replace(/\.0$/, '')}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(count >= 10000 ? 0 : 1).replace(/\.0$/, '')}K`;
    return String(count);
  }

  function authorData(post, profiles, primaryPagesByOwner) {
    const profile = profiles.get(post.user_id) || {};
    const supportPage = primaryPagesByOwner.get(post.user_id) || null;
    return {
      name: profile.display_name || profile.username || 'Frnxup member',
      handle: profile.username ? `@${profile.username}` : 'Frnxup member',
      avatar: profile.avatar_url || '',
      link: `/Dashboard/profile.html?id=${encodeURIComponent(post.user_id)}`,
      supportLink: supportPage ? `/Pages/view.html?slug=${encodeURIComponent(supportPage.slug || '')}` : '',
      kind: 'member',
      id: post.user_id,
      canFollow: post.user_id !== FX.user.id
    };
  }

  async function loadReels() {
    try {
      showLoading();
      const user = await FX.loadUser();
      if (!user) {
        const next = `${location.pathname}${location.search}`;
        location.replace(`/Auth/index.html?next=${encodeURIComponent(next)}`);
        return;
      }

      if (createRequested) {
        createRequested = false;
        openUpload();
        const cleanUrl = new URL(location.href);
        cleanUrl.searchParams.delete('create');
        history.replaceState(history.state, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }

      const requestedPost = new URLSearchParams(location.search).get('post');
      const { data: recentPosts, error } = await FX.client.from('posts')
        .select('id,user_id,page_id,body,media_path,media_type,visibility,created_at')
        .eq('status', 'published')
        .eq('media_type', 'video')
        .eq('visibility', 'public')
        .order('created_at', { ascending: false })
        .limit(60);
      if (error) throw error;
      let posts = recentPosts || [];
      if (requestedPost && !posts.some((post) => post.id === requestedPost)) {
        const { data: targetPost, error: targetError } = await FX.client.from('posts')
          .select('id,user_id,page_id,body,media_path,media_type,visibility,created_at')
          .eq('id', requestedPost).eq('status', 'published').maybeSingle();
        if (targetError) throw targetError;
        if (targetPost) posts = [targetPost, ...posts];
      }
      if (!posts.length) { showEmpty(); return; }

      const postIds = posts.map((post) => post.id);
      const userIds = [...new Set(posts.map((post) => post.user_id).filter(Boolean))];
      const [profilesResult, pagesResult, mediaResult, reactionsResult, commentsResult, viewsResult] = await Promise.all([
        userIds.length ? FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', userIds) : Promise.resolve({ data: [], error: null }),
        userIds.length ? FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,visibility_mode,is_primary,created_at').in('owner_user_id', userIds).eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false }) : Promise.resolve({ data: [], error: null }),
        FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', postIds).order('sort_order', { ascending: true }),
        FX.client.from('post_reactions').select('post_id,user_id').in('post_id', postIds),
        FX.client.from('post_comments').select('post_id').eq('status', 'published').in('post_id', postIds),
        FX.client.from('frnxup_reel_views').select('post_id').in('post_id', postIds)
      ]);
      const dependentError = [profilesResult, pagesResult, mediaResult, reactionsResult, commentsResult].find((result) => result?.error)?.error;
      if (dependentError) throw dependentError;

      const profileRows = profilesResult.data || [];
      const pageRows = pagesResult.data || [];
      const mediaRows = mediaResult.data || [];
      const profileAvatars = await Promise.all(profileRows.map((profile) => profile.avatar_path ? FX.mediaUrl(profile.avatar_path) : ''));
      const profiles = new Map(profileRows.map((profile, index) => [profile.id, { ...profile, avatar_url: profileAvatars[index] }]));
      const primaryPagesByOwner = new Map();
      pageRows.forEach((page) => {
        if (!primaryPagesByOwner.has(page.owner_user_id) || page.is_primary) primaryPagesByOwner.set(page.owner_user_id, page);
      });
      const mediaByPost = new Map();
      mediaRows.forEach((row) => {
        if (!mediaByPost.has(row.post_id)) mediaByPost.set(row.post_id, []);
        mediaByPost.get(row.post_id).push(row);
      });

      const hiddenReelIds = new Set(readIds(HIDDEN_REELS_KEY));
      const normalized = posts.map((post) => {
        const videoRows = (mediaByPost.get(post.id) || []).filter((row) => row.media_type === 'video');
        const clipPaths = [...new Set([post.media_type === 'video' ? post.media_path : '', ...videoRows.map((row) => row.media_path)].filter(Boolean))];
        return { ...post, reel_path: clipPaths[0] || null, reel_clip_paths: clipPaths };
      }).filter((post) => !!post.reel_path && (!hiddenReelIds.has(post.id) || post.id === requestedPost));
      if (!normalized.length) { showEmpty(); return; }

      const uniqueClipPaths = [...new Set(normalized.flatMap((post) => post.reel_clip_paths))];
      const signedUrls = await Promise.all(uniqueClipPaths.map((path) => FX.mediaUrl(path).catch(() => '')));
      const urlByPath = new Map(uniqueClipPaths.map((path, index) => [path, signedUrls[index]]));
      const reactions = reactionsResult.data || [];
      const commentRows = commentsResult.data || [];
      const viewCounts = new Map();
      if (!viewsResult.error) (viewsResult.data || []).forEach((view) => viewCounts.set(view.post_id, (viewCounts.get(view.post_id) || 0) + 1));
      else console.warn('Reel view counts are unavailable. Apply the Reels migration to enable them:', viewsResult.error.message);
      const likedByPost = new Map();
      reactions.forEach((reaction) => {
        if (!likedByPost.has(reaction.post_id)) likedByPost.set(reaction.post_id, []);
        likedByPost.get(reaction.post_id).push(reaction.user_id);
      });
      const commentCounts = new Map();
      commentRows.forEach((comment) => commentCounts.set(comment.post_id, (commentCounts.get(comment.post_id) || 0) + 1));

      const supportIds = [...new Set(normalized.filter((post) => post.user_id !== FX.user.id).map((post) => post.user_id))];
      let supportingUsers = new Set();
      if (supportIds.length) {
        const result = await FX.client.from('user_follows').select('following_id').eq('follower_id', FX.user.id).in('following_id', supportIds);
        if (!result.error) supportingUsers = new Set((result.data || []).map((row) => row.following_id));
      }

      const interestedReelIds = new Set(readIds(INTERESTED_REELS_KEY));
      reels = normalized.map((post) => {
        const creator = authorData(post, profiles, primaryPagesByOwner);
        const clipUrls = post.reel_clip_paths.map((path) => urlByPath.get(path)).filter(Boolean);
        return {
          ...post,
          url: clipUrls[0] || '',
          clipUrls,
          creator,
          likes: (likedByPost.get(post.id) || []).length,
          liked: (likedByPost.get(post.id) || []).includes(FX.user.id),
          comments: commentCounts.get(post.id) || 0,
          views: viewCounts.get(post.id) || 0,
          following: supportingUsers.has(creator.id)
        };
      }).filter((post) => post.url).sort((a, b) => Number(interestedReelIds.has(b.id)) - Number(interestedReelIds.has(a.id)));

      if (!reels.length) { showEmpty(); return; }
      renderReels();
      if (requestedPost) requestAnimationFrame(() => {
        const target = $(`[data-reel-id="${CSS.escape(requestedPost)}"]`, feed);
        target?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
      loadPopularMusic();
    } catch (error) {
      console.error('Frnxup Reels load failed:', error);
      showError(error?.message || 'Unable to load Reels.');
    }
  }

  async function trackReelView(reel) {
    if (!reel || viewedThisSession.has(reel.id)) return;
    viewedThisSession.add(reel.id);
    const { error } = await FX.client.from('frnxup_reel_views').insert({ post_id: reel.id, viewer_id: FX.user.id });
    if (!error) {
      reel.views = Number(reel.views || 0) + 1;
      const count = $(`[data-view-count="${CSS.escape(reel.id)}"]`, feed);
      if (count) count.textContent = `· ${formatCount(reel.views)} views`;
    } else if (error.code !== '23505') console.warn('Reel view could not be recorded:', error.message);
  }

  function renderReels() {
    if (observer) observer.disconnect();
    feed.innerHTML = reels.map((reel) => {
      const avatar = reel.creator.avatar
        ? `<img src="${esc(reel.creator.avatar)}" alt="">`
        : esc((reel.creator.name || 'F').slice(0, 1).toUpperCase());
      const supportButton = reel.creator.canFollow
        ? `<button class="fx-reels-support-glass ${reel.following ? 'is-supporting' : ''}" type="button" data-follow-kind="member" data-follow-id="${esc(reel.creator.id)}">${reel.following ? 'Supporting ✓' : 'Support'}</button>`
        : '';
      const clipUrls = esc(JSON.stringify(reel.clipUrls?.length ? reel.clipUrls : [reel.url]));
      return `<article class="fx-reels-slide" data-reel-id="${esc(reel.id)}" data-post="${esc(reel.id)}">
        <video class="fx-reels-video" data-reel-video="${esc(reel.id)}" data-clip-urls="${clipUrls}" ${reel.page_id ? `data-monetization-watch-page="${esc(reel.page_id)}" data-monetization-watch-post="${esc(reel.id)}"` : ''} src="${esc(reel.url)}" playsinline muted preload="metadata" aria-label="Reel video"></video>
        <div class="fx-reels-video-shade"></div><div class="fx-reels-tap-state">▶</div>
        <button class="fx-reels-sound" type="button" data-sound="${esc(reel.id)}" aria-label="Turn sound on" title="Sound">◖))</button>
        <div class="fx-reels-side-actions">
          <a class="fx-reels-creator-avatar" href="${esc(reel.creator.link)}" aria-label="Open ${esc(reel.creator.name)} profile">${avatar}</a>
          <button class="fx-reels-action ${reel.liked ? 'is-active' : ''}" type="button" data-like="${esc(reel.id)}" aria-label="Like Reel"><span class="action-glyph">${reel.liked ? '♥' : '♡'}</span><small data-like-count="${esc(reel.id)}">${formatCount(reel.likes)}</small></button>
          <button class="fx-reels-action" type="button" data-comment="${esc(reel.id)}" aria-label="Comment"><span class="action-glyph">▢</span><small data-comment-count="${esc(reel.id)}">${formatCount(reel.comments)}</small></button>
          <button class="fx-reels-action" type="button" data-share="${esc(reel.id)}" aria-label="Share Reel"><span class="action-glyph">↗</span><small>Share</small></button>
          <button class="fx-reels-action" type="button" data-reel-options="${esc(reel.id)}" aria-label="More Reel options"><span class="action-glyph fx-reels-more-glyph">•••</span><small>More</small></button>
        </div>
        <div class="fx-reels-meta">
          <div class="fx-reels-author-row"><a class="fx-reels-author" href="${esc(reel.creator.link)}">${esc(reel.creator.name)}</a>${supportButton}</div>
          <p class="fx-reels-caption">${esc(reel.body || '')}</p>
          <div class="fx-reels-tagline">♪ Original audio · Frnxup <span data-view-count="${esc(reel.id)}">· ${formatCount(reel.views)} views</span></div>
        </div>
      </article>`;
    }).join('');

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = $('video', entry.target);
        if (!video) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.62) {
          const reel = reels.find((item) => item.id === entry.target.dataset.reelId);
          if (reel) trackReelView(reel);
          $$('.fx-reels-video', feed).forEach((other) => { if (other !== video) other.pause(); });
          video.play().then(() => entry.target.classList.remove('paused')).catch(() => entry.target.classList.add('paused'));
        } else video.pause();
      });
    }, { root: feed, threshold: [0, 0.25, 0.62, 0.9] });

    $$('.fx-reels-slide', feed).forEach((slide) => {
      observer.observe(slide);
      const video = $('video', slide);
      video?.addEventListener('ended', () => {
        let clipUrls = [];
        try { clipUrls = JSON.parse(video.dataset.clipUrls || '[]'); } catch (_) { clipUrls = []; }
        if (clipUrls.length > 1) {
          const nextIndex = (Number(video.dataset.clipIndex || 0) + 1) % clipUrls.length;
          video.dataset.clipIndex = String(nextIndex);
          video.src = clipUrls[nextIndex];
        } else video.currentTime = 0;
        video.play().catch(() => slide.classList.add('paused'));
      });
    });
    applyReelSearch();
  }

  function applyReelSearch() {
    const term = (searchInput?.value || '').trim().toLowerCase();
    let visible = 0;
    $$('.fx-reels-slide', feed).forEach((slide) => {
      const reel = reels.find((item) => item.id === slide.dataset.reelId);
      const match = !term || `${reel?.creator.name || ''} ${reel?.creator.handle || ''} ${reel?.body || ''}`.toLowerCase().includes(term);
      slide.hidden = !match;
      if (match) visible += 1;
      else $('video', slide)?.pause();
    });
    let empty = $('.fx-reels-search-empty', feed);
    if (term && !visible) {
      if (!empty) {
        empty = document.createElement('div');
        empty.className = 'fx-reels-search-empty';
        empty.textContent = 'No Reels match your search.';
        feed.append(empty);
      }
    } else empty?.remove();
  }

  async function loadPopularMusic() {
    const host = $('#reel-popular-music');
    if (!host || popularTracks.length) return;
    host.innerHTML = '<span class="fx-reel-music-loading">Loading licensed music…</span>';
    try {
      const { data, error } = await FX.client.from('music_tracks')
        .select('id,title,artist,cover_path,license_scope,content_scope,license_start_at,license_expires_at,is_featured,created_at')
        .eq('is_active', true).eq('license_status', 'approved')
        .order('is_featured', { ascending: false }).order('created_at', { ascending: false }).limit(30);
      if (error) throw error;
      const now = Date.now();
      popularTracks = (data || []).filter((track) => {
        const liveAllowed = ['live_feed', 'rooms', 'pages'].every((scope) => Array.isArray(track.license_scope) && track.license_scope.includes(scope));
        const videoAllowed = ['text', 'photo', 'video'].every((scope) => Array.isArray(track.content_scope) && track.content_scope.includes(scope));
        const starts = !track.license_start_at || new Date(track.license_start_at).getTime() <= now;
        const ends = !track.license_expires_at || new Date(track.license_expires_at).getTime() > now;
        return liveAllowed && videoAllowed && starts && ends;
      }).slice(0, 8);
      const coverPaths = popularTracks.filter((track) => track.cover_path).map((track) => track.cover_path);
      const signed = coverPaths.length ? await FX.client.storage.from('frnxup-music').createSignedUrls(coverPaths, 3600) : { data: [] };
      const covers = new Map((signed.data || []).map((item) => [item.path, item.signedUrl]));
      popularTracks.forEach((track) => { track.cover_url = covers.get(track.cover_path) || ''; });
      renderPopularMusic();
    } catch (error) {
      console.warn('Popular Reel music is unavailable:', error.message);
      host.innerHTML = '<span class="fx-reel-music-loading">Licensed music will appear here when available.</span>';
    }
  }

  function renderPopularMusic() {
    const host = $('#reel-popular-music');
    if (!host) return;
    if (!popularTracks.length) {
      host.innerHTML = '<span class="fx-reel-music-loading">No featured licensed tracks are available yet.</span>';
      return;
    }
    host.innerHTML = popularTracks.map((track) => `<button type="button" class="fx-reel-music-chip ${selectedMusicTrackId === track.id ? 'is-selected' : ''}" data-reel-music-track="${esc(track.id)}" aria-pressed="${selectedMusicTrackId === track.id}">${track.cover_url ? `<img src="${esc(track.cover_url)}" alt="">` : '<span class="fx-reel-music-cover">♫</span>'}<span><b>${esc(track.title)}</b><small>${esc(track.artist || 'Frnxup Music')}</small></span></button>`).join('');
    const selection = $('#reel-selected-music');
    if (selection) {
      const current = popularTracks.find((track) => track.id === selectedMusicTrackId);
      selection.textContent = current ? `Soundtrack selected: ${current.title} · ${current.artist || 'Frnxup Music'}` : 'Add a soundtrack (optional)';
    }
  }

  function openUpload() {
    $$('.fx-reels-video', feed).forEach((video) => video.pause());
    uploadModal.classList.add('open');
    uploadModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fx-reel-creator-open');
    uploadMessage.textContent = '';
    loadPopularMusic();
    setTimeout(() => $('#reel-caption')?.focus(), 80);
  }

  function revokeSelectedPreviews() {
    selectedItems.forEach((item) => URL.revokeObjectURL(item.url));
  }

  function renderSelectedMedia() {
    if (!previewWrap) return;
    previewWrap.hidden = selectedItems.length === 0;
    previewWrap.innerHTML = selectedItems.map((item, index) => `<article class="fx-reel-selected-card"><video src="${esc(item.url)}" muted playsinline preload="metadata"></video><span class="fx-reel-clip-number">${index + 1}</span><button type="button" data-remove-reel-clip="${index}" aria-label="Remove clip ${index + 1}">×</button><small>${esc(item.file.name)}</small></article>`).join('');
    publishButton.disabled = selectedItems.length === 0;
    publishButton.textContent = selectedItems.length ? `Share Reel · ${selectedItems.length} ${selectedItems.length === 1 ? 'clip' : 'clips'}` : 'Share Reel';
  }

  function addSelectedFiles(files) {
    const allowed = ['video/mp4', 'video/webm', 'video/quicktime'];
    let accepted = 0;
    for (const file of files) {
      const extension = String(file.name || '').split('.').pop().toLowerCase();
      const isSupportedVideo = allowed.includes(String(file.type || '').toLowerCase()) || ['mp4', 'webm', 'mov'].includes(extension);
      if (!isSupportedVideo) {
        uploadMessage.textContent = 'Choose MP4, WebM or MOV video clips only.';
        continue;
      }
      if (file.size > 100 * 1024 * 1024) {
        uploadMessage.textContent = `${file.name} is larger than the 100 MB per-clip limit.`;
        continue;
      }
      if (selectedItems.some((item) => item.file.name === file.name && item.file.size === file.size && item.file.lastModified === file.lastModified)) continue;
      if (!allowMultiple && selectedItems.length) break;
      if (selectedItems.length >= 8) {
        uploadMessage.textContent = 'A Reel can contain up to 8 video clips.';
        break;
      }
      selectedItems.push({ file, url: URL.createObjectURL(file) });
      accepted += 1;
    }
    if (accepted) uploadMessage.textContent = `${selectedItems.length} clip${selectedItems.length === 1 ? '' : 's'} ready. Clips will play in the order shown.`;
    renderSelectedMedia();
  }

  function closeUpload() {
    uploadModal.classList.remove('open');
    uploadModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fx-reel-creator-open');
    revokeSelectedPreviews();
    selectedItems = [];
    selectedMusicTrackId = '';
    fileInput.value = '';
    captionInput.value = '';
    allowMultiple = true;
    fileInput.multiple = true;
    const multipleToggle = $('#reel-multiple-toggle');
    if (multipleToggle) { multipleToggle.classList.add('is-active'); multipleToggle.setAttribute('aria-pressed', 'true'); }
    uploadMessage.textContent = '';
    renderSelectedMedia();
    renderPopularMusic();
    setTimeout(() => {
      const activeSlide = $$('.fx-reels-slide', feed).find((slide) => {
        const rect = slide.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.5 && rect.bottom > window.innerHeight * 0.5;
      });
      $('video', activeSlide || feed)?.play().catch(() => {});
    }, 120);
  }

  function openCamera() {
    if (!window.FXCamera?.open) {
      FX.toast('Frnxup Camera is unavailable. Please choose a video from Gallery.');
      return;
    }
    window.FXCamera.open({ mode: 'video', onFile: (file) => addSelectedFiles([file]) })
      .catch((error) => FX.toast(error?.message || 'Camera access failed. Choose a video from Gallery instead.'));
  }

  function openComments(postId) {
    const reel = reels.find((item) => item.id === postId);
    if (!window.FrnxupComments) return FX.toast('The comments feature is unavailable. Refresh Frnxup and try again.');
    window.FrnxupComments.openModal({
      type: 'post', contextId: postId, title: 'Reel comments',
      onCountChange: (count) => {
        if (reel) reel.comments = count;
        const countNode = $(`[data-comment-count="${CSS.escape(postId)}"]`);
        if (countNode) countNode.textContent = formatCount(count);
      }
    });
  }

  function closeComments() { window.FrnxupComments?.closeModal(); }

  async function toggleLike(postId, button) {
    if (!FX.user) return;
    const reel = reels.find((item) => item.id === postId);
    if (!reel) return;
    button.disabled = true;
    try {
      if (reel.liked) {
        const { error } = await FX.client.from('post_reactions').delete().eq('post_id', postId).eq('user_id', FX.user.id);
        if (error) throw error;
        reel.liked = false;
        reel.likes = Math.max(0, reel.likes - 1);
      } else {
        const { error } = await FX.client.from('post_reactions').insert({ post_id: postId, user_id: FX.user.id, reaction: 'like' });
        if (error && error.code !== '23505') throw error;
        reel.liked = true;
        reel.likes += 1;
      }
      button.classList.toggle('is-active', reel.liked);
      $('.action-glyph', button).textContent = reel.liked ? '♥' : '♡';
      $(`[data-like-count="${CSS.escape(postId)}"]`).textContent = formatCount(reel.likes);
    } catch (error) { FX.toast(error.message || 'Your reaction could not be saved.'); }
    finally { button.disabled = false; }
  }

  async function toggleSupport(button) {
    const kind = button.dataset.followKind;
    const targetId = button.dataset.followId;
    const reel = reels.find((item) => item.creator.id === targetId && item.creator.kind === kind);
    if (!reel || !FX.user || targetId === FX.user.id) return;
    button.disabled = true;
    try {
      const result = reel.following
        ? await FX.client.from('user_follows').delete().eq('follower_id', FX.user.id).eq('following_id', targetId)
        : await FX.client.from('user_follows').insert({ follower_id: FX.user.id, following_id: targetId });
      if (result.error && result.error.code !== '23505') throw result.error;
      const updated = !reel.following;
      reels.filter((item) => item.creator.id === targetId && item.creator.kind === kind).forEach((item) => { item.following = updated; });
      $$(`[data-follow-kind="${CSS.escape(kind)}"][data-follow-id="${CSS.escape(targetId)}"]`, feed).forEach((el) => {
        el.classList.toggle('is-supporting', updated);
        el.textContent = updated ? 'Supporting ✓' : 'Support';
      });
      if (optionsSupport && currentOptionsReel?.creator.id === targetId) {
        const label = $('b', optionsSupport);
        if (label) label.textContent = updated ? 'Supporting ✓' : 'Support';
        optionsSupport.classList.toggle('is-supporting', updated);
      }
    } catch (error) { FX.toast(error.message || 'Support could not be updated.'); }
    finally { button.disabled = false; }
  }

  function reelUrl(postId) {
    const url = new URL('/Posts/view.html', location.origin);
    url.searchParams.set('id', postId);
    return url.toString();
  }

  async function copyReelLink(postId) {
    const url = reelUrl(postId);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else {
        const field = document.createElement('textarea');
        field.value = url; field.style.position = 'fixed'; field.style.opacity = '0';
        document.body.append(field); field.select();
        const copied = document.execCommand('copy'); field.remove();
        if (!copied) throw new Error('Copying links is not supported in this browser.');
      }
      FX.toast('Reel link copied.');
    } catch (error) { FX.toast(error.message || 'The Reel link could not be copied.'); }
  }

  async function shareReel(postId) {
    const url = reelUrl(postId);
    try {
      if (navigator.share) await navigator.share({ title: 'Frnxup Reel', text: 'Watch this Reel on Frnxup', url });
      else await copyReelLink(postId);
    } catch (error) { if (error?.name !== 'AbortError') FX.toast(error.message || 'This Reel could not be shared.'); }
  }

  function openOptions(postId) {
    currentOptionsReel = reels.find((item) => item.id === postId) || null;
    if (!currentOptionsReel) return;
    const supportRow = $('#fx-reel-menu-support-row');
    if (supportRow) supportRow.hidden = currentOptionsReel.creator.id === FX.user?.id;
    if (optionsSupport) {
      const label = $('b', optionsSupport);
      if (label) label.textContent = currentOptionsReel.following ? 'Supporting ✓' : 'Support';
      optionsSupport.classList.toggle('is-supporting', !!currentOptionsReel.following);
    }
    const supportLink = $('#fx-reel-menu-support-link');
    if (supportLink) supportLink.hidden = !currentOptionsReel.creator.supportLink;
    if (supportLink) supportLink.href = currentOptionsReel.creator.supportLink || '#';
    if (optionsSupport) optionsSupport.hidden = currentOptionsReel.creator.id === FX.user?.id;
    $('#fx-reel-speed-picker').hidden = true;
    optionsModal.classList.add('open');
    optionsModal.setAttribute('aria-hidden', 'false');
  }

  function closeOptions() {
    optionsModal.classList.remove('open');
    optionsModal.setAttribute('aria-hidden', 'true');
    currentOptionsReel = null;
  }

  async function reportReel(reel, issueType = 'content') {
    if (!reel || !FX.user) return;
    const prompt = issueType === 'technical' ? 'Describe what went wrong with this Reel.' : 'Why are you reporting this Reel?';
    const ask = window.FrnxupPrompts?.prompt ? window.FrnxupPrompts.prompt(prompt) : Promise.resolve(window.prompt(prompt));
    const reason = await Promise.resolve(ask);
    if (!reason || !String(reason).trim()) return;
    const label = issueType === 'technical' ? 'Reel playback/technical issue: ' : 'Reel report: ';
    const { error } = await FX.client.from('reports').insert({
      reporter_id: FX.user.id,
      target_type: 'post',
      target_id: reel.id,
      reason: `${label}${String(reason).trim()}`.slice(0, 2000)
    });
    if (error) throw error;
    FX.toast(issueType === 'technical' ? 'Thanks. Your issue was sent to the Frnxup team.' : 'Your report was sent to the moderation team.');
  }

  async function saveReel(reel) {
    if (!reel || !FX.user) return;
    const { error } = await FX.client.from('bookmarks').insert({ user_id: FX.user.id, post_id: reel.id });
    if (error && error.code !== '23505') throw error;
    FX.toast(error?.code === '23505' ? 'This Reel is already saved.' : 'Reel saved.');
  }

  async function handleReelOption(action) {
    const reel = currentOptionsReel;
    if (!reel) return;
    try {
      if (action === 'interested') {
        writeIds(INTERESTED_REELS_KEY, [...readIds(INTERESTED_REELS_KEY), reel.id]);
        FX.toast('Thanks. We’ll use this to tune your Reels feed.');
      } else if (action === 'not-interested') {
        writeIds(HIDDEN_REELS_KEY, [...readIds(HIDDEN_REELS_KEY), reel.id]);
        reels = reels.filter((item) => item.id !== reel.id);
        closeOptions();
        if (reels.length) renderReels(); else showEmpty();
        FX.toast('We’ll show you fewer Reels like this.');
        return;
      } else if (action === 'save') await saveReel(reel);
      else if (action === 'report') await reportReel(reel, 'content');
      else if (action === 'copy') await copyReelLink(reel.id);
      else if (action === 'technical') await reportReel(reel, 'technical');
      else if (action === 'quality') FX.toast('Video quality is adjusted automatically for your connection.');
      else if (action === 'speed') {
        $('#fx-reel-speed-picker').hidden = false;
        return;
      } else if (action === 'support') {
        if (reel.creator.supportLink) location.href = reel.creator.supportLink;
        else {
          const supportButton = $(`[data-follow-id="${CSS.escape(reel.creator.id)}"]`, feed);
          if (supportButton) await toggleSupport(supportButton);
        }
      }
      closeOptions();
    } catch (error) { FX.toast(error.message || 'This action could not be completed.'); }
  }

  async function publishReel() {
    if (!selectedItems.length) { uploadMessage.textContent = 'Choose at least one video clip from Gallery or Camera.'; return; }
    const caption = captionInput.value.trim();
    publishButton.disabled = true;
    publishButton.textContent = 'Uploading…';
    uploadMessage.textContent = 'Preparing your Reel…';
    const uploadedPaths = [];
    let postId = null;
    try {
      for (let index = 0; index < selectedItems.length; index += 1) {
        uploadMessage.textContent = `Uploading clip ${index + 1} of ${selectedItems.length}…`;
        uploadedPaths.push(await FX.upload(selectedItems[index].file, 'posts'));
      }
      const { data: post, error } = await FX.client.from('posts').insert({
        user_id: FX.user.id,
        page_id: null,
        body: caption,
        media_path: uploadedPaths[0],
        media_type: 'video',
        content_type: 'reel',
        visibility: 'public'
      }).select('id').single();
      if (error) throw error;
      postId = post.id;
      // Insert each clip in sequence so the database limit trigger sees all prior clips.
      for (let index = 0; index < uploadedPaths.length; index += 1) {
        const { error: mediaError } = await FX.client.from('post_media').insert({
          post_id: postId, media_path: uploadedPaths[index], media_type: 'video', sort_order: index + 1
        });
        if (mediaError) throw mediaError;
      }
      if (selectedMusicTrackId) {
        const { error: musicError } = await FX.client.from('post_music').insert({ post_id: postId, track_id: selectedMusicTrackId, added_by: FX.user.id });
        if (musicError) console.warn('Reel published without the optional soundtrack:', musicError.message);
      }
      FX.toast('Your Reel is now published.');
      closeUpload();
      await loadReels();
      const slide = $(`[data-reel-id="${CSS.escape(postId)}"]`, feed);
      slide?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      if (postId) await FX.client.from('posts').delete().eq('id', postId).eq('user_id', FX.user.id);
      if (uploadedPaths.length) await FX.client.storage.from('frnxup-media').remove(uploadedPaths);
      uploadMessage.textContent = error?.message || 'Your Reel could not be published.';
      publishButton.disabled = false;
      publishButton.textContent = 'Try again';
    }
  }

  $('#reel-camera').addEventListener('click', openUpload);
  $('#reel-create-fab').addEventListener('click', openUpload);
  $('#reel-profile-link')?.addEventListener('click', () => { location.href = '/Dashboard/index.html'; });
  $('#reel-search-toggle')?.addEventListener('click', () => {
    searchPanel.hidden = !searchPanel.hidden;
    if (!searchPanel.hidden) searchInput.focus();
    else { searchInput.value = ''; applyReelSearch(); }
  });
  searchInput?.addEventListener('input', applyReelSearch);
  $('#reel-search-clear')?.addEventListener('click', () => { searchInput.value = ''; applyReelSearch(); searchInput.focus(); });
  $('#reel-gallery-picker')?.addEventListener('click', () => fileInput.click());
  $('#reel-camera-tile')?.addEventListener('click', openCamera);
  $('#reel-multiple-toggle')?.addEventListener('click', (event) => {
    allowMultiple = !allowMultiple;
    fileInput.multiple = allowMultiple;
    event.currentTarget.classList.toggle('is-active', allowMultiple);
    event.currentTarget.setAttribute('aria-pressed', String(allowMultiple));
    if (!allowMultiple && selectedItems.length > 1) {
      selectedItems.slice(1).forEach((item) => URL.revokeObjectURL(item.url));
      selectedItems = selectedItems.slice(0, 1);
      renderSelectedMedia();
    }
  });
  fileInput.addEventListener('change', () => {
    addSelectedFiles([...fileInput.files]);
    fileInput.value = '';
  });
  previewWrap.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-remove-reel-clip]');
    if (!remove) return;
    const index = Number(remove.dataset.removeReelClip);
    if (selectedItems[index]) URL.revokeObjectURL(selectedItems[index].url);
    selectedItems.splice(index, 1);
    renderSelectedMedia();
  });
  $('#reel-popular-music')?.addEventListener('click', (event) => {
    const button = event.target.closest('[data-reel-music-track]');
    if (!button) return;
    selectedMusicTrackId = selectedMusicTrackId === button.dataset.reelMusicTrack ? '' : button.dataset.reelMusicTrack;
    renderPopularMusic();
  });
  $('#reel-clear-music')?.addEventListener('click', () => { selectedMusicTrackId = ''; renderPopularMusic(); });
  $('#reel-publish').addEventListener('click', publishReel);
  $$('[data-reel-close]').forEach((button) => button.addEventListener('click', closeUpload));
  uploadModal.addEventListener('click', (event) => { if (event.target === uploadModal) closeUpload(); });

  feed.addEventListener('click', async (event) => {
    const sound = event.target.closest('[data-sound]');
    if (sound) {
      const video = $(`[data-reel-video="${CSS.escape(sound.dataset.sound)}"]`, feed);
      if (!video) return;
      video.muted = !video.muted;
      sound.textContent = video.muted ? '◖))' : '🔊';
      sound.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Mute video');
      if (!video.paused) video.play().catch(() => {});
      return;
    }
    const like = event.target.closest('[data-like]');
    if (like) { await toggleLike(like.dataset.like, like); return; }
    const comment = event.target.closest('[data-comment]');
    if (comment) { openComments(comment.dataset.comment); return; }
    const share = event.target.closest('[data-share]');
    if (share) { await shareReel(share.dataset.share); return; }
    const support = event.target.closest('[data-follow-id]');
    if (support) { await toggleSupport(support); return; }
    const more = event.target.closest('[data-reel-options]');
    if (more) { openOptions(more.dataset.reelOptions); return; }
    const video = event.target.closest('.fx-reels-video');
    if (video) {
      const slide = video.closest('.fx-reels-slide');
      if (video.paused) video.play().then(() => slide.classList.remove('paused')).catch(() => {});
      else { video.pause(); slide.classList.add('paused'); }
    }
  });

  optionsModal.addEventListener('click', async (event) => {
    if (event.target === optionsModal || event.target.closest('[data-reel-options-close]')) { closeOptions(); return; }
    const speed = event.target.closest('[data-reel-speed]');
    if (speed && currentOptionsReel) {
      const video = $(`[data-reel-video="${CSS.escape(currentOptionsReel.id)}"]`, feed);
      if (video) video.playbackRate = Number(speed.dataset.reelSpeed);
      $$('#fx-reel-speed-picker [data-reel-speed]').forEach((item) => item.classList.toggle('is-selected', item === speed));
      FX.toast(`Playback speed set to ${speed.dataset.reelSpeed}×.`);
      closeOptions();
      return;
    }
    const option = event.target.closest('[data-reel-option]');
    if (option) await handleReelOption(option.dataset.reelOption);
  });
  optionsSupport?.addEventListener('click', async () => {
    if (!currentOptionsReel) return;
    const reel = currentOptionsReel;
    const supportButton = $(`[data-follow-id="${CSS.escape(reel.creator.id)}"]`, feed);
    if (supportButton) await toggleSupport(supportButton);
    closeOptions();
  });
  $('#fx-reel-menu-support-link')?.addEventListener('click', closeOptions);
  $('#reel-gallery-open')?.addEventListener('click', () => fileInput.click());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeUpload(); closeComments(); closeOptions(); }
    if (uploadModal.classList.contains('open') || optionsModal.classList.contains('open') || document.querySelector('.fx-unified-comments-modal')) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      const active = feed.querySelector('.fx-reels-slide:hover') || feed.querySelector('.fx-reels-slide:not([hidden])');
      active?.nextElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      const active = feed.querySelector('.fx-reels-slide:hover') || feed.querySelector('.fx-reels-slide:not([hidden])');
      active?.previousElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  loadReels();
})();
