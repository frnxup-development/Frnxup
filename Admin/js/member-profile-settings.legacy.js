(function(){
  'use strict';
  var numbers=[
    ['member_minimum_age','Minimum signup age','Applicants must be older than this age. The minimum cannot be below 10.',10,99,10],
    ['member_max_linked_emails','Maximum linked email addresses','Includes the primary sign-in email. Maximum is 10.',1,10,10],
    ['member_username_cooldown_days','Username change cooldown (days)','Server-enforced waiting period between username changes.',1,365,30],
    ['member_password_min_length','Minimum password length','Passwords must also contain uppercase, lowercase, a number and a symbol.',12,64,12]
  ];
  var flags=[
    ['member_require_phone_on_signup','Require phone at signup','When off, members can add and verify a phone later.'],
    ['member_allow_other_name','Allow optional other name','Controls the optional other-name field.'],
    ['member_allow_public_name','Enable public name visibility','Master switch for first and surname visibility.'],
    ['member_allow_public_first_name','Allow public first names','Members may choose public or private.'],
    ['member_allow_public_surname','Allow public surnames','Members may choose public or private.'],
    ['member_allow_public_email','Allow public email visibility','Email is private by default and public display remains opt-in.'],
    ['member_birthday_announcements_enabled','Enable birthday announcements','Uses private birth dates and each member’s birthday audience settings.'],
    ['member_country_events_enabled','Enable country-specific celebrations','Uses the member’s saved country preference.'],
    ['member_profile_photo_onboarding_enabled','Show first-login profile photo step','Members may upload a picture or skip.'],
    ['member_welcome_enabled','Show first-login welcome greeting','Shows the welcome screen after the optional photo step.']
  ];
  var strings=[
    ['member_terms_current_version','Current Terms version','Change this whenever the legal Terms document is updated. A new version forces fresh acceptance.',80,'2026-12-13-v1'],
    ['member_terms_checksum','Current Terms SHA-256 checksum','Must match the exact Legal/terms.html file. Update this together with the Terms version whenever the legal document changes.',64,'a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66'],
    ['member_geocoding_public_key','Geoapify browser key','Public key used for address suggestions. Restrict it to your Frnxup website domain.',200,''],
    ['member_welcome_message','Welcome greeting message','Text displayed on the first-login welcome screen.',500,'Welcome to Frnxup! Your world. Your friends. Your stories. Connect, express, discover communities and rise together.']
  ];
  var box=document.getElementById('member-profile-settings');
  function el(tag,cls,text){var node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node;}
  function card(label,description){var d=el('div','member-setting');d.appendChild(el('b','',label));d.appendChild(el('small','',description));return d;}
  function makeNumber(d){var input=document.createElement('input');input.type='number';input.min=String(d[3]);input.max=String(d[4]);input.step='1';input.value=String(d[5]);input.setAttribute('data-key',d[0]);input.setAttribute('aria-label',d[1]);d._input=input;var c=card(d[1],d[2]);c.appendChild(input);return c;}
  function makeFlag(d,value){var input=document.createElement('input');input.type='checkbox';input.checked=value!==false;input.setAttribute('data-key',d[0]);input.setAttribute('aria-label',d[1]);var c=card(d[1],d[2]);c.appendChild(input);return c;}
  function makeString(d,value){var input=d[0]==='member_welcome_message'?document.createElement('textarea'):document.createElement('input');if(input.tagName==='INPUT')input.type='text';input.maxLength=d[3];input.value=value==null?d[4]:String(value);input.setAttribute('data-key',d[0]);input.setAttribute('aria-label',d[1]);if(d[0]==='member_geocoding_public_key')input.autocomplete='off';var c=card(d[1],d[2]);c.appendChild(input);return c;}
  function status(text){var s=document.getElementById('member-setting-status');if(s)s.textContent=text;}
  function save(input){var key=input.getAttribute('data-key');var value=input.type==='checkbox'?input.checked:(input.type==='number'?Number(input.value):input.value.trim());if(input.type==='number'&&(!isFinite(value)||Math.floor(value)!==value||value<Number(input.min)||value>Number(input.max))){status('Enter a whole number from '+input.min+' to '+input.max+'.');return;}
    input.disabled=true;window.FX.admin('set_member_profile_setting',{key:key,value:value}).then(function(){status(key==='member_geocoding_public_key'?'Geoapify key saved. Add the separate server API key to Supabase Secrets.':'Saved '+key.replace(/_/g,' ')+'.');}).catch(function(error){if(input.type==='checkbox')input.checked=!input.checked;status(error&&error.message||'Could not save this setting.');}).then(function(){input.disabled=false;});}
  function load(){return window.FX.loadUser().then(function(){return window.FX.admin('verify_access');}).then(function(access){if(!access||!access.ok||['owner','admin'].indexOf(access.role)===-1)throw new Error('Active administrator permission required.');return window.FX.admin('get_member_profile_settings');}).then(function(result){var values=result.settings||{};box.innerHTML='';var locationRule=card('Mandatory worldwide address verification','Country, state/province, local government/district, town/city and street are required for every signup. The address must be selected from Geoapify suggestions and verified by the server. This security requirement cannot be disabled.');locationRule.className+=' member-setting member-setting-info';box.appendChild(locationRule);numbers.forEach(function(d){var v=values[d[0]];var row=d.slice();row[5]=v===undefined?d[5]:v;box.appendChild(makeNumber(row));});flags.forEach(function(d){box.appendChild(makeFlag(d,values[d[0]]));});strings.forEach(function(d){box.appendChild(makeString(d,values[d[0]]));});Array.prototype.forEach.call(box.querySelectorAll('[data-key]'),function(input){input.addEventListener('change',function(){save(input);});});status('Settings loaded.');}).catch(function(error){box.textContent=error.message||'Could not load settings.';status(box.textContent);});}
  document.addEventListener('DOMContentLoaded',function(){load();var button=document.getElementById('admin-refresh');if(button)button.addEventListener('click',load);});
  window.refreshMemberProfileAdmin=load;
})();
