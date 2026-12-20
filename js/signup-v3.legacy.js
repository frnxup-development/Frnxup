/* Frnxup secure Supabase email-link registration. ES5-compatible for legacy Edge browsers. */
(function () {
  'use strict';
  var form = document.getElementById('signup-form');
  if (!form || form.getAttribute('data-fx-signup-v3') === '1') return;
  form.setAttribute('data-fx-signup-v3', '1');
  var byId = function (id) { return document.getElementById(id); };
  var status = byId('signup-msg');
  var submit = byId('signup');
  var confirmationStep = byId('signup-email-link-step');
  var resendButton = byId('signup-resend-email');
  var countrySelect = byId('signup-country-code');
  var stateSelect = byId('signup-state');
  var lgaSelect = byId('signup-lga');
  var townSelect = byId('signup-town');
  var locationCatalogue = null;
  var selectedPlace = null;
  var challengeId = null;
  var signupEmail = '';
  var busy = false;
  var supabaseClient = null;
  var settings = { member_minimum_age: 10, member_password_min_length: 12, member_terms_current_version: '2026-12-13-v1', member_terms_checksum: 'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66', member_terms_required: true, member_require_phone_on_signup: false };
  var lockedFields = [];
  var WIZARD_DRAFT_KEY = 'frnxup_signup_draft_v1';
  function readWizardDraft() {
    try {
      var raw = window.sessionStorage && window.sessionStorage.getItem(WIZARD_DRAFT_KEY);
      if (!raw) return null;
      var draft = JSON.parse(raw);
      if (!draft || !draft.expires_at || draft.expires_at < Date.now()) {
        window.sessionStorage.removeItem(WIZARD_DRAFT_KEY); return null;
      }
      return draft;
    } catch (e) { return null; }
  }
  function setFieldValue(id, value) { var node = byId(id); if (node) node.value = value == null ? '' : String(value); }
  function applyWizardDraft() {
    var d = readWizardDraft();
    if (!d) { message('Your signup steps could not be restored. Please start registration again.', 'error'); return false; }
    setFieldValue('surname', d.surname); setFieldValue('first-name', d.first_name);
    setFieldValue('other-name', d.other_name); setFieldValue('birth-date', d.birth_date);
    setFieldValue('username', d.username); setFieldValue('signup-phone', d.phone);
    setFieldValue('signup-email', d.email); setFieldValue('signup-email-confirm', d.email_confirmation);
    setFieldValue('new-password', d.password); setFieldValue('confirm-new-password', d.password_confirmation);
    if (byId('terms-accepted')) byId('terms-accepted').checked = !!(d.terms_accepted && d.community_accepted && d.privacy_accepted);
    if (countrySelect) countrySelect.value = d.country_code || '';
    updateStateOptions();
    if (stateSelect) { stateSelect.value = d.state_code || ''; toggleManual(stateSelect, 'signup-state-other'); }
    if (byId('signup-state-other')) byId('signup-state-other').value = d.state_manual || '';
    updateDistrictAndTown();
    if (lgaSelect) { lgaSelect.value = d.district_code || ''; toggleManual(lgaSelect, 'signup-lga-other'); }
    if (byId('signup-lga-other')) byId('signup-lga-other').value = d.district_manual || '';
    if (townSelect) { townSelect.value = d.town_code || ''; toggleManual(townSelect, 'signup-town-other'); }
    if (byId('signup-town-other')) byId('signup-town-other').value = d.town_manual || '';
    setFieldValue('signup-street', d.street);
    if (typeof passwordStrength === 'function' && byId('new-password')) passwordStrength(byId('new-password').value);
    return true;
  }

  function message(text, kind) {
    if (!status) return;
    var stateHost = byId('signup-animated-state');
    if (stateHost) { stateHost.hidden = true; while (stateHost.firstChild) stateHost.removeChild(stateHost.firstChild); }
    status.hidden = false;
    status.style.display = 'block';
    status.textContent = text || '';
    status.setAttribute('data-kind', kind || 'info');
    status.setAttribute('aria-live', kind === 'error' ? 'assertive' : 'polite');
  }
  function field(id) { return byId(id) ? String(byId(id).value || '').trim() : ''; }
  function setButton(button, enabled, label) {
    if (!button) return;
    button.disabled = !enabled;
    if (label) button.textContent = label;
  }
  function safeClient() {
    if (supabaseClient) return Promise.resolve(supabaseClient);
    if (window.FRNXUP_SIGNUP_SUPABASE_CLIENT && window.FRNXUP_SIGNUP_SUPABASE_CLIENT.auth) {
      supabaseClient = window.FRNXUP_SIGNUP_SUPABASE_CLIENT;
      return Promise.resolve(supabaseClient);
    }
    return new Promise(function (resolve, reject) {
      var started = Date.now();
      var timer = window.setInterval(function () {
        var cfg = window.FRNXUP_CONFIG || {};
        if (window.supabase && typeof window.supabase.createClient === 'function' && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
          window.clearInterval(timer);
          try {
            supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
              auth: { flowType: 'implicit', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
            });
            resolve(supabaseClient);
          } catch (e) { reject(e); }
        } else if (Date.now() - started > 30000) {
          window.clearInterval(timer);
          reject(new Error('Frnxup account services did not finish loading. Reload the page and try again.'));
        }
      }, 150);
    });
  }
  function loadSettings(client) {
    return client.from('site_settings').select('key,value').in('key', [
      'member_minimum_age', 'member_password_min_length', 'member_terms_current_version',
      'member_terms_checksum', 'member_terms_required', 'member_require_phone_on_signup',
      'member_require_town_street', 'member_require_state_lga'
    ]).then(function (result) {
      if (result.error) throw result.error;
      (result.data || []).forEach(function (row) { settings[row.key] = row.value; });
      settings.member_minimum_age = Math.max(10, Math.min(99, Number(settings.member_minimum_age || 10)));
      settings.member_password_min_length = Math.max(12, Math.min(64, Number(settings.member_password_min_length || 12)));
      if (byId('birth-date')) {
        var max = new Date(); max.setHours(0, 0, 0, 0); max.setFullYear(max.getFullYear() - settings.member_minimum_age); max.setDate(max.getDate() - 1);
        byId('birth-date').max = max.toISOString().slice(0, 10);
      }
      if (byId('new-password')) byId('new-password').minLength = settings.member_password_min_length;
      if (byId('confirm-new-password')) byId('confirm-new-password').minLength = settings.member_password_min_length;
      if (settings.member_terms_required === false && byId('terms-accepted')) {
        // Frnxup signup terms remain mandatory by design; a legacy setting cannot bypass consent.
        byId('terms-accepted').required = true;
      }
      return settings;
    });
  }
  function setSelectOptions(select, items, placeholder, allowOther) {
    if (!select) return;
    while (select.firstChild) select.removeChild(select.firstChild);
    var first = document.createElement('option'); first.value = ''; first.textContent = placeholder; select.appendChild(first);
    (items || []).forEach(function (item, index) {
      var opt = document.createElement('option');
      if (typeof item === 'string') { opt.value = 'ITEM:' + index; opt.textContent = item; opt.setAttribute('data-label', item); }
      else { opt.value = item.code || ('ITEM:' + index); opt.textContent = item.name || item.label || item.code || 'Location'; opt.setAttribute('data-label', opt.textContent); }
      select.appendChild(opt);
    });
    if (allowOther) { var other = document.createElement('option'); other.value = 'OTHER'; other.textContent = 'Not listed — enter manually'; select.appendChild(other); }
    select.disabled = false;
  }
  function findCountry() {
    if (!locationCatalogue || !countrySelect) return null;
    var code = String(countrySelect.value || '').toUpperCase();
    for (var i = 0; i < locationCatalogue.countries.length; i++) if (locationCatalogue.countries[i].code === code) return locationCatalogue.countries[i];
    return null;
  }
  function selectedOptionText(select) {
    if (!select || select.selectedIndex < 0) return '';
    var option = select.options[select.selectedIndex]; return option && option.getAttribute('data-label') || (option ? option.textContent : '');
  }
  function toggleManual(select, inputId) {
    var input = byId(inputId); if (!input) return;
    var manual = !!select && select.value === 'OTHER'; input.hidden = !manual; input.required = manual;
    if (!manual) input.value = '';
  }
  function resetLocationHidden() {
    ['signup-location-place-id','signup-location-formatted','signup-location-lat','signup-location-lon','signup-location-state-code','signup-location-lga-code','signup-location-town-code'].forEach(function (id) { if (byId(id)) byId(id).value = ''; });
  }
  function updateDistrictAndTown() {
    var country = findCountry(), stateCode = stateSelect ? stateSelect.value : '', state = null;
    if (country && stateCode && stateCode !== 'OTHER') {
      for (var i = 0; i < country.states.length; i++) if (country.states[i].code === stateCode) { state = country.states[i]; break; }
    }
    var districts = state && state.districts ? state.districts : [];
    setSelectOptions(lgaSelect, districts, 'Choose district / local government', true);
    var cities = state && state.cities && state.cities.length ? state.cities : (country ? country.cities : []);
    setSelectOptions(townSelect, cities, 'Choose town / city', true);
    toggleManual(lgaSelect, 'signup-lga-other'); toggleManual(townSelect, 'signup-town-other');
    if (lgaSelect && lgaSelect.options.length === 2) { lgaSelect.value = 'OTHER'; toggleManual(lgaSelect, 'signup-lga-other'); }
    if (townSelect && townSelect.options.length === 2) { townSelect.value = 'OTHER'; toggleManual(townSelect, 'signup-town-other'); }
    resetLocationHidden();
  }
  function updateStateOptions() {
    var country = findCountry();
    if (!country) {
      setSelectOptions(stateSelect, [], 'Choose your country first', false);
      setSelectOptions(lgaSelect, [], 'Choose state / region first', false);
      setSelectOptions(townSelect, [], 'Choose state / region first', false);
      if (stateSelect) stateSelect.disabled = true;
      if (lgaSelect) lgaSelect.disabled = true;
      if (townSelect) townSelect.disabled = true;
      toggleManual(stateSelect, 'signup-state-other'); toggleManual(lgaSelect, 'signup-lga-other'); toggleManual(townSelect, 'signup-town-other');
      resetLocationHidden(); return;
    }
    var stateRows = country.states || [];
    setSelectOptions(stateSelect, stateRows, 'Choose state / province / region', true);
    toggleManual(stateSelect, 'signup-state-other');
    if (stateSelect && stateSelect.options.length === 2) { stateSelect.value = 'OTHER'; toggleManual(stateSelect, 'signup-state-other'); }
    updateDistrictAndTown();
  }
  function loadLocationCatalogue() {
    return new Promise(function (resolve, reject) {
      function acceptCatalogue(data) {
        try {
          locationCatalogue = data;
          if (!locationCatalogue || !locationCatalogue.countries || !locationCatalogue.countries.length) throw new Error('The offline location catalogue is empty.');
          updateStateOptions();
          if (document.body && document.body.className.indexOf('fx-signup-finalize') >= 0) applyWizardDraft();
          resolve(locationCatalogue);
        } catch (e) { reject(e); }
      }
      if (window.FRNXUP_WORLD_LOCATION_OPTIONS && window.FRNXUP_WORLD_LOCATION_OPTIONS.countries && window.FRNXUP_WORLD_LOCATION_OPTIONS.countries.length) { acceptCatalogue(window.FRNXUP_WORLD_LOCATION_OPTIONS); return; }
      // Load from /js/, a directory already used by the core Frnxup application scripts.
      // This avoids the case-sensitive /Asset/data static-asset route that failed on some deployments.
      var script = document.createElement('script');
      script.src = '/js/frnxup-world-location-options.legacy.js?v=20261214-location-loader-v4';
      script.async = true;
      script.onload = function () {
        var data = window.FRNXUP_WORLD_LOCATION_OPTIONS || null;
        if (data && data.countries && data.countries.length) acceptCatalogue(data);
        else reject(new Error('The Frnxup location catalogue loaded but contains no countries.'));
      };
      script.onerror = function () { reject(new Error('Frnxup could not load /js/frnxup-world-location-options.legacy.js. Upload this file to the website /js/ folder.')); };
      (document.head || document.getElementsByTagName('head')[0] || document.body).appendChild(script);
    });
  }
  if (countrySelect) countrySelect.addEventListener('change', updateStateOptions);
  if (stateSelect) stateSelect.addEventListener('change', function () { toggleManual(stateSelect, 'signup-state-other'); updateDistrictAndTown(); });
  if (lgaSelect) lgaSelect.addEventListener('change', function () { toggleManual(lgaSelect, 'signup-lga-other'); resetLocationHidden(); });
  if (townSelect) townSelect.addEventListener('change', function () { toggleManual(townSelect, 'signup-town-other'); resetLocationHidden(); });
  loadLocationCatalogue().then(function () { message('Built-in worldwide location dropdowns are ready. No location API key is required.', 'success'); }).catch(function (error) { message(error.message || 'Could not load the built-in location catalogue.', 'error'); });
  function buildSelectedPlace() {
    var country = findCountry(); if (!country) return null;
    var stateCode = stateSelect ? stateSelect.value : '';
    var districtCode = lgaSelect ? lgaSelect.value : '';
    var townCode = townSelect ? townSelect.value : '';
    var stateName = stateCode === 'OTHER' ? field('signup-state-other') : selectedOptionText(stateSelect);
    var districtName = districtCode === 'OTHER' ? field('signup-lga-other') : selectedOptionText(lgaSelect);
    var townName = townCode === 'OTHER' ? field('signup-town-other') : selectedOptionText(townSelect);
    if (!stateName || !districtName || !townName || !stateCode || !districtCode || !townCode) return null;
    var street = field('signup-street');
    var formatted = [street, townName, districtName, stateName, country.name].filter(Boolean).join(', ');
    return {
      country_code: country.code, country: country.name,
      state: stateName, state_code: stateCode === 'OTHER' ? 'OTHER' : stateCode,
      lga: districtName, lga_code: districtCode,
      town: townName, town_code: townCode,
      street: street, formatted: formatted,
      place_id: [country.code, stateCode, districtCode, townCode].join('|'),
      lat: '', lon: '', provider: 'frnxup-static-v1', verified: true
    };
  }
  function ageAllowed(dob, minimum) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return false;
    var d = new Date(dob + 'T00:00:00Z');
    if (!isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== dob) return false;
    var now = new Date();
    var cutoff = new Date(Date.UTC(now.getUTCFullYear() - minimum, now.getUTCMonth(), now.getUTCDate()));
    return d.getTime() < cutoff.getTime();
  }
  function passwordStrength(password) {
    var length = password.length >= settings.member_password_min_length;
    var upper = /[A-Z]/.test(password), lower = /[a-z]/.test(password), digit = /\d/.test(password), symbol = /[^A-Za-z0-9]/.test(password);
    var score = (length ? 1 : 0) + (upper ? 1 : 0) + (lower ? 1 : 0) + (digit ? 1 : 0) + (symbol ? 1 : 0);
    var bar = byId('signup-password-strength');
    if (bar) bar.style.width = (score / 5 * 100) + '%';
    return length && upper && lower && digit && symbol;
  }
  function validate() {
    var username = field('username').replace(/^@/, '').toLowerCase();
    var email = field('signup-email').toLowerCase();
    var email2 = field('signup-email-confirm').toLowerCase();
    var password = byId('new-password') ? byId('new-password').value : '';
    var password2 = byId('confirm-new-password') ? byId('confirm-new-password').value : '';
    var first = field('first-name'), surname = field('surname'), birth = field('birth-date');
    var phone = field('signup-phone').replace(/[\s()-]/g, '');
    var countryCode = String(countrySelect && countrySelect.value || '').toUpperCase();
    if (!surname || !first) throw new Error('Enter your first name and surname.');
    if (!birth || !ageAllowed(birth, settings.member_minimum_age)) throw new Error('You must be older than ' + settings.member_minimum_age + ' years. Enter a valid date of birth.');
    if (!/^[a-z0-9_]{3,24}$/.test(username)) throw new Error('Username must contain 3–24 letters, numbers or underscores.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) throw new Error('Enter a valid email address.');
    if (email !== email2) throw new Error('The email addresses do not match. Check for typing mistakes.');
    if (!locationCatalogue) throw new Error('Frnxup is still loading the built-in location options. Please try again in a moment.');
    var selectedPlace = buildSelectedPlace();
    if (!countryCode || !selectedPlace) throw new Error('Choose your country, state/region, district and town/city from the dropdowns.');
    if (selectedPlace.country_code !== countryCode) throw new Error('The selected location does not match the country you chose.');
    if (settings.member_require_phone_on_signup === true && !phone) throw new Error('A phone number is currently required by Frnxup registration settings.');
    if (phone && !/^\+[1-9]\d{7,14}$/.test(phone)) throw new Error('Enter your phone in international format, or leave it blank to add it later.');
    if (!passwordStrength(password)) throw new Error('Use at least ' + settings.member_password_min_length + ' characters, including uppercase, lowercase, a number and a symbol.');
    if (password !== password2) throw new Error('The passwords do not match.');
    if (password.toLowerCase().indexOf(username) >= 0 || (email.split('@')[0].length >= 4 && password.toLowerCase().indexOf(email.split('@')[0].toLowerCase()) >= 0)) throw new Error('Do not include your username or email name in your password.');
    if (!byId('terms-accepted') || !byId('terms-accepted').checked) throw new Error('You must accept the Frnxup Terms and Conditions, Community Standards and Privacy Notice before creating an account.');
    return {
      username: username, email: email, email_confirmation: email2,
      first_name: first, surname: surname, other_name: field('other-name'), birth_date: birth,
      country_code: countryCode, country_name: countrySelect.options[countrySelect.selectedIndex].text,
      state: selectedPlace.state, local_government_area: selectedPlace.lga, town: selectedPlace.town,
      street: selectedPlace.street, address_formatted: selectedPlace.formatted, location_place_id: selectedPlace.place_id,
      state_code: selectedPlace.state_code, local_government_code: selectedPlace.lga_code, town_code: selectedPlace.town_code,
      location_lat: '', location_lon: '', location_provider: 'frnxup-static-v1', location_verified: true,
      phone_e164: phone || null, terms_accepted: true, terms_version: String(settings.member_terms_current_version || '2026-12-13-v1'), terms_checksum: String(settings.member_terms_checksum || 'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66').toLowerCase(),
      password: password, confirm_password: password2
    };
  }
  function setLocked(locked) {
    var nodes = form.querySelectorAll('input,select,textarea,button');
    Array.prototype.forEach.call(nodes, function (node) {
      if (node === resendButton || node === submit) return;
      if (node.id === 'remember-device' || node.id === 'signup-retry') return;
      if (node.type === 'hidden') return;
      node.disabled = !!locked;
    });
  }
  function invoke(client, name, body) {
    return client.functions.invoke(name, { body: body }).then(function (result) {
      if (result.error) {
        var requestError = result.error;
        var response = requestError && requestError.context;
        if (response && typeof response.clone === 'function') {
          try {
            return response.clone().json().then(function (payload) {
              var detail = payload && (payload.error || payload.message || payload.msg);
              if (detail) throw new Error(String(detail));
              throw requestError;
            }, function () { throw requestError; });
          } catch (readError) { /* Fall through to the original Supabase error. */ }
        }
        throw requestError;
      }
      var data = result.data || {};
      if (data.error) throw new Error(data.error);
      return data;
    });
  }
  function startSignup(client, data) {
    var body = {};
    Object.keys(data).forEach(function (key) {
      if (key !== 'password' && key !== 'confirm_password') body[key] = data[key];
    });
    return invoke(client, 'signup-email-start', body);
  }
  function emailRedirectUrl() {
    return window.location.origin + '/Auth/confirmed.html';
  }
  function makeSignupMetadata(data, id) {
    return {
      username: data.username,
      display_name: data.username,
      first_name: data.first_name,
      surname: data.surname,
      other_name: data.other_name || '',
      birth_date: data.birth_date,
      country_code: data.country_code,
      country_name: data.country_name,
      state: data.state,
      local_government_area: data.local_government_area,
      town: data.town,
      street: data.street || '',
      address_formatted: data.address_formatted || [data.street, data.town, data.local_government_area, data.state, data.country_name].filter(Boolean).join(', '),
      location_provider: 'frnxup-static-v1',
      location_place_id: data.location_place_id,
      state_code: data.state_code,
      local_government_code: data.local_government_code,
      town_code: data.town_code,
      location_lat: '',
      location_lon: '',
      location_verified: true,
      contact_phone: data.phone_e164 || '',
      terms_accepted: true,
      terms_version: data.terms_version,
      terms_checksum: data.terms_checksum,
      terms_accepted_at: new Date().toISOString(),
      frnxup_signup_flow: 'member_signup_v2',
      frnxup_email_verification_method: 'supabase_email_link',
      registration_challenge_id: id
    };
  }
  function showConfirmationSent(email) {
    signupEmail = email;
    if (byId('signup-confirmation-email')) byId('signup-confirmation-email').textContent = email;
    if (confirmationStep) confirmationStep.hidden = false;
    setLocked(true);
    setButton(submit, false, 'Confirmation email sent');
    setButton(resendButton, true, 'Resend confirmation link');
    message('A confirmation link has been sent to ' + email + '. Open the email and tap Confirm email. Your account cannot sign in until the address is confirmed.', 'success');
  }
  function sendConfirmation() {
    if (busy) return;
    var data;
    busy = true;
    setButton(submit, false, 'Preparing email confirmation…');
    message('Checking your registration details…', 'info');
    safeClient().then(loadSettings).then(function (loaded) {
      settings = loaded;
      if (!locationCatalogue) return loadLocationCatalogue().then(function () { return settings; });
      return settings;
    }).then(function () {
      data = validate();
      data.terms_version = String(settings.member_terms_current_version || '2026-12-13-v1');
      data.terms_checksum = String(settings.member_terms_checksum || 'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66').toLowerCase();
      data.password = byId('new-password').value;
      data.confirm_password = byId('confirm-new-password').value;
      return startSignup(supabaseClient, data);
    }).then(function (challenge) {
      challengeId = challenge.challenge_id;
      if (!challengeId) throw new Error('Frnxup could not validate your registration request. Please try again.');
      message('Your details are validated. Creating your secure account and requesting the confirmation email…', 'info');
      return supabaseClient.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: makeSignupMetadata(data, challengeId),
          emailRedirectTo: emailRedirectUrl()
        }
      });
    }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data || !result.data.user) throw new Error('Supabase did not return an account registration result. Please try again.');
      if (result.data.session) {
        message('Supabase created a signed-in session instead of requiring email confirmation. Enable Confirm email in Supabase Authentication settings, then retry with a new email address.', 'error');
        setButton(submit, true, 'Try registration again');
        return;
      }
      try { if (window.sessionStorage) window.sessionStorage.removeItem(WIZARD_DRAFT_KEY); } catch (clearDraftError) {}
      showConfirmationSent(data.email);
    }).catch(function (e) {
      challengeId = null;
      message(e.message || 'Could not start email-link verification. Please try again.', 'error');
      setButton(submit, true, 'Send confirmation link');
    }).then(function () { busy = false; });
  }
  function resendConfirmation() {
    if (busy || !signupEmail) return;
    busy = true;
    setButton(resendButton, false, 'Sending…');
    safeClient().then(function (client) {
      return client.auth.resend({
        type: 'signup',
        email: signupEmail,
        options: { emailRedirectTo: emailRedirectUrl() }
      });
    }).then(function (result) {
      if (result.error) throw result.error;
      message('A new confirmation link has been requested for ' + signupEmail + '. Check your inbox and spam folder.', 'success');
    }).catch(function (e) {
      message(e.message || 'Could not resend the confirmation link. Please try again shortly.', 'error');
    }).then(function () {
      setButton(resendButton, true, 'Resend confirmation link');
      busy = false;
    });
  }
  if (form) form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    else event.stopPropagation();
    if (signupEmail) {
      message('Check your inbox for the confirmation link. Use Resend confirmation link if it has not arrived.', 'info');
      return;
    }
    sendConfirmation();
  }, true);
  if (resendButton) resendButton.addEventListener('click', resendConfirmation);
  var pass = byId('new-password');
  if (pass) pass.addEventListener('input', function () { passwordStrength(pass.value); });
  safeClient().then(loadSettings).then(function () { return locationCatalogue ? locationCatalogue : loadLocationCatalogue(); }).then(function () {
    message('Complete your details, choose your country and location from Frnxup’s built-in dropdowns, accept the Terms, then confirm your email using the link we send. Street details are optional.', 'info');
    setButton(submit, true, 'Send confirmation link');
  }).catch(function (e) {
    message(e.message || 'Registration settings could not be loaded. Check your connection and retry.', 'error');
  });
})();
