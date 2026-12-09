/* Frnxup's connected four-action post bar: Like, Comment, Save and Share. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const count = value => {
    const n = Math.max(0, Number(value) || 0);
    if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    return String(n);
  };
  const icons = {
    like: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10h4Zm0 10h10.2a2 2 0 0 0 1.95-1.55l1.5-6.5A2 2 0 0 0 18.7 9H14l.7-3.2A2.3 2.3 0 0 0 12.45 3L7 10v10Z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4.1-1l-4.4 1 1.1-4.1a8.5 8.5 0 1 1 15.9-4.4Z"/></svg>',
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.75h12a1 1 0 0 1 1 1v16l-7-4.5-7 4.5v-16a1 1 0 0 1 1-1Z"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4.5 21 11l-7 6.5v-4c-5.1 0-8.1 1.7-10 5.5.4-6.7 3.5-10 10-10V4.5Z"/></svg>'
  };

  function normalizeCounts(row = {}) {
    return {
      likes: Number(row.likes_count ?? row.likes ?? 0),
      comments: Number(row.comments_count ?? row.comments ?? 0),
      saves: Number(row.saves_count ?? row.saves ?? 0),
      shares: Number(row.shares_count ?? row.shares ?? 0),
      liked: Boolean(row.user_liked ?? row.liked),
      saved: Boolean(row.user_saved ?? row.saved)
    };
  }

  async function loadCounts(postIds) {
    const ids = [...new Set((postIds || []).filter(Boolean))];
    if (!ids.length || !window.FX?.client) return new Map();
    try {
      const { data, error } = await FX.client.rpc('frnxup_post_action_counts', { p_post_ids: ids });
      if (error) throw error;
      return new Map((data || []).map(row => [row.post_id, normalizeCounts(row)]));
    } catch (error) {
      console.warn('Frnxup post action counts are unavailable:', error.message || error);
      return new Map();
    }
  }

  async function loadRoomCounts(messageIds) {
    const ids = [...new Set((messageIds || []).filter(Boolean))];
    if (!ids.length || !window.FX?.client || !window.FX?.user) return new Map();
    try {
      const { data, error } = await FX.client.rpc('frnxup_room_message_action_counts', { p_message_ids: ids });
      if (error) throw error;
      return new Map((data || []).map(row => [row.message_id, normalizeCounts(row)]));
    } catch (error) {
      console.warn('Frnxup Room action counts are unavailable:', error.message || error);
      return new Map();
    }
  }

  function actionButton(kind, value, label, active = false, dataAttributes = '') {
    return `<button type="button" class="fx-post-action-button fx-post-action-${kind}${active ? ' active' : ''}" ${dataAttributes} aria-label="${label}, ${count(value)}" title="${label}" aria-pressed="${active ? 'true' : 'false'}">${icons[kind]}<b data-fx-action-count="${kind}">${count(value)}</b></button>`;
  }

  function markup(postId, reactionRows = [], commentCount = 0, actionCounts = {}, commentsEnabled = true) {
    const own = (reactionRows || []).find(row => row.user_id === window.FX?.user?.id)?.reaction || '';
    const stats = normalizeCounts(actionCounts);
    const likes = actionCounts.likes_count != null || actionCounts.likes != null ? stats.likes : (reactionRows || []).length;
    const isLiked = stats.liked || !!own;
    const comments = actionCounts.comments_count != null || actionCounts.comments != null ? stats.comments : Number(commentCount || 0);
    return `<div class="post-actions fx-post-actions-v4" data-fx-action-post="${esc(postId)}" role="group" aria-label="Post actions">
      ${actionButton('like', likes, 'Like', isLiked, `data-fx-post-reaction-button="${esc(postId)}"`)}
      <button type="button" class="fx-post-action-button fx-post-action-comment${commentsEnabled ? '' : ' is-disabled'}" ${commentsEnabled ? `data-comment="${esc(postId)}"` : 'disabled'} aria-label="${commentsEnabled ? `Comments, ${count(comments)}` : 'Comments are turned off'}" title="${commentsEnabled ? 'Comments' : 'Comments are off'}" aria-disabled="${commentsEnabled ? 'false' : 'true'}">${icons.comment}<b data-fx-action-count="comment">${commentsEnabled ? count(comments) : 'Off'}</b></button>
      ${actionButton('save', stats.saves, 'Save', stats.saved, `data-fx-save-button="${esc(postId)}"`)}
      ${actionButton('share', stats.shares, 'Share', false, `data-fx-share-button="${esc(postId)}"`)}
    </div>`;
  }

  function roomMarkup(messageId, roomId, actionCounts = {}) {
    const stats = normalizeCounts(actionCounts);
    return `<div class="post-actions fx-post-actions-v4 fx-room-post-actions" data-fx-room-action-message="${esc(messageId)}" data-fx-room-id="${esc(roomId)}" role="group" aria-label="Room message actions">
      ${actionButton('like', stats.likes, 'Like', stats.liked, `data-fx-room-like="${esc(messageId)}"`)}
      <button type="button" class="fx-post-action-button fx-post-action-comment" data-room-comment="${esc(messageId)}" aria-label="Comments, ${count(stats.comments)}" title="Comments">${icons.comment}<b data-fx-action-count="comment">${count(stats.comments)}</b></button>
      ${actionButton('save', stats.saves, 'Save', stats.saved, `data-fx-room-save="${esc(messageId)}"`)}
      ${actionButton('share', stats.shares, 'Share', false, `data-fx-room-share="${esc(messageId)}"`)}
    </div>`;
  }

  function setCount(host, key, value) {
    const node = host?.querySelector(`[data-fx-action-count="${key}"]`);
    if (node) node.textContent = count(value);
    const button = node?.closest('button');
    if (button) {
      if (key === 'comment' && button.classList.contains('is-disabled')) {
        if (node) node.textContent = 'Off';
        button.setAttribute('aria-label', 'Comments are turned off');
        button.title = 'Comments are off';
        return;
      }
      const label = key === 'comment' ? 'Comments' : key[0].toUpperCase() + key.slice(1);
      button.setAttribute('aria-label', `${label}, ${count(value)}`);
    }
  }

  async function refreshCard(postId) {
    const counts = await loadCounts([postId]);
    const card = document.querySelector(`[data-fx-action-post="${CSS.escape(postId)}"]`);
    const stats = counts.get(postId);
    if (card && stats) {
      setCount(card, 'like', stats.likes); setCount(card, 'comment', stats.comments);
      setCount(card, 'save', stats.saves); setCount(card, 'share', stats.shares);
      card.querySelector('[data-fx-save-button]')?.classList.toggle('active', stats.saved);
      card.querySelector('[data-fx-save-button]')?.setAttribute('aria-pressed', String(stats.saved));
      card.querySelector('[data-fx-post-reaction-button]')?.classList.toggle('active', stats.liked);
      card.querySelector('[data-fx-post-reaction-button]')?.setAttribute('aria-pressed', String(stats.liked));
    }
    return stats;
  }

  async function refreshRoomBar(messageId) {
    const counts = await loadRoomCounts([messageId]);
    const bar = document.querySelector(`[data-fx-room-action-message="${CSS.escape(messageId)}"]`);
    const stats = counts.get(messageId);
    if (bar && stats) {
      setCount(bar, 'like', stats.likes); setCount(bar, 'comment', stats.comments);
      setCount(bar, 'save', stats.saves); setCount(bar, 'share', stats.shares);
      bar.querySelector('[data-fx-room-save]')?.classList.toggle('active', stats.saved);
      bar.querySelector('[data-fx-room-save]')?.setAttribute('aria-pressed', String(stats.saved));
      bar.querySelector('[data-fx-room-like]')?.classList.toggle('active', stats.liked);
      bar.querySelector('[data-fx-room-like]')?.setAttribute('aria-pressed', String(stats.liked));
    }
    return stats;
  }

  async function setReaction(postId, key = 'like', card = null) {
    const FX = window.FX;
    if (!FX?.user) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    if (!FX.client) return FX.toast('Reactions are not available right now.');
    const own = card?.dataset.myReaction || (card?.querySelector('[data-fx-post-reaction-button]')?.classList.contains('active') ? 'like' : '');
    const desired = own === key ? '' : key;
    const button = card?.querySelector('[data-fx-post-reaction-button]');
    if (button) button.disabled = true;
    try {
      if (own) {
        const { error } = await FX.client.from('post_reactions').delete().eq('post_id', postId).eq('user_id', FX.user.id);
        if (error) throw error;
      }
      if (desired) {
        const { error } = await FX.client.from('post_reactions').insert({ post_id: postId, user_id: FX.user.id, actor_page_id: FX.activePageId?.() || null, reaction: desired });
        if (error) throw error;
      }
      if (card) card.dataset.myReaction = desired;
      const stats = await refreshCard(postId);
      if (button) button.classList.toggle('active', !!desired);
      return stats;
    } catch (error) { FX.toast(error?.message || 'Your reaction could not be saved.'); }
    finally { if (button) button.disabled = false; }
  }

  async function togglePostSave(postId, button) {
    const FX = window.FX;
    if (!FX?.user) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    if (!FX.client) return FX.toast('Saving posts is unavailable right now.');
    const active = button?.classList.contains('active');
    if (button) button.disabled = true;
    try {
      const result = active
        ? await FX.client.from('bookmarks').delete().eq('post_id', postId).eq('user_id', FX.user.id)
        : await FX.client.from('bookmarks').insert({ post_id: postId, user_id: FX.user.id });
      if (result.error && !(result.error.code === '23505' && !active)) throw result.error;
      FX.toast(active ? 'Post removed from your saved posts.' : 'Post saved.');
      await refreshCard(postId);
    } catch (error) { FX.toast(error?.message || 'This post could not be saved.'); }
    finally { if (button) button.disabled = false; }
  }

  async function completeShare(url, title, text) {
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return true; }
      catch (error) { if (error?.name === 'AbortError') return false; }
    }
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); window.FX?.toast('Link copied.'); return true; }
    const field = document.createElement('textarea'); field.value = url; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.append(field); field.select();
    const copied = document.execCommand('copy'); field.remove();
    if (!copied) throw new Error('Sharing is unavailable in this browser.');
    window.FX?.toast('Link copied.'); return true;
  }

  async function sharePost(postId, button) {
    const FX = window.FX;
    const url = new URL('/Posts/view.html', location.origin); url.searchParams.set('id', postId);
    if (button) button.disabled = true;
    try {
      const shared = await completeShare(url.toString(), 'Frnxup post', 'Check out this post on Frnxup');
      if (!shared) return;
      if (FX?.user?.id) {
        const { error } = await FX.client.from('post_share_events').insert({ post_id: postId, user_id: FX.user.id });
        if (error) throw error;
        await refreshCard(postId);
      }
    } catch (error) { FX?.toast(error?.message || 'The post could not be shared.'); }
    finally { if (button) button.disabled = false; }
  }

  async function toggleRoomAction(table, messageId, button, action) {
    const FX = window.FX;
    if (!FX?.user) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    const active = button?.classList.contains('active');
    if (button) button.disabled = true;
    try {
      const key = table === 'room_message_reactions' ? 'reaction' : 'bookmark';
      const result = active
        ? await FX.client.from(table).delete().eq('room_message_id', messageId).eq('user_id', FX.user.id)
        : await FX.client.from(table).insert(table === 'room_message_reactions'
          ? { room_message_id: messageId, user_id: FX.user.id, reaction: 'like' }
          : { room_message_id: messageId, user_id: FX.user.id });
      if (result.error && !(result.error.code === '23505' && !active)) throw result.error;
      FX.toast(action === 'like' ? (active ? 'Like removed.' : 'You liked this Room post.') : (active ? 'Removed from saved Room posts.' : 'Room post saved.'));
      await refreshRoomBar(messageId);
    } catch (error) { FX.toast(error?.message || `The Room post could not be ${action === 'like' ? 'liked' : 'saved'}.`); }
    finally { if (button) button.disabled = false; }
  }

  async function shareRoomMessage(messageId, roomId, button) {
    const FX = window.FX;
    if (!FX?.user) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    const url = new URL('/Rooms/view.html', location.origin); url.searchParams.set('id', roomId); url.searchParams.set('message', messageId); url.hash = `room-message-${messageId}`;
    if (button) button.disabled = true;
    try {
      const shared = await completeShare(url.toString(), 'Frnxup Room post', 'See this Room message on Frnxup');
      if (!shared) return;
      const { error } = await FX.client.from('room_message_share_events').insert({ room_message_id: messageId, user_id: FX.user.id });
      if (error) throw error;
      await refreshRoomBar(messageId);
    } catch (error) { FX.toast(error?.message || 'The Room post could not be shared.'); }
    finally { if (button) button.disabled = false; }
  }

  document.addEventListener('click', async event => {
    const like = event.target.closest('[data-fx-post-reaction-button]');
    if (like) {
      event.preventDefault(); event.stopPropagation();
      const card = like.closest('[data-post]');
      await setReaction(like.dataset.fxPostReactionButton, 'like', card);
      return;
    }
    const save = event.target.closest('[data-fx-save-button]');
    if (save) { event.preventDefault(); event.stopPropagation(); await togglePostSave(save.dataset.fxSaveButton, save); return; }
    const share = event.target.closest('[data-fx-share-button]');
    if (share) { event.preventDefault(); event.stopPropagation(); await sharePost(share.dataset.fxShareButton, share); return; }
    const roomLike = event.target.closest('[data-fx-room-like]');
    if (roomLike) { event.preventDefault(); event.stopPropagation(); await toggleRoomAction('room_message_reactions', roomLike.dataset.fxRoomLike, roomLike, 'like'); return; }
    const roomSave = event.target.closest('[data-fx-room-save]');
    if (roomSave) { event.preventDefault(); event.stopPropagation(); await toggleRoomAction('room_message_bookmarks', roomSave.dataset.fxRoomSave, roomSave, 'save'); return; }
    const roomShare = event.target.closest('[data-fx-room-share]');
    if (roomShare) { event.preventDefault(); event.stopPropagation(); await shareRoomMessage(roomShare.dataset.fxRoomShare, roomShare.closest('[data-fx-room-action-message]')?.dataset.fxRoomId, roomShare); return; }
  });

  window.addEventListener('frnxup:comment-added', async event => {
    const detail = event.detail || {};
    if (detail.type === 'room') await refreshRoomBar(detail.id);
    else if (detail.type === 'post' || detail.type === 'reel') await refreshCard(detail.id);
  });

  window.FXPostReactions = { markup, roomMarkup, loadCounts, loadRoomCounts, setReaction, refreshCard, refreshRoomBar, summaryMarkup: () => '' };
})();
