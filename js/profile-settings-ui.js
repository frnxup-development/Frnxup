(() => {
  const $ = id => document.getElementById(id);
  const name = $('display-name'), username = $('username'), bio = $('bio');
  const avatarInput = $('avatar-file'), coverInput = $('cover-file');
  const avatar = $('fx-edit-avatar-preview'), cover = $('fx-edit-cover-preview');
  const syncText = () => {
    if (name && $('fx-edit-name-preview')) $('fx-edit-name-preview').textContent = name.value.trim() || 'Your Frnxup profile';
    if (username && $('fx-edit-handle-preview')) $('fx-edit-handle-preview').textContent = '@' + (username.value.trim().replace(/^@/, '') || 'username');
  };
  [name, username, bio].forEach(el => el?.addEventListener('input', syncText));
  const preview = (file, target, mode) => {
    if (!file || !target || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (mode === 'avatar') target.innerHTML = `<img src="${reader.result}" alt="Profile photo preview">`;
      else target.style.backgroundImage = `linear-gradient(90deg,#29123b55,#29123b22),url("${reader.result}")`;
    };
    reader.readAsDataURL(file);
  };
  avatarInput?.addEventListener('change', () => preview(avatarInput.files?.[0], avatar, 'avatar'));
  coverInput?.addEventListener('change', () => preview(coverInput.files?.[0], cover, 'cover'));
  syncText();
  const profile = window.FX?.profile;
  if (profile?.avatar_path && window.FX?.mediaUrl) window.FX.mediaUrl(profile.avatar_path).then(url => { if (url && avatar) avatar.innerHTML = `<img src="${url}" alt="Profile photo">`; }).catch(() => {});
  if (profile?.cover_path && window.FX?.mediaUrl) window.FX.mediaUrl(profile.cover_path).then(url => { if (url && cover) cover.style.backgroundImage = `linear-gradient(90deg,#29123b55,#29123b22),url("${url}")`; }).catch(() => {});
})();
