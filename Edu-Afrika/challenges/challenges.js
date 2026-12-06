(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const EDU_SESSION_KEY='frnxup_edu_student_session_v2';
  const EDU_SESSION_LEGACY_KEY='frnxup_edu_student_session_v1';
  const state = {
    user:null, password:'', displayName:'Student', examTypes:[], activeExam:null, competitionMode:'scheduled',
    subjects:[], programmes:[], challenge:null, challengeCode:'', currentIndex:0,
    directory:[], directoryHasMore:false, directoryQuery:'', selectedOpponent:null, invitations:[], modalInviteId:null, modalMode:'', popupSeen:new Set(),
    profile:null, matchProfiles:null,
    musicEnabled:true, musicContext:null, musicMaster:null, musicTimer:null, musicStep:0, musicBlocked:false,
    timer:null, poller:null, polling:false, directorySearchTimer:null, deadlineChecking:false, saveTimers:new Map(), pendingSaves:new Map(), saveErrors:new Set(), serverOffsetMs:0, busy:false
  };
  const escapeHtml = (value) => window.FX?.esc ? FX.esc(String(value ?? '')) : String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const showGlobal = (text, kind='error') => {
    const box=$('eca-global-message'); box.textContent=text||''; box.hidden=!text; box.dataset.kind=kind;
  };
  const feedback = (id,text,kind='') => { const box=$(id); if(!box)return; box.textContent=text||''; box.dataset.kind=kind; };
  const setBusy = (id,busy,label='Please wait…') => {
    const button=$(id); if(!button)return;
    if(busy){button.dataset.oldText=button.textContent;button.textContent=label;button.disabled=true;}
    else{button.textContent=button.dataset.oldText||button.textContent;button.disabled=false;delete button.dataset.oldText;}
  };
  async function rpc(name,args={}) {
    if(!window.FX?.client) throw new Error('Frnxup is not connected to Supabase.');
    const {data,error}=await FX.client.rpc(name,args);
    if(error) throw error;
    return data;
  }
  function displayError(error){ return error?.message || 'The request could not be completed. Please try again.'; }
  function subjectName(code){return state.subjects.find(x=>x.code===code)?.name||code||'Subject';}
  function selectedProgramme(){const id=$('eca-programme')?.value||'';return state.programmes.find(p=>p.id===id)||null;}
  function selectedSubjects(){return [...$('eca-subjects').querySelectorAll('input[type="checkbox"]:checked')].map(input=>input.value);}

  function readStudentSession(){
    try{const current=sessionStorage.getItem(EDU_SESSION_KEY);if(current)return current;}catch(_){}
    try{const shared=localStorage.getItem(EDU_SESSION_KEY);if(shared)return shared;}catch(_){}
    try{return sessionStorage.getItem(EDU_SESSION_LEGACY_KEY)||localStorage.getItem(EDU_SESSION_LEGACY_KEY)||'';}catch(_){return '';}
  }
  function writeStudentSession(token){
    let saved=false;
    try{sessionStorage.setItem(EDU_SESSION_KEY,token);saved=true;}catch(_){}
    try{localStorage.setItem(EDU_SESSION_KEY,token);saved=true;}catch(_){}
    if(!saved)throw new Error('This browser could not keep your secure EDU-AFRIKA session. Enable site storage and try again.');
    try{sessionStorage.removeItem(EDU_SESSION_LEGACY_KEY);localStorage.removeItem(EDU_SESSION_LEGACY_KEY);}catch(_){}
  }
  function clearStudentSession(){
    try{sessionStorage.removeItem(EDU_SESSION_KEY);sessionStorage.removeItem(EDU_SESSION_LEGACY_KEY);}catch(_){}
    try{localStorage.removeItem(EDU_SESSION_KEY);localStorage.removeItem(EDU_SESSION_LEGACY_KEY);}catch(_){}
  }
  async function restoreStudentSession(){
    const token=readStudentSession();if(!token)return false;
    const validation=await rpc('edu_student_session_validate',{p_session_token:token});
    if(!validation?.valid){clearStudentSession();return false;}
    state.password=token;writeStudentSession(token);return true;
  }
  async function openArena(){
    try{const saved=localStorage.getItem('frnxup_edu_competition_music');if(saved==='off')state.musicEnabled=false;else if(saved==='on')state.musicEnabled=true;}catch(_){}
    $('eca-auth-panel').hidden=true;$('eca-app').hidden=false;
    initialiseScheduleInput();
    await Promise.all([loadExams(),loadDirectory('')]);
    await refreshScheduledStart();
    await Promise.all([loadInvitations(false),loadCurrent(false),loadLeaderboard(),loadStats()]);
    await handleIncomingCodeLink();startPolling();
  }

  async function init(){
    if(!FX?.configured||!FX?.client){showGlobal('Frnxup is not connected to Supabase. Check js/config.js and reload this page.');return;}
    try{
      state.user=await FX.loadUser();
      if(!state.user){
        // On slower mobile devices the first auth hydration can finish after
        // this page's DOM is ready. Retry the same signed-in session once
        // before showing a sign-in message; never redirect to login here.
        await new Promise(resolve=>setTimeout(resolve,900));
        try{const {data}=await FX.client.auth.getSession();state.user=data?.session?.user||null;}catch(_){}
      }
      if(state.user){
        // Keep the shared Frnxup auth helper in sync when this retry restores
        // a session that its first fast-read did not see.
        FX.user=state.user;FX.sessionPresent=true;FX._fastSessionReady=true;
      }
      if(!state.user){showGlobal('Your Frnxup sign-in could not be restored in this tab. Open Frnxup, confirm that you are signed in, then reopen the competition link. Your EDU-AFRIKA account has not been changed.');return;}
      try{await FX.loadProfile();}catch(_){}
      try{await FX.verifyAccountStatus();}catch(_){}
      const profile=FX.profile||{};
      state.profile=profile;
      state.displayName=profile.display_name||profile.username||state.user.user_metadata?.display_name||'Student';
      $('eca-user-chip').textContent=state.displayName;
      const portal=await rpc('edu_portal_status');
      if(!portal||typeof portal.registered!=='boolean')throw new Error('EDU-AFRIKA could not confirm your registration. Your account has not been changed. Please refresh and try again.');
      if(!portal.registered){
        $('eca-auth-note').textContent='This Frnxup account has not created an EDU-AFRIKA account yet. Register in the student workspace first.';
        $('eca-password').disabled=true;$('eca-login').hidden=true;$('eca-register-link').hidden=false;
        $('eca-auth-panel').hidden=false;return;
      }
      // Reuse the already registered student's short-lived server-validated EDU
      // session. A valid session opens the Arena without another password prompt.
      try{if(await restoreStudentSession()){await openArena();return;}}
      catch(error){showGlobal(`Your saved EDU-AFRIKA session could not be checked: ${displayError(error)}. Your session has been retained; retry the page or sign in below.`);}
      $('eca-auth-panel').hidden=false;
    }catch(error){showGlobal(displayError(error));}
  }

  async function login(){
    const password=$('eca-password').value.trim();
    if(!password){feedback('eca-auth-note','Enter your EDU-AFRIKA password.','error');return;}
    setBusy('eca-login',true,'Verifying student…');showGlobal('');
    try{
      const session=await rpc('edu_student_session_start',{p_password:password});
      if(!session?.session_token)throw new Error('EDU-AFRIKA could not establish a secure student session. Please try again.');
      state.password=session.session_token;writeStudentSession(session.session_token);$('eca-password').value='';
      await openArena();
    }catch(error){feedback('eca-auth-note',displayError(error),'error');}
    finally{setBusy('eca-login',false);}
  }


  function setCompetitionMode(mode){
    state.competitionMode=mode==='scheduled'?'scheduled':'instant';
    document.querySelectorAll('[data-competition-mode]').forEach(button=>{
      const active=button.dataset.competitionMode===state.competitionMode;
      button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',active?'true':'false');
    });
    const scheduled=state.competitionMode==='scheduled';
    $('eca-schedule-wrap').hidden=!scheduled;
    $('eca-mode-hint').textContent=scheduled
      ?'Choose a start time at least 15 minutes from now. Your friend must accept the invitation; the server starts the shared countdown at the agreed time.'
      :'Your friend receives an in-app invitation and a Frnxup direct message containing the private AFRK code. The exam countdown starts as soon as they accept.';
    $('eca-mode-hint').classList.toggle('eca-instant-hint',!scheduled);
    $('eca-create').textContent=scheduled?'Send quiz challenge invitation →':'Send instant challenge →';
    updateCreateState();
  }

  async function handleIncomingCodeLink(){
    let url;try{url=new URL(location.href);}catch(_){return;}
    const code=String(url.searchParams.get('code')||'').trim().toUpperCase();
    if(!/^AFRK-[0-9]{4}-[0-9]{4}$/.test(code))return;
    $('eca-code').value=code;
    try{url.searchParams.delete('code');history.replaceState(history.state,'',url.pathname+url.search+url.hash);}catch(_){}
    feedback('eca-join-feedback','Your invitation code is ready. Review it below and press “Accept challenge” to start the competition.','success');
    const panel=document.querySelector('.eca-join-panel');
    panel?.scrollIntoView({behavior:'smooth',block:'center'});
    $('eca-code').focus({preventScroll:true});
  }

  function toLocalDateTimeValue(date){
    const pad=n=>String(n).padStart(2,'0');
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  function initialiseScheduleInput(){
    const input=$('eca-scheduled-at');if(!input)return;
    const now=new Date();const minMs=Math.ceil((now.getTime()+15*60*1000)/60000)*60000;
    input.min=toLocalDateTimeValue(new Date(minMs));
    input.max=toLocalDateTimeValue(new Date(Math.floor((now.getTime()+30*24*60*60*1000)/60000)*60000));
    input.value=toLocalDateTimeValue(new Date(now.getTime()+60*60*1000));
    updateCreateState();
  }
  async function loadDirectory(search='',append=false){
    if(!state.password)return;
    const query=String(search||'').trim();
    if(!append){state.directory=[];state.directoryHasMore=false;state.directoryQuery=query;$('eca-directory-list').innerHTML='<p class="eca-muted">Loading registered EDU-AFRIKA students…</p>';}
    try{
      const rows=await rpc('edu_challenge_student_directory',{p_password:state.password,p_search:query||null,p_limit:100,p_offset:append?state.directory.length:0});
      const batch=Array.isArray(rows)?rows:[];state.directory=append?state.directory.concat(batch):batch;
      state.directoryHasMore=batch.length===100;renderDirectory();
    }catch(error){$('eca-directory-list').innerHTML=`<p class="eca-error-inline">${escapeHtml(displayError(error))}</p>`;}
  }
  function renderDirectory(){
    const host=$('eca-directory-list');if(!host)return;
    if(!state.directory.length){host.innerHTML='<p class="eca-muted">No matching EDU-AFRIKA students were found. Try another username or name.</p>';return;}
    host.innerHTML=state.directory.map(person=>{
      const isSelected=state.selectedOpponent?.user_id===person.user_id;
      return `<article class="eca-directory-card ${isSelected?'is-selected':''}"><div class="eca-directory-avatar">${escapeHtml((person.username||'S').slice(0,1).toUpperCase())}</div><div class="eca-directory-person"><b>@${escapeHtml(person.username)}</b><span>${escapeHtml(person.display_name||'EDU-AFRIKA Student')}</span></div><span class="eca-friend-badge ${person.is_friend?'is-friend':'is-not-friend'}">${person.is_friend?'FRNXUP FRIEND':'NOT A FRIEND'}</span>${person.is_friend?`<button class="eca-btn ${isSelected?'eca-dark':'eca-outline'}" type="button" data-select-student="${escapeHtml(person.user_id)}">${isSelected?'Selected':'Choose friend'}</button>`:'<span class="eca-friend-note">Connect on Frnxup first</span>'}</article>`;
    }).join('');
    host.querySelectorAll('[data-select-student]').forEach(button=>button.addEventListener('click',()=>{
      const person=state.directory.find(item=>item.user_id===button.dataset.selectStudent);
      if(!person?.is_friend)return;
      state.selectedOpponent=person;
      const chip=$('eca-selected-student');chip.hidden=false;
      chip.innerHTML=`<span>SELECTED OPPONENT</span><b>@${escapeHtml(person.username)}</b><small>${escapeHtml(person.display_name||'EDU-AFRIKA Student')}</small><button id="eca-clear-selected" type="button" aria-label="Remove selected student">×</button>`;
      $('eca-clear-selected').addEventListener('click',()=>{state.selectedOpponent=null;chip.hidden=true;renderDirectory();updateCreateState();});
      renderDirectory();updateCreateState();
    }));
    if(state.directoryHasMore){
      const more=document.createElement('button');more.type='button';more.className='eca-btn eca-outline eca-load-more';more.textContent='Load more students';
      more.addEventListener('click',()=>loadDirectory(state.directoryQuery,true));host.appendChild(more);
    }
  }
  async function loadInvitations(silent=false){
    if(!state.password)return;
    try{
      const result=await rpc('edu_challenge_my_invitations',{p_password:state.password});
      state.invitations=Array.isArray(result?.items)?result.items:[];
      renderInvitations();
      if(state.challenge?.status==='waiting')renderChallenge();
      maybeShowInvitationPopup();
    }catch(error){
      if(!silent)$('eca-invitations-list').innerHTML=`<p class="eca-error-inline">${escapeHtml(displayError(error))}</p>`;
    }
  }
  function formatSchedule(value){
    const date=new Date(value);return Number.isFinite(date.getTime())?date.toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'Time not available';
  }
  function renderInvitations(){
    const host=$('eca-invitations-list');if(!host)return;
    const items=state.invitations;
    if(!items.length){host.innerHTML='<p class="eca-muted">No quiz invitations yet. Choose a Frnxup friend above to start an instant competition or schedule a quiz.</p>';return;}
    host.innerHTML=items.map(item=>{
      const incoming=item.direction==='incoming';
      const statusLabel=item.status.replaceAll('_',' ').toUpperCase();
      const time=item.status==='reschedule_requested'?item.proposed_at:item.scheduled_at;
      const isInstant=item.invite_mode==='instant';
      let action='';
      if(incoming&&item.status==='pending')action=`<button class="eca-btn eca-primary" data-open-invite="${item.id}" data-mode="incoming" type="button">${isInstant?'Accept & start':'Review invitation'}</button>`;
      else if(!incoming&&item.status==='reschedule_requested')action=`<button class="eca-btn eca-primary" data-open-invite="${item.id}" data-mode="outgoing" type="button">Review new time</button>`;
      else if(item.status==='accepted')action='<span class="eca-invite-confirmed">TIME AGREED</span>';
      else if(item.status==='started')action='<span class="eca-invite-confirmed is-live">CHALLENGE STARTED</span>';
      return `<article class="eca-invitation-row"><div class="eca-invitation-icon">${isInstant?'⚡':incoming?'✉':'◷'}</div><div class="eca-invitation-copy"><b>${incoming?'From':'To'} @${escapeHtml(item.other_username||'student')}</b><span>${escapeHtml(item.exam_code)} · ${Number(item.question_count)} questions · ${Number(item.duration_minutes)} min</span><small>${isInstant?'Instant challenge · starts when accepted':item.status==='reschedule_requested'?'Proposed: '+escapeHtml(formatSchedule(time)):'Scheduled: '+escapeHtml(formatSchedule(time))}</small></div><span class="eca-invitation-status status-${escapeHtml(item.status)}">${escapeHtml(statusLabel)}</span>${action}</article>`;
    }).join('');
    host.querySelectorAll('[data-open-invite]').forEach(button=>button.addEventListener('click',()=>{
      const invite=state.invitations.find(item=>item.id===button.dataset.openInvite);
      if(invite)openInviteModal(invite,button.dataset.mode);
    }));
  }
  function maybeShowInvitationPopup(){
    const params=new URLSearchParams(location.search);
    if(params.has('code'))return;
    if(!$('eca-invite-modal').hidden)return;
    const requestedId=params.get('invite');
    const requested=requestedId?state.invitations.find(item=>item.id===requestedId&&item.status==='pending'):null;
    const incoming=requestedId?requested:state.invitations.find(item=>item.direction==='incoming'&&item.status==='pending');
    const proposed=state.invitations.find(item=>item.direction==='outgoing'&&item.status==='reschedule_requested');
    const invite=incoming||(requestedId?null:proposed);if(!invite)return;
    const key=`${invite.id}:${invite.status}:${invite.proposed_at||''}`;
    if(state.popupSeen?.has(key))return;
    state.popupSeen=state.popupSeen||new Set();state.popupSeen.add(key);
    if(requestedId){params.delete('invite');try{history.replaceState(history.state,'',location.pathname+(params.toString()?`?${params.toString()}`:'')+location.hash);}catch(_){}}
    openInviteModal(invite,invite.direction==='incoming'?'incoming':'outgoing');
  }
  function openInviteModal(invite,mode){
    state.modalInviteId=invite.id;state.modalMode=mode;
    state.popupSeen=state.popupSeen||new Set();state.popupSeen.add(`${invite.id}:${invite.status}:${invite.proposed_at||''}`);
    const incoming=mode==='incoming';
    const instant=incoming&&invite.invite_mode==='instant';
    $('eca-invite-modal-title').textContent=instant?'INSTANT EDU-AFRIKA CHALLENGE':incoming?'A STUDENT FROM EDU-AFRIKA INVITES YOU ON QUIZ CHALLENGE':'YOUR FRIEND PROPOSED A NEW QUIZ TIME';
    $('eca-invite-modal-body').textContent=instant?`@${invite.other_username} has challenged you to an instant EDU-AFRIKA competition. Accept to start the shared exam countdown immediately. The private code has also been sent to your Frnxup direct messages.`:incoming?`@${invite.other_username} invited you to compete in EDU-AFRIKA. Accept the invitation or suggest another day and time.`:`@${invite.other_username} suggested a different start time. Confirm the proposed time or keep the original arrangement.`;
    $('eca-invite-modal-meta').innerHTML=`<b>${escapeHtml(invite.exam_code)}</b><span>${Number(invite.question_count)} questions · ${Number(invite.duration_minutes)} minute countdown</span><span>${instant?'Starts immediately after acceptance':mode==='outgoing'?'Proposed: '+escapeHtml(formatSchedule(invite.proposed_at)):'Scheduled: '+escapeHtml(formatSchedule(invite.scheduled_at))}</span>`;
    $('eca-reschedule-wrap').hidden=true;
    if(instant){
      $('eca-invite-modal-actions').innerHTML='<button id="eca-modal-accept-instant" class="eca-btn eca-primary" type="button">Accept challenge & enter code</button><button id="eca-modal-decline-instant" class="eca-btn eca-danger" type="button">Decline challenge</button>';
      $('eca-modal-accept-instant').addEventListener('click',()=>acceptInstantInvitation(invite.id));
      $('eca-modal-decline-instant').addEventListener('click',()=>respondInvitation('decline'));
    }else if(incoming){
      $('eca-invite-modal-actions').innerHTML='<button id="eca-modal-accept" class="eca-btn eca-primary" type="button">Accept challenge</button><button id="eca-modal-open-reschedule" class="eca-btn eca-outline" type="button">Reschedule challenge to other time</button><button id="eca-modal-decline" class="eca-btn eca-danger" type="button">Decline</button>';
      $('eca-modal-accept').addEventListener('click',()=>respondInvitation('accept'));
      $('eca-modal-open-reschedule').addEventListener('click',showRescheduleForm);
      $('eca-modal-decline').addEventListener('click',()=>respondInvitation('decline'));
    }else{
      $('eca-invite-modal-actions').innerHTML='<button id="eca-modal-accept-new" class="eca-btn eca-primary" type="button">Accept proposed time</button><button id="eca-modal-decline-new" class="eca-btn eca-outline" type="button">Keep original time</button>';
      $('eca-modal-accept-new').addEventListener('click',()=>respondInvitation('accept_reschedule'));
      $('eca-modal-decline-new').addEventListener('click',()=>respondInvitation('decline_reschedule'));
    }
    $('eca-invite-modal').hidden=false;
    $('eca-modal-accept')?.focus();
  }
  function showRescheduleForm(){
    const invite=state.invitations.find(item=>item.id===state.modalInviteId);if(!invite)return;
    const now=new Date();const proposed=new Date(Math.max(now.getTime()+24*60*60*1000,new Date(invite.scheduled_at).getTime()+60*60*1000));
    const input=$('eca-reschedule-time');input.min=toLocalDateTimeValue(new Date(Math.ceil((now.getTime()+15*60*1000)/60000)*60000));input.max=toLocalDateTimeValue(new Date(Math.floor((now.getTime()+30*24*60*60*1000)/60000)*60000));input.value=toLocalDateTimeValue(proposed);
    $('eca-reschedule-wrap').hidden=false;
    $('eca-invite-modal-actions').innerHTML='<button id="eca-modal-send-reschedule" class="eca-btn eca-primary" type="button">Send new time proposal</button><button id="eca-modal-back" class="eca-btn eca-outline" type="button">Back</button>';
    $('eca-modal-send-reschedule').addEventListener('click',()=>respondInvitation('reschedule'));
    $('eca-modal-back').addEventListener('click',()=>openInviteModal(invite,'incoming'));
  }
  function maskChallengeCodeInput(input){
    const digits=String(input.value||'').toUpperCase().replace(/[^0-9]/g,'').slice(0,8);
    input.value=digits.length>4?`AFRK-${digits.slice(0,4)}-${digits.slice(4)}`:digits?`AFRK-${digits}`:'';
  }
  function acceptInstantInvitation(invitationId){
    if(!invitationId)return;
    const actions=$('eca-invite-modal-actions');
    const suggested=$('eca-code')?.value||'';
    actions.innerHTML=`<div class="eca-accept-code-panel"><label for="eca-modal-challenge-code">Enter the private challenge code</label><input id="eca-modal-challenge-code" class="eca-input eca-code-input" maxlength="14" autocapitalize="characters" autocomplete="off" placeholder="AFRK-XXXX-XXXX" value="${escapeHtml(suggested)}"><small>Find this code in the EDU-AFRIKA invitation notification or in your Frnxup direct message from the challenger.</small><button id="eca-modal-confirm-code" class="eca-btn eca-primary" type="button">Verify code & start exam</button><button id="eca-modal-back-accept" class="eca-btn eca-outline" type="button">Back</button><p id="eca-modal-code-feedback" class="eca-feedback" aria-live="polite"></p></div>`;
    const input=$('eca-modal-challenge-code');
    input.addEventListener('input',()=>maskChallengeCodeInput(input));
    input.focus();
    $('eca-modal-confirm-code').addEventListener('click',()=>completeInstantAcceptance(input.value,'eca-modal-confirm-code','eca-modal-code-feedback'));
    input.addEventListener('keydown',event=>{if(event.key==='Enter')completeInstantAcceptance(input.value,'eca-modal-confirm-code','eca-modal-code-feedback');});
    $('eca-modal-back-accept').addEventListener('click',()=>{
      const invite=state.invitations.find(item=>item.id===invitationId);
      if(invite)openInviteModal(invite,'incoming');
    });
  }
  function showCurrentInstantCodeForm(){
    const host=$('eca-current-instant-code-wrap');if(!host)return;
    const suggested=$('eca-code')?.value||'';
    host.innerHTML=`<div class="eca-accept-code-panel"><label for="eca-current-challenge-code">Enter the private challenge code from your invitation or direct message</label><input id="eca-current-challenge-code" class="eca-input eca-code-input" maxlength="14" autocapitalize="characters" autocomplete="off" placeholder="AFRK-XXXX-XXXX" value="${escapeHtml(suggested)}"><button id="eca-current-confirm-code" class="eca-btn eca-primary" type="button">Verify code & start exam</button><p id="eca-current-code-feedback" class="eca-feedback" aria-live="polite"></p></div>`;
    const input=$('eca-current-challenge-code');input.addEventListener('input',()=>maskChallengeCodeInput(input));input.focus();
    $('eca-current-confirm-code').addEventListener('click',()=>completeInstantAcceptance(input.value,'eca-current-confirm-code','eca-current-code-feedback'));
    input.addEventListener('keydown',event=>{if(event.key==='Enter')completeInstantAcceptance(input.value,'eca-current-confirm-code','eca-current-code-feedback');});
  }
  async function completeInstantAcceptance(rawCode,buttonId,feedbackId){
    const code=String(rawCode||'').trim().toUpperCase();
    if(!/^AFRK-[0-9]{4}-[0-9]{4}$/.test(code)){feedback(feedbackId,'Enter the full challenge code in this format: AFRK-XXXX-XXXX.','error');return;}
    setBusy(buttonId,true,'Verifying code…');feedback(feedbackId,'');
    try{
      const result=await rpc('edu_challenge_accept_code',{p_password:state.password,p_challenge_code:code});
      if(result?.ok===false)throw new Error(result.message||'This challenge code could not be accepted.');
      state.challengeCode='';
      closeInviteModal();
      showGlobal(result?.message||'Challenge accepted. Your shared exam countdown has started.','success');
      await Promise.all([loadInvitations(false),loadCurrent(false)]);
    }catch(error){feedback(feedbackId,displayError(error),'error');}
    finally{setBusy(buttonId,false);}
  }
  async function respondInvitation(action){
    const id=state.modalInviteId;if(!id)return;
    const args={p_password:state.password,p_invitation_id:id,p_action:action,p_proposed_at:null};
    if(action==='reschedule'){
      const value=$('eca-reschedule-time').value;const proposed=value?new Date(value):null;
      if(!proposed||!Number.isFinite(proposed.getTime())||proposed.getTime()<Date.now()+15*60*1000||proposed.getTime()>Date.now()+30*24*60*60*1000){showGlobal('Choose another date and time at least 15 minutes from now and within 30 days.');return;}
      args.p_proposed_at=proposed.toISOString();
    }
    const buttons=[...$('eca-invite-modal-actions').querySelectorAll('button')];buttons.forEach(button=>button.disabled=true);
    try{
      const result=await rpc('edu_challenge_respond_invitation',args);
      closeInviteModal();showGlobal(result?.message||'Invitation updated.','success');
      await loadInvitations(false);await loadCurrent(false);
    }catch(error){showGlobal(displayError(error));buttons.forEach(button=>button.disabled=false);}
  }
  function closeInviteModal(){
    $('eca-invite-modal').hidden=true;state.modalInviteId=null;state.modalMode='';
  }

  async function loadExams(){
    const {data,error}=await FX.client.from('edu_exam_types')
      .select('code,name,category,requires_course_selection,course_selection_label,is_active')
      .eq('is_active',true).order('sort_order').order('name');
    if(error)throw error;
    state.examTypes=data||[];
    $('eca-exam').innerHTML='<option value="">Choose an examination</option>'+state.examTypes.map(x=>`<option value="${escapeHtml(x.code)}">${escapeHtml(x.name)} · ${escapeHtml(x.category||'Examination')}</option>`).join('');
    $('eca-subjects').innerHTML='<p class="eca-muted">Choose an examination first.</p>';
    $('eca-exam').addEventListener('change',()=>loadSubjects($('eca-exam').value));
    $('eca-programme').addEventListener('change',()=>loadProgrammeSubjects());
    $('eca-count').addEventListener('change',updateCreateState);
    $('eca-code').addEventListener('input',()=>{
      const raw=$('eca-code').value.replace(/\D/g,'').slice(0,8);
      $('eca-code').value=raw.length>4?`AFRK-${raw.slice(0,4)}-${raw.slice(4)}`:raw?`AFRK-${raw}`:'';
    });
    updateCreateState();
  }

  async function loadSubjects(examCode){
    state.activeExam=state.examTypes.find(x=>x.code===examCode)||null;
    state.subjects=[];state.programmes=[];
    $('eca-subject-count').textContent='0 selected';
    $('eca-create').disabled=true;
    if(!state.activeExam){$('eca-subjects').innerHTML='<p class="eca-muted">Choose an examination first.</p>';$('eca-programme-wrap').hidden=true;return;}
    $('eca-subjects').innerHTML='<p class="eca-muted">Loading approved subjects…</p>';
    try{
      const [subjects,programmes]=await Promise.all([
        rpc('edu_available_subjects',{p_exam_code:examCode,p_programme_id:null}),
        rpc('edu_get_exam_programmes',{p_exam_code:examCode})
      ]);
      state.subjects=Array.isArray(subjects)?subjects:[];
      state.programmes=Array.isArray(programmes)?programmes:[];
      const needsProgramme=!!state.activeExam.requires_course_selection||state.programmes.length>0;
      $('eca-programme-wrap').hidden=!needsProgramme;
      $('eca-programme').innerHTML='<option value="">Choose an approved combination</option>'+state.programmes.map(p=>{
        const label=`${p.name||p.programme_name||p.code}${p.institution_name?` · ${p.institution_name}`:''}${p.syllabus_year?` · ${p.syllabus_year}`:''}`;
        return `<option value="${escapeHtml(p.id)}">${escapeHtml(label)}</option>`;
      }).join('');
      $('eca-programme-hint').textContent=state.programmes.length?'The approved programme controls which subjects are valid for both competitors.':'No approved course combinations are published yet. An administrator must verify and publish one before this exam can be challenged.';
      if(needsProgramme){$('eca-subjects').innerHTML='<p class="eca-muted">Choose your approved course or subject combination first.</p>';}
      else renderSubjectChoices(state.subjects,[]);
    }catch(error){$('eca-subjects').innerHTML=`<p class="eca-error-inline">${escapeHtml(displayError(error))}</p>`;}
    updateCreateState();
  }

  async function loadProgrammeSubjects(){
    const programme=selectedProgramme();
    if(!programme){$('eca-subjects').innerHTML='<p class="eca-muted">Choose your approved course or subject combination first.</p>';updateCreateState();return;}
    $('eca-subjects').innerHTML='<p class="eca-muted">Loading subjects for this combination…</p>';
    try{
      const rows=await rpc('edu_available_subjects',{p_exam_code:state.activeExam.code,p_programme_id:programme.id});
      state.subjects=Array.isArray(rows)?rows:[];
      const required=programme.required_subject_codes||[];
      renderSubjectChoices(state.subjects,required,programme.allowed_subject_codes||[]);
      const rules=programme.selection_rules||{};
      const totalMin=Number(rules.total_min??programme.min_subject_count??1);
      const totalMax=Number(rules.total_max??programme.max_subject_count??12);
      const groupNotes=(Array.isArray(rules.groups)?rules.groups:[]).map(group=>{
        const codes=Array.isArray(group.subject_codes)?group.subject_codes:[];
        const min=Number(group.min_select??0),max=Number(group.max_select??codes.length);
        return `${group.label||'Subject group'}: ${min===max?`choose ${min}`:`choose ${min}–${max}`} from ${codes.join(', ')}`;
      });
      $('eca-programme-hint').textContent=`${programme.instructions||'Select only subjects approved for this combination.'} Choose ${totalMin}–${totalMax} subjects in total.${groupNotes.length?' '+groupNotes.join(' · '):''}`;
      const missing=required.filter(code=>!state.subjects.some(x=>x.code===code&&Number(x.question_count||0)>0));
      if(missing.length)$('eca-programme-hint').textContent=`Required subjects without available questions: ${missing.join(', ')}. Please contact the EDU-AFRIKA administrators. `+$('eca-programme-hint').textContent;
    }catch(error){$('eca-subjects').innerHTML=`<p class="eca-error-inline">${escapeHtml(displayError(error))}</p>`;}
    updateCreateState();
  }

  function renderSubjectChoices(rows,required=[],allowed=[]){
    const filtered=allowed.length?rows.filter(x=>allowed.includes(x.code)):rows;
    if(!filtered.length){$('eca-subjects').innerHTML='<p class="eca-muted">No approved published questions are available for this examination and course combination yet.</p>';return;}
    $('eca-subjects').innerHTML=filtered.map(row=>{
      const isRequired=required.includes(row.code);
      const count=Number(row.question_count||0);
      return `<label class="eca-subject-option ${isRequired?'is-required':''}"><input type="checkbox" value="${escapeHtml(row.code)}" ${isRequired?'checked disabled':''} ${count<=0?'disabled':''}><span><b>${escapeHtml(row.name||row.code)}</b><small>${count.toLocaleString()} approved questions${isRequired?' · REQUIRED':''}</small></span></label>`;
    }).join('');
    $('eca-subjects').querySelectorAll('input').forEach(input=>input.addEventListener('change',updateCreateState));
    updateCreateState();
  }

  function updateCreateState(){
    const picked=selectedSubjects();
    $('eca-subject-count').textContent=`${picked.length} selected`;
    const programmeRequired=!!state.activeExam&&(!!state.activeExam.requires_course_selection||state.programmes.length>0);
    const programOk=!programmeRequired||!!selectedProgramme();
    const when=$('eca-scheduled-at')?.value?new Date($('eca-scheduled-at').value):null;
    const scheduleOk=state.competitionMode==='instant'||(!!when&&Number.isFinite(when.getTime())&&when.getTime()>=Date.now()+15*60*1000&&when.getTime()<=Date.now()+30*24*60*60*1000);
    $('eca-create').disabled=state.busy||!state.activeExam||picked.length<1||picked.length>12||!programOk||!state.selectedOpponent?.is_friend||!scheduleOk;
  }

  async function createChallenge(){
    const exam=state.activeExam; const subjects=selectedSubjects(); const programme=selectedProgramme();
    const selected=state.selectedOpponent;
    const scheduledInput=$('eca-scheduled-at')?.value||'';
    const scheduledDate=scheduledInput?new Date(scheduledInput):null;
    const instant=state.competitionMode==='instant';
    if(!selected?.is_friend){feedback('eca-create-feedback','Choose an accepted Frnxup friend from the student directory first.','error');return;}
    if(!instant&&(!scheduledDate||!Number.isFinite(scheduledDate.getTime())||scheduledDate.getTime()<Date.now()+15*60*1000||scheduledDate.getTime()>Date.now()+30*24*60*60*1000)){feedback('eca-create-feedback','Choose a date and time at least 15 minutes from now and within the next 30 days.','error');return;}
    if(!exam||!subjects.length){feedback('eca-create-feedback','Choose an examination and at least one subject.','error');return;}
    if((exam.requires_course_selection||state.programmes.length>0)&&!programme){feedback('eca-create-feedback','Choose an approved course or subject combination.','error');return;}
    state.busy=true;updateCreateState();setBusy('eca-create',true,instant?'Preparing instant challenge…':'Preparing invitation…');feedback('eca-create-feedback','');
    let prepared=null;
    try{
      prepared=await rpc('edu_challenge_create',{
        p_password:state.password,p_exam_code:exam.code,p_subject_codes:subjects,
        p_question_count:Number($('eca-count').value),p_duration_minutes:Number($('eca-duration').value),
        p_programme_id:programme?.id||null
      });
      let sent;
      if(instant){
        sent=await rpc('edu_challenge_send_instant_invite',{
          p_password:state.password,p_challenge_id:prepared.challenge_id,
          p_opponent_id:selected.user_id,p_challenge_code:prepared.challenge_code
        });
        state.challengeCode=prepared.challenge_code||'';
        try{sessionStorage.setItem(`edu_challenge_code_${prepared.challenge_id}`,state.challengeCode);}catch(_){}
        feedback('eca-create-feedback',`Instant challenge sent to @${selected.username}. The AFRK code was included in the invitation notification and sent to their Frnxup direct messages. The exam starts when they accept.`, 'success');
      }else{
        sent=await rpc('edu_challenge_send_invite',{
          p_password:state.password,p_challenge_id:prepared.challenge_id,
          p_opponent_id:selected.user_id,p_scheduled_at:scheduledDate.toISOString()
        });
        state.challengeCode='';
        feedback('eca-create-feedback',`Scheduled invitation sent to @${selected.username}.`, 'success');
      }
      await loadInvitations(false);
      await loadCurrent(false);
      $('eca-selected-student').hidden=true;state.selectedOpponent=null;renderDirectory();updateCreateState();
    }catch(error){
      if(prepared?.challenge_id){try{await rpc('edu_challenge_cancel',{p_password:state.password,p_challenge_id:prepared.challenge_id});}catch(_){} }
      feedback('eca-create-feedback',displayError(error),'error');
    }finally{state.busy=false;setBusy('eca-create',false);updateCreateState();}
  }

  async function cancelInvitation(){
    if(!state.challenge||!state.challenge.is_creator||!confirm('Cancel this quiz challenge invitation? Your friend will be notified.'))return;
    setBusy('eca-cancel-invite',true,'Cancelling…');
    try{
      const invite=state.invitations.find(item=>item.challenge_id===state.challenge.id&&item.direction==='outgoing');
      if(invite)await rpc('edu_challenge_cancel_invitation',{p_password:state.password,p_invitation_id:invite.id});
      else await rpc('edu_challenge_cancel',{p_password:state.password,p_challenge_id:state.challenge.id});
      state.challengeCode='';try{sessionStorage.removeItem(`edu_challenge_code_${state.challenge.id}`);}catch(_){}
      await loadInvitations(false);await loadCurrent(false);
    }catch(error){showGlobal(displayError(error));}
    finally{setBusy('eca-cancel-invite',false);}
  }

  async function joinChallenge(){
    const code=$('eca-code').value.trim().toUpperCase();
    if(!/^AFRK-[0-9]{4}-[0-9]{4}$/.test(code)){feedback('eca-join-feedback','Enter the full code in this format: AFRK-XXXX-XXXX.','error');return;}
    setBusy('eca-join',true,'Checking challenge…');feedback('eca-join-feedback','');
    try{
      const joined=await rpc('edu_challenge_accept_code',{p_password:state.password,p_challenge_code:code});
      if(joined?.ok===false)throw new Error(joined.message||'This challenge could not be accepted.');
      $('eca-code').value='';feedback('eca-join-feedback',joined?.message||'Challenge accepted. Your shared exam countdown has started.','success');
      state.challengeCode='';await Promise.all([loadInvitations(false),loadCurrent(false)]);
    }catch(error){feedback('eca-join-feedback',displayError(error),'error');}
    finally{setBusy('eca-join',false);}
  }

  async function loadCurrent(silent){
    try{
      const result=await rpc('edu_challenge_current',{p_password:state.password});
      if(result?.server_now){const serverTime=Date.parse(result.server_now);if(Number.isFinite(serverTime))state.serverOffsetMs=serverTime-Date.now();}
      if(!result?.active){state.challenge=null;$('eca-current').hidden=true;return;}
      const next=result.challenge;
      if(!next)return;
      if(!state.challenge||state.challenge.id!==next.id){
        state.challengeCode=state.challengeCode||getStoredCode(next.id);
        state.challenge=next;state.currentIndex=0;renderChallenge();
      }else{
        const before=`${state.challenge.status}|${state.challenge.is_me_submitted}|${state.challenge.creator_submitted}|${state.challenge.opponent_submitted}|${state.challenge.opponent_id}|${state.challenge.winner_id}`;
        const after=`${next.status}|${next.is_me_submitted}|${next.creator_submitted}|${next.opponent_submitted}|${next.opponent_id}|${next.winner_id}`;
        state.challenge=next;
        if(before!==after){renderChallenge();if(['completed','forfeited'].includes(next.status)){void loadLeaderboard();void loadStats();}}
        else if(next.status==='active')updateCountdown();
        else if(!silent)renderChallenge();
      }
      updateStatsFromChallenge(next);
    }catch(error){if(!silent)showGlobal(displayError(error));}
  }
  function getStoredCode(id){try{return sessionStorage.getItem(`edu_challenge_code_${id}`)||'';}catch(_){return '';}}

  function renderChallenge(){
    const c=state.challenge; const host=$('eca-current-host');
    if(!c){$('eca-current').hidden=true;return;}
    $('eca-current').hidden=false;
    if(c.status==='waiting'){
      stopCompetitionMusic(false);
      const invite=state.invitations.find(item=>item.challenge_id===c.id);
      if(invite?.invite_mode==='instant'){
        const code=state.challengeCode||getStoredCode(c.id);
        const incoming=invite.direction==='incoming';
        host.innerHTML=incoming?`<div class="eca-room-head"><div><span class="eca-eyebrow">INSTANT COMPETITION INVITATION</span><h2>Challenge from @${escapeHtml(invite.other_username||'your friend')}</h2><p>Enter the private AFRK code from your invitation or Frnxup direct message to accept and start the shared countdown.</p></div><span class="eca-status waiting">WAITING</span></div><div class="eca-room-summary"><span>${escapeHtml(c.exam_code)}</span><span>${Number(c.question_count)} questions</span><span>${Number(c.duration_minutes)} minute countdown</span></div><div class="eca-room-actions"><button id="eca-accept-current-instant" class="eca-btn eca-primary" type="button">Accept challenge & enter code</button></div><div id="eca-current-instant-code-wrap"></div>`:`<div class="eca-room-head"><div><span class="eca-eyebrow">INSTANT CHALLENGE SENT</span><h2>Waiting for @${escapeHtml(invite.other_username||'your friend')}</h2><p>Your friend has received an in-app invitation and a direct message containing the code. The exam starts as soon as they accept.</p></div><span class="eca-status waiting">WAITING</span></div><div class="eca-invite-code"><small>PRIVATE CHALLENGE CODE</small><strong>${code?escapeHtml(code):'AFRK-••••-••••'}</strong><div>${code?'<button id="eca-copy-code" class="eca-btn eca-outline" type="button">Copy code</button><button id="eca-share-code" class="eca-btn eca-primary" type="button">Share code</button>':'<span class="eca-muted">The code is sent directly to your friend. It is shown to you only in the creation session.</span>'}</div></div><div class="eca-room-summary"><span>${escapeHtml(c.exam_code)}</span><span>${Number(c.question_count)} questions</span><span>${Number(c.duration_minutes)} minute countdown</span></div><div class="eca-room-actions"><button id="eca-cancel-invite" class="eca-btn eca-danger" type="button">Cancel invitation</button></div>`;
        $('eca-accept-current-instant')?.addEventListener('click',showCurrentInstantCodeForm);
        $('eca-copy-code')?.addEventListener('click',copyCode);$('eca-share-code')?.addEventListener('click',shareCode);$('eca-cancel-invite')?.addEventListener('click',cancelInvitation);
        stopTimer();return;
      }
      if(!invite){
        const code=state.challengeCode;
        host.innerHTML=`<div class="eca-room-head"><div><span class="eca-eyebrow">CODE-BASED INVITATION</span><h2>Waiting for your challenger</h2><p>Your Frnxup friend can still use the AFRK code for this older invitation.</p></div><span class="eca-status waiting">WAITING</span></div><div class="eca-invite-code"><small>YOUR PRIVATE CHALLENGE CODE</small><strong>${code?escapeHtml(code):'AFRK-••••-••••'}</strong><div>${code?'<button id="eca-copy-code" class="eca-btn eca-outline" type="button">Copy code</button><button id="eca-share-code" class="eca-btn eca-primary" type="button">Share invitation</button>':'<span class="eca-muted">The code is shown only once. If unavailable, cancel this invitation and create a new one.</span>'}</div></div><div class="eca-room-summary"><span>${escapeHtml(c.exam_code)}</span><span>${Number(c.question_count)} questions</span><span>${Number(c.duration_minutes)} minute countdown</span></div><div class="eca-room-actions">${c.is_creator?'<button id="eca-cancel-invite" class="eca-btn eca-danger" type="button">Cancel invitation</button>':''}</div>`;
        $('eca-copy-code')?.addEventListener('click',copyCode);$('eca-share-code')?.addEventListener('click',shareCode);$('eca-cancel-invite')?.addEventListener('click',cancelInvitation);stopTimer();return;
      }
      const scheduled=invite?.scheduled_at?new Date(invite.scheduled_at).toLocaleString():'';
      const statusText=invite?.status==='accepted'?'The challenge is confirmed. It starts automatically at the agreed time.':invite?.status==='reschedule_requested'?(invite.direction==='outgoing'?'Your friend suggested a different time. Review it in Quiz invitations & schedules.':'Your proposed new time is awaiting confirmation.'):(invite?.direction==='incoming'?'You received this invitation. Accept it or suggest another time in the notification below.':'Invitation sent. Waiting for your friend to accept or suggest another time.');
      const target=invite?.other_username?`@${invite.other_username}`:'your invited friend';
      host.innerHTML=`<div class="eca-room-head"><div><span class="eca-eyebrow">SCHEDULED QUIZ CHALLENGE</span><h2>Challenge with ${escapeHtml(target)}</h2><p>${escapeHtml(statusText)}</p></div><span class="eca-status waiting">${escapeHtml((invite?.status||'waiting').replaceAll('_',' ').toUpperCase())}</span></div>
        <div class="eca-invite-code"><small>AGREED QUIZ START TIME</small><strong class="eca-scheduled-display">${scheduled?escapeHtml(scheduled):'Waiting for invitation details'}</strong><div><span class="eca-muted">Both students will see the same server-controlled countdown when the scheduled start time arrives.</span></div></div>
        <div class="eca-room-summary"><span>${escapeHtml(c.exam_code)}</span><span>${Number(c.question_count)} questions</span><span>${Number(c.duration_minutes)} minute countdown</span>${invite?`<span>${escapeHtml(invite.status.replaceAll('_',' '))}</span>`:''}</div>
        <div class="eca-room-actions">${c.is_creator?'<button id="eca-cancel-invite" class="eca-btn eca-danger" type="button">Cancel invitation</button>':''}</div>`;
      $('eca-cancel-invite')?.addEventListener('click',cancelInvitation);
      stopTimer();
    }else if(c.status==='active'){
      renderMatch();
      startCountdown();
    }else if(c.status==='completed'||c.status==='forfeited'){
      renderResult();stopTimer();stopCompetitionMusic(false);
      state.challengeCode='';try{sessionStorage.removeItem(`edu_challenge_code_${c.id}`);}catch(_){}
    }else if(c.status==='expired'||c.status==='cancelled'){
      host.innerHTML=`<div class="eca-result-banner neutral"><span>⌛</span><div><h2>Challenge ${c.status}</h2><p>This invitation is no longer active. Create a new challenge or enter another student's code.</p></div></div>`;
      stopTimer();stopCompetitionMusic(false);
    }
  }

  async function copyCode(){
    if(!state.challengeCode)return;
    try{await navigator.clipboard.writeText(state.challengeCode);feedback('eca-create-feedback','Challenge code copied.','success');}
    catch(_){window.prompt('Copy your challenge code:',state.challengeCode);}
  }
  async function shareCode(){
    if(!state.challengeCode)return;
    const text=`Join my EDU-AFRIKA exam challenge on Frnxup. Open the invitation and accept with this private code: ${state.challengeCode}`;
    const inviteUrl=new URL('/Edu-Afrika/challenges.html',location.origin);inviteUrl.searchParams.set('code',state.challengeCode);
    if(navigator.share){try{await navigator.share({title:'EDU-AFRIKA Challenge',text,url:inviteUrl.href});}catch(error){if(error?.name!=='AbortError')await copyCode();}}
    else await copyCode();
  }

  function eduAvatarMarkup(key){
    const gradientId=`eca-avatar-gradient-${key}`;
    return `<svg viewBox="0 0 100 100" class="eca-avatar-illustration" aria-hidden="true" focusable="false"><defs><linearGradient id="${gradientId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6E4A91"/><stop offset="1" stop-color="#2E1A43"/></linearGradient></defs><circle cx="50" cy="50" r="49" fill="url(#${gradientId})"/><circle cx="50" cy="39" r="16" fill="#F5EAFB"/><path d="M18 88c3-19 15-29 32-29s29 10 32 29" fill="#F5EAFB"/><path d="M20 28 50 13l30 15-30 15z" fill="#E8C46B"/><path d="M36 36v9c8 7 20 7 28 0v-9L50 43z" fill="#D5A94D"/><path d="M79 29v19" stroke="#E8C46B" stroke-width="3" stroke-linecap="round"/><circle cx="79" cy="50" r="3" fill="#E8C46B"/></svg>`;
  }
  function setPlayerAvatar(slot,url,name){
    const host=document.querySelector(`[data-player-avatar="${slot}"]`);if(!host)return;
    host.replaceChildren();
    if(url){
      const img=document.createElement('img');img.src=url;img.alt=`${name} profile picture`;img.loading='eager';img.decoding='async';
      img.addEventListener('error',()=>{host.innerHTML=eduAvatarMarkup(slot);},{once:true});
      host.appendChild(img);
    }else host.innerHTML=eduAvatarMarkup(slot);
    host.setAttribute('aria-label',`${name} profile picture`);
  }
  async function hydrateMatchAvatars(challenge){
    const challengeId=challenge?.id;if(!challengeId)return;
    if(state.matchProfiles?.challengeId===challengeId){
      const cached=state.matchProfiles;
      setPlayerAvatar('me',cached.meUrl,cached.meName);setPlayerAvatar('opponent',cached.opponentUrl,cached.opponentName);
      const meName=document.querySelector('[data-player-name="me"]');if(meName)meName.textContent=cached.meName;
      const opponentName=document.querySelector('[data-player-name="opponent"]');if(opponentName)opponentName.textContent=cached.opponentName;
      return;
    }
    const myId=state.user?.id;const opponentId=challenge.creator_id===myId?challenge.opponent_id:challenge.creator_id;
    const ids=[myId,opponentId].filter(Boolean);
    let profiles=[];
    try{
      const {data,error}=await FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id',ids);
      if(error)throw error;profiles=data||[];
    }catch(error){console.warn('Could not load competitor profile photos:',displayError(error));}
    if(state.challenge?.id!==challengeId)return;
    const byId=new Map(profiles.map(profile=>[profile.id,profile]));
    const mine=byId.get(myId)||state.profile||{};const opponent=byId.get(opponentId)||{};
    const meName=mine.display_name||mine.username||state.displayName||'You';
    const opponentName=opponent.display_name||opponent.username||challenge.opponent_name||'Opponent';
    let meUrl='',opponentUrl='';
    try{if(mine.avatar_path)meUrl=await FX.mediaUrl(mine.avatar_path);}catch(_){}
    try{if(opponent.avatar_path)opponentUrl=await FX.mediaUrl(opponent.avatar_path);}catch(_){}
    if(state.challenge?.id!==challengeId)return;
    state.matchProfiles={challengeId,meUrl,opponentUrl,meName,opponentName};
    setPlayerAvatar('me',meUrl,meName);setPlayerAvatar('opponent',opponentUrl,opponentName);
    const meNameNode=document.querySelector('[data-player-name="me"]');if(meNameNode)meNameNode.textContent=meName;
    const opponentNameNode=document.querySelector('[data-player-name="opponent"]');if(opponentNameNode)opponentNameNode.textContent=opponentName;
  }
  function playCompetitionTone(frequency,duration,type,volume){
    const ctx=state.musicContext,master=state.musicMaster;if(!ctx||!master)return;
    const now=ctx.currentTime;const oscillator=ctx.createOscillator();const gain=ctx.createGain();
    oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,now);
    gain.gain.setValueAtTime(0.0001,now);gain.gain.linearRampToValueAtTime(volume,now+0.045);gain.gain.exponentialRampToValueAtTime(0.0001,now+duration);
    oscillator.connect(gain);gain.connect(master);oscillator.start(now);oscillator.stop(now+duration+0.02);
  }
  function playCompetitionMusicStep(){
    const notes=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,587.33,659.25,783.99,698.46,659.25,587.33,493.88];
    const bass=[130.81,130.81,164.81,164.81,146.83,146.83,196.00,196.00];
    const step=state.musicStep++%notes.length;
    playCompetitionTone(notes[step],0.48,'triangle',0.042);
    if(step%2===0)playCompetitionTone(bass[Math.floor(step/2)%bass.length],0.62,'sine',0.018);
  }
  async function setCompetitionMusic(enabled,persist=true){
    const toggle=$('eca-music-toggle');const caption=$('eca-music-caption');
    if(!enabled){
      state.musicEnabled=false;state.musicBlocked=false;
      if(state.musicTimer)clearInterval(state.musicTimer);state.musicTimer=null;
      if(state.musicMaster&&state.musicContext){try{state.musicMaster.gain.setTargetAtTime(0.0001,state.musicContext.currentTime,0.08);}catch(_){}}
      if(persist){try{localStorage.setItem('frnxup_edu_competition_music','off');}catch(_){}}
      if(toggle)toggle.checked=false;if(caption)caption.textContent='Music off';return;
    }
    try{
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)throw new Error('Audio playback is not supported by this browser.');
      if(!state.musicContext){state.musicContext=new AudioContextClass();state.musicMaster=state.musicContext.createGain();state.musicMaster.gain.value=0.0001;state.musicMaster.connect(state.musicContext.destination);}
      await state.musicContext.resume();
      state.musicMaster.gain.cancelScheduledValues(state.musicContext.currentTime);
      state.musicMaster.gain.setTargetAtTime(0.34,state.musicContext.currentTime,0.12);
      state.musicEnabled=true;state.musicBlocked=false;
      if(!state.musicTimer){state.musicStep=0;playCompetitionMusicStep();state.musicTimer=setInterval(playCompetitionMusicStep,620);}
      if(persist){try{localStorage.setItem('frnxup_edu_competition_music','on');}catch(_){}}
      if(toggle)toggle.checked=true;if(caption)caption.textContent='Music on';
    }catch(error){
      state.musicEnabled=false;state.musicBlocked=true;
      if(toggle)toggle.checked=false;if(caption)caption.textContent='Tap to enable music';
      if(!persist)console.info('Competition music needs a tap to start:',displayError(error));
      else if(caption)caption.textContent='Music unavailable — tap to retry';
    }
  }
  function stopCompetitionMusic(closeContext=false){
    if(state.musicTimer)clearInterval(state.musicTimer);state.musicTimer=null;
    if(state.musicMaster&&state.musicContext){try{state.musicMaster.gain.setTargetAtTime(0.0001,state.musicContext.currentTime,0.08);}catch(_){}}
    if(closeContext&&state.musicContext){try{void state.musicContext.close();}catch(_){}state.musicContext=null;state.musicMaster=null;}
  }

  function renderMatch(){
    const c=state.challenge;const qs=Array.isArray(c.questions)?c.questions:[];
    const host=$('eca-current-host');
    if(!qs.length){host.innerHTML='<p class="eca-muted">Loading the challenge questions…</p>';return;}
    state.currentIndex=Math.min(state.currentIndex,qs.length-1);
    const submitted=!!c.is_me_submitted;
    const myLabel=state.displayName||'You';
    host.innerHTML=`<div class="eca-room-head"><div><span class="eca-eyebrow">LIVE HEAD-TO-HEAD</span><h2>${escapeHtml(c.exam_code)} challenge</h2><p>Compete fairly, answer carefully and watch the shared countdown.</p></div><div class="eca-live-side"><label class="eca-music-control" for="eca-music-toggle"><input id="eca-music-toggle" type="checkbox" ${state.musicEnabled?'checked':''}><span class="eca-music-switch" aria-hidden="true"></span><span id="eca-music-caption">${state.musicEnabled?'Music on':'Music off'}</span></label><div class="eca-live-count"><small>TIME LEFT</small><strong id="eca-live-timer">--:--</strong></div></div></div>
      <div class="eca-player-pair" aria-label="Students competing"><div class="eca-player-card"><div class="eca-player-avatar" data-player-avatar="me">${eduAvatarMarkup('me')}</div><div class="eca-player-details"><span>YOU · ${c.is_creator?'CHALLENGER':'INVITED STUDENT'}</span><b data-player-name="me">${escapeHtml(myLabel)}</b></div></div><div class="eca-player-vs">VS</div><div class="eca-player-card eca-player-opponent"><div class="eca-player-avatar" data-player-avatar="opponent">${eduAvatarMarkup('opponent')}</div><div class="eca-player-details"><span>OPPONENT</span><b data-player-name="opponent">${escapeHtml(c.opponent_name||'Opponent')}</b></div></div></div>
      <div class="eca-match-strip"><span>${Number(c.question_count)} questions</span><span>${Number(c.duration_minutes)} minutes</span><span>${submitted?'Your answers submitted':'Your answers auto-save'}</span><span>${c.creator_submitted||c.opponent_submitted?'One player has submitted':''}</span></div>
      <div class="eca-match-grid"><aside class="eca-question-nav"><b>Questions</b><div id="eca-question-nav">${qs.map((q,i)=>`<button type="button" data-index="${i}" class="${i===state.currentIndex?'is-current':''} ${String(q.answer||'').trim()?'is-answered':''}">${i+1}</button>`).join('')}</div><small>Purple = answered</small></aside>
        <div class="eca-question-stage"><div class="eca-question-meta"><span id="eca-question-position"></span><span id="eca-question-mark"></span></div><div id="eca-question-card" class="eca-question-card"></div><div class="eca-question-controls"><button id="eca-prev" class="eca-btn eca-outline" type="button">← Previous</button><button id="eca-next" class="eca-btn eca-primary" type="button">Next →</button></div>
        <div class="eca-submit-row"><span id="eca-answer-count"></span><button id="eca-submit" class="eca-btn eca-submit" type="button" ${submitted?'disabled':''}>${submitted?'Answers submitted ✓':'Submit my answers'}</button></div><p id="eca-save-note" class="eca-feedback" aria-live="polite"></p></div></div>
      ${submitted?'<div class="eca-wait-note">Your answers are locked. You will see the final score when your opponent submits or the countdown ends.</div>':'<div class="eca-warning-note">You can give up at any time. Giving up immediately awards the win to your opponent, even if your score is higher.</div>'}
      <div class="eca-forfeit-row"><span>Leaving or closing this page does not automatically count as giving up. Use the button below to forfeit.</span><button id="eca-forfeit" class="eca-btn eca-danger" type="button">Give up / Forfeit</button></div>`;
    $('eca-music-toggle').addEventListener('change',event=>{void setCompetitionMusic(event.target.checked,true);});
    if(state.musicEnabled&&!state.musicBlocked)void setCompetitionMusic(true,false);
    void hydrateMatchAvatars(c);
    host.querySelectorAll('#eca-question-nav button').forEach(btn=>btn.addEventListener('click',()=>{flushPending();state.currentIndex=Number(btn.dataset.index);renderQuestion();}));
    $('eca-prev').addEventListener('click',()=>{flushPending();state.currentIndex=Math.max(0,state.currentIndex-1);renderQuestion();});
    $('eca-next').addEventListener('click',()=>{flushPending();state.currentIndex=Math.min(qs.length-1,state.currentIndex+1);renderQuestion();});
    $('eca-submit').addEventListener('click',submitAnswers);
    $('eca-forfeit').addEventListener('click',forfeitChallenge);
    renderQuestion();updateCountdown();
  }

  function renderQuestion(){
    const c=state.challenge;const qs=Array.isArray(c?.questions)?c.questions:[];const q=qs[state.currentIndex];if(!q)return;
    $('eca-question-position').textContent=`Question ${state.currentIndex+1} of ${qs.length}`;
    $('eca-question-mark').textContent=`${Number(q.marks)||1} ${Number(q.marks)===1?'mark':'marks'}`;
    let answers='';
    if(q.question_type==='mcq'){
      const opts=Array.isArray(q.options)?q.options:[];
      answers=opts.map((option,index)=>{
        const key=typeof option==='string'?String.fromCharCode(65+index):(option.key||option.id||String.fromCharCode(65+index));
        const text=typeof option==='string'?option:option.text;
        return `<label class="eca-answer"><input type="radio" name="eca-answer-${escapeHtml(q.id)}" value="${escapeHtml(key)}" ${q.answer===key?'checked':''} ${c.is_me_submitted?'disabled':''}><span><b>${escapeHtml(key)}.</b> ${escapeHtml(text||'')}</span></label>`;
      }).join('');
    }else{
      answers=`<input class="eca-input" id="eca-fill-answer" type="text" maxlength="1000" autocomplete="off" placeholder="Type your answer" value="${escapeHtml(q.answer||'')}" ${c.is_me_submitted?'disabled':''}>`;
    }
    $('eca-question-card').innerHTML=`<span class="eca-subject-label">${escapeHtml(subjectName(q.subject_code))} · ${q.question_type==='mcq'?'MULTIPLE CHOICE':'FILL IN THE GAP'}</span><h3>${escapeHtml(q.question)}</h3><div class="eca-answer-list">${answers}</div>`;
    if(!c.is_me_submitted){
      if(q.question_type==='mcq')$('eca-question-card').querySelectorAll('input[type="radio"]').forEach(input=>input.addEventListener('change',()=>{q.answer=input.value;updateAnswerCount();void saveAnswer(q.id,input.value);}));
      else{
        const input=$('eca-fill-answer');input.addEventListener('input',()=>{q.answer=input.value;scheduleSave(q.id,input.value);updateAnswerCount();});
        input.addEventListener('blur',()=>saveAnswer(q.id,input.value));
      }
    }
    $('eca-prev').disabled=state.currentIndex===0;
    $('eca-next').disabled=state.currentIndex===qs.length-1;
    $('eca-next').textContent=state.currentIndex===qs.length-1?'Last question':'Next →';
    updateAnswerCount();
  }

  function updateAnswerCount(){
    const qs=state.challenge?.questions||[];
    $('eca-answer-count').textContent=`${qs.filter(q=>String(q.answer||'').trim()).length} of ${qs.length} answered`;
    $('eca-question-nav')?.querySelectorAll('button').forEach((btn,i)=>{
      btn.classList.toggle('is-current',i===state.currentIndex);
      btn.classList.toggle('is-answered',!!String(qs[i]?.answer||'').trim());
    });
  }
  function scheduleSave(questionId,answer){
    clearTimeout(state.saveTimers.get(questionId));
    state.saveTimers.set(questionId,setTimeout(()=>saveAnswer(questionId,answer),400));
  }
  async function saveAnswer(questionId,answer){
    if(!state.password||!state.challenge||state.challenge.status!=='active'||state.challenge.is_me_submitted)return;
    clearTimeout(state.saveTimers.get(questionId));state.saveTimers.delete(questionId);
    $('eca-save-note').textContent='Saving…';
    const previous=state.pendingSaves.get(questionId)||Promise.resolve();
    const task=previous.catch(()=>{}).then(()=>rpc('edu_challenge_save_answer',{p_password:state.password,p_challenge_id:state.challenge.id,p_question_id:questionId,p_answer:answer}));
    state.pendingSaves.set(questionId,task);
    try{await task;state.saveErrors.delete(questionId);$('eca-save-note').textContent='Answer saved securely.';}
    catch(error){state.saveErrors.add(questionId);$('eca-save-note').textContent=displayError(error);}
    finally{if(state.pendingSaves.get(questionId)===task)state.pendingSaves.delete(questionId);}
  }
  function flushPending(){
    const q=state.challenge?.questions?.[state.currentIndex];if(!q)return;
    if(state.saveTimers.has(q.id)){clearTimeout(state.saveTimers.get(q.id));state.saveTimers.delete(q.id);void saveAnswer(q.id,q.answer||'');}
  }

  async function submitAnswers(){
    if(!state.challenge)return;
    if(!confirm('Submit and lock your answers? You cannot change them after submission.'))return;
    setBusy('eca-submit',true,'Submitting answers…');
    try{
      const pending=[];
      for(const [questionId,timer] of state.saveTimers.entries()){
        clearTimeout(timer);const question=state.challenge.questions.find(q=>q.id===questionId);
        if(question)pending.push(saveAnswer(questionId,question.answer||''));
      }
      state.saveTimers.clear();
      await Promise.all([...pending,...state.pendingSaves.values()]);
      if(state.saveErrors.size)throw new Error('One or more answers could not be saved. Check your connection and try submitting again.');
      await rpc('edu_challenge_submit',{p_password:state.password,p_challenge_id:state.challenge.id});
      await loadCurrent(false);
    }catch(error){showGlobal(displayError(error));}
    finally{setBusy('eca-submit',false);}
  }

  async function forfeitChallenge(){
    if(!state.challenge)return;
    if(!confirm('Give up this challenge? Your opponent will be declared the winner immediately, even if you currently have more points. You will receive no XP for a forfeited loss.'))return;
    setBusy('eca-forfeit',true,'Recording forfeit…');
    try{await rpc('edu_challenge_forfeit',{p_password:state.password,p_challenge_id:state.challenge.id});await loadCurrent(false);}
    catch(error){showGlobal(displayError(error));}
    finally{setBusy('eca-forfeit',false);}
  }

  function renderResult(){
    const c=state.challenge;const meWon=!!c.i_won;const draw=!!c.is_draw;
    let title=draw?'It is a draw':meWon?'Victory! You won the challenge':'Challenge lost';
    let detail=draw?'Both students finished with the same score. Each receives a draw reward.':meWon?'Your opponent forfeited or you earned the higher score. Your win has been recorded.':'Your opponent earned the win. Use the review of your practice performance to prepare for the next challenge.';
    if(c.result_kind==='forfeit'&&!meWon)detail='You gave up. Your opponent wins automatically, even if your score was higher.';
    if(c.result_kind==='forfeit'&&meWon)detail='Your opponent gave up. You are the winner automatically, regardless of the points on the scoreboard.';
    const reward=c.reward||{};const badges=Array.isArray(reward.badge_codes)?reward.badge_codes:[];
    $('eca-current-host').innerHTML=`<div class="eca-result-banner ${draw?'neutral':meWon?'win':'loss'}"><span>${draw?'🤝':meWon?'🏆':'📘'}</span><div><span class="eca-eyebrow">CHALLENGE RESULT</span><h2>${title}</h2><p>${detail}</p></div></div>
      <div class="eca-final-score"><div><small>YOUR SCORE</small><b>${Number(c.my_score||0).toLocaleString()}</b></div><div class="eca-versus">VS</div><div><small>${escapeHtml(c.opponent_name||'Opponent')}</small><b>${Number(c.opponent_score||0).toLocaleString()}</b></div></div>
      <div class="eca-reward-grid"><div><small>XP EARNED</small><b>+${Number(reward.xp_delta||0)}</b></div><div><small>RATING CHANGE</small><b>${Number(reward.rating_delta||0)>0?'+':''}${Number(reward.rating_delta||0)}</b></div><div><small>CORRECT ANSWERS</small><b>${Number(reward.correct_count||0)}</b></div></div>
      ${badges.length?`<div class="eca-badges"><b>Achievement unlocked</b>${badges.map(b=>`<span>🏅 ${escapeHtml(b.replaceAll('_',' '))}</span>`).join('')}</div>`:''}
      <div class="eca-room-actions"><button id="eca-new-challenge" class="eca-btn eca-primary" type="button">Create another challenge</button><a href="/Edu-Afrika/index.html" class="eca-btn eca-outline">Back to study workspace</a></div>`;
    $('eca-new-challenge').addEventListener('click',()=>{state.challenge=null;state.challengeCode='';$('eca-current').hidden=true;window.scrollTo({top:0,behavior:'smooth'});});
  }

  function startCountdown(){stopTimer();tickTimer();state.timer=setInterval(tickTimer,1000);}
  function stopTimer(){if(state.timer)clearInterval(state.timer);state.timer=null;}
  function tickTimer(){
    const c=state.challenge;if(!c||c.status!=='active')return;
    const target=new Date(c.ends_at).getTime();const remaining=Math.max(0,Math.ceil((target-(Date.now()+state.serverOffsetMs))/1000));
    const minutes=Math.floor(remaining/60).toString().padStart(2,'0');const seconds=(remaining%60).toString().padStart(2,'0');
    const timer=$('eca-live-timer');if(timer){timer.textContent=`${minutes}:${seconds}`;timer.classList.toggle('is-low',remaining<=60);}
    if(remaining<=0&&!state.deadlineChecking){state.deadlineChecking=true;void loadCurrent(true).finally(()=>{state.deadlineChecking=false;});}
  }
  function updateCountdown(){tickTimer();}
  async function refreshScheduledStart(){
    try{await rpc('edu_challenge_start_due',{p_password:state.password});}
    catch(error){if(!String(displayError(error)).includes('function'))console.warn('Scheduled challenge check:',displayError(error));}
  }
  function startPolling(){
    if(state.poller)clearInterval(state.poller);
    state.poller=setInterval(async()=>{
      if(state.polling)return;
      state.polling=true;
      try{await refreshScheduledStart();await Promise.all([loadInvitations(true),loadCurrent(true)]);}
      finally{state.polling=false;}
    },8000);
  }

  function updateStatsFromChallenge(c){if(c?.rating)renderStats(c.rating);}
  function renderStats(stats){
    $('eca-my-stats').innerHTML=`<div><small>CHALLENGE RATING</small><b>${Number(stats.rating||1000).toLocaleString()}</b></div><div><small>TOTAL XP</small><b>${Number(stats.total_xp||0).toLocaleString()}</b></div><div><small>WINS</small><b>${Number(stats.wins||0).toLocaleString()}</b></div><div><small>WIN STREAK</small><b>${Number(stats.win_streak||0).toLocaleString()}</b></div>`;
  }
  async function loadStats(){try{renderStats(await rpc('edu_challenge_my_stats',{p_password:state.password}));}catch(error){showGlobal(displayError(error));}}
  async function loadLeaderboard(){
    try{
      const rows=await rpc('edu_challenge_leaderboard',{p_password:state.password});
      if(!Array.isArray(rows)||!rows.length){$('eca-leaderboard-list').innerHTML='<p class="eca-muted">No challenge victories yet. Create the first match and claim the top spot.</p>';return;}
      $('eca-leaderboard-list').innerHTML=`<div class="eca-board-head"><span>RANK / STUDENT</span><span>RATING</span><span>XP</span><span>W-L-D</span></div>`+rows.map((row,i)=>`<div class="eca-board-row ${row.is_me?'is-me':''}"><div><b class="eca-rank">${i+1}</b><span>${escapeHtml(row.name)}${row.is_me?'<small>YOU</small>':''}</span></div><b>${Number(row.rating||1000).toLocaleString()}</b><b>${Number(row.total_xp||0).toLocaleString()}</b><span>${Number(row.wins||0)}-${Number(row.losses||0)}-${Number(row.draws||0)}</span></div>`).join('');
    }catch(error){$('eca-leaderboard-list').innerHTML=`<p class="eca-error-inline">${escapeHtml(displayError(error))}</p>`;}
  }

  document.addEventListener('DOMContentLoaded',()=>{
    $('eca-login').addEventListener('click',login);
    $('eca-password').addEventListener('keydown',event=>{if(event.key==='Enter')login();});
    $('eca-toggle-password').addEventListener('click',()=>{const input=$('eca-password');input.type=input.type==='password'?'text':'password';$('eca-toggle-password').textContent=input.type==='password'?'Show':'Hide';});
    $('eca-create').addEventListener('click',createChallenge);
    document.querySelectorAll('[data-competition-mode]').forEach(button=>button.addEventListener('click',()=>setCompetitionMode(button.dataset.competitionMode)));
    $('eca-join').addEventListener('click',joinChallenge);
    $('eca-refresh-board').addEventListener('click',loadLeaderboard);
    $('eca-refresh-directory').addEventListener('click',()=>loadDirectory($('eca-directory-search').value));
    $('eca-refresh-invitations').addEventListener('click',()=>loadInvitations(false));
    $('eca-directory-search').addEventListener('input',()=>{clearTimeout(state.directorySearchTimer);state.directorySearchTimer=setTimeout(()=>loadDirectory($('eca-directory-search').value),300);});
    $('eca-scheduled-at').addEventListener('input',updateCreateState);
    $('eca-scheduled-at').addEventListener('change',updateCreateState);
    const requestedMode=new URLSearchParams(location.search).get('mode');
    setCompetitionMode(requestedMode==='instant'?'instant':'scheduled');
    $('eca-invite-modal-close').addEventListener('click',closeInviteModal);
    $('eca-invite-modal').addEventListener('click',event=>{if(event.target.id==='eca-invite-modal')closeInviteModal();});
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('eca-invite-modal').hidden)closeInviteModal();});
    init();
  });
  window.addEventListener('beforeunload',()=>{stopTimer();stopCompetitionMusic(true);if(state.poller)clearInterval(state.poller);});
})();
