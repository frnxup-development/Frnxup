/* Frnxup Creator Monetization phases 1–4. ES5-compatible page controller. */
(function () {
  'use strict';
  var $ = function (selector) { return document.querySelector(selector); };
  var view = document.body.getAttribute('data-monetization-view') || 'studio';
  var pageId = '', page = null, dashboard = null, busy = false;
  var moneyUSD = function (cents) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(cents || 0) / 100); };
  var number = function (value) { return Number(value || 0).toLocaleString(); };
  var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
  function showMessage(text, isError) {
    var host = $('#fx-phase-message');
    if (!host) return;
    host.textContent = text || '';
    host.hidden = !text;
    host.classList.toggle('is-error', !!isError);
  }
  function statusLabel(status) {
    return ({ not_eligible: 'Not yet eligible', submitted: 'Application submitted', under_review: 'Application under review', approved: 'Monetization approved', restricted: 'Monetization restricted', suspended: 'Monetization suspended', terminated: 'Monetization terminated', rejected: 'Application not approved' })[status] || 'Monetization status';
  }
  function loadOwnedPage() {
    return FX.loadUser().then(function () {
      var params, result;
      if (!FX.user) {
        location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search));
        throw new Error('Sign in to access creator monetization.');
      }
      params = new URLSearchParams(location.search);
      pageId = params.get('id') || (FX.activePageId && FX.activePageId()) || '';
      if (!pageId) {
        location.replace('/Pages/index.html?choose=1');
        throw new Error('Select one of your Frnxup Pages first.');
      }
      return FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', pageId).eq('owner_user_id', FX.user.id).maybeSingle();
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This Page is not attached to your signed-in account.');
      page = result.data;
      var back = $('#fx-monetization-back');
      if (back) back.href = '/Pages/page.html?id=' + encodeURIComponent(page.id);
      var links = document.querySelectorAll('[data-phase-link]');
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute('href');
        if (href && href.indexOf('?') < 0) links[i].setAttribute('href', href + '?id=' + encodeURIComponent(page.id));
      }
      return FX.client.rpc('frnxup_monetization_creator_dashboard_v4', { p_page_id: page.id });
    }).then(function (result) {
      if (result.error) throw result.error;
      dashboard = result.data || {};
      renderPage();
    });
  }
  function renderRequirements(data) {
    var host = $('#fx-eligibility-requirements'), rows = (data && data.requirements) || [];
    if (!host) return;
    host.innerHTML = rows.map(function (row) {
      var current = Number(row.current || 0), required = Number(row.required || 0), pass = !!row.passed;
      var pct = required > 0 ? Math.max(0, Math.min(100, current / required * 100)) : (pass ? 100 : 0);
      var value = row.unit === 'check' ? (pass ? 'Verified' : 'Required') : number(current) + ' / ' + number(required) + ' ' + esc(row.unit || '');
      return '<article class="fx-monetization-requirement ' + (pass ? 'is-passed' : '') + '"><div><b>' + esc(row.label) + '</b><br><small>' + value + (row.note ? '<br>' + esc(row.note) : '') + '</small></div><span class="fx-req-state">' + (pass ? '✓ Met' : 'Not met') + '</span><div class="fx-req-bar"><i style="width:' + pct + '%"></i></div></article>';
    }).join('') || '<div class="fx-monetization-empty">Eligibility requirements are not available.</div>';
  }
  function renderTracker(data) {
    var panel = $('#fx-eligibility-tracker-panel'), host = $('#fx-eligibility-tracker');
    if (!panel || !host) return;
    if (!data.application) { panel.hidden = true; host.innerHTML = ''; return; }
    panel.hidden = false;
    var status = data.status || 'not_eligible';
    var steps = [
      ['Application submitted', ['submitted', 'under_review', 'approved', 'rejected'].indexOf(status) >= 0],
      ['Frnxup review', ['under_review', 'approved', 'rejected'].indexOf(status) >= 0],
      [status === 'approved' ? 'Monetization approved' : status === 'rejected' ? 'Decision issued' : 'Decision pending', ['approved', 'rejected'].indexOf(status) >= 0]
    ];
    host.innerHTML = '<div class="fx-monetization-tracker-title"><b>Application progress</b><small>Submitted ' + esc(data.application.created_at ? new Date(data.application.created_at).toLocaleDateString() : '') + '</small></div><div class="fx-monetization-tracker-steps">' + steps.map(function (step) { return '<div class="fx-monetization-tracker-step ' + (step[1] ? 'is-done' : '') + '"><span>' + (step[1] ? '✓' : '○') + '</span><b>' + esc(step[0]) + '</b></div>'; }).join('') + '</div>';
  }
  function renderEligibility(data) {
    var eligibility = data.eligibility || {}, metrics = eligibility.metrics || {}, status = data.status || 'not_eligible';
    var title = $('#fx-eligibility-status-title'), copy = $('#fx-eligibility-status-copy'), pill = $('#fx-eligibility-status-pill');
    if (title) title.textContent = statusLabel(status);
    if (pill) { pill.textContent = statusLabel(status); pill.className = 'fx-phase-status-pill fx-phase-status-' + esc(status); }
    if (copy) {
      copy.textContent = status === 'approved' ? 'Your Page is approved. Eligible creator revenue is calculated and recorded in US dollars.' : status === 'submitted' || status === 'under_review' ? 'Your application is with the Frnxup review team. You will be notified when a decision is made.' : status === 'rejected' ? ((data.application && data.application.review_note) || 'Your application was not approved. Review the feedback and requirements before reapplying.') : status === 'suspended' || status === 'restricted' || status === 'terminated' ? 'Your monetization access is currently limited. Check the notice from Frnxup support.' : (!data.program_enabled ? 'The Frnxup Monetization programme is not open yet. You can review the requirements while it is being prepared.' : (!data.applications_open ? 'Applications are temporarily closed. Check again when applications reopen.' : eligibility.eligible ? 'Your Page meets the published eligibility checks. Submit an application for administrator review.' : 'Your Page must meet every mandatory eligibility requirement before applying.'));
    }
    var ids = [['fx-eligibility-supporters', metrics.qualified_supporters], ['fx-eligibility-views', metrics.qualified_views], ['fx-eligibility-age', metrics.page_age_days == null ? '—' : number(metrics.page_age_days) + ' days'], ['fx-eligibility-watch', metrics.qualified_watch_minutes == null ? '—' : number(metrics.qualified_watch_minutes) + ' min'], ['fx-eligibility-post-days', metrics.public_posting_days]];
    ids.forEach(function (entry) { var el = document.getElementById(entry[0]); if (el) el.textContent = entry[1] == null ? '—' : (typeof entry[1] === 'number' ? number(entry[1]) : entry[1]); });
    renderRequirements(eligibility);
    var appPanel = $('#fx-eligibility-application-panel');
    if (appPanel) appPanel.hidden = !(data.can_apply && status !== 'approved');
    renderTracker(data);
    var appealPanel = $('#fx-eligibility-appeal-panel'), appealForm = $('#fx-eligibility-appeal-form'), appealStatus = $('#fx-eligibility-appeal-status');
    if (appealPanel) appealPanel.hidden = !(data.can_appeal || (data.appeal && data.appeal.status));
    if (appealStatus) {
      if (data.appeal && data.appeal.status) appealStatus.textContent = data.appeal.status === 'submitted' ? 'Your appeal is awaiting administrator review.' : data.appeal.status === 'accepted' ? 'Your appeal was accepted. The application has returned to the review queue.' : data.appeal.status === 'declined' ? 'Your appeal was reviewed and the original decision was upheld.' : 'Appeal status: ' + data.appeal.status.replace(/_/g, ' ');
      else appealStatus.textContent = data.application && data.application.review_note ? 'Decision feedback: ' + data.application.review_note : '';
    }
    if (appealForm) appealForm.hidden = !data.can_appeal || !!(data.appeal && data.appeal.status === 'submitted');
    renderIntegrity(data.integrity || {});
  }
  function renderIntegrity(data) {
    var panel = $('#fx-eligibility-integrity-panel');
    if (!panel) return;
    data = data || {};
    panel.hidden = !data.id;
    if (!data.id) return;
    var status = data.status || '', appealStatus = data.appeal_status || '';
    var copy = $('#fx-eligibility-integrity-copy'), caseStatus = $('#fx-eligibility-integrity-status'), held = $('#fx-eligibility-integrity-held'), form = $('#fx-eligibility-integrity-form'), note = $('#fx-eligibility-integrity-appeal-status');
    if (copy) copy.textContent = status === 'open' || status === 'in_review' ? 'Frnxup is reviewing unusual monetization activity. A review signal is not a final finding.' : status === 'awaiting_creator' ? 'Frnxup has requested additional information. Provide relevant context or evidence for review.' : status === 'confirmed_violation' ? 'A monetization policy decision has been recorded. You may submit one appeal for independent review.' : 'Your monetization integrity review is being updated.';
    if (caseStatus) caseStatus.textContent = 'Review status: ' + status.replace(/_/g, ' ');
    if (held) held.textContent = 'USD earnings currently held: ' + moneyUSD(data.held_usd_cents || 0);
    if (form) form.hidden = !data.can_appeal || appealStatus === 'submitted';
    if (note) note.textContent = appealStatus === 'submitted' ? 'Your integrity appeal is awaiting administrator review.' : appealStatus === 'accepted' ? 'Your appeal was accepted. The associated USD hold was released where applicable.' : appealStatus === 'declined' ? 'Your appeal was reviewed and the original decision was upheld.' : status === 'open' || status === 'in_review' ? 'You do not need to appeal while the review is still in progress.' : data.can_appeal ? 'You may submit one appeal for this integrity case.' : 'The review team will update this notice if action is required.';
  }
  function renderContent(rows, status) {
    var host = $('#fx-content-list');
    if (!host) return;
    if (status !== 'approved') {
      host.innerHTML = '<div class="fx-monetization-empty">Content monetization details become available after your Page is approved for the Creator Monetization programme. Visit Eligibility and Applications for your current status.</div>';
      return;
    }
    if (!rows || !rows.length) {
      host.innerHTML = '<div class="fx-monetization-empty">Your eligible Page posts will appear here after monetization approval. New content is reviewed before it can earn.</div>';
      return;
    }
    host.innerHTML = '<div class="fx-monetization-content-list">' + rows.map(function (item) {
      var title = (item.body_preview || '').trim() || String(item.content_type || 'Page content').replace(/_/g, ' ');
      var watch = Math.floor(Number(item.qualified_watch_seconds || 0) / 60);
      var appeal = item.can_appeal ? '<button type="button" class="fx-monetization-button secondary" data-content-appeal="' + esc(item.post_id) + '">Appeal decision</button>' : '';
      var state = String(item.status || '').replace(/_/g, ' ');
      return '<article class="fx-monetization-content-item"><div class="fx-monetization-content-main"><b>' + esc(title.slice(0, 150)) + '</b><small>' + esc(String(item.content_type || 'content').replace(/_/g, ' ')) + ' · ' + esc(item.post_created_at ? new Date(item.post_created_at).toLocaleDateString() : '') + '</small><small>' + number(item.qualified_ad_impressions) + ' attributed ad impressions · ' + number(item.qualified_unique_viewers) + ' qualified viewers · ' + number(watch) + ' qualified minutes</small><small class="fx-monetization-content-earned">Attributed content earnings: ' + moneyUSD(item.lifetime_earned_usd_cents) + '</small>' + (item.review_note ? '<small class="fx-monetization-review-note">' + esc(item.review_note) + '</small>' : '') + '</div><div class="fx-monetization-content-state"><span class="fx-monetization-state fx-state-' + esc(item.status) + '">' + esc(state) + '</span>' + appeal + '</div></article>';
    }).join('') + '</div>';
  }
  function renderEarnings(rows) {
    var host = $('#fx-earnings-history');
    if (!host) return;
    if (!rows || !rows.length) { host.innerHTML = '<div class="fx-monetization-empty">No USD earnings have been recorded yet.</div>'; return; }
    host.innerHTML = rows.map(function (entry) {
      var cents = Number(entry.amount_usd_cents != null ? entry.amount_usd_cents : entry.amount_kobo || 0), positive = cents >= 0;
      return '<article class="fx-monetization-history-row"><div><strong>' + (positive ? '+' : '−') + moneyUSD(Math.abs(cents)) + '</strong><small>' + esc(entry.description) + ' · ' + esc(entry.created_at ? new Date(entry.created_at).toLocaleDateString() : '') + (Number(entry.qualified_ad_impressions || 0) ? ' · ' + number(entry.qualified_ad_impressions) + ' attributed ad impressions' : '') + '</small></div><em>' + esc(String(entry.entry_type || '').replace(/_/g, ' ')) + '</em></article>';
    }).join('');
  }
  function renderEarningsChart(rows) {
    var host = $('#fx-earnings-chart');
    if (!host) return;
    rows = rows || [];
    if (!rows.length) { host.innerHTML = '<div class="fx-monetization-empty">Your earnings trend will appear after the first reconciled revenue allocation.</div>'; return; }
    var max = Math.max.apply(null, rows.map(function (row) { return Number(row.amount_usd_cents || 0); }).concat([1]));
    host.innerHTML = '<div class="fx-monetization-chart-list" role="img" aria-label="Daily validated creator earnings in US dollars for the last 30 days">' + rows.map(function (row) { var amount = Number(row.amount_usd_cents || 0), width = Math.max(2, Math.min(100, amount / max * 100)); return '<div class="fx-monetization-chart-row"><span class="fx-monetization-chart-day">' + esc(row.day) + '</span><span class="fx-monetization-chart-track"><i style="width:' + width.toFixed(2) + '%"></i></span><b>' + moneyUSD(amount) + '</b></div>'; }).join('') + '</div>';
  }
  function renderStudio(data) {
    var status = data.status || 'not_eligible', earnings = data.earnings || {}, integrity = data.integrity || {};
    var pageName = $('#fx-phase-page-name'), statusCopy = $('#fx-phase-status-copy'), statusPill = $('#fx-phase-status');
    if (pageName) pageName.textContent = data.page_name || page.name || 'Your Frnxup Page';
    if (statusPill) { statusPill.textContent = statusLabel(status); statusPill.className = 'fx-phase-status-pill fx-phase-status-' + esc(status); }
    if (statusCopy) statusCopy.textContent = status === 'approved' ? 'Your Page is approved for creator monetization.' : status === 'submitted' || status === 'under_review' ? 'Your application is being reviewed by Frnxup.' : status === 'restricted' || status === 'suspended' || status === 'terminated' ? 'Your monetization access currently has restrictions. Review your eligibility and notices.' : 'Review the eligibility requirements and application status for this Page.';
    var ids = [['fx-phase-available', moneyUSD(earnings.available_usd_cents)], ['fx-phase-lifetime', moneyUSD(earnings.lifetime_usd_cents)], ['fx-phase-reserved', moneyUSD(earnings.reserved_usd_cents)], ['fx-phase-held', moneyUSD(earnings.held_usd_cents || integrity.held_usd_cents)]];
    ids.forEach(function (entry) { var el = document.getElementById(entry[0]); if (el) el.textContent = entry[1]; });
    var payoutNote = $('#fx-phase-payout-note');
    if (payoutNote) payoutNote.textContent = data.payout_note || 'USD creator withdrawals are not enabled yet.';
  }
  function renderPayoutPage(data) {
    var earnings = data.earnings || {};
    [['fx-payout-available', earnings.available_usd_cents], ['fx-payout-reserved', earnings.reserved_usd_cents], ['fx-payout-held', earnings.held_usd_cents]].forEach(function (entry) { var el = document.getElementById(entry[0]); if (el) el.textContent = moneyUSD(entry[1]); });
    var note = $('#fx-payout-note'); if (note) note.textContent = data.payout_note || 'No withdrawal request can be submitted from this page.';
  }
  function renderEarningsPage(data) {
    var status = data.status || 'not_eligible', earnings = data.earnings || {};
    var title = $('#fx-earnings-status-title'), copy = $('#fx-earnings-status-copy'), metrics = $('#fx-earnings-metrics'), detail = $('#fx-earnings-detail');
    if (title) title.textContent = statusLabel(status);
    if (copy) copy.textContent = status === 'approved' ? 'Your validated creator revenue is denominated and reported in US dollars.' : 'Earnings analytics are available after monetization approval. Check your eligibility status to see what is required.';
    if (metrics) metrics.hidden = status !== 'approved';
    if (detail) detail.hidden = status !== 'approved';
    if (status !== 'approved') return;
    [['fx-earnings-available', earnings.available_usd_cents], ['fx-earnings-lifetime', earnings.lifetime_usd_cents], ['fx-earnings-reserved', earnings.reserved_usd_cents], ['fx-earnings-paid', earnings.paid_usd_cents], ['fx-earnings-held', earnings.held_usd_cents]].forEach(function (entry) { var el = document.getElementById(entry[0]); if (el) el.textContent = moneyUSD(entry[1]); });
    var payout = $('#fx-earnings-payout-note'); if (payout) payout.textContent = data.payout_note || 'USD withdrawals are not enabled yet.';
    renderEarnings(data.earning_history || []);
    renderEarningsChart(data.daily_earnings || []);
  }
  function renderPage() {
    if (view === 'studio') renderStudio(dashboard);
    else if (view === 'eligibility') renderEligibility(dashboard);
    else if (view === 'content') renderContent(dashboard.content || [], dashboard.status || 'not_eligible');
    else if (view === 'earnings') renderEarningsPage(dashboard);
    else if (view === 'payouts') renderPayoutPage(dashboard);
    var title = document.querySelector('.fx-phase-status-card h2');
    if (title && view === 'studio') title.textContent = dashboard.page_name || page.name;
    if (dashboard.status === 'not_eligible' && dashboard.program_enabled && view === 'eligibility') showMessage('Your Page is not eligible yet. Reactions and comments do not replace the requirements above.', false);
    else if (!dashboard.program_enabled && view === 'eligibility') showMessage('The monetization programme is currently disabled by Frnxup administrators.', false);
    else showMessage('', false);
  }
  function bindForms() {
    var application = $('#fx-eligibility-application-form');
    if (application) application.addEventListener('submit', function (event) {
      event.preventDefault();
      if (busy) return;
      var form = event.currentTarget, button = form.querySelector('button[type="submit"]');
      busy = true; button.disabled = true;
      FX.client.rpc('frnxup_monetization_apply_v2', {
        p_page_id: page.id, p_content_category: form.elements.content_category.value,
        p_content_format: form.elements.content_format.value, p_portfolio_url: form.elements.portfolio_url.value.trim(),
        p_confirm_content_rights: form.elements.content_rights.checked, p_confirm_authentic_engagement: form.elements.authentic_engagement.checked,
        p_confirm_policy_compliance: form.elements.policy_compliance.checked, p_application_note: form.elements.application_note.value || ''
      }).then(function (result) { if (result.error) throw result.error; if (window.FX && FX.toast) FX.toast('Your monetization application has been submitted.'); return reloadDashboard(); }).catch(function (error) { showMessage(error.message || 'Application could not be submitted.', true); }).then(function () { busy = false; button.disabled = false; });
    });
    var appeal = $('#fx-eligibility-appeal-form');
    if (appeal) appeal.addEventListener('submit', function (event) {
      event.preventDefault(); if (busy) return;
      var form = event.currentTarget, button = form.querySelector('button[type="submit"]'); busy = true; button.disabled = true;
      FX.client.rpc('frnxup_monetization_submit_appeal', { p_application_id: dashboard && dashboard.application && dashboard.application.id, p_appeal_note: form.elements.appeal_note.value.trim() }).then(function (result) { if (result.error) throw result.error; form.reset(); if (window.FX && FX.toast) FX.toast('Your monetization appeal has been submitted.'); return reloadDashboard(); }).catch(function (error) { showMessage(error.message || 'Your appeal could not be submitted.', true); }).then(function () { busy = false; button.disabled = false; });
    });
    var integrity = $('#fx-eligibility-integrity-form');
    if (integrity) integrity.addEventListener('submit', function (event) {
      event.preventDefault(); if (busy || !dashboard || !dashboard.integrity || !dashboard.integrity.id) return;
      var form = event.currentTarget, button = form.querySelector('button[type="submit"]'); busy = true; button.disabled = true;
      FX.client.rpc('frnxup_monetization_submit_integrity_appeal', { p_case_id: dashboard.integrity.id, p_appeal_note: form.elements.appeal_note.value.trim() }).then(function (result) { if (result.error) throw result.error; form.reset(); if (window.FX && FX.toast) FX.toast('Your integrity appeal has been submitted.'); return reloadDashboard(); }).catch(function (error) { showMessage(error.message || 'Your integrity appeal could not be submitted.', true); }).then(function () { busy = false; button.disabled = false; });
    });
    var content = $('#fx-content-list');
    if (content) content.addEventListener('click', function (event) {
      var button = event.target.closest('[data-content-appeal]');
      if (!button || busy) return;
      var note = window.prompt('Explain why this content decision should be reviewed (10–2,000 characters):');
      if (note == null || note.trim().length < 10) return;
      busy = true; button.disabled = true;
      FX.client.rpc('frnxup_monetization_submit_content_appeal', { p_post_id: button.getAttribute('data-content-appeal'), p_appeal_note: note.trim() }).then(function (result) { if (result.error) throw result.error; if (window.FX && FX.toast) FX.toast('Your content appeal has been submitted.'); return reloadDashboard(); }).catch(function (error) { showMessage(error.message || 'Your content appeal could not be submitted.', true); }).then(function () { busy = false; });
    });
  }
  function reloadDashboard() {
    return FX.client.rpc('frnxup_monetization_creator_dashboard_v4', { p_page_id: page.id }).then(function (result) { if (result.error) throw result.error; dashboard = result.data || {}; renderPage(); });
  }
  function init() {
    loadOwnedPage().then(function () { bindForms(); }).catch(function (error) {
      showMessage(error && error.message ? error.message : 'Creator monetization could not be loaded. Check Page access and the Supabase migration status.', true);
      var title = $('#fx-phase-page-name') || $('#fx-eligibility-status-title') || $('#fx-earnings-status-title');
      if (title) title.textContent = 'Unable to load monetization';
      var copy = $('#fx-phase-status-copy') || $('#fx-eligibility-status-copy') || $('#fx-earnings-status-copy');
      if (copy) copy.textContent = 'Check your Page access and database migration status.';
    });
  }
  document.addEventListener('DOMContentLoaded', init, { once: true });
})();
