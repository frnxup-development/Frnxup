var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
/* Full-size Frnxup profile/cover photo viewer with likes, comments, sharing and download. */
(function () {
    'use strict';
    if (window.FXProfileMedia)
        return;
    var state = { profile: null, media: {}, current: null, viewer: null, channel: null, canSeePresence: false };
    var $ = function (selector, root) { return (root || document).querySelector(selector); };
    var esc = function (value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]; }); };
    var toast = function (message) { if (window.FX && FX.toast)
        FX.toast(message); };
    function getKindLabel(kind) {
        return kind === 'cover' ? 'Cover photo' : kind === 'avatar_secondary' ? 'Second profile photo' : 'Profile photo';
    }
    function ensureViewer() {
        if (state.viewer)
            return state.viewer;
        var shell = document.createElement('div');
        shell.className = 'fx-profile-photo-viewer';
        shell.id = 'fx-profile-photo-viewer';
        shell.setAttribute('aria-hidden', 'true');
        shell.innerHTML = '<div class="fx-profile-photo-dialog" role="dialog" aria-modal="true" aria-label="Profile photo viewer">' +
            '<header class="fx-profile-photo-header"><div><strong id="fx-photo-owner"></strong><small id="fx-photo-kind"></small></div><button type="button" data-fx-photo-close aria-label="Close photo viewer">×</button></header>' +
            '<div class="fx-profile-photo-stage"><img id="fx-photo-full" alt="Full profile media"><div class="fx-photo-stage-label" id="fx-photo-stage-label"></div></div>' +
            '<div class="fx-profile-photo-actions">' +
            '<button type="button" data-fx-photo-action="like">♥ <span>Like</span> <b id="fx-photo-like-count">0</b></button>' +
            '<button type="button" data-fx-photo-action="comments">◌ <span>Comment</span></button>' +
            '<button type="button" data-fx-photo-action="share">↗ <span>Share</span></button>' +
            '<button type="button" data-fx-photo-action="download">↓ <span>Save image</span></button>' +
            '</div>' +
            '<section class="fx-profile-photo-comments"><div class="fx-photo-comments-head"><strong>Comments</strong><small id="fx-photo-comment-count">0 comments</small></div>' +
            '<div class="fx-photo-comment-list" id="fx-photo-comment-list"></div>' +
            '<form class="fx-photo-comment-form" id="fx-photo-comment-form"><input type="text" id="fx-photo-comment-input" maxlength="2000" placeholder="Write a comment…" aria-label="Write a comment"><button type="submit">Send</button></form>' +
            '<p class="fx-photo-comment-note" id="fx-photo-comment-note" aria-live="polite"></p></section>' +
            '</div>';
        document.body.appendChild(shell);
        state.viewer = shell;
        shell.addEventListener('click', function (event) {
            if (event.target === shell || event.target.closest('[data-fx-photo-close]'))
                closeViewer();
            var action = event.target.closest('[data-fx-photo-action]');
            if (action)
                runAction(action.getAttribute('data-fx-photo-action'));
        });
        $('#fx-photo-comment-form', shell).addEventListener('submit', submitComment);
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && state.viewer && state.viewer.classList.contains('is-open'))
                closeViewer();
        });
        return shell;
    }
    function getCurrentMedia() {
        if (!state.profile || !state.current)
            return null;
        return { profileId: state.profile.id, kind: state.current.kind, path: state.current.path, url: state.current.url };
    }
    function closeViewer() {
        if (!state.viewer)
            return;
        state.viewer.classList.remove('is-open');
        state.viewer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('fx-profile-photo-open');
        state.current = null;
    }
    function setActionAvailability() {
        var signedIn = !!(window.FX && FX.user);
        var like = $('[data-fx-photo-action="like"]', state.viewer);
        var comment = $('#fx-photo-comment-input', state.viewer);
        var send = $('#fx-photo-comment-form button', state.viewer);
        if (like)
            like.disabled = !signedIn;
        if (comment)
            comment.disabled = !signedIn;
        if (send)
            send.disabled = !signedIn;
        $('#fx-photo-comment-note', state.viewer).textContent = signedIn ? '' : 'Sign in to like or comment on this photo.';
    }
    function openViewer(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var item, shell;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        item = state.media[kind];
                        if (!item || !item.path || !item.url)
                            return [2 /*return*/];
                        shell = ensureViewer();
                        state.current = { kind: kind, path: item.path, url: item.url };
                        $('#fx-photo-owner', shell).textContent = state.profile.display_name || state.profile.username || 'Frnxup member';
                        $('#fx-photo-kind', shell).textContent = getKindLabel(kind);
                        $('#fx-photo-stage-label', shell).textContent = getKindLabel(kind);
                        $('#fx-photo-full', shell).src = item.url;
                        $('#fx-photo-full', shell).alt = getKindLabel(kind) + ' of ' + (state.profile.display_name || state.profile.username || 'Frnxup member');
                        shell.classList.add('is-open');
                        shell.setAttribute('aria-hidden', 'false');
                        document.body.classList.add('fx-profile-photo-open');
                        setActionAvailability();
                        return [4 /*yield*/, refreshInteractions()];
                    case 1:
                        _a.sent();
                        window.setTimeout(function () { var close = $('[data-fx-photo-close]', shell); if (close)
                            close.focus(); }, 20);
                        return [2 /*return*/];
                }
            });
        });
    }
    function refreshInteractions() {
        return __awaiter(this, void 0, void 0, function () {
            var current, likeCount, liked, countResult, mine, likeButton, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        current = getCurrentMedia();
                        if (!current || !window.FX || !FX.client)
                            return [2 /*return*/];
                        likeCount = 0, liked = false;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').select('user_id', { count: 'exact', head: true }).eq('profile_id', current.profileId).eq('media_kind', current.kind)];
                    case 2:
                        countResult = _a.sent();
                        if (countResult.error)
                            throw countResult.error;
                        likeCount = countResult.count || 0;
                        if (!FX.user) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle()];
                    case 3:
                        mine = _a.sent();
                        if (!mine.error)
                            liked = !!mine.data;
                        _a.label = 4;
                    case 4:
                        $('#fx-photo-like-count', state.viewer).textContent = String(likeCount);
                        likeButton = $('[data-fx-photo-action="like"]', state.viewer);
                        likeButton.classList.toggle('is-liked', liked);
                        likeButton.setAttribute('aria-pressed', liked ? 'true' : 'false');
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _a.sent();
                        $('#fx-photo-like-count', state.viewer).textContent = '—';
                        $('#fx-photo-comment-note', state.viewer).textContent = 'Photo reactions are not ready yet. Apply the Frnxup profile-media database migration.';
                        return [3 /*break*/, 6];
                    case 6: return [4 /*yield*/, loadComments(current)];
                    case 7:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadComments(current) {
        return __awaiter(this, void 0, void 0, function () {
            var host, result, rows, ids, members, membersResult, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        host = $('#fx-photo-comment-list', state.viewer);
                        host.innerHTML = '<p class="fx-photo-comment-empty">Loading comments…</p>';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comments').select('id,user_id,body,created_at').eq('profile_id', current.profileId).eq('media_kind', current.kind).order('created_at', { ascending: false }).limit(50)];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        rows = result.data || [];
                        $('#fx-photo-comment-count', state.viewer).textContent = rows.length + (rows.length === 1 ? ' comment' : ' comments');
                        if (!rows.length) {
                            host.innerHTML = '<p class="fx-photo-comment-empty">No comments yet. Start the conversation.</p>';
                            return [2 /*return*/];
                        }
                        ids = [];
                        rows.forEach(function (row) { if (ids.indexOf(row.user_id) < 0)
                            ids.push(row.user_id); });
                        members = {};
                        if (!ids.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,display_name,username').in('id', ids)];
                    case 3:
                        membersResult = _a.sent();
                        if (!membersResult.error)
                            (membersResult.data || []).forEach(function (member) { members[member.id] = member; });
                        _a.label = 4;
                    case 4:
                        host.innerHTML = rows.map(function (row) {
                            var member = members[row.user_id] || {};
                            return '<article class="fx-photo-comment"><b>' + esc(member.display_name || member.username || 'Frnxup member') + '</b><p>' + esc(row.body) + '</p><small>' + esc(FX.relative ? FX.relative(row.created_at) : row.created_at) + '</small></article>';
                        }).join('');
                        return [3 /*break*/, 6];
                    case 5:
                        error_2 = _a.sent();
                        host.innerHTML = '<p class="fx-photo-comment-empty">Comments are unavailable. Apply the Frnxup profile-media database migration and try again.</p>';
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function submitComment(event) {
        return __awaiter(this, void 0, void 0, function () {
            var current, input, body, submit, result, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        event.preventDefault();
                        current = getCurrentMedia();
                        input = $('#fx-photo-comment-input', state.viewer);
                        body = String(input.value || '').trim();
                        if (!current || !body)
                            return [2 /*return*/];
                        if (!FX.user) {
                            toast('Please sign in to comment.');
                            return [2 /*return*/];
                        }
                        submit = $('#fx-photo-comment-form button', state.viewer);
                        submit.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 4, 5, 6]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_comments').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id, body: body })];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        input.value = '';
                        $('#fx-photo-comment-note', state.viewer).textContent = 'Comment added.';
                        return [4 /*yield*/, loadComments(current)];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 4:
                        error_3 = _a.sent();
                        $('#fx-photo-comment-note', state.viewer).textContent = error_3.message || 'Your comment could not be saved. Apply the profile-media migration if it has not been run.';
                        return [3 /*break*/, 6];
                    case 5:
                        submit.disabled = false;
                        return [7 /*endfinally*/];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function runAction(action) {
        return __awaiter(this, void 0, void 0, function () {
            var current, button, currentLike, result, _a, error_4, profileUrl, profileUrlText, shareData, error_5, response, blob, objectUrl, anchor, extension, error_6;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        current = getCurrentMedia();
                        if (!current)
                            return [2 /*return*/];
                        if (action === 'comments') {
                            $('#fx-photo-comment-input', state.viewer).focus();
                            return [2 /*return*/];
                        }
                        if (!(action === 'like')) return [3 /*break*/, 11];
                        if (!FX.user) {
                            toast('Please sign in to like this photo.');
                            return [2 /*return*/];
                        }
                        button = $('[data-fx-photo-action="like"]', state.viewer);
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 8, 9, 10]);
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').select('user_id').eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id).maybeSingle()];
                    case 2:
                        currentLike = _b.sent();
                        if (currentLike.error)
                            throw currentLike.error;
                        if (!currentLike.data) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').delete().eq('profile_id', current.profileId).eq('media_kind', current.kind).eq('user_id', FX.user.id)];
                    case 3:
                        _a = _b.sent();
                        return [3 /*break*/, 6];
                    case 4: return [4 /*yield*/, FX.client.from('frnxup_profile_media_likes').insert({ profile_id: current.profileId, media_kind: current.kind, user_id: FX.user.id })];
                    case 5:
                        _a = _b.sent();
                        _b.label = 6;
                    case 6:
                        result = _a;
                        if (result.error)
                            throw result.error;
                        return [4 /*yield*/, refreshInteractions()];
                    case 7:
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 8:
                        error_4 = _b.sent();
                        toast(error_4.message || 'The reaction could not be saved.');
                        return [3 /*break*/, 10];
                    case 9:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 10: return [2 /*return*/];
                    case 11:
                        if (!(action === 'share')) return [3 /*break*/, 18];
                        profileUrl = new URL('/Dashboard/profile.html?id=' + encodeURIComponent(current.profileId), location.origin);
                        profileUrl.searchParams.set('media', current.kind);
                        profileUrlText = profileUrl.toString();
                        shareData = { title: getKindLabel(current.kind) + ' · Frnxup', text: 'View this photo on Frnxup.', url: profileUrlText };
                        if (!navigator.share) return [3 /*break*/, 16];
                        _b.label = 12;
                    case 12:
                        _b.trys.push([12, 14, , 15]);
                        return [4 /*yield*/, navigator.share(shareData)];
                    case 13:
                        _b.sent();
                        return [3 /*break*/, 15];
                    case 14:
                        error_5 = _b.sent();
                        if (error_5.name !== 'AbortError')
                            toast('Sharing is unavailable on this device.');
                        return [3 /*break*/, 15];
                    case 15: return [3 /*break*/, 17];
                    case 16:
                        if (navigator.clipboard && navigator.clipboard.writeText) {
                            navigator.clipboard.writeText(profileUrlText).then(function () { toast('Profile link copied.'); }).catch(function () { toast('Could not copy the profile link.'); });
                        }
                        else {
                            toast('Use your browser share menu to share this profile.');
                        }
                        _b.label = 17;
                    case 17: return [2 /*return*/];
                    case 18:
                        if (!(action === 'download')) return [3 /*break*/, 23];
                        _b.label = 19;
                    case 19:
                        _b.trys.push([19, 22, , 23]);
                        return [4 /*yield*/, fetch(current.url)];
                    case 20:
                        response = _b.sent();
                        if (!response.ok)
                            throw new Error('The image could not be downloaded.');
                        return [4 /*yield*/, response.blob()];
                    case 21:
                        blob = _b.sent();
                        objectUrl = URL.createObjectURL(blob);
                        anchor = document.createElement('a');
                        anchor.href = objectUrl;
                        extension = String(current.path.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
                        if (extension.length > 5)
                            extension = 'jpg';
                        anchor.download = 'frnxup-' + current.kind.replace(/_/g, '-') + '-' + current.profileId + '.' + extension;
                        document.body.appendChild(anchor);
                        anchor.click();
                        anchor.remove();
                        window.setTimeout(function () { URL.revokeObjectURL(objectUrl); }, 30000);
                        toast('Image saved to your device downloads.');
                        return [3 /*break*/, 23];
                    case 22:
                        error_6 = _b.sent();
                        window.open(current.url, '_blank');
                        toast('The photo opened in a new tab. Use your browser menu to save it.');
                        return [3 /*break*/, 23];
                    case 23: return [2 /*return*/];
                }
            });
        });
    }
    function addSecondarySlot(primary, path, name, mode) {
        if (!primary || !path)
            return null;
        var parent = primary.parentNode;
        var secondary = $('#fx-secondary-profile-avatar', parent);
        if (!secondary) {
            secondary = document.createElement('button');
            secondary.type = 'button';
            secondary.id = 'fx-secondary-profile-avatar';
            secondary.className = mode === 'dashboard' ? 'avatar fx-avatar-secondary' : 'avatar lg fx-public-avatar-secondary';
            secondary.setAttribute('data-fx-profile-media', 'avatar_secondary');
            secondary.setAttribute('aria-label', 'Open second profile photo');
            if (mode === 'dashboard')
                parent.insertBefore(secondary, primary.nextSibling);
            else {
                var wrap = primary.parentNode;
                if (!wrap.classList.contains('fx-public-avatar-pair')) {
                    var pair = document.createElement('div');
                    pair.className = 'fx-public-avatar-pair';
                    wrap.insertBefore(pair, primary);
                    pair.appendChild(primary);
                    wrap = pair;
                }
                wrap.appendChild(secondary);
            }
        }
        secondary.innerHTML = '';
        return FX.mediaUrl(path).then(function (url) {
            if (url)
                secondary.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(name || 'Second profile photo') + '">';
            secondary.hidden = !url;
            return url;
        });
    }
    function renderMedia(profile) {
        return __awaiter(this, void 0, void 0, function () {
            var mediaDefs, urlTasks, urls, primaryDashboard, primaryPublic, primary, isDashboard, publicParent, publicPair, cover;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        state.profile = profile;
                        state.media = {};
                        mediaDefs = [
                            ['avatar', profile.avatar_path],
                            ['avatar_secondary', profile.avatar_secondary_path],
                            ['cover', profile.cover_path]
                        ];
                        urlTasks = mediaDefs.map(function (pair) { return pair[1] ? FX.mediaUrl(pair[1]) : Promise.resolve(''); });
                        return [4 /*yield*/, Promise.all(urlTasks)];
                    case 1:
                        urls = _a.sent();
                        mediaDefs.forEach(function (pair, index) { if (pair[1] && urls[index])
                            state.media[pair[0]] = { path: pair[1], url: urls[index] }; });
                        primaryDashboard = $('#dash-avatar');
                        primaryPublic = $('#profile-avatar');
                        primary = primaryDashboard || primaryPublic;
                        isDashboard = !!primaryDashboard;
                        if (primary && state.media.avatar) {
                            primary.setAttribute('data-fx-profile-media', 'avatar');
                            primary.setAttribute('role', 'button');
                            primary.setAttribute('tabindex', '0');
                            primary.setAttribute('aria-label', 'Open full profile photo');
                            primary.innerHTML = '<img src="' + esc(state.media.avatar.url) + '" alt="' + esc(profile.display_name || profile.username || 'Profile photo') + '">';
                        }
                        if (primary && !isDashboard) {
                            publicParent = primary.parentNode;
                            if (!publicParent.classList.contains('fx-public-avatar-pair')) {
                                publicPair = document.createElement('div');
                                publicPair.className = 'fx-public-avatar-pair';
                                publicParent.insertBefore(publicPair, primary);
                                publicPair.appendChild(primary);
                            }
                            primary.style.marginTop = '0';
                        }
                        if (!(primary && state.media.avatar_secondary)) return [3 /*break*/, 3];
                        return [4 /*yield*/, addSecondarySlot(primary, profile.avatar_secondary_path, profile.display_name || profile.username, isDashboard ? 'dashboard' : 'public')];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        cover = $('#fx-cover') || $('#cover');
                        if (cover && state.media.cover) {
                            cover.setAttribute('data-fx-profile-media', 'cover');
                            cover.setAttribute('role', 'button');
                            cover.setAttribute('tabindex', '0');
                            cover.setAttribute('aria-label', 'Open full cover photo');
                            if ($('#fx-cover'))
                                cover.style.backgroundImage = 'url("' + state.media.cover.url + '")';
                            else
                                cover.style.background = 'center/cover no-repeat url("' + state.media.cover.url + '")';
                        }
                        if (isDashboard)
                            addDashboardSecondUpload(primary);
                        if (isDashboard)
                            addPresenceDot(primary.parentNode, true);
                        else if (primary)
                            addPresenceDot(primary.parentNode.querySelector('.fx-public-avatar-pair') || primary.parentNode, false);
                        bindMediaTriggers();
                        return [4 /*yield*/, updatePresenceVisibility()];
                    case 4:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function addPresenceDot(host, dashboard) {
        if (!host)
            return;
        var dot = dashboard ? $('#fx-dashboard-profile-presence') : $('#fx-public-profile-presence');
        if (!dot) {
            dot = document.createElement('span');
            dot.id = dashboard ? 'fx-dashboard-profile-presence' : 'fx-public-profile-presence';
            dot.className = 'fx-profile-presence is-offline';
            dot.setAttribute('aria-label', 'Offline');
            host.appendChild(dot);
        }
        return dot;
    }
    function addDashboardSecondUpload(primary) {
        var holder = $('.fx-avatar-holder');
        if (!holder || $('#fx-add-second-avatar'))
            return;
        var input = $('#fx-avatar-secondary-file');
        if (!input) {
            input = document.createElement('input');
            input.type = 'file';
            input.id = 'fx-avatar-secondary-file';
            input.accept = 'image/*';
            input.hidden = true;
            holder.appendChild(input);
        }
        var button = document.createElement('button');
        button.type = 'button';
        button.id = 'fx-add-second-avatar';
        button.className = 'fx-add-second-avatar';
        button.title = state.profile.avatar_secondary_path ? 'Change second profile photo' : 'Add a second profile photo';
        button.setAttribute('aria-label', button.title);
        button.textContent = '＋';
        holder.appendChild(button);
        button.addEventListener('click', function () { input.click(); });
        input.addEventListener('change', function () {
            var file = input.files && input.files[0];
            if (!file)
                return;
            uploadSecondaryAvatar(file, button, input);
        });
    }
    function uploadSecondaryAvatar(file, button, input) {
        return __awaiter(this, void 0, void 0, function () {
            var oldPath, uploadedPath, path, result, primary, _a, error_7;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!file.type || file.type.indexOf('image/') !== 0) {
                            toast('Choose an image file for your second profile photo.');
                            return [2 /*return*/];
                        }
                        button.disabled = true;
                        button.textContent = '…';
                        oldPath = state.profile.avatar_secondary_path;
                        uploadedPath = null;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 6, 7, 8]);
                        return [4 /*yield*/, FX.upload(file, 'avatars')];
                    case 2:
                        path = _c.sent();
                        uploadedPath = path;
                        return [4 /*yield*/, FX.client.from('profiles').update({ avatar_secondary_path: path }).eq('id', FX.user.id)];
                    case 3:
                        result = _c.sent();
                        if (result.error)
                            throw result.error;
                        state.profile.avatar_secondary_path = path;
                        if (FX.profile)
                            FX.profile.avatar_secondary_path = path;
                        primary = $('#dash-avatar');
                        return [4 /*yield*/, addSecondarySlot(primary, path, state.profile.display_name || state.profile.username, 'dashboard')];
                    case 4:
                        _c.sent();
                        _a = state.media;
                        _b = { path: path };
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 5:
                        _a.avatar_secondary = (_b.url = _c.sent(), _b);
                        button.title = 'Change second profile photo';
                        button.setAttribute('aria-label', button.title);
                        toast('Second profile photo updated.');
                        if (oldPath && oldPath !== path)
                            FX.client.storage.from('frnxup-media').remove([oldPath]).catch(function () { });
                        return [3 /*break*/, 8];
                    case 6:
                        error_7 = _c.sent();
                        if (uploadedPath)
                            FX.client.storage.from('frnxup-media').remove([uploadedPath]).catch(function () { });
                        toast(error_7.message || 'The second profile photo could not be saved. Apply the Frnxup profile-media migration.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        button.textContent = '＋';
                        input.value = '';
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function bindMediaTriggers() {
        if (document.__fxProfileMediaBound)
            return;
        document.__fxProfileMediaBound = true;
        document.addEventListener('click', function (event) {
            var target = event.target.closest('[data-fx-profile-media]');
            if (!target || event.target.closest('.fx-cover-change'))
                return;
            event.preventDefault();
            openViewer(target.getAttribute('data-fx-profile-media'));
        });
        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter' && event.key !== ' ')
                return;
            var target = event.target.closest('[data-fx-profile-media]');
            if (!target)
                return;
            event.preventDefault();
            openViewer(target.getAttribute('data-fx-profile-media'));
        });
    }
    function presenceHas(userId) {
        var channel = FX && FX._presenceChannel;
        if (!channel || !userId || typeof channel.presenceState !== 'function')
            return false;
        var snapshot = channel.presenceState() || {};
        var found = false;
        Object.keys(snapshot).forEach(function (key) {
            (snapshot[key] || []).forEach(function (entry) { if (entry && entry.user_id === userId)
                found = true; });
        });
        return found;
    }
    function setDot(dot, visible, online) {
        if (!dot)
            return;
        dot.hidden = !visible;
        dot.className = 'fx-profile-presence ' + (online ? 'is-online' : 'is-offline');
        dot.setAttribute('aria-label', online ? 'Online' : 'Offline');
        dot.setAttribute('title', online ? 'Online' : 'Offline');
    }
    function updatePresenceVisibility() {
        return __awaiter(this, void 0, void 0, function () {
            var profile, visibility, allowed, friend, online, topDot;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        profile = state.profile;
                        if (!profile)
                            return [2 /*return*/];
                        visibility = profile.online_visibility || 'friends';
                        allowed = !!FX.user && visibility !== 'nobody';
                        if (!(allowed && visibility === 'friends' && FX.user.id !== profile.id)) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.client.rpc('are_friends', { a: FX.user.id, b: profile.id })];
                    case 1:
                        friend = _a.sent();
                        allowed = !friend.error && !!friend.data;
                        _a.label = 2;
                    case 2:
                        state.canSeePresence = allowed;
                        online = allowed && presenceHas(profile.id);
                        setDot($('#fx-dashboard-profile-presence'), allowed, online);
                        setDot($('#fx-public-profile-presence'), allowed, online);
                        topDot = $('.fx-online-dot');
                        if (topDot && FX.user && FX.user.id === profile.id) {
                            topDot.hidden = !allowed;
                            topDot.classList.toggle('is-online', online);
                            topDot.classList.toggle('is-offline', !online);
                            topDot.setAttribute('aria-label', online ? 'Online' : 'Offline');
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadProfileForPage() {
        return __awaiter(this, void 0, void 0, function () {
            var isDashboard, id, fields, query, fallbackFields;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        isDashboard = !!$('#dash-avatar');
                        id = isDashboard ? (FX.user && FX.user.id) : (new URLSearchParams(location.search).get('id') || (FX.user && FX.user.id));
                        if (!id)
                            return [2 /*return*/, null];
                        fields = 'id,username,display_name,avatar_path,avatar_secondary_path,cover_path';
                        if (FX.user)
                            fields += ',online_visibility';
                        return [4 /*yield*/, FX.client.from('profiles').select(fields).eq('id', id).maybeSingle()];
                    case 1:
                        query = _a.sent();
                        if (!(query.error && String(query.error.message || '').toLowerCase().indexOf('avatar_secondary_path') >= 0)) return [3 /*break*/, 3];
                        fallbackFields = 'id,username,display_name,avatar_path,cover_path';
                        if (FX.user)
                            fallbackFields += ',online_visibility';
                        return [4 /*yield*/, FX.client.from('profiles').select(fallbackFields).eq('id', id).maybeSingle()];
                    case 2:
                        query = _a.sent();
                        _a.label = 3;
                    case 3:
                        if (query.error || !query.data)
                            return [2 /*return*/, null];
                        return [2 /*return*/, query.data];
                }
            });
        });
    }
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            var profile, requestedMedia;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!window.FX || !FX.client)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, loadProfileForPage()];
                    case 2:
                        profile = _a.sent();
                        if (!profile)
                            return [2 /*return*/];
                        return [4 /*yield*/, renderMedia(profile)];
                    case 3:
                        _a.sent();
                        if (FX.user && FX.startPresence)
                            FX.startPresence();
                        document.addEventListener('frnxup:presence-sync', updatePresenceVisibility);
                        window.setTimeout(updatePresenceVisibility, 500);
                        window.setTimeout(updatePresenceVisibility, 1800);
                        requestedMedia = new URLSearchParams(location.search).get('media');
                        if (requestedMedia && state.media[requestedMedia])
                            window.setTimeout(function () { openViewer(requestedMedia); }, 120);
                        return [2 /*return*/];
                }
            });
        });
    }
    function syncUploadedPath(kind, path) {
        return __awaiter(this, void 0, void 0, function () {
            var mediaKind, field, url;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!state.profile || !path)
                            return [2 /*return*/];
                        mediaKind = kind === 'cover' ? 'cover' : 'avatar';
                        field = kind === 'cover' ? 'cover_path' : 'avatar_path';
                        state.profile[field] = path;
                        return [4 /*yield*/, FX.mediaUrl(path)];
                    case 1:
                        url = _a.sent();
                        if (url)
                            state.media[mediaKind] = { path: path, url: url };
                        return [2 /*return*/];
                }
            });
        });
    }
    window.FXProfileMedia = { open: openViewer, refreshPresence: updatePresenceVisibility, syncUploadedPath: syncUploadedPath };
    document.addEventListener('DOMContentLoaded', function () {
        start().catch(function (error) { if (window.console && console.warn)
            console.warn('Frnxup profile media did not initialize', error); });
    });
})();
