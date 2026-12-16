/* Frnxup Story Creator - shared personal and Page story workflow. */
(function () {
  'use strict';
  if (window.FXStoryCreator) return;

  var layer = null, state = null, objectUrls = [];
  var stickerOptions = ['💜','✨','🌸','🌼','🌻','🎉','🎈','❤️','🥰','😍','🔥','⭐','🌈','☀️','🌙','🦋','🌺','👏','🙏','🎵','📍','💫','🎊','🤩','💖','🌷','🍀','👑','💎','Frnxup'];
  var photoEffects = [
    {name:'Original',filter:'none'}, {name:'Bright',filter:'brightness(1.16) saturate(1.08)'}, {name:'Soft',filter:'brightness(1.06) contrast(.92) saturate(.9)'},
    {name:'Warm',filter:'sepia(.18) saturate(1.2) hue-rotate(-8deg)'}, {name:'Cool',filter:'saturate(.92) hue-rotate(12deg)'}, {name:'Vintage',filter:'sepia(.35) contrast(.92) saturate(.78)'},
    {name:'Mono',filter:'grayscale(1)'}, {name:'Noir',filter:'grayscale(1) contrast(1.3) brightness(.92)'}, {name:'Fade',filter:'contrast(.82) brightness(1.12) saturate(.8)'},
    {name:'Vivid',filter:'saturate(1.55) contrast(1.08)'}, {name:'Golden',filter:'sepia(.25) saturate(1.35) hue-rotate(-12deg)'}, {name:'Rose',filter:'sepia(.12) saturate(1.2) hue-rotate(310deg)'},
    {name:'Lavender',filter:'hue-rotate(15deg) saturate(1.12) brightness(1.05)'}, {name:'Dream',filter:'blur(.25px) brightness(1.12) saturate(1.18)'}, {name:'Matte',filter:'contrast(.85) brightness(1.08) saturate(.9)'},
    {name:'Punch',filter:'contrast(1.28) saturate(1.22)'}, {name:'Pastel',filter:'brightness(1.12) saturate(.82) contrast(.9)'}, {name:'Teal',filter:'hue-rotate(155deg) saturate(.78)'},
    {name:'Amber',filter:'sepia(.28) hue-rotate(-15deg) saturate(1.15)'}, {name:'Icy',filter:'hue-rotate(180deg) saturate(.65) brightness(1.08)'}, {name:'Cocoa',filter:'sepia(.48) saturate(.78) contrast(1.05)'},
    {name:'Pop',filter:'saturate(1.8) contrast(1.12)'}, {name:'Shadow',filter:'brightness(.82) contrast(1.18)'}, {name:'Glow',filter:'brightness(1.2) saturate(1.12)'},
    {name:'Crimson',filter:'hue-rotate(330deg) saturate(1.18)'}, {name:'Emerald',filter:'hue-rotate(75deg) saturate(.92)'}, {name:'Blue hour',filter:'hue-rotate(190deg) saturate(.85) brightness(.96)'},
    {name:'Sepia',filter:'sepia(.8)'}, {name:'High contrast',filter:'contrast(1.5) saturate(.92)'}, {name:'Soft glow',filter:'brightness(1.08) contrast(.88) saturate(1.08)'}
  ];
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
          '<button type="button" data-story-action="mention"><span class="fx-story-tool-symbol">@</span><b>Tag people</b></button>' +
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
      '<section class="fx-story-sticker-sheet" data-story-sticker-sheet hidden><div class="fx-story-tool-sheet"><header><b>Frnxup Stickers</b><button type="button" data-story-sheet-close="sticker" aria-label="Close stickers">×</button></header><p>Choose a sticker to add to your story.</p><div class="fx-story-sticker-grid">' + stickerOptions.map(function (item, index) { return '<button type="button" data-story-sticker-index="' + index + '">' + esc(item) + '</button>'; }).join('') + '</div></div></section>' +
      '<section class="fx-story-effects-sheet" data-story-effects-sheet hidden><div class="fx-story-tool-sheet"><header><b>Photo effects</b><button type="button" data-story-sheet-close="effects" aria-label="Close effects">×</button></header><p>30 looks to style the selected photo.</p><div class="fx-story-effects-grid">' + photoEffects.map(function (item, index) { return '<button type="button" data-story-effect-index="' + index + '" class="' + (index === 0 ? 'is-active' : '') + '"><span style="filter:' + item.filter + '">Frnxup</span><b>' + esc(item.name) + '</b></button>'; }).join('') + '</div></div></section>' +
      '<section class="fx-story-mention-sheet" data-story-mention-sheet hidden><div class="fx-story-tool-sheet"><header><b>Tag people</b><button type="button" data-story-sheet-close="mention" aria-label="Close people">×</button></header><label class="fx-story-mention-search"><span>@</span><input type="search" maxlength=40 placeholder="Search by username" data-story-mention-search></label><div class="fx-story-mention-results" data-story-mention-results><small>Search for a Frnxup username to mention.</small></div></div></section>' +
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
      var editAction = event.target.closest('[data-story-edit-action]');
      if (editAction) { runEditAction(editAction.getAttribute('data-story-edit-action')); return; }
      var sheetClose = event.target.closest('[data-story-sheet-close]');
      if (sheetClose) { closeToolSheet(sheetClose.getAttribute('data-story-sheet-close')); return; }
      var sticker = event.target.closest('[data-story-sticker-index]');
      if (sticker) { addSticker(Number(sticker.getAttribute('data-story-sticker-index'))); return; }
      var effect = event.target.closest('[data-story-effect-index]');
      if (effect) { selectEffect(Number(effect.getAttribute('data-story-effect-index'))); return; }
      var doodleColor = event.target.closest('[data-story-doodle-color]');
      if (doodleColor) { state.doodleColor = doodleColor.getAttribute('data-story-doodle-color'); layer.querySelectorAll('[data-story-doodle-color]').forEach(function (button) { button.classList.toggle('is-active', button === doodleColor); }); return; }
      if (event.target.closest('[data-story-doodle-clear]')) { var edit = currentEdit(); edit.strokes = []; redrawDoodleCanvas(); return; }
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
      if (thumb) { state.previewIndex = Number(thumb.getAttribute('data-story-file-index')) || 0; state.doodleMode = false; state.activeStroke = null; renderStage(); return; }
      if (event.target.closest('[data-story-remove-music]')) { state.track = null; renderMusic(); }
      if (event.target.closest('[data-story-remove-sticker]')) { var stickerRemove = event.target.closest('[data-story-remove-sticker]'); var editRemove = currentEdit(); editRemove.stickers.splice(Number(stickerRemove.getAttribute('data-story-remove-sticker')), 1); renderStage(); }
      if (event.target.closest('[data-story-remove-files]')) { state.files = []; state.previewIndex = 0; state.edits = []; state.doodleMode = false; state.textBackgroundUrl = ''; state.photoBackgroundFile = null; revokeUrls(); renderStage(); }
    });
    layer.querySelector('[data-story-gallery-input]').addEventListener('change', function (event) { setFiles(event.target.files, false); event.target.value = ''; });
    layer.querySelector('[data-story-bg-photo-input]').addEventListener('change', function (event) { setFiles(event.target.files, true); event.target.value = ''; });
    layer.querySelector('[data-story-caption]').addEventListener('input', function () { state.text = this.value; updateShareButton(); });
    layer.querySelector('[data-story-text]').addEventListener('input', function () { state.text = this.value; updateTextCanvas(); updateShareButton(); });
    layer.querySelector('[data-story-mention-search]').addEventListener('input', function () { searchMentionPeople(this.value); });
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
    var pageId = options.forcePersonal ? null : (options.pageId || currentPageId());
    state = { mode: pageId ? 'page' : 'personal', pageId: pageId || null, pageName: options.pageName || '', files: [], previewIndex: 0, text: '', audience: pageId ? 'public' : 'friends', background: backgrounds[0].value, backgroundIndex: 0, track: null, textMode: false, photoBackgroundFile: null, textBackgroundUrl: '', edits: [], mentions: [], doodleMode: false, doodleColor: '#FFFFFF', activeStroke: null, busy: false };
    layer.querySelector('[data-story-caption]').value = '';
    layer.querySelector('[data-story-text]').value = '';
    layer.querySelector('[data-story-music-attached]').hidden = true;
    layer.querySelector('[data-story-audience-sheet]').hidden = true;
    layer.querySelector('[data-story-sticker-sheet]').hidden = true;
    layer.querySelector('[data-story-effects-sheet]').hidden = true;
    layer.querySelector('[data-story-mention-sheet]').hidden = true;
    layer.querySelector('[data-story-text-editor]').hidden = true;
    layer.querySelector('.fx-story-creator-shell').hidden = false;
    layer.classList.add('is-open'); document.body.classList.add('fx-story-creator-open');
    renderStage(); updateAudienceSummary();
    // Keep the four story actions visible first; the Select multiple control opens the device gallery.
  }
  function close() {
    if (window.FXCamera && document.querySelector('.fx-camera-layer.open')) window.FXCamera.close();
    if (window.FXMusicLibrary && document.querySelector('.fx-music-library.is-open')) window.FXMusicLibrary.close();
    if (!layer) return;
    layer.classList.remove('is-open'); document.body.classList.remove('fx-story-creator-open');
    layer.querySelector('[data-story-audience-sheet]').hidden = true;
    layer.querySelector('[data-story-sticker-sheet]').hidden = true;
    layer.querySelector('[data-story-effects-sheet]').hidden = true;
    layer.querySelector('[data-story-mention-sheet]').hidden = true;
    layer.querySelector('[data-story-text-editor]').hidden = true;
    layer.querySelector('.fx-story-creator-shell').hidden = false;
    revokeUrls(); state = null;
  }
  function runAction(action) {
    if (!state) return;
    if (action === 'text') { state.textMode = true; layer.querySelector('[data-story-text]').value = state.text || ''; layer.querySelector('.fx-story-creator-shell').hidden = true; layer.querySelector('[data-story-text-editor]').hidden = false; updateTextCanvas(); return; }
    if (action === 'music') { openMusicLibrary(); return; }
    if (action === 'camera') {
      if (!window.FXCamera || typeof FXCamera.open !== 'function') { toast('Camera is not available in this browser. Choose from your gallery instead.'); return; }
      FXCamera.open({ mode:'all', facing:'user', onFile:function (file) { setFiles([file], false); } }); return;
    }
    if (action === 'mention') { openMentions(); return; }
  }
  function currentEdit() {
    if (!state) return {effectIndex:0,stickers:[],strokes:[]};
    if (!state.edits[state.previewIndex]) state.edits[state.previewIndex] = {effectIndex:0,stickers:[],strokes:[]};
    return state.edits[state.previewIndex];
  }
  function openMusicLibrary() {
    if (!window.FXMusicLibrary || typeof FXMusicLibrary.openForStory !== 'function') { toast('Frnxup Music Library is not available. Refresh and try again.'); return; }
    FXMusicLibrary.openForStory(function (track) { if (!state) return; state.track = track; renderMusic(); });
  }
  function runEditAction(action) {
    if (!state) return;
    if (action === 'sticker') { layer.querySelector('[data-story-sticker-sheet]').hidden = false; return; }
    if (action === 'music') { openMusicLibrary(); return; }
    if (action === 'mention') { openMentions(); return; }
    if (action === 'effects') {
      if (!state.files.length || (state.files[state.previewIndex].type || '').indexOf('image/') !== 0) { toast('Photo effects can be applied to a selected picture.'); return; }
      var selectedEffect = currentEdit().effectIndex || 0; layer.querySelectorAll('[data-story-effect-index]').forEach(function (button) { button.classList.toggle('is-active', Number(button.getAttribute('data-story-effect-index')) === selectedEffect); });
      layer.querySelector('[data-story-effects-sheet]').hidden = false; return;
    }
    if (action === 'doodle') {
      if (!state.files.length || (state.files[state.previewIndex].type || '').indexOf('image/') !== 0) { toast('Doodle is available on selected photos.'); return; }
      state.doodleMode = !state.doodleMode;
      var canvas = layer.querySelector('[data-story-doodle-canvas]');
      if (canvas) canvas.style.pointerEvents = state.doodleMode ? 'auto' : 'none';
      var controls = layer.querySelector('[data-story-doodle-controls]'); if (controls) controls.hidden = !state.doodleMode;
      var button = layer.querySelector('[data-story-edit-action="doodle"]'); if (button) button.classList.toggle('is-active', state.doodleMode);
      return;
    }
  }
  function closeToolSheet(name) {
    var map = {sticker:'[data-story-sticker-sheet]',effects:'[data-story-effects-sheet]',mention:'[data-story-mention-sheet]'};
    if (map[name]) layer.querySelector(map[name]).hidden = true;
  }
  function addSticker(index) {
    if (!stickerOptions[index]) return;
    if (!state.files.length) { toast('Select a photo or video before adding a sticker.'); return; }
    var edit = currentEdit();
    if ((state.files[state.previewIndex].type || '').indexOf('image/') !== 0) { toast('Stickers can currently be added to photos.'); return; }
    edit.stickers.push({symbol:stickerOptions[index],x:0.5,y:0.48 + Math.min(edit.stickers.length,3)*0.08});
    layer.querySelector('[data-story-sticker-sheet]').hidden = true;
    renderStage();
  }
  function selectEffect(index) {
    if (!photoEffects[index] || !state.files.length) return;
    currentEdit().effectIndex = index;
    layer.querySelectorAll('[data-story-effect-index]').forEach(function (button) { button.classList.toggle('is-active', Number(button.getAttribute('data-story-effect-index')) === index); });
    layer.querySelector('[data-story-effects-sheet]').hidden = true;
    renderStage();
  }
  function openMentions() {
    if (!state) return;
    layer.querySelector('[data-story-mention-sheet]').hidden = false;
    var input = layer.querySelector('[data-story-mention-search]'); input.value = '';
    searchMentionPeople('');
    input.focus();
  }
  function searchMentionPeople(query) {
    var host = layer.querySelector('[data-story-mention-results]');
    if (!window.FX || !FX.client) { host.innerHTML = '<small>Sign in to search members.</small>'; return; }
    var q = String(query || '').trim();
    if (!q) { host.innerHTML = '<small>Enter at least 2 characters of a username.</small>'; return; }
    if (q.length < 2) { host.innerHTML = '<small>Enter at least 2 characters.</small>'; return; }
    host.innerHTML = '<small>Searching Frnxup members…</small>';
    FX.client.from('profiles').select('id,username,display_name').ilike('username', '%' + q.replace(/[%_]/g, '') + '%').limit(15).then(function (result) {
      if (!state || layer.querySelector('[data-story-mention-search]').value.trim() !== q) return;
      if (result.error) { host.innerHTML = '<small>Members could not be searched right now.</small>'; return; }
      var rows = result.data || [];
      host.innerHTML = rows.length ? rows.map(function (person) { return '<button type="button" data-story-mention-user="' + esc(person.username) + '" data-story-mention-id="' + esc(person.id) + '"><span>@' + esc(person.username) + '</span><small>' + esc(person.display_name || person.username) + '</small></button>'; }).join('') : '<small>No matching Frnxup members found.</small>';
      host.querySelectorAll('[data-story-mention-user]').forEach(function (button) { button.addEventListener('click', function () { addMention(button.getAttribute('data-story-mention-user'), button.getAttribute('data-story-mention-id')); }); });
    }).catch(function () { if (state) host.innerHTML = '<small>Member search is temporarily unavailable.</small>'; });
  }
  function addMention(username, id) {
    if (!username || !state) return;
    var token = '@' + username;
    var current = String(layer.querySelector('[data-story-caption]').value || state.text || '');
    if (current.indexOf(token) === -1) current = (current.trim() ? current.trim() + ' ' : '') + token + ' ';
    state.text = current.trim(); state.mentions.push({id:id,username:username});
    layer.querySelector('[data-story-caption]').value = state.text;
    if (state.textMode) layer.querySelector('[data-story-text]').value = state.text;
    layer.querySelector('[data-story-mention-sheet]').hidden = true;
    updateShareButton(); renderStage();
  }
  function bindDoodleCanvas() {
    var canvas = layer.querySelector('[data-story-doodle-canvas]');
    if (!canvas || !state || !state.files.length || (state.files[state.previewIndex].type || '').indexOf('image/') !== 0) return;
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(rect.width)); canvas.height = Math.max(1, Math.round(rect.height));
    var ctx = canvas.getContext('2d'); if (!ctx) return;
    redrawDoodleCanvas(ctx, rect.width, rect.height);
    canvas.style.pointerEvents = state.doodleMode ? 'auto' : 'none';
    canvas.addEventListener('pointerdown', function (event) {
      if (!state || !state.doodleMode) return;
      var box = canvas.getBoundingClientRect(), edit = currentEdit();
      state.activeStroke = {color:state.doodleColor || '#FFFFFF',width:0.006,points:[{x:(event.clientX-box.left)/box.width,y:(event.clientY-box.top)/box.height}]};
      edit.strokes.push(state.activeStroke); try { canvas.setPointerCapture(event.pointerId); } catch (_) {} event.preventDefault();
    });
    canvas.addEventListener('pointermove', function (event) {
      if (!state || !state.activeStroke) return;
      var box = canvas.getBoundingClientRect(); state.activeStroke.points.push({x:Math.max(0,Math.min(1,(event.clientX-box.left)/box.width)),y:Math.max(0,Math.min(1,(event.clientY-box.top)/box.height))});
      redrawDoodleCanvas(ctx,box.width,box.height); event.preventDefault();
    });
    var stop = function () { if (state) state.activeStroke = null; };
    canvas.addEventListener('pointerup',stop); canvas.addEventListener('pointercancel',stop); canvas.addEventListener('lostpointercapture',stop);
  }
  function redrawDoodleCanvas(existingContext, width, height) {
    var canvas = layer && layer.querySelector('[data-story-doodle-canvas]');
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect(); width = width || rect.width; height = height || rect.height;
    var ctx = existingContext || canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    var edit = currentEdit();
    (edit.strokes || []).forEach(function (stroke) {
      if (!stroke.points || !stroke.points.length) return;
      ctx.beginPath(); ctx.strokeStyle = stroke.color || '#FFFFFF'; ctx.lineWidth = (stroke.width || 0.006) * Math.min(width,height); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.moveTo(stroke.points[0].x*width,stroke.points[0].y*height);
      stroke.points.forEach(function (point) { ctx.lineTo(point.x*width,point.y*height); }); ctx.stroke();
    });
  }
  function prepareFile(file, index) {
    var edit = state && state.edits[index];
    if (!file || !edit || file.type.indexOf('image/') !== 0 || (!(edit.stickers || []).length && !(edit.strokes || []).length && !(edit.effectIndex > 0))) return Promise.resolve(file);
    return new Promise(function (resolve, reject) {
      var img = new Image(); img.onload = function () {
        try {
          var maxDimension = 2400, scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
          var width = Math.max(1,Math.round((img.naturalWidth || img.width)*scale)), height = Math.max(1,Math.round((img.naturalHeight || img.height)*scale));
          var canvas = document.createElement('canvas'); canvas.width=width; canvas.height=height;
          var ctx = canvas.getContext('2d'); if (!ctx) { resolve(file); return; }
          ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,width,height);
          try { ctx.filter = photoEffects[edit.effectIndex || 0].filter || 'none'; } catch (_) {}
          ctx.drawImage(img,0,0,width,height); ctx.filter='none';
          (edit.stickers || []).forEach(function (sticker, stickerIndex) { ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.font='bold ' + Math.round(Math.min(width,height)*0.12) + 'px system-ui,Apple Color Emoji,Segoe UI Emoji'; ctx.shadowColor='rgba(0,0,0,.4)'; ctx.shadowBlur=Math.min(width,height)*0.012; ctx.fillText(sticker.symbol,width*sticker.x,height*sticker.y); ctx.restore(); });
          (edit.strokes || []).forEach(function (stroke) { if (!stroke.points || !stroke.points.length) return; ctx.beginPath(); ctx.strokeStyle=stroke.color||'#FFFFFF'; ctx.lineWidth=(stroke.width||0.006)*Math.min(width,height); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.moveTo(stroke.points[0].x*width,stroke.points[0].y*height); stroke.points.forEach(function(point){ctx.lineTo(point.x*width,point.y*height);}); ctx.stroke(); });
          var finish = function(blob) { if (!blob) { reject(new Error('This photo edit could not be prepared. Try selecting the photo again.')); return; } var name=(file.name||'frnxup-story-photo').replace(/\.[^.]+$/,'')+'-frnxup.jpg'; try { resolve(new File([blob],name,{type:'image/jpeg',lastModified:Date.now()})); } catch (_) { blob.name=name; resolve(blob); } };
          if (canvas.toBlob) canvas.toBlob(finish,'image/jpeg',0.9); else { var data=canvas.toDataURL('image/jpeg',0.9), binary=atob(data.split(',')[1]), bytes=new Uint8Array(binary.length); for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i); finish(new Blob([bytes],{type:'image/jpeg'})); }
        } catch (error) { reject(error); }
      }; img.onerror=function(){reject(new Error('The selected photo could not be edited.'));}; img.src=objectUrl(file);
    });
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
    revokeUrls(); state.files = files; state.previewIndex = 0; state.edits = []; state.doodleMode = false; state.activeStroke = null; state.textBackgroundUrl = ''; state.photoBackgroundFile = null;
    if (state.textMode) { layer.querySelector('.fx-story-creator-shell').hidden = true; layer.querySelector('[data-story-text-editor]').hidden = false; updateTextCanvas(); }
    else { layer.querySelector('.fx-story-creator-shell').hidden = false; layer.querySelector('[data-story-text-editor]').hidden = true; }
    renderStage();
  }
  function renderStage() {
    if (!state || !layer) return;
    var stage = layer.querySelector('[data-story-stage]'), strip = layer.querySelector('[data-story-selected-strip]'), count = layer.querySelector('[data-story-gallery-count]');
    if (!state.files.length) {
      if (state.text) {
        var previewBg = state.textBackgroundUrl ? 'background-image:linear-gradient(180deg,rgba(20,10,30,.08),rgba(20,10,30,.18)),url("' + state.textBackgroundUrl + '")' : 'background:' + state.background;
        stage.innerHTML = '<div class="fx-story-text-main-preview" style="' + previewBg + '"><b>' + esc(state.text) + '</b></div>';
      } else {
        stage.innerHTML = '<div class="fx-story-stage-empty"><span>＋</span><b>Your story starts here</b><small>Select photos or a video, write a story, or open the camera.</small><button type="button" data-story-gallery-empty>Open device gallery</button></div>';
      }
      strip.hidden = true; strip.innerHTML = ''; count.textContent = state.text ? 'Text story' : 'Choose photos or a video';
    } else {
      var file = state.files[state.previewIndex] || state.files[0], url = objectUrl(file), edit = currentEdit(), kind = file.type.indexOf('video/') === 0 ? 'video' : 'image';
      var filter = kind === 'image' ? (photoEffects[edit.effectIndex || 0].filter || 'none') : 'none';
      var media = kind === 'video' ? '<video src="' + url + '" controls playsinline muted></video>' : '<img src="' + url + '" alt="Story preview" style="filter:' + filter + '">';
      var stickers = (edit.stickers || []).map(function (item,index) { return '<span class="fx-story-stage-sticker" style="left:' + (item.x*100) + '%;top:' + (item.y*100) + '%">' + esc(item.symbol) + '<button type="button" data-story-remove-sticker="' + index + '" aria-label="Remove sticker">×</button></span>'; }).join('');
      var doodle = kind === 'image' ? '<canvas class="fx-story-doodle-canvas" data-story-doodle-canvas aria-label="Draw on your photo"></canvas>' : '';
      var controls = '<nav class="fx-story-media-tools" aria-label="Story editing tools"><button type="button" data-story-edit-action="sticker"><span>☻</span><b>Stickers</b></button><button type="button" data-story-edit-action="music"><span>♫</span><b>Music</b></button><button type="button" data-story-edit-action="mention"><span>@</span><b>Mention</b></button><button type="button" data-story-edit-action="effects"><span>✧</span><b>Effects</b></button><button type="button" data-story-edit-action="doodle" class="' + (state.doodleMode ? 'is-active' : '') + '"><span>〰</span><b>Doodle</b></button></nav>';
      var doodleControls = kind === 'image' ? '<div class="fx-story-doodle-controls" data-story-doodle-controls ' + (state.doodleMode ? '' : 'hidden') + '><b>Draw</b><button type="button" data-story-doodle-color="#FFFFFF" class="is-active" aria-label="White pen"></button><button type="button" data-story-doodle-color="#9B5DE5" aria-label="Purple pen"></button><button type="button" data-story-doodle-color="#FF4D8D" aria-label="Pink pen"></button><button type="button" data-story-doodle-color="#FFD166" aria-label="Yellow pen"></button><button type="button" data-story-doodle-clear>Clear</button></div>' : '';
      stage.innerHTML = '<div class="fx-story-media-stage fx-story-media-stage-editing"><div class="fx-story-media-art">' + media + stickers + doodle + (state.text ? '<div class="fx-story-media-caption">' + esc(state.text) + '</div>' : '') + '</div>' + controls + doodleControls + '</div>';
      if (kind === 'image') bindDoodleCanvas();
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
          return prepareFile(file,index).then(function (preparedFile) { return FX.upload(preparedFile, folder); }).then(function (path) { uploaded.push({ path:path, type:file.type.indexOf('video/') === 0 ? 'video' : 'image' }); });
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
  window.FXStoryCreator = { open:open, openPersonal:function () { open({forcePersonal:true}); }, openPage:function (page) { page = page || {}; open({pageId:page.id,pageName:page.name}); }, close:close };
})();
