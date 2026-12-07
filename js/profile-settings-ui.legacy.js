(function () {
    var _a, _b, _c;
    var $ = function (id) { return document.getElementById(id); };
    var name = $('display-name'), username = $('username'), bio = $('bio');
    var avatarInput = $('avatar-file'), coverInput = $('cover-file');
    var avatar = $('fx-edit-avatar-preview'), cover = $('fx-edit-cover-preview');
    var syncText = function () {
        if (name && $('fx-edit-name-preview'))
            $('fx-edit-name-preview').textContent = name.value.trim() || 'Your Frnxup profile';
        if (username && $('fx-edit-handle-preview'))
            $('fx-edit-handle-preview').textContent = '@' + (username.value.trim().replace(/^@/, '') || 'username');
    };
    [name, username, bio].forEach(function (el) { return el === null || el === void 0 ? void 0 : el.addEventListener('input', syncText); });
    var preview = function (file, target, mode) {
        if (!file || !target || !file.type.startsWith('image/'))
            return;
        var reader = new FileReader();
        reader.onload = function () {
            if (mode === 'avatar')
                target.innerHTML = "<img src=\"".concat(reader.result, "\" alt=\"Profile photo preview\">");
            else
                target.style.backgroundImage = "linear-gradient(90deg,#29123b55,#29123b22),url(\"".concat(reader.result, "\")");
        };
        reader.readAsDataURL(file);
    };
    avatarInput === null || avatarInput === void 0 ? void 0 : avatarInput.addEventListener('change', function () { var _a; return preview((_a = avatarInput.files) === null || _a === void 0 ? void 0 : _a[0], avatar, 'avatar'); });
    coverInput === null || coverInput === void 0 ? void 0 : coverInput.addEventListener('change', function () { var _a; return preview((_a = coverInput.files) === null || _a === void 0 ? void 0 : _a[0], cover, 'cover'); });
    syncText();
    var profile = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.profile;
    if ((profile === null || profile === void 0 ? void 0 : profile.avatar_path) && ((_b = window.FX) === null || _b === void 0 ? void 0 : _b.mediaUrl))
        window.FX.mediaUrl(profile.avatar_path).then(function (url) { if (url && avatar)
            avatar.innerHTML = "<img src=\"".concat(url, "\" alt=\"Profile photo\">"); }).catch(function () { });
    if ((profile === null || profile === void 0 ? void 0 : profile.cover_path) && ((_c = window.FX) === null || _c === void 0 ? void 0 : _c.mediaUrl))
        window.FX.mediaUrl(profile.cover_path).then(function (url) { if (url && cover)
            cover.style.backgroundImage = "linear-gradient(90deg,#29123b55,#29123b22),url(\"".concat(url, "\")"); }).catch(function () { });
})();
