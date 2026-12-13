/* Frnxup secure email-OTP registration v3. ES5-compatible for legacy Edge browsers. */
(function () {
  'use strict';
  var form = document.getElementById('signup-form');
  if (!form || form.getAttribute('data-fx-signup-v3') === '1') return;
  form.setAttribute('data-fx-signup-v3', '1');
  var byId = function (id) { return document.getElementById(id); };
  var status = byId('signup-msg');
  var submit = byId('signup');
  var codeStep = byId('signup-email-otp-step');
  var codeInput = byId('signup-email-code');
  var verifyButton = byId('signup-verify-email');
  var resendButton = byId('signup-resend-email');
  var suggestions = byId('signup-location-suggestions');
  var searchInput = byId('signup-location-search');
  var countrySelect = byId('signup-country-code');
  var selectedPlace = null;
  var challengeId = null;
  var registrationTicket = null;
  var busy = false;
  var supabaseClient = null;
  var settings = { member_minimum_age: 10, member_password_min_length: 12, member_terms_current_version: '2026-12-13-v1', member_terms_checksum: 'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66', member_geocoding_public_key: '', member_require_verified_address: true, member_terms_required: true, member_require_phone_on_signup: false };
  var geoTimer = null;
  var geoRequest = 0;
  var lockedFields = [];

  function message(text, kind) {
    if (!status) return;
    status.textContent = text || '';
    status.setAttribute('data-kind', kind || 'info');
  }
  function field(id) { return byId(id) ? String(byId(id).value || '').trim() : ''; }
  function setButton(button, enabled, label) {
    if (!button) return;
    button.disabled = !enabled;
    if (label) button.textContent = label;
  }
  function safeClient() {
    if (supabaseClient) return Promise.resolve(supabaseClient);
    return new Promise(function (resolve, reject) {
      var started = Date.now();
      var timer = window.setInterval(function () {
        var cfg = window.FRNXUP_CONFIG || {};
        if (window.supabase && typeof window.supabase.createClient === 'function' && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
          window.clearInterval(timer);
          try {
            supabaseClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
              auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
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
      'member_geocoding_public_key', 'member_terms_checksum', 'member_require_verified_address', 'member_terms_required', 'member_require_phone_on_signup',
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
      var key = String(settings.member_geocoding_public_key || '').trim();
      if (searchInput && !key) {
        searchInput.disabled = true;
        searchInput.placeholder = 'Address search is being configured by Frnxup';
        var hint = byId('signup-location-help');
        if (hint) hint.textContent = 'Worldwide address suggestions are not configured yet. A Frnxup administrator must add a restricted Geoapify API key in Admin → Member profile & signup settings.';
      }
      settings.geo_key = key;
      return settings;
    });
  }
  function clearLocation() {
    selectedPlace = null;
    ['signup-state','signup-lga','signup-town','signup-street','signup-location-place-id','signup-location-formatted','signup-location-lat','signup-location-lon'].forEach(function (id) { if (byId(id)) byId(id).value = ''; });
    if (suggestions) { suggestions.innerHTML = ''; suggestions.hidden = true; }
    if (searchInput) searchInput.value = '';
  }
  if (countrySelect) countrySelect.addEventListener('change', clearLocation);
  function text(v) { return String(v == null ? '' : v).trim(); }
  function safeText(v) { return text(v).slice(0, 180); }
  function locationParts(feature) {
    var p = feature && feature.properties || {};
    var county = p.county || p.district || p.city_district || p.suburb || p.state_district || p.municipality || p.borough || p.administrative || p.region || '';
    var town = p.city || p.town || p.village || p.municipality || p.locality || p.hamlet || p.suburb || '';
    var street = p.street || p.address_line1 || '';
    if (!p.street && p.address_line1 && /\d/.test(p.address_line1)) street = p.address_line1;
    if (p.housenumber && p.street) street = p.housenumber + ' ' + p.street;
    return {
      country_code: String(p.country_code || '').toUpperCase(),
      country: text(p.country),
      state: text(p.state),
      lga: text(county),
      town: text(town),
      street: text(street),
      formatted: text(p.formatted),
      place_id: text(p.place_id),
      lat: p.lat == null ? '' : String(p.lat),
      lon: p.lon == null ? '' : String(p.lon),
      result_type: text(p.result_type)
    };
  }
  function renderSuggestions(features) {
    if (!suggestions) return;
    suggestions.innerHTML = '';
    (features || []).slice(0, 8).forEach(function (feature, index) {
      var parts = locationParts(feature);
      if (!parts.street || !parts.place_id || parts.country_code !== String(countrySelect.value || '').toUpperCase()) return;
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'fx-location-suggestion'; button.setAttribute('role', 'option');
      button.textContent = parts.formatted || [parts.street, parts.town, parts.state, parts.country].filter(Boolean).join(', ');
      button.addEventListener('click', function () {
        selectedPlace = parts;
        if (byId('signup-state')) byId('signup-state').value = parts.state;
        if (byId('signup-lga')) byId('signup-lga').value = parts.lga;
        if (byId('signup-town')) byId('signup-town').value = parts.town;
        if (byId('signup-street')) byId('signup-street').value = parts.street;
        if (byId('signup-location-place-id')) byId('signup-location-place-id').value = parts.place_id;
        if (byId('signup-location-formatted')) byId('signup-location-formatted').value = parts.formatted;
        if (byId('signup-location-lat')) byId('signup-location-lat').value = parts.lat;
        if (byId('signup-location-lon')) byId('signup-location-lon').value = parts.lon;
        if (searchInput) searchInput.value = parts.formatted;
        suggestions.hidden = true;
        message('Location selected: ' + parts.formatted + '. Your address is private by default.', 'success');
      });
      suggestions.appendChild(button);
    });
    suggestions.hidden = !suggestions.children.length;
    if (!suggestions.children.length) message('No complete street-level result was found. Try a nearby street or a more specific address.', 'info');
  }
  if (searchInput) searchInput.addEventListener('input', function () {
    var query = searchInput.value.trim();
    selectedPlace = null;
    ['signup-state','signup-lga','signup-town','signup-street','signup-location-place-id','signup-location-formatted','signup-location-lat','signup-location-lon'].forEach(function (id) { if (byId(id)) byId(id).value = ''; });
    if (suggestions) { suggestions.innerHTML = ''; suggestions.hidden = true; }
    if (geoTimer) window.clearTimeout(geoTimer);
    if (query.length < 4 || !settings.geo_key || !countrySelect.value) return;
    geoTimer = window.setTimeout(function () {
      var requestId = ++geoRequest;
      var url = 'https://api.geoapify.com/v1/geocode/autocomplete?text=' + encodeURIComponent(query) + '&type=street&format=json&limit=8&lang=en&filter=countrycode:' + encodeURIComponent(countrySelect.value.toLowerCase()) + '&apiKey=' + encodeURIComponent(settings.geo_key);
      fetch(url, { method: 'GET', credentials: 'omit' }).then(function (response) {
        if (!response.ok) throw new Error('The address suggestion service is temporarily unavailable.');
        return response.json();
      }).then(function (body) {
        if (requestId !== geoRequest) return;
        renderSuggestions(body.results || (body.features || []).map(function (f) { return { properties: f.properties, geometry: f.geometry }; }));
      }).catch(function (error) { if (requestId === geoRequest) message(error.message || 'Could not search addresses. Try again.', 'error'); });
    }, 450);
  });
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
    if (!countryCode || !selectedPlace) throw new Error('Choose your country, search for your address and select one of the suggestions.');
    if (selectedPlace.country_code !== countryCode) throw new Error('The selected address does not match the country you chose.');
    if (!selectedPlace.state || !selectedPlace.lga || !selectedPlace.town || !selectedPlace.street) throw new Error('Select an address that includes a state/region, district, town/city and street.');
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
      location_lat: selectedPlace.lat, location_lon: selectedPlace.lon, location_provider: 'geoapify', location_verified: true,
      phone_e164: phone || null, terms_accepted: true, terms_version: String(settings.member_terms_current_version || '2026-12-13-v1'), terms_checksum: String(settings.member_terms_checksum || 'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66').toLowerCase(),
      password: password, confirm_password: password2
    };
  }
  function setLocked(locked) {
    var nodes = form.querySelectorAll('input,select,textarea,button');
    Array.prototype.forEach.call(nodes, function (node) {
      if (node === verifyButton || node === resendButton || node === submit || node === codeInput) return;
      if (node.id === 'remember-device' || node.id === 'signup-retry') return;
      if (node.type === 'hidden') return;
      node.disabled = !!locked;
    });
    if (searchInput) searchInput.disabled = !!locked || !settings.geo_key;
  }
  function invoke(client, name, body) {
    return client.functions.invoke(name, { body: body }).then(function (result) {
      if (result.error) throw result.error;
      var data = result.data || {};
      if (data.error) throw new Error(data.error);
      return data;
    });
  }
  function startSignup(client, data) {
    var body = {};
    Object.keys(data).forEach(function (key) { if (key !== 'password' && key !== 'confirm_password') body[key] = data[key]; });
    return invoke(client, 'signup-email-start', body);
  }
  function sendCode() {
    if (busy) return;
    var data;
    busy = true; setButton(submit, false, 'Sending verification code…'); message('Checking your details and sending a secure email code…', 'info');
    safeClient().then(loadSettings).then(function (loaded) {
      settings = loaded;
      data = validate();
      data.terms_version = String(settings.member_terms_current_version || '2026-12-13-v1');
      data.terms_checksum = String(settings.member_terms_checksum || 'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66').toLowerCase();
      data.password = byId('new-password').value; data.confirm_password = byId('confirm-new-password').value;
      return startSignup(supabaseClient, data);
    }).then(function (result) {
      challengeId = result.challenge_id;
      if (!challengeId) throw new Error('Frnxup did not return an email verification request. Please try again.');
      byId('signup-otp-email').textContent = data.email;
      codeStep.hidden = false;
      setLocked(true);
      setButton(submit, false, 'Verification code sent');
      setButton(verifyButton, true, 'Verify email and create account');
      setButton(resendButton, true, 'Resend code');
      message('A verification code was sent to ' + data.email + '. Your Frnxup account does not exist until the code is verified and the password passes security checks.', 'success');
      if (codeInput) codeInput.focus();
    }).catch(function (e) { message(e.message || 'Could not start email verification.', 'error'); setButton(submit, true, 'Send verification code'); }).then(function () { busy = false; });
  }
  function verifyAndCreate() {
    if (busy) return;
    var code = field('signup-email-code');
    if (!/^\d{6}$/.test(code)) { message('Enter the six-digit code sent to your email.', 'error'); if (codeInput) codeInput.focus(); return; }
    busy = true; setButton(verifyButton, false, 'Verifying…'); message('Verifying your email code…', 'info');
    invoke(supabaseClient, 'signup-email-verify', { challenge_id: challengeId, email_code: code }).then(function (verified) {
      registrationTicket = verified.registration_ticket;
      if (!registrationTicket) throw new Error('Email verification did not return a secure registration ticket.');
      setButton(verifyButton, false, 'Creating account…');
      return invoke(supabaseClient, 'signup-email-complete', {
        registration_ticket: registrationTicket,
        password: byId('new-password').value,
        confirm_password: byId('confirm-new-password').value
      });
    }).then(function (result) {
      if (!result.ok) throw new Error(result.error || 'Frnxup could not complete your registration.');
      message('Your email is verified and your Frnxup account has been created. Sign in to add an optional profile picture and see your welcome greeting.', 'success');
      setButton(verifyButton, false, 'Account created');
      var link = document.createElement('a'); link.href = '/Auth/index.html?registered=1'; link.className = 'button primary full'; link.textContent = 'Continue to sign in';
      codeStep.appendChild(link);
      var all = form.querySelectorAll('input,select,textarea,button'); Array.prototype.forEach.call(all, function (node) { node.disabled = true; });
    }).catch(function (e) { message(e.message || 'Email verification or account creation failed. Your account was not created unless Frnxup confirms success.', 'error'); setButton(verifyButton, true, 'Verify email and create account'); }).then(function () { busy = false; });
  }
  if (form) form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    else event.stopPropagation();
    if (challengeId) { message('Use the verification code below or request a new code.', 'info'); return; }
    sendCode();
  }, true);
  if (verifyButton) verifyButton.addEventListener('click', verifyAndCreate);
  if (resendButton) resendButton.addEventListener('click', function () {
    if (busy) return;
    // A fresh challenge invalidates the previous code. The form data stays in the browser only.
    setLocked(false); codeStep.hidden = true; challengeId = null; sendCode();
  });
  var pass = byId('new-password');
  if (pass) pass.addEventListener('input', function () { passwordStrength(pass.value); });
  safeClient().then(loadSettings).then(function () { message('Complete your details, choose a verified worldwide address suggestion, accept Frnxup’s Terms, then verify your email before the account is created.', 'info'); }).catch(function (e) {
    message(e.message || 'Registration settings could not be loaded. Check your connection and retry.', 'error');
  });
})();
