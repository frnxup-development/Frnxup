/* Frnxup public creator membership page. ES5-compatible. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var pageId = '', selectedPlan = null, methods = [], plans = [], salesAvailable = false;
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function rpc(name, args) { return FX.client.rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function invoke(name, options) {
    return FX.client.functions.invoke(name, options || {}).then(function (r) {
      if (r.error) {
        var edgeError = r.error;
        var response = edgeError.context;
        if (response && typeof response.clone === 'function') {
          return response.clone().text().then(function (raw) {
            var body = null;
            try { body = raw ? JSON.parse(raw) : null; } catch (_) {}
            var detail = body && (body.error || body.message || body.msg);
            throw new Error(detail || edgeError.message || 'The payment service rejected this request. Check the Supabase Edge Function logs for details.');
          }, function () {
            throw new Error(edgeError.message || 'The payment service rejected this request. Check the Supabase Edge Function logs for details.');
          });
        }
        throw new Error(edgeError.message || 'The payment service rejected this request. Check the Supabase Edge Function logs for details.');
      }
      if (r.data && r.data.error) throw new Error(r.data.error);
      return r.data || {};
    });
  }
  function msg(text, error) { var el = $('#fxm-message'); el.textContent = text || ''; el.className = 'fx8-message' + (error ? ' is-error' : ''); }
  function naira(minor) { return '₦' + (Number(minor || 0) / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function date(value) { if (!value) return '—'; var d = new Date(value); return isNaN(d.getTime()) ? '—' : d.toLocaleDateString(); }
  function renderPlans() {
    var host = $('#fxm-plans');
    if (!plans.length) { host.innerHTML = '<div class="fx8-empty">This Page has no published membership levels at the moment.</div>'; return; }
    host.innerHTML = plans.map(function (p) {
      var benefits = (p.benefits || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
      return '<article class="fx8-plan"><div class="fx8-plan-main"><h3>' + esc(p.title) + '</h3><p>' + esc(p.description || '') + '</p><p><b>' + esc(naira(p.price_minor)) + '</b> / ' + esc(p.billing_interval) + '</p>' + (benefits ? '<ul class="fx8-benefits">' + benefits + '</ul>' : '') + '</div><div class="fx8-actions"><button type="button" data-join-plan="' + esc(p.id) + '"' + (salesAvailable ? '' : ' disabled') + '>Join this level</button></div></article>';
    }).join('');
  }
  function renderMethods() {
    var select = $('#fxm-payment-method');
    if (!methods.length) { select.innerHTML = '<option value="">No payment methods are currently available</option>'; $('#fxm-pay-button').disabled = true; msg('Membership levels are listed, but checkout is not available yet. Frnxup must enable a provider and configure its secure merchant credentials.', false); return; }
    select.innerHTML = '<option value="">Choose a payment method</option>' + methods.filter(function (m) { return (m.currencies || []).indexOf('NGN') !== -1; }).map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.label) + '</option>'; }).join('');
    $('#fxm-pay-button').disabled = false;
  }
  function renderMyMemberships(rows) {
    var host = $('#fxm-my-memberships');
    if (!rows.length) { host.innerHTML = '<div class="fx8-empty">You have not joined a paid membership yet.</div>'; return; }
    host.innerHTML = rows.map(function (s) {
      var status = String(s.status || 'pending').replace(/_/g, ' '), action = s.status === 'active' ? '<button class="is-danger" type="button" data-cancel-sub="' + esc(s.id) + '">Cancel at period end</button>' : '';
      return '<article class="fx8-subscriber"><div class="fx8-subscriber-main"><h3>' + esc(s.page_name || 'Frnxup Page') + '</h3><p>' + esc(s.plan_title || 'Membership') + ' · ' + esc(status) + '</p><p>Paid access: ' + esc(date(s.current_period_start)) + ' to ' + esc(date(s.current_period_end)) + '</p>' + (s.cancel_at_period_end ? '<p>Cancellation is already scheduled. Your access remains until the paid period ends.</p>' : '') + '</div><div class="fx8-actions">' + action + '</div></article>';
    }).join('');
  }
  function loadMemberships() {
    return rpc('frnxup_memberships_member_dashboard').then(function (data) { renderMyMemberships(data.subscriptions || []); }).catch(function (e) { $('#fxm-my-memberships').innerHTML = '<div class="fx8-empty">' + esc(e.message || 'Your membership list could not be loaded.') + '</div>'; });
  }
  function checkPaymentReturn(params) {
    var ref = params.get('ref'); if (!ref || params.get('payment') !== 'return') return Promise.resolve();
    if (!FX.user) { msg('You returned from checkout. Sign in to view the verified payment result.', false); return Promise.resolve(); }
    return rpc('frnxup_memberships_payment_status', { p_reference: ref }).then(function (data) { msg(data.message || 'Payment status checked. Membership access is granted only after webhook verification.', data.payment_status === 'failed'); return loadMemberships(); }).catch(function (e) { msg(e.message || 'The payment status could not yet be checked. Your webhook confirmation may still be processing.', true); });
  }
  function startJoin(id) {
    var plan = null; plans.forEach(function (p) { if (String(p.id) === String(id)) plan = p; });
    if (!plan) return; if (!salesAvailable) { msg('Paid membership checkout is not enabled by Frnxup at this time.', false); return; } selectedPlan = plan;
    $('#fxm-selected-plan').textContent = plan.title + ' · ' + naira(plan.price_minor) + ' / ' + plan.billing_interval;
    $('#fxm-checkout-panel').hidden = false;
    $('#fxm-payment-method').innerHTML = '<option value="">Loading payment methods…</option>';
    if (!FX.user) { location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search); return; }
    invoke('frnxup-payment-methods', { method: 'GET' }).then(function (data) { methods = (data.methods || []).filter(function (m) { return (m.currencies || []).indexOf('NGN') !== -1; }); renderMethods(); if (methods.length) msg('Choose an available payment method to continue. Payment is confirmed by the provider webhook before membership access is activated.', false); })
      .catch(function (e) { methods = []; renderMethods(); msg(e.message || 'Payment methods could not be loaded.', true); });
    $('#fxm-checkout-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function pay() {
    if (!selectedPlan) { msg('Choose a membership level first.', true); return; }
    var value = $('#fxm-payment-method').value;
    if (!value) { msg('Choose an available payment method.', true); return; }
    var chosen = null; methods.forEach(function (m) { if (m.id === value) chosen = m; });
    if (!chosen) { msg('That payment method is no longer available. Refresh the list and try again.', true); return; }
    var button = $('#fxm-pay-button'); button.disabled = true; button.textContent = 'Preparing secure checkout…';
    invoke('frnxup-payment-checkout', { method: 'POST', body: { product_type: 'creator_membership', membership_plan_id: selectedPlan.id, provider: chosen.provider, method: chosen.method } })
      .then(function (data) { if (!data.checkout_url || data.checkout_url.indexOf('https://') !== 0) throw new Error('The payment provider did not return a secure checkout link.'); location.href = data.checkout_url; })
      .catch(function (e) { msg(e.message || 'Checkout could not be started.', true); button.disabled = false; button.textContent = 'Continue to secure payment'; });
  }
  function cancelMembership(event) {
    var button = event.target;
    while (button && button !== event.currentTarget && !(button.getAttribute && button.getAttribute('data-cancel-sub'))) button = button.parentNode;
    if (!button || button === event.currentTarget) return;
    var id = button.getAttribute('data-cancel-sub');
    if (!window.confirm('Schedule cancellation at the end of this paid period? Your membership access will continue until then. No refund is issued by this action.')) return;
    button.disabled = true;
    rpc('frnxup_memberships_cancel', { p_subscription_id: id }).then(function () { msg('Cancellation scheduled. Your access remains active until the paid period ends.', false); return loadMemberships(); }).catch(function (e) { msg(e.message || 'Cancellation could not be scheduled.', true); button.disabled = false; });
  }
  function init() {
    var params = new URLSearchParams(location.search); pageId = params.get('page_id') || '';
    if (!pageId) { msg('A Page reference is missing from this membership link.', true); return; }
    rpc('frnxup_memberships_public_catalog', { p_page_id: pageId }).then(function (data) {
      $('#fxm-page-name').textContent = (data.page_name || 'Creator') + ' · Memberships'; salesAvailable = !!data.sales_available; plans = data.plans || []; renderPlans();
      if (!data.sales_available) msg('This creator membership programme is not open for purchases at this time.', false);
      return FX.loadUser();
    }).then(function () {
      if (FX.user) return Promise.all([loadMemberships(), checkPaymentReturn(params)]);
      return checkPaymentReturn(params);
    }).catch(function (e) { msg(e.message || 'Memberships could not be loaded for this Page.', true); $('#fxm-plans').innerHTML = '<div class="fx8-empty">This membership page is currently unavailable.</div>'; });
  }
  $('#fxm-plans').addEventListener('click', function (event) { var b=event.target; while(b&&b!==event.currentTarget&&!(b.getAttribute&&b.getAttribute('data-join-plan')))b=b.parentNode; if(b&&b!==event.currentTarget)startJoin(b.getAttribute('data-join-plan')); });
  $('#fxm-my-memberships').addEventListener('click', cancelMembership);
  $('#fxm-pay-button').addEventListener('click', pay);
  $('#fxm-cancel-checkout').addEventListener('click', function () { $('#fxm-checkout-panel').hidden = true; selectedPlan = null; });
  document.addEventListener('DOMContentLoaded', init);
})();
