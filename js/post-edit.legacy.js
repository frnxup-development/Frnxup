(function () {
  'use strict';
  var params = new URLSearchParams(location.search), id = params.get('id') || '', kind = params.get('kind') || 'post', pageId = params.get('page_id') || '', roomId = params.get('room_id') || '';
  var returnTo = params.get('return') || '/index.html', editorUrl = location.href, originalBody = '', currentRecord = null, busy = false, hasMedia = false, guardAdded = false, pendingExitUrl = '';
  var $ = function (selector) { return document.querySelector(selector); };
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function toast(message) { if (window.FX && FX.toast) FX.toast(message); else $('#fx-edit-message').textContent = message; }
  function message(text, error) { var host = $('#fx-edit-message'); if (host) { host.textContent = text || ''; host.className = 'fx-edit-message' + (error ? ' is-error' : ''); } }
  function safeReturn(value) { if (!value || value.charAt(0) !== '/' || value.indexOf('//') === 0) return '/index.html'; return value; }
  returnTo = safeReturn(returnTo);
  function dirty() { return !!currentRecord && ($('#fx-edit-body').value !== originalBody); }
  function updateDirtyState() {
    var pill = $('#fx-edit-state');
    if (!pill) return;
    pill.textContent = dirty() ? 'Unsaved changes' : 'Editing';
    if (dirty()) pill.classList.add('is-dirty');
    else pill.classList.remove('is-dirty');
  }
  function closeAbandon() {
    var dialog = $('#fx-edit-abandon');
    if (!dialog || dialog.hidden) return;
    dialog.hidden = true;
    document.body.classList.remove('fx-edit-abandon-open');
    $('#fx-edit-body').focus();
  }
  function showAbandon() {
    var dialog = $('#fx-edit-abandon');
    if (!dialog) return;
    dialog.hidden = false;
    document.body.classList.add('fx-edit-abandon-open');
    $('#fx-edit-continue').focus();
  }
  function safeExitTarget(value) {
    if (!value) return '';
    try {
      var target = new URL(value, location.href);
      if (target.origin !== location.origin || target.href === editorUrl) return '';
      return target.href;
    } catch (_) { return ''; }
  }
  function leave() {
    var target = pendingExitUrl;
    pendingExitUrl = '';
    document.body.classList.remove('fx-edit-abandon-open');
    if (target) location.href = target;
    else location.replace(returnTo);
  }
  function requestExit(target) {
    pendingExitUrl = safeExitTarget(target);
    if (dirty()) showAbandon();
    else leave();
  }
  function trapDialogFocus(event) {
    var dialog = $('#fx-edit-abandon');
    if (!dialog || dialog.hidden || event.key !== 'Tab') return;
    var items = dialog.querySelectorAll('button:not([disabled])');
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function renderMedia(rows) {
    var host = $('#fx-edit-media-grid'), wrap = $('#fx-edit-attachments');
    if (!rows || !rows.length) { wrap.hidden = true; return Promise.resolve(); }
    hasMedia = true; wrap.hidden = false;
    return Promise.all(rows.map(function (row) {
      var path = row.media_path || row.path || '', type = row.media_type || row.type || 'image';
      if (!path) return Promise.resolve('');
      return FX.mediaUrl(path).then(function (url) { return { url: url, type: type }; }).catch(function () { return ''; });
    })).then(function (items) {
      host.innerHTML = items.map(function (item) { if (!item || !item.url) return ''; return item.type === 'video' ? '<video src="' + esc(item.url) + '" controls playsinline preload="metadata"></video>' : '<img src="' + esc(item.url) + '" alt="Post attachment">'; }).join('');
    });
  }
  function loadPostMedia(record) {
    if (kind === 'room') {
      return FX.client.from('room_message_media').select('media_path,media_type,sort_order').eq('room_message_id', record.id).order('sort_order', { ascending: true }).then(function (result) {
        if (result.error) { console.warn('Room media preview unavailable:', result.error.message); return renderMedia([]); }
        return renderMedia(result.data || []);
      });
    }
    return FX.client.from('post_media').select('media_path,media_type,sort_order').eq('post_id', record.id).order('sort_order', { ascending: true }).then(function (result) {
      var rows = result.error ? [] : (result.data || []).slice();
      if (record.media_path && !rows.some(function (row) { return row.media_path === record.media_path; })) rows.unshift({ media_path: record.media_path, media_type: record.media_type || 'image', sort_order: 0 });
      if (result.error) console.warn('Post media preview unavailable:', result.error.message);
      return renderMedia(rows);
    });
  }
  function loadRecord() {
    if (!id) throw new Error('The post ID is missing. Return to the feed and open Edit post again.');
    var query;
    if (kind === 'room') {
      if (!roomId) throw new Error('The Room ID is missing.');
      query = FX.client.from('room_messages').select('*').eq('id', id).eq('room_id', roomId).eq('user_id', FX.user.id).maybeSingle();
    } else {
      query = FX.client.from('posts').select('*').eq('id', id).eq('user_id', FX.user.id);
      if (pageId) query = query.eq('page_id', pageId);
      query = query.maybeSingle();
    }
    return query.then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This post could not be found, or you do not have permission to edit it.');
      currentRecord = result.data; originalBody = String(currentRecord.body || '');
      $('#fx-edit-body').value = originalBody;
      $('#fx-edit-body').disabled = false;
      $('#fx-edit-body').maxLength = kind === 'room' ? 3000 : 5000;
      $('#fx-edit-counter').textContent = originalBody.length + ' / ' + (kind === 'room' ? '3000' : '5000');
      updateDirtyState();
      $('#fx-edit-author').textContent = (FX.profile && (FX.profile.display_name || FX.profile.username)) || 'Your Frnxup post';
      $('#fx-edit-context').textContent = kind === 'room' ? 'Room post · Your text and attached media' : (pageId ? 'Page post · Your Page community' : 'Live Feed, Creator Feed or profile post');
      var avatarPath = FX.profile && FX.profile.avatar_path;
      if (avatarPath && FX.mediaUrl) FX.mediaUrl(avatarPath).then(function (url) { if (url) $('#fx-edit-avatar').innerHTML = '<img src="' + esc(url) + '" alt="">'; }).catch(function () { });
      return loadPostMedia(currentRecord);
    });
  }
  function save() {
    if (!currentRecord || busy) return;
    var body = String($('#fx-edit-body').value || '').trim();
    if (!body && !hasMedia) { message('A post must contain text or an attachment.', true); $('#fx-edit-body').focus(); return; }
    if (body.length > (kind === 'room' ? 3000 : 5000)) { message('This post is longer than the allowed limit.', true); return; }
    if (body === originalBody) { leave(); return; }
    busy = true; $('#fx-edit-save').disabled = true; $('#fx-edit-save-top').disabled = true; message('Saving your changes…');
    var query;
    if (kind === 'room') {
      query = FX.client.from('room_messages').update({ body: body }).eq('id', id).eq('room_id', roomId).eq('user_id', FX.user.id).select('id').maybeSingle();
    } else {
      var updates = { body: body, updated_at: new Date().toISOString() };
      query = FX.client.from('posts').update(updates).eq('id', id).eq('user_id', FX.user.id);
      if (pageId) query = query.eq('page_id', pageId);
      query = query.select('id').maybeSingle();
    }
    query.then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('The post was not updated. It may have been removed or your editing permission changed.');
      originalBody = body; busy = false; leave();
    }).catch(function (error) {
      busy = false; $('#fx-edit-save').disabled = false; $('#fx-edit-save-top').disabled = false;
      message(error.message || 'Your changes could not be saved. Your text is still here.', true);
    });
  }
  function reportProblem() {
    var subject = encodeURIComponent('Frnxup post editing problem');
    var body = encodeURIComponent('I encountered a problem while editing a Frnxup post.\n\nPost ID: ' + id + '\nPost type: ' + kind + '\nPage ID: ' + pageId + '\nRoom ID: ' + roomId + '\n\nPlease help me.');
    var link = document.createElement('a'); link.href = 'mailto:frnxup@gmail.com?subject=' + subject + '&body=' + body; link.target = '_blank'; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.parentNode.removeChild(link);
    pendingExitUrl = ''; closeAbandon();
  }
  function init() {
    $('#fx-edit-exit').addEventListener('click', requestExit);
    $('#fx-edit-cancel').addEventListener('click', requestExit);
    $('#fx-edit-save').addEventListener('click', save);
    $('#fx-edit-save-top').addEventListener('click', save);
    $('#fx-edit-continue').addEventListener('click', function () { pendingExitUrl = ''; closeAbandon(); });
    $('#fx-edit-report').addEventListener('click', reportProblem);
    $('#fx-edit-abandon-confirm').addEventListener('click', leave);
    $('#fx-edit-body').addEventListener('input', function () {
      $('#fx-edit-counter').textContent = this.value.length + ' / ' + this.maxLength;
      updateDirtyState();
    });
    document.addEventListener('click', function (event) {
      var anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (!anchor || anchor.hasAttribute('download') || anchor.target === '_blank' || anchor.getAttribute('href').indexOf('mailto:') === 0 || anchor.getAttribute('href').indexOf('tel:') === 0) return;
      var target = safeExitTarget(anchor.href);
      if (!target || !dirty()) return;
      event.preventDefault();
      event.stopPropagation();
      requestExit(target);
    }, true);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (!$('#fx-edit-abandon').hidden) { pendingExitUrl = ''; closeAbandon(); }
        else requestExit();
      }
      trapDialogFocus(event);
    });
    window.addEventListener('popstate', function () {
      if (dirty()) {
        history.pushState({ fxEditGuard: true }, '', editorUrl);
        requestExit(returnTo);
      }
    });
    if (!guardAdded) { history.pushState({ fxEditGuard: true }, '', location.href); guardAdded = true; }
    window.addEventListener('beforeunload', function (event) { if (dirty() && !busy) { event.preventDefault(); event.returnValue = ''; return ''; } });
    FX.loadUser().then(function (user) {
      if (!user) throw new Error('Please sign in again to edit this post.');
      return FX.loadProfile().then(loadRecord);
    }).then(function () { message('Your post is ready to edit.'); $('#fx-edit-body').focus(); }).catch(function (error) {
      message(error.message || 'The post could not be loaded.', true);
      $('#fx-edit-body').disabled = true; $('#fx-edit-save').disabled = true; $('#fx-edit-save-top').disabled = true;
    });
  }
  document.addEventListener('DOMContentLoaded', init, { once: true });
})();
