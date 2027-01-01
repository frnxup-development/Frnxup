(() => {
const $=FX.qs; function openPersonalStoryCreator(){if(!FX.user){location.href='/Auth/index.html';return;}if(window.FXStoryCreator&&typeof FXStoryCreator.openPersonal==='function'){FXStoryCreator.openPersonal();return;}FX.toast('The Frnxup Story Composer is unavailable. Refresh the page and try again.');} const isCreatorFeed=!!(document.body&&(document.body.getAttribute('data-fx-creators-feed')==='1'||document.body.dataset?.fxCreatorsFeed==='1')); let activeFilter='latest', activeContentFilter='all', feedMediaObserver=null;
function homeSuggestionCard(profile, photoUrl){
 const name=profile.display_name||profile.username||'Frnxup member';
 const mutual=Number(profile.mutual_friends||0),shared=Number(profile.shared_interests||0);
 const detail=mutual?`${mutual} communal ${mutual===1?'friend':'friends'}`:shared?`${shared} shared ${shared===1?'interest':'interests'}`:'Suggested for you';
 const initials=(name.trim().slice(0,2)||'F').toUpperCase();
 const profileUrl=`/Dashboard/profile.html?id=${encodeURIComponent(profile.id)}`;
 return `<article class="fx-home-suggestion-card"><a class="fx-home-suggestion-photo" href="${profileUrl}" aria-label="View ${FX.esc(name)}’s profile"><span class="fx-home-suggestion-fallback">${FX.esc(initials)}</span>${photoUrl?`<img src="${FX.esc(photoUrl)}" alt="${FX.esc(name)} profile picture" loading="lazy" decoding="async" onerror="this.remove()">`:''}</a><div class="fx-home-suggestion-content"><a class="fx-home-suggestion-name" href="${profileUrl}">${FX.esc(name)}</a><small class="fx-home-suggestion-username">@${FX.esc(profile.username||'member')}</small><small class="fx-home-suggestion-detail">${FX.esc(detail)}</small><button class="button primary fx-home-suggestion-add" type="button" data-home-add-friend="${FX.esc(profile.id)}">＋ Add friend</button></div></article>`;
}
async function loadSuggestions(){
 const host=$('#suggestions');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading Your Frnxup Circle',message:'Finding relevant Frnxup members.'});if(!FX.user){FXStates.empty(host,{title:'Sign in to see suggestions',message:'Your Frnxup Circle will appear here after you sign in.'});return;}
 const {data,error}=await FX.client.rpc('frnxup_friend_suggestions',{p_limit:12});
 if(error){FXStates.fail(host,error,{retry:loadSuggestions});return;}
 if(!data?.length){FXStates.empty(host,{title:'No suggestions right now',message:'More members may appear in Your Frnxup Circle soon.'});return;}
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
   const {data:requestId,error:requestError}=await FX.client.rpc('frnxup_send_friend_request',{p_receiver_id:targetId});
   if(requestError||!requestId){
     button.disabled=false;button.textContent='＋ Add friend';FX.toast(requestError?.message||'Friend request could not be sent. Please try again.');return;
   }
   button.textContent='Request sent ✓';button.classList.add('is-sent');button.removeAttribute('data-home-add-friend');button.disabled=true;
   FX.toast('Friend request sent.');
 };
}
async function loadRooms(){
 const host=$('#popular-rooms');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading popular rooms',message:'Finding active public communities.'});
 const {data,error}=await FX.client.from('rooms').select('id,name,description,category,member_count').eq('status','active').eq('visibility','public').order('member_count',{ascending:false}).limit(4);
 if(error){FXStates.fail(host,error,{retry:loadRooms});return;}
 if(!data?.length){FXStates.empty(host,{title:'No public rooms to show',message:'Explore Frnxup again later to discover active communities.'});return;}
 host.innerHTML=data.map(r=>`<a href="/Rooms/view.html?id=${r.id}" class="row-card" style="text-decoration:none;padding:9px;border:0"><div class="avatar sm">#</div><div class="grow"><b>${FX.esc(r.name)}</b><small>${r.member_count||0} members · ${FX.esc(r.category||'Community')}</small></div></a>`).join('');FXStates.loaded(host);
}
let activeStoryViewer = null;
function closeStoryViewer(modal) {
 const viewer=modal||document.querySelector('.fx-story-viewer');if(!viewer)return;
 const state=activeStoryViewer;
 if(state&&state.modal===viewer){if(state.timer)clearInterval(state.timer);if(state.video){state.video.pause();state.video.onended=null;}if(state.keyHandler)document.removeEventListener('keydown',state.keyHandler);if(state.visibilityHandler)document.removeEventListener('visibilitychange',state.visibilityHandler);activeStoryViewer=null;}
 viewer.classList.remove('open');viewer.setAttribute('aria-hidden','true');viewer.innerHTML='';viewer.remove();
 document.body.classList.remove('fx-story-viewer-open');document.body.style.overflow='';
}
function storyTimeLabel(value){return value?FX.relative(value):'Just now';}
async function storyConversationId(peerId){
 if(!FX.client||!FX.user||!peerId)throw new Error('Sign in to reply to this story.');if(peerId===FX.user.id)throw new Error('You cannot reply to your own story.');
 const {data:mine,error:mineError}=await FX.client.from('conversation_members').select('conversation_id').eq('user_id',FX.user.id);
 if(mineError)throw mineError;
 const mineIds=(mine||[]).map(row=>row.conversation_id);let target=null;
 if(mineIds.length){
  const {data:theirs,error:theirsError}=await FX.client.from('conversation_members').select('conversation_id').eq('user_id',peerId).in('conversation_id',mineIds);
  if(theirsError)throw theirsError;
  const common=(theirs||[]).map(row=>row.conversation_id);
  if(common.length){const {data:conversations,error}=await FX.client.from('conversations').select('id,kind').in('id',common).eq('kind','dm').limit(1);if(error)throw error;target=conversations?.[0]?.id||null;}
 }
 if(!target){const {data,error}=await FX.client.rpc('create_conversation',{p_kind:'dm',p_title:null,p_member_ids:[peerId]});if(error)throw error;target=data;}
 return target;
}
async function sendStoryReply(row,text,openChat){
 const body=String(text||'').trim();if(!body)return;
 const conversationId=await storyConversationId(row.user_id);
 const {error}=await FX.client.from('messages').insert({conversation_id:conversationId,sender_id:FX.user.id,body:'Replied to your story: '+body,media_path:null,media_type:null,reply_to:null});
 if(error)throw error;
 if(openChat!==false){FX.toast('Story reply sent.');location.href='/Messages/chat.html?id='+encodeURIComponent(conversationId);}else FX.toast('Reaction sent.');
}
function openStoryViewer(rows,startIndex){
 const sorted=(rows||[]).slice(); // Preserve the story sequence grouped by creator: each creator's stories are chronological, and navigation continues into the next creator.
 if(!sorted.length)return;
 let modal=document.querySelector('.fx-story-viewer');if(!modal||!modal.isConnected){modal=document.createElement('div');modal.className='fx-story-viewer';modal.setAttribute('aria-hidden','true');document.body.append(modal);}
 if(activeStoryViewer?.timer)clearInterval(activeStoryViewer.timer);
 if(activeStoryViewer?.video)activeStoryViewer.video.pause();
 const state={modal:modal,rows:sorted,index:Math.max(0,Math.min(Number(startIndex)||0,sorted.length-1)),timer:null,video:null,duration:6000,elapsed:0,startedAt:0,paused:false,loadingToken:0,replyBusy:false,keyHandler:null,visibilityHandler:null};activeStoryViewer=state;
 const stopTimer=()=>{if(state.timer){clearInterval(state.timer);state.timer=null;}};
 const close=()=>closeStoryViewer(modal);
 const renderProgress=()=>{
  const localIndex=Math.max(0,state.index-(state.userStartIndex||0));
  modal.querySelectorAll('[data-story-progress-fill]').forEach((fill,i)=>{fill.style.width=i<localIndex?'100%':i===localIndex?Math.min(100,(state.elapsed/state.duration)*100)+'%':'0%';});
 };
 const pause=()=>{if(state.paused)return;state.paused=true;state.elapsed=Math.min(state.duration,state.elapsed+Math.max(0,Date.now()-state.startedAt));stopTimer();if(state.video)state.video.pause();renderProgress();};
 const resume=()=>{if(!state.paused)return;state.paused=false;state.startedAt=Date.now();const hint=modal.querySelector('.fx-story-play-hint');if(state.video)state.video.play().then(()=>hint?.remove()).catch(()=>{});else hint?.remove();state.timer=window.setInterval(tick,80);};
 const tick=()=>{if(state.paused||document.hidden)return;state.elapsed+=Math.max(0,Date.now()-state.startedAt);state.startedAt=Date.now();if(state.elapsed>=state.duration){renderProgress();go(1);return;}renderProgress();};
 const go=delta=>{const next=state.index+delta;if(next<0){state.index=0;show();return;}if(next>=state.rows.length){close();return;}state.index=next;show();};
 const share=async url=>{try{if(navigator.share)await navigator.share({title:'Frnxup story',url:url||location.href});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url||location.href);FX.toast('Story link copied.');}else FX.toast('Sharing is not available on this device.');}catch(error){if(error?.name!=='AbortError')FX.toast('Story could not be shared.');}};
 const show=async()=>{
  stopTimer();if(state.video){state.video.pause();state.video.onended=null;}
  state.video=null;state.paused=false;state.elapsed=0;state.duration=state.rows[state.index].media_type==='video'?15000:6000;state.startedAt=Date.now();
  const row=state.rows[state.index],token=++state.loadingToken;
  state.userStartIndex=state.rows.findIndex(item=>item.user_id===row.user_id);if(state.userStartIndex<0)state.userStartIndex=state.index;
  state.userRows=state.rows.filter(item=>item.user_id===row.user_id);
  let url='',avatarUrl='';
  try{if(row.media_path)url=await FX.mediaUrl(row.media_path)||'';}catch(_){url='';}
  try{if(row.profiles?.avatar_path)avatarUrl=await FX.mediaUrl(row.profiles.avatar_path)||'';}catch(_){avatarUrl='';}
  if(token!==state.loadingToken||activeStoryViewer!==state)return;
  const owner=row.profiles?.display_name||row.profiles?.username||'Frnxup member';
  const avatar=avatarUrl?`<img src="${FX.esc(avatarUrl)}" alt="">`:`<span>${FX.esc(owner.slice(0,1).toUpperCase())}</span>`;
  const media=url?(row.media_type==='video'?`<video class="fx-story-media" src="${FX.esc(url)}" playsinline autoplay muted preload="auto" aria-label="Story video"></video>`:`<img class="fx-story-media" src="${FX.esc(url)}" alt="Story shared by ${FX.esc(owner)}">`):'';
  const text=row.text?`<div class="fx-story-caption${url?' has-media':''}">${FX.esc(row.text)}</div>`:'';
  modal.innerHTML=`<section class="fx-story-stage" role="dialog" aria-modal="true" aria-label="${FX.esc(owner)}'s story">
   <div class="fx-story-progress" aria-label="Story progress">${state.userRows.map((_,i)=>`<span><i data-story-progress-fill="${i}"></i></span>`).join('')}</div>
   <header class="fx-story-top"><div class="fx-story-owner-avatar">${avatar}</div><div class="fx-story-owner-copy"><b>${FX.esc(owner)}</b><small>${FX.esc(storyTimeLabel(row.created_at))}</small></div><button type="button" class="fx-story-tool" data-story-action="sound" aria-label="Toggle story sound" title="Toggle sound" ${row.media_type==='video'?'':'hidden'}>♫</button><button type="button" class="fx-story-tool" data-story-action="menu" aria-label="Story options" title="Story options">⋮</button><button type="button" class="fx-story-tool" data-story-action="close" aria-label="Close story" title="Close">×</button></header>
   <div class="fx-story-media-area" data-story-tap-area>${media}${text}${!url&&!row.text?'<p class="fx-story-unavailable">This story is unavailable.</p>':''}</div>
   <button type="button" class="fx-story-nav fx-story-nav-prev" data-story-action="prev" aria-label="Previous story" title="Previous story" ${state.index===0?'disabled':''}>‹</button><button type="button" class="fx-story-nav fx-story-nav-next" data-story-action="next" aria-label="Next story" title="Next story" ${state.index>=state.rows.length-1?'disabled':''}>›</button>
   <footer class="fx-story-bottom"><div class="fx-story-control-row" role="group" aria-label="Story media controls"><span class="fx-story-control-count">${state.index-state.userStartIndex+1} / ${state.userRows.length}</span><div class="fx-story-control-actions">${row.media_path?`<button type="button" class="fx-story-control-button" data-story-action="save" aria-label="Save to device" title="Save to device"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 17v3h14v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:''}<button type="button" class="fx-story-control-button" data-story-action="prev" aria-label="Previous story" title="Previous story" ${state.index===0?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="fx-story-control-button" data-story-action="next" aria-label="Next story" title="Next story" ${state.index>=state.rows.length-1?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div><div class="fx-story-reactions" aria-label="Quick reactions">${['❤️','😂','🔥','🙌'].map(emoji=>`<button type="button" data-story-reaction="${emoji}" aria-label="React ${emoji}">${emoji}</button>`).join('')}</div><form class="fx-story-reply-form" data-story-reply-form><input type="text" name="reply" maxlength="1000" placeholder="Reply to ${FX.esc(owner)}…" autocomplete="off" aria-label="Reply to story"><button type="submit" aria-label="Send story reply">➤</button></form></footer>
   <div class="fx-story-menu" data-story-menu hidden><button type="button" data-story-action="share">↗ Share story</button><button type="button" data-story-action="report">⚑ Report story</button></div>
  </section>`;
  modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('fx-story-viewer-open');document.body.style.overflow='hidden';state.startedAt=Date.now();renderProgress();
  const video=modal.querySelector('video');if(video){state.video=video;video.onloadedmetadata=()=>{if(Number.isFinite(video.duration)&&video.duration>0)state.duration=Math.max(5000,Math.min(60000,video.duration*1000));};video.onended=()=>go(1);video.play().catch(()=>{pause();const hint=document.createElement('span');hint.className='fx-story-play-hint';hint.textContent='Tap to play';modal.querySelector('.fx-story-media-area')?.append(hint);});}
  state.timer=window.setInterval(tick,80);
 };
 const tapAt=x=>{if(Date.now()-(state.lastSwipeAt||0)<350)return;const width=modal.clientWidth||window.innerWidth;if(x<width*.34)go(-1);else if(x>width*.66)go(1);else if(state.paused)resume();else pause();};
 if(modal.dataset.storyEvents!=='1'){
  modal.dataset.storyEvents='1';let pointer=null,holdTimer=null,held=false;
  modal.addEventListener('click',async event=>{
   const action=event.target.closest('[data-story-action]');if(action){const kind=action.dataset.storyAction;event.stopPropagation();if(kind==='close')close();else if(kind==='prev')go(-1);else if(kind==='next')go(1);else if(kind==='save'){const row=activeStoryViewer?.rows[activeStoryViewer.index];if(row?.media_path){const media=await FX.mediaUrl(row.media_path).catch(()=>null);if(media)window.FXMediaTools?.save(media,`frnxup-story-${row.id}.${(row.media_path.split('.').pop()||'jpg').toLowerCase()}`);}else FX.toast('This story has no media to save.');}else if(kind==='share'){const row=activeStoryViewer?.rows[activeStoryViewer.index];const media=row?.media_path?await FX.mediaUrl(row.media_path).catch(()=>null):null;await share(media);}else if(kind==='menu'){const panel=modal.querySelector('[data-story-menu]');if(panel)panel.hidden=!panel.hidden;}else if(kind==='sound'){const video=activeStoryViewer?.video;if(video){video.muted=!video.muted;action.textContent=video.muted?'♫':'🔊';}}else if(kind==='report'){const row=activeStoryViewer?.rows[activeStoryViewer.index];if(!row||!FX.user){FX.toast('Sign in to report this story.');return;}const reason=await window.FrnxupPrompts?.prompt('Tell Frnxup why you are reporting this story.');if(reason?.trim()){const {error}=await FX.client.from('reports').insert({reporter_id:FX.user.id,target_type:'status',target_id:row.id,reason:reason.trim()});if(error)FX.toast(error.message);else FX.toast('Story report submitted.');}}return;}
   const reaction=event.target.closest('[data-story-reaction]');if(reaction){const row=activeStoryViewer?.rows[activeStoryViewer.index];if(!row)return;try{await sendStoryReply(row,reaction.dataset.storyReaction,false);}catch(error){FX.toast(error.message||'Reaction could not be sent.');}return;}
   if(event.target.closest('[data-story-reply-form]')||event.target.closest('[data-story-menu]'))return;
   if(event.target.closest('input,form,button'))return;
   const stage=event.target.closest('[data-story-tap-area]');if(stage){if(Date.now()-(activeStoryViewer?.lastPointerHandledAt||0)>400)tapAt(event.clientX);}
  });
  modal.addEventListener('submit',async event=>{const form=event.target.closest('[data-story-reply-form]');if(!form)return;event.preventDefault();const input=form.querySelector('input[name="reply"]'),value=input?.value||'',row=activeStoryViewer?.rows[activeStoryViewer.index];if(!row||!value.trim())return;const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;try{await sendStoryReply(row,value);input.value='';}catch(error){FX.toast(error.message||'Story reply could not be sent.');if(submit)submit.disabled=false;}});
  modal.addEventListener('pointerdown',event=>{if(event.target.closest('button,input,form,[data-story-menu]'))return;pointer={x:event.clientX,y:event.clientY,id:event.pointerId};held=false;holdTimer=window.setTimeout(()=>{held=true;pause();},260);});
  modal.addEventListener('pointerup',event=>{if(!pointer)return;if(holdTimer)clearTimeout(holdTimer);const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)){state.lastSwipeAt=Date.now();state.lastPointerHandledAt=Date.now();go(dx<0?1:-1);}else if(dy>85&&Math.abs(dy)>Math.abs(dx)){state.lastPointerHandledAt=Date.now();close();}else if(held){resume();state.lastSwipeAt=Date.now();state.lastPointerHandledAt=Date.now();}else if(Math.abs(dx)<18&&Math.abs(dy)<18&&event.target.closest('[data-story-tap-area]')){state.lastPointerHandledAt=Date.now();tapAt(event.clientX);}pointer=null;});
  modal.addEventListener('pointercancel',()=>{if(holdTimer)clearTimeout(holdTimer);pointer=null;resume();});
  state.keyHandler=event=>{if(!activeStoryViewer||activeStoryViewer.modal!==modal)return;if(event.key==='Escape'){close();}else if(event.key==='ArrowRight'){go(1);}else if(event.key==='ArrowLeft'){go(-1);}else if(event.key===' '&&document.activeElement?.tagName!=='INPUT'){event.preventDefault();state.paused?resume():pause();}};document.addEventListener('keydown',state.keyHandler);
  state.visibilityHandler=()=>{if(activeStoryViewer?.modal===modal){if(document.hidden)pause();else if(state.paused)resume();}};document.addEventListener('visibilitychange',state.visibilityHandler);
 }
 show();
}

async function loadStatuses(){
 const host=$('#status-list');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(!FX.user){FXStates.empty(host,{title:'Sign in to see status updates',message:'Stories shared by your community will appear here.'});return;}
 if(!host.querySelector('.fx-story-row'))FXStates.loading(host,{title:'Loading stories and status',message:'Checking for new updates from your community.'});
 const {data,error}=await FX.client.from('statuses').select('id,user_id,text,media_path,media_type,created_at,expires_at,profiles!statuses_user_id_fkey(username,display_name,avatar_path)').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(60);
 if(error){FXStates.fail(host,error,{retry:loadStatuses});return;}
 const groups=new Map();(data||[]).forEach(row=>{if(!groups.has(row.user_id))groups.set(row.user_id,[]);groups.get(row.user_id).push(row)});
 const storySequence=[];groups.forEach(rows=>{rows.sort((a,b)=>(Date.parse(a.created_at)||0)-(Date.parse(b.created_at)||0));storySequence.push(...rows);});
 const cards=['<button type="button" class="fx-story-card fx-story-create" data-add-story><span class="fx-story-create-icon">＋</span><span class="fx-story-name">Add to story</span></button>'];
 for(const [userId,rows] of groups){
  const latest=rows[rows.length-1],media=latest.media_path?await FX.mediaUrl(latest.media_path):'';
  const name=latest.profiles?.display_name||latest.profiles?.username||'Frnxup member';
  const avatar=latest.profiles?.avatar_path?await FX.mediaUrl(latest.profiles.avatar_path):'';
  const background=media&&latest.media_type==='image'?` style="background-image:linear-gradient(0deg,#170F20CC,transparent 65%),url('${FX.esc(media)}')"`:'';
  cards.push(`<button type="button" class="fx-story-card" data-story-user="${FX.esc(userId)}"${background}>${latest.media_type==='video'&&media?'<span class="fx-story-play">▶</span>':''}<span class="fx-story-count">${rows.length}</span>${avatar?`<img class="fx-story-avatar" src="${FX.esc(avatar)}" alt="">`:`<span class="fx-story-avatar fx-story-initial">${FX.esc(name.slice(0,1).toUpperCase())}</span>`}<span class="fx-story-name">${FX.esc(name)}</span></button>`);
 }
 host.innerHTML=`<div class="fx-story-row">${cards.join('')}</div>`;FXStates.loaded(host);
 host.onclick=event=>{
  if(event.target.closest('[data-add-story]')){openPersonalStoryCreator();return;}
  const card=event.target.closest('[data-story-user]');if(!card)return;
  const startIndex=storySequence.findIndex(row=>row.user_id===card.dataset.storyUser);openStoryViewer(storySequence,startIndex<0?0:startIndex);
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
function captionMarkup(body,kind='post'){
 if(!body)return '';
 const safe=FX.esc(body);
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
  const destinationKey=isCreatorFeed?'creator_feeds':'general_live';
  const organicNodes=[...host.children].filter(node=>!node.matches('[data-ad-card]'));
  // Sponsored delivery must not depend on the member having a long friends feed.
  // Use two safe insertion points on short feeds as well, including an empty feed;
  // this lets normal users receive ads even when they have few personal posts.
  const count=organicNodes.length;
  const slots=count>=8?[3,7]:count>=3?[1,count]:count===2?[1,2]:[0,1];
  const {data:ads,error}=await FX.client.rpc('frnxup_ads_get_feed',{p_limit:slots.length,p_destination:destinationKey});
  if(error){console.warn(`Sponsored ${destinationKey} placement lookup failed.`,error.message||error);return;}
  if(!ads||!ads.length)return;
  const existing=new Set([...host.querySelectorAll('[data-ad-card]')].map(node=>node.dataset.adCard));
  const renderableAds=ads.filter(ad=>!existing.has(ad.campaign_id)).slice(0,slots.length);
  if(!renderableAds.length)return;
  const cards=await Promise.all(renderableAds.map(async ad=>{
   let media='',avatarUrl='';
   if(ad.media_path){try{media=/^(https?:|data:|blob:)/i.test(ad.media_path)?ad.media_path:await FX.mediaUrl(ad.media_path);}catch(_){media='';}}
   if(ad.business_avatar_path){try{avatarUrl=/^(https?:|data:|blob:)/i.test(ad.business_avatar_path)?ad.business_avatar_path:await FX.mediaUrl(ad.business_avatar_path);}catch(_){avatarUrl='';}}
   const destination=/^https:\/\//i.test(ad.destination_url||'')?ad.destination_url:'';
   let destinationHost='';
   if(destination){try{destinationHost=new URL(destination).hostname.replace(/^www\./i,'');}catch(_){destinationHost='';}}
   const id=FX.esc(ad.campaign_id),creative=FX.esc(ad.creative_id);
   const businessName=String(ad.business_name||'Sponsored advertiser').trim();
   const initials=(businessName.slice(0,2)||'AD').toUpperCase();
   const avatarMarkup=avatarUrl?`<img src="${FX.esc(avatarUrl)}" alt="${FX.esc(businessName)}" loading="lazy" decoding="async" onerror="this.remove()">`:`<span>${FX.esc(initials)}</span>`;
   const verifiedMarkup=ad.business_verified?'<span class="fx-ad-verified" title="Verified advertiser" aria-label="Verified advertiser"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.4 12.2 3l2.7-.1 1 2.5 2.2 1.6-.7 2.6.7 2.6-2.2 1.6-1 2.5-2.7-.1L10 18.4l-2.2-1.6-2.7.1-1-2.5-2.2-1.6.7-2.6-.7-2.6 2.2-1.6 1-2.5 2.7.1L10 1.4Z"/><path d="m6.2 10.1 2.4 2.3 5-5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>':'';
   const mediaContents=media?(ad.media_type==='video'?`<video class="fx-sponsored-video" src="${FX.esc(media)}" controls playsinline preload="metadata" aria-label="Sponsored video from ${FX.esc(businessName)}"></video>`:`<img src="${FX.esc(media)}" alt="${FX.esc(ad.headline||'Sponsored advertisement')}" loading="lazy" decoding="async">`):'';
   const mediaMarkup=media?(ad.media_type==='video'?`<div class="fx-sponsored-media fx-sponsored-media-video">${mediaContents}</div>`:(destination?`<a class="fx-sponsored-media" data-ad-click="${id}" data-ad-creative="${creative}" href="${FX.esc(destination)}" target="_blank" rel="noopener noreferrer">${mediaContents}</a>`:`<div class="fx-sponsored-media">${mediaContents}</div>`)):`<div class="fx-ad-no-media"><span>Sponsored by ${FX.esc(businessName)}</span></div>`;
   const websiteMarkup=destination?`<div class="fx-ad-link-preview"><div class="fx-ad-link-domain"><span class="fx-ad-link-icon" aria-hidden="true">↗</span><span><small>VISIT WEBSITE</small><b>${FX.esc(destinationHost||'External website')}</b></span></div><a class="fx-sponsored-cta" data-ad-click="${id}" data-ad-creative="${creative}" href="${FX.esc(destination)}" target="_blank" rel="noopener noreferrer">${FX.esc(ad.call_to_action||'Learn more')} <span aria-hidden="true">↗</span></a></div>`:'';
   return `<article id="fx-ad-${id}" class="post-card fx-sponsored-ad" data-ad-card="${id}" data-ad-creative="${creative}" data-ad-destination="${destinationKey}" data-ad-delivery-token="${FX.esc(ad.delivery_token||'')}">
    <header class="fx-ad-header">
     <div class="fx-ad-advertiser">
      <span class="fx-ad-avatar">${avatarMarkup}</span>
      <span class="fx-ad-identity"><span class="fx-ad-name-row"><b>${FX.esc(businessName)}</b>${verifiedMarkup}</span><small>Sponsored <span aria-hidden="true">·</span> <span class="fx-ad-public-label"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M1.8 8h12.4M8 1.5c1.6 1.8 2.3 4 2.3 6.5S9.6 12.7 8 14.5C6.4 12.7 5.7 10.5 5.7 8S6.4 3.3 8 1.5Z"/></svg> Public</span></small></span>
     </div>
     <div class="fx-ad-more-wrap"><button type="button" class="fx-ad-more-button" data-fx-ad-more aria-label="Advertisement options" aria-expanded="false">•••</button><div class="fx-ad-menu" data-fx-ad-menu hidden><button type="button" data-fx-ad-why><span class="fx-ad-menu-icon">ⓘ</span>Why am I seeing this ad?</button><button type="button" data-fx-ad-save="${id}" aria-pressed="false"><span class="fx-ad-menu-icon">☆</span>Save advertisement <span class="fx-ad-save-count" data-fx-ad-count="saves">0</span></button><button type="button" data-fx-ad-hide><span class="fx-ad-menu-icon">◌</span>Hide advertisement</button><button type="button" data-fx-ad-report><span class="fx-ad-menu-icon">⚑</span>Report advertisement</button></div></div>
    </header>
    <div class="fx-ad-copy"><h3>${FX.esc(ad.headline||'Sponsored update')}</h3>${ad.body?`<p>${FX.esc(ad.body)}</p>`:''}</div>
    ${mediaMarkup}
    ${websiteMarkup}
    <div class="fx-ad-why" data-fx-ad-why-detail hidden>This sponsored post was approved by Frnxup and selected for this feed. Advertisers may choose audience settings, while Frnxup applies campaign review and delivery rules. You can hide or report an advertisement at any time.</div>
    <div class="fx-ad-social-proof" aria-live="polite"><span class="fx-ad-reaction-proof"><i aria-hidden="true">👍</i> <b data-fx-ad-count="likes">0</b></span><span><b data-fx-ad-count="comments">0</b> comments <span aria-hidden="true">·</span> <b data-fx-ad-count="shares">0</b> shares</span></div>
    <div class="fx-ad-actions" role="group" aria-label="Advertisement reactions">
     <button type="button" class="fx-ad-action" data-fx-ad-like="${id}" aria-label="Like this advertisement" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10h4Zm0 10h10.2a2 2 0 0 0 1.95-1.55l1.5-6.5A2 2 0 0 0 18.7 9H14l.7-3.2A2.3 2.3 0 0 0 12.45 3L7 10v10Z"/></svg><span>Like</span></button>
     <button type="button" class="fx-ad-action" data-comment="${id}" data-comment-type="ad" aria-label="Comment on this advertisement"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4.1-1l-4.4 1 1.1-4.1a8.5 8.5 0 1 1 15.9-4.4Z" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Comment</span></button>
     <button type="button" class="fx-ad-action" data-fx-ad-share="${id}" aria-label="Share this advertisement"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4.5 21 11l-7 6.5v-4c-5.1 0-8.1 1.7-10 5.5.4-6.7 3.5-10 10-10V4.5Z"/></svg><span>Share</span></button>
    </div>
   </article>`;
  }));
  if(!cards.length)return;
  const articles=[];
  cards.forEach(html=>{const wrap=document.createElement('div');wrap.innerHTML=html.trim();const article=wrap.firstElementChild;if(article)articles.push(article);});
  articles.forEach((article,index)=>{
   const slot=slots[index],anchor=organicNodes[slot]||null;
   if(destinationKey==='creator_feeds'){
    for(let i=Math.min(slot-1,organicNodes.length-1);i>=0;i--){
     const candidate=organicNodes[i];
     if(candidate.dataset.monetizationContentPage&&candidate.dataset.monetizationContentPost){
      article.dataset.monetizationContextPage=candidate.dataset.monetizationContentPage;
      article.dataset.monetizationContextPost=candidate.dataset.monetizationContentPost;
      break;
     }
    }
   }
   host.insertBefore(article,anchor);
  });
  window.FXAdInteractions?.hydrate(host,destinationKey);
  const adNodes=articles.filter(n=>n.dataset.adTracked!=='1'&&n.dataset.adDeliveryToken);
  if('IntersectionObserver'in window){
   const timers=new WeakMap(),visibleSince=new WeakMap(),attempts=new WeakMap();
   const clearViewTimer=el=>{const timer=timers.get(el);if(timer)clearTimeout(timer);timers.delete(el);visibleSince.delete(el);el.dataset.adVisible='0';};
   const recordViewable=el=>{
    if(el.dataset.adTracked==='1'||el.dataset.adRequesting==='1'||el.dataset.adVisible!=='1'||document.visibilityState==='hidden')return;
    const started=visibleSince.get(el)||performance.now();
    const visibleMs=Math.max(1000,Math.min(120000,Math.round(performance.now()-started)));
    el.dataset.adRequesting='1';
    FX.client.rpc('frnxup_ads_record_viewable_impression',{
     p_delivery_token:el.dataset.adDeliveryToken,p_visible_ms:visibleMs,
     p_monetized_page_id:el.dataset.monetizationContextPage||null,p_monetized_post_id:el.dataset.monetizationContextPost||null
    }).then(result=>{
     if(result.error)throw result.error;
     el.dataset.adTracked='1';el.dataset.adRequesting='0';
    }).catch(error=>{
     el.dataset.adRequesting='0';
     const count=(attempts.get(el)||0)+1;attempts.set(el,count);
     if(count<3&&el.dataset.adVisible==='1'&&document.visibilityState!=='hidden'){
      timers.set(el,setTimeout(()=>recordViewable(el),1200));
     }else console.warn('Sponsored viewability could not be recorded.',error?.message||error);
    });
   };
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    const el=entry.target,qualified=entry.isIntersecting&&entry.intersectionRatio>=.5&&document.visibilityState!=='hidden';
    if(qualified){
     if(el.dataset.adVisible==='1'||el.dataset.adTracked==='1')return;
     el.dataset.adVisible='1';visibleSince.set(el,performance.now());
     timers.set(el,setTimeout(()=>recordViewable(el),1000));
    }else clearViewTimer(el);
   }),{threshold:[0,.5,1]});
   adNodes.forEach(n=>observer.observe(n));
   document.addEventListener('visibilitychange',()=>{
    adNodes.forEach(el=>{
     if(document.visibilityState==='hidden')clearViewTimer(el);
     else if(el.isConnected&&!el.dataset.adTracked){observer.unobserve(el);observer.observe(el);}
    });
   });
  }
  host.querySelectorAll('[data-ad-click]').forEach(link=>{if(link.dataset.adClickBound==='1')return;link.dataset.adClickBound='1';link.addEventListener('click',event=>{const href=link.href;if(!href||href.endsWith('#'))return;event.preventDefault();window.open(href,'_blank','noopener,noreferrer');FX.client.rpc('frnxup_ads_record_click',{p_campaign_id:link.dataset.adClick,p_creative_id:link.dataset.adCreative,p_destination:destinationKey}).catch(()=>{});});});
  if(location.hash&&location.hash.indexOf('#fx-ad-')===0){const target=document.getElementById(location.hash.slice(1));if(target)setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'center'}),250);}
 }catch(error){console.warn('Sponsored placement could not be rendered; organic feed remains available.',error?.message||error);}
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
   FX.trackMediaUrl?.(path,url);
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

async function loadMemberRoomFeedCards(){
 if(isCreatorFeed||!FX.user?.id||!FX.client)return [];
 try{
   const membershipResult=await FX.client.from('room_members').select('room_id').eq('user_id',FX.user.id).eq('status','active').limit(100);
   if(membershipResult.error){console.warn('Room feed membership lookup failed; ordinary feed posts remain available.',membershipResult.error.message||membershipResult.error);return [];}
   const roomIds=[...new Set((membershipResult.data||[]).map(row=>row.room_id).filter(Boolean))];
   if(!roomIds.length)return [];
   const messageResult=await FX.client.from('room_messages').select('id,room_id,user_id,body,status,created_at').in('room_id',roomIds).eq('status','published').order('created_at',{ascending:false}).limit(40);
   if(messageResult.error){console.warn('Room feed posts could not be loaded; ordinary feed posts remain available.',messageResult.error.message||messageResult.error);return [];}
   const messages=messageResult.data||[];
   if(!messages.length)return [];
   const authorIds=[...new Set(messages.map(row=>row.user_id).filter(Boolean))];
   const usedRoomIds=[...new Set(messages.map(row=>row.room_id).filter(Boolean))];
   const [profilesResult,roomsResult,mediaResult,counts]=await Promise.all([
     FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id',authorIds),
     FX.client.from('rooms').select('id,name').in('id',usedRoomIds),
     FX.client.from('room_message_media').select('id,room_message_id,media_path,media_type,sort_order').in('room_message_id',messages.map(row=>row.id)).order('sort_order',{ascending:true}),
     Promise.resolve().then(()=>window.FXPostReactions?.loadRoomCounts(messages.map(row=>row.id))||new Map()).catch(()=>new Map())
   ]);
   if(profilesResult.error)console.warn('Room feed author profiles are unavailable.',profilesResult.error.message||profilesResult.error);
   if(roomsResult.error)console.warn('Room feed names are unavailable.',roomsResult.error.message||roomsResult.error);
   if(mediaResult.error)console.warn('Room feed attachments are unavailable; showing text posts.',mediaResult.error.message||mediaResult.error);
   const profiles=new Map((profilesResult.data||[]).map(row=>[row.id,row]));
   const rooms=new Map((roomsResult.data||[]).map(row=>[row.id,row]));
   const mediaByMessage=new Map();
   (mediaResult.error?[]:(mediaResult.data||[])).forEach(row=>{if(!mediaByMessage.has(row.room_message_id))mediaByMessage.set(row.room_message_id,[]);mediaByMessage.get(row.room_message_id).push(row);});
   return await Promise.all(messages.map(async message=>{
     const profile=profiles.get(message.user_id)||{};
     const room=rooms.get(message.room_id)||{};
     const author=profile.display_name||profile.username||'Frnxup member';
     const roomName=room.name||'Frnxup Room';
     let avatar='';
     if(profile.avatar_path){try{avatar=await FX.mediaUrl(profile.avatar_path)||'';}catch(_){avatar='';}}
     const rows=mediaByMessage.get(message.id)||[];
     const items=await Promise.all(rows.map(async row=>{
       let url='';try{url=await FX.mediaUrl(row.media_path)||'';}catch(_){url='';}
       const type=String(row.media_type||'image').toLowerCase()==='video'?'video':'image';
       return {id:row.id,path:row.media_path,media_path:row.media_path,url,type,name:`room-${message.id}-${row.sort_order||1}.${type==='video'?'mp4':'jpg'}`};
     }));
     let mediaBlock='';
     if(items.length>1&&window.FXPostMediaInteractions){try{mediaBlock=await window.FXPostMediaInteractions.render(items,{scope:'room',roomId:message.room_id,messageId:message.id,title:'Room photos and videos',hideTileActions:true})||'';}catch(error){console.warn('Room feed gallery unavailable.',error?.message||error);}}
     if(!mediaBlock&&items.length>1&&window.FXMediaTools){try{mediaBlock=window.FXMediaTools.collage(items,'room-feed-'+message.id,'Room photos and videos')||'';}catch(_){}}
     if(!mediaBlock&&items.length===1&&items[0].url){const item=items[0];mediaBlock=`<div class="fx-room-feed-media">${item.type==='video'?`<video src="${FX.esc(item.url)}" controls playsinline preload="metadata"></video>`:`<img src="${FX.esc(item.url)}" loading="lazy" alt="Photo shared in ${FX.esc(roomName)}">`}</div>`;}
     const actions=window.FXPostReactions?.roomMarkup(message.id,message.room_id,counts.get(message.id)||{})||'';
     const roomHref=`/Rooms/view.html?id=${encodeURIComponent(message.room_id)}&message=${encodeURIComponent(message.id)}`;
     const authorHref=`/Dashboard/profile.html?id=${encodeURIComponent(message.user_id)}`;
     const timestamp=Date.parse(message.created_at)||0;
     return {createdAt:timestamp,html:`<article class="card post-card fx-room-feed-post" data-room-post="${FX.esc(message.id)}" data-room-owner="${FX.esc(message.user_id)}" data-fx-created-at="${timestamp}"><div class="post-header"><a class="avatar" href="${roomHref}">${avatar?`<img src="${FX.esc(avatar)}" alt="">`:FX.esc(author.slice(0,2).toUpperCase())}</a><div class="post-head-copy"><div class="fx-post-author-line"><b><a href="${authorHref}">${FX.esc(author)}</a></b></div><small>Posted in <a href="${roomHref}" class="fx-room-feed-name">${FX.esc(roomName)}</a> · ${FX.relative(message.created_at)} · Room members</small></div><a class="fx-room-feed-open" href="${roomHref}" aria-label="Open ${FX.esc(roomName)}">Open Room</a></div><div class="post-text">${FX.esc(message.body||'')}</div>${mediaBlock}${actions}</article>`};
   }));
 }catch(error){console.warn('Room feed cards failed safely.',error?.message||error);return [];}
}

async function loadFeed(){
 const host=$('#feed-list');if(!host)return;if(!FX.client){FXStates.render(host,'configuration');return;}if(!FX.user){FXStates.empty(host,{title:'Sign in to see your feed',message:'Posts from friends and communities will appear here.'});return;}
 if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading your feed',message:'Fetching the latest posts from your Frnxup community.'});
 const roomFeedCards=await loadMemberRoomFeedCards();
 // Keep the primary feed query independent of optional PostgREST relationship
 // metadata. A missing/stale profiles or post_reactions relation must not hide
 // published posts from every feed surface.
 let q=FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,comments_enabled,created_at').eq('status','published').order('created_at',{ascending:false}).limit(40);
 if(isCreatorFeed){/* Shared Creator Feed: every public Page post. */q=q.not('page_id','is',null);}else{/* General Live Feed: personal posts only. */q=q.is('page_id',null);}
 if(activeContentFilter!=='all')q=q.eq('content_type',activeContentFilter);
 if(!isCreatorFeed&&activeFilter==='friends'){
   const {data:fs,error:friendshipError}=await FX.client.from('friendships').select('user_a,user_b').or(`user_a.eq.${FX.user.id},user_b.eq.${FX.user.id}`);
   if(friendshipError){if(roomFeedCards.length){host.innerHTML=roomFeedCards.sort((a,b)=>b.createdAt-a.createdAt).map(item=>item.html).join('');installFeedMediaRetry(host);await appendSponsoredAds(host);FXStates.loaded(host);}else FXStates.fail(host,friendshipError,{retry:loadFeed});return;}
   const ids=(fs||[]).map(x=>x.user_a===FX.user.id?x.user_b:x.user_a);
   if(!ids.length){if(roomFeedCards.length){host.innerHTML=roomFeedCards.sort((a,b)=>b.createdAt-a.createdAt).map(item=>item.html).join('');installFeedMediaRetry(host);await appendSponsoredAds(host);FXStates.loaded(host);}else FXStates.empty(host,{title:'Your friends-only feed is empty',message:'Add friends to see their updates here.'});return;}
   q=q.in('user_id',ids);
 }
 const {data:postRows,error}=await q;
 if(error){if(roomFeedCards.length){host.innerHTML=roomFeedCards.sort((a,b)=>b.createdAt-a.createdAt).map(item=>item.html).join('');installFeedMediaRetry(host);await appendSponsoredAds(host);FXStates.loaded(host);}else FXStates.fail(host,error,{retry:loadFeed});return;}
 const data=postRows||[];
 if(!data.length&&!roomFeedCards.length){host.innerHTML='';await appendSponsoredAds(host);if(host.querySelector('[data-ad-card]'))FXStates.loaded(host);else FXStates.empty(host,{title:'Your feed is waiting for its first post',message:'There are no posts to show right now. Share something or connect with more people.'});return;}
 if(!data.length){host.innerHTML=roomFeedCards.sort((a,b)=>b.createdAt-a.createdAt).map(item=>item.html).join('');installFeedMediaRetry(host);window.FXMusicPlayback?.scan(host);await appendSponsoredAds(host);FXStates.loaded(host);observeFeedVideos(host);return;}
 const ids=data.map(p=>p.id);const authorIds=[...new Set(data.map(p=>p.user_id).filter(Boolean))];
 // Resolve author names, reactions and newer optional post metadata separately.
 // If one supporting table is unavailable, render the underlying published post.
 const [profilesResult,reactionsResult,postMetaResult]=await Promise.all([
   authorIds.length?FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id',authorIds):Promise.resolve({data:[],error:null}),
   FX.client.from('post_reactions').select('post_id,user_id,reaction').in('post_id',ids),
   FX.client.from('posts').select('id,content_type,repost_of').in('id',ids)
 ]);
 if(profilesResult?.error)console.warn('Feed author lookup unavailable; posts will use fallback identities.',profilesResult.error.message||profilesResult.error);
 if(reactionsResult?.error)console.warn('Feed reaction lookup unavailable; published posts will still display.',reactionsResult.error.message||reactionsResult.error);
 if(postMetaResult?.error)console.warn('Optional post metadata unavailable; default post presentation will be used.',postMetaResult.error.message||postMetaResult.error);
 const profileById=new Map((profilesResult?.data||[]).map(row=>[row.id,row]));
 const reactionsByPost=new Map();(reactionsResult?.data||[]).forEach(row=>{if(!reactionsByPost.has(row.post_id))reactionsByPost.set(row.post_id,[]);reactionsByPost.get(row.post_id).push(row);});
 const postMetaById=new Map((postMetaResult?.data||[]).map(row=>[row.id,row]));
 data.forEach(post=>{const profile=profileById.get(post.user_id)||null;const meta=postMetaById.get(post.id)||{};post.profiles=profile;post.post_reactions=reactionsByPost.get(post.id)||[];post.content_type=meta.content_type||'text';post.repost_of=meta.repost_of||null;});
 const {data:authorPagesData,error:authorPagesError}=await FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,is_primary,visibility_mode').in('owner_user_id',authorIds).eq('status','active').eq('visibility_mode','public').order('created_at',{ascending:false});
 const authorPages=authorPagesError?[]:(authorPagesData||[]);
 const pageById=new Map((authorPages||[]).map(x=>[x.id,x]));const pageByOwner=new Map();[...(authorPages||[])].sort((a,b)=>Number(!!b.is_primary)-Number(!!a.is_primary)).forEach(x=>{if(!pageByOwner.has(x.owner_user_id))pageByOwner.set(x.owner_user_id,x)});
 const memberFollowIds=authorIds.filter(id=>id!==FX.user.id),pageFollowIds=[...new Set(data.map(post=>post.page_id).filter(Boolean))];let followingMembers=new Set(),followingPages=new Set();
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
 const renderedPostCards=await Promise.all(data.map(async (p,postIndex)=>{
   const mine=p.post_reactions?.some(r=>r.user_id===FX.user.id),pResults=resultRows.filter(r=>r.post_id===p.id);
   const media=(mediaByPost.get(p.id)||[]).map(item=>{
     const type=feedMediaKind(item),path=String(item.media_path||''),extension=(path.match(/\.([a-z0-9]{2,6})(?:[?#]|$)/i)||[])[1]||(type==='video'?'mp4':'jpg');
     return {id:item.id||null,path:item.media_path,media_path:item.media_path,url:urlMap.get(item.media_path)||'',type,name:`frnxup-${p.id}-${item.sort_order||1}.${extension.toLowerCase()}`};
   }).filter(item=>item.path);
   const galleryKey=`post-${p.id}`;
   const page=p.page_id?pageById.get(p.page_id):null;const supportPage=pageByOwner.get(p.user_id)||page;const authorName=isCreatorFeed&&page?page.name:(p.profiles?.display_name||p.profiles?.username||'Frnxup member');const authorHandle=isCreatorFeed&&page?page.slug:(p.profiles?.username||'member');const authorLink=isCreatorFeed&&page?`/Pages/view.html?slug=${encodeURIComponent(page.slug)}`:`/Dashboard/profile.html?id=${encodeURIComponent(p.user_id)}`;const avatarUrl=isCreatorFeed&&page?(pageAvatarMap.get(page.id)||authorAvatars[postIndex]):authorAvatars[postIndex];const supportBadge=supportPage?`<a class="fx-post-support-badge" href="/Pages/view.html?slug=${encodeURIComponent(supportPage.slug)}" aria-label="Open ${FX.esc(authorName)}’s Frnxup Page" title="Open Frnxup Page">SUPPORT</a>`:'';
   const storedContentType=String(p.content_type||'').toLowerCase();
   const hasVideo=media.some(item=>item.type==='video');
   const contentType=media.length?(storedContentType==='reel'&&hasVideo?'reel':hasVideo?'video':'image'):(storedContentType||'text');
   let gallery='';
   if(media.length>1&&window.FXPostMediaInteractions){
     try{gallery=await window.FXPostMediaInteractions.render(media,{scope:'post',parentId:p.id,title:'Photos and videos in post',hideTileActions:true})||'';}catch(mediaRenderError){console.warn('Enhanced Live Feed media gallery failed; using the standard media renderer.',mediaRenderError?.message||mediaRenderError);gallery='';}
   }
   if(!gallery&&contentType==='reel'&&media[0]?.type==='video'&&media.length===1){
     const isPage=!!page,followId=isPage?page.id:p.user_id,following=isPage?followingPages.has(followId):followingMembers.has(followId),canFollow=isPage?page.owner_user_id!==FX.user.id:p.user_id!==FX.user.id,watchAttrs=isPage?`data-monetization-watch-page="${FX.esc(page.id)}" data-monetization-watch-post="${FX.esc(p.id)}"`:'';
     const followButton=canFollow&&!isPage?`<button type="button" class="fx-feed-reel-follow ${following?'following':''}" data-feed-follow-id="${FX.esc(followId)}" data-feed-follow-kind="member" data-feed-following="${following?'1':'0'}">${following?'Supporting ✓':'Support'}</button>`:'';
     gallery=`<section class="fx-feed-reel-media"><video ${watchAttrs} data-feed-video="${p.id}" class="fx-feed-auto-video fx-feed-reel-video" src="${FX.esc(media[0].url)}" muted loop playsinline preload="metadata" aria-label="Reel video"></video><div class="fx-feed-reel-shade"></div><button class="fx-feed-video-sound" type="button" data-feed-sound="${p.id}" aria-label="Turn sound on">🔇</button><div class="fx-feed-reel-info"><div class="fx-feed-reel-creator"><b>${FX.esc(authorName)}</b>${supportBadge}${followButton}</div><span>${FX.esc(p.profiles?.username?`@${p.profiles.username}`:'Frnxup creator')}</span>${p.body?captionMarkup(p.body,'reel'):''}<a href="/Reels/index.html?post=${encodeURIComponent(p.id)}">Open full-screen Reels ↗</a></div></section>`;
   }else if(!gallery&&media.length===1&&media[0]?.type==='video'){
     gallery=`<div class="fx-feed-video-card"><video ${watchAttrs} data-feed-video="${p.id}" class="fx-feed-auto-video" src="${FX.esc(media[0].url)}" muted playsinline controls preload="metadata" aria-label="Video post"></video><button type="button" class="fx-feed-video-sound" data-feed-sound="${p.id}" aria-label="Turn sound on">🔇 Sound</button></div>`;
   }else if(!gallery&&media.length){
     try{gallery=window.FXMediaTools?.collage(media,galleryKey,media.length>1?'Photos and videos in post':'Post media')||'';}catch(mediaCollageError){console.warn('Standard Live Feed media renderer failed.',mediaCollageError?.message||mediaCollageError);gallery='';}
     if(!gallery)gallery=feedNativeMediaFallback(media,p.id);
   }
   gallery=annotateFeedMediaMarkup(gallery,media);
   const isReel=contentType==='reel';
   const shouldCollapseCaption=isReel||contentType==='image'||contentType==='video';
   const postCaption=p.body?(isReel?captionMarkup(p.body,'reel'):shouldCollapseCaption?captionMarkup(p.body):`<div class="post-text">${FX.esc(p.body)}</div>`):'';
   const myReaction=p.post_reactions?.find(reaction=>reaction.user_id===FX.user.id)?.reaction||'';const actions=window.FXPostReactions?.markup(p.id,p.post_reactions||[],commentCounts.get(p.id)||0,actionCounts.get(p.id)||{},p.comments_enabled!==false)||`<div class="post-actions"><button data-comment="${p.id}">Comments</button></div>`;
   const visibleActions=actions;
   const monetizationContentAttrs=page&&page.owner_user_id===p.user_id&&p.visibility==='public'?`data-monetization-content-page="${FX.esc(page.id)}" data-monetization-content-post="${FX.esc(p.id)}"`:'';
   return {createdAt:Date.parse(p.created_at)||0,html:`<article id="fx-post-${p.id}" class="card post-card fx-post-card-${FX.esc(contentType)}" ${monetizationContentAttrs} data-post="${p.id}" data-owner="${p.user_id}" data-content-type="${FX.esc(contentType)}" data-comments-enabled="${p.comments_enabled===false?'0':'1'}" data-my-reaction="${FX.esc(myReaction)}"><div class="post-header"><a class="avatar" href="${authorLink}">${avatarUrl?`<img src="${FX.esc(avatarUrl)}" alt="">`:FX.esc(authorName.slice(0,2).toUpperCase())}</a><div class="post-head-copy"><div class="fx-post-author-line"><b><a href="${authorLink}">${FX.esc(authorName)}</a></b>${supportBadge}</div><small>@${FX.esc(authorHandle)} · ${FX.relative(p.created_at)} · ${FX.esc(p.visibility)}</small></div><button class="post-more" data-post-menu="${p.id}" aria-label="Post options" title="Post options">•••</button></div>${p.repost_of?`<div class="repost-label">↻ Reposted from ${FX.esc(repostAuthors.get(p.repost_of)?.display_name||repostAuthors.get(p.repost_of)?.username||'another member')}</div>`:''}${postCaption}${gallery}${pollMarkup(p.id,pollMap[p.id],votes[p.id],pResults)}${visibleActions}</article>`};
 }));
 const mergedFeedCards=renderedPostCards.concat(roomFeedCards).sort((a,b)=>b.createdAt-a.createdAt);
 host.innerHTML=mergedFeedCards.map(item=>item.html).join('');installFeedMediaRetry(host);window.FXMusicPlayback?.scan(host);await appendSponsoredAds(host);FXStates.loaded(host);setupPostCaptions(host);observeFeedVideos(host);if(/^#fx-post-[a-f0-9-]+$/i.test(location.hash)){const target=document.getElementById(location.hash.slice(1));if(target)setTimeout(()=>{target.scrollIntoView({behavior:'smooth',block:'start'});target.classList.add('fx-search-post-highlight');},160);}
}
async function createPost(){
 const body=$('#post-content').value.trim(),files=[...($('#post-media').files||[])],visibility=isCreatorFeed?'public':$('#post-visibility').value,msg=$('#post-message'),pollActive=!$('#poll-builder').hidden,question=$('#poll-question').value.trim(),options=[...document.querySelectorAll('.poll-option')].map(x=>x.value.trim()).filter(Boolean),musicTrackId=window.FXMusicLibrary?.selectedId($('#post-modal'))||'';
 if(!body&&!files.length&&!pollActive&&!musicTrackId){FX.setMessage(msg,'Write something, attach media, add music or create a poll.','error');return;}
 if(pollActive&&(question.length<3||options.length<2)){FX.setMessage(msg,'Add a poll question and at least two options.','error');return;}
 if(files.length>20||files.some(file=>!file.type.startsWith('image/')&&!file.type.startsWith('video/'))){FX.setMessage(msg,'Choose up to 20 photos and videos.','error');return;}
 if(!FX.user){location.href='/Auth/index.html';return;}
 const submit=$('#publish-post');submit.disabled=true;if($('#publish-post-top'))$('#publish-post-top').disabled=true;let uploaded=[],postId=null;
 try{
   for(const file of files){const path=await FX.upload(file,'posts');uploaded.push({media_path:path,media_type:file.type.startsWith('video/')?'video':'image',sort_order:uploaded.length+1});}
   const first=uploaded[0]||null;
   // General Live Feed posts are always personal posts. A saved/previously
   // selected Page must never silently route a home-composer post into Creator Feeds.
   const activePageId=isCreatorFeed?(window.FXCreatorFeedPageId||window.FXCreatorPage?.id):null;
   if(isCreatorFeed&&!activePageId)throw new Error('Your Creator feed Page is not ready. Refresh the page, choose your Frnxup Page, and try again.');
   const {data:post,error}=await FX.client.from('posts').insert({user_id:FX.user.id,page_id:activePageId,body:body||question||(musicTrackId?'Shared a soundtrack':''),media_path:first?.media_path||null,media_type:first?.media_type||null,content_type:!uploaded.length?'text':first?.media_type==='video'?'video':'image',visibility,location_label:$('#post-location-label').value.trim()||null}).select('id').single();
   if(error)throw error;postId=post.id;
   // Insert records one at a time so the database limit trigger validates the
   // accumulated photo/video set reliably, including multi-photo selections.
   for(const item of uploaded){const {error:mediaError}=await FX.client.from('post_media').insert({post_id:post.id,...item});if(mediaError)throw new Error(`${mediaError.message}. Ensure the post-photo migration has been run in Supabase.`);}
   if(musicTrackId){const {error:musicError}=await FX.client.from('post_music').insert({post_id:post.id,track_id:musicTrackId,added_by:FX.user.id});if(musicError)throw new Error(`${musicError.message}. Ensure the Frnxup Music Library migration has been run and this track is licensed for use.`);}
   if(pollActive){const expiry=new Date(Date.now()+Number($('#poll-duration').value)*86400000).toISOString();const {error:pollError}=await FX.client.from('post_polls').insert({post_id:post.id,question,options,expires_at:expiry});if(pollError)throw pollError;}
   $('#post-modal').classList.remove('open');document.body.classList.remove('fx-create-post-open');$('#post-content').value='';$('#post-media').value='';window.FXMusicLibrary?.clear($('#post-modal'));$('#post-location-label').value='';$('#poll-question').value='';document.querySelectorAll('.poll-option').forEach(x=>x.value='');$('#poll-builder').hidden=true;var uploadPreview=document.querySelector('.fx-upload-preview[data-for="post-media"]');if(uploadPreview)uploadPreview.innerHTML='';var postEditor=$('#post-modal');postEditor.querySelectorAll('[data-fx-composer-panel]').forEach(panel=>panel.hidden=true);postEditor.querySelector('[data-fx-composer-details]')?.setAttribute('hidden','');postEditor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location],[data-fx-meta-background]').forEach(input=>input.value='');postEditor.querySelectorAll('[data-fx-tag-list]').forEach(host=>host.innerHTML='');postEditor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location]').forEach(input=>input.value='');postEditor.querySelectorAll('[data-fx-feeling]').forEach(button=>button.classList.remove('is-selected'));$('#post-content').style.backgroundColor='#FBF8FE';postEditor.querySelectorAll('[data-post-bg]').forEach((button,index)=>button.classList.toggle('is-active',index===0));$('#post-content-count').textContent='0';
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
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('[data-feed-video]').forEach(video=>video.pause());});
document.addEventListener('DOMContentLoaded',async()=>{
 try {
   // Creator Feed context owns its auth + refresh recovery. Calling loadUser
   // before awaiting it can abort initialization on the very auth error it repairs.
   if(isCreatorFeed&&window.FXCreatorFeedPromise) await window.FXCreatorFeedPromise;
   else await FX.loadUser();
 } catch(initError) { ['#suggestions','#status-list','#popular-rooms','#feed-list'].forEach(selector=>{const host=$(selector);if(host)FXStates.fail(host,initError,{retry:()=>location.reload(),title:'Frnxup feed could not be initialized'});}); return; }
 const selectedPageId=FX.user&&typeof FX.activePageId==='function'?FX.activePageId():null;
 const homePath=String(location.pathname||'').replace(/\/+$/,'')||'/';
 if(!isCreatorFeed&&selectedPageId&&(homePath==='/'||homePath==='/index.html')){location.replace('/Pages/creators-feed.html?page_id='+encodeURIComponent(selectedPageId));return;}
 if(!FX.client){['#suggestions','#status-list','#popular-rooms','#feed-list'].forEach(selector=>{const host=$(selector);if(host)FXStates.render(host,'configuration');});return;}
 if(FX.user){if(FX.settings.posting_enabled===false){$('#open-post').disabled=true;$('#open-post').textContent='Posting is temporarily disabled';if($('#post-take-photo'))$('#post-take-photo').disabled=true;if($('#post-record-video'))$('#post-record-video').disabled=true;if($('#publish-post'))$('#publish-post').disabled=true;if($('#publish-post-top'))$('#publish-post-top').disabled=true}if(FX.settings.statuses_enabled===false){$('#add-story').disabled=true;$('#add-story').textContent='Stories disabled'}
 const creatorPage=isCreatorFeed?window.FXCreatorPage:null;
 if(isCreatorFeed&&creatorPage&&$('#post-visibility')){$('#post-visibility').value='public';$('#post-visibility').disabled=true;$('#post-visibility').title='Creator Page posts are published publicly on your Page.';}
 if(isCreatorFeed&&creatorPage&&$('#post-visibility')){$('#post-visibility').value='public';$('#post-visibility').disabled=true;$('#post-visibility').title='Creator Page posts are published publicly on your Page.';}
 if(isCreatorFeed&&!creatorPage&&FX.settings.posting_enabled!==false){$('#open-post').disabled=true;$('#open-post').textContent='Create a Frnxup Page to publish here';$('#open-post').title='You can browse Creator Feeds, but need a Page to publish.';if($('#publish-post'))$('#publish-post').disabled=true;if($('#publish-post-top'))$('#publish-post-top').disabled=true;}
 const composerName=creatorPage?.name||FX.profile?.display_name||FX.profile?.username||'Your profile';
 const composerInitial=(composerName.trim().slice(0,1)||'F').toUpperCase();
 $('#composer-avatar').textContent=composerInitial;$('#composer-modal-name').textContent=composerName;$('#composer-modal-avatar').textContent=composerInitial;
 let composerAvatarUrl=isCreatorFeed?(window.FXCreatorAvatarUrl||''):'';
 if(!composerAvatarUrl&&!isCreatorFeed&&FX.profile?.avatar_path){try{composerAvatarUrl=await FX.mediaUrl(FX.profile.avatar_path)||'';}catch(_){composerAvatarUrl='';}}
 if(composerAvatarUrl){$('#composer-avatar').innerHTML=`<img src="${FX.esc(composerAvatarUrl)}" alt="${FX.esc(composerName)} profile photo">`;$('#composer-modal-avatar').innerHTML=`<img src="${FX.esc(composerAvatarUrl)}" alt="${FX.esc(composerName)} profile photo">`;}
 loadSuggestions();loadStatuses();loadFeed();}else{const next='/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search);[['#suggestions','Sign in to see Your Frnxup Circle'],['#status-list','Sign in to see status updates'],['#feed-list','Sign in to see your feed']].forEach(([selector,title])=>{const host=$(selector);if(host)FXStates.render(host,'auth',{title,message:'This Frnxup feature is available after you sign in.',href:next});});}loadRooms();
 const openCreatePost=()=>{if(!FX.user){location.href='/Auth/index.html';return;}$('#post-media').accept='image/*,video/*';$('#post-media').multiple=true;$('#post-modal').classList.add('open');document.body.classList.add('fx-create-post-open');$('#post-content').focus()};$('#open-post').onclick=openCreatePost;$('#post-modal').addEventListener('click',event=>{if(event.target===$('#post-modal')){ $('#post-modal').classList.remove('open');document.body.classList.remove('fx-create-post-open'); }});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#post-modal').classList.contains('open')){$('#post-modal').classList.remove('open');document.body.classList.remove('fx-create-post-open');}});if($('#post-take-photo'))$('#post-take-photo').onclick=()=>launchPostCamera('photo');if($('#post-record-video'))$('#post-record-video').onclick=()=>launchPostCamera('video');if($('#publish-post-top'))$('#publish-post-top').onclick=createPost;$('#add-poll-option').onclick=()=>{const fields=document.querySelectorAll('.poll-option');if(fields.length>=6)return FX.toast('A poll can have up to six options.');const input=document.createElement('input');input.className='poll-option';input.maxLength=80;input.placeholder=`Option ${fields.length+1}`;$('#poll-options').append(input)};$('#add-story').onclick=openPersonalStoryCreator;$('#publish-post').onclick=createPost;FX.qsa('[data-close]').forEach(b=>b.onclick=()=>{document.getElementById(b.dataset.close).classList.remove('open');document.body.classList.remove('fx-create-post-open')});$('#feed-filter').onchange=()=>{activeFilter=$('#feed-filter').value;loadFeed()};$('#feed-content-filters').addEventListener('click',event=>{const button=event.target.closest('[data-feed-type]');if(!button)return;activeContentFilter=button.dataset.feedType;$('#feed-content-filters').querySelectorAll('[data-feed-type]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));$('#feed-list').dataset.feedType=activeContentFilter;loadFeed();});$('#feed-list').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;try{if(b.hasAttribute('data-caption-toggle')){const caption=b.closest('[data-post-caption]');if(!caption)return;const expanded=caption.classList.toggle('is-expanded');caption.classList.toggle('is-collapsed',!expanded);b.textContent=expanded?'See less':'See all';}else if(b.dataset.pollVote!==undefined){const {error}=await FX.client.rpc('frnxup_vote_poll',{p_post_id:b.dataset.pollVote,p_option_index:Number(b.dataset.option)});if(error)throw error;loadFeed()}else if(b.dataset.react){await window.FXPostReactions?.setReaction(b.dataset.react,'like',b.closest('[data-post]'),true)}else if(b.dataset.send){const url=location.origin+'/Posts/view.html?id='+b.dataset.send;if(navigator.share)await navigator.share({title:'Frnxup post',text:'Check out this post on Frnxup',url});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);FX.toast('Post link copied.')}else{throw new Error('Sharing is not supported in this browser.')} }else if(b.dataset.save){const {error}=await FX.client.from('bookmarks').insert({user_id:FX.user.id,post_id:b.dataset.save});if(error&&error.code!=='23505')throw error;FX.toast('Post saved.')}else if(b.dataset.roomComment){if(window.FrnxupComments)window.FrnxupComments.openModal({type:'room',contextId:b.dataset.roomComment,title:'Room comments'});else FX.toast('Room comments are not available right now.')}else if(b.dataset.comment){const type=b.dataset.commentType||'post';if(window.FrnxupComments)window.FrnxupComments.openModal({type,contextId:b.dataset.comment,title:type==='reel'?'Reel comments':'Comments'});else location.href='/Posts/view.html?id='+b.dataset.comment}else if(b.dataset.share){const url=location.origin+'/Posts/view.html?id='+b.dataset.share;if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);FX.toast('Post link copied.')}else{const field=document.createElement('textarea');field.value=url;document.body.append(field);field.select();document.execCommand('copy');field.remove();FX.toast('Post link copied.')}}else if(b.dataset.feedFollowId){const following=b.dataset.feedFollowing==='1',kind=b.dataset.feedFollowKind,id=b.dataset.feedFollowId;const result=kind==='page'?(following?await FX.client.from('frnxup_page_followers').delete().eq('page_id',id).eq('user_id',FX.user.id):await FX.client.from('frnxup_page_followers').insert({page_id:id,user_id:FX.user.id})):(following?await FX.client.from('user_follows').delete().eq('follower_id',FX.user.id).eq('following_id',id):await FX.client.from('user_follows').insert({follower_id:FX.user.id,following_id:id}));if(result.error&&result.error.code!=='23505')throw result.error;const next=!following;b.dataset.feedFollowing=next?'1':'0';b.textContent=next?'Supporting ✓':'Support';b.classList.toggle('following',next);}else if(b.dataset.feedSound){const video=document.querySelector(`[data-feed-video=\"${CSS.escape(b.dataset.feedSound)}\"]`);if(video){video.muted=!video.muted;video.dataset.userMuted=String(video.muted);b.textContent=video.muted?'🔇':'🔊';if(!video.paused)video.play().catch(()=>{});}}}catch(err){if(err?.name!=='AbortError')FX.toast(err.message)}});
});
})();
