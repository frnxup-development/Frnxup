/* Frnxup multi-media collage and vertical viewer.
   The collage keeps the existing shared post reaction row; each opened media item has its own Like.
   Media navigation is native vertical scrolling with snap-to-item panels, never horizontal swiping. */
(function () {
  'use strict';
  if (window.FXPostMediaInteractions) return;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  }
  function fmt(value) {
    var n = Math.max(0, Number(value) || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(n);
  }

  var galleries = new Map();
  var modePromise = null;
  var modeLoadedAt = 0;
  var MODE_CACHE_MS = 15000;
  var viewer = null;
  var active = null;
  var opener = null;
  var scrollTick = false;

  function matches(element, selector) {
    if (!element || element.nodeType !== 1) return false;
    var fn = element.matches || element.msMatchesSelector || element.webkitMatchesSelector;
    return fn ? fn.call(element, selector) : false;
  }
  function closest(element, selector) {
    while (element && element !== document) {
      if (matches(element, selector)) return element;
      element = element.parentNode;
    }
    return null;
  }

  async function getMode(force) {
    if (!force && modePromise && Date.now() - modeLoadedAt < MODE_CACHE_MS) return modePromise;
    modeLoadedAt = Date.now();
    modePromise = (async function () {
      try {
        var result = await window.FX.client.rpc('frnxup_get_posts_interactions_flow');
        if (result.error) throw result.error;
        return result.data === 'stacked' ? 'stacked' : 'gallery';
      } catch (error) {
        console.warn('Posts Interactions Flow unavailable; using the default collage.', error && error.message ? error.message : error);
        return 'gallery';
      }
    })();
    return modePromise;
  }

  async function loadCounts(ids, scope) {
    if (!ids.length || !window.FX || !window.FX.client) return new Map();
    var rpc = scope === 'room' ? 'frnxup_room_message_media_action_counts' : 'frnxup_post_media_action_counts';
    try {
      var result = await window.FX.client.rpc(rpc, { p_media_ids: ids });
      if (result.error) throw result.error;
      var counts = new Map();
      (result.data || []).forEach(function (row) {
        counts.set(String(row.media_id), {
          likes: Number(row.likes_count || 0),
          liked: !!row.user_liked
        });
      });
      return counts;
    } catch (error) {
      console.warn('Individual media reactions could not be loaded:', error && error.message ? error.message : error);
      return new Map();
    }
  }

  function likeBar(item, stats) {
    stats = stats || {};
    if (!item.id) return '';
    var id = esc(item.id);
    var scope = esc(item.scope);
    var attrs = 'data-fx-media-action-id="' + id + '" data-fx-media-scope="' + scope + '"';
    return '<div class="fx-media-single-reaction" data-fx-media-bar="' + id + '">' +
      '<button type="button" class="fx-media-reaction-like' + (stats.liked ? ' active' : '') + '" data-fx-media-action="like" ' + attrs +
      ' aria-label="' + (stats.liked ? 'Unlike' : 'Like') + ' this ' + (item.type === 'video' ? 'video' : 'photo') + ', ' + fmt(stats.likes || 0) + ' reactions" aria-pressed="' + (stats.liked ? 'true' : 'false') + '">' +
      '<span class="fx-media-reaction-heart" aria-hidden="true">♥</span><b data-fx-media-count="likes">' + fmt(stats.likes || 0) + '</b>' +
      '</button></div>';
  }

  function isRemoteMediaUrl(value) {
    return /^(?:https?:|data:|blob:)/i.test(String(value || '').trim());
  }
  function inferMediaType(item, path) {
    var declared = String(item && (item.type || item.media_type) || '').toLowerCase();
    var cleanPath = String(path || '').split(/[?#]/, 1)[0];
    if (declared === 'video' || declared === 'reel' || declared.indexOf('video/') === 0 || /\.(?:mp4|m4v|mov|webm|ogv|ogg|3gp|avi|mkv)$/i.test(cleanPath)) return 'video';
    return 'image';
  }
  async function resolveMediaItem(item, index, options) {
    item = item || {};
    var path = String(item.path || item.media_path || item.storage_path || '').trim();
    var url = String(item.url || item.signedUrl || item.signed_url || '').trim();
    if (!url && isRemoteMediaUrl(path)) url = path;
    if (path && !isRemoteMediaUrl(path) && window.FX && typeof window.FX.mediaUrl === 'function' && (options.refreshUrls === true || !url)) {
      try {
        var fresh = await window.FX.mediaUrl(path);
        if (fresh) url = fresh;
      } catch (error) {
        console.warn('Could not refresh a media URL from its stored object path.', error && error.message ? error.message : error);
      }
    }
    if (!url && path && !isRemoteMediaUrl(path) && window.FX && window.FX.client && window.FX.client.storage) {
      try {
        var signed = await window.FX.client.storage.from('frnxup-media').createSignedUrl(path, 3600);
        if (!signed.error && signed.data && signed.data.signedUrl) url = signed.data.signedUrl;
      } catch (error) {
        console.warn('Direct Storage signing for a collage item failed.', error && error.message ? error.message : error);
      }
    }
    var type = inferMediaType(item, path);
    var extension = (path.match(/\.([a-z0-9]{2,6})(?:[?#]|$)/i) || [])[1] || (type === 'video' ? 'mp4' : 'jpg');
    return Object.assign({}, item, {
      id: item.id ? String(item.id) : '',
      path: isRemoteMediaUrl(path) ? '' : path,
      media_path: path,
      url: url,
      type: type,
      scope: options.scope === 'room' ? 'room' : 'post',
      parentId: options.parentId || '',
      roomId: options.roomId || '',
      messageId: options.messageId || '',
      name: item.name || ('frnxup-media-' + (index + 1) + '.' + extension.toLowerCase())
    });
  }

  function preview(item, index, key, extraCount) {
    var pathAttr = item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '';
    var mediaStyle = 'position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;background:#211927;';
    var content;
    if (item.type === 'video') {
      content = '<video src="' + esc(item.url) + '"' + pathAttr + ' muted playsinline preload="metadata" style="' + mediaStyle + '" aria-label="Video ' + (index + 1) + '"></video><span class="fx-media-flow-play" aria-hidden="true">▶</span>';
    } else {
      content = '<img src="' + esc(item.url) + '"' + pathAttr + ' loading="lazy" decoding="async" style="' + mediaStyle + '" alt="Photo ' + (index + 1) + ' of this post">';
    }
    if (extraCount > 0) content += '<span class="fx-media-flow-more"><b>+' + extraCount + '</b><small>View all</small></span>';
    /* Keep a real tile size in the markup as a last-resort fallback. Some older
       browsers may skip grid/aspect-ratio declarations; without these dimensions
       the absolutely-positioned image would have a zero-size parent and look blank. */
    return '<button type="button" class="fx-media-flow-open" data-fx-media-open="' + esc(key) + '" data-fx-media-index="' + index + '" aria-label="Open photo and video collection starting at item ' + (index + 1) + '" style="position:relative;display:block;width:100%;height:100%;min-height:140px;padding:0;overflow:hidden;border:0;border-radius:9px;background:#211927;cursor:pointer;">' + content + '</button>';
  }

  async function render(items, options) {
    options = options || {};
    var sourceItems = (items || []).filter(function (item) {
      return item && (item.url || item.path || item.media_path || item.storage_path);
    });
    var prepared = await Promise.all(sourceItems.map(function (item, index) { return resolveMediaItem(item, index, options); }));
    var clean = prepared.filter(function (item) { return !!item.url; });
    if (!clean.length) return '';

    var key = 'fx-media-' + Math.random().toString(36).slice(2);
    var validIds = clean.map(function (item) { return item.id; }).filter(Boolean);
    /* Register and return the collage immediately. Counts are only needed after
       the viewer opens; waiting for an engagement RPC here caused an entire feed
       render to stall when that RPC was slow or temporarily unavailable. */
    var gallery = {
      items: clean,
      scope: options.scope || 'post',
      counts: new Map(),
      title: options.title || 'Photos and videos'
    };
    galleries.set(key, gallery);

    var visibleCount = Math.min(clean.length, 4);
    var visible = clean.slice(0, visibleCount);
    var tiles = visible.map(function (item, index) {
      var extraCount = index === visibleCount - 1 && clean.length > visibleCount ? clean.length - visibleCount : 0;
      var tileHeight = visible.length === 2 ? '100%' : 'calc(50% - 3px)';
      return '<article class="fx-media-flow-card fx-media-flow-card-grid" style="position:relative;display:block;flex:0 0 calc(50% - 3px);width:calc(50% - 3px);min-width:0;min-height:120px;height:' + tileHeight + ';overflow:hidden;background:#211927;">' + preview(item, index, key, extraCount) + '</article>';
    }).join('');
    var markup = '<section class="fx-media-flow-gallery" data-fx-media-flow="gallery" data-fx-media-key="' + esc(key) + '" data-media-count="' + clean.length + '" data-visible-count="' + visible.length + '" aria-label="Photo and video collage" style="display:flex;flex-wrap:wrap;align-items:stretch;gap:6px;width:100%;height:' + (visible.length === 2 ? '230px' : '270px') + ';min-height:220px;margin:12px 0 8px;overflow:hidden;">' + tiles + '</section>';
    if (validIds.length) {
      loadCounts(validIds, options.scope).then(function (counts) {
        gallery.counts = counts || new Map();
        if (active && active.key === key) {
          active.counts = gallery.counts;
          var current = active.items[active.index];
          var bar = viewer && current ? viewer.querySelector('[data-fx-media-bar="' + String(current.id).replace(/"/g, '') + '"]') : null;
          var stats = current && gallery.counts.get(String(current.id));
          if (bar && stats) {
            var button = bar.querySelector('[data-fx-media-action="like"]');
            var count = bar.querySelector('[data-fx-media-count="likes"]');
            if (count) count.textContent = fmt(stats.likes || 0);
            if (button) {
              button.classList.toggle('active', !!stats.liked);
              button.setAttribute('aria-pressed', stats.liked ? 'true' : 'false');
            }
          }
        }
      }).catch(function (error) {
        console.warn('Media reaction counts are temporarily unavailable; the collage remains available.', error && error.message ? error.message : error);
      });
    }
    return markup;
  }

  function ensureViewer() {
    if (viewer) return viewer;
    viewer = document.createElement('div');
    viewer.className = 'fx-media-viewer';
    viewer.setAttribute('aria-hidden', 'true');
    viewer.innerHTML = '<div class="fx-media-viewer-backdrop" data-fx-media-close></div>' +
      '<section class="fx-media-viewer-panel" role="dialog" aria-modal="true" aria-label="Photo and video collection">' +
        '<header class="fx-media-viewer-header">' +
          '<button type="button" class="fx-media-viewer-close" data-fx-media-close aria-label="Close viewer">×</button>' +
          '<b data-fx-media-title>Photos and videos</b>' +
          '<span data-fx-media-position></span>' +
        '</header>' +
        '<div class="fx-media-vertical-scroller" data-fx-media-scroll tabindex="0" aria-label="Swipe up or down to browse media"></div>' +
      '</section>';
    document.body.appendChild(viewer);
    var scroller = viewer.querySelector('[data-fx-media-scroll]');
    scroller.addEventListener('scroll', onViewerScroll, { passive: true });
    return viewer;
  }

  function makeSlide(item, index) {
    var media;
    var pathAttr = item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '';
    if (item.type === 'video') {
      media = '<video src="' + esc(item.url) + '"' + pathAttr + ' controls playsinline preload="none" aria-label="Video ' + (index + 1) + ' of ' + active.items.length + '"></video>';
    } else {
      media = '<img src="' + esc(item.url) + '"' + pathAttr + ' loading="lazy" decoding="async" alt="Photo ' + (index + 1) + ' of ' + active.items.length + '">';
    }
    return '<section class="fx-media-vertical-slide" data-fx-media-slide="' + index + '" aria-label="Media ' + (index + 1) + ' of ' + active.items.length + '">' +
      '<div class="fx-media-vertical-stage">' + media + '</div>' +
      '<div class="fx-media-vertical-reaction">' + likeBar(item, active.counts.get(item.id)) + '</div>' +
      '</section>';
  }

  function updateHeader() {
    if (!viewer || !active) return;
    var item = active.items[active.index];
    var title = viewer.querySelector('[data-fx-media-title]');
    var position = viewer.querySelector('[data-fx-media-position]');
    if (title) title.textContent = item.type === 'video' ? 'Video' : 'Photo';
    if (position) position.textContent = (active.index + 1) + ' / ' + active.items.length;
    var slides = viewer.querySelectorAll('.fx-media-vertical-slide');
    Array.prototype.forEach.call(slides, function (slide, index) {
      var video = slide.querySelector('video');
      if (video) {
        if (index !== active.index && !video.paused) video.pause();
        video.preload = index === active.index ? 'metadata' : 'none';
      }
    });
  }

  function onViewerScroll() {
    if (scrollTick) return;
    scrollTick = true;
    var run = function () {
      scrollTick = false;
      if (!viewer || !active || !viewer.classList.contains('open')) return;
      var scroller = viewer.querySelector('[data-fx-media-scroll]');
      if (!scroller) return;
      var height = Math.max(1, scroller.clientHeight);
      var index = Math.max(0, Math.min(active.items.length - 1, Math.round(scroller.scrollTop / height)));
      if (index !== active.index) {
        active.index = index;
        updateHeader();
      }
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else window.setTimeout(run, 30);
  }

  function renderViewer() {
    if (!viewer || !active) return;
    var scroller = viewer.querySelector('[data-fx-media-scroll]');
    scroller.innerHTML = active.items.map(makeSlide).join('');
    scroller.scrollTop = 0;
    updateHeader();
  }

  function scrollToIndex(index) {
    if (!viewer || !active) return;
    index = Math.max(0, Math.min(Number(index) || 0, active.items.length - 1));
    var scroller = viewer.querySelector('[data-fx-media-scroll]');
    var slide = scroller && scroller.querySelector('[data-fx-media-slide="' + index + '"]');
    if (slide) scroller.scrollTop = index * Math.max(1, scroller.clientHeight || scroller.offsetHeight);
    active.index = index;
    updateHeader();
  }

  function openGallery(key, index) {
    var gallery = galleries.get(String(key));
    if (!gallery) return;
    opener = document.activeElement;
    active = {
      key: String(key),
      items: gallery.items,
      counts: gallery.counts || new Map(),
      scope: gallery.scope,
      title: gallery.title,
      index: Math.max(0, Math.min(Number(index) || 0, gallery.items.length - 1))
    };
    ensureViewer();
    renderViewer();
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fx-media-viewer-open');
    scrollToIndex(active.index);
  }

  function openById(mediaId) {
    var found = null;
    galleries.forEach(function (gallery, key) {
      var index = -1;
      gallery.items.some(function (item, itemIndex) {
        if (item.id === String(mediaId)) { index = itemIndex; return true; }
        return false;
      });
      if (index >= 0) found = { key: key, index: index };
    });
    if (found) { openGallery(found.key, found.index); return true; }
    return false;
  }

  function closeViewer() {
    if (!viewer) return;
    var videos = viewer.querySelectorAll('video');
    Array.prototype.forEach.call(videos, function (video) { try { video.pause(); } catch (ignore) {} });
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fx-media-viewer-open');
    var scroller = viewer.querySelector('[data-fx-media-scroll]');
    if (scroller) { scroller.innerHTML = ''; scroller.scrollTop = 0; }
    active = null;
    if (opener && opener.focus && opener.isConnected) opener.focus();
  }

  async function refreshMedia(mediaId, scope) {
    if (!mediaId) return {};
    var result = await loadCounts([mediaId], scope);
    var stats = result.get(String(mediaId)) || { likes: 0, liked: false };
    galleries.forEach(function (gallery) {
      if (gallery.items.some(function (item) { return item.id === String(mediaId); })) gallery.counts.set(String(mediaId), stats);
    });
    var bars = document.querySelectorAll('[data-fx-media-bar]');
    Array.prototype.forEach.call(bars, function (bar) {
      if (bar.getAttribute('data-fx-media-bar') !== String(mediaId)) return;
      var button = bar.querySelector('[data-fx-media-action="like"]');
      var count = bar.querySelector('[data-fx-media-count="likes"]');
      if (count) count.textContent = fmt(stats.likes || 0);
      if (button) {
        button.classList.toggle('active', !!stats.liked);
        button.setAttribute('aria-pressed', stats.liked ? 'true' : 'false');
        button.setAttribute('aria-label', (stats.liked ? 'Unlike' : 'Like') + ' this media, ' + fmt(stats.likes || 0) + ' reactions');
      }
    });
    if (active && active.items.some(function (item) { return item.id === String(mediaId); })) active.counts.set(String(mediaId), stats);
    return stats;
  }

  async function handleAction(button) {
    var FX = window.FX;
    if (!FX || !FX.user) {
      location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
      return;
    }
    if (!FX.client) {
      if (FX.toast) FX.toast('Media reactions are unavailable right now.');
      return;
    }
    var action = button.getAttribute('data-fx-media-action');
    if (action !== 'like') return;
    var mediaId = button.getAttribute('data-fx-media-action-id');
    var scope = button.getAttribute('data-fx-media-scope');
    if (!mediaId) return;
    var table = scope === 'room' ? 'room_message_media_reactions' : 'post_media_reactions';
    var wasActive = button.classList.contains('active');
    button.disabled = true;
    try {
      var query = FX.client.from(table);
      var result = wasActive
        ? await query.delete().eq('media_id', mediaId).eq('user_id', FX.user.id)
        : await query.insert({ media_id: mediaId, user_id: FX.user.id, reaction: 'like' });
      if (result.error && !(result.error.code === '23505' && !wasActive)) throw result.error;
      var stats = await refreshMedia(mediaId, scope);
      if (FX.toast) FX.toast(wasActive ? 'Media reaction removed.' : 'You reacted to this media.');
      /* Keep every duplicate rendering of this item in sync without moving the viewer. */
      if (active) {
        var current = active.items[active.index];
        if (current && current.id === String(mediaId)) updateHeader();
      }
      return stats;
    } catch (error) {
      if (FX.toast) FX.toast(error && error.message ? error.message : 'This media reaction could not be saved.');
    } finally {
      button.disabled = false;
    }
  }

  window.addEventListener('frnxup:comment-added', function (event) {
    var detail = event.detail || {};
    if (detail.type === 'media') refreshMedia(String(detail.id || ''), 'post');
    else if (detail.type === 'room_media') refreshMedia(String(detail.id || ''), 'room');
  });

  document.addEventListener('error', function (event) {
    var element = event.target;
    if (!element || !/^(IMG|VIDEO)$/.test(element.tagName || '')) return;
    var path = element.getAttribute('data-fx-media-object-path');
    if (!path || element.getAttribute('data-fx-media-url-retried') === '1' || !window.FX || typeof window.FX.mediaUrl !== 'function') return;
    element.setAttribute('data-fx-media-url-retried', '1');
    window.FX.mediaUrl(path).then(function (fresh) {
      if (fresh && fresh !== element.src) element.src = fresh;
    }).catch(function (error) {
      console.warn('Post collage media could not be refreshed.', error && error.message ? error.message : error);
    });
  }, true);

  document.addEventListener('click', function (event) {
    var reactionToggle = closest(event.target, '[data-fx-post-reaction-toggle]');
    if (reactionToggle) {
      event.preventDefault();
      var revealRoot = closest(reactionToggle, '[data-fx-post-reaction-reveal]');
      var reactionPanel = revealRoot && revealRoot.querySelector('[data-fx-post-reaction-panel]');
      if (reactionPanel) {
        var expanded = reactionToggle.getAttribute('aria-expanded') === 'true';
        reactionPanel.hidden = expanded;
        reactionToggle.setAttribute('aria-expanded', String(!expanded));
        reactionToggle.classList.toggle('is-expanded', !expanded);
        var label = reactionToggle.querySelector('[data-fx-post-reaction-toggle-label]');
        if (label) label.textContent = expanded ? 'Tap to view reactions' : 'Hide reactions';
      }
      return;
    }
    var action = closest(event.target, '[data-fx-media-action]');
    if (action) {
      event.preventDefault();
      event.stopPropagation();
      handleAction(action);
      return;
    }
    var close = closest(event.target, '[data-fx-media-close]');
    if (close) {
      event.preventDefault();
      closeViewer();
      return;
    }
    var open = closest(event.target, '[data-fx-media-open]');
    if (open) {
      event.preventDefault();
      openGallery(open.getAttribute('data-fx-media-open'), open.getAttribute('data-fx-media-index'));
    }
  });

  document.addEventListener('keydown', function (event) {
    var commentsOpen = !!document.querySelector('.fx-unified-comments-modal');
    if (event.key === 'Escape' && viewer && viewer.classList.contains('open') && !commentsOpen) {
      closeViewer();
      return;
    }
    if (!viewer || !viewer.classList.contains('open') || commentsOpen || !active) return;
    if (event.key === 'ArrowDown') scrollToIndex(active.index + 1);
    if (event.key === 'ArrowUp') scrollToIndex(active.index - 1);
  });

  window.FXPostMediaInteractions = {
    render: render,
    revealActions: function () { return ''; },
    getMode: getMode,
    openById: openById,
    closeViewer: closeViewer,
    refreshMedia: refreshMedia
  };
})();
