(() => {
  const SIZE_OPTIONS = [15,16,17,18,20,22];
  const FONT_OPTIONS = ['System Default','Inter','Manrope','Poppins','Nunito Sans','Open Sans'];
  const STORAGE = 'frnxup:appearance:v1';
  const CELEBRATION_STORAGE = 'frnxup:celebrations:v1';
  const fontStacks = {
    'System Default':'system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
    Inter:'Inter,Arial,sans-serif', Manrope:'Manrope,Arial,sans-serif', Poppins:'Poppins,Arial,sans-serif',
    'Nunito Sans':'"Nunito Sans",Arial,sans-serif', 'Open Sans':'"Open Sans",Arial,sans-serif'
  };
  function apply(size,family) {
    const px = SIZE_OPTIONS.includes(Number(size)) ? Number(size) : 16;
    const name = FONT_OPTIONS.includes(family) ? family : 'Manrope';
    document.documentElement.style.setProperty('--fx-font-size', `${px}px`);
    document.documentElement.style.setProperty('--fx-font-scale', String(px / 16));
    document.documentElement.style.setProperty('--fx-font-family', fontStacks[name]);
    document.documentElement.dataset.fxFontFamily = name;
    document.documentElement.dataset.fxFontSize = String(px);
  }
  window.applyFrnxupPreferences = apply;
  try { const cached = JSON.parse(localStorage.getItem(STORAGE) || 'null'); if (cached) apply(cached.font_size,cached.font_family); } catch (_) {}
  document.addEventListener('DOMContentLoaded', async () => {
    if (!window.FX?.client) return;
    try {
      await FX.loadUser();
      if (!FX.user) return;
      const {data,error} = await FX.client.from('frnxup_user_preferences').select('font_size,font_family,event_animations_enabled').eq('user_id',FX.user.id).maybeSingle();
      if (!error && data) {
        apply(data.font_size,data.font_family);
        localStorage.setItem(STORAGE,JSON.stringify(data));
        localStorage.setItem(CELEBRATION_STORAGE,JSON.stringify({event_animations_enabled:data.event_animations_enabled!==false}));
      }
    } catch (_) { /* Keep cached/default typography while offline. */ }
  });
})();
