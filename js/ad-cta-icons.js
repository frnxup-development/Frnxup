(function (window) {
  'use strict';

  var icons = {
    whatsapp: '<path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.1-4a8.2 8.2 0 1 1 15.1-4.3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.1 7.6c.3-.6.6-.6 1-.6h.5c.2 0 .4.1.5.4l.8 1.9c.1.3.1.5-.1.7l-.6.7c-.2.2-.2.4 0 .7.7 1.2 1.7 2.1 3 2.7.3.1.5.1.7-.1l.9-1c.2-.2.4-.3.7-.2l1.8.9c.3.1.4.3.4.5 0 .4-.2 1.4-.8 1.9-.5.5-1.2.7-2 .6-1.1-.2-2.6-.8-4.2-2.2-1.4-1.2-2.4-2.8-2.7-3.8-.3-.9-.1-1.7.1-2.1Z" fill="currentColor"/>',
    instagram: '<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.7" cy="6.5" r="1.2" fill="currentColor"/>',
    tiktok: '<path d="M14.2 3h3c.2 2 1.2 3.5 3.1 4.3v3.1a8.2 8.2 0 0 1-3.2-1.2v6.3a5.5 5.5 0 1 1-5.5-5.5c.4 0 .8 0 1.2.1v3.2a2.4 2.4 0 1 0 1.4 2.2V3Z" fill="currentColor"/>',
    facebook: '<path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.3-1.5 1.6-1.5h1.7V3.7c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.2H7.7V13h2.7v8h3.1Z" fill="currentColor"/>',
    x: '<path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.5L5.5 22H2.4l7.3-8.4L1.9 2h6.5l4.5 6.8L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" fill="currentColor"/>',
    info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 10.8v5.1M12 7.3h.01" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>',
    cart: '<path d="M3 4h2l2.1 10.1a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 1.9-1.4L21 8H6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19" r="1.4" fill="currentColor"/><circle cx="17" cy="19" r="1.4" fill="currentColor"/>',
    userplus: '<circle cx="9" cy="8" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.8 20c.4-3.3 2.5-5.1 6.2-5.1 2 0 3.5.5 4.6 1.6M18 11v7M14.5 14.5h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    phone: '<path d="M7 3.5 4.8 4.7c-1.2.7-1.4 2-.9 3.3 2.1 5.3 6.8 10 12.1 12.1 1.3.5 2.6.3 3.3-.9l1.2-2.2-4.3-3-1.7 1.7a15 15 0 0 1-6.2-6.2l1.7-1.7-3-4.3Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    globe: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17M12 3c2.1 2.3 3 5.3 3 9s-.9 6.7-3 9c-2.1-2.3-3-5.3-3-9s.9-6.7 3-9Z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    download: '<path d="M12 3v11m-4-4 4 4 4-4M4 17v3h16v-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    gamepad: '<path d="M7 8h10a4 4 0 0 1 3.8 5.2l-.8 2.7a2.2 2.2 0 0 1-3.6 1l-2.2-1.8h-4.4l-2.2 1.8a2.2 2.2 0 0 1-3.6-1l-.8-2.7A4 4 0 0 1 7 8Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8 10.5v4m-2-2h4m7-1h.01M18 14h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.2" fill="currentColor"/><rect x="14" y="3" width="7" height="7" rx="1.2" fill="currentColor"/><rect x="3" y="14" width="7" height="7" rx="1.2" fill="currentColor"/><rect x="14" y="14" width="7" height="7" rx="1.2" fill="currentColor"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    message: '<path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4.1-1l-4.4 1 1.1-4.1a8.5 8.5 0 1 1 15.9-4.4Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="m8 12 2.5 2.5L16 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    quote: '<path d="M4 5h16v14H4z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10h3m2 0h3M8 14h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    video: '<rect x="2.5" y="5" width="19" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m10 9 5 3-5 3V9Z" fill="currentColor"/>',
    headphones: '<path d="M3 13v-1a9 9 0 0 1 18 0v1M3 13h4v7H5a2 2 0 0 1-2-2v-5Zm18 0h-4v7h2a2 2 0 0 0 2-2v-5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    heart: '<path d="M20.8 8.8c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 4V3h6v1M8 11h8M8 15l2 2 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    bag: '<path d="M4 8h16l-1 12H5L4 8Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 8V6a4 4 0 0 1 8 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    playstore: '<path d="M5 3.5v17l14-8.5L5 3.5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m5 3.5 9 8.5m-9 8.5 9-8.5" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    gift: '<rect x="3" y="9" width="18" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 6h20v4H2zM12 6v15M12 6H8.5a2.5 2.5 0 1 1 2.2-3.7L12 6Zm0 0h3.5a2.5 2.5 0 1 0-2.2-3.7L12 6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  var options = [
    ['Learn more', 'info'], ['Shop now', 'cart'], ['Sign up', 'userplus'], ['Contact us', 'phone'], ['Visit website', 'globe'],
    ['WhatsApp', 'whatsapp'], ['Instagram', 'instagram'], ['TikTok', 'tiktok'], ['Facebook', 'facebook'], ['Twitter', 'x'],
    ['Install', 'download'], ['Play game', 'gamepad'], ['Use app', 'grid'], ['Apply now', 'briefcase'], ['Download', 'download'],
    ['Book now', 'calendar'], ['Call now', 'phone'], ['Send message', 'message'], ['Get quote', 'quote'], ['Subscribe', 'bell'],
    ['Watch video', 'video'], ['Listen now', 'headphones'], ['Donate now', 'heart'], ['Register', 'clipboard'], ['Order now', 'bag']
  ].map(function (entry) { return { label: entry[0], icon: entry[1] }; });

  var byLabel = {};
  options.forEach(function (item) { byLabel[item.label.toLowerCase()] = item.icon; });

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function iconSvg(label) {
    var key = byLabel[String(label || '').toLowerCase()] || 'info';
    return '<svg class="fx-ad-cta-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + icons[key] + '</svg>';
  }

  function buttonMarkup(label, prefix) {
    var safeLabel = escapeHtml(label || 'Learn more');
    var classPrefix = prefix || 'fx-ad-cta';
    return '<span class="' + classPrefix + '-icon" aria-hidden="true">' + iconSvg(label) + '</span><span class="' + classPrefix + '-label">' + safeLabel + '</span>';
  }

  function validateDestination(label, destination) {
    var value = String(destination || '').trim();
    if (!value) return 'Add an HTTPS destination URL for the selected ad button.';
    var parsed;
    try { parsed = new URL(value); } catch (_) { return 'Enter a valid HTTPS destination URL.'; }
    if (parsed.protocol !== 'https:') return 'Ad destinations must use HTTPS.';
    var host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    var allowed = {
      'whatsapp': ['wa.me', 'whatsapp.com', 'api.whatsapp.com'],
      'instagram': ['instagram.com'],
      'tiktok': ['tiktok.com'],
      'facebook': ['facebook.com', 'fb.com', 'fb.me'],
      'twitter': ['x.com', 'twitter.com']
    }[String(label || '').toLowerCase()];
    if (allowed && !allowed.some(function (domain) { return host === domain || host.endsWith('.' + domain); })) {
      return String(label) + ' needs a destination on ' + allowed.join(' or ') + '.';
    }
    return '';
  }

  window.FXAdCta = {
    options: options,
    iconSvg: iconSvg,
    buttonMarkup: buttonMarkup,
    validateDestination: validateDestination,
    escapeHtml: escapeHtml
  };
})(window);
