/* Frnxup multi-page signup wizard. ES5-safe; session-only draft; no password in URL/localStorage. */
(function () {
  'use strict';
  var STEP = document.body && document.body.getAttribute('data-fx-signup-step');
  if (!STEP) return;
  var KEY = 'frnxup_signup_draft_v1';
  var DRAFT_TTL = 60 * 60 * 1000;
  function $(id) { return document.getElementById(id); }
  function msg(text, kind) { var n = $('fx-wizard-message'); if (n) { n.hidden = false; n.textContent = text || ''; n.setAttribute('data-kind', kind || 'info'); n.setAttribute('aria-live', kind === 'error' ? 'assertive' : 'polite'); } }
  function read() {
    try {
      var raw = window.sessionStorage && window.sessionStorage.getItem(KEY);
      if (!raw) return {};
      var d = JSON.parse(raw);
      if (!d || !d.expires_at || d.expires_at < Date.now()) { window.sessionStorage.removeItem(KEY); return {}; }
      return d;
    } catch (e) { return {}; }
  }
  function write(d) {
    d.expires_at = Date.now() + DRAFT_TTL;
    try { window.sessionStorage.setItem(KEY, JSON.stringify(d)); return true; }
    catch (e) { msg('This browser could not temporarily save your signup progress. Enable session storage or use another browser tab and try again.', 'error'); return false; }
  }
  function val(id) { var n = $(id); return n ? String(n.value || '').trim() : ''; }
  function set(id, value) { var n = $(id); if (n) n.value = value == null ? '' : String(value); }
  function go(url) { window.location.href = url; }
  function requireText(id, label) { var v = val(id); if (!v) throw new Error('Enter your ' + label + '.'); return v; }
  function validDate(value, minAge) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var dob = new Date(value + 'T00:00:00Z');
    if (!isFinite(dob.getTime()) || dob.toISOString().slice(0, 10) !== value) return false;
    var now = new Date();
    var cutoff = new Date(Date.UTC(now.getUTCFullYear() - minAge, now.getUTCMonth(), now.getUTCDate()));
    return dob.getTime() < cutoff.getTime();
  }
  function savePersonal(d) {
    d.surname = requireText('surname', 'surname');
    d.first_name = requireText('first-name', 'first name');
    d.other_name = val('other-name');
    d.birth_date = requireText('birth-date', 'date of birth');
    if (!validDate(d.birth_date, 10)) throw new Error('You must be older than 10 years. Enter a valid date of birth.');
    d.username = requireText('username', 'username').replace(/^@/, '').toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(d.username)) throw new Error('Username must contain 3–24 letters, numbers or underscores.');
    return d;
  }
  function clear(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }
  function fill(select, rows, placeholder, addOther) {
    if (!select) return;
    clear(select);
    var first = document.createElement('option'); first.value = ''; first.textContent = placeholder; select.appendChild(first);
    (rows || []).forEach(function (r, i) {
      var o = document.createElement('option');
      o.value = typeof r === 'string' ? 'ITEM:' + i : (r.code || r.name);
      o.textContent = typeof r === 'string' ? r : (r.name || r.label || r.code);
      o.setAttribute('data-name', o.textContent);
      select.appendChild(o);
    });
    if (addOther) { var other = document.createElement('option'); other.value = 'OTHER'; other.textContent = 'Not listed — enter manually'; select.appendChild(other); }
    select.disabled = false;
  }
  function match(rows, code) { for (var i = 0; i < (rows || []).length; i++) if (rows[i] && rows[i].code === code) return rows[i]; return null; }
  function manual(selectId, inputId) {
    var s = $(selectId), input = $(inputId); if (!input) return;
    var show = !!(s && s.value === 'OTHER'); input.hidden = !show; input.required = show;
    if (!show) input.value = '';
  }
  var catalogue = window.FRNXUP_WORLD_LOCATION_OPTIONS || null;
  var country = $('signup-country-code'), state = $('signup-state'), district = $('signup-lga'), town = $('signup-town');
  function currentCountry() { return catalogue && country ? match(catalogue.countries, country.value) : null; }
  function currentState() { var c = currentCountry(); return c && state && state.value !== 'OTHER' ? match(c.states || [], state.value) : null; }
  function rowsForDistrict() { var c = currentCountry(), s = currentState(); return s && s.districts && s.districts.length ? s.districts : (c && c.districts ? c.districts : []); }
  function rowsForTown() { var c = currentCountry(), s = currentState(); return s && s.cities && s.cities.length ? s.cities : (c && c.cities ? c.cities : []); }
  function setLocationStatus(text, kind) { msg(text, kind); }
  function updateDistrictTown() {
    var ds = rowsForDistrict(), ts = rowsForTown();
    fill(district, ds, 'Choose district / LGA / county', true);
    fill(town, ts, 'Choose town / city', true);
    if (!ds.length) { district.value = 'OTHER'; manual('signup-lga', 'signup-lga-other'); }
    else manual('signup-lga', 'signup-lga-other');
    if (!ts.length) { town.value = 'OTHER'; manual('signup-town', 'signup-town-other'); }
    else manual('signup-town', 'signup-town-other');
  }
  function updateStates() {
    var c = currentCountry();
    if (!c) {
      fill(state, [], 'Choose country first', false); fill(district, [], 'Choose state / region first', false); fill(town, [], 'Choose state / region first', false);
      state.disabled = district.disabled = town.disabled = true;
      manual('signup-state','signup-state-other'); manual('signup-lga','signup-lga-other'); manual('signup-town','signup-town-other'); return;
    }
    fill(state, c.states || [], 'Choose state / province / region', true);
    if (!(c.states || []).length) { state.value = 'OTHER'; manual('signup-state','signup-state-other'); updateDistrictTown(); }
    else { manual('signup-state','signup-state-other'); fill(district, [], 'Choose state / region first', false); fill(town, [], 'Choose state / region first', false); district.disabled = town.disabled = true; }
  }
  function saveLocation(d) {
    var c = currentCountry(); if (!c) throw new Error('Choose your country from the dropdown.');
    if (!state.value) throw new Error('Choose your state, province or region.');
    var stateManual = val('signup-state-other');
    var stateItem = state.value === 'OTHER' ? { code: 'OTHER', name: stateManual } : match(c.states || [], state.value);
    if (!stateItem || !stateItem.name) throw new Error('Choose or enter your state, province or region.');
    if (!district.value) throw new Error('Choose or enter your local government / district.');
    var drows = rowsForDistrict();
    var districtItem = district.value === 'OTHER' ? { code: 'OTHER', name: val('signup-lga-other') } : match(drows, district.value);
    if (!districtItem || !districtItem.name) throw new Error('Choose or enter your local government / district.');
    if (!town.value) throw new Error('Choose or enter your town or city.');
    var trows = rowsForTown();
    var townItem = town.value === 'OTHER' ? { code: 'OTHER', name: val('signup-town-other') } : match(trows, town.value);
    if (!townItem || !townItem.name) throw new Error('Choose or enter your town or city.');
    d.country_code = c.code; d.country_name = c.name;
    d.state_code = stateItem.code; d.state = stateItem.name; d.state_manual = state.value === 'OTHER' ? stateManual : '';
    d.district_code = districtItem.code; d.local_government_area = districtItem.name; d.district_manual = district.value === 'OTHER' ? val('signup-lga-other') : '';
    d.town_code = townItem.code; d.town = townItem.name; d.town_manual = town.value === 'OTHER' ? val('signup-town-other') : '';
    d.street = val('signup-street');
    return d;
  }
  function saveAccount(d) {
    d.phone = val('signup-phone').replace(/[\s()-]/g, '');
    d.email = requireText('signup-email', 'email address').toLowerCase();
    d.email_confirmation = requireText('signup-email-confirm', 'email confirmation').toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) || d.email.length > 254) throw new Error('Enter a valid email address.');
    if (d.email !== d.email_confirmation) throw new Error('The email addresses do not match.');
    if (d.phone && !/^\+[1-9]\d{7,14}$/.test(d.phone)) throw new Error('Use international phone format, or leave the phone blank to add it later.');
    d.password = $('new-password') ? $('new-password').value : '';
    d.password_confirmation = $('confirm-new-password') ? $('confirm-new-password').value : '';
    if (d.password.length < 12 || !/[A-Z]/.test(d.password) || !/[a-z]/.test(d.password) || !/\d/.test(d.password) || !/[^A-Za-z0-9]/.test(d.password)) throw new Error('Use at least 12 characters with uppercase, lowercase, a number and a symbol.');
    if (d.password !== d.password_confirmation) throw new Error('The passwords do not match.');
    if (d.password.toLowerCase().indexOf(d.username || '') >= 0) throw new Error('Do not include your username in your password.');
    return d;
  }
  function actionNext() {
    var d = read();
    try {
      if (STEP === 'personal') { savePersonal(d); if (!write(d)) return; go('/Auth/signup-location.html'); }
      else if (STEP === 'location') { saveLocation(d); if (!write(d)) return; go('/Auth/signup-account.html'); }
      else if (STEP === 'account') { saveAccount(d); if (!write(d)) return; go('/Auth/signup-terms.html'); }
      else if (STEP === 'terms') { if (!$('terms-accepted') || !$('terms-accepted').checked) throw new Error('Please read and accept the Frnxup Terms and Conditions to continue.'); d.terms_accepted = true; if (!write(d)) return; go('/Auth/signup-community.html'); }
      else if (STEP === 'community') { if (!$('community-accepted') || !$('community-accepted').checked) throw new Error('Please read and accept the Frnxup Community Standards to continue.'); d.community_accepted = true; if (!write(d)) return; go('/Auth/signup-privacy.html'); }
    } catch (e) {
      msg(e.message || 'Please complete this step.', 'error');
      if (STEP === 'account' && /passwords do not match/i.test(String(e && e.message || ''))) {
        var confirmation = $('confirm-new-password');
        if (confirmation) confirmation.focus();
      }
    }
  }
  function restoreInputs(d) {
    var fields = ['surname','first-name','other-name','birth-date','username','signup-phone','signup-email','signup-email-confirm'];
    fields.forEach(function (id) { var key = id === 'first-name' ? 'first_name' : id === 'other-name' ? 'other_name' : id === 'birth-date' ? 'birth_date' : id === 'signup-phone' ? 'phone' : id === 'signup-email' ? 'email' : id === 'signup-email-confirm' ? 'email_confirmation' : id; if (d[key] != null) set(id, d[key]); });
  }
  var draft = read();
  if (STEP === 'personal' || STEP === 'account') restoreInputs(draft);
  if (STEP === 'location') {
    function initLocation() {
      if (!catalogue || !catalogue.countries || !catalogue.countries.length) { setLocationStatus('Frnxup could not initialise its built-in location list. Reload the page and confirm the location catalogue file is deployed in /js/.', 'error'); return; }
      fill(country, catalogue.countries || [], 'Choose your country', false);
      if (draft.country_code) { country.value = draft.country_code; updateStates(); }
      if (draft.state_code) { state.value = draft.state_code; manual('signup-state','signup-state-other'); if ($('signup-state-other')) $('signup-state-other').value = draft.state_manual || ''; updateDistrictTown(); }
      if (draft.district_code) { district.value = draft.district_code; manual('signup-lga','signup-lga-other'); if ($('signup-lga-other')) $('signup-lga-other').value = draft.district_manual || ''; }
      if (draft.town_code) { town.value = draft.town_code; manual('signup-town','signup-town-other'); if ($('signup-town-other')) $('signup-town-other').value = draft.town_manual || ''; }
      set('signup-street', draft.street || '');
      setLocationStatus('Choose your country, then its state or region, district and town. No external location service is required.', 'info');
    }
    if (country && state && district && town) {
      country.addEventListener('change', updateStates);
      state.addEventListener('change', function () { manual('signup-state','signup-state-other'); updateDistrictTown(); });
      district.addEventListener('change', function () { manual('signup-lga','signup-lga-other'); });
      town.addEventListener('change', function () { manual('signup-town','signup-town-other'); });
    }
    function ensureLocationCatalogue(done) {
      if (catalogue && catalogue.countries && catalogue.countries.length) { done(null); return; }
      var script = document.createElement('script');
      script.src = '/js/frnxup-world-location-options.legacy.js?v=20261214-location-loader-v4';
      script.async = true;
      script.onload = function () {
        catalogue = window.FRNXUP_WORLD_LOCATION_OPTIONS || null;
        if (catalogue && catalogue.countries && catalogue.countries.length) done(null);
        else done(new Error('The location catalogue script loaded, but its country list was empty.'));
      };
      script.onerror = function () { done(new Error('Could not load /js/frnxup-world-location-options.legacy.js. Upload that exact file to the website /js/ folder.')); };
      (document.head || document.getElementsByTagName('head')[0] || document.body).appendChild(script);
    }
    ensureLocationCatalogue(function (error) {
      if (error) { setLocationStatus(error.message, 'error'); return; }
      initLocation();
    });
  }
  if (STEP === 'terms') { if (draft.terms_accepted && $('terms-accepted')) $('terms-accepted').checked = true; }
  if (STEP === 'community') { if (draft.community_accepted && $('community-accepted')) $('community-accepted').checked = true; }
  var next = $('fx-wizard-next'); if (next) next.addEventListener('click', actionNext);
  var prev = $('fx-wizard-prev'); if (prev) prev.addEventListener('click', function () { var map = { location:'/Auth/signup-personal.html', account:'/Auth/signup-location.html', terms:'/Auth/signup-account.html', community:'/Auth/signup-terms.html', privacy:'/Auth/signup-community.html' }; go(map[STEP] || '/Auth/signup-personal.html'); });
  var agree = $('fx-wizard-agree'); if (agree) agree.addEventListener('click', function () { var d = read(); d.privacy_accepted = true; d.terms_accepted = true; d.community_accepted = true; if (write(d)) go('/Auth/signup-complete.html'); });
  var disagree = $('fx-wizard-disagree'); if (disagree) disagree.addEventListener('click', function () { try { window.sessionStorage.removeItem(KEY); } catch (e) {} go('/Auth/index.html?signup=declined'); });
  var back = $('fx-wizard-cancel'); if (back) back.addEventListener('click', function () { go('/Auth/index.html'); });
})();
