/* Frnxup post actions: shared lavender bottom sheet for Live, Page and Creator posts. */
(function () {
  'use strict';
  if (window.__fxPostActionSheetBound) return;
  window.__fxPostActionSheetBound = true;

  function toast(message) { if (window.FX && typeof FX.toast === 'function') FX.toast(message); }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function closeMenus() {
    var overlays = document.querySelectorAll('.fx-post-action-overlay');
    Array.prototype.forEach.call(overlays, function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
    document.body.classList.remove('fx-post-sheet-open');
  }
  function icon(name) {
    var paths = {
      mute: '<path d="M9 18h6M10 22h4M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/><path d="m4 4 16 16"/>',
      unmute: '<path d="M9 18h6M10 22h4M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/>',
      comments: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 0 1 10.5 8H12"/><path d="M18 3v6M15 6h6"/>',
      commentsOff: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 0 1 10.5 8H12"/><path d="m4 4 16 16"/>',
      trash: '<path d="M4 7h16M10 11v7M14 11v7M6 7l1 14h10l1-14M9 7V4h6v3"/>',
      edit: '<path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z"/><path d="m14.8 5.7 3.5 3.5"/>',
      save: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/>',
      repost: '<path d="M17 2l4 4-4 4"/><path d="M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4"/><path d="M21 13v3a2 2 0 0 1-2 2H3"/>',
      report: '<path d="M5 21V4m0 0c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
      copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
      privacy: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
      tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
      people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3 3 0 0 1 0 5.8M18 14c1.9.8 3 2.5 3 5"/>',
      check: '<path d="m5 12 4 4L19 6"/>'
    };
    return '<span class="fx-post-sheet-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + (paths[name] || paths.save) + '</svg></span>';
  }
  function menuItem(action, label, iconName, dangerous, extra) {
    return '<button type="button" role="menuitem" data-post-action="' + action + '"' + (dangerous ? ' class="menu-danger"' : '') + (extra || '') + '>' + icon(iconName) + '<span>' + label + '</span></button>';
  }
  function menuMarkup(state) {
    var items = '';
    items += menuItem('mute-notifications', state.muted ? 'Turn on notifications for this post' : 'Turn off notifications for this post', state.muted ? 'unmute' : 'mute', false, ' data-muted="' + (state.muted ? '1' : '0') + '"');
    items += menuItem('save', 'Save post', 'save', false);
    if (state.own) {
      items += menuItem('who-can-comment', 'Who can comment on your post?', 'people', false, ' data-comments-audience="' + esc(state.commentsAudience) + '" data-comments-enabled="' + (state.commentsEnabled ? '1' : '0') + '"');
      items += menuItem('tag-photo', 'Tag photo', 'tag', false);
      items += menuItem('edit-privacy', 'Edit privacy', 'privacy', false, ' data-visibility="' + esc(state.visibility) + '"');
      items += menuItem('edit', 'Edit post', 'edit', false);
      items += menuItem('toggle-comments', state.commentsEnabled ? 'Turn off comments' : 'Turn on comments', state.commentsEnabled ? 'commentsOff' : 'comments', false, ' data-comments-enabled="' + (state.commentsEnabled ? '1' : '0') + '"');
      items += menuItem('delete', 'Delete', 'trash', true);
    }
    items += menuItem('copy-link', 'Copy link', 'copy', false);
    items += menuItem('share', 'Share', 'share', false);
    items += menuItem('repost', 'Repost', 'repost', false);
    if (!state.own) items += menuItem('report', 'Report', 'report', false);
    return '<div class="fx-post-action-overlay" data-post-sheet-overlay>' +
      '<button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close post options"></button>' +
      '<section class="post-menu fx-post-action-sheet" role="dialog" aria-label="Post options" aria-modal="true" data-sheet-post-id="' + esc(state.postId) + '">' +
      '<div class="fx-post-sheet-handle" aria-hidden="true"></div><div class="fx-post-sheet-items" role="menu">' + items + '</div></section></div>';
  }
  function findCard(postId) {
    var cards = document.querySelectorAll('[data-post]');
    var i;
    for (i = 0; i < cards.length; i += 1) if (cards[i].getAttribute('data-post') === postId) return cards[i];
    return document.querySelector('#post-detail .post-card');
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    var field = document.createElement('textarea'); field.value = text; field.setAttribute('readonly', 'readonly');
    field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select();
    var copied = false; try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    document.body.removeChild(field);
    return copied ? Promise.resolve() : Promise.reject(new Error('Copy is unavailable in this browser.'));
  }
  function postUrl(postId) { var target = new URL('/Posts/view.html', location.origin); target.searchParams.set('id', postId); return target.toString(); }
  function sharePost(postId) {
    var url = postUrl(postId);
    if (navigator.share) {
      return navigator.share({ title: 'Frnxup post', text: 'See this post on Frnxup', url: url }).then(function () {
        return FX.client.from('post_share_events').insert({ post_id: postId, user_id: FX.user.id });
      }).then(function (result) {
        if (result && result.error && result.error.code !== '42P01') throw result.error;
        if (window.FXPostReactions && FXPostReactions.refreshCard) return FXPostReactions.refreshCard(postId);
      }).catch(function (error) {
        if (error && error.name === 'AbortError') return;
        return copyText(url).then(function () { toast('Post link copied.'); });
      });
    }
    return copyText(url).then(function () {
      toast('Post link copied.');
      return FX.client.from('post_share_events').insert({ post_id: postId, user_id: FX.user.id });
    }).then(function (result) {
      if (result && result.error && result.error.code !== '42P01') throw result.error;
      if (window.FXPostReactions && FXPostReactions.refreshCard) return FXPostReactions.refreshCard(postId);
    });
  }
  function settingSheet(postId, kind, current) {
    var title = kind === 'privacy' ? 'Review post privacy' : 'Who can comment on your post?';
    var description = kind === 'privacy' ? 'Choose who can see this post.' : 'Choose who is allowed to comment.';
    var choices = kind === 'privacy' ? [
      { value: 'public', label: 'Public', note: 'Anyone on Frnxup can see this post.' },
      { value: 'friends', label: 'Friends', note: 'Friends can see this personal post. Page followers can see Page posts.' },
      { value: 'only_me', label: 'Only me', note: 'Only you can see this post.' }
    ] : [
      { value: 'everyone', label: 'Everyone', note: 'Anyone who can view the post can comment.' },
      { value: 'friends', label: 'Friends', note: 'Only your friends can comment. For Page posts, this means Page followers.' },
      { value: 'no_one', label: 'No one', note: 'Comments are disabled for this post.' }
    ];
    var html = '<div class="fx-post-action-overlay" data-post-sheet-overlay><button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close settings"></button><section class="post-menu fx-post-action-sheet fx-post-settings-sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" data-sheet-post-id="' + esc(postId) + '"><div class="fx-post-sheet-handle" aria-hidden="true"></div><header class="fx-post-settings-heading"><h3>' + esc(title) + '</h3><p>' + esc(description) + '</p></header><div class="fx-post-sheet-items fx-post-setting-options">';
    choices.forEach(function (choice) {
      html += '<button type="button" data-post-setting-choice data-setting-kind="' + kind + '" data-setting-value="' + choice.value + '" class="' + (current === choice.value ? 'is-selected' : '') + '">' + icon(current === choice.value ? 'check' : (kind === 'privacy' ? 'privacy' : 'people')) + '<span class="fx-post-setting-copy"><b>' + esc(choice.label) + '</b><small>' + esc(choice.note) + '</small></span>' + (current === choice.value ? '<span class="fx-post-setting-selected">Selected</span>' : '') + '</button>';
    });
    html += '</div></section></div>';
    document.body.insertAdjacentHTML('beforeend', html); document.body.classList.add('fx-post-sheet-open');
    var first = document.querySelector('[data-post-setting-choice]'); if (first) first.focus();
  }
  function openTagPicker(postId) {
    var hostCard = findCard(postId);
    var media = hostCard && hostCard.querySelector('.fx-photo-carousel img,.fx-collage img,.fx-media-flow-gallery img,.fx-media-flow-gallery video,.fx-feed-video-card video,.fx-page-post-media img,.fx-feed-reel-media video,.post-media img,.fx-media-collage img');
    if (!media) { toast('Add a photo to this post before tagging friends.'); return Promise.resolve(); }
    var friendshipResult;
    return FX.client.from('friendships').select('user_a,user_b').or('user_a.eq.' + FX.user.id + ',user_b.eq.' + FX.user.id).then(function (result) {
      if (result.error) throw result.error;
      friendshipResult = result;
      var friendIds = Array.from(new Set((result.data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; }).filter(Boolean)));
      if (!friendIds.length) { toast('You do not have accepted friends to tag yet.'); return null; }
      return Promise.all([
        FX.client.from('profiles').select('id,username,display_name').in('id', friendIds).eq('account_status', 'active').order('display_name', { ascending: true }),
        FX.client.from('frnxup_post_tags').select('tagged_user_id').eq('post_id', postId)
      ]);
    }).then(function (results) {
      if (!results) return;
      var profiles = results[0], tags = results[1];
      if (profiles.error) throw profiles.error; if (tags.error) throw tags.error;
      var existing = (tags.data || []).map(function (row) { return row.tagged_user_id; });
      var rows = profiles.data || [];
      if (!rows.length) { toast('No active friends were found to tag.'); return; }
      var html = '<div class="fx-post-action-overlay" data-post-sheet-overlay><button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close photo tagging"></button><section class="post-menu fx-post-action-sheet fx-post-tag-sheet" role="dialog" aria-modal="true" aria-label="Tag photo" data-sheet-post-id="' + esc(postId) + '" data-existing-tags="' + esc(JSON.stringify(existing)) + '"><div class="fx-post-sheet-handle" aria-hidden="true"></div><header class="fx-post-settings-heading"><h3>Tag photo</h3><p>Select friends who appear in this photo.</p></header><input class="fx-post-tag-search" type="search" data-fx-tag-search placeholder="Search friends" aria-label="Search friends"><div class="fx-post-tag-list">';
      rows.forEach(function (friend) {
        var id = String(friend.id), name = friend.display_name || friend.username || 'Frnxup friend';
        html += '<label class="fx-post-tag-row" data-tag-search-text="' + esc((name + ' ' + (friend.username || '')).toLowerCase()) + '"><input type="checkbox" data-tag-user="' + esc(id) + '" ' + (existing.indexOf(id) >= 0 ? 'checked' : '') + '><span><b>' + esc(name) + '</b><small>@' + esc(friend.username || 'member') + '</small></span></label>';
      });
      html += '</div><footer class="fx-post-tag-footer"><button type="button" class="fx-post-tag-cancel" data-post-sheet-close>Cancel</button><button type="button" class="fx-post-tag-save" data-post-tag-save>Save tags</button></footer></section></div>';
      document.body.insertAdjacentHTML('beforeend', html); document.body.classList.add('fx-post-sheet-open');
      var search = document.querySelector('[data-fx-tag-search]'); if (search) search.focus();
    }).catch(function (error) { toast(error.message || 'Friends could not be loaded for tagging.'); });
  }
  function saveTags(button) {
    var sheet = button.closest('.fx-post-tag-sheet');
    if (!sheet) return Promise.resolve();
    var postId = sheet.getAttribute('data-sheet-post-id'), existing = [];
    try { existing = JSON.parse(sheet.getAttribute('data-existing-tags') || '[]'); } catch (_) { existing = []; }
    var selected = [];
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-tag-user]:checked'), function (input) { selected.push(input.getAttribute('data-tag-user')); });
    var removeIds = existing.filter(function (id) { return selected.indexOf(id) < 0; });
    var insertIds = selected.filter(function (id) { return existing.indexOf(id) < 0; });
    var work = Promise.resolve();
    if (removeIds.length) work = work.then(function () { return FX.client.from('frnxup_post_tags').delete().eq('post_id', postId).in('tagged_user_id', removeIds); }).then(function (result) { if (result.error) throw result.error; });
    if (insertIds.length) work = work.then(function () { return FX.client.from('frnxup_post_tags').insert(insertIds.map(function (id) { return { post_id: postId, tagged_user_id: id, tagged_by: FX.user.id }; })); }).then(function (result) { if (result.error) throw result.error; });
    return work.then(function () { closeMenus(); toast('Photo tags updated.'); }).catch(function (error) { toast(error.message || 'Photo tags could not be saved.'); });
  }
  function updatePostSetting(postId, kind, value, card) {
    var updates = kind === 'privacy' ? { visibility: value } : { comments_audience: value, comments_enabled: value !== 'no_one' };
    return FX.client.from('posts').update(updates).eq('id', postId).eq('user_id', FX.user.id).select('id').maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('Only the post owner can change these settings.');
      if (card && kind === 'privacy') card.setAttribute('data-visibility', value);
      if (card && kind === 'comments') card.setAttribute('data-comments-enabled', value === 'no_one' ? '0' : '1');
      toast(kind === 'privacy' ? 'Post privacy updated.' : 'Comment audience updated.');
      if (kind === 'comments' && window.FXPostReactions && FXPostReactions.refreshCard) return FXPostReactions.refreshCard(postId);
    });
  }
  function runAction(action, postId, card) {
    var actionName = action.getAttribute('data-post-action');
    if (actionName === 'mute-notifications') {
      var muted = action.getAttribute('data-muted') === '1';
      if (muted) {
        return FX.client.from('frnxup_notification_mutes').delete().eq('user_id', FX.user.id).eq('target_type', 'post').eq('target_id', postId).then(function (result) {
          if (result.error) throw result.error; toast('Notifications for this post are on again.');
        });
      }
      return FX.client.from('frnxup_notification_mutes').insert({ user_id: FX.user.id, target_type: 'post', target_id: postId }).then(function (result) {
        if (result.error && result.error.code !== '23505') throw result.error; toast('Notifications for this post are turned off.');
      });
    }
    if (actionName === 'copy-link') return copyText(postUrl(postId)).then(function () { toast('Post link copied.'); });
    if (actionName === 'who-can-comment') {
      var currentAudience = action.getAttribute('data-comments-audience') || 'everyone';
      if (action.getAttribute('data-comments-enabled') === '0') currentAudience = 'no_one';
      settingSheet(postId, 'comments', currentAudience); return Promise.resolve();
    }
    if (actionName === 'edit-privacy') { settingSheet(postId, 'privacy', action.getAttribute('data-visibility') || 'public'); return Promise.resolve(); }
    if (actionName === 'tag-photo') return openTagPicker(postId);
    if (actionName === 'toggle-comments') {
      var currentEnabled = action.getAttribute('data-comments-enabled') !== '0';
      var nextEnabled = !currentEnabled;
      return FX.client.from('posts').update({ comments_enabled: nextEnabled, comments_audience: nextEnabled ? 'everyone' : 'no_one' }).eq('id', postId).eq('user_id', FX.user.id).select('id,comments_enabled').maybeSingle().then(function (result) {
        if (result.error) throw result.error;
        if (!result.data) throw new Error('Only the post owner can change this post’s comment settings.');
        if (card) {
          card.setAttribute('data-comments-enabled', nextEnabled ? '1' : '0');
          var commentButton = card.querySelector('.fx-post-action-comment, [data-comment]');
          if (commentButton) {
            var countNode = commentButton.querySelector('[data-fx-action-count="comment"], b');
            if (!nextEnabled) {
              if (countNode && !commentButton.getAttribute('data-previous-comment-count')) commentButton.setAttribute('data-previous-comment-count', countNode.textContent);
              if (countNode) countNode.textContent = 'Off';
              commentButton.disabled = true; commentButton.classList.add('is-disabled'); commentButton.removeAttribute('data-comment'); commentButton.setAttribute('aria-disabled', 'true'); commentButton.setAttribute('aria-label', 'Comments are turned off'); commentButton.title = 'Comments are off';
            } else {
              if (countNode) countNode.textContent = commentButton.getAttribute('data-previous-comment-count') || '0';
              commentButton.removeAttribute('data-previous-comment-count'); commentButton.disabled = false; commentButton.classList.remove('is-disabled'); commentButton.setAttribute('data-comment', postId); commentButton.setAttribute('aria-disabled', 'false'); commentButton.setAttribute('aria-label', 'Comments'); commentButton.title = 'Comments';
            }
          }
        }
        toast(nextEnabled ? 'Comments are now enabled on this post.' : 'Comments have been turned off for this post.');
      });
    }
    if (actionName === 'delete') {
      return Promise.resolve(window.FrnxupPrompts.confirm('Delete this post permanently?')).then(function (confirmed) {
        if (!confirmed) return;
        return FX.client.from('posts').delete().eq('id', postId).eq('user_id', FX.user.id).then(function (result) {
          if (result.error) throw result.error; toast('Post deleted.');
          if (location.pathname.indexOf('/Posts/view.html') !== -1) location.href = '/index.html'; else if (card && card.parentNode) card.parentNode.removeChild(card);
        });
      });
    }
    if (actionName === 'edit') {
      return FX.client.from('posts').select('body').eq('id', postId).eq('user_id', FX.user.id).maybeSingle().then(function (result) {
        if (result.error) throw result.error; if (!result.data) throw new Error('You can only edit your own post.');
        return Promise.resolve(window.FrnxupPrompts.prompt('Edit your post', result.data.body || ''));
      }).then(function (body) {
        if (body === null || body === undefined) return;
        return FX.client.from('posts').update({ body: body.trim(), updated_at: new Date().toISOString() }).eq('id', postId).eq('user_id', FX.user.id).then(function (result) {
          if (result.error) throw result.error; toast('Post updated.'); location.reload();
        });
      });
    }
    if (actionName === 'save') {
      return FX.client.from('bookmarks').insert({ user_id: FX.user.id, post_id: postId }).then(function (result) {
        if (result.error && result.error.code !== '23505') throw result.error;
        toast(result.error && result.error.code === '23505' ? 'This post is already saved.' : 'Post saved.');
        if (window.FXPostReactions && FXPostReactions.refreshCard) return FXPostReactions.refreshCard(postId);
      });
    }
    if (actionName === 'share') return sharePost(postId);
    if (actionName === 'repost') {
      return FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,location_label,status,repost_of').eq('id', postId).eq('status', 'published').maybeSingle().then(function (result) {
        if (result.error) throw result.error; if (!result.data) throw new Error('This post is no longer available to repost.');
        var original = result.data;
        return FX.client.from('posts').insert({ user_id: FX.user.id, body: original.body || 'Reposted a post', media_path: original.media_path, media_type: original.media_type, visibility: original.visibility === 'only_me' ? 'friends' : original.visibility, location_label: original.location_label, repost_of: original.repost_of || original.id });
      }).then(function (result) {
        if (result.error) throw result.error; toast('Post reposted to your personal feed.');
        if (location.pathname === '/' || /\/index\.html$/.test(location.pathname)) location.reload();
      });
    }
    if (actionName === 'report') {
      return Promise.resolve(window.FrnxupPrompts.prompt('Why are you reporting this post?')).then(function (reason) {
        if (!reason || !reason.trim()) return;
        return FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'post', target_id: postId, reason: reason.trim() });
      }).then(function (result) { if (result && result.error) throw result.error; toast('Report sent to the moderation team.'); });
    }
    return Promise.resolve();
  }

  document.addEventListener('click', function (event) {
    var closeButton = event.target.closest ? event.target.closest('[data-post-sheet-close]') : null;
    if (closeButton) { event.preventDefault(); closeMenus(); return; }
    var settingChoice = event.target.closest ? event.target.closest('[data-post-setting-choice]') : null;
    if (settingChoice) {
      event.preventDefault();
      var choiceSheet = settingChoice.closest('.fx-post-action-sheet');
      var choicePostId = choiceSheet && choiceSheet.getAttribute('data-sheet-post-id');
      var settingKind = settingChoice.getAttribute('data-setting-kind');
      var settingValue = settingChoice.getAttribute('data-setting-value');
      var choiceCard = choicePostId ? findCard(choicePostId) : null;
      closeMenus();
      if (choicePostId && window.FX && FX.user) updatePostSetting(choicePostId, settingKind, settingValue, choiceCard).catch(function (error) { toast(error.message || 'The setting could not be saved.'); });
      return;
    }
    var tagSave = event.target.closest ? event.target.closest('[data-post-tag-save]') : null;
    if (tagSave) { event.preventDefault(); saveTags(tagSave); return; }
    var opener = event.target.closest ? event.target.closest('[data-post-menu]') : null;
    if (opener) {
      event.preventDefault(); event.stopPropagation();
      var postCard = opener.closest('[data-post]') || document.querySelector('#post-detail .post-card');
      if (!postCard || !window.FX || !FX.user) return;
      var postId = opener.getAttribute('data-post-menu');
      var ownerId = postCard.getAttribute('data-owner') || (postCard.querySelector('[data-post-owner]') && postCard.querySelector('[data-post-owner]').getAttribute('data-post-owner'));
      closeMenus();
      Promise.all([
        FX.client.from('posts').select('user_id,comments_enabled,comments_audience,visibility').eq('id', postId).maybeSingle(),
        FX.client.from('frnxup_notification_mutes').select('target_id').eq('user_id', FX.user.id).eq('target_type', 'post').eq('target_id', postId).maybeSingle()
      ]).then(function (results) {
        var postResult = results[0], muteResult = results[1];
        if (postResult.error) throw postResult.error;
        var post = postResult.data || {};
        var state = {
          postId: postId,
          own: (ownerId || post.user_id) === FX.user.id,
          commentsEnabled: post.comments_enabled !== false,
          commentsAudience: post.comments_audience || 'everyone',
          visibility: post.visibility || 'public',
          muted: !!(muteResult && !muteResult.error && muteResult.data)
        };
        document.body.insertAdjacentHTML('beforeend', menuMarkup(state)); document.body.classList.add('fx-post-sheet-open');
        var firstAction = document.querySelector('.fx-post-action-sheet [data-post-action]'); if (firstAction) firstAction.focus();
      }).catch(function (error) {
        // A preference-table migration may not yet be applied; keep core actions available.
        var state = { postId: postId, own: ownerId === FX.user.id, commentsEnabled: postCard.getAttribute('data-comments-enabled') !== '0', commentsAudience: 'everyone', visibility: postCard.getAttribute('data-visibility') || 'public', muted: false };
        document.body.insertAdjacentHTML('beforeend', menuMarkup(state)); document.body.classList.add('fx-post-sheet-open');
        toast(error && error.message ? 'Some post settings could not be loaded. ' + error.message : 'Post options opened with defaults.');
      });
      return;
    }
    var action = event.target.closest ? event.target.closest('[data-post-action]') : null;
    if (action) {
      event.preventDefault();
      var sheet = action.closest('.fx-post-action-sheet');
      var id = sheet ? sheet.getAttribute('data-sheet-post-id') : null;
      var card = id ? findCard(id) : null;
      closeMenus();
      if (!id || !window.FX || !FX.user) return;
      runAction(action, id, card).catch(function (error) { toast(error && error.message ? error.message : 'That action could not be completed.'); });
      return;
    }
    if (event.target.classList && event.target.classList.contains('fx-post-action-overlay')) closeMenus();
  });
  document.addEventListener('input', function (event) {
    var search = event.target && event.target.matches && event.target.matches('[data-fx-tag-search]') ? event.target : null;
    if (!search) return;
    var term = String(search.value || '').toLowerCase().trim();
    var sheet = search.closest('.fx-post-tag-sheet');
    if (!sheet) return;
    Array.prototype.forEach.call(sheet.querySelectorAll('[data-tag-search-text]'), function (row) {
      row.hidden = !!term && row.getAttribute('data-tag-search-text').indexOf(term) < 0;
    });
  });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeMenus(); });
})();
