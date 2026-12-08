/* Per-photo/per-video reactions for multi-media Live Feed, Room and Page posts.
   The parent post reaction bar remains intact; every media item also has its own
   like, comments, save and share actions. */
(function () {
  'use strict';
  if (window.FXPostMediaInteractions) return;

  var esc = function (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
  };
  var fmt = function (value) {
    var n = Math.max(0, Number(value) || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(n);
  };
  var galleries = new Map();
  var modePromise = null;
  var modeLoadedAt = 0;
  var MODE_CACHE_MS = 15000;
  var viewer = null;
  var active = null;
  var opener = null;
  var startX = 0;
  var startY = 0;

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
  function svgIcon(kind, activeState) {
    var paths = {
      like: '<path d="M20.8 8.7c0 5.5-8.8 11-8.8 11S3.2 14.2 3.2 8.7A4.7 4.7 0 0 1 12 6.1a4.7 4.7 0 0 1 8.8 2.6Z"/>',
      comment: '<path d="M20 11.5a7.5 7.5 0 0 1-7.8 7.2 8.5 8.5 0 0 1-3.4-.7L4 19l1.2-4A7 7 0 0 1 4.5 11.5 7.5 7.5 0 0 1 12.2 4 7.5 7.5 0 0 1 20 11.5Z"/>',
      save: '<path d="M6 4.5h12v16l-6-4-6 4v-16Z"/>',
      share: '<path d="M14 5l6 6-6 6"/><path d="M20 11H11a6 6 0 0 0-6 6v2"/>'
    };
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="fx-media-icon fx-media-icon-' + kind + (activeState ? ' is-active' : '') + '"' + (kind === 'like' && activeState ? ' style="fill:currentColor"' : '') + '>' + paths[kind] + '</svg>';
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
        console.warn('Posts Interactions Flow unavailable; using the default gallery presentation.', error && error.message ? error.message : error);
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
        counts.set(row.media_id, {
          likes: Number(row.likes_count || 0),
          comments: Number(row.comments_count || 0),
          saves: Number(row.saves_count || 0),
          shares: Number(row.shares_count || 0),
          liked: !!row.user_liked,
          saved: !!row.user_saved
        });
      });
      return counts;
    } catch (error) {
      console.warn('Individual media action counts could not be loaded:', error && error.message ? error.message : error);
      return new Map();
    }
  }

  function actionBar(item, stats) {
    stats = stats || {};
    var id = esc(item.id);
    var scope = esc(item.scope);
    var parent = esc(item.parentId || '');
    var room = esc(item.roomId || '');
    var message = esc(item.messageId || '');
    var attrs = 'data-fx-media-action-id="' + id + '" data-fx-media-scope="' + scope + '" data-fx-media-parent="' + parent + '" data-fx-media-room="' + room + '" data-fx-media-message="' + message + '"';
    function button(kind, label, count, selected) {
      return '<button type="button" class="fx-media-action fx-media-action-' + kind + (selected ? ' active' : '') + '" data-fx-media-action="' + kind + '" ' + attrs + ' aria-label="' + label + ', ' + fmt(count) + '" aria-pressed="' + (selected ? 'true' : 'false') + '" title="' + label + '"><span class="fx-media-action-icon">' + svgIcon(kind, selected) + '</span><b data-fx-media-count="' + (kind === 'comment' ? 'comments' : kind) + '">' + fmt(count) + '</b></button>';
    }
    return '<div class="fx-media-actions" data-fx-media-bar="' + id + '" aria-label="Individual media actions">' +
      button('like', 'Like', stats.likes || 0, !!stats.liked) +
      button('comment', 'Comments', stats.comments || 0, false) +
      button('save', 'Save', stats.saves || 0, !!stats.saved) +
      button('share', 'Share', stats.shares || 0, false) +
      '</div>';
  }

  function mediaPreview(item, index, extraCount, buttonClass, key) {
    var content;
    var pathAttr = item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '';
    var mediaStyle = 'position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;background:#302538;';
    if (item.type === 'video') {
      content = '<video src="' + esc(item.url) + '"' + pathAttr + ' muted playsinline preload="metadata" style="' + mediaStyle + '" aria-label="Video ' + (index + 1) + '"></video><span class="fx-media-flow-play" aria-hidden="true"><span>▶</span></span>';
    } else {
      content = '<img src="' + esc(item.url) + '"' + pathAttr + ' loading="lazy" decoding="async" style="' + mediaStyle + '" alt="Photo ' + (index + 1) + ' of this post">';
    }
    if (extraCount > 0) content += '<span class="fx-media-flow-more"><b>+' + extraCount + '</b><small>View all</small></span>';
    return '<button type="button" class="' + buttonClass + '" data-fx-media-open="' + esc(key) + '" data-fx-media-index="' + index + '" aria-label="Open all ' + (item.type === 'video' ? 'photos and videos, starting with video ' : 'photos and videos, starting with photo ') + (index + 1) + '" style="position:relative;display:block;width:100%;height:100%;min-height:0;padding:0;overflow:hidden;border:0;border-radius:9px;background:#302538;">' + content + '</button>';
  }
  function galleryCard(item, index, key, stats, extraCount, stacked, hideTileActions) {
    var stageClass = stacked ? 'fx-media-flow-open fx-media-flow-open-stacked' : 'fx-media-flow-open';
    return '<article class="fx-media-flow-card' + (stacked ? ' fx-media-flow-card-stacked' : ' fx-media-flow-card-grid') + '">' +
      mediaPreview(item, index, extraCount, stageClass, key) +
      (hideTileActions || !item.id ? '' : actionBar(item, stats)) +
      '</article>';
  }

  /* Wrap post-level actions and the independent action row for every media item.
     galleryMarkup provides the registered gallery key created by render(). */
  function revealActions(markup, contextId, galleryMarkup) {
    var safeId = String(contextId || 'post').replace(/[^a-zA-Z0-9_-]/g, '') || 'post';
    var galleryKeyMatch = String(galleryMarkup || '').match(/data-fx-media-key="([^"]+)"/);
    var gallery = galleryKeyMatch ? galleries.get(galleryKeyMatch[1]) : null;
    var individual = '';
    if (gallery && gallery.items && gallery.items.length) {
      individual = '<section class="fx-media-individual-actions" aria-label="Independent media interactions">' +
        '<h4 class="fx-media-individual-heading">Interactions for each photo or video</h4>' +
        gallery.items.map(function (item, index) {
          var label = item.type === 'video' ? 'Video ' : 'Photo ';
          return '<article class="fx-media-individual-action-item" data-fx-media-item-row="' + esc(item.id || ('item-' + index)) + '">' +
            '<div class="fx-media-individual-action-title"><span class="fx-media-individual-index">' + (index + 1) + '</span><b>' + label + (index + 1) + '</b></div>' +
            (item.id ? actionBar(item, gallery.counts.get(item.id)) : '<p class="fx-media-individual-unavailable">Individual actions are unavailable for this older attachment.</p>') +
            '</article>';
        }).join('') +
        '</section>';
    }
    var parentActions = markup ? '<section class="fx-parent-post-engagement"><h4 class="fx-parent-post-engagement-heading">Post interactions</h4>' + markup + '</section>' : '';
    var panelMarkup = individual + parentActions;
    if (!panelMarkup) return '';
    var panelId = 'fx-post-reactions-' + safeId;
    return '<section class="fx-post-reaction-reveal" data-fx-post-reaction-reveal>' +
      '<button type="button" class="fx-post-reaction-reveal-toggle" data-fx-post-reaction-toggle aria-expanded="false" aria-controls="' + esc(panelId) + '">' +
        '<span data-fx-post-reaction-toggle-label>Tap to view reactions</span>' +
        '<span class="fx-post-reaction-reveal-chevron" aria-hidden="true">⌄</span>' +
      '</button>' +
      '<div class="fx-post-reaction-reveal-panel" id="' + esc(panelId) + '" data-fx-post-reaction-panel hidden>' + panelMarkup + '</div>' +
    '</section>';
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
    /* Retry directly against Storage if the common media helper did not return a URL. */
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

  async function render(items, options) {
    options = options || {};
    var sourceItems = (items || []).filter(function (item) {
      return item && (item.url || item.path || item.media_path || item.storage_path);
    });
    var prepared = await Promise.all(sourceItems.map(function (item, index) {
      return resolveMediaItem(item, index, options);
    }));
    var clean = prepared.filter(function (item) { return !!item.url; });
    if (!clean.length) return '';

    /* The approved feed presentation is always a collage. Individual controls are
       revealed below it, and also remain available inside the full media viewer. */
    var key = 'fx-media-' + Math.random().toString(36).slice(2);
    var validIds = clean.map(function (item) { return item.id; }).filter(Boolean);
    var counts = await loadCounts(validIds, options.scope);
    var gallery = {
      items: clean,
      mode: 'gallery',
      scope: options.scope || 'post',
      counts: counts,
      title: options.title || 'Photos and videos'
    };
    galleries.set(key, gallery);

    var visibleCount = Math.min(clean.length, 4);
    var visible = clean.slice(0, visibleCount);
    var tiles = visible.map(function (item, index) {
      var extraCount = index === visibleCount - 1 && clean.length > visibleCount ? clean.length - visibleCount : 0;
      return galleryCard(item, index, key, counts.get(item.id), extraCount, false, true);
    }).join('');
    return '<section class="fx-media-flow-gallery" data-fx-media-flow="gallery" data-fx-media-key="' + esc(key) + '" data-media-count="' + clean.length + '" data-visible-count="' + visible.length + '" aria-label="Photo and video collage">' + tiles + '</section>';
  }

  function shareUrl(item) {
    if (item.scope === 'room') {
      return location.origin + '/Rooms/view.html?id=' + encodeURIComponent(item.roomId) + '&message=' + encodeURIComponent(item.messageId) + '&media=' + encodeURIComponent(item.id);
    }
    return location.origin + '/Posts/view.html?id=' + encodeURIComponent(item.parentId) + '&media=' + encodeURIComponent(item.id);
  }

  function ensureViewer() {
    if (viewer) return viewer;
    viewer = document.createElement('div');
    viewer.className = 'fx-media-viewer';
    viewer.setAttribute('aria-hidden', 'true');
    viewer.innerHTML = '<div class="fx-media-viewer-backdrop" data-fx-media-close></div>' +
      '<section class="fx-media-viewer-panel" role="dialog" aria-modal="true" aria-label="Photo and video gallery">' +
        '<header class="fx-media-viewer-header">' +
          '<button type="button" class="fx-media-viewer-close" data-fx-media-close aria-label="Close viewer">×</button>' +
          '<button type="button" class="fx-media-viewer-back" data-fx-media-back hidden>‹ All media</button>' +
          '<b data-fx-media-title>Photos and videos</b>' +
          '<span data-fx-media-position></span>' +
        '</header>' +
        '<div class="fx-media-viewer-overview" data-fx-media-overview></div>' +
        '<div class="fx-media-viewer-focus" data-fx-media-focus hidden>' +
          '<div class="fx-media-viewer-stage" data-fx-media-stage></div>' +
          '<nav class="fx-media-viewer-nav"><button type="button" data-fx-media-prev aria-label="Previous media">‹</button><span>Swipe to view other photos and videos</span><button type="button" data-fx-media-next aria-label="Next media">›</button></nav>' +
          '<div data-fx-media-viewer-actions></div>' +
        '</div>' +
      '</section>';
    document.body.appendChild(viewer);

    var stage = viewer.querySelector('[data-fx-media-stage]');
    if (window.PointerEvent) {
      stage.addEventListener('pointerdown', function (event) { startX = event.clientX; startY = event.clientY; });
      stage.addEventListener('pointerup', function (event) {
        var dx = event.clientX - startX;
        var dy = event.clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) move(dx < 0 ? 1 : -1);
      });
    } else {
      stage.addEventListener('touchstart', function (event) {
        if (!event.touches || !event.touches.length) return;
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', function (event) {
        if (!event.changedTouches || !event.changedTouches.length) return;
        var dx = event.changedTouches[0].clientX - startX;
        var dy = event.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) move(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    return viewer;
  }

  function renderOverview() {
    if (!viewer || !active) return;
    var host = viewer.querySelector('[data-fx-media-overview]');
    host.innerHTML = '<div class="fx-media-viewer-grid">' + active.items.map(function (item, index) {
      var preview;
      if (item.type === 'video') {
        preview = '<video src="' + esc(item.url) + '"' + (item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '') + ' muted playsinline preload="metadata" aria-label="Video ' + (index + 1) + '"></video><span class="fx-media-flow-play" aria-hidden="true"><span>▶</span></span>';
      } else {
        preview = '<img src="' + esc(item.url) + '"' + (item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '') + ' loading="lazy" decoding="async" alt="Photo ' + (index + 1) + '">';
      }
      return '<article class="fx-media-viewer-item"><button type="button" class="fx-media-viewer-open-item" data-fx-media-viewer-open="' + index + '" aria-label="Open ' + (item.type === 'video' ? 'video ' : 'photo ') + (index + 1) + '">' + preview +
        '<span class="fx-media-viewer-item-number">' + (index + 1) + ' / ' + active.items.length + '</span></button>' +
        (item.id ? actionBar(item, active.counts.get(item.id)) : '') + '</article>';
    }).join('') + '</div>';
  }

  function renderFocus() {
    if (!viewer || !active) return;
    var item = active.items[active.index];
    viewer.querySelector('[data-fx-media-stage]').innerHTML = item.type === 'video'
      ? '<video src="' + esc(item.url) + '"' + (item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '') + ' controls autoplay playsinline preload="metadata" aria-label="Video ' + (active.index + 1) + ' of ' + active.items.length + '"></video>'
      : '<img src="' + esc(item.url) + '"' + (item.path ? ' data-fx-media-object-path="' + esc(item.path) + '"' : '') + ' alt="Photo ' + (active.index + 1) + ' of ' + active.items.length + '">';
    viewer.querySelector('[data-fx-media-viewer-actions]').innerHTML = item.id ? actionBar(item, active.counts.get(item.id)) : '';
    viewer.querySelector('[data-fx-media-prev]').disabled = active.index === 0;
    viewer.querySelector('[data-fx-media-next]').disabled = active.index === active.items.length - 1;
    viewer.querySelector('[data-fx-media-position]').textContent = (active.index + 1) + ' of ' + active.items.length;
    viewer.querySelector('[data-fx-media-title]').textContent = item.type === 'video' ? 'Video' : 'Photo';
  }

  function renderViewer() {
    if (!viewer || !active) return;
    var isOverview = active.view === 'overview';
    viewer.querySelector('[data-fx-media-back]').hidden = isOverview;
    viewer.querySelector('[data-fx-media-overview]').hidden = !isOverview;
    viewer.querySelector('[data-fx-media-focus]').hidden = isOverview;
    if (isOverview) {
      viewer.querySelector('[data-fx-media-title]').textContent = active.title;
      viewer.querySelector('[data-fx-media-position]').textContent = active.items.length + ' items';
      renderOverview();
    } else {
      renderFocus();
    }
  }

  function openGallery(key, index, view) {
    var gallery = galleries.get(String(key));
    if (!gallery) return;
    opener = document.activeElement;
    active = Object.assign({}, gallery, {
      index: Math.max(0, Math.min(Number(index) || 0, gallery.items.length - 1)),
      view: view || 'overview'
    });
    ensureViewer();
    renderViewer();
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fx-media-viewer-open');
    var closeButton = viewer.querySelector('[data-fx-media-close]');
    if (closeButton && closeButton.focus) closeButton.focus();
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
    if (found) {
      openGallery(found.key, found.index, 'focus');
      return true;
    }
    return false;
  }

  function closeViewer() {
    if (!viewer) return;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('fx-media-viewer-open');
    viewer.querySelector('[data-fx-media-overview]').innerHTML = '';
    viewer.querySelector('[data-fx-media-stage]').innerHTML = '';
    viewer.querySelector('[data-fx-media-viewer-actions]').innerHTML = '';
    active = null;
    if (opener && opener.focus && opener.isConnected) opener.focus();
  }

  function move(delta) {
    if (!active || active.view !== 'focus') return;
    var next = active.index + delta;
    if (next < 0 || next >= active.items.length) return;
    active.index = next;
    renderViewer();
  }

  function backToOverview() {
    if (!active) return;
    active.view = 'overview';
    renderViewer();
  }

  async function refreshMedia(mediaId, scope) {
    var result = await loadCounts([mediaId], scope);
    var stats = result.get(mediaId) || {};
    var bars = document.querySelectorAll('[data-fx-media-bar]');
    Array.prototype.forEach.call(bars, function (bar) {
      if (bar.getAttribute('data-fx-media-bar') !== String(mediaId)) return;
      var keys = [
        ['like', stats.likes || 0],
        ['comments', stats.comments || 0],
        ['save', stats.saves || 0],
        ['share', stats.shares || 0]
      ];
      keys.forEach(function (pair) {
        var countNode = bar.querySelector('[data-fx-media-count="' + pair[0] + '"]');
        if (countNode) countNode.textContent = fmt(pair[1]);
        var button = countNode ? closest(countNode, 'button') : null;
        if (button) button.setAttribute('aria-label', (pair[0] === 'comments' ? 'Comments' : pair[0].charAt(0).toUpperCase() + pair[0].slice(1)) + ', ' + fmt(pair[1]));
      });
      var like = bar.querySelector('[data-fx-media-action="like"]');
      if (like) {
        like.classList.toggle('active', !!stats.liked);
        like.setAttribute('aria-pressed', String(!!stats.liked));
      }
      var save = bar.querySelector('[data-fx-media-action="save"]');
      if (save) {
        save.classList.toggle('active', !!stats.saved);
        save.setAttribute('aria-pressed', String(!!stats.saved));
      }
    });
    galleries.forEach(function (gallery) {
      if (gallery.items.some(function (item) { return item.id === String(mediaId); })) gallery.counts.set(String(mediaId), stats);
    });
    if (active && active.items.some(function (item) { return item.id === String(mediaId); })) {
      active.counts.set(String(mediaId), stats);
      renderViewer();
    }
    return stats;
  }

  function findMedia(mediaId) {
    var found = null;
    galleries.forEach(function (gallery) {
      if (!found) {
        gallery.items.some(function (item) {
          if (item.id === String(mediaId)) { found = item; return true; }
          return false;
        });
      }
    });
    return found;
  }

  async function handleAction(button) {
    var FX = window.FX;
    if (!FX || !FX.user) {
      location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
      return;
    }
    if (!FX.client) {
      FX.toast('Media interactions are unavailable right now.');
      return;
    }
    var action = button.getAttribute('data-fx-media-action');
    var mediaId = button.getAttribute('data-fx-media-action-id');
    var scope = button.getAttribute('data-fx-media-scope');
    var room = scope === 'room';
    var tables = room ? {
      like: 'room_message_media_reactions',
      save: 'room_message_media_bookmarks',
      share: 'room_message_media_share_events'
    } : {
      like: 'post_media_reactions',
      save: 'post_media_bookmarks',
      share: 'post_media_share_events'
    };
    if (!mediaId) return;
    if (action === 'comment') {
      if (!window.FrnxupComments) {
        FX.toast('Comments are unavailable. Refresh and try again.');
        return;
      }
      window.FrnxupComments.openModal({ type: room ? 'room_media' : 'media', contextId: mediaId, title: 'Media comments' });
      return;
    }
    if (!tables[action]) return;

    var wasActive = button.classList.contains('active');
    button.disabled = true;
    try {
      if (action === 'like' || action === 'save') {
        var query = FX.client.from(tables[action]);
        var result = wasActive
          ? await query.delete().eq('media_id', mediaId).eq('user_id', FX.user.id)
          : await query.insert(Object.assign({ media_id: mediaId, user_id: FX.user.id }, action === 'like' ? { reaction: 'like' } : {}));
        if (result.error && !(result.error.code === '23505' && !wasActive)) throw result.error;
      } else if (action === 'share') {
        var item = findMedia(mediaId);
        if (!item) throw new Error('This media link is no longer available.');
        var url = shareUrl(item);
        if (navigator.share) {
          try {
            await navigator.share({ title: 'Frnxup photo/video', text: 'View this media on Frnxup', url: url });
          } catch (shareError) {
            if (shareError && shareError.name === 'AbortError') return;
            throw shareError;
          }
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
          FX.toast('Individual media link copied.');
        } else {
          var field = document.createElement('textarea');
          field.value = url;
          document.body.appendChild(field);
          field.select();
          document.execCommand('copy');
          if (field.parentNode) field.parentNode.removeChild(field);
          FX.toast('Individual media link copied.');
        }
        var shareResult = await FX.client.from(tables.share).insert({ media_id: mediaId, user_id: FX.user.id });
        if (shareResult.error) throw shareResult.error;
      }
      await refreshMedia(mediaId, scope);
      if (action === 'like') FX.toast(wasActive ? 'Like removed.' : 'Media liked.');
      if (action === 'save') FX.toast(wasActive ? 'Removed from saved media.' : 'Media saved.');
    } catch (error) {
      FX.toast(error && error.message ? error.message : 'This media action could not be completed.');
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
    var back = closest(event.target, '[data-fx-media-back]');
    if (back) {
      event.preventDefault();
      backToOverview();
      return;
    }
    var previous = closest(event.target, '[data-fx-media-prev]');
    if (previous) { event.preventDefault(); move(-1); return; }
    var next = closest(event.target, '[data-fx-media-next]');
    if (next) { event.preventDefault(); move(1); return; }
    var focusItem = closest(event.target, '[data-fx-media-viewer-open]');
    if (focusItem && active) {
      event.preventDefault();
      active.index = Math.max(0, Math.min(Number(focusItem.getAttribute('data-fx-media-viewer-open')) || 0, active.items.length - 1));
      active.view = 'focus';
      renderViewer();
      return;
    }
    var open = closest(event.target, '[data-fx-media-open]');
    if (open) {
      event.preventDefault();
      openGallery(open.getAttribute('data-fx-media-open'), open.getAttribute('data-fx-media-index'), 'overview');
    }
  });

  document.addEventListener('keydown', function (event) {
    var commentsOpen = !!document.querySelector('.fx-unified-comments-modal');
    if (event.key === 'Escape' && viewer && viewer.classList.contains('open') && !commentsOpen) {
      closeViewer();
      return;
    }
    var tile = closest(event.target, '[data-fx-media-open]');
    if (tile && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      openGallery(tile.getAttribute('data-fx-media-open'), tile.getAttribute('data-fx-media-index'), 'overview');
      return;
    }
    if (viewer && viewer.classList.contains('open') && !commentsOpen && active && active.view === 'focus') {
      if (event.key === 'ArrowLeft') move(-1);
      if (event.key === 'ArrowRight') move(1);
    }
  });

  window.FXPostMediaInteractions = {
    render: render,
    revealActions: revealActions,
    getMode: getMode,
    openById: openById,
    closeViewer: closeViewer,
    refreshMedia: refreshMedia
  };
})();
