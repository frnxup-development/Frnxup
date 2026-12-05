(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const esc=value=>window.FX?.esc?window.FX.esc(value??''):String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let running=false,stopRequested=false,currentJobId=null,started=false;
  const feedback=(message,good=false)=>{const el=$('edu-ai-factory-feedback');if(el){el.textContent=message||'';el.style.color=good?'#b9e8ca':'#ffc9b8';}};
  function textOf(id){const el=$(id);return el?.selectedOptions?.[0]?.textContent?.trim()||el?.value||'';}
  function selectedPayload(){
    const provider=$('edu-ai-provider-select')?.value||'',exam=$('edu-ai-exam')?.value||'',subject=$('edu-ai-subject')?.value||'',topic=$('edu-ai-topic')?.value||'';
    if(!provider||!exam||!subject||!topic)throw new Error('Choose an enabled AI provider, one examination, one subject and one active syllabus topic in the AI Production Centre above.');
    const target=Number($('edu-ai-factory-target').value||3000000),batch=Number($('edu-ai-factory-batch-size').value||25);
    if(!Number.isInteger(target)||target<1||target>3000000)throw new Error('The target must be a whole number between 1 and 3,000,000.');
    return {p_exam_code:exam,p_subject_code:subject,p_topic_code:topic,p_programme_id:$('edu-ai-programme')?.value||null,p_provider_code:provider,p_target_count:target,p_batch_size:batch,p_format:$('edu-ai-format')?.value||'mixed',p_difficulty:$('edu-ai-difficulty')?.value||'mixed',p_syllabus_year:Number($('edu-ai-year')?.value||0)||null,p_second_pass_check:!!$('edu-ai-second-pass')?.checked};
  }
  async function invokeBatch(job,count){
    let staffToken=null;try{staffToken=sessionStorage.getItem('frnxup_admin_staff_session');}catch(_){}
    const payload={provider_code:job.provider_code,exam_code:job.exam_code,exam_name:textOf('edu-ai-exam'),subject_code:job.subject_code,subject_name:textOf('edu-ai-subject'),programme_id:job.programme_id||null,programme_name:textOf('edu-ai-programme'),topic_code:job.topic_code,count,format:job.generation_format,difficulty:job.difficulty,syllabus_year:job.syllabus_year||null,second_pass_check:!!job.second_pass_check,staff_session_token:staffToken};
    const {data,error}=await window.FX.client.functions.invoke('edu-afrika-generate-questions',{body:payload});
    if(error){let message=error.message||'The AI generation request failed.';try{const detail=await error.context?.json?.();if(detail?.error)message=detail.error;}catch(_){}throw new Error(message);}
    if(data?.error)throw new Error(data.error);
    return data||{};
  }
  async function refreshOverview(){
    const host=$('edu-ai-factory-table');
    try{
      const [overviewResult,capacityResult]=await Promise.all([
        window.FX.client.rpc('edu_admin_question_factory_overview'),
        window.FX.client.rpc('edu_admin_question_bank_capacity')
      ]);
      if(overviewResult.error)throw overviewResult.error;
      const data=overviewResult.data;
      if(!capacityResult.error&&capacityResult.data){
        const c=capacityResult.data,capacity=$('edu-ai-factory-capacity');
        if(capacity)capacity.innerHTML=`<div class="capacity-card"><small>Estimated question rows</small><b>${Number(c.estimated_question_rows||0).toLocaleString()}</b></div><div class="capacity-card"><small>Question-bank table size</small><b>${esc(c.total_size_pretty||'—')}</b></div><div class="capacity-card"><small>Estimated average row</small><b>${Number(c.avg_row_bytes||0).toLocaleString()} bytes</b></div><div class="capacity-card"><small>Queued / running jobs</small><b>${Number(c.active_jobs||0).toLocaleString()}</b></div><div class="capacity-note">Relation-size readings include indexes and are database estimates. This is a capacity monitor, not a promise that the current project can store the full long-term multi-billion target without further infrastructure scaling.</div>`;
      }
      const rows=Array.isArray(data)?data:[];
      if(!rows.length){host.innerHTML='<p class="edu-admin-empty">No topic targets have been configured yet.</p>';return;}
      host.innerHTML=`<table class="admin-table"><thead><tr><th>Exam / Subject / Topic</th><th>Target / bank count</th><th>Published / drafts</th><th>Latest job progress</th><th>Status / action</th></tr></thead><tbody>${rows.map(r=>{const target=Number(r.target_questions||0),current=Number(r.current_count||0),pct=target?Math.min(100,current/target*100):0;return `<tr><td><b>${esc(r.exam_code)} · ${esc(r.subject_code)}</b><small>${esc(r.topic_code)}</small></td><td><b>${current.toLocaleString()} / ${target.toLocaleString()}</b><small>${Number(r.rejected_count||0).toLocaleString()} rejected / excluded</small></td><td>${Number(r.published_count||0).toLocaleString()} published<small>${Number(r.draft_count||0).toLocaleString()} drafts awaiting approval</small></td><td class="edu-ai-factory-progress"><progress max="100" value="${pct}"></progress><small>${pct.toFixed(2)}% · ${esc(r.job_status||'target saved')}</small><small>${Number(r.job_accepted||0).toLocaleString()} accepted in latest job · ${Number(r.job_generated||0).toLocaleString()} generated</small></td><td><b>${esc(String(r.job_status||'target saved').toUpperCase())}</b>${r.job_error?`<small>${esc(r.job_error)}</small>`:''}<div class="edu-ai-factory-row-actions">${['paused','failed'].includes(r.job_status)?`<button type="button" class="admin-action" data-factory-resume="${esc(r.latest_job)}">Resume</button>`:''}</div></td></tr>`;}).join('')}</tbody></table>`;
    }catch(error){host.innerHTML=`<p class="edu-admin-empty">Factory progress is unavailable: ${esc(error.message)}. Apply the EDU-AFRIKA factory migration first.</p>`;}
  }
  async function runWorker(){
    if(running)return;running=true;stopRequested=false;$('edu-ai-factory-start').disabled=true;$('edu-ai-factory-pause').disabled=false;
    try{
      while(!stopRequested){
        const {data:job,error}=await window.FX.client.rpc('edu_admin_claim_question_factory_job');if(error)throw error;
        if(!job){feedback('No queued generation batches remain. Any paused topic jobs can be resumed from the progress table.',true);break;}
        currentJobId=job.id;
        const remaining=Math.max(0,Number(job.target_question_count)-Number(job.starting_question_count)-Number(job.accepted_count));
        if(!remaining){await window.FX.client.rpc('edu_admin_finish_question_factory_batch',{p_job_id:job.id,p_generated:0,p_accepted:0,p_duplicates:0,p_invalid:0,p_error:''});currentJobId=null;continue;}
        const count=Math.min(Number(job.batch_size)||25,remaining);
        feedback(`Generating ${count} ${job.subject_code} questions for ${job.topic_code}. This batch is being checked and saved as unpublished drafts…`);
        try{
          const result=await invokeBatch(job,count);
          const {data:finished,error:finishError}=await window.FX.client.rpc('edu_admin_finish_question_factory_batch',{p_job_id:job.id,p_generated:Number(result.generated||0),p_accepted:Number(result.accepted||0),p_duplicates:Number(result.duplicate_count||0),p_invalid:Number(result.invalid_count||0),p_error:''});
          if(finishError)throw finishError;
          feedback(`${Number(result.accepted||0)} question(s) saved in batch ${String(result.batch_id||'').slice(0,8)}. Topic progress: ${Number(finished?.progress_percent||0).toFixed(2)}%. Status: ${String(finished?.status||'queued').toUpperCase()}.`,true);
          await refreshOverview();
          if(['completed','paused','failed'].includes(finished?.status)){currentJobId=null;if(finished.status==='paused')feedback('Generation paused by a provider quota, error or repeated empty batches. Review the provider settings and resume when ready.',false);if(stopRequested)break;}
        }catch(batchError){
          const {data:finished,error:finishError}=await window.FX.client.rpc('edu_admin_finish_question_factory_batch',{p_job_id:job.id,p_generated:0,p_accepted:0,p_duplicates:0,p_invalid:0,p_error:batchError.message||'Generation batch failed'});
          currentJobId=null;await refreshOverview();
          if(finishError)throw new Error(`${batchError.message}. Queue status could not be updated: ${finishError.message}`);
          feedback(`Batch failed: ${batchError.message}. ${finished?.status==='paused'?'The job is paused and can be resumed after the problem is fixed.':'The queue will retry using another batch.'}`,false);
          if(finished?.status==='paused')break;
        }
        if(stopRequested)break;
      }
    }catch(error){feedback(`Question factory stopped: ${error.message}`,false);}
    finally{running=false;currentJobId=null;$('edu-ai-factory-start').disabled=false;$('edu-ai-factory-pause').disabled=true;await refreshOverview();}
  }
  async function queueAndRun(){
    try{
      if(running)return;
      const args=selectedPayload();$('edu-ai-factory-start').disabled=true;feedback('Saving topic target and creating a persistent generation job…');
      const {data,error}=await window.FX.client.rpc('edu_admin_queue_question_factory_job',args);if(error)throw error;
      if(Number(data?.remaining_count)===0){feedback(data.message||'This topic has already reached the target.',true);await refreshOverview();$('edu-ai-factory-start').disabled=false;return;}
      feedback(data.message||'Question factory job queued.',true);await refreshOverview();$('edu-ai-factory-start').disabled=false;await runWorker();
    }catch(error){feedback(error.message||'Could not queue the topic job.',false);$('edu-ai-factory-start').disabled=false;}
  }
  async function resumeJob(id){
    try{const {error}=await window.FX.client.rpc('edu_admin_resume_question_factory_job',{p_job_id:id});if(error)throw error;feedback('Topic job resumed. The worker will continue from the saved accepted-question count.',true);await refreshOverview();await runWorker();}
    catch(error){feedback(error.message,false);}
  }
  function bind(){
    $('edu-ai-factory-start')?.addEventListener('click',queueAndRun);
    $('edu-ai-factory-pause')?.addEventListener('click',async()=>{stopRequested=true;if(currentJobId){const {error}=await window.FX.client.rpc('edu_admin_pause_question_factory_job',{p_job_id:currentJobId});if(error)feedback(`Pause request: ${error.message}`);else feedback('Pause requested. The current in-flight batch may finish; no additional batch will be started.',true);}else feedback('Pause requested.');});
    $('edu-ai-factory-refresh')?.addEventListener('click',refreshOverview);
    $('edu-ai-factory-table')?.addEventListener('click',event=>{const button=event.target.closest('[data-factory-resume]');if(button)resumeJob(button.dataset.factoryResume);});
    window.addEventListener('eduAiBatchCreated',refreshOverview);
  }
  let tries=0;
  async function start(){if(started)return;if(!window.FX?.client){if(++tries<50)setTimeout(start,150);return;}started=true;try{await window.FX.loadUser();const access=await window.FX.admin('verify_access');if(!access?.ok||!access.staff_session_valid||!['admin','owner'].includes(access.role))throw new Error('An active administrator or owner session is required.');bind();await refreshOverview();}catch(error){feedback(error.message,false);}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
