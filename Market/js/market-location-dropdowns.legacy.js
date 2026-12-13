/* Frnxup Market offline location selectors. ES5-compatible; no API key or map provider. */
(function () {
  'use strict';
  if (!document.body || document.body.getAttribute('data-market-page') !== 'sell') return;

  function byId(id) { return document.getElementById(id); }
  var countryEl = byId('market-location-country');
  var stateEl = byId('market-location-state');
  var districtEl = byId('market-location-district');
  var townEl = byId('market-location-town');
  var streetEl = byId('market-location-street');
  var summaryEl = byId('listing-location');
  var statusEl = byId('market-location-status');
  var catalogue = null;
  var selected = { country: null, state: null, district: null, town: null };
  if (!countryEl || !stateEl || !districtEl || !townEl || !summaryEl) return;

  function status(text, kind) {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.setAttribute('data-kind', kind || 'info');
  }
  function clear(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }
  function options(el, rows, placeholder, other) {
    clear(el);
    var first = document.createElement('option');
    first.value = ''; first.textContent = placeholder; el.appendChild(first);
    (rows || []).forEach(function (row) {
      var opt = document.createElement('option');
      opt.value = row.code || row.name;
      opt.textContent = row.name || row.label || row.code;
      opt.setAttribute('data-name', opt.textContent);
      el.appendChild(opt);
    });
    if (other) {
      var manual = document.createElement('option');
      manual.value = 'OTHER'; manual.textContent = 'Not listed — enter manually'; el.appendChild(manual);
    }
    el.disabled = false;
  }
  function itemByCode(rows, code) {
    for (var i = 0; i < (rows || []).length; i++) if (rows[i].code === code) return rows[i];
    return null;
  }
  function setManual(select, inputId) {
    var input = byId(inputId);
    if (!input) return;
    var show = select && select.value === 'OTHER';
    input.hidden = !show;
    input.required = !!show;
    if (!show) input.value = '';
  }
  function manualValue(select, inputId, rows) {
    if (!select || !select.value) return null;
    if (select.value === 'OTHER') {
      var val = byId(inputId);
      var name = val ? String(val.value || '').trim() : '';
      return name ? { code: 'MANUAL', name: name } : null;
    }
    return itemByCode(rows, select.value);
  }
  function hidden(id, value) { if (byId(id)) byId(id).value = value || ''; }
  function currentRows() {
    var c = selected.country;
    var s = selected.state;
    var districts = s && s.districts && s.districts.length ? s.districts : (c && c.districts ? c.districts : []);
    var cities = s && s.cities && s.cities.length ? s.cities : (c && c.cities ? c.cities : []);
    return { states: c ? c.states || [] : [], districts: districts, cities: cities };
  }
  function syncSummary() {
    var c = selected.country;
    var rows = currentRows();
    var s = manualValue(stateEl, 'market-location-state-other', rows.states);
    var d = manualValue(districtEl, 'market-location-district-other', rows.districts);
    var t = manualValue(townEl, 'market-location-town-other', rows.cities);
    selected.state = s; selected.district = d; selected.town = t;
    var street = streetEl ? String(streetEl.value || '').trim() : '';
    var bits = [street, t && t.name, d && d.name, s && s.name, c && c.name].filter(Boolean);
    var label = bits.join(', ');
    summaryEl.value = label.length <= 180 ? label : '';
    hidden('market-location-country-code', c && c.code);
    hidden('market-location-country-name', c && c.name);
    hidden('market-location-state-code', s && s.code);
    hidden('market-location-state-name', s && s.name);
    hidden('market-location-district-code', d && d.code);
    hidden('market-location-district-name', d && d.name);
    hidden('market-location-town-code', t && t.code);
    hidden('market-location-town-name', t && t.name);
    hidden('market-location-street-value', street);
    if (label && label.length > 180) status('Location is too long. Shorten the optional street detail.', 'error');
    else if (c && s && d && t) status('Location selected. Review the summary before publishing.', 'success');
    else status('Choose country, state or region, district and town to continue.', 'info');
  }
  function updateDistrictTown() {
    var rows = currentRows();
    options(districtEl, rows.districts, 'Choose district / LGA / county', true);
    options(townEl, rows.cities, 'Choose town / city', true);
    setManual(districtEl, 'market-location-district-other');
    setManual(townEl, 'market-location-town-other');
    if (!rows.districts.length) { districtEl.value = 'OTHER'; setManual(districtEl, 'market-location-district-other'); }
    if (!rows.cities.length) { townEl.value = 'OTHER'; setManual(townEl, 'market-location-town-other'); }
    syncSummary();
  }
  function updateState() {
    var country = itemByCode(catalogue.countries, countryEl.value);
    selected.country = country; selected.state = null; selected.district = null; selected.town = null;
    if (!country) {
      options(stateEl, [], 'Choose country first', false);
      options(districtEl, [], 'Choose state / region first', false);
      options(townEl, [], 'Choose district / town', false);
      stateEl.disabled = districtEl.disabled = townEl.disabled = true;
      summaryEl.value = '';
      ['country-code','country-name','state-code','state-name','district-code','district-name','town-code','town-name','street-value'].forEach(function (part) { hidden('market-location-' + part, ''); });
      return;
    }
    options(stateEl, country.states || [], 'Choose state / province / region', true);
    setManual(stateEl, 'market-location-state-other');
    if (!(country.states || []).length) {
      stateEl.value = 'OTHER'; setManual(stateEl, 'market-location-state-other');
      updateDistrictTown();
    } else {
      options(districtEl, [], 'Choose state / region first', false);
      options(townEl, [], 'Choose district first', false);
      districtEl.disabled = true; townEl.disabled = true; summaryEl.value = '';
      ['state-code','state-name','district-code','district-name','town-code','town-name'].forEach(function (part) { hidden('market-location-' + part, ''); });
      status('Choose a state or region to continue.', 'info');
    }
  }
  function updateDistrict() {
    var rows = currentRows();
    selected.state = manualValue(stateEl, 'market-location-state-other', rows.states);
    selected.district = null; selected.town = null;
    updateDistrictTown();
  }
  function load() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/Asset/data/frnxup-world-location-options.json?v=20261213-static-world-v1', true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          catalogue = JSON.parse(xhr.responseText);
          if (!catalogue || !catalogue.countries || !catalogue.countries.length) throw new Error('Location catalogue is empty.');
          options(countryEl, catalogue.countries, 'Choose country', false);
          status('Offline worldwide location lists are ready. No location API key is needed.', 'success');
        } catch (err) { status('Could not load the built-in location list. Reload the page.', 'error'); }
      } else status('Could not load the built-in location list. Reload the page.', 'error');
    };
    xhr.onerror = function () { status('Could not load the built-in location list. Check your connection and reload.', 'error'); };
    xhr.send(null);
  }

  countryEl.addEventListener('change', updateState);
  stateEl.addEventListener('change', function () { setManual(stateEl, 'market-location-state-other'); updateDistrict(); });
  districtEl.addEventListener('change', function () { setManual(districtEl, 'market-location-district-other'); selected.district = null; syncSummary(); });
  townEl.addEventListener('change', function () { setManual(townEl, 'market-location-town-other'); selected.town = null; syncSummary(); });
  ['market-location-state-other','market-location-district-other','market-location-town-other','market-location-street'].forEach(function (id) {
    var input = byId(id); if (input) input.addEventListener('input', syncSummary);
  });
  window.FXMarketLocationDropdowns = { getSelection: function () { return {
    country_code: byId('market-location-country-code').value,
    country_name: byId('market-location-country-name').value,
    state_code: byId('market-location-state-code').value,
    state_region: byId('market-location-state-name').value,
    district_code: byId('market-location-district-code').value,
    district_area: byId('market-location-district-name').value,
    town_code: byId('market-location-town-code').value,
    town_city: byId('market-location-town-name').value,
    street_address: byId('market-location-street-value').value
  }; } };
  load();
})();
