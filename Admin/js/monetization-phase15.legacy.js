(function () {
  'use strict';
  var page = document.body.getAttribute('data-p15-page') || 'integration';
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var state = { snapshot: null, busy: false };
  var pageTitles = {
    integration: 'Integration overview', reconciliation: 'Financial reconciliation',
    ledger: 'Creator ledger integrity', webhooks: 'Webhook health', tests: 'End-to-end verification',
    recovery: 'Recovery & triage', report: 'Production verification report'
  };
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function toast(msg, bad) {
    var el = $('#p15-status'); if (!el) return;
    el.textContent = msg; el.className = 'p15-status' + (bad ? ' is-error' : ' is-message');
  }
  function rpc(name, args) {
    return FX.client.rpc(name, args || {}).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function fmtNum(value) {
    var n = Number(value || 0);
    if (!isFinite(n)) return '—';
    try { return n.toLocaleString(); } catch (e) { return String(n); }
  }
  function fmtUsdCents(value) {
    var n = Number(value || 0) / 100;
    if (!isFinite(n)) return '—';
    try { return 'USD ' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    catch (e) { return 'USD ' + n.toFixed(2); }
  }
  function fmtDate(value) {
    if (!value) return '—';
    var d = new Date(value);
    return isNaN(d.getTime()) ? '—' : d.toLocaleString();
  }
  function badge(status) {
    var s = String(status || 'unknown').toLowerCase();
    var cls = s === 'passed' ? 'passed' : (s === 'failed' ? 'failed' : (s === 'warning' ? 'warning' : 'skipped'));
    return '<span class="p15-badge ' + cls + '">' + esc(s.replace(/_/g, ' ')) + '</span>';
  }
  function card(label, value, note) {
    return '<article class="p15-card"><small>' + esc(label) + '</small><strong>' + esc(value) + '</strong><span>' + esc(note || '') + '</span></article>';
  }
  function panel(title, subtitle, body) {
    return '<section class="p15-panel"><div class="p15-panel-head"><div><h2>' + esc(title) + '</h2><p>' + esc(subtitle || '') + '</p></div></div>' + body + '</section>';
  }
  function findingsTable(rows) {
    rows = rows || [];
    if (!rows.length) return '<div class="p15-empty">No Phase 15 findings are recorded yet. Run checks to create the first evidence set.</div>';
    var html = '<div class="p15-table-wrap"><table class="p15-table"><thead><tr><th>Check</th><th>Area</th><th>Status</th><th>Severity</th><th>Observed / expected</th><th>Details</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr><td><b>' + esc(r.title) + '</b><small>' + esc(r.check_key) + '</small></td><td>' + esc(r.area) + '</td><td>' + badge(r.status) + '</td><td>' + esc(r.severity) + '</td><td>' + esc(r.observed_value == null ? '—' : r.observed_value) + ' / ' + esc(r.expected_value == null ? '—' : r.expected_value) + '</td><td>' + esc(r.detail) + '</td></tr>';
    });
    return html + '</tbody></table></div>';
  }
  function shortcuts() {
    var links = [
      ['monetization-integration.html', 'Integration overview', 'Check the connected monetization components.'],
      ['monetization-reconciliation.html', 'Financial reconciliation', 'Compare wallet and payment records.'],
      ['monetization-ledger-integrity.html', 'Creator ledger integrity', 'Review USD earnings and payout exceptions.'],
      ['monetization-webhook-health.html', 'Webhook health', 'Inspect provider events awaiting processing.'],
      ['monetization-end-to-end-tests.html', 'End-to-end tests', 'Run read-only database verification checks.'],
      ['monetization-recovery.html', 'Recovery & triage', 'Review candidate records and save triage notes.'],
      ['monetization-production-report.html', 'Production report', 'Review the latest test evidence and Phase 14 gate.']
    ];
    return '<div class="p15-shortcuts">' + links.map(function (x) {
      return '<a href="' + esc(x[0]) + '"><strong>' + esc(x[1]) + '</strong><span>' + esc(x[2]) + '</span></a>';
    }).join('') + '</div>';
  }
  function filterFindings(rows, areas) {
    if (!areas) return rows || [];
    return (rows || []).filter(function (r) { return areas.indexOf(r.area) >= 0; });
  }
  function renderRecovery(rows) {
    rows = rows || [];
    if (!rows.length) return '<div class="p15-empty">No failed or stale payment, webhook or payout candidates were returned for this date range.</div>';
    var html = '';
    rows.forEach(function (r) {
      var id = String(r.candidate_id || '');
      html += '<article class="p15-candidate"><div class="p15-candidate-top"><div><strong>' + esc(r.candidate_type) + ' · ' + esc(r.reason) + '</strong><small>Record ' + esc(id) + ' · ' + esc(r.provider || 'provider not recorded') + ' · ' + esc(fmtDate(r.created_at)) + '</small></div>' + badge(r.status) + '</div>';
      html += '<div class="p15-review-form" data-candidate-id="' + esc(id) + '" data-candidate-type="' + esc(r.candidate_type) + '"><select data-p15-action aria-label="Recovery review action"><option value="reviewed">Mark reviewed</option><option value="hold">Place on hold</option><option value="escalated">Escalate</option><option value="resolved_externally">Resolved externally</option></select><input type="text" data-p15-reason maxlength="2000" placeholder="Reason / provider reference (minimum 10 characters)" aria-label="Review reason"><button type="button" data-p15-review>Save review</button></div></article>';
    });
    return html;
  }
  function render() {
    var s = state.snapshot, host = $('#p15-content');
    if (!s || !host) return;
    var c = s.counts || {}, run = s.latest_run || {}, f = s.findings || [];
    var html = '';
    if (page === 'integration') {
      html += '<section class="p15-cards">' + card('Payment transactions', fmtNum(c.payment_transactions), 'Payment Hub source records') + card('USD creator ledger rows', fmtNum(c.creator_usd_ledger_rows), 'Authoritative creator earnings entries') + card('In-progress payouts', fmtNum(c.payouts_in_progress), 'Phase 7 payout workflow') + card('Latest verification', run.summary && run.summary.decision ? run.summary.decision : 'Not run', 'Database checks · ' + (run.completed_at ? fmtDate(run.completed_at) : 'No completed run')) + '</section>';
      html += panel('Integration test results', 'Schema, authorization, RLS, uniqueness and record-link checks.', findingsTable(filterFindings(f, ['integration','security','payments','wallets','earnings','payouts','webhooks','memberships','products','partnerships'])));
      html += panel('Phase 15 work areas', 'Each operational capability is maintained on its own admin page.', shortcuts());
    } else if (page === 'reconciliation') {
      html += '<section class="p15-cards">' + card('Wallet balance mismatches', fmtNum(c.wallet_balance_ledger_mismatches), 'Gift and Promotion credits checked separately') + card('Paid top-up mismatches', fmtNum(c.paid_topup_payment_mismatches), 'Paid orders without a successful linked payment') + card('USD ledger mismatches', fmtNum(c.creator_usd_ledger_mismatches), 'USD cents compared to compatibility amount') + card('Payment records', fmtNum(c.payment_transactions), 'Source payment records in selected period') + '</section>';
      html += panel('Reconciliation findings', 'Investigate differences before correcting records. Phase 15 never changes source balances.', findingsTable(filterFindings(f, ['wallets','payments','earnings','payouts','partnerships'])));
      html += '<div class="p15-note">Gift Credits and Promotion Credits are internal wallet units, not cash revenue. USD creator earnings, NGN/USD payment collections and wallet credits are different measures; do not add them together.</div>';
    } else if (page === 'ledger') {
      html += '<section class="p15-cards">' + card('Creator USD ledger rows', fmtNum(c.creator_usd_ledger_rows), 'USD-denominated entries') + card('Creator USD ledger balance flow', fmtUsdCents(c.creator_usd_ledger_cents), 'Net amount in the selected period; includes adjustments and reversals') + card('USD ledger mismatches', fmtNum(c.creator_usd_ledger_mismatches), 'Missing or inconsistent USD cents') + card('Payout exceptions', fmtNum(c.payouts_exceptions), 'Failed, reversed or action-required payout records') + '</section>';
      html += panel('Creator earnings and payout checks', 'Creator ledger remains the source of truth. Payouts are settlement of existing earnings, not a second revenue stream.', findingsTable(filterFindings(f, ['earnings','payouts','memberships','products','partnerships'])));
      html += '<div class="p15-note">Phase 15 reports source-product records separately from the USD creator ledger. Live gifts, memberships, digital products and partnership settlements may already have corresponding ledger entries; their source totals must not be counted a second time.</div>';
    } else if (page === 'webhooks') {
      html += '<section class="p15-cards">' + card('Webhook events', fmtNum(c.webhook_events), 'Events received in selected period') + card('Failed webhooks', fmtNum(c.webhook_failed), 'Provider reconciliation required') + card('Stale received events', fmtNum(c.webhook_stale), 'Still received after 15 minutes') + card('Pending payments', fmtNum(c.payment_pending), 'Not confirmed as successful') + '</section>';
      html += panel('Webhook and payment processing checks', 'Verify provider delivery and Edge Function logs before any reprocessing.', findingsTable(filterFindings(f, ['webhooks','payments'])));
      var wh = (s.recovery_candidates || []).filter(function (x) { return x.candidate_type === 'payment_webhook'; });
      html += panel('Webhook events requiring attention', 'A failed event must be reconciled against provider status before any replay.', renderRecovery(wh));
    } else if (page === 'tests') {
      html += '<section class="p15-cards">' + card('Passed checks', fmtNum(run.passed_count), 'Latest verification run') + card('Warnings', fmtNum(run.warning_count), 'Requires administrator review') + card('Failed checks', fmtNum(run.failed_count), 'Blocks production confidence') + card('Run state', run.run_status || 'Not run', run.completed_at ? fmtDate(run.completed_at) : 'No completed test run') + '</section>';
      html += panel('End-to-end database checks', 'These are read-only database checks. They do not make test charges, provider transfers or webhook deliveries.', findingsTable(f));
      html += '<div class="p15-note">External checkout, refunds, provider settlements and payout transfers must be verified in provider test/live dashboards using the Phase 14 evidence workflow. Do not record a test as passed without a traceable reference.</div>';
    } else if (page === 'recovery') {
      html += '<div class="p15-note">This centre records triage only. No generic retry button is exposed because webhook replay, payment retry and payout re-dispatch need separate provider-specific idempotency and reconciliation rules. Use the existing Payment Hub and Phase 7 payout workflows.</div>';
      html += panel('Recovery candidates', 'Review candidates and save an audit note. Saving a review does not alter the underlying transaction.', renderRecovery(s.recovery_candidates || []));
      html += panel('Recent recovery reviews', 'Administrator triage history.', renderReviews(s.recovery_reviews || []));
    } else if (page === 'report') {
      var gate = s.phase14_production_gate && s.phase14_production_gate.gate ? s.phase14_production_gate.gate : {};
      html += '<section class="p15-cards">' + card('Latest Phase 15 decision', run.summary && run.summary.decision ? run.summary.decision : 'Not run', 'Database verification only') + card('Failed checks', fmtNum(run.failed_count), 'Critical prerequisites / controls') + card('Warnings', fmtNum(run.warning_count), 'Requires review') + card('Phase 14 gate', gate.decision || 'Unavailable', gate.note || 'Run Phase 14 checks and record current evidence') + '</section>';
      html += panel('Production evidence', 'A database check pass is not a substitute for real provider and end-to-end testing.', findingsTable(f));
      var launch = s.phase14_production_gate || {}, providers = launch.collection_providers || [], payoutProviders = launch.payout_providers || [], manual = launch.manual_checks || [];
      var providerRows = providers.map(function (p) { return '<tr><td>' + esc(p.provider) + '</td><td>' + badge(p.enabled ? 'enabled' : 'disabled') + '</td><td>' + esc(p.priority) + '</td><td>' + esc(fmtDate(p.updated_at)) + '</td></tr>'; }).join('');
      html += panel('Collection gateway configuration', 'Enabled is a configuration flag only. It is not proof of a successful test charge or provider settlement.', '<div class="p15-table-wrap"><table class="p15-table"><thead><tr><th>Provider</th><th>Configuration</th><th>Priority</th><th>Last updated</th></tr></thead><tbody>' + (providerRows || '<tr><td colspan="4">No provider configuration returned.</td></tr>') + '</tbody></table></div>');
      var payoutRows = payoutProviders.map(function (p) { return '<tr><td>' + esc(p.display_name || p.provider) + '</td><td>' + esc(p.provider_status || 'unknown') + '</td><td>' + esc(p.adapter_supported ? 'supported' : 'not supported') + '</td><td>' + esc(p.webhook_verified ? 'verified' : 'not verified') + '</td><td>' + esc(p.automatic_dispatch_enabled ? 'enabled' : 'disabled') + '</td></tr>'; }).join('');
      html += panel('USD payout provider routes', 'Collection gateways and creator payout rails are separate. Keep automatic dispatch disabled until the provider adapter and reconciliation path are verified.', '<div class="p15-table-wrap"><table class="p15-table"><thead><tr><th>Provider</th><th>Status</th><th>Adapter</th><th>Webhook</th><th>Auto dispatch</th></tr></thead><tbody>' + (payoutRows || '<tr><td colspan="5">No payout provider routes returned.</td></tr>') + '</tbody></table></div>');
      var manualRows = manual.map(function (m) { return '<tr><td><b>' + esc(m.label) + '</b><small>' + esc(m.check_key) + '</small></td><td>' + badge(m.status) + '</td><td>' + esc(fmtDate(m.tested_at)) + '</td><td>' + esc(fmtDate(m.expires_at)) + '</td><td>' + esc(m.evidence || 'No evidence recorded') + '</td></tr>'; }).join('');
      html += panel('Provider and end-to-end evidence', 'Phase 14 evidence must be current for production. Save traceable provider test references there after the real external test is completed.', '<div class="p15-table-wrap"><table class="p15-table"><thead><tr><th>Verification</th><th>Status</th><th>Tested</th><th>Expires</th><th>Evidence</th></tr></thead><tbody>' + (manualRows || '<tr><td colspan="5">No Phase 14 verification records returned.</td></tr>') + '</tbody></table></div>');
      html += '<div class="p15-note">Do not declare Frnxup production-ready unless Phase 14 required evidence is current and passing, Phase 15 critical checks pass, provider collection and payout routes have been tested, and outstanding warnings have an owner and resolution record.</div>';
    }
    host.innerHTML = html;
  }
  function renderReviews(rows) {
    if (!rows || !rows.length) return '<div class="p15-empty">No recovery reviews have been recorded.</div>';
    return '<div class="p15-table-wrap"><table class="p15-table"><thead><tr><th>Record type</th><th>Candidate ID</th><th>Action</th><th>Reason</th><th>Reviewed at</th></tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td>' + esc(r.candidate_type) + '</td><td>' + esc(r.candidate_id) + '</td><td>' + esc(r.action) + '</td><td>' + esc(r.reason) + '</td><td>' + esc(fmtDate(r.created_at)) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function getRange() {
    var from = $('#p15-from'), to = $('#p15-to'), args = { p_area: page, p_limit: 250 };
    if (from && from.value) args.p_from = new Date(from.value + 'T00:00:00.000Z').toISOString();
    else args.p_from = null;
    if (to && to.value) args.p_to = new Date(to.value + 'T23:59:59.999Z').toISOString();
    else args.p_to = null;
    return args;
  }
  function loadSnapshot() {
    if (state.busy) return Promise.resolve(state.snapshot);
    state.busy = true;
    var refresh = $('#p15-refresh'); if (refresh) refresh.disabled = true;
    toast('Loading protected Phase 15 snapshot…');
    return rpc('frnxup_phase15_admin_snapshot', getRange()).then(function (data) {
      if (!data || data.ok !== true) throw new Error('The Phase 15 snapshot returned an invalid response.');
      state.snapshot = data; render();
      var stamp = $('#p15-generated'); if (stamp) stamp.textContent = 'Generated ' + fmtDate(data.generated_at);
      toast('Phase 15 snapshot refreshed.');
      return data;
    }).catch(function (err) {
      var host = $('#p15-content'); if (host) host.innerHTML = '<div class="p15-empty">Phase 15 is not available. Confirm that the Phase 15 SQL migration was applied and that this account has administrator access.</div>';
      toast(err && err.message ? err.message : 'Phase 15 snapshot unavailable.', true);
      throw err;
    }).then(function (v) { state.busy = false; if (refresh) refresh.disabled = false; return v; }, function (e) { state.busy = false; if (refresh) refresh.disabled = false; throw e; });
  }
  function runChecks() {
    var button = $('#p15-run'); if (button) button.disabled = true;
    toast('Running read-only Phase 15 checks…');
    return rpc('frnxup_phase15_admin_run_checks', { p_scope: 'all' }).then(function (data) {
      toast((data && data.message) || 'Checks completed.');
      return loadSnapshot();
    }).catch(function (err) {
      toast(err && err.message ? err.message : 'Phase 15 checks could not be completed.', true);
    }).then(function () { if (button) button.disabled = false; });
  }
  function exportReport() {
    if (!state.snapshot) return;
    var data = state.snapshot, rows = data.findings || [], out = [['check_key','area','title','status','severity','observed','expected','detail']];
    rows.forEach(function (r) { out.push([r.check_key,r.area,r.title,r.status,r.severity,r.observed_value,r.expected_value,r.detail]); });
    var csv = out.map(function (r) { return r.map(function (v) { var s = String(v == null ? '' : v).replace(/"/g, '""'); return '"' + s + '"'; }).join(','); }).join('\r\n');
    rpc('frnxup_phase15_admin_record_export', { p_metadata: { area: page, finding_count: rows.length, run_id: data.latest_run && data.latest_run.id ? data.latest_run.id : null } }).then(function () {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = window.URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'frnxup-phase15-' + page + '-' + new Date().toISOString().slice(0,10) + '.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a); window.URL.revokeObjectURL(url);
      toast('Report exported and recorded in the Phase 15 audit history.');
    }).catch(function (err) { toast(err && err.message ? err.message : 'The report export could not be audited.', true); });
  }
  function saveRecoveryReview(button) {
    var form = button.parentNode, type = form.getAttribute('data-candidate-type'), id = form.getAttribute('data-candidate-id');
    var action = $('[data-p15-action]', form), reason = $('[data-p15-reason]', form);
    if (!reason || reason.value.trim().length < 10) { toast('Enter a recovery review reason of at least 10 characters.', true); return; }
    button.disabled = true;
    rpc('frnxup_phase15_admin_record_recovery_review', {
      p_candidate_type: type, p_candidate_id: id, p_action: action ? action.value : 'reviewed', p_reason: reason.value.trim()
    }).then(function (data) {
      toast((data && data.message) || 'Recovery review saved.');
      return loadSnapshot();
    }).catch(function (err) { toast(err && err.message ? err.message : 'Recovery review could not be saved.', true); })
      .then(function () { button.disabled = false; });
  }
  function init() {
    var nav = document.querySelector('[data-p15-nav="' + page + '"]'); if (nav) nav.className = 'active';
    var refresh = $('#p15-refresh'), run = $('#p15-run'), apply = $('#p15-apply'), exp = $('#p15-export');
    if (refresh) refresh.addEventListener('click', function () { loadSnapshot().catch(function () {}); });
    if (run) run.addEventListener('click', runChecks);
    if (apply) apply.addEventListener('click', function () { loadSnapshot().catch(function () {}); });
    if (exp) exp.addEventListener('click', exportReport);
    var host = $('#p15-content');
    if (host) host.addEventListener('click', function (event) {
      var target = event.target || event.srcElement;
      if (target && target.getAttribute && target.getAttribute('data-p15-review') !== null) saveRecoveryReview(target);
    });
    FX.loadUser().then(function () {
      if (!FX.user) { window.location.replace('/Admin/login.html?next=' + encodeURIComponent(window.location.pathname + window.location.search)); return; }
      return loadSnapshot();
    }).catch(function (err) { toast(err && err.message ? err.message : 'Administrator session could not be verified.', true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
