(() => {
  'use strict';
  const host=document.getElementById('public-score-list');
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function load(){
    try{
      const cfg=window.FRNXUP_CONFIG||{};
      if(!window.supabase?.createClient||!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY)throw new Error('The public results service is not configured.');
      const client=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
      const {data,error}=await client.rpc('edu_public_score_leaderboard',{p_limit:100});
      if(error)throw error;
      const rows=Array.isArray(data)?data:[];
      if(!rows.length){host.innerHTML='<div class="public-score-heading"><p class="public-score-empty">No students have chosen to share a result yet. Student results remain private by default.</p></div>';return;}
      host.innerHTML=rows.map((r,i)=>{const profile=Array.isArray(r.subject_performance)?r.subject_performance:[];const detail=profile.map(x=>`${esc(x.subject_name||x.subject_code)}: ${Number(x.accuracy||0).toFixed(1)}% (${Number(x.correct||0)}/${Number(x.attempted||0)})`).join(' · ');return `<article class="public-score-row"><div class="public-score-medal">${esc(r.reward_emoji||'🌹')}</div><div><h2>${i+1}. ${esc(r.public_name)}</h2><p>${esc(r.exam_name||r.exam_code)} · ${esc((r.subject_names||[]).join(', ')||'Exam practice')} · ${esc(r.reward_label||'Achievement')}</p><p>${Number(r.correct_answers||0)} / ${Number(r.total_questions||0)} correct · ${r.shared_at?`Shared ${new Date(r.shared_at).toLocaleDateString()}`:''}</p>${detail?`<p class="public-score-performance">Subject performance: ${detail}</p>`:''}</div><div class="public-score-score"><div class="public-score-percent">${Number(r.percentage||0).toFixed(1)}%</div><div class="public-score-points">${Number(r.points_earned||0)} points</div></div></article>`;}).join('');
    }catch(error){host.innerHTML=`<div class="public-score-heading"><p class="public-score-empty">${esc(error.message||'Could not load public achievements.')}</p></div>`;}
  }
  load();
})();
