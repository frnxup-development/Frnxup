(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var state = null, busy = false;
  var esc = function (v) { return FX.esc(v == null ? '' : String(v)); };
  var money = function (minor, currency) { currency = currency === 'USD' ? 'USD' : 'NGN'; return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-NG', { style: 'currency', currency: currency, maximumFractionDigits: 2 }).format(Number(minor || 0) / 100); };
  var date = function (v) { if (!v) return '—'; var d = new Date(v); return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString(); };
  var pill = function (v) { var value = String(v || 'unknown'); var tone = /approved|paid|verified|clear|trusted|finalized|resolved/.test(value) ? 'good' : /rejected|suspended|terminated|critical|high|failed|restricted/.test(value) ? 'bad' : 'warn'; return '<span class="fx-m-admin-pill ' + tone + '">' + esc(value.replace(/_/g, ' ')) + '</span>'; };
  function toast(text) { var host = $('#admin-toast'); if (!host) return; host.textContent = text; host.classList.add('show'); window.setTimeout(function () { host.classList.remove('show'); }, 3600); }
  function table(headers, rows) { return '<table class="admin-table fx-m-admin-table"><thead><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows || '<tr><td colspan="' + headers.length + '" class="fx-m-admin-empty">No records found.</td></tr>') + '</tbody></table>'; }
  async function rpc(name, args) { var result = await FX.client.rpc(name, args || {}); if (result.error) throw result.error; return result.data; }
  function action(label, entity, actionName, id, tone) { return '<button type="button" class="admin-action ' + (tone || 'action-green') + '" data-m-action="' + esc(entity + ':' + actionName) + '" data-id="' + esc(id) + '">' + esc(label) + '</button>'; }
  function renderStats() {
    var settings = state.settings || {};
    var apps = state.applications || [], creators = state.accounts || [], payouts = state.payouts || [];
    var openApps = apps.filter(function (a) { return ['submitted', 'under_review'].indexOf(a.status) >= 0; }).length;
    var openPayouts = payouts.filter(function (p) { return ['under_review', 'approved', 'processing', 'requires_action'].indexOf(p.status) >= 0; }).length;
    $('#fx-m-admin-stats').innerHTML = '<article><small>Programme</small><b>' + (settings.program_enabled ? 'ON' : 'OFF') + '</b><span>' + (settings.applications_open ? 'Applications open' : 'Applications closed') + '</span></article>' +
      '<article><small>Open applications</small><b>' + openApps.toLocaleString() + '</b><span>Submitted or under review</span></article>' +
      '<article><small>Approved creators</small><b>' + creators.filter(function (a) { return a.status === 'approved'; }).length.toLocaleString() + '</b><span>Creator Pages</span></article>' +
      '<article><small>Pending payouts</small><b>' + openPayouts.toLocaleString() + '</b><span>Awaiting review or provider result</span></article>';
    var notice = $('#fx-m-admin-notice');
    notice.textContent = settings.program_enabled ? (settings.applications_open ? 'The programme is enabled and accepting applications. Keep revenue reconciliation and payout-provider controls current.' : 'The programme is enabled, but applications are closed. Existing approved creators and payout controls remain available.') : 'The programme is OFF. Creator applications and earnings are disabled until an administrator enables the programme.';
  }
  function loadSettingsForm() {
    var s = state.settings || {}, f = $('#fx-m-settings-form');
    ['program_enabled','applications_open','automatic_payouts_enabled','paystack_transfers_enabled'].forEach(function (k) { f.elements[k].checked = !!s[k]; });
    ['min_page_age_days','min_supporters','min_qualified_views','min_qualified_watch_minutes','min_public_posting_days','activity_window_days','min_viewer_account_age_days','creator_pool_percent'].forEach(function (k) { f.elements[k].value = s[k] == null ? '' : s[k]; });
    f.elements.min_supporters.value = s.min_supporters == null ? (s.min_followers || 500) : s.min_supporters;
    f.elements.min_qualified_watch_minutes.value = s.min_qualified_watch_minutes == null ? 120 : s.min_qualified_watch_minutes;
    f.elements.minimum_payout_naira.value = Number(s.minimum_payout_kobo || 500000) / 100;
    f.elements.minimum_payout_usd.value = Number(s.minimum_payout_usd_cents || 5000) / 100;
  }
  function renderApplications() {
    var rows = (state.applications || []).map(function (a) {
      var reqs = (a.eligibility && a.eligibility.requirements || []).map(function (r) { return (r.passed ? '✓ ' : '○ ') + r.label + ': ' + r.current + ' / ' + r.required; }).join('<br>');
      var actions = '<div class="fx-m-admin-actions">' + (['submitted','under_review'].indexOf(a.status) >= 0 ? (a.status === 'submitted' ? action('Start review','app','review',a.id) : '') + action('Approve','app','approve',a.id) + action('Reject','app','reject',a.id,'action-yellow') : 'Decision recorded') + '</div>';
      var profile = '<b>' + esc(a.content_category || 'other').replace(/_/g, ' ') + '</b> · ' + esc(a.content_format || 'mixed') + (a.portfolio_url ? '<br><a href="' + esc(a.portfolio_url) + '" target="_blank" rel="noopener noreferrer">Open portfolio ↗</a>' : '<br><small>No portfolio link supplied</small>');
      return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td><small>' + esc(a.display_name || a.username || 'Creator') + '</small><br><small>' + date(a.created_at) + '</small></td><td>' + pill(a.status) + '<br><small>' + esc(a.application_note || 'No note supplied') + '</small></td><td><small>' + profile + '</small></td><td><small>' + reqs + '</small></td><td>' + actions + '</td></tr>';
    }).join('');
    $('#fx-m-applications').innerHTML = table(['Creator Page','Applicant','Application','Creator profile','Eligibility recheck','Review'], rows);
  }
  function renderAppeals() {
    var rows = (state.appeals || []).filter(function (a) { return a.status === 'submitted'; }).map(function (a) {
      var controls = '<div class="fx-m-admin-actions">' + action('Reopen application','appeal','reopen',a.id) + action('Uphold decision','appeal','uphold',a.id,'action-yellow') + '</div>';
      return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small></td><td><small>' + esc(a.appeal_note) + '</small></td><td>' + date(a.created_at) + '</td><td>' + controls + '</td></tr>';
    }).join('');
    $('#fx-m-appeals').innerHTML = table(['Creator Page','Appeal evidence','Submitted','Decision'], rows);
  }
  function renderMethods() {
    var rows = (state.payout_methods || []).map(function (m) {
      var actions = '<div class="fx-m-admin-actions">';
      if (m.active && m.verification_status === 'pending') actions += action('Verify destination','method','verify',m.id) + action('Reject','method','reject',m.id,'action-yellow');
      actions += '</div>';
      return '<tr><td><b>' + esc(m.page_name) + '</b><br><small>@' + esc(m.username) + '</small></td><td>' + esc(m.account_name) + '<br><small>' + esc(m.bank_name) + ' · ' + esc(m.masked_account) + '</small></td><td>' + pill(m.verification_status) + (m.active ? '' : '<br><small>Inactive destination</small>') + (m.verification_note ? '<br><small>' + esc(m.verification_note) + '</small>' : '') + '</td><td>' + date(m.created_at) + '</td><td>' + actions + '</td></tr>';
    }).join('');
    $('#fx-m-methods').innerHTML = table(['Creator','Destination','Verification','Added','Action'], rows);
  }
  function renderCreators() {
    var rows = (state.accounts || []).map(function (a) {
      var buttons = '<div class="fx-m-admin-actions">';
      if (a.status === 'approved') buttons += action('Restrict','creator','restrict',a.page_id,'action-yellow') + action('Suspend','creator','suspend',a.page_id,'action-yellow') + action('Terminate','creator','terminate',a.page_id,'action-red');
      else if (a.status === 'restricted' || a.status === 'suspended') buttons += action('Restore','creator','restore',a.page_id);
      buttons += a.payout_trust_level === 'trusted' ? action('Set manual payout','creator','manual',a.page_id,'action-yellow') : action('Mark trusted','creator','trust',a.page_id);
      buttons += '</div>';
      return '<tr><td><b>' + esc(a.page_name) + '</b><br><small>@' + esc(a.username) + '</small><br><small>' + esc(a.page_id) + '</small></td><td>' + pill(a.status) + '<br><small>' + esc(a.status_reason || '') + '</small></td><td>' + pill(a.payout_trust_level) + '<br>' + pill(a.risk_status) + '<br><small>Active flags: ' + Number(a.active_flags || 0) + '</small></td><td>' + date(a.approved_at) + '</td><td>' + buttons + '</td></tr>';
    }).join('');
    $('#fx-m-creators').innerHTML = table(['Creator Page','Monetization status','Payout trust / risk','Approved','Controls'], rows);
  }
  function renderFlags() {
    var rows = (state.risk_flags || []).map(function (f) {
      var actions = f.status === 'active' ? '<div class="fx-m-admin-actions">' + action('Resolve','flag','resolve',f.id) + action('Dismiss','flag','dismiss',f.id,'action-yellow') + '</div>' : '—';
      return '<tr><td><b>' + esc(f.page_name) + '</b><br><small>@' + esc(f.username) + '</small><br><small>' + esc(f.page_id) + '</small></td><td>' + esc(f.reason_code) + '<br>' + pill(f.severity) + '</td><td>' + pill(f.status) + '<br><small>' + esc(f.details) + '</small></td><td>' + date(f.created_at) + '</td><td>' + actions + '</td></tr>';
    }).join('');
    $('#fx-m-risk-flags').innerHTML = table(['Creator Page','Reason / severity','Investigation','Created','Action'], rows);
  }
  function renderPayouts() {
    var rows = (state.payouts || []).map(function (p) {
      var controls = '<div class="fx-m-admin-actions">';
      if (p.status === 'under_review') controls += action('Approve','payout','approve',p.id) + action('Reject','payout','reject',p.id,'action-yellow');
      if (p.status === 'failed' || p.status === 'requires_action') controls += action('Approve retry','payout','retry',p.id);
      if (p.status === 'approved') controls += action('Send via Paystack','payout','send',p.id) + action('Record manual payment','payout','manual_paid',p.id,'action-yellow');
      if (p.status === 'under_review' || p.status === 'requires_action') controls += action('Record manual payment','payout','manual_paid',p.id,'action-yellow');
      controls += '</div>';
      var method = p.payout_method || {};
      return '<tr><td><b>' + esc(p.page_name) + '</b><br><small>@' + esc(p.username) + '</small><br><small>' + esc(p.id) + '</small></td><td><b>' + money(p.amount_kobo, p.currency_code || 'NGN') + '</b><br>' + pill(p.status) + '<br><small>' + (p.auto_approved ? 'Automatically approved (trusted)' : 'Manual review') + '</small></td><td>' + esc(method.account_name) + '<br><small>' + esc(method.bank_name) + ' · ' + esc(method.masked_account) + '</small><br>' + pill(method.verification_status) + '</td><td>' + date(p.created_at) + '<br><small>' + esc(p.provider_reference || '') + '</small><br><small>' + esc(p.review_note || '') + '</small></td><td>' + controls + '</td></tr>';
    }).join('');
    $('#fx-m-payouts').innerHTML = table(['Creator','Requested amount','Destination','Request / provider','Action'], rows);
  }
  function renderPeriods() {
    var rows = (state.revenue_periods || []).map(function (p) {
      var controls = p.status === 'draft' ? action('Finalize allocation','period','finalize',p.id) : '—';
      return '<tr><td><b>' + esc(p.period_start) + ' – ' + esc(p.period_end) + '</b><br>' + pill(p.status) + '<br><small>' + esc(p.currency_code || 'NGN') + '</small></td><td>' + money(p.net_ad_revenue_kobo, p.currency_code || 'NGN') + '</td><td>' + Number(p.creator_pool_percent).toFixed(2) + '%<br><b>' + money(p.creator_pool_kobo, p.currency_code || 'NGN') + '</b></td><td><small>' + esc(p.reconciliation_note) + '</small><br><small>' + date(p.created_at) + '</small></td><td>' + controls + '</td></tr>';
    }).join('');
    $('#fx-m-revenue-periods').innerHTML = table(['Period','Reconciled net ad revenue','Creator pool','Accounting note','Action'], rows);
  }
  async function refresh() {
    var data = await rpc('frnxup_monetization_admin_overview_v2');
    state = data || {};
    renderStats(); loadSettingsForm(); renderApplications(); renderAppeals(); renderMethods(); renderCreators(); renderFlags(); renderPayouts(); renderPeriods();
  }
  async function init() {
    await refresh();
    $('#fx-m-settings-form').addEventListener('submit', async function (event) {
      event.preventDefault(); if (busy) return; busy = true;
      var f = event.currentTarget, b = f.querySelector('button[type="submit"]'); b.disabled = true;
      try {
        var naira = Number(f.elements.minimum_payout_naira.value);
        if (!Number.isFinite(naira) || naira < 100 || naira * 100 > Number.MAX_SAFE_INTEGER) throw new Error('Enter a valid minimum payout amount.');
        await rpc('frnxup_monetization_admin_save_settings_v2', {
          p_program_enabled: f.elements.program_enabled.checked, p_applications_open: f.elements.applications_open.checked,
          p_automatic_payouts_enabled: f.elements.automatic_payouts_enabled.checked, p_paystack_transfers_enabled: f.elements.paystack_transfers_enabled.checked,
          p_min_page_age_days: Number(f.elements.min_page_age_days.value), p_min_supporters: Number(f.elements.min_supporters.value),
          p_min_qualified_views: Number(f.elements.min_qualified_views.value), p_min_qualified_watch_minutes: Number(f.elements.min_qualified_watch_minutes.value), p_min_public_posting_days: Number(f.elements.min_public_posting_days.value),
          p_activity_window_days: Number(f.elements.activity_window_days.value), p_min_viewer_account_age_days: Number(f.elements.min_viewer_account_age_days.value),
          p_minimum_payout_kobo: Math.round(naira * 100), p_creator_pool_percent: Number(f.elements.creator_pool_percent.value)
        });
        var usdMinimum = Number(f.elements.minimum_payout_usd.value);
        if (!Number.isFinite(usdMinimum) || usdMinimum < 1 || usdMinimum * 100 > Number.MAX_SAFE_INTEGER) throw new Error('Enter a valid USD minimum payout.');
        await rpc('frnxup_monetization_admin_set_usd_minimum', { p_minimum_usd_cents: Math.round(usdMinimum * 100) });
        toast('Monetization settings saved.'); await refresh();
      } catch (error) { toast(error.message || 'Settings could not be saved.'); }
      finally { busy = false; b.disabled = false; }
    });
    $('#fx-m-risk-form').addEventListener('submit', async function (event) {
      event.preventDefault(); if (busy) return; busy = true;
      var f = event.currentTarget, b = f.querySelector('button[type="submit"]'); b.disabled = true;
      try {
        await rpc('frnxup_monetization_admin_flag_risk', { p_page_id: f.elements.page_id.value.trim(), p_reason_code: f.elements.reason_code.value, p_severity: f.elements.severity.value, p_details: f.elements.details.value.trim() });
        f.reset(); toast('Risk flag created and creator payout trust moved to manual review.'); await refresh();
      } catch (error) { toast(error.message || 'Risk flag could not be created.'); }
      finally { busy = false; b.disabled = false; }
    });
    $('#fx-m-adjust-form').addEventListener('submit', async function (event) {
      event.preventDefault(); if (busy) return; busy = true;
      var f = event.currentTarget, b = f.querySelector('button[type="submit"]'); b.disabled = true;
      try {
        var amount = Number(f.elements.amount.value);
        if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount * 100) > Number.MAX_SAFE_INTEGER) throw new Error('Enter a non-zero signed adjustment amount.');
        await rpc('frnxup_monetization_admin_adjust_earnings', { p_page_id: f.elements.page_id.value.trim(), p_amount_minor: Math.round(amount * 100), p_currency_code: f.elements.currency_code.value, p_description: f.elements.description.value.trim() });
        f.reset(); toast('Audited creator ledger adjustment posted.'); await refresh();
      } catch (error) { toast(error.message || 'Earnings adjustment could not be posted.'); }
      finally { busy = false; b.disabled = false; }
    });
    $('#fx-m-revenue-form').addEventListener('submit', async function (event) {
      event.preventDefault(); if (busy) return; busy = true;
      var f = event.currentTarget, b = f.querySelector('button[type="submit"]'); b.disabled = true;
      try {
        var amount = Number(f.elements.net_revenue.value);
        if (!Number.isFinite(amount) || amount < 0 || amount * 100 > Number.MAX_SAFE_INTEGER) throw new Error('Enter a valid reconciled net advertising revenue amount.');
        await rpc('frnxup_monetization_admin_create_revenue_period', { p_start: f.elements.period_start.value, p_end: f.elements.period_end.value, p_net_ad_revenue_minor: Math.round(amount * 100), p_currency_code: f.elements.currency_code.value, p_note: f.elements.note.value.trim() });
        f.reset(); toast('Reconciled revenue period created as a draft. Review the creator pool before finalizing.'); await refresh();
      } catch (error) { toast(error.message || 'Revenue period could not be created.'); }
      finally { busy = false; b.disabled = false; }
    });
    document.querySelector('main').addEventListener('click', async function (event) {
      var b = event.target.closest('[data-m-action]'); if (!b || busy) return;
      var parts = b.dataset.mAction.split(':'), entity = parts[0], actionName = parts[1], id = b.dataset.id, note = '';
      if (['reject','restrict','suspend','terminate','manual_paid','resolve','dismiss','uphold'].indexOf(actionName) >= 0) {
        note = window.prompt(actionName === 'reject' ? 'Enter the reason for rejection:' : actionName === 'manual_paid' ? 'Enter the verified manual bank transfer reference / reconciliation note:' : 'Optional administrator note:') || '';
        if (actionName === 'reject' && !note.trim()) return;
        if (actionName === 'manual_paid' && !note.trim()) return;
      }
      if (actionName === 'send' && !window.confirm('Send this approved creator payout through Paystack?')) return;
      if (actionName === 'finalize' && !window.confirm('Finalize this revenue period and credit creator earnings using qualified Page visitor-days? This action cannot be repeated.')) return;
      if (actionName === 'reopen' && !window.confirm('Reopen this application for a fresh eligibility and administrator review?')) return;
      if (actionName === 'uphold' && !note.trim()) return;
      b.disabled = true; busy = true;
      try {
        if (entity === 'app') await rpc('frnxup_monetization_admin_review_application', { p_application_id: id, p_action: actionName, p_note: note || null });
        else if (entity === 'appeal') await rpc('frnxup_monetization_admin_review_appeal', { p_appeal_id: id, p_action: actionName, p_note: note || null });
        else if (entity === 'creator') await rpc('frnxup_monetization_admin_set_creator', { p_page_id: id, p_action: actionName, p_note: note || null });
        else if (entity === 'method') await rpc('frnxup_monetization_admin_verify_payout_method', { p_method_id: id, p_action: actionName, p_note: note || null });
        else if (entity === 'flag') await rpc('frnxup_monetization_admin_resolve_risk', { p_flag_id: id, p_action: actionName, p_note: note || null });
        else if (entity === 'payout' && actionName === 'send') {
          var transfer = await FX.client.functions.invoke('frnxup-creator-payout', { body: { payout_id: id } });
          if (transfer.error || (transfer.data && transfer.data.error)) throw new Error((transfer.data && transfer.data.error) || transfer.error.message || 'Paystack transfer could not be started.');
        } else if (entity === 'payout') await rpc('frnxup_monetization_admin_review_payout', { p_payout_id: id, p_action: actionName === 'manual_paid' ? 'mark_paid' : actionName, p_note: note || null });
        else if (entity === 'period') await rpc('frnxup_monetization_admin_finalize_revenue_period', { p_period_id: id });
        toast('Monetization action completed.'); await refresh();
      } catch (error) { toast(error.message || 'Monetization action could not be completed.'); b.disabled = false; }
      finally { busy = false; }
    });
  }
  window.initFrnxupMonetizationAdmin = init;
  window.refreshFrnxupMonetizationAdmin = refresh;
})();
