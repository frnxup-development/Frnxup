(function () {
  'use strict';
  function queryValue(name) {
    var q = String(window.location.search || '').replace(/^\?/, '').split('&');
    for (var i = 0; i < q.length; i++) {
      var pair = q[i].split('=');
      if (decodeURIComponent(pair[0] || '') === name) return decodeURIComponent((pair[1] || '').replace(/\+/g, ' '));
    }
    return '';
  }
  function usernameFromHandle(handle) {
    return String(handle || '').replace(/^\s*@/, '').trim();
  }
  document.addEventListener('DOMContentLoaded', function () {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var handle = document.getElementById('profile-handle');
      var name = document.getElementById('profile-name');
      var meta = document.getElementById('profile-meta');
      var id = queryValue('id') || (window.FX && FX.user ? FX.user.id : '');
      if (!window.FX || !FX.client || !id || !handle || !name || !handle.textContent) {
        if (tries > 40) clearInterval(timer);
        return;
      }
      clearInterval(timer);
      /* Fail closed: if the privacy RPC is unavailable, show the username, not a cached full name. */
      var username = usernameFromHandle(handle.textContent);
      name.textContent = username || 'Frnxup member';
      FX.client.rpc('frnxup_get_public_member_identity', { p_profile_id: id }).then(function (r) {
        if (r.error || !r.data || !r.data.length) return;
        var d = r.data[0];
        var parts = [];
        if (d.first_name) parts.push(d.first_name);
        if (d.surname) parts.push(d.surname);
        name.textContent = parts.length ? parts.join(' ') : (username || 'Frnxup member');
        if (d.email && meta) {
          var chip = document.createElement('span');
          chip.className = 'tag';
          chip.textContent = 'Email: ' + d.email;
          meta.appendChild(document.createTextNode(meta.textContent ? ' · ' : ' '));
          meta.appendChild(chip);
        }
      }).catch(function (e) {
        if (window.console && console.warn) console.warn('Public member identity unavailable', e);
      });
    }, 250);
  });
})();
