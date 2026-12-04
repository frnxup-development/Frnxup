(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const esc = value => FX.esc(value == null ? '' : String(value));
const params = new URLSearchParams(location.search);
const pageId = params.get('id');
const slug = params.get('slug');
const urlFor = page => `${location.origin}/Pages/view.html?slug=${encodeURIComponent(page.slug)}`;

async function followerCount(id, visible, owner) {
  if (!visible && owner !== FX.user?.id) return null;
  const { data, error } = await FX.client.rpc('frnxup_page_follower_count', { p_page_id: id });
  if (error) throw error;
  return Number(data || 0);
}

let activePageTab = 'all';
let activePageRender = null;

function currentTabFromUrl() {
  const tab = new URLSearchParams(location.search).get('tab') || 'all';
  return ['all', 'photos', 'reels', 'mentions'].includes(tab) ? tab : 'all';
}

function setPageTabNavigation(page, host, publicMode = false) {
  const nav = $('#page-content-tabs') || $('#public-page-tabs');
  if (!nav || !host) return;
  const routeParam = publicMode ? 'slug' : 'id';
  const routeValue = publicMode ? page.slug : page.id;
  const labels = { all: 'Posts', photos: 'Photos', reels: 'Reels', mentions: 'Mentions' };

  const activate = (tab, updateUrl = true) => {
    activePageTab = ['all', 'photos', 'reels', 'mentions'].includes(tab) ? tab : 'all';
    nav.querySelectorAll('[data-page-media-route]').forEach((link) => {
      const selected = link.dataset.pageMediaRoute === activePageTab;
      link.classList.toggle('active', selected);
      link.setAttribute('aria-current', selected ? 'page' : 'false');
      link.setAttribute('aria-selected', selected ? 'true' : 'false');
      link.href = `${location.pathname}?${routeParam}=${encodeURIComponent(routeValue)}&tab=${encodeURIComponent(link.dataset.pageMediaRoute)}`;
    });
    const heading = $('#page-feed-heading-title') || $('.frnx-page-feed-heading h2');
    if (heading) heading.textContent = labels[activePageTab];
    host.dataset.pageTab = activePageTab;
    if (updateUrl) {
      const next = new URL(location.href);
      next.searchParams.set('tab', activePageTab);
      history.pushState({ frnxupPageTab: activePageTab }, '', `${next.pathname}${next.search}${next.hash}`);
    }
    activePageRender = () => renderPosts(page, host, publicMode, activePageTab);
    activePageRender();
  };

  if (nav.dataset.fxInlineTabsReady !== 'true') {
    nav.dataset.fxInlineTabsReady = 'true';
    nav.addEventListener('click', (event) => {
      const link = event.target.closest('[data-page-media-route]');
      if (!link || !nav.contains(link)) return;
      event.preventDefault();
      const nextTab = link.dataset.pageMediaRoute || 'all';
      if (nextTab !== activePageTab) activate(nextTab);
    });
    window.addEventListener('popstate', () => activate(currentTabFromUrl(), false));
  }
  const initial = currentTabFromUrl();
  const initialUrl = new URL(location.href);
  initialUrl.searchParams.set('tab', initial);
  history.replaceState({ frnxupPageTab: initial }, '', `${initialUrl.pathname}${initialUrl.search}${initialUrl.hash}`);
  activate(initial, false);
}

async function renderPosts(page, host, publicMode = false, filter = 'all') {
  if (!host) return;
  const renderId = Number(host.dataset.fxPageRenderId || 0) + 1;
  host.dataset.fxPageRenderId = String(renderId);
  const isCurrent = () => host.dataset.fxPageRenderId === String(renderId);
  const tabLabel = { all: 'posts', photos: 'photos', reels: 'Reels', mentions: 'mentions' }[filter] || 'posts';
  FXStates.loading(host, { title: `Loading Page ${tabLabel}`, message: 'Loading this Page content without leaving the Page.' });

  let query = FX.client.from('posts')
    .select('id,user_id,page_id,body,media_path,media_type,visibility,status,created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(60);

  if (filter === 'mentions') {
    query = query.is('page_id', null).eq('visibility', 'public').ilike('body', `%@${page.slug}%`);
  } else {
    query = query.eq('page_id', page.id);
  }

  const { data, error } = await query;
  if (!isCurrent()) return;
  if (error) {
    FXStates.fail(host, error, { retry: () => renderPosts(page, host, publicMode, filter) });
    return;
  }
  if (!data?.length) {
    const emptyMessages = {
      all: 'This Page has not published any posts yet.',
      photos: 'This Page has not published any photos yet.',
      reels: 'This Page has not published any Reels yet.',
      mentions: `Public posts mentioning @${page.slug} will appear here.`
    };
    FXStates.empty(host, { title: `No ${filter === 'all' ? 'posts' : filter} to show yet`, message: emptyMessages[filter] || emptyMessages.all });
    return;
  }

  const postIds = data.map((post) => post.id);
  const { data: mediaRows, error: mediaError } = await FX.client.from('post_media')
    .select('post_id,media_path,media_type,sort_order')
    .in('post_id', postIds)
    .order('sort_order', { ascending: true });
  if (!isCurrent()) return;
  if (mediaError) {
    FXStates.fail(host, mediaError, { retry: () => renderPosts(page, host, publicMode, filter), title: 'Page media could not be loaded' });
    return;
  }

  const mediaByPost = new Map();
  (mediaRows || []).forEach((row) => {
    if (!mediaByPost.has(row.post_id)) mediaByPost.set(row.post_id, []);
    mediaByPost.get(row.post_id).push(row);
  });
  data.forEach((post) => {
    if (!mediaByPost.has(post.id) && post.media_path) {
      mediaByPost.set(post.id, [{ post_id: post.id, media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1 }]);
    }
  });

  const mediaForPost = (post) => (mediaByPost.get(post.id) || []).map((item) => ({
    ...item,
    type: String(item.media_type || '').toLowerCase() === 'video' || String(item.media_type || '').toLowerCase() === 'reel'
      || /\.(mp4|mov|webm|m4v)(?:$|\?)/i.test(item.media_path || '') ? 'video' : 'image'
  }));

  const filtered = data.filter((post) => {
    if (filter === 'all' || filter === 'mentions') return true;
    const media = mediaForPost(post);
    return filter === 'photos' ? media.some((item) => item.type === 'image') : media.some((item) => item.type === 'video');
  });

  if (!filtered.length) {
    const message = filter === 'photos'
      ? 'This Page has not published any photos yet.'
      : filter === 'reels'
        ? 'This Page has not published any Reels yet.'
        : `No public posts mentioning @${page.slug} were found yet.`;
    FXStates.empty(host, { title: `No ${filter} to show yet`, message });
    return;
  }

  const allMedia = filtered.flatMap((post) => mediaForPost(post));
  const signedUrls = await Promise.all(allMedia.map((item) => FX.mediaUrl(item.media_path)));
  if (!isCurrent()) return;
  const urlByPath = new Map(allMedia.map((item, index) => [item.media_path, signedUrls[index]]));

  let profilesById = new Map();
  if (filter === 'mentions') {
    const userIds = [...new Set(filtered.map((post) => post.user_id).filter(Boolean))];
    if (userIds.length) {
      const { data: profiles } = await FX.client.from('profiles').select('id,username,display_name').in('id', userIds);
      if (profiles) profilesById = new Map(profiles.map((profile) => [profile.id, profile]));
    }
  }
  if (!isCurrent()) return;

  const cards = filtered.map((post) => {
    const media = mediaForPost(post).filter((item) => {
      if (filter === 'photos') return item.type === 'image';
      if (filter === 'reels') return item.type === 'video';
      return true;
    }).map((item) => ({
      url: urlByPath.get(item.media_path),
      type: item.type,
      name: `frnxup-page-${post.id}-${item.sort_order}.${(item.media_path.split('.').pop() || 'jpg').toLowerCase()}`
    })).filter((item) => item.url);

    const authorProfile = profilesById.get(post.user_id) || {};
    const authorName = filter === 'mentions'
      ? (authorProfile.display_name || authorProfile.username || 'Frnxup member')
      : page.name;
    const authorLine = filter === 'mentions'
      ? `Mentioned @${esc(page.slug)} · ${esc(FX.relative(post.created_at))}`
      : `Frnxup Page · ${esc(FX.relative(post.created_at))}`;
    const fallbackGallery = media.map((item) => item.type === 'video'
      ? `<video controls playsinline preload="metadata" src="${esc(item.url)}" aria-label="Page Reel"></video>`
      : `<img loading="lazy" decoding="async" src="${esc(item.url)}" alt="Photo published by ${esc(page.name)}">`
    ).join('');
    const gallery = window.FXMediaTools?.collage(media, `page-post-${post.id}`, 'Page media') || fallbackGallery;
    return `<article class="card post-card" data-page-post-id="${esc(post.id)}"><div class="post-header"><div class="avatar">${esc(authorName.slice(0, 1).toUpperCase())}</div><div class="post-head-copy"><b>${esc(authorName)}</b><small>${authorLine}</small></div></div>${post.body ? `<div class="post-text">${esc(post.body)}</div>` : ''}${gallery ? `<div class="page-tab-post-media">${gallery}</div>` : ''}<div class="post-actions page-post-actions"><button type="button" data-page-post-comment="${esc(post.id)}">💬 Comment</button></div></article>`;
  });

  if (!isCurrent()) return;
  host.innerHTML = cards.join('');
  FXStates.loaded(host);
}
async function dashboardInit(){await FX.loadUser();if(!FX.user){FX.showAuthNotice('Sign in to manage your Frnxup Page.');return}if(!pageId){location.replace('/Pages/index.html');return}let {data:page,error}=await FX.client.from('frnxup_pages').select('*').eq('id',pageId).eq('owner_user_id',FX.user.id).maybeSingle();if(error){$('#page-toolbar-name').textContent='Page unavailable';$('#page-name').textContent='Page could not be loaded';FXStates.fail($('#page-posts'),error,{retry:dashboardInit});return}if(!page){$('#page-toolbar-name').textContent='Page unavailable';$('#page-name').textContent='Page unavailable';FXStates.render($('#page-posts'),'unavailable',{title:'Page unavailable',message:'This Page may have been removed or you may not have permission to manage it.'});return}FX.setActivePage(page.id);FX.trackActivity?.('page_dashboard_view','frnxup_page',page.id);const primaryButton=$('#page-set-primary'),primaryState=$('#page-primary-state');if(primaryButton){const pageCanBePrimary=page.status==='active'&&page.visibility_mode==='public';primaryButton.textContent=page.is_primary?'✓ Primary Page':pageCanBePrimary?'Make primary Page':'Make Page public first';primaryButton.disabled=!!page.is_primary||!pageCanBePrimary;if(primaryState)primaryState.textContent=page.is_primary?'This is the Page linked by your SUPPORT badge.':pageCanBePrimary?'Choose this Page as the destination for your SUPPORT badge.':'Only an active public Page can be linked by your SUPPORT badge.';primaryButton.onclick=async()=>{primaryButton.disabled=true;const {data,error}=await FX.client.rpc('frnxup_set_primary_page',{p_page_id:page.id});if(error||!(data===true||data==='true')){primaryButton.disabled=false;FX.toast(error?.message||'Primary Page could not be updated.');return;}page.is_primary=true;primaryButton.textContent='✓ Primary Page';if(primaryState)primaryState.textContent='This is the Page linked by your SUPPORT badge.';FX.toast('Primary Page updated.');};}$('#page-toolbar-name').textContent=page.name;$('#page-name').textContent=page.name;$('#page-category').textContent=page.category||'Frnxup Page';$('#page-bio').textContent=page.about||'Add a description to tell visitors about this Page.';$('#page-location').textContent=page.location?`⌖ ${page.location}`:'';$('#page-website').textContent=page.website||'';$('#page-show-followers').checked=!!page.follower_count_visible;const cover=page.cover_path?await FX.mediaUrl(page.cover_path):'';const coverImage=$('#page-cover-image');if(coverImage){coverImage.hidden=!cover;if(cover){coverImage.src=cover;coverImage.onerror=()=>{coverImage.hidden=true;$('#page-cover').style.backgroundImage='none'}}}const avatar=page.avatar_path?await FX.mediaUrl(page.avatar_path):'';if(avatar)$('#page-avatar-wrap').innerHTML=`<div class="avatar-fallback">${esc(page.name.slice(0,1).toUpperCase())}</div><img class="page-avatar-image" src="${esc(avatar)}" alt="${esc(page.name)}" onerror="this.remove()"><button class="pages-button secondary" id="page-avatar-edit" style="position:absolute;right:-4px;bottom:2px;padding:8px">📷</button><input type="file" id="page-avatar-file" accept="image/*" hidden>`;else $('#page-avatar-fallback').textContent=page.name.slice(0,1).toUpperCase();const mediaOpen=$('#page-media-open');if(mediaOpen)mediaOpen.hidden=true;const count=await followerCount(page.id,true,page.owner_user_id);$('#page-follower-summary').textContent=`${Number(count||0).toLocaleString()} supporters`;setPageTabNavigation(page,$('#page-posts'),false);
 $('#page-cover-edit').onclick=()=>$('#page-cover-file').click();$('#page-avatar-wrap').onclick=e=>{if(e.target.closest('#page-avatar-edit')||e.target.id==='page-avatar-wrap'||e.target.id==='page-avatar-fallback')$('#page-avatar-file').click()};const uploadImage=async(file,folder)=>{if(!file||!file.type.startsWith('image/'))throw new Error('Choose an image file.');const path=await FX.upload(file,folder);return path};$('#page-cover-file').onchange=async e=>{try{const path=await uploadImage(e.target.files[0],'pages-cover');const {error}=await FX.client.from('frnxup_pages').update({cover_path:path}).eq('id',page.id);if(error)throw error;page.cover_path=path;const coverUrl=await FX.mediaUrl(path);const coverImg=$('#page-cover-image');if(coverImg){coverImg.src=coverUrl;coverImg.hidden=!coverUrl;coverImg.onerror=()=>coverImg.hidden=true}FX.toast('Page cover updated.')}catch(err){FXStates.failInline('#page-settings-message',err,{retry:()=>$('#page-cover-file').dispatchEvent(new Event('change',{bubbles:true}))})}};const handleAvatarChange=async e=>{try{const path=await uploadImage(e.target.files[0],'pages-avatar');const {error}=await FX.client.from('frnxup_pages').update({avatar_path:path}).eq('id',page.id);if(error)throw error;page.avatar_path=path;const u=await FX.mediaUrl(path);$('#page-avatar-wrap').innerHTML=`<div class="avatar-fallback">${esc(page.name.slice(0,1).toUpperCase())}</div><img class="page-avatar-image" src="${esc(u)}" alt="${esc(page.name)}" onerror="this.remove()"><button class="pages-button secondary" id="page-avatar-edit" style="position:absolute;right:-4px;bottom:2px;padding:8px">📷</button><input type="file" id="page-avatar-file" accept="image/*" hidden>`;FX.toast('Page profile photo updated.')}catch(err){FXStates.failInline('#page-settings-message',err,{retry:()=>$('#page-avatar-file')?.dispatchEvent(new Event('change',{bubbles:true}))})}};$('#page-avatar-wrap').addEventListener('change',e=>{if(e.target.id==='page-avatar-file')handleAvatarChange(e)});
 const copy=async()=>{try{await navigator.clipboard.writeText(urlFor(page));FX.toast('Personalized Page link copied.')}catch(_){prompt('Copy your page link',urlFor(page))}};$('#page-share-link').onclick=copy;$('#page-share-public').onclick=copy;$('#page-switch-personal').onclick=()=>{FX.setActivePage(null);location.href='/Dashboard/index.html'};$('#page-save-settings').onclick=async()=>{const {error}=await FX.client.from('frnxup_pages').update({follower_count_visible:$('#page-show-followers').checked}).eq('id',page.id);$('#page-settings-message').textContent=error?error.message:'Page settings saved.';if(!error)page.follower_count_visible=$('#page-show-followers').checked};const loadPageFollowers=async()=>{const panel=$('#page-followers-panel'),host=$('#page-followers-list');panel.hidden=false;FXStates.loading(host,{title:'Loading Page supporters',message:'Fetching the members who support this Page.'});const {data:rows,error}=await FX.client.from('frnxup_page_followers').select('user_id,created_at').eq('page_id',page.id).order('created_at',{ascending:false});if(error){FXStates.fail(host,error,{retry:loadPageFollowers});return}if(!rows?.length){FXStates.empty(host,{title:'No supporters yet',message:'Members who support this Page will appear here.'});return}const ids=rows.map(x=>x.user_id);const {data:members,error:memberError}=await FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id',ids);if(memberError){FXStates.fail(host,memberError,{retry:loadPageFollowers});return}const map=new Map((members||[]).map(x=>[x.id,x]));host.innerHTML=rows.map(r=>{const m=map.get(r.user_id)||{};return `<div class=\"page-follower-row\"><a href=\"/Dashboard/profile.html?id=${r.user_id}\"><b>${esc(m.display_name||m.username||'Frnxup member')}</b><small>@${esc(m.username||'member')} · ${FX.relative(r.created_at)}</small></a><button type=\"button\" data-remove-follower=\"${r.user_id}\">Remove</button></div>`}).join('');FXStates.loaded(host);host.querySelectorAll('[data-remove-follower]').forEach(btn=>btn.onclick=async()=>{if(!confirm('Remove this supporter from your Page?'))return;const {error}=await FX.client.from('frnxup_page_followers').delete().eq('page_id',page.id).eq('user_id',btn.dataset.removeFollower);if(error)FX.toast(error.message);else{FX.toast('Supporter removed.');const {data,error:countError}=await FX.client.rpc('frnxup_page_follower_count',{p_page_id:page.id});if(countError){FXStates.fail($('#page-followers-list'),countError,{retry:loadPageFollowers,title:'Supporter count could not be refreshed'});return}$('#page-follower-summary').textContent=`${Number(data||0).toLocaleString()} supporters`;loadPageFollowers()}})};$('#page-view-followers').onclick=()=>{const panel=$('#page-followers-panel');if(panel.hidden)loadPageFollowers();else panel.hidden=true};$('#page-edit-details').onclick=()=>{$('#edit-page-name').value=page.name;$('#edit-page-slug').value=page.slug;$('#edit-page-category').value=page.category||'Other';$('#edit-page-about').value=page.about||'';$('#edit-page-location').value=page.location||'';$('#edit-page-website').value=page.website||'';$('#page-edit-modal').classList.add('open')};$('[data-close-edit]').onclick=()=>$('#page-edit-modal').classList.remove('open');$('#page-edit-form').onsubmit=async e=>{e.preventDefault();const payload={name:$('#edit-page-name').value.trim(),slug:$('#edit-page-slug').value.trim().toLowerCase(),category:$('#edit-page-category').value.trim()||'Other',about:$('#edit-page-about').value.trim(),location:$('#edit-page-location').value.trim()||null,website:$('#edit-page-website').value.trim()||null};const {error}=await FX.client.from('frnxup_pages').update(payload).eq('id',page.id);$('#page-edit-message').textContent=error?error.message:'Page details updated.';if(!error){Object.assign(page,payload);$('#page-name').textContent=page.name;$('#page-toolbar-name').textContent=page.name;$('#page-category').textContent=page.category;$('#page-bio').textContent=page.about;$('#page-location').textContent=page.location?`⌖ ${page.location}`:'';$('#page-website').textContent=page.website||'';$('#page-edit-modal').classList.remove('open')}};$('#page-invite-friends').onclick=async()=>{const username=(prompt('Enter the Frnxup username of the friend you want to invite (without @)')||'').replace(/^@/,'').trim().toLowerCase();if(!username)return;const {data:friend}=await FX.client.from('profiles').select('id,username').eq('username',username).maybeSingle();if(!friend){FX.toast('That username was not found.');return}const {error}=await FX.client.from('frnxup_page_invitations').upsert({page_id:page.id,invited_user_id:friend.id,invited_by:FX.user.id,status:'pending'},{onConflict:'page_id,invited_user_id'});FX.toast(error?error.message:'Page invitation sent.');};
 $('#page-create-post').onclick=()=>$('#page-post-modal').classList.add('open');document.querySelector('[data-close-post]').onclick=()=>$('#page-post-modal').classList.remove('open');const fileInput=$('#page-post-media');fileInput.onchange=()=>{const host=$('#page-post-preview');host.replaceChildren();[...fileInput.files].forEach(file=>{const url=URL.createObjectURL(file);const el=document.createElement(file.type.startsWith('video/')?'video':'img');el.src=url;if(el.tagName==='VIDEO'){el.controls=true;el.playsInline=true}host.append(el)});};$('#page-post-form').onsubmit=async e=>{e.preventDefault();const files=[...fileInput.files],videos=files.filter(f=>f.type.startsWith('video/'));if(files.length>20||videos.length>1||(videos.length&&files.length>1)||files.some(f=>!f.type.startsWith('image/')&&!f.type.startsWith('video/'))){$('#page-post-message').textContent='Choose up to 20 photos OR one video.';return}const body=$('#page-post-text').value.trim();if(!body&&!files.length){$('#page-post-message').textContent='Write something or add media.';return}const btn=$('#page-post-submit');btn.disabled=true;$('#page-post-message').textContent='Publishing…';let uploaded=[],postId=null;try{for(const file of files){const path=await FX.upload(file,'posts');uploaded.push({media_path:path,media_type:file.type.startsWith('video/')?'video':'image',sort_order:uploaded.length+1})}const first=uploaded[0]||null;const {data:post,error}=await FX.client.from('posts').insert({user_id:FX.user.id,page_id:page.id,body,media_path:first?.media_path||null,media_type:first?.media_type||null,visibility:'public'}).select('id').single();if(error)throw error;postId=post.id;for(const item of uploaded){const {error}=await FX.client.from('post_media').insert({post_id:post.id,...item});if(error)throw error}$('#page-post-text').value='';fileInput.value='';$('#page-post-preview').replaceChildren();$('#page-post-modal').classList.remove('open');$('#page-post-message').textContent='';FXStates.clearUpload('#page-post-message');FX.toast('Page post published.');activePageRender?.()}catch(err){if(postId)await FX.client.from('posts').delete().eq('id',postId);if(uploaded.length)await FX.client.storage.from('frnxup-media').remove(uploaded.map(x=>x.media_path));FXStates.failUpload('#page-post-message',err,{retry:()=>$('#page-post-form').requestSubmit()})}finally{btn.disabled=false}};
}
async function publicInit(){let q=FX.client.from('frnxup_pages').select('*').eq('status','active');if(slug)q=q.eq('slug',slug);else if(pageId)q=q.eq('id',pageId);else{FXStates.render($('#public-page-posts'),'unavailable',{title:'No Page selected',message:'Open a public Page link to view its posts.'});return}const {data:page,error}=await q.maybeSingle();if(error){$('#public-toolbar-name').textContent='Page unavailable';$('#public-page-name').textContent='Page could not be loaded';FXStates.fail($('#public-page-posts'),error,{retry:publicInit});return}if(!page){$('#public-toolbar-name').textContent='Page unavailable';$('#public-page-name').textContent='Page unavailable';FXStates.render($('#public-page-posts'),'unavailable',{title:'Page unavailable',message:'This Page may have been removed or suspended.'});return}await FX.loadUser();FX.trackActivity?.('page_view','frnxup_page',page.id);$('#public-toolbar-name').textContent=page.name;$('#public-page-name').textContent=page.name;$('#public-page-category').textContent=page.category||'Frnxup Page';$('#public-page-about').textContent=page.about||'';$('#public-page-location').textContent=page.location?`⌖ ${page.location}`:'';$('#public-page-website').textContent=page.website||'';const cover=page.cover_path?await FX.mediaUrl(page.cover_path):'';const coverImg=$('#public-page-cover-image');if(coverImg){coverImg.hidden=!cover;if(cover){coverImg.src=cover;coverImg.onerror=()=>coverImg.hidden=true}}const avatar=page.avatar_path?await FX.mediaUrl(page.avatar_path):'';if(avatar){const avatarHost=$('#public-page-avatar');const avatarImg=document.createElement('img');avatarImg.className='page-avatar-image';avatarImg.alt=page.name;avatarImg.src=avatar;avatarImg.onerror=()=>avatarImg.remove();avatarHost.append(avatarImg)}else $('#public-page-initial').textContent=page.name.slice(0,1).toUpperCase();const mediaOpen=$('#public-page-media-open');if(mediaOpen){mediaOpen.hidden=true;}const count=await followerCount(page.id,page.follower_count_visible,page.owner_user_id);$('#public-page-followers').textContent=count===null?'':`${Number(count||0).toLocaleString()} supporters`;if(!page.follower_count_visible&&page.owner_user_id!==FX.user?.id)$('#public-page-privacy').hidden=false;const own=FX.user?.id===page.owner_user_id;if(own){$('#public-manage-link').hidden=false;$('#public-follow-button').hidden=true;$('#public-manage-link').href=`/Pages/dashboard.html?id=${page.id}`}else if(FX.user){const {data:following,error:followingError}=await FX.client.from('frnxup_page_followers').select('page_id').eq('page_id',page.id).eq('user_id',FX.user.id).maybeSingle();if(followingError){FXStates.fail($('#public-page-posts'),followingError,{retry:publicInit,title:'Page support status could not be checked'});return}const button=$('#public-follow-button');button.textContent=following?'✓ Supporting':'＋ Support Page';button.classList.toggle('following',!!following);button.onclick=async()=>{button.disabled=true;const result=following?await FX.client.from('frnxup_page_followers').delete().eq('page_id',page.id).eq('user_id',FX.user.id):await FX.client.from('frnxup_page_followers').insert({page_id:page.id,user_id:FX.user.id});button.disabled=false;if(result.error)FX.toast(result.error.message);else{FX.toast(following?'You stopped supporting this Page.':'You are now supporting this Page.');publicInit()}}}else{$('#public-follow-button').onclick=()=>location.href='/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search)}
 const share=async()=>{const link=urlFor(page);try{if(navigator.share)await navigator.share({title:page.name,url:link});else{await navigator.clipboard.writeText(link);FX.toast('Page link copied.')}}catch(_){}};$('#public-share-link').onclick=share;setPageTabNavigation(page,$('#public-page-posts'),true)}
 document.addEventListener('click',event=>{const button=event.target.closest('[data-page-post-comment]');if(!button)return;if(!window.FrnxupComments){FX.toast('Comments are unavailable. Refresh and try again.');return;}window.FrnxupComments.openModal({type:'post',contextId:button.dataset.pagePostComment,title:'Page post comments'});});



document.addEventListener('DOMContentLoaded', async () => {
  try {
    const path = location.pathname.toLowerCase();
    if (path.endsWith('/pages/dashboard.html')) await dashboardInit();
    else if (path.endsWith('/pages/view.html')) await publicInit();
  } catch (error) {
    const host = $('#page-posts') || $('#public-page-posts');
    if ($('#page-name')) $('#page-name').textContent = 'Page could not be loaded';
    if ($('#public-page-name')) $('#public-page-name').textContent = 'Page could not be loaded';
    if (host) FXStates.fail(host, error, { retry: () => location.reload(), title: 'Page could not be loaded' });
    else FX.toast(error.message || 'Page could not be loaded.');
  }
}, { once: true });
})();
