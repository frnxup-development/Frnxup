/* Frnxup Monetization Phase 6 — administrator review and FX rates. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var overview = null, fxData = null, busy = false;
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function moneyRate(v) { return Number(v || 0).toLocaleString(undefined, { maximumFractionDigits: 8 }); }
  function toast(text) { var el = $('#fx6-admin-message'); el.textContent = text || ''; el.classList.add('show'); }
  function rpc(name, args) { return FX.client.rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function table(headers, rows) { return '<table class="admin-table"><thead><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows || '') + '</tbody></table>'; }
  function renderMethods() {
    var rows = overview && overview.payout_methods || [];
    if (!rows.length) { $('#fx6-admin-methods').innerHTML = '<div class="fx6-table-note">No creator payout destinations have been registered yet.</div>'; return; }
    $('#fx6-admin-methods').innerHTML = table(['Creator Page','Beneficiary','Destination','Status','Submitted','Review actions'], rows.map(function (m) {
      var status = String(m.verification_status || 'pending');
      var actions = status === 'pending' && m.active ? '<div class="fx6-review-actions"><button class="fx6-verify" type="button" data-method-id="' + esc(m.id) + '" data-method-action="verify">Verify</button><button class="fx6-reject" type="button" data-method-id="' + esc(m.id) + '" data-method-action="reject">Reject</button></div>' : '<span class="fx6-table-note">' + (m.active ? 'Active destination' : 'Inactive historical record') + '</span>';
      return '<tr><td><b>' + esc(m.page_name || 'Frnxup Page') + '</b><br><small>' + esc(m.username || '') + '</small></td><td>' + esc(m.account_name || '—') + '</td><td>' + esc(m.bank_name || 'Bank') + '<br><small>' + esc(m.masked_account || '••••') + '</small></td><td><span class="fx6-status ' + esc(status) + '">' + esc(status.replace(/_/g, ' ')) + '</span>' + (m.verification_note ? '<br><small>' + esc(m.verification_note) + '</small>' : '') + '</td><td>' + (m.created_at ? new Date(m.created_at).toLocaleString() : '—') + '</td><td>' + actions + '</td></tr>';
    }).join(''));
  }
  function renderRates() {
    var rows = fxData && fxData.rates || [];
    if (!rows.length) { $('#fx6-admin-rates').innerHTML = '<div class="fx6-table-note">No FX rates have been published. Creators can still retain USD or save a currency preference; conversion previews require a current published rate.</div>'; return; }
    $('#fx6-admin-rates').innerHTML = table(['Currency','Units per USD','Source','Reference','Status','Valid from','Expires'], rows.map(function (r) {
      var status = String(r.status || 'active');
      return '<tr><td><b>' + esc(r.currency_code) + '</b><br><small>' + esc(r.currency_name || '') + '</small></td><td>' + moneyRate(r.units_per_usd) + '</td><td>' + esc(r.rate_source) + '</td><td>' + esc(r.source_reference || '—') + '</td><td><span class="fx6-status ' + esc(status) + '">' + esc(status) + '</span></td><td>' + (r.valid_from ? new Date(r.valid_from).toLocaleString() : '—') + '</td><td>' + (r.expires_at ? new Date(r.expires_at).toLocaleString() : '—') + '</td></tr>';
    }).join(''));
  }
  function renderCurrencies() {
    var rows = fxData && fxData.currencies || [], select = $('#fx6-admin-currency');
    select.innerHTML = '<option value="">Choose target currency</option>' + rows.filter(function (c) { return c.enabled && c.currency_code !== 'USD'; }).map(function (c) {
      return '<option value="' + esc(c.currency_code) + '">' + esc(c.currency_code + ' · ' + c.currency_name) + '</option>';
    }).join('');
    $('#fx6-admin-currencies').innerHTML = table(['Currency','Minor units','Preference','Payout rail notes'], rows.map(function (c) {
      return '<tr><td><b>' + esc(c.currency_code) + '</b><br><small>' + esc(c.currency_name) + '</small></td><td>' + esc(c.minor_unit_digits) + '</td><td>' + (c.enabled ? '<span class="fx6-status verified">Enabled</span>' : '<span class="fx6-status rejected">Disabled</span>') + '</td><td>' + esc(c.payout_route_note || 'Not configured') + '</td></tr>';
    }).join(''));
  }
  function refresh() {
    return Promise.all([
      rpc('frnxup_monetization_admin_overview').then(function (d) { overview = d || {}; renderMethods(); }),
      rpc('frnxup_monetization_admin_fx_rates_overview').then(function (d) { fxData = d || {}; renderRates(); renderCurrencies(); })
    ]);
  }
  function onMethodAction(event) {
    var button = event.target;
    while (button && button !== event.currentTarget && !(button.getAttribute && button.getAttribute('data-method-action'))) button = button.parentNode;
    if (!button || button === event.currentTarget || busy) return;
    var id = button.getAttribute('data-method-id'), action = button.getAttribute('data-method-action');
    var note = '';
    if (action === 'reject') { note = window.prompt('Enter the reason for rejecting this payout destination:'); if (note === null) return; if (note.trim().length < 5) { toast('Enter a review reason of at least 5 characters.'); return; } }
    busy = true; button.disabled = true;
    rpc('frnxup_monetization_admin_verify_payout_method', { p_method_id: id, p_action: action, p_note: note })
      .then(function () { toast('Payout destination ' + (action === 'verify' ? 'verified' : 'rejected') + '.'); return refresh(); })
      .catch(function (e) { toast(e.message || 'The payout destination review could not be saved.'); })
      .then(function () { busy = false; });
  }
  function saveRate(event) {
    event.preventDefault(); if (busy) return;
    var form = event.currentTarget, button = $('#fx6-admin-rate-save');
    var values = {
      p_currency_code: form.elements.currency_code.value,
      p_units_per_usd: Number(form.elements.units_per_usd.value),
      p_rate_source: form.elements.rate_source.value.trim(),
      p_source_reference: form.elements.source_reference.value.trim() || null,
      p_valid_for_hours: Number(form.elements.valid_for_hours.value)
    };
    if (!values.p_currency_code || !isFinite(values.p_units_per_usd) || values.p_units_per_usd <= 0 || values.p_rate_source.length < 3) { toast('Complete the target currency, rate and rate source.'); return; }
    if (!window.confirm('Publish this rate for ' + values.p_currency_code + '? It will be used for creator conversion previews until it expires or is superseded.')) return;
    busy = true; button.disabled = true;
    rpc('frnxup_monetization_admin_set_fx_rate', values)
      .then(function () { form.reset(); form.elements.valid_for_hours.value = '24'; toast('FX rate published. The previous active rate has been superseded.'); return refresh(); })
      .catch(function (e) { toast(e.message || 'FX rate could not be published.'); })
      .then(function () { busy = false; button.disabled = false; });
  }
  function init() {
    FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname)); throw new Error('Administrator sign-in is required.'); }
      return FX.admin('verify_access');
    }).then(function (access) {
      if (!access || !access.ok || !access.staff_session_valid || !['admin', 'owner'].includes(access.role)) throw new Error('Only an active administrator or owner can review payout destinations and FX rates.');
      $('#fx6-admin-methods').addEventListener('click', onMethodAction);
      $('#fx6-admin-rate-form').addEventListener('submit', saveRate);
      $('#fx6-admin-refresh').addEventListener('click', function () { refresh().then(function () { toast('Phase 6 finance data refreshed.'); }).catch(function (e) { toast(e.message); }); });
      return refresh();
    }).catch(function (e) { toast(e.message || 'Phase 6 administrator tools could not load.'); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
