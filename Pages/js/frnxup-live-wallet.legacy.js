(function () {
  'use strict';
  var $ = function (s, root) { return (root || document).querySelector(s); };
  var esc = function (v) { return window.FX && FX.esc ? FX.esc(v == null ? '' : String(v)) : String(v || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]); }); };
  var page = document.body.getAttribute('data-wallet-page') || '';
  var client = window.FX && FX.client;
  var summary = null, gifts = [], selectedGift = null, creatorPageId = null, user = null;
  var qs = new URLSearchParams(location.search), streamId = qs.get('stream') || qs.get('watch') || '';
  function notice(message, kind, target) { var n = $(target || '#fwl-status'); if (!n) return; n.textContent = message || ''; n.dataset.kind = kind || 'info'; n.hidden = !message; }
  function usd(cents) { return new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format(Number(cents || 0) / 100); }
  function credit(cents) { return Number(cents || 0).toLocaleString() + ' credits · ' + usd(cents); }
  function date(v) { try { return new Date(v).toLocaleString(); } catch (_) { return ''; } }
  async function rpc(name, args) { var result = await client.rpc(name, args || {}); if (result.error) throw result.error; return result.data; }
  async function signedAnimation(path) { try { var r = await client.storage.from('frnxup-media').createSignedUrl(path, 3600); return r.data && r.data.signedUrl || ''; } catch (_) { return ''; } }
  async function ready() {
    if (!client) throw new Error('Frnxup connection is not ready. Refresh the page and check the Supabase configuration.');
    var a = await client.auth.getUser(); if (a.error || !a.data || !a.data.user) throw new Error('Sign in to use Frnxup Wallet and Live Gifts.'); user = a.data.user;
  }
  function walletOf(type) { return ((summary && summary.wallets) || []).find(function (w) { return w.wallet_type === type; }) || {cash_credits:0,promotional_credits:0,total_credits:0}; }
  function fillCurrency(select, routes) {
    var currencies = (summary && summary.currencies) || [], rs = routes || (summary && summary.payment_routes) || [];
    var current = select.value;
    var available = currencies.filter(function (c) { return (c.currency_code === 'USD' || Number(c.units_per_usd) > 0) && rs.some(function (r) { return r.currency_code === c.currency_code; }); });
    select.innerHTML = available.map(function (c) { return '<option value="' + esc(c.currency_code) + '">' + esc(c.currency_code + ' · ' + c.currency_name + (c.units_per_usd ? ' · ' + Number(c.units_per_usd).toLocaleString() + ' per USD' : '')) + '</option>'; }).join('') || '<option value="">No collection currency configured</option>';
    if (available.some(function (c) { return c.currency_code === current; })) select.value = current;
    else if (available.some(function (c) { return c.currency_code === 'NGN'; })) select.value = 'NGN';
    return available;
  }
  function fillRoutes(select, currency, routes) {
    var matches = (routes || (summary && summary.payment_routes) || []).filter(function (r) { return r.currency_code === currency; });
    select.innerHTML = matches.map(function (r) { return '<option value="' + esc(r.provider + '|' + r.payment_method) + '">' + esc(r.provider.toUpperCase() + ' · ' + r.payment_method.replace(/_/g,' ')) + '</option>'; }).join('') || '<option value="">No provider route enabled for this currency</option>';
    return matches;
  }
  async function loadSummary() { summary = await rpc('frnxup_wallet_summary'); return summary; }
  function renderLedger(target, rows) {
    var host = $(target); if (!host) return;
    if (!rows || !rows.length) { host.innerHTML = '<div class="fwl-empty">No wallet activity yet.</div>'; return; }
    host.innerHTML = rows.map(function (r) {
      var amount = Number(r.amount_credits || 0), sign = amount > 0 ? '+' : '';
      return '<article class="fwl-list-row"><div><strong>' + esc(r.description || String(r.entry_type || '').replace(/_/g,' ')) + '</strong><small>' + esc(r.wallet_type) + ' · ' + esc(r.credit_class) + ' · ' + esc(date(r.created_at)) + '</small></div><em>' + sign + amount.toLocaleString() + ' credits</em></article>';
    }).join('');
  }
  function walletPage() {
    var gift = walletOf('gift'), promo = walletOf('promotion');
    var g = $('#fwl-gift-balance'), p = $('#fwl-promo-balance'), b = $('#fwl-wallet-balance');
    if (g) g.textContent = credit(gift.total_credits);
    if (p) p.textContent = credit(promo.total_credits);
    if (b) b.textContent = Number((page === 'gift-wallet' ? gift.total_credits : promo.total_credits) || 0).toLocaleString() + ' credits';
    renderLedger('#fwl-wallet-ledger', (summary.ledger || []).filter(function (r) { return page === 'gift-wallet' ? r.wallet_type === 'gift' : page === 'promotion-wallet' ? r.wallet_type === 'promotion' : true; }));
    var currency = $('#fwl-topup-currency'), route = $('#fwl-topup-route');
    if (currency && route) {
      fillCurrency(currency);
      var refreshRoute = function () { fillRoutes(route, currency.value); };
      currency.addEventListener('change', refreshRoute); refreshRoute();
    }
  }
  async function checkout(walletType, currency, amountMinor, routeValue, extra) {
    var parts = String(routeValue || '').split('|'); if (parts.length !== 2) throw new Error('No payment route is enabled for the selected currency.');
    var payload = Object.assign({wallet_type:walletType,currency_code:currency,amount_minor:amountMinor,provider:parts[0],method:parts[1]}, extra || {});
    var result = await FX.invoke('frnxup-wallet-checkout', payload);
    if (!result || !result.checkout_url) throw new Error('The payment provider did not return a checkout link.');
    location.href = result.checkout_url;
  }
  function bindTopup() {
    var form = $('#fwl-topup-form'); if (!form) return;
    var currency = $('#fwl-topup-currency'), route = $('#fwl-topup-route'), amountInput=$('#fwl-topup-amount'), type = page === 'gift-wallet' ? 'gift' : 'promotion';
    var preview=$('#fwl-topup-preview');
    function updatePreview(){if(!preview||!currency)return;var c=(summary.currencies||[]).find(function(x){return x.currency_code===currency.value;});var amount=Number(amountInput&&amountInput.value||0);if(!c||!Number.isFinite(amount)||amount<=0){preview.textContent='';return;}var digits=Number(c.minor_unit_digits||0);if(amountInput){amountInput.step=String(1/Math.pow(10,digits));amountInput.min=String(1/Math.pow(10,digits));}var usdValue=amount/Number(c.units_per_usd||1);preview.textContent='Estimated wallet credit: '+Math.floor(usdValue*100).toLocaleString()+' credits ('+usd(Math.floor(usdValue*100))+') before any configured top-up fee. The final amount is confirmed from the saved FX snapshot.';}
    if(amountInput)amountInput.addEventListener('input',updatePreview);if(currency)currency.addEventListener('change',updatePreview);updatePreview();
    if (currency && route) { fillCurrency(currency); fillRoutes(route, currency.value); currency.addEventListener('change', function () { fillRoutes(route,currency.value); updatePreview(); }); updatePreview(); }
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); var btn = $('button[type=submit]', form); if (btn) btn.disabled = true;
      try {
        var c = (summary.currencies || []).find(function (x) { return x.currency_code === currency.value; });
        if (!c) throw new Error('Select a currency with an enabled FX rate and collection route.');
        var amount = Number($('#fwl-topup-amount').value); if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter a valid amount.');
        var minor = Math.round(amount * Math.pow(10, Number(c.minor_unit_digits)));
        notice('Connecting to secure payment checkout…','info'); await checkout(type,c.currency_code,minor,route.value);
      } catch (err) { notice(err.message || 'Checkout failed.','error'); if (btn) btn.disabled = false; }
    });
  }
  async function loadCampaigns() {
    var sel = $('#fwl-campaign-select'); if (!sel) return;
    var q = await client.from('ad_campaigns').select('id,campaign_name,currency_code,total_budget_kobo,status').eq('owner_user_id',user.id).eq('status','pending_payment').order('created_at',{ascending:false});
    if (q.error) { sel.innerHTML = '<option value="">Campaign list is unavailable</option>'; return; }
    sel.innerHTML = (q.data || []).map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.campaign_name + ' · ' + c.currency_code + ' · awaiting funding') + '</option>'; }).join('') || '<option value="">No campaigns awaiting payment</option>';
  }
  function bindCampaignFund() {
    var form = $('#fwl-campaign-fund-form'); if (!form) return;
    form.addEventListener('submit', async function (e) {
      e.preventDefault(); var btn = $('button[type=submit]',form); if (btn) btn.disabled = true;
      try { var id=$('#fwl-campaign-select').value, amount=Number($('#fwl-campaign-usd').value); if (!id) throw new Error('Choose a pending campaign.'); if (!Number.isFinite(amount)||amount<1) throw new Error('Enter at least USD 1.00.');
        var result=await rpc('frnxup_promotion_wallet_fund_campaign',{p_campaign_id:id,p_amount_usd_cents:Math.round(amount*100)});
        notice('Campaign funded: '+result.campaign_amount_minor_credited.toLocaleString()+' '+result.campaign_currency+' minor units. Status: '+result.campaign_status+'.','success','#fwl-campaign-status');
        await loadSummary(); walletPage(); await loadCampaigns();
      } catch(err){ notice(err.message||'Campaign funding failed.','error','#fwl-campaign-status'); } finally { if(btn)btn.disabled=false; }
    });
  }
  async function loadCatalog() {
    var data = await rpc('frnxup_live_gift_catalog'); gifts = data.gifts || [];
    var w = (data.wallets || []).find(function(x){return x.wallet_type==='gift';}) || {};
    var b=$('#fwl-gift-balance'); if(b)b.textContent=Number(w.total_credits||0).toLocaleString()+' credits';
    renderGifts();
  }
  async function renderGiftAsset(g) {
    if (g.animation_path) return signedAnimation(g.animation_path);
    return g.animation_url || '';
  }
  function giftMarkup(g) {
    var art = '<span>'+esc(g.icon || '🎁')+'</span>';
    return '<article class="fwl-gift-card" data-gift-card="'+esc(g.id)+'"><div class="fwl-gift-art" data-gift-art="'+esc(g.id)+'">'+art+'</div><strong>'+esc(g.gift_name)+'</strong><small>'+esc(g.category)+' · '+Number(g.price_credits).toLocaleString()+' credits</small><button type="button" data-select-gift="'+esc(g.id)+'">Select gift</button></article>';
  }
  function renderGifts() {
    var host=$('#fwl-gift-grid'); if(!host)return;
    var search=($('#fwl-gift-search')?.value||'').trim().toLowerCase(),cat=$('#fwl-gift-category')?.value||'all';
    var rows=gifts.filter(function(g){return (cat==='all'||g.category===cat)&&(!search||g.gift_name.toLowerCase().includes(search)||g.gift_code.toLowerCase().includes(search));});
    host.innerHTML=rows.map(giftMarkup).join('')||'<div class="fwl-empty">No gifts match your search.</div>';
    rows.forEach(async function(g){var src=await renderGiftAsset(g);var art=host.querySelector('[data-gift-art="'+g.id+'"]');if(!src||!art)return;
      var isVideo=/\.(mp4|webm)(\?|$)/i.test(src)||String(g.animation_url||'').match(/\.mp4|\.webm/i);
      art.innerHTML=isVideo?'<video src="'+esc(src)+'" autoplay muted loop playsinline></video>':'<img src="'+esc(src)+'" alt="'+esc(g.gift_name)+' animated gift" loading="lazy">';
    });
    host.querySelectorAll('[data-select-gift]').forEach(function(btn){btn.addEventListener('click',function(){selectGift(btn.getAttribute('data-select-gift'));});});
    if(selectedGift) markSelected();
  }
  function markSelected(){document.querySelectorAll('[data-gift-card]').forEach(function(n){n.classList.toggle('is-selected',n.getAttribute('data-gift-card')===selectedGift.id);});var id=$('#fwl-gift-selected-id');if(id)id.value=selectedGift.id;var note=$('#fwl-gift-selected-note');if(note)note.textContent=selectedGift.gift_name+' · '+Number(selectedGift.price_credits).toLocaleString()+' credits per gift. '+(streamId?'Ready to send to this live broadcast.':'Open this store from a live broadcast to send gifts.');}
  function selectGift(id){selectedGift=gifts.find(function(g){return g.id===id;})||null;if(!selectedGift)return;markSelected();}
  function bindGiftStore(){
    var search=$('#fwl-gift-search'),category=$('#fwl-gift-category');if(search)search.addEventListener('input',renderGifts);if(category)category.addEventListener('change',renderGifts);
    var send=$('#fwl-gift-send-form');if(send)send.addEventListener('submit',async function(e){e.preventDefault();var btn=$('button[type=submit]',send);if(btn)btn.disabled=true;
      try{if(!streamId)throw new Error('Open the Gift Store from a live broadcast to send gifts.');if(!selectedGift)throw new Error('Select a gift first.');
        var qty=Math.max(1,Math.min(20,Number($('#fwl-gift-quantity').value)||1));var data=await rpc('frnxup_live_send_gift',{p_stream_id:streamId,p_gift_id:selectedGift.id,p_quantity:qty,p_message:$('#fwl-gift-message').value||''});
        notice('Gift sent! '+data.gift_name+' × '+qty+'. Creator share recorded: '+usd(data.creator_share_usd_cents)+' (if not under review).','success');
        await loadSummary();await loadCatalog();
      }catch(err){notice(err.message||'Gift could not be sent.','error');}finally{if(btn)btn.disabled=false;}
    });
    var tog=$('#fwl-gift-direct-toggle'),box=$('#fwl-gift-direct');if(tog&&box)tog.addEventListener('click',function(){box.hidden=!box.hidden;});
    var currency=$('#fwl-direct-currency'),route=$('#fwl-direct-route');if(currency&&route){fillCurrency(currency);fillRoutes(route,currency.value);currency.addEventListener('change',function(){fillRoutes(route,currency.value);});}
    var direct=$('#fwl-gift-direct-form');if(direct)direct.addEventListener('submit',async function(e){e.preventDefault();var btn=$('button[type=submit]',direct);if(btn)btn.disabled=true;
      try{if(!streamId||!selectedGift)throw new Error('Select a gift and open a live broadcast first.');var c=(summary.currencies||[]).find(function(x){return x.currency_code===currency.value;});if(!c)throw new Error('No enabled payment currency.');
        await checkout('gift',c.currency_code,null,route.value,{purpose:'direct_gift',stream_id:streamId,gift_id:selectedGift.id,quantity:Math.max(1,Math.min(20,Number($('#fwl-gift-quantity').value)||1))});
      }catch(err){notice(err.message||'Direct gift checkout failed.','error');if(btn)btn.disabled=false;}
    });
  }
  async function loadCreatorPages(){
    var host=$('#fwl-creator-page');if(!host)return;
    var data=await rpc('frnxup_live_creator_pages'),rows=data.pages||[];creatorPageId=data.selected_page_id||null;
    host.innerHTML=rows.map(function(p){return '<option value="'+esc(p.id)+'">'+esc(p.name)+' · Approved</option>';}).join('')||'<option value="">No eligible approved Page</option>';
    if(creatorPageId&&rows.some(function(p){return p.id===creatorPageId;}))host.value=creatorPageId;
    if(!rows.length)notice('An active public Page with approved monetization and clear risk status is required before creators can receive withdrawable gift earnings.','error','#fwl-page-note');
    var dash=null;if(host.value){dash=await rpc('frnxup_live_creator_dashboard',{p_page_id:host.value});}
    if(dash){var t=dash.totals||{};if($('#fwl-kpi-gifts'))$('#fwl-kpi-gifts').textContent=Number(t.total_gifts||0).toLocaleString();if($('#fwl-kpi-credits'))$('#fwl-kpi-credits').textContent=Number(t.total_credits||0).toLocaleString();if($('#fwl-kpi-earned'))$('#fwl-kpi-earned').textContent=usd(t.creator_share_usd_cents||0);if($('#fwl-kpi-review'))$('#fwl-kpi-review').textContent=Number(t.under_review_count||0).toLocaleString();
      var recent=$('#fwl-live-recent');if(recent)recent.innerHTML=(dash.recent_gifts||[]).map(function(g){return '<article class="fwl-list-row"><div><strong>'+esc(g.icon)+' '+esc(g.gift_name)+' × '+g.quantity+' · '+esc(g.sender_name)+'</strong><small>'+esc(date(g.created_at))+' · '+esc(g.status)+'</small></div><em>'+usd(g.creator_share_usd_cents)+'</em></article>';}).join('')||'<div class="fwl-empty">No gifts received yet.</div>';
      var settings=dash.creator_page_settings||{};if($('#fwl-gifts-enabled'))$('#fwl-gifts-enabled').checked=settings.gifts_enabled!==false;if($('#fwl-leaderboard-optout'))$('#fwl-leaderboard-optout').checked=!!settings.leaderboard_opt_out;
    }
    var save=$('#fwl-save-page');if(save)save.onclick=async function(){try{if(!host.value)throw new Error('Choose an approved monetization Page.');await rpc('frnxup_live_set_creator_page',{p_page_id:host.value,p_gifts_enabled:$('#fwl-gifts-enabled')?$('#fwl-gifts-enabled').checked:true,p_leaderboard_opt_out:$('#fwl-leaderboard-optout')?$('#fwl-leaderboard-optout').checked:false});creatorPageId=host.value;notice('Creator Page and Live gift preferences saved.','success','#fwl-page-note');await loadCreatorPages();}catch(e){notice(e.message,'error','#fwl-page-note');}};
  }
  async function loadHistory(){var data=await rpc('frnxup_live_gift_history');['sent','received'].forEach(function(dir){var host=$('#fwl-history-'+dir);if(!host)return;var rows=data[dir]||[];host.innerHTML=rows.map(function(g){return '<article class="fwl-list-row"><div><strong>'+esc(g.icon)+' '+esc(g.gift_name)+' × '+g.quantity+' · '+esc(g.other_party)+'</strong><small>'+esc(date(g.created_at))+' · '+esc(g.status)+' · Ref '+esc(g.id.slice(0,8))+'</small></div><em>'+esc(g.direction==='received'?usd(g.creator_share_usd_cents||0):Number(g.total_credits||0).toLocaleString()+' credits')+'</em><button class="fwl-btn secondary" type="button" data-dispute="'+esc(g.id)+'">Report issue</button></article>';}).join('')||'<div class="fwl-empty">No '+dir+' gifts yet.</div>';});document.querySelectorAll('[data-dispute]').forEach(function(b){b.addEventListener('click',async function(){var reason=prompt('Reason: not_authorized, wrong_gift, payment_issue, abusive_gifting or other','payment_issue');if(!reason)return;var description=prompt('Describe the issue in at least five characters:');if(!description)return;try{await rpc('frnxup_live_open_gift_dispute',{p_gift_event_id:b.dataset.dispute,p_reason:reason,p_description:description});notice('Your gift dispute has been submitted for review.','success');await loadHistory();}catch(e){notice(e.message,'error');}});});}
  async function loadLeaderboard(){var data=await rpc('frnxup_live_gift_leaderboard',{p_stream_id:streamId||null});var host=$('#fwl-leaderboard');if(!host)return;if(data.enabled===false){host.innerHTML='<div class="fwl-empty">Supporter rankings are currently disabled by Frnxup.</div>';return;}host.innerHTML=(data.leaders||[]).map(function(r){return '<article class="fwl-list-row"><span class="fwl-rank">'+r.rank+'</span><div><strong>'+esc(r.user_name)+'</strong><small>'+r.gift_count+' settled gifts</small></div><em>'+Number(r.credits).toLocaleString()+' credits</em></article>';}).join('')||'<div class="fwl-empty">No eligible supporter rankings yet.</div>';}
  async function init(){
    try{await ready();
      if(['wallet-home','gift-wallet','promotion-wallet','gift-store'].includes(page)){await loadSummary();}
      if(page==='wallet-home'||page==='gift-wallet'||page==='promotion-wallet'){walletPage();bindTopup();bindCampaignFund();await loadCampaigns();}
      if(page==='gift-store'){await loadCatalog();if(streamId){var status=await rpc('frnxup_live_gifting_public_status',{p_stream_id:streamId});if(status.available===false)notice(status.reason||'Gifts are unavailable for this broadcast.','error');}bindGiftStore();}
      if(page==='creator-live'||page==='creator-gifts'){await loadCreatorPages();if(page==='creator-gifts')await loadCatalog();}
      if(page==='gift-history')await loadHistory();
      if(page==='gift-leaderboard')await loadLeaderboard();
      if(qs.get('payment')==='return'){notice('Payment return received. Your balance updates only after the provider webhook verifies the payment. Refreshing for a confirmed balance…','info');[2500,6000,12000,20000].forEach(function(ms){setTimeout(async function(){try{await loadSummary();if(page==='gift-wallet'||page==='promotion-wallet'||page==='wallet-home')walletPage();if(page==='gift-store')await loadCatalog();}catch(e){}},ms);});}
    }catch(e){notice(e.message||'Frnxup Wallet could not be loaded.','error');}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
