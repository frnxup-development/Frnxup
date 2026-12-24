/* Frnxup Creator Monetization — Phase 5 transaction statements. ES5-compatible. */
(function () {
  'use strict';
  var $ = function (selector) { return document.querySelector(selector); };
  var PAGE_SIZE = 25;
  var page = null;
  var currentRows = [];
  var currentTotal = 0;
  var currentOffset = 0;
  var currentSnapshotAt = null;
  var busy = false;
  var money = function (cents) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(cents || 0) / 100);
  };
  var number = function (value) { return Number(value || 0).toLocaleString('en-US'); };
  var esc = function (value) { return FX.esc(value == null ? '' : String(value)); };
  function message(text, isError) {
    var host = $('#fx-transaction-message');
    if (!host) return;
    host.textContent = text || '';
    host.hidden = !text;
    host.classList.toggle('is-error', !!isError);
  }
  function filters() {
    return {
      p_page_id: page.id,
      p_from: $('#fx-transaction-from').value || null,
      p_to: $('#fx-transaction-to').value || null,
      p_entry_type: $('#fx-transaction-type').value || 'all',
      p_search: ($('#fx-transaction-search').value || '').replace(/^\s+|\s+$/g, '') || null
    };
  }
  function validDates(args) {
    if (args.p_from && args.p_to && args.p_to < args.p_from) {
      message('The end date cannot be earlier than the start date.', true);
      $('#fx-transaction-to').focus();
      return false;
    }
    return true;
  }
  function callTransactions(args, limit, offset, snapshotAt) {
    args.p_limit = limit;
    args.p_offset = offset;
    args.p_snapshot_at = snapshotAt || null;
    return FX.client.rpc('frnxup_monetization_creator_transactions', args).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data || result.data.ok !== true) throw new Error('The transaction statement could not be loaded.');
      return result.data;
    });
  }
  function updateSummary(summary) {
    summary = summary || {};
    $('#fx-transaction-credits').textContent = money(summary.credits_usd_cents || 0);
    $('#fx-transaction-adjustments').textContent = money(summary.adjustments_usd_cents || 0);
    $('#fx-transaction-reversals').textContent = money(summary.reversals_usd_cents || 0);
    $('#fx-transaction-net').textContent = money(summary.net_usd_cents || 0);
  }
  function typeLabel(type) {
    return ({ earning: 'Earning', adjustment: 'Adjustment', reversal: 'Reversal', payout: 'Payout' })[type] || String(type || 'Activity').replace(/_/g, ' ');
  }
  function formatDate(value, includeTime) {
    if (!value) return '—';
    var date = new Date(value);
    if (isNaN(date.getTime())) return '—';
    var options = includeTime ? { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' } : { year: 'numeric', month: 'short', day: '2-digit' };
    return date.toLocaleString(undefined, options);
  }
  function renderRows(rows) {
    var host = $('#fx-transaction-rows');
    if (!rows || !rows.length) {
      host.innerHTML = '<tr><td colspan="7" class="fx-transaction-empty">No USD creator ledger transactions match these filters.</td></tr>';
      return;
    }
    host.innerHTML = rows.map(function (row, index) {
      var amount = Number(row.amount_usd_cents || 0);
      var sign = amount > 0 ? '+' : '';
      return '<tr>' +
        '<td data-label="Date">' + esc(formatDate(row.created_at, false)) + '</td>' +
        '<td data-label="Reference"><span class="fx-transaction-reference">' + esc(row.reference || '—') + '</span></td>' +
        '<td data-label="Description" class="fx-transaction-description">' + esc(row.description || 'Creator ledger activity') + '</td>' +
        '<td data-label="Type"><span class="fx-transaction-type fx-transaction-type-' + esc(row.entry_type) + '">' + esc(typeLabel(row.entry_type)) + '</span></td>' +
        '<td data-label="Amount" class="is-numeric fx-transaction-amount ' + (amount < 0 ? 'is-negative' : 'is-positive') + '">' + esc(sign + money(amount)) + '</td>' +
        '<td data-label="Status"><span class="fx-transaction-recorded">' + esc(row.entry_type === 'payout' ? String(row.status || 'under review').replace(/_/g, ' ') : 'Recorded') + '</span></td>' +
        '<td data-label="Details"><button type="button" class="fx-transaction-view" data-transaction-index="' + index + '">Details</button></td>' +
        '</tr>';
    }).join('');
  }
  function renderPagination() {
    var start = currentTotal ? currentOffset + 1 : 0;
    var end = Math.min(currentOffset + PAGE_SIZE, currentTotal);
    var pageNo = Math.floor(currentOffset / PAGE_SIZE) + 1;
    var pageCount = Math.max(1, Math.ceil(currentTotal / PAGE_SIZE));
    $('#fx-transaction-count').textContent = number(currentTotal) + (currentTotal === 1 ? ' recorded ledger transaction' : ' recorded ledger transactions') + ' · USD';
    $('#fx-transaction-range').textContent = 'Showing ' + number(start) + '–' + number(end) + ' of ' + number(currentTotal);
    $('#fx-transaction-page-label').textContent = 'Page ' + number(pageNo) + ' of ' + number(pageCount);
    $('#fx-transaction-prev').disabled = currentOffset <= 0 || busy;
    $('#fx-transaction-next').disabled = currentOffset + PAGE_SIZE >= currentTotal || busy;
  }
  function loadTransactions(offset) {
    if (busy) return;
    var args = filters();
    if (!validDates(args)) return;
    busy = true;
    currentOffset = Math.max(0, offset || 0);
    if (currentOffset === 0) currentSnapshotAt = null;
    message('Loading your USD transaction statement…', false);
    renderPagination();
    callTransactions(args, PAGE_SIZE, currentOffset, currentSnapshotAt).then(function (data) {
      currentSnapshotAt = data.snapshot_at || currentSnapshotAt;
      currentRows = data.rows || [];
      currentTotal = Number(data.total_count || 0);
      updateSummary(data.summary || {});
      renderRows(currentRows);
      renderPagination();
      message('', false);
    }).catch(function (error) {
      currentRows = [];
      currentTotal = 0;
      renderRows([]);
      renderPagination();
      message(error && error.message ? error.message : 'Transactions could not be loaded. Check your Page access and Phase 5 migration.', true);
    }).then(function () {
      busy = false;
      renderPagination();
    });
  }
  function showDetails(row) {
    if (!row) return;
    $('#fx-detail-reference').textContent = row.reference || '—';
    $('#fx-detail-date').textContent = formatDate(row.created_at, true);
    $('#fx-detail-type').textContent = typeLabel(row.entry_type);
    $('#fx-detail-amount').textContent = money(row.amount_usd_cents);
    $('#fx-detail-status').textContent = row.entry_type === 'payout' ? String(row.status || 'under review').replace(/_/g, ' ') : 'Recorded in creator USD ledger';
    $('#fx-detail-impressions').textContent = number(row.qualified_ad_impressions || 0);
    $('#fx-detail-description').textContent = (row.description || 'Creator ledger activity') + (row.entry_type === 'payout' ? ' · Provider: ' + (row.provider || '—') + ' · Destination: ' + (row.destination_currency_code || '—') + ' · Recipient amount: ' + (row.destination_amount_minor == null ? '—' : (Number(row.destination_amount_minor) / Math.pow(10, Number(row.destination_minor_digits || 0))).toLocaleString() + ' ' + row.destination_currency_code) : '');
    $('#fx-detail-id').textContent = row.id || '—';
    $('#fx-transaction-detail-title').textContent = typeLabel(row.entry_type) + ' · ' + (row.reference || 'Transaction');
    $('#fx-transaction-detail').hidden = false;
    $('#fx-transaction-detail').scrollIntoView();
  }
  function csvCell(value) {
    var text = value == null ? '' : String(value);
    if (/^[=+@\-]/.test(text)) text = "'" + text;
    return '"' + text.replace(/"/g, '""') + '"';
  }
  function downloadCsv(rows, args, summary) {
    var lines = [
      [csvCell('FRNXUP CREATOR STATEMENT')].join(','),
      [csvCell('Page'), csvCell(page && page.name ? page.name : 'Creator Page')].join(','),
      [csvCell('Currency'), csvCell('USD')].join(','),
      [csvCell('From'), csvCell(args.p_from || 'All time')].join(','),
      [csvCell('To'), csvCell(args.p_to || 'Current')].join(','),
      [csvCell('Entry type'), csvCell(args.p_entry_type || 'all')].join(','),
      [csvCell('Search'), csvCell(args.p_search || 'None')].join(','),
      '',
      ['Date (browser local time)', 'Reference', 'Type', 'Description', 'Amount (USD)', 'Status', 'Qualified ad impressions', 'Ledger record ID'].join(',')
    ];
    rows.forEach(function (row) {
      lines.push([
        csvCell(formatDate(row.created_at, true)),
        csvCell(row.reference),
        csvCell(typeLabel(row.entry_type)),
        csvCell(row.description),
        Number(row.amount_usd_cents || 0) / 100,
        csvCell(row.entry_type === 'payout' ? String(row.status || 'under_review').replace(/_/g, ' ') : 'Recorded'),
        Number(row.qualified_ad_impressions || 0),
        csvCell(row.id)
      ].join(','));
    });
    summary = summary || {};
    lines.push('');
    lines.push(['Statement summary'].map(csvCell).join(','));
    lines.push([csvCell('USD credits'), '', '', '', Number(summary.credits_usd_cents || 0) / 100].join(','));
    lines.push([csvCell('Adjustments'), '', '', '', Number(summary.adjustments_usd_cents || 0) / 100].join(','));
    lines.push([csvCell('Reversals'), '', '', '', Number(summary.reversals_usd_cents || 0) / 100].join(','));
    lines.push([csvCell('Net activity'), '', '', '', Number(summary.net_usd_cents || 0) / 100].join(','));
    lines.push(['Generated', '', '', '', csvCell(formatDate(new Date().toISOString(), true))].join(','));
    var blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var filename = 'frnxup-creator-statement-' + (args.p_from || 'all-time') + '-to-' + (args.p_to || 'present') + '.csv';
    if (window.navigator && window.navigator.msSaveOrOpenBlob) {
      window.navigator.msSaveOrOpenBlob(blob, filename);
      return;
    }
    var url = window.URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    if ('download' in link) link.click();
    else window.open(url, '_blank');
    window.setTimeout(function () { window.URL.revokeObjectURL(url); if (link.parentNode) link.parentNode.removeChild(link); }, 1500);
  }
  function exportAll() {
    if (busy) return;
    var args = filters();
    if (!validDates(args)) return;
    busy = true;
    $('#fx-transaction-export').disabled = true;
    message('Preparing your complete filtered statement…', false);
    var allRows = [];
    var exportSnapshotAt = null;
    var exportSummary = null;
    function fetchChunk(offset) {
      return callTransactions(args, 1000, offset, exportSnapshotAt).then(function (data) {
        exportSnapshotAt = data.snapshot_at || exportSnapshotAt;
        if (!exportSummary) exportSummary = data.summary || {};
        var rows = data.rows || [];
        var total = Number(data.total_count || 0);
        allRows = allRows.concat(rows);
        if (offset + rows.length < total) {
          if (!rows.length) throw new Error('The statement changed while it was being exported. Please retry.');
          return fetchChunk(offset + rows.length);
        }
        return allRows;
      });
    }
    fetchChunk(0).then(function (rows) {
      downloadCsv(rows, args, exportSummary);
      message('Statement downloaded: ' + number(rows.length) + ' ledger entries.', false);
    }).catch(function (error) {
      message(error && error.message ? error.message : 'The statement export could not be created.', true);
    }).then(function () {
      busy = false;
      $('#fx-transaction-export').disabled = false;
      renderPagination();
    });
  }
  function loadOwnedPage() {
    return FX.loadUser().then(function () {
      if (!FX.user) {
        window.location.replace('/Auth/index.html?next=' + encodeURIComponent(window.location.pathname + window.location.search));
        throw new Error('Sign in to access creator transactions.');
      }
      var params = new URLSearchParams(window.location.search);
      var pageId = params.get('id') || (FX.activePageId && FX.activePageId()) || '';
      if (!pageId) {
        window.location.replace('/Pages/index.html?choose=1');
        throw new Error('Select one of your Frnxup Pages first.');
      }
      return FX.client.from('frnxup_pages').select('id,name,slug,owner_user_id,status').eq('id', pageId).eq('owner_user_id', FX.user.id).maybeSingle();
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('This Page is not attached to your signed-in account.');
      page = result.data;
      var back = $('#fx-transaction-back');
      if (back) back.href = '/Pages/monetization.html?id=' + encodeURIComponent(page.id);
      return page;
    });
  }
  function bindEvents() {
    $('#fx-transaction-filters').addEventListener('submit', function (event) { event.preventDefault(); loadTransactions(0); });
    $('#fx-transaction-reset').addEventListener('click', function () {
      $('#fx-transaction-filters').reset();
      $('#fx-transaction-detail').hidden = true;
      loadTransactions(0);
    });
    $('#fx-transaction-prev').addEventListener('click', function () { if (currentOffset > 0) loadTransactions(currentOffset - PAGE_SIZE); });
    $('#fx-transaction-next').addEventListener('click', function () { if (currentOffset + PAGE_SIZE < currentTotal) loadTransactions(currentOffset + PAGE_SIZE); });
    $('#fx-transaction-rows').addEventListener('click', function (event) {
      var button = event.target;
      while (button && button !== event.currentTarget && !(button.getAttribute && button.getAttribute('data-transaction-index') !== null)) button = button.parentNode;
      if (!button || button === event.currentTarget) return;
      showDetails(currentRows[Number(button.getAttribute('data-transaction-index'))]);
    });
    $('#fx-transaction-detail-close').addEventListener('click', function () { $('#fx-transaction-detail').hidden = true; });
    $('#fx-transaction-export').addEventListener('click', exportAll);
    $('#fx-transaction-print').addEventListener('click', function () { window.print(); });
  }
  function init() {
    loadOwnedPage().then(function () {
      bindEvents();
      loadTransactions(0);
    }).catch(function (error) {
      message(error && error.message ? error.message : 'Creator transactions could not be loaded.', true);
    });
  }
  document.addEventListener('DOMContentLoaded', init, { once: true });
}());
