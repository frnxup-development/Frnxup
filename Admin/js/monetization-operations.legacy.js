(function () {
  'use strict';
  var body = document.body;
  var section = body.getAttribute('data-p13-section') || 'overview';
  var $ = function (selector) { return document.querySelector(selector); };
  var state = { rows: [], cards: [], alerts: [], loading: false };
  var titles = {
    overview: 'Operations overview', finance: 'Financial overview', payments: 'Payment monitoring', wallets: 'Wallet monitoring',
    creators: 'Creator monitoring', ads: 'Advertising operations', memberships: 'Membership operations', products: 'Digital product operations',
    gifts: 'Live gift operations', partnerships: 'Brand partnership operations', fraud: 'Fraud and risk monitoring', audit: 'Audit centre', reports: 'Monetization reports'
  };
  function esc(value) { return FX.esc(value == null ? '' : String(value)); }
  function toast(message) {
    var host = $('#p13-status');
    if (!host) return;
    host.textContent = message;
    host.className = 'p13-status is-message';
  }
  function rpc(name, args) {
    return FX.client.rpc(name, args || {}).then(function (result) {
      if (result.error) throw result.error;
      return result.data;
    });
  }
  function moneyUSD(cents) {
    var value = Number(cents || 0) / 100;
    if (!isFinite(value)) value = 0;
    try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value); }
    catch (_) { return 'USD ' + value.toFixed(2); }
  }
  function prettyKey(key) { return String(key || '').replace(/_/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function formatCard(card) {
    if (card.format === 'usd_cents') return moneyUSD(card.value);
    if (card.format === 'count' || card.format === 'credits') return Number(card.value || 0).toLocaleString();
    return card.value == null ? '—' : esc(card.value);
  }
  function renderCards(cards) {
    var host = $('#p13-cards');
    state.cards = cards || [];
    if (!host) return;
    if (!state.cards.length) { host.innerHTML = '<div class="empty-admin">No summary data was returned.</div>'; return; }
    host.innerHTML = state.cards.map(function (card) {
      return '<article><small>' + esc(card.label) + '</small><b>' + formatCard(card) + '</b><span>' + esc(card.note || '') + '</span></article>';
    }).join('');
  }
  function cell(value) {
    if (value == null || value === '') return '<span class="p13-empty-cell">—</span>';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') value = JSON.stringify(value);
    var text = String(value);
    if (/^\d{4}-\d\d-\d\dT/.test(text)) {
      var dt = new Date(text);
      if (!isNaN(dt.getTime())) text = dt.toLocaleString();
    }
    return esc(text);
  }
  function getVisibleRows() {
    var term = String($('#p13-search').value || '').toLowerCase().trim();
    if (!term) return state.rows;
    return state.rows.filter(function (row) {
      return Object.keys(row).some(function (key) {
        var value = row[key];
        if (value && typeof value === 'object') value = JSON.stringify(value);
        return String(value == null ? '' : value).toLowerCase().indexOf(term) >= 0;
      });
    });
  }
  function renderTable() {
    var host = $('#p13-table');
    var rows = getVisibleRows();
    var count = $('#p13-row-count');
    if (count) count.textContent = rows.length.toLocaleString() + (rows.length === 1 ? ' record' : ' records');
    if (!host) return;
    if (!rows.length) { host.innerHTML = '<div class="empty-admin">No records match this reporting window and search.</div>'; return; }
    var keys = Object.keys(rows[0]);
    var html = '<table class="admin-table p13-table"><thead><tr>' + keys.map(function (key) { return '<th>' + esc(prettyKey(key)) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (row) {
      html += '<tr>' + keys.map(function (key) { return '<td>' + cell(row[key]) + '</td>'; }).join('') + '</tr>';
    });
    html += '</tbody></table>';
    host.innerHTML = html;
  }
  function renderAlerts(alerts) {
    state.alerts = alerts || [];
    var host = $('#p13-alerts');
    if (!host) return;
    host.innerHTML = state.alerts.length ? state.alerts.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('') : '<li>No additional guidance for this section.</li>';
  }
  function dateParam(selector, endOfDay) {
    var value = $(selector).value;
    if (!value) return null;
    var parts = value.split('-');
    if (parts.length !== 3) return null;
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0, endOfDay ? 999 : 0);
    return isNaN(date.getTime()) ? null : date.toISOString();
  }
  function refresh() {
    if (state.loading) return Promise.resolve();
    state.loading = true;
    var refreshButton = $('#p13-refresh');
    var applyButton = $('#p13-apply');
    if (refreshButton) refreshButton.disabled = true;
    if (applyButton) applyButton.disabled = true;
    toast('Refreshing ' + (titles[section] || 'operations data') + '…');
    return rpc('frnxup_phase13_admin_operations_snapshot', {
      p_section: section,
      p_from: dateParam('#p13-from', false),
      p_to: dateParam('#p13-to', true),
      p_limit: 250
    }).then(function (data) {
      if (!data || data.ok !== true) throw new Error('The operations snapshot did not return a valid response.');
      state.rows = Array.isArray(data.rows) ? data.rows : [];
      renderCards(data.cards || []);
      renderTable();
      renderAlerts(data.alerts || []);
      var generated = $('#p13-generated');
      if (generated) generated.textContent = data.generated_at ? 'Updated ' + new Date(data.generated_at).toLocaleString() : 'Updated just now';
      toast('Operations data refreshed successfully.');
      $('#p13-status').className = 'p13-status is-success';
    }).catch(function (error) {
      toast((error && error.message) ? error.message : 'The operations snapshot could not be loaded.');
      $('#p13-status').className = 'p13-status is-error';
      $('#p13-cards').innerHTML = '<div class="empty-admin">Data unavailable. Confirm that the Phase 13 SQL migration is installed and that this account has administrator access.</div>';
      $('#p13-table').innerHTML = '<div class="empty-admin">No records available.</div>';
      throw error;
    }).then(function (value) {
      state.loading = false;
      if (refreshButton) refreshButton.disabled = false;
      if (applyButton) applyButton.disabled = false;
      return value;
    }, function (error) {
      state.loading = false;
      if (refreshButton) refreshButton.disabled = false;
      if (applyButton) applyButton.disabled = false;
      throw error;
    });
  }
  function csvValue(value) {
    if (value == null) return '';
    if (typeof value === 'object') value = JSON.stringify(value);
    var text = String(value);
    if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function exportCSV() {
    var rows = getVisibleRows();
    if (!rows.length) { toast('There are no rows to export.'); return; }
    var keys = Object.keys(rows[0]);
    var lines = [keys.map(csvValue).join(',')];
    rows.forEach(function (row) { lines.push(keys.map(function (key) { return csvValue(row[key]); }).join(',')); });
    var csv = '\ufeff' + lines.join('\r\n');
    var exportButton = $('#p13-export');
    if (exportButton) exportButton.disabled = true;
    rpc('frnxup_phase13_admin_record_event', {
      p_action: 'report_exported',
      p_section: section,
      p_metadata: { row_count: rows.length, column_count: keys.length, filter_from: $('#p13-from').value || null, filter_to: $('#p13-to').value || null }
    }).then(function () {
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = window.URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'frnxup-phase13-' + section + '-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(function () { window.URL.revokeObjectURL(url); }, 1500);
      toast('CSV export prepared and recorded in the Phase 13 audit log.');
    }).then(function (value) {
      if (exportButton) exportButton.disabled = false;
      return value;
    }, function (error) {
      if (exportButton) exportButton.disabled = false;
      toast(error && error.message ? error.message : 'CSV export could not be logged; no file was downloaded.');
    });
  }
  function init() {
    var nav = document.querySelector('[data-p13-nav="' + section + '"]');
    if (nav) nav.className = 'active';
    FX.loadUser().then(function () {
      if (!FX.user) {
        window.location.replace('/Admin/login.html?next=' + encodeURIComponent(window.location.pathname + window.location.search));
        return;
      }
      return refresh().catch(function () {});
    }).catch(function (error) {
      toast(error && error.message ? error.message : 'Administrator session could not be loaded.');
      $('#p13-status').className = 'p13-status is-error';
    });
    $('#p13-refresh').addEventListener('click', function () { refresh().catch(function () {}); });
    $('#p13-apply').addEventListener('click', function () { refresh().catch(function () {}); });
    $('#p13-search').addEventListener('input', renderTable);
    $('#p13-export').addEventListener('click', exportCSV);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
