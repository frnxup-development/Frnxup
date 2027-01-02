(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const money = (minor,currency='NGN') => new Intl.NumberFormat(currency==='USD'?'en-US':'en-NG', {style:'currency', currency:currency==='USD'?'USD':'NGN', maximumFractionDigits:2}).format(Number(minor || 0) / 100);
  const toast = msg => { const el = $('#ads-toast'); if (!el) return; el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 4000); };
  const statusLabel = s => ({draft:'Draft',pending_payment:'Awaiting payment',pending_review:'Payment confirmed · under review',approved:'Approved',active:'Active',paused:'Paused',completed:'Completed',rejected:'Rejected',cancelled:'Cancelled'}[s] || s || 'Unknown');
  const safeUrl = value => { if (!value) return null; try { const u = new URL(value); return u.protocol === 'https:' ? u.href : null; } catch (_) { return null; } };
  const allowedImageTypes = ['image/jpeg','image/png','image/webp','image/gif'];
  const allowedVideoTypes = ['video/mp4','video/webm','video/quicktime'];
  let business = null, campaigns = [], promotedPost = null, previewObjectUrl = null, promotedMediaUrl = '', billingRates = { NGN: 50000, USD: 500 }, campaignMinimums = { NGN: 100000, USD: 1000 };

  function showAlert(message, kind = 'info') { const el = $('#ads-alert'); if (!el) return; el.textContent = message; el.className = 'fx-ads-alert ' + kind; }
  function setBusinessForm(row) {
    const form = $('#business-form');
    if (!form) return;
    if (!row) { form.reset(); $('#business-save').textContent = 'Register business'; return; }
    for (const key of ['business_name','business_type','contact_email','contact_phone','website_url','address']) {
      if (form.elements[key]) form.elements[key].value = row[key] || '';
    }
    $('#business-save').textContent = 'Update business profile';
  }
  async function loadSettings() {
    const {data,error} = await FX.client.from('ad_platform_settings').select('payment_instructions,minimum_campaign_kobo,minimum_campaign_usd_cents,ads_enabled,cpm_rate_ngn_kobo_per_1000,cpm_rate_usd_cents_per_1000,ads_cpm_billing_enabled').eq('id',true).maybeSingle();
    if (error) { $('#payment-instructions').textContent = 'Payment instructions are currently unavailable.'; return; }
    $('#payment-instructions').textContent = data?.payment_instructions || 'Contact Frnxup support for current advertising payment instructions.';
    billingRates = { NGN: Number(data?.cpm_rate_ngn_kobo_per_1000 || 50000), USD: Number(data?.cpm_rate_usd_cents_per_1000 || 500) };
    campaignMinimums = { NGN: Number(data?.minimum_campaign_kobo || 100000), USD: Number(data?.minimum_campaign_usd_cents || 1000) };
    if (data?.ads_cpm_billing_enabled === false) showAlert('Ads can be delivered and viewable impressions measured without charge. CPM billing remains disabled until Frnxup enables it.','info');
    const input = $('#campaign-form [name=total_budget]');
    if (input && data?.minimum_campaign_kobo) input.min = Math.ceil(data.minimum_campaign_kobo / 100);
    if (input) input.dataset.minimumUsd = String(data?.minimum_campaign_usd_cents || 1000);
    if (data?.ads_enabled === false) showAlert('Frnxup advertising is temporarily paused by the platform administrator. Your existing records remain available.','error');
  }
  async function loadBusiness() {
    const {data,error} = await FX.client.from('ad_business_accounts').select('*').is('closed_at',null).maybeSingle();
    if (error) throw error;
    business = data || null;
    const closeButton = $('#business-close');
    if (business) {
      setBusinessForm(business);
      const locked = business.verification_status === 'verified';
      $('#business-form').querySelectorAll('input,select').forEach(x => { x.disabled = locked; });
      $('#business-save').disabled = locked;
      closeButton.hidden = false;
      $('#business-status').textContent = business.verification_status;
      $('#business-status').className = 'fx-ads-pill ' + business.verification_status;
      $('#campaign-form').querySelectorAll('input,select,textarea,button').forEach(x => { x.disabled = false; });
      showAlert(locked ? 'Your business is verified. You can create, submit and manage campaigns.' : `Business verification status: ${business.verification_status}. You can prepare drafts, but submission requires verification.`, locked ? 'success' : 'info');
    } else {
      setBusinessForm(null);
      closeButton.hidden = true;
      $('#business-save').disabled = false;
      $('#business-form').querySelectorAll('input,select').forEach(x => { x.disabled = false; });
      $('#business-status').textContent = 'Not registered';
      $('#business-status').className = 'fx-ads-pill';
      $('#campaign-form').querySelectorAll('input,select,textarea,button').forEach(x => { x.disabled = true; });
      showAlert('Register your business first. Frnxup will review your business profile before campaigns can be submitted.','info');
    }
    syncCtaPicker();
  }
  async function loadSummary() {
    const {data,error} = await FX.client.rpc('frnxup_ads_business_summary');
    if (error) throw error;
    const v = data || {};
    const feed = v.feed_performance || {};
    const general = feed.general_live || {};
    const creator = feed.creator_feeds || {};
    $('#ads-stats').innerHTML = `<article><small>Campaigns</small><b>${Number(v.campaign_count || 0).toLocaleString()}</b></article><article><small>Billed impressions</small><b>${Number(v.billed_impressions || 0).toLocaleString()}</b></article><article><small>Unbilled viewable views</small><b>${Number(v.unbilled_viewable_impressions || 0).toLocaleString()}</b></article><article><small>Recorded clicks</small><b>${Number(v.clicks || 0).toLocaleString()}</b></article><article><small>General-feed delivery tokens</small><b>${Number(general.tokens_issued || 0).toLocaleString()}</b></article><article><small>Creator-feed delivery tokens</small><b>${Number(creator.tokens_issued || 0).toLocaleString()}</b></article><article><small>General-feed verified views</small><b>${Number(general.viewable_impressions || 0).toLocaleString()}</b></article><article><small>Creator-feed verified views</small><b>${Number(creator.viewable_impressions || 0).toLocaleString()}</b></article><article><small>General-feed clicks</small><b>${Number(general.clicks || 0).toLocaleString()}</b></article><article><small>Creator-feed clicks</small><b>${Number(creator.clicks || 0).toLocaleString()}</b></article><article><small>Recorded ad spend · NGN</small><b>${money(v.spend_ngn_minor ?? v.spend_kobo ?? 0,'NGN')}</b></article><article><small>Recorded ad spend · USD</small><b>${money(v.spend_usd_cents || 0,'USD')}</b></article><article><small>Ad likes</small><b>${Number(v.likes || 0).toLocaleString()}</b></article><article><small>Ad comments</small><b>${Number(v.comments || 0).toLocaleString()}</b></article><article><small>Ad saves</small><b>${Number(v.saves || 0).toLocaleString()}</b></article><article><small>Ad shares</small><b>${Number(v.shares || 0).toLocaleString()}</b></article>`;
  }
  async function loadCampaigns() {
    const host = $('#campaign-list');
    // Server-side payment reconciliation and budget-state sync are authoritative.
    const {error:syncError} = await FX.client.rpc('frnxup_ads_sync_my_campaign_payment_statuses');
    if (syncError) throw new Error(syncError.message || 'Payment status could not be refreshed. Apply the Frnxup Ads payment-status migration.');
    const {data,error} = await FX.client.from('ad_campaigns')
      .select('id,campaign_name,total_budget_kobo,daily_budget_kobo,cpm_rate_minor_per_1000,currency_code,status,objective,ad_format,created_at,admin_notes,source_post_id,ad_creatives(review_status,review_notes),ad_campaign_payments(id,status,amount_kobo,currency_code,payment_method,payment_reference,created_at,reviewed_at)')
      .order('created_at',{ascending:false});
    if (error) throw error;
    const {data:billingData,error:billingError} = await FX.client.rpc('frnxup_ads_business_billing_summary');
    if (billingError) throw billingError;
    const billingByCampaign = new Map((billingData?.campaigns || []).map(x => [x.campaign_id,x]));
    campaigns = (data || []).map(c => {
      const billing = billingByCampaign.get(c.id) || {};
      return { ...c, status: billing.status || c.status, pause_reason: billing.pause_reason || null, billing };
    });
    if (!campaigns.length) { host.innerHTML = '<p class="fx-ads-muted">You have not created any campaigns yet.</p>'; return; }
    host.innerHTML = campaigns.map(c => {
      const payments = (c.ad_campaign_payments || []).slice().sort((a,b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      const currency = c.currency_code || 'NGN';
      const billing = c.billing || {};
      const confirmed = Number(billing.funded_minor ?? payments.filter(p => p.status === 'confirmed' && (p.currency_code || currency) === currency)
        .reduce((sum,p) => sum + Number(p.amount_kobo || 0), 0));
      const fundingGap = Number(billing.funding_gap_minor ?? Math.max(0, Number(c.total_budget_kobo || 0) - confirmed));
      const ledger = billing.recent_entries || [];
      const spent = Number(billing.spent_minor || 0), available = Number(billing.available_minor || 0);
      const todaySpent = Number(billing.today_spent_minor || 0);
      const dailyCap = Number(c.daily_budget_kobo ?? billing.daily_budget_minor ?? 0);
      const cpmRate = Number(c.cpm_rate_minor_per_1000 || billing.cpm_rate_minor_per_1000 || billingRates[currency] || 0);
      const billedViews = Number(billing.billed_impressions || 0);
      const budgetRemaining = Number(billing.budget_remaining_minor ?? Math.max(0,Number(c.total_budget_kobo || 0)-spent));
      const billingLine = `<small class="fx-ads-billing-progress">Spent: ${money(spent,currency)} · Available: ${money(available,currency)} · Budget remaining: ${money(budgetRemaining,currency)} · Billed views: ${billedViews.toLocaleString()} · Today: ${money(todaySpent,currency)}${dailyCap > 0 ? ` / daily cap ${money(dailyCap,currency)}` : ' · No daily cap'} · CPM: ${money(cpmRate,currency)} / 1,000 verified views</small>`;
      const historyRows = ledger.map(x => `<small>${FX.esc(x.entry_type)} · ${new Date(x.created_at).toLocaleString()} · ${money(x.amount_minor,x.currency_code || currency)}${x.description ? ` · ${FX.esc(x.description)}` : ''}</small>`).join('');
      const historyBlock = ledger.length ? `<details class="fx-ads-ledger-history"><summary>Recent financial history (last ${ledger.length})</summary>${historyRows}</details>` : '';
      const latest = payments[0];
      const budgetPaused = c.pause_reason === 'budget_exhausted';
      const manualPaused = c.status === 'paused' && !budgetPaused;
      let paymentLabel = budgetPaused ? 'Out of budget · Paused' : statusLabel(c.status);
      if (!budgetPaused && c.status === 'pending_payment') {
        if (latest?.status === 'under_review') paymentLabel = 'Payment under review';
        else if (confirmed > 0) paymentLabel = 'Partially funded · payment verified';
        else if (latest?.status === 'submitted') paymentLabel = 'Payment submitted · awaiting confirmation';
        else if (latest?.status === 'expired') paymentLabel = 'Payment attempt expired';
        else if (latest?.status === 'failed') paymentLabel = 'Payment failed';
        else paymentLabel = 'Awaiting payment';
      }
      const hasProtectedPayment = payments.some(p => ['under_review','confirmed','refunded'].includes(p.status));
      const hasOpenPayment = payments.some(p => ['submitted','under_review'].includes(p.status));
      const paymentAction = c.status === 'pending_payment' && fundingGap > 0
        ? (hasOpenPayment ? `<button class="button subtle" type="button" disabled>Payment processing</button>` : `<button class="button subtle" data-pay-campaign="${c.id}">${latest?.status === 'failed' || latest?.status === 'expired' ? 'Try payment again' : 'Start payment'}</button>`)
        : '';
      const verifyAction = latest && ['submitted','under_review','expired','failed'].includes(latest.status)
        ? `<button class="button subtle" data-verify-payment="${latest.id}">Refresh payment status</button>` : '';
      const cancelAction = c.status === 'pending_payment' && !hasProtectedPayment
        ? `<button class="button fx-ads-danger-button fx-ads-cancel-payment" data-cancel-payment="${c.id}">Cancel payment process</button>` : '';
      const fundingLine = confirmed > 0 && c.status === 'pending_payment'
        ? `<small class="fx-ads-funding-progress">Verified funding: ${money(confirmed,currency)} · Still required: ${money(fundingGap,currency)}</small>` : '';
      const canTopUp = ['active','approved','paused','pending_review'].includes(c.status);
      const topUpButton = canTopUp && !budgetPaused
        ? `<button class="button subtle" data-topup-campaign="${c.id}" ${hasOpenPayment ? 'disabled title="A payment is already awaiting confirmation"' : ''}>${hasOpenPayment ? 'Payment processing' : 'Increase budget'}</button>` : '';
      const budgetAlert = budgetPaused
        ? `<div class="fx-ads-budget-alert" role="alert"><strong>Out of budget · Ads paused</strong><p>Your campaign has no spendable budget remaining. Top up the campaign to increase its budget and automatically resume delivery after provider confirmation, provided the campaign is still approved, in date and eligible.</p><button class="button fx-ads-budget-topup" data-topup-campaign="${c.id}" ${hasOpenPayment ? 'disabled' : ''}>${hasOpenPayment ? 'Top-up awaiting confirmation' : 'Top up & resume ads'}</button><a href="#campaign-form">Or create a new campaign with a new budget</a></div>` : '';
      const manualPauseNote = manualPaused
        ? `<small class="fx-ads-manual-pause-note">This campaign was paused manually. Adding funds will increase its budget, but it will remain paused until Frnxup reactivates it.</small>` : '';
      const statusClass = budgetPaused ? 'budget-exhausted' : c.status;
      return `<article class="fx-ads-campaign ${budgetPaused ? 'is-budget-exhausted' : ''}"><div><h3>${FX.esc(c.campaign_name)}</h3><p>${FX.esc(c.objective)} · ${FX.esc(String(c.ad_format || '').replaceAll('_',' '))} · ${new Date(c.created_at).toLocaleDateString()}</p>${c.source_post_id ? '<span class="fx-ads-source-tag">Promoted Page post</span>' : ''}${c.admin_notes ? `<small class="fx-ads-campaign-note">Frnxup review: ${FX.esc(c.admin_notes)}</small>` : ''}${(c.ad_creatives||[]).filter(x=>x.review_notes).map(x=>`<small class="fx-ads-campaign-note">Creative review: ${FX.esc(x.review_notes)}</small>`).join('')}${fundingLine}${manualPauseNote}${billingLine}${budgetAlert}${historyBlock}</div><div class="fx-ads-campaign-side"><b>${money(c.total_budget_kobo,currency)}</b><span class="fx-ads-pill ${FX.esc(statusClass)}">${FX.esc(paymentLabel)}</span>${c.status === 'draft' || c.status === 'rejected' ? `<button class="button subtle" data-submit-campaign="${c.id}">Submit campaign</button>` : ''}${verifyAction}${paymentAction}${topUpButton}${cancelAction}${['active','approved','pending_review'].includes(c.status) ? `<button class="button subtle" data-pause-campaign="${c.id}">Pause campaign</button>` : ''}</div></article>`;
    }).join('');
  }
  async function saveBusiness(event) {
    event.preventDefault();
    const form = event.currentTarget, f = new FormData(form);
    const payload = {owner_user_id:FX.user.id,business_name:String(f.get('business_name')).trim(),business_type:String(f.get('business_type')),contact_email:String(f.get('contact_email') || '').trim() || null,contact_phone:String(f.get('contact_phone') || '').trim() || null,website_url:safeUrl(String(f.get('website_url') || '')),address:String(f.get('address') || '').trim() || null};
    const button = $('#business-save'); button.disabled = true;
    try {
      let result;
      if (business) result = await FX.client.from('ad_business_accounts').update(payload).eq('id',business.id).select().single();
      else result = await FX.client.from('ad_business_accounts').insert(payload).select().single();
      if (result.error) throw result.error;
      business = result.data; setBusinessForm(business); await loadBusiness(); await loadSummary();
      toast('Business profile saved. It is awaiting Frnxup verification.');
    } catch (e) { toast(e.message || 'Business profile could not be saved.'); }
    finally { button.disabled = false; }
  }
  async function closeBusiness() {
    if (!business) return;
    const accepted = confirm('Close this Frnxup advertiser business? Its active advertisements will stop and its campaigns will be paused or cancelled. Financial and campaign records will be retained. You can register another business later.');
    if (!accepted) return;
    const reason = prompt('Optional reason for closing this business:') || '';
    const button = $('#business-close'); button.disabled = true;
    try {
      const {data,error} = await FX.client.rpc('frnxup_ads_close_business',{p_reason:reason.trim() || null});
      if (error) throw error;
      business = null;
      await Promise.all([loadBusiness(),loadSummary(),loadCampaigns()]);
      showAlert(data?.financial_review_required ? 'Business closed. Any funded balances and payment records have been flagged for Frnxup administrator review.' : 'Business closed. Your historical campaign and payment records have been retained.','success');
      toast('Your advertiser business has been closed.');
    } catch (e) { toast(e.message || 'Business could not be closed.'); }
    finally { button.disabled = false; }
  }
  function clearCreativePreview() {
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
    const host = $('#creative-preview'); if (host) host.replaceChildren();
  }
  function syncCtaPicker() {
    const select = $('#campaign-cta-select');
    const host = $('#ads-cta-picker');
    if (!select || !host || !window.FXAdCta) return;
    host.querySelectorAll('[data-cta-value]').forEach(button => {
      const selected = button.dataset.ctaValue === select.value;
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      button.classList.toggle('is-selected', selected);
      button.disabled = select.disabled;
    });
  }
  function initCtaPicker() {
    const select = $('#campaign-cta-select');
    const host = $('#ads-cta-picker');
    if (!select || !host || !window.FXAdCta) return;
    const current = select.value || 'Learn more';
    select.innerHTML = window.FXAdCta.options.map(item => `<option value="${window.FXAdCta.escapeHtml(item.label)}">${window.FXAdCta.escapeHtml(item.label)}</option>`).join('');
    select.value = window.FXAdCta.options.some(item => item.label === current) ? current : 'Learn more';
    host.replaceChildren();
    window.FXAdCta.options.forEach(item => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'fx-ads-cta-option';
      button.dataset.ctaValue = item.label;
      button.setAttribute('aria-label', item.label);
      button.setAttribute('aria-pressed', item.label === select.value ? 'true' : 'false');
      button.innerHTML = window.FXAdCta.buttonMarkup(item.label, 'fx-ads-picker');
      button.addEventListener('click', () => {
        if (select.disabled) return;
        select.value = item.label;
        syncCtaPicker();
        renderCreativePreview();
      });
      host.append(button);
    });
    syncCtaPicker();
  }
  function createPreviewDevice(device, mediaUrl, mediaType, form, label) {
    const pane = document.createElement('section');
    pane.className = `fx-ads-preview-device fx-ads-preview-device--${device}`;
    const heading = document.createElement('h4');
    heading.textContent = device === 'desktop' ? 'Desktop feed preview' : 'Mobile feed preview';
    pane.append(heading);
    const frame = document.createElement('div');
    frame.className = device === 'mobile' ? 'fx-ads-preview-phone' : 'fx-ads-preview-desktop-frame';
    const card = document.createElement('article');
    card.className = `fx-ads-feed-preview fx-ads-feed-preview--${device}`;
    const top = document.createElement('div');
    top.className = 'fx-ads-feed-preview-head';
    const identity = document.createElement('div');
    identity.className = 'fx-ads-preview-identity';
    const businessName = document.createElement('b');
    businessName.textContent = business?.business_name || 'Your business';
    const sponsored = document.createElement('small');
    sponsored.textContent = 'Sponsored · Public';
    identity.append(businessName, sponsored);
    const more = document.createElement('span');
    more.className = 'fx-ads-preview-more';
    more.textContent = '•••';
    top.append(identity, more);
    card.append(top);
    if (mediaUrl) {
      const media = document.createElement(mediaType === 'video' ? 'video' : 'img');
      media.src = mediaUrl;
      media.className = 'fx-ads-preview-media';
      if (media.tagName === 'VIDEO') { media.controls = true; media.playsInline = true; }
      else media.alt = 'Advertisement creative preview';
      card.append(media);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'fx-ads-preview-placeholder';
      placeholder.textContent = 'Your advertisement image or video will appear here';
      card.append(placeholder);
    }
    const copy = document.createElement('div');
    copy.className = 'fx-ads-feed-preview-copy';
    const headline = document.createElement('b');
    headline.textContent = form.elements.headline.value.trim() || 'Your advertisement headline';
    const body = document.createElement('p');
    body.textContent = form.elements.body.value.trim() || 'Your advertisement text will appear here.';
    copy.append(headline, body);
    card.append(copy);
    const cta = document.createElement('span');
    cta.className = 'fx-ads-feed-preview-cta';
    cta.innerHTML = window.FXAdCta ? window.FXAdCta.buttonMarkup(label, 'fx-ads-preview-cta') : label;
    card.append(cta);
    const actions = document.createElement('div');
    actions.className = 'fx-ads-preview-actions';
    actions.innerHTML = '<span>♡ Like</span><span>Comment</span><span>Share</span>';
    card.append(actions);
    frame.append(card);
    pane.append(frame);
    return pane;
  }
  function renderCreativePreview() {
    const host = $('#creative-preview'); if (!host) return;
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
    host.replaceChildren();
    const form = $('#campaign-form');
    const file = $('#creative-file')?.files?.[0];
    let mediaUrl = promotedMediaUrl;
    let mediaType = String(form.elements.media_type.value || 'image');
    if (file && file.size) {
      previewObjectUrl = URL.createObjectURL(file);
      mediaUrl = previewObjectUrl;
      mediaType = file.type.startsWith('video/') ? 'video' : 'image';
    }
    const label = form.elements.call_to_action.value || 'Learn more';
    const previews = document.createElement('div');
    previews.className = 'fx-ads-preview-duo';
    previews.append(
      createPreviewDevice('desktop', mediaUrl, mediaType, form, label),
      createPreviewDevice('mobile', mediaUrl, mediaType, form, label)
    );
    host.append(previews);
    const foot = document.createElement('small');
    foot.className = 'fx-ads-preview-caption';
    foot.textContent = 'Live preview · Changes to your headline, text, media and button are reflected here. This preview does not publish or charge you.';
    host.append(foot);
    if (file && file.size) {
      const name = document.createElement('small');
      name.textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB`;
      host.append(name);
    }
  }
  function previewCreativeFile() {
    const file = $('#creative-file')?.files?.[0];
    const form = $('#campaign-form');
    if (file && allowedVideoTypes.includes(file.type)) { form.elements.media_type.value = 'video'; form.elements.ad_format.value = 'feed_video'; }
    else if (file && allowedImageTypes.includes(file.type)) { form.elements.media_type.value = 'image'; form.elements.ad_format.value = 'feed_image'; }
    else if (!file && promotedPost?.post?.media_path) {
      const type = String(promotedPost.post.media_type || '').toLowerCase() === 'video' ? 'video' : 'image';
      form.elements.media_type.value = type; form.elements.ad_format.value = type === 'video' ? 'feed_video' : 'feed_image';
    } else if (!file) { form.elements.media_type.value = 'image'; form.elements.ad_format.value = 'feed_text'; }
    renderCreativePreview();
  }
  async function loadPromotedPost() {
    const postId = new URLSearchParams(location.search).get('promote_post');
    if (!postId) return;
    const banner = $('#promote-post-banner');
    try {
      const {data:post,error:postError} = await FX.client.from('posts')
        .select('id,user_id,page_id,body,media_path,media_type,status,visibility')
        .eq('id',postId).eq('user_id',FX.user.id).eq('status','published').eq('visibility','public').maybeSingle();
      if (postError) throw postError;
      if (!post?.page_id) throw new Error('Only your own published public Frnxup Page posts can be promoted.');
      const {data:pageRow,error:pageError} = await FX.client.from('frnxup_pages')
        .select('id,name,slug,owner_user_id,status,visibility_mode').eq('id',post.page_id)
        .eq('owner_user_id',FX.user.id).eq('status','active').eq('visibility_mode','public').maybeSingle();
      if (pageError) throw pageError;
      if (!pageRow) throw new Error('The Page must be active and public before one of its posts can be promoted.');
      promotedPost = {post,page:pageRow};
      const form = $('#campaign-form');
      form.elements.campaign_name.value = `${pageRow.name} - boosted post`.slice(0,120);
      form.elements.headline.value = (String(post.body || '').trim().split(/\r?\n/)[0] || `Update from ${pageRow.name}`).slice(0,100);
      form.elements.body.value = String(post.body || '').slice(0,500);
      form.elements.destination_url.value = `${location.origin}/Pages/page.html?slug=${encodeURIComponent(pageRow.slug)}`;
      if (post.media_path) {
        form.elements.media_path.value = post.media_path;
        const type = String(post.media_type || '').toLowerCase() === 'video' ? 'video' : 'image';
        form.elements.media_type.value = type;
        form.elements.ad_format.value = type === 'video' ? 'feed_video' : 'feed_image';
        const url = await FX.mediaUrl(post.media_path);
        if (url) { promotedMediaUrl = url; renderCreativePreview(); }
      } else {
        form.elements.ad_format.value = 'feed_text';
        form.elements.media_type.value = 'image';
      }
      banner.hidden = false;
      banner.innerHTML = `<b>Promoting a Page post: ${FX.esc(pageRow.name)}</b><span>Your post text, image/video and Page destination have been pre-filled. Review them and choose a budget and audience. The original Page post will not be changed.</span>`;
      showAlert('Your Page post is ready to promote. Confirm the creative, budget, audience and dates before saving the campaign draft.','success');
    } catch (error) {
      promotedPost = null;
      banner.hidden = false;
      banner.textContent = error.message || 'The selected Page post could not be loaded for promotion.';
      showAlert(error.message || 'The selected Page post could not be loaded for promotion.','error');
    }
  }
  async function createCampaign(event) {
    event.preventDefault();
    if (!business) { toast('Register a business first.'); return; }
    if (business.verification_status !== 'verified') { toast('Your business must be verified before campaign creation.'); return; }
    const form = event.currentTarget, f = new FormData(form);
    const currency = String(f.get('currency_code') || 'NGN').toUpperCase();
    const amount = Math.round(Number(f.get('total_budget')) * 100);
    const dailyBudget = Math.round(Number(f.get('daily_budget') || 0) * 100);
    if (!Number.isFinite(dailyBudget) || dailyBudget < 0 || dailyBudget > amount) { toast('Daily spending cap must be zero or less than or equal to the total campaign budget.'); return; }
    const minNgn = 100000, minUsd = Number($('#campaign-form [name=total_budget]')?.dataset.minimumUsd || 1000);
    const minimum = currency === 'USD' ? minUsd : minNgn;
    if (!['NGN','USD'].includes(currency) || !Number.isFinite(amount) || amount < minimum) { toast(currency === 'USD' ? 'Minimum campaign budget is $' + (minUsd / 100).toFixed(2) + '.' : 'Minimum campaign budget is ₦1,000.'); return; }
    const start = f.get('starts_at') ? new Date(f.get('starts_at') + 'T00:00:00').toISOString() : null;
    const end = f.get('ends_at') ? new Date(f.get('ends_at') + 'T23:59:59').toISOString() : null;
    if (start && end && new Date(end) <= new Date(start)) { toast('End date must be after start date.'); return; }
    const ctaLabel = String(f.get('call_to_action') || 'Learn more');
    const url = safeUrl(String(f.get('destination_url') || ''));
    const ctaIssue = window.FXAdCta ? window.FXAdCta.validateDestination(ctaLabel, url) : (!url ? 'Add an HTTPS destination URL for this ad button.' : '');
    if (ctaIssue) { toast(ctaIssue); $('#campaign-form [name=destination_url]').focus(); return; }
    const file = f.get('creative_file');
    let mediaPath = String(f.get('media_path') || '').trim();
    let mediaType = String(f.get('media_type') || 'image');
    let uploadedPath = null;
    const button = $('#campaign-create');
    button.disabled = true;
    try {
      if (file && file.size) {
        const type = String(file.type || '').toLowerCase();
        if (allowedImageTypes.includes(type)) {
          if (file.size > 10 * 1024 * 1024) throw new Error('Images must be 10 MB or smaller.');
          mediaType = 'image';
        } else if (allowedVideoTypes.includes(type)) {
          if (file.size > 50 * 1024 * 1024) throw new Error('Videos must be 50 MB or smaller.');
          mediaType = 'video';
        } else throw new Error('Choose a JPG, PNG, WEBP or GIF image, or an MP4, WEBM or MOV video.');
        $('#creative-upload-progress').hidden = false;
        uploadedPath = await FX.upload(file,'ads');
        mediaPath = uploadedPath;
      }
      let format = String(f.get('ad_format'));
      if (mediaPath) format = mediaType === 'video' ? 'feed_video' : 'feed_image';
      else format = 'feed_text';
      if (format === 'feed_image' && (!mediaPath || mediaType !== 'image')) throw new Error('Image campaigns need an image creative.');
      if (format === 'feed_video' && (!mediaPath || mediaType !== 'video')) throw new Error('Video campaigns need a video creative.');
      const {data:c,error} = await FX.client.from('ad_campaigns').insert({
        business_id:business.id,owner_user_id:FX.user.id,campaign_name:String(f.get('campaign_name')).trim(),
        objective:String(f.get('objective')),ad_format:format,destination_url:url,
        target_country:String(f.get('target_country') || 'Nigeria').trim(),target_state:String(f.get('target_state') || '').trim() || null,
        target_category:String(f.get('target_category') || '').trim() || null,total_budget_kobo:amount,daily_budget_kobo:dailyBudget,currency_code:currency,
        starts_at:start,ends_at:end,status:'draft',source_post_id:promotedPost?.post?.id || null
      }).select().single();
      if (error) throw error;
      const {error:creativeError} = await FX.client.from('ad_creatives').insert({
        campaign_id:c.id,headline:String(f.get('headline')).trim(),body:String(f.get('body') || '').trim(),
        media_path:mediaPath || null,media_type:mediaType,call_to_action:String(f.get('call_to_action')),
        destination_url:url
      });
      if (creativeError) {
        await FX.client.from('ad_campaigns').delete().eq('id',c.id);
        throw creativeError;
      }
      await loadCampaigns();
      if (promotedPost) {
        promotedPost = null;
        $('#promote-post-banner').hidden = true;
        const next = new URL(location.href); next.searchParams.delete('promote_post'); next.searchParams.delete('page_id'); history.replaceState({},'',next.pathname + next.search);
      }
      form.reset(); promotedMediaUrl = ''; syncCtaPicker(); renderCreativePreview();
      $('#creative-upload-progress').hidden = true;
      toast('Campaign draft saved. Submit it when ready.');
    } catch (e) {
      if (uploadedPath) { try { await FX.client.storage.from('frnxup-media').remove([uploadedPath]); } catch (_) {} }
      toast(e.message || 'Campaign could not be created.');
    } finally {
      $('#creative-upload-progress').hidden = true;
      button.disabled = false;
    }
  }
  async function loadPaymentMethods(currency) {
    const select = $('#payment-method');
    select.innerHTML = '<option value="">Loading available methods…</option>';
    const {data,error} = await FX.client.functions.invoke('frnxup-payment-methods', { method: 'GET' });
    if (error) throw error;
    if (data?.error) throw new Error(data.error);
    const methods = (data?.methods || []).filter(m => (m.currencies || []).includes(currency));
    if (!methods.length) {
      select.innerHTML = '<option value="">No payment method is currently available for ' + FX.esc(currency) + '</option>';
      $('#payment-continue').disabled = true;
      $('#payment-method-description').textContent = 'Frnxup has not enabled a configured provider for this currency yet. Contact support; do not transfer funds to unofficial accounts.';
      return;
    }
    select.innerHTML = '<option value="">Choose a payment method</option>' + methods.map(m => '<option value="' + FX.esc(m.id) + '" data-description="' + FX.esc(m.description || '') + '">' + FX.esc(m.label) + '</option>').join('');
    $('#payment-continue').disabled = false;
    $('#payment-method-description').textContent = 'Choose a secure provider checkout. Available methods are limited to the selected currency.';
  }
  async function verifyCampaignPayment(input) {
    await Promise.all([loadSummary(),loadCampaigns()]);
    const wantedId = input?.payment_id ? String(input.payment_id) : '';
    const wantedReference = input?.reference ? String(input.reference) : '';
    let payment = null;
    for (const campaign of campaigns) {
      payment = (campaign.ad_campaign_payments || []).find(p =>
        (wantedId && p.id === wantedId) || (wantedReference && p.payment_reference === wantedReference));
      if (payment) break;
    }
    if (payment?.status === 'confirmed') {
      showAlert('Payment confirmed by Frnxup. Your campaign funding and budget have been updated.','success');
      toast('Campaign payment confirmed.');
      return { verified: true, status: 'confirmed' };
    }
    if (payment?.status === 'under_review') {
      showAlert('The provider response needs finance review. The campaign budget has not been increased yet.','error');
      return { verified: false, status: 'under_review' };
    }
    if (payment?.status === 'failed' || payment?.status === 'expired' || payment?.status === 'rejected') {
      showAlert('This payment was not confirmed. You can start another secure checkout from the campaign card.','error');
      return { verified: false, status: payment.status };
    }
    showAlert('We have not received provider confirmation yet. Your campaign budget will update automatically after the signed provider confirmation is processed. Refresh again shortly.','info');
    return { verified: false, status: payment?.status || 'pending' };
  }

  function openPayment(id, increaseBudget = false) {
    const c = campaigns.find(x => x.id === id); if (!c) return;
    const form = $('#payment-form'); form.reset(); form.elements.campaign_id.value = id;
    form.elements.budget_increase.value = increaseBudget ? 'true' : 'false';
    const currency = c.currency_code || 'NGN';
    const billing = c.billing || {};
    const minMinor = Number(campaignMinimums[currency] || (currency === 'USD' ? 1000 : 100000));
    const fundingGap = Number(billing.funding_gap_minor ?? Math.max(0,Number(c.total_budget_kobo || 0)-Number(billing.funded_minor || 0)));
    const amountInput = form.elements.payment_amount;
    const amountMinor = increaseBudget ? minMinor : fundingGap;
    amountInput.value = (amountMinor / 100).toFixed(2);
    amountInput.min = (minMinor / 100).toFixed(2);
    amountInput.step = '0.01';
    amountInput.readOnly = !increaseBudget;
    $('#payment-modal-title').textContent = increaseBudget ? 'Increase campaign budget' : 'Secure campaign payment';
    $('#payment-amount-label').textContent = increaseBudget ? `Amount to add (${currency})` : `Remaining campaign funding (${currency})`;
    $('#payment-budget-note').textContent = increaseBudget
      ? `After Frnxup verifies the payment, this amount is added to the campaign budget and available funding. Minimum top-up: ${money(minMinor,currency)}. A campaign paused for budget exhaustion resumes automatically once its funding is confirmed and it remains eligible. A manually paused campaign stays paused.`
      : `The exact outstanding amount needed to fully fund this campaign. This initial payment does not increase the campaign budget beyond the amount already selected.`;
    $('#payment-campaign-label').textContent = `${c.campaign_name} · Current budget ${money(c.total_budget_kobo,currency)}`;
    $('#payment-continue').disabled = true;
    $('#payment-continue').textContent = increaseBudget ? 'Continue to secure top-up' : 'Continue to secure payment';
    $('#ads-modal').hidden = false;
    loadPaymentMethods(currency).catch(e => { $('#payment-method').innerHTML = '<option value="">Methods unavailable</option>'; $('#payment-method-description').textContent = e.message || 'Payment methods could not be loaded.'; toast(e.message || 'Payment methods could not be loaded.'); });
  }

  async function submitCampaign(id) {
    try { const {error} = await FX.client.rpc('frnxup_ads_submit_campaign',{p_campaign_id:id}); if (error) throw error; await loadCampaigns(); toast('Campaign submitted. Review the payment instructions and submit payment details.'); }
    catch (e) { toast(e.message || 'Campaign could not be submitted.'); }
  }
  async function pauseCampaign(id) {
    if (!confirm('Pause this campaign? Its sponsored delivery will stop. Frnxup administrator approval is required to activate it again.')) return;
    try { const {error} = await FX.client.rpc('frnxup_ads_advertiser_control',{p_campaign_id:id,p_action:'pause'}); if (error) throw error; await loadCampaigns(); toast('Campaign paused.'); }
    catch (e) { toast(e.message || 'Campaign could not be paused.'); }
  }
  async function cancelCampaignPayment(id) {
    const accepted = confirm('Cancel this unpaid checkout and return the saved campaign to draft? Unpaid checkout attempts will be expired, and your campaign and payment history will be kept. You can submit the campaign again later. A provider checkout page may not be remotely voided; if the provider later verifies a completed charge, Frnxup will reconcile it and move the campaign into review.');
    if (!accepted) return;
    try {
      const {data,error} = await FX.client.rpc('frnxup_ads_cancel_campaign_payment',{p_campaign_id:id});
      if (error) throw error;
      if (data?.ok !== true) throw new Error(data?.message || 'The payment process could not be cancelled.');
      await loadCampaigns();
      toast('Payment process cancelled. Your campaign is saved as a draft.');
    } catch (e) { toast(e.message || 'Payment process could not be cancelled.'); }
  }
  async function startSecureCheckout(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const campaignId = form.elements.campaign_id.value;
    const selected = String(form.elements.payment_method.value || '');
    const button = $('#payment-continue');
    const campaign = campaigns.find(x => x.id === campaignId);
    const currency = campaign?.currency_code || 'NGN';
    const amountMajor = Number(form.elements.payment_amount.value);
    const amountMinor = Math.round(amountMajor * 100);
    const increaseBudget = form.elements.budget_increase.value === 'true';
    if (!campaign || !selected) { toast('Choose an available payment method.'); return; }
    if (!Number.isFinite(amountMajor) || !Number.isSafeInteger(amountMinor) || amountMinor <= 0) { toast('Enter a valid campaign payment amount.'); return; }
    if (increaseBudget && amountMinor < Number(campaignMinimums[currency] || (currency === 'USD' ? 1000 : 100000))) { toast('The top-up amount is below the minimum campaign funding amount.'); return; }
    if (!increaseBudget && amountMinor !== Number(campaign.billing?.funding_gap_minor || 0)) { toast('The initial payment amount must match the remaining campaign funding. Refresh the campaign and try again.'); return; }
    const parts = selected.split(':');
    if (parts.length !== 2) { toast('The selected payment method is invalid.'); return; }
    button.disabled = true; button.textContent = 'Connecting securely…';
    try {
      const {data,error} = await FX.client.functions.invoke('frnxup-ads-campaign-checkout',{body:{
        campaign_id:campaignId,amount_minor:amountMinor,budget_increase:increaseBudget,provider:parts[0],method:parts[1]
      }});
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const checkoutUrl = safeUrl(data?.checkout_url);
      if (!checkoutUrl) throw new Error('The provider did not return a valid secure checkout URL.');
      location.href = checkoutUrl;
    } catch (e) {
      toast(e.message || 'Secure payment could not be started.');
      button.disabled = false; button.textContent = increaseBudget ? 'Continue to secure top-up' : 'Continue to secure payment';
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try {
      await FX.loadUser();
      if (!FX.user) { location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search)); return; }
      if (!FX.client) throw new Error('Supabase is not configured.');
      await loadSettings();
      await loadBusiness();
      await loadPromotedPost();
      const returnParams = new URLSearchParams(location.search);
      if (returnParams.get('payment') === 'return') {
        const returnReference = returnParams.get('ref');
        if (returnReference) {
          showAlert('Checking the provider-confirmed payment status…','info');
          try { await verifyCampaignPayment({reference:returnReference}); }
          catch (verifyError) { showAlert(verifyError.message || 'Payment verification could not complete. Use Check payment status in your campaign card to retry.','error'); }
        } else showAlert('Payment return received without a reference. Use Check payment status in your campaign card or contact Frnxup support.','info');
      }
      await Promise.all([loadSummary(),loadCampaigns()]);
      initCtaPicker();
      renderCreativePreview();
      $('#business-form').addEventListener('submit',saveBusiness);
      $('#business-close').addEventListener('click',closeBusiness);
      $('#campaign-form').addEventListener('submit',createCampaign);
      $('#creative-file').addEventListener('change',previewCreativeFile);
      ['headline','body','media_type'].forEach(name => $('#campaign-form').elements[name].addEventListener('input',renderCreativePreview));
      $('#campaign-form').elements.call_to_action.addEventListener('change',()=>{syncCtaPicker();renderCreativePreview();});
      $('#payment-form').addEventListener('submit',startSecureCheckout);
      $('#payment-method').addEventListener('change',e=>{const o=e.target.options[e.target.selectedIndex];$('#payment-method-description').textContent=o?.dataset?.description||'Payment method details will be provided by the selected payment provider.';});
      $('#payment-form').elements.payment_amount.addEventListener('input',()=>{const increase=$('#payment-form').elements.budget_increase.value==='true';$('#payment-continue').textContent=increase?'Continue to secure top-up':'Continue to secure payment';});
      $('#campaign-currency').addEventListener('change',e=>{const c=e.target.value;const input=$('#campaign-form [name=total_budget]');$('#campaign-budget-label').textContent='Total campaign budget ('+c+')';input.min=c==='USD'?Number(input.dataset.minimumUsd||1000)/100:1000;input.placeholder=c==='USD'?'e.g. 50.00':'e.g. 50000';input.step=c==='USD'?'0.01':'100';});
      $('#ads-refresh').addEventListener('click',async () => { await loadBusiness(); await Promise.all([loadSummary(),loadCampaigns()]); toast('Advertising workspace refreshed.'); });
      $('#campaign-list').addEventListener('click',e => {
        const submit = e.target.closest('[data-submit-campaign]'), pay = e.target.closest('[data-pay-campaign]'), topup = e.target.closest('[data-topup-campaign]'), pause = e.target.closest('[data-pause-campaign]'), cancel = e.target.closest('[data-cancel-payment]'), verify = e.target.closest('[data-verify-payment]');
        if (submit) submitCampaign(submit.dataset.submitCampaign);
        if (pay) openPayment(pay.dataset.payCampaign,false);
        if (topup && !topup.disabled) openPayment(topup.dataset.topupCampaign,true);
        if (pause) pauseCampaign(pause.dataset.pauseCampaign);
        if (cancel) cancelCampaignPayment(cancel.dataset.cancelPayment);
        if (verify) { verify.disabled = true; verifyCampaignPayment({payment_id:verify.dataset.verifyPayment}).catch(err => showAlert(err.message || 'Payment verification failed.','error')).finally(() => { verify.disabled = false; }); }
      });
      renderCreativePreview();
      $('#ads-modal-close').addEventListener('click',() => $('#ads-modal').hidden = true);
      $('#ads-modal').addEventListener('click',e => { if (e.target.id === 'ads-modal') $('#ads-modal').hidden = true; });
    } catch (e) { showAlert(e.message || 'Advertising workspace could not load.','error'); }
  });
})();
