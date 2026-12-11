/* Frnxup Supabase SDK loader for older browsers and restricted CDN networks.
   ES5-only and parser-blocking: this file is loaded as a normal script tag so
   document.write keeps the SDK ahead of config.js/core.js on every page. */
(function (window, document) {
  'use strict';

  function hasSupabase() {
    return !!(window.supabase && typeof window.supabase.createClient === 'function');
  }

  function showLoadNotice() {
    if (!document.body || document.getElementById('fx-supabase-load-notice')) return;
    var notice = document.createElement('div');
    notice.id = 'fx-supabase-load-notice';
    notice.setAttribute('role', 'alert');
    notice.style.cssText = 'position:relative;z-index:99999;margin:10px;padding:12px 15px;border:1px solid #d9c9e8;border-radius:12px;background:#f7f1fc;color:#33233f;font:13px/1.5 Arial,sans-serif;';
    notice.innerHTML = '<strong>Frnxup could not start its secure connection.</strong><br>Please check your internet connection and allow access to jsDelivr or unpkg. When using an older browser, update Microsoft Edge or open Frnxup in a current browser. Your account settings have not been changed.';
    document.body.insertBefore(notice, document.body.firstChild);
  }

  function fail(message) {
    window.FRNXUP_SUPABASE_LOAD_ERROR = message;
    if (document.readyState === 'loading' && document.addEventListener) {
      document.addEventListener('DOMContentLoaded', showLoadNotice, false);
    } else {
      showLoadNotice();
    }
  }

  if (hasSupabase()) return;

  // Supabase's browser client needs Promise, Fetch and URL. Do not let a missing
  // browser API crash core.js and masquerade as a missing Frnxup project config.
  if (!window.Promise || !window.fetch || !window.URL) {
    fail('This browser is missing a required networking feature (Promise, Fetch or URL).');
    return;
  }

  function writeExternal(url) {
    document.write('<script src="' + url + '"><' + '/script>');
  }

  function writeFallbackGuard(url) {
    // The generated guard runs after the previous parser-blocking SDK script.
    // If that script failed to download or parse, the next CDN/version is tried
    // before the page continues to config.js and core.js.
    var guard = 'if(!(window.supabase&&typeof window.supabase.createClient==="function")){' +
      'document.write(\'<script src="' + url + '"><\'+\'/script>\');' +
      '}';
    document.write('<script>' + guard + '<' + '/script>');
  }

  writeExternal('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0');
  writeFallbackGuard('https://unpkg.com/@supabase/supabase-js@2.120.0/dist/umd/supabase.js');
  // A lower, still-v2 release is a compatibility fallback for older Edge builds.
  writeFallbackGuard('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.78.0/dist/umd/supabase.js');
  writeFallbackGuard('https://unpkg.com/@supabase/supabase-js@2.78.0/dist/umd/supabase.js');

  var finalGuard = 'if(!(window.supabase&&typeof window.supabase.createClient==="function")){' +
    'window.FRNXUP_SUPABASE_LOAD_ERROR="The secure Supabase browser library could not be loaded from the available CDNs.";' +
    '(function(){function show(){if(!document.body||document.getElementById("fx-supabase-load-notice"))return;' +
    'var n=document.createElement("div");n.id="fx-supabase-load-notice";n.setAttribute("role","alert");' +
    'n.style.cssText="position:relative;z-index:99999;margin:10px;padding:12px 15px;border:1px solid #d9c9e8;border-radius:12px;background:#f7f1fc;color:#33233f;font:13px/1.5 Arial,sans-serif;";' +
    'n.innerHTML="<strong>Frnxup could not start its secure connection.</strong><br>Please check your internet connection and allow access to jsDelivr or unpkg. When using an older browser, update Microsoft Edge or open Frnxup in a current browser. Your account settings have not been changed.";' +
    'document.body.insertBefore(n,document.body.firstChild);}if(document.readyState==="loading"&&document.addEventListener){document.addEventListener("DOMContentLoaded",show,false);}else{show();}})();' +
    '}';
  document.write('<script>' + finalGuard + '<' + '/script>');
})(window, document);
