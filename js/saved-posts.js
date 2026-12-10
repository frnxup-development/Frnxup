(() => {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const esc=value=>FX.esc(value==null?'':String(value));
  let savedItems=[];
  let activeFilter='all';
  async function signed(path){if(!path)return '';try{return await FX.mediaUrl(path)||'';}catch(_){return '';}}
  async function loadSavedPosts(){
    const host=$('#saved-posts-list');if(!host||!FX.client)return;
    try{await FX.loadUser();}catch(error){FXStates.fail(host,error,{retry:loadSavedPosts,title:'Your saved posts could not be checked'});return;}
    if(!FX.user?.id){location.href='/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search);return;}
    FXStates.loading(host,{title:'Loading your saved posts',message:'Finding the posts and Room updates you bookmarked.'});
    const [postBookmarks,roomBookmarks,roomMenuBookmarks]=await Promise.all([
      FX.client.from('bookmarks').select('post_id,created_at').eq('user_id',FX.user.id).order('created_at',{ascending:false}),
      FX.client.from('room_message_bookmarks').select('room_message_id,created_at').eq('user_id',FX.user.id).order('created_at',{ascending:false}),
      FX.client.from('frnxup_saved_room_messages').select('room_message_id,created_at').eq('user_id',FX.user.id).order('created_at',{ascending:false})
    ]);
    if(postBookmarks.error&&roomBookmarks.error&&roomMenuBookmarks.error){FXStates.fail(host,postBookmarks.error,{retry:loadSavedPosts,title:'Saved posts could not be loaded'});return;}
    const postIds=(postBookmarks.data||[]).map(row=>row.post_id).filter(Boolean);
    const roomBookmarkMap=new Map();
    [...(roomBookmarks.error?[]:(roomBookmarks.data||[])),...(roomMenuBookmarks.error?[]:(roomMenuBookmarks.data||[]))].forEach(row=>{const existing=roomBookmarkMap.get(row.room_message_id);if(!existing||new Date(row.created_at||0)>new Date(existing.created_at||0))roomBookmarkMap.set(row.room_message_id,row);});
    const roomBookmarkRows=[...roomBookmarkMap.values()].sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0));
    const roomMessageIds=roomBookmarkRows.map(row=>row.room_message_id).filter(Boolean);
    const [postsResult,roomsResult]=await Promise.all([
      postIds.length?FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,created_at,profiles!posts_user_id_fkey(username,display_name,avatar_path)').in('id',postIds).eq('status','published'):Promise.resolve({data:[],error:null}),
      roomMessageIds.length?FX.client.from('room_messages').select('id,room_id,user_id,body,status,created_at').in('id',roomMessageIds).eq('status','published'):Promise.resolve({data:[],error:null})
    ]);
    const posts=postsResult.error?[]:(postsResult.data||[]),roomMessages=roomsResult.error?[]:(roomsResult.data||[]);
    const [postMediaResult,roomMediaResult,roomNamesResult,roomAuthorsResult]=await Promise.all([
      posts.length?FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id',posts.map(row=>row.id)):Promise.resolve({data:[],error:null}),
      roomMessages.length?FX.client.from('room_message_media').select('room_message_id,media_path,media_type,sort_order').in('room_message_id',roomMessages.map(row=>row.id)):Promise.resolve({data:[],error:null}),
      roomMessages.length?FX.client.from('rooms').select('id,name').in('id',[...new Set(roomMessages.map(row=>row.room_id))]):Promise.resolve({data:[],error:null}),
      roomMessages.length?FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id',[...new Set(roomMessages.map(row=>row.user_id))]):Promise.resolve({data:[],error:null})
    ]);
    const postMedia=new Map();(postMediaResult.error?[]:(postMediaResult.data||[])).forEach(row=>{if(!postMedia.has(row.post_id))postMedia.set(row.post_id,[]);postMedia.get(row.post_id).push(row);});
    const roomMedia=new Map();(roomMediaResult.error?[]:(roomMediaResult.data||[])).forEach(row=>{if(!roomMedia.has(row.room_message_id))roomMedia.set(row.room_message_id,[]);roomMedia.get(row.room_message_id).push(row);});
    const roomNames=new Map((roomNamesResult.data||[]).map(row=>[row.id,row.name]));
    const roomAuthors=new Map((roomAuthorsResult.data||[]).map(row=>[row.id,row]));
    const postMap=new Map(posts.map(row=>[row.id,row]));const roomMap=new Map(roomMessages.map(row=>[row.id,row]));
    savedItems=[];
    for(const bookmark of postBookmarks.data||[]){const post=postMap.get(bookmark.post_id);if(!post)continue;const rows=postMedia.get(post.id)||[];if(post.media_path&&!rows.some(row=>row.media_path===post.media_path))rows.unshift({media_path:post.media_path,media_type:post.media_type||'image',sort_order:0});let media='';if(rows.length){const url=await signed(rows[0].media_path);if(url)media=rows[0].media_type==='video'?`<video src="${esc(url)}" controls playsinline preload="metadata"></video>`:`<img src="${esc(url)}" alt="Saved post photo" loading="lazy">`;}const profile=post.profiles||{};savedItems.push({kind:'post',id:post.id,createdAt:Date.parse(post.created_at)||Date.parse(bookmark.created_at)||0,html:`<article class="fx-saved-card" data-saved-kind="posts"><div class="fx-saved-card-head"><div><b>${esc(profile.display_name||profile.username||'Frnxup member')}</b><small>${esc(FX.relative(post.created_at))} · ${esc(post.visibility||'Post')}</small></div><button type="button" class="fx-saved-remove" data-unsave-post="${esc(post.id)}">Remove saved</button></div>${post.body?`<p>${esc(post.body)}</p>`:''}${media}<a class="fx-saved-open" href="/Posts/view.html?id=${encodeURIComponent(post.id)}">Open post ↗</a></article>`});}
    for(const bookmark of roomBookmarkRows){const msg=roomMap.get(bookmark.room_message_id);if(!msg)continue;const profile=roomAuthors.get(msg.user_id)||{};const roomName=roomNames.get(msg.room_id)||'Frnxup Room';const rows=roomMedia.get(msg.id)||[];let media='';if(rows.length){const url=await signed(rows[0].media_path);if(url)media=rows[0].media_type==='video'?`<video src="${esc(url)}" controls playsinline preload="metadata"></video>`:`<img src="${esc(url)}" alt="Saved Room photo" loading="lazy">`;}const href=`/Rooms/view.html?id=${encodeURIComponent(msg.room_id)}&message=${encodeURIComponent(msg.id)}`;savedItems.push({kind:'room',id:msg.id,createdAt:Date.parse(msg.created_at)||Date.parse(bookmark.created_at)||0,html:`<article class="fx-saved-card" data-saved-kind="rooms"><div class="fx-saved-card-head"><div><b>${esc(profile.display_name||profile.username||'Frnxup member')}</b><small>Posted in ${esc(roomName)} · ${esc(FX.relative(msg.created_at))}</small></div><button type="button" class="fx-saved-remove" data-unsave-room="${esc(msg.id)}">Remove saved</button></div>${msg.body?`<p>${esc(msg.body)}</p>`:''}${media}<a class="fx-saved-open" href="${href}">Open Room post ↗</a></article>`});}
    savedItems.sort((a,b)=>b.createdAt-a.createdAt);$('#saved-count').textContent=String(savedItems.length);renderSavedItems();
  }
  function renderSavedItems(){const host=$('#saved-posts-list');if(!host)return;const items=savedItems.filter(item=>activeFilter==='all'||(activeFilter==='posts'&&item.kind==='post')||(activeFilter==='rooms'&&item.kind==='room'));if(!items.length){FXStates.empty(host,{title:activeFilter==='all'?'No saved posts yet':`No saved ${activeFilter==='posts'?'feed':'Room'} posts`,message:'Use Save on a post to keep it in this collection.'});return;}host.innerHTML=items.map(item=>item.html).join('');FXStates.loaded(host);}
  document.addEventListener('click',async event=>{const filter=event.target.closest('[data-saved-filter]');if(filter){activeFilter=filter.dataset.savedFilter;document.querySelectorAll('[data-saved-filter]').forEach(button=>button.classList.toggle('is-active',button===filter));renderSavedItems();return;}const post=event.target.closest('[data-unsave-post]');const room=event.target.closest('[data-unsave-room]');if(!post&&!room)return;const button=post||room;button.disabled=true;try{let result;if(post){result=await FX.client.from('bookmarks').delete().eq('user_id',FX.user.id).eq('post_id',post.dataset.unsavePost);if(result.error)throw result.error;}else{const results=await Promise.all([FX.client.from('room_message_bookmarks').delete().eq('user_id',FX.user.id).eq('room_message_id',room.dataset.unsaveRoom),FX.client.from('frnxup_saved_room_messages').delete().eq('user_id',FX.user.id).eq('room_message_id',room.dataset.unsaveRoom)]);const failed=results.find(item=>item.error);if(failed)throw failed.error;}savedItems=savedItems.filter(item=>item.id!==(post?post.dataset.unsavePost:room.dataset.unsaveRoom));$('#saved-count').textContent=String(savedItems.length);renderSavedItems();FX.toast('Removed from Saved Posts.');}catch(error){button.disabled=false;FX.toast(error.message||'This saved item could not be removed.');}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadSavedPosts);else loadSavedPosts();
})();