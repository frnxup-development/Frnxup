(() => {
  const $ = FX.qs;
  const cid = new URLSearchParams(location.search).get('id');
  let selectedFriends = [];
  let selectedNames = new Map();
  let chatKind = 'dm';
  let replyTo = null;
  let realtimeChannel = null;
  let isGroupChat = false;

  const avatar = (name, url, extra = '') => url
    ? `<div class="avatar ${extra}"><img src="${FX.esc(url)}" alt=""></div>`
    : `<div class="avatar ${extra}">${FX.esc((name || 'F').trim().slice(0, 2).toUpperCase())}</div>`;

  const EDU_CHALLENGE_CARD_MARKER = '[[EDU_AFRIKA_CHALLENGE_CARD_V1]]';

  function parseEduChallengeCard(body) {
    if (typeof body !== 'string' || !body.startsWith(EDU_CHALLENGE_CARD_MARKER)) return null;
    try {
      const payload = JSON.parse(body.slice(EDU_CHALLENGE_CARD_MARKER.length).trim());
      if (payload?.version !== 1 || !/^AFRK-[0-9]{4}-[0-9]{4}$/.test(payload.challengeCode || '') || !payload.recipientId) return null;
      return payload;
    } catch (_) { return null; }
  }

  function eduChallengeAvatar(profile, role) {
    const name = profile?.display_name || profile?.username || (role === 'challenger' ? 'Challenger' : 'Student');
    const url = profile?.avatarUrl || '';
    return url
      ? `<div class="edu-challenge-dm-avatar"><img src="${FX.esc(url)}" alt="${FX.esc(name)}" loading="lazy"></div>`
      : `<div class="edu-challenge-dm-avatar is-fallback" aria-label="EDU-AFRIKA student avatar"><span>🎓</span><small>${FX.esc((name.trim()[0] || 'E').toUpperCase())}</small></div>`;
  }

  function renderEduChallengeCard(payload, message, profiles) {
    const challenger = profiles.get(message.sender_id) || message.profiles || {};
    const opponent = profiles.get(payload.recipientId) || {};
    const challengerName = challenger.display_name || challenger.username || 'EDU-AFRIKA Challenger';
    const opponentName = opponent.display_name || opponent.username || 'Your Frnxup friend';
    const code = payload.challengeCode;
    const arenaUrl = `/Edu-Afrika/challenges.html?code=${encodeURIComponent(code)}`;
    const exam = String(payload.examCode || 'EDU-AFRIKA').replace(/[^A-Za-z0-9 _-]/g, '').slice(0, 48) || 'EDU-AFRIKA';
    const questions = Math.max(1, Math.min(500, Number(payload.questionCount) || 0));
    const minutes = Math.max(1, Math.min(360, Number(payload.durationMinutes) || 0));
    return `<section class="edu-challenge-dm-card" aria-label="EDU-AFRIKA instant competition invitation">
      <div class="edu-challenge-dm-topline"><span class="edu-challenge-dm-brand-mark">⚔</span><span>EDU-AFRIKA</span><b>INSTANT CHALLENGE</b></div>
      <div class="edu-challenge-dm-headline"><span>YOUR NEXT ACADEMIC SHOWDOWN</span><strong>Ready to compete?</strong><small>A Frnxup friend has challenged you to a live quiz battle.</small></div>
      <div class="edu-challenge-dm-players">
        <div class="edu-challenge-dm-player">${eduChallengeAvatar(challenger, 'challenger')}<b>${FX.esc(challengerName)}</b><small>CHALLENGER</small></div>
        <div class="edu-challenge-dm-versus">VS</div>
        <div class="edu-challenge-dm-player">${eduChallengeAvatar(opponent, 'opponent')}<b>${FX.esc(opponentName)}</b><small>YOU · OPPONENT</small></div>
      </div>
      <div class="edu-challenge-dm-details"><div><small>EXAMINATION</small><b>${FX.esc(exam)}</b></div><div><small>QUESTION COUNT</small><b>${questions} questions</b></div><div><small>COUNTDOWN</small><b>${minutes} minutes</b></div></div>
      <div class="edu-challenge-dm-code"><div><small>YOUR PRIVATE CHALLENGE CODE</small><strong>${FX.esc(code)}</strong></div><button type="button" data-copy-edu-challenge-code="${FX.esc(code)}">Copy code</button></div>
      <a class="edu-challenge-dm-cta" href="${arenaUrl}">Open Challenge Arena <span aria-hidden="true">→</span></a>
      <p class="edu-challenge-dm-footnote">Open the Arena, sign in to EDU-AFRIKA, enter this code and accept to start the shared countdown. Only the invited student can use this code.</p>
    </section>`;
  }

  function messagePreview(message) {
    if (!message) return 'Start a conversation';
    if (message.deleted_at) return 'Message deleted';
    if (parseEduChallengeCard(message.body)) return '⚔️ EDU-AFRIKA instant competition invitation';
    return message.body || (message.media_type ? 'Shared a file' : 'New message');
  }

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
    const previous = section?.querySelector('[data-suggestion-scroll="prev"]');
    const next = section?.querySelector('[data-suggestion-scroll="next"]');
    if (!section || !track || !previous || !next || track.dataset.carouselReady === 'true') return;

    const cards = () => Array.from(track.querySelectorAll('.suggestion-card'));
    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const reducedMotion = () => Boolean(motionPreference?.matches);
    let autoplayTimer = null;
    let resumeTimer = null;
    let hovering = false;
    let focused = false;
    let interacting = false;
    let pageVisible = !document.hidden;

    track.dataset.carouselReady = 'true';
    section.setAttribute('role', 'region');
    section.setAttribute('aria-roledescription', 'carousel');
    section.setAttribute('aria-label', 'People you may know');
    track.setAttribute('aria-live', 'off');

    function maxScroll() {
      return Math.max(0, track.scrollWidth - track.clientWidth);
    }

    function updateControls() {
      const canMove = cards().length > 1 && maxScroll() > 2;
      previous.disabled = !canMove;
      next.disabled = !canMove;
      previous.setAttribute('aria-disabled', String(!canMove));
      next.setAttribute('aria-disabled', String(!canMove));
      section.classList.toggle('suggestions-can-slide', canMove);
    }

    function move(direction, automatic = false) {
      const list = cards();
      const maximum = maxScroll();
      if (list.length < 2 || maximum <= 2) {
        updateControls();
        return;
      }
      const firstCard = list[0];
      const cardWidth = firstCard?.getBoundingClientRect().width || 270;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 13;
      const step = cardWidth + gap;
      const current = Math.max(0, track.scrollLeft);
      let target;
      if (direction > 0) target = current >= maximum - 3 ? 0 : Math.min(maximum, current + step);
      else target = current <= 3 ? maximum : Math.max(0, current - step);
      track.scrollTo({ left: target, behavior: reducedMotion() ? 'auto' : 'smooth' });
      if (automatic) track.setAttribute('aria-label', 'People you may know. Automatically showing suggested members.');
    }

    function clearAutoplay() {
      if (autoplayTimer) window.clearTimeout(autoplayTimer);
      autoplayTimer = null;
    }

    function canAutoplay() {
      return !reducedMotion() && pageVisible && !hovering && !focused && !interacting && cards().length > 1 && maxScroll() > 2;
    }

    function scheduleAutoplay(delay = 4300) {
      clearAutoplay();
      if (!canAutoplay()) return;
      autoplayTimer = window.setTimeout(() => {
        if (!canAutoplay()) return;
        move(1, true);
        scheduleAutoplay(4300);
      }, delay);
    }

    function pauseForInteraction() {
      interacting = true;
      clearAutoplay();
      if (resumeTimer) window.clearTimeout(resumeTimer);
    }

    function resumeAfterInteraction() {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        interacting = false;
        scheduleAutoplay(1800);
      }, 7000);
    }

    previous.addEventListener('click', () => { move(-1); scheduleAutoplay(6500); });
    next.addEventListener('click', () => { move(1); scheduleAutoplay(6500); });
    track.addEventListener('scroll', updateControls, { passive: true });
    section.addEventListener('mouseenter', () => { hovering = true; clearAutoplay(); });
    section.addEventListener('mouseleave', () => { hovering = false; scheduleAutoplay(1800); });
    section.addEventListener('focusin', () => { focused = true; clearAutoplay(); });
    section.addEventListener('focusout', () => {
      window.setTimeout(() => {
        focused = section.contains(document.activeElement);
        if (!focused) scheduleAutoplay(2500);
      }, 0);
    });
    section.addEventListener('touchstart', pauseForInteraction, { passive: true });
    section.addEventListener('touchend', resumeAfterInteraction, { passive: true });
    section.addEventListener('touchcancel', resumeAfterInteraction, { passive: true });
    section.addEventListener('pointerdown', pauseForInteraction, { passive: true });
    section.addEventListener('pointerup', resumeAfterInteraction, { passive: true });
    document.addEventListener('visibilitychange', () => {
      pageVisible = !document.hidden;
      if (pageVisible) scheduleAutoplay(1800);
      else clearAutoplay();
    });
    motionPreference?.addEventListener?.('change', () => {
      if (reducedMotion()) clearAutoplay();
      else scheduleAutoplay(1800);
    });

    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(updateControls);
      observer.observe(track);
      observer.observe(section);
    } else {
      window.addEventListener('resize', updateControls, { passive: true });
    }
    window.requestAnimationFrame(() => {
      updateControls();
      scheduleAutoplay(4300);
    });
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
      <div class="suggestions-heading"><h2>People you may know <span aria-label="Suggestions based on your network">i</span></h2><div class="suggestion-heading-actions"><a href="/Friends/suggestions.html" aria-label="See all suggestions">See all</a><button type="button" data-suggestion-scroll="prev" aria-label="Show previous people" title="Previous people">‹</button><button type="button" data-suggestion-scroll="next" aria-label="Show next people" title="Next people">›</button></div></div>
      <div class="suggestion-track-wrap"><div class="suggestion-track" tabindex="0" aria-label="Swipe or scroll horizontally to see suggested members">${rows.map(person => {
        const name = person.display_name || person.username || 'Frnxup member';
        const count = Number(person.mutual_count || person.mutual_friends || 0);
        return `<article class="suggestion-card" data-suggestion="${person.id}">
          <button class="suggestion-dismiss" data-dismiss-suggestion="${person.id}" type="button" aria-label="Hide suggestion">×</button>
          <a class="avatar suggestion-avatar" href="/Dashboard/profile.html?id=${encodeURIComponent(person.id)}" aria-label="View ${FX.esc(name)} profile"><span class="suggestion-avatar-fallback">${FX.esc(name.trim().slice(0, 2).toUpperCase())}</span>${person.avatar_url ? `<img src="${FX.esc(person.avatar_url)}" alt="${FX.esc(name)} profile picture" loading="lazy" decoding="async" onerror="this.remove()">` : ''}</a>
          <b class="suggestion-name">${FX.esc(name)}</b>
          <small class="suggestion-mutual">${count} mutual friend${count === 1 ? '' : 's'}</small>
          <button class="suggestion-add" data-add-person="${person.id}" type="button">＋ Add Friend</button>
        </article>`;
      }).join('')}</div></div>
    </section>`;
  }

  async function loadConversations() {
    const host = $('#conversation-list');
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
    const { data, error } = await FX.client.from('conversation_members')
      .select('conversation_id,joined_at,conversations(id,kind,title,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
      .eq('user_id', FX.user.id);
    if (error) {
      FXStates.fail(host, error, { retry: loadConversations });
      return;
    }
    const byId = new Map();
    (data || []).forEach(row => { if (row.conversations) byId.set(row.conversations.id, row.conversations); });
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
    const suggestionMarkup = await loadSuggestions();
    const rendered = await Promise.all(rows.map(async conversation => {
      const peers = (conversation.conversation_members || []).filter(member => member.user_id !== FX.user.id);
      const name = conversation.title || peers.map(member => member.profiles?.display_name || member.profiles?.username).join(', ') || 'Private conversation';
      const first = peers[0]?.profiles;
      const avatarUrl = conversation.kind === 'dm' && first?.avatar_path ? await FX.mediaUrl(first.avatar_path) : '';
      const message = latest.get(conversation.id);
      const preview = messagePreview(message);
      const stamp = message?.created_at || conversation.last_message_at;
      const groupCount = (conversation.conversation_members || []).length;
      return `<a class="message-row" data-conversation-row href="chat.html?id=${encodeURIComponent(conversation.id)}">
        ${avatar(conversation.kind === 'group' ? 'G' : name, avatarUrl, 'message-avatar')}
        <span class="message-row-copy"><b>${FX.esc(name)}</b><small>${conversation.kind === 'group' ? `Group chat · ${groupCount} members` : 'One-to-one message'}</small><span>${FX.esc(preview)}</span></span>
        <time>${FX.esc(FX.relative(stamp))}</time>
      </a>`;
    }));
    if (rendered.length) {
      host.innerHTML = rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join(''); FXStates.loaded(host);
    } else {
      FXStates.empty(host, { title: 'No conversations yet', message: 'Start a private message with a friend or create a group chat.' });
    }
    if (!suggestionMarkup && !rendered.length) FXStates.empty(host, { title: 'Your inbox is empty', message: 'New conversations and friend suggestions will appear here.' });
    setupSuggestionCarousel(host);
  }

  async function addFriend(id, button) {
    button.disabled = true;
    try {
      const { error } = await FX.client.from('friend_requests').insert({ sender_id: FX.user.id, receiver_id: id });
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
      .select('id,kind,title,created_by,conversation_members(user_id,role,profiles(username,display_name,avatar_path))')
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
    const myMembership = members.find(member => member.user_id === FX.user.id);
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

  function renderMessageBody(value, message, profiles = new Map()) {
    const challengeCard = parseEduChallengeCard(value);
    if (challengeCard && message) return renderEduChallengeCard(challengeCard, message, profiles);
    const safeText = FX.esc(String(value || ''));
    return safeText.replace(/(\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/g,
      link => `<a class="message-challenge-link" href="${link}">${link}</a>`);
  }

  async function loadMessages() {
    const host = $('#chat-messages');
    if (host.dataset.fxHasContent !== 'true') FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
    const { data, error } = await FX.client.from('messages')
      .select('id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,profiles!messages_sender_id_fkey(username,display_name,avatar_path),message_receipts(user_id,read_at)')
      .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500);
    if (error) {
      FXStates.fail(host, error, { retry: loadMessages });
      return;
    }
    const urls = await Promise.all((data || []).map(message => FX.mediaUrl(message.media_path)));
    const messageMap = new Map((data || []).map(message => [message.id, message]));
    if (!(data || []).length) { FXStates.empty(host, { title: 'Start the conversation', message: 'There are no messages in this chat yet.' }); return; }

    // Resolve both participants' visible Frnxup profile photos for structured
    // EDU-AFRIKA invitation cards. RLS remains authoritative: hidden profile
    // rows/photos are omitted and the card uses its EDU-AFRIKA avatar fallback.
    const challengeCards = (data || []).map(message => ({ message, payload: parseEduChallengeCard(message.body) })).filter(item => item.payload);
    const cardProfileIds = new Set();
    challengeCards.forEach(({ message, payload }) => { cardProfileIds.add(message.sender_id); cardProfileIds.add(payload.recipientId); });
    const profileMap = new Map();
    if (cardProfileIds.size) {
      const { data: cardProfiles, error: cardProfilesError } = await FX.client.from('profiles')
        .select('id,username,display_name,avatar_path')
        .in('id', [...cardProfileIds]);
      if (!cardProfilesError) {
        await Promise.all((cardProfiles || []).map(async profile => {
          let avatarUrl = '';
          try { avatarUrl = profile.avatar_path ? await FX.mediaUrl(profile.avatar_path) : ''; } catch (_) {}
          profileMap.set(profile.id, { ...profile, avatarUrl });
        }));
      }
      await Promise.all((data || []).map(async message => {
        if (message.profiles && !profileMap.has(message.sender_id)) {
          let avatarUrl = '';
          try { avatarUrl = message.profiles.avatar_path ? await FX.mediaUrl(message.profiles.avatar_path) : ''; } catch (_) {}
          profileMap.set(message.sender_id, { ...message.profiles, avatarUrl });
        }
      }));
    }

    host.innerHTML = (data || []).map((message, index) => {
      const own = message.sender_id === FX.user.id;
      const text = message.deleted_at ? 'This message was deleted' : message.body;
      const isChallengeCard = !message.deleted_at && !!parseEduChallengeCard(text);
      const seen = (message.message_receipts || []).filter(receipt => receipt.read_at).length;
      const reply = message.reply_to ? messageMap.get(message.reply_to) : null;
      const author = message.profiles?.display_name || message.profiles?.username || 'Member';
      const replyPreview = reply ? (parseEduChallengeCard(reply.body) ? 'EDU-AFRIKA challenge invitation' : (reply.body || 'Attachment')) : '';
      return `<article class="message-bubble ${own ? 'mine' : ''} ${isChallengeCard ? 'edu-challenge-message' : ''}" style="align-self:${own ? 'flex-end' : 'flex-start'}">
        <b class="message-author">${FX.esc(own ? 'You' : author)}</b>
        ${reply ? `<small class="message-reply-preview">↳ ${FX.esc(replyPreview)}</small>` : ''}
        ${text ? `<div class="message-body">${renderMessageBody(text, message, profileMap)}</div>` : ''}
        ${urls[index] ? (message.media_type === 'video' ? `<video src="${urls[index]}" controls playsinline></video>` : message.media_type === 'audio' ? `<audio src="${urls[index]}" controls></audio>` : `<img src="${urls[index]}" alt="Message attachment">`) : ''}
        <small class="message-time">${FX.esc(FX.relative(message.created_at))} ${message.edited_at ? '· edited' : ''} ${own && seen ? `· Seen by ${seen}` : ''}</small>
        ${!message.deleted_at ? `<div class="msg-tools"><button data-reply="${message.id}" data-name="${FX.esc(author)}">Reply</button>${own ? `<button data-edit="${message.id}">Edit</button><button data-delete="${message.id}">Delete</button>` : ''}</div>` : ''}
      </article>`;
    }).join('') || '<div class="empty">Start the conversation.</div>';
    host.scrollTop = host.scrollHeight;
    const unread = (data || []).filter(message => message.sender_id !== FX.user.id && !(message.message_receipts || []).some(receipt => receipt.user_id === FX.user.id && receipt.read_at));
    if (unread.length) {
      await FX.client.from('message_receipts').upsert(unread.map(message => ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() })), { onConflict: 'message_id,user_id' });
    }
  }

  async function sendMessage(overrideFile = null) {
    const body = $('#message-input').value.trim();
    const file = overrideFile || $('#message-file').files[0];
    if (!body && !file) return;
    try {
      let path = null;
      let type = null;
      if (file) {
        path = await FX.upload(file, 'messages');
        type = file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'image';
      }
      const { error } = await FX.client.from('messages').insert({
        conversation_id: cid, sender_id: FX.user.id, body, media_path: path, media_type: type, reply_to: replyTo
      });
      if (error) throw error;
      $('#message-input').value = '';
      $('#message-file').value = '';
      document.querySelector('.fx-upload-preview[data-for="message-file"]')?.replaceChildren();
      $('#reply-context').textContent = '';
      replyTo = null;
      FXStates.clearUpload('#reply-context');
      loadMessages();
    } catch (error) {
      FXStates.failUpload('#reply-context',error,{retry:()=>sendMessage(file)});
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
      $('#group-open-comments')?.addEventListener('click', () => {
        if (!isGroupChat) return;
        if (!window.FrnxupComments) return FX.toast('Comments are unavailable. Refresh and try again.');
        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Group chat comments' });
      });
      $('#group-add-member')?.addEventListener('click', async () => {
        const username = prompt('Enter the exact username of your Frnxup friend to add');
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
        if (!button || !confirm('Remove this member from the group?')) return;
        const { error } = await FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: button.dataset.groupRemove, p_action: 'remove' });
        if (error) FX.toast(error.message);
        else { FX.toast('Group member removed.'); loadChat(); }
      });
      $('#chat-messages').addEventListener('click', async event => {
        const button = event.target.closest('button');
        if (!button) return;
        try {
          if (button.dataset.copyEduChallengeCode) {
            const code = button.dataset.copyEduChallengeCode;
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(code);
            } else {
              const temporary = document.createElement('textarea');
              temporary.value = code;
              temporary.setAttribute('readonly', '');
              temporary.style.position = 'fixed';
              temporary.style.opacity = '0';
              document.body.appendChild(temporary);
              temporary.select();
              document.execCommand('copy');
              temporary.remove();
            }
            FX.toast('Challenge code copied.');
            return;
          }
          if (button.dataset.reply) {
            replyTo = button.dataset.reply;
            $('#reply-context').textContent = `Replying to ${button.dataset.name || 'member'} · tap to cancel`;
            $('#reply-context').onclick = () => { replyTo = null; $('#reply-context').textContent = ''; };
            $('#message-input').focus();
          }
          if (button.dataset.edit) {
            const next = prompt('Edit your message');
            if (next === null || !next.trim()) return;
            const { error } = await FX.client.from('messages').update({ body: next.trim(), edited_at: new Date().toISOString() }).eq('id', button.dataset.edit).eq('sender_id', FX.user.id);
            if (error) throw error;
            loadMessages();
          }
          if (button.dataset.delete) {
            if (!confirm('Delete this message?')) return;
            const { error } = await FX.client.from('messages').update({ body: 'Message deleted', deleted_at: new Date().toISOString() }).eq('id', button.dataset.delete).eq('sender_id', FX.user.id);
            if (error) throw error;
            loadMessages();
          }
        } catch (error) { FX.toast(error.message); }
      });
      let recorder = null;
      let voiceChunks = [];
      $('#record-voice')?.addEventListener('click', async () => {
        try {
          if (recorder?.state === 'recording') {
            recorder.stop();
            $('#record-voice').textContent = '🎙 Voice';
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
          $('#record-voice').textContent = '■ Stop recording';
        } catch (_) { FX.toast('Microphone permission is unavailable on this device or browser.'); }
      });
      $('#message-input').addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); }
      });
    }
  });
})();
