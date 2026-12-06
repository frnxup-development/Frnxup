(() => {
  const sizes=[{value:15,label:'Standard',hint:'Compact reading'},{value:16,label:'Comfortable',hint:'Recommended default'},{value:17,label:'Large',hint:'A little larger'},{value:18,label:'Extra Large',hint:'More readable'},{value:20,label:'Very Large',hint:'Larger text'},{value:22,label:'Maximum',hint:'Largest option'}];
  const fonts=[{value:'System Default',hint:'Uses your device font'},{value:'Inter',hint:'Clean and modern'},{value:'Manrope',hint:'Soft and balanced'},{value:'Poppins',hint:'Rounded and friendly'},{value:'Nunito Sans',hint:'Warm and readable'},{value:'Open Sans',hint:'Familiar and clear'}];
  const $=s=>document.querySelector(s);let selectedSize=16,selectedFont='Manrope';
  const apply=()=>{if(window.applyFrnxupPreferences){window.applyFrnxupPreferences(selectedSize,selectedFont);return;}document.documentElement.style.setProperty('--fx-font-size',`${selectedSize}px`);document.documentElement.style.setProperty('--fx-font-scale',String(selectedSize/16));document.documentElement.style.setProperty('--fx-font-family',selectedFont==='System Default'?'system-ui,sans-serif':`${selectedFont},sans-serif`)};
  function render(){
    $('#font-size-options').innerHTML=sizes.map(s=>`<button class="fx-choice" type="button" data-size="${s.value}" aria-pressed="${selectedSize===s.value}"><b>${s.label}</b><small>${s.value}px · ${s.hint}</small></button>`).join('');
    $('#font-family-options').innerHTML=fonts.map(f=>`<button class="fx-choice" type="button" data-font="${f.value}" aria-pressed="${selectedFont===f.value}"><b style="font-family:${f.value==='System Default'?'system-ui':`'${f.value}'`},sans-serif">${f.value}</b><small>${f.hint}</small></button>`).join('');
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    const status=$('#page-settings-status');
    try{await FX.loadUser();if(!FX.user)throw new Error('Please sign in to save your page settings.');
      const {data,error}=await FX.client.from('frnxup_user_preferences').select('font_size,font_family').eq('user_id',FX.user.id).maybeSingle();if(error)throw error;
      selectedSize=Number(data?.font_size)||16;selectedFont=data?.font_family||'Manrope';render();apply();
    }catch(e){status.textContent=e.message||'Unable to load page preferences.';render();}
    $('#font-size-options').addEventListener('click',e=>{const b=e.target.closest('[data-size]');if(!b)return;selectedSize=Number(b.dataset.size);render();apply()});
    $('#font-family-options').addEventListener('click',e=>{const b=e.target.closest('[data-font]');if(!b)return;selectedFont=b.dataset.font;render();apply()});
    $('#save-page-settings').addEventListener('click',async()=>{const button=$('#save-page-settings');button.disabled=true;status.textContent='Saving…';try{const {error}=await FX.client.from('frnxup_user_preferences').update({font_size:selectedSize,font_family:selectedFont,updated_at:new Date().toISOString()}).eq('user_id',FX.user.id);if(error)throw error;localStorage.setItem('frnxup:appearance:v1',JSON.stringify({font_size:selectedSize,font_family:selectedFont}));status.textContent='Your page preferences have been saved.';FX.toast?.('Page settings saved.');}catch(e){status.textContent=e.message||'Could not save preferences.';}finally{button.disabled=false;}});
  });
})();
