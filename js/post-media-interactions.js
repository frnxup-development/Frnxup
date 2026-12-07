/* Per-photo/per-video interactions for multi-media Feed, Page and Room posts.
   Existing parent-post action bars are deliberately left intact. */
(() => {
  'use strict';
  if (window.FXPostMediaInteractions) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const fmt = value => {
    const n = Math.max(0, Number(value) || 0);
    if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/,'')}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/,'')}K`;
    return String(n);
  };
  const galleries = new Map();
  let modePromise = null;
  let modeLoadedAt = 0;
  const MODE_CACHE_MS = 15000;
  let viewer = null;
  let active = null;
  let startX = 0;
  let startY = 0;

  async function getMode(force = false) {
    if (!force && modePromise && Date.now() - modeLoadedAt < MODE_CACHE_MS) return modePromise;
    modeLoadedAt = Date.now();
    modePromise = (async () => {
      try {
        const {data,error} = await window.FX.client.rpc('frnxup_get_posts_interactions_flow');
        if (error) throw error;
        return data === 'stacked' ? 'stacked' : 'gallery';
      } catch (error) {
        console.warn('Posts Interactions Flow unavailable; using the default gallery presentation.', error?.message || error);
        return 'gallery';
      }
    })();
    return modePromise;
  }

  async function loadCounts(ids, scope) {
    if (!ids.length || !window.FX?.client) return new Map();
    const rpc = scope === 'room' ? 'frnxup_room_message_media_action_counts' : 'frnxup_post_media_action_counts';
    try {
      const {data,error} = await FX.client.rpc(rpc,{p_media_ids:ids});
      if (error) throw error;
      return new Map((data || []).map(row => [row.media_id, {
        likes:Number(row.likes_count || 0), comments:Number(row.comments_count || 0),
        saves:Number(row.saves_count || 0), shares:Number(row.shares_count || 0),
        liked:!!row.user_liked, saved:!!row.user_saved
      }]));
    } catch (error) {
      console.warn('Individual media action counts could not be loaded:', error?.message || error);
      return new Map();
    }
  }

  function actionBar(item, stats = {}) {
    const id = esc(item.id), scope = esc(item.scope), parent = esc(item.parentId || ''), room = esc(item.roomId || ''), message = esc(item.messageId || '');
    const attrs = `data-fx-media-action-id="${id}" data-fx-media-scope="${scope}" data-fx-media-parent="${parent}" data-fx-media-room="${room}" data-fx-media-message="${message}"`;
    const button = (kind,label,count,icon,active=false) => `<button type="button" class="fx-media-action fx-media-action-${kind}${active?' active':''}" data-fx-media-action="${kind}" ${attrs} aria-label="${label}, ${fmt(count)}" aria-pressed="${active?'true':'false'}" title="${label}"><span aria-hidden="true">${icon}</span><b data-fx-media-count="${kind}">${fmt(count)}</b></button>`;
    return `<div class="fx-media-actions" data-fx-media-bar="${id}">${button('like','Like',stats.likes||0,'♥',!!stats.liked)}<button type="button" class="fx-media-action fx-media-action-comment" data-fx-media-action="comment" ${attrs} aria-label="Comments, ${fmt(stats.comments||0)}" title="Comments"><span aria-hidden="true">▢</span><b data-fx-media-count="comments">${fmt(stats.comments||0)}</b></button>${button('save','Save',stats.saves||0,'▣',!!stats.saved)}${button('share','Share',stats.shares||0,'↗',false)}</div>`;
  }

  function mediaMarkup(item, index, mode) {
    const media = item.type === 'video'
      ? `<video src="${esc(item.url)}" ${mode==='stacked'?'controls':'muted playsinline preload="metadata"'} aria-label="Video ${index+1}"></video>`
      : `<img src="${esc(item.url)}" loading="lazy" decoding="async" alt="Photo ${index+1}">`;
    return media;
  }

  async function render(items, options = {}) {
    const clean = (items || []).filter(item => item?.id && item?.url).map((item,index) => ({
      ...item, id:String(item.id), type:item.type === 'video' ? 'video' : 'image',
      scope:options.scope === 'room' ? 'room' : 'post', parentId:options.parentId || '',
      roomId:options.roomId || '', messageId:options.messageId || '',
      name:item.name || `frnxup-media-${index+1}.${item.type==='video'?'mp4':'jpg'}`
    }));
    if (clean.length < 2) return '';
    const mode = await getMode();
    const key = `fx-media-${Math.random().toString(36).slice(2)}`;
    const counts = await loadCounts(clean.map(item=>item.id),options.scope);
    galleries.set(key,{items:clean,mode,scope:options.scope || 'post',counts,title:options.title || 'Media gallery'});
    if (mode === 'stacked') {
      return `<section class="fx-media-flow-stacked" data-fx-media-flow="stacked" aria-label="Individual post media">${clean.map((item,index)=>`<article class="fx-media-flow-card"><div class="fx-media-flow-stage" data-fx-media-open="${esc(key)}" data-fx-media-index="${index}" tabindex="0" role="button" aria-label="Open ${item.type==='video'?'video':'photo'} ${index+1} in viewer">${mediaMarkup(item,index,'stacked')}</div>${actionBar(item,counts.get(item.id)||{})}</article>`).join('')}</section>`;
    }
    const tiles = clean.map((item,index)=>`<div class="fx-media-flow-tile" data-fx-media-open="${esc(key)}" data-fx-media-index="${index}" tabindex="0" role="button" aria-label="Open ${item.type==='video'?'video':'photo'} ${index+1} in viewer">${mediaMarkup(item,index,'gallery')}${item.type==='video'?'<span class="fx-media-flow-play" aria-hidden="true">▶</span>':''}<span class="fx-media-flow-tile-count">♥ ${fmt(counts.get(item.id)?.likes||0)} · ▢ ${fmt(counts.get(item.id)?.comments||0)}</span>${index===3&&clean.length>4?`<span class="fx-media-flow-more">+${clean.length-4}</span>`:''}</div>`).slice(0,4).join('');
    return `<section class="fx-media-flow-gallery" data-fx-media-flow="gallery" data-fx-media-key="${esc(key)}" aria-label="Media gallery">${tiles}</section><small class="fx-media-flow-hint">${clean.length} photos/videos · Tap any item for its own Likes, Comments, Save and Share</small>`;
  }

  function shareUrl(item) {
    if (item.scope === 'room') return `${location.origin}/Rooms/view.html?id=${encodeURIComponent(item.roomId)}&message=${encodeURIComponent(item.messageId)}&media=${encodeURIComponent(item.id)}`;
    return `${location.origin}/Posts/view.html?id=${encodeURIComponent(item.parentId)}&media=${encodeURIComponent(item.id)}`;
  }

  function ensureViewer() {
    if (viewer) return viewer;
    viewer = document.createElement('div');
    viewer.className = 'fx-media-viewer';
    viewer.innerHTML = `<div class="fx-media-viewer-backdrop" data-fx-media-close></div><section class="fx-media-viewer-panel" role="dialog" aria-modal="true" aria-label="Individual media viewer"><header><button type="button" data-fx-media-close aria-label="Close viewer">×</button><b data-fx-media-title>Media</b><span data-fx-media-position></span></header><div class="fx-media-viewer-stage" data-fx-media-stage></div><nav class="fx-media-viewer-nav"><button type="button" data-fx-media-prev aria-label="Previous media">‹</button><span>Swipe or use arrows</span><button type="button" data-fx-media-next aria-label="Next media">›</button></nav><div data-fx-media-viewer-actions></div></section>`;
    document.body.append(viewer);
    viewer.addEventListener('click', event => {
      if (event.target.closest('[data-fx-media-close]')) { closeViewer(); return; }
      if (event.target.closest('[data-fx-media-prev]')) { move(-1); return; }
      if (event.target.closest('[data-fx-media-next]')) { move(1); return; }
    });
    const stage = viewer.querySelector('[data-fx-media-stage]');
    stage.addEventListener('pointerdown',event=>{startX=event.clientX;startY=event.clientY;});
    stage.addEventListener('pointerup',event=>{const dx=event.clientX-startX,dy=event.clientY-startY;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1);});
    return viewer;
  }

  function renderViewer() {
    if (!viewer || !active) return;
    const {items,index,mode,title,counts} = active;
    const item = items[index];
    viewer.querySelector('[data-fx-media-title]').textContent = title;
    viewer.querySelector('[data-fx-media-position]').textContent = `${index+1} / ${items.length}`;
    viewer.querySelector('[data-fx-media-prev]').disabled = index===0;
    viewer.querySelector('[data-fx-media-next]').disabled = index===items.length-1;
    viewer.querySelector('[data-fx-media-stage]').innerHTML = item.type==='video'
      ? `<video src="${esc(item.url)}" controls autoplay playsinline preload="metadata"></video>`
      : `<img src="${esc(item.url)}" alt="Photo ${index+1} of ${items.length}">`;
    viewer.querySelector('[data-fx-media-viewer-actions]').innerHTML = actionBar(item,counts.get(item.id)||{});
  }

  function openGallery(key,index=0) {
    const gallery = galleries.get(String(key));
    if (!gallery) return;
    active = {...gallery,index:Math.max(0,Math.min(Number(index)||0,gallery.items.length-1))};
    ensureViewer(); renderViewer(); viewer.classList.add('open'); document.body.classList.add('fx-media-viewer-open');
  }
  function openById(mediaId) {
    for (const [key,gallery] of galleries) {
      const index=gallery.items.findIndex(item=>item.id===String(mediaId));
      if(index>=0){openGallery(key,index);return true;}
    }
    return false;
  }
  function closeViewer(){if(!viewer)return;viewer.classList.remove('open');document.body.classList.remove('fx-media-viewer-open');viewer.querySelector('[data-fx-media-stage]').innerHTML='';active=null;}
  function move(delta){if(!active)return;const next=active.index+delta;if(next<0||next>=active.items.length)return;active.index=next;renderViewer();}

  async function refreshMedia(mediaId,scope) {
    const result=await loadCounts([mediaId],scope);const stats=result.get(mediaId)||{};
    const bars=[...document.querySelectorAll(`[data-fx-media-bar="${CSS.escape(mediaId)}"]`)];
    bars.forEach(bar=>{
      for(const [key,value] of Object.entries({like:stats.likes||0,comments:stats.comments||0,save:stats.saves||0,share:stats.shares||0})){
        const countNode=bar.querySelector(`[data-fx-media-count="${key}"]`);if(countNode)countNode.textContent=fmt(value);
        const btn=countNode?.closest('button');if(btn)btn.setAttribute('aria-label',`${key==='comments'?'Comments':key[0].toUpperCase()+key.slice(1)}, ${fmt(value)}`);
      }
      const like=bar.querySelector('[data-fx-media-action="like"]');if(like){like.classList.toggle('active',!!stats.liked);like.setAttribute('aria-pressed',String(!!stats.liked));}
      const save=bar.querySelector('[data-fx-media-action="save"]');if(save){save.classList.toggle('active',!!stats.saved);save.setAttribute('aria-pressed',String(!!stats.saved));}
    });
    for(const [key,gallery] of galleries){
      const index=gallery.items.findIndex(item=>item.id===mediaId);
      if(index>=0){gallery.counts.set(mediaId,stats);const tile=document.querySelector(`[data-fx-media-open="${CSS.escape(key)}"][data-fx-media-index="${index}"] .fx-media-flow-tile-count`);if(tile)tile.textContent=`♥ ${fmt(stats.likes||0)} · ▢ ${fmt(stats.comments||0)}`;}
    }
    if(active?.items.some(item=>item.id===mediaId)){const item=active.items[active.index];if(item.id===mediaId){active.counts.set(mediaId,stats);renderViewer();}}
    return stats;
  }

  async function handleAction(button) {
    const FX=window.FX;
    if(!FX?.user){location.href='/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search);return;}
    if(!FX?.client)return FX.toast('Media interactions are unavailable right now.');
    const action=button.dataset.fxMediaAction,mediaId=button.dataset.fxMediaActionId,scope=button.dataset.fxMediaScope;
    const room=scope==='room',tables=room?{
      like:'room_message_media_reactions',save:'room_message_media_bookmarks',share:'room_message_media_share_events'
    }:{like:'post_media_reactions',save:'post_media_bookmarks',share:'post_media_share_events'};
    if(!mediaId)return;
    if(action==='comment'){
      if(!window.FrnxupComments)return FX.toast('Comments are unavailable. Refresh and try again.');
      window.FrnxupComments.openModal({type:room?'room_media':'media',contextId:mediaId,title:'Media comments'});return;
    }
    if(!tables[action])return;
    const original=button.innerHTML;const wasActive=button.classList.contains('active');button.disabled=true;
    try{
      if(action==='like'||action==='save'){
        const query=FX.client.from(tables[action]);
        const result=wasActive
          ? await query.delete().eq('media_id',mediaId).eq('user_id',FX.user.id)
          : await query.insert({media_id:mediaId,user_id:FX.user.id,...(action==='like'?{reaction:'like'}:{})});
        if(result.error&&!(result.error.code==='23505'&&!wasActive))throw result.error;
      }else if(action==='share'){
        const item=(active?.items||[]).find(entry=>entry.id===mediaId)||[...galleries.values()].flatMap(g=>g.items).find(entry=>entry.id===mediaId);
        if(!item)throw new Error('This media link is no longer available.');
        const url=shareUrl(item);
        if(navigator.share){
          try{await navigator.share({title:'Frnxup photo/video',text:'View this media on Frnxup',url});}
          catch(error){if(error?.name==='AbortError')return;throw error;}
        }else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);FX.toast('Individual media link copied.');}
        else{const field=document.createElement('textarea');field.value=url;document.body.append(field);field.select();document.execCommand('copy');field.remove();FX.toast('Individual media link copied.');}
        const {error}=await FX.client.from(tables.share).insert({media_id:mediaId,user_id:FX.user.id});if(error)throw error;
      }
      await refreshMedia(mediaId,scope);
      if(action==='like')FX.toast(wasActive?'Like removed.':'Media liked.');
      if(action==='save')FX.toast(wasActive?'Removed from saved media.':'Media saved.');
    }catch(error){FX.toast(error?.message||'This media action could not be completed.');}
    finally{button.disabled=false;if(!button.isConnected)button.innerHTML=original;}
  }

  window.addEventListener('frnxup:comment-added',event=>{
    const detail=event.detail||{};
    if(detail.type==='media')refreshMedia(String(detail.id||''),'post');
    else if(detail.type==='room_media')refreshMedia(String(detail.id||''),'room');
  });

  document.addEventListener('click',event=>{
    const action=event.target.closest('[data-fx-media-action]');if(action){event.preventDefault();event.stopPropagation();handleAction(action);return;}
    const open=event.target.closest('[data-fx-media-open]');if(open){if(event.target.closest('video')&&event.target.closest('video').controls)return;event.preventDefault();openGallery(open.dataset.fxMediaOpen,open.dataset.fxMediaIndex);}
  });
  document.addEventListener('keydown',event=>{
    const commentsOpen=!!document.querySelector('.fx-unified-comments-modal');
    if(event.key==='Escape'&&viewer?.classList.contains('open')&&!commentsOpen)closeViewer();
    const tile=event.target.closest?.('[data-fx-media-open]');if(tile&&(event.key==='Enter'||event.key===' ')){event.preventDefault();openGallery(tile.dataset.fxMediaOpen,tile.dataset.fxMediaIndex);}
    if(viewer?.classList.contains('open')&&!commentsOpen){if(event.key==='ArrowLeft')move(-1);if(event.key==='ArrowRight')move(1);}
  });

  window.FXPostMediaInteractions={render,getMode,openById,closeViewer};
})();
