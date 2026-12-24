/* Frnxup Monetization Phase 6 — legacy-browser compatible controller. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var page = null, pageId = '', setup = null, dashboard = null, busy = false, banks = [];
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function message(text, error) { var el = $('#fx6-message'); if (!el) return; el.textContent = text || ''; el.hidden = !text; el.classList.toggle('is-error', !!error); }
  function usd(cents) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(cents || 0) / 100); }
  function money(amount, currency, digits) { try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Number(amount || 0)); } catch (e) { return currency + ' ' + Number(amount || 0).toFixed(digits || 2); } }
  function rpc(name, args) { return FX.client.rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function invoke(name, options) { return FX.client.functions.invoke(name, options || {}).then(function (r) { if (r.error) throw r.error; if (r.data && r.data.error) throw new Error(r.data.error); return r.data || {}; }); }
  function selectedCurrency() { return $('#fx6-currency').value || 'USD'; }
  function renderCurrencies() {
    var select = $('#fx6-currency'), rows = setup.currencies || [], html = '';
    rows.forEach(function (c) {
      var label = c.currency_code + ' · ' + c.currency_name;
      if (c.currency_code !== 'USD' && !c.has_active_rate) label += ' · FX rate not published';
      html += '<option value="' + esc(c.currency_code) + '">' + esc(label) + '</option>';
    });
    select.innerHTML = html || '<option value="USD">USD · US Dollar</option>';
    select.value = setup.preferred_currency || 'USD';
    $('#fx6-conversion-mode').value = setup.conversion_mode || 'keep_usd';
    $('#fx6-preferred-currency').textContent = setup.preferred_currency || 'USD';
    $('#fx6-conversion-label').textContent = setup.conversion_mode === 'convert_at_payout' ? 'Convert when payout is available' : 'Retain USD earnings';
    renderRateNote();
  }
  function renderRateNote() {
    var code = selectedCurrency(), currency = null, note = $('#fx6-rate-note'), mode = $('#fx6-conversion-mode').value;
    $('#fx6-conversion-mode').disabled = code === 'USD';
    (setup.currencies || []).forEach(function (c) { if (c.currency_code === code) currency = c; });
    if (!currency) { note.textContent = 'Currency information is not available.'; note.className = 'fx6-rate-note is-warning'; return; }
    if (code === 'USD' || mode === 'keep_usd') { note.textContent = 'Your earnings remain in USD. No foreign-exchange conversion is applied.'; note.className = 'fx6-rate-note is-good'; return; }
    if (currency.has_active_rate) {
      note.textContent = 'Current indicative rate: 1 USD = ' + Number(currency.units_per_usd).toLocaleString() + ' ' + code + '. Source: ' + currency.rate_source + '. Valid until ' + new Date(currency.rate_expires_at).toLocaleString() + '. ' + (currency.payout_route_note || '');
      note.className = 'fx6-rate-note is-good';
    } else {
      note.textContent = 'No current Frnxup payout conversion rate is published for ' + code + '. You may save the preference, but a conversion estimate cannot be produced until Finance publishes an unexpired rate. ' + (currency.payout_route_note || '');
      note.className = 'fx6-rate-note is-warning';
    }
  }
  function renderBank() {
    var method = setup.payout_method, host = $('#fx6-current-bank');
    if (!method || !method.id) {
      host.innerHTML = '<b>No active payout destination</b><p class="fx6-muted">You have not registered an active Nigerian bank beneficiary for this Page.</p>';
      $('#fx6-bank-status').textContent = 'Not added';
      return;
    }
    var status = String(method.verification_status || 'pending');
    host.innerHTML = '<div class="fx6-bank-row"><div><b>' + esc(method.bank_name || 'Bank account') + '</b><p class="fx6-muted">' + esc(method.account_name || 'Beneficiary') + ' · ' + esc(method.masked_account || '••••') + '</p><p class="fx6-muted">' + (method.verification_note ? esc(method.verification_note) : 'Provider beneficiary registration is stored securely.') + '</p></div><span class="fx6-bank-badge">' + esc(status.replace(/_/g, ' ')) + '</span></div>' + (method.active ? '<div class="fx6-bank-actions"><button type="button" class="fx6-remove-bank" data-method-id="' + esc(method.id) + '">Deactivate this destination</button><span class="fx6-muted">You can add a replacement at any time.</span></div>' : '');
    $('#fx6-bank-status').textContent = status === 'verified' ? 'Verified' : status.replace(/_/g, ' ');
  }
  function renderMethods(rows) {
    var host = $('#fx6-checkout-methods');
    if (!rows || !rows.length) { host.innerHTML = '<div class="fx6-muted">No payment channels are currently live. Finance must configure merchant credentials and enable a provider in Admin → Payment Hub.</div>'; return; }
    host.innerHTML = rows.map(function (m) {
      return '<article class="fx6-method"><b>' + esc(m.label) + '</b><small>' + esc(m.description || '') + '</small><span>' + esc((m.currencies || []).join(' / ')) + '</span></article>';
    }).join('');
  }
  function renderAll() {
    $('#fx6-page-name').textContent = page.name || 'Your Frnxup Page';
    $('#fx6-usd-balance').textContent = usd(setup.available_usd_cents);
    $('#fx6-studio-link').href = '/Pages/monetization.html?id=' + encodeURIComponent(page.id);
    $('#fx6-preview-amount').value = (Number(setup.available_usd_cents || 0) / 100).toFixed(2);
    renderCurrencies(); renderBank();
  }
  function loadBanks() {
    var select = $('#fx6-bank-code');
    select.innerHTML = '<option value="">Loading banks…</option>';
    return invoke('frnxup-creator-payout-banks', { method: 'POST', body: {} }).then(function (data) {
      banks = data.banks || [];
      select.innerHTML = '<option value="">Choose your bank</option>' + banks.map(function (b) { return '<option value="' + esc(b.code) + '">' + esc(b.name) + '</option>'; }).join('');
      if (!banks.length) select.innerHTML = '<option value="">No banks returned by payout provider</option>';
    }).catch(function (e) {
      select.innerHTML = '<option value="">Bank list unavailable</option>';
      $('#fx6-bank-help').textContent = e.message || 'Paystack bank lookup is not configured.';
    });
  }
  function loadPage() {
    return FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search)); throw new Error('Sign in to manage creator payment methods.'); }
      var params = new URLSearchParams(location.search);
      pageId = params.get('id') || (FX.activePageId && FX.activePageId()) || '';
      if (!pageId) { location.replace('/Pages/index.html?choose=1'); throw new Error('Select one of your Frnxup Pages first.'); }
      return FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', pageId).eq('owner_user_id', FX.user.id).maybeSingle();
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This Page is not attached to your signed-in account.');
      page = result.data;
      return rpc('frnxup_monetization_creator_dashboard_v4', { p_page_id: page.id });
    }).then(function (data) {
      dashboard = data || {};
      return rpc('frnxup_monetization_creator_payout_setup', { p_page_id: page.id });
    }).then(function (data) {
      setup = data || {};
      renderAll();
      return Promise.all([
        invoke('frnxup-payment-methods', { method: 'GET' }).then(function (m) { renderMethods(m.methods || []); }).catch(function (e) { renderMethods([]); }),
        loadBanks()
      ]);
    });
  }
  function savePreference(event) {
    event.preventDefault(); if (busy) return;
    var button = $('#fx6-save-preference'), code = selectedCurrency(), mode = code === 'USD' ? 'keep_usd' : $('#fx6-conversion-mode').value;
    busy = true; button.disabled = true; message('Saving your payout currency preference…', false);
    rpc('frnxup_monetization_creator_set_payout_preference', { p_page_id: page.id, p_currency_code: code, p_conversion_mode: mode })
      .then(function () { return rpc('frnxup_monetization_creator_payout_setup', { p_page_id: page.id }); })
      .then(function (data) { setup = data; renderAll(); message('Your preference was saved. Your creator earnings ledger remains in USD.', false); })
      .catch(function (e) { message(e.message || 'Your currency preference could not be saved.', true); })
      .then(function () { busy = false; button.disabled = false; });
  }
  function previewConversion(event) {
    event.preventDefault(); if (busy) return;
    var amount = Number($('#fx6-preview-amount').value), cents = Math.round(amount * 100), code = selectedCurrency(), button = $('#fx6-preview-button');
    if (!isFinite(amount) || amount <= 0 || Math.abs(amount * 100 - cents) > 0.001) { message('Enter a valid USD amount with no more than two decimal places.', true); return; }
    busy = true; button.disabled = true; $('#fx6-preview-result').textContent = 'Calculating using the current Frnxup FX snapshot…';
    rpc('frnxup_monetization_creator_preview_conversion', { p_page_id: page.id, p_amount_usd_cents: cents, p_currency_code: code })
      .then(function (q) {
        var target = money(Number(q.target_amount), q.target_currency_code, (q.target_currency_code === 'XOF' || q.target_currency_code === 'XAF') ? 0 : 2);
        var rateText = '1 USD = ' + Number(q.units_per_usd).toLocaleString() + ' ' + q.target_currency_code;
        var validity = q.rate_expires_at ? ' Rate expires ' + new Date(q.rate_expires_at).toLocaleString() + '.' : '';
        $('#fx6-preview-result').innerHTML = '<div><span class="fx6-muted">Estimated conversion · ' + esc(usd(cents)) + '</span><br><strong>' + esc(target) + '</strong></div><div class="fx6-muted">' + esc(rateText) + '<br>Source: ' + esc(q.rate_source || 'USD ledger') + '.' + esc(validity) + '</div>';
        message('Conversion preview generated. This is not a payout or a locked provider quote.', false);
      })
      .catch(function (e) { $('#fx6-preview-result').textContent = e.message || 'A conversion estimate is not available for this currency.'; message(e.message || 'Conversion preview unavailable.', true); })
      .then(function () { busy = false; button.disabled = false; });
  }
  function deactivateBank(event) {
    var button = event.target;
    if (!button || !button.getAttribute || !button.getAttribute('data-method-id')) return;
    if (busy) return;
    var methodId = button.getAttribute('data-method-id');
    if (!window.confirm('Deactivate this payout destination? No money will be transferred.')) return;
    busy = true; button.disabled = true; message('Deactivating the payout destination…', false);
    rpc('frnxup_monetization_creator_deactivate_payout_method', { p_page_id: page.id, p_method_id: methodId })
      .then(function () { return rpc('frnxup_monetization_creator_payout_setup', { p_page_id: page.id }); })
      .then(function (fresh) { setup = fresh; renderAll(); message('The payout destination has been deactivated. No withdrawal was initiated.', false); })
      .catch(function (e) { message(e.message || 'The payout destination could not be deactivated.', true); })
      .then(function () { busy = false; });
  }
  function saveBank(event) {
    event.preventDefault(); if (busy) return;
    var button = $('#fx6-save-bank'), account = $('#fx6-account-number').value.replace(/\s+/g, ''), code = $('#fx6-bank-code').value;
    if (!/^\d{10}$/.test(account) || !code) { message('Choose a bank and enter its 10-digit account number.', true); return; }
    busy = true; button.disabled = true; message('Sending the beneficiary details to the secure payout provider for verification…', false);
    invoke('frnxup-creator-payout-recipient', { body: { page_id: page.id, account_number: account, bank_code: code } })
      .then(function (data) {
        $('#fx6-account-number').value = '';
        return rpc('frnxup_monetization_creator_payout_setup', { p_page_id: page.id }).then(function (fresh) { setup = fresh; renderAll(); message(data.message || 'Bank destination submitted for Frnxup review.', false); });
      })
      .catch(function (e) { message(e.message || 'The bank destination could not be registered.', true); })
      .then(function () { busy = false; button.disabled = false; });
  }
  function init() {
    $('#fx6-preference-form').addEventListener('submit', savePreference);
    $('#fx6-preview-form').addEventListener('submit', previewConversion);
    $('#fx6-bank-form').addEventListener('submit', saveBank);
    $('#fx6-current-bank').addEventListener('click', deactivateBank);
    $('#fx6-currency').addEventListener('change', function () {
      if (selectedCurrency() === 'USD') $('#fx6-conversion-mode').value = 'keep_usd';
      else if ($('#fx6-conversion-mode').value === 'keep_usd') $('#fx6-conversion-mode').value = 'convert_at_payout';
      renderRateNote();
    });
    $('#fx6-conversion-mode').addEventListener('change', renderRateNote);
    loadPage().catch(function (e) { message(e.message || 'Payment settings could not be loaded. Check Page access and the Phase 6 migration.', true); $('#fx6-page-name').textContent = 'Unable to load banking settings'; });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
