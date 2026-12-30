(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const conversationId = new URLSearchParams(location.search).get('id');
  const mediaBucket = 'frnxup-media';
  const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
  const THEMES = [
    { id: 'lavender-bloom', name: 'Frnxup Signature', background: 'url("/Asset/frnxup-default-chat-wallpaper.jpg")' },
    { id: 'midnight-neon', name: 'Midnight Neon', background: 'radial-gradient(circle at 78% 18%,rgba(255,40,158,.52),transparent 31%),linear-gradient(145deg,#080d26 0%,#241047 54%,#40145d 100%)' },
    { id: 'ocean-glass', name: 'Ocean Glass', background: 'radial-gradient(circle at 20% 18%,rgba(255,255,255,.55),transparent 26%),linear-gradient(145deg,#dff8ff 0%,#91d9f5 48%,#c2eaff 100%)' },
    { id: 'sunset-glow', name: 'Sunset Glow', background: 'radial-gradient(circle at 80% 16%,rgba(255,239,170,.76),transparent 28%),linear-gradient(155deg,#ffd4ae 0%,#f68aa5 52%,#a958aa 100%)' },
    { id: 'emerald-garden', name: 'Emerald Garden', background: 'radial-gradient(circle at 22% 22%,rgba(179,255,205,.42),transparent 30%),linear-gradient(145deg,#dff6e7 0%,#8cc8a5 55%,#e8fff1 100%)' },
    { id: 'rose-petal', name: 'Rose Petal', background: 'radial-gradient(circle at 22% 24%,rgba(255,255,255,.68),transparent 27%),linear-gradient(145deg,#fff0f4 0%,#f6bfd0 52%,#ffe7ef 100%)' },
    { id: 'carbon-gold', name: 'Carbon Gold', background: 'repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 2px,transparent 2px 16px),linear-gradient(145deg,#16171c 0%,#34313a 58%,#6b512d 100%)' },
    { id: 'cosmic-blue', name: 'Cosmic Blue', background: 'radial-gradient(circle at 72% 22%,rgba(111,179,255,.62),transparent 24%),radial-gradient(circle at 22% 80%,rgba(109,80,211,.52),transparent 33%),linear-gradient(145deg,#071a42 0%,#163d83 54%,#171b56 100%)' },
    { id: 'soft-hearts', name: 'Soft Hearts', background: 'radial-gradient(circle at 20% 20%,rgba(255,255,255,.75),transparent 27%),linear-gradient(145deg,#fff1f8 0%,#f8c8e2 52%,#f5e3ff 100%)' },
    { id: 'forest-mist', name: 'Forest Mist', background: 'radial-gradient(circle at 80% 14%,rgba(222,244,212,.52),transparent 28%),linear-gradient(145deg,#dce8d3 0%,#93a88b 54%,#e4eddb 100%)' },
    { id: 'tropical-shore', name: 'Tropical Shore', background: 'radial-gradient(ellipse at 18% 24%,rgba(255,255,255,.7),transparent 27%),linear-gradient(165deg,#c9f3f2 0%,#8fd4d8 48%,#f5e6c8 100%)' },
    { id: 'city-lights', name: 'City Lights', background: 'radial-gradient(circle at 14% 24%,rgba(255,215,130,.46),transparent 4%),radial-gradient(circle at 76% 18%,rgba(255,202,113,.5),transparent 5%),linear-gradient(145deg,#101a37 0%,#35446c 56%,#1e2445 100%)' },
    { id: 'blue-wave', name: 'Blue Wave', background: 'radial-gradient(ellipse at 12% 100%,rgba(255,255,255,.55),transparent 35%),linear-gradient(145deg,#e7f5ff 0%,#8dbdf0 54%,#d5e9ff 100%)' },
    { id: 'ruby-rose', name: 'Ruby Rose', background: 'radial-gradient(circle at 82% 15%,rgba(255,190,190,.45),transparent 25%),linear-gradient(145deg,#4b0c26 0%,#9f244b 52%,#e46d7e 100%)' },
    { id: 'golden-hour', name: 'Golden Hour', background: 'radial-gradient(circle at 78% 20%,rgba(255,255,220,.75),transparent 30%),linear-gradient(145deg,#fff0c2 0%,#f2c36b 52%,#e28b43 100%)' }
  ];
  const COLORS = [
    { name: 'Frnxup purple', value: '#7027C8' }, { name: 'Blue', value: '#2475E8' },
    { name: 'Teal', value: '#0C9C9A' }, { name: 'Green', value: '#32A852' },
    { name: 'Amber', value: '#E59A16' }, { name: 'Coral', value: '#EF593D' },
    { name: 'Red', value: '#E7354D' }, { name: 'Pink', value: '#D92A91' },
    { name: 'Violet', value: '#9C55D7' }, { name: 'Cyan', value: '#22AFC8' },
    { name: 'Indigo', value: '#3456C7' }, { name: 'Gold', value: '#C58A18' },
    { name: 'Brown', value: '#92604A' }, { name: 'Slate', value: '#667085' }
  ];
  const FONT_STYLES = [
    { id: 'system', name: 'System Default', family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
    { id: 'roboto', name: 'Roboto', family: 'Roboto, "Arial", sans-serif' },
    { id: 'inter', name: 'Inter', family: 'Inter, system-ui, sans-serif' },
    { id: 'arial', name: 'Arial', family: 'Arial, Helvetica, sans-serif' },
    { id: 'segoe', name: 'Segoe UI', family: '"Segoe UI", Tahoma, sans-serif' },
    { id: 'verdana', name: 'Verdana', family: 'Verdana, Geneva, sans-serif' },
    { id: 'trebuchet', name: 'Trebuchet MS', family: '"Trebuchet MS", Arial, sans-serif' },
    { id: 'georgia', name: 'Georgia', family: 'Georgia, "Times New Roman", serif' },
    { id: 'times', name: 'Times New Roman', family: '"Times New Roman", Times, serif' },
    { id: 'courier', name: 'Courier New', family: '"Courier New", Courier, monospace' }
  ];
  const FONT_SIZES = [
    { id: 'very-small', name: 'Very small', value: 11 },
    { id: 'small', name: 'Small', value: 12 },
    { id: 'normal', name: 'Normal', value: 14 },
    { id: 'large', name: 'Large', value: 16 },
    { id: 'very-large', name: 'Very large', value: 18 },
    { id: 'extra-large', name: 'Extra large', value: 20 }
  ];
  function activeFont() { return FONT_STYLES.find(font => font.id === state.fontFamily) || FONT_STYLES[0]; }
  function activeFontSize() { return FONT_SIZES.find(size => size.id === state.fontSize) || FONT_SIZES[2]; }
  function localFontPreferenceKey() { return `frnxup:chat-font-preferences:v1:${state.user?.id || 'guest'}:${conversationId || 'none'}`; }
  function readLocalFontPreferences() {
    try { return JSON.parse(localStorage.getItem(localFontPreferenceKey()) || '{}'); } catch (_) { return {}; }
  }
  function writeLocalFontPreferences() {
    try { localStorage.setItem(localFontPreferenceKey(), JSON.stringify({ font_family: state.fontFamily, font_size: state.fontSize })); } catch (_) {}
  }

  const state = {
    user: null, themeId: 'lavender-bloom', color: '#7027C8', backgroundPath: null,
    fontFamily: 'system', fontSize: 'normal',
    backgroundUrl: '', photoFile: null, objectUrl: '', x: 50, y: 50, scale: 100, dim: 16,
    oldBackgroundPath: null, imageWidth: 0, imageHeight: 0, customMode: false, saving: false, loaded: false
  };

  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '');
    return { r: parseInt(clean.slice(0, 2), 16), g: parseInt(clean.slice(2, 4), 16), b: parseInt(clean.slice(4, 6), 16) };
  }
  function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    const factor = 1 - amount;
    return '#' + [rgb.r, rgb.g, rgb.b].map(value => Math.max(0, Math.min(255, Math.round(value * factor))).toString(16).padStart(2, '0')).join('');
  }
  function activeTheme() { return THEMES.find(theme => theme.id === state.themeId) || THEMES[0]; }
  function status(message, isError = false) {
    const host = $('#fx-chat-appearance-status');
    if (!host) return;
    host.textContent = message || '';
    host.classList.toggle('is-error', !!isError);
  }
  function renderThemeChoices() {
    const host = $('#fx-chat-theme-grid');
    if (!host) return;
    host.innerHTML = THEMES.map((theme, index) => `
      <button type="button" class="fx-appearance-theme${!state.customMode && state.themeId === theme.id ? ' is-selected' : ''}" data-theme-id="${theme.id}" role="option" aria-selected="${!state.customMode && state.themeId === theme.id}" aria-label="${theme.name}">
        <span class="fx-appearance-theme-art" style="background:${theme.background}"></span>
        <span class="fx-appearance-theme-name">${theme.name}</span><span class="fx-appearance-theme-number">${index + 1}</span>
        <span class="fx-appearance-selected-mark" aria-hidden="true">✓</span>
      </button>`).join('');
  }
  function renderColorChoices() {
    const host = $('#fx-chat-color-grid');
    if (!host) return;
    host.innerHTML = COLORS.map(color => `
      <button type="button" class="fx-appearance-color${state.color.toLowerCase() === color.value.toLowerCase() ? ' is-selected' : ''}" data-color="${color.value}" style="--swatch:${color.value}" role="option" aria-selected="${state.color.toLowerCase() === color.value.toLowerCase()}" aria-label="${color.name}" title="${color.name}"><span aria-hidden="true">✓</span></button>`).join('');
  }
  function setThemeControls() {
    const custom = !!(state.customMode || state.photoFile || state.backgroundPath);
    $('#fx-chat-photo-controls').hidden = !custom;
    $('#fx-chat-photo-x').value = String(state.x);
    $('#fx-chat-photo-y').value = String(state.y);
    $('#fx-chat-photo-scale').value = String(state.scale);
    $('#fx-chat-photo-dim').value = String(state.dim);
    $('#fx-chat-custom-photo').classList.toggle('is-selected', custom);
  }
  function rememberImageDimensions(url) {
    state.imageWidth = 0; state.imageHeight = 0;
    if (!url) return;
    const image = new Image();
    image.onload = () => {
      if (state.backgroundUrl !== url) return;
      state.imageWidth = image.naturalWidth || image.width;
      state.imageHeight = image.naturalHeight || image.height;
      applyPreview();
    };
    image.src = url;
  }
  function backgroundSizeFor(element, fallback) {
    if (!state.backgroundUrl || !state.imageWidth || !state.imageHeight || !element) return fallback;
    const width = Math.max(1, element.clientWidth);
    const height = Math.max(1, element.clientHeight);
    const cover = Math.max(width / state.imageWidth, height / state.imageHeight) * (state.scale / 100);
    return `${Math.ceil(state.imageWidth * cover)}px ${Math.ceil(state.imageHeight * cover)}px`;
  }
  function wallpaperImage() {
    if (!state.backgroundUrl) return '';
    const safeUrl = JSON.stringify(state.backgroundUrl);
    const overlay = Math.max(0, Math.min(0.65, Number(state.dim) / 100));
    return `linear-gradient(rgba(20,12,34,${overlay}),rgba(20,12,34,${overlay})),url(${safeUrl})`;
  }
  function applyPreview() {
    const card = $('#chat-card');
    const messages = $('#chat-messages');
    const preview = $('#fx-chat-appearance-preview');
    if (!card || !messages) return;
    const color = state.color || '#7027C8';
    const background = activeTheme().background;
    card.classList.add('fx-has-chat-appearance');
    card.style.setProperty('--fx-chat-accent', color);
    card.style.setProperty('--fx-chat-accent-dark', shade(color, 0.2));
    card.style.setProperty('--fx-chat-accent-soft', `${color}20`);
    card.style.setProperty('--fx-chat-outgoing-text', '#ffffff');
    card.style.setProperty('--fx-chat-font-family', activeFont().family);
    card.style.setProperty('--fx-chat-font-size', `${activeFontSize().value}px`);
    card.dataset.chatTheme = state.themeId;
    card.dataset.chatFontFamily = state.fontFamily;
    card.dataset.chatFontSize = state.fontSize;
    if (preview) {
      preview.style.fontFamily = activeFont().family;
      preview.style.fontSize = `${activeFontSize().value}px`;
    }
    const fontFamilyControl = $('#fx-chat-font-family');
    const fontSizeControl = $('#fx-chat-font-size');
    if (fontFamilyControl) fontFamilyControl.value = state.fontFamily;
    if (fontSizeControl) fontSizeControl.value = state.fontSize;
    messages.style.backgroundImage = state.backgroundUrl ? wallpaperImage() : background;
    messages.style.backgroundColor = '#4B0AB8';
    messages.style.backgroundSize = backgroundSizeFor(messages, 'cover');
    messages.style.backgroundPosition = state.backgroundUrl ? `${state.x}% ${state.y}%` : 'center';
    messages.style.backgroundRepeat = 'no-repeat';
    if (preview) {
      preview.style.backgroundImage = state.backgroundUrl ? wallpaperImage() : background;
      preview.style.backgroundSize = backgroundSizeFor(preview, 'cover');
      preview.style.backgroundPosition = `${state.x}% ${state.y}%`;
      preview.style.setProperty('--fx-preview-color', color);
      preview.style.setProperty('--fx-preview-color-dark', shade(color, 0.2));
    }
    document.querySelectorAll('#chat-messages .message-bubble.mine').forEach(bubble => {
      bubble.style.background = `linear-gradient(135deg,${color},${shade(color, 0.2)})`;
      bubble.style.color = '#fff';
    });
  }
  function resetBubbleInlineStyles() {
    document.querySelectorAll('#chat-messages .message-bubble.mine').forEach(bubble => {
      bubble.style.removeProperty('background');
      bubble.style.removeProperty('color');
    });
  }
  async function loadCurrentPreferences() {
    status('Loading your saved chat appearance…');
    let result = await FX.client.from('conversation_chat_preferences')
      .select('theme_id,color_hex,background_path,background_position_x,background_position_y,background_scale,background_dim,font_family,font_size')
      .eq('conversation_id', conversationId).eq('user_id', state.user.id).maybeSingle();
    let fontColumnsAvailable = true;
    if (result.error && /font_family|font_size|schema cache|column .* does not exist/i.test(result.error.message || '')) {
      fontColumnsAvailable = false;
      result = await FX.client.from('conversation_chat_preferences')
        .select('theme_id,color_hex,background_path,background_position_x,background_position_y,background_scale,background_dim')
        .eq('conversation_id', conversationId).eq('user_id', state.user.id).maybeSingle();
    }
    const { data, error } = result;
    if (error) throw error;
    const localFonts = readLocalFontPreferences();
    state.fontFamily = (fontColumnsAvailable && data?.font_family) || localFonts.font_family || 'system';
    state.fontSize = (fontColumnsAvailable && data?.font_size) || localFonts.font_size || 'normal';
    if (!FONT_STYLES.some(font => font.id === state.fontFamily)) state.fontFamily = 'system';
    if (!FONT_SIZES.some(size => size.id === state.fontSize)) state.fontSize = 'normal';
    state.themeId = data?.theme_id || 'lavender-bloom';
    state.color = data?.color_hex || '#7027C8';
    state.backgroundPath = data?.background_path || null;
    state.oldBackgroundPath = state.backgroundPath;
    state.customMode = !!state.backgroundPath;
    state.x = Number(data?.background_position_x ?? 50);
    state.y = Number(data?.background_position_y ?? 50);
    state.scale = Number(data?.background_scale ?? 100);
    state.dim = Number(data?.background_dim ?? 16);
    state.photoFile = null;
    state.backgroundUrl = '';
    if (state.backgroundPath) {
      const { data: signed, error: signedError } = await FX.client.storage.from(mediaBucket).createSignedUrl(state.backgroundPath, 3600);
      if (signedError) throw signedError;
      state.backgroundUrl = signed.signedUrl;
      rememberImageDimensions(state.backgroundUrl);
    } else { state.imageWidth = 0; state.imageHeight = 0; }
    state.loaded = true;
    renderThemeChoices(); renderColorChoices(); setThemeControls(); applyPreview();
    status('Your changes are ready to preview.');
  }
  function openPanel() {
    const panel = $('#fx-chat-appearance-panel');
    if (!panel) return;
    panel.hidden = false;
    document.body.classList.add('fx-chat-appearance-open');
    const menu = $('#chat-settings-menu');
    if (menu) menu.hidden = true;
    const menuTrigger = $('#chat-settings-trigger');
    if (menuTrigger) menuTrigger.setAttribute('aria-expanded', 'false');
    if (!state.loaded) {
      loadCurrentPreferences().catch(error => {
        status(error.message || 'Could not load your chat appearance settings.', true);
        if (window.FX?.toast) FX.toast(error.message || 'Could not load chat appearance settings.');
      });
    }
    $('#fx-chat-appearance-close')?.focus();
  }
  function closePanel() {
    const panel = $('#fx-chat-appearance-panel');
    if (panel) panel.hidden = true;
    document.body.classList.remove('fx-chat-appearance-open');
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = ''; state.photoFile = null;
    if (state.loaded) {
      loadCurrentPreferences().catch(() => { resetBubbleInlineStyles(); });
    }
    $('#chat-settings-trigger')?.focus();
  }
  function resetDraft() {
    if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = ''; state.photoFile = null; state.backgroundUrl = ''; state.backgroundPath = null; state.imageWidth = 0; state.imageHeight = 0;
    state.customMode = false; state.themeId = 'lavender-bloom'; state.color = '#7027C8'; state.fontFamily = 'system'; state.fontSize = 'normal'; state.x = 50; state.y = 50; state.scale = 100; state.dim = 16;
    renderThemeChoices(); renderColorChoices(); setThemeControls(); applyPreview();
    status('Default appearance selected. Save changes to apply it.');
  }
  async function compressImage(file) {
    let bitmap = null;
    try {
      if ('createImageBitmap' in window) {
        try { bitmap = await createImageBitmap(file); } catch (_) { bitmap = null; }
      }
      if (!bitmap) {
        bitmap = await new Promise((resolve, reject) => {
          const image = new Image();
          const tempUrl = URL.createObjectURL(file);
          image.onload = () => { URL.revokeObjectURL(tempUrl); resolve(image); };
          image.onerror = () => { URL.revokeObjectURL(tempUrl); reject(new Error('This image could not be opened.')); };
          image.src = tempUrl;
        });
      }
      const maxSide = 1800;
      const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
      canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image editing is not supported in this browser.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.84));
      if (!blob) throw new Error('The selected image could not be prepared.');
      const outputType = blob.type && /^image\//i.test(blob.type) ? blob.type : 'image/jpeg';
      const extension = outputType === 'image/jpeg' ? 'jpg' : outputType.split('/')[1] || 'jpg';
      return new File([blob], `chat-background-${Date.now()}.${extension}`, { type: outputType });
    } finally { if (bitmap && typeof bitmap.close === 'function') bitmap.close(); }
  }
  async function savePreferences() {
    if (state.saving) return;
    state.saving = true;
    const saveButton = $('#fx-chat-appearance-save');
    saveButton.disabled = true;
    saveButton.textContent = 'Saving…';
    let uploadedPath = null;
    try {
      if (!state.user || !conversationId) throw new Error('Open a conversation while signed in to save its appearance.');
      if (state.photoFile) {
        status('Preparing your gallery photo…');
        const prepared = await compressImage(state.photoFile);
        const extension = prepared.type === 'image/jpeg' ? 'jpg' : prepared.type.split('/')[1] || 'jpg';
        const path = `${state.user.id}/chat-backgrounds/${conversationId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
        const { error: uploadError } = await FX.client.storage.from(mediaBucket).upload(path, prepared, { contentType: prepared.type, cacheControl: '3600', upsert: false });
        if (uploadError) throw uploadError;
        uploadedPath = path;
        state.backgroundPath = path;
      }
      const payload = {
        conversation_id: conversationId, user_id: state.user.id, theme_id: state.themeId,
        color_hex: state.color, background_path: state.backgroundPath,
        background_position_x: state.x, background_position_y: state.y,
        background_scale: state.scale, background_dim: state.dim,
        font_family: state.fontFamily, font_size: state.fontSize,
        updated_at: new Date().toISOString()
      };
      let saveResult = await FX.client.from('conversation_chat_preferences').upsert(payload, { onConflict: 'conversation_id,user_id' });
      let fontSavedToDatabase = true;
      if (saveResult.error && /font_family|font_size|schema cache|column .* does not exist/i.test(saveResult.error.message || '')) {
        fontSavedToDatabase = false;
        delete payload.font_family; delete payload.font_size;
        saveResult = await FX.client.from('conversation_chat_preferences').upsert(payload, { onConflict: 'conversation_id,user_id' });
      }
      if (saveResult.error) throw saveResult.error;
      writeLocalFontPreferences();
      const oldPath = state.oldBackgroundPath;
      if (oldPath && oldPath !== state.backgroundPath) {
        try { await FX.client.storage.from(mediaBucket).remove([oldPath]); } catch (_) {}
      }
      state.oldBackgroundPath = state.backgroundPath;
      state.photoFile = null;
      if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = '';
      state.customMode = !!state.backgroundPath;
      if (state.backgroundPath) {
        const { data: signed, error: signedError } = await FX.client.storage.from(mediaBucket).createSignedUrl(state.backgroundPath, 3600);
        if (!signedError && signed?.signedUrl) {
          state.backgroundUrl = signed.signedUrl;
          rememberImageDimensions(state.backgroundUrl);
        } else {
          state.backgroundUrl = '';
          status('Your theme was saved. Your gallery background will load again when you reopen the chat.');
        }
      } else {
        state.backgroundUrl = '';
        state.imageWidth = 0; state.imageHeight = 0;
      }
      applyPreview();
      if (!$('#fx-chat-appearance-status')?.textContent.includes('will load again')) {
        status(fontSavedToDatabase ? 'Chat appearance and font settings saved for this conversation.' : 'Chat appearance saved. Font settings are saved on this device until the chat-font migration is applied.');
      }
      if (window.FX?.toast) FX.toast(fontSavedToDatabase ? 'Chat appearance saved.' : 'Chat appearance saved. Font settings are saved on this device.');
      setTimeout(closePanel, 650);
    } catch (error) {
      if (uploadedPath) { try { await FX.client.storage.from(mediaBucket).remove([uploadedPath]); } catch (_) {} }
      if (uploadedPath) state.backgroundPath = state.oldBackgroundPath;
      status(error.message || 'Could not save chat appearance.', true);
      if (window.FX?.toast) FX.toast(error.message || 'Could not save chat appearance.');
    } finally {
      state.saving = false;
      saveButton.disabled = false;
      saveButton.textContent = 'Save changes';
    }
  }

  function bind() {
    document.addEventListener('click', event => {
      if (event.target.closest('[data-chat-appearance-open]')) { event.preventDefault(); openPanel(); }
    });
    $('#fx-chat-appearance-close')?.addEventListener('click', closePanel);
    $('#fx-chat-appearance-panel')?.addEventListener('click', event => {
      if (event.target === $('#fx-chat-appearance-panel')) closePanel();
    });
    $('#fx-chat-theme-grid')?.addEventListener('click', event => {
      const button = event.target.closest('[data-theme-id]');
      if (!button) return;
      if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = ''; state.photoFile = null; state.backgroundUrl = ''; state.backgroundPath = null; state.imageWidth = 0; state.imageHeight = 0;
      state.customMode = false; state.themeId = button.dataset.themeId; state.imageWidth = 0; state.imageHeight = 0;
      renderThemeChoices(); setThemeControls(); applyPreview();
      status(`${activeTheme().name} selected. Save to apply it.`);
    });
    $('#fx-chat-color-grid')?.addEventListener('click', event => {
      const button = event.target.closest('[data-color]');
      if (!button) return;
      state.color = button.dataset.color;
      renderColorChoices(); applyPreview();
      status('Chat color updated in the preview.');
    });
    $('#fx-chat-font-family')?.addEventListener('change', event => {
      state.fontFamily = FONT_STYLES.some(font => font.id === event.target.value) ? event.target.value : 'system';
      applyPreview();
      status(`${FONT_STYLES.find(font => font.id === state.fontFamily).name} selected. Save to apply it.`);
    });
    $('#fx-chat-font-size')?.addEventListener('change', event => {
      state.fontSize = FONT_SIZES.some(size => size.id === event.target.value) ? event.target.value : 'normal';
      applyPreview();
      status(`${FONT_SIZES.find(size => size.id === state.fontSize).name} text selected. Save to apply it.`);
    });
    $('#fx-chat-custom-photo')?.addEventListener('click', () => $('#fx-chat-background-file')?.click());
    $('#fx-chat-background-file')?.addEventListener('change', event => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;
      if (!/^image\/(jpeg|png|webp|gif|heic|heif)$/i.test(file.type)) return status('Choose a JPG, PNG, WebP, GIF or supported HEIC image.', true);
      if (file.size > MAX_IMAGE_BYTES) return status('Choose an image smaller than 8 MB.', true);
      if (state.objectUrl) URL.revokeObjectURL(state.objectUrl);
      state.objectUrl = URL.createObjectURL(file);
      state.photoFile = file; state.backgroundUrl = state.objectUrl; state.backgroundPath = null; state.themeId = 'lavender-bloom'; state.customMode = true;
      rememberImageDimensions(state.backgroundUrl);
      renderThemeChoices(); setThemeControls(); applyPreview();
      status('Gallery photo selected. Adjust its position, zoom and dimming, then save.');
    });
    [['fx-chat-photo-x', 'x'], ['fx-chat-photo-y', 'y'], ['fx-chat-photo-scale', 'scale'], ['fx-chat-photo-dim', 'dim']].forEach(([id, key]) => {
      $(`#${id}`)?.addEventListener('input', event => { state[key] = Number(event.target.value); applyPreview(); });
    });
    $('#fx-chat-appearance-reset')?.addEventListener('click', resetDraft);
    $('#fx-chat-appearance-save')?.addEventListener('click', savePreferences);
    window.addEventListener('resize', () => { applyPreview(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !$('#fx-chat-appearance-panel')?.hidden) closePanel();
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!$('#fx-chat-appearance-panel') || !conversationId || !window.FX?.client) return;
    try {
      state.user = await FX.loadUser();
      if (!state.user) return;
      bind();
      // Load at page entry too, so previously saved personalization is visible immediately.
      await loadCurrentPreferences();
    } catch (error) {
      if (window.FX?.toast) FX.toast(error.message || 'Chat appearance settings could not be initialized.');
    }
  });
})();
