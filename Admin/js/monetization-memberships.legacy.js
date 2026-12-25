/* Frnxup Monetization Phase 8 — membership administration. ES5-compatible. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); }, data = null, busy = false;
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function rpc(name, args) { return FX.client.rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function message(text, error) { var el = $('#fx8-admin-message'); el.textContent = text || ''; el.className = error ? 'admin-warning is-error' : 'admin-warning'; }
  function render() {
    var settings = data.settings || {}, fee = Number(settings.platform_fee_bps || 0) / 100;
    $('#fx8-admin-sales').textContent = settings.sales_enabled ? 'Enabled' : 'Disabled';
    $('#fx8-admin-fx').textContent = data.ngn_fx_ready ? 'Current NGN/USD FX rate: ready' : 'Current NGN/USD FX rate: not published or expired';
    $('#fx8-admin-plans').textContent = String(data.active_plans || 0); $('#fx8-admin-subs').textContent = String(data.active_subscriptions || 0); $('#fx8-admin-payments').textContent = String(data.paid_transactions || 0);
    $('#fx8-admin-enabled').checked = !!settings.sales_enabled; $('#fx8-admin-fee').value = fee.toFixed(2);
    var providers = data.providers || [];
    $('#fx8-admin-providers').innerHTML = providers.length ? providers.map(function (p) { return '<div class="fx8-admin-provider"><b>' + esc(p.provider) + '</b><span>' + (p.enabled ? 'Provider switch enabled' : 'Provider switch disabled') + '</span></div>'; }).join('') : '<p>No payment providers have been registered in the Payment Hub.</p>';
    if (!data.ngn_fx_ready) $('#fx8-admin-enabled').disabled = true; else $('#fx8-admin-enabled').disabled = false;
  }
  function refresh() { return rpc('frnxup_memberships_admin_overview').then(function (r) { data = r || {}; render(); message('Membership administration data loaded.', false); }); }
  function save(event) {
    event.preventDefault(); if (busy) return;
    var enabled = $('#fx8-admin-enabled').checked, fee = Number($('#fx8-admin-fee').value), bps = Math.round(fee * 100);
    if (!isFinite(fee) || fee < 0 || fee > 50 || Math.abs(fee * 100 - bps) > 0.001) { message('Enter a platform fee between 0% and 50%, using at most two decimal places.', true); return; }
    if (enabled && (!data || !data.ngn_fx_ready)) { message('Publish a current NGN/USD FX rate before enabling paid memberships.', true); return; }
    if (!window.confirm('Save paid membership sales as ' + (enabled ? 'ENABLED' : 'DISABLED') + ' with a ' + fee.toFixed(2) + '% platform fee?')) return;
    busy = true; $('#fx8-admin-save').disabled = true; message('Saving membership controls…', false);
    rpc('frnxup_memberships_admin_set_settings', { p_sales_enabled: enabled, p_platform_fee_bps: bps }).then(function () { return refresh(); }).then(function () { message('Membership controls saved. Existing payments retain their original fee and FX snapshots.', false); }).catch(function (e) { message(e.message || 'Membership controls could not be saved.', true); }).then(function () { busy = false; $('#fx8-admin-save').disabled = false; });
  }
  function init() {
    FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Admin/login.html?next=' + encodeURIComponent(location.pathname)); throw new Error('Administrator sign-in is required.'); }
      return FX.admin('verify_access');
    }).then(function (access) {
      if (!access || !access.ok || !access.staff_session_valid || ['admin', 'owner'].indexOf(access.role) === -1) throw new Error('Only an active administrator or owner can manage paid membership settings.');
      $('#fx8-admin-refresh').addEventListener('click', function () { refresh().catch(function (e) { message(e.message, true); }); });
      $('#fx8-admin-form').addEventListener('submit', save);
      return refresh();
    }).catch(function (e) { message(e.message || 'Membership controls could not load.', true); });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
