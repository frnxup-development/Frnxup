/* Frnxup Monetization Phase 8 — Creator Membership Studio. ES5-compatible. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var page = null, pageId = '', dashboard = null, busy = false;
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function rpc(name, args) { return FX.client.rpc(name, args || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); }
  function message(text, error) { var el = $('#fx8-message'); el.textContent = text || ''; el.className = 'fx8-message' + (error ? ' is-error' : ''); }
  function usd(cents) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(cents || 0) / 100); }
  function naira(minor) { return '₦' + (Number(minor || 0) / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function date(value) { if (!value) return '—'; var d = new Date(value); return isNaN(d.getTime()) ? '—' : d.toLocaleDateString(); }
  function shareUrl() { return location.origin + '/Pages/membership.html?page_id=' + encodeURIComponent(page.id); }
  function renderPlans() {
    var plans = dashboard && dashboard.plans || [], host = $('#fx8-plans');
    if (!plans.length) { host.innerHTML = '<div class="fx8-empty">No membership levels yet. Create a level above and save it as a draft.</div>'; return; }
    host.innerHTML = plans.map(function (p) {
      var benefits = (p.benefits || []).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
      var actions = '<button type="button" data-plan-action="edit" data-plan-id="' + esc(p.id) + '">Edit</button>';
      if (p.status === 'draft' || p.status === 'paused') actions += '<button type="button" data-plan-action="active" data-plan-id="' + esc(p.id) + '">Publish</button>';
      if (p.status === 'active') actions += '<button type="button" data-plan-action="paused" data-plan-id="' + esc(p.id) + '">Pause</button>';
      if (p.status !== 'archived') actions += '<button class="is-danger" type="button" data-plan-action="archived" data-plan-id="' + esc(p.id) + '">Archive</button>';
      return '<article class="fx8-plan"><div class="fx8-plan-main"><h3>' + esc(p.title) + '</h3><p>' + esc(p.description || 'No description added.') + '</p><p><b>' + esc(naira(p.price_minor)) + '</b> / ' + esc(p.billing_interval) + '</p>' + (benefits ? '<ul class="fx8-benefits">' + benefits + '</ul>' : '') + '<span class="fx8-status ' + esc(p.status) + '">' + esc(p.status) + '</span></div><div class="fx8-actions">' + actions + '</div></article>';
    }).join('');
  }
  function renderSubscribers() {
    var rows = dashboard && dashboard.subscribers || [], host = $('#fx8-subscribers');
    if (!rows.length) { host.innerHTML = '<div class="fx8-empty">Your subscriber list will appear here after the first verified membership payment.</div>'; return; }
    host.innerHTML = rows.map(function (s) {
      var status = String(s.status || 'pending').replace(/_/g, ' ');
      return '<article class="fx8-subscriber"><div class="fx8-subscriber-main"><h3>' + esc(s.member_name || s.member_username || 'Frnxup member') + '</h3><p>' + esc(s.plan_title || 'Membership') + ' · ' + esc(status) + '</p><p>Paid access: ' + esc(date(s.current_period_start)) + ' to ' + esc(date(s.current_period_end)) + '</p>' + (s.cancel_at_period_end ? '<p>Cancellation is scheduled at the end of the current paid period.</p>' : '') + '</div><span class="fx8-status ' + esc(s.status) + '">' + esc(status) + '</span></article>';
    }).join('');
  }
  function render() {
    $('#fx8-sales-state').textContent = dashboard.sales_enabled ? 'Enabled' : 'Disabled';
    $('#fx8-creator-state').textContent = String(dashboard.creator_status || 'not approved').replace(/_/g, ' ') + ' · ' + String(dashboard.risk_status || 'unknown').replace(/_/g, ' ');
    $('#fx8-active-subs').textContent = String(dashboard.active_subscribers || 0);
    $('#fx8-usd-earned').textContent = usd(dashboard.creator_membership_earned_usd_cents || 0);
    $('#fx8-gross-collected').textContent = (Number(dashboard.gross_collected_ngn_kobo || 0) / 100).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    $('#fx8-share-link').value = shareUrl();
    $('#fx8-back').href = '/Pages/monetization.html?id=' + encodeURIComponent(page.id);
    renderPlans(); renderSubscribers();
    if (!dashboard.sales_enabled) message('Your membership studio is ready for draft setup. Frnxup has not enabled paid membership sales yet. You cannot publish or charge members until Finance enables the programme.', false);
    else if (dashboard.creator_status !== 'approved' || dashboard.risk_status !== 'clear') message('You can prepare draft membership levels, but publishing is restricted until your creator account is approved and in clear standing.', false);
    else message('Membership studio loaded. Create your levels below. A current NGN/USD settlement rate is also required before publishing.', false);
  }
  function loadDashboard() { return rpc('frnxup_memberships_creator_dashboard', { p_page_id: page.id }).then(function (data) { dashboard = data || {}; render(); }); }
  function resetForm() { $('#fx8-plan-form').reset(); $('#fx8-plan-id').value = ''; $('#fx8-save-plan').textContent = 'Save as draft'; }
  function onSave(event) {
    event.preventDefault(); if (busy) return;
    var title = $('#fx8-title').value.trim(), description = $('#fx8-description').value.trim();
    var price = Number($('#fx8-price').value), minor = Math.round(price * 100), interval = $('#fx8-interval').value;
    var benefits = $('#fx8-benefits').value.split(/\r?\n/).map(function (v) { return v.trim(); }).filter(Boolean);
    if (title.length < 3 || title.length > 60) { message('Give this membership level a name between 3 and 60 characters.', true); return; }
    if (!isFinite(price) || price < 1 || Math.abs(price * 100 - minor) > 0.001) { message('Enter a valid NGN price with no more than two decimal places.', true); return; }
    if (benefits.length > 8) { message('Add no more than eight member benefits.', true); return; }
    if (benefits.some(function (benefit) { return benefit.length > 120; })) { message('Each member benefit must be 120 characters or fewer.', true); return; }
    busy = true; $('#fx8-save-plan').disabled = true; message('Saving your membership level as a draft…', false);
    rpc('frnxup_memberships_save_plan', { p_page_id: page.id, p_plan_id: $('#fx8-plan-id').value || null, p_title: title, p_description: description, p_price_minor: minor, p_billing_interval: interval, p_benefits: benefits })
      .then(function () { resetForm(); return loadDashboard(); })
      .then(function () { message('Membership level saved. It remains a draft until you publish it after meeting Frnxup requirements.', false); })
      .catch(function (e) { message(e.message || 'The membership level could not be saved.', true); })
      .then(function () { busy = false; $('#fx8-save-plan').disabled = false; });
  }
  function onPlanAction(event) {
    var button = event.target;
    while (button && button !== event.currentTarget && !(button.getAttribute && button.getAttribute('data-plan-action'))) button = button.parentNode;
    if (!button || button === event.currentTarget || busy) return;
    var action = button.getAttribute('data-plan-action'), id = button.getAttribute('data-plan-id'), plans = dashboard.plans || [], item = null;
    plans.forEach(function (p) { if (String(p.id) === String(id)) item = p; });
    if (!item) return;
    if (action === 'edit') {
      $('#fx8-plan-id').value = item.id; $('#fx8-title').value = item.title || ''; $('#fx8-description').value = item.description || '';
      $('#fx8-price').value = (Number(item.price_minor || 0) / 100).toFixed(2); $('#fx8-interval').value = item.billing_interval || 'monthly';
      $('#fx8-benefits').value = (item.benefits || []).join('\n'); $('#fx8-save-plan').textContent = 'Save changes';
      $('#fx8-title').focus(); message('Editing "' + item.title + '". Saving changes will not automatically publish it.', false); return;
    }
    if (action === 'archived' && !window.confirm('Archive this membership level? Existing paid subscriptions will keep their current access until their period ends.')) return;
    if (action === 'paused' && !window.confirm('Pause new purchases for this membership level? Existing paid members will retain access until their paid period ends.')) return;
    busy = true; button.disabled = true; message(action === 'active' ? 'Checking approval, Page visibility, risk standing and FX readiness…' : 'Updating membership level…', false);
    rpc('frnxup_memberships_set_plan_status', { p_page_id: page.id, p_plan_id: id, p_status: action })
      .then(function () { return loadDashboard(); })
      .then(function () { message(action === 'active' ? 'Membership level published.' : 'Membership level ' + action + '.', false); })
      .catch(function (e) { message(e.message || 'The membership level status could not be changed.', true); })
      .then(function () { busy = false; button.disabled = false; });
  }
  function copyLink() {
    var input = $('#fx8-share-link'); input.focus(); input.select();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(input.value).then(function () { message('Membership link copied.', false); }).catch(function () { try { document.execCommand('copy'); message('Membership link copied.', false); } catch (e) { message('Select and copy the membership link manually.', true); } });
    else { try { var ok = document.execCommand('copy'); message(ok ? 'Membership link copied.' : 'Select and copy the membership link manually.', !ok); } catch (e) { message('Select and copy the membership link manually.', true); } }
  }
  function init() {
    FX.loadUser().then(function () {
      if (!FX.user) { location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search)); throw new Error('Sign in to manage paid memberships.'); }
      var params = new URLSearchParams(location.search); pageId = params.get('id') || (FX.activePageId && FX.activePageId()) || '';
      if (!pageId) { location.replace('/Pages/index.html?choose=1'); throw new Error('Choose one of your Frnxup Pages first.'); }
      return FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', pageId).eq('owner_user_id', FX.user.id).maybeSingle();
    }).then(function (result) {
      if (result.error) throw result.error; if (!result.data) throw new Error('This Page is not attached to your signed-in account.');
      page = result.data; $('#fx8-back').href = '/Pages/monetization.html?id=' + encodeURIComponent(page.id); return loadDashboard();
    }).catch(function (e) { message(e.message || 'The membership studio could not load. Apply the Phase 8 database migration and try again.', true); });
  }
  $('#fx8-plan-form').addEventListener('submit', onSave);
  $('#fx8-reset-plan').addEventListener('click', resetForm);
  $('#fx8-plans').addEventListener('click', onPlanAction);
  $('#fx8-copy-link').addEventListener('click', copyLink);
  document.addEventListener('DOMContentLoaded', init);
})();
