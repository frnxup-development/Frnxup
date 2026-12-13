/* Separate, first-login Frnxup profile-photo and welcome pages. */
(function () {
  'use strict';
  var step = document.body && document.body.getAttribute('data-frnxup-onboarding-step');
  if (!step) return;
  function $(id) { return document.getElementById(id); }
  function note(id, text, kind) { var n = $(id); if (n) { n.textContent = text || ''; n.setAttribute('data-kind', kind || 'info'); } }
  function show(n) { if (n) n.hidden = false; }
  function safeNext() {
    var raw = '/index.html';
    try { raw = new URLSearchParams(location.search).get('next') || raw; } catch (e) {}
    try { var u = new URL(raw, location.origin); if (u.origin !== location.origin || u.pathname.indexOf('/Auth/') === 0 || u.pathname.indexOf('/Admin/') === 0) return '/index.html'; return u.pathname + u.search + u.hash; }
    catch (e2) { return '/index.html'; }
  }
  function complete(skipped, welcomeSeen, photoCompleted) {
    return FX.client.rpc('frnxup_complete_member_onboarding', {
      p_profile_photo_skipped: !!skipped,
      p_welcome_seen: !!welcomeSeen,
      p_profile_photo_completed: !!photoCompleted
    }).then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function goWelcome() { location.replace('/Auth/welcome.html?next=' + encodeURIComponent(next)); }
  function finish() { location.replace(next || '/index.html'); }
  var next = safeNext(), user = null, row = null;
  var settings = { member_profile_photo_onboarding_enabled: true, member_welcome_enabled: true, member_welcome_message: 'Welcome to Frnxup! Your world. Your friends. Your stories. Connect, express, discover communities and rise together.' };
  var busy = false, fileInput = $('fx-onboarding-photo'), preview = $('fx-onboarding-preview');
  function loadContext() {
    if (!window.FX || !FX.client || typeof FX.loadUser !== 'function') throw new Error('Frnxup account services could not load. Reload this page.');
    return FX.loadUser().then(function (u) {
      if (!u) { location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search)); return null; }
      user = u;
      return Promise.all([
        FX.client.from('frnxup_member_onboarding').select('profile_photo_skipped,profile_photo_completed,welcome_seen,completed_at').eq('user_id', user.id).maybeSingle(),
        FX.client.from('site_settings').select('key,value').in('key', ['member_profile_photo_onboarding_enabled','member_welcome_enabled','member_welcome_message']),
        FX.client.from('profiles').select('avatar_path,avatar_url').eq('id', user.id).maybeSingle()
      ]);
    }).then(function (results) {
      if (!results) return null;
      if (results[0].error) throw results[0].error;
      if (results[2].error) throw results[2].error;
      row = results[0].data;
      (results[1].data || []).forEach(function (x) { settings[x.key] = x.value; });
      settings.member_profile_photo_onboarding_enabled = settings.member_profile_photo_onboarding_enabled !== false;
      settings.member_welcome_enabled = settings.member_welcome_enabled !== false;
      if (!row || row.completed_at) { finish(); return null; }
      return results[2].data || {};
    });
  }
  function initPhoto() {
    loadContext().then(function (profile) {
      if (!profile) return;
      var done = row.profile_photo_completed === true || row.profile_photo_skipped === true || !!(profile.avatar_path || profile.avatar_url);
      if (done || !settings.member_profile_photo_onboarding_enabled) {
        return complete(!!row.profile_photo_skipped, false, done || !settings.member_profile_photo_onboarding_enabled).then(goWelcome);
      }
      show($('fx-photo-step'));
    }).catch(function (e) { note('fx-onboarding-photo-msg', e.message || 'Could not load your profile photo step.', 'error'); show($('fx-photo-step')); });
  }
  function initWelcome() {
    loadContext().then(function (profile) {
      if (!profile) return;
      var photoDone = row.profile_photo_completed === true || row.profile_photo_skipped === true || !settings.member_profile_photo_onboarding_enabled;
      if (!photoDone) { location.replace('/Auth/profile-picture.html?next=' + encodeURIComponent(next)); return; }
      if (!settings.member_welcome_enabled) return complete(!!row.profile_photo_skipped, true, true).then(finish);
      var welcome = String(settings.member_welcome_message || '').trim();
      if ($('fx-welcome-message')) $('fx-welcome-message').textContent = welcome || 'Welcome to Frnxup! Your world. Your friends. Your stories. Connect, express, discover communities and rise together.';
      show($('fx-welcome-step'));
    }).catch(function (e) { note('fx-onboarding-welcome-msg', e.message || 'Could not load your welcome page.', 'error'); show($('fx-welcome-step')); });
  }
  if (step === 'photo') initPhoto(); else initWelcome();
  if (fileInput) fileInput.addEventListener('change', function () {
    var file = fileInput.files && fileInput.files[0]; if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type) || file.size > 5 * 1024 * 1024) { fileInput.value = ''; note('fx-onboarding-photo-msg', 'Choose a JPG, PNG, WebP or GIF image no larger than 5 MB.', 'error'); return; }
    try { var url = URL.createObjectURL(file); preview.onload = function () { try { URL.revokeObjectURL(url); } catch (e) {} }; preview.src = url; preview.hidden = false; if ($('fx-onboarding-avatar-fallback')) $('fx-onboarding-avatar-fallback').hidden = true; } catch (e) { note('fx-onboarding-photo-msg', 'The selected image could not be previewed.', 'error'); }
  });
  if ($('fx-onboarding-upload')) $('fx-onboarding-upload').addEventListener('click', function () {
    if (busy) return; var file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) { note('fx-onboarding-photo-msg', 'Choose a picture or select Skip for now.', 'error'); return; }
    busy = true; $('fx-onboarding-upload').disabled = true; $('fx-onboarding-upload').textContent = 'Uploading…';
    FX.upload(file, 'avatars').then(function (path) {
      return FX.client.from('profiles').update({ avatar_path: path }).eq('id', user.id).then(function (r) { if (r.error) throw r.error; return path; });
    }).then(function () { return complete(false, false, true); }).then(goWelcome).catch(function (e) { note('fx-onboarding-photo-msg', e.message || 'Profile picture upload failed.', 'error'); }).then(function () { busy = false; if ($('fx-onboarding-upload')) { $('fx-onboarding-upload').disabled = false; $('fx-onboarding-upload').textContent = 'Upload profile picture'; } });
  });
  if ($('fx-onboarding-skip')) $('fx-onboarding-skip').addEventListener('click', function () {
    if (busy) return; busy = true; $('fx-onboarding-skip').disabled = true;
    complete(true, false, true).then(goWelcome).catch(function (e) { note('fx-onboarding-photo-msg', e.message || 'Could not save your choice.', 'error'); }).then(function () { busy = false; $('fx-onboarding-skip').disabled = false; });
  });
  if ($('fx-onboarding-enter')) $('fx-onboarding-enter').addEventListener('click', function () {
    if (busy) return; busy = true; $('fx-onboarding-enter').disabled = true; $('fx-onboarding-enter').textContent = 'Opening Frnxup…';
    complete(!!(row && row.profile_photo_skipped), true, true).then(finish).catch(function (e) { note('fx-onboarding-welcome-msg', e.message || 'Could not finish onboarding.', 'error'); $('fx-onboarding-enter').disabled = false; $('fx-onboarding-enter').textContent = 'Enter Frnxup'; busy = false; });
  });
})();
