/* Independent social actions for every Frnxup sponsored campaign card. */
(function () {
  'use strict';
  if (window.FXAdInteractions) return;

  function toast(message, type) {
    if (window.FrnxupPrompts && window.FrnxupPrompts.toast) window.FrnxupPrompts.toast(message, type || 'info');
    else if (window.FX && window.FX.toast) window.FX.toast(message);
  }
  function requireUser() {
    if (window.FX && window.FX.user && window.FX.client) return true;
    var next = location.pathname + location.search + location.hash;
    location.href = '/Auth/index.html?next=' + encodeURIComponent(next);
    return false;
  }
  function cardsFor(campaignId) {
    var nodes = document.querySelectorAll('[data-ad-card]'), out = [];
    for (var i = 0; i < nodes.length; i++) if (nodes[i].getAttribute('data-ad-card') === campaignId) out.push(nodes[i]);
    return out;
  }
  function setCount(card, kind, value) {
    var node = card.querySelector('[data-fx-ad-count="' + kind + '"]');
    if (node) node.textContent = String(Math.max(0, Number(value) || 0));
    var button = kind === 'comments' ? card.querySelector('[data-comment-type="ad"]') : card.querySelector('[data-fx-ad-' + (kind === 'likes' ? 'like' : kind === 'saves' ? 'save' : 'share') + ']');
    if (button) button.setAttribute('aria-label', (kind.charAt(0).toUpperCase() + kind.slice(1)) + ', ' + String(Math.max(0, Number(value) || 0)));
  }
  function applyCounts(card, row) {
    if (!row) return;
    setCount(card, 'likes', row.likes_count);
    setCount(card, 'comments', row.comments_count);
    setCount(card, 'saves', row.saves_count);
    setCount(card, 'shares', row.shares_count);
    var like = card.querySelector('[data-fx-ad-like]');
    var save = card.querySelector('[data-fx-ad-save]');
    if (like) { like.classList.toggle('active', !!row.user_liked); like.setAttribute('aria-pressed', row.user_liked ? 'true' : 'false'); }
    if (save) { save.classList.toggle('active', !!row.user_saved); save.setAttribute('aria-pressed', row.user_saved ? 'true' : 'false'); }
    if (row.user_hidden) card.setAttribute('data-ad-user-hidden', '1');
  }
  function hydrate(host, destination) {
    if (!window.FX || !FX.client) return Promise.resolve();
    host = host || document;
    var nodes = host.querySelectorAll('[data-ad-card]'), ids = [], target = destination || '';
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].getAttribute('data-ad-hydrated') === '1') continue;
      nodes[i].setAttribute('data-ad-hydrated', '1');
      if (!target) target = nodes[i].getAttribute('data-ad-destination') || 'general_live';
      if (ids.indexOf(nodes[i].getAttribute('data-ad-card')) === -1) ids.push(nodes[i].getAttribute('data-ad-card'));
    }
    if (!ids.length) return Promise.resolve();
    return FX.client.rpc('frnxup_ads_action_counts', { p_campaign_ids: ids, p_destination: target }).then(function (result) {
      if (result.error) throw result.error;
      var rows = result.data || [];
      for (var x = 0; x < rows.length; x++) {
        var cards = cardsFor(rows[x].campaign_id);
        for (var y = 0; y < cards.length; y++) applyCounts(cards[y], rows[x]);
      }
    }).catch(function (error) {
      console.warn('Sponsored-post interaction counts are unavailable:', error && error.message || error);
    });
  }
  function refresh(campaignId, destination) {
    if (!window.FX || !FX.client) return Promise.resolve();
    var cards = cardsFor(campaignId), target = destination || (cards[0] && cards[0].getAttribute('data-ad-destination')) || 'general_live';
    return FX.client.rpc('frnxup_ads_action_counts', { p_campaign_ids: [campaignId], p_destination: target }).then(function (result) {
      if (result.error) throw result.error;
      var row = result.data && result.data[0];
      for (var i = 0; i < cards.length; i++) applyCounts(cards[i], row);
      return row;
    }).catch(function (error) { toast(error && error.message || 'Ad activity could not be refreshed.', 'error'); });
  }
  function toggleTable(table, campaignId, button, kind) {
    if (!requireUser()) return Promise.resolve();
    var active = button.classList.contains('active'), payload = { campaign_id: campaignId, user_id: FX.user.id };
    button.disabled = true;
    var request = active
      ? FX.client.from(table).delete().eq('campaign_id', campaignId).eq('user_id', FX.user.id)
      : FX.client.from(table).insert(payload);
    return request.then(function (result) {
      if (result.error && !(result.error.code === '23505' && !active)) throw result.error;
      button.classList.toggle('active', !active);
      button.setAttribute('aria-pressed', active ? 'false' : 'true');
      return refresh(campaignId, button.closest('[data-ad-card]').getAttribute('data-ad-destination'));
    }).then(function () {
      toast(kind + (active ? ' removed.' : ' saved.'), 'success');
    }).catch(function (error) { toast(error && error.message || 'This ad action could not be saved.', 'error'); })
      .then(function () { button.disabled = false; });
  }
  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(value);
    return new Promise(function (resolve, reject) {
      var field = document.createElement('textarea'); field.value = value; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.appendChild(field); field.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      field.remove(); ok ? resolve() : reject(new Error('Copying is not supported in this browser.'));
    });
  }
  function shareAd(campaignId, button) {
    if (!requireUser()) return Promise.resolve();
    var url = new URL(location.href); url.hash = 'fx-ad-' + campaignId;
    var payload = { title: 'Sponsored post on Frnxup', text: 'See this advertisement on Frnxup', url: url.toString() };
    button.disabled = true;
    var sharePromise;
    if (navigator.share) sharePromise = navigator.share(payload);
    else sharePromise = copyText(payload.url).then(function () { toast('Ad link copied.'); });
    return Promise.resolve(sharePromise).then(function () {
      return FX.client.from('ad_share_events').insert({ campaign_id: campaignId, user_id: FX.user.id });
    }).then(function (result) {
      if (result && result.error) throw result.error;
      return refresh(campaignId, button.closest('[data-ad-card]').getAttribute('data-ad-destination'));
    }).then(function () { toast('Advertisement shared.', 'success'); })
      .catch(function (error) { if (error && error.name !== 'AbortError') toast(error.message || 'The ad could not be shared.', 'error'); })
      .then(function () { button.disabled = false; });
  }
  function hideAd(card) {
    if (!requireUser()) return Promise.resolve();
    var id = card.getAttribute('data-ad-card');
    return FX.client.from('ad_hidden_campaigns').insert({ campaign_id: id, user_id: FX.user.id }).then(function (result) {
      if (result.error && result.error.code !== '23505') throw result.error;
      var cards = cardsFor(id);
      for (var i = 0; i < cards.length; i++) cards[i].remove();
      toast('This advertisement is hidden from your feeds.', 'success');
    }).catch(function (error) { toast(error && error.message || 'This advertisement could not be hidden.', 'error'); });
  }
  function reportAd(card) {
    if (!requireUser()) return Promise.resolve();
    var ask = window.FrnxupPrompts && window.FrnxupPrompts.prompt
      ? window.FrnxupPrompts.prompt('Tell us why you are reporting this advertisement.', '', { title: 'Report advertisement', placeholder: 'Describe the concern', multiline: true, confirmText: 'Submit report' })
      : Promise.resolve(window.prompt('Why are you reporting this advertisement?'));
    return Promise.resolve(ask).then(function (reason) {
      if (reason === null || reason === false || !String(reason || '').trim()) return;
      return FX.client.from('ad_reports').insert({ campaign_id: card.getAttribute('data-ad-card'), user_id: FX.user.id, reason: String(reason).trim().slice(0, 1000) }).then(function (result) {
        if (result.error) throw result.error;
        toast('Thank you. Your report has been sent to Frnxup for review.', 'success');
      });
    }).catch(function (error) { toast(error && error.message || 'The report could not be submitted.', 'error'); });
  }
  function closeMenus(except) {
    var menus = document.querySelectorAll('[data-fx-ad-menu]');
    for (var i = 0; i < menus.length; i++) if (menus[i] !== except) menus[i].hidden = true;
    var buttons = document.querySelectorAll('[data-fx-ad-more]');
    for (var j = 0; j < buttons.length; j++) if (!except || buttons[j].closest('.fx-ad-more-wrap').querySelector('[data-fx-ad-menu]') !== except) buttons[j].setAttribute('aria-expanded', 'false');
  }

  document.addEventListener('click', function (event) {
    var like = event.target.closest('[data-fx-ad-like]');
    if (like) { event.preventDefault(); toggleTable('ad_reactions', like.getAttribute('data-fx-ad-like'), like, 'Like'); return; }
    var save = event.target.closest('[data-fx-ad-save]');
    if (save) {
      event.preventDefault();
      var saveMenu = save.closest('[data-fx-ad-menu]');
      var saveMore = save.closest('.fx-ad-more-wrap') && save.closest('.fx-ad-more-wrap').querySelector('[data-fx-ad-more]');
      toggleTable('ad_saves', save.getAttribute('data-fx-ad-save'), save, 'Save').then(function () {
        if (saveMenu) saveMenu.hidden = true;
        if (saveMore) saveMore.setAttribute('aria-expanded', 'false');
      });
      return;
    }
    var share = event.target.closest('[data-fx-ad-share]');
    if (share) { event.preventDefault(); shareAd(share.getAttribute('data-fx-ad-share'), share); return; }
    var more = event.target.closest('[data-fx-ad-more]');
    if (more) {
      event.preventDefault();
      var wrap = more.closest('.fx-ad-more-wrap'), menu = wrap && wrap.querySelector('[data-fx-ad-menu]');
      if (menu) { var opening = menu.hidden; closeMenus(menu); menu.hidden = !opening; more.setAttribute('aria-expanded', opening ? 'true' : 'false'); }
      return;
    }
    var why = event.target.closest('[data-fx-ad-why]');
    if (why) {
      event.preventDefault(); var whyCard = why.closest('[data-ad-card]'), detail = whyCard.querySelector('[data-fx-ad-why-detail]');
      if (detail) detail.hidden = !detail.hidden;
      var whyMenu = whyCard.querySelector('[data-fx-ad-menu]'); if (whyMenu) whyMenu.hidden = true;
      return;
    }
    var hide = event.target.closest('[data-fx-ad-hide]');
    if (hide) { event.preventDefault(); hideAd(hide.closest('[data-ad-card]')); return; }
    var report = event.target.closest('[data-fx-ad-report]');
    if (report) { event.preventDefault(); reportAd(report.closest('[data-ad-card]')); return; }
    if (!event.target.closest('.fx-ad-more-wrap')) closeMenus(null);
  });

  window.addEventListener('frnxup:comment-added', function (event) {
    var detail = event.detail || {};
    if (detail.type === 'ad' && detail.id) refresh(detail.id);
  });
  window.FXAdInteractions = { hydrate: hydrate, refresh: refresh };
})();
