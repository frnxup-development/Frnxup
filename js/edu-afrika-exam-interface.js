(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SESSION_KEY = 'frnxup_edu_student_session_v2';
  const LEGACY_SESSION_KEY = 'frnxup_edu_student_session_v1';
  const ACTIVE_ATTEMPT_KEY = 'edu-afrika-current-attempt';
  let client = null;
  const state = { user:null, token:'', name:'Student', attempt:null, questions:[], currentIndex:0, visited:new Set(), expired:new Set(), flagged:new Set(), timer:null, overallTimer:null, timerVersion:0, autoAdvancing:false, saving:new Map(), submitting:false, toastTimer:null, expiresAt:0, subjectNames:{}, examName:'Examination', speechEnabled:true, speechSupported:('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window), startParams:null, alertSoundEnabled:true, audioContext:null, resultAttemptId:null, pauseBusy:false };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const errText = error => error?.message || 'The request could not be completed. Please try again.';
  function show(id) { ['cbt-loading','cbt-error','cbt-prestart','cbt-exam','cbt-result'].forEach(key => { if ($(key)) $(key).hidden = key !== id; }); }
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
  function progressKey(kind) { return state.attempt ? `edu-afrika-${kind}-${state.attempt.attempt_id}` : ''; }
  function loadProgress() {
    state.visited=new Set();state.expired=new Set();
    try { const v=JSON.parse(localStorage.getItem(progressKey('visited'))||'[]'); if(Array.isArray(v))v.forEach(n=>{const i=Number(n);if(Number.isInteger(i)&&i>=0&&i<state.questions.length)state.visited.add(i);}); } catch(_){}
    try { const v=JSON.parse(localStorage.getItem(progressKey('expired'))||'[]'); if(Array.isArray(v))v.forEach(n=>{const i=Number(n);if(Number.isInteger(i)&&i>=0&&i<state.questions.length)state.expired.add(i);}); } catch(_){}
    state.questions.forEach((q,index)=>{if(q.question_expired===true)state.expired.add(index);});
  }
  function saveProgress() {
    try { localStorage.setItem(progressKey('visited'),JSON.stringify([...state.visited]));localStorage.setItem(progressKey('expired'),JSON.stringify([...state.expired])); } catch(_){}
  }
  function subjectGroups() {
    const groups=[];const byCode=new Map();
    state.questions.forEach((q,index)=>{
      const code=String(q.subject_code||'UNSPECIFIED');
      if(!byCode.has(code)){const group={code,name:questionName(code),indices:[]};byCode.set(code,group);groups.push(group);}
      byCode.get(code).indices.push(index);
    });
    return groups;
  }
  function subjectIsComplete(group) {
    return group.indices.every(index=>String(state.questions[index]?.answer||'').trim()!==''||state.expired.has(index));
  }
  function canEnterSubject(groupIndex) {
    const groups=subjectGroups();
    for(let i=0;i<groupIndex;i++)if(!subjectIsComplete(groups[i]))return false;
    return true;
  }
  function markQuestionExpired(index) { state.expired.add(index);state.visited.add(index);saveProgress();renderPalette();renderSubjectProgress(); }
  function renderSubjectProgress() {
    const host=$('cbt-subject-progress');if(!host)return;
    const groups=subjectGroups();if(!groups.length){host.innerHTML='';return;}
    const currentCode=state.questions[state.currentIndex]?.subject_code;
    const currentGroupIndex=Math.max(0,groups.findIndex(g=>g.code===currentCode));
    const current=groups[currentGroupIndex];
    const done=current.indices.filter(i=>String(state.questions[i]?.answer||'').trim()!==''||state.expired.has(i)).length;
    const complete=groups.filter(subjectIsComplete).length;
    host.innerHTML=`<div class="cbt-subject-progress-current"><span class="cbt-eyebrow">CURRENT SUBJECT · ${currentGroupIndex+1} OF ${groups.length}</span><b>${esc(current.name)}</b><span>${done} of ${current.indices.length} questions completed · ${complete}/${groups.length} subjects completed</span></div><div class="cbt-subject-progress-steps">${groups.map((g,i)=>`<span class="${subjectIsComplete(g)?'is-complete':i===currentGroupIndex?'is-current':i<currentGroupIndex?'is-previous':'is-locked'}">${i+1}. ${esc(g.name)}</span>`).join('')}</div>`;
  }
  function setPausedUI(paused) {
    const panel=$('cbt-paused-panel'),layout=$('cbt-layout'),progress=$('cbt-progress-wrap'),subjectProgress=$('cbt-subject-progress');
    if(panel)panel.hidden=!paused;if(layout)layout.hidden=paused;if(progress)progress.hidden=paused;if(subjectProgress)subjectProgress.hidden=paused;
    if($('cbt-pause-toggle'))$('cbt-pause-toggle').hidden=paused;
    if($('cbt-review-open'))$('cbt-review-open').hidden=paused;
    if(paused){clearInterval(state.timer);clearInterval(state.overallTimer);state.timerVersion++;if(window.speechSynthesis)window.speechSynthesis.cancel();$('cbt-total-time').textContent='PAUSED';$('cbt-question-time').textContent='PAUSED';$('cbt-question-clock-label').textContent='QUESTION TIMER';}
    else if($('cbt-pause-toggle'))$('cbt-pause-toggle').textContent='Ⅱ Pause exam';
  }
  async function toggleExamPause(shouldPause) {
    if(!state.attempt?.attempt_id||state.submitting||state.pauseBusy)return;
    state.pauseBusy=true;$('cbt-layout')?.classList.add('is-pausing');
    const button=shouldPause?$('cbt-pause-toggle'):$('cbt-resume-toggle');if(button){button.disabled=true;button.textContent=shouldPause?'Saving and pausing…':'Resuming…';}
    try{
      if(shouldPause){
        const q=state.questions[state.currentIndex];
        if(q){
          let questionStillOpen=true;
          if(state.attempt.question_timer_enabled){
            const timing=await rpc('edu_open_question',{p_password:state.token,p_attempt_item_id:q.id});
            const deadline=Date.parse(timing?.expires_at||'');
            const serverNow=Date.parse(timing?.server_now||'');
            if(Number.isFinite(deadline)&&Number.isFinite(serverNow)&&deadline<=serverNow)questionStillOpen=false;
          }
          // An expired timed question is already closed to answer changes. Do
          // not let its expected save rejection prevent pausing the whole paper.
          if(questionStillOpen)await rpc('edu_save_answer',{p_password:state.token,p_attempt_item_id:q.id,p_answer:String(q.answer||'')});
        }
        const result=await rpc('edu_pause_exam',{p_password:state.token,p_attempt_id:state.attempt.attempt_id,p_attempt_item_id:q?.id||null});
        state.attempt.is_paused=true;state.attempt.paused_at=result?.paused_at||new Date().toISOString();setPausedUI(true);toast('Examination paused. Your answers and remaining time are saved.');
      }else{
        const result=await rpc('edu_resume_exam',{p_password:state.token,p_attempt_id:state.attempt.attempt_id});
        if(result?.started_at)state.attempt.started_at=result.started_at;
        state.attempt.is_paused=false;state.attempt.paused_at=null;setPausedUI(false);startOverallTimer();renderCurrentQuestion();toast('Examination resumed. Your countdown continues from where you paused.');
      }
    }catch(error){toast(`Unable to ${shouldPause?'pause':'resume'} the examination: ${errText(error)}`);}
    finally{state.pauseBusy=false;$('cbt-layout')?.classList.remove('is-pausing');if(button){button.disabled=false;button.textContent=shouldPause?'Ⅱ Pause exam':'Continue examination →';}}
  }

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
    const repeatPractice = params.get('repeat') === '1';
    if (!/^[A-Z0-9_-]{2,40}$/.test(examCode)) throw new Error('The selected examination code is missing or invalid. Return to the student workspace and choose an examination.');
    if (!Array.isArray(subjects) || !subjects.length || subjects.length > 12 || subjects.some(x=>typeof x!=='string'||!x.trim()) || new Set(subjects).size!==subjects.length) {
      throw new Error('Your subject selection is missing or invalid. Return to the student workspace and select at least one subject.');
    }
    if (!types.length || new Set(types).size!==types.length) throw new Error('Choose at least one valid question format in the student workspace.');
    if (!['practice','timed','mock','revision','challenge'].includes(mode)) throw new Error('The selected examination mode is not supported.');
    if (mode==='revision' && !topic) throw new Error('Choose a revision topic before starting this examination.');
    if (count < subjects.length) throw new Error('The selected question count is lower than the number of selected subjects. Select fewer subjects or publish more questions.');
    return {examCode,subjects,types,count,mode,topic,programme,timerEnabled,repeatPractice};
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
          p_topic_code:request.mode==='revision' ? request.topic : null,
          p_repeat_practice:request.repeatPractice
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
        const missingFormat = detail.match(/no (?:never-issued|eligible) (mcq|fill_gap) question (?:available|exists|remains)/i);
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
      if (params.get('start') === '1') {
        state.startParams = params;
        await renderPrestart(params);
        show('cbt-prestart');
        return;
      }
      const expectedId = getAttemptId();
      if (!expectedId) {
        setError('No examination was selected', 'Choose an examination and subject in the EDU-AFRIKA student workspace, then press Start CBT.');
        return;
      }
      await loadAttempt(expectedId);
    } catch (error) {
      const wasStarting = new URLSearchParams(location.search).get('start') === '1';
      setError(wasStarting ? 'Your question paper could not be prepared' : 'The examination could not be loaded', `${errText(error)} Your student session has not been silently cleared. Return to the EDU-AFRIKA workspace, check the selected exam and published subject questions, then try again.`);
    }
  }

  async function renderPrestart(params) {
    const request=readStartRequest(params);
    let examLabel=request.examCode;
    try { const {data}=await client.from('edu_exam_types').select('name,duration_minutes').eq('code',request.examCode).maybeSingle(); if(data?.name)examLabel=data.name; $('cbt-ready-duration').textContent=data?.duration_minutes?formatTime(Number(data.duration_minutes)*60):'As configured'; } catch (_) { $('cbt-ready-duration').textContent='As configured'; }
    const names=[];
    try { const {data}=await client.from('edu_subjects').select('code,name').in('code',request.subjects); (data||[]).forEach(row=>{state.subjectNames[row.code]=row.name;names.push(row.name);}); } catch (_) {}
    if(!names.length) names.push(...request.subjects);
    state.examName=examLabel;
    $('cbt-ready-exam').textContent=examLabel;
    $('cbt-ready-subjects').textContent=names.join(', ');
    let actualCount=request.count;
    try {
      let available=0;
      if(request.mode==='revision'){
        const rows=await rpc('edu_available_topics',{p_exam_code:request.examCode,p_subject_codes:request.subjects,p_programme_id:request.programme});
        const topicRow=(Array.isArray(rows)?rows:[]).find(row=>String(row.topic_code)===request.topic);
        available=Number(request.repeatPractice?(topicRow?.question_count||0):(topicRow?.unused_question_count||0));
      }else{
        const pools=await rpc('edu_available_subjects',{p_exam_code:request.examCode,p_programme_id:request.programme});
        const byCode=new Map((Array.isArray(pools)?pools:[]).map(row=>[row.code,row]));
        available=request.subjects.reduce((sum,code)=>{const row=byCode.get(code);return sum+Number(request.repeatPractice?(row?.question_count||0):(row?.unused_question_count||0));},0);
      }
      actualCount=Math.min(request.count,available||0);
    } catch (_) { /* Keep the requested count visible if the preflight RPC is temporarily unavailable. */ }
    $('cbt-ready-count').textContent=actualCount?`${actualCount} question${actualCount===1?'':'s'} in this paper${actualCount<request.count?` (${request.count} requested; pool-limited)`:''}`:`${request.count} questions requested`;
    $('cbt-ready-question-time').textContent=request.timerEnabled?'30 seconds per question':'Off';
    $('cbt-ready-mode').textContent=request.mode.toUpperCase();
    $('cbt-prestart-intro').textContent=`This ${examLabel} practice paper is prepared for ${actualCount||request.count} question(s) in ${names.join(', ')}. ${request.timerEnabled?'Each question has 30 seconds. The system will sound a critical alert when time expires before it moves on.':'The per-question timer is off.'} Are you sure you want to start?`;
    $('cbt-ready-sound-enabled').checked=state.alertSoundEnabled;
    const startButton=$('cbt-start-confirm');
    if(startButton){startButton.disabled=actualCount===0;startButton.textContent=actualCount?'Start examination →':'No eligible published questions';}
    const warning=$('cbt-ready-availability-warning');
    if(warning){warning.hidden=!(actualCount>0&&actualCount<request.count);warning.textContent=`Only ${actualCount} eligible question(s) are currently available in this published pool. The exam will use all ${actualCount}.`; }
  }

  async function loadAttempt(expectedId) {
    show('cbt-loading');
    const data = await rpc('edu_get_active_attempt', {p_password:state.token});
    if (!data?.active) {
      try { const cached = sessionStorage.getItem(`edu-afrika-result-${expectedId}`); if (cached) { renderResult(JSON.parse(cached)); return; } } catch (_) {}
      setError('No active examination was found', 'The attempt is no longer in progress. Return to your student workspace to start another CBT or review your completed attempts.');
      return;
    }
    if (String(data.attempt_id) !== String(expectedId)) {
      setError('This examination link is out of date', 'A different exam is active for this student account. Return to the workspace and use Resume exam to open the active attempt.');
      return;
    }
    state.attempt = data;
    const requestedOrder=Array.isArray(data.subject_codes)?data.subject_codes:[];
    const rank=new Map(requestedOrder.map((code,index)=>[String(code),index]));
    state.questions = (data.questions || []).map(q => ({...q, answer:q.answer || ''})).sort((a,b)=>{
      const ar=rank.has(String(a.subject_code))?rank.get(String(a.subject_code)):999;
      const br=rank.has(String(b.subject_code))?rank.get(String(b.subject_code)):999;
      return ar-br||Number(a.order||0)-Number(b.order||0);
    });
    if (!state.questions.length) { setError('No published questions were attached to this attempt', 'The exam attempt exists but has no question items. Ask the EDU-AFRIKA administrator to check the published question bank.'); return; }
    loadFlags();loadProgress();
    const savedIndex = Number(localStorage.getItem(`edu-afrika-current-${data.attempt_id}`) || 0);
    state.currentIndex = Math.min(Math.max(0, savedIndex), state.questions.length - 1);
    state.visited.add(state.currentIndex);saveProgress();
    await loadLabels();
    renderAttempt();
    show('cbt-exam');
    document.body.classList.add('edu-exam-active');
    if(data.is_paused){setPausedUI(true);renderCurrentQuestion();}
    else{setPausedUI(false);startOverallTimer();renderCurrentQuestion();}
  }

  async function beginPreparedExam() {
    const button=$('cbt-start-confirm'); if(!state.startParams||button?.disabled)return;
    button.disabled=true; button.textContent='Preparing your paper…';
    state.alertSoundEnabled=$('cbt-ready-sound-enabled').checked;
    try { localStorage.setItem('edu-afrika-alert-sound-v1',state.alertSoundEnabled?'1':'0'); } catch (_) {}
    try {
      await unlockAlertAudio();
      const attemptId=await createRequestedAttempt(state.startParams);
      try { sessionStorage.setItem(ACTIVE_ATTEMPT_KEY,String(attemptId)); } catch (_) {}
      history.replaceState(null,'',`${location.pathname}?attempt=${encodeURIComponent(attemptId)}`);
      state.startParams=null;
      await loadAttempt(attemptId);
    } catch (error) {
      setError('Your question paper could not be prepared', `${errText(error)} Your session has not been cleared. Return to the workspace, check the published question pool, and try again.`);
    } finally { button.disabled=false;button.textContent='Start examination →'; }
  }

  function sleep(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
  async function unlockAlertAudio(){
    if(!state.alertSoundEnabled)return;
    try { const AudioCtx=window.AudioContext||window.webkitAudioContext; if(!AudioCtx)return; if(!state.audioContext)state.audioContext=new AudioCtx(); if(state.audioContext.state==='suspended')await state.audioContext.resume(); } catch (_) {}
  }
  function playAlertTone(frequency=880,duration=180,volume=.18,delay=0){
    if(!state.alertSoundEnabled||!state.audioContext||state.audioContext.state!=='running')return;
    try { const ctx=state.audioContext,when=ctx.currentTime+delay/1000,osc=ctx.createOscillator(),gain=ctx.createGain(); osc.type='square';osc.frequency.setValueAtTime(frequency,when);gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.015);gain.gain.exponentialRampToValueAtTime(.0001,when+duration/1000);osc.connect(gain);gain.connect(ctx.destination);osc.start(when);osc.stop(when+duration/1000+.02); } catch (_) {}
  }
  async function playCriticalTimeUp(){
    if(!state.alertSoundEnabled)return;
    $('cbt-question-time')?.parentElement?.classList.add('is-critical');
    playAlertTone(1040,220,.22,0);playAlertTone(780,220,.22,280);playAlertTone(1040,320,.24,560);
    await sleep(1050);
    $('cbt-question-time')?.parentElement?.classList.remove('is-critical');
  }
  function initAlertSoundControls(){
    try{state.alertSoundEnabled=localStorage.getItem('edu-afrika-alert-sound-v1')!=='0';}catch(_){state.alertSoundEnabled=true;}
    const unlockOnGesture=()=>{if(state.alertSoundEnabled)unlockAlertAudio();};
    document.addEventListener('pointerdown',unlockOnGesture,{once:true,passive:true});
    document.addEventListener('keydown',unlockOnGesture,{once:true});
    const toggle=$('cbt-alert-sound-toggle'); if(toggle){updateAlertSoundToggle();toggle.addEventListener('click',async()=>{state.alertSoundEnabled=!state.alertSoundEnabled;try{localStorage.setItem('edu-afrika-alert-sound-v1',state.alertSoundEnabled?'1':'0');}catch(_){}if(state.alertSoundEnabled)await unlockAlertAudio();updateAlertSoundToggle();});}
    $('cbt-ready-sound-enabled')?.addEventListener('change',event=>{state.alertSoundEnabled=!!event.target.checked;try{localStorage.setItem('edu-afrika-alert-sound-v1',state.alertSoundEnabled?'1':'0');}catch(_){}updateAlertSoundToggle();});
  }
  function updateAlertSoundToggle(){const b=$('cbt-alert-sound-toggle');if(!b)return;b.textContent=state.alertSoundEnabled?'🔔 Time-up alert: On':'🔕 Time-up alert: Off';b.setAttribute('aria-pressed',state.alertSoundEnabled?'true':'false');}

  async function loadLabels() {
    const code=state.attempt.exam_code;
    try { const {data,error}=await client.from('edu_exam_types').select('code,name').eq('code',code).maybeSingle(); if(!error&&data?.name)state.examName=data.name; else state.examName=code||'Examination'; } catch(_){state.examName=code||'Examination';}
    try { const codes=[...new Set(state.questions.map(q=>q.subject_code).filter(Boolean))]; if(codes.length){const {data,error}=await client.from('edu_subjects').select('code,name').in('code',codes); if(!error)(data||[]).forEach(row=>state.subjectNames[row.code]=row.name);} } catch(_){}
  }
  function renderAttempt() {
    const subjects=subjectGroups().map(group=>group.name);
    $('cbt-exam-name').textContent=state.examName;
    $('cbt-exam-detail').textContent=`${subjects.join(' · ')} · ${state.questions.length} questions · ${Number(state.attempt.total_marks||0).toFixed(2).replace(/\.00$/,'')} total marks · ${(state.attempt.exam_mode||'practice').toUpperCase()} mode`;
    $('cbt-attempt-label').textContent=`${state.questions.length} questions`;
    $('cbt-stat-total').textContent=String(state.questions.length);
    $('cbt-palette-range').textContent=`${state.questions.length} items across ${subjects.length} subject${subjects.length===1?'':'s'}`;
    renderPalette();renderSubjectProgress();updateCounts();
  }
  function renderPalette() {
    const groups=subjectGroups();const currentGroupIndex=Math.max(0,groups.findIndex(g=>g.code===state.questions[state.currentIndex]?.subject_code));
    $('cbt-question-palette').innerHTML=groups.map((group,groupIndex)=>{
      const done=group.indices.filter(i=>String(state.questions[i].answer||'').trim()!==''||state.expired.has(i)).length;
      const heading=`<div class="cbt-palette-subject-label"><b>${esc(group.name)}</b><small>${done}/${group.indices.length} completed</small></div>`;
      const buttons=group.indices.map(index=>{
        const q=state.questions[index],answered=!!String(q.answer||'').trim(),flagged=state.flagged.has(q.id),visited=state.visited.has(index);
        const locked=groupIndex>currentGroupIndex&&!canEnterSubject(groupIndex);
        const classes=['cbt-palette-btn',index===state.currentIndex?'is-current':'',answered?'is-answered':'',flagged?'is-flagged':'',!visited?'is-unvisited':'',state.expired.has(index)?'is-expired':''].filter(Boolean).join(' ');
        return `<button type="button" class="${classes}" data-index="${index}" ${locked?'disabled':''} aria-label="Question ${index+1}${answered?', answered':''}${flagged?', marked for review':''}${locked?', locked until the previous subject is complete':''}" aria-current="${index===state.currentIndex?'step':'false'}">${index+1}</button>`;
      }).join('');
      return heading+buttons;
    }).join('');
  }
  function updateCounts() {
    const answered=state.questions.filter(q=>String(q.answer||'').trim()).length;
    const unanswered=state.questions.length-answered;
    const flagged=state.flagged.size;
    $('cbt-stat-answered').textContent=String(answered); $('cbt-stat-unanswered').textContent=String(unanswered); $('cbt-stat-flagged').textContent=String(flagged);
    $('cbt-progress-label').textContent=`${Math.round(answered/state.questions.length*100)}% answered`;
    $('cbt-progress-fill').style.width=`${Math.max(0,Math.min(100,answered/state.questions.length*100))}%`;
    renderSubjectProgress();
  }
  function renderCurrentQuestion() {
    const q=state.questions[state.currentIndex]; if(!q)return;
    state.visited.add(state.currentIndex);saveProgress();
    const groups=subjectGroups();const groupIndex=Math.max(0,groups.findIndex(g=>g.code===q.subject_code));
    $('cbt-position-label').textContent=`${questionName(q.subject_code)} · Question ${groups[groupIndex]?.indices.indexOf(state.currentIndex)+1||1} of ${groups[groupIndex]?.indices.length||state.questions.length} (overall ${state.currentIndex+1}/${state.questions.length})`;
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
      input.addEventListener('input',()=>{if(state.pauseBusy||state.attempt?.is_paused)return;q.answer=input.value;updateAnswerIndicator();updateCounts();renderPalette();clearTimeout(debounce);debounce=setTimeout(()=>saveAnswer(q.id,input.value),400);});
      input.addEventListener('blur',()=>{if(!state.pauseBusy&&!state.attempt?.is_paused)saveAnswer(q.id,input.value);});
    }
    $('cbt-prev').disabled=state.currentIndex===0;
    const nextQuestion=state.questions[state.currentIndex+1];
    $('cbt-next').textContent=!nextQuestion?'Finish & Review →':nextQuestion.subject_code!==q.subject_code?`Continue to ${questionName(nextQuestion.subject_code)} →`:'Save & Next →';
    $('cbt-answer-indicator').textContent=String(q.answer||'').trim()?'Answered':'Not answered';
    $('cbt-answer-indicator').classList.toggle('is-answered',!!String(q.answer||'').trim());
    $('cbt-flag-next').textContent=state.flagged.has(q.id)?'Remove review mark & Next':'Mark for review & Next';
    $('cbt-save-status').textContent='Your answer saves automatically.';
    renderPalette();updateCounts();renderSubjectProgress();
    if(state.attempt.is_paused){clearInterval(state.timer);$('cbt-question-clock-label').textContent='QUESTION TIMER';$('cbt-question-time').textContent='PAUSED';}
    else if(state.attempt.question_timer_enabled) startQuestionTimer();
    else {clearInterval(state.timer);$('cbt-question-clock-label').textContent='QUESTION TIMER';$('cbt-question-time').textContent='OFF';}
    if(!state.attempt.is_paused&&state.speechEnabled) window.setTimeout(speakCurrentQuestion,180);
  }
  function updateAnswerIndicator() { const q=state.questions[state.currentIndex]; const answered=!!String(q?.answer||'').trim(); $('cbt-answer-indicator').textContent=answered?'Answered':'Not answered'; $('cbt-answer-indicator').classList.toggle('is-answered',answered); }
  function setAnswer(id,value) { if(state.attempt?.is_paused||state.pauseBusy)return;const q=state.questions.find(x=>x.id===id); if(!q)return; q.answer=String(value??''); updateAnswerIndicator(); renderPalette(); updateCounts(); saveAnswer(id,q.answer); }
  async function saveAnswer(id,value,silent=false) {
    if(!state.token||!id||state.attempt?.is_paused||state.pauseBusy)return;
    const previous=state.saving.get(id); if(previous)clearTimeout(previous);
    if(!silent)$('cbt-save-status').textContent='Saving answer…';
    try { await rpc('edu_save_answer',{p_password:state.token,p_attempt_item_id:id,p_answer:String(value??'')}); if(!silent)$('cbt-save-status').textContent='✓ Answer saved securely'; }
    catch(error){if(!silent)$('cbt-save-status').textContent=`Save issue: ${errText(error)}`;}
  }
  async function saveAllAnswers() { for(const q of state.questions) { await rpc('edu_save_answer',{p_password:state.token,p_attempt_item_id:q.id,p_answer:String(q.answer||'')}); } }
  async function goTo(index) {
    if(state.attempt?.is_paused||state.pauseBusy||index<0||index>=state.questions.length)return;
    const current=state.questions[state.currentIndex],target=state.questions[index];
    const groups=subjectGroups();const targetGroup=groups.findIndex(g=>g.code===target?.subject_code);
    if(targetGroup>0&&!canEnterSubject(targetGroup)){
      const blocked=groups.slice(0,targetGroup).find(group=>!subjectIsComplete(group));
      const remaining=blocked?.indices.filter(i=>!String(state.questions[i]?.answer||'').trim()&&!state.expired.has(i)).length||0;
      toast(`Complete ${blocked?.name||'the previous subject'} first. ${remaining} question(s) still need an answer.`);return;
    }
    // Flush the current response before changing the visible question.
    if(current && state.token) await saveAnswer(current.id,current.answer,true);
    state.currentIndex=index;state.visited.add(index);saveProgress();
    try{localStorage.setItem(`edu-afrika-current-${state.attempt.attempt_id}`,String(index));}catch(_){}
    renderCurrentQuestion();window.scrollTo({top:0,behavior:'smooth'});
  }
  function markForReviewAndNext() { if(state.attempt?.is_paused||state.pauseBusy)return;const q=state.questions[state.currentIndex]; if(!q)return; if(state.flagged.has(q.id))state.flagged.delete(q.id);else state.flagged.add(q.id); saveFlags(); renderPalette(); if(state.currentIndex<state.questions.length-1)goTo(state.currentIndex+1); else openReviewModal(); }
  function clearResponse() { if(state.attempt?.is_paused||state.pauseBusy)return;const q=state.questions[state.currentIndex]; if(!q)return; q.answer=''; saveAnswer(q.id,''); renderCurrentQuestion(); }
  function startOverallTimer() {
    clearInterval(state.overallTimer);
    const started=Date.parse(state.attempt.started_at||'');
    const minutes=Number(state.attempt.duration_minutes||60);
    state.expiresAt=(Number.isFinite(started)&&started>0?started:Date.now())+minutes*60000;
    const tick=()=>{
      const left=Math.max(0,Math.ceil((state.expiresAt-Date.now())/1000)); $('cbt-total-time').textContent=formatTime(left);
      document.querySelector('.cbt-total-clock')?.classList.toggle('is-low',left<=300);
      if(left<=0){clearInterval(state.overallTimer);playCriticalTimeUp().finally(()=>{toast('Examination time has ended. Submitting your answers.');submitExam(true);});}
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
    if(version!==state.timerVersion||state.attempt?.is_paused||state.questions[state.currentIndex]?.id!==q.id)return;
    if(!timing?.timer_enabled||!timing?.expires_at){$('cbt-question-time').textContent='OFF';return;}
    const end=Date.parse(timing.expires_at),server=Date.parse(timing.server_now||new Date().toISOString());
    if(!Number.isFinite(end)||!Number.isFinite(server)){$('cbt-question-time').textContent='—';return;}
    const localEnd=Date.now()+Math.max(0,end-server);
    const tick=async()=>{
      if(version!==state.timerVersion||state.attempt?.is_paused||state.questions[state.currentIndex]?.id!==q.id){clearInterval(state.timer);return;}
      const left=Math.max(0,Math.ceil((localEnd-Date.now())/1000));$('cbt-question-time').textContent=`00:${String(left).padStart(2,'0')}`;
      if(left<=0){clearInterval(state.timer);if(state.autoAdvancing)return;state.autoAdvancing=true;try{markQuestionExpired(state.currentIndex);await playCriticalTimeUp();if(state.currentIndex<state.questions.length-1){await saveAnswer(q.id,q.answer,true);toast(`Question time ended. Moving to question ${state.currentIndex+2}.`);await goTo(state.currentIndex+1);}else{toast('Final question time ended. Submitting examination.');await submitExam(true);}}finally{state.autoAdvancing=false;}}
    };
    tick();state.timer=setInterval(tick,250);
  }
  function openReviewModal() {
    if(state.attempt?.is_paused||state.pauseBusy)return;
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
    if(!state.attempt?.attempt_id||state.submitting||state.attempt.is_paused||state.pauseBusy)return;
    if(!auto){openReviewModal();return;}
    state.submitting=true;clearInterval(state.timer);clearInterval(state.overallTimer);if(window.speechSynthesis)window.speechSynthesis.cancel();
    $('cbt-modal-submit').disabled=true;
    try {
      const id=state.attempt.attempt_id;
      const answers=Object.fromEntries(state.questions.map(q=>[q.id,String(q.answer||'')]));
      const rawResult=await rpc('edu_submit_exam',{p_password:state.token,p_attempt_id:id,p_answers:answers});
      const result={...enrichResultForStudy(rawResult),attempt_id:id,subject_codes:Array.isArray(state.attempt?.subject_codes)?state.attempt.subject_codes.slice():[]};
      try{sessionStorage.removeItem(attemptTimerKey());sessionStorage.removeItem(ACTIVE_ATTEMPT_KEY);sessionStorage.setItem(`edu-afrika-result-${id}`,JSON.stringify(result));}catch(_){}
      try{localStorage.removeItem(`edu-afrika-current-${id}`);localStorage.removeItem(progressKey('visited'));localStorage.removeItem(progressKey('expired'));}catch(_){}
      state.result=result;
      if(window.speechSynthesis)window.speechSynthesis.cancel();
      renderResult(result);
    } catch(error) {
      $('cbt-modal-submit').disabled=false;
      $('cbt-save-status').textContent=`Submission issue: ${errText(error)}`;
      toast(`Could not submit yet: ${errText(error)}`);
      state.submitting=false;
    }
  }
  function resolveAnswerForStudy(question, answer) {
    const value=String(answer??'').trim();
    if(!value)return 'No answer submitted';
    if(!question||question.question_type!=='mcq')return value;
    const options=Array.isArray(question.options)?question.options:[];
    const found=options.find((option,index)=>String(typeof option==='string'?String.fromCharCode(65+index):(option.key||option.id||String.fromCharCode(65+index))).toUpperCase()===value.toUpperCase());
    if(!found)return value;
    const key=typeof found==='string'?value:(found.key||found.id||value);
    const text=typeof found==='string'?found:(found.text||'');
    return `${key}. ${text}`;
  }
  function enrichResultForStudy(data) {
    const source=Array.isArray(data?.review)?data.review:[];
    return {...data,review:source.map(item=>{
      const question=state.questions.find(q=>String(q.id)===String(item.id));
      const studyQuestion=question||{question_type:item.question_type||'mcq',options:Array.isArray(item.options_snapshot)?item.options_snapshot:[]};
      const options=Array.isArray(item.options_snapshot)?item.options_snapshot:(question?.options||[]);
      return {...item,
        question_type:item.question_type||question?.question_type||'mcq',
        options_snapshot:options,
        your_answer_display:item.your_answer_display||resolveAnswerForStudy(studyQuestion,item.your_answer),
        correct_answer_display:item.correct_answer_display||resolveAnswerForStudy(studyQuestion,item.correct_answer),
        subject_name:questionName(item.subject_code||question?.subject_code||'')
      };
    })};
  }
  function renderResult(data) {
    state.result=data;state.resultAttemptId=data.attempt_id||state.attempt?.attempt_id||null;
    show('cbt-result');document.body.classList.remove('edu-exam-active');
    $('cbt-result-title').textContent=data.status==='time_up'?'Time is up. Your result is ready.':'Your examination has been submitted.';
    $('cbt-result-percent').textContent=`${Number(data.percentage||0).toFixed(1).replace(/\.0$/,'')}%`;
    $('cbt-result-earned').textContent=Number(data.earned_marks||0).toFixed(2).replace(/\.00$/,'');
    $('cbt-result-total').textContent=Number(data.total_marks||state.attempt?.total_marks||0).toFixed(2).replace(/\.00$/,'');
    $('cbt-result-status').textContent=data.status==='time_up'?'Time up':'Submitted';
    const review=Array.isArray(data.review)?data.review:[];
    const orderedCodes=Array.isArray(data.subject_codes)?data.subject_codes.slice():(Array.isArray(state.attempt?.subject_codes)?state.attempt.subject_codes.slice():[]);
    const resultGroups=[];const resultByCode=new Map();
    orderedCodes.forEach(code=>{const group={code,items:[]};resultGroups.push(group);resultByCode.set(code,group);});
    review.forEach(item=>{const code=String(item.subject_code||'UNSPECIFIED');if(item.subject_name&&!state.subjectNames[code])state.subjectNames[code]=item.subject_name;if(!resultByCode.has(code)){const group={code,items:[]};resultByCode.set(code,group);resultGroups.push(group);}resultByCode.get(code).items.push(item);});
    const fmt=n=>Number(n||0).toFixed(2).replace(/\.00$/,'');
    $('cbt-subject-results').innerHTML=resultGroups.filter(g=>g.items.length).map(group=>{
      const earned=group.items.reduce((sum,item)=>sum+Number(item.marks_awarded||0),0);
      const total=group.items.reduce((sum,item)=>sum+Number(item.marks||0),0);
      const pct=total?earned/total*100:0;
      return `<article class="cbt-subject-result-card"><span class="cbt-eyebrow">SUBJECT RESULT</span><h2>${esc(questionName(group.code))}</h2><div class="cbt-subject-result-score"><b>${fmt(earned)} / ${fmt(total)}</b><span>marks</span></div><div class="cbt-subject-result-track"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div><p>${pct.toFixed(1).replace(/\.0$/,'')}% · ${group.items.length} question(s)</p></article>`;
    }).join('');
    $('cbt-result-list').innerHTML=review.length?resultGroups.filter(g=>g.items.length).map(group=>{
      const items=group.items.map((item,index)=>{
        const options=Array.isArray(item.options_snapshot)?item.options_snapshot:[];
        const optionsHtml=options.length?`<ul class="cbt-review-options">${options.map((option,i)=>{const key=typeof option==='string'?String.fromCharCode(65+i):(option.key||option.id||String.fromCharCode(65+i));const text=typeof option==='string'?option:option.text;return `<li><b>${esc(key)}.</b> ${esc(text||'')}</li>`;}).join('')}</ul>`:'';
        return `<article class="cbt-review-item"><h3>${index+1}. ${esc(item.question||'Question')}</h3><p class="${item.is_correct?'correct':'incorrect'}">${item.is_correct?'✓ Correct':'✕ Not correct'} · ${Number(item.marks_awarded||0)} / ${Number(item.marks||0)} marks</p><p><b>Your answer:</b> ${esc(item.your_answer_display||item.your_answer||'No answer')}</p><p><b>Correct answer:</b> ${esc(item.correct_answer_display||item.correct_answer||'')}</p>${optionsHtml}${item.explanation?`<p><b>Explanation:</b> ${esc(item.explanation)}</p>`:''}${item.id?`<details class="cbt-report-details"><summary>Report a problem with this question</summary><select data-report-reason="${esc(item.id)}"><option value="wrong_answer">Answer may be incorrect</option><option value="ambiguous">Question is ambiguous</option><option value="typo">Typographical error</option><option value="out_of_syllabus">Outside the syllabus</option><option value="duplicate">Duplicate question</option><option value="other">Other issue</option></select><textarea data-report-details="${esc(item.id)}" rows="2" placeholder="Describe the issue (optional)"></textarea><button class="cbt-button cbt-button-outline" type="button" data-report-submit="${esc(item.id)}">Send report</button></details>`:''}</article>`;
      }).join('');
      const earned=group.items.reduce((sum,item)=>sum+Number(item.marks_awarded||0),0),total=group.items.reduce((sum,item)=>sum+Number(item.marks||0),0);
      return `<section class="cbt-result-subject-review"><h3>${esc(questionName(group.code))} · ${fmt(earned)} / ${fmt(total)} marks</h3>${items}</section>`;
    }).join(''):'<p>No answer review was returned for this attempt.</p>';
    $('cbt-export-status').textContent='Your study copy includes each question, your selected answer, the correct answer, available options and explanations where available.';
    const nameInput=$('cbt-share-public-name');if(nameInput&&!nameInput.value)nameInput.value=String(state.name||'Student').split('@')[0].slice(0,60);
    loadAttemptReward(state.resultAttemptId).catch(error=>{if($('cbt-reward-description'))$('cbt-reward-description').textContent='Your award could not be loaded right now. Please refresh the result later.';console.warn('EDU-AFRIKA reward lookup:',error);});
    $('cbt-review-modal').hidden=true;window.scrollTo({top:0,behavior:'smooth'});
  }

  async function loadAttemptReward(attemptId){
    if(!attemptId)return;
    const reward=await rpc('edu_get_attempt_reward',{p_attempt_id:attemptId});
    if(!reward?.reward_code)return;
    $('cbt-reward-emoji').textContent=reward.reward_emoji||'🌹';$('cbt-reward-label').textContent=reward.reward_label||'Participation Flower';
    $('cbt-reward-description').textContent=`${Number(reward.percentage||0).toFixed(1)}% · ${reward.reward_description||'Achievement recorded for this completed examination.'}`;
    $('cbt-reward-points').textContent=`${Number(reward.points_earned||0)} points earned`;
    $('cbt-reward-points-note').textContent=reward.points_awarded_today===false?'Your badge is recorded. Daily points for this exam have already been awarded today; complete another exam or return tomorrow for the next points award.':'Your achievement is recorded in your private student rewards history.';
    try { const share=await rpc('edu_get_attempt_share_status',{p_session_token:state.token,p_attempt_id:attemptId}); const revoke=$('cbt-unshare-score');if(revoke)revoke.hidden=!share?.is_public; if(share?.is_public&&$('cbt-share-status'))$('cbt-share-status').textContent='This result is currently visible on the public achievements page. You can remove it at any time.'; } catch (_) {}
  }
  async function shareAttemptScore(){
    const button=$('cbt-share-score'),status=$('cbt-share-status'),consent=$('cbt-share-consent'),name=$('cbt-share-public-name')?.value.trim()||'';
    if(!state.resultAttemptId){status.textContent='The completed attempt ID is unavailable. Reopen the result from your history and try again.';return;}
    if(!consent?.checked){status.textContent='Please tick the consent box before sharing. Your score remains private otherwise.';return;}
    if(name.length<2||name.length>60){status.textContent='Enter a public display name between 2 and 60 characters.';return;}
    button.disabled=true;status.textContent='Publishing your score…';
    try{const result=await rpc('edu_share_attempt_score',{p_session_token:state.token,p_attempt_id:state.resultAttemptId,p_public_name:name,p_consent:true});status.textContent=result?.message||'Your score has been shared.';if(result?.public_url){const link=document.createElement('a');link.href=result.public_url;link.textContent='Open public achievement page';link.className='cbt-public-scores-link';link.target='_blank';link.rel='noopener noreferrer';status.append(' ',link);}if($('cbt-unshare-score'))$('cbt-unshare-score').hidden=false;consent.checked=false;}
    catch(error){status.textContent=errText(error);}
    finally{button.disabled=false;}
  }

  async function shareAttemptToLiveFeed(){
    const button=$('cbt-share-live-feed'),status=$('cbt-feed-share-status'),consent=$('cbt-feed-share-consent');
    if(!state.resultAttemptId){status.textContent='The completed attempt ID is unavailable. Reopen the result from your history and try again.';return;}
    if(!consent?.checked){status.textContent='Please confirm that you want your score and award posted publicly to your Frnxup Live Feed.';return;}
    button.disabled=true;status.textContent='Publishing your result and reward…';
    try{const result=await rpc('edu_publish_exam_result_to_feed',{p_session_token:state.token,p_attempt_id:state.resultAttemptId,p_consent:true});status.textContent=result?.message||'Your score and reward are now on your Frnxup Live Feed.';if(result?.post_id){const link=document.createElement('a');link.href='/index.html';link.textContent='Open Frnxup Live Feed';link.className='cbt-public-scores-link';status.append(' ',link);}consent.checked=false;}
    catch(error){status.textContent=errText(error);}
    finally{button.disabled=false;}
  }

  async function unshareAttemptScore(){
    const button=$('cbt-unshare-score'),status=$('cbt-share-status');if(!state.resultAttemptId||!button)return;
    if(!await window.FrnxupPrompts.confirm('Remove this score from the public EDU-AFRIKA achievements page? Your private result and reward record will remain saved.'))return;
    button.disabled=true;status.textContent='Removing public score…';
    try{const result=await rpc('edu_unshare_attempt_score',{p_session_token:state.token,p_attempt_id:state.resultAttemptId});status.textContent=result?.message||'Your score is now private.';button.hidden=true;}
    catch(error){status.textContent=errText(error);}
    finally{button.disabled=false;}
  }

  const SPEECH_PREF_KEY='edu-afrika-cbt-speech-enabled-v1';
  function initSpeechControls() {
    try { state.speechEnabled=localStorage.getItem(SPEECH_PREF_KEY)!=='0'; } catch (_) { state.speechEnabled=true; }
    const toggle=$('cbt-speech-toggle'), replay=$('cbt-speech-replay');
    if(!state.speechSupported){toggle.disabled=true;replay.disabled=true;$('cbt-speech-status').textContent='Read-aloud is not supported by this browser. Try an up-to-date Chrome browser.';return;}
    updateSpeechControls();
    toggle.addEventListener('click',()=>{
      state.speechEnabled=!state.speechEnabled;
      try{localStorage.setItem(SPEECH_PREF_KEY,state.speechEnabled?'1':'0');}catch(_){}
      if(!state.speechEnabled&&window.speechSynthesis)window.speechSynthesis.cancel();
      updateSpeechControls();
      if(state.speechEnabled)speakCurrentQuestion();
    });
    replay.addEventListener('click',speakCurrentQuestion);
  }
  function updateSpeechControls() {
    const toggle=$('cbt-speech-toggle');
    toggle.textContent=state.speechEnabled?'🔊 Voice: On':'🔇 Voice: Off';
    toggle.setAttribute('aria-pressed',state.speechEnabled?'true':'false');
    $('cbt-speech-status').textContent=state.speechEnabled?'Automatic read-aloud is on.':'Automatic read-aloud is off.';
  }
  function speakCurrentQuestion() {
    if(!state.speechSupported||!state.speechEnabled||!state.questions.length||$('cbt-exam').hidden)return;
    const q=state.questions[state.currentIndex];if(!q)return;
    const parts=[`Question ${state.currentIndex+1}.`,String(q.question||'Question text unavailable.')];
    if(q.question_type==='mcq'&&Array.isArray(q.options)){
      q.options.forEach((option,index)=>{
        const key=typeof option==='string'?String.fromCharCode(65+index):(option.key||option.id||String.fromCharCode(65+index));
        const text=typeof option==='string'?option:option.text;
        parts.push(`Option ${key}. ${text||''}.`);
      });
    } else parts.push('You may type your answer in the answer field.');
    try{
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume();
      const utterance=new SpeechSynthesisUtterance(parts.join(' '));
      const voices=window.speechSynthesis.getVoices();
      utterance.voice=voices.find(v=>/^en-NG$/i.test(v.lang))||voices.find(v=>/^en-GB/i.test(v.lang))||voices.find(v=>/^en-US/i.test(v.lang))||voices.find(v=>/^en-/i.test(v.lang))||null;
      utterance.lang=utterance.voice?.lang||'en-NG';utterance.rate=0.94;utterance.pitch=1;utterance.volume=1;
      utterance.onerror=(event)=>{if(!['canceled','interrupted'].includes(event?.error))$('cbt-speech-status').textContent='Speech could not start. Tap “Read question again” or check your device text-to-speech settings.';};
      utterance.onstart=()=>{$('cbt-speech-status').textContent='Reading question and options aloud…';};
      utterance.onend=()=>{$('cbt-speech-status').textContent=state.speechEnabled?'Finished reading. Voice will continue with the next question.':'Automatic read-aloud is off.';};
      window.speechSynthesis.speak(utterance);
    }catch(error){$('cbt-speech-status').textContent='Your device could not start speech playback.';}
  }

  function canvasWrap(ctx,text,maxWidth,font) {
    ctx.font=font;const paragraphs=String(text??'').split(/\r?\n/);const lines=[];
    paragraphs.forEach(paragraph=>{
      const words=paragraph.split(/\s+/).filter(Boolean);let line='';
      if(!words.length){lines.push('');return;}
      words.forEach(word=>{const next=line?`${line} ${word}`:word;if(ctx.measureText(next).width>maxWidth&&line){lines.push(line);line=word;}else line=next;});
      if(line)lines.push(line);
    });
    return lines;
  }
  function roundedRect(ctx,x,y,w,h,r,fill,stroke) {
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
  }
  function buildStudyCanvases(data) {
    const W=1240,H=1754,M=76,CONTENT=W-M*2;const canvases=[];let canvas,ctx,y,pageNo=0;
    const examTitle=state.examName||data.exam_code||'EDU-AFRIKA';
    const review=Array.isArray(data.review)?data.review:[];
    function newPage(){
      canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#f4eef9';ctx.fillRect(0,0,W,250);ctx.fillStyle='#4b3562';ctx.font='700 42px Arial, sans-serif';ctx.fillText('EDU-AFRIKA · STUDY COPY',M,82);
      ctx.fillStyle='#382b45';ctx.font='700 31px Arial, sans-serif';ctx.fillText(examTitle,M,137);
      ctx.fillStyle='#756b7d';ctx.font='20px Arial, sans-serif';ctx.fillText(`${String(data.exam_mode||'practice').toUpperCase()} MODE  ·  ${review.length} QUESTIONS  ·  ${new Date().toLocaleDateString()}`,M,181);
      roundedRect(ctx,M,210,CONTENT,105,18,'#fbf9fd','#e5dceb');
      ctx.fillStyle='#60477a';ctx.font='700 27px Arial, sans-serif';ctx.fillText(`Score: ${Number(data.percentage||0).toFixed(1)}%`,M+24,254);
      ctx.fillStyle='#51485a';ctx.font='21px Arial, sans-serif';ctx.fillText(`${Number(data.earned_marks||0).toFixed(2)} / ${Number(data.total_marks||0).toFixed(2)} marks  ·  ${data.status==='time_up'?'Time up':'Submitted'}`,M+24,289);
      y=360;pageNo++;ctx.fillStyle='#95899e';ctx.font='16px Arial, sans-serif';ctx.fillText(`Page ${pageNo}`,W-M-80,H-28);canvases.push(canvas);
    }
    function ensure(height){if(y+height>H-95)newPage();}
    function drawParagraph(text,font,color,lineHeight,maxWidth,indent=0){
      const lines=canvasWrap(ctx,text,maxWidth-indent,font);ctx.font=font;ctx.fillStyle=color;
      lines.forEach(line=>{if(y+lineHeight>H-90)newPage();ctx.font=font;ctx.fillStyle=color;ctx.fillText(line,M+indent,y);y+=lineHeight;});
      return lines.length;
    }
    newPage();
    review.forEach((item,index)=>{
      const options=Array.isArray(item.options_snapshot)?item.options_snapshot:[];
      const qLines=canvasWrap(ctx,`${index+1}. ${item.question||'Question'}`,CONTENT-48,'700 25px Arial, sans-serif');
      const optLines=[];options.forEach((option,i)=>{const key=typeof option==='string'?String.fromCharCode(65+i):(option.key||option.id||String.fromCharCode(65+i));const txt=typeof option==='string'?option:(option.text||'');canvasWrap(ctx,`${key}. ${txt}`,CONTENT-80,'19px Arial, sans-serif').forEach(line=>optLines.push(line));});
      const you=String(item.your_answer_display||item.your_answer||'No answer submitted');
      const correct=String(item.correct_answer_display||item.correct_answer||'');
      const exp=String(item.explanation||'');
      const youLines=canvasWrap(ctx,`Your answer: ${you}`,CONTENT-52,'20px Arial, sans-serif');
      const correctLines=canvasWrap(ctx,`Correct answer: ${correct}`,CONTENT-52,'20px Arial, sans-serif');
      const expLines=exp?canvasWrap(ctx,`Explanation: ${exp}`,CONTENT-52,'18px Arial, sans-serif'):[];
      const needed=36+qLines.length*36+(options.length?12+optLines.length*28:0)+18+youLines.length*29+correctLines.length*29+(expLines.length?12+expLines.length*27:0)+35;
      ensure(Math.min(needed,H-440));
      const startY=y;roundedRect(ctx,M,startY,CONTENT,Math.min(needed,H-440),16,'#fdfbfe','#e9e1ef');
      y+=29;ctx.fillStyle=item.is_correct?'#23845d':'#b24b58';ctx.font='700 17px Arial, sans-serif';ctx.fillText(item.is_correct?'CORRECT':'REVIEW',W-M-145,y);
      qLines.forEach(line=>{if(y+36>H-90)newPage();ctx.fillStyle='#352b40';ctx.font='700 25px Arial, sans-serif';ctx.fillText(line,M+24,y);y+=36;});
      if(options.length){y+=6;optLines.forEach(line=>{if(y+28>H-90)newPage();ctx.fillStyle='#6d6377';ctx.font='19px Arial, sans-serif';ctx.fillText(line,M+40,y);y+=28;});}
      y+=12;youLines.forEach(line=>{if(y+29>H-90)newPage();ctx.fillStyle='#62576b';ctx.font='20px Arial, sans-serif';ctx.fillText(line,M+24,y);y+=29;});
      correctLines.forEach(line=>{if(y+29>H-90)newPage();ctx.fillStyle='#4b3562';ctx.font='700 20px Arial, sans-serif';ctx.fillText(line,M+24,y);y+=29;});
      if(expLines.length){y+=8;expLines.forEach(line=>{if(y+27>H-90)newPage();ctx.fillStyle='#776d80';ctx.font='18px Arial, sans-serif';ctx.fillText(line,M+24,y);y+=27;});}
      y=Math.max(y,startY+needed)+22;
    });
    return canvases;
  }
  function blobFromCanvas(canvas,type,quality){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('The study image could not be created on this device.')),type,quality));}
  function downloadBlob(blob,filename){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
  function concatBytes(parts){const length=parts.reduce((n,p)=>n+p.length,0);const out=new Uint8Array(length);let offset=0;parts.forEach(p=>{out.set(p,offset);offset+=p.length;});return out;}
  const encoder=new TextEncoder();
  function ascii(value){return encoder.encode(value);}
  async function canvasJpegBytes(canvas){const blob=await blobFromCanvas(canvas,'image/jpeg',0.94);return new Uint8Array(await blob.arrayBuffer());}
  async function createStudyPdf(canvases){
    const images=[];for(const page of canvases)images.push(await canvasJpegBytes(page));
    const n=images.length,total=2+n*3,objects=new Array(total+1);objects[1]=ascii('<< /Type /Catalog /Pages 2 0 R >>');
    const kids=[];for(let i=0;i<n;i++){const p=3+i*3;kids.push(`${p} 0 R`);}objects[2]=ascii(`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${n} >>`);
    for(let i=0;i<n;i++){
      const pageObj=3+i*3,imgObj=pageObj+1,contentObj=pageObj+2,bytes=images[i],w=canvases[i].width,h=canvases[i].height;
      objects[pageObj]=ascii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>`);
      objects[imgObj]=concatBytes([ascii(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`),bytes,ascii('\nendstream')]);
      const stream=ascii('q 595.28 0 0 841.89 0 0 cm /Im0 Do Q');objects[contentObj]=concatBytes([ascii(`<< /Length ${stream.length} >>\nstream\n`),stream,ascii('\nendstream')]);
    }
    const chunks=[ascii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')],offsets=[0];let length=chunks[0].length;
    for(let i=1;i<=total;i++){offsets[i]=length;const piece=concatBytes([ascii(`${i} 0 obj\n`),objects[i],ascii('\nendobj\n')]);chunks.push(piece);length+=piece.length;}
    const xrefOffset=length;let xref=`xref\n0 ${total+1}\n0000000000 65535 f \n`;for(let i=1;i<=total;i++)xref+=`${String(offsets[i]).padStart(10,'0')} 00000 n \n`;
    chunks.push(ascii(xref+`trailer\n<< /Size ${total+1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));return new Blob([concatBytes(chunks)],{type:'application/pdf'});
  }
  function crc32(bytes){let crc=0xffffffff;for(const byte of bytes){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
  function u16(value){return new Uint8Array([value&255,(value>>>8)&255]);}
  function u32(value){return new Uint8Array([value&255,(value>>>8)&255,(value>>>16)&255,(value>>>24)&255]);}
  function createStoredZip(entries){
    const local=[],central=[];let offset=0;const now=new Date(),time=((now.getHours()<<11)|(now.getMinutes()<<5)|(Math.floor(now.getSeconds()/2)))&0xffff,date=(((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate())&0xffff;
    entries.forEach(entry=>{
      const name=encoder.encode(entry.name),data=entry.bytes,crc=crc32(data);
      const header=concatBytes([u32(0x04034b50),u16(20),u16(0),u16(0),u16(time),u16(date),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name]);local.push(header,data);
      const cd=concatBytes([u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(time),u16(date),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]);central.push(cd);offset+=header.length+data.length;
    });
    const centralBytes=concatBytes(central),localBytes=concatBytes(local),end=concatBytes([u32(0x06054b50),u16(0),u16(0),u16(entries.length),u16(entries.length),u32(centralBytes.length),u32(localBytes.length),u16(0)]);
    return new Blob([localBytes,centralBytes,end],{type:'application/zip'});
  }
  async function exportStudy(format){
    const data=state.result;if(!data||!Array.isArray(data.review)||!data.review.length){toast('There is no completed answer review to export yet.');return;}
    const pdfButton=$('cbt-export-pdf'),jpgButton=$('cbt-export-jpg');pdfButton.disabled=true;jpgButton.disabled=true;$('cbt-export-status').textContent='Preparing your study copy…';
    try{
      const canvases=buildStudyCanvases(data);const base=`EDU-AFRIKA-${String(data.exam_code||'Exam').replace(/[^a-z0-9_-]/gi,'-')}-Study-Copy`;
      if(format==='pdf'){const blob=await createStudyPdf(canvases);downloadBlob(blob,`${base}.pdf`);$('cbt-export-status').textContent='Your PDF study copy has been prepared.';}
      else {
        const entries=[];for(let i=0;i<canvases.length;i++)entries.push({name:`${base}-Page-${String(i+1).padStart(2,'0')}.jpg`,bytes:await canvasJpegBytes(canvases[i])});
        if(entries.length===1)downloadBlob(new Blob([entries[0].bytes],{type:'image/jpeg'}),entries[0].name);
        else downloadBlob(createStoredZip(entries),`${base}-JPG-Pages.zip`);
        $('cbt-export-status').textContent=entries.length===1?'Your JPG study copy has been prepared.':`Your ${entries.length} JPG study pages have been packaged together in a ZIP file.`;
      }
    }catch(error){$('cbt-export-status').textContent=errText(error);toast(`Export failed: ${errText(error)}`);}
    finally{pdfButton.disabled=false;jpgButton.disabled=false;}
  }

  async function reportQuestion(event) {
    const button=event.target.closest('[data-report-submit]');if(!button)return;
    const id=button.dataset.reportSubmit;const reason=document.querySelector(`[data-report-reason="${CSS.escape(id)}"]`)?.value||'other';const details=document.querySelector(`[data-report-details="${CSS.escape(id)}"]`)?.value||'';
    button.disabled=true;button.textContent='Sending…';
    try{await rpc('edu_report_question',{p_password:state.token,p_attempt_item_id:id,p_reason:reason,p_details:details});button.textContent='Report sent';toast('Your question report has been sent to the EDU-AFRIKA review team.');}
    catch(error){button.disabled=false;button.textContent='Send report';toast(errText(error));}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    initSpeechControls();
    initAlertSoundControls();
    $('cbt-start-confirm')?.addEventListener('click',beginPreparedExam);
    $('cbt-share-score')?.addEventListener('click',shareAttemptScore);
    $('cbt-share-live-feed')?.addEventListener('click',shareAttemptToLiveFeed);
    $('cbt-unshare-score')?.addEventListener('click',unshareAttemptScore);
    $('cbt-export-pdf').addEventListener('click',()=>exportStudy('pdf'));
    $('cbt-export-jpg').addEventListener('click',()=>exportStudy('jpg'));
    $('cbt-question-palette').addEventListener('click',event=>{const button=event.target.closest('[data-index]');if(button)goTo(Number(button.dataset.index));});
    $('cbt-prev').addEventListener('click',()=>goTo(state.currentIndex-1));
    $('cbt-next').addEventListener('click',()=>{if(state.currentIndex<state.questions.length-1)goTo(state.currentIndex+1);else openReviewModal();});
    $('cbt-flag-next').addEventListener('click',markForReviewAndNext);
    $('cbt-clear').addEventListener('click',clearResponse);
    $('cbt-review-open').addEventListener('click',openReviewModal);
    $('cbt-pause-toggle')?.addEventListener('click',()=>toggleExamPause(true));
    $('cbt-resume-toggle')?.addEventListener('click',()=>toggleExamPause(false));
    $('cbt-modal-x').addEventListener('click',closeReviewModal);
    $('cbt-modal-return').addEventListener('click',closeReviewModal);
    $('cbt-modal-submit').addEventListener('click',async()=>{
      if(state.submitting)return;
      const unanswered=state.questions.filter(q=>!String(q.answer||'').trim()).length;
      const flagged=state.flagged.size;
      const confirmText=`Submit this examination now?\n\n${unanswered} unanswered question(s).\n${flagged} marked for review.\nYou will not be able to change your answers afterwards.`;
      if(!await window.FrnxupPrompts.confirm(confirmText))return;
      submitExam(true);
    });
    $('cbt-review-modal').addEventListener('click',event=>{if(event.target.matches('[data-close-modal]'))closeReviewModal();const jump=event.target.closest('[data-jump]');if(jump){closeReviewModal();goTo(Number(jump.dataset.jump));}});
    $('cbt-result-list').addEventListener('click',reportQuestion);
    document.addEventListener('keydown',event=>{
      if(state.attempt?.is_paused)return;
      if($('cbt-review-modal')&&!$('cbt-review-modal').hidden){if(event.key==='Escape')closeReviewModal();return;}
      if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
      if(event.key==='ArrowLeft')goTo(state.currentIndex-1);
      if(event.key==='ArrowRight'&&state.currentIndex<state.questions.length-1)goTo(state.currentIndex+1);
    });
    init().catch(error=>setError('The examination could not be loaded',`${errText(error)} Return to the workspace, check your connection and resume the exam.`));
  });
})();
