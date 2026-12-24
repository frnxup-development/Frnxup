/* Admin-only source and backend readiness checks for Frnxup monetization. */
(function () {
  'use strict';
  var $ = function (selector) { return document.querySelector(selector); };
  function esc(value) { return FX.esc(value == null ? '' : String(value)); }
  function setMessage(text, error) {
    var host = $('#fx-readiness-message');
    host.textContent = text; host.classList.toggle('is-error', !!error);
  }
  function card(label, value, note, tone) {
    return '<article class="fx-readiness-check"><small>' + esc(label) + '</small><b class="' + esc(tone || '') + '">' + esc(value) + '</b><span>' + esc(note) + '</span></article>';
  }
  function runChecks() {
    var host = $('#fx-readiness-details'), grid = $('#fx-readiness-checks');
    setMessage('Checking administrator access and monetization services…', false);
    FX.loadUser().then(function () {
      if (!FX.user) {
        location.replace('login.html?next=' + encodeURIComponent(location.pathname + location.search));
        throw new Error('Sign in to the Frnxup administrator account.');
      }
      return FX.client.rpc('frnxup_monetization_admin_overview_v3');
    }).then(function (result) {
      if (result.error) throw result.error;
      var data = result.data || {}, finance = data.usd_finance_summary || {}, settings = data.settings || {};
      var checks = [
        { label: 'Administrator access', value: 'Verified', note: 'The server accepted the privileged request.', tone: 'is-good' },
        { label: 'Admin overview RPC', value: 'Reachable', note: 'frnxup_monetization_admin_overview_v3 returned successfully.', tone: 'is-good' },
        { label: 'USD finance summary', value: Object.keys(finance).length ? 'Returned' : 'Missing', note: 'Finance summary object returned by the overview endpoint.', tone: Object.keys(finance).length ? 'is-good' : 'is-warn' },
        { label: 'Creator USD balance list', value: Array.isArray(data.creator_usd_balances) ? String(data.creator_usd_balances.length) : 'Unavailable', note: 'Creator balance rows visible to administrator overview.', tone: Array.isArray(data.creator_usd_balances) ? 'is-good' : 'is-warn' },
        { label: 'Content review queue', value: Array.isArray(data.content_queue) ? String(data.content_queue.length) : 'Unavailable', note: 'Items currently returned by the content review queue.', tone: Array.isArray(data.content_queue) ? 'is-good' : 'is-warn' },
        { label: 'Revenue periods', value: Array.isArray(data.revenue_periods) ? String(data.revenue_periods.length) : 'Unavailable', note: 'USD revenue periods returned by the overview endpoint.', tone: Array.isArray(data.revenue_periods) ? 'is-good' : 'is-warn' },
        { label: 'Payout requests', value: 'Disabled', note: 'USD withdrawal rail is not ready; do not enable creator withdrawals.', tone: 'is-warn' }
      ];
      grid.innerHTML = card('Administrator access', 'Verified', 'Server-authorized request succeeded.', 'is-good') + card('Admin overview RPC', 'Reachable', 'The current overview endpoint returned successfully.', 'is-good') + card('Programme setting', settings.program_enabled ? 'Enabled' : 'Disabled', settings.applications_open ? 'Applications are open.' : 'Applications are closed.', settings.program_enabled ? 'is-good' : 'is-warn') + card('USD withdrawals', 'Disabled', 'Requires a verified USD disbursement rail.', 'is-warn');
      host.innerHTML = '<div class="fx-readiness-check-list">' + checks.map(function (item) { return '<div><span>' + esc(item.label) + '</span><b class="' + esc(item.tone) + '">' + esc(item.value) + '</b><small>' + esc(item.note) + '</small></div>'; }).join('') + '</div><div class="fx-readiness-finance"><b>Finance summary returned</b><span>Finalized net ad revenue: ' + esc((Number(finance.finalized_net_revenue_usd_cents || 0) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })) + '</span><span>Finalized creator pool: ' + esc((Number(finance.finalized_creator_pool_usd_cents || 0) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })) + '</span><span>Allocated creator earnings: ' + esc((Number(finance.allocated_usd_cents || 0) / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })) + '</span></div>';
      setMessage('The administrator monetization overview is reachable. Review the manual deployment checks below before enabling new phases.', false);
    }).catch(function (error) {
      setMessage(error && error.message ? error.message : 'Readiness checks could not be completed.', true);
      if (host) host.innerHTML = '<p class="fx-m-readiness-error">' + esc(error && error.message ? error.message : 'The backend check failed.') + '</p>';
      if (grid) grid.innerHTML = card('Administrator access', 'Not verified', 'The server rejected or could not complete the request.', 'is-bad') + card('USD withdrawals', 'Disabled', 'Payouts remain closed until the USD rail is verified.', 'is-warn');
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    var button = $('#fx-readiness-refresh');
    if (button) button.addEventListener('click', runChecks);
    runChecks();
  }, { once: true });
})();
