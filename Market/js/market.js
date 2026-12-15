(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const esc = (v) => FX.esc(String(v ?? ''));
  const CATEGORIES = [
    'Electronics','Mobile Phones','Computers & Accessories','Home Appliances','Furniture & Home Decor',
    'Fashion & Clothing','Shoes & Bags','Beauty & Personal Care','Health & Wellness','Baby & Kids',
    'Toys & Games','Food & Groceries','Agriculture & Farm Produce','Vehicles & Auto Parts',
    'Motorcycles & Bicycles','Property & Real Estate','Building Materials & Tools','Sports & Fitness',
    'Books & Education','Office & Business Equipment','Pets & Livestock','Musical Instruments & Audio','Art, Crafts & Collectibles'
  ];
  const CONDITIONS = ['Brand new','Like new','Open box','Refurbished','Fairly used - excellent','Fairly used - good','Used - fair','Damaged / for parts'];
  const money = n => new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(Number(n||0));
  const dateLabel = s => s ? new Date(s).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}) : '';
  const query = new URLSearchParams(location.search);
  let selectedContact = null;

  function toast(message) {
    const host = $('#market-toast');
    if (!host) return;
    host.textContent = message; host.classList.add('show');
    clearTimeout(toast._timer); toast._timer = setTimeout(() => host.classList.remove('show'), 3400);
  }
  function fillSelect(select, values, firstLabel) {
    if (!select) return;
    select.innerHTML = `<option value="">${esc(firstLabel)}</option>` + values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');
  }
  // Marketplace must not wait forever for the site's optional profile/MFA bootstrap.
  function settleWithin(task, milliseconds) {
    return new Promise(resolve => {
      let finished = false;
      const timer = setTimeout(() => { if (!finished) { finished = true; resolve(null); } }, milliseconds);
      Promise.resolve(task).then(value => {
        if (finished) return; finished = true; clearTimeout(timer); resolve(value);
      }).catch(() => {
        if (finished) return; finished = true; clearTimeout(timer); resolve(null);
      });
    });
  }
  function withTimeout(task, milliseconds, message) {
    return new Promise((resolve, reject) => {
      let finished = false;
      const timer = setTimeout(() => { if (!finished) { finished = true; reject(new Error(message || 'Marketplace request timed out. Check your connection and try again.')); } }, milliseconds);
      Promise.resolve(task).then(value => {
        if (finished) return; finished = true; clearTimeout(timer); resolve(value);
      }).catch(error => {
        if (finished) return; finished = true; clearTimeout(timer); reject(error);
      });
    });
  }
  async function getVerifiedMarketUser() {
    if (!FX.client?.auth) throw new Error('Frnxup sign-in is unavailable. Refresh the page and try again.');
    // Read the active Supabase session once. The database RLS policies are the
    // authority for seller identity; the submitted seller_id and storage path
    // both use this exact session UUID, so a separate getUser network request
    // only adds another point where mobile publishing can stall.
    const sessionResult = await withTimeout(FX.client.auth.getSession(), 10000, 'Your secure sign-in check timed out. Check your connection and try again.');
    if (sessionResult?.error) throw sessionResult.error;
    const session = sessionResult?.data?.session;
    const user = session?.user;
    if (!user?.id || !session.access_token) return null;
    FX.user = user;
    FX.sessionPresent = true;
    return user;
  }
  async function uploadMarketplacePhoto(file, sellerId) {
    const sessionResult = await withTimeout(FX.client.auth.getSession(), 9000, 'Your secure session expired before the photo could upload. Please sign in again.');
    const session = sessionResult?.data?.session;
    if (sessionResult?.error || !session?.access_token || String(session.user?.id || '') !== String(sellerId)) {
      throw new Error('Your Frnxup sign-in changed before the photo upload. Please sign in again and retry.');
    }
    const extension = (String(file.name || '').split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const uuid = window.FRNXUP_BROWSER_COMPAT?.uuid
      ? window.FRNXUP_BROWSER_COMPAT.uuid()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
    const path = `${sellerId}/market/${Date.now()}-${uuid}.${extension}`;
    const bucketName = window.FRNXUP_CONFIG?.MEDIA_BUCKET || 'frnxup-media';
    const { error } = await FX.client.storage.from(bucketName).upload(path, file, {
      upsert: false,
      contentType: file.type || 'application/octet-stream',
      cacheControl: '3600'
    });
    if (error) throw error;
    return path;
  }
  function marketplacePublishError(error) {
    const message = String(error?.message || error || 'Unknown Marketplace error');
    if (/latitude|longitude|country_code|state_region|district_area|town_city|column .* does not exist|schema cache/i.test(message)) {
      return new Error(`${message} — Marketplace database setup is incomplete. Run Supabase/migrations/20261215_frnxup_market_publish_reliability.sql in the Supabase SQL Editor, then retry.`);
    }
    if (/row-level security|permission denied|not authorized|JWT|auth\.uid|unauthorized|401/i.test(message)) {
      return new Error(`${message} — Frnxup could not verify permission for this account. Sign out, sign in again, and retry. If it continues, check the Marketplace INSERT and media-upload policies in Supabase.`);
    }
    if (/bucket.*not found|no such bucket/i.test(message)) {
      return new Error(`${message} — The Supabase frnxup-media storage bucket is missing or unavailable.`);
    }
    return error instanceof Error ? error : new Error(message);
  }
  function checkEnabled() {
    if (FX.settings?.market_enabled === false) {
      const main = $('main');
      if (main) { const host = document.createElement('div'); host.className = 'market-empty'; main.prepend(host); FXStates.render(host, 'unavailable', { title: 'Marketplace is temporarily unavailable', message: 'Marketplace has been disabled by Frnxup administrators.' }); }
      return false;
    }
    return true;
  }
  async function signMediaRows(rows) {
    const paths=[...new Set((rows||[]).map(row=>row.storage_path).filter(Boolean))];
    const signedByPath=new Map();
    if(paths.length){
      const bucket=FX.client.storage.from('frnxup-media');
      // Sign in batches. A single missing/expired image must never hide a listing.
      for(let start=0;start<paths.length;start+=50){
        const batch=paths.slice(start,start+50);
        try{
          const result=await bucket.createSignedUrls(batch,3600);
          if(result.error){console.warn('Marketplace image signing was unavailable; listing placeholders will be shown.',result.error.message||result.error);continue;}
          (result.data||[]).forEach(item=>{if(item?.path&&item?.signedUrl)signedByPath.set(item.path,item.signedUrl);});
        }catch(signError){console.warn('Marketplace image signing failed; listing placeholders will be shown.',signError?.message||signError);}
      }
    }
    return (rows||[]).map(row=>({...row,url:signedByPath.get(row.storage_path)||''}));
  }
  async function fetchMedia(listingId) {
    try{
      const {data,error}=await FX.client.from('market_listing_media').select('id,listing_id,storage_path,sort_order').eq('listing_id',listingId).order('sort_order');
      if(error){console.warn('Marketplace media lookup failed; item details will load without photos.',error.message||error);return [];}
      return await signMediaRows(data||[]);
    }catch(mediaError){console.warn('Marketplace media lookup failed; item details will load without photos.',mediaError?.message||mediaError);return [];}
  }
  async function fetchMediaForListings(listings) {
    const listingIds=(listings||[]).map(row=>row.id).filter(Boolean);
    const byListing=new Map();
    if(!listingIds.length)return byListing;
    try{
      const {data,error}=await FX.client.from('market_listing_media').select('id,listing_id,storage_path,sort_order').in('listing_id',listingIds).order('sort_order');
      if(error){console.warn('Marketplace media batch lookup failed; listing cards will use image placeholders.',error.message||error);return byListing;}
      const signed=await signMediaRows(data||[]);
      signed.forEach(media=>{if(!media.listing_id)return;if(!byListing.has(media.listing_id))byListing.set(media.listing_id,[]);byListing.get(media.listing_id).push(media);});
    }catch(mediaError){console.warn('Marketplace media batch lookup failed; listing cards will use image placeholders.',mediaError?.message||mediaError);}
    return byListing;
  }
  function cardMarkup(listing, media, own=false) {
    const image = media[0]?.url;
    const featured = listing.featured_until && new Date(listing.featured_until).getTime()>Date.now();
    return `<article class="market-card">
      <a class="market-card-image" href="/Market/item.html?id=${encodeURIComponent(listing.id)}" aria-label="View ${esc(listing.title)}">
        ${image?`<img src="${esc(image)}" alt="${esc(listing.title)}" loading="lazy">`:'<span class="market-no-image">▧</span>'}
        ${featured?'<span class="market-sponsored">Sponsored</span>':''}${media.length>1?`<span class="market-image-count">▧ ${media.length} photos</span>`:''}
      </a>
      <div class="market-card-copy"><a class="market-card-title" href="/Market/item.html?id=${encodeURIComponent(listing.id)}">${esc(listing.title)}</a>
        <div class="market-card-price">${money(listing.price)}</div><div class="market-card-meta"><span>${esc(listing.location_name)}</span><span>·</span><span class="market-condition">${esc(listing.condition)}</span></div>
        <div class="market-card-meta" style="margin-top:6px"><span>${esc(listing.category)}</span><span>·</span><span>${dateLabel(listing.created_at)}</span></div>
        ${own?`<div class="market-card-actions"><a class="market-btn market-btn-secondary" href="/Market/item.html?id=${encodeURIComponent(listing.id)}">View</a>${listing.status==='published'?`<button class="market-btn market-btn-secondary" data-listing-status="hidden" data-listing-id="${listing.id}">Hide</button><button class="market-btn market-btn-secondary" data-listing-status="sold" data-listing-id="${listing.id}">Mark sold</button>`:`<button class="market-btn market-btn-secondary" data-listing-status="published" data-listing-id="${listing.id}">Publish</button>`}</div>`:''}
      </div></article>`;
  }
  async function loadBrowse() {
    const host = $('#market-listing-grid');
    if (!FX.client) { if(host)FXStates.render(host,'configuration'); return; }
    if (host && host.dataset.fxHasContent !== 'true') FXStates.loading(host,{title:'Loading Marketplace',message:'Fetching available listings and filters.'});
    const mine = query.get('mine')==='1';
    const saved = query.get('saved')==='1';
    const inbox = query.get('inbox')==='1';
    if (inbox) {
      $('#market-main-results').hidden = true; $('#market-inbox-panel').hidden = false;
      $('#market-section-title').textContent = 'Marketplace inbox';
      await loadInbox(); return;
    }
    $('#market-main-results').hidden = false; $('#market-inbox-panel').hidden = true;
    // Public browsing does not need an auth round-trip. A stalled auth/MFA request
    // must never prevent visitors from loading public listings or using search.
    let user = null;
    if (mine || saved) {
      let userResult;
      try { userResult = await withTimeout(FX.client.auth.getUser(), 9000, 'Your Marketplace sign-in check timed out. Please sign in again.'); }
      catch (userError) { FXStates.fail(host,userError,{retry:loadBrowse,title:'Marketplace sign-in status could not be checked'}); return; }
      if (userResult?.error) { FXStates.fail(host,userResult.error,{retry:loadBrowse,title:'Marketplace sign-in status could not be checked'}); return; }
      user = userResult?.data?.user || null;
    }
    if ((mine || saved) && !user) { FXStates.render(host,'auth',{title:mine?'Sign in to manage your listings':'Sign in to view saved items',message:'Your Marketplace account is needed to open this collection.',href:'/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search)}); return; }
    if (mine) $('#market-section-title').textContent = 'My listings';
    else if (saved) $('#market-section-title').textContent = 'Saved items';
    const q = $('#market-q')?.value.trim() || '';
    const category = $('#market-category')?.value || '';
    const locationText = $('#market-location')?.value.trim() || '';
    const condition = $('#market-condition')?.value || '';
    let request = FX.client.from('market_listings').select('id,seller_id,title,description,category,price,condition,location_name,status,featured_until,created_at,view_count').order('featured_until',{ascending:false,nullsFirst:false}).order('created_at',{ascending:false}).limit(100);
    if (mine) request=request.eq('seller_id',user.id);
    else if(saved){const {data:savedRows,error:savedError}=await FX.client.from('market_saved_listings').select('listing_id').eq('user_id',user.id);if(savedError){FXStates.fail(host,savedError,{retry:loadBrowse});return}const ids=(savedRows||[]).map(x=>x.listing_id);if(!ids.length){FXStates.empty(host,{title:'No saved Marketplace items',message:'Items you save will appear in this collection.'});$('#market-result-count').textContent='0 items';return}request=request.in('id',ids).eq('status','published')}
    else request=request.eq('status','published');
    if (category) request=request.eq('category',category);
    if (condition) request=request.eq('condition',condition);
    if (locationText) request=request.ilike('location_name',`%${locationText.replace(/[%_,()]/g,' ')}%`);
    if (q) { const safe=q.replace(/[(),.%]/g,' ').slice(0,80); request=request.or(`title.ilike.%${safe}%,description.ilike.%${safe}%`); }
    const sort=$('#market-sort')?.value||'recent';
    if (sort==='price_asc') request=request.order('price',{ascending:true});
    if (sort==='price_desc') request=request.order('price',{ascending:false});
    let result;
    try {
      result = await withTimeout(request, 15000, 'Marketplace is taking too long to respond. Check your connection and tap Retry.');
    } catch (browseError) {
      FXStates.fail(host,browseError,{retry:loadBrowse,title:'Marketplace could not load listings'});
      $('#market-result-count').textContent='Marketplace data is not available';
      return;
    }
    const {data,error}=result;
    if(error){FXStates.fail(host,error,{retry:loadBrowse});$('#market-result-count').textContent='Marketplace data is not available';return}
    const rows=data||[]; $('#market-result-count').textContent=`${rows.length} item${rows.length===1?'':'s'} found`;
    if(!rows.length){FXStates.empty(host,{title:mine?'You have not listed anything yet':'No matching items found',message:mine?'Create your first Marketplace listing to get started.':'Try another category, search term or location.'});return}
    // Retrieve all listing photos in one table query and sign them in small batches.
    // Marketplace listings remain usable if the optional media table or a photo is unavailable.
    const mediaByListing=await withTimeout(fetchMediaForListings(rows),12000,'Marketplace photos took too long to load.').catch(mediaError=>{console.warn(mediaError);return new Map();});
    host.innerHTML=rows.map(row=>cardMarkup(row,mediaByListing.get(row.id)||[],mine)).join('');
    FXStates.loaded(host);
    if(FX.user) FX.trackActivity('market_browse','market','/Market/index.html',{mine,category,condition,location:locationText});
  }
  async function loadInbox() {
    const host=$('#market-inbox-list');
    if (!FX.client) { FXStates.render(host,'configuration'); return; }
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host,{title:'Loading Marketplace inbox',message:'Checking purchase requests and seller messages.'});
    const user=await FX.loadUser();
    if(!user){FXStates.render(host,'auth',{title:'Sign in to view your Marketplace inbox',message:'Purchase requests and seller conversations are available after you sign in.',href:'/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search)});return}
    const [received,sent]=await Promise.all([
      FX.client.from('market_inquiries').select('*').eq('seller_id',user.id).order('created_at',{ascending:false}).limit(100),
      FX.client.from('market_inquiries').select('*').eq('buyer_id',user.id).order('created_at',{ascending:false}).limit(100)
    ]);
    if(received.error||sent.error){FXStates.fail(host,received.error||sent.error,{retry:loadInbox});return}
    const rows=[...(received.data||[]).map(x=>({...x,box:'received'})),...(sent.data||[]).map(x=>({...x,box:'sent'}))].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
    if(!rows.length){FXStates.empty(host,{title:'No Marketplace messages yet',message:'Purchase requests and seller conversations will appear here.'});return}
    const listings=new Map(); const profiles=new Map();
    const listingIds=[...new Set(rows.map(x=>x.listing_id))], userIds=[...new Set(rows.map(x=>x.box==='received'?x.buyer_id:x.seller_id))];
    if(listingIds.length){const {data,error}=await FX.client.from('market_listings').select('id,title,price').in('id',listingIds);if(error){FXStates.fail(host,error,{retry:loadInbox,title:'Marketplace item details could not be loaded'});return}(data||[]).forEach(x=>listings.set(x.id,x));}
    if(userIds.length){const {data,error}=await FX.client.from('profiles').select('id,username,display_name').in('id',userIds);if(error){FXStates.fail(host,error,{retry:loadInbox,title:'Marketplace member details could not be loaded'});return}(data||[]).forEach(x=>profiles.set(x.id,x));}
    host.innerHTML=rows.map(row=>{const person=profiles.get(row.box==='received'?row.buyer_id:row.seller_id);const listing=listings.get(row.listing_id);const canRespond=row.box==='received'&&row.status==='pending';return `<article class="market-inquiry"><div class="market-inquiry-head"><b>${row.box==='received'?'From':'To'} ${esc(person?.display_name||person?.username||'Frnxup member')}</b><span class="market-condition">${row.request_type==='purchase'?'Purchase request':'Message'} · ${esc(row.status)}</span></div><p><b>${esc(listing?.title||'Item listing')}</b> · ${money(listing?.price)}</p><p>${esc(row.message)}</p><small>${dateLabel(row.created_at)}</small>${canRespond?`<div class="market-card-actions"><button class="market-btn market-btn-primary" data-inquiry-status="accepted" data-inquiry-id="${row.id}">Accept</button><button class="market-btn market-btn-secondary" data-inquiry-status="declined" data-inquiry-id="${row.id}">Decline</button></div>`:''}</article>`}).join('');FXStates.loaded(host);
  }
  async function updateListingStatus(id,status) {
    const {error}=await FX.client.from('market_listings').update({status}).eq('id',id);
    if(error)throw error; await FX.trackActivity('market_listing_status_changed','market_listing',id,{status});toast(`Listing ${status==='sold'?'marked as sold':status==='hidden'?'hidden':'published'}.`);await loadBrowse();
  }
  function bindBrowse() {
    fillSelect($('#market-category'),CATEGORIES,'All categories');fillSelect($('#market-condition'),CONDITIONS,'Any condition');
    $('#market-filter-form').addEventListener('submit',e=>{e.preventDefault();loadBrowse()});
    $('#market-sort').addEventListener('change',loadBrowse);
    document.addEventListener('click',async e=>{
      const status=e.target.closest('[data-listing-status]');if(status){status.disabled=true;try{await updateListingStatus(status.dataset.listingId,status.dataset.listingStatus)}catch(err){toast(err.message);status.disabled=false}return}
      const response=e.target.closest('[data-inquiry-status]');if(response){response.disabled=true;const {error}=await FX.client.from('market_inquiries').update({status:response.dataset.inquiryStatus}).eq('id',response.dataset.inquiryId);if(error)toast(error.message);else{toast('Request updated.');loadInbox()}return}
    });
    return loadBrowse();
  }

  function renderPhotoPreview(files) {
    const host=$('#listing-photo-preview'); if(!host)return;
    (host._urls||[]).forEach(URL.revokeObjectURL);host._urls=[];
    if(!files.length){host.innerHTML='<span>Your photo previews will appear here before publishing.</span>';return}
    host.innerHTML=files.map((file,i)=>{const url=URL.createObjectURL(file);host._urls.push(url);return `<div class="market-preview-tile"><img src="${url}" alt="Selected item photo ${i+1}"><button type="button" data-remove-photo="${i}" aria-label="Remove photo">×</button></div>`}).join('');
  }
  async function reverseGeocode(lat,lon) {
    try { const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=en&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`);if(!r.ok)return '';const d=await r.json();const a=d.address||{};return [a.suburb||a.neighbourhood||a.village||a.town||a.city,a.state,a.country].filter(Boolean).join(', ')||d.display_name||''; } catch(_){return ''}
  }
  function initMap() {
    const host=$('#market-location-map'); if(!host||!window.L)return;
    const map=L.map(host,{scrollWheelZoom:false}).setView([9.082,8.675],6);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{maxZoom:19,subdomains:'abcd',attribution:'&copy; OpenStreetMap contributors &copy; CARTO'}).addTo(map);
    let marker=null;
    async function pin(lat,lon,label='') {
      $('#listing-latitude').value=String(lat);$('#listing-longitude').value=String(lon);
      if(marker)marker.setLatLng([lat,lon]);else marker=L.marker([lat,lon],{draggable:true}).addTo(map);
      marker.off('dragend');marker.on('dragend',async e=>{const p=e.target.getLatLng();await pin(p.lat,p.lng)});
      const place=label||await reverseGeocode(lat,lon);if(place)$('#listing-location').value=place;else if(!$('#listing-location').value)$('#listing-location').value=`${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)}`;
    }
    map.on('click',e=>pin(e.latlng.lat,e.latlng.lng));
    $('#market-map-current').addEventListener('click',()=>{if(!navigator.geolocation){toast('Location services are not available in this browser.');return}navigator.geolocation.getCurrentPosition(async p=>{const {latitude,longitude}=p.coords;map.setView([latitude,longitude],14);await pin(latitude,longitude)},()=>toast('Could not read your location. You can tap the map to choose manually.'),{enableHighAccuracy:true,timeout:10000})});
    $('#market-map-find').addEventListener('click',async()=>{const term=$('#market-map-search').value.trim();if(!term){toast('Enter a place to search for.');return}const btn=$('#market-map-find');btn.disabled=true;try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=en&addressdetails=1&limit=1&q=${encodeURIComponent(term)}`);const arr=await r.json();if(!arr.length)throw new Error('Place not found. Try a nearby town or landmark.');const p=arr[0],lat=Number(p.lat),lon=Number(p.lon);map.setView([lat,lon],14);await pin(lat,lon,p.display_name.split(',').slice(0,3).join(', '))}catch(err){toast(err.message)}finally{btn.disabled=false}});
    setTimeout(()=>map.invalidateSize(),220);
  }
  async function initSell() {
    // Wire the form immediately. Authentication and database requests happen
    // only when a member submits, so a slow session refresh cannot freeze the
    // Sell page or prevent photo previews/location controls from responding.
    fillSelect($('#listing-category'),CATEGORIES,'Choose a category');fillSelect($('#listing-condition'),CONDITIONS,'Choose condition');
    initMap();
    $('#listing-photos').addEventListener('change',()=>{const files=[...$('#listing-photos').files];if(files.length>10||files.some(f=>!f.type.startsWith('image/')||f.size>15*1024*1024)){toast('Choose up to 10 images, each no larger than 15 MB.');$('#listing-photos').value='';renderPhotoPreview([]);return}renderPhotoPreview(files)});
    $('#listing-photo-preview').addEventListener('click',e=>{const btn=e.target.closest('[data-remove-photo]');if(!btn)return;const dt=new DataTransfer();[...$('#listing-photos').files].forEach((f,i)=>{if(i!==Number(btn.dataset.removePhoto))dt.items.add(f)});$('#listing-photos').files=dt.files;renderPhotoPreview([...dt.files])});
    $('#market-sell-form').addEventListener('submit',async e=>{
      e.preventDefault();
      const files=[...$('#listing-photos').files], message=$('#market-sell-message'), button=$('#market-publish');
      const title=$('#listing-title').value.trim(), description=$('#listing-description').value.trim();
      const price=Number($('#listing-price').value), locationName=$('#listing-location').value.trim();
      const latitude=$('#listing-latitude').value?Number($('#listing-latitude').value):null, longitude=$('#listing-longitude').value?Number($('#listing-longitude').value):null;
      const failValidation=text=>{message.textContent=text;message.dataset.kind='error';};
      if(title.length<4||title.length>120){failValidation('Item title must contain between 4 and 120 characters.');return}
      if(description.length<10||description.length>5000){failValidation('Description must contain between 10 and 5,000 characters.');return}
      if(!Number.isFinite(price)||price<=0){failValidation('Enter a valid price greater than zero.');return}
      if(files.length<2||files.length>10){failValidation('Please select at least 2 and no more than 10 item photographs.');return}
      if(files.some(file=>!file.type.startsWith('image/')||file.size>15*1024*1024)){failValidation('Use JPG, PNG, WEBP or GIF images, each no larger than 15 MB.');return}
      if(!locationName||!$('#market-location-country-code').value||!$('#market-location-state-name').value||!$('#market-location-district-name').value||!$('#market-location-town-name').value){failValidation('Choose the country, state or region, district and town from the location dropdowns before publishing.');return}
      if(!FX.enabled('market_enabled')){failValidation('Frnxup-Market is temporarily disabled by administrators.');return}
      if(!FX.enabled('uploads_enabled')){failValidation('Marketplace photo uploads are currently disabled by administrators. Please contact the Frnxup team.');return}

      const originalLabel=button.textContent;
      button.disabled=true;button.textContent='Publishing…';
      message.textContent='Checking your secure Frnxup session…';let uploaded=[],listingId=null,sellerId=null;
      try{
        const activeUser = await getVerifiedMarketUser();
        if (!activeUser) throw new Error('Sign in to your Frnxup account before publishing a Marketplace item.');
        sellerId = activeUser.id;
        message.textContent='Preparing your listing…';
        const {data:listing,error}=await FX.client.from('market_listings').insert({
          seller_id:sellerId,title,description,category:$('#listing-category').value,price,
          condition:$('#listing-condition').value,location_name:locationName,country_code:$('#market-location-country-code').value||null,country_name:$('#market-location-country-name').value||null,state_code:$('#market-location-state-code').value||null,state_region:$('#market-location-state-name').value||null,district_code:$('#market-location-district-code').value||null,district_area:$('#market-location-district-name').value||null,town_code:$('#market-location-town-code').value||null,town_city:$('#market-location-town-name').value||null,street_address:$('#market-location-street-value').value||null,latitude,longitude,status:'draft'
        }).select('id').single();
        if(error)throw error;listingId=listing.id;
        for(let i=0;i<files.length;i++){
          message.textContent=`Uploading photograph ${i+1} of ${files.length}…`;
          button.textContent=`Uploading ${i+1}/${files.length}`;
          const path=await uploadMarketplacePhoto(files[i],sellerId);uploaded.push(path);
        }
        message.textContent='Saving photographs to your listing…';
        const records=uploaded.map((path,i)=>({listing_id:listingId,seller_id:sellerId,storage_path:path,sort_order:i+1}));
        const {error:mediaError}=await FX.client.from('market_listing_media').insert(records);
        if(mediaError)throw mediaError;
        message.textContent='Publishing your item…';
        const {data:published,error:publishError}=await FX.client.from('market_listings').update({status:'published'})
          .eq('id',listingId).eq('seller_id',sellerId).select('id,status').single();
        if(publishError)throw publishError;
        if(!published||published.status!=='published')throw new Error('Frnxup could not confirm that your item was published. Please check My listings before trying again.');
        toast('Your item is now listed on Frnxup-Market.');
        location.href=`/Market/item.html?id=${encodeURIComponent(listingId)}`;
      }catch(err){
        // Remove an incomplete draft and any uploaded files so a retry does not
        // leave broken or duplicate marketplace records behind.
        let cleanupIssue='';
        if(listingId){
          try {
            const cleanup=await FX.client.from('market_listings').delete().eq('id',listingId).eq('seller_id',sellerId);
            if(cleanup.error)cleanupIssue=cleanup.error.message;
          } catch(cleanupError) { cleanupIssue=cleanupError.message || 'Draft listing cleanup failed.'; }
        }
        if(uploaded.length){
          try {
            const removal=await FX.client.storage.from(window.FRNXUP_CONFIG?.MEDIA_BUCKET || 'frnxup-media').remove(uploaded);
            if(removal.error)cleanupIssue=[cleanupIssue,removal.error.message].filter(Boolean).join(' · ');
          } catch(removalError) { cleanupIssue=[cleanupIssue,removalError.message || 'Photo cleanup failed.'].filter(Boolean).join(' · '); }
        }
        if(cleanupIssue)console.warn('Marketplace failed-listing cleanup needs review:',cleanupIssue);
        FXStates.failUpload(message,marketplacePublishError(err),{
          title:'Your Marketplace item could not be published',
          message:cleanupIssue?'The listing failed and Frnxup could not remove every temporary upload. Please contact support before retrying.':'Your listing was not published. Check the details below, then retry.',
          showDetail:true,
          retry:cleanupIssue?null:()=>$('#market-sell-form').requestSubmit()
        });
      }finally{
        button.disabled=false;button.textContent=originalLabel;
      }
    });
  }
  async function contactSeller(type) {
    const user=await FX.loadUser();if(!user){FX.showAuthNotice('Sign in to contact the seller.');return}
    if(!selectedContact)return;if(user.id===selectedContact.seller_id){toast('This is your own listing.');return}
    $('#market-contact-title').textContent=type==='purchase'?'Request to buy':'Message seller';$('#market-contact-caption').textContent=type==='purchase'?'Send a purchase request to the seller.':'Ask the seller a question about this item.';
    $('#market-contact-message').value=type==='purchase'?'Hello, I would like to buy this item. Is it still available?':'';
    $('#market-contact-modal').dataset.type=type;$('#market-contact-modal').classList.add('open');$('#market-contact-modal').setAttribute('aria-hidden','false');$('#market-contact-message').focus();
  }
  async function loadItem() {
    const id=query.get('id');const host=$('#market-item-detail');if(!FX.client){FXStates.render(host,'configuration');return}if(!id){FXStates.render(host,'unavailable',{title:'No Marketplace item selected',message:'Open an item from the Marketplace to see its details.'});return}if(host.dataset.fxHasContent!=='true')FXStates.loading(host,{title:'Loading item details',message:'Fetching the listing, seller and photos.'});
    const {data:item,error}=await FX.client.from('market_listings').select('*').eq('id',id).maybeSingle();
    if(error){FXStates.fail(host,error,{retry:loadItem});return;}if(!item){FXStates.render(host,'unavailable',{title:'This item is unavailable',message:'It may have been removed or is no longer public.'});return}
    if(item.status!=='published'&&item.seller_id!==FX.user?.id){FXStates.render(host,'unavailable',{title:'This item is no longer available',message:'The seller has hidden, sold or removed this listing.'});return}
    const user=await FX.loadUser();let media;try{media=await fetchMedia(id)}catch(mediaError){FXStates.fail(host,mediaError,{retry:loadItem,title:'Marketplace photos could not be loaded'});return}const {data:seller,error:sellerError}=await FX.client.from('profiles').select('id,username,display_name,avatar_path').eq('id',item.seller_id).maybeSingle();if(sellerError){FXStates.fail(host,sellerError,{retry:loadItem,title:'Seller information could not be loaded'});return}
    selectedContact={...item,seller_id:item.seller_id};
    if(!user||user.id!==item.seller_id)FX.client.rpc('frnxup_market_increment_view',{p_listing_id:id});
    const avatar=seller?.avatar_path?await FX.mediaUrl(seller.avatar_path):'';
    const first=media[0]?.url||'';
    host.innerHTML=`<section class="market-item-gallery"><div class="market-item-hero" id="market-item-hero">${first?`<img src="${esc(first)}" alt="${esc(item.title)}">`:'<span class="market-no-image">▧</span>'}</div><div class="market-thumbs">${media.map((m,i)=>`<button type="button" data-item-photo="${i}" class="${i===0?'active':''}" aria-label="Show photo ${i+1}"><img src="${esc(m.url)}" alt=""></button>`).join('')}</div></section>
    <aside class="market-item-card"><span class="market-eyebrow">${esc(item.category)}</span><h1>${esc(item.title)}</h1><div class="market-item-price">${money(item.price)}</div><div class="market-item-location">⌖ ${esc(item.location_name)} · Listed ${dateLabel(item.created_at)}</div><span class="market-condition">${esc(item.condition)}</span><p class="market-item-description">${esc(item.description)}</p><div class="market-seller-box"><div class="market-seller-avatar">${avatar?`<img src="${esc(avatar)}" alt="">`:esc((seller?.display_name||seller?.username||'S').slice(0,1).toUpperCase())}</div><div><small>Seller</small><br><a href="/Dashboard/profile.html?id=${encodeURIComponent(item.seller_id)}">${esc(seller?.display_name||seller?.username||'Frnxup member')}</a></div></div>
    <div class="market-item-actions"><button class="market-btn market-btn-primary" id="market-request-buy">Request to buy</button><button class="market-btn market-btn-secondary" id="market-message-seller">Send seller a message</button><button class="market-btn market-btn-secondary" id="market-save-item">♡ Save item</button><button class="market-btn market-btn-secondary" id="market-report-item">⚑ Report listing</button></div>
    <div class="market-boost-panel"><h3>🚀 Boost this item</h3><p>Boosted items receive sponsored placement in Marketplace. 1 week ₦200 · 2 weeks ₦400 · 3 weeks ₦600 · 4 weeks / month ₦800. Requests are reviewed by Frnxup admins.</p><select id="market-boost-weeks"><option value="1">1 week — ₦200</option><option value="2">2 weeks — ₦400</option><option value="3">3 weeks — ₦600</option><option value="4">4 weeks / month — ₦800</option></select><input id="market-boost-reference" maxlength="160" placeholder="Payment reference (optional)"><button class="market-btn market-btn-primary" id="market-request-boost">Request boost</button></div>
    <small style="display:block;color:var(--muted);margin-top:12px;line-height:1.5">Arrange inspection, collection and payment directly with the seller. Never pay before you are satisfied that the item and seller are genuine.</small></aside>`;
    FXStates.loaded(host);
    if(user?.id===item.seller_id){$('#market-request-buy').hidden=true;$('#market-message-seller').hidden=true;$('#market-save-item').hidden=true;}
    $('#market-item-hero').dataset.main=first;
    host.addEventListener('click',e=>{const thumb=e.target.closest('[data-item-photo]');if(thumb){const n=Number(thumb.dataset.itemPhoto);$('#market-item-hero').innerHTML=`<img src="${esc(media[n]?.url||'')}" alt="${esc(item.title)}">`;host.querySelectorAll('[data-item-photo]').forEach(x=>x.classList.toggle('active',x===thumb));}});
    $('#market-request-buy').onclick=()=>contactSeller('purchase');$('#market-message-seller').onclick=()=>contactSeller('message');
    $('#market-save-item').onclick=async()=>{const u=await FX.loadUser();if(!u){FX.showAuthNotice('Sign in to save this item.');return}const {error}=await FX.client.from('market_saved_listings').upsert({user_id:u.id,listing_id:id},{onConflict:'user_id,listing_id'});if(error)toast(error.message);else{toast('Item saved.');FX.trackActivity('market_item_saved','market_listing',id)}};
    $('#market-report-item').onclick=async()=>{const u=await FX.loadUser();if(!u){FX.showAuthNotice('Sign in to report a listing.');return}const reason=prompt('Tell Frnxup why this listing should be reviewed:');if(!reason||reason.trim().length<5)return;const {error}=await FX.client.from('market_reports').insert({listing_id:id,reporter_id:u.id,reason:reason.trim()});if(error)toast(error.message);else toast('Report sent to the Frnxup moderation team.')};
    $('#market-request-boost').onclick=async()=>{const u=await FX.loadUser();if(!u){FX.showAuthNotice('Sign in to request a listing boost.');return}if(FX.settings?.market_boosts_enabled===false){toast('Marketplace boosts are temporarily disabled.');return}const weeks=Number($('#market-boost-weeks').value);const amount=weeks*200;if(!confirm(`Submit a ${weeks}-week boost request for ₦${amount.toLocaleString()}? The boost begins after admin payment review.`))return;const {error}=await FX.client.from('market_boosts').insert({listing_id:id,payer_id:u.id,duration_weeks:weeks,amount_ngn:amount,payment_reference:$('#market-boost-reference').value.trim(),status:'pending_review'});if(error)toast(error.message);else toast('Boost request submitted for admin review.')};
    $('#market-contact-form').onsubmit=async e=>{e.preventDefault();const u=await FX.loadUser();if(!u){FX.showAuthNotice('Sign in to contact the seller.');return}const type=$('#market-contact-modal').dataset.type;const message=$('#market-contact-message').value.trim();if(message.length<2)return;const btn=$('#market-contact-submit');btn.disabled=true;try{const {error}=await FX.client.from('market_inquiries').insert({listing_id:id,buyer_id:u.id,seller_id:item.seller_id,request_type:type,message,status:'pending'});if(error)throw error;$('#market-contact-modal').classList.remove('open');toast(type==='purchase'?'Purchase request sent to seller.':'Message sent to seller.')}catch(err){FXStates.fail($('#market-contact-feedback'),err,{retry:()=>$('#market-contact-form').requestSubmit(),title:'Your message could not be sent'})}finally{btn.disabled=false}};
    document.querySelector('[data-close-contact]').onclick=()=>{$('#market-contact-modal').classList.remove('open');$('#market-contact-modal').setAttribute('aria-hidden','true')};
    await FX.trackActivity('market_item_view','market_listing',id,{title:item.title});
  }

  document.addEventListener('DOMContentLoaded',async()=>{
    try {
      // Core profile/MFA hydration is shared with every Frnxup page. Keep it from
      // blocking Marketplace controls indefinitely when the network is slow.
      await settleWithin(FX.loadUser(), 6500);
      await settleWithin(FX.loadSettings(), 3500);
      const page=document.body.dataset.marketPage;
      if(page==='browse'){if(checkEnabled())await bindBrowse()}
      else if(page==='sell'){if(checkEnabled())await initSell()}
      else if(page==='item'){if(checkEnabled())await loadItem()}
    } catch(error) { const page=document.body.dataset.marketPage;const host=page==='browse'&&query.get('inbox')==='1'?$('#market-inbox-list'):page==='item'?$('#market-item-detail'):page==='sell'?$('#market-sell-message'):$('#market-listing-grid');if(host)FXStates.fail(host,error,{retry:()=>page==='browse'?(query.get('inbox')==='1'?loadInbox():loadBrowse()):page==='item'?loadItem():initSell()}); }
  });
})();
