/* Frnxup Market offline cascading location selectors. Uses bundled data first; no API call/key. */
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
  if (!countryEl || !stateEl || !districtEl || !townEl || !summaryEl) return;
  var catalogue = window.FRNXUP_WORLD_LOCATION_OPTIONS || null;
  var selected = { country: null, state: null, district: null, town: null };
  function status(text, kind) { if (statusEl) { statusEl.textContent = text || ''; statusEl.setAttribute('data-kind', kind || 'info'); } }
  function clear(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }
  function options(el, rows, placeholder, allowOther) {
    if (!el) return;
    clear(el);
    var first = document.createElement('option'); first.value = ''; first.textContent = placeholder; el.appendChild(first);
    (rows || []).forEach(function (row, i) {
      var opt = document.createElement('option');
      opt.value = row && row.code ? row.code : 'ITEM:' + i;
      opt.textContent = row && (row.name || row.label) ? (row.name || row.label) : String(row || 'Location');
      opt.setAttribute('data-name', opt.textContent); el.appendChild(opt);
    });
    if (allowOther) { var other = document.createElement('option'); other.value = 'OTHER'; other.textContent = 'Not listed — enter manually'; el.appendChild(other); }
    el.disabled = false;
  }
  function find(rows, code) { for (var i = 0; i < (rows || []).length; i++) if (rows[i] && rows[i].code === code) return rows[i]; return null; }
  function setManual(selectId, inputId) {
    var select = byId(selectId), input = byId(inputId); if (!input) return;
    var show = !!(select && select.value === 'OTHER'); input.hidden = !show; input.required = show;
    if (!show) input.value = '';
  }
  function manualValue(select, inputId, rows) {
    if (!select || !select.value) return null;
    if (select.value === 'OTHER') { var input = byId(inputId); var name = input ? String(input.value || '').trim() : ''; return name ? { code: 'MANUAL', name: name } : null; }
    return find(rows, select.value);
  }
  function hidden(id, value) { var n = byId(id); if (n) n.value = value || ''; }
  function rowsForDistrict() { var c = selected.country, s = selected.state; return s && s.districts && s.districts.length ? s.districts : (c && c.districts ? c.districts : []); }
  function rowsForTown() { var c = selected.country, s = selected.state; return s && s.cities && s.cities.length ? s.cities : (c && c.cities ? c.cities : []); }
  function syncSummary() {
    var c = selected.country;
    var s = manualValue(stateEl, 'market-location-state-other', c ? c.states || [] : []);
    selected.state = s;
    var d = manualValue(districtEl, 'market-location-district-other', rowsForDistrict());
    var t = manualValue(townEl, 'market-location-town-other', rowsForTown());
    selected.district = d; selected.town = t;
    var street = streetEl ? String(streetEl.value || '').trim() : '';
    var label = [street, t && t.name, d && d.name, s && s.name, c && c.name].filter(Boolean).join(', ');
    summaryEl.value = label.length <= 180 ? label : '';
    hidden('market-location-country-code', c && c.code); hidden('market-location-country-name', c && c.name);
    hidden('market-location-state-code', s && s.code); hidden('market-location-state-name', s && s.name);
    hidden('market-location-district-code', d && d.code); hidden('market-location-district-name', d && d.name);
    hidden('market-location-town-code', t && t.code); hidden('market-location-town-name', t && t.name);
    hidden('market-location-street-value', street);
    if (label && label.length > 180) status('Location is too long. Shorten the optional street detail.', 'error');
    else if (c && s && d && t) status('Location selected. Review the summary before publishing.', 'success');
    else status('Choose country, state or region, district and town to continue.', 'info');
  }
  function updateDistrictTown() {
    var districts = rowsForDistrict(), cities = rowsForTown();
    options(districtEl, districts, 'Choose district / LGA / county', true);
    options(townEl, cities, 'Choose town / city', true);
    if (!districts.length) { districtEl.value = 'OTHER'; setManual('market-location-district', 'market-location-district-other'); }
    else setManual('market-location-district', 'market-location-district-other');
    if (!cities.length) { townEl.value = 'OTHER'; setManual('market-location-town', 'market-location-town-other'); }
    else setManual('market-location-town', 'market-location-town-other');
    syncSummary();
  }
  function updateState() {
    selected.country = find(catalogue.countries, countryEl.value); selected.state = selected.district = selected.town = null;
    if (!selected.country) {
      options(stateEl, [], 'Choose country first', false); options(districtEl, [], 'Choose state / region first', false); options(townEl, [], 'Choose district first', false);
      stateEl.disabled = districtEl.disabled = townEl.disabled = true; summaryEl.value = '';
      ['country-code','country-name','state-code','state-name','district-code','district-name','town-code','town-name','street-value'].forEach(function (part) { hidden('market-location-' + part, ''); });
      return;
    }
    options(stateEl, selected.country.states || [], 'Choose state / province / region', true);
    setManual('market-location-state', 'market-location-state-other');
    if (!(selected.country.states || []).length) { stateEl.value = 'OTHER'; setManual('market-location-state','market-location-state-other'); updateDistrictTown(); }
    else { options(districtEl, [], 'Choose state / region first', false); options(townEl, [], 'Choose state / region first', false); districtEl.disabled = townEl.disabled = true; summaryEl.value = ''; status('Choose a state or province to continue.', 'info'); }
  }
  function updateDistrict() {
    var c = selected.country;
    selected.state = manualValue(stateEl, 'market-location-state-other', c ? c.states || [] : []);
    selected.district = selected.town = null;
    updateDistrictTown();
  }
  function loadFallback() {
    // Load the bundled catalogue from /js/, the same static directory used by Frnxup core scripts.
    // Do not request JSON from /Asset/data: some deployments do not publish that path correctly.
    var script = document.createElement('script');
    script.src = '/js/frnxup-world-location-options.legacy.js?v=20261215-market-resilience-v1';
    script.async = true;
    script.onload = function () {
      catalogue = window.FRNXUP_WORLD_LOCATION_OPTIONS || null;
      if (catalogue && catalogue.countries && catalogue.countries.length) init();
      else status('The Frnxup location catalogue loaded but contains no countries. Re-upload /js/frnxup-world-location-options.legacy.js.', 'error');
    };
    script.onerror = function () { status('Frnxup could not load /js/frnxup-world-location-options.legacy.js. Upload this exact file to the website /js/ folder, then clear the site cache.', 'error'); };
    (document.head || document.getElementsByTagName('head')[0] || document.body).appendChild(script);
  }
  function init() {
    if (!catalogue || !catalogue.countries || !catalogue.countries.length) { status('The built-in location catalogue is unavailable. Reload the page.', 'error'); return; }
    options(countryEl, catalogue.countries, 'Choose country', false);
    status('Worldwide offline location lists are ready. No location API key is required.', 'success');
  }
  countryEl.addEventListener('change', updateState);
  stateEl.addEventListener('change', function () { setManual('market-location-state','market-location-state-other'); updateDistrict(); });
  districtEl.addEventListener('change', function () { setManual('market-location-district','market-location-district-other'); syncSummary(); });
  townEl.addEventListener('change', function () { setManual('market-location-town','market-location-town-other'); syncSummary(); });
  ['market-location-state-other','market-location-district-other','market-location-town-other','market-location-street'].forEach(function (id) { var n = byId(id); if (n) n.addEventListener('input', syncSummary); });
  window.FXMarketLocationDropdowns = { getSelection: function () {
    function get(id) { var n = byId(id); return n ? n.value : ''; }
    return { country_code:get('market-location-country-code'), country_name:get('market-location-country-name'), state_code:get('market-location-state-code'), state_region:get('market-location-state-name'), district_code:get('market-location-district-code'), district_area:get('market-location-district-name'), town_code:get('market-location-town-code'), town_city:get('market-location-town-name'), street_address:get('market-location-street-value') };
  } };
  if (catalogue) init(); else loadFallback();
})();
