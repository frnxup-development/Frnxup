/* Frnxup Monetization Phase 9 — administrator moderation. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, queue = null, busy = false;
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function rpc(name, args) { return FX.client.rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function message(text, type) { var el = $('#p9-admin-message'); el.textContent = text || ''; el.className = 'fx9-admin-message' + (type ? ' is-' + type : ''); }
  function date(v) { if (!v) return '—'; var d = new Date(v); return isNaN(d.getTime()) ? '—' : d.toLocaleString(); }
  function render() {
    var content = queue && queue.content || [], comments = queue && queue.comments || [];
    $('#p9-admin-content-count').textContent = String(content.length); $('#p9-admin-comment-count').textContent = String(comments.length);
    $('#p9-admin-content').innerHTML = content.length ? content.map(function (item) {
      var controls = '';
      if (item.status !== 'archived') controls += '<button type="button" data-kind="content" data-status="archived" data-id="' + esc(item.id) + '">Archive</button>';
      if (item.status !== 'removed') controls += '<button type="button" class="danger" data-kind="content" data-status="removed" data-id="' + esc(item.id) + '">Remove</button>';
      if (item.status === 'archived') controls += '<button type="button" data-kind="content" data-status="published" data-id="' + esc(item.id) + '">Restore as published</button>';
      return '<article class="fx9-admin-item"><div class="fx9-admin-title"><div><h3>' + esc(item.title) + '</h3><span class="fx9-admin-meta">' + esc(item.page_name) + ' · by ' + esc(item.owner_name) + ' · ' + esc(date(item.created_at)) + '</span></div><span class="fx9-admin-status">' + esc(item.status) + '</span></div><p>' + esc(item.body) + '</p><div class="fx9-admin-actions">' + controls + '</div></article>';
    }).join('') : '<div class="fx9-admin-empty">No exclusive content items are currently in the queue.</div>';
    $('#p9-admin-comments').innerHTML = comments.length ? comments.map(function (item) {
      var controls = '';
      if (item.status !== 'hidden') controls += '<button type="button" data-kind="comment" data-status="hidden" data-id="' + esc(item.id) + '">Hide</button>';
      if (item.status !== 'removed') controls += '<button type="button" class="danger" data-kind="comment" data-status="removed" data-id="' + esc(item.id) + '">Remove</button>';
      if (item.status !== 'visible') controls += '<button type="button" data-kind="comment" data-status="visible" data-id="' + esc(item.id) + '">Restore</button>';
      return '<article class="fx9-admin-item"><div class="fx9-admin-title"><div><h3>' + esc(item.author_name) + ' · ' + esc(item.page_name) + '</h3><span class="fx9-admin-meta">' + esc(date(item.created_at)) + '</span></div><span class="fx9-admin-status">' + esc(item.status) + '</span></div><p>' + esc(item.body) + '</p><div class="fx9-admin-actions">' + controls + '</div></article>';
    }).join('') : '<div class="fx9-admin-empty">No subscriber comments are currently in the queue.</div>';
    var moderationButtons = document.querySelectorAll('[data-kind][data-id]');
    for (var i = 0; i < moderationButtons.length; i++) (function (button) {
      button.addEventListener('click', function () {
        if (busy) return;
        var kind = button.getAttribute('data-kind'), id = button.getAttribute('data-id'), status = button.getAttribute('data-status');
        var reason = window.prompt('Optional moderation note (recorded in the audit log):', '') || '';
        if (status === 'removed' && !window.confirm('Remove this ' + kind + '? This action affects what creators or members can see.')) return;
        busy = true; button.disabled = true; message('Applying moderation action…');
        var call = kind === 'content' ? rpc('frnxup_memberships_admin_moderate_content', { p_content_id: id, p_status: status, p_note: reason }) : rpc('frnxup_memberships_admin_moderate_comment', { p_comment_id: id, p_status: status, p_note: reason });
        call.then(refresh).then(function () { message('Moderation action saved and audit logged.', 'success'); })
          .catch(function (e) { message(e.message || 'The moderation action could not be completed.', 'error'); button.disabled = false; })
          .then(function () { busy = false; });
      });
    })(moderationButtons[i]);
  }
  function refresh() { return rpc('frnxup_memberships_admin_content_queue', { p_limit: 120 }).then(function (data) { queue = data || {}; render(); return data; }); }
  function init() {
    FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname + location.search)); throw new Error('Administrator sign-in is required.'); }
      return FX.admin('verify_access');
    }).then(function (access) {
      if (!access || !access.ok || !access.staff_session_valid || ['admin','owner'].indexOf(access.role) === -1) throw new Error('Only an active Frnxup administrator or owner can moderate subscriber content.');
      $('#p9-admin-refresh').addEventListener('click', function () { refresh().then(function () { message('Moderation queue refreshed.', 'success'); }).catch(function (e) { message(e.message, 'error'); }); });
      return refresh();
    }).then(function () { message('Subscriber content moderation queue loaded.', 'success'); })
      .catch(function (e) { message(e.message || 'The moderation queue could not be loaded.', 'error'); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
