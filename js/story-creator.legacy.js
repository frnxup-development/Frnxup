/* Frnxup Story Creator - shared personal and Page story workflow. */
(function () {
  'use strict';
  if (window.FXStoryCreator) return;

  var layer = null, state = null, objectUrls = [];
  var fileUrlCache = []; // Reuse one preview URL per selected File to avoid leaking object URLs while editing.
  var backgrounds = [
    {name:'Lavender',value:'#A98BCB'}, {name:'Lilac',value:'linear-gradient(145deg,#EADCF8,#B78DDA)'},
    {name:'Violet glow',value:'linear-gradient(135deg,#5D2A91,#B46BE5)'}, {name:'Rose',value:'linear-gradient(135deg,#F7C9DE,#A95E9E)'},
    {name:'Peach',value:'linear-gradient(135deg,#FFD8C2,#E99D9C)'}, {name:'Sunset',value:'linear-gradient(135deg,#FFB36B,#D86AA7,#6956B8)'},
    {name:'Ocean',value:'linear-gradient(135deg,#A7DCEB,#7185C5)'}, {name:'Mint',value:'linear-gradient(135deg,#C4E8D7,#72B9AA)'},
    {name:'Sky',value:'linear-gradient(135deg,#D7E8FF,#829DD8)'}, {name:'Berry',value:'linear-gradient(135deg,#4F285F,#B65D9D)'},
    {name:'Plum',value:'linear-gradient(135deg,#321B4F,#7950A5)'}, {name:'Golden hour',value:'linear-gradient(135deg,#FFE4A8,#E9A16D)'},
    {name:'Blush',value:'#F3D5E4'}, {name:'Cloud',value:'#F1ECF7'}, {name:'Pearl',value:'#FFFFFF'},
    {name:'Charcoal',value:'#282331'}, {name:'Coral',value:'linear-gradient(135deg,#FFC0B3,#E67A8E)'},
    {name:'Forest',value:'linear-gradient(135deg,#244B46,#86B69A)'}, {name:'Night sky',value:'linear-gradient(135deg,#101C3A,#60468C)'},
    {name:'Aurora',value:'linear-gradient(135deg,#8CC9D5,#A88DD9,#E7A7CC)'}
  ];

  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function toast(message) { if (window.FX && FX.toast) FX.toast(message); else window.alert(message); }
  function revokeUrls() { objectUrls.forEach(function (url) { try { URL.revokeObjectURL(url); } catch (_) {} }); objectUrls = []; fileUrlCache = []; }
  function objectUrl(file) { for (var i = 0; i < fileUrlCache.length; i++) if (fileUrlCache[i].file === file) return fileUrlCache[i].url; var url = URL.createObjectURL(file); objectUrls.push(url); fileUrlCache.push({ file:file, url:url }); return url; }
  function currentPageId() { try { return state && state.pageId || (window.FX && FX.activePageId ? FX.activePageId() : null); } catch (_) { return null; } }
  function makeLayer() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.id = 'fx-story-creator';
    layer.className = 'fx-story-creator-backdrop';
    layer.setAttribute('role','dialog');
    layer.setAttribute('aria-modal','true');
    layer.setAttribute('aria-label','Create a Frnxup story');
    layer.innerHTML = '' +
      '<section class="fx-story-creator-shell">' +
        '<header class="fx-story-creator-header"><button type="button" data-story-close aria-label="Close story creator">×</button><strong>New story</strong><button type="button" class="fx-story-settings-button" data-story-audience aria-label="Story audience settings">⚙</button></header>' +
        '<nav class="fx-story-creator-tools" aria-label="Story creation tools">' +
          '<button type="button" data-story-action="text"><span class="fx-story-tool-symbol">Aa</span><b>Text</b></button>' +
          '<button type="button" data-story-action="music"><span class="fx-story-tool-symbol">♫</span><b>Music</b></button>' +
          '<button type="button" data-story-action="camera"><span class="fx-story-tool-symbol">▣</span><b>Camera</b></button>' +
        '</nav>' +
        '<div class="fx-story-creator-gallerybar"><div><b>Gallery</b><small data-story-gallery-count>Choose photos or a video</small></div><button type="button" data-story-gallery>▧ Select multiple</button></div>' +
        '<div class="fx-story-creator-stage" data-story-stage><div class="fx-story-stage-empty"><span>＋</span><b>Your story starts here</b><small>Select a photo or video, write a story, or open the camera.</small><button type="button" data-story-gallery-empty>Open device gallery</button></div></div>' +
        '<div class="fx-story-selected-strip" data-story-selected-strip hidden></div>' +
        '<div class="fx-story-caption-row"><textarea data-story-caption maxlength="700" rows="2" placeholder="Add a caption…"></textarea><div class="fx-story-music-attached" data-story-music-attached hidden></div></div>' +
        '<footer class="fx-story-creator-footer"><span class="fx-story-audience-summary" data-story-audience-summary>Friends can view</span><button type="button" class="fx-story-share-button" data-story-share disabled>Share now <span>➜</span></button></footer>' +
        '<input type="file" accept="image/*,video/*" multiple data-story-gallery-input hidden>' +
        '<input type="file" accept="image/*" data-story-bg-photo-input hidden>' +
      '</section>' +
      '<section class="fx-story-text-editor" data-story-text-editor hidden>' +
        '<header><button type="button" data-story-text-back aria-label="Back">‹</button><b>Create text story</b><button type="button" data-story-text-done>Done</button></header>' +
        '<div class="fx-story-text-canvas" data-story-text-canvas><textarea data-story-text maxlength="700" placeholder="Share your thoughts…"></textarea></div>' +
        '<div class="fx-story-background-heading"><b>Choose a background</b><button type="button" data-story-bg-photo>Use a photo</button></div>' +
        '<div class="fx-story-background-palette" data-story-background-palette></div>' +
      '</section>' +
      '<section class="fx-story-audience-sheet" data-story-audience-sheet hidden>' +
        '<div class="fx-story-audience-panel"><div class="fx-story-audience-grabber"></div><header><b>Story audience</b><button type="button" data-story-audience-close aria-label="Close audience settings">×</button></header>' +
          '<label class="fx-story-audience-option"><span class="fx-story-audience-icon">◎</span><span><b>Public</b><small>Anyone on Frnxup can view</small></span><input type="radio" name="fx-story-audience" value="public"></label>' +
          '<label class="fx-story-audience-option"><span class="fx-story-audience-icon">♧</span><span><b>Friends</b><small>Only your friends can view</small></span><input type="radio" name="fx-story-audience" value="friends"></label>' +
          '<label class="fx-story-audience-option"><span class="fx-story-audience-icon">▣</span><span><b>Private</b><small>Only you can view</small></span><input type="radio" name="fx-story-audience" value="private"></label>' +
          '<button type="button" class="fx-story-audience-save" data-story-audience-save>Save audience</button>' +
        '</div>' +
      '</section>';
    document.body.appendChild(layer);
    bindLayer();
    renderBackgroundPalette();
    return layer;
  }
  function bindLayer() {
    layer.addEventListener('click', function (event) {
      var action = event.target.closest('[data-story-action]');
      if (event.target === layer || event.target.closest('[data-story-close]')) { close(); return; }
      if (action) { runAction(action.getAttribute('data-story-action')); return; }
      if (event.target.closest('[data-story-gallery], [data-story-gallery-empty]')) { layer.querySelector('[data-story-gallery-input]').click(); return; }
      if (event.target.closest('[data-story-bg-photo]')) { layer.querySelector('[data-story-bg-photo-input]').click(); return; }
      if (event.target.closest('[data-story-audience]')) { openAudience(); return; }
      if (event.target.closest('[data-story-audience-close]')) { layer.querySelector('[data-story-audience-sheet]').hidden = true; return; }
      if (event.target.closest('[data-story-audience-save]')) { saveAudience(); return; }
      if (event.target.closest('[data-story-text-back]')) { showMain(); return; }
      if (event.target.closest('[data-story-text-done]')) { if (layer.querySelector('[data-story-text]').value.trim()) state.text = layer.querySelector('[data-story-text]').value.trim(); showMain(); renderStage(); return; }
      if (event.target.closest('[data-story-share]')) { publish(); return; }
      var swatch = event.target.closest('[data-story-background-index]');
      if (swatch) { selectBackground(Number(swatch.getAttribute('data-story-background-index'))); return; }
      var thumb = event.target.closest('[data-story-file-index]');
      if (thumb) { state.previewIndex = Number(thumb.getAttribute('data-story-file-index')) || 0; renderStage(); return; }
      if (event.target.closest('[data-story-remove-music]')) { state.track = null; renderMusic(); }
      if (event.target.closest('[data-story-remove-files]')) { state.files = []; state.previewIndex = 0; state.textBackgroundUrl = ''; state.photoBackgroundFile = null; revokeUrls(); renderStage(); }
    });
    layer.querySelector('[data-story-gallery-input]').addEventListener('change', function (event) { setFiles(event.target.files, false); event.target.value = ''; });
    layer.querySelector('[data-story-bg-photo-input]').addEventListener('change', function (event) { setFiles(event.target.files, true); event.target.value = ''; });
    layer.querySelector('[data-story-caption]').addEventListener('input', function () { state.text = this.value; updateShareButton(); });
    layer.querySelector('[data-story-text]').addEventListener('input', function () { state.text = this.value; updateTextCanvas(); updateShareButton(); });
    layer.querySelectorAll('input[name="fx-story-audience"]').forEach(function (input) { input.addEventListener('change', function () { if (state) state.audience = this.value; }); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && layer && layer.classList.contains('is-open')) close(); });
  }
  function renderBackgroundPalette() {
    var host = layer.querySelector('[data-story-background-palette]');
    host.innerHTML = backgrounds.map(function (bg, index) { return '<button type="button" class="fx-story-bg-swatch' + (index === 0 ? ' is-active' : '') + '" data-story-background-index="' + index + '" style="background:' + bg.value + '" aria-label="' + esc(bg.name) + '" title="' + esc(bg.name) + '"></button>'; }).join('');
  }
  function open(options) {
    options = options || {};
    if (!window.FX || !FX.user || !FX.client) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    makeLayer();
    revokeUrls();
    var pageId = options.pageId || currentPageId();
    state = { mode: pageId ? 'page' : 'personal', pageId: pageId || null, pageName: options.pageName || '', files: [], previewIndex: 0, text: '', audience: pageId ? 'public' : 'friends', background: backgrounds[0].value, backgroundIndex: 0, track: null, textMode: false, photoBackgroundFile: null, textBackgroundUrl: '', busy: false };
    layer.querySelector('[data-story-caption]').value = '';
    layer.querySelector('[data-story-text]').value = '';
    layer.querySelector('[data-story-music-attached]').hidden = true;
    layer.querySelector('[data-story-audience-sheet]').hidden = true;
    layer.querySelector('[data-story-text-editor]').hidden = true;
    layer.querySelector('.fx-story-creator-shell').hidden = false;
    layer.classList.add('is-open'); document.body.classList.add('fx-story-creator-open');
    renderStage(); updateAudienceSummary();
    // Open the device gallery directly from the user's Add Story tap.
    try { layer.querySelector('[data-story-gallery-input]').click(); } catch (_) {}
  }
  function close() {
    if (window.FXCamera && document.querySelector('.fx-camera-layer.open')) window.FXCamera.close();
    if (window.FXMusicLibrary && document.querySelector('.fx-music-library.is-open')) window.FXMusicLibrary.close();
    if (!layer) return;
    layer.classList.remove('is-open'); document.body.classList.remove('fx-story-creator-open');
    layer.querySelector('[data-story-audience-sheet]').hidden = true;
    layer.querySelector('[data-story-text-editor]').hidden = true;
    layer.querySelector('.fx-story-creator-shell').hidden = false;
    revokeUrls(); state = null;
  }
  function runAction(action) {
    if (!state) return;
    if (action === 'text') { state.textMode = true; layer.querySelector('[data-story-text]').value = state.text || ''; layer.querySelector('.fx-story-creator-shell').hidden = true; layer.querySelector('[data-story-text-editor]').hidden = false; updateTextCanvas(); return; }
    if (action === 'music') {
      if (!window.FXMusicLibrary || typeof FXMusicLibrary.openForStory !== 'function') { toast('Frnxup Music Library is not available. Refresh and try again.'); return; }
      FXMusicLibrary.openForStory(function (track) { state.track = track; renderMusic(); }); return;
    }
    if (action === 'camera') {
      if (!window.FXCamera || typeof FXCamera.open !== 'function') { toast('Camera is not available in this browser. Choose from your gallery instead.'); return; }
      FXCamera.open({ mode:'all', facing:'user', onFile:function (file) { setFiles([file], false); } }); return;
    }
  }
  function selectBackground(index) {
    if (!backgrounds[index]) return;
    state.backgroundIndex = index; state.background = backgrounds[index].value;
    if (state.photoBackgroundFile) { state.files = state.files.filter(function (file) { return file !== state.photoBackgroundFile; }); state.previewIndex = 0; state.photoBackgroundFile = null; revokeUrls(); }
    state.textBackgroundUrl = ''; 
    layer.querySelectorAll('[data-story-background-index]').forEach(function (button) { button.classList.toggle('is-active', Number(button.getAttribute('data-story-background-index')) === index); });
    updateTextCanvas();
  }
  function updateTextCanvas() {
    if (!state) return;
    var canvas = layer.querySelector('[data-story-text-canvas]');
    if (state.textBackgroundUrl) { canvas.style.backgroundImage = 'linear-gradient(180deg,rgba(20,10,30,.10),rgba(20,10,30,.25)),url("' + state.textBackgroundUrl.replace(/"/g,'%22') + '")'; canvas.style.backgroundSize = 'cover'; }
    else { canvas.style.backgroundImage = state.background; canvas.style.backgroundColor = state.background; }
    var textarea = layer.querySelector('[data-story-text]');
    textarea.style.color = (state.textBackgroundUrl || state.backgroundIndex === 15 || state.backgroundIndex === 18 || state.backgroundIndex === 19 || state.backgroundIndex === 10 || state.backgroundIndex === 9) ? '#fff' : '#291B35';
  }
  function setFiles(fileList, asBackground) {
    if (!state) return;
    var files = Array.prototype.slice.call(fileList || []).filter(function (file) { return file && (file.type.indexOf('image/') === 0 || file.type.indexOf('video/') === 0); });
    if (!files.length) return;
    if (asBackground) {
      files = files.slice(0,1);
      if (files[0].type.indexOf('image/') !== 0) { toast('Choose a photo for the text background.'); return; }
      revokeUrls(); state.files = files; state.previewIndex = 0; state.photoBackgroundFile = files[0]; state.textBackgroundUrl = objectUrl(files[0]);
      state.textMode = true; layer.querySelector('[data-story-text]').value = state.text || '';
      layer.querySelector('.fx-story-creator-shell').hidden = true; layer.querySelector('[data-story-text-editor]').hidden = false;
      updateTextCanvas(); renderStage(); return;
    }
    var videos = files.filter(function (file) { return file.type.indexOf('video/') === 0; });
    if (videos.length && (videos.length > 1 || files.length > 1)) { toast('Choose up to 20 photos, or one video at a time.'); return; }
    if (files.length > 20) { toast('You can add up to 20 photos to one story.'); files = files.slice(0,20); }
    revokeUrls(); state.files = files; state.previewIndex = 0; state.textBackgroundUrl = ''; state.photoBackgroundFile = null;
    if (state.textMode) { layer.querySelector('.fx-story-creator-shell').hidden = true; layer.querySelector('[data-story-text-editor]').hidden = false; updateTextCanvas(); }
    else { layer.querySelector('.fx-story-creator-shell').hidden = false; layer.querySelector('[data-story-text-editor]').hidden = true; }
    renderStage();
  }
  function renderStage() {
    if (!state || !layer) return;
    var stage = layer.querySelector('[data-story-stage]'), strip = layer.querySelector('[data-story-selected-strip]'), count = layer.querySelector('[data-story-gallery-count]');
    if (!state.files.length) {
      if (state.text) {
        var previewBg = state.textBackgroundUrl ? 'background-image:linear-gradient(180deg,rgba(20,10,30,.08),rgba(20,10,30,.18)),url(\"' + state.textBackgroundUrl + '\")' : 'background:' + state.background;
        stage.innerHTML = '<div class="fx-story-text-main-preview" style="' + previewBg + '\"><b>' + esc(state.text) + '</b></div>';
      } else {
        stage.innerHTML = '<div class="fx-story-stage-empty"><span>＋</span><b>Your story starts here</b><small>Select a photo or video, write a story, or open the camera.</small><button type="button" data-story-gallery-empty>Open device gallery</button></div>';
      }
      strip.hidden = true; strip.innerHTML = ''; count.textContent = state.text ? 'Text story' : 'Choose photos or a video';
    } else {
      var file = state.files[state.previewIndex] || state.files[0], url = objectUrl(file), media = file.type.indexOf('video/') === 0 ? '<video src="' + url + '" controls playsinline muted></video>' : '<img src="' + url + '" alt="Story preview">';
      stage.innerHTML = '<div class="fx-story-media-stage">' + media + (state.text ? '<div class="fx-story-media-caption">' + esc(state.text) + '</div>' : '') + '</div>';
      strip.hidden = state.files.length < 2; strip.innerHTML = state.files.map(function (item, index) { var thumb = objectUrl(item); return '<button type="button" class="fx-story-file-thumb' + (index === state.previewIndex ? ' is-active' : '') + '" data-story-file-index="' + index + '">' + (item.type.indexOf('video/') === 0 ? '<span>▶</span>' : '<img src="' + thumb + '" alt="">') + '</button>'; }).join('') + '<button type="button" class="fx-story-remove-files" data-story-remove-files aria-label="Remove selected media">×</button>';
      count.textContent = state.files.length === 1 ? '1 item selected' : state.files.length + ' items selected';
    }
    layer.querySelector('[data-story-caption]').value = state.text || '';
    updateShareButton(); renderMusic();
  }
  function renderMusic() {
    var host = layer && layer.querySelector('[data-story-music-attached]'); if (!host || !state) return;
    if (!state.track) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false; host.innerHTML = '<span>♫</span><b>' + esc(state.track.title) + '</b><small>' + esc(state.track.artist || 'Frnxup Music Library') + '</small><button type="button" data-story-remove-music aria-label="Remove music">×</button>';
  }
  function updateShareButton() {
    if (!layer || !state) return;
    var button = layer.querySelector('[data-story-share]');
    var ready = !!(state.files.length || (state.text || '').trim());
    button.disabled = !ready || state.busy;
    button.textContent = state.busy ? 'Publishing…' : 'Share now ➜';
  }
  function audienceName() { return state.audience === 'public' ? 'Public' : state.audience === 'private' ? 'Only you' : 'Friends'; }
  function updateAudienceSummary() { layer.querySelector('[data-story-audience-summary]').textContent = audienceName() + ' can view'; }
  function openAudience() {
    if (!state) return;
    layer.querySelectorAll('input[name="fx-story-audience"]').forEach(function (input) { input.checked = input.value === state.audience; });
    layer.querySelector('[data-story-audience-sheet]').hidden = false;
  }
  function saveAudience() { var chosen = layer.querySelector('input[name="fx-story-audience"]:checked'); if (chosen) state.audience = chosen.value; layer.querySelector('[data-story-audience-sheet]').hidden = true; updateAudienceSummary(); }
  function publish() {
    if (!state || state.busy || !window.FX || !FX.user || !FX.client) return;
    var text = (state.text || layer.querySelector('[data-story-caption]').value || '').trim();
    if (!text && !state.files.length) { toast('Add a photo, video or text before sharing.'); return; }
    if (state.mode === 'page' && !state.pageId) { toast('Choose your Frnxup Page before publishing a Page story.'); return; }
    var publishMode = state.mode, publishPageId = state.pageId, publishAudience = state.audience, publishBackground = state.background, publishPhotoBackground = !!state.photoBackgroundFile, publishTrackId = state.track ? state.track.id : null;
    var files = state.files.slice();
    state.busy = true; updateShareButton();
    var publishPage = publishMode === 'page' ? FX.client.from('frnxup_pages').select('id,owner_user_id,name').eq('id',publishPageId).eq('owner_user_id',FX.user.id).eq('status','active').maybeSingle().then(function (result) { if (result.error) throw result.error; if (!result.data) throw new Error('You no longer have permission to publish to this Page.'); return result.data; }) : Promise.resolve(null);
    publishPage.then(function (page) {
      if (!files.length) files = [null];
      var uploaded = [];
      return files.reduce(function (chain, file, index) {
        return chain.then(function () {
          if (!file) { uploaded.push(null); return; }
          var folder = publishMode === 'page' ? 'pages-stories' : 'statuses';
          return FX.upload(file, folder).then(function (path) { uploaded.push({ path:path, type:file.type.indexOf('video/') === 0 ? 'video' : 'image' }); });
        });
      }, Promise.resolve()).then(function () {
        var expires = new Date(Date.now() + 24*60*60*1000).toISOString();
        var rows = uploaded.map(function (item, index) {
          if (publishMode === 'page') return { page_id:page.id, owner_user_id:FX.user.id, media_path:item ? item.path : null, media_type:item ? item.type : null, caption:index === 0 ? text : '', visibility:publishAudience, background_color:publishBackground, background_photo:publishPhotoBackground && index === 0, music_track_id:index === 0 ? publishTrackId : null, expires_at:expires };
          return { user_id:FX.user.id, text:index === 0 ? text : '', media_path:item ? item.path : null, media_type:item ? item.type : null, visibility:publishAudience, background_color:publishBackground, background_photo:publishPhotoBackground && index === 0, music_track_id:index === 0 ? publishTrackId : null, expires_at:expires };
        });
        var table = publishMode === 'page' ? 'frnxup_page_stories' : 'statuses';
        return FX.client.from(table).insert(rows).then(function (result) { if (result.error) throw result.error; return {page:page,count:rows.length}; });
      });
    }).then(function (result) {
      if (publishMode === 'page') {
        if (FX.trackActivity) FX.trackActivity('story_published','frnxup_page',publishPageId,{count:result.count,visibility:publishAudience});
        toast(result.count > 1 ? result.count + ' Page stories shared for 24 hours.' : 'Your Page story is live for 24 hours.');
      } else toast(result.count > 1 ? result.count + ' stories shared for 24 hours.' : 'Your story is live for 24 hours.');
      close();
      location.reload();
    }).catch(function (error) {
      if (state) { state.busy = false; updateShareButton(); } toast(error && error.message ? error.message : 'Your story could not be published. Please try again.');
    });
  }
  function showMain() { if (!layer) return; layer.querySelector('.fx-story-creator-shell').hidden = false; layer.querySelector('[data-story-text-editor]').hidden = true; if (state) { state.text = layer.querySelector('[data-story-text]').value.trim(); state.textMode = false; renderStage(); } }
  window.FXStoryCreator = { open:open, openPersonal:function () { open({}); }, openPage:function (page) { page = page || {}; open({pageId:page.id,pageName:page.name}); }, close:close };
})();
