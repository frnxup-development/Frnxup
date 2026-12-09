(() => {
const $=FX.qs; let activeFilter='latest', activeContentFilter='all', feedMediaObserver=null;
const creatorFeedMode = document.body?.dataset.fxCreatorsFeed === '1';
function homeSuggestionCard(profile, photoUrl){
 const name=profile.display_name||profile.username||'Frnxup member';
 const mutual=Number(profile.mutual_friends||0),shared=Number(profile.shared_interests||0);
 const detail=mutual?`${mutual} mutual ${mutual===1?'friend':'friends'}`:shared?`${shared} shared ${shared===1?'interest':'interests'}`:'Suggested for you';
 const initials=(name.trim().slice(0,2)||'F').toUpperCase();
 const profileUrl=`/Dashboard/profile.html?id=${encodeURIComponent(profile.id)}`;
 return `<article class="fx-home-suggestion-card"><a class="fx-home-suggestion-photo" href="${profileUrl}" aria-label="View ${FX.esc(name)}’s profile"><span class="fx-home-suggestion-fallback">${FX.esc(initials)}</span>${photoUrl?`<img src="${FX.esc(photoUrl)}" alt="${FX.esc(name)} profile picture" loading="lazy" decoding="async" onerror="this.remove()">`:''}</a><div class="fx-home-suggestion-content"><a class="fx-home-suggestion-name" href="${profileUrl}">${FX.esc(name)}</a><small class="fx-home-suggestion-username">@${FX.esc(profile.username||'member')}</small><small class="fx-home-suggestion-detail">${FX.esc(detail)}</small><button class="button primary fx-home-suggestion-add" type="button" data-home-add-friend="${FX.esc(profile.id)}">＋ Add friend</button></div></article>`;
}
async function loadSuggestions(){
 const host=$('#suggestions');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading your Frnxup Circle',message:'Finding people to connect with.'});if(!FX.user){FXStates.empty(host,{title:'Sign in to see your Frnxup Circle',message:'People to connect with will appear here after you sign in.'});return;}
 const {data,error}=await FX.client.rpc('frnxup_friend_suggestions',{p_limit:12});
 if(error){FXStates.fail(host,error,{retry:loadSuggestions});return;}
 if(!data?.length){FXStates.empty(host,{title:'Your Circle is growing',message:'New people to connect with will appear here.'});return;}
 const ids=data.map(profile=>profile.id);
 const {data:profiles,error:profileError}=await FX.client.from('profiles').select('id,avatar_path').in('id',ids);
 if(profileError){FXStates.fail(host,profileError,{retry:loadSuggestions});return;}
 const avatarPaths=new Map((profiles||[]).map(profile=>[profile.id,profile.avatar_path]));
 const cards=await Promise.all(data.map(async profile=>{
   let photoUrl='';const path=avatarPaths.get(profile.id)||'';
   if(path){try{photoUrl=await FX.mediaUrl(path);}catch(_){photoUrl='';}}
   return homeSuggestionCard(profile,photoUrl);
 }));
 host.innerHTML=cards.join('');FXStates.loaded(host);
 host.onclick=async event=>{
   const button=event.target.closest('[data-home-add-friend]');if(!button||button.disabled)return;
   const targetId=button.dataset.homeAddFriend;if(!targetId||!FX.user)return;
   button.disabled=true;button.textContent='Sending…';
   const {data:request,error:requestError}=await FX.client.from('friend_requests').insert({sender_id:FX.user.id,receiver_id:targetId}).select('id').single();
   if(requestError&&requestError.code!=='23505'){
     button.disabled=false;button.textContent='＋ Add friend';FX.toast(requestError.message||'Friend request could not be sent.');return;
   }
   button.textContent='Request sent ✓';button.classList.add('is-sent');button.removeAttribute('data-home-add-friend');button.disabled=true;
   FX.toast(requestError?'A friend request is already pending.':'Friend request sent.');
 };
}
async function loadRooms(){
 const host=$('#popular-rooms');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading popular rooms',message:'Finding active public communities.'});
 const {data,error}=await FX.client.from('rooms').select('id,name,description,category,member_count').eq('status','active').eq('visibility','public').order('member_count',{ascending:false}).limit(4);
 if(error){FXStates.fail(host,error,{retry:loadRooms});return;}
 if(!data?.length){FXStates.empty(host,{title:'No public rooms to show',message:'Explore Frnxup again later to discover active communities.'});return;}
 host.innerHTML=data.map(r=>`<a href="/Rooms/view.html?id=${r.id}" class="row-card" style="text-decoration:none;padding:9px;border:0"><div class="avatar sm">#</div><div class="grow"><b>${FX.esc(r.name)}</b><small>${r.member_count||0} members · ${FX.esc(r.category||'Community')}</small></div></a>`).join('');FXStates.loaded(host);
}
async function loadStatuses(){
 const host=$('#status-list');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(!FX.user){FXStates.empty(host,{title:'Sign in to see status updates',message:'Stories shared by your community will appear here.'});return;}
 if(!host.querySelector('.fx-story-row'))FXStates.loading(host,{title:'Loading stories and status',message:'Checking for new updates from your community.'});
 const {data,error}=await FX.client.from('statuses').select('id,user_id,text,media_path,media_type,created_at,expires_at,profiles!statuses_user_id_fkey(username,display_name,avatar_path)').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(60);
 if(error){FXStates.fail(host,error,{retry:loadStatuses});return;}
 const groups=new Map();(data||[]).forEach(row=>{if(!groups.has(row.user_id))groups.set(row.user_id,[]);groups.get(row.user_id).push(row)});
 const cards=['<button type="button" class="fx-story-card fx-story-create" data-add-status><span class="fx-story-create-icon">＋</span><span class="fx-story-name">Add to story</span></button>'];
 for(const [userId,rows] of groups){
   const latest=rows[0],media=latest.media_path?await FX.mediaUrl(latest.media_path):'';
   const name=latest.profiles?.display_name||latest.profiles?.username||'Frnxup member';
   const avatar=latest.profiles?.avatar_path?await FX.mediaUrl(latest.profiles.avatar_path):'';
   const background=media&&latest.media_type==='image'?` style="background-image:linear-gradient(0deg,#170F20CC,transparent 65%),url('${FX.esc(media)}')"`:'';
   cards.push(`<button type="button" class="fx-story-card" data-story-user="${FX.esc(userId)}"${background}>${latest.media_type==='video'&&media?'<span class="fx-story-play">▶</span>':''}<span class="fx-story-count">${rows.length}</span>${avatar?`<img class="fx-story-avatar" src="${FX.esc(avatar)}" alt="">`:`<span class="fx-story-avatar fx-story-initial">${FX.esc(name.slice(0,1).toUpperCase())}</span>`}<span class="fx-story-name">${FX.esc(name)}</span></button>`);
 }
 host.innerHTML=`<div class="fx-story-row">${cards.join('')}</div>`;FXStates.loaded(host);
 host.onclick=event=>{
   if(event.target.closest('[data-add-status]')){ $('#status-modal').classList.add('open'); return; }
   const card=event.target.closest('[data-story-user]');if(!card)return;
   const rows=groups.get(card.dataset.storyUser)||[];let index=0;
   const show=async()=>{
     const row=rows[index];const url=row.media_path?await FX.mediaUrl(row.media_path):'';
     let modal=document.querySelector('.fx-story-viewer');if(!modal){modal=document.createElement('div');modal.className='fx-story-viewer';document.body.append(modal);}
     const owner=row.profiles?.display_name||row.profiles?.username||'Frnxup member';
     modal.innerHTML=`<section class="fx-story-panel"><header><b>${FX.esc(owner)}</b><small>${FX.esc(FX.relative(row.created_at))}</small><button class="fx-story-close" type="button">×</button></header><div class="fx-story-content">${row.text?`<p>${FX.esc(row.text)}</p>`:''}${url?(row.media_type==='video'?`<video src="${FX.esc(url)}" controls autoplay playsinline></video>`:`<img src="${FX.esc(url)}" alt="Status photo">`):''}</div><footer><span>${index+1} / ${rows.length}</span>${url?'<button type="button" class="fx-story-save">↓ Save to device</button>':''}<button type="button" class="fx-story-prev" ${index===0?'disabled':''}>Previous</button><button type="button" class="fx-story-next" ${index>=rows.length-1?'disabled':''}>Next</button></footer><small class="fx-story-expiry">Expires ${FX.time(row.expires_at)}</small></section>`;
     modal.classList.add('open');modal.querySelector('.fx-story-close').onclick=()=>modal.classList.remove('open');
     modal.querySelector('.fx-story-prev').onclick=()=>{if(index>0){index--;show();}};modal.querySelector('.fx-story-next').onclick=()=>{if(index<rows.length-1){index++;show();}};
     modal.querySelector('.fx-story-save')?.addEventListener('click',()=>window.FXMediaTools?.save(url,`frnxup-status-${row.id}.${(row.media_path?.split('.').pop()|| (row.media_type==='video'?'mp4':'jpg')).toLowerCase()}`));
   };show();
 };
}
function observeFeedVideos(host){
 if(feedMediaObserver)feedMediaObserver.disconnect();
 const videos=[...host.querySelectorAll('[data-feed-video]')];
 if(!videos.length)return;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 feedMediaObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const video=entry.target;
   if(entry.isIntersecting&&entry.intersectionRatio>=.45&&!reduced){video.muted=video.dataset.userMuted!=='false';video.play().catch(()=>{});}
   else video.pause();
 }),{threshold:[0,.2,.45,.75]});
 videos.forEach(video=>{video.muted=true;feedMediaObserver.observe(video);});
}
function socialBodyMarkup(body){return window.FXSocialText?.render?window.FXSocialText.render(body):FX.esc(body||'').replace(/\r?\n/g,'<br>');}
function socialLocationMarkup(post){return window.FXSocialText?.locationMarkup?window.FXSocialText.locationMarkup(post.location_label,post.location_lat,post.location_lon):'';}
function captionMarkup(body,kind='post'){
 if(!body)return '';
 const safe=socialBodyMarkup(body);
 if(kind==='reel')return `<div class="fx-feed-reel-caption fx-post-caption is-collapsed" data-post-caption><p class="fx-caption-text">${safe}</p><button type="button" class="fx-caption-toggle" data-caption-toggle hidden>See all</button></div>`;
 return `<div class="post-text fx-post-caption is-collapsed" data-post-caption><span class="fx-caption-text">${safe}</span><button type="button" class="fx-caption-toggle" data-caption-toggle hidden>See all</button></div>`;
}
function setupPostCaptions(host){
 const captions=[...host.querySelectorAll('[data-post-caption]')];
 if(!captions.length)return;
 const measure=()=>captions.forEach(caption=>{
   const text=caption.querySelector('.fx-caption-text'),button=caption.querySelector('[data-caption-toggle]');
   if(!text||!button)return;
   // Character count catches long text even on browsers where line-clamp
   // doesn't expose the unclamped height through scrollHeight.
   const longByLength=(text.textContent||'').trim().length>180;
   const longByLayout=text.scrollHeight>text.clientHeight+2;
   const shouldCollapse=longByLength||longByLayout;
   button.hidden=!shouldCollapse;
   if(!shouldCollapse){caption.classList.remove('is-collapsed','is-expanded');}
 });
 if('requestAnimationFrame' in window)requestAnimationFrame(measure);else setTimeout(measure,0);
}
function pollMarkup(postId,poll,myVote,results){if(!poll)return '';const total=results.reduce((n,r)=>n+Number(r.vote_count||0),0),closed=new Date(poll.expires_at)<=new Date(),reveal=myVote!==undefined||closed;return `<div class="poll-widget"><div class="poll-question">${FX.esc(poll.question)}</div>${(poll.options||[]).map((label,index)=>{const r=results.find(x=>Number(x.option_index)===index),count=Number(r?.vote_count||0),pct=total?Math.round(count*100/total):0;return reveal?`<div class="poll-result"><span class="poll-result-bar" style="width:${pct}%"></span><div class="poll-result-label"><b>${FX.esc(label)} ${myVote===index?'✓':''}</b><span>${pct}% · ${count}</span></div></div>`:`<button class="poll-choice" data-poll-vote="${postId}" data-option="${index}">${FX.esc(label)}</button>`}).join('')}<div class="poll-meta">${total} vote${total===1?'':'s'} · ${closed?'Poll closed':`Closes ${FX.time(poll.expires_at)}`}</div></div>`}

