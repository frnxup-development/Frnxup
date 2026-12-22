/* Frnxup Story Creator - shared personal and Page story workflow. */
(function () {
  'use strict';
  if (window.FXStoryCreator) return;

  var layer = null, state = null, objectUrls = [];
  var stickerCategories = [
    {name:'Reactions',items:['👍','👎','👏','🙌','🤝','🫶','🤟','👌','✌️','🤞','🤘','🤙','🫡','💪','👊','✊','🖐️','🫰','☝️','👋']},
    {name:'Hearts',items:['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💖','💗','💓','💞','💕','💘','💝','💟','❣️','💌','❤️\u200d🔥']},
    {name:'Celebration',items:['🎉','🎊','🎈','🎁','🎀','🥳','🎂','🍰','🧁','🎇','🎆','✨','🌟','⭐','🏆','🥇','🥈','🥉','👑','🪅']},
    {name:'Faith',items:['🙏','🕊️','✝️','📖','⛪','🌈','🕯️','🛐','💒','🪔','🌿','🧎\u200d♂️','🧎\u200d♀️','📿','🌻','🦋','🤍','✨','💫','🫶']},
    {name:'Nature',items:['🌸','🌺','🌼','🌻','🌷','🪻','🌹','🥀','🌿','🍀','☘️','🍃','🌱','🌳','🌴','🌵','🌾','🍁','🍂','🦋']},
    {name:'Cute',items:['🥰','😍','😘','😗','😙','😚','😊','☺️','🤗','🥹','😻','😽','💐','🧸','🐻','🐼','🐨','🐰','🐱','🐶']},
    {name:'Travel',items:['✈️','🚀','🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚲','🛵','🏍️','🚉','🚂','🚢','⛵','🌍','🗺️']},
    {name:'Food & drink',items:['☕','🍵','🧋','🥤','🍓','🍒','🍉','🍍','🥭','🍑','🍊','🍋','🍇','🍪','🍩','🍫','🍿','🍕','🍔','🍟']},
    {name:'Fun',items:['🤣','😂','😹','😆','😅','😁','😎','🤩','🥸','🤪','😜','🤭','🙃','😋','🤠','👻','🤖','👾','🎮','🎯']},
    {name:'Frnxup',items:['🔮','💎','🪄','🪩','🛍️','🎧','🎵','🎤','🎬','📸','📷','📱','💻','💬','💭','📣','🦄','🎨','🪻','💜']}
  ];
  var stickerOptions = [];
  stickerCategories.forEach(function (group) { group.items.forEach(function (symbol) { stickerOptions.push({symbol:symbol,category:group.name}); }); });
  var emotionOptions = [
    {name:'Happy',symbol:'😊'},{name:'Loved',symbol:'🥰'},{name:'Excited',symbol:'🤩'},{name:'Grateful',symbol:'🙏'},
    {name:'Proud',symbol:'🥹'},{name:'Inspired',symbol:'✨'},{name:'Calm',symbol:'😌'},{name:'Blessed',symbol:'🕊️'},
    {name:'Laughing',symbol:'😂'},{name:'Surprised',symbol:'😲'},{name:'In love',symbol:'😍'},{name:'Celebrating',symbol:'🥳'},
    {name:'Thinking',symbol:'🤔'},{name:'Confident',symbol:'😎'},{name:'Strong',symbol:'💪'},{name:'Prayerful',symbol:'🙌'},
    {name:'Cool',symbol:'😏'},{name:'Sleepy',symbol:'😴'},{name:'Crying',symbol:'🥲'},{name:'Fire',symbol:'🔥'},
    {name:'Applause',symbol:'👏'},{name:'Wow',symbol:'🤯'},{name:'Kind',symbol:'💜'},{name:'Hopeful',symbol:'🌈'}
  ];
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
    {name:'Sepia',filter:'sepia(.8)'}, {name:'High contrast',filter:'contrast(1.5) saturate(.92)'}, {name:'Soft glow',filter:'brightness(1.08) contrast(.88) saturate(1.08)'},
    {name:'Lilac haze',filter:'hue-rotate(18deg) saturate(.78) brightness(1.12)'}, {name:'Cotton candy',filter:'hue-rotate(300deg) saturate(1.1) brightness(1.12)'},
    {name:'Cinematic',filter:'contrast(1.22) saturate(.88) brightness(.94)'}, {name:'Sun-kissed',filter:'sepia(.16) saturate(1.35) brightness(1.12)'},
    {name:'Arctic',filter:'hue-rotate(185deg) saturate(.72) brightness(1.14)'}, {name:'Velvet',filter:'contrast(1.12) saturate(1.2) brightness(.9)'},
    {name:'Silver screen',filter:'grayscale(.82) contrast(1.16)'}, {name:'Peach bloom',filter:'sepia(.12) hue-rotate(335deg) saturate(1.28) brightness(1.08)'},
    {name:'Misty morning',filter:'brightness(1.17) contrast(.82) saturate(.72)'}, {name:'Electric violet',filter:'hue-rotate(265deg) saturate(1.22) contrast(1.08)'}
  ];
  var fileUrlCache = []; // Reuse one preview URL per selected File to avoid leaking object URLs while editing.
  var backgrounds = [
    {name:'Soft lavender',value:'linear-gradient(135deg,#F1EAF8,#D8C7EA)'}, {name:'Lilac',value:'linear-gradient(145deg,#EADCF8,#B78DDA)'},
    {name:'Violet glow',value:'linear-gradient(135deg,#5D2A91,#B46BE5)'}, {name:'Rose',value:'linear-gradient(135deg,#F7C9DE,#A95E9E)'},
    {name:'Peach',value:'linear-gradient(135deg,#FFD8C2,#E99D9C)'}, {name:'Sunset',value:'linear-gradient(135deg,#FFB36B,#D86AA7,#6956B8)'},
    {name:'Ocean',value:'linear-gradient(135deg,#A7DCEB,#7185C5)'}, {name:'Mint',value:'linear-gradient(135deg,#C4E8D7,#72B9AA)'},
    {name:'Sky',value:'linear-gradient(135deg,#D7E8FF,#829DD8)'}, {name:'Berry',value:'linear-gradient(135deg,#4F285F,#B65D9D)'},
    {name:'Plum',value:'linear-gradient(135deg,#321B4F,#7950A5)'}, {name:'Golden hour',value:'linear-gradient(135deg,#FFE4A8,#E9A16D)'},
    {name:'Blush',value:'#F3D5E4'}, {name:'Cloud',value:'#F1ECF7'}, {name:'Pearl',value:'#FFFFFF'},
    {name:'Charcoal',value:'#282331'}, {name:'Coral',value:'linear-gradient(135deg,#FFC0B3,#E67A8E)'},
    {name:'Forest',value:'linear-gradient(135deg,#244B46,#86B69A)'}, {name:'Night sky',value:'linear-gradient(135deg,#101C3A,#60468C)'},
    {name:'Aurora',value:'linear-gradient(135deg,#8CC9D5,#A88DD9,#E7A7CC)'},
    {name:'Misty lilac',value:'linear-gradient(135deg,#F2EAFB,#D9C9EE)'}, {name:'Soft orchid',value:'linear-gradient(135deg,#F4DDF2,#C6A2D9)'},
    {name:'Lavender mist',value:'linear-gradient(135deg,#E8E4F8,#C7C1EA)'}, {name:'Powder purple',value:'linear-gradient(135deg,#E9DFF4,#BFA8D8)'},
    {name:'Rosewater',value:'linear-gradient(135deg,#FFF0F4,#EAC7DD)'}, {name:'Iris',value:'linear-gradient(135deg,#DCD4FA,#A99BE0)'},
    {name:'Amethyst',value:'linear-gradient(135deg,#E4D2F6,#A77ACB)'}, {name:'Moonlight',value:'linear-gradient(135deg,#EEF0FA,#BFC7E7)'},
    {name:'Vanilla lavender',value:'linear-gradient(135deg,#FFF8F0,#E5D6F2)'}, {name:'Berry cream',value:'linear-gradient(135deg,#F8E4F0,#D4B5E3)'}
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
        '<header class="fx-story-creator-header"><button type="button" data-story-close aria-label="Close story creator">×</button><strong><span class="fx-story-brand-wordmark">Frnxup</span><small>New story</small></strong><div class="fx-story-header-actions"><button type="button" data-story-undo disabled aria-label="Undo">↶</button><button type="button" data-story-redo disabled aria-label="Redo">↷</button><button type="button" class="fx-story-settings-button" data-story-audience aria-label="Story audience settings">⚙</button></div></header>' +
        '<nav class="fx-story-creator-tools" aria-label="Story creation tools">' +
          '<button type="button" data-story-action="text"><span class="fx-story-tool-symbol">Aa</span><b>Text</b></button>' +
          '<button type="button" data-story-action="music"><span class="fx-story-tool-symbol">♫</span><b>Music</b></button>' +
          '<button type="button" data-story-action="camera"><span class="fx-story-tool-symbol">▣</span><b>Camera</b></button>' +
          '<button type="button" data-story-action="mention"><span class="fx-story-tool-symbol">@</span><b>Tag people</b></button>' +
        '</nav>' +
        '<div class="fx-story-creator-gallerybar"><div><b>Gallery</b><small data-story-gallery-count>Choose up to 20 photos or one video</small></div><div class="fx-story-gallery-actions"><button type="button" class="fx-story-drafts-open" data-story-open-drafts>Saved drafts</button><button type="button" data-story-gallery>▧ Select multiple</button></div></div>' +
        '<div class="fx-story-creator-stage" data-story-stage><div class="fx-story-stage-empty"><span>＋</span><b>Your story starts here</b><small>Select a photo or video, write a story, or open the camera.</small><button type="button" data-story-gallery-empty>Open device gallery</button></div></div>' +
        '<div class="fx-story-selected-strip" data-story-selected-strip hidden></div>' +
        '<div class="fx-story-caption-row"><textarea data-story-caption maxlength="700" rows="2" placeholder="Add a caption…"></textarea><div class="fx-story-music-attached" data-story-music-attached hidden></div></div>' +
        '<footer class="fx-story-creator-footer"><span class="fx-story-audience-summary" data-story-audience-summary>Friends can view</span><div class="fx-story-footer-actions"><button type="button" class="fx-story-secondary-button" data-story-save-draft>Save draft</button><button type="button" class="fx-story-secondary-button" data-story-preview>Preview</button><button type="button" class="fx-story-share-button" data-story-share disabled>Share now <span>➜</span></button></div></footer>' +
        '<input type="file" accept="image/*,video/*" multiple data-story-gallery-input hidden>' +
        '<input type="file" accept="image/*" data-story-bg-photo-input hidden>' +
      '</section>' +
      '<section class="fx-story-text-editor" data-story-text-editor hidden>' +
        '<header><button type="button" data-story-text-back aria-label="Back">‹</button><b>Create text story</b><button type="button" data-story-text-done>Done</button></header>' +
        '<div class="fx-story-text-canvas" data-story-text-canvas><textarea data-story-text maxlength="700" placeholder="Share your thoughts…"></textarea></div>' +
        '<div class="fx-story-text-controls"><button type="button" data-story-text-align="left" aria-label="Align left">☰</button><button type="button" data-story-text-align="center" aria-label="Align center" class="is-active">≡</button><button type="button" data-story-text-align="right" aria-label="Align right">☷</button><select data-story-text-font aria-label="Text style"><option value="bold">Bold</option><option value="script">Script</option><option value="serif">Serif</option><option value="clean">Clean</option></select><button type="button" data-story-bg-photo>Use a photo</button></div>' +
        '<div class="fx-story-background-heading"><b>Choose a background</b><small>30 soft colours and gradients</small></div>' +
        '<div class="fx-story-background-palette" data-story-background-palette></div>' +
        '<footer class="fx-story-text-footer"><button type="button" class="fx-story-secondary-button" data-story-save-draft>Save draft</button><button type="button" class="fx-story-secondary-button" data-story-preview>Preview</button><button type="button" class="fx-story-share-button" data-story-text-share disabled>Share now ➜</button></footer>' +
      '</section>' +
      '<section class="fx-story-sticker-sheet" data-story-sticker-sheet hidden><div class="fx-story-tool-sheet fx-story-library-sheet"><header><div><b>Frnxup Stickers</b><small>200 fancy stickers and reactions</small></div><button type="button" data-story-sheet-close="sticker" aria-label="Close stickers">×</button></header><label class="fx-story-library-search">⌕ <input type="search" placeholder="Search stickers…" data-story-sticker-search></label><div class="fx-story-sticker-categories" data-story-sticker-categories></div><div class="fx-story-sticker-grid" data-story-sticker-grid></div></div></section>' +
      '<section class="fx-story-effects-sheet" data-story-effects-sheet hidden><div class="fx-story-tool-sheet fx-story-library-sheet"><header><div><b>Photo effects</b><small>40 looks to style your picture</small></div><button type="button" data-story-sheet-close="effects" aria-label="Close effects">×</button></header><div class="fx-story-effects-grid">' + photoEffects.map(function (item, index) { return '<button type="button" data-story-effect-index="' + index + '" class="' + (index === 0 ? 'is-active' : '') + '"><span style="filter:' + item.filter + '">Frnxup</span><b>' + esc(item.name) + '</b></button>'; }).join('') + '</div></div></section>' +
      '<section class="fx-story-emotions-sheet" data-story-emotions-sheet hidden><div class="fx-story-tool-sheet fx-story-library-sheet"><header><div><b>Emotions</b><small>Share how this moment feels</small></div><button type="button" data-story-sheet-close="emotions" aria-label="Close emotions">×</button></header><div class="fx-story-emotion-grid">' + emotionOptions.map(function (item, index) { return '<button type="button" data-story-emotion-index="' + index + '"><span>' + item.symbol + '</span><b>' + esc(item.name) + '</b></button>'; }).join('') + '</div></div></section>' +
      '<section class="fx-story-photo-text-sheet" data-story-photo-text-sheet hidden><div class="fx-story-tool-sheet fx-story-library-sheet"><header><div><b>Add text to photo</b><small>Style and position your words</small></div><button type="button" data-story-sheet-close="photo-text" aria-label="Close text editor">×</button></header><textarea data-story-photo-text maxlength="140" placeholder="Type something beautiful…"></textarea><div class="fx-story-photo-text-colors"><button type="button" data-story-photo-text-color="#FFFFFF" class="is-active" aria-label="White text"></button><button type="button" data-story-photo-text-color="#F4D7FF" aria-label="Lavender text"></button><button type="button" data-story-photo-text-color="#FFD6E8" aria-label="Pink text"></button><button type="button" data-story-photo-text-color="#FFE8A3" aria-label="Gold text"></button><button type="button" data-story-photo-text-color="#2E1940" aria-label="Deep purple text"></button><button type="button" data-story-photo-text-color="#9BE3D2" aria-label="Mint text"></button></div><div class="fx-story-photo-text-actions"><button type="button" data-story-photo-text-style="serif">Serif</button><button type="button" data-story-photo-text-style="script">Script</button><button type="button" data-story-photo-text-style="bold" class="is-active">Bold</button><button type="button" data-story-photo-text-style="clean">Clean</button></div><button type="button" class="fx-story-sheet-primary" data-story-add-photo-text>Add text to photo</button></div></section>' +
      '<section class="fx-story-mention-sheet" data-story-mention-sheet hidden><div class="fx-story-tool-sheet"><header><b>Tag people</b><button type="button" data-story-sheet-close="mention" aria-label="Close people">×</button></header><label class="fx-story-mention-search"><span>@</span><input type="search" maxlength=40 placeholder="Search by username" data-story-mention-search></label><div class="fx-story-mention-results" data-story-mention-results><small>Search for a Frnxup username to mention.</small></div></div></section>' +
      '<section class="fx-story-preview-sheet" data-story-preview-sheet hidden><header><button type="button" data-story-preview-close aria-label="Close preview">×</button><div><b>Preview your story</b><small>Review each slide before sharing</small></div><span data-story-preview-count></span></header><div class="fx-story-preview-slides" data-story-preview-slides></div><footer><button type="button" class="fx-story-secondary-button" data-story-preview-edit>Back to edit</button><button type="button" class="fx-story-share-button" data-story-preview-share>Share now ➜</button></footer></section>' +
      '<section class="fx-story-drafts-sheet" data-story-drafts-sheet hidden><div class="fx-story-tool-sheet fx-story-drafts-panel"><header><div><b>Saved story drafts</b><small>Continue a story you saved earlier</small></div><button type="button" data-story-drafts-close aria-label="Close drafts">×</button></header><div class="fx-story-draft-list" data-story-draft-list><small>Loading your drafts…</small></div></div></section>' +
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
    renderStickerGrid('');
    return layer;
  }
  function bindLayer() {
    layer.addEventListener('click', function (event) {
      var action = event.target.closest('[data-story-action]');
      if (event.target === layer || event.target.closest('[data-story-close]')) { close(); return; }
      if (action) { runAction(action.getAttribute('data-story-action')); return; }
      if (event.target.closest('[data-story-undo]')) { undoEdit(); return; }
      if (event.target.closest('[data-story-redo]')) { redoEdit(); return; }
      if (event.target.closest('[data-story-save-draft]')) { saveDraft(); return; }
      if (event.target.closest('[data-story-preview]')) { openPreview(); return; }
      if (event.target.closest('[data-story-text-share], [data-story-preview-share]')) { publish(); return; }
      if (event.target.closest('[data-story-preview-close], [data-story-preview-edit]')) { closePreview(); return; }
      if (event.target.closest('[data-story-open-drafts]')) { openDrafts(); return; }
      if (event.target.closest('[data-story-drafts-close]')) { layer.querySelector('[data-story-drafts-sheet]').hidden = true; return; }
      var draftLoad = event.target.closest('[data-story-draft-load]'); if (draftLoad) { loadDraft(draftLoad.getAttribute('data-story-draft-load')); return; }
      var draftDelete = event.target.closest('[data-story-draft-delete]'); if (draftDelete) { deleteDraft(draftDelete.getAttribute('data-story-draft-delete')); return; }
      var editAction = event.target.closest('[data-story-edit-action]');
      if (editAction) { runEditAction(editAction.getAttribute('data-story-edit-action')); return; }
      var sheetClose = event.target.closest('[data-story-sheet-close]');
      if (sheetClose) { closeToolSheet(sheetClose.getAttribute('data-story-sheet-close')); return; }
      var sticker = event.target.closest('[data-story-sticker-catalog-index]');
      if (sticker) { addSticker(Number(sticker.getAttribute('data-story-sticker-catalog-index'))); return; }
      var emotion = event.target.closest('[data-story-emotion-index]');
      if (emotion) { addEmotion(Number(emotion.getAttribute('data-story-emotion-index'))); return; }
      var stickerCategory = event.target.closest('[data-story-sticker-category]');
      if (stickerCategory) { state.stickerCategory = stickerCategory.getAttribute('data-story-sticker-category'); renderStickerGrid(layer.querySelector('[data-story-sticker-search]').value || ''); return; }
      var stickerSize = event.target.closest('[data-story-sticker-size]');
      if (stickerSize) { adjustSticker(Number(stickerSize.getAttribute('data-story-sticker-index')), Number(stickerSize.getAttribute('data-story-sticker-size'))); return; }
      var stickerRotate = event.target.closest('[data-story-sticker-rotate]');
      if (stickerRotate) { rotateSticker(Number(stickerRotate.getAttribute('data-story-sticker-index'))); return; }
      var photoTextSize = event.target.closest('[data-story-photo-text-size]');
      if (photoTextSize) { adjustPhotoText(Number(photoTextSize.getAttribute('data-story-photo-text-index')), Number(photoTextSize.getAttribute('data-story-photo-text-size'))); return; }
      var photoTextRotate = event.target.closest('[data-story-photo-text-rotate]');
      if (photoTextRotate) { rotatePhotoText(Number(photoTextRotate.getAttribute('data-story-photo-text-index'))); return; }
      var photoTextRemove = event.target.closest('[data-story-remove-photo-text]');
      if (photoTextRemove) { pushHistory(); currentEdit().textLayers.splice(Number(photoTextRemove.getAttribute('data-story-remove-photo-text')),1); renderStage(); return; }
      var photoTextColor = event.target.closest('[data-story-photo-text-color]');
      if (photoTextColor) { state.photoTextColor = photoTextColor.getAttribute('data-story-photo-text-color'); layer.querySelectorAll('[data-story-photo-text-color]').forEach(function (b) { b.classList.toggle('is-active',b===photoTextColor); }); return; }
      var photoTextStyle = event.target.closest('[data-story-photo-text-style]');
      if (photoTextStyle) { state.photoTextStyle = photoTextStyle.getAttribute('data-story-photo-text-style'); layer.querySelectorAll('[data-story-photo-text-style]').forEach(function (b) { b.classList.toggle('is-active',b===photoTextStyle); }); return; }
      var textAlign = event.target.closest('[data-story-text-align]');
      if (textAlign) { pushHistory(); state.textAlign = textAlign.getAttribute('data-story-text-align'); layer.querySelectorAll('[data-story-text-align]').forEach(function (b) { b.classList.toggle('is-active',b===textAlign); }); updateTextCanvas(); return; }
      var textFont = event.target.closest('[data-story-text-font]');
      if (textFont) { pushHistory(); state.textFont = textFont.value; updateTextCanvas(); return; }
      if (event.target.closest('[data-story-add-photo-text]')) { addPhotoText(); return; }
      var effect = event.target.closest('[data-story-effect-index]');
      if (effect) { selectEffect(Number(effect.getAttribute('data-story-effect-index'))); return; }
      var doodleColor = event.target.closest('[data-story-doodle-color]');
      if (doodleColor) { state.doodleColor = doodleColor.getAttribute('data-story-doodle-color'); layer.querySelectorAll('[data-story-doodle-color]').forEach(function (button) { button.classList.toggle('is-active', button === doodleColor); }); return; }
      if (event.target.closest('[data-story-doodle-clear]')) { pushHistory(); var edit = currentEdit(); edit.strokes = []; redrawDoodleCanvas(); return; }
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
      var fileMove = event.target.closest('[data-story-file-move]');
      if (fileMove) { moveStoryFile(Number(fileMove.getAttribute('data-story-file-index')), Number(fileMove.getAttribute('data-story-file-move'))); return; }
      var fileRemove = event.target.closest('[data-story-file-remove]');
      if (fileRemove) { removeStoryFile(Number(fileRemove.getAttribute('data-story-file-remove'))); return; }
      var thumb = event.target.closest('[data-story-file-index]');
      if (thumb) { state.previewIndex = Number(thumb.getAttribute('data-story-file-index')) || 0; state.doodleMode = false; state.activeStroke = null; renderStage(); return; }
      if (event.target.closest('[data-story-change-music]')) { openMusicLibrary(); return; }
      if (event.target.closest('[data-story-remove-music]')) { pushHistory(); state.track = null; renderMusic(); updateShareButton(); }
      if (event.target.closest('[data-story-remove-sticker]')) { var stickerRemove = event.target.closest('[data-story-remove-sticker]'); pushHistory(); var editRemove = currentEdit(); editRemove.stickers.splice(Number(stickerRemove.getAttribute('data-story-remove-sticker')), 1); renderStage(); }
      if (event.target.closest('[data-story-remove-files]')) { pushHistory(); state.files = []; state.previewIndex = 0; state.edits = []; state.doodleMode = false; state.textBackgroundUrl = ''; state.photoBackgroundFile = null; revokeUrls(); renderStage(); }
    });
    layer.querySelector('[data-story-gallery-input]').addEventListener('change', function (event) { setFiles(event.target.files, false); event.target.value = ''; });
    layer.querySelector('[data-story-bg-photo-input]').addEventListener('change', function (event) { setFiles(event.target.files, true); event.target.value = ''; });
    layer.querySelector('[data-story-caption]').addEventListener('input', function () { state.text = this.value; updateShareButton(); });
    layer.querySelector('[data-story-text]').addEventListener('input', function () { state.text = this.value; updateTextCanvas(); updateShareButton(); });
    layer.querySelector('[data-story-text-font]').addEventListener('change', function () { if (state) { pushHistory(); state.textFont = this.value; updateTextCanvas(); } });
    layer.querySelector('[data-story-mention-search]').addEventListener('input', function () { searchMentionPeople(this.value); });
    layer.querySelector('[data-story-sticker-search]').addEventListener('input', function () { renderStickerGrid(this.value); });
    layer.querySelector('[data-story-photo-text]').addEventListener('input', function () { state.photoTextDraft = this.value; });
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
    state = { mode: pageId ? 'page' : 'personal', pageId: pageId || null, pageName: options.pageName || '', files: [], previewIndex: 0, text: '', audience: pageId ? 'public' : 'friends', background: backgrounds[0].value, backgroundIndex: 0, track: null, textMode: false, textFont:'bold', textAlign:'center', photoTextColor:'#FFFFFF', photoTextStyle:'bold', photoTextDraft:'', stickerCategory:'All', photoBackgroundFile: null, textBackgroundUrl: '', edits: [], mentions: [], doodleMode: false, doodleColor: '#FFFFFF', activeStroke: null, history: [], future: [], draftId: null, busy: false };
    layer.querySelector('[data-story-caption]').value = '';
    layer.querySelector('[data-story-text]').value = '';
    layer.querySelector('[data-story-music-attached]').hidden = true;
    layer.querySelector('[data-story-audience-sheet]').hidden = true;
    layer.querySelector('[data-story-sticker-sheet]').hidden = true;
    layer.querySelector('[data-story-effects-sheet]').hidden = true;
    layer.querySelector('[data-story-emotions-sheet]').hidden = true;
    layer.querySelector('[data-story-photo-text-sheet]').hidden = true;
    layer.querySelector('[data-story-mention-sheet]').hidden = true;
    layer.querySelector('[data-story-preview-sheet]').hidden = true;
    layer.querySelector('[data-story-drafts-sheet]').hidden = true;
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
    layer.querySelector('[data-story-emotions-sheet]').hidden = true;
    layer.querySelector('[data-story-photo-text-sheet]').hidden = true;
    layer.querySelector('[data-story-mention-sheet]').hidden = true;
    layer.querySelector('[data-story-preview-sheet]').hidden = true;
    layer.querySelector('[data-story-drafts-sheet]').hidden = true;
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
    if (!state) return {effectIndex:0,stickers:[],strokes:[],textLayers:[]};
    if (!state.edits[state.previewIndex]) state.edits[state.previewIndex] = {effectIndex:0,stickers:[],strokes:[],textLayers:[]};
    return state.edits[state.previewIndex];
  }
  function openMusicLibrary() {
    if (!window.FXMusicLibrary || typeof FXMusicLibrary.openForStory !== 'function') { toast('Frnxup Music Library is not available. Refresh and try again.'); return; }
    FXMusicLibrary.openForStory(function (track) { if (!state) return; pushHistory(); state.track = track; renderMusic(); updateShareButton(); });
  }
  function runEditAction(action) {
    if (!state) return;
    if (action === 'sticker') { state.stickerCategory = 'All'; layer.querySelector('[data-story-sticker-search]').value = ''; renderStickerGrid(''); layer.querySelector('[data-story-sticker-sheet]').hidden = false; return; }
    if (action === 'text') { layer.querySelector('[data-story-photo-text]').value = ''; state.photoTextDraft=''; layer.querySelector('[data-story-photo-text-sheet]').hidden = false; return; }
    if (action === 'music') { openMusicLibrary(); return; }
    if (action === 'emotions') { layer.querySelector('[data-story-emotions-sheet]').hidden = false; return; }
    if (action === 'effects') {
      if (!state.files.length || (state.files[state.previewIndex].type || '').indexOf('image/') !== 0) { toast('Photo effects can be applied to a selected picture.'); return; }
      var selectedEffect = currentEdit().effectIndex || 0, samplePhoto = objectUrl(state.files[state.previewIndex]);
      layer.querySelectorAll('[data-story-effect-index]').forEach(function (button) {
        var effectIndex = Number(button.getAttribute('data-story-effect-index')), preview = button.querySelector('span');
        button.classList.toggle('is-active', effectIndex === selectedEffect);
        if (preview) { preview.textContent = ''; preview.style.backgroundImage = 'url("' + samplePhoto + '")'; preview.style.backgroundSize = 'cover'; preview.style.backgroundPosition = 'center'; preview.style.filter = photoEffects[effectIndex].filter || 'none'; }
      });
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
    var map = {sticker:'[data-story-sticker-sheet]',effects:'[data-story-effects-sheet]',emotions:'[data-story-emotions-sheet]','photo-text':'[data-story-photo-text-sheet]',mention:'[data-story-mention-sheet]'};
    if (map[name]) layer.querySelector(map[name]).hidden = true;
  }
  function renderStickerGrid(query) {
    if (!layer || !state) return;
    var categoryHost = layer.querySelector('[data-story-sticker-categories]');
    var grid = layer.querySelector('[data-story-sticker-grid]');
    var cats = ['All'].concat(stickerCategories.map(function (group) { return group.name; }));
    categoryHost.innerHTML = cats.map(function (name) { return '<button type="button" data-story-sticker-category="' + esc(name) + '" class="' + (state.stickerCategory === name ? 'is-active' : '') + '">' + esc(name) + '</button>'; }).join('');
    var q = String(query || '').toLowerCase();
    var entries = [];
    stickerCategories.forEach(function (group) {
      if (state.stickerCategory !== 'All' && state.stickerCategory !== group.name) return;
      group.items.forEach(function (symbol) {
        if (!q || symbol.toLowerCase().indexOf(q) !== -1 || group.name.toLowerCase().indexOf(q) !== -1) entries.push({symbol:symbol,category:group.name});
      });
    });
    grid.innerHTML = entries.map(function (item) {
      var index = stickerOptions.findIndex(function (option) { return option.symbol === item.symbol && option.category === item.category; });
      return '<button type="button" data-story-sticker-catalog-index="' + index + '" title="' + esc(item.category) + '">' + esc(item.symbol) + '</button>'; 
    }).join('') || '<p class="fx-story-library-empty">No stickers match your search.</p>';
  }
  function addEmotion(index) {
    var item = emotionOptions[index];
    if (!item || !state || !state.files.length || (state.files[state.previewIndex].type || '').indexOf('image/') !== 0) {
      toast('Choose a photo before adding an emotion reaction.'); return;
    }
    pushHistory();
    currentEdit().stickers.push({symbol:item.symbol,x:0.5,y:0.48,size:1,rotation:0,emotion:true});
    layer.querySelector('[data-story-emotions-sheet]').hidden = true;
    renderStage();
  }
  function addPhotoText() {
    if (!state || !state.files.length || (state.files[state.previewIndex].type || '').indexOf('image/') !== 0) { toast('Choose a photo before adding text.'); return; }
    var value = String(layer.querySelector('[data-story-photo-text]').value || '').trim();
    if (!value) { toast('Type your words before adding them to the photo.'); return; }
    pushHistory();
    currentEdit().textLayers.push({text:value,x:0.5,y:0.5,color:state.photoTextColor || '#FFFFFF',style:state.photoTextStyle || 'bold',size:1,rotation:0});
    layer.querySelector('[data-story-photo-text-sheet]').hidden = true;
    renderStage();
  }
  function adjustSticker(index, amount) {
    var item = currentEdit().stickers[index]; if (!item) return;
    pushHistory(); item.size = Math.max(0.55,Math.min(2.6,(item.size || 1) + amount)); renderStage();
  }
  function rotateSticker(index) {
    var item = currentEdit().stickers[index]; if (!item) return;
    pushHistory(); item.rotation = ((item.rotation || 0) + 15) % 360; renderStage();
  }
  function adjustPhotoText(index, amount) {
    var item = currentEdit().textLayers[index]; if (!item) return;
    pushHistory(); item.size = Math.max(0.6,Math.min(2.2,(item.size || 1) + amount)); renderStage();
  }
  function rotatePhotoText(index) {
    var item = currentEdit().textLayers[index]; if (!item) return;
    pushHistory(); item.rotation = ((item.rotation || 0) + 10) % 360; renderStage();
  }
  function bindOverlayDragging() {
    if (!layer || !state) return;
    var stage = layer.querySelector('.fx-story-media-art'); if (!stage) return;
    stage.querySelectorAll('[data-story-sticker-move],[data-story-text-move]').forEach(function (node) {
      node.addEventListener('pointerdown', function (event) {
        if (event.target.closest('button')) return;
        try { node.focus(); } catch (_) {}
        var isText = node.hasAttribute('data-story-text-move');
        var index = Number(node.getAttribute(isText ? 'data-story-text-move' : 'data-story-sticker-move'));
        pushHistory();
        state.activeOverlayDrag = {node:node,isText:isText,index:index,startX:event.clientX,startY:event.clientY};
        try { node.setPointerCapture(event.pointerId); } catch (_) {}
        event.preventDefault();
      });
      node.addEventListener('pointermove', function (event) {
        var drag = state && state.activeOverlayDrag; if (!drag || drag.node !== node) return;
        var rect = stage.getBoundingClientRect();
        var item = drag.isText ? currentEdit().textLayers[drag.index] : currentEdit().stickers[drag.index];
        if (!item) return;
        item.x = Math.max(0.05,Math.min(0.95,(event.clientX-rect.left)/rect.width));
        item.y = Math.max(0.05,Math.min(0.95,(event.clientY-rect.top)/rect.height));
        node.style.left = (item.x*100)+'%'; node.style.top = (item.y*100)+'%';
        event.preventDefault();
      });
      var stop = function () { if (state && state.activeOverlayDrag && state.activeOverlayDrag.node === node) state.activeOverlayDrag = null; };
      node.addEventListener('pointerup',stop); node.addEventListener('pointercancel',stop); node.addEventListener('lostpointercapture',stop);
    });
  }
  function addSticker(index) {
    if (!stickerOptions[index]) return;
    if (!state.files.length) { toast('Select a photo or video before adding a sticker.'); return; }
    var edit = currentEdit();
    if ((state.files[state.previewIndex].type || '').indexOf('image/') !== 0) { toast('Stickers can currently be added to photos.'); return; }
    pushHistory();
    edit.stickers.push({symbol:stickerOptions[index].symbol,x:0.5,y:0.48 + Math.min(edit.stickers.length,3)*0.08,size:1,rotation:0});
    layer.querySelector('[data-story-sticker-sheet]').hidden = true;
    renderStage();
  }
  function selectEffect(index) {
    if (!photoEffects[index] || !state.files.length) return;
    pushHistory();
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
    pushHistory();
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
      pushHistory();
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
    if (!file || !edit || file.type.indexOf('image/') !== 0 || (!(edit.stickers || []).length && !(edit.strokes || []).length && !(edit.textLayers || []).length && !(edit.effectIndex > 0))) return Promise.resolve(file);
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
          (edit.stickers || []).forEach(function (sticker) { ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.translate(width*sticker.x,height*sticker.y); ctx.rotate((sticker.rotation||0)*Math.PI/180); ctx.font='bold ' + Math.round(Math.min(width,height)*0.12*(sticker.size||1)) + 'px system-ui,Apple Color Emoji,Segoe UI Emoji'; ctx.shadowColor='rgba(0,0,0,.4)'; ctx.shadowBlur=Math.min(width,height)*0.012; ctx.fillText(sticker.symbol,0,0); ctx.restore(); });
          (edit.textLayers || []).forEach(function (item) { ctx.save(); ctx.translate(width*item.x,height*item.y); ctx.rotate((item.rotation||0)*Math.PI/180); ctx.textAlign='center'; ctx.textBaseline='middle'; var family=item.style==='serif'?'Georgia,serif':item.style==='script'?'cursive':'system-ui,sans-serif'; var weight=item.style==='clean'?'500':'800'; ctx.font=weight+' '+Math.round(Math.min(width,height)*0.055*(item.size||1))+'px '+family; ctx.fillStyle=item.color||'#FFFFFF'; ctx.shadowColor='rgba(0,0,0,.55)'; ctx.shadowBlur=Math.min(width,height)*0.014; var parts=String(item.text||'').split('\n'); parts.forEach(function(line,lineIndex){ctx.fillText(line,0,(lineIndex-(parts.length-1)/2)*Math.min(width,height)*0.065,width*.8);}); ctx.restore(); });
          (edit.strokes || []).forEach(function (stroke) { if (!stroke.points || !stroke.points.length) return; ctx.beginPath(); ctx.strokeStyle=stroke.color||'#FFFFFF'; ctx.lineWidth=(stroke.width||0.006)*Math.min(width,height); ctx.lineCap='round'; ctx.lineJoin='round'; ctx.moveTo(stroke.points[0].x*width,stroke.points[0].y*height); stroke.points.forEach(function(point){ctx.lineTo(point.x*width,point.y*height);}); ctx.stroke(); });
          var finish = function(blob) { if (!blob) { reject(new Error('This photo edit could not be prepared. Try selecting the photo again.')); return; } var name=(file.name||'frnxup-story-photo').replace(/\.[^.]+$/,'')+'-frnxup.jpg'; try { resolve(new File([blob],name,{type:'image/jpeg',lastModified:Date.now()})); } catch (_) { blob.name=name; resolve(blob); } };
          if (canvas.toBlob) canvas.toBlob(finish,'image/jpeg',0.9); else { var data=canvas.toDataURL('image/jpeg',0.9), binary=atob(data.split(',')[1]), bytes=new Uint8Array(binary.length); for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i); finish(new Blob([bytes],{type:'image/jpeg'})); }
        } catch (error) { reject(error); }
      }; img.onerror=function(){reject(new Error('The selected photo could not be edited.'));}; img.src=objectUrl(file);
    });
  }
  function selectBackground(index) {
    if (!backgrounds[index]) return;
    pushHistory();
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
    textarea.style.color = (state.textBackgroundUrl || [9,10,15,18,19].indexOf(state.backgroundIndex) !== -1) ? '#fff' : '#352342';
    textarea.style.textAlign = state.textAlign || 'center';
    textarea.style.fontFamily = state.textFont === 'script' ? 'cursive' : state.textFont === 'serif' ? 'Georgia,serif' : 'system-ui,sans-serif';
    textarea.style.fontWeight = state.textFont === 'clean' ? '500' : '800';
  }
  function setFiles(fileList, asBackground) {
    if (!state) return;
    var files = Array.prototype.slice.call(fileList || []).filter(function (file) { return file && (file.type.indexOf('image/') === 0 || file.type.indexOf('video/') === 0); });
    if (!files.length) return;
    if (asBackground) {
      pushHistory();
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
    pushHistory(); revokeUrls(); state.files = files; state.previewIndex = 0; state.edits = []; state.doodleMode = false; state.activeStroke = null; state.textBackgroundUrl = ''; state.photoBackgroundFile = null;
    if (state.textMode) { layer.querySelector('.fx-story-creator-shell').hidden = true; layer.querySelector('[data-story-text-editor]').hidden = false; updateTextCanvas(); }
    else { layer.querySelector('.fx-story-creator-shell').hidden = false; layer.querySelector('[data-story-text-editor]').hidden = true; }
    renderStage();
  }
  function clampStickerSize(value) { return Math.max(0.55,Math.min(2.6,Number(value)||1)); }
  function renderStage() {
    if (!state || !layer) return;
    layer.querySelector('.fx-story-creator-shell').classList.toggle('is-editing-media',!!state.files.length);
    var storyTitle = layer.querySelector('.fx-story-creator-header>strong'); if (storyTitle) storyTitle.innerHTML = '<span class="fx-story-brand-wordmark">Frnxup</span><small>' + (state.files.length ? 'Your story' : 'New story') + '</small>';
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
      var stickers = (edit.stickers || []).map(function (item,index) { var iconSize=clampStickerSize(item.size); return '<span tabindex="0" class="fx-story-stage-sticker' + (item.emotion ? ' is-emotion' : '') + '" data-story-sticker-move="' + index + '" style="left:' + (item.x*100) + '%;top:' + (item.y*100) + '%;font-size:calc(clamp(32px,9vw,58px) * ' + iconSize + ');transform:translate(-50%,-50%) rotate(' + (item.rotation||0) + 'deg)">' + esc(item.symbol) + '<span class="fx-story-overlay-controls"><button type="button" data-story-sticker-size="-0.15" data-story-sticker-index="' + index + '" aria-label="Make sticker smaller">−</button><button type="button" data-story-sticker-size="0.15" data-story-sticker-index="' + index + '" aria-label="Make sticker larger">＋</button><button type="button" data-story-sticker-rotate data-story-sticker-index="' + index + '" aria-label="Rotate sticker">↻</button><button type="button" data-story-remove-sticker="' + index + '" aria-label="Remove sticker">×</button></span></span>'; }).join('');
      var textLayers = (edit.textLayers || []).map(function (item,index) { var family=item.style==='serif'?'Georgia,serif':item.style==='script'?'cursive':'system-ui,sans-serif'; var weight=item.style==='clean'?'500':'800'; return '<span tabindex="0" class="fx-story-stage-photo-text" data-story-text-move="' + index + '" style="left:' + (item.x*100) + '%;top:' + (item.y*100) + '%;color:' + esc(item.color||'#fff') + ';font-family:' + family + ';font-weight:' + weight + ';font-size:calc(clamp(18px,5vw,32px) * ' + (item.size||1) + ');transform:translate(-50%,-50%) rotate(' + (item.rotation||0) + 'deg)">' + esc(item.text) + '<span class="fx-story-overlay-controls"><button type="button" data-story-photo-text-size="-0.1" data-story-photo-text-index="' + index + '" aria-label="Smaller text">−</button><button type="button" data-story-photo-text-size="0.1" data-story-photo-text-index="' + index + '" aria-label="Larger text">＋</button><button type="button" data-story-photo-text-rotate data-story-photo-text-index="' + index + '" aria-label="Rotate text">↻</button><button type="button" data-story-remove-photo-text="' + index + '" aria-label="Remove text">×</button></span></span>'; }).join('');
      var doodle = kind === 'image' ? '<canvas class="fx-story-doodle-canvas" data-story-doodle-canvas aria-label="Draw on your photo"></canvas>' : '';
      var controls = '<nav class="fx-story-media-tools" aria-label="Story editing tools"><button type="button" data-story-edit-action="sticker"><span>☻</span><b>Stickers</b></button><button type="button" data-story-edit-action="text"><span>Aa</span><b>Text</b></button><button type="button" data-story-edit-action="music"><span>♫</span><b>Music</b></button><button type="button" data-story-edit-action="effects"><span>✧</span><b>Effects</b></button><button type="button" data-story-edit-action="emotions"><span>☺</span><b>Emotions</b></button><button type="button" data-story-edit-action="doodle" class="' + (state.doodleMode ? 'is-active' : '') + '"><span>〰</span><b>Doodle</b></button></nav>';
      var doodleControls = kind === 'image' ? '<div class="fx-story-doodle-controls" data-story-doodle-controls ' + (state.doodleMode ? '' : 'hidden') + '><b>Draw</b><button type="button" data-story-doodle-color="#FFFFFF" class="is-active" aria-label="White pen"></button><button type="button" data-story-doodle-color="#C7A2E5" aria-label="Lavender pen"></button><button type="button" data-story-doodle-color="#FF9DC8" aria-label="Pink pen"></button><button type="button" data-story-doodle-color="#FFDDAA" aria-label="Gold pen"></button><button type="button" data-story-doodle-clear>Clear</button></div>' : '';
      stage.innerHTML = '<div class="fx-story-media-stage fx-story-media-stage-editing"><div class="fx-story-media-art">' + media + stickers + textLayers + doodle + (state.text ? '<div class="fx-story-media-caption">' + esc(state.text) + '</div>' : '') + '</div>' + controls + doodleControls + '</div>';
      if (kind === 'image') bindDoodleCanvas();
      bindOverlayDragging();
      strip.hidden = !state.files.length; strip.innerHTML = state.files.map(function (item, index) { var thumb = objectUrl(item); return '<div class="fx-story-file-thumb-wrap"><button type="button" class="fx-story-file-thumb' + (index === state.previewIndex ? ' is-active' : '') + '" data-story-file-index="' + index + '" aria-label="Preview selected item ' + (index+1) + '">' + (item.type.indexOf('video/') === 0 ? '<span>▶</span>' : '<img src="' + thumb + '" alt="">') + '</button><div class="fx-story-file-thumb-actions"><button type="button" data-story-file-move="-1" data-story-file-index="' + index + '" ' + (index===0?'disabled':'') + ' aria-label="Move item earlier">←</button><button type="button" data-story-file-move="1" data-story-file-index="' + index + '" ' + (index===state.files.length-1?'disabled':'') + ' aria-label="Move item later">→</button><button type="button" data-story-file-remove="' + index + '" aria-label="Remove this item">×</button></div></div>'; }).join('') + '<button type="button" class="fx-story-remove-files" data-story-remove-files aria-label="Remove all selected media">×</button>';
      count.textContent = state.files.length === 1 ? '1 item selected' : state.files.length + ' items selected';
    }
    layer.querySelector('[data-story-caption]').value = state.text || '';
    updateShareButton(); renderMusic(); syncHistoryButtons();
  }
  function renderMusic() {
    var host = layer && layer.querySelector('[data-story-music-attached]'); if (!host || !state) return;
    if (!state.track) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false; host.innerHTML = '<span>♫</span><span class="fx-story-music-track-copy"><b>' + esc(state.track.title) + '</b><small>' + esc(state.track.artist || 'Frnxup Music Library') + '</small></span><button type="button" data-story-change-music>Change</button><button type="button" data-story-remove-music aria-label="Remove music">×</button>';
  }
  function updateShareButton() {
    if (!layer || !state) return;
    var button = layer.querySelector('[data-story-share]');
    var ready = !!(state.files.length || (state.text || '').trim());
    button.disabled = !ready || state.busy;
    button.textContent = state.busy ? 'Publishing…' : 'Share now ➜';
    var textShare = layer.querySelector('[data-story-text-share]'); if (textShare) textShare.disabled = !ready || state.busy;
    var previewShare = layer.querySelector('[data-story-preview-share]'); if (previewShare) previewShare.disabled = !ready || state.busy;
    syncHistoryButtons();
  }
  function audienceName() { return state.audience === 'public' ? 'Public' : state.audience === 'private' ? 'Only you' : 'Friends'; }
  function updateAudienceSummary() { layer.querySelector('[data-story-audience-summary]').textContent = audienceName() + ' can view'; }
  function openAudience() {
    if (!state) return;
    layer.querySelectorAll('input[name="fx-story-audience"]').forEach(function (input) { input.checked = input.value === state.audience; });
    layer.querySelector('[data-story-audience-sheet]').hidden = false;
  }
  function saveAudience() { var chosen = layer.querySelector('input[name="fx-story-audience"]:checked'); if (chosen) state.audience = chosen.value; layer.querySelector('[data-story-audience-sheet]').hidden = true; updateAudienceSummary(); }

  function snapshotState() {
    return {files:state.files.slice(),previewIndex:state.previewIndex,edits:JSON.parse(JSON.stringify(state.edits||[])),text:state.text,background:state.background,backgroundIndex:state.backgroundIndex,track:state.track,audience:state.audience,textFont:state.textFont,textAlign:state.textAlign,photoBackgroundFile:state.photoBackgroundFile||null};
  }
  function restoreSnapshot(snapshot) {
    revokeUrls(); state.files=snapshot.files.slice(); state.previewIndex=snapshot.previewIndex; state.edits=snapshot.edits||[]; state.text=snapshot.text||''; state.background=snapshot.background||backgrounds[0].value; state.backgroundIndex=snapshot.backgroundIndex||0; state.track=snapshot.track||null; state.audience=snapshot.audience||'friends'; state.textFont=snapshot.textFont||'bold'; state.textAlign=snapshot.textAlign||'center'; state.photoBackgroundFile=snapshot.photoBackgroundFile||null; state.textBackgroundUrl=state.photoBackgroundFile?objectUrl(state.photoBackgroundFile):''; state.doodleMode=false; state.activeStroke=null;
    layer.querySelector('[data-story-caption]').value=state.text; layer.querySelector('[data-story-text]').value=state.text; layer.querySelector('[data-story-text-font]').value=state.textFont; layer.querySelectorAll('[data-story-text-align]').forEach(function(b){b.classList.toggle('is-active',b.getAttribute('data-story-text-align')===state.textAlign);});
    layer.querySelector('.fx-story-creator-shell').hidden=false; layer.querySelector('[data-story-text-editor]').hidden=true; renderStage(); updateTextCanvas(); updateAudienceSummary();
  }
  function pushHistory() {
    if (!state || state.restoringHistory) return;
    state.history=state.history||[]; state.future=state.future||[]; state.history.push(snapshotState()); if(state.history.length>30)state.history.shift(); state.future=[]; syncHistoryButtons();
  }
  function syncHistoryButtons() {
    if(!layer||!state)return; var undo=layer.querySelector('[data-story-undo]'),redo=layer.querySelector('[data-story-redo]'); if(undo)undo.disabled=!(state.history&&state.history.length); if(redo)redo.disabled=!(state.future&&state.future.length);
  }
  function undoEdit() { if(!state||!state.history||!state.history.length)return; state.future.push(snapshotState()); var previous=state.history.pop(); restoreSnapshot(previous); syncHistoryButtons(); }
  function redoEdit() { if(!state||!state.future||!state.future.length)return; state.history.push(snapshotState()); var next=state.future.pop(); restoreSnapshot(next); syncHistoryButtons(); }
  function moveStoryFile(index,delta) {
    if(!state||index<0||index>=state.files.length)return; var target=index+delta; if(target<0||target>=state.files.length)return; pushHistory(); var current=state.previewIndex; var file=state.files[index],edit=state.edits[index]; state.files[index]=state.files[target]; state.files[target]=file; state.edits[index]=state.edits[target]; state.edits[target]=edit; if(current===index)state.previewIndex=target; else if(current===target)state.previewIndex=index; renderStage();
  }
  function removeStoryFile(index) {
    if(!state||index<0||index>=state.files.length)return; pushHistory(); state.files.splice(index,1); state.edits.splice(index,1); if(state.previewIndex>index)state.previewIndex--; else if(state.previewIndex===index)state.previewIndex=Math.max(0,index-1); state.doodleMode=false; state.activeStroke=null; if(state.photoBackgroundFile&&!state.files.includes(state.photoBackgroundFile)){state.photoBackgroundFile=null;state.textBackgroundUrl='';} renderStage();
  }
  function openPreview() {
    if(!state)return; var text=(state.text||layer.querySelector('[data-story-caption]').value||'').trim(); if(!state.files.length&&!text){toast('Add a photo, video or text before previewing.');return;} renderPreview(); layer.querySelector('[data-story-preview-sheet]').hidden=false;
  }
  function closePreview() { if(layer)layer.querySelector('[data-story-preview-sheet]').hidden=true; }
  function renderPreview() {
    var host=layer.querySelector('[data-story-preview-slides]'),items=state.files.slice(),text=(state.text||'').trim(),caption=(layer.querySelector('[data-story-caption]').value||'').trim();
    if(!items.length)host.innerHTML='<article class="fx-story-preview-card fx-story-preview-text-card" style="background:' + (state.background||backgrounds[0].value) + '"><b>' + esc(text) + '</b></article>';
    else host.innerHTML=items.map(function(file,index){var url=objectUrl(file),kind=file.type.indexOf('video/')===0?'video':'image',edit=state.edits[index]||{effectIndex:0,stickers:[],textLayers:[],strokes:[]},filter=kind==='image'?(photoEffects[edit.effectIndex||0].filter||'none'):'none';var media=kind==='video'?'<video src="'+url+'" controls playsinline muted></video>':'<img src="'+url+'" alt="Story preview" style="filter:'+filter+'">';var stickers=(edit.stickers||[]).map(function(item){return '<span class="fx-story-preview-sticker" style="left:'+item.x*100+'%;top:'+item.y*100+'%;transform:translate(-50%,-50%) rotate('+(item.rotation||0)+'deg) scale('+(item.size||1)+')">'+esc(item.symbol)+'</span>';}).join('');var texts=(edit.textLayers||[]).map(function(item){return '<span class="fx-story-preview-text-layer" style="left:'+item.x*100+'%;top:'+item.y*100+'%;color:'+esc(item.color||'#fff')+';transform:translate(-50%,-50%) rotate('+(item.rotation||0)+'deg) scale('+(item.size||1)+')">'+esc(item.text)+'</span>';}).join('');return '<article class="fx-story-preview-card"><div class="fx-story-preview-art">'+media+stickers+texts+(text?'<div class="fx-story-preview-caption">'+esc(text)+'</div>':'')+'</div><small>Story '+(index+1)+' of '+items.length+'</small></article>';}).join('');
    if(caption&&!text)host.insertAdjacentHTML('beforeend','<p class="fx-story-preview-caption-note">'+esc(caption)+'</p>');
    layer.querySelector('[data-story-preview-count]').textContent=items.length?items.length+' slides': 'Text story';
  }

  var draftDbPromise=null;
  function draftDb() {
    if(!window.indexedDB)return Promise.reject(new Error('Saved drafts are not supported by this browser.'));
    if(draftDbPromise)return draftDbPromise;
    draftDbPromise=new Promise(function(resolve,reject){var request=indexedDB.open('frnxup-story-drafts',1);request.onupgradeneeded=function(){var db=request.result;if(!db.objectStoreNames.contains('drafts'))db.createObjectStore('drafts',{keyPath:'id'});};request.onsuccess=function(){resolve(request.result);};request.onerror=function(){reject(request.error||new Error('Draft storage could not be opened.'));};});return draftDbPromise;
  }
  function withDraftStore(mode,action) { return draftDb().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction('drafts',mode),store=tx.objectStore('drafts'),request=action(store);request.onsuccess=function(){resolve(request.result);};request.onerror=function(){reject(request.error||new Error('Draft storage failed.'));};tx.onabort=function(){reject(tx.error||new Error('Draft storage failed.'));};});}); }
  function saveDraft() {
    if(!state||state.busy)return;var text=(state.text||layer.querySelector('[data-story-caption]').value||'').trim();if(!state.files.length&&!text&&!state.track){toast('Add something to your story before saving a draft.');return;}
    var id=state.draftId||('story-'+Date.now()+'-'+Math.random().toString(36).slice(2,8));var record={id:id,userId:FX.user.id,savedAt:Date.now(),mode:state.mode,pageId:state.pageId,pageName:state.pageName,text:text,audience:state.audience,background:state.background,backgroundIndex:state.backgroundIndex,track:state.track,photoBackgroundIndex:state.photoBackgroundFile?state.files.indexOf(state.photoBackgroundFile):-1,files:state.files.map(function(file){return {name:file.name||'story-media',type:file.type||'application/octet-stream',lastModified:file.lastModified||Date.now(),blob:file.slice(0,file.size,file.type)};}),edits:JSON.parse(JSON.stringify(state.edits||[]))};
    toast('Saving your story draft…');withDraftStore('readwrite',function(store){return store.put(record);}).then(function(){if(state)state.draftId=id;toast('Story draft saved on this device.');}).catch(function(error){toast(error&&error.message?error.message:'Your draft could not be saved.');});
  }
  function readAllDrafts() {
    return draftDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('drafts', 'readonly'), store = tx.objectStore('drafts');
        if (typeof store.getAll === 'function') {
          var allRequest = store.getAll();
          allRequest.onsuccess = function () { resolve(allRequest.result || []); };
          allRequest.onerror = function () { reject(allRequest.error || new Error('Draft storage failed.')); };
        } else {
          var records = [], cursorRequest = store.openCursor();
          cursorRequest.onsuccess = function () {
            var cursor = cursorRequest.result;
            if (cursor) { records.push(cursor.value); cursor.continue(); }
            else resolve(records);
          };
          cursorRequest.onerror = function () { reject(cursorRequest.error || new Error('Draft storage failed.')); };
        }
        tx.onabort = function () { reject(tx.error || new Error('Draft storage failed.')); };
      });
    });
  }
  function openDrafts() {
    var sheet = layer.querySelector('[data-story-drafts-sheet]'); sheet.hidden = false;
    var host = layer.querySelector('[data-story-draft-list]'); host.innerHTML = '<small>Loading saved drafts…</small>';
    readAllDrafts().then(function (rows) {
      rows = (rows || []).filter(function (item) { return item.userId === FX.user.id && item.mode === state.mode && (state.mode !== 'page' || item.pageId === state.pageId); }).sort(function (a, b) { return b.savedAt - a.savedAt; });
      host.innerHTML = rows.length ? rows.map(function (item) {
        var label = (item.text || '').slice(0, 65) || (item.files && item.files.length ? item.files.length + ' media item(s)' : 'Music story');
        return '<article class="fx-story-draft-card"><div><b>' + esc(label) + '</b><small>' + new Date(item.savedAt).toLocaleString() + ' · ' + (item.files || []).length + ' media</small></div><button type="button" data-story-draft-load="' + esc(item.id) + '">Open</button><button type="button" data-story-draft-delete="' + esc(item.id) + '" aria-label="Delete draft">×</button></article>';
      }).join('') : '<p class="fx-story-drafts-empty">No saved drafts yet. Save your story to continue later.</p>';
    }).catch(function (error) { host.innerHTML = '<p class="fx-story-drafts-empty">' + esc(error && error.message ? error.message : 'Saved drafts could not be loaded.') + '</p>'; });
  }
  function loadDraft(id) { withDraftStore('readonly',function(store){return store.get(id);}).then(function(record){if(!record||!state||record.userId!==FX.user.id||(record.mode==='page'&&record.pageId!==state.pageId)){toast('This draft is not available for the current account or Page.');return;}revokeUrls();state.mode=record.mode||'personal';state.pageId=record.pageId||null;state.pageName=record.pageName||'';state.text=record.text||'';state.audience=record.audience||'friends';state.background=record.background||backgrounds[0].value;state.backgroundIndex=record.backgroundIndex||0;state.track=record.track||null;state.files=(record.files||[]).map(function(item){try{return new File([item.blob],item.name,{type:item.type,lastModified:item.lastModified});}catch(_){var blob=item.blob;blob.name=item.name;return blob;}});state.previewIndex=0;state.edits=record.edits||[];state.photoBackgroundFile=record.photoBackgroundIndex>=0?state.files[record.photoBackgroundIndex]||null:null;state.textBackgroundUrl=state.photoBackgroundFile?objectUrl(state.photoBackgroundFile):'';state.draftId=record.id;state.history=[];state.future=[];layer.querySelector('[data-story-drafts-sheet]').hidden=true;layer.querySelector('[data-story-text]').value=state.text;layer.querySelector('[data-story-caption]').value=state.text;layer.querySelector('.fx-story-creator-shell').hidden=false;layer.querySelector('[data-story-text-editor]').hidden=true;renderStage();updateTextCanvas();updateAudienceSummary();toast('Draft opened. Continue editing your story.');}).catch(function(error){toast(error&&error.message?error.message:'This draft could not be opened.');}); }
  function deleteDraft(id) { withDraftStore('readwrite',function(store){return store.delete(id);}).then(function(){openDrafts();toast('Draft deleted.');}).catch(function(){toast('This draft could not be deleted.');}); }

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
      if (state && state.draftId) withDraftStore('readwrite',function(store){return store.delete(state.draftId);}).catch(function(){});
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
