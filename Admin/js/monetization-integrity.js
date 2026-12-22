(function () {
  'use strict';
  var $ = function (selector) { return document.querySelector(selector); };
  var state = { cases: [], appeals: [], holds: [], events: [], assessments: [] };
  var busy = false;
  var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
  var date = function (value) {
    if (!value) return '—';
    var parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleString();
  };
  var moneyUSD = function (cents) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(cents || 0) / 100);
  };
  function toast(message) {
    var host = $('#admin-toast');
    if (!host) return;
    host.textContent = message;
    host.classList.add('show');
    window.setTimeout(function () { host.classList.remove('show'); }, 3800);
  }
  function rpc(name, args) {
    return FX.client.rpc(name, args || {}).then(function (result) {
      if (result.error) throw result.error;
      return result.data;
    });
  }
  function pill(value) {
    var text = String(value || 'unknown');
    var tone = /clear|closed_no_action|accepted|resolved|released/.test(text) ? 'good' : /critical|high|confirmed_violation|declined|suspended/.test(text) ? 'bad' : 'warn';
    return '<span class="fx-m-admin-pill ' + tone + '">' + esc(text.replace(/_/g, ' ')) + '</span>';
  }
  function score(value, band) {
    return '<span class="fx-integrity-score ' + esc(band || 'low') + '">' + Number(value || 0) + '/100</span>';
  }
  function table(headers, rows) {
    return '<table class="admin-table fx-integrity-table"><thead><tr>' + headers.map(function (item) { return '<th>' + item + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows || '<tr><td colspan="' + headers.length + '" class="fx-integrity-empty">No records found.</td></tr>') + '</tbody></table>';
  }
  function factorSummary(factors) {
    var points = factors && factors.points ? factors.points : {};
    var keys = Object.keys(points);
    if (!keys.length) return '<span>No detailed assessment factors have been recorded yet.</span>';
    return '<div class="fx-integrity-factor-list">' + keys.map(function (key) {
      return '<span><b>' + esc(key.replace(/_/g, ' ')) + ':</b> ' + Number(points[key] || 0) + ' points</span>';
    }).join('') + '<span>Supporter signals are quality-review indicators, not earning units.</span></div>';
  }
  function caseTimeline(events) {
    events = events || [];
    if (!events.length) return '<small>No review actions recorded yet.</small>';
    return '<details class="fx-integrity-timeline"><summary>Review timeline (' + events.length + ')</summary><ol>' + events.map(function (item) {
      return '<li><b>' + esc(String(item.action || '').replace(/_/g, ' ')) + '</b><small>' + esc(item.actor || 'Frnxup system') + ' · ' + date(item.created_at) + '</small>' + (item.note ? '<p>' + esc(item.note) + '</p>' : '') + '</li>';
    }).join('') + '</ol></details>';
  }
  function caseActions(item) {
    var actions = [];
    if (item.status === 'open' || item.status === 'awaiting_creator') actions.push(['Start review', 'start_review', 'action-green']);
    if (item.status === 'open' || item.status === 'in_review') actions.push(['Request information', 'request_information', 'action-yellow']);
    if (item.status !== 'confirmed_violation') actions.push(['Confirm violation', 'confirm_violation', 'action-red']);
    if (item.status !== 'closed_no_action') {
      actions.push(['Clear case', 'clear', 'action-green']);
      actions.push(['Escalate', 'escalate', 'action-red']);
    }
    return '<div class="fx-integrity-actions">' + actions.map(function (entry) {
      return '<button type="button" class="admin-action ' + entry[2] + '" data-integrity-action="case:' + entry[1] + '" data-id="' + esc(item.id) + '">' + esc(entry[0]) + '</button>';
    }).join('') + '</div>';
  }
  function renderStats(summary) {
    summary = summary || {};
    $('#fx-integrity-stats').innerHTML = '<article><small>Open review cases</small><b>' + Number(summary.open_cases || 0).toLocaleString() + '</b><span>Awaiting or in review</span></article>' +
      '<article><small>High-risk Pages</small><b>' + Number(summary.high_risk_pages || 0).toLocaleString() + '</b><span>Rules-based risk assessment</span></article>' +
      '<article><small>Active USD holds</small><b>' + Number(summary.active_holds || 0).toLocaleString() + '</b><span>Temporary protected earnings</span></article>' +
      '<article><small>USD currently held</small><b>' + moneyUSD(summary.held_usd_cents) + '</b><span>Not removed from creator ledgers</span></article>';
  }
  function renderCases() {
    var search = String($('#fx-integrity-search').value || '').toLowerCase();
    var severity = $('#fx-integrity-severity').value;
    var rows = (state.cases || []).filter(function (item) {
      var haystack = (item.page_name || '') + ' ' + (item.username || '') + ' ' + (item.page_id || '');
      return (!search || haystack.toLowerCase().indexOf(search) >= 0) && (severity === 'all' || item.severity === severity);
    }).map(function (item) {
      return '<tr><td><b>' + esc(item.page_name) + '</b><br><small>@' + esc(item.username) + '</small><br><small>' + esc(item.page_id) + '</small></td>' +
        '<td>' + score(item.risk_score, item.severity) + '<br>' + pill(item.severity) + '<br><small>Assessed ' + date(item.updated_at) + '</small></td>' +
        '<td>' + pill(item.status) + '<br><b>' + esc(item.title) + '</b><p class="fx-integrity-detail">' + esc(item.summary) + '</p>' + caseTimeline(item.case_events) + '</td>' +
        '<td>' + factorSummary(item.factors) + '</td>' +
        '<td><b class="fx-integrity-amount">' + moneyUSD(item.active_hold_usd_cents) + '</b><br><small>Active USD hold</small></td>' +
        '<td>' + caseActions(item) + '</td></tr>';
    }).join('');
    $('#fx-integrity-cases').innerHTML = table(['Creator Page','Risk assessment','Case status','Evidence summary','USD hold','Review actions'], rows);
  }
  function renderAppeals() {
    var rows = (state.appeals || []).map(function (item) {
      return '<tr><td><b>' + esc(item.page_name) + '</b><br><small>@' + esc(item.username) + '</small></td>' +
        '<td><small>' + esc(item.appeal_note) + '</small><br><small>Case score: ' + Number(item.risk_score || 0) + '/100 · ' + esc(item.severity) + '</small></td>' +
        '<td>' + pill(item.case_status) + '<br><small>' + date(item.created_at) + '</small></td>' +
        '<td><div class="fx-integrity-actions"><button class="admin-action action-green" type="button" data-integrity-action="appeal:overturn" data-id="' + esc(item.id) + '">Accept appeal</button><button class="admin-action action-yellow" type="button" data-integrity-action="appeal:uphold" data-id="' + esc(item.id) + '">Uphold decision</button></div></td></tr>';
    }).join('');
    $('#fx-integrity-appeals').innerHTML = table(['Creator Page','Appeal statement','Case status','Decision'], rows);
  }
  function renderHolds() {
    var rows = (state.holds || []).map(function (item) {
      return '<tr><td><b>' + esc(item.page_name) + '</b><br><small>@' + esc(item.username) + '</small></td>' +
        '<td><b class="fx-integrity-amount">' + moneyUSD(item.amount_usd_cents) + '</b><br><small>USD</small></td>' +
        '<td>' + esc(item.reason) + '</td><td><small>' + date(item.created_at) + '</small></td><td>' + pill('active') + '</td></tr>';
    }).join('');
    $('#fx-integrity-holds').innerHTML = table(['Creator Page','Held amount','Reason','Created','Status'], rows);
  }
  function renderEvents() {
    var rows = (state.events || []).map(function (item) {
      return '<tr><td><b>' + esc(item.page_name) + '</b><br><small>' + esc(item.page_id) + '</small></td>' +
        '<td><b>' + esc(item.signal_key.replace(/_/g, ' ')) + '</b><br>' + pill(item.severity) + '</td>' +
        '<td>' + Number(item.points || 0) + ' points<br><small>Observed: ' + Number(item.observed_count || 0).toLocaleString() + '</small></td>' +
        '<td><small>' + esc(JSON.stringify(item.evidence || {})) + '</small></td>' +
        '<td><small>' + esc(item.source) + '<br>' + date(item.created_at) + '</small></td></tr>';
    }).join('');
    $('#fx-integrity-events').innerHTML = table(['Creator Page','Signal','Weight','Aggregate evidence','Source / time'], rows);
  }
  function renderAssessments() {
    var rows = (state.assessments || []).map(function (item) {
      return '<tr><td><b>' + esc(item.page_name) + '</b><br><small>@' + esc(item.username) + '</small></td>' +
        '<td>' + score(item.risk_score, item.risk_band) + '<br>' + pill(item.risk_band) + '</td>' +
        '<td>' + factorSummary(item.factors) + '</td><td><small>' + date(item.assessed_at) + '</small></td></tr>';
    }).join('');
    $('#fx-integrity-assessments').innerHTML = table(['Creator Page','Assessment','Signal breakdown','Last checked'], rows);
  }
  async function refresh() {
    var data = await rpc('frnxup_monetization_admin_integrity_overview');
    state = data || {};
    renderStats(state.summary);
    renderCases(); renderAppeals(); renderHolds(); renderEvents(); renderAssessments();
  }
  async function init() {
    try {
      await FX.loadUser();
      if (!FX.user) { location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname + location.search)); return; }
      await refresh();
      $('#fx-integrity-refresh').addEventListener('click', function () { refresh().catch(function (error) { toast(error.message || 'Integrity data could not be refreshed.'); }); });
      $('#fx-integrity-search').addEventListener('input', renderCases);
      $('#fx-integrity-severity').addEventListener('change', renderCases);
      $('#fx-integrity-run-scan').addEventListener('click', async function (event) {
        if (busy) return;
        busy = true; event.currentTarget.disabled = true;
        $('#fx-integrity-scan-result').textContent = 'Assessing creator Pages…';
        try {
          var result = await rpc('frnxup_monetization_admin_run_integrity_scan', { p_limit: 1000 });
          $('#fx-integrity-scan-result').textContent = 'Completed: ' + Number(result.pages_scanned || 0) + ' Pages assessed, ' + Number(result.pages_flagged || 0) + ' requiring review, ' + Number(result.pages_with_usd_holds || 0) + ' with active USD holds.';
          await refresh(); toast('Integrity assessment completed.');
        } catch (error) { $('#fx-integrity-scan-result').textContent = error.message || 'The integrity scan could not be completed.'; }
        finally { busy = false; event.currentTarget.disabled = false; }
      });
      document.querySelector('main').addEventListener('click', async function (event) {
        var button = event.target.closest('[data-integrity-action]');
        if (!button || busy) return;
        var action = button.getAttribute('data-integrity-action').split(':');
        var entity = action[0], operation = action[1], id = button.getAttribute('data-id');
        var note = '';
        if (operation !== 'start_review') {
          note = window.prompt(operation === 'overturn' || operation === 'uphold' ? 'Record the evidence-based appeal decision (at least 5 characters):' : 'Record the evidence and reason for this action (at least 5 characters):') || '';
          if (note.trim().length < 5) return;
        }
        if (operation === 'confirm_violation' && !window.confirm('Confirm a policy violation and suspend this creator Page from monetization? This keeps any active USD earnings hold in place.')) return;
        if ((operation === 'clear' || operation === 'overturn') && !window.confirm('Close the case with no violation finding and release its active USD earnings hold?')) return;
        busy = true; button.disabled = true;
        try {
          if (entity === 'case') await rpc('frnxup_monetization_admin_review_integrity_case', { p_case_id: id, p_action: operation, p_note: note || null });
          else await rpc('frnxup_monetization_admin_review_integrity_appeal', { p_appeal_id: id, p_action: operation, p_note: note });
          toast('Integrity review action recorded.'); await refresh();
        } catch (error) { toast(error.message || 'The integrity action could not be completed.'); button.disabled = false; }
        finally { busy = false; }
      });
    } catch (error) {
      var warning = $('#admin-warning');
      if (warning) warning.textContent = error.message || 'Administrator integrity access could not be verified.';
    }
  }
  document.addEventListener('DOMContentLoaded', function () { init(); }, { once: true });
})();
