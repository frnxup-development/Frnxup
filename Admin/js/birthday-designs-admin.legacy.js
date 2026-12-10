(function () {
  'use strict';
  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var designs = [
    { file: 'birthday-design-01.gif', title: 'Classic birthday surprise', note: 'Photorealistic cake presentation with a warm, intimate feel.' },
    { file: 'birthday-design-02.gif', title: 'Lavender party moment', note: 'Soft balloons and a glowing celebration backdrop.' },
    { file: 'birthday-design-03.gif', title: 'Playful 3D celebration', note: 'A brighter, illustrated style with presents and confetti.' },
    { file: 'birthday-design-04.gif', title: 'Elegant birthday greeting', note: 'A clean greeting-card look with purple floral details.' },
    { file: 'birthday-design-05.gif', title: 'Birthday wishes', note: 'A festive layout with gifts, hearts and birthday lettering.' },
    { file: 'birthday-design-06.gif', title: 'Warm cake celebration', note: 'A softer photographic scene with a candlelit cake.' }
  ];
  var selected = designs[0].file;
  var status = $('#birthday-design-status');
  function esc(value) { return FX.esc(value); }
  function render() {
    $('#birthday-design-grid').innerHTML = designs.map(function (item) {
      return '<label class="birthday-design-card ' + (selected === item.file ? 'is-selected' : '') + '"><input type="radio" name="birthday-design" value="' + esc(item.file) + '" ' + (selected === item.file ? 'checked' : '') + '><img src="../Asset/celebrations/' + esc(item.file) + '" alt="' + esc(item.title) + ' animated preview"><b>' + esc(item.title) + '</b><small>' + esc(item.note) + '</small></label>';
    }).join('');
  }
  function load() {
    return FX.loadUser().then(function () {
      if (!FX.user) throw new Error('Sign in as an administrator.');
      return FX.admin('verify_access');
    }).then(function (access) {
      if (!access || !access.ok || !access.staff_session_valid || ['owner','admin'].indexOf(access.role) < 0) throw new Error('Only a signed-in owner or administrator can manage birthday designs.');
      return FX.client.from('frnxup_event_settings').select('birthday_banner_design').eq('singleton', true).single();
    }).then(function (result) {
      if (result.error) throw result.error;
      selected = result.data && result.data.birthday_banner_design || designs[0].file;
      if (!designs.some(function (item) { return item.file === selected; })) selected = designs[0].file;
      render();
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    load().catch(function (error) {
      $('#birthday-design-grid').innerHTML = '<p class="sub">' + esc(error && error.message || 'Birthday banner settings could not be loaded.') + '</p>';
    });
    $('#birthday-design-grid').addEventListener('change', function (event) {
      var input = event.target.closest('input[name="birthday-design"]');
      if (input) { selected = input.value; render(); }
    });
    $('#birthday-design-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var button = $('#birthday-design-save');
      button.disabled = true;
      status.textContent = 'Saving…';
      FX.client.from('frnxup_event_settings').update({ birthday_banner_design: selected, updated_by: FX.user.id, updated_at: new Date().toISOString() }).eq('singleton', true).select('birthday_banner_design').single().then(function (result) {
        if (result.error) throw result.error;
        selected = result.data.birthday_banner_design;
        status.textContent = 'Saved. The Birthday page will now display this design.';
        if (window.FX && FX.toast) FX.toast('Birthday banner design updated.');
        render();
      }).catch(function (error) {
        status.textContent = error && error.message || 'The banner design could not be saved.';
      }).then(function () { button.disabled = false; });
    });
  });
})();
