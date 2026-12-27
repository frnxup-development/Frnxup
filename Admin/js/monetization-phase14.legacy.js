(function () {
  'use strict';
  var body = document.body;
  var page = body.getAttribute('data-p14-page') || 'overview';
  var $ = function (s) { return document.querySelector(s); };
  var state = { snapshot: null, busy: false };
  var titles = { overview: 'Launch readiness', checks: 'Launch verification checks', gateways: 'Payment gateway tests', security: 'Security verification', release: 'Release control', postlaunch: 'Post-launch monitoring' };
  function esc(v) { return FX.esc(v == null ? '' : String(v)); }
  function toast(message, bad) { var host=$('#p14-status'); if(host){host.textContent=message;host.className='p14-status'+(bad?' is-error':' is-message');} }
  function rpc(name,args) { return FX.client.rpc(name,args||{}).then(function(r){if(r.error)throw r.error;return r.data;}); }
  function environment() { var el=$('#p14-environment');return el?el.value:'staging'; }
  function moneyOrDash(v) { return v==null?'—':esc(v); }
  function statusClass(s) { return s==='passed'?'good':(s==='failed'?'bad':(s==='blocked'?'blocked':(s==='stale'?'stale':'pending'))); }
  function badge(s) { return '<span class="p14-badge '+statusClass(s)+'">'+esc(String(s||'not verified').replace(/_/g,' '))+'</span>'; }
  function loadSnapshot() {
    if(state.busy)return Promise.resolve(state.snapshot);
    state.busy=true; var btn=$('#p14-refresh');if(btn)btn.disabled=true;
    toast('Loading protected release checks…');
    return rpc('frnxup_phase14_admin_launch_snapshot',{p_environment:environment()}).then(function(data){
      if(!data||data.ok!==true)throw new Error('The Phase 14 launch snapshot returned an invalid response.');
      state.snapshot=data; render();
      var stamp=$('#p14-generated');if(stamp)stamp.textContent='Checked '+new Date(data.generated_at).toLocaleString();
      toast('Release checks refreshed. Manual evidence remains administrator-attested.');
      return data;
    }).catch(function(err){toast(err&&err.message?err.message:'Phase 14 data could not be loaded. Confirm the migration and administrator access.',true);renderFailure();throw err;})
      .then(function(v){state.busy=false;if(btn)btn.disabled=false;return v;},function(e){state.busy=false;if(btn)btn.disabled=false;throw e;});
  }
  function renderFailure(){var h=$('#p14-main-content');if(h)h.innerHTML='<div class="p14-empty">Release checks are unavailable. Confirm that Phase 14 SQL is installed and this account has administrator access.</div>';}
  function card(label,value,note,cls){return '<article class="p14-card"><small>'+esc(label)+'</small><b class="'+(cls||'')+'">'+esc(value)+'</b><span>'+esc(note)+'</span></article>';}
  function renderOverview(){
    var s=state.snapshot,g=s.gate||{}, auto=s.automatic_checks||[], manual=s.manual_checks||[], providers=s.collection_providers||[];
    var host=$('#p14-main-content');if(!host)return;
    var blockers=auto.filter(function(x){return x.status!=='passed';});
    var pending=manual.filter(function(x){return x.required_for_launch&&x.status!=='passed';});
    var html='<section class="p14-cards">'+card('Database prerequisites',auto.length-blockers.length+' / '+auto.length,'Verified from PostgreSQL catalog',blockers.length?'warn':'good')+card('Required evidence',g.manual_passed+' / '+g.manual_required,'Current checks in '+s.environment, g.manual_remaining?'warn':'good')+card('Outstanding requirements',g.automatic_blockers+g.manual_remaining,'Missing, failed, blocked or expired',g.automatic_blockers+g.manual_remaining?'warn':'good')+card('Release state',g.decision||'NO-GO',g.note||'',''+(g.ready?'good':'warn'))+'</section>';
    html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>Automatic database checks</h2><p>These confirm schema objects and protected functions exist. They do not prove provider credentials or live payment behaviour.</p></div><a href="monetization-launch-checks.html">Open all checks →</a></div><div class="p14-check-list">'+auto.map(function(c){return '<div class="p14-check-row"><div><b>'+esc(c.label)+'</b><small>'+esc(c.evidence)+'</small></div>'+badge(c.status)+'</div>';}).join('')+'</div></section>';
    html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>Collection provider configuration</h2><p>Enabled flags are configuration only; they are not proof of successful checkout or verified secrets.</p></div><a href="monetization-gateway-tests.html">Gateway tests →</a></div><div class="p14-provider-grid">'+providers.map(function(p){return '<article><b>'+esc(p.provider)+'</b>'+badge(p.enabled?'enabled · test required':'disabled')+'<small>Priority '+esc(p.priority)+' · updated '+(p.updated_at?esc(new Date(p.updated_at).toLocaleDateString()):'—')+'</small></article>';}).join('')+'</div></section>';
    html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>USD payout provider configuration</h2><p>Phase 7 payout routes are separate from collection methods. An enabled payout switch or provider record is not proof of a live successful transfer.</p></div><a href="monetization-payout-operations.html">Payout operations →</a></div><p><b>Creator payouts:</b> '+(s.payouts_enabled?'Enabled in existing settings':'Disabled in existing settings')+'</p><div class="p14-provider-grid">'+(s.payout_providers||[]).map(function(p){return '<article><b>'+esc(p.display_name||p.provider)+'</b>'+badge(p.provider_status||'unknown')+'<small>Adapter '+(p.adapter_supported?'supported':'not supported')+' · webhook '+(p.webhook_verified?'verified':'not verified')+' · auto dispatch '+(p.automatic_dispatch_enabled?'on':'off')+'</small></article>';}).join('')+'</div></section>';
    html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>Current release blockers</h2><p>Every required check must have unexpired evidence for this environment.</p></div></div>';
    if(!blockers.length&&!pending.length)html+='<p class="p14-empty">No outstanding blockers were returned. An administrator must still record a release decision.</p>';
    else html+='<ul class="p14-blocker-list">'+blockers.map(function(c){return '<li><b>Database: '+esc(c.label)+'</b> — '+esc(c.evidence)+'</li>';}).join('')+pending.map(function(c){return '<li><b>'+esc(c.label)+'</b> — '+esc(c.status.replace(/_/g,' '))+(c.description?' · '+esc(c.description):'')+'</li>';}).join('')+'</ul>';
    html+='<div class="p14-actions"><a class="p14-button" href="monetization-release-control.html">Review release decision</a><a class="p14-link" href="monetization-security-tests.html">Security checks</a><a class="p14-link" href="monetization-post-launch.html">Post-launch monitoring</a></div></section>';
    host.innerHTML=html;
  }
  function checkRows(items){return items.map(function(c){return '<div class="p14-check-row"><div><b>'+esc(c.label)+'</b><small>'+esc(c.description||c.evidence||'')+'</small>'+(c.tested_at?'<small>Last evidence: '+esc(new Date(c.tested_at).toLocaleString())+' · expires '+esc(new Date(c.expires_at).toLocaleDateString())+'</small>':'')+(c.evidence?'<small class="p14-evidence">Evidence: '+esc(c.evidence)+'</small>':'')+'</div><div class="p14-check-state">'+badge(c.status)+(c.required_for_launch?'<small>Required</small>':'<small>Conditional / optional</small>')+'</div></div>';}).join('');}
  function renderChecks(){
    var s=state.snapshot, auto=s.automatic_checks||[], manual=s.manual_checks||[], host=$('#p14-main-content');if(!host)return;
    var filter=page==='gateways'?manual.filter(function(x){return x.category==='gateway';}):page==='security'?manual.filter(function(x){return x.category==='security'||x.category==='reliability';}):manual;
    var title=page==='gateways'?'Provider-specific evidence':page==='security'?'Security and reliability evidence':'Manual test evidence';
    var html='';
    if(page==='gateways'){
      html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>Collection provider configuration</h2><p>Enabled status is configuration only. Complete the matching test below before launch.</p></div><a href="payment-hub.html">Payment Hub →</a></div><div class="p14-provider-grid">'+(s.collection_providers||[]).map(function(p){return '<article><b>'+esc(p.provider)+'</b>'+badge(p.enabled?'enabled · test required':'disabled')+'<small>Priority '+esc(p.priority)+'</small></article>';}).join('')+'</div></section>';
      html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>USD payout provider configuration</h2><p>Collection checkout does not activate creator withdrawals. Review provider capability, webhook verification and dispatch controls separately.</p></div><a href="monetization-payout-operations.html">Payout operations →</a></div><p><b>Creator payouts:</b> '+(s.payouts_enabled?'Enabled in existing settings':'Disabled in existing settings')+'</p><div class="p14-provider-grid">'+(s.payout_providers||[]).map(function(p){return '<article><b>'+esc(p.display_name||p.provider)+'</b>'+badge(p.provider_status||'unknown')+'<small>Adapter '+(p.adapter_supported?'supported':'not supported')+' · webhook '+(p.webhook_verified?'verified':'not verified')+' · auto dispatch '+(p.automatic_dispatch_enabled?'on':'off')+'</small></article>';}).join('')+'</div></section>';
    }
    html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>Automatic backend prerequisites</h2><p>Catalog checks only; passing these does not certify external services.</p></div></div><div class="p14-check-list">'+checkRows(auto)+'</div></section>';
    html+='<section class="p14-panel"><div class="p14-panel-head"><div><h2>'+title+'</h2><p>Evidence is scoped to the selected environment and expires after 30 days. Never paste API keys, passwords, card details or full personal data.</p></div></div><div class="p14-check-list">'+checkRows(filter)+'</div>';
    html+='<form id="p14-verification-form" class="p14-form"><h3>Record verification evidence</h3><label>Check<select id="p14-check-key" required></select></label><label>Environment<select id="p14-form-environment"><option value="staging">Staging / test</option><option value="production">Production</option></select></label><label>Result<select id="p14-check-status"><option value="passed">Passed</option><option value="failed">Failed</option><option value="blocked">Blocked</option><option value="not_verified">Not verified</option></select></label><label class="p14-wide">Evidence reference / test notes<textarea id="p14-evidence" rows="3" minlength="10" maxlength="2000" placeholder="Record a test reference, date, outcome, and safe log/correlation ID. Do not include secrets." required></textarea></label><div class="p14-wide p14-form-actions"><button class="p14-button" id="p14-save-check" type="submit">Save evidence</button><span id="p14-form-hint">Evidence is recorded in the protected Phase 14 audit history.</span></div></form></section>';
    host.innerHTML=html;
    var select=$('#p14-check-key');filter.forEach(function(c){var opt=document.createElement('option');opt.value=c.check_key;opt.textContent=c.label+(c.required_for_launch?' · required':' · conditional');select.appendChild(opt);});
    $('#p14-form-environment').value=environment();
    $('#p14-verification-form').addEventListener('submit',saveVerification);
  }
  function renderRelease(){
    var s=state.snapshot,g=s.gate||{},host=$('#p14-main-content');if(!host)return;
    host.innerHTML='<section class="p14-release-status"><div><small>RELEASE DECISION · '+esc(s.environment.toUpperCase())+'</small><h2>'+esc(g.decision||'NO-GO')+'</h2><p>'+esc(g.note||'')+'</p></div>'+badge(g.ready?'passed':'blocked')+'</section>'+ '<section class="p14-panel"><div class="p14-panel-head"><div><h2>Release gate summary</h2><p>GO is accepted only when all automatic database checks and current required evidence checks pass for the selected environment.</p></div></div><div class="p14-cards">'+card('Automatic blockers',g.automatic_blockers,'Database prerequisites',g.automatic_blockers?'warn':'good')+card('Required evidence',g.manual_passed+' / '+g.manual_required,'Verified within 30 days',g.manual_remaining?'warn':'good')+card('Remaining checks',g.manual_remaining,'Missing, failed, blocked or expired',g.manual_remaining?'warn':'good')+'</div><div class="p14-actions"><a class="p14-button" href="monetization-launch-checks.html">Complete checks</a><a class="p14-link" href="monetization-gateway-tests.html">Gateway verification</a><a class="p14-link" href="monetization-security-tests.html">Security verification</a></div></section>'+
    '<section class="p14-panel"><h2>Record administrator decision</h2><p>A GO record is an audited approval, not a switch. This page does not enable providers, creator withdrawals, campaigns or monetization products.</p><form id="p14-release-form" class="p14-form"><label>Decision<select id="p14-decision"><option value="no_go">NO-GO · Do not launch</option><option value="go" '+(g.ready?'':'disabled')+'>GO · Approve release</option></select></label><label class="p14-wide">Reason / release reference<textarea id="p14-decision-reason" rows="3" minlength="12" maxlength="2000" placeholder="State the release scope, owner, deployment reference and reason." required></textarea></label><div class="p14-wide p14-form-actions"><button class="p14-button" type="submit">Record decision</button><span>Database gate will be recalculated when the decision is saved.</span></div></form></section>';
    $('#p14-release-form').addEventListener('submit',saveDecision);
  }
  function renderPostLaunch(){
    var s=state.snapshot,events=s.recent_events||[],host=$('#p14-main-content');if(!host)return;
    var rows=events.filter(function(e){return e.event_type==='post_launch_review_recorded'||e.event_type==='release_decision_recorded';});
    host.innerHTML='<section class="p14-panel"><div class="p14-panel-head"><div><h2>Live operational monitoring</h2><p>Use the Phase 13 protected console for payment, wallet, payout, product, gift and partnership queues. Phase 14 stores release reviews and incident notes; it is not a replacement for production alerting.</p></div><a href="monetization-operations.html">Open Phase 13 Operations →</a></div><div class="p14-actions"><a class="p14-link" href="monetization-audit-centre.html">Open Phase 13 Audit Centre</a><a class="p14-link" href="monetization-payment-monitoring.html">Payment Monitoring</a><a class="p14-link" href="monetization-fraud-monitoring.html">Fraud Monitoring</a></div></section><section class="p14-panel"><div class="p14-panel-head"><div><h2>Recent release and post-launch events</h2><p>Administrator-entered review records from the protected Phase 14 audit history.</p></div></div><div class="p14-event-list">'+(rows.length?rows.map(function(e){return '<article><div><b>'+esc(e.title||e.event_type)+'</b><small>'+esc(e.event_type.replace(/_/g,' '))+' · '+esc(e.environment)+' · '+esc(e.created_at?new Date(e.created_at).toLocaleString():'')+'</small><p>'+esc(e.notes||'')+'</p></div>'+badge(e.outcome||'recorded')+'</article>';}).join(''):'<div class="p14-empty">No post-launch reviews or release decisions have been recorded yet.</div>')+'</div></section>'+
      '<section class="p14-panel"><h2>Record operational review / incident</h2><p>Use this for periodic launch health reviews or incident notes. This does not replace provider webhooks, monitoring alerts, incident tooling or Phase 13 operational queues.</p><form id="p14-review-form" class="p14-form"><label>Environment<select id="p14-review-environment"><option value="production">Production</option><option value="staging">Staging</option></select></label><label>Severity<select id="p14-severity"><option value="info">Info · routine review</option><option value="warning">Warning · attention needed</option><option value="critical">Critical · incident</option></select></label><label class="p14-wide">Title<input id="p14-review-title" required minlength="4" maxlength="160" placeholder="e.g. Daily payment reconciliation review"></label><label class="p14-wide">Notes<textarea id="p14-review-notes" required minlength="10" maxlength="2000" rows="4" placeholder="Summarize the checks performed, safe ticket/correlation reference, owner and follow-up."></textarea></label><div class="p14-wide p14-form-actions"><button class="p14-button" type="submit">Record review</button></div></form></section>';
    $('#p14-review-form').addEventListener('submit',savePostLaunch);
  }
  function render(){
    if(!state.snapshot)return;
    if(page==='overview')renderOverview();
    else if(page==='release')renderRelease();
    else if(page==='postlaunch')renderPostLaunch();
    else renderChecks();
  }
  function saveVerification(ev){
    ev.preventDefault(); var button=$('#p14-save-check');if(button)button.disabled=true;
    rpc('frnxup_phase14_admin_record_verification',{p_check_key:$('#p14-check-key').value,p_status:$('#p14-check-status').value,p_environment:$('#p14-form-environment').value,p_evidence:$('#p14-evidence').value})
      .then(function(){toast('Evidence saved. Refreshing the release gate…');return loadSnapshot();})
      .then(function(){var el=$('#p14-evidence');if(el)el.value='';})
      .catch(function(e){toast(e&&e.message?e.message:'Evidence could not be saved.',true);})
      .then(function(){if(button)button.disabled=false;});
  }
  function saveDecision(ev){
    ev.preventDefault();var button=ev.submitter||$('#p14-release-form button[type="submit"]');if(button)button.disabled=true;
    rpc('frnxup_phase14_admin_record_release_decision',{p_environment:environment(),p_decision:$('#p14-decision').value,p_reason:$('#p14-decision-reason').value})
      .then(function(data){toast(data.message||'Decision recorded.');return loadSnapshot();})
      .catch(function(e){toast(e&&e.message?e.message:'Release decision could not be recorded.',true);})
      .then(function(){if(button)button.disabled=false;});
  }
  function savePostLaunch(ev){
    ev.preventDefault();var button=ev.submitter||$('#p14-review-form button[type="submit"]');if(button)button.disabled=true;
    rpc('frnxup_phase14_admin_record_post_launch_review',{p_environment:$('#p14-review-environment').value,p_severity:$('#p14-severity').value,p_title:$('#p14-review-title').value,p_notes:$('#p14-review-notes').value})
      .then(function(data){toast(data.message||'Review recorded.');$('#p14-review-title').value='';$('#p14-review-notes').value='';return loadSnapshot();})
      .catch(function(e){toast(e&&e.message?e.message:'Review could not be recorded.',true);})
      .then(function(){if(button)button.disabled=false;});
  }
  function init(){
    var active=document.querySelector('[data-p14-nav="'+page+'"]');if(active)active.className='active';
    var env=$('#p14-environment');if(env){env.addEventListener('change',function(){loadSnapshot().catch(function(){});});}
    var refresh=$('#p14-refresh');if(refresh)refresh.addEventListener('click',function(){loadSnapshot().catch(function(){});});
    FX.loadUser().then(function(){if(!FX.user){window.location.replace('/Admin/login.html?next='+encodeURIComponent(window.location.pathname+window.location.search));return;}return loadSnapshot();})
      .catch(function(e){toast(e&&e.message?e.message:'Administrator session could not be verified.',true);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
