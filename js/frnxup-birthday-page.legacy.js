(function () {
  'use strict';
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var birthdays = [];
  var selectedRecipient = '';
  var selectedMonth = null;
  var heroFallback = '/Asset/celebrations/birthday-design-01.gif';
  var featured = $('#fx-birthday-featured');
  var upcomingHost = $('#fx-upcoming-birthdays');
  var monthHost = $('#fx-month-birthdays');
  var wishForm = $('#fx-birthday-top-wish');

  function escape(value) {
    return window.FX && FX.esc ? FX.esc(value) : String(value || '').replace(/[&<>"']/g, function (c) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);
    });
  }
  function firstName(name) { return String(name || 'friend').trim().split(/\s+/)[0] || 'friend'; }
  function profileUrl(row) { return '/Dashboard/profile.html?id=' + encodeURIComponent(row.user_id); }
  function dateText(row) {
    if (row.birthday_label) return row.birthday_label;
    var day = Number(row.birthday_day) || 1;
    var month = months[(Number(row.birthday_month) || 1) - 1];
    return day + ' ' + month;
  }
  function avatarHtml(row, sizeClass) {
    var content = row.avatar_url ? '<img src="' + escape(row.avatar_url) + '" alt="">' : escape(firstName(row.display_name || row.username).slice(0, 1).toUpperCase());
    return '<a class="fx-birthday-avatar ' + (sizeClass || '') + '" href="' + profileUrl(row) + '" aria-label="Open ' + escape(row.display_name || row.username || 'friend') + '\'s profile">' + content + '</a>';
  }
  function messengerIcon() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 2.7C8.2 2.7 2 8.4 2 15.5c0 3.9 1.8 7.3 4.8 9.6v4.2l4.4-2.4c1.5.5 3.1.8 4.8.8 7.8 0 14-5.7 14-12.2S23.8 2.7 16 2.7Z"/><path fill="#fff" d="m8.2 19.1 6.1-6.4 3.2 2.6 6.2-3.6-6.1 6.5-3.1-2.6z"/></svg>';
  }
  function messengerButton(row, isToday) {
    return '<button type="button" class="fx-birthday-messenger ' + (isToday ? 'is-today' : '') + '" data-open-birthday-chat="' + escape(row.user_id) + '" aria-label="Message ' + escape(row.display_name || row.username || 'friend') + '">' + messengerIcon() + '</button>';
  }
  function personRow(row, compact) {
    var name = row.display_name || row.username || 'Frnxup friend';
    var selectable = ' class="fx-birthday-person-name is-selectable" role="button" tabindex="0" data-select-birthday="' + escape(row.user_id) + '"';
    var size = compact ? 'fx-birthday-compact-avatar' : '';
    return '<article class="fx-birthday-person" data-birthday-person="' + escape(row.user_id) + '">' +
      avatarHtml(row, size) +
      '<div class="fx-birthday-person-copy"><span' + selectable + '>' + escape(name) + '</span><span class="fx-birthday-person-date">' + escape(dateText(row)) + '</span></div>' +
      messengerButton(row, false) +
    '</article>';
  }
  function getRow(id) { return birthdays.find(function (row) { return String(row.user_id) === String(id); }) || null; }

  function setHero(path) {
    var hero = $('#fx-birthday-hero-gif');
    if (!hero) return;
    var chosen = String(path || '');
    if (!/^\/Asset\/celebrations\/birthday-design-0[1-6]\.gif$/.test(chosen)) chosen = heroFallback;
    hero.onerror = function () { hero.onerror = null; hero.src = heroFallback; };
    hero.src = chosen;
  }

  function renderFeatured() {
    var row = getRow(selectedRecipient);
    if (!row && birthdays.length) {
      row = birthdays.find(function (person) { return Number(person.days_until) === 0; }) || birthdays[0];
      selectedRecipient = String(row.user_id);
    }
    if (!row) {
      featured.innerHTML = '<div class="fx-birthday-empty">No friends have shared a birthday with you yet. When a friend makes their birthday visible to friends, they will appear here.</div>';
      wishForm.hidden = true;
      return;
    }
    var name = row.display_name || row.username || 'Frnxup friend';
    var age = Number.isFinite(Number(row.age)) && row.age !== null && row.age !== '' ? '<span class="fx-birthday-age">' + escape(row.age) + ' years old</span>' : '';
    var isToday = Number(row.days_until) === 0;
    featured.innerHTML = '<div class="fx-birthday-featured-row">' + avatarHtml(row) +
      '<div class="fx-birthday-person-copy"><a class="fx-birthday-person-name" href="' + profileUrl(row) + '">' + escape(name) + '</a>' + age + '</div>' +
      messengerButton(row, isToday) + '</div>';
    var select = $('#fx-birthday-recipient');
    select.innerHTML = birthdays.map(function (person) {
      var personName = person.display_name || person.username || 'Frnxup friend';
      return '<option value="' + escape(person.user_id) + '" ' + (String(person.user_id) === String(selectedRecipient) ? 'selected' : '') + '>' + escape(personName) + (Number(person.days_until) === 0 ? ' · Today' : ' · ' + escape(dateText(person))) + '</option>';
    }).join('');
    $('#fx-birthday-message').value = 'Happy birthday, ' + firstName(name) + '! 🎉';
    $('#fx-birthday-recipient').parentElement.hidden = birthdays.length < 2;
    wishForm.hidden = false;
  }

  function renderUpcoming() {
    var upcoming = birthdays.filter(function (row) { return Number(row.days_until) > 0; }).slice(0, 5);
    $('#fx-upcoming-count').textContent = String(upcoming.length);
    upcomingHost.innerHTML = upcoming.length ? upcoming.map(function (row) { return personRow(row, false); }).join('') : '<div class="fx-birthday-empty">No upcoming birthdays were found. Friends’ birthdays will appear here when they are shared with you.</div>';
  }

  function renderMonthResults() {
    if (selectedMonth === null) {
      monthHost.hidden = true;
      monthHost.innerHTML = '';
      return;
    }
    var rows = birthdays.filter(function (row) { return Number(row.birthday_month) === selectedMonth; });
    monthHost.hidden = false;
    monthHost.innerHTML = '<h3 class="fx-birthday-month-result-title">Birthdays in ' + months[selectedMonth - 1] + '</h3>' +
      (rows.length ? rows.map(function (row) { return personRow(row, true); }).join('') : '<div class="fx-birthday-empty">No visible friend birthdays in ' + months[selectedMonth - 1] + '.</div>');
  }

  function renderMonths() {
    var host = $('#fx-birthday-months');
    host.innerHTML = months.map(function (month, index) {
      var number = index + 1;
      return '<button type="button" class="fx-birthday-month" data-birthday-month="' + number + '" aria-pressed="' + (selectedMonth === number ? 'true' : 'false') + '">' + month + '</button>';
    }).join('');
  }

  function renderAll() {
    renderFeatured();
    renderUpcoming();
    renderMonthResults();
    renderMonths();
  }

  function loadAvatars(rows) {
    return Promise.all(rows.map(function (row) {
      if (!row.avatar_path || !FX.mediaUrl) return Promise.resolve('');
      return FX.mediaUrl(row.avatar_path).then(function (url) { return url || ''; }).catch(function () { return ''; });
    })).then(function (urls) {
      rows.forEach(function (row, index) { row.avatar_url = urls[index] || ''; });
      return rows;
    });
  }

  function loadBirthdays() {
    featured.innerHTML = '<div class="fx-birthday-loading">Loading friends’ birthdays…</div>';
    upcomingHost.innerHTML = '<div class="fx-birthday-loading">Loading upcoming birthdays…</div>';
    var dataRequest = FX.client.rpc('frnxup_get_friend_birthdays_mobile', { p_days: 366, p_month: null }).then(function (result) {
      if (!result.error) return result.data || [];
      // The fallback keeps the visual page usable until the optional age-aware
      // function migration is applied; it still honours the original privacy RPC.
      return FX.client.rpc('frnxup_get_friend_birthdays', { p_days: 366, p_month: null }).then(function (fallback) {
        if (fallback.error) throw fallback.error;
        return fallback.data || [];
      });
    });
    return Promise.all([dataRequest, FX.client.rpc('frnxup_get_birthday_banner_design')]).then(function (results) {
      birthdays = results[0] || [];
      var banner = results[1];
      if (banner && banner.error) console.warn('Birthday design preference unavailable; using the default banner.', banner.error.message);
      return loadAvatars(birthdays).then(function () {
        setHero(banner && !banner.error ? banner.data : heroFallback);
        selectedRecipient = String((birthdays.find(function (row) { return Number(row.days_until) === 0; }) || birthdays[0] || {}).user_id || '');
        renderAll();
      });
    });
  }

  function sendWish(event) {
    event.preventDefault();
    var row = getRow(selectedRecipient);
    var input = $('#fx-birthday-message');
    var button = $('#fx-birthday-post-button');
    var message = input.value.trim();
    if (!row) { if (FX.toast) FX.toast('Choose a friend whose birthday is visible to you.'); return; }
    if (!message) { if (FX.toast) FX.toast('Write a birthday message first.'); input.focus(); return; }
    button.disabled = true;
    button.textContent = 'Posting…';
    FX.client.rpc('frnxup_send_birthday_wish', { p_friend_id: row.user_id, p_message: message }).then(function (result) {
      if (result.error) throw result.error;
      button.textContent = 'Posted ✓';
      if (FX.toast) FX.toast('Your birthday wish is on the Live Feed and your friend’s timeline.');
    }).catch(function (error) {
      button.disabled = false;
      button.textContent = 'Post';
      if (FX.toast) FX.toast(error && error.message || 'Your birthday wish could not be published.');
    });
  }

  function openMessenger(userId, button) {
    if (!userId) return;
    button.disabled = true;
    FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: [userId] }).then(function (result) {
      if (result.error) throw result.error;
      if (!result.data) throw new Error('The conversation could not be opened.');
      location.href = '/Messages/chat.html?id=' + encodeURIComponent(result.data);
    }).catch(function (error) {
      button.disabled = false;
      if (FX.toast) FX.toast(error && error.message || 'Messages could not be opened.');
    });
  }

  function selectBirthday(userId) {
    var row = getRow(userId);
    if (!row) return;
    selectedRecipient = String(row.user_id);
    renderFeatured();
    var input = $('#fx-birthday-message');
    input.focus();
    var y = wishForm.getBoundingClientRect().top + window.pageYOffset - 85;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  document.addEventListener('DOMContentLoaded', function () {
    $('#fx-birthday-top-wish').addEventListener('submit', sendWish);
    $('#fx-birthday-recipient').addEventListener('change', function () {
      selectedRecipient = this.value;
      renderFeatured();
    });
    $('#fx-birthday-months').addEventListener('click', function (event) {
      var button = event.target.closest('[data-birthday-month]');
      if (!button) return;
      selectedMonth = Number(button.getAttribute('data-birthday-month'));
      renderMonthResults();
      renderMonths();
    });
    document.addEventListener('click', function (event) {
      var chat = event.target.closest('[data-open-birthday-chat]');
      if (chat) { event.preventDefault(); openMessenger(chat.getAttribute('data-open-birthday-chat'), chat); return; }
      var select = event.target.closest('[data-select-birthday]');
      if (select) { event.preventDefault(); selectBirthday(select.getAttribute('data-select-birthday')); }
      var scroll = event.target.closest('[data-month-scroll]');
      if (scroll) {
        var scroller = $('#fx-birthday-months');
        scroller.scrollBy({ left: scroll.getAttribute('data-month-scroll') === 'left' ? -250 : 250, behavior: 'smooth' });
      }
    });
    document.addEventListener('keydown', function (event) {
      var select = event.target.closest('[data-select-birthday]');
      if (select && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault(); selectBirthday(select.getAttribute('data-select-birthday'));
      }
    });
    FX.loadUser().then(function () {
      if (!FX.user) {
        location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
        return;
      }
      return loadBirthdays();
    }).catch(function (error) {
      featured.innerHTML = '<div class="fx-birthday-empty">' + escape(error && error.message || 'Birthdays could not be loaded. Please refresh the page.') + '</div>';
      upcomingHost.innerHTML = '';
      wishForm.hidden = true;
    });
  });
})();
