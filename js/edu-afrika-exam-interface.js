(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SESSION_KEY = 'frnxup_edu_student_session_v2';
  const LEGACY_SESSION_KEY = 'frnxup_edu_student_session_v1';
  const ACTIVE_ATTEMPT_KEY = 'edu-afrika-current-attempt';
  let client = null;
  const state = { user:null, token:'', name:'Student', attempt:null, questions:[], currentIndex:0, visited:new Set(), flagged:new Set(), timer:null, overallTimer:null, timerVersion:0, autoAdvancing:false, saving:new Map(), submitting:false, toastTimer:null, expiresAt:0, subjectNames:{}, examName:'Examination' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const errText = error => error?.message || 'The request could not be completed. Please try again.';
  function show(id) { ['cbt-loading','cbt-error','cbt-exam','cbt-result'].forEach(key => { if ($(key)) $(key).hidden = key !== id; }); }
  function setError(title, text) { show('cbt-error'); $('cbt-error-title').textContent = title; $('cbt-error-text').textContent = text; document.documentElement.classList.remove('fx-auth-pending'); }
  async function rpc(name,args={}) { if (!client) throw new Error('The exam service is not connected. Reload this page and try again.'); const {data,error}=await client.rpc(name,args); if(error) throw error; return data; }
  function readToken() {
    try { const value=sessionStorage.getItem(SESSION_KEY); if(value)return value; } catch (_) {}
    try { const value=localStorage.getItem(SESSION_KEY); if(value)return value; } catch (_) {}
    try { return sessionStorage.getItem(LEGACY_SESSION_KEY)||localStorage.getItem(LEGACY_SESSION_KEY)||''; } catch (_) { return ''; }
  }
  function writeToken(token) { let saved=false; try { sessionStorage.setItem(SESSION_KEY,token); saved=true; } catch (_) {} try { localStorage.setItem(SESSION_KEY,token); saved=true; } catch (_) {} if(!saved) throw new Error('Your secure EDU session could not be kept in this browser. Enable site storage and retry.'); }
  async function validateToken() { const token=readToken(); if(!token) return false; const result=await rpc('edu_student_session_validate',{p_session_token:token}); if(!result?.valid)return false; state.token=token; writeToken(token); return true; }
  function toast(text) { const node=$('cbt-toast'); node.textContent=text; node.classList.add('show'); clearTimeout(state.toastTimer); state.toastTimer=setTimeout(()=>node.classList.remove('show'),3200); }
  function getAttemptId() { const urlId=new URLSearchParams(location.search).get('attempt'); if(urlId)return urlId; try{return sessionStorage.getItem(ACTIVE_ATTEMPT_KEY)||'';}catch(_){return '';} }
  function questionName(code) { return state.subjectNames[code] || code || 'Subject'; }
  function formatTime(seconds) { const safe=Math.max(0,Math.floor(seconds)); const h=Math.floor(safe/3600),m=Math.floor((safe%3600)/60),s=safe%60; return h>0?`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`; }
  function attemptTimerKey() { return state.attempt ? `edu-afrika-flagged-${state.attempt.attempt_id}` : ''; }
  function loadFlags() { try { const saved=JSON.parse(sessionStorage.getItem(attemptTimerKey())||'[]'); state.flagged=new Set(Array.isArray(saved)?saved:[]); } catch(_){state.flagged=new Set();} }
  function saveFlags() { try { sessionStorage.setItem(attemptTimerKey(),JSON.stringify([...state.flagged])); } catch(_){} }

  function createExamClient() {
    const cfg = window.FRNXUP_CONFIG || {};
    if (!window.supabase?.createClient || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
      throw new Error('EDU-AFRIKA is not connected to Supabase. Check js/config.js and reload.');
    }
    const storage = {
      getItem(key) {
        try {
          const choice = localStorage.getItem('frnxup_remember_device');
          if (choice === '1') return localStorage.getItem(key);
          if (choice === '0') return sessionStorage.getItem(key);
          const legacy = localStorage.getItem(key);
          return legacy !== null ? legacy : sessionStorage.getItem(key);
        } catch (_) { try { return sessionStorage.getItem(key); } catch (_) { return null; } }
      },
      setItem(key, value) {
        try {
          const remember = localStorage.getItem('frnxup_remember_device') === '1';
          const target = remember ? localStorage : sessionStorage;
          const other = remember ? sessionStorage : localStorage;
          target.setItem(key, value);
          other.removeItem(key);
        } catch (_) { try { sessionStorage.setItem(key, value); } catch (_) {} }
      },
      removeItem(key) { try { localStorage.removeItem(key); } catch (_) {} try { sessionStorage.removeItem(key); } catch (_) {} }
    };
    client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  }

  function readStartRequest(params) {
    const examCode = String(params.get('exam') || '').trim().toUpperCase();
    let subjects = [];
    try { subjects = JSON.parse(params.get('subjects') || '[]'); } catch (_) {}
    const types = String(params.get('types') || 'mcq,fill_gap').split(',').map(x=>x.trim()).filter(x=>x==='mcq'||x==='fill_gap');
    const count = Math.min(400, Math.max(1, Number.parseInt(params.get('count') || '20', 10) || 20));
    const mode = String(params.get('mode') || 'practice');
    const topic = String(params.get('topic') || '').trim();
    const programme = String(params.get('programme') || '').trim() || null;
    const timerEnabled = params.get('timer') !== '0';
    if (!/^[A-Z0-9_-]{2,40}$/.test(examCode)) throw new Error('The selected examination code is missing or invalid. Return to the student workspace and choose an examination.');
    if (!Array.isArray(subjects) || !subjects.length || subjects.length > 12 || subjects.some(x=>typeof x!=='string'||!x.trim()) || new Set(subjects).size!==subjects.length) {
      throw new Error('Your subject selection is missing or invalid. Return to the student workspace and select at least one subject.');
    }
    if (!types.length || new Set(types).size!==types.length) throw new Error('Choose at least one valid question format in the student workspace.');
    if (!['practice','timed','mock','revision','challenge'].includes(mode)) throw new Error('The selected examination mode is not supported.');
    if (mode==='revision' && !topic) throw new Error('Choose a revision topic before starting this examination.');
    if (count < subjects.length) throw new Error('The selected question count is lower than the number of selected subjects. Select fewer subjects or publish more questions.');
    return {examCode,subjects,types,count,mode,topic,programme,timerEnabled};
  }

  async function createRequestedAttempt(params) {
    const request = readStartRequest(params);
    let activeTypes = request.types.slice();
    let effectiveCount = request.count;
    let lastError = null;
    for (let tries=0; tries<6; tries++) {
      try {
        const result = await rpc('edu_start_exam', {
          p_password:state.token,
          p_exam_code:request.examCode,
          p_subject_codes:request.subjects,
          p_types:activeTypes,
          p_question_count:effectiveCount,
          p_question_timer_enabled:request.timerEnabled,
          p_programme_id:request.programme,
          p_exam_mode:request.mode,
          p_topic_code:request.mode==='revision' ? request.topic : null
        });
        if (!result?.attempt_id) throw new Error('The exam service did not return an examination ID. Please return to the workspace and try again.');
        if (activeTypes.length!==request.types.length) toast('Your published question bank contains one question format for this selection. The available format has been used.');
        if (Number(result.question_count)<effectiveCount) toast(`Your CBT contains ${result.question_count} published question(s) available to you.`);
        if (result.allocation_note) toast(result.allocation_note);
        return result.attempt_id;
      } catch (error) {
        lastError = error;
        const detail = errText(error);
        if (/unfinished examination|already have an unfinished|resume or submit/i.test(detail)) {
          try {
            const active = await rpc('edu_get_active_attempt',{p_password:state.token});
            if (active?.active && active.attempt_id) return active.attempt_id;
          } catch (_) {}
        }
        const missingFormat = detail.match(/no never-issued (mcq|fill_gap) question available/i);
        if (missingFormat && activeTypes.length>1) {
          activeTypes = activeTypes.filter(type=>type!==missingFormat[1].toLowerCase());
          if (activeTypes.length) continue;
        }
        const remaining = detail.match(/Only\s+(\d+)\s+never-issued unique question/i);
        if (remaining && Number(remaining[1])>=request.subjects.length && Number(remaining[1])<effectiveCount) {
          effectiveCount=Number(remaining[1]);
          continue;
        }
        if (/No approved questions are available|No approved published questions are available/i.test(detail) && activeTypes.length>1) {
          activeTypes=[activeTypes[0]];
          continue;
        }
        if (/No approved questions are available|No approved published questions are available/i.test(detail) && activeTypes.length===1 && request.types.length>1) {
          const alternate=request.types.find(type=>type!==activeTypes[0]);
          if (alternate) { activeTypes=[alternate]; continue; }
        }
        throw error;
      }
    }
    throw lastError || new Error('The published question bank could not fill this examination. Ask the administrator to check the selected exam and subject.');
  }

  async function init() {
    try {
      createExamClient();
      const {data:sessionData,error:sessionError} = await client.auth.getSession();
      if (sessionError) throw sessionError;
      const session = sessionData?.session;
      if (!session?.user) {
        const next = encodeURIComponent(location.pathname + location.search + location.hash);
        $('cbt-error-text').textContent = 'Your Frnxup sign-in could not be restored in this tab. Sign in to Frnxup, then return to this examination.';
        const login = $('cbt-login-link');
        if (login) { login.hidden = false; login.href = `/Auth/index.html?next=${next}`; }
        setError('Your Frnxup sign-in is required', $('cbt-error-text').textContent);
        return;
      }
      state.user = session.user;
      state.name = session.user.user_metadata?.display_name || session.user.user_metadata?.username || session.user.email || 'Student';
      $('cbt-student-label').textContent = state.name;

      let valid = false;
      try { valid = await validateToken(); }
      catch (error) {
        setError('Your EDU-AFRIKA session could not be verified', `${errText(error)} Your Frnxup account remains signed in. Return to the student workspace and use Resume exam if this continues.`);
        return;
      }
      if (!valid) {
        setError('Your EDU-AFRIKA session needs attention', 'Your Frnxup sign-in is active, but your EDU-AFRIKA session token is missing or expired. Return to the student workspace, sign in to EDU-AFRIKA, then choose Resume exam. This page will not redirect you away automatically.');
        return;
      }

      const params = new URLSearchParams(location.search);
      let expectedId = getAttemptId();
      if (params.get('start') === '1') {
        $('cbt-loading').querySelector('b').textContent = 'Preparing your examination from the published question bank…';
        expectedId = await createRequestedAttempt(params);
        // Replace the start payload so refresh/resume opens the same attempt and
        // does not accidentally create another examination.
        const stableUrl = `${location.pathname}?attempt=${encodeURIComponent(expectedId)}`;
        history.replaceState(null,'',stableUrl);
        try { sessionStorage.setItem(ACTIVE_ATTEMPT_KEY,String(expectedId)); } catch (_) {}
      }
      if (!expectedId) {
        setError('No examination was selected', 'Choose an examination and subject in the EDU-AFRIKA student workspace, then press Start CBT.');
        return;
      }
      const data = await rpc('edu_get_active_attempt', {p_password:state.token});
      if (!data?.active) {
        try {
          const cached = sessionStorage.getItem(`edu-afrika-result-${expectedId}`);
          if (cached) { renderResult(JSON.parse(cached)); return; }
        } catch (_) {}
        setError('No active examination was found', 'The attempt is no longer in progress. Return to your student workspace to start another CBT or review your completed attempts.');
        return;
      }
      if (String(data.attempt_id) !== String(expectedId)) {
        setError('This examination link is out of date', 'A different exam is active for this student account. Return to the workspace and use Resume exam to open the active attempt.');
        return;
      }
      state.attempt = data;
      state.questions = (data.questions || []).map(q => ({...q, answer:q.answer || ''}));
      if (!state.questions.length) {
        setError('No published questions were attached to this attempt', 'The exam attempt exists but has no question items. Ask the EDU-AFRIKA administrator to check the published question bank.');
        return;
      }
      loadFlags();
      const savedIndex = Number(localStorage.getItem(`edu-afrika-current-${data.attempt_id}`) || 0);
      state.currentIndex = Math.min(Math.max(0, savedIndex), state.questions.length - 1);
      state.visited.add(state.currentIndex);
      await loadLabels();
      renderAttempt();
      show('cbt-exam');
      document.body.classList.add('edu-exam-active');
      startOverallTimer();
      renderCurrentQuestion();
    } catch (error) {
      const wasStarting = new URLSearchParams(location.search).get('start') === '1';
      setError(wasStarting ? 'Your question paper could not be prepared' : 'The examination could not be loaded', `${errText(error)} Your student session has not been silently cleared. Return to the EDU-AFRIKA workspace, check the selected exam and published subject questions, then try again.`);
    }
  }

  async function loadLabels() {
    const code=state.attempt.exam_code;
    try { const {data,error}=await client.from('edu_exam_types').select('code,name').eq('code',code).maybeSingle(); if(!error&&data?.name)state.examName=data.name; else state.examName=code||'Examination'; } catch(_){state.examName=code||'Examination';}
    try { const codes=[...new Set(state.questions.map(q=>q.subject_code).filter(Boolean))]; if(codes.length){const {data,error}=await client.from('edu_subjects').select('code,name').in('code',codes); if(!error)(data||[]).forEach(row=>state.subjectNames[row.code]=row.name);} } catch(_){}
  }
  function renderAttempt() {
    const subjects=[...new Set(state.questions.map(q=>q.subject_code).filter(Boolean))].map(questionName);
    $('cbt-exam-name').textContent=state.examName;
    $('cbt-exam-detail').textContent=`${subjects.join(' · ')} · ${state.questions.length} questions · ${Number(state.attempt.total_marks||0).toFixed(2).replace(/\.00$/,'')} total marks · ${(state.attempt.exam_mode||'practice').toUpperCase()} mode`;
    $('cbt-attempt-label').textContent=`${state.questions.length} questions`;
    $('cbt-stat-total').textContent=String(state.questions.length);
    $('cbt-palette-range').textContent=`${state.questions.length} items`;
    renderPalette(); updateCounts();
  }
  function renderPalette() {
    $('cbt-question-palette').innerHTML=state.questions.map((q,index)=>{
      const answered=!!String(q.answer||'').trim(), flagged=state.flagged.has(q.id), visited=state.visited.has(index);
      const classes=['cbt-palette-btn',index===state.currentIndex?'is-current':'',answered?'is-answered':'',flagged?'is-flagged':'',!visited?'is-unvisited':''].filter(Boolean).join(' ');
      return `<button type="button" class="${classes}" data-index="${index}" aria-label="Question ${index+1}${answered?', answered':''}${flagged?', marked for review':''}" aria-current="${index===state.currentIndex?'step':'false'}">${index+1}</button>`;
    }).join('');
  }
  function updateCounts() {
    const answered=state.questions.filter(q=>String(q.answer||'').trim()).length;
    const unanswered=state.questions.length-answered;
    const flagged=state.flagged.size;
    $('cbt-stat-answered').textContent=String(answered); $('cbt-stat-unanswered').textContent=String(unanswered); $('cbt-stat-flagged').textContent=String(flagged);
    $('cbt-progress-label').textContent=`${Math.round(answered/state.questions.length*100)}% answered`;
    $('cbt-progress-fill').style.width=`${Math.max(0,Math.min(100,answered/state.questions.length*100))}%`;
  }
  function renderCurrentQuestion() {
    const q=state.questions[state.currentIndex]; if(!q)return;
    state.visited.add(state.currentIndex);
    $('cbt-position-label').textContent=`Question ${state.currentIndex+1} of ${state.questions.length}`;
    $('cbt-question-number').textContent=`Question ${state.currentIndex+1}`;
    $('cbt-question-subject').textContent=`${questionName(q.subject_code)}${q.question_type==='mcq'?' · MULTIPLE CHOICE':' · FILL IN THE GAP'}`.toUpperCase();
    $('cbt-question-marks').textContent=`${Number(q.marks||1)} ${Number(q.marks||1)===1?'mark':'marks'}`;
    $('cbt-question-text').textContent=q.question||'Question text is unavailable.';
    if(q.question_type==='mcq') {
      const options=Array.isArray(q.options)?q.options:[];
      $('cbt-answer-options').innerHTML=options.map((option,index)=>{
        const key=typeof option==='string'?String.fromCharCode(65+index):(option.key||option.id||String.fromCharCode(65+index));
        const text=typeof option==='string'?option:option.text;
        return `<label class="cbt-answer-option"><input type="radio" name="cbt-answer-${esc(q.id)}" value="${esc(key)}" ${q.answer===key?'checked':''}><span><b>${esc(key)}.</b> ${esc(text||'')}</span></label>`;
      }).join('');
      $('cbt-answer-options').querySelectorAll('input[type="radio"]').forEach(input=>input.addEventListener('change',()=>setAnswer(q.id,input.value)));
    } else {
      $('cbt-answer-options').innerHTML=`<input class="cbt-fill-input" id="cbt-fill-input" type="text" maxlength="1000" autocomplete="off" placeholder="Type your answer here" value="${esc(q.answer||'')}">`;
      const input=$('cbt-fill-input'); let debounce;
      input.addEventListener('input',()=>{q.answer=input.value;updateAnswerIndicator();updateCounts();renderPalette();clearTimeout(debounce);debounce=setTimeout(()=>saveAnswer(q.id,input.value),400);});
      input.addEventListener('blur',()=>saveAnswer(q.id,input.value));
    }
    $('cbt-prev').disabled=state.currentIndex===0;
    $('cbt-next').textContent=state.currentIndex===state.questions.length-1?'Finish & Review →':'Save & Next →';
    $('cbt-answer-indicator').textContent=String(q.answer||'').trim()?'Answered':'Not answered';
    $('cbt-answer-indicator').classList.toggle('is-answered',!!String(q.answer||'').trim());
    $('cbt-flag-next').textContent=state.flagged.has(q.id)?'Remove review mark & Next':'Mark for review & Next';
    $('cbt-save-status').textContent='Your answer saves automatically.';
    renderPalette(); updateCounts();
    if(state.attempt.question_timer_enabled) startQuestionTimer(); else {clearInterval(state.timer);$('cbt-question-clock-label').textContent='QUESTION TIMER';$('cbt-question-time').textContent='OFF';}
  }
  function updateAnswerIndicator() { const q=state.questions[state.currentIndex]; const answered=!!String(q?.answer||'').trim(); $('cbt-answer-indicator').textContent=answered?'Answered':'Not answered'; $('cbt-answer-indicator').classList.toggle('is-answered',answered); }
  function setAnswer(id,value) { const q=state.questions.find(x=>x.id===id); if(!q)return; q.answer=String(value??''); updateAnswerIndicator(); renderPalette(); updateCounts(); saveAnswer(id,q.answer); }
  async function saveAnswer(id,value,silent=false) {
    if(!state.token||!id)return;
    const previous=state.saving.get(id); if(previous)clearTimeout(previous);
    if(!silent)$('cbt-save-status').textContent='Saving answer…';
    try { await rpc('edu_save_answer',{p_password:state.token,p_attempt_item_id:id,p_answer:String(value??'')}); if(!silent)$('cbt-save-status').textContent='✓ Answer saved securely'; }
    catch(error){if(!silent)$('cbt-save-status').textContent=`Save issue: ${errText(error)}`;}
  }
  async function saveAllAnswers() { for(const q of state.questions) { await rpc('edu_save_answer',{p_password:state.token,p_attempt_item_id:q.id,p_answer:String(q.answer||'')}); } }
  async function goTo(index) {
    if(index<0||index>=state.questions.length)return;
    const current=state.questions[state.currentIndex];
    // Flush the current text/choice response before changing the visible question.
    if(current && state.token) await saveAnswer(current.id,current.answer,true);
    state.currentIndex=index; state.visited.add(index);
    try{localStorage.setItem(`edu-afrika-current-${state.attempt.attempt_id}`,String(index));}catch(_){}
    renderCurrentQuestion(); window.scrollTo({top:0,behavior:'smooth'});
  }
  function markForReviewAndNext() { const q=state.questions[state.currentIndex]; if(!q)return; if(state.flagged.has(q.id))state.flagged.delete(q.id);else state.flagged.add(q.id); saveFlags(); renderPalette(); if(state.currentIndex<state.questions.length-1)goTo(state.currentIndex+1); else openReviewModal(); }
  function clearResponse() { const q=state.questions[state.currentIndex]; if(!q)return; q.answer=''; saveAnswer(q.id,''); renderCurrentQuestion(); }
  function startOverallTimer() {
    clearInterval(state.overallTimer);
    const started=Date.parse(state.attempt.started_at||'');
    const minutes=Number(state.attempt.duration_minutes||60);
    state.expiresAt=(Number.isFinite(started)&&started>0?started:Date.now())+minutes*60000;
    const tick=()=>{
      const left=Math.max(0,Math.ceil((state.expiresAt-Date.now())/1000)); $('cbt-total-time').textContent=formatTime(left);
      document.querySelector('.cbt-total-clock')?.classList.toggle('is-low',left<=300);
      if(left<=0){clearInterval(state.overallTimer);toast('Examination time has ended. Submitting your answers.');submitExam(true);}
    };
    tick();state.overallTimer=setInterval(tick,500);
  }
  async function startQuestionTimer() {
    clearInterval(state.timer);
    const q=state.questions[state.currentIndex]; const version=++state.timerVersion;
    $('cbt-question-clock-label').textContent='QUESTION TIMER'; $('cbt-question-time').textContent='Sync…';
    if(!q||!state.attempt?.attempt_id)return;
    let timing;
    try{timing=await rpc('edu_open_question',{p_password:state.token,p_attempt_item_id:q.id});}
    catch(error){if(version===state.timerVersion){$('cbt-question-time').textContent='—';$('cbt-save-status').textContent=`Timer could not be verified: ${errText(error)}`;}return;}
    if(version!==state.timerVersion||state.questions[state.currentIndex]?.id!==q.id)return;
    if(!timing?.timer_enabled||!timing?.expires_at){$('cbt-question-time').textContent='OFF';return;}
    const end=Date.parse(timing.expires_at),server=Date.parse(timing.server_now||new Date().toISOString());
    if(!Number.isFinite(end)||!Number.isFinite(server)){$('cbt-question-time').textContent='—';return;}
    const localEnd=Date.now()+Math.max(0,end-server);
    const tick=async()=>{
      if(version!==state.timerVersion||state.questions[state.currentIndex]?.id!==q.id){clearInterval(state.timer);return;}
      const left=Math.max(0,Math.ceil((localEnd-Date.now())/1000));$('cbt-question-time').textContent=`00:${String(left).padStart(2,'0')}`;
      if(left<=0){clearInterval(state.timer);if(state.autoAdvancing)return;state.autoAdvancing=true;try{if(state.currentIndex<state.questions.length-1){await saveAnswer(q.id,q.answer,true);toast(`Question time ended. Moving to question ${state.currentIndex+2}.`);goTo(state.currentIndex+1);}else{toast('Final question time ended. Submitting examination.');await submitExam(true);}}finally{state.autoAdvancing=false;}}
    };
    tick();state.timer=setInterval(tick,250);
  }
  function openReviewModal() {
    const answered=state.questions.filter(q=>String(q.answer||'').trim()).length;
    const unanswered=state.questions.length-answered;
    $('cbt-modal-answered').textContent=String(answered);$('cbt-modal-unanswered').textContent=String(unanswered);$('cbt-modal-flagged').textContent=String(state.flagged.size);
    $('cbt-modal-message').textContent=unanswered||state.flagged.size?`${unanswered} question(s) are unanswered and ${state.flagged.size} are marked for review. You can return to any question below.`:'All questions have been answered. You can submit your examination now.';
    const important=state.questions.map((q,index)=>({q,index})).filter(x=>!String(x.q.answer||'').trim()||state.flagged.has(x.q.id));
    $('cbt-modal-items').innerHTML=important.length?important.map(({q,index})=>`<button type="button" data-jump="${index}" class="${state.flagged.has(q.id)?'is-flagged':''}">Q${index+1}${!String(q.answer||'').trim()?' ·':''}</button>`).join(''):'<p class="cbt-modal-clear">No unanswered or flagged questions.</p>';
    $('cbt-review-modal').hidden=false;
    $('cbt-modal-submit').focus();
  }
  function closeReviewModal() { $('cbt-review-modal').hidden=true; $('cbt-review-open').focus(); }
  async function submitExam(auto=false) {
    if(!state.attempt?.attempt_id||state.submitting)return;
    if(!auto){openReviewModal();return;}
    state.submitting=true;clearInterval(state.timer);clearInterval(state.overallTimer);
    $('cbt-modal-submit').disabled=true;
    try {
      const id=state.attempt.attempt_id;
      const answers=Object.fromEntries(state.questions.map(q=>[q.id,String(q.answer||'')]));
      const result=await rpc('edu_submit_exam',{p_password:state.token,p_attempt_id:id,p_answers:answers});
      try{sessionStorage.removeItem(attemptTimerKey());sessionStorage.removeItem(ACTIVE_ATTEMPT_KEY);sessionStorage.setItem(`edu-afrika-result-${id}`,JSON.stringify(result));}catch(_){}
      try{localStorage.removeItem(`edu-afrika-current-${id}`);}catch(_){}
      state.result=result;
      renderResult(result);
    } catch(error) {
      $('cbt-modal-submit').disabled=false;
      $('cbt-save-status').textContent=`Submission issue: ${errText(error)}`;
      toast(`Could not submit yet: ${errText(error)}`);
      state.submitting=false;
    }
  }
  function renderResult(data) {
    show('cbt-result');document.body.classList.remove('edu-exam-active');
    $('cbt-result-title').textContent=data.status==='time_up'?'Time is up. Your result is ready.':'Your examination has been submitted.';
    $('cbt-result-percent').textContent=`${Number(data.percentage||0).toFixed(1).replace(/\.0$/,'')}%`;
    $('cbt-result-earned').textContent=Number(data.earned_marks||0).toFixed(2).replace(/\.00$/,'');
    $('cbt-result-total').textContent=Number(data.total_marks||state.attempt?.total_marks||0).toFixed(2).replace(/\.00$/,'');
    $('cbt-result-status').textContent=data.status==='time_up'?'Time up':'Submitted';
    const review=Array.isArray(data.review)?data.review:[];
    $('cbt-result-list').innerHTML=review.length?review.map((item,index)=>`<article class="cbt-review-item"><h3>${index+1}. ${esc(item.question||'Question')}</h3><p class="${item.is_correct?'correct':'incorrect'}">${item.is_correct?'✓ Correct':'✕ Not correct'} · ${Number(item.marks_awarded||0)} / ${Number(item.marks||0)} marks</p><p><b>Your answer:</b> ${esc(item.your_answer||'No answer')}</p><p><b>Correct answer:</b> ${esc(item.correct_answer||'')}</p>${item.explanation?`<p><b>Explanation:</b> ${esc(item.explanation)}</p>`:''}${item.id?`<details class="cbt-report-details"><summary>Report a problem with this question</summary><select data-report-reason="${esc(item.id)}"><option value="wrong_answer">Answer may be incorrect</option><option value="ambiguous">Question is ambiguous</option><option value="typo">Typographical error</option><option value="out_of_syllabus">Outside the syllabus</option><option value="duplicate">Duplicate question</option><option value="other">Other issue</option></select><textarea data-report-details="${esc(item.id)}" rows="2" placeholder="Describe the issue (optional)"></textarea><button class="cbt-button cbt-button-outline" type="button" data-report-submit="${esc(item.id)}">Send report</button></details>`:''}</article>`).join(''):'<p>No answer review was returned for this attempt.</p>';
    $('cbt-review-modal').hidden=true;window.scrollTo({top:0,behavior:'smooth'});
  }
  async function reportQuestion(event) {
    const button=event.target.closest('[data-report-submit]');if(!button)return;
    const id=button.dataset.reportSubmit;const reason=document.querySelector(`[data-report-reason="${CSS.escape(id)}"]`)?.value||'other';const details=document.querySelector(`[data-report-details="${CSS.escape(id)}"]`)?.value||'';
    button.disabled=true;button.textContent='Sending…';
    try{await rpc('edu_report_question',{p_password:state.token,p_attempt_item_id:id,p_reason:reason,p_details:details});button.textContent='Report sent';toast('Your question report has been sent to the EDU-AFRIKA review team.');}
    catch(error){button.disabled=false;button.textContent='Send report';toast(errText(error));}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    $('cbt-question-palette').addEventListener('click',event=>{const button=event.target.closest('[data-index]');if(button)goTo(Number(button.dataset.index));});
    $('cbt-prev').addEventListener('click',()=>goTo(state.currentIndex-1));
    $('cbt-next').addEventListener('click',()=>{if(state.currentIndex<state.questions.length-1)goTo(state.currentIndex+1);else openReviewModal();});
    $('cbt-flag-next').addEventListener('click',markForReviewAndNext);
    $('cbt-clear').addEventListener('click',clearResponse);
    $('cbt-review-open').addEventListener('click',openReviewModal);
    $('cbt-modal-x').addEventListener('click',closeReviewModal);
    $('cbt-modal-return').addEventListener('click',closeReviewModal);
    $('cbt-modal-submit').addEventListener('click',()=>{
      if(state.submitting)return;
      const unanswered=state.questions.filter(q=>!String(q.answer||'').trim()).length;
      const flagged=state.flagged.size;
      const confirmText=`Submit this examination now?\n\n${unanswered} unanswered question(s).\n${flagged} marked for review.\nYou will not be able to change your answers afterwards.`;
      if(!confirm(confirmText))return;
      submitExam(true);
    });
    $('cbt-review-modal').addEventListener('click',event=>{if(event.target.matches('[data-close-modal]'))closeReviewModal();const jump=event.target.closest('[data-jump]');if(jump){closeReviewModal();goTo(Number(jump.dataset.jump));}});
    $('cbt-result-list').addEventListener('click',reportQuestion);
    document.addEventListener('keydown',event=>{
      if($('cbt-review-modal')&&!$('cbt-review-modal').hidden){if(event.key==='Escape')closeReviewModal();return;}
      if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
      if(event.key==='ArrowLeft')goTo(state.currentIndex-1);
      if(event.key==='ArrowRight'&&state.currentIndex<state.questions.length-1)goTo(state.currentIndex+1);
    });
    init().catch(error=>setError('The examination could not be loaded',`${errText(error)} Return to the workspace, check your connection and resume the exam.`));
  });
})();
