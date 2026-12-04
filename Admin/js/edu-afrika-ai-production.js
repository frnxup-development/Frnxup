(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => window.FX?.esc ? window.FX.esc(value ?? '') : String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let providers = [];
  let configs = [];
  let busy = false;
  let publishBusy = false;
  const selectedAiQuestionIds = new Set();

  function setFeedback(id, message, good = false) {
    const el = $(id);
    if (el) {
      el.textContent = message || '';
      el.style.color = good ? '#CAAEDE' : '#ffb8b8';
    }
    if (id === 'edu-ai-publish-feedback') {
      const topStatus = $('edu-ai-workflow-status');
      if (topStatus) {
        topStatus.textContent = message || '';
        topStatus.style.color = good ? '#D0B7E1' : '#ffc1a8';
      }
    }
  }
  function setButtonBusy(id, state, label) {
    const el = $(id); if (!el) return;
    if (state) { el.dataset.previousText = el.textContent; el.textContent = label || 'Working…'; el.disabled = true; }
    else { el.textContent = el.dataset.previousText || el.textContent; el.disabled = false; delete el.dataset.previousText; }
  }
  function selectedProvider() { return providers.find(p => p.code === $('edu-ai-provider-select')?.value) || null; }
  function savedConfig(code) { return configs.find(c => c.provider_code === code) || null; }

  async function invoke(payload) {
    if (!window.FX?.client) throw new Error('Frnxup database client is not ready. Refresh the admin page and sign in again.');
    let staffToken = null;
    try { staffToken = sessionStorage.getItem('frnxup_admin_staff_session'); } catch (_) {}
    const { data, error } = await FX.client.functions.invoke('edu-afrika-generate-questions', { body: { ...payload, staff_session_token: staffToken } });
    if (error) {
      let message = error.message || 'The AI service request failed.';
      try { const detail = await error.context?.json?.(); if (detail?.error) message = detail.error; } catch (_) {}
      throw new Error(message);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }

  function renderProviderDirectory() {
    const host = $('edu-ai-provider-directory');
    if (!host) return;
    if (!providers.length) { host.innerHTML = '<p class="edu-admin-empty">Provider directory is unavailable. Check the Edge Function deployment.</p>'; return; }
    host.innerHTML = providers.map(p => {
      const config = p.config || savedConfig(p.code);
      const tag = p.accessLabel || 'Check provider pricing / account eligibility';
      return `<article class="edu-ai-provider-card"><header><b>${esc(p.name)}</b><span class="edu-ai-provider-tag">${tag}</span></header><p>${esc(p.freeAccess || 'Check provider pricing and eligibility.')}</p><div><a href="${esc(p.keyUrl)}" target="_blank" rel="noopener noreferrer">API key / console ↗</a><a href="${esc(p.website)}" target="_blank" rel="noopener noreferrer">Website ↗</a><a href="${esc(p.docsUrl)}" target="_blank" rel="noopener noreferrer">Docs ↗</a></div><small class="${config?.is_enabled ? 'is-configured' : ''}">${config ? (config.is_enabled ? `Configured · key ending ${esc(config.key_last_four || '••••')}` : 'Saved but disabled') : 'Not configured'}</small><button type="button" data-ai-provider-pick="${esc(p.code)}">${config ? 'Manage provider' : 'Configure provider'}</button></article>`;
    }).join('');
  }

  function showSelectedProvider() {
    const p = selectedProvider();
    if (!p) return;
    const config = p.config || savedConfig(p.code);
    $('edu-ai-provider-model').value = config?.model || p.model || '';
    $('edu-ai-provider-base-url').value = config?.api_base_url || p.baseUrl || '';
    $('edu-ai-provider-key').value = '';
    $('edu-ai-provider-enabled').checked = config ? !!config.is_enabled : true;
    $('edu-ai-input-rate').value = config?.input_cost_per_million ?? '';
    $('edu-ai-output-rate').value = config?.output_cost_per_million ?? '';
    $('edu-ai-daily-batch-limit').value = config?.daily_batch_limit ?? '';
    $('edu-ai-daily-question-limit').value = config?.daily_question_limit ?? '';
    $('edu-ai-cloudflare-account').value = config?.account_id || '';
    $('edu-ai-cloudflare-account-wrap').hidden = p.code !== 'cloudflare';
    $('edu-ai-provider-free-note').textContent = (p.freeAccess || 'Review the provider pricing and account conditions before generating.') + (p.code === 'alibaba' ? ' IMPORTANT: replace YOUR_WORKSPACE_ID in the base URL with your Model Studio workspace ID and use the matching region.' : '');
    const keyLink = $('edu-ai-provider-key-link');
    keyLink.href = p.keyUrl; keyLink.hidden = !p.keyUrl;
    const docsLink = $('edu-ai-provider-docs-link');
    docsLink.href = p.docsUrl; docsLink.hidden = !p.docsUrl;
    $('edu-ai-provider-config-status').textContent = config ? `${config.is_enabled ? 'Enabled' : 'Disabled'} · key ending ${config.key_last_four || '••••'} · test: ${config.last_test_status || 'not tested'}${config.last_test_message ? ' · ' + config.last_test_message : ''}` : 'API key not configured yet.';
    setFeedback('edu-ai-provider-feedback', '');
  }

  async function loadProviders() {
    const select = $('edu-ai-provider-select');
    if (!select) return;
    select.innerHTML = '<option value="">Loading providers…</option>';
    try {
      const data = await invoke({ action: 'list' });
      providers = Array.isArray(data.providers) ? data.providers : [];
      configs = providers.map(p => p.config).filter(Boolean);
      select.innerHTML = '<option value="">Choose an AI provider</option>' + providers.map(p => `<option value="${esc(p.code)}">${esc(p.name)}${p.config ? (p.config.is_enabled ? ' · configured' : ' · disabled') : ' · not configured'}</option>`).join('');
      if (providers.length) {
        const preferred = providers.find(p => p.config?.is_enabled) || providers[0];
        select.value = preferred.code;
        showSelectedProvider();
      }
      renderProviderDirectory();
    } catch (error) {
      select.innerHTML = '<option value="">Provider list could not be loaded</option>';
      $('edu-ai-provider-directory').innerHTML = `<p class="edu-admin-empty">${esc(error.message)}. Deploy the updated <code>edu-afrika-generate-questions</code> Edge Function and apply the AI Production Centre migration.</p>`;
    }
  }

  async function saveProvider() {
    if (busy) return;
    const p = selectedProvider();
    if (!p) { setFeedback('edu-ai-provider-feedback', 'Choose a provider.'); return; }
    busy = true; setButtonBusy('edu-ai-provider-save', true, 'Encrypting and saving…');
    try {
      const result = await invoke({
        action: 'save_provider', provider_code: p.code,
        model: $('edu-ai-provider-model').value.trim(),
        api_base_url: $('edu-ai-provider-base-url').value.trim(),
        api_key: $('edu-ai-provider-key').value.trim(),
        account_id: $('edu-ai-cloudflare-account').value.trim(),
        input_cost_per_million: $('edu-ai-input-rate').value === '' ? null : Number($('edu-ai-input-rate').value),
        output_cost_per_million: $('edu-ai-output-rate').value === '' ? null : Number($('edu-ai-output-rate').value),
        daily_batch_limit: $('edu-ai-daily-batch-limit').value === '' ? null : Number($('edu-ai-daily-batch-limit').value),
        daily_question_limit: $('edu-ai-daily-question-limit').value === '' ? null : Number($('edu-ai-daily-question-limit').value),
        is_enabled: $('edu-ai-provider-enabled').checked,
      });
      $('edu-ai-provider-key').value = '';
      setFeedback('edu-ai-provider-feedback', result.message || 'Provider configuration saved securely.', true);
      await loadProviders();
      $('edu-ai-provider-select').value = p.code;
      showSelectedProvider();
    } catch (error) { setFeedback('edu-ai-provider-feedback', error.message); }
    finally { busy = false; setButtonBusy('edu-ai-provider-save', false); }
  }

  async function testProvider() {
    if (busy) return;
    const p = selectedProvider();
    if (!p) { setFeedback('edu-ai-provider-feedback', 'Choose a provider.'); return; }
    busy = true; setButtonBusy('edu-ai-provider-test', true, 'Testing API connection…');
    try {
      const result = await invoke({ action: 'test_provider', provider_code: p.code });
      setFeedback('edu-ai-provider-feedback', result.message || 'Provider connection succeeded.', true);
      await loadProviders();
      $('edu-ai-provider-select').value = p.code;
      showSelectedProvider();
    } catch (error) { setFeedback('edu-ai-provider-feedback', error.message); await loadProviders(); $('edu-ai-provider-select').value = p.code; showSelectedProvider(); }
    finally { busy = false; setButtonBusy('edu-ai-provider-test', false); }
  }

  function optionText(question) {
    if (!Array.isArray(question.options) || !question.options.length) return 'Fill in the gap';
    return question.options.map(o => `${o.key || ''}. ${o.text || ''}`).join(' · ');
  }
  function applyReviewFilters() {
    const host = $('edu-ai-review-queue');
    if (!host) return;
    const needle = ($('edu-ai-review-search')?.value || '').trim().toLowerCase();
    const status = $('edu-ai-review-filter')?.value || 'all';
    const items = [...host.querySelectorAll('.edu-ai-review-item')];
    let visible = 0;
    items.forEach(item => {
      const statusMatch = status === 'all' || item.dataset.reviewStatus === status;
      const searchMatch = !needle || (item.dataset.search || '').includes(needle);
      const show = statusMatch && searchMatch;
      item.hidden = !show;
      if (show) visible++;
    });
    const note = $('edu-ai-review-visible');
    if (note) note.textContent = `${visible.toLocaleString()} of ${items.length.toLocaleString()} draft(s) shown`;
    updateBulkPublishButton();
  }

  function isVerifiedSyllabusMapping(mapping) {
    const status = String(mapping?.verification_status || '').toLowerCase();
    return !!mapping?.is_active && ['reviewed', 'official_source_verified'].includes(status);
  }

  function updateBulkPublishButton() {
    const button = $('edu-ai-publish-approved');
    if (!button) return;
    const selectedCount = selectedAiQuestionIds.size;
    const allCount = document.querySelectorAll('#edu-ai-review-queue .edu-ai-review-item').length;
    const count = selectedCount || allCount;
    button.disabled = publishBusy || count === 0;
    button.textContent = publishBusy ? 'Publishing…' : `PUBLISH TO STUDENTS${count ? ` (${count.toLocaleString()})` : ''}`;
    button.title = selectedCount
      ? 'Publishes the selected AI drafts.'
      : 'With no draft selected, publishes all eligible unpublished AI drafts, including records beyond the current filter.';
    const status = $('edu-ai-workflow-status');
    if (status && !status.textContent) status.textContent = `${allCount.toLocaleString()} unpublished AI draft(s) available`;
  }

  async function fetchAllUnpublishedAIDrafts() {
    const all = [];
    const pageSize = 250;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await FX.client.from('edu_questions')
        .select('id,subject_code,exam_codes,topic_code,review_status,is_active,ai_syllabus_mapping_id,ai_reviewed_by')
        .eq('source_type', 'ai_draft').eq('is_active', false)
        .in('review_status', ['draft', 'review', 'approved'])
        .order('created_at', { ascending: false }).range(offset, offset + pageSize - 1);
      if (error) throw error;
      const page = data || [];
      all.push(...page);
      if (page.length < pageSize) break;
    }
    return all;
  }

  async function fetchVerifiedMappingIds(rows) {
    const verified = new Set();
    const ids = [...new Set(rows.map(q => q.ai_syllabus_mapping_id).filter(Boolean))];
    const mappings = [];
    for (let offset = 0; offset < ids.length; offset += 150) {
      const page = ids.slice(offset, offset + 150);
      const { data, error } = await FX.client.from('edu_subject_topic_exam_map')
        .select('id,is_active,verification_status,subject_code,exam_code,topic_id').in('id', page);
      if (error) throw error;
      mappings.push(...(data || []));
    }
    const topicIds = [...new Set(mappings.map(m => m.topic_id).filter(Boolean))];
    const topics = [];
    for (let offset = 0; offset < topicIds.length; offset += 150) {
      const page = topicIds.slice(offset, offset + 150);
      const { data, error } = await FX.client.from('edu_subject_topics')
        .select('id,subject_code,topic_code,is_active').in('id', page);
      if (error) throw error;
      topics.push(...(data || []));
    }
    const mappingById = new Map(mappings.map(m => [m.id, m]));
    const topicById = new Map(topics.map(t => [t.id, t]));
    rows.forEach(q => {
      const mapping = mappingById.get(q.ai_syllabus_mapping_id);
      const topic = mapping && topicById.get(mapping.topic_id);
      const examMatches = Array.isArray(q.exam_codes) && q.exam_codes.includes(mapping?.exam_code);
      if (isVerifiedSyllabusMapping(mapping) && mapping.subject_code === q.subject_code && examMatches &&
          topic?.is_active && topic.subject_code === q.subject_code && topic.topic_code === q.topic_code) {
        verified.add(mapping.id);
      }
    });
    return verified;
  }

  async function publishApprovedDraftsToStudents() {
    const button = $('edu-ai-publish-approved');
    const feedbackId = 'edu-ai-publish-feedback';
    if (publishBusy || !button) return;
    publishBusy = true;
    updateBulkPublishButton();
    setFeedback(feedbackId, 'Collecting unpublished AI questions across the complete question bank…');
    let published = 0;
    try {
      const allDrafts = await fetchAllUnpublishedAIDrafts();
      const selected = [...selectedAiQuestionIds];
      const chosen = selected.length ? allDrafts.filter(q => selectedAiQuestionIds.has(q.id)) : allDrafts;
      const skipReview = !!$('edu-ai-skip-review')?.checked;
      if (!chosen.length) {
        setFeedback(feedbackId, selected.length ? 'The selected questions are no longer unpublished. Refresh the queue and select them again.' : 'There are no unpublished AI drafts available to send.', false);
        return;
      }
      const approvalEligible = skipReview ? chosen : chosen.filter(q => q.review_status === 'approved' && !!q.ai_reviewed_by);
      const verifiedIds = await fetchVerifiedMappingIds(approvalEligible);
      const eligible = approvalEligible.filter(q => q.ai_syllabus_mapping_id && verifiedIds.has(q.ai_syllabus_mapping_id));
      const skipped = chosen.length - eligible.length;
      if (!eligible.length) {
        setFeedback(feedbackId, `${chosen.length.toLocaleString()} draft(s) found, but none meets the publication requirements. Approve questions (or explicitly enable direct release) and verify active, matching subject/exam/topic mappings first.`, false);
        return;
      }
      const examSummary = [...new Set(eligible.flatMap(q => q.exam_codes || []))].sort().join(', ');
      const warning = skipReview
        ? '\n\nDIRECT RELEASE IS ENABLED. Manual approval is being bypassed, but every AI question must still have an active, verified mapping matching its subject, examination and topic.'
        : '\n\nOnly approved questions with active, verified subject/exam/topic syllabus mappings will be published.';
      const confirmed = window.confirm(
        `Publish ${eligible.length.toLocaleString()} AI question(s) to the EDU-AFRIKA student page?\n\n` +
        `${skipped.toLocaleString()} selected question(s) will be skipped.${warning}\n\n` +
        `Examination destinations: ${examSummary || 'As tagged on each question'}.\n\n` +
        `Students can use the questions after refreshing EDU-AFRIKA. This does not start an examination.`
      );
      if (!confirmed) {
        setFeedback(feedbackId, 'Publication cancelled. No questions were changed.', false);
        return;
      }
      const batchSize = 100;
      const allowedStatuses = skipReview ? ['draft', 'review', 'approved'] : ['approved'];
      for (let offset = 0; offset < eligible.length; offset += batchSize) {
        const batch = eligible.slice(offset, offset + batchSize).map(q => q.id);
        const { data, error } = await FX.client.from('edu_questions').update({
          review_status: 'published', is_active: true,
          publication_override: skipReview,
          publication_override_by: skipReview ? (FX.user?.id || null) : null,
          publication_override_at: skipReview ? new Date().toISOString() : null,
          updated_at: new Date().toISOString()
        }).in('id', batch).eq('source_type', 'ai_draft').eq('is_active', false).in('review_status', allowedStatuses).select('id');
        if (error) throw error;
        published += (data || []).length;
        setFeedback(feedbackId, `Publishing questions… ${published.toLocaleString()} of ${eligible.length.toLocaleString()}.`, true);
      }
      eligible.forEach(q => selectedAiQuestionIds.delete(q.id));
      await Promise.all([loadReviewQueue(), loadHistory()]);
      if (typeof window.refreshEduAfrikaAdmin === 'function') window.refreshEduAfrikaAdmin().catch(() => {});
      setFeedback(feedbackId, `Success: ${published.toLocaleString()} question(s) are now active in the student question bank. ${skipped.toLocaleString()} question(s) were skipped.`, true);
    } catch (error) {
      setFeedback(feedbackId, `${published.toLocaleString()} question(s) were published before an error occurred: ${error.message || 'Unable to complete publication'}. Refresh the queue and retry the remaining drafts.`, false);
    } finally {
      publishBusy = false;
      try { await loadReviewQueue(); } catch (_) { updateBulkPublishButton(); }
    }
  }

  function renderReviewQueue(rows) {
    const host = $('edu-ai-review-queue');
    if (!host) return;
    const reviewCount = rows.filter(q => q.review_status === 'review').length;
    const approvedCount = rows.filter(q => q.review_status === 'approved').length;
    const countBadge = $('edu-ai-review-count');
    if (countBadge) countBadge.textContent = `${rows.length.toLocaleString()} DRAFTS · ${reviewCount.toLocaleString()} TO REVIEW · ${approvedCount.toLocaleString()} APPROVED`;
    if (!rows.length) {
      host.innerHTML = '<p class="edu-admin-empty">No unpublished AI drafts are waiting for review or publication.</p>';
      const note = $('edu-ai-review-visible'); if (note) note.textContent = '0 drafts';
      updateBulkPublishButton();
      return;
    }
    host.innerHTML = rows.map(q => {
      const flags = Array.isArray(q.ai_quality_flags) ? q.ai_quality_flags : [];
      const options = optionText(q);
      const syllabusStatus = String(q.current_syllabus_verification_status || q.ai_syllabus_verification_status || 'draft').replace(/_/g, ' ').toUpperCase();
      const mappingVerified = typeof q.current_syllabus_mapping_valid === 'boolean' ? q.current_syllabus_mapping_valid : (!!q.current_syllabus_mapping_active && ['reviewed','official_source_verified'].includes(String(q.current_syllabus_verification_status || '').toLowerCase()));
      const canPublish = q.review_status === 'approved' && !!q.ai_reviewed_by && mappingVerified;
      const sourceCandidate = q.current_syllabus_source_url || q.ai_syllabus_source_url || '';
      const safeSyllabusUrl = /^https?:\/\//i.test(String(sourceCandidate)) ? String(sourceCandidate) : '';
      const syllabusSource = safeSyllabusUrl ? `<a href="${esc(safeSyllabusUrl)}" target="_blank" rel="noopener noreferrer">Open syllabus source ↗</a>` : '<span>No official source URL recorded</span>';
      const exams = (q.exam_codes || []).join(', ');
      const searchable = [q.question_text, q.subject_code, exams, q.topic_code, q.correct_answer, q.ai_provider_code].join(' ').toLowerCase();
      const quickAction = q.review_status==='draft'
        ? `<button type="button" class="edu-ai-quick-action" data-ai-review-action="review" data-id="${esc(q.id)}">Send to review</button>`
        : q.review_status==='review'
          ? `<button type="button" class="edu-ai-quick-action" data-ai-review-action="approve" data-id="${esc(q.id)}">Approve question</button>`
          : canPublish
            ? `<button type="button" class="edu-ai-quick-action is-publish" data-ai-review-action="publish" data-id="${esc(q.id)}">Publish to students</button>`
            : `<button type="button" class="edu-ai-quick-action" disabled title="${q.review_status==='approved'?'Verify the subject, examination and topic mapping first':'Approve the question before publishing'}">${q.review_status==='approved'&&!q.ai_reviewed_by?'Record approval first':q.review_status==='approved'?'Awaiting syllabus verification':'Approval required'}</button>`;
      const actions = `<button type="button" data-ai-review-action="edit" data-id="${esc(q.id)}">Edit</button><button type="button" data-ai-review-action="draft" data-id="${esc(q.id)}">Save as draft</button><button type="button" data-ai-review-action="review" data-id="${esc(q.id)}">Send to review</button>${q.review_status!=='approved'||!q.ai_reviewed_by?`<button type="button" data-ai-review-action="approve" data-id="${esc(q.id)}">Approve</button>`:''}${canPublish?`<button type="button" data-ai-review-action="publish" data-id="${esc(q.id)}">Publish to students</button>`:'<button type="button" disabled title="Only an approved question with an active verified syllabus mapping can be published">Approval / syllabus verification required</button>'}<button type="button" class="is-danger" data-ai-review-action="reject" data-id="${esc(q.id)}">Reject</button>`;
      const statusLabel = String(q.review_status || 'draft').toUpperCase();
      return `<div class="edu-ai-review-item" data-review-status="${esc(q.review_status || 'draft')}" data-search="${esc(searchable)}"><label class="edu-ai-review-select"><input type="checkbox" class="edu-ai-review-select-box" data-ai-select-id="${esc(q.id)}" ${selectedAiQuestionIds.has(q.id)?'checked':''}><span>Select</span></label><details class="edu-ai-review-card"><summary class="edu-ai-review-summary"><span class="edu-ai-review-summary-main"><span class="edu-ai-review-summary-meta"><span class="edu-admin-status ${q.review_status === 'approved' ? '' : 'is-off'}">${esc(statusLabel)}</span><b>${esc(q.subject_code)} · ${esc(exams)}</b><small>${esc(q.topic_code || 'No topic')} · ${esc(q.difficulty || '—')}</small></span><strong>${esc(q.question_text)}</strong></span><span class="edu-ai-review-summary-actions">${quickAction}</span><small class="edu-ai-review-summary-date">${esc(q.ai_provider_code || 'AI')} · ${esc(q.created_at || '')}</small></summary><div class="edu-ai-review-content"><p>${esc(options)}</p><div class="edu-ai-review-answer"><b>Proposed answer: ${esc(q.correct_answer)}</b><span>Explanation: ${esc(q.explanation || 'No explanation supplied')}</span><small>Topic: ${esc(q.topic_code || '—')} · Difficulty: ${esc(q.difficulty || '—')} · Marks: ${Number(q.marks || 0)}</small></div><div class="edu-ai-syllabus-verification"><b>Topic-to-examination mapping: ${esc(syllabusStatus)}</b>${syllabusSource}</div><div class="edu-ai-quality-flags"><b>Quality-control flags</b>${flags.length ? flags.map(flag => `<span>${esc(flag)}</span>`).join('') : '<span>No flags recorded; human review is optional only when the direct-publish option is enabled.</span>'}</div><footer class="edu-row-actions">${actions}</footer></div></details></div>`;
    }).join('');
    applyReviewFilters();
    updateBulkPublishButton();
  }

  async function loadReviewQueue() {
    const host = $('edu-ai-review-queue');
    if (!host) return;
    host.innerHTML = '<p class="edu-admin-empty">Loading AI question review queue…</p>';
    const rows = [];
    const pageSize = 200;
    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await FX.client.from('edu_questions')
        .select('id,question_text,subject_code,exam_codes,question_type,options,correct_answer,explanation,marks,difficulty,topic_code,review_status,is_active,ai_reviewed_by,ai_quality_flags,ai_provider_code,ai_model,ai_syllabus_verification_status,ai_syllabus_source_url,ai_syllabus_mapping_id,created_at')
        .eq('source_type','ai_draft').eq('is_active',false).in('review_status',['draft','review','approved'])
        .order('created_at',{ascending:false}).range(offset,offset+pageSize-1);
      if (error) throw error;
      const page = data || [];
      rows.push(...page);
      if (page.length < pageSize) break;
    }
    const mappingIds=[...new Set(rows.map(q=>q.ai_syllabus_mapping_id).filter(Boolean))];
    const mappingRows=[];
    for(let offset=0;offset<mappingIds.length;offset+=150){
      const ids=mappingIds.slice(offset,offset+150);
      const mappingResult=await FX.client.from('edu_subject_topic_exam_map').select('id,is_active,verification_status,source_url').in('id',ids);
      if(mappingResult.error)throw mappingResult.error;
      mappingRows.push(...(mappingResult.data||[]));
    }
    const byId=new Map(mappingRows.map(m=>[m.id,m]));
    const verifiedIds=await fetchVerifiedMappingIds(rows);
    const liveIds=new Set(rows.map(q=>q.id));
    [...selectedAiQuestionIds].forEach(id=>{if(!liveIds.has(id))selectedAiQuestionIds.delete(id);});
    renderReviewQueue(rows.map(q=>{
      const mapping=byId.get(q.ai_syllabus_mapping_id);
      return {...q,current_syllabus_verification_status:mapping?.verification_status||q.ai_syllabus_verification_status||'draft',current_syllabus_mapping_active:!!mapping?.is_active,current_syllabus_mapping_valid:!!mapping&&verifiedIds.has(mapping.id),current_syllabus_source_url:mapping?.source_url||q.ai_syllabus_source_url||''};
    }));
  }

  function editInQuestionBank(id, text, status) {
    const source = $('edu-bank-source');
    const statusFilter = $('edu-bank-status');
    const search = $('edu-bank-search');
    if (source) source.value = 'ai_draft';
    if (statusFilter) statusFilter.value = status || 'review';
    if (search) search.value = '';
    ['edu-bank-subject','edu-bank-exam','edu-bank-type'].forEach(filterId=>{const node=$(filterId);if(node)node.value='';});
    const searchButton=$('edu-bank-search-button');
    if (searchButton) searchButton.click();
    const editor = $('edu-question-form');
    setTimeout(() => {
      const rowButton = document.querySelector(`[data-edu-action="edit"][data-id="${CSS.escape(id)}"]`);
      if (rowButton) rowButton.click();
      else if (editor) editor.scrollIntoView({behavior:'smooth',block:'start'});
    }, 450);
  }

  async function reviewAction(event) {
    const button = event.target.closest('[data-ai-review-action]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const action = button.dataset.aiReviewAction;
    const id = button.dataset.id;
    const { data: question, error: loadError } = await FX.client.from('edu_questions').select('id,question_text,subject_code,exam_codes,topic_code,review_status,ai_syllabus_mapping_id,ai_reviewed_by').eq('id',id).single();
    if (loadError) { window.alert(loadError.message); return; }
    if (action === 'edit') { editInQuestionBank(id, question.question_text, question.review_status); return; }
    if(action==='publish'){
      if(question.review_status!=='approved'||!question.ai_reviewed_by){window.alert('Record academic approval for this question first. It must remain inactive until approval is complete.');return;}
      if(!question.ai_syllabus_mapping_id){window.alert('This AI draft has no linked examination-topic mapping. Re-generate it after mapping the topic.');return;}
      const verifiedIds=await fetchVerifiedMappingIds([question]);
      if(!verifiedIds.has(question.ai_syllabus_mapping_id)){window.alert('Publishing is blocked until the linked syllabus mapping is active, verified and matches the question subject, examination and topic.');return;}
    }
    if (action === 'draft' && !window.confirm('Move this question back to Draft? It will remain inactive and unavailable to students.')) return;
    if (action === 'review' && !window.confirm('Send this question to the review queue? It will remain inactive until approved and published.')) return;
    if (action === 'approve' && !window.confirm('Approve this question after checking its wording, options, answer and explanation? It will remain inactive until published.')) return;
    if (action === 'publish' && !window.confirm('Publish this approved question to students? It will become active and eligible for future student examinations.')) return;
    if (action === 'reject' && !window.confirm('Reject this AI-generated draft? It will remain in the bank but cannot be delivered to students.')) return;
    button.disabled = true;
    try {
      const actorId = window.FX?.user?.id || null;
      const reviewedAt=new Date().toISOString();
      const patch = action === 'draft'
        ? { review_status:'draft', is_active:false, ai_reviewed_by:null, ai_reviewed_at:null, publication_override:false, publication_override_by:null, publication_override_at:null, updated_at:reviewedAt }
        : action === 'review'
          ? { review_status:'review', is_active:false, ai_reviewed_by:null, ai_reviewed_at:null, publication_override:false, publication_override_by:null, publication_override_at:null, updated_at:reviewedAt }
          : action === 'approve'
            ? { review_status:'approved', is_active:false, ai_reviewed_by:actorId, ai_reviewed_at:reviewedAt, publication_override:false, publication_override_by:null, publication_override_at:null, updated_at:reviewedAt }
            : action === 'publish'
              ? { review_status:'published', is_active:true, ai_reviewed_by:actorId, ai_reviewed_at:reviewedAt, publication_override:false, publication_override_by:null, publication_override_at:null, updated_at:reviewedAt }
              : { review_status:'rejected', is_active:false, ai_reviewed_by:actorId, ai_reviewed_at:reviewedAt, publication_override:false, publication_override_by:null, publication_override_at:null, updated_at:reviewedAt };
      const { error } = await FX.client.from('edu_questions').update(patch).eq('id',id);
      if (error) throw error;
      await Promise.all([loadReviewQueue(), loadHistory()]);
      if (typeof window.refreshEduAfrikaAdmin === 'function') window.refreshEduAfrikaAdmin().catch(() => {});
      setFeedback('edu-ai-provider-feedback', action === 'publish' ? 'Question published to the student-eligible bank.' : action === 'approve' ? 'Question approved; it remains inactive until separately published.' : action === 'review' ? 'Question sent to the review queue.' : action === 'draft' ? 'Question saved as an inactive draft.' : 'Question rejected and kept inactive.', true);
    } catch (error) { window.alert(error.message || 'Unable to update this question.'); }
    finally { button.disabled = false; }
  }

  function renderHistory(rows) {
    const host = $('edu-ai-history-table');
    const totalDrafts = rows.reduce((sum,r)=>sum+Number(r.accepted_count||0),0);
    const totalTokens = rows.reduce((sum,r)=>sum+Number(r.total_tokens||0),0);
    const totalDuplicates = rows.reduce((sum,r)=>sum+Number(r.duplicate_count||0),0);
    const pricedRows = rows.filter(r=>r.estimated_cost_usd !== null && r.estimated_cost_usd !== undefined);
    const estimatedCost = pricedRows.reduce((sum,r)=>sum+Number(r.estimated_cost_usd||0),0);
    $('edu-ai-usage-summary').innerHTML = [
      ['Generation batches',rows.length],['Saved drafts',totalDrafts],['Tokens reported',totalTokens.toLocaleString()],['Duplicates blocked',totalDuplicates],['Estimated cost (USD)',pricedRows.length ? '$'+estimatedCost.toFixed(4) : 'Unavailable']
    ].map(([label,value])=>`<article><small>${esc(label)}</small><b>${esc(value)}</b></article>`).join('');
    if (!rows.length) { host.innerHTML = '<p class="edu-admin-empty">No AI generation batches have been recorded yet.</p>'; return; }
    host.innerHTML = `<table class="admin-table"><thead><tr><th>Created</th><th>Provider / model</th><th>Destination</th><th>Requested / accepted</th><th>Duplicates / invalid</th><th>Tokens</th><th>Estimated cost (USD)</th><th>Status</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(new Date(r.created_at).toLocaleString())}<small>Batch ${esc(String(r.id).slice(0,8))}</small></td><td><b>${esc(r.provider_name)}</b><small>${esc(r.model)}</small></td><td>${esc(r.exam_code)}<small>${esc(r.subject_code)}${r.programme_id?' · programme':''}${r.topic_code?' · '+esc(r.topic_code):''}</small></td><td>${Number(r.requested_count||0)} / <b>${Number(r.accepted_count||0)}</b></td><td>${Number(r.duplicate_count||0)} / ${Number(r.invalid_count||0)}</td><td>${Number(r.total_tokens||0).toLocaleString()}<small>Input ${Number(r.input_tokens||0).toLocaleString()} · Output ${Number(r.output_tokens||0).toLocaleString()}</small></td><td>${r.estimated_cost_usd===null||r.estimated_cost_usd===undefined?'Unavailable':'$'+Number(r.estimated_cost_usd).toFixed(6)}</td><td><span class="edu-admin-status ${r.status==='completed'?'':'is-off'}">${esc(String(r.status||'').toUpperCase())}</span>${r.error_message?`<small>${esc(r.error_message)}</small>`:''}</td></tr>`).join('')}</tbody></table>`;
  }

  async function loadHistory() {
    const host = $('edu-ai-history-table');
    host.innerHTML = '<p class="edu-admin-empty">Loading AI generation history…</p>';
    const { data, error } = await FX.client.from('edu_ai_generation_batches')
      .select('id,provider_name,model,exam_code,subject_code,programme_id,topic_code,requested_count,generated_count,accepted_count,duplicate_count,invalid_count,status,input_tokens,output_tokens,total_tokens,duration_ms,estimated_cost_usd,error_message,created_at')
      .order('created_at',{ascending:false}).limit(100);
    if (error) throw error;
    renderHistory(data || []);
  }

  async function refreshAll() {
    const tasks = await Promise.allSettled([loadProviders(),loadReviewQueue(),loadHistory()]);
    const failed = tasks.filter(t => t.status === 'rejected');
    if (failed.length) console.warn('Some EDU-AFRIKA AI production panels could not refresh:', failed.map(x=>x.reason));
  }

  function bind() {
    $('edu-ai-provider-select')?.addEventListener('change',showSelectedProvider);
    $('edu-ai-provider-save')?.addEventListener('click',saveProvider);
    $('edu-ai-provider-test')?.addEventListener('click',testProvider);
    $('edu-ai-provider-directory')?.addEventListener('click',event=>{
      const button=event.target.closest('[data-ai-provider-pick]'); if(!button)return;
      $('edu-ai-provider-select').value=button.dataset.aiProviderPick; showSelectedProvider();
      $('edu-ai-provider-select').scrollIntoView({behavior:'smooth',block:'center'});
    });
    $('edu-ai-review-queue')?.addEventListener('click',reviewAction);
    $('edu-ai-review-queue')?.addEventListener('change', event => {
      const box=event.target.closest('[data-ai-select-id]'); if(!box)return;
      if(box.checked)selectedAiQuestionIds.add(box.dataset.aiSelectId);else selectedAiQuestionIds.delete(box.dataset.aiSelectId);
      updateBulkPublishButton();
    });
    $('edu-ai-publish-approved')?.addEventListener('click',publishApprovedDraftsToStudents);
    $('edu-ai-select-all-visible')?.addEventListener('click',()=>{
      document.querySelectorAll('#edu-ai-review-queue .edu-ai-review-item:not([hidden]) [data-ai-select-id]').forEach(box=>{box.checked=true;selectedAiQuestionIds.add(box.dataset.aiSelectId);});
      updateBulkPublishButton();
    });
    $('edu-ai-clear-selection')?.addEventListener('click',()=>{
      selectedAiQuestionIds.clear();document.querySelectorAll('#edu-ai-review-queue [data-ai-select-id]').forEach(box=>{box.checked=false;});updateBulkPublishButton();
    });
    $('edu-ai-review-search')?.addEventListener('input',applyReviewFilters);
    $('edu-ai-review-filter')?.addEventListener('change',applyReviewFilters);
    $('edu-ai-review-refresh')?.addEventListener('click',()=>loadReviewQueue().catch(e=>setFeedback('edu-ai-provider-feedback',e.message)));
    $('edu-ai-history-refresh')?.addEventListener('click',()=>loadHistory().catch(e=>{ $('edu-ai-history-table').innerHTML=`<p class="edu-admin-empty">${esc(e.message)}</p>`; }));
    $('admin-refresh')?.addEventListener('click',()=>refreshAll());
    window.addEventListener('eduAiBatchCreated',()=>{loadReviewQueue().catch(()=>{});loadHistory().catch(()=>{});});
    window.addEventListener('eduAiReviewUpdated',()=>{loadReviewQueue().catch(()=>{});loadHistory().catch(()=>{});});
  }

  let startAttempts = 0;
  async function start() {
    if (!window.FX?.client) { if (++startAttempts < 40) setTimeout(start, 150); return; }
    try {
      await window.FX.loadUser();
      const access = await window.FX.admin('verify_access');
      if (!access?.ok || !access.staff_session_valid || !['admin','owner'].includes(access.role)) throw new Error('An active Frnxup admin/owner staff session is required.');
      bind(); refreshAll();
    } catch (error) {
      const host = $('edu-ai-provider-directory');
      if (host) host.innerHTML = `<p class="edu-admin-empty">${esc(error.message || 'Admin authentication is required to open the AI Production Centre.')}</p>`;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