async function appendSponsoredAds(host){
 try{
  const {data:ads,error}=await FX.client.rpc('frnxup_ads_get_feed',{p_limit:2});
  if(error||!ads?.length)return;
  const cards=await Promise.all(ads.map(async ad=>{
   let media='';if(ad.media_path){try{media=/^https:\/\//i.test(ad.media_path)?ad.media_path:await FX.mediaUrl(ad.media_path);}catch(_){}}
   const destination=/^https:\/\//i.test(ad.destination_url||'')?ad.destination_url:'';
   const mediaMarkup=media?(ad.media_type==='video'?`<video class="fx-sponsored-video" src="${FX.esc(media)}" controls playsinline preload="metadata"></video>`:`<a class="fx-sponsored-media" data-ad-click="${FX.esc(ad.campaign_id)}" data-ad-creative="${FX.esc(ad.creative_id)}" href="${FX.esc(destination||'#')}" ${destination?'target="_blank" rel="noopener noreferrer"':''}><img src="${FX.esc(media)}" alt="${FX.esc(ad.headline)}" loading="lazy"></a>`):'';
   return `<article class="post-card fx-sponsored-ad" data-ad-card="${FX.esc(ad.campaign_id)}" data-ad-creative="${FX.esc(ad.creative_id)}"><div class="post-head"><div class="post-author"><div class="avatar">AD</div><div><b>${FX.esc(ad.business_name||'Sponsored')}</b><small>Sponsored · Advertisement</small></div></div><span class="fx-sponsored-label">Sponsored</span></div>${mediaMarkup}<div class="post-text"><b>${FX.esc(ad.headline)}</b>${ad.body?`<p>${FX.esc(ad.body)}</p>`:''}</div>${destination?`<a class="button primary fx-sponsored-cta" data-ad-click="${FX.esc(ad.campaign_id)}" data-ad-creative="${FX.esc(ad.creative_id)}" href="${FX.esc(destination)}" target="_blank" rel="noopener noreferrer">${FX.esc(ad.call_to_action||'Learn more')} ↗</a>`:''}</article>`;
  }));
  if(!cards.length)return;
  const nodes=cards.join('');
  const children=host.children;
  const insertAt=Math.min(3,children.length);
  if(children.length>insertAt)children[insertAt].insertAdjacentHTML('beforebegin',nodes);else host.insertAdjacentHTML('beforeend',nodes);
  const adNodes=[...host.querySelectorAll('[data-ad-card]')].filter(n=>n.dataset.adTracked!=='1');
  if('IntersectionObserver'in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const el=entry.target;el.dataset.adTracked='1';FX.client.rpc('frnxup_ads_record_impression',{p_campaign_id:el.dataset.adCard,p_creative_id:el.dataset.adCreative}).catch(()=>{});observer.unobserve(el);}}),{threshold:.5});
   adNodes.forEach(n=>observer.observe(n));
  }else adNodes.forEach(n=>{n.dataset.adTracked='1';FX.client.rpc('frnxup_ads_record_impression',{p_campaign_id:n.dataset.adCard,p_creative_id:n.dataset.adCreative}).catch(()=>{});});
  host.querySelectorAll('[data-ad-click]').forEach(link=>link.addEventListener('click',event=>{const href=link.href;if(!href||href.endsWith('#'))return;event.preventDefault();window.open(href,'_blank','noopener,noreferrer');FX.client.rpc('frnxup_ads_record_click',{p_campaign_id:link.dataset.adClick,p_creative_id:link.dataset.adCreative}).catch(()=>{});}));
 }catch(_){/* Ads must never prevent the organic feed from rendering. */}
}

