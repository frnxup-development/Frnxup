(function () {
  'use strict';
  if (window.FXMusicLibrary) return;
  var cachedTracks = null, cachedAt = 0, activeEditor = null, selectedTrack = null, activeStoryCallback = null;
  var overlay = null, previewAudio = null, playingPreviewId = null, postAudio = null, playingPostId = null, playingPostNode = null, mutedPostVideos = [];
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function signedUrl(path, seconds) { if (!path || !window.FX || !FX.client) return Promise.resolve(''); return FX.client.storage.from('frnxup-music').createSignedUrl(path, seconds || 900).then(function (result) { if (result.error) throw result.error; return result.data && result.data.signedUrl || ''; }); }
  function toast(message) { if (window.FX && FX.toast) FX.toast(message); else window.alert(message); }
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div'); overlay.className = 'fx-music-library-backdrop'; overlay.id = 'fx-music-library'; overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true'); overlay.setAttribute('aria-label','Frnxup Music Library');
    overlay.innerHTML = '<section class="fx-music-library"><header class="fx-music-library-head"><button type="button" class="fx-music-back" data-music-close aria-label="Back">‹</button><div><b>Music</b><small>FRNXUP MUSIC LIBRARY</small></div><button type="button" class="fx-music-close" data-music-close aria-label="Close">×</button></header><div class="fx-music-search-row"><label class="fx-music-search"><span>⌕</span><input type="search" maxlength="100" placeholder="Search music" data-music-search><button type="button" data-music-clear aria-label="Clear search">×</button></label><button type="button" class="fx-music-search-submit" data-music-search-submit aria-label="Search">⌕</button></div><div class="fx-music-category-strip" data-music-categories aria-label="Music categories"></div><div class="fx-music-list-heading"><b data-music-list-heading>For you</b><span data-music-result-count></span></div><div class="fx-music-track-list" data-music-track-list><div class="fx-music-empty">Loading licensed music…</div></div><footer class="fx-music-library-footer"><div class="fx-music-selected-label" data-music-selected-label>Select a track to attach it to your post</div><button type="button" class="fx-music-add-button" data-music-add disabled>Add to post</button></footer></section>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay || event.target.closest('[data-music-close]')) { close(); return; }
      var play = event.target.closest('[data-music-preview]'); if (play) { event.preventDefault(); preview(play.getAttribute('data-music-preview')); return; }
      var row = event.target.closest('[data-music-track]'); if (row && !event.target.closest('[data-music-preview]')) { choose(row.getAttribute('data-music-track')); return; }
      if (event.target.closest('[data-music-add]')) { attach(); return; }
      if (event.target.closest('[data-music-retry]')) { loadCatalogue(true).then(function(){renderCategories();renderTracks('');}).catch(function(error){toast(error.message||'Music could not be loaded.');}); return; }
      var cat = event.target.closest('[data-music-category]'); if (cat) { overlay.querySelectorAll('[data-music-category]').forEach(function (button) { button.classList.toggle('is-active', button === cat); }); renderTracks(cat.getAttribute('data-music-category')); }
      if (event.target.closest('[data-music-clear]')) { var search = overlay.querySelector('[data-music-search]'); search.value=''; renderTracks(currentCategory()); }
      if (event.target.closest('[data-music-search-submit]')) renderTracks(currentCategory());
    });
    overlay.querySelector('[data-music-search]').addEventListener('input', function () { renderTracks(currentCategory()); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && overlay && overlay.classList.contains('is-open')) close(); });
    return overlay;
  }
  function currentCategory() { var current = overlay && overlay.querySelector('[data-music-category].is-active'); return current ? current.getAttribute('data-music-category') : ''; }
  function loadCatalogue(force) {
    if (!force && cachedTracks && Date.now() - cachedAt < 60000) return Promise.resolve(cachedTracks);
    if (!window.FX || !FX.client) return Promise.reject(new Error('Connect to Frnxup before browsing music.'));
    return Promise.all([
      FX.client.from('music_categories').select('id,name,slug,sort_order').eq('is_active', true).order('sort_order', {ascending:true}),
      FX.client.from('music_tracks').select('id,title,artist,category_id,cover_path,audio_path,duration_seconds,is_featured,created_at').eq('is_active', true).eq('license_status','approved').order('is_featured',{ascending:false}).order('created_at',{ascending:false}).limit(250)
    ]).then(function (results) {
      if (results[0].error) throw results[0].error;
      if (results[1].error) throw results[1].error;
      var tracks = results[1].data || [];
      var coverPaths = tracks.filter(function (track) { return !!track.cover_path; }).map(function (track) { return track.cover_path; });
      return (coverPaths.length ? FX.client.storage.from('frnxup-music').createSignedUrls(coverPaths, 3600) : Promise.resolve({data:[]})).then(function (signed) {
        if (signed.error) throw signed.error;
        var coverMap = {};
        (signed.data || []).forEach(function (item) { coverMap[item.path] = item.signedUrl; });
        tracks.forEach(function (track) { track.cover_url = track.cover_path ? (coverMap[track.cover_path] || '') : ''; });
        cachedTracks = {categories:results[0].data || [], tracks:tracks}; cachedAt = Date.now(); return cachedTracks;
      });
    });
  }
  function renderCategories() {
    var host = overlay.querySelector('[data-music-categories]');
    host.innerHTML = '<button type="button" class="fx-music-category is-active" data-music-category="">For you</button>' + (cachedTracks.categories || []).map(function (cat) { return '<button type="button" class="fx-music-category" data-music-category="' + esc(cat.id) + '">' + esc(cat.name) + '</button>'; }).join('');
  }
  function renderTracks(categoryId) {
    var host = overlay.querySelector('[data-music-track-list]'), search = (overlay.querySelector('[data-music-search]').value || '').toLowerCase().trim();
    var tracks = (cachedTracks && cachedTracks.tracks || []).filter(function (track) { return (!categoryId || track.category_id === categoryId) && (!search || (track.title + ' ' + track.artist).toLowerCase().indexOf(search) !== -1); });
    overlay.querySelector('[data-music-list-heading]').textContent = search ? 'Search results' : (categoryId ? ((cachedTracks.categories.filter(function (c) { return c.id === categoryId; })[0] || {}).name || 'Music') : 'For you');
    overlay.querySelector('[data-music-result-count]').textContent = tracks.length ? tracks.length + ' tracks' : '';
    if (!tracks.length) { host.innerHTML = '<div class="fx-music-empty"><span>♫</span><b>' + (search ? 'No matching music found' : 'Your music library is being prepared') + '</b><p>' + (search ? 'Try another song title or artist.' : 'Licensed tracks added by Frnxup administrators will appear here.') + '</p></div>'; return; }
    host.innerHTML = tracks.map(function (track) {
      var cover = track.cover_url || ''; var active = selectedTrack && selectedTrack.id === track.id;
      return '<button type="button" class="fx-music-track' + (active ? ' is-selected' : '') + '" data-music-track="' + esc(track.id) + '"><span class="fx-music-cover">' + (cover ? '<img src="' + esc(cover) + '" alt="">' : '<span>♫</span>') + '</span><span class="fx-music-track-copy"><b>' + esc(track.title) + '</b><small>' + esc(track.artist) + '</small></span><span class="fx-music-track-duration">' + formatDuration(track.duration_seconds) + '</span><span class="fx-music-preview-button" data-music-preview="' + esc(track.id) + '" role="button" aria-label="Preview ' + esc(track.title) + '">' + (playingPreviewId === track.id ? 'Ⅱ' : '▶') + '</span></button>';
    }).join('');
  }
  function formatDuration(value) { var n = Math.max(0, Number(value || 0)); return Math.floor(n / 60) + ':' + ('0' + Math.floor(n % 60)).slice(-2); }
  function preview(id) {
    var track = (cachedTracks.tracks || []).filter(function (item) { return item.id === id; })[0]; if (!track) return;
    if (previewAudio && playingPreviewId === id && !previewAudio.paused) { previewAudio.pause(); playingPreviewId = null; renderTracks(currentCategory()); return; }
    if (previewAudio) { previewAudio.pause(); previewAudio.currentTime = 0; }
    playingPreviewId = id;
    signedUrl(track.audio_path,900).then(function(url){if(!url)throw new Error('This track preview is unavailable.');previewAudio=new Audio(url);previewAudio.preload='metadata';previewAudio.addEventListener('ended',function(){playingPreviewId=null;renderTracks(currentCategory());});previewAudio.addEventListener('error',function(){playingPreviewId=null;toast('This music preview could not be played.');renderTracks(currentCategory());});return previewAudio.play();}).then(function(){renderTracks(currentCategory());}).catch(function(){playingPreviewId=null;toast('Your browser could not start the preview. Tap play again.');renderTracks(currentCategory());});
  }
  function choose(id) {
    selectedTrack = (cachedTracks.tracks || []).filter(function (item) { return item.id === id; })[0] || null;
    overlay.querySelectorAll('[data-music-track]').forEach(function (row) { row.classList.toggle('is-selected', row.getAttribute('data-music-track') === id); });
    overlay.querySelector('[data-music-selected-label]').textContent = selectedTrack ? 'Selected: ' + selectedTrack.title + ' · ' + selectedTrack.artist : 'Select a track to attach it to your post';
    overlay.querySelector('[data-music-add]').disabled = !selectedTrack;
  }
  function ensureMeta(editor) {
    var field = editor.querySelector('[data-fx-meta-music-track-id]');
    if (!field) { field = document.createElement('input'); field.type='hidden'; field.setAttribute('data-fx-meta-music-track-id',''); editor.appendChild(field); }
    return field;
  }
  function renderSelection(editor, track) {
    var host = editor.querySelector('[data-fx-music-selection]'); if (!host) { host = document.createElement('div'); host.className='fx-composer-music-selection'; host.setAttribute('data-fx-music-selection',''); var details=editor.querySelector('[data-fx-composer-details]'); if(details)details.parentNode.insertBefore(host,details.nextSibling); else editor.appendChild(host); }
    if (!track) { host.innerHTML=''; host.hidden=true; return; }
    var cover=track.cover_url || ''; host.hidden=false; host.innerHTML='<div class="fx-composer-music-selected">' + (cover?'<img src="'+esc(cover)+'" alt="">':'<span class="fx-composer-music-note">♫</span>') + '<span><b>' + esc(track.title) + '</b><small>' + esc(track.artist) + '</small></span><button type="button" data-fx-remove-music aria-label="Remove attached music">×</button></div>';
    var remove=host.querySelector('[data-fx-remove-music]'); remove.addEventListener('click', function () { ensureMeta(editor).value=''; renderSelection(editor,null); selectedTrack=null; });
  }
  function attach() {
    if (!selectedTrack) return;
    if (activeStoryCallback) { var callback=activeStoryCallback, track={id:selectedTrack.id,title:selectedTrack.title,artist:selectedTrack.artist,cover_url:selectedTrack.cover_url}; activeStoryCallback=null; callback(track); }
    else { if (!activeEditor) return; ensureMeta(activeEditor).value=selectedTrack.id; renderSelection(activeEditor,selectedTrack); toast('Music attached to your post.'); }
    if (previewAudio) { previewAudio.pause(); previewAudio=null; playingPreviewId=null; }
    overlay.classList.remove('is-open'); document.body.classList.remove('fx-music-library-open'); activeEditor=null; selectedTrack=null;
  }
  function openLibrary(editor, storyCallback) {
    if (!editor && !storyCallback) return;
    if (!window.FX || !FX.client) { toast('Sign in to browse the Frnxup Music Library.'); return; }
    activeEditor=editor||null; activeStoryCallback=storyCallback||null; selectedTrack=null;
    var existingTrackId=editor ? ensureMeta(editor).value : '';
    var o=ensureOverlay(); o.classList.add('is-open'); document.body.classList.add('fx-music-library-open');
    o.querySelector('[data-music-add]').textContent=storyCallback ? 'Add to story' : 'Add to post';
    o.querySelector('[data-music-search]').value=''; o.querySelector('[data-music-selected-label]').textContent=storyCallback?'Select a track to attach it to your story':'Select a track to attach it to your post'; o.querySelector('[data-music-add]').disabled=true;
    o.querySelector('[data-music-track-list]').innerHTML='<div class="fx-music-empty">Loading licensed music…</div>';
    loadCatalogue(false).then(function () { renderCategories(); renderTracks(''); if(existingTrackId){ var current=(cachedTracks.tracks||[]).filter(function(t){return t.id===existingTrackId;})[0]; if(current)choose(existingTrackId); else o.querySelector('[data-music-selected-label]').textContent='A previously attached track is no longer active. Choose another track or close to keep the current attachment.'; } }).catch(function (error) { o.querySelector('[data-music-track-list]').innerHTML='<div class="fx-music-empty"><b>Music could not be loaded</b><p>' + esc(error.message || 'Please try again.') + '</p><button type="button" data-music-retry>Try again</button></div>'; });
  }
  function open(editor) { openLibrary(editor,null); }
  function openForStory(callback) { openLibrary(null,callback); }
  function close() { if (previewAudio) { previewAudio.pause(); previewAudio=null; playingPreviewId=null; } if (overlay) overlay.classList.remove('is-open'); document.body.classList.remove('fx-music-library-open'); activeStoryCallback=null; activeEditor=null; selectedTrack=null; }
  function markup(track) {
    if (!track || !track.id) return '';
    var cover=track.cover_url || '';
    return '<div class="fx-post-music" data-fx-post-music="' + esc(track.id) + '"><button type="button" class="fx-post-music-speaker" data-fx-track-play="' + esc(track.id) + '" aria-label="Play attached music" aria-pressed="false">🔊</button>' + (cover?'<img class="fx-post-music-cover" src="'+esc(cover)+'" alt="">':'<span class="fx-post-music-cover fx-post-music-cover-empty">♫</span>') + '<span class="fx-post-music-copy"><b>' + esc(track.title) + '</b><small>' + esc(track.artist) + '</small></span><span class="fx-post-music-hint">Tap to play</span></div>';
  }
  function restorePostVideoAudio() { mutedPostVideos.forEach(function(item){ if(item.video && item.video.isConnected) item.video.muted=item.wasMuted; }); mutedPostVideos=[]; }
  function mutePostVideoAudio(node) { restorePostVideoAudio(); if(!node)return; Array.prototype.forEach.call(node.querySelectorAll('video'),function(video){mutedPostVideos.push({video:video,wasMuted:video.muted});video.muted=true;}); }
  function playTrack(id, button) {
    if (!window.FX || !FX.client) return;
    FX.client.from('music_tracks').select('id,title,artist,cover_path,audio_path,is_active,license_status,license_expires_at').eq('id',id).maybeSingle().then(function (result) {
      if (result.error || !result.data || !result.data.is_active || result.data.license_status !== 'approved') throw result.error || new Error('This music is no longer available.');
      var track=result.data;
      if (postAudio && playingPostId===id && !postAudio.paused) { postAudio.pause(); return; }
      if(postAudio){postAudio.pause();postAudio.currentTime=0;}
      return signedUrl(track.audio_path,900).then(function(audioUrl){
        if(!audioUrl)throw new Error('This soundtrack is not currently available.');
        playingPostNode=button.closest('[data-post],[data-page-post],[data-room-post]'); mutePostVideoAudio(playingPostNode);
        postAudio=new Audio(audioUrl); postAudio.preload='none'; playingPostId=id;
        postAudio.addEventListener('ended',function(){playingPostId=null;restorePostVideoAudio();syncPlaybackButtons();});
        postAudio.addEventListener('pause',function(){restorePostVideoAudio();syncPlaybackButtons();});
        postAudio.addEventListener('play',function(){syncPlaybackButtons();});
        return postAudio.play().then(function(){syncPlaybackButtons();if(FX.user&&FX.client)FX.client.from('music_play_events').insert({track_id:id,user_id:FX.user.id}).then(function(r){if(r.error&&window.console)console.warn('Music play analytics unavailable:',r.error.message);});}).catch(function(){playingPostId=null;restorePostVideoAudio();syncPlaybackButtons();toast('Tap the speaker again to start playback.');});
      });
    }).catch(function(error){toast(error.message||'Music could not be played.');});
  }
  function syncPlaybackButtons() {
    var buttons=document.querySelectorAll('[data-fx-track-play]');
    Array.prototype.forEach.call(buttons,function(button){var active=postAudio&&!postAudio.paused&&button.getAttribute('data-fx-track-play')===playingPostId;button.setAttribute('aria-pressed',active?'true':'false');button.textContent=active?'Ⅱ':'🔊';button.setAttribute('aria-label',active?'Pause attached music':'Play attached music');var wrap=button.closest('.fx-post-music');if(wrap)wrap.classList.toggle('is-playing',!!active);});
  }
  document.addEventListener('click',function(event){var button=event.target.closest('[data-fx-track-play]');if(button){event.preventDefault();playTrack(button.getAttribute('data-fx-track-play'),button);}});
  function enrich(kind, nodes) {
    var ids=nodes.filter(function(node){return !node.dataset.fxMusicChecked;}).map(function(node){node.dataset.fxMusicChecked='1';return node.getAttribute(kind==='room'?'data-room-post':'data-post')||node.getAttribute('data-page-post');}).filter(Boolean);
    if(!ids.length||!FX.client)return;
    var table=kind==='room'?'room_message_music':'post_music',key=kind==='room'?'room_message_id':'post_id';
    FX.client.from(table).select(key+',track_id').in(key,ids).then(function(result){
      if(result.error||!result.data||!result.data.length)return;
      var rows=result.data,trackIds=rows.map(function(row){return row.track_id;});
      return FX.client.from('music_tracks').select('id,title,artist,cover_path,audio_path,is_active,license_status,license_expires_at').in('id',trackIds).then(function(trackResult){
        if(trackResult.error)return;
        var valid=(trackResult.data||[]).filter(function(t){return t.is_active&&t.license_status==='approved'&&(!t.license_expires_at||new Date(t.license_expires_at).getTime()>Date.now());});
        var covers=valid.filter(function(t){return !!t.cover_path;});
        return (covers.length?FX.client.storage.from('frnxup-music').createSignedUrls(covers.map(function(t){return t.cover_path;}),900):Promise.resolve({data:[]})).then(function(signed){
          if(signed.error)return;var coverMap={};(signed.data||[]).forEach(function(item){coverMap[item.path]=item.signedUrl;});
          var map={};valid.forEach(function(t){t.cover_url=coverMap[t.cover_path]||'';map[t.id]=t;});
          rows.forEach(function(row){var parent=nodes.filter(function(node){return (node.getAttribute(kind==='room'?'data-room-post':'data-post')||node.getAttribute('data-page-post'))===row[key];})[0];var track=map[row.track_id];if(!parent||!track||parent.querySelector('[data-fx-post-music]'))return;
            var anchor=parent.querySelector('.fx-post-media-interactions,.fx-page-post-media,.fx-feed-video-card,.fx-room-message-media,.fx-media-collage,.fx-photo-carousel,.fx-post-gallery,.fx-post-media');
            if(!anchor)anchor=parent.querySelector('.post-text,.fx-page-post-text,.fx-room-message-body');
            if(!anchor)anchor=parent.firstElementChild;
            if(anchor)anchor.insertAdjacentHTML('afterend',markup(track));
          });
        });
      });
    }).catch(function(){});
  }
  function scan(root) {
    root=root||document;
    var posts=Array.prototype.slice.call(root.querySelectorAll('[data-post],[data-page-post]'));
    if(root.matches&&root.matches('[data-post],[data-page-post]'))posts.unshift(root);
    var rooms=Array.prototype.slice.call(root.querySelectorAll('[data-room-post]'));
    if(root.matches&&root.matches('[data-room-post]'))rooms.unshift(root);
    enrich('post',posts); enrich('room',rooms);
  }
  function startObserver(){scan(document);if(window.MutationObserver){var observer=new MutationObserver(function(records){records.forEach(function(record){Array.prototype.forEach.call(record.addedNodes,function(node){if(node.nodeType===1)scan(node);});});});observer.observe(document.body,{childList:true,subtree:true});}}
  window.FXMusicLibrary={open:open,openForStory:openForStory,close:close,selectedId:function(editor){var f=editor&&editor.querySelector('[data-fx-meta-music-track-id]');return f&&f.value||'';},clear:function(editor){if(editor){var f=editor.querySelector('[data-fx-meta-music-track-id]');if(f)f.value='';renderSelection(editor,null);}}};
  window.FXMusicPlayback={markup:markup,scan:scan,stop:function(){if(postAudio){postAudio.pause();postAudio=null;playingPostId=null;restorePostVideoAudio();syncPlaybackButtons();}}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startObserver);else startObserver();
})();
