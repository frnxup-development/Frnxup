(() => {
  const $ = FX.qs;
  const cid = new URLSearchParams(location.search).get('id');
  const showArchivedConversations = new URLSearchParams(location.search).get('view') === 'archive';
  let selectedFriends = [];
  let selectedNames = new Map();
  let chatKind = 'dm';
  let replyTo = null;
  let realtimeChannel = null;
  let isGroupChat = false;

  const avatar = (name, url, extra = '') => url
    ? `<div class="avatar ${extra}"><img src="${FX.esc(url)}" alt=""></div>`
    : `<div class="avatar ${extra}">${FX.esc((name || 'F').trim().slice(0, 2).toUpperCase())}</div>`;

  async function friendIds() {
    const { data, error } = await FX.client.from('friendships')
      .select('user_a,user_b')
      .or(`user_a.eq.${FX.user.id},user_b.eq.${FX.user.id}`);
    if (error) throw error;
    return (data || []).map(row => row.user_a === FX.user.id ? row.user_b : row.user_a);
  }

  function renderSelected() {
    const host = $('#selected-friends');
    if (!host) return;
    host.innerHTML = selectedFriends.map(id => `<span class="selected-friend">${FX.esc(selectedNames.get(id) || 'Friend')}<button type="button" data-unselect-person="${id}" aria-label="Remove ${FX.esc(selectedNames.get(id) || 'friend')}">×</button></span>`).join('');
    if (!selectedFriends.length) host.innerHTML = `<small class="muted">${chatKind === 'dm' ? 'Select one friend to start a private conversation.' : 'Select friends to add to your private group.'}</small>`;
  }

  function renderFriendRows(rows) {
    const host = $('#chat-friend-results');
    host.innerHTML = rows.map(person => {
      const name = person.display_name || person.username || 'Frnxup member';
      const picked = selectedFriends.includes(person.id);
      return `<button type="button" class="chat-friend-row ${picked ? 'picked' : ''}" data-person="${person.id}">
        ${avatar(name, person.avatar_url, 'sm')}
        <span class="grow"><b>${FX.esc(name)}</b><small>@${FX.esc(person.username || 'member')}</small></span>
        <span class="friend-select-mark">${picked ? '✓' : '+'}</span>
      </button>`;
    }).join('');
    if (!rows.length) FXStates.empty(host, { title: 'No matching friends found', message: 'Try a different name or invite someone to Frnxup.' }); else FXStates.loaded(host);
  }

  async function searchFriends() {
    const host = $('#chat-friend-results');
    const q = $('#chat-friend-search').value.trim().replace(/[(),]/g, ' ');
    FXStates.loading(host, { title: 'Finding your friends', message: 'Searching your connections.' });
    try {
      const ids = await friendIds();
      if (!ids.length) {
        FXStates.empty(host, { title: 'Add friends to start a chat', message: 'Your friends will appear here when you have connections.' });
        return;
      }
      let query = FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name').limit(50);
      if (q) query = query.or(`username.ilike.%${q}%,display_name.ilike.%${q}%`);
      const { data, error } = await query;
      if (error) throw error;
      const rows = await Promise.all((data || []).map(async person => ({
        ...person,
        avatar_url: person.avatar_path ? await FX.mediaUrl(person.avatar_path) : ''
      })));
      rows.forEach(person => selectedNames.set(person.id, person.display_name || person.username));
      renderSelected();
      renderFriendRows(rows);
    } catch (error) {
      FXStates.fail(host, error, { retry: searchFriends });
    }
  }

  function setChatKind(kind) {
    chatKind = kind;
    selectedFriends = [];
    selectedNames.clear();
    FX.qsa('[data-chat-kind]').forEach(button => button.classList.toggle('active', button.dataset.chatKind === kind));
    $('#group-name-wrap').hidden = kind !== 'group';
    $('#start-dm').hidden = kind !== 'dm';
    $('#start-group').hidden = kind !== 'group';
    $('#group-name').value = '';
    renderSelected();
    searchFriends();
  }

  async function createChat(kind) {
    if (kind === 'dm' && selectedFriends.length !== 1) {
      FX.toast('Choose exactly one friend for a private conversation.');
      return;
    }
    if (kind === 'group' && selectedFriends.length < 1) {
      FX.toast('Choose at least one friend for the group.');
      return;
    }
    const title = kind === 'group' ? $('#group-name').value.trim() : null;
    if (kind === 'group' && !title) {
      FX.toast('Give your group a name.');
      $('#group-name').focus();
      return;
    }
    try {
      const { data, error } = await FX.client.rpc('create_conversation', {
        p_kind: kind,
        p_title: title,
        p_member_ids: selectedFriends
      });
      if (error) throw error;
      location.href = `chat.html?id=${encodeURIComponent(data)}`;
    } catch (error) {
      FX.toast(error.message);
    }
  }

  function setupSuggestionCarousel(root) {
    const section = root?.querySelector('.people-suggestions');
    const track = section?.querySelector('.suggestion-track');
    if (!section || !track) return;
    section.setAttribute('role', 'region');
    section.setAttribute('aria-roledescription', 'carousel');
    section.setAttribute('aria-label', 'People you may know');
    track.setAttribute('aria-label', 'Swipe left or right to browse suggested members');
    track.setAttribute('tabindex', '0');
  }

  async function loadSuggestions() {
    const { data, error } = await FX.client.rpc('frnxup_friend_suggestions', { p_limit: 8 });
    if (error || !data?.length) return '';
    const ids = data.map(person => person.id);
    const { data: profiles } = await FX.client.from('profiles').select('id,avatar_path').in('id', ids);
    const paths = new Map((profiles || []).map(profile => [profile.id, profile.avatar_path]));
    const rows = await Promise.all(data.map(async person => ({
      ...person,
      avatar_url: paths.get(person.id) ? await FX.mediaUrl(paths.get(person.id)) : ''
    })));
    return `<section class="people-suggestions">
      <div class="suggestions-heading"><h2>People you may know <span aria-label="Suggestions based on your network">i</span></h2><div class="suggestion-heading-actions"><a href="/Friends/suggestions.html" aria-label="See all suggestions">See all</a></div></div>
      <div class="suggestion-track-wrap"><div class="suggestion-track" tabindex="0" aria-label="Swipe left or right across the screen to browse suggested members">${rows.map(person => {
        const name = person.display_name || person.username || 'Frnxup member';
        const count = Number(person.mutual_count || person.mutual_friends || 0);
        return `<article class="suggestion-card" data-suggestion="${person.id}">
          <button class="suggestion-dismiss" data-dismiss-suggestion="${person.id}" type="button" aria-label="Hide suggestion">×</button>
          <a class="avatar suggestion-avatar" href="/Dashboard/profile.html?id=${encodeURIComponent(person.id)}" aria-label="View ${FX.esc(name)} profile"><span class="suggestion-avatar-fallback">${FX.esc(name.trim().slice(0, 2).toUpperCase())}</span>${person.avatar_url ? `<img src="${FX.esc(person.avatar_url)}" alt="${FX.esc(name)} profile picture" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</a>
          <b class="suggestion-name">${FX.esc(name)}</b>
          <small class="suggestion-mutual">${count} communal friend${count === 1 ? '' : 's'}</small>
          <button class="suggestion-add" data-add-person="${person.id}" type="button">＋ Add Friend</button>
        </article>`;
      }).join('')}</div></div>
    </section>`;
  }

  async function loadConversations() {
    const host = $('#conversation-list');
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
    const { data, error } = await FX.client.from('conversation_members')
      .select('conversation_id,joined_at,archived_at,conversations(id,kind,title,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
      .eq('user_id', FX.user.id);
    if (error) {
      FXStates.fail(host, error, { retry: loadConversations });
      return;
    }
    const byId = new Map();
    (data || []).filter(row => showArchivedConversations ? !!row.archived_at : !row.archived_at)
      .forEach(row => { if (row.conversations) byId.set(row.conversations.id, row.conversations); });
    const rows = [...byId.values()].filter(row => row.kind !== 'group' || FX.settings.groups_enabled !== false).sort((a, b) => new Date(b.last_message_at) - new Date(a.last_message_at));
    const ids = rows.map(row => row.id);
    let latest = new Map();
    if (ids.length) {
      const { data: messages,error:messagesError } = await FX.client.from('messages')
        .select('id,conversation_id,body,media_type,sender_id,created_at,deleted_at')
        .in('conversation_id', ids)
        .order('created_at', { ascending: false })
        .limit(Math.max(200, ids.length * 5));
      if(messagesError){FXStates.fail(host,messagesError,{retry:loadConversations,title:'Conversation previews could not be loaded'});return;}
      (messages || []).forEach(message => { if (!latest.has(message.conversation_id)) latest.set(message.conversation_id, message); });
    }
    const suggestionMarkup = showArchivedConversations ? '' : await loadSuggestions();
    const rendered = await Promise.all(rows.map(async conversation => {
      const peers = (conversation.conversation_members || []).filter(member => member.user_id !== FX.user.id);
      const name = conversation.title || peers.map(member => member.profiles?.display_name || member.profiles?.username).join(', ') || 'Private conversation';
      const first = peers[0]?.profiles;
      const avatarUrl = conversation.kind === 'dm' && first?.avatar_path ? await FX.mediaUrl(first.avatar_path) : '';
      const message = latest.get(conversation.id);
      const preview = message ? (message.deleted_at ? 'Message deleted' : message.body || (message.media_type ? 'Shared a file' : 'New message')) : 'Start a conversation';
      const stamp = message?.created_at || conversation.last_message_at;
      const groupCount = (conversation.conversation_members || []).length;
      const link = `<a class="message-row" data-conversation-row href="chat.html?id=${encodeURIComponent(conversation.id)}">
        ${avatar(conversation.kind === 'group' ? 'G' : name, avatarUrl, 'message-avatar')}
        <span class="message-row-copy"><b>${FX.esc(name)}</b><small>${conversation.kind === 'group' ? `Group chat · ${groupCount} members` : 'One-to-one message'}</small><span>${FX.esc(preview)}</span></span>
        <time>${FX.esc(FX.relative(stamp))}</time>
      </a>`;
      return showArchivedConversations
        ? `<div class="fx-archived-conversation-row">${link}<button type="button" class="fx-restore-conversation" data-restore-conversation="${conversation.id}">Restore</button></div>`
        : link;
    }));
    if (rendered.length) {
      host.innerHTML = showArchivedConversations ? rendered.join('') : rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join(''); FXStates.loaded(host);
    } else {
      FXStates.empty(host, showArchivedConversations
        ? { title: 'No archived messages', message: 'Conversations you archive will appear here. You can restore them at any time.' }
        : { title: 'No conversations yet', message: 'Start a private message with a friend or create a group chat.' });
    }
    setupSuggestionCarousel(host);
  }

  async function addFriend(id, button) {
    button.disabled = true;
    try {
      const { error } = await FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id });
      if (error) throw error;
      button.textContent = 'Request sent';
      button.classList.add('sent');
      FX.toast('Friend request sent.');
    } catch (error) {
      button.disabled = false;
      FX.toast(error.message);
    }
  }

  async function loadChat() {
    const chatHost=$('#chat-messages');if(chatHost?.dataset.fxHasContent!=='true')FXStates.loading(chatHost,{title:'Opening conversation',message:'Checking this conversation and its members.'});
    const { data: conversation, error } = await FX.client.from('conversations')
      .select('id,kind,title,created_by,conversation_members(user_id,role,archived_at,profiles(username,display_name,avatar_path))')
      .eq('id', cid).single();
    if (error) {
      FXStates.fail($('#chat-messages'), error, { retry: loadChat });
      return;
    }
    if (conversation.kind === 'group' && FX.settings.groups_enabled === false) {
      FXStates.render($('#chat-messages'),'unavailable',{title:'Group chats are temporarily disabled',message:'Frnxup administrators have temporarily turned off group conversations.'});
      $('#message-input').disabled = true;
      $('#send-message').disabled = true;
      $('#group-tools').hidden = true;
      return;
    }
    const members = conversation.conversation_members || [];
    isGroupChat = conversation.kind === 'group';
    const peers = members.filter(member => member.user_id !== FX.user.id);
    const names = peers.map(member => member.profiles?.display_name || member.profiles?.username).filter(Boolean);
    $('#chat-title').textContent = conversation.title || names.join(', ') || 'Private chat';
    $('#chat-subtitle').textContent = conversation.kind === 'group' ? `Group conversation · ${members.length} members` : 'One-to-one conversation';
    const chatCard = $('#chat-card');
    chatCard?.classList.toggle('is-group', conversation.kind === 'group');
    chatCard?.classList.toggle('is-direct', conversation.kind !== 'group');
    const primaryPeer = peers[0];
    const peerProfile = primaryPeer?.profiles;
    const chatAvatar = $('#chat-avatar');
    if (chatAvatar) {
      const peerAvatarUrl = peerProfile?.avatar_path ? await FX.mediaUrl(peerProfile.avatar_path) : '';
      chatAvatar.src = peerAvatarUrl || '/Asset/frnxup-default-avatar.jpg';
      chatAvatar.alt = `${peerProfile?.display_name || peerProfile?.username || 'Frnxup member'} profile picture`;
      chatAvatar.onerror = () => { chatAvatar.onerror = null; chatAvatar.src = '/Asset/frnxup-default-avatar.jpg'; };
    }
    const viewProfile = $('#chat-view-profile');
    if (viewProfile) {
      viewProfile.hidden = !primaryPeer?.user_id || conversation.kind === 'group';
      if (primaryPeer?.user_id) viewProfile.href = `/Dashboard/profile.html?id=${encodeURIComponent(primaryPeer.user_id)}`;
    }
    $('#chat-call-actions').hidden = conversation.kind === 'group';
    $('#chat-settings-context').textContent = conversation.kind === 'group' ? `Private group · ${members.length} members` : 'Private one-to-one conversation';
    const myMembership = members.find(member => member.user_id === FX.user.id);
    const archiveAction = $('#chat-archive-action');
    if (archiveAction) archiveAction.textContent = myMembership?.archived_at ? 'Restore from archive' : 'Archive';
    const manager = myMembership?.role === 'admin' || conversation.created_by === FX.user.id;
    if (conversation.kind === 'group') {
      $('#group-tools').hidden = false;
      $('#group-add-member').hidden = !manager;
      $('#group-open-comments').hidden = false;
      $('#group-members').innerHTML = members.map(member => `<span class="tag">${FX.esc(member.profiles?.display_name || member.profiles?.username || 'Member')}${manager && member.user_id !== conversation.created_by ? ` <button data-group-remove="${member.user_id}" aria-label="Remove member">×</button>` : ''}</span>`).join('');
    } else {
      $('#group-tools').hidden = true;
      $('#group-open-comments').hidden = true;
    }
    await loadMessages();
    if (!realtimeChannel) {
      realtimeChannel = FX.client.channel(`frnxup-chat-${cid}`).on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${cid}`
      }, () => loadMessages()).subscribe();
    }
  }

  function renderMessageBody(value) {
    const safeText = FX.esc(String(value || ''));
    return safeText.replace(/(\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/g,
      link => `<a class="message-challenge-link" href="${link}">${link}</a>`);
  }

  function messageFileName(path) {
    const raw = String(path || '').split('/').pop() || 'Document';
    try { return decodeURIComponent(raw).replace(/^\d+-[a-f0-9-]+\./i, 'Attachment.'); }
    catch (_) { return raw; }
  }

  async function loadMessages() {
    const host = $('#chat-messages');
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
    const { data, error } = await FX.client.from('messages')
      .select('id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,system_label,system_card,profiles!messages_sender_id_fkey(username,display_name),message_receipts(user_id,read_at)')
      .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500);
    if (error) {
      FXStates.fail(host, error, { retry: loadMessages });
      return;
    }
    const urls = await Promise.all((data || []).map(message => FX.mediaUrl(message.media_path)));
    const messageMap = new Map((data || []).map(message => [message.id, message]));
    if (!(data || []).length) { FXStates.empty(host, { title: 'Start the conversation', message: 'There are no messages in this chat yet.' }); return; }
    host.innerHTML = (data || []).map((message, index) => {
      const own = message.sender_id === FX.user.id;
      const text = message.deleted_at ? 'This message was deleted' : message.body;
      const seen = (message.message_receipts || []).filter(receipt => receipt.read_at).length;
      const reply = message.reply_to ? messageMap.get(message.reply_to) : null;
      const author = message.system_label || message.profiles?.display_name || message.profiles?.username || 'Member';
      const rawCard=message.system_card&&typeof message.system_card==='object'?message.system_card:null;
      const cardUrl=value=>{const u=String(value||'');return u.startsWith('/Asset/celebrations/')||/^https:\/\//i.test(u)?u:''};
      let celebrationAnimations=true;try{celebrationAnimations=JSON.parse(localStorage.getItem('frnxup:celebrations:v1')||'{"event_animations_enabled":true}').event_animations_enabled!==false;}catch(_){}
      const cardMedia=rawCard?(celebrationAnimations?(cardUrl(rawCard.animation_url)||cardUrl(rawCard.image_url)):cardUrl(rawCard.image_url)):'';
      const cardHtml=rawCard?`<div class="fx-system-card" style="--card-accent:${FX.esc(/^#[0-9A-Fa-f]{6}$/.test(rawCard.accent||'')?rawCard.accent:'#76519B')}"><div class="fx-system-label">${FX.esc(message.system_label||'Frnxup Celebration')}</div>${cardMedia?`<img src="${cardMedia}" alt="${FX.esc(rawCard.title||'Celebration greeting')}" loading="lazy">`:''}<h4>${FX.esc(rawCard.emoji||'🎉')} ${FX.esc(rawCard.title||'A special greeting')}</h4><p>${FX.esc(rawCard.body||text||'')}</p></div>`:'';
      return `<article class="message-bubble ${own ? 'mine' : ''} ${rawCard?'fx-message-card-bubble':''}" style="align-self:${own ? 'flex-end' : 'flex-start'}">
        ${!rawCard?`<b class="message-author">${FX.esc(own ? 'You' : author)}</b>`:''}
        ${reply ? `<small class="message-reply-preview">↳ ${FX.esc(reply.body || 'Attachment')}</small>` : ''}
        ${cardHtml || (text ? `<div class="message-body">${renderMessageBody(text)}</div>` : '')}
        ${urls[index] ? (message.media_type === 'video' ? `<video src="${FX.esc(urls[index])}" controls playsinline></video>` : message.media_type === 'audio' ? `<audio src="${FX.esc(urls[index])}" controls></audio>` : message.media_type === 'document' ? `<a class="fx-chat-document" href="${FX.esc(urls[index])}" target="_blank" rel="noopener" download><span class="fx-chat-document-icon" aria-hidden="true">↧</span><span><b>${FX.esc(messageFileName(message.media_path))}</b><small>Open document</small></span></a>` : `<img src="${FX.esc(urls[index])}" alt="Message attachment" loading="lazy">`) : ''}
        <small class="message-time">${FX.esc(FX.relative(message.created_at))} ${message.edited_at ? '· edited' : ''} ${own && seen ? `· Seen by ${seen}` : ''}</small>
        ${!message.deleted_at&&!rawCard ? `<div class="msg-tools"><button data-reply="${message.id}" data-name="${FX.esc(author)}">Reply</button>${own ? `<button data-edit="${message.id}">Edit</button><button data-delete="${message.id}">Delete</button>` : `<button data-report-message="${message.id}">Report</button>`}</div>` : ''}
      </article>`;
    }).join('') || '<div class="empty">Start the conversation.</div>';
    host.scrollTop = host.scrollHeight;
    const unread = (data || []).filter(message => message.sender_id !== FX.user.id && !(message.message_receipts || []).some(receipt => receipt.user_id === FX.user.id && receipt.read_at));
    if (unread.length) {
      await FX.client.from('message_receipts').upsert(unread.map(message => ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() })), { onConflict: 'message_id,user_id' });
    }
  }

  function messageMediaType(file) {
    const type = String(file?.type || '').toLowerCase();
    const name = String(file?.name || '').toLowerCase();
    if (type.startsWith('video/') || /\.(mp4|mov|webm|m4v|3gp)$/i.test(name)) return 'video';
    if (type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|ogg|oga|opus)$/i.test(name)) return 'audio';
    if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(name)) return 'image';
    if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|csv|odt|ods|odp)$/i.test(name)) return 'document';
    throw new Error('Choose an image, video, audio file, GIF or supported document.');
  }

  async function sendMessage(overrideFile = null) {
    const input = $('#message-input');
    const fileInput = $('#message-file');
    if (!input) {
      FX.toast('The message composer is unavailable. Refresh the conversation and try again.');
      return;
    }
    const body = input.value.trim();
    const file = overrideFile || fileInput?.files?.[0] || null;
    if (!body && !file) return;
    try {
      let path = null;
      let type = null;
      if (file) {
        type = messageMediaType(file);
        path = await FX.upload(file, 'messages');
      }
      const { error } = await FX.client.from('messages').insert({
        conversation_id: cid, sender_id: FX.user.id, body, media_path: path, media_type: type, reply_to: replyTo
      });
      if (error) throw error;

      // The composer markup can differ between cached and current page versions.
      // Sending must remain successful even when an optional preview element is absent.
      input.value = '';
      input.style.height = '';
      if (fileInput) fileInput.value = '';
      const attachmentPreview = $('#message-attachment-preview');
      const attachmentName = $('#message-attachment-name');
      const replyContext = $('#reply-context');
      if (attachmentPreview) attachmentPreview.hidden = true;
      if (attachmentName) attachmentName.textContent = '';
      if (replyContext) {
        replyContext.textContent = '';
        replyContext.classList.remove('is-visible');
      }
      replyTo = null;
      await loadMessages();
    } catch (error) {
      FX.toast(error.message || 'Your message could not be sent. Please try again.');
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    try { await FX.loadUser(); } catch(initError) { const host=$('#conversation-list')||$('#chat-messages');if(host)FXStates.fail(host,initError,{retry:()=>location.reload(),title:'Messaging could not be initialized'});return; }
    if (!FX.user) {
      const next = encodeURIComponent(location.pathname + location.search);
      const host=$('#conversation-list')||$('#chat-messages');
      if(host)FXStates.render(host,'auth',{title:'Sign in to view messages',message:'Your conversations and message history are available after you sign in.',href:`/Auth/index.html?next=${next}`});
      return;
    }
    if (FX.settings.messaging_enabled === false) {
      const host=$('#conversation-list')||$('#chat-messages');if(host)FXStates.render(host,'unavailable',{title:'Messaging is temporarily disabled',message:'Frnxup administrators have temporarily turned off messaging.'});
      return;
    }

    if ($('#conversation-list')) {
      if (showArchivedConversations) {
        const title = document.querySelector('.messages-titlebar h1');
        if (title) title.textContent = 'Archived messages';
        const newChatButton = $('#new-chat');
        if (newChatButton) newChatButton.hidden = true;
        const archiveLink = $('#messages-archive-link');
        if (archiveLink) archiveLink.hidden = true;
        const inboxLink = $('#messages-inbox-link');
        if (inboxLink) inboxLink.hidden = false;
        const requestLink = document.querySelector('.fx-message-requests-link');
        if (requestLink) requestLink.hidden = true;
        const roomLink = document.querySelector('.fx-message-requests-link + .room-chat-link');
        if (roomLink) roomLink.hidden = true;
      }
      await loadConversations();
      $('#new-chat').addEventListener('click', () => {
        $('#chat-modal').classList.add('open');
        setChatKind('dm');
        $('#chat-friend-search').focus();
      });
      $('#close-chat-modal').addEventListener('click', () => $('#chat-modal').classList.remove('open'));
      $('#chat-modal').addEventListener('click', event => { if (event.target.id === 'chat-modal') $('#chat-modal').classList.remove('open'); });
      FX.qsa('[data-chat-kind]').forEach(button => { if(button.dataset.chatKind==='group' && FX.settings.groups_enabled===false){button.disabled=true;button.title='Group chats are temporarily disabled by administrators.';} button.addEventListener('click', () => {if(!button.disabled)setChatKind(button.dataset.chatKind);}); });
      $('#chat-friend-search').addEventListener('input', searchFriends);
      $('#chat-friend-results').addEventListener('click', event => {
        const button = event.target.closest('[data-person]');
        if (!button) return;
        const id = button.dataset.person;
        const name = button.querySelector('.grow b')?.textContent || 'Friend';
        if (selectedFriends.includes(id)) selectedFriends = selectedFriends.filter(value => value !== id);
        else if (chatKind === 'dm') selectedFriends = [id];
        else if (selectedFriends.length < 49) selectedFriends.push(id);
        selectedNames.set(id, name);
        renderSelected();
        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(row => {
          const selected = selectedFriends.includes(row.dataset.person);
          row.classList.toggle('picked', selected);
          row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
        });
      });
      $('#selected-friends').addEventListener('click', event => {
        const button = event.target.closest('[data-unselect-person]');
        if (!button) return;
        selectedFriends = selectedFriends.filter(id => id !== button.dataset.unselectPerson);
        renderSelected();
        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(row => {
          const selected = selectedFriends.includes(row.dataset.person);
          row.classList.toggle('picked', selected);
          row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
        });
      });
      $('#start-dm').addEventListener('click', () => createChat('dm'));
      $('#start-group').addEventListener('click', () => createChat('group'));
      $('#toggle-chat-search').addEventListener('click', () => {
        const wrap = $('#chat-search-wrap');
        wrap.hidden = !wrap.hidden;
        if (!wrap.hidden) $('#chat-search').focus();
        else $('#chat-search').value = '';
        document.querySelectorAll('[data-conversation-row]').forEach(row => row.hidden = false);
      });
      $('#chat-search').addEventListener('input', event => {
        const q = event.target.value.toLowerCase();
        document.querySelectorAll('[data-conversation-row]').forEach(row => row.hidden = !row.textContent.toLowerCase().includes(q));
      });
      $('#conversation-list').addEventListener('click', async event => {
        const restore = event.target.closest('[data-restore-conversation]');
        if (restore) {
          restore.disabled = true;
          try {
            const { error } = await FX.client.from('conversation_members').update({ archived_at: null }).eq('conversation_id', restore.dataset.restoreConversation).eq('user_id', FX.user.id);
            if (error) throw error;
            FX.toast('Conversation restored to your inbox.');
            await loadConversations();
          } catch (error) { restore.disabled = false; FX.toast(error.message || 'Could not restore this conversation.'); }
          return;
        }
        const add = event.target.closest('[data-add-person]');
        if (add) {
          event.preventDefault();
          await addFriend(add.dataset.addPerson, add);
          return;
        }
        const dismiss = event.target.closest('[data-dismiss-suggestion]');
        if (dismiss) {
          const card = dismiss.closest('.suggestion-card');
          card?.remove();
          return;
        }
      });
      return;
    }

    if ($('#chat-messages')) {
      if (!cid) return FX.toast('Conversation not specified.');
      await loadChat();
      $('#send-message').addEventListener('click', () => sendMessage());
      const messageFile = $('#message-file');
      const attachmentPreview = $('#message-attachment-preview');
      const attachmentName = $('#message-attachment-name');
      const attachActions = {
        all: 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
        image: 'image/*', camera: 'image/*',
        document: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.odt,.ods,.odp',
        gif: 'image/gif,.gif'
      };
      $('.fx-chat-compose-tools')?.addEventListener('click', event => {
        const action = event.target.closest('[data-chat-attach]');
        if (!action) return;
        const kind = action.dataset.chatAttach;
        if (!messageFile) return;
        messageFile.accept = attachActions[kind] || attachActions.all;
        if (kind === 'camera') messageFile.setAttribute('capture', 'environment');
        else messageFile.removeAttribute('capture');
        messageFile.value = '';
        messageFile.click();
      });
      messageFile?.addEventListener('change', () => {
        const file = messageFile.files?.[0];
        if (!file) { if (attachmentPreview) attachmentPreview.hidden = true; return; }
        if (attachmentName) attachmentName.textContent = file.name || 'Selected attachment';
        if (attachmentPreview) attachmentPreview.hidden = false;
      });
      $('#clear-message-attachment')?.addEventListener('click', () => {
        if (messageFile) messageFile.value = '';
        if (attachmentName) attachmentName.textContent = '';
        if (attachmentPreview) attachmentPreview.hidden = true;
      });
      $('#message-input').addEventListener('input', () => {
        const input = $('#message-input');
        input.style.height = 'auto';
        input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
      });
      $('#chat-voice-call').addEventListener('click', () => FX.toast('Voice calling is not available in this Frnxup build yet.'));
      $('#chat-video-call').addEventListener('click', () => FX.toast('Video calling is not available in this Frnxup build yet.'));
      $('#chat-settings-trigger')?.addEventListener('click', () => {
        const menu = $('#chat-settings-menu');
        const trigger = $('#chat-settings-trigger');
        if (!menu || !trigger) return;
        menu.hidden = !menu.hidden;
        trigger.setAttribute('aria-expanded', String(!menu.hidden));
      });
      $('#chat-settings-menu')?.addEventListener('click', async event => {
        const action = event.target.closest('[data-chat-action]');
        if (!action) return;
        const menu = $('#chat-settings-menu');
        if (menu) menu.hidden = true;
        $('#chat-settings-trigger')?.setAttribute('aria-expanded', 'false');
        if (action.dataset.chatAction === 'archive') {
          action.disabled = true;
          try {
            const { data: membership, error: lookupError } = await FX.client.from('conversation_members').select('archived_at').eq('conversation_id', cid).eq('user_id', FX.user.id).maybeSingle();
            if (lookupError) throw lookupError;
            const restoring = !!membership?.archived_at;
            const { error } = await FX.client.from('conversation_members').update({ archived_at: restoring ? null : new Date().toISOString() }).eq('conversation_id', cid).eq('user_id', FX.user.id);
            if (error) throw error;
            FX.toast(restoring ? 'Conversation restored to your inbox.' : 'Conversation moved to Archive.');
            location.href = restoring ? '/Messages/index.html' : '/Messages/index.html?view=archive';
          } catch (error) { action.disabled = false; FX.toast(error.message || 'Could not update the conversation archive.'); }
          return;
        }
        if (action.dataset.chatAction === 'report') {
          const messages = $('#chat-messages');
          messages?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const firstReport = messages?.querySelector('[data-report-message]');
          firstReport?.focus();
          FX.toast(firstReport ? 'Choose Report beside the message you want Frnxup to review.' : 'There are no messages from the other participant to report.');
        }
      });
      document.addEventListener('click', event => {
        if (event.target.closest('#chat-settings-trigger') || event.target.closest('#chat-settings-menu')) return;
        $('#chat-settings-menu').hidden = true;
        $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          $('#chat-settings-menu').hidden = true;
          $('#chat-settings-trigger').setAttribute('aria-expanded', 'false');
        }
      });
      $('#group-open-comments')?.addEventListener('click', () => {
        if (!isGroupChat) return;
        if (!window.FrnxupComments) return FX.toast('Comments are unavailable. Refresh and try again.');
        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Group chat comments' });
      });
      $('#group-add-member')?.addEventListener('click', async () => {
        const username = await window.FrnxupPrompts.prompt('Enter the exact username of your Frnxup friend to add');
        if (!username) return;
        try {
          const { data: profile, error: profileError } = await FX.client.from('profiles').select('id').ilike('username', username.replace(/^@/, '')).maybeSingle();
          if (profileError || !profile) throw new Error('Friend not found or profile is not visible.');
          const { error } = await FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: profile.id, p_action: 'add' });
          if (error) throw error;
          FX.toast('Friend added to the group.');
          loadChat();
        } catch (error) { FX.toast(error.message); }
      });
      $('#group-members')?.addEventListener('click', async event => {
        const button = event.target.closest('[data-group-remove]');
        if (!button || !await window.FrnxupPrompts.confirm('Remove this member from the group?')) return;
        const { error } = await FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: button.dataset.groupRemove, p_action: 'remove' });
        if (error) FX.toast(error.message);
        else { FX.toast('Group member removed.'); loadChat(); }
      });
      $('#chat-messages').addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        try {
          if (button.dataset.reply) {
            replyTo = button.dataset.reply;
            const replyContext = $('#reply-context');
            if (replyContext) {
              replyContext.textContent = `Replying to ${button.dataset.name || 'member'} · tap to cancel`;
              replyContext.classList.add('is-visible');
              replyContext.onclick = () => { replyTo = null; replyContext.textContent = ''; replyContext.classList.remove('is-visible'); };
            }
            $('#message-input')?.focus();
          }
          if (button.dataset.reportMessage) {
            const reason = await window.FrnxupPrompts.prompt('Tell Frnxup why you are reporting this message.');
            if (!reason || reason.trim().length < 3) return;
            const { error } = await FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'message', target_id: button.dataset.reportMessage, reason: reason.trim() });
            if (error) throw error;
            FX.toast('Message reported. Frnxup will review it.');
          }
          if (button.dataset.edit) {
            const next = await window.FrnxupPrompts.prompt('Edit your message');
            if (next === null || !next.trim()) return;
            const { error } = await FX.client.from('messages').update({ body: next.trim(), edited_at: new Date().toISOString() }).eq('id', button.dataset.edit).eq('sender_id', FX.user.id);
            if (error) throw error;
            loadMessages();
          }
          if (button.dataset.delete) {
            if (!await window.FrnxupPrompts.confirm('Delete this message?')) return;
            const { error } = await FX.client.from('messages').update({ body: 'Message deleted', deleted_at: new Date().toISOString() }).eq('id', button.dataset.delete).eq('sender_id', FX.user.id);
            if (error) throw error;
            loadMessages();
          }
        } catch (error) { FX.toast(error.message); }
      });
      let recorder = null;
      let voiceChunks = [];
      $('#record-voice')?.addEventListener('click', async () => {
        const voiceButton = $('#record-voice');
        try {
          if (recorder?.state === 'recording') {
            recorder.stop();
            voiceButton.classList.remove('is-recording');
            voiceButton.setAttribute('aria-label', 'Record voice message');
            voiceButton.title = 'Record voice message';
            return;
          }
          if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
            FX.toast('Voice recording requires microphone access in a secure browser.');
            return;
          }
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          recorder = new MediaRecorder(stream);
          voiceChunks = [];
          recorder.ondataavailable = event => { if (event.data.size) voiceChunks.push(event.data); };
          recorder.onstop = () => {
            const blob = new Blob(voiceChunks, { type: recorder.mimeType || 'audio/webm' });
            const file = new File([blob], `voice-${Date.now()}.webm`, { type: blob.type });
            stream.getTracks().forEach(track => track.stop());
            sendMessage(file);
          };
          recorder.start();
          voiceButton.classList.add('is-recording');
          voiceButton.setAttribute('aria-label', 'Stop recording and send voice message');
          voiceButton.title = 'Stop recording and send';
        } catch (_) {
          FX.toast('Microphone permission is unavailable on this device or browser.');
        }
      });
      $('#message-input').addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
      });
    }
  });
})();
