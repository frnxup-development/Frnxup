/* Frnxup public browser configuration.
   This file may contain the Supabase project URL and publishable/anon key only.
   NEVER put a service_role key or any secret key in browser code. */
window.FRNXUP_CONFIG = {
    SUPABASE_URL: 'https://khdlqqchxjtkzcvzzuud.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_i1e2AOJxhFqJlAQaTJ6vzQ_FTo9qQLe',
    SITE_NAME: 'Frnxup',
    MEDIA_BUCKET: 'frnxup-media',
    // Optional WebRTC ICE servers. Use short-lived TURN credentials from a secure backend; never hard-code permanent secrets here.
    RTC_ICE_SERVERS: [],
    // Public Meta App ID only. Never add META_APP_SECRET or Supabase service keys here.
    FACEBOOK_APP_ID: 'YOUR_META_APP_ID',
    FACEBOOK_GRAPH_VERSION: 'v27.0'
};
// Load the same saved-language layer throughout the public Frnxup site. Admin
// routes are excluded by the language layer itself, and no header selector is added.
(function () {
    if (!document || /^\/Admin(?:\/|$)/i.test(location.pathname))
        return;
    if (document.querySelector('script[data-frnxup-language-layer]'))
        return;
    var current = document.currentScript;
    var base = (current === null || current === void 0 ? void 0 : current.src) || new URL('js/config.js', location.origin).href;
    var script = document.createElement('script');
    script.src = new URL('language.js?v=20261204-language-fullpage-v3', base).href;
    script.async = false;
    script.dataset.frnxupLanguageLayer = '';
    document.head.appendChild(script);
})();