/* Live Feed media URL resolver.
   The home feed can contain far more attachments than a profile or Page view.
   Sign them in batches, cache only until shortly before expiry, and use a small
   concurrency fallback when the batch endpoint is unavailable. */
const feedMediaUrlCache=new Map();
function feedMediaIsRemote(path){return /^(?:https?:|data:|blob:)/i.test(String(path||'').trim());}
function feedMediaKind(item){
 const declared=String(item?.media_type||item?.type||'').trim().toLowerCase();
 const path=String(item?.media_path||item?.path||'').split(/[?#]/,1)[0];
 if(declared==='video'||declared==='reel'||declared.startsWith('video/')||/\.(?:mp4|m4v|mov|webm|ogv|ogg|3gp|avi|mkv)$/i.test(path))return 'video';
 return 'image';
}
async function safeFeedMediaUrl(path){
 if(!path)return '';
 const value=String(path).trim();
 if(feedMediaIsRemote(value))return value;
 try{return await FX.mediaUrl(value)||'';}catch(_){return '';}
}
async function resolveFeedMediaUrls(paths){
 const unique=[...new Set((paths||[]).filter(Boolean).map(path=>String(path).trim()))];
 const resolved=new Map(),now=Date.now(),pending=[];
 unique.forEach(path=>{
   if(feedMediaIsRemote(path)){resolved.set(path,path);return;}
   const cached=feedMediaUrlCache.get(path);
   if(cached&&cached.expiresAt>now+30000)resolved.set(path,cached.url);
   else pending.push(path);
 });
 const store=(path,url)=>{
   if(!path||!url)return;
   resolved.set(path,url);
   feedMediaUrlCache.set(path,{url,expiresAt:Date.now()+50*60*1000});
 };
 for(let start=0;start<pending.length;start+=50){
   const batch=pending.slice(start,start+50);
   try{
     const {data,error}=await FX.client.storage.from('frnxup-media').createSignedUrls(batch,3600);
     if(error)throw error;
     (data||[]).forEach((item,index)=>{
       const path=item?.path||batch[index];
       const url=item?.signedUrl||item?.signedURL||'';
       if(!item?.error&&url)store(path,url);
     });
   }catch(error){
     console.warn('Live Feed batch media signing failed; trying individual URLs.',error?.message||error);
   }
 }
 const missing=pending.filter(path=>!resolved.has(path));
 let cursor=0;
 const workers=Array.from({length:Math.min(4,missing.length)},async()=>{
   while(cursor<missing.length){
     const path=missing[cursor++];
     const url=await safeFeedMediaUrl(path);
     if(url)store(path,url);
   }
 });
 await Promise.all(workers);
 return resolved;
}
function feedNativeMediaFallback(media,postId){
 const available=(media||[]).filter(item=>item&&item.url);
 if(!available.length)return '';
 media=available;
 if(media.length===1&&media[0].type==='video')return `<div class="fx-feed-video-card"><video src="${FX.esc(media[0].url)}" controls playsinline preload="metadata" aria-label="Video post"></video></div>`;
 const tiles=media.slice(0,20).map((item,index)=>{
   const element=item.type==='video'
     ? `<video src="${FX.esc(item.url)}" controls playsinline preload="metadata" aria-label="Video ${index+1}" style="display:block;width:100%;height:100%;object-fit:contain;background:#100B15"></video>`
     : `<img src="${FX.esc(item.url)}" loading="lazy" decoding="async" alt="Photo ${index+1}" style="display:block;width:100%;height:100%;object-fit:contain;background:#F4EFF8">`;
   return `<div style="position:relative;min-width:0;min-height:180px;aspect-ratio:4/3;overflow:hidden;background:#F4EFF8">${element}</div>`;
 }).join('');
 return `<div class="fx-feed-native-media-fallback" style="display:grid;grid-template-columns:repeat(${media.length===1?1:2},minmax(0,1fr));gap:4px;width:100%;margin:10px 0;overflow:hidden">${tiles}</div>`;
}
function annotateFeedMediaMarkup(markup,media){
 let html=String(markup||'');
 (media||[]).forEach(item=>{
   if(!item?.url||!item?.path)return;
   const source=`src="${FX.esc(item.url)}"`,attribute=`data-fx-feed-media-path="${FX.esc(item.path)}"`;
   html=html.split(source).join(`${attribute} ${source}`);
 });
 return html;
}
function installFeedMediaRetry(host){
 if(!host||host.dataset.fxMediaRetryInstalled==='1')return;
 host.dataset.fxMediaRetryInstalled='1';
 host.addEventListener('error',async event=>{
   const element=event.target;
   if(!element||!(/^(IMG|VIDEO)$/).test(element.tagName||''))return;
   const path=element.dataset?.fxFeedMediaPath;
   if(!path||element.dataset.fxFeedMediaRetried==='1')return;
   element.dataset.fxFeedMediaRetried='1';
   try{
     const fresh=await safeFeedMediaUrl(path);
     if(fresh&&fresh!==element.src)element.src=fresh;
   }catch(error){console.warn('Live Feed media refresh failed.',error?.message||error);}
 },true);
}

async function loadFeed(){
 const host=$('#feed-list');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(!FX.user){FXStates.empty(host,{title:'Sign in to see your feed',message:'Posts from friends and communities will appear here.'});return;}
 if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading your feed',message:'Fetching the latest posts from your Frnxup community.'});
 if(creatorFeedMode){try{await window.FXCreatorFeedPromise;}catch(_){return;}if(!window.FXCreatorPage?.id){FXStates.empty(host,{title:'Choose your Frnxup Page',message:'Switch to a Page you own to publish and view its creator feed.',href:'/Pages/index.html'});return;}}
 let q=FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,content_type,visibility,location_label,location_lat,location_lon,created_at,profiles!posts_user_id_fkey(username,display_name,avatar_path),post_reactions(user_id,reaction),repost_of').eq('status','published').order('created_at',{ascending:false}).limit(40);
 if(creatorFeedMode) q=q.eq('page_id',window.FXCreatorPage.id);
 if(activeContentFilter!=='all')q=q.eq('content_type',activeContentFilter);
 const hashtagParam=new URLSearchParams(location.search).get('hashtag')||'';
 if(/^[A-Za-z0-9_]{1,64}$/.test(hashtagParam))q=q.ilike('body','%#'+hashtagParam+'%');
 if(activeFilter==='friends' && !creatorFeedMode){
   const {data:fs,error:friendshipError}=await FX.client.from('friendships').select('user_a,user_b').or(`user_a.eq.${FX.user.id},user_b.eq.${FX.user.id}`);
   if(friendshipError){FXStates.fail(host,friendshipError,{retry:loadFeed});return;}
   const ids=(fs||[]).map(x=>x.user_a===FX.user.id?x.user_b:x.user_a);
   if(!ids.length){FXStates.empty(host,{title:'Your friends-only feed is empty',message:'Add friends to see their updates here.'});return;}
   q=q.in('user_id',ids);
 }
 const {data,error}=await q;
 if(error){FXStates.fail(host,error,{retry:loadFeed});return;}
 if(!data?.length){FXStates.empty(host,{title:'Your feed is waiting for its first post',message:'There are no posts to show right now. Share something or connect with more people.'});return;}
 const ids=data.map(p=>p.id);const authorIds=[...new Set(data.map(p=>p.user_id).filter(Boolean))];
 const {data:authorPagesData,error:authorPagesError}=await FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,is_primary,visibility_mode').in('owner_user_id',authorIds).eq('status','active').eq('visibility_mode','public').order('created_at',{ascending:false});
 const authorPages=authorPagesError?[]:(authorPagesData||[]);
 const pageById=new Map((authorPages||[]).map(x=>[x.id,x]));const pageByOwner=new Map();[...(authorPages||[])].sort((a,b)=>Number(!!b.is_primary)-Number(!!a.is_primary)).forEach(x=>{if(!pageByOwner.has(x.owner_user_id))pageByOwner.set(x.owner_user_id,x)});
 const memberFollowIds=authorIds.filter(id=>id!==FX.user.id),pageFollowIds=[...new Set(data.map(post=>post.page_id).filter(Boolean).concat(authorPages.map(authorPage=>authorPage.id)))];let followingMembers=new Set(),followingPages=new Set();
 if(memberFollowIds.length){const result=await FX.client.from('user_follows').select('following_id').eq('follower_id',FX.user.id).in('following_id',memberFollowIds);if(!result.error)followingMembers=new Set((result.data||[]).map(row=>row.following_id));}
 if(pageFollowIds.length){const result=await FX.client.from('frnxup_page_followers').select('page_id').eq('user_id',FX.user.id).in('page_id',pageFollowIds);if(!result.error)followingPages=new Set((result.data||[]).map(row=>row.page_id));}
 const ids2=ids;const repostIds=[...new Set(data.map(p=>p.repost_of).filter(Boolean))];let repostAuthors=new Map();
 if(repostIds.length){const {data:originals}=await FX.client.from('posts').select('id,profiles!posts_user_id_fkey(username,display_name)').in('id',repostIds);repostAuthors=new Map((originals||[]).map(x=>[x.id,x.profiles]));}
 const [mediaRowsResult,pollResult,voteResult,commentsResult,actionCounts]=await Promise.all([
   FX.client.from('post_media').select('id,post_id,media_path,media_type,sort_order').in('post_id',ids).order('sort_order',{ascending:true}),
   FX.client.from('post_polls').select('post_id,question,options,expires_at').in('post_id',ids),
   FX.client.from('poll_votes').select('post_id,option_index').eq('user_id',FX.user.id).in('post_id',ids),
   FX.client.from('post_comments').select('post_id').in('post_id',ids).eq('status','published'),
   Promise.resolve().then(()=>window.FXPostReactions?.loadCounts(ids)||new Map()).catch(()=>new Map())
 ]);
 /* Supporting tables decorate the feed; they must not hide the published posts if
    one supporting lookup is unavailable or denied. */
 const mediaByPost=new Map();
 if(mediaRowsResult?.error)console.warn('Live Feed post_media lookup failed; the primary post media_path fallback will be used.',mediaRowsResult.error.message||mediaRowsResult.error);
 ((mediaRowsResult&&!mediaRowsResult.error&&mediaRowsResult.data)||[]).forEach(row=>{
   if(!row?.post_id||!row?.media_path)return;
   if(!mediaByPost.has(row.post_id))mediaByPost.set(row.post_id,[]);
   mediaByPost.get(row.post_id).push(row);
 });
 /* Some older posts only have posts.media_path; others have both the legacy
    field and post_media rows. Merge by path so the primary attachment is never
    lost and no duplicate is introduced. */
 for(const post of data){
   if(!post.media_path)continue;
   const items=mediaByPost.get(post.id)||[];
   if(!items.some(item=>item.media_path===post.media_path)){
     items.push({id:null,post_id:post.id,media_path:post.media_path,media_type:post.media_type||'image',sort_order:items.length?Math.min(...items.map(item=>Number(item.sort_order)||1))-0.5:1});
     mediaByPost.set(post.id,items);
   }
 }
 mediaByPost.forEach(items=>items.sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)));
 const allMedia=[...mediaByPost.values()].flat();
 const pathsToSign=[...allMedia.map(item=>item.media_path),...data.map(post=>post.profiles?.avatar_path||''),...authorPages.map(page=>page.avatar_path||'')];
 const signedUrlMap=await resolveFeedMediaUrls(pathsToSign);
 const authorAvatars=data.map(post=>post.profiles?.avatar_path?signedUrlMap.get(String(post.profiles.avatar_path).trim())||'':'');
 const pageAvatars=authorPages.map(page=>page.avatar_path?signedUrlMap.get(String(page.avatar_path).trim())||'':'');
 const pageAvatarMap=new Map((authorPages||[]).map((page,index)=>[page.id,pageAvatars[index]]));
 const urlMap=new Map(allMedia.map(item=>[item.media_path,signedUrlMap.get(String(item.media_path||'').trim())||'']));
 const polls=(pollResult&&!pollResult.error&&pollResult.data)||[],votes=Object.fromEntries(((voteResult&&!voteResult.error&&voteResult.data)||[]).map(v=>[v.post_id,Number(v.option_index)]));const commentCounts=new Map();((commentsResult&&!commentsResult.error&&commentsResult.data)||[]).forEach(row=>commentCounts.set(row.post_id,(commentCounts.get(row.post_id)||0)+1));let resultRows=[];
 if(polls.length){const {data:r,error:pollResultsError}=await FX.client.rpc('frnxup_poll_results',{p_post_ids:polls.map(x=>x.post_id)});resultRows=pollResultsError?[]:(r||[]);} 
 const pollMap=Object.fromEntries(polls.map(x=>[x.post_id,x]));
 host.innerHTML=await Promise.all(data.map(async (p,postIndex)=>{
   const mine=p.post_reactions?.some(r=>r.user_id===FX.user.id),pResults=resultRows.filter(r=>r.post_id===p.id);
   const media=(mediaByPost.get(p.id)||[]).map(item=>{
     const type=feedMediaKind(item),path=String(item.media_path||''),extension=(path.match(/\.([a-z0-9]{2,6})(?:[?#]|$)/i)||[])[1]||(type==='video'?'mp4':'jpg');
     return {id:item.id||null,path:item.media_path,media_path:item.media_path,url:urlMap.get(item.media_path)||'',type,name:`frnxup-${p.id}-${item.sort_order||1}.${extension.toLowerCase()}`};
   }).filter(item=>item.path);
   const galleryKey=`post-${p.id}`;
   const page=p.page_id?pageById.get(p.page_id):null;const supportPage=pageByOwner.get(p.user_id)||page;const creatorPage=creatorFeedMode?window.FXCreatorPage:null;const authorName=creatorPage?.name||p.profiles?.display_name||p.profiles?.username||'Frnxup member';const supporting=!!supportPage&&followingPages.has(supportPage.id);const authorLink=creatorPage?`/Pages/page.html?id=${encodeURIComponent(creatorPage.id)}`:supportPage?(supportPage.owner_user_id===FX.user.id?`/Pages/dashboard.html?id=${encodeURIComponent(supportPage.id)}`:(supportPage.slug?`/Pages/page.html?slug=${encodeURIComponent(supportPage.slug)}`:`/Pages/page.html?id=${encodeURIComponent(supportPage.id)}`)):`/Dashboard/profile.html?id=${encodeURIComponent(p.user_id)}`;const avatarUrl=creatorPage?(window.FXCreatorAvatarUrl||''):authorAvatars[postIndex];const supportBadge=creatorPage?'':(supportPage?(supportPage.owner_user_id===FX.user.id?'<span class="fx-post-support-badge is-own-page" aria-label="This is your Frnxup Page">YOUR PAGE</span>':`<button type="button" class="fx-post-support-badge ${supporting?'is-supporting':''}" data-page-support-id="${FX.esc(supportPage.id)}" data-page-supporting="${supporting?'1':'0'}" aria-pressed="${supporting?'true':'false'}" aria-label="${supporting?'Stop supporting':'Support'} ${FX.esc(supportPage.name||authorName)}">${supporting?'SUPPORTING':'SUPPORT'}</button>`):'');
   const storedContentType=String(p.content_type||'').toLowerCase();
   const hasVideo=media.some(item=>item.type==='video');
   const contentType=media.length?(storedContentType==='reel'&&hasVideo?'reel':hasVideo?'video':'image'):(storedContentType||'text');
   let gallery='';
   if(media.length>1&&window.FXPostMediaInteractions){
     try{gallery=await window.FXPostMediaInteractions.render(media,{scope:'post',parentId:p.id,title:'Photos and videos in post',hideTileActions:true})||'';}catch(mediaRenderError){console.warn('Enhanced Live Feed media gallery failed; using the standard media renderer.',mediaRenderError?.message||mediaRenderError);gallery='';}
   }
   if(!gallery&&contentType==='reel'&&media[0]?.type==='video'&&media.length===1){
     const isPage=!!page,followId=isPage?page.id:p.user_id,following=isPage?followingPages.has(followId):followingMembers.has(followId),canFollow=isPage?page.owner_user_id!==FX.user.id:p.user_id!==FX.user.id;
     const followButton=canFollow&&!isPage?`<button type="button" class="fx-feed-reel-follow ${following?'following':''}" data-feed-follow-id="${FX.esc(followId)}" data-feed-follow-kind="member" data-feed-following="${following?'1':'0'}">${following?'Following ✓':'Follow'}</button>`:'';
     gallery=`<section class="fx-feed-reel-media"><video data-feed-video="${p.id}" class="fx-feed-auto-video fx-feed-reel-video" src="${FX.esc(media[0].url)}" muted loop playsinline preload="metadata" aria-label="Reel video"></video><div class="fx-feed-reel-shade"></div><button class="fx-feed-video-sound" type="button" data-feed-sound="${p.id}" aria-label="Turn sound on">🔇</button><div class="fx-feed-reel-info"><div class="fx-feed-reel-creator"><b>${FX.esc(authorName)}</b>${supportBadge}${followButton}</div><span>${FX.esc(p.profiles?.username?`@${p.profiles.username}`:'Frnxup creator')}</span>${p.body?captionMarkup(p.body,'reel'):''}<a href="/Reels/index.html?post=${encodeURIComponent(p.id)}">Open full-screen Reels ↗</a></div></section>`;
   }else if(!gallery&&media.length===1&&media[0]?.type==='video'){
     gallery=`<div class="fx-feed-video-card"><video data-feed-video="${p.id}" class="fx-feed-auto-video" src="${FX.esc(media[0].url)}" muted playsinline controls preload="metadata" aria-label="Video post"></video><button type="button" class="fx-feed-video-sound" data-feed-sound="${p.id}" aria-label="Turn sound on">🔇 Sound</button></div>`;
   }else if(!gallery&&media.length){
     try{gallery=window.FXMediaTools?.collage(media,galleryKey,media.length>1?'Photos and videos in post':'Post media')||'';}catch(mediaCollageError){console.warn('Standard Live Feed media renderer failed.',mediaCollageError?.message||mediaCollageError);gallery='';}
     if(!gallery)gallery=feedNativeMediaFallback(media,p.id);
   }
   gallery=annotateFeedMediaMarkup(gallery,media);
   const isReel=contentType==='reel';
   const shouldCollapseCaption=isReel||contentType==='image'||contentType==='video';
   const postCaption=p.body?(isReel?captionMarkup(p.body,'reel'):shouldCollapseCaption?captionMarkup(p.body):`<div class="post-text">${socialBodyMarkup(p.body)}</div>`):'';
   const placeMarkup=socialLocationMarkup(p);
   const myReaction=p.post_reactions?.find(reaction=>reaction.user_id===FX.user.id)?.reaction||'';const actions=window.FXPostReactions?.markup(p.id,p.post_reactions||[],commentCounts.get(p.id)||0,actionCounts.get(p.id)||{})||`<div class="post-actions"><button data-comment="${p.id}">Comments</button></div>`;
   const visibleActions=media.length>1&&gallery?'':actions;
   return `<article class="card post-card fx-post-card-${FX.esc(contentType)}" data-post="${p.id}" data-owner="${p.user_id}" data-content-type="${FX.esc(contentType)}" data-my-reaction="${FX.esc(myReaction)}"><div class="post-header"><a class="avatar" href="${authorLink}">${avatarUrl?`<img src="${FX.esc(avatarUrl)}" alt="">`:FX.esc(authorName.slice(0,2).toUpperCase())}</a><div class="post-head-copy"><div class="fx-post-author-line"><b><a href="${authorLink}">${FX.esc(authorName)}</a></b>${supportBadge}</div><small><a class="fx-post-handle-link" href="${authorLink}">@${FX.esc(creatorFeedMode?(window.FXCreatorPage?.slug||'creator'):p.profiles?.username||'member')}</a> · ${FX.relative(p.created_at)} · ${FX.esc(p.visibility)}</small></div><button class="post-more" data-post-menu="${p.id}" aria-label="Post options" title="Post options">•••</button></div>${p.repost_of?`<div class="repost-label">↻ Reposted from ${FX.esc(repostAuthors.get(p.repost_of)?.display_name||repostAuthors.get(p.repost_of)?.username||'another member')}</div>`:''}${postCaption}${placeMarkup}${gallery}${pollMarkup(p.id,pollMap[p.id],votes[p.id],pResults)}${visibleActions}</article>`;
 }));installFeedMediaRetry(host);window.FXMusicPlayback?.scan(host);await appendSponsoredAds(host);FXStates.loaded(host);setupPostCaptions(host);observeFeedVideos(host);
}
async function createPost(){
 const editor=$('#post-modal');
 const rawBody=$('#post-content').value.trim(),files=[...($('#post-media').files||[])],visibility=$('#post-visibility').value,msg=$('#post-message'),pollActive=!$('#poll-builder').hidden,question=$('#poll-question').value.trim(),options=[...document.querySelectorAll('.poll-option')].map(x=>x.value.trim()).filter(Boolean),musicTrackId=window.FXMusicLibrary?.selectedId(editor)||'';
 const composer=window.FXComposerTools;
 const selectedFriends=composer?.selectedFriends(editor)||[];
 const selectedLocation=composer?.selectedLocation(editor)||{label:$('#post-location-label')?.value.trim()||'',lat:null,lon:null};
 const body=composer?.taggedText(rawBody||question||(musicTrackId?'Shared a soundtrack':files.length?'Shared photos and videos':''),selectedFriends)||(rawBody||question||(musicTrackId?'Shared a soundtrack':files.length?'Shared photos and videos':''));
 if(!rawBody&&!files.length&&!pollActive&&!musicTrackId&&!selectedFriends.length){FX.setMessage(msg,'Write something, attach media, add music, tag a friend or create a poll.','error');return;}
 if(pollActive&&(question.length<3||options.length<2)){FX.setMessage(msg,'Add a poll question and at least two options.','error');return;}
 if(files.length>20||files.some(file=>!file.type.startsWith('image/')&&!file.type.startsWith('video/'))){FX.setMessage(msg,'Choose up to 20 photos and videos.','error');return;}
 if(body.length>5000){FX.setMessage(msg,'Your text and friend tags exceed the 5,000-character limit.','error');return;}
 if(!FX.user){location.href='/Auth/index.html';return;}
 const submit=$('#publish-post');submit.disabled=true;if($('#publish-post-top'))$('#publish-post-top').disabled=true;let uploaded=[],postId=null;
 try{
   for(const file of files){const path=await FX.upload(file,'posts');uploaded.push({media_path:path,media_type:file.type.startsWith('video/')?'video':'image',sort_order:uploaded.length+1});}
   const first=uploaded[0]||null;
   const activePageId=creatorFeedMode?(window.FXCreatorPage?.id||FX.activePageId()):FX.activePageId();
   const {data:post,error}=await FX.client.from('posts').insert({user_id:FX.user.id,page_id:activePageId,body,media_path:first?.media_path||null,media_type:first?.media_type||null,content_type:!uploaded.length?'text':first?.media_type==='video'?'video':'image',visibility,location_label:selectedLocation.label||null,location_lat:selectedLocation.lat,location_lon:selectedLocation.lon}).select('id').single();
   if(error)throw error;postId=post.id;
   for(const item of uploaded){const {error:mediaError}=await FX.client.from('post_media').insert({post_id:post.id,...item});if(mediaError)throw new Error(`${mediaError.message}. Ensure the post-photo migration has been run in Supabase.`);}
   if(musicTrackId){const {error:musicError}=await FX.client.from('post_music').insert({post_id:post.id,track_id:musicTrackId,added_by:FX.user.id});if(musicError)throw new Error(`${musicError.message}. Ensure the Frnxup Music Library migration has been run and this track is licensed for use.`);}
   if(pollActive){const expiry=new Date(Date.now()+Number($('#poll-duration').value)*86400000).toISOString();const {error:pollError}=await FX.client.from('post_polls').insert({post_id:post.id,question,options,expires_at:expiry});if(pollError)throw pollError;}
   if(selectedFriends.length)await composer.savePostTags(post.id,selectedFriends);
   $('#post-modal').classList.remove('open');document.body.classList.remove('fx-create-post-open');$('#post-content').value='';$('#post-media').value='';window.FXMusicLibrary?.clear(editor);composer?.reset(editor);$('#poll-question').value='';document.querySelectorAll('.poll-option').forEach(x=>x.value='');$('#poll-builder').hidden=true;var uploadPreview=document.querySelector('.fx-upload-preview[data-for="post-media"]');if(uploadPreview)uploadPreview.innerHTML='';$('#post-content').style.backgroundColor='#FBF8FE';editor.querySelectorAll('[data-post-bg]').forEach((button,index)=>button.classList.toggle('is-active',index===0));$('#post-content-count').textContent='0';
   FX.toast(uploaded.length>1?'Your photo and video post has been published.':pollActive?'Your poll has been published.':'Your post has been published.');msg.nextElementSibling?.matches('[data-fx-upload-state-slot]')&&msg.nextElementSibling.remove();msg.textContent='';await loadFeed();
 }catch(e){if(postId)await FX.client.from('posts').delete().eq('id',postId);if(uploaded.length)await FX.client.storage.from('frnxup-media').remove(uploaded.map(x=>x.media_path));FXStates.failUpload(msg,e,{retry:createPost});}
 finally{submit.disabled=false;if($('#publish-post-top'))$('#publish-post-top').disabled=false;}
}
function setCapturedPostFile(file){
 const input=$('#post-media');const transfer=new DataTransfer();transfer.items.add(file);input.files=transfer.files;input.multiple=file.type.startsWith('image/');input.accept=file.type.startsWith('image/')?'image/*':'video/*';input.dispatchEvent(new Event('change',{bubbles:true}));
}
function launchPostCamera(mode='all'){
 if(!FX.user){location.href='/Auth/index.html';return;}
 $('#post-modal').classList.add('open');
 if(!window.FXCamera){FX.toast('Camera is not available. Choose a file from your device.');return;}
 window.FXCamera.open({mode,onFile:setCapturedPostFile});
}
async function createStatus(){const body=$('#status-text').value.trim(),file=$('#status-media').files[0];if(!body&&!file){FX.setMessage('#status-message','Write a status or attach media.');return}try{let path=null,kind=null;if(file){path=await FX.upload(file,'statuses');kind=file.type.startsWith('video/')?'video':'image'}const expires=new Date(Date.now()+24*60*60*1000).toISOString();const {error}=await FX.client.from('statuses').insert({user_id:FX.user.id,text:body,media_path:path,media_type:kind,visibility:$('#status-visibility').value,expires_at:expires});if(error)throw error;$('#status-modal').classList.remove('open');$('#status-text').value='';$('#status-media').value='';const preview=document.querySelector('.fx-upload-preview[data-for="status-media"]');if(preview)preview.innerHTML='';FX.toast('Status shared for 24 hours.');const msg=$('#status-message');msg.nextElementSibling?.matches('[data-fx-upload-state-slot]')&&msg.nextElementSibling.remove();msg.textContent='';loadStatuses()}catch(e){FXStates.failUpload('#status-message',e,{retry:createStatus})}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('[data-feed-video]').forEach(video=>video.pause());});
document.addEventListener('DOMContentLoaded',async()=>{
 try { await FX.loadUser(); } catch(initError) { ['#suggestions','#status-list','#popular-rooms','#feed-list'].forEach(selector=>{const host=$(selector);if(host)FXStates.fail(host,initError,{retry:()=>location.reload(),title:'Frnxup feed could not be initialized'});}); return; }
 if(!FX.client){['#suggestions','#status-list','#popular-rooms','#feed-list'].forEach(selector=>{const host=$(selector);if(host)FXStates.render(host,'configuration');});return;}
 if(FX.user){if(creatorFeedMode){try{await window.FXCreatorFeedPromise;}catch(_){return;}if(document.querySelector('.fx-home-stories'))document.querySelector('.fx-home-stories').hidden=true;document.querySelector('.fx-home-suggestions-panel')?.remove();document.querySelector('#fx-upcoming-live-panel')?.remove();document.querySelector('.aside-col')?.remove();const feedFilter=$('#feed-filter');if(feedFilter)feedFilter.hidden=true;const heading=document.querySelector('.page-heading h1');if(heading)heading.textContent='Frnxup Creators Feeds';const sub=document.querySelector('.page-heading p');if(sub)sub.textContent='Share, connect and grow as your Frnxup Page.';const pageName=window.FXCreatorPage?.name||'Frnxup Creators';$('#composer-modal-name').textContent=pageName;const avatar=$('#composer-avatar'),modalAvatar=$('#composer-modal-avatar');if(avatar)avatar.href=`/Pages/dashboard.html?id=${encodeURIComponent(window.FXCreatorPage.id)}`;for(const node of [avatar,modalAvatar])if(node){node.textContent=pageName.slice(0,1).toUpperCase();if(window.FXCreatorAvatarUrl)node.innerHTML=`<img src="${FX.esc(window.FXCreatorAvatarUrl)}" alt="${FX.esc(pageName)}">`;}}if(FX.settings.posting_enabled===false){$('#open-post').disabled=true;$('#open-post').textContent='Posting is temporarily disabled';if($('#post-take-photo'))$('#post-take-photo').disabled=true;if($('#post-record-video'))$('#post-record-video').disabled=true;if($('#publish-post'))$('#publish-post').disabled=true;if($('#publish-post-top'))$('#publish-post-top').disabled=true}if(!creatorFeedMode&&FX.settings.statuses_enabled===false){$('#add-status').disabled=true;$('#add-status').textContent='Statuses disabled'}$('#composer-avatar').textContent=(FX.profile?.display_name||'F').slice(0,1).toUpperCase();$('#composer-modal-name').textContent=FX.profile?.display_name||FX.profile?.username||'Your profile';$('#composer-modal-avatar').textContent=(FX.profile?.display_name||'F').slice(0,1).toUpperCase();if(FX.profile?.avatar_path){const avatarUrl=await FX.mediaUrl(FX.profile.avatar_path);if(avatarUrl){$('#composer-avatar').innerHTML=`<img src="${FX.esc(avatarUrl)}" alt="Your profile photo">`;$('#composer-modal-avatar').innerHTML=`<img src="${FX.esc(avatarUrl)}" alt="Your profile photo">`;}}if(creatorFeedMode){const pageName=window.FXCreatorPage?.name||'Frnxup Creators';$('#composer-modal-name').textContent=pageName;const avatar=$('#composer-avatar'),modalAvatar=$('#composer-modal-avatar');if(avatar)avatar.href=`/Pages/dashboard.html?id=${encodeURIComponent(window.FXCreatorPage.id)}`;for(const node of [avatar,modalAvatar])if(node){node.textContent=pageName.slice(0,1).toUpperCase();if(window.FXCreatorAvatarUrl)node.innerHTML=`<img src="${FX.esc(window.FXCreatorAvatarUrl)}" alt="${FX.esc(pageName)}">`;}}else{loadSuggestions();loadStatuses();}loadFeed();}else{const next='/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search);[['#suggestions','Sign in to see your Frnxup Circle'],['#status-list','Sign in to see status updates'],['#feed-list','Sign in to see your feed']].forEach(([selector,title])=>{const host=$(selector);if(host)FXStates.render(host,'auth',{title,message:'This Frnxup feature is available after you sign in.',href:next});});}if(!creatorFeedMode)loadRooms();
 document.querySelector('.fx-home-suggestions-panel')?.addEventListener('click',event=>{const control=event.target.closest('[data-home-suggestions-scroll]');if(!control)return;const track=$('#suggestions');if(!track)return;const direction=control.dataset.homeSuggestionsScroll==='prev'?-1:1;track.scrollBy({left:direction*Math.max(230,track.clientWidth*.78),behavior:'smooth'});});
 const openCreatePost=()=>{if(!FX.user){location.href='/Auth/index.html';return;}$('#post-media').accept='image/*,video/*';$('#post-media').multiple=true;$('#post-modal').classList.add('open');document.body.classList.add('fx-create-post-open');$('#post-content').focus()};$('#open-post').onclick=openCreatePost;$('#post-modal').addEventListener('click',event=>{if(event.target===$('#post-modal')){ $('#post-modal').classList.remove('open');document.body.classList.remove('fx-create-post-open'); }});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#post-modal').classList.contains('open')){$('#post-modal').classList.remove('open');document.body.classList.remove('fx-create-post-open');}});if($('#post-take-photo'))$('#post-take-photo').onclick=()=>launchPostCamera('photo');if($('#post-record-video'))$('#post-record-video').onclick=()=>launchPostCamera('video');if($('#publish-post-top'))$('#publish-post-top').onclick=createPost;$('#add-poll-option').onclick=()=>{const fields=document.querySelectorAll('.poll-option');if(fields.length>=6)return FX.toast('A poll can have up to six options.');const input=document.createElement('input');input.className='poll-option';input.maxLength=80;input.placeholder=`Option ${fields.length+1}`;$('#poll-options').append(input)};$('#add-status').onclick=()=>{if(!FX.user)return location.href='/Auth/index.html';$('#status-modal').classList.add('open')};$('#publish-post').onclick=createPost;$('#publish-status').onclick=createStatus;FX.qsa('[data-close]').forEach(b=>b.onclick=()=>{document.getElementById(b.dataset.close).classList.remove('open');document.body.classList.remove('fx-create-post-open')});$('#feed-filter').onchange=()=>{activeFilter=$('#feed-filter').value;loadFeed()};$('#feed-content-filters').addEventListener('click',event=>{const button=event.target.closest('[data-feed-type]');if(!button)return;activeContentFilter=button.dataset.feedType;$('#feed-content-filters').querySelectorAll('[data-feed-type]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));$('#feed-list').dataset.feedType=activeContentFilter;loadFeed();});$('#feed-list').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.hasAttribute('data-caption-toggle')){const caption=b.closest('[data-post-caption]');if(!caption)return;const expanded=caption.classList.toggle('is-expanded');caption.classList.toggle('is-collapsed',!expanded);b.textContent=expanded?'See less':'See all';}else if(b.dataset.pollVote!==undefined){const {error}=await FX.client.rpc('frnxup_vote_poll',{p_post_id:b.dataset.pollVote,p_option_index:Number(b.dataset.option)});if(error)throw error;loadFeed()}else if(b.dataset.react){await window.FXPostReactions?.setReaction(b.dataset.react,'like',b.closest('[data-post]'),true)}else if(b.dataset.send){const url=location.origin+'/Posts/view.html?id='+b.dataset.send;if(navigator.share)await navigator.share({title:'Frnxup post',text:'Check out this post on Frnxup',url});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);FX.toast('Post link copied.')}else{throw new Error('Sharing is not supported in this browser.')} }else if(b.dataset.save){const {error}=await FX.client.from('bookmarks').insert({user_id:FX.user.id,post_id:b.dataset.save});if(error&&error.code!=='23505')throw error;FX.toast('Post saved.')}else if(b.dataset.comment){const type=b.dataset.commentType||'post';if(window.FrnxupComments)window.FrnxupComments.openModal({type,contextId:b.dataset.comment,title:type==='reel'?'Reel comments':'Comments'});else location.href='/Posts/view.html?id='+b.dataset.comment}else if(b.dataset.share){const url=location.origin+'/Posts/view.html?id='+b.dataset.share;if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);FX.toast('Post link copied.')}else{const field=document.createElement('textarea');field.value=url;document.body.append(field);field.select();document.execCommand('copy');field.remove();FX.toast('Post link copied.')}}else if(b.dataset.feedFollowId){const following=b.dataset.feedFollowing==='1',kind=b.dataset.feedFollowKind,id=b.dataset.feedFollowId;const result=kind==='page'?(following?await FX.client.from('frnxup_page_followers').delete().eq('page_id',id).eq('user_id',FX.user.id):await FX.client.from('frnxup_page_followers').insert({page_id:id,user_id:FX.user.id})):(following?await FX.client.from('user_follows').delete().eq('follower_id',FX.user.id).eq('following_id',id):await FX.client.from('user_follows').insert({follower_id:FX.user.id,following_id:id}));if(result.error&&result.error.code!=='23505')throw result.error;const next=!following;b.dataset.feedFollowing=next?'1':'0';b.textContent=next?'Following ✓':'Follow';b.classList.toggle('following',next);}else if(b.dataset.feedSound){const video=document.querySelector(`[data-feed-video=\"${CSS.escape(b.dataset.feedSound)}\"]`);if(video){video.muted=!video.muted;video.dataset.userMuted=String(video.muted);b.textContent=video.muted?'🔇':'🔊';if(!video.paused)video.play().catch(()=>{});}}}catch(err){if(err?.name!=='AbortError')FX.toast(err.message)}});
});
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-page-support-id]');
 if(!button)return;
 event.preventDefault();
 if(button.disabled||button.dataset.pageSupportBusy==='1')return;
 if(!FX.user||!FX.client){const next=location.pathname+location.search+location.hash;location.href='/Auth/index.html?next='+encodeURIComponent(next||'/');return;}
 const pageId=button.dataset.pageSupportId,wasSupporting=button.dataset.pageSupporting==='1';
 if(!pageId)return;
 button.disabled=true;button.dataset.pageSupportBusy='1';const nextSupporting=!wasSupporting;
 button.dataset.pageSupporting=nextSupporting?'1':'0';button.textContent=nextSupporting?'SUPPORTING':'SUPPORT';button.setAttribute('aria-pressed',nextSupporting?'true':'false');button.setAttribute('aria-label',nextSupporting?'Stop supporting this Page':'Support this Page');button.classList.toggle('is-supporting',nextSupporting);
 const request=wasSupporting?FX.client.from('frnxup_page_followers').delete().eq('page_id',pageId).eq('user_id',FX.user.id):FX.client.from('frnxup_page_followers').insert({page_id:pageId,user_id:FX.user.id});
 Promise.resolve(request).then(result=>{
   if(result?.error&&result.error.code!=='23505')throw result.error;
   FX.toast(nextSupporting?'You are now supporting this Frnxup Page.':'You stopped supporting this Frnxup Page.');
 }).catch(error=>{
   button.dataset.pageSupporting=wasSupporting?'1':'0';button.textContent=wasSupporting?'SUPPORTING':'SUPPORT';button.setAttribute('aria-pressed',wasSupporting?'true':'false');button.setAttribute('aria-label',wasSupporting?'Stop supporting this Page':'Support this Page');button.classList.toggle('is-supporting',wasSupporting);
   FX.toast(error?.message||'Your support could not be updated. Please try again.');
 }).then(()=>{button.disabled=false;delete button.dataset.pageSupportBusy;});
});
})();
