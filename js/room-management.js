/* Frnxup Room home enhancement: large cover, owner identity, setup checklist and searchable feelings. */
(function(){
'use strict';
function $(s,r){return (r||document).querySelector(s)}
function esc(v){return window.FX&&FX.esc?FX.esc(v==null?'':String(v)):String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function param(name){return new URLSearchParams(location.search).get(name)}
var roomId=param('id'),client=null,user=null,room=null,ownerProfile=null,member=null,roomPerms=[],isOwner=false;
function style(){var x=document.createElement('link');x.rel='stylesheet';x.href='../Css/room-experience.legacy.css?v=20261210-room-module-v2';document.head.appendChild(x)}
async function start(){
if(!roomId||!$('#room-title')||!window.FX)return;
client=FX.client;user=await FX.loadUser();
if(!user){location.href='/Auth/index.html?next='+encodeURIComponent(location.pathname+location.search);return}
var result=await client.from('rooms').select('id,name,description,category,visibility,status,created_by,cover_path,member_count,photos_enabled,events_enabled,post_approval,polls_enabled,invites_enabled,is_paused').eq('id',roomId).maybeSingle();
if(result.error||!result.data){$('#room-title').textContent='Room unavailable';$('#room-description').textContent=result.error?result.error.message:'This Room could not be found.';return}
room=result.data;
var mr=await client.from('room_members').select('role,status').eq('room_id',roomId).eq('user_id',user.id).maybeSingle();member=mr.data||null;
var pr=await client.rpc('frnxup_room_my_permissions',{p_room_id:roomId});
if(pr.error){console.warn('Room permissions could not be loaded:',pr.error.message);roomPerms=[]}
else{roomPerms=(pr.data&&Array.isArray(pr.data.permissions)?pr.data.permissions:[]);isOwner=!!(pr.data&&pr.data.is_owner)}
isOwner=isOwner||room.created_by===user.id;
function can(permission){return isOwner||roomPerms.indexOf(permission)>=0}
var active=!!(member&&member.status==='active'),pending=!!(member&&member.status==='pending'),banned=!!(member&&member.status==='banned');
var prf=await client.from('profiles').select('id,username,display_name,avatar_path').eq('id',room.created_by).maybeSingle();ownerProfile=prf.data||{};
var cover=room.cover_path?await FX.mediaUrl(room.cover_path):'';var avatar=ownerProfile.avatar_path?await FX.mediaUrl(ownerProfile.avatar_path):'';
var coverHero=$('#room-cover-hero');
if(coverHero){var img=$('#room-cover-image');if(cover){img.src=cover;img.hidden=false;coverHero.classList.remove('has-no-cover')}else{img.hidden=true;coverHero.classList.add('has-no-cover')}var label=$('#room-cover-edit');if(label)label.hidden=!(isOwner||can('edit_room_info'));}
$('#room-title').textContent=room.name;$('#room-description').textContent=room.description||'A Frnxup Room to connect, share and belong.';
var vis=$('#room-visibility-label');if(vis)vis.textContent=room.visibility==='private'?'Private Room':'Public Room';var count=$('#room-member-count');if(count)count.textContent=Number(room.member_count||0).toLocaleString()+' members';
var titleWrap=$('.fx-room-title-wrap');
if(titleWrap&&!$('#fx-room-owner-identity')&&!$('#fx-room-media-header')){var line=document.createElement('div');line.id='fx-room-owner-identity';line.className='fx-room-ownerline';line.innerHTML=(avatar?'<img src="'+esc(avatar)+'" alt="">':'<div class="avatar">'+esc((ownerProfile.display_name||ownerProfile.username||'R').charAt(0).toUpperCase())+'</div>')+'<div><b>'+esc(ownerProfile.display_name||ownerProfile.username||'Room owner')+'</b><div class="muted">Room owner</div></div>';titleWrap.appendChild(line)}
var coverInput=$('#room-cover-input');if(coverInput){var coverEdit=$('#room-cover-edit');if(coverEdit)coverEdit.hidden=!(isOwner||can('edit_room_info'))}
var join=$('#join-room');if(join){if(isOwner){join.hidden=true}else{join.hidden=false;join.disabled=pending||banned;join.textContent=active?'Leave Room':pending?'Request pending':banned?'Access blocked':(room.visibility==='private'?'Request to join':'Join Room');join.setAttribute('aria-label',join.textContent)}}
var composer=$('#room-composer-open');if(composer){composer.hidden=!active;composer.disabled=!active||!!room.is_paused}
var invite=$('#invite-member');if(invite){invite.hidden=!(active&&isOwner&&room.invites_enabled!==false)}
var moderation=$('#room-moderation');if(moderation)moderation.hidden=!(isOwner&&active);
var ownerLabel=$('#room-cover-edit');if(ownerLabel)ownerLabel.hidden=!(active&&(isOwner||can('edit_room_info')));
var actions=$('#fx-room-top-actions');if(actions)actions.remove();
var top=document.createElement('div');top.id='fx-room-top-actions';top.className='fx-room-top-actions';
var topLinks=[];
if(active&&room.photos_enabled!==false)topLinks.push('<a class="button secondary" href="photos.html?id='+encodeURIComponent(roomId)+'">▧ Photos</a>');
if(active&&room.events_enabled!==false)topLinks.push('<a class="button secondary" href="events.html?id='+encodeURIComponent(roomId)+'">▦ Events</a>');
if(isOwner){topLinks.push('<a class="fx-room-manage-link" href="manage.html?id='+encodeURIComponent(roomId)+'">Manage</a>','<a class="button secondary" href="all-tools.html?id='+encodeURIComponent(roomId)+'">All tools</a>');}
else if(active){
 if(can('approve_members')||can('manage_members'))topLinks.push('<a class="button secondary" href="people.html?id='+encodeURIComponent(roomId)+'">People & requests</a>');
 if(can('review_live_feed_posts'))topLinks.push('<a class="button secondary" href="pending-posts.html?id='+encodeURIComponent(roomId)+'">Review Live Feed posts</a>');
 if(can('invite_members')&&room.invites_enabled!==false)topLinks.push('<a class="button secondary" href="invite-people.html?id='+encodeURIComponent(roomId)+'">＋ Invite</a>');
 if(can('edit_room_info'))topLinks.push('<a class="button secondary" href="group-settings.html?id='+encodeURIComponent(roomId)+'">Room settings</a>');
}
if(active&&topLinks.length){top.innerHTML=topLinks.join('');var heading=$('.fx-room-detail-heading');if(heading)heading.insertAdjacentElement('afterend',top)}
var tabnav=$('.fx-room-tabs');
if(tabnav){
 if(!active){tabnav.hidden=true;tabnav.innerHTML=''}
 else{tabnav.hidden=false;tabnav.innerHTML='<a class="is-active" href="#room-messages">Posts</a>'+(room.photos_enabled!==false?'<a href="videos.html?id='+encodeURIComponent(roomId)+'">Videos</a><a href="photos.html?id='+encodeURIComponent(roomId)+'">Photos</a>':'')+'<a href="announcements.html?id='+encodeURIComponent(roomId)+'">Announcements</a>'+(room.events_enabled!==false?'<a href="events.html?id='+encodeURIComponent(roomId)+'">Events</a>':'')+'<a href="#room-members">Members</a>'}
}
if(isOwner){var postCheck=await client.from('room_messages').select('id',{count:'exact',head:true}).eq('room_id',roomId).eq('status','published');setupChecklist(cover,room.description,Number(room.member_count||0),!!(postCheck.count||0));}
installCoverUpload();installFeelings();installRoomLinks();installHomeShortcuts();
}
function setupChecklist(cover,description,members,hasPosts){if($('#fx-room-setup'))return;var wrap=document.createElement('section');wrap.id='fx-room-setup';wrap.className='fx-room-setup';var rows=[['Invite people to join','invite-people.html',members>1],['Add a Cover Photo','cover-photo.html',!!cover],['Add a Description','edit-description.html',!!description],['Create a Post','create-post.html',!!hasPosts]];wrap.innerHTML='<h3>Finish setting up your Room</h3><p class="muted">Continue adding key details and start engaging with your community.</p>'+rows.map(function(r){return '<div class="fx-room-setup-item"><span>'+esc(r[0])+'</span>'+(r[2]?'<span class="done">✓ Completed</span>':'<a href="'+r[1]+'?id='+encodeURIComponent(roomId)+'">＋</a>')+'</div>'}).join('')+'<button class="button subtle" type="button" id="fx-room-setup-dismiss">Dismiss</button>';
var actions=$('#fx-room-top-actions');if(actions)actions.insertAdjacentElement('afterend',wrap);var dismiss=$('#fx-room-setup-dismiss');if(dismiss)dismiss.addEventListener('click',function(){wrap.remove();try{localStorage.setItem('fx-room-setup-dismiss-'+roomId,'1')}catch(e){}});try{if(localStorage.getItem('fx-room-setup-dismiss-'+roomId)==='1')wrap.hidden=true}catch(e){}}
function installCoverUpload(){var edit=$('#room-cover-edit'),input=$('#room-cover-input');if(!edit||!input)return;/* The label's native for= association opens the file picker; avoid double-triggering it. */input.addEventListener('change',async function(){var file=input.files&&input.files[0];if(!file)return;if(file.type.indexOf('image/')!==0||file.size>12*1024*1024){FX.toast('Choose an image under 12 MB.');input.value='';return}try{var path=await FX.upload(file,'rooms');var up=await client.rpc('frnxup_room_update_settings',{p_room_id:roomId,p_settings:{cover_path:path}});if(up.error)throw up.error;FX.toast('Room cover updated');location.reload()}catch(e){FX.toast(e.message||'Cover upload failed')}finally{input.value=''}})}
async function log(action,details){/* Administrative history is written by permission-checked Supabase RPCs. */}
function installFeelings(){var panel=$('[data-fx-composer-panel="feeling"]');if(!panel)return;var lib=window.FXRoomFeelings||{all:[]};panel.innerHTML='<b>How are you feeling?</b><input class="fx-room-feeling-search" type="search" placeholder="Search feelings and activities…" aria-label="Search feelings"><div class="fx-room-feeling-categories"></div><div class="fx-room-feeling-list"></div><a class="small" href="feeling-picker.html?id='+encodeURIComponent(roomId)+'">Open full feelings picker →</a>';var search=$('.fx-room-feeling-search',panel),cats=$('.fx-room-feeling-categories',panel),list=$('.fx-room-feeling-list',panel),active='All';var names=['All'].concat(Object.keys(lib.groups||{}));cats.innerHTML=names.map(function(n){return '<button type="button" data-feeling-category="'+esc(n)+'" class="'+(n==='All'?'active':'')+'">'+esc(n)+'</button>'}).join('');function draw(){var q=search.value.toLowerCase().trim();var matches=(lib.all||[]).filter(function(f){return (active==='All'||f.category===active)&&(!q||(f.label+' '+f.emoji+' '+f.category).toLowerCase().indexOf(q)>=0)});list.innerHTML=matches.map(function(f){return '<button type="button" data-feeling="'+esc(f.emoji+' '+f.label)+'"><span>'+f.emoji+'</span><span>'+esc(f.label)+'</span></button>'}).join('')||'<p class="muted">No matching feelings. Try another search.</p>'}draw();search.addEventListener('input',draw);cats.addEventListener('click',function(e){var b=e.target.closest('[data-feeling-category]');if(!b)return;active=b.getAttribute('data-feeling-category');cats.querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===b)});draw()});list.addEventListener('click',function(e){var b=e.target.closest('[data-feeling]');if(!b)return;var input=$('#room-message');if(input){input.value=(input.value?input.value+'\n':'')+b.getAttribute('data-feeling');input.dispatchEvent(new Event('input',{bubbles:true}));}panel.hidden=true;FX.toast('Feeling added to your Room post')})}
function installRoomLinks(){var photo=$('#room-photos-tab'),video=$('#room-videos-tab'),ann=$('#room-announcements-tab'),events=$('#room-events-tab'),tools=$('#room-tools-tab'),poll=$('#room-create-poll-link');if(photo)photo.href='photos.html?id='+encodeURIComponent(roomId);if(video)video.href='videos.html?id='+encodeURIComponent(roomId);if(ann)ann.href='announcements.html?id='+encodeURIComponent(roomId);if(events)events.href='events.html?id='+encodeURIComponent(roomId);if(tools)tools.href='all-tools.html?id='+encodeURIComponent(roomId);if(poll)poll.href='create-poll.html?id='+encodeURIComponent(roomId);}

function installHomeShortcuts(){var shortcuts=document.querySelectorAll('[data-room-shortcut]');for(var i=0;i<shortcuts.length;i++){var actionName=shortcuts[i].getAttribute('data-room-shortcut');shortcuts[i].hidden=(actionName==='photo'&&room.photos_enabled===false)||(actionName==='poll'&&room.polls_enabled===false);shortcuts[i].disabled=!(member&&member.status==='active')||!!room.is_paused||(actionName==='photo'&&room.photos_enabled===false)||(actionName==='poll'&&room.polls_enabled===false);shortcuts[i].addEventListener('click',function(){var action=this.getAttribute('data-room-shortcut');if(action==='poll'){location.href='create-poll.html?id='+encodeURIComponent(roomId);return}var trigger=$('#room-composer-open');if(trigger)trigger.click();window.setTimeout(function(){var tool=document.querySelector('[data-fx-composer-action="'+(action==='photo'?'photo':'feeling')+'"]');if(tool)tool.click()},120)})}}
document.addEventListener('DOMContentLoaded',function(){style();start().catch(function(e){console.error('Room home enhancement failed',e);if(window.FX)FX.toast(e.message||'Room details could not be loaded')})},{once:true});
})();
