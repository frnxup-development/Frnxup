var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
(function () {
    var $ = FX.qs;
    var activeFilter = 'latest', activeContentFilter = 'all', feedMediaObserver = null;
    function homeSuggestionCard(profile, photoUrl) {
        var name = profile.display_name || profile.username || 'Frnxup member';
        var mutual = Number(profile.mutual_friends || 0), shared = Number(profile.shared_interests || 0);
        var detail = mutual ? "".concat(mutual, " mutual ").concat(mutual === 1 ? 'friend' : 'friends') : shared ? "".concat(shared, " shared ").concat(shared === 1 ? 'interest' : 'interests') : 'Suggested for you';
        var initials = (name.trim().slice(0, 2) || 'F').toUpperCase();
        var profileUrl = "/Dashboard/profile.html?id=".concat(encodeURIComponent(profile.id));
        return "<article class=\"fx-home-suggestion-card\"><a class=\"fx-home-suggestion-photo\" href=\"".concat(profileUrl, "\" aria-label=\"View ").concat(FX.esc(name), "\u2019s profile\"><span class=\"fx-home-suggestion-fallback\">").concat(FX.esc(initials), "</span>").concat(photoUrl ? "<img src=\"".concat(FX.esc(photoUrl), "\" alt=\"").concat(FX.esc(name), " profile picture\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "</a><div class=\"fx-home-suggestion-content\"><a class=\"fx-home-suggestion-name\" href=\"").concat(profileUrl, "\">").concat(FX.esc(name), "</a><small class=\"fx-home-suggestion-username\">@").concat(FX.esc(profile.username || 'member'), "</small><small class=\"fx-home-suggestion-detail\">").concat(FX.esc(detail), "</small><button class=\"button primary fx-home-suggestion-add\" type=\"button\" data-home-add-friend=\"").concat(FX.esc(profile.id), "\">\uFF0B Add friend</button></div></article>");
    }
    function loadSuggestions() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, ids, _b, profiles, profileError, avatarPaths, cards;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#suggestions');
                        if (!host)
                            return [2 /*return*/];
                        if (!FX.client) {
                            FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading people you may know', message: 'Finding relevant Frnxup members.' });
                        if (!FX.user) {
                            FXStates.empty(host, { title: 'Sign in to see suggestions', message: 'People you may know will appear here after you sign in.' });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 12 })];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadSuggestions });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'No suggestions right now', message: 'New people you may know will appear here.' });
                            return [2 /*return*/];
                        }
                        ids = data.map(function (profile) { return profile.id; });
                        return [4 /*yield*/, FX.client.from('profiles').select('id,avatar_path').in('id', ids)];
                    case 2:
                        _b = _c.sent(), profiles = _b.data, profileError = _b.error;
                        if (profileError) {
                            FXStates.fail(host, profileError, { retry: loadSuggestions });
                            return [2 /*return*/];
                        }
                        avatarPaths = new Map((profiles || []).map(function (profile) { return [profile.id, profile.avatar_path]; }));
                        return [4 /*yield*/, Promise.all(data.map(function (profile) { return __awaiter(_this, void 0, void 0, function () {
                                var photoUrl, path, _1;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            photoUrl = '';
                                            path = avatarPaths.get(profile.id) || '';
                                            if (!path) return [3 /*break*/, 4];
                                            _a.label = 1;
                                        case 1:
                                            _a.trys.push([1, 3, , 4]);
                                            return [4 /*yield*/, FX.mediaUrl(path)];
                                        case 2:
                                            photoUrl = _a.sent();
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _1 = _a.sent();
                                            photoUrl = '';
                                            return [3 /*break*/, 4];
                                        case 4: return [2 /*return*/, homeSuggestionCard(profile, photoUrl)];
                                    }
                                });
                            }); }))];
                    case 3:
                        cards = _c.sent();
                        host.innerHTML = cards.join('');
                        FXStates.loaded(host);
                        host.onclick = function (event) { return __awaiter(_this, void 0, void 0, function () {
                            var button, targetId, _a, request, requestError;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        button = event.target.closest('[data-home-add-friend]');
                                        if (!button || button.disabled)
                                            return [2 /*return*/];
                                        targetId = button.dataset.homeAddFriend;
                                        if (!targetId || !FX.user)
                                            return [2 /*return*/];
                                        button.disabled = true;
                                        button.textContent = 'Sending…';
                                        return [4 /*yield*/, FX.client.from('friend_requests').insert({ sender_id: FX.user.id, receiver_id: targetId }).select('id').single()];
                                    case 1:
                                        _a = _b.sent(), request = _a.data, requestError = _a.error;
                                        if (requestError && requestError.code !== '23505') {
                                            button.disabled = false;
                                            button.textContent = '＋ Add friend';
                                            FX.toast(requestError.message || 'Friend request could not be sent.');
                                            return [2 /*return*/];
                                        }
                                        button.textContent = 'Request sent ✓';
                                        button.classList.add('is-sent');
                                        button.removeAttribute('data-home-add-friend');
                                        button.disabled = true;
                                        FX.toast(requestError ? 'A friend request is already pending.' : 'Friend request sent.');
                                        return [2 /*return*/];
                                }
                            });
                        }); };
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadRooms() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#popular-rooms');
                        if (!host)
                            return [2 /*return*/];
                        if (!FX.client) {
                            FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading popular rooms', message: 'Finding active public communities.' });
                        return [4 /*yield*/, FX.client.from('rooms').select('id,name,description,category,member_count').eq('status', 'active').eq('visibility', 'public').order('member_count', { ascending: false }).limit(4)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadRooms });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'No public rooms to show', message: 'Explore Frnxup again later to discover active communities.' });
                            return [2 /*return*/];
                        }
                        host.innerHTML = data.map(function (r) { return "<a href=\"/Rooms/view.html?id=".concat(r.id, "\" class=\"row-card\" style=\"text-decoration:none;padding:9px;border:0\"><div class=\"avatar sm\">#</div><div class=\"grow\"><b>").concat(FX.esc(r.name), "</b><small>").concat(r.member_count || 0, " members \u00B7 ").concat(FX.esc(r.category || 'Community'), "</small></div></a>"); }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadStatuses() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, groups, cards, groups_1, groups_1_1, _b, userId, rows, latest, media, _c, name, avatar, _d, background, e_1_1;
            var e_1, _e;
            var _this = this;
            var _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        host = $('#status-list');
                        if (!host)
                            return [2 /*return*/];
                        if (!FX.client) {
                            FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (!FX.user) {
                            FXStates.empty(host, { title: 'Sign in to see status updates', message: 'Stories shared by your community will appear here.' });
                            return [2 /*return*/];
                        }
                        if (!host.querySelector('.fx-story-row'))
                            FXStates.loading(host, { title: 'Loading stories and status', message: 'Checking for new updates from your community.' });
                        return [4 /*yield*/, FX.client.from('statuses').select('id,user_id,text,media_path,media_type,created_at,expires_at,profiles!statuses_user_id_fkey(username,display_name,avatar_path)').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(60)];
                    case 1:
                        _a = _j.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadStatuses });
                            return [2 /*return*/];
                        }
                        groups = new Map();
                        (data || []).forEach(function (row) { if (!groups.has(row.user_id))
                            groups.set(row.user_id, []); groups.get(row.user_id).push(row); });
                        cards = ['<button type="button" class="fx-story-card fx-story-create" data-add-status><span class="fx-story-create-icon">＋</span><span class="fx-story-name">Add to story</span></button>'];
                        _j.label = 2;
                    case 2:
                        _j.trys.push([2, 12, 13, 14]);
                        groups_1 = __values(groups), groups_1_1 = groups_1.next();
                        _j.label = 3;
                    case 3:
                        if (!!groups_1_1.done) return [3 /*break*/, 11];
                        _b = __read(groups_1_1.value, 2), userId = _b[0], rows = _b[1];
                        latest = rows[0];
                        if (!latest.media_path) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.mediaUrl(latest.media_path)];
                    case 4:
                        _c = _j.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        _c = '';
                        _j.label = 6;
                    case 6:
                        media = _c;
                        name = ((_f = latest.profiles) === null || _f === void 0 ? void 0 : _f.display_name) || ((_g = latest.profiles) === null || _g === void 0 ? void 0 : _g.username) || 'Frnxup member';
                        if (!((_h = latest.profiles) === null || _h === void 0 ? void 0 : _h.avatar_path)) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.mediaUrl(latest.profiles.avatar_path)];
                    case 7:
                        _d = _j.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        _d = '';
                        _j.label = 9;
                    case 9:
                        avatar = _d;
                        background = media && latest.media_type === 'image' ? " style=\"background-image:linear-gradient(0deg,#170F20CC,transparent 65%),url('".concat(FX.esc(media), "')\"") : '';
                        cards.push("<button type=\"button\" class=\"fx-story-card\" data-story-user=\"".concat(FX.esc(userId), "\"").concat(background, ">").concat(latest.media_type === 'video' && media ? '<span class="fx-story-play">▶</span>' : '', "<span class=\"fx-story-count\">").concat(rows.length, "</span>").concat(avatar ? "<img class=\"fx-story-avatar\" src=\"".concat(FX.esc(avatar), "\" alt=\"\">") : "<span class=\"fx-story-avatar fx-story-initial\">".concat(FX.esc(name.slice(0, 1).toUpperCase()), "</span>"), "<span class=\"fx-story-name\">").concat(FX.esc(name), "</span></button>"));
                        _j.label = 10;
                    case 10:
                        groups_1_1 = groups_1.next();
                        return [3 /*break*/, 3];
                    case 11: return [3 /*break*/, 14];
                    case 12:
                        e_1_1 = _j.sent();
                        e_1 = { error: e_1_1 };
                        return [3 /*break*/, 14];
                    case 13:
                        try {
                            if (groups_1_1 && !groups_1_1.done && (_e = groups_1.return)) _e.call(groups_1);
                        }
                        finally { if (e_1) throw e_1.error; }
                        return [7 /*endfinally*/];
                    case 14:
                        host.innerHTML = "<div class=\"fx-story-row\">".concat(cards.join(''), "</div>");
                        FXStates.loaded(host);
                        host.onclick = function (event) {
                            if (event.target.closest('[data-add-status]')) {
                                $('#status-modal').classList.add('open');
                                return;
                            }
                            var card = event.target.closest('[data-story-user]');
                            if (!card)
                                return;
                            var rows = groups.get(card.dataset.storyUser) || [];
                            var index = 0;
                            var show = function () { return __awaiter(_this, void 0, void 0, function () {
                                var row, url, _a, modal, owner;
                                var _b, _c, _d;
                                return __generator(this, function (_e) {
                                    switch (_e.label) {
                                        case 0:
                                            row = rows[index];
                                            if (!row.media_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(row.media_path)];
                                        case 1:
                                            _a = _e.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = '';
                                            _e.label = 3;
                                        case 3:
                                            url = _a;
                                            modal = document.querySelector('.fx-story-viewer');
                                            if (!modal) {
                                                modal = document.createElement('div');
                                                modal.className = 'fx-story-viewer';
                                                document.body.append(modal);
                                            }
                                            owner = ((_b = row.profiles) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = row.profiles) === null || _c === void 0 ? void 0 : _c.username) || 'Frnxup member';
                                            modal.innerHTML = "<section class=\"fx-story-panel\"><header><b>".concat(FX.esc(owner), "</b><small>").concat(FX.esc(FX.relative(row.created_at)), "</small><button class=\"fx-story-close\" type=\"button\">\u00D7</button></header><div class=\"fx-story-content\">").concat(row.text ? "<p>".concat(FX.esc(row.text), "</p>") : '').concat(url ? (row.media_type === 'video' ? "<video src=\"".concat(FX.esc(url), "\" controls autoplay playsinline></video>") : "<img src=\"".concat(FX.esc(url), "\" alt=\"Status photo\">")) : '', "</div><footer><span>").concat(index + 1, " / ").concat(rows.length, "</span>").concat(url ? '<button type="button" class="fx-story-save">↓ Save to device</button>' : '', "<button type=\"button\" class=\"fx-story-prev\" ").concat(index === 0 ? 'disabled' : '', ">Previous</button><button type=\"button\" class=\"fx-story-next\" ").concat(index >= rows.length - 1 ? 'disabled' : '', ">Next</button></footer><small class=\"fx-story-expiry\">Expires ").concat(FX.time(row.expires_at), "</small></section>");
                                            modal.classList.add('open');
                                            modal.querySelector('.fx-story-close').onclick = function () { return modal.classList.remove('open'); };
                                            modal.querySelector('.fx-story-prev').onclick = function () { if (index > 0) {
                                                index--;
                                                show();
                                            } };
                                            modal.querySelector('.fx-story-next').onclick = function () { if (index < rows.length - 1) {
                                                index++;
                                                show();
                                            } };
                                            (_d = modal.querySelector('.fx-story-save')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function () { var _a, _b; return (_a = window.FXMediaTools) === null || _a === void 0 ? void 0 : _a.save(url, "frnxup-status-".concat(row.id, ".").concat((((_b = row.media_path) === null || _b === void 0 ? void 0 : _b.split('.').pop()) || (row.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase())); });
                                            return [2 /*return*/];
                                    }
                                });
                            }); };
                            show();
                        };
                        return [2 /*return*/];
                }
            });
        });
    }
    function observeFeedVideos(host) {
        var _a;
        if (feedMediaObserver)
            feedMediaObserver.disconnect();
        var videos = __spreadArray([], __read(host.querySelectorAll('[data-feed-video]')), false);
        if (!videos.length)
            return;
        var reduced = (_a = window.matchMedia) === null || _a === void 0 ? void 0 : _a.call(window, '(prefers-reduced-motion: reduce)').matches;
        feedMediaObserver = new IntersectionObserver(function (entries) { return entries.forEach(function (entry) {
            var video = entry.target;
            if (entry.isIntersecting && entry.intersectionRatio >= .45 && !reduced) {
                video.muted = video.dataset.userMuted !== 'false';
                video.play().catch(function () { });
            }
            else
                video.pause();
        }); }, { threshold: [0, .2, .45, .75] });
        videos.forEach(function (video) { video.muted = true; feedMediaObserver.observe(video); });
    }
    function captionMarkup(body, kind) {
        if (kind === void 0) { kind = 'post'; }
        if (!body)
            return '';
        var safe = FX.esc(body);
        if (kind === 'reel')
            return "<div class=\"fx-feed-reel-caption fx-post-caption is-collapsed\" data-post-caption><p class=\"fx-caption-text\">".concat(safe, "</p><button type=\"button\" class=\"fx-caption-toggle\" data-caption-toggle hidden>See all</button></div>");
        return "<div class=\"post-text fx-post-caption is-collapsed\" data-post-caption><span class=\"fx-caption-text\">".concat(safe, "</span><button type=\"button\" class=\"fx-caption-toggle\" data-caption-toggle hidden>See all</button></div>");
    }
    function setupPostCaptions(host) {
        var captions = __spreadArray([], __read(host.querySelectorAll('[data-post-caption]')), false);
        if (!captions.length)
            return;
        var measure = function () { return captions.forEach(function (caption) {
            var text = caption.querySelector('.fx-caption-text'), button = caption.querySelector('[data-caption-toggle]');
            if (!text || !button)
                return;
            // Character count catches long text even on browsers where line-clamp
            // doesn't expose the unclamped height through scrollHeight.
            var longByLength = (text.textContent || '').trim().length > 180;
            var longByLayout = text.scrollHeight > text.clientHeight + 2;
            var shouldCollapse = longByLength || longByLayout;
            button.hidden = !shouldCollapse;
            if (!shouldCollapse) {
                caption.classList.remove('is-collapsed', 'is-expanded');
            }
        }); };
        if ('requestAnimationFrame' in window)
            requestAnimationFrame(measure);
        else
            setTimeout(measure, 0);
    }
    function pollMarkup(postId, poll, myVote, results) { if (!poll)
        return ''; var total = results.reduce(function (n, r) { return n + Number(r.vote_count || 0); }, 0), closed = new Date(poll.expires_at) <= new Date(), reveal = myVote !== undefined || closed; return "<div class=\"poll-widget\"><div class=\"poll-question\">".concat(FX.esc(poll.question), "</div>").concat((poll.options || []).map(function (label, index) { var r = results.find(function (x) { return Number(x.option_index) === index; }), count = Number((r === null || r === void 0 ? void 0 : r.vote_count) || 0), pct = total ? Math.round(count * 100 / total) : 0; return reveal ? "<div class=\"poll-result\"><span class=\"poll-result-bar\" style=\"width:".concat(pct, "%\"></span><div class=\"poll-result-label\"><b>").concat(FX.esc(label), " ").concat(myVote === index ? '✓' : '', "</b><span>").concat(pct, "% \u00B7 ").concat(count, "</span></div></div>") : "<button class=\"poll-choice\" data-poll-vote=\"".concat(postId, "\" data-option=\"").concat(index, "\">").concat(FX.esc(label), "</button>"); }).join(''), "<div class=\"poll-meta\">").concat(total, " vote").concat(total === 1 ? '' : 's', " \u00B7 ").concat(closed ? 'Poll closed' : "Closes ".concat(FX.time(poll.expires_at)), "</div></div>"); }
    function appendSponsoredAds(host) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, ads, error, cards, nodes, children, insertAt, adNodes, observer_1, _2;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_get_feed', { p_limit: 2 })];
                    case 1:
                        _a = _b.sent(), ads = _a.data, error = _a.error;
                        if (error || !(ads === null || ads === void 0 ? void 0 : ads.length))
                            return [2 /*return*/];
                        return [4 /*yield*/, Promise.all(ads.map(function (ad) { return __awaiter(_this, void 0, void 0, function () {
                                var media, _a, _3, destination, mediaMarkup;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            media = '';
                                            if (!ad.media_path) return [3 /*break*/, 6];
                                            _b.label = 1;
                                        case 1:
                                            _b.trys.push([1, 5, , 6]);
                                            if (!/^https:\/\//i.test(ad.media_path)) return [3 /*break*/, 2];
                                            _a = ad.media_path;
                                            return [3 /*break*/, 4];
                                        case 2: return [4 /*yield*/, FX.mediaUrl(ad.media_path)];
                                        case 3:
                                            _a = _b.sent();
                                            _b.label = 4;
                                        case 4:
                                            media = _a;
                                            return [3 /*break*/, 6];
                                        case 5:
                                            _3 = _b.sent();
                                            return [3 /*break*/, 6];
                                        case 6:
                                            destination = /^https:\/\//i.test(ad.destination_url || '') ? ad.destination_url : '';
                                            mediaMarkup = media ? (ad.media_type === 'video' ? "<video class=\"fx-sponsored-video\" src=\"".concat(FX.esc(media), "\" controls playsinline preload=\"metadata\"></video>") : "<a class=\"fx-sponsored-media\" data-ad-click=\"".concat(FX.esc(ad.campaign_id), "\" data-ad-creative=\"").concat(FX.esc(ad.creative_id), "\" href=\"").concat(FX.esc(destination || '#'), "\" ").concat(destination ? 'target="_blank" rel="noopener noreferrer"' : '', "><img src=\"").concat(FX.esc(media), "\" alt=\"").concat(FX.esc(ad.headline), "\" loading=\"lazy\"></a>")) : '';
                                            return [2 /*return*/, "<article class=\"post-card fx-sponsored-ad\" data-ad-card=\"".concat(FX.esc(ad.campaign_id), "\" data-ad-creative=\"").concat(FX.esc(ad.creative_id), "\"><div class=\"post-head\"><div class=\"post-author\"><div class=\"avatar\">AD</div><div><b>").concat(FX.esc(ad.business_name || 'Sponsored'), "</b><small>Sponsored \u00B7 Advertisement</small></div></div><span class=\"fx-sponsored-label\">Sponsored</span></div>").concat(mediaMarkup, "<div class=\"post-text\"><b>").concat(FX.esc(ad.headline), "</b>").concat(ad.body ? "<p>".concat(FX.esc(ad.body), "</p>") : '', "</div>").concat(destination ? "<a class=\"button primary fx-sponsored-cta\" data-ad-click=\"".concat(FX.esc(ad.campaign_id), "\" data-ad-creative=\"").concat(FX.esc(ad.creative_id), "\" href=\"").concat(FX.esc(destination), "\" target=\"_blank\" rel=\"noopener noreferrer\">").concat(FX.esc(ad.call_to_action || 'Learn more'), " \u2197</a>") : '', "</article>")];
                                    }
                                });
                            }); }))];
                    case 2:
                        cards = _b.sent();
                        if (!cards.length)
                            return [2 /*return*/];
                        nodes = cards.join('');
                        children = host.children;
                        insertAt = Math.min(3, children.length);
                        if (children.length > insertAt)
                            children[insertAt].insertAdjacentHTML('beforebegin', nodes);
                        else
                            host.insertAdjacentHTML('beforeend', nodes);
                        adNodes = __spreadArray([], __read(host.querySelectorAll('[data-ad-card]')), false).filter(function (n) { return n.dataset.adTracked !== '1'; });
                        if ('IntersectionObserver' in window) {
                            observer_1 = new IntersectionObserver(function (entries) { return entries.forEach(function (entry) { if (entry.isIntersecting) {
                                var el = entry.target;
                                el.dataset.adTracked = '1';
                                FX.client.rpc('frnxup_ads_record_impression', { p_campaign_id: el.dataset.adCard, p_creative_id: el.dataset.adCreative }).catch(function () { });
                                observer_1.unobserve(el);
                            } }); }, { threshold: .5 });
                            adNodes.forEach(function (n) { return observer_1.observe(n); });
                        }
                        else
                            adNodes.forEach(function (n) { n.dataset.adTracked = '1'; FX.client.rpc('frnxup_ads_record_impression', { p_campaign_id: n.dataset.adCard, p_creative_id: n.dataset.adCreative }).catch(function () { }); });
                        host.querySelectorAll('[data-ad-click]').forEach(function (link) { return link.addEventListener('click', function (event) { var href = link.href; if (!href || href.endsWith('#'))
                            return; event.preventDefault(); window.open(href, '_blank', 'noopener,noreferrer'); FX.client.rpc('frnxup_ads_record_click', { p_campaign_id: link.dataset.adClick, p_creative_id: link.dataset.adCreative }).catch(function () { }); }); });
                        return [3 /*break*/, 4];
                    case 3:
                        _2 = _b.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadFeed() {
        return __awaiter(this, void 0, void 0, function () {
            var host, q, _a, fs, friendshipError, ids_1, _b, data, error, ids, authorIds, _c, authorPages, authorPagesError, pageById, pageByOwner, memberFollowIds, pageFollowIds, followingMembers, followingPages, result, result, ids2, repostIds, repostAuthors, _d, originals, originalError, _e, mediaRowsResult, pollResult, voteResult, commentsResult, actionCounts, dependentError, mediaByPost, data_1, data_1_1, post, allMedia, _f, urls, authorAvatars, pageAvatars, pageAvatarMap, urlMap, polls, votes, commentCounts, resultRows, _g, r, pollResultsError, pollMap, _h;
            var e_2, _j;
            var _this = this;
            var _k, _l;
            return __generator(this, function (_m) {
                switch (_m.label) {
                    case 0:
                        host = $('#feed-list');
                        if (!host)
                            return [2 /*return*/];
                        if (!FX.client) {
                            FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (!FX.user) {
                            FXStates.empty(host, { title: 'Sign in to see your feed', message: 'Posts from friends and communities will appear here.' });
                            return [2 /*return*/];
                        }
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your feed', message: 'Fetching the latest posts from your Frnxup community.' });
                        q = FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,content_type,visibility,created_at,profiles!posts_user_id_fkey(username,display_name,avatar_path),post_reactions(user_id,reaction),repost_of').eq('status', 'published').order('created_at', { ascending: false }).limit(40);
                        if (activeContentFilter !== 'all')
                            q = q.eq('content_type', activeContentFilter);
                        if (!(activeFilter === 'friends')) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 1:
                        _a = _m.sent(), fs = _a.data, friendshipError = _a.error;
                        if (friendshipError) {
                            FXStates.fail(host, friendshipError, { retry: loadFeed });
                            return [2 /*return*/];
                        }
                        ids_1 = (fs || []).map(function (x) { return x.user_a === FX.user.id ? x.user_b : x.user_a; });
                        if (!ids_1.length) {
                            FXStates.empty(host, { title: 'Your friends-only feed is empty', message: 'Add friends to see their updates here.' });
                            return [2 /*return*/];
                        }
                        q = q.in('user_id', ids_1);
                        _m.label = 2;
                    case 2: return [4 /*yield*/, q];
                    case 3:
                        _b = _m.sent(), data = _b.data, error = _b.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadFeed });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'Your feed is waiting for its first post', message: 'There are no posts to show right now. Share something or connect with more people.' });
                            return [2 /*return*/];
                        }
                        ids = data.map(function (p) { return p.id; });
                        authorIds = __spreadArray([], __read(new Set(data.map(function (p) { return p.user_id; }).filter(Boolean))), false);
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,is_primary,visibility_mode').in('owner_user_id', authorIds).eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false })];
                    case 4:
                        _c = _m.sent(), authorPages = _c.data, authorPagesError = _c.error;
                        if (authorPagesError) {
                            FXStates.fail(host, authorPagesError, { retry: loadFeed, title: 'Page identity information could not be loaded' });
                            return [2 /*return*/];
                        }
                        pageById = new Map((authorPages || []).map(function (x) { return [x.id, x]; }));
                        pageByOwner = new Map();
                        __spreadArray([], __read((authorPages || [])), false).sort(function (a, b) { return Number(!!b.is_primary) - Number(!!a.is_primary); }).forEach(function (x) { if (!pageByOwner.has(x.owner_user_id))
                            pageByOwner.set(x.owner_user_id, x); });
                        memberFollowIds = authorIds.filter(function (id) { return id !== FX.user.id; }), pageFollowIds = __spreadArray([], __read(new Set(data.map(function (post) { return post.page_id; }).filter(Boolean))), false);
                        followingMembers = new Set(), followingPages = new Set();
                        if (!memberFollowIds.length) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.from('user_follows').select('following_id').eq('follower_id', FX.user.id).in('following_id', memberFollowIds)];
                    case 5:
                        result = _m.sent();
                        if (!result.error)
                            followingMembers = new Set((result.data || []).map(function (row) { return row.following_id; }));
                        _m.label = 6;
                    case 6:
                        if (!pageFollowIds.length) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').select('page_id').eq('user_id', FX.user.id).in('page_id', pageFollowIds)];
                    case 7:
                        result = _m.sent();
                        if (!result.error)
                            followingPages = new Set((result.data || []).map(function (row) { return row.page_id; }));
                        _m.label = 8;
                    case 8:
                        ids2 = ids;
                        repostIds = __spreadArray([], __read(new Set(data.map(function (p) { return p.repost_of; }).filter(Boolean))), false);
                        repostAuthors = new Map();
                        if (!repostIds.length) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.from('posts').select('id,profiles!posts_user_id_fkey(username,display_name)').in('id', repostIds)];
                    case 9:
                        _d = _m.sent(), originals = _d.data, originalError = _d.error;
                        if (originalError) {
                            FXStates.fail(host, originalError, { retry: loadFeed, title: 'Reposted content could not be loaded' });
                            return [2 /*return*/];
                        }
                        repostAuthors = new Map((originals || []).map(function (x) { return [x.id, x.profiles]; }));
                        _m.label = 10;
                    case 10: return [4 /*yield*/, Promise.all([
                            FX.client.from('post_media').select('id,post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true }),
                            FX.client.from('post_polls').select('post_id,question,options,expires_at').in('post_id', ids),
                            FX.client.from('poll_votes').select('post_id,option_index').eq('user_id', FX.user.id).in('post_id', ids),
                            FX.client.from('post_comments').select('post_id').in('post_id', ids).eq('status', 'published'),
                            ((_k = window.FXPostReactions) === null || _k === void 0 ? void 0 : _k.loadCounts(ids)) || Promise.resolve(new Map())
                        ])];
                    case 11:
                        _e = __read.apply(void 0, [_m.sent(), 5]), mediaRowsResult = _e[0], pollResult = _e[1], voteResult = _e[2], commentsResult = _e[3], actionCounts = _e[4];
                        dependentError = (_l = [mediaRowsResult, pollResult, voteResult, commentsResult].find(function (result) { return result === null || result === void 0 ? void 0 : result.error; })) === null || _l === void 0 ? void 0 : _l.error;
                        if (dependentError) {
                            FXStates.fail(host, dependentError, { retry: loadFeed, title: 'Post media or poll information could not be loaded' });
                            return [2 /*return*/];
                        }
                        mediaByPost = new Map();
                        (mediaRowsResult.data || []).forEach(function (row) { if (!mediaByPost.has(row.post_id))
                            mediaByPost.set(row.post_id, []); mediaByPost.get(row.post_id).push(row); });
                        try {
                            for (data_1 = __values(data), data_1_1 = data_1.next(); !data_1_1.done; data_1_1 = data_1.next()) {
                                post = data_1_1.value;
                                if (!mediaByPost.has(post.id) && post.media_path)
                                    mediaByPost.set(post.id, [{ post_id: post.id, media_path: post.media_path, media_type: post.media_type || 'image', sort_order: 1 }]);
                            }
                        }
                        catch (e_2_1) { e_2 = { error: e_2_1 }; }
                        finally {
                            try {
                                if (data_1_1 && !data_1_1.done && (_j = data_1.return)) _j.call(data_1);
                            }
                            finally { if (e_2) throw e_2.error; }
                        }
                        allMedia = __spreadArray([], __read(mediaByPost.values()), false).flat();
                        return [4 /*yield*/, Promise.all([Promise.all(allMedia.map(function (item) { return FX.mediaUrl(item.media_path); })), Promise.all(data.map(function (post) { var _a; return ((_a = post.profiles) === null || _a === void 0 ? void 0 : _a.avatar_path) ? FX.mediaUrl(post.profiles.avatar_path) : ''; })), Promise.all((authorPages || []).map(function (page) { return page.avatar_path ? FX.mediaUrl(page.avatar_path) : ''; }))])];
                    case 12:
                        _f = __read.apply(void 0, [_m.sent(), 3]), urls = _f[0], authorAvatars = _f[1], pageAvatars = _f[2];
                        pageAvatarMap = new Map((authorPages || []).map(function (page, index) { return [page.id, pageAvatars[index]]; }));
                        urlMap = new Map(allMedia.map(function (item, index) { return [item.media_path, urls[index]]; }));
                        polls = pollResult.data || [], votes = Object.fromEntries((voteResult.data || []).map(function (v) { return [v.post_id, Number(v.option_index)]; }));
                        commentCounts = new Map();
                        (commentsResult.data || []).forEach(function (row) { return commentCounts.set(row.post_id, (commentCounts.get(row.post_id) || 0) + 1); });
                        resultRows = [];
                        if (!polls.length) return [3 /*break*/, 14];
                        return [4 /*yield*/, FX.client.rpc('frnxup_poll_results', { p_post_ids: polls.map(function (x) { return x.post_id; }) })];
                    case 13:
                        _g = _m.sent(), r = _g.data, pollResultsError = _g.error;
                        if (pollResultsError) {
                            FXStates.fail(host, pollResultsError, { retry: loadFeed, title: 'Poll results could not be loaded' });
                            return [2 /*return*/];
                        }
                        resultRows = r || [];
                        _m.label = 14;
                    case 14:
                        pollMap = Object.fromEntries(polls.map(function (x) { return [x.post_id, x]; }));
                        _h = host;
                        return [4 /*yield*/, Promise.all(data.map(function (p, postIndex) { return __awaiter(_this, void 0, void 0, function () {
                                var mine, pResults, media, galleryKey, page, supportPage, authorName, authorLink, avatarUrl, supportBadge, contentType, gallery, isPage, followId, following, canFollow, followButton, isReel, shouldCollapseCaption, postCaption, myReaction, actions;
                                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
                                return __generator(this, function (_r) {
                                    switch (_r.label) {
                                        case 0:
                                            mine = (_a = p.post_reactions) === null || _a === void 0 ? void 0 : _a.some(function (r) { return r.user_id === FX.user.id; }), pResults = resultRows.filter(function (r) { return r.post_id === p.id; });
                                            media = (mediaByPost.get(p.id) || []).map(function (item) { var _a; return ({ id: item.id, url: urlMap.get(item.media_path), type: item.media_type, name: "frnxup-".concat(p.id, "-").concat(item.sort_order, ".").concat((((_a = item.media_path) === null || _a === void 0 ? void 0 : _a.split('.').pop()) || (item.media_type === 'video' ? 'mp4' : 'jpg')).toLowerCase()) }); }).filter(function (item) { return item.url; });
                                            galleryKey = "post-".concat(p.id);
                                            page = p.page_id ? pageById.get(p.page_id) : null;
                                            supportPage = pageByOwner.get(p.user_id) || page;
                                            authorName = ((_b = p.profiles) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = p.profiles) === null || _c === void 0 ? void 0 : _c.username) || 'Frnxup member';
                                            authorLink = "/Dashboard/profile.html?id=".concat(encodeURIComponent(p.user_id));
                                            avatarUrl = authorAvatars[postIndex];
                                            supportBadge = supportPage ? "<a class=\"fx-post-support-badge\" href=\"/Pages/view.html?slug=".concat(encodeURIComponent(supportPage.slug), "\" aria-label=\"Open ").concat(FX.esc(authorName), "\u2019s Frnxup Page\" title=\"Open Frnxup Page\">SUPPORT</a>") : '';
                                            contentType = p.content_type || (((_d = media[0]) === null || _d === void 0 ? void 0 : _d.type) === 'video' ? 'video' : media.length ? 'image' : 'text');
                                            gallery = '';
                                            if (!(media.length > 1 && media.every(function (item) { return item.id; }) && window.FXPostMediaInteractions)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, window.FXPostMediaInteractions.render(media, { scope: 'post', parentId: p.id, title: 'Photos and videos in post' })];
                                        case 1:
                                            gallery = _r.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            if (contentType === 'reel' && ((_e = media[0]) === null || _e === void 0 ? void 0 : _e.type) === 'video') {
                                                isPage = !!page, followId = isPage ? page.id : p.user_id, following = isPage ? followingPages.has(followId) : followingMembers.has(followId), canFollow = isPage ? page.owner_user_id !== FX.user.id : p.user_id !== FX.user.id;
                                                followButton = canFollow && !isPage ? "<button type=\"button\" class=\"fx-feed-reel-follow ".concat(following ? 'following' : '', "\" data-feed-follow-id=\"").concat(FX.esc(followId), "\" data-feed-follow-kind=\"member\" data-feed-following=\"").concat(following ? '1' : '0', "\">").concat(following ? 'Following ✓' : 'Follow', "</button>") : '';
                                                gallery = "<section class=\"fx-feed-reel-media\"><video data-feed-video=\"".concat(p.id, "\" class=\"fx-feed-auto-video fx-feed-reel-video\" src=\"").concat(FX.esc(media[0].url), "\" muted loop playsinline preload=\"metadata\" aria-label=\"Reel video\"></video><div class=\"fx-feed-reel-shade\"></div><button class=\"fx-feed-video-sound\" type=\"button\" data-feed-sound=\"").concat(p.id, "\" aria-label=\"Turn sound on\">\uD83D\uDD07</button><div class=\"fx-feed-reel-info\"><div class=\"fx-feed-reel-creator\"><b>").concat(FX.esc(authorName), "</b>").concat(supportBadge).concat(followButton, "</div><span>").concat(FX.esc(((_f = p.profiles) === null || _f === void 0 ? void 0 : _f.username) ? "@".concat(p.profiles.username) : 'Frnxup creator'), "</span>").concat(p.body ? captionMarkup(p.body, 'reel') : '', "<a href=\"/Reels/index.html?post=").concat(encodeURIComponent(p.id), "\">Open full-screen Reels \u2197</a></div></section>");
                                            }
                                            else if (media.length === 1 && ((_g = media[0]) === null || _g === void 0 ? void 0 : _g.type) === 'video') {
                                                gallery = "<div class=\"fx-feed-video-card\"><video data-feed-video=\"".concat(p.id, "\" class=\"fx-feed-auto-video\" src=\"").concat(FX.esc(media[0].url), "\" muted playsinline controls preload=\"metadata\" aria-label=\"Video post\"></video><button type=\"button\" class=\"fx-feed-video-sound\" data-feed-sound=\"").concat(p.id, "\" aria-label=\"Turn sound on\">\uD83D\uDD07 Sound</button></div>");
                                            }
                                            else if (media.length > 1 && media.every(function (item) { return item.type === 'image'; })) {
                                                gallery = ((_h = window.FXMediaTools) === null || _h === void 0 ? void 0 : _h.carousel(media, galleryKey, 'Photos in post')) || '';
                                            }
                                            else if (media.length) {
                                                gallery = ((_j = window.FXMediaTools) === null || _j === void 0 ? void 0 : _j.collage(media, galleryKey, 'Post media')) || '';
                                            }
                                            _r.label = 3;
                                        case 3:
                                            isReel = contentType === 'reel';
                                            shouldCollapseCaption = isReel || contentType === 'image' || contentType === 'video';
                                            postCaption = p.body ? (isReel ? captionMarkup(p.body, 'reel') : shouldCollapseCaption ? captionMarkup(p.body) : "<div class=\"post-text\">".concat(FX.esc(p.body), "</div>")) : '';
                                            myReaction = ((_l = (_k = p.post_reactions) === null || _k === void 0 ? void 0 : _k.find(function (reaction) { return reaction.user_id === FX.user.id; })) === null || _l === void 0 ? void 0 : _l.reaction) || '';
                                            actions = ((_m = window.FXPostReactions) === null || _m === void 0 ? void 0 : _m.markup(p.id, p.post_reactions || [], commentCounts.get(p.id) || 0, actionCounts.get(p.id) || {})) || "<div class=\"post-actions\"><button data-comment=\"".concat(p.id, "\">Comments</button></div>");
                                            return [2 /*return*/, "<article class=\"card post-card fx-post-card-".concat(FX.esc(contentType), "\" data-post=\"").concat(p.id, "\" data-owner=\"").concat(p.user_id, "\" data-content-type=\"").concat(FX.esc(contentType), "\" data-my-reaction=\"").concat(FX.esc(myReaction), "\"><div class=\"post-header\"><a class=\"avatar\" href=\"").concat(authorLink, "\">").concat(avatarUrl ? "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"\">") : FX.esc(authorName.slice(0, 2).toUpperCase()), "</a><div class=\"post-head-copy\"><div class=\"fx-post-author-line\"><b><a href=\"").concat(authorLink, "\">").concat(FX.esc(authorName), "</a></b>").concat(supportBadge, "</div><small>@").concat(FX.esc(((_o = p.profiles) === null || _o === void 0 ? void 0 : _o.username) || 'member'), " \u00B7 ").concat(FX.relative(p.created_at), " \u00B7 ").concat(FX.esc(p.visibility), "</small></div><button class=\"post-more\" data-post-menu=\"").concat(p.id, "\" aria-label=\"Post options\" title=\"Post options\">\u2022\u2022\u2022</button></div>").concat(p.repost_of ? "<div class=\"repost-label\">\u21BB Reposted from ".concat(FX.esc(((_p = repostAuthors.get(p.repost_of)) === null || _p === void 0 ? void 0 : _p.display_name) || ((_q = repostAuthors.get(p.repost_of)) === null || _q === void 0 ? void 0 : _q.username) || 'another member'), "</div>") : '').concat(postCaption).concat(gallery).concat(pollMarkup(p.id, pollMap[p.id], votes[p.id], pResults)).concat(actions, "</article>")];
                                    }
                                });
                            }); }))];
                    case 15:
                        _h.innerHTML = _m.sent();
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 16:
                        _m.sent();
                        FXStates.loaded(host);
                        setupPostCaptions(host);
                        observeFeedVideos(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function createPost() {
        return __awaiter(this, void 0, void 0, function () {
            var body, files, visibility, msg, pollActive, question, options, submit, uploaded, postId, files_1, files_1_1, file, path, e_3_1, first, activePageId, _a, post, error, uploaded_1, uploaded_1_1, item, mediaError, e_4_1, expiry, pollError, uploadPreview, postEditor, e_5;
            var e_3, _b, e_4, _c;
            var _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        body = $('#post-content').value.trim(), files = __spreadArray([], __read(($('#post-media').files || [])), false), visibility = $('#post-visibility').value, msg = $('#post-message'), pollActive = !$('#poll-builder').hidden, question = $('#poll-question').value.trim(), options = __spreadArray([], __read(document.querySelectorAll('.poll-option')), false).map(function (x) { return x.value.trim(); }).filter(Boolean);
                        if (!body && !files.length && !pollActive) {
                            FX.setMessage(msg, 'Write something, attach media or create a poll.', 'error');
                            return [2 /*return*/];
                        }
                        if (pollActive && (question.length < 3 || options.length < 2)) {
                            FX.setMessage(msg, 'Add a poll question and at least two options.', 'error');
                            return [2 /*return*/];
                        }
                        if (files.length > 20 || files.some(function (file) { return !file.type.startsWith('image/') && !file.type.startsWith('video/'); })) {
                            FX.setMessage(msg, 'Choose up to 20 photos and videos.', 'error');
                            return [2 /*return*/];
                        }
                        if (!FX.user) {
                            location.href = '/Auth/index.html';
                            return [2 /*return*/];
                        }
                        submit = $('#publish-post');
                        submit.disabled = true;
                        if ($('#publish-post-top'))
                            $('#publish-post-top').disabled = true;
                        uploaded = [], postId = null;
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 22, 27, 28]);
                        _f.label = 2;
                    case 2:
                        _f.trys.push([2, 7, 8, 9]);
                        files_1 = __values(files), files_1_1 = files_1.next();
                        _f.label = 3;
                    case 3:
                        if (!!files_1_1.done) return [3 /*break*/, 6];
                        file = files_1_1.value;
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 4:
                        path = _f.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _f.label = 5;
                    case 5:
                        files_1_1 = files_1.next();
                        return [3 /*break*/, 3];
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        e_3_1 = _f.sent();
                        e_3 = { error: e_3_1 };
                        return [3 /*break*/, 9];
                    case 8:
                        try {
                            if (files_1_1 && !files_1_1.done && (_b = files_1.return)) _b.call(files_1);
                        }
                        finally { if (e_3) throw e_3.error; }
                        return [7 /*endfinally*/];
                    case 9:
                        first = uploaded[0] || null;
                        activePageId = FX.activePageId();
                        return [4 /*yield*/, FX.client.from('posts').insert({ user_id: FX.user.id, page_id: activePageId, body: body || question, media_path: (first === null || first === void 0 ? void 0 : first.media_path) || null, media_type: (first === null || first === void 0 ? void 0 : first.media_type) || null, content_type: !uploaded.length ? 'text' : (first === null || first === void 0 ? void 0 : first.media_type) === 'video' ? 'video' : 'image', visibility: visibility, location_label: $('#post-location-label').value.trim() || null }).select('id').single()];
                    case 10:
                        _a = _f.sent(), post = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        _f.label = 11;
                    case 11:
                        _f.trys.push([11, 16, 17, 18]);
                        uploaded_1 = __values(uploaded), uploaded_1_1 = uploaded_1.next();
                        _f.label = 12;
                    case 12:
                        if (!!uploaded_1_1.done) return [3 /*break*/, 15];
                        item = uploaded_1_1.value;
                        return [4 /*yield*/, FX.client.from('post_media').insert(__assign({ post_id: post.id }, item))];
                    case 13:
                        mediaError = (_f.sent()).error;
                        if (mediaError)
                            throw new Error("".concat(mediaError.message, ". Ensure the post-photo migration has been run in Supabase."));
                        _f.label = 14;
                    case 14:
                        uploaded_1_1 = uploaded_1.next();
                        return [3 /*break*/, 12];
                    case 15: return [3 /*break*/, 18];
                    case 16:
                        e_4_1 = _f.sent();
                        e_4 = { error: e_4_1 };
                        return [3 /*break*/, 18];
                    case 17:
                        try {
                            if (uploaded_1_1 && !uploaded_1_1.done && (_c = uploaded_1.return)) _c.call(uploaded_1);
                        }
                        finally { if (e_4) throw e_4.error; }
                        return [7 /*endfinally*/];
                    case 18:
                        if (!pollActive) return [3 /*break*/, 20];
                        expiry = new Date(Date.now() + Number($('#poll-duration').value) * 86400000).toISOString();
                        return [4 /*yield*/, FX.client.from('post_polls').insert({ post_id: post.id, question: question, options: options, expires_at: expiry })];
                    case 19:
                        pollError = (_f.sent()).error;
                        if (pollError)
                            throw pollError;
                        _f.label = 20;
                    case 20:
                        $('#post-modal').classList.remove('open');
                        document.body.classList.remove('fx-create-post-open');
                        $('#post-content').value = '';
                        $('#post-media').value = '';
                        $('#post-location-label').value = '';
                        $('#poll-question').value = '';
                        document.querySelectorAll('.poll-option').forEach(function (x) { return x.value = ''; });
                        $('#poll-builder').hidden = true;
                        uploadPreview = document.querySelector('.fx-upload-preview[data-for="post-media"]');
                        if (uploadPreview)
                            uploadPreview.innerHTML = '';
                        postEditor = $('#post-modal');
                        postEditor.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) { return panel.hidden = true; });
                        (_d = postEditor.querySelector('[data-fx-composer-details]')) === null || _d === void 0 ? void 0 : _d.setAttribute('hidden', '');
                        postEditor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location],[data-fx-meta-background]').forEach(function (input) { return input.value = ''; });
                        postEditor.querySelectorAll('[data-fx-tag-list]').forEach(function (host) { return host.innerHTML = ''; });
                        postEditor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location]').forEach(function (input) { return input.value = ''; });
                        postEditor.querySelectorAll('[data-fx-feeling]').forEach(function (button) { return button.classList.remove('is-selected'); });
                        $('#post-content').style.backgroundColor = '#FBF8FE';
                        postEditor.querySelectorAll('[data-post-bg]').forEach(function (button, index) { return button.classList.toggle('is-active', index === 0); });
                        $('#post-content-count').textContent = '0';
                        FX.toast(uploaded.length > 1 ? 'Your photo and video post has been published.' : pollActive ? 'Your poll has been published.' : 'Your post has been published.');
                        ((_e = msg.nextElementSibling) === null || _e === void 0 ? void 0 : _e.matches('[data-fx-upload-state-slot]')) && msg.nextElementSibling.remove();
                        msg.textContent = '';
                        return [4 /*yield*/, loadFeed()];
                    case 21:
                        _f.sent();
                        return [3 /*break*/, 28];
                    case 22:
                        e_5 = _f.sent();
                        if (!postId) return [3 /*break*/, 24];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId)];
                    case 23:
                        _f.sent();
                        _f.label = 24;
                    case 24:
                        if (!uploaded.length) return [3 /*break*/, 26];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (x) { return x.media_path; }))];
                    case 25:
                        _f.sent();
                        _f.label = 26;
                    case 26:
                        FXStates.failUpload(msg, e_5, { retry: createPost });
                        return [3 /*break*/, 28];
                    case 27:
                        submit.disabled = false;
                        if ($('#publish-post-top'))
                            $('#publish-post-top').disabled = false;
                        return [7 /*endfinally*/];
                    case 28: return [2 /*return*/];
                }
            });
        });
    }
    function setCapturedPostFile(file) {
        var input = $('#post-media');
        var transfer = new DataTransfer();
        transfer.items.add(file);
        input.files = transfer.files;
        input.multiple = file.type.startsWith('image/');
        input.accept = file.type.startsWith('image/') ? 'image/*' : 'video/*';
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function launchPostCamera(mode) {
        if (mode === void 0) { mode = 'all'; }
        if (!FX.user) {
            location.href = '/Auth/index.html';
            return;
        }
        $('#post-modal').classList.add('open');
        if (!window.FXCamera) {
            FX.toast('Camera is not available. Choose a file from your device.');
            return;
        }
        window.FXCamera.open({ mode: mode, onFile: setCapturedPostFile });
    }
    function createStatus() {
        return __awaiter(this, void 0, void 0, function () { var body, file, path, kind, expires, error, preview, msg, e_6; var _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    body = $('#status-text').value.trim(), file = $('#status-media').files[0];
                    if (!body && !file) {
                        FX.setMessage('#status-message', 'Write a status or attach media.');
                        return [2 /*return*/];
                    }
                    _b.label = 1;
                case 1:
                    _b.trys.push([1, 5, , 6]);
                    path = null, kind = null;
                    if (!file) return [3 /*break*/, 3];
                    return [4 /*yield*/, FX.upload(file, 'statuses')];
                case 2:
                    path = _b.sent();
                    kind = file.type.startsWith('video/') ? 'video' : 'image';
                    _b.label = 3;
                case 3:
                    expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
                    return [4 /*yield*/, FX.client.from('statuses').insert({ user_id: FX.user.id, text: body, media_path: path, media_type: kind, visibility: $('#status-visibility').value, expires_at: expires })];
                case 4:
                    error = (_b.sent()).error;
                    if (error)
                        throw error;
                    $('#status-modal').classList.remove('open');
                    $('#status-text').value = '';
                    $('#status-media').value = '';
                    preview = document.querySelector('.fx-upload-preview[data-for="status-media"]');
                    if (preview)
                        preview.innerHTML = '';
                    FX.toast('Status shared for 24 hours.');
                    msg = $('#status-message');
                    ((_a = msg.nextElementSibling) === null || _a === void 0 ? void 0 : _a.matches('[data-fx-upload-state-slot]')) && msg.nextElementSibling.remove();
                    msg.textContent = '';
                    loadStatuses();
                    return [3 /*break*/, 6];
                case 5:
                    e_6 = _b.sent();
                    FXStates.failUpload('#status-message', e_6, { retry: createStatus });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        }); });
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden)
        document.querySelectorAll('[data-feed-video]').forEach(function (video) { return video.pause(); }); });
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var initError_1, avatarUrl, next_1, openCreatePost;
        var _a, _b, _c, _d, _e, _f;
        return __generator(this, function (_g) {
            switch (_g.label) {
                case 0:
                    _g.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _g.sent();
                    return [3 /*break*/, 3];
                case 2:
                    initError_1 = _g.sent();
                    ['#suggestions', '#status-list', '#popular-rooms', '#feed-list'].forEach(function (selector) { var host = $(selector); if (host)
                        FXStates.fail(host, initError_1, { retry: function () { return location.reload(); }, title: 'Frnxup feed could not be initialized' }); });
                    return [2 /*return*/];
                case 3:
                    if (!FX.client) {
                        ['#suggestions', '#status-list', '#popular-rooms', '#feed-list'].forEach(function (selector) { var host = $(selector); if (host)
                            FXStates.render(host, 'configuration'); });
                        return [2 /*return*/];
                    }
                    if (!FX.user) return [3 /*break*/, 6];
                    if (FX.settings.posting_enabled === false) {
                        $('#open-post').disabled = true;
                        $('#open-post').textContent = 'Posting is temporarily disabled';
                        if ($('#post-take-photo'))
                            $('#post-take-photo').disabled = true;
                        if ($('#post-record-video'))
                            $('#post-record-video').disabled = true;
                        if ($('#publish-post'))
                            $('#publish-post').disabled = true;
                        if ($('#publish-post-top'))
                            $('#publish-post-top').disabled = true;
                    }
                    if (FX.settings.statuses_enabled === false) {
                        $('#add-status').disabled = true;
                        $('#add-status').textContent = 'Statuses disabled';
                    }
                    $('#composer-avatar').textContent = (((_a = FX.profile) === null || _a === void 0 ? void 0 : _a.display_name) || 'F').slice(0, 1).toUpperCase();
                    $('#composer-modal-name').textContent = ((_b = FX.profile) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = FX.profile) === null || _c === void 0 ? void 0 : _c.username) || 'Your profile';
                    $('#composer-modal-avatar').textContent = (((_d = FX.profile) === null || _d === void 0 ? void 0 : _d.display_name) || 'F').slice(0, 1).toUpperCase();
                    if (!((_e = FX.profile) === null || _e === void 0 ? void 0 : _e.avatar_path)) return [3 /*break*/, 5];
                    return [4 /*yield*/, FX.mediaUrl(FX.profile.avatar_path)];
                case 4:
                    avatarUrl = _g.sent();
                    if (avatarUrl) {
                        $('#composer-avatar').innerHTML = "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"Your profile photo\">");
                        $('#composer-modal-avatar').innerHTML = "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"Your profile photo\">");
                    }
                    _g.label = 5;
                case 5:
                    loadSuggestions();
                    loadStatuses();
                    loadFeed();
                    return [3 /*break*/, 7];
                case 6:
                    next_1 = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                    [['#suggestions', 'Sign in to see people you may know'], ['#status-list', 'Sign in to see status updates'], ['#feed-list', 'Sign in to see your feed']].forEach(function (_a) {
                        var _b = __read(_a, 2), selector = _b[0], title = _b[1];
                        var host = $(selector);
                        if (host)
                            FXStates.render(host, 'auth', { title: title, message: 'This Frnxup feature is available after you sign in.', href: next_1 });
                    });
                    _g.label = 7;
                case 7:
                    loadRooms();
                    (_f = document.querySelector('.fx-home-suggestions-panel')) === null || _f === void 0 ? void 0 : _f.addEventListener('click', function (event) { var control = event.target.closest('[data-home-suggestions-scroll]'); if (!control)
                        return; var track = $('#suggestions'); if (!track)
                        return; var direction = control.dataset.homeSuggestionsScroll === 'prev' ? -1 : 1; track.scrollBy({ left: direction * Math.max(230, track.clientWidth * .78), behavior: 'smooth' }); });
                    openCreatePost = function () { if (!FX.user) {
                        location.href = '/Auth/index.html';
                        return;
                    } $('#post-media').accept = 'image/*,video/*'; $('#post-media').multiple = true; $('#post-modal').classList.add('open'); document.body.classList.add('fx-create-post-open'); $('#post-content').focus(); };
                    $('#open-post').onclick = openCreatePost;
                    $('#post-modal').addEventListener('click', function (event) { if (event.target === $('#post-modal')) {
                        $('#post-modal').classList.remove('open');
                        document.body.classList.remove('fx-create-post-open');
                    } });
                    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && $('#post-modal').classList.contains('open')) {
                        $('#post-modal').classList.remove('open');
                        document.body.classList.remove('fx-create-post-open');
                    } });
                    if ($('#post-take-photo'))
                        $('#post-take-photo').onclick = function () { return launchPostCamera('photo'); };
                    if ($('#post-record-video'))
                        $('#post-record-video').onclick = function () { return launchPostCamera('video'); };
                    if ($('#publish-post-top'))
                        $('#publish-post-top').onclick = createPost;
                    $('#add-poll-option').onclick = function () { var fields = document.querySelectorAll('.poll-option'); if (fields.length >= 6)
                        return FX.toast('A poll can have up to six options.'); var input = document.createElement('input'); input.className = 'poll-option'; input.maxLength = 80; input.placeholder = "Option ".concat(fields.length + 1); $('#poll-options').append(input); };
                    $('#add-status').onclick = function () { if (!FX.user)
                        return location.href = '/Auth/index.html'; $('#status-modal').classList.add('open'); };
                    $('#publish-post').onclick = createPost;
                    $('#publish-status').onclick = createStatus;
                    FX.qsa('[data-close]').forEach(function (b) { return b.onclick = function () { document.getElementById(b.dataset.close).classList.remove('open'); document.body.classList.remove('fx-create-post-open'); }; });
                    $('#feed-filter').onchange = function () { activeFilter = $('#feed-filter').value; loadFeed(); };
                    $('#feed-content-filters').addEventListener('click', function (event) { var button = event.target.closest('[data-feed-type]'); if (!button)
                        return; activeContentFilter = button.dataset.feedType; $('#feed-content-filters').querySelectorAll('[data-feed-type]').forEach(function (item) { return item.setAttribute('aria-pressed', String(item === button)); }); $('#feed-list').dataset.feedType = activeContentFilter; loadFeed(); });
                    $('#feed-list').addEventListener('click', function (e) { return __awaiter(void 0, void 0, void 0, function () { var b, caption, expanded, error, url, error, type, url, field, following, kind, id, result, _a, _b, _c, next, video, err_1; var _d, _e, _f; return __generator(this, function (_g) {
                        switch (_g.label) {
                            case 0:
                                b = e.target.closest('button');
                                if (!b)
                                    return [2 /*return*/];
                                _g.label = 1;
                            case 1:
                                _g.trys.push([1, 32, , 33]);
                                if (!b.hasAttribute('data-caption-toggle')) return [3 /*break*/, 2];
                                caption = b.closest('[data-post-caption]');
                                if (!caption)
                                    return [2 /*return*/];
                                expanded = caption.classList.toggle('is-expanded');
                                caption.classList.toggle('is-collapsed', !expanded);
                                b.textContent = expanded ? 'See less' : 'See all';
                                return [3 /*break*/, 31];
                            case 2:
                                if (!(b.dataset.pollVote !== undefined)) return [3 /*break*/, 4];
                                return [4 /*yield*/, FX.client.rpc('frnxup_vote_poll', { p_post_id: b.dataset.pollVote, p_option_index: Number(b.dataset.option) })];
                            case 3:
                                error = (_g.sent()).error;
                                if (error)
                                    throw error;
                                loadFeed();
                                return [3 /*break*/, 31];
                            case 4:
                                if (!b.dataset.react) return [3 /*break*/, 6];
                                return [4 /*yield*/, ((_d = window.FXPostReactions) === null || _d === void 0 ? void 0 : _d.setReaction(b.dataset.react, 'like', b.closest('[data-post]'), true))];
                            case 5:
                                _g.sent();
                                return [3 /*break*/, 31];
                            case 6:
                                if (!b.dataset.send) return [3 /*break*/, 12];
                                url = location.origin + '/Posts/view.html?id=' + b.dataset.send;
                                if (!navigator.share) return [3 /*break*/, 8];
                                return [4 /*yield*/, navigator.share({ title: 'Frnxup post', text: 'Check out this post on Frnxup', url: url })];
                            case 7:
                                _g.sent();
                                return [3 /*break*/, 11];
                            case 8:
                                if (!((_e = navigator.clipboard) === null || _e === void 0 ? void 0 : _e.writeText)) return [3 /*break*/, 10];
                                return [4 /*yield*/, navigator.clipboard.writeText(url)];
                            case 9:
                                _g.sent();
                                FX.toast('Post link copied.');
                                return [3 /*break*/, 11];
                            case 10: throw new Error('Sharing is not supported in this browser.');
                            case 11: return [3 /*break*/, 31];
                            case 12:
                                if (!b.dataset.save) return [3 /*break*/, 14];
                                return [4 /*yield*/, FX.client.from('bookmarks').insert({ user_id: FX.user.id, post_id: b.dataset.save })];
                            case 13:
                                error = (_g.sent()).error;
                                if (error && error.code !== '23505')
                                    throw error;
                                FX.toast('Post saved.');
                                return [3 /*break*/, 31];
                            case 14:
                                if (!b.dataset.comment) return [3 /*break*/, 15];
                                type = b.dataset.commentType || 'post';
                                if (window.FrnxupComments)
                                    window.FrnxupComments.openModal({ type: type, contextId: b.dataset.comment, title: type === 'reel' ? 'Reel comments' : 'Comments' });
                                else
                                    location.href = '/Posts/view.html?id=' + b.dataset.comment;
                                return [3 /*break*/, 31];
                            case 15:
                                if (!b.dataset.share) return [3 /*break*/, 19];
                                url = location.origin + '/Posts/view.html?id=' + b.dataset.share;
                                if (!((_f = navigator.clipboard) === null || _f === void 0 ? void 0 : _f.writeText)) return [3 /*break*/, 17];
                                return [4 /*yield*/, navigator.clipboard.writeText(url)];
                            case 16:
                                _g.sent();
                                FX.toast('Post link copied.');
                                return [3 /*break*/, 18];
                            case 17:
                                field = document.createElement('textarea');
                                field.value = url;
                                document.body.append(field);
                                field.select();
                                document.execCommand('copy');
                                field.remove();
                                FX.toast('Post link copied.');
                                _g.label = 18;
                            case 18: return [3 /*break*/, 31];
                            case 19:
                                if (!b.dataset.feedFollowId) return [3 /*break*/, 30];
                                following = b.dataset.feedFollowing === '1', kind = b.dataset.feedFollowKind, id = b.dataset.feedFollowId;
                                if (!(kind === 'page')) return [3 /*break*/, 24];
                                if (!following) return [3 /*break*/, 21];
                                return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', id).eq('user_id', FX.user.id)];
                            case 20:
                                _b = _g.sent();
                                return [3 /*break*/, 23];
                            case 21: return [4 /*yield*/, FX.client.from('frnxup_page_followers').insert({ page_id: id, user_id: FX.user.id })];
                            case 22:
                                _b = _g.sent();
                                _g.label = 23;
                            case 23:
                                _a = (_b);
                                return [3 /*break*/, 29];
                            case 24:
                                if (!following) return [3 /*break*/, 26];
                                return [4 /*yield*/, FX.client.from('user_follows').delete().eq('follower_id', FX.user.id).eq('following_id', id)];
                            case 25:
                                _c = _g.sent();
                                return [3 /*break*/, 28];
                            case 26: return [4 /*yield*/, FX.client.from('user_follows').insert({ follower_id: FX.user.id, following_id: id })];
                            case 27:
                                _c = _g.sent();
                                _g.label = 28;
                            case 28:
                                _a = (_c);
                                _g.label = 29;
                            case 29:
                                result = _a;
                                if (result.error && result.error.code !== '23505')
                                    throw result.error;
                                next = !following;
                                b.dataset.feedFollowing = next ? '1' : '0';
                                b.textContent = next ? 'Following ✓' : 'Follow';
                                b.classList.toggle('following', next);
                                return [3 /*break*/, 31];
                            case 30:
                                if (b.dataset.feedSound) {
                                    video = document.querySelector("[data-feed-video=\"".concat(CSS.escape(b.dataset.feedSound), "\"]"));
                                    if (video) {
                                        video.muted = !video.muted;
                                        video.dataset.userMuted = String(video.muted);
                                        b.textContent = video.muted ? '🔇' : '🔊';
                                        if (!video.paused)
                                            video.play().catch(function () { });
                                    }
                                }
                                _g.label = 31;
                            case 31: return [3 /*break*/, 33];
                            case 32:
                                err_1 = _g.sent();
                                if ((err_1 === null || err_1 === void 0 ? void 0 : err_1.name) !== 'AbortError')
                                    FX.toast(err_1.message);
                                return [3 /*break*/, 33];
                            case 33: return [2 /*return*/];
                        }
                    }); }); });
                    return [2 /*return*/];
            }
        });
    }); });
})();
