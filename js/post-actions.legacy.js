/* Frnxup post actions with the unified full-width lavender action sheet. */
(function () {
  'use strict';
  if (window.__fxPostActionSheetBound) return;
  window.__fxPostActionSheetBound = true;

  function toast(message) {
    if (window.FX && typeof FX.toast === 'function') FX.toast(message);
  }
  function closeMenus() {
    var overlays = document.querySelectorAll('.fx-post-action-overlay');
    Array.prototype.forEach.call(overlays, function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
    document.body.classList.remove('fx-post-sheet-open');
  }
  function icon(name) {
    var paths = {
      comments: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 0 1 10.5 8H12"/><path d="M18 3v6M15 6h6"/>',
      commentsOff: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 0 1 10.5 8H12"/><path d="m4 4 16 16"/>',
      trash: '<path d="M4 7h16M10 11v7M14 11v7M6 7l1 14h10l1-14M9 7V4h6v3"/>',
      edit: '<path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z"/><path d="m14.8 5.7 3.5 3.5"/>',
      save: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2"/>',
      repost: '<path d="M17 2l4 4-4 4"/><path d="M3 11V8a2 2 0 0 1 2-2h16M7 22l-4-4 4-4"/><path d="M21 13v3a2 2 0 0 1-2 2H3"/>',
      report: '<path d="M5 21V4m0 0c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>'
    };
    return '<span class="fx-post-sheet-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + (paths[name] || paths.save) + '</svg></span>';
  }
  function menuItem(action, label, iconName, dangerous, extra) {
    return '<button type="button" role="menuitem" data-post-action="' + action + '"' + (dangerous ? ' class="menu-danger"' : '') + (extra || '') + '>' + icon(iconName) + '<span>' + label + '</span></button>';
  }
  function menuMarkup(own, commentsEnabled, postId) {
    var items = '';
    if (own) {
      items += menuItem('toggle-comments', commentsEnabled ? 'Turn off comments' : 'Turn on comments', commentsEnabled ? 'commentsOff' : 'comments', false, ' data-comments-enabled="' + (commentsEnabled ? '1' : '0') + '"');
      items += menuItem('delete', 'Delete', 'trash', true);
      items += menuItem('edit', 'Edit', 'edit', false);
    }
    items += menuItem('save', 'Save', 'save', false);
    items += menuItem('share', 'Share', 'share', false);
    items += menuItem('repost', 'Repost', 'repost', false);
    if (!own) items += menuItem('report', 'Report', 'report', false);
    return '<div class="fx-post-action-overlay" data-post-sheet-overlay>' +
      '<button type="button" class="fx-post-action-close" data-post-sheet-close aria-label="Close post options"></button>' +
      '<section class="post-menu fx-post-action-sheet" role="dialog" aria-label="Post options" aria-modal="true" data-sheet-post-id="' + postId + '">' +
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
    var field = document.createElement('textarea');
    field.value = text; field.setAttribute('readonly', 'readonly');
    field.style.position = 'fixed'; field.style.opacity = '0';
    document.body.appendChild(field); field.select();
    var copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    document.body.removeChild(field);
    return copied ? Promise.resolve() : Promise.reject(new Error('Copy is unavailable in this browser.'));
  }
  function sharePost(postId) {
    var target = new URL('/Posts/view.html', location.origin);
    target.searchParams.set('id', postId);
    var url = target.toString();
    if (navigator.share) {
      return navigator.share({ title: 'Frnxup post', text: 'See this post on Frnxup', url: url }).then(function () {
        return FX.client.from('post_share_events').insert({ post_id: postId, user_id: FX.user.id });
      }).then(function (result) {
        if (result.error) throw result.error;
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
      if (result && result.error) throw result.error;
      if (window.FXPostReactions && FXPostReactions.refreshCard) return FXPostReactions.refreshCard(postId);
    });
  }
  function runAction(action, postId, card) {
    var actionName = action.getAttribute('data-post-action');
    if (actionName === 'toggle-comments') {
      var currentEnabled = action.getAttribute('data-comments-enabled') !== '0';
      var nextEnabled = !currentEnabled;
      return FX.client.from('posts').update({ comments_enabled: nextEnabled }).eq('id', postId).eq('user_id', FX.user.id).select('id,comments_enabled').maybeSingle().then(function (result) {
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
              commentButton.disabled = true; commentButton.classList.add('is-disabled');
              commentButton.removeAttribute('data-comment'); commentButton.setAttribute('aria-disabled', 'true');
              commentButton.setAttribute('aria-label', 'Comments are turned off'); commentButton.title = 'Comments are off';
            } else {
              if (countNode) countNode.textContent = commentButton.getAttribute('data-previous-comment-count') || '0';
              commentButton.removeAttribute('data-previous-comment-count'); commentButton.disabled = false;
              commentButton.classList.remove('is-disabled'); commentButton.setAttribute('data-comment', postId);
              commentButton.setAttribute('aria-disabled', 'false'); commentButton.setAttribute('aria-label', 'Comments'); commentButton.title = 'Comments';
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
          if (result.error) throw result.error;
          toast('Post deleted.');
          if (location.pathname.indexOf('/Posts/view.html') !== -1) location.href = '/index.html';
          else if (card && card.parentNode) card.parentNode.removeChild(card);
        });
      });
    }
    if (actionName === 'edit') {
      return FX.client.from('posts').select('body').eq('id', postId).eq('user_id', FX.user.id).maybeSingle().then(function (result) {
        if (result.error) throw result.error;
        if (!result.data) throw new Error('You can only edit your own post.');
        return Promise.resolve(window.FrnxupPrompts.prompt('Edit your post', result.data.body || ''));
      }).then(function (body) {
        if (body === null || body === undefined) return;
        return FX.client.from('posts').update({ body: body.trim(), updated_at: new Date().toISOString() }).eq('id', postId).eq('user_id', FX.user.id).then(function (result) {
          if (result.error) throw result.error;
          toast('Post updated.'); location.reload();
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
      return FX.client.from('posts').select('id,user_id,body,media_path,media_type,visibility,location_label,status,repost_of').eq('id', postId).eq('status', 'published').maybeSingle().then(function (result) {
        if (result.error) throw result.error;
        if (!result.data) throw new Error('This post is no longer available to repost.');
        var original = result.data;
        return FX.client.from('posts').insert({
          user_id: FX.user.id, body: original.body || 'Reposted a post', media_path: original.media_path,
          media_type: original.media_type, visibility: original.visibility === 'only_me' ? 'friends' : original.visibility,
          location_label: original.location_label, repost_of: original.repost_of || original.id
        });
      }).then(function (result) {
        if (result.error) throw result.error;
        toast('Post reposted to your feed.');
        if (location.pathname === '/' || /\/index\.html$/.test(location.pathname)) location.reload();
      });
    }
    if (actionName === 'report') {
      return Promise.resolve(window.FrnxupPrompts.prompt('Why are you reporting this post?')).then(function (reason) {
        if (!reason || !reason.trim()) return;
        return FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'post', target_id: postId, reason: reason.trim() });
      }).then(function (result) {
        if (result && result.error) throw result.error;
        toast('Report sent to the moderation team.');
      });
    }
    return Promise.resolve();
  }

  document.addEventListener('click', function (event) {
    var opener = event.target.closest ? event.target.closest('[data-post-menu]') : null;
    if (opener) {
      event.preventDefault(); event.stopPropagation();
      var postCard = opener.closest('[data-post]') || document.querySelector('#post-detail .post-card');
      if (!postCard || !window.FX || !FX.user) return;
      var postId = opener.getAttribute('data-post-menu');
      var alreadyOpen = !!document.querySelector('.fx-post-action-overlay');
      closeMenus();
      if (alreadyOpen) return;
      var ownerId = postCard.getAttribute('data-owner') || (postCard.querySelector('[data-post-owner]') && postCard.querySelector('[data-post-owner]').getAttribute('data-post-owner'));
      var commentsValue = postCard.getAttribute('data-comments-enabled');
      function showSheet(owner, commentsEnabled) {
        document.body.insertAdjacentHTML('beforeend', menuMarkup(owner === FX.user.id, commentsEnabled, postId));
        document.body.classList.add('fx-post-sheet-open');
        var firstAction = document.querySelector('.fx-post-action-sheet [data-post-action]');
        if (firstAction) firstAction.focus();
      }
      if (!ownerId || commentsValue === null) {
        FX.client.from('posts').select('user_id,comments_enabled').eq('id', postId).maybeSingle().then(function (result) {
          if (result.error) throw result.error;
          showSheet(ownerId || (result.data && result.data.user_id), result.data ? result.data.comments_enabled !== false : true);
        }).catch(function (error) { toast(error.message || 'Post options could not be loaded.'); });
      } else showSheet(ownerId, commentsValue !== '0');
      return;
    }
    var closeButton = event.target.closest ? event.target.closest('[data-post-sheet-close]') : null;
    if (closeButton) { closeMenus(); return; }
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
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeMenus();
  });
})();
