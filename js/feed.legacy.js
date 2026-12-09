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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var _this = this;
(function () {
    var _a;
    var $ = FX.qs;
    var activeFilter = 'latest', activeContentFilter = 'all', feedMediaObserver = null;
    var creatorFeedMode = ((_a = document.body) === null || _a === void 0 ? void 0 : _a.dataset.fxCreatorsFeed) === '1';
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
                            FXStates.loading(host, { title: 'Loading your Frnxup Circle', message: 'Finding people to connect with.' });
                        if (!FX.user) {
                            FXStates.empty(host, { title: 'Sign in to see your Frnxup Circle', message: 'People to connect with will appear here after you sign in.' });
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
                            FXStates.empty(host, { title: 'Your Circle is growing', message: 'New people to connect with will appear here.' });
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
            var host, _a, data, error, groups, cards, _i, groups_1, _b, userId, rows, latest, media, _c, name_1, avatar, _d, background;
            var _this = this;
            var _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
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
                        _a = _h.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadStatuses });
                            return [2 /*return*/];
                        }
                        groups = new Map();
                        (data || []).forEach(function (row) { if (!groups.has(row.user_id))
                            groups.set(row.user_id, []); groups.get(row.user_id).push(row); });
                        cards = ['<button type="button" class="fx-story-card fx-story-create" data-add-status><span class="fx-story-create-icon">＋</span><span class="fx-story-name">Add to story</span></button>'];
                        _i = 0, groups_1 = groups;
                        _h.label = 2;
                    case 2:
                        if (!(_i < groups_1.length)) return [3 /*break*/, 10];
                        _b = groups_1[_i], userId = _b[0], rows = _b[1];
                        latest = rows[0];
                        if (!latest.media_path) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.mediaUrl(latest.media_path)];
                    case 3:
                        _c = _h.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _c = '';
                        _h.label = 5;
                    case 5:
                        media = _c;
                        name_1 = ((_e = latest.profiles) === null || _e === void 0 ? void 0 : _e.display_name) || ((_f = latest.profiles) === null || _f === void 0 ? void 0 : _f.username) || 'Frnxup member';
                        if (!((_g = latest.profiles) === null || _g === void 0 ? void 0 : _g.avatar_path)) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.mediaUrl(latest.profiles.avatar_path)];
                    case 6:
                        _d = _h.sent();
                        return [3 /*break*/, 8];
                    case 7:
                        _d = '';
                        _h.label = 8;
                    case 8:
                        avatar = _d;
                        background = media && latest.media_type === 'image' ? " style=\"background-image:linear-gradient(0deg,#170F20CC,transparent 65%),url('".concat(FX.esc(media), "')\"") : '';
                        cards.push("<button type=\"button\" class=\"fx-story-card\" data-story-user=\"".concat(FX.esc(userId), "\"").concat(background, ">").concat(latest.media_type === 'video' && media ? '<span class="fx-story-play">▶</span>' : '', "<span class=\"fx-story-count\">").concat(rows.length, "</span>").concat(avatar ? "<img class=\"fx-story-avatar\" src=\"".concat(FX.esc(avatar), "\" alt=\"\">") : "<span class=\"fx-story-avatar fx-story-initial\">".concat(FX.esc(name_1.slice(0, 1).toUpperCase()), "</span>"), "<span class=\"fx-story-name\">").concat(FX.esc(name_1), "</span></button>"));
                        _h.label = 9;
                    case 9:
                        _i++;
                        return [3 /*break*/, 2];
                    case 10:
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
        var videos = __spreadArray([], host.querySelectorAll('[data-feed-video]'), true);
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
    function socialBodyMarkup(body) { var _a; return ((_a = window.FXSocialText) === null || _a === void 0 ? void 0 : _a.render) ? window.FXSocialText.render(body) : FX.esc(body || '').replace(/\r?\n/g, '<br>'); }
    function socialLocationMarkup(post) { var _a; return ((_a = window.FXSocialText) === null || _a === void 0 ? void 0 : _a.locationMarkup) ? window.FXSocialText.locationMarkup(post.location_label, post.location_lat, post.location_lon) : ''; }
    function captionMarkup(body, kind) {
        if (kind === void 0) { kind = 'post'; }
        if (!body)
            return '';
        var safe = socialBodyMarkup(body);
        if (kind === 'reel')
            return "<div class=\"fx-feed-reel-caption fx-post-caption is-collapsed\" data-post-caption><p class=\"fx-caption-text\">".concat(safe, "</p><button type=\"button\" class=\"fx-caption-toggle\" data-caption-toggle hidden>See all</button></div>");
        return "<div class=\"post-text fx-post-caption is-collapsed\" data-post-caption><span class=\"fx-caption-text\">".concat(safe, "</span><button type=\"button\" class=\"fx-caption-toggle\" data-caption-toggle hidden>See all</button></div>");
    }
    function setupPostCaptions(host) {
        var captions = __spreadArray([], host.querySelectorAll('[data-post-caption]'), true);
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
                        adNodes = __spreadArray([], host.querySelectorAll('[data-ad-card]'), true).filter(function (n) { return n.dataset.adTracked !== '1'; });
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
    /* Live Feed media URL resolver.
       The home feed can contain far more attachments than a profile or Page view.
       Sign them in batches, cache only until shortly before expiry, and use a small
       concurrency fallback when the batch endpoint is unavailable. */
    var feedMediaUrlCache = new Map();
    function feedMediaIsRemote(path) { return /^(?:https?:|data:|blob:)/i.test(String(path || '').trim()); }
    function feedMediaKind(item) {
        var declared = String((item === null || item === void 0 ? void 0 : item.media_type) || (item === null || item === void 0 ? void 0 : item.type) || '').trim().toLowerCase();
        var path = String((item === null || item === void 0 ? void 0 : item.media_path) || (item === null || item === void 0 ? void 0 : item.path) || '').split(/[?#]/, 1)[0];
        if (declared === 'video' || declared === 'reel' || declared.startsWith('video/') || /\.(?:mp4|m4v|mov|webm|ogv|ogg|3gp|avi|mkv)$/i.test(path))
            return 'video';
        return 'image';
    }
    function safeFeedMediaUrl(path) {
        return __awaiter(this, void 0, void 0, function () {
            var value, _4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!path)
                            return [2 /*return*/, ''];
                        value = String(path).trim();
                        if (feedMediaIsRemote(value))
                            return [2 /*return*/, value];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.mediaUrl(value)];
                    case 2: return [2 /*return*/, (_a.sent()) || ''];
                    case 3:
                        _4 = _a.sent();
                        return [2 /*return*/, ''];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function resolveFeedMediaUrls(paths) {
        return __awaiter(this, void 0, void 0, function () {
            var unique, resolved, now, pending, store, _loop_1, start, missing, cursor, workers;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        unique = __spreadArray([], new Set((paths || []).filter(Boolean).map(function (path) { return String(path).trim(); })), true);
                        resolved = new Map(), now = Date.now(), pending = [];
                        unique.forEach(function (path) {
                            if (feedMediaIsRemote(path)) {
                                resolved.set(path, path);
                                return;
                            }
                            var cached = feedMediaUrlCache.get(path);
                            if (cached && cached.expiresAt > now + 30000)
                                resolved.set(path, cached.url);
                            else
                                pending.push(path);
                        });
                        store = function (path, url) {
                            if (!path || !url)
                                return;
                            resolved.set(path, url);
                            feedMediaUrlCache.set(path, { url: url, expiresAt: Date.now() + 50 * 60 * 1000 });
                        };
                        _loop_1 = function (start) {
                            var batch, _b, data, error, error_1;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        batch = pending.slice(start, start + 50);
                                        _c.label = 1;
                                    case 1:
                                        _c.trys.push([1, 3, , 4]);
                                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').createSignedUrls(batch, 3600)];
                                    case 2:
                                        _b = _c.sent(), data = _b.data, error = _b.error;
                                        if (error)
                                            throw error;
                                        (data || []).forEach(function (item, index) {
                                            var path = (item === null || item === void 0 ? void 0 : item.path) || batch[index];
                                            var url = (item === null || item === void 0 ? void 0 : item.signedUrl) || (item === null || item === void 0 ? void 0 : item.signedURL) || '';
                                            if (!(item === null || item === void 0 ? void 0 : item.error) && url)
                                                store(path, url);
                                        });
                                        return [3 /*break*/, 4];
                                    case 3:
                                        error_1 = _c.sent();
                                        console.warn('Live Feed batch media signing failed; trying individual URLs.', (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || error_1);
                                        return [3 /*break*/, 4];
                                    case 4: return [2 /*return*/];
                                }
                            });
                        };
                        start = 0;
                        _a.label = 1;
                    case 1:
                        if (!(start < pending.length)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(start)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        start += 50;
                        return [3 /*break*/, 1];
                    case 4:
                        missing = pending.filter(function (path) { return !resolved.has(path); });
                        cursor = 0;
                        workers = Array.from({ length: Math.min(4, missing.length) }, function () { return __awaiter(_this, void 0, void 0, function () {
                            var path, url;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if (!(cursor < missing.length)) return [3 /*break*/, 2];
                                        path = missing[cursor++];
                                        return [4 /*yield*/, safeFeedMediaUrl(path)];
                                    case 1:
                                        url = _a.sent();
                                        if (url)
                                            store(path, url);
                                        return [3 /*break*/, 0];
                                    case 2: return [2 /*return*/];
                                }
                            });
                        }); });
                        return [4 /*yield*/, Promise.all(workers)];
                    case 5:
                        _a.sent();
                        return [2 /*return*/, resolved];
                }
            });
        });
    }
    function feedNativeMediaFallback(media, postId) {
        var available = (media || []).filter(function (item) { return item && item.url; });
        if (!available.length)
            return '';
        media = available;
        if (media.length === 1 && media[0].type === 'video')
            return "<div class=\"fx-feed-video-card\"><video src=\"".concat(FX.esc(media[0].url), "\" controls playsinline preload=\"metadata\" aria-label=\"Video post\"></video></div>");
        var tiles = media.slice(0, 20).map(function (item, index) {
            var element = item.type === 'video'
                ? "<video src=\"".concat(FX.esc(item.url), "\" controls playsinline preload=\"metadata\" aria-label=\"Video ").concat(index + 1, "\" style=\"display:block;width:100%;height:100%;object-fit:contain;background:#100B15\"></video>")
                : "<img src=\"".concat(FX.esc(item.url), "\" loading=\"lazy\" decoding=\"async\" alt=\"Photo ").concat(index + 1, "\" style=\"display:block;width:100%;height:100%;object-fit:contain;background:#F4EFF8\">");
            return "<div style=\"position:relative;min-width:0;min-height:180px;aspect-ratio:4/3;overflow:hidden;background:#F4EFF8\">".concat(element, "</div>");
        }).join('');
        return "<div class=\"fx-feed-native-media-fallback\" style=\"display:grid;grid-template-columns:repeat(".concat(media.length === 1 ? 1 : 2, ",minmax(0,1fr));gap:4px;width:100%;margin:10px 0;overflow:hidden\">").concat(tiles, "</div>");
    }
    function annotateFeedMediaMarkup(markup, media) {
        var html = String(markup || '');
        (media || []).forEach(function (item) {
            if (!(item === null || item === void 0 ? void 0 : item.url) || !(item === null || item === void 0 ? void 0 : item.path))
                return;
            var source = "src=\"".concat(FX.esc(item.url), "\""), attribute = "data-fx-feed-media-path=\"".concat(FX.esc(item.path), "\"");
            html = html.split(source).join("".concat(attribute, " ").concat(source));
        });
        return html;
    }
    function installFeedMediaRetry(host) {
        var _this = this;
        if (!host || host.dataset.fxMediaRetryInstalled === '1')
            return;
        host.dataset.fxMediaRetryInstalled = '1';
        host.addEventListener('error', function (event) { return __awaiter(_this, void 0, void 0, function () {
            var element, path, fresh, error_2;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        element = event.target;
                        if (!element || !(/^(IMG|VIDEO)$/).test(element.tagName || ''))
                            return [2 /*return*/];
                        path = (_a = element.dataset) === null || _a === void 0 ? void 0 : _a.fxFeedMediaPath;
                        if (!path || element.dataset.fxFeedMediaRetried === '1')
                            return [2 /*return*/];
                        element.dataset.fxFeedMediaRetried = '1';
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, safeFeedMediaUrl(path)];
                    case 2:
                        fresh = _b.sent();
                        if (fresh && fresh !== element.src)
                            element.src = fresh;
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _b.sent();
                        console.warn('Live Feed media refresh failed.', (error_2 === null || error_2 === void 0 ? void 0 : error_2.message) || error_2);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); }, true);
    }
    function loadFeed() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _5, q, hashtagParam, _a, fs, friendshipError, ids_1, _b, data, error, ids, authorIds, _c, authorPagesData, authorPagesError, authorPages, pageById, pageByOwner, memberFollowIds, pageFollowIds, followingMembers, followingPages, result, result, ids2, repostIds, repostAuthors, originals, _d, mediaRowsResult, pollResult, voteResult, commentsResult, actionCounts, mediaByPost, _loop_2, _i, data_1, post, allMedia, pathsToSign, signedUrlMap, authorAvatars, pageAvatars, pageAvatarMap, urlMap, polls, votes, commentCounts, resultRows, _e, r, pollResultsError, pollMap, _f;
            var _this = this;
            var _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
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
                        if (!creatorFeedMode) return [3 /*break*/, 5];
                        _j.label = 1;
                    case 1:
                        _j.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, window.FXCreatorFeedPromise];
                    case 2:
                        _j.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _5 = _j.sent();
                        return [2 /*return*/];
                    case 4:
                        if (!((_g = window.FXCreatorPage) === null || _g === void 0 ? void 0 : _g.id)) {
                            FXStates.empty(host, { title: 'Choose your Frnxup Page', message: 'Switch to a Page you own to publish and view its creator feed.', href: '/Pages/index.html' });
                            return [2 /*return*/];
                        }
                        _j.label = 5;
                    case 5:
                        q = FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,content_type,visibility,location_label,location_lat,location_lon,created_at,profiles!posts_user_id_fkey(username,display_name,avatar_path),post_reactions(user_id,reaction),repost_of').eq('status', 'published').order('created_at', { ascending: false }).limit(40);
                        if (creatorFeedMode)
                            q = q.eq('page_id', window.FXCreatorPage.id);
                        if (activeContentFilter !== 'all')
                            q = q.eq('content_type', activeContentFilter);
                        hashtagParam = new URLSearchParams(location.search).get('hashtag') || '';
                        if (/^[A-Za-z0-9_]{1,64}$/.test(hashtagParam))
                            q = q.ilike('body', '%#' + hashtagParam + '%');
                        if (!(activeFilter === 'friends' && !creatorFeedMode)) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 6:
                        _a = _j.sent(), fs = _a.data, friendshipError = _a.error;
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
                        _j.label = 7;
                    case 7: return [4 /*yield*/, q];
                    case 8:
                        _b = _j.sent(), data = _b.data, error = _b.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadFeed });
                            return [2 /*return*/];
                        }
                        if (!(data === null || data === void 0 ? void 0 : data.length)) {
                            FXStates.empty(host, { title: 'Your feed is waiting for its first post', message: 'There are no posts to show right now. Share something or connect with more people.' });
                            return [2 /*return*/];
                        }
                        ids = data.map(function (p) { return p.id; });
                        authorIds = __spreadArray([], new Set(data.map(function (p) { return p.user_id; }).filter(Boolean)), true);
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,is_primary,visibility_mode').in('owner_user_id', authorIds).eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false })];
                    case 9:
                        _c = _j.sent(), authorPagesData = _c.data, authorPagesError = _c.error;
                        authorPages = authorPagesError ? [] : (authorPagesData || []);
                        pageById = new Map((authorPages || []).map(function (x) { return [x.id, x]; }));
                        pageByOwner = new Map();
                        __spreadArray([], (authorPages || []), true).sort(function (a, b) { return Number(!!b.is_primary) - Number(!!a.is_primary); }).forEach(function (x) { if (!pageByOwner.has(x.owner_user_id))
                            pageByOwner.set(x.owner_user_id, x); });
                        memberFollowIds = authorIds.filter(function (id) { return id !== FX.user.id; }), pageFollowIds = __spreadArray([], new Set(data.map(function (post) { return post.page_id; }).filter(Boolean).concat(authorPages.map(function (authorPage) { return authorPage.id; }))), true);
                        followingMembers = new Set(), followingPages = new Set();
                        if (!memberFollowIds.length) return [3 /*break*/, 11];
                        return [4 /*yield*/, FX.client.from('user_follows').select('following_id').eq('follower_id', FX.user.id).in('following_id', memberFollowIds)];
                    case 10:
                        result = _j.sent();
                        if (!result.error)
                            followingMembers = new Set((result.data || []).map(function (row) { return row.following_id; }));
                        _j.label = 11;
                    case 11:
                        if (!pageFollowIds.length) return [3 /*break*/, 13];
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').select('page_id').eq('user_id', FX.user.id).in('page_id', pageFollowIds)];
                    case 12:
                        result = _j.sent();
                        if (!result.error)
                            followingPages = new Set((result.data || []).map(function (row) { return row.page_id; }));
                        _j.label = 13;
                    case 13:
                        ids2 = ids;
                        repostIds = __spreadArray([], new Set(data.map(function (p) { return p.repost_of; }).filter(Boolean)), true);
                        repostAuthors = new Map();
                        if (!repostIds.length) return [3 /*break*/, 15];
                        return [4 /*yield*/, FX.client.from('posts').select('id,profiles!posts_user_id_fkey(username,display_name)').in('id', repostIds)];
                    case 14:
                        originals = (_j.sent()).data;
                        repostAuthors = new Map((originals || []).map(function (x) { return [x.id, x.profiles]; }));
                        _j.label = 15;
                    case 15: return [4 /*yield*/, Promise.all([
                            FX.client.from('post_media').select('id,post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true }),
                            FX.client.from('post_polls').select('post_id,question,options,expires_at').in('post_id', ids),
                            FX.client.from('poll_votes').select('post_id,option_index').eq('user_id', FX.user.id).in('post_id', ids),
                            FX.client.from('post_comments').select('post_id').in('post_id', ids).eq('status', 'published'),
                            Promise.resolve().then(function () { var _a; return ((_a = window.FXPostReactions) === null || _a === void 0 ? void 0 : _a.loadCounts(ids)) || new Map(); }).catch(function () { return new Map(); })
                        ])];
                    case 16:
                        _d = _j.sent(), mediaRowsResult = _d[0], pollResult = _d[1], voteResult = _d[2], commentsResult = _d[3], actionCounts = _d[4];
                        mediaByPost = new Map();
                        if (mediaRowsResult === null || mediaRowsResult === void 0 ? void 0 : mediaRowsResult.error)
                            console.warn('Live Feed post_media lookup failed; the primary post media_path fallback will be used.', mediaRowsResult.error.message || mediaRowsResult.error);
                        ((mediaRowsResult && !mediaRowsResult.error && mediaRowsResult.data) || []).forEach(function (row) {
                            if (!(row === null || row === void 0 ? void 0 : row.post_id) || !(row === null || row === void 0 ? void 0 : row.media_path))
                                return;
                            if (!mediaByPost.has(row.post_id))
                                mediaByPost.set(row.post_id, []);
                            mediaByPost.get(row.post_id).push(row);
                        });
                        _loop_2 = function (post) {
                            if (!post.media_path)
                                return "continue";
                            var items = mediaByPost.get(post.id) || [];
                            if (!items.some(function (item) { return item.media_path === post.media_path; })) {
                                items.push({ id: null, post_id: post.id, media_path: post.media_path, media_type: post.media_type || 'image', sort_order: items.length ? Math.min.apply(Math, items.map(function (item) { return Number(item.sort_order) || 1; })) - 0.5 : 1 });
                                mediaByPost.set(post.id, items);
                            }
                        };
                        /* Some older posts only have posts.media_path; others have both the legacy
                           field and post_media rows. Merge by path so the primary attachment is never
                           lost and no duplicate is introduced. */
                        for (_i = 0, data_1 = data; _i < data_1.length; _i++) {
                            post = data_1[_i];
                            _loop_2(post);
                        }
                        mediaByPost.forEach(function (items) { return items.sort(function (a, b) { return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0); }); });
                        allMedia = __spreadArray([], mediaByPost.values(), true).flat();
                        pathsToSign = __spreadArray(__spreadArray(__spreadArray([], allMedia.map(function (item) { return item.media_path; }), true), data.map(function (post) { var _a; return ((_a = post.profiles) === null || _a === void 0 ? void 0 : _a.avatar_path) || ''; }), true), authorPages.map(function (page) { return page.avatar_path || ''; }), true);
                        return [4 /*yield*/, resolveFeedMediaUrls(pathsToSign)];
                    case 17:
                        signedUrlMap = _j.sent();
                        authorAvatars = data.map(function (post) { var _a; return ((_a = post.profiles) === null || _a === void 0 ? void 0 : _a.avatar_path) ? signedUrlMap.get(String(post.profiles.avatar_path).trim()) || '' : ''; });
                        pageAvatars = authorPages.map(function (page) { return page.avatar_path ? signedUrlMap.get(String(page.avatar_path).trim()) || '' : ''; });
                        pageAvatarMap = new Map((authorPages || []).map(function (page, index) { return [page.id, pageAvatars[index]]; }));
                        urlMap = new Map(allMedia.map(function (item) { return [item.media_path, signedUrlMap.get(String(item.media_path || '').trim()) || '']; }));
                        polls = (pollResult && !pollResult.error && pollResult.data) || [], votes = Object.fromEntries(((voteResult && !voteResult.error && voteResult.data) || []).map(function (v) { return [v.post_id, Number(v.option_index)]; }));
                        commentCounts = new Map();
                        ((commentsResult && !commentsResult.error && commentsResult.data) || []).forEach(function (row) { return commentCounts.set(row.post_id, (commentCounts.get(row.post_id) || 0) + 1); });
                        resultRows = [];
                        if (!polls.length) return [3 /*break*/, 19];
                        return [4 /*yield*/, FX.client.rpc('frnxup_poll_results', { p_post_ids: polls.map(function (x) { return x.post_id; }) })];
                    case 18:
                        _e = _j.sent(), r = _e.data, pollResultsError = _e.error;
                        resultRows = pollResultsError ? [] : (r || []);
                        _j.label = 19;
                    case 19:
                        pollMap = Object.fromEntries(polls.map(function (x) { return [x.post_id, x]; }));
                        _f = host;
                        return [4 /*yield*/, Promise.all(data.map(function (p, postIndex) { return __awaiter(_this, void 0, void 0, function () {
                                var mine, pResults, media, galleryKey, page, supportPage, creatorPage, authorName, supporting, authorLink, avatarUrl, supportBadge, storedContentType, hasVideo, contentType, gallery, mediaRenderError_1, isPage, followId, following, canFollow, followButton, isReel, shouldCollapseCaption, postCaption, placeMarkup, myReaction, actions, visibleActions;
                                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
                                return __generator(this, function (_q) {
                                    switch (_q.label) {
                                        case 0:
                                            mine = (_a = p.post_reactions) === null || _a === void 0 ? void 0 : _a.some(function (r) { return r.user_id === FX.user.id; }), pResults = resultRows.filter(function (r) { return r.post_id === p.id; });
                                            media = (mediaByPost.get(p.id) || []).map(function (item) {
                                                var type = feedMediaKind(item), path = String(item.media_path || ''), extension = (path.match(/\.([a-z0-9]{2,6})(?:[?#]|$)/i) || [])[1] || (type === 'video' ? 'mp4' : 'jpg');
                                                return { id: item.id || null, path: item.media_path, media_path: item.media_path, url: urlMap.get(item.media_path) || '', type: type, name: "frnxup-".concat(p.id, "-").concat(item.sort_order || 1, ".").concat(extension.toLowerCase()) };
                                            }).filter(function (item) { return item.path; });
                                            galleryKey = "post-".concat(p.id);
                                            page = p.page_id ? pageById.get(p.page_id) : null;
                                            supportPage = pageByOwner.get(p.user_id) || page;
                                            creatorPage = creatorFeedMode ? window.FXCreatorPage : null;
                                            authorName = (creatorPage === null || creatorPage === void 0 ? void 0 : creatorPage.name) || ((_b = p.profiles) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = p.profiles) === null || _c === void 0 ? void 0 : _c.username) || 'Frnxup member';
                                            supporting = !!supportPage && followingPages.has(supportPage.id);
                                            authorLink = creatorPage ? "/Pages/page.html?id=".concat(encodeURIComponent(creatorPage.id)) : supportPage ? (supportPage.owner_user_id === FX.user.id ? "/Pages/dashboard.html?id=".concat(encodeURIComponent(supportPage.id)) : (supportPage.slug ? "/Pages/page.html?slug=".concat(encodeURIComponent(supportPage.slug)) : "/Pages/page.html?id=".concat(encodeURIComponent(supportPage.id)))) : "/Dashboard/profile.html?id=".concat(encodeURIComponent(p.user_id));
                                            avatarUrl = creatorPage ? (window.FXCreatorAvatarUrl || '') : authorAvatars[postIndex];
                                            supportBadge = creatorPage ? '' : (supportPage ? (supportPage.owner_user_id === FX.user.id ? '<span class="fx-post-support-badge is-own-page" aria-label="This is your Frnxup Page">YOUR PAGE</span>' : "<button type=\"button\" class=\"fx-post-support-badge ".concat(supporting ? 'is-supporting' : '', "\" data-page-support-id=\"").concat(FX.esc(supportPage.id), "\" data-page-supporting=\"").concat(supporting ? '1' : '0', "\" aria-pressed=\"").concat(supporting ? 'true' : 'false', "\" aria-label=\"").concat(supporting ? 'Stop supporting' : 'Support', " ").concat(FX.esc(supportPage.name || authorName), "\">").concat(supporting ? 'SUPPORTING' : 'SUPPORT', "</button>")) : '');
                                            storedContentType = String(p.content_type || '').toLowerCase();
                                            hasVideo = media.some(function (item) { return item.type === 'video'; });
                                            contentType = media.length ? (storedContentType === 'reel' && hasVideo ? 'reel' : hasVideo ? 'video' : 'image') : (storedContentType || 'text');
                                            gallery = '';
                                            if (!(media.length > 1 && window.FXPostMediaInteractions)) return [3 /*break*/, 4];
                                            _q.label = 1;
                                        case 1:
                                            _q.trys.push([1, 3, , 4]);
                                            return [4 /*yield*/, window.FXPostMediaInteractions.render(media, { scope: 'post', parentId: p.id, title: 'Photos and videos in post', hideTileActions: true })];
                                        case 2:
                                            gallery = (_q.sent()) || '';
                                            return [3 /*break*/, 4];
                                        case 3:
                                            mediaRenderError_1 = _q.sent();
                                            console.warn('Enhanced Live Feed media gallery failed; using the standard media renderer.', (mediaRenderError_1 === null || mediaRenderError_1 === void 0 ? void 0 : mediaRenderError_1.message) || mediaRenderError_1);
                                            gallery = '';
                                            return [3 /*break*/, 4];
                                        case 4:
                                            if (!gallery && contentType === 'reel' && ((_d = media[0]) === null || _d === void 0 ? void 0 : _d.type) === 'video' && media.length === 1) {
                                                isPage = !!page, followId = isPage ? page.id : p.user_id, following = isPage ? followingPages.has(followId) : followingMembers.has(followId), canFollow = isPage ? page.owner_user_id !== FX.user.id : p.user_id !== FX.user.id;
                                                followButton = canFollow && !isPage ? "<button type=\"button\" class=\"fx-feed-reel-follow ".concat(following ? 'following' : '', "\" data-feed-follow-id=\"").concat(FX.esc(followId), "\" data-feed-follow-kind=\"member\" data-feed-following=\"").concat(following ? '1' : '0', "\">").concat(following ? 'Following ✓' : 'Follow', "</button>") : '';
                                                gallery = "<section class=\"fx-feed-reel-media\"><video data-feed-video=\"".concat(p.id, "\" class=\"fx-feed-auto-video fx-feed-reel-video\" src=\"").concat(FX.esc(media[0].url), "\" muted loop playsinline preload=\"metadata\" aria-label=\"Reel video\"></video><div class=\"fx-feed-reel-shade\"></div><button class=\"fx-feed-video-sound\" type=\"button\" data-feed-sound=\"").concat(p.id, "\" aria-label=\"Turn sound on\">\uD83D\uDD07</button><div class=\"fx-feed-reel-info\"><div class=\"fx-feed-reel-creator\"><b>").concat(FX.esc(authorName), "</b>").concat(supportBadge).concat(followButton, "</div><span>").concat(FX.esc(((_e = p.profiles) === null || _e === void 0 ? void 0 : _e.username) ? "@".concat(p.profiles.username) : 'Frnxup creator'), "</span>").concat(p.body ? captionMarkup(p.body, 'reel') : '', "<a href=\"/Reels/index.html?post=").concat(encodeURIComponent(p.id), "\">Open full-screen Reels \u2197</a></div></section>");
                                            }
                                            else if (!gallery && media.length === 1 && ((_f = media[0]) === null || _f === void 0 ? void 0 : _f.type) === 'video') {
                                                gallery = "<div class=\"fx-feed-video-card\"><video data-feed-video=\"".concat(p.id, "\" class=\"fx-feed-auto-video\" src=\"").concat(FX.esc(media[0].url), "\" muted playsinline controls preload=\"metadata\" aria-label=\"Video post\"></video><button type=\"button\" class=\"fx-feed-video-sound\" data-feed-sound=\"").concat(p.id, "\" aria-label=\"Turn sound on\">\uD83D\uDD07 Sound</button></div>");
                                            }
                                            else if (!gallery && media.length) {
                                                try {
                                                    gallery = ((_g = window.FXMediaTools) === null || _g === void 0 ? void 0 : _g.collage(media, galleryKey, media.length > 1 ? 'Photos and videos in post' : 'Post media')) || '';
                                                }
                                                catch (mediaCollageError) {
                                                    console.warn('Standard Live Feed media renderer failed.', (mediaCollageError === null || mediaCollageError === void 0 ? void 0 : mediaCollageError.message) || mediaCollageError);
                                                    gallery = '';
                                                }
                                                if (!gallery)
                                                    gallery = feedNativeMediaFallback(media, p.id);
                                            }
                                            gallery = annotateFeedMediaMarkup(gallery, media);
                                            isReel = contentType === 'reel';
                                            shouldCollapseCaption = isReel || contentType === 'image' || contentType === 'video';
                                            postCaption = p.body ? (isReel ? captionMarkup(p.body, 'reel') : shouldCollapseCaption ? captionMarkup(p.body) : "<div class=\"post-text\">".concat(socialBodyMarkup(p.body), "</div>")) : '';
                                            placeMarkup = socialLocationMarkup(p);
                                            myReaction = ((_j = (_h = p.post_reactions) === null || _h === void 0 ? void 0 : _h.find(function (reaction) { return reaction.user_id === FX.user.id; })) === null || _j === void 0 ? void 0 : _j.reaction) || '';
                                            actions = ((_k = window.FXPostReactions) === null || _k === void 0 ? void 0 : _k.markup(p.id, p.post_reactions || [], commentCounts.get(p.id) || 0, actionCounts.get(p.id) || {})) || "<div class=\"post-actions\"><button data-comment=\"".concat(p.id, "\">Comments</button></div>");
                                            visibleActions = media.length > 1 && gallery ? '' : actions;
                                            return [2 /*return*/, "<article class=\"card post-card fx-post-card-".concat(FX.esc(contentType), "\" data-post=\"").concat(p.id, "\" data-owner=\"").concat(p.user_id, "\" data-content-type=\"").concat(FX.esc(contentType), "\" data-my-reaction=\"").concat(FX.esc(myReaction), "\"><div class=\"post-header\"><a class=\"avatar\" href=\"").concat(authorLink, "\">").concat(avatarUrl ? "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"\">") : FX.esc(authorName.slice(0, 2).toUpperCase()), "</a><div class=\"post-head-copy\"><div class=\"fx-post-author-line\"><b><a href=\"").concat(authorLink, "\">").concat(FX.esc(authorName), "</a></b>").concat(supportBadge, "</div><small><a class=\"fx-post-handle-link\" href=\"").concat(authorLink, "\">@").concat(FX.esc(creatorFeedMode ? (((_l = window.FXCreatorPage) === null || _l === void 0 ? void 0 : _l.slug) || 'creator') : ((_m = p.profiles) === null || _m === void 0 ? void 0 : _m.username) || 'member'), "</a> \u00B7 ").concat(FX.relative(p.created_at), " \u00B7 ").concat(FX.esc(p.visibility), "</small></div><button class=\"post-more\" data-post-menu=\"").concat(p.id, "\" aria-label=\"Post options\" title=\"Post options\">\u2022\u2022\u2022</button></div>").concat(p.repost_of ? "<div class=\"repost-label\">\u21BB Reposted from ".concat(FX.esc(((_o = repostAuthors.get(p.repost_of)) === null || _o === void 0 ? void 0 : _o.display_name) || ((_p = repostAuthors.get(p.repost_of)) === null || _p === void 0 ? void 0 : _p.username) || 'another member'), "</div>") : '').concat(postCaption).concat(placeMarkup).concat(gallery).concat(pollMarkup(p.id, pollMap[p.id], votes[p.id], pResults)).concat(visibleActions, "</article>")];
                                    }
                                });
                            }); }))];
                    case 20:
                        _f.innerHTML = _j.sent();
                        installFeedMediaRetry(host);
                        (_h = window.FXMusicPlayback) === null || _h === void 0 ? void 0 : _h.scan(host);
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 21:
                        _j.sent();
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
            var editor, rawBody, files, visibility, msg, pollActive, question, options, musicTrackId, composer, selectedFriends, selectedLocation, body, submit, uploaded, postId, _i, files_1, file, path, first, activePageId, _a, post, error, _b, uploaded_1, item, mediaError, musicError, expiry, pollError, uploadPreview, e_1;
            var _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        editor = $('#post-modal');
                        rawBody = $('#post-content').value.trim(), files = __spreadArray([], ($('#post-media').files || []), true), visibility = $('#post-visibility').value, msg = $('#post-message'), pollActive = !$('#poll-builder').hidden, question = $('#poll-question').value.trim(), options = __spreadArray([], document.querySelectorAll('.poll-option'), true).map(function (x) { return x.value.trim(); }).filter(Boolean), musicTrackId = ((_c = window.FXMusicLibrary) === null || _c === void 0 ? void 0 : _c.selectedId(editor)) || '';
                        composer = window.FXComposerTools;
                        selectedFriends = (composer === null || composer === void 0 ? void 0 : composer.selectedFriends(editor)) || [];
                        selectedLocation = (composer === null || composer === void 0 ? void 0 : composer.selectedLocation(editor)) || { label: ((_d = $('#post-location-label')) === null || _d === void 0 ? void 0 : _d.value.trim()) || '', lat: null, lon: null };
                        body = (composer === null || composer === void 0 ? void 0 : composer.taggedText(rawBody || question || (musicTrackId ? 'Shared a soundtrack' : files.length ? 'Shared photos and videos' : ''), selectedFriends)) || (rawBody || question || (musicTrackId ? 'Shared a soundtrack' : files.length ? 'Shared photos and videos' : ''));
                        if (!rawBody && !files.length && !pollActive && !musicTrackId && !selectedFriends.length) {
                            FX.setMessage(msg, 'Write something, attach media, add music, tag a friend or create a poll.', 'error');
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
                        if (body.length > 5000) {
                            FX.setMessage(msg, 'Your text and friend tags exceed the 5,000-character limit.', 'error');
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
                        _h.label = 1;
                    case 1:
                        _h.trys.push([1, 18, 23, 24]);
                        _i = 0, files_1 = files;
                        _h.label = 2;
                    case 2:
                        if (!(_i < files_1.length)) return [3 /*break*/, 5];
                        file = files_1[_i];
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 3:
                        path = _h.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _h.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        first = uploaded[0] || null;
                        activePageId = creatorFeedMode ? (((_e = window.FXCreatorPage) === null || _e === void 0 ? void 0 : _e.id) || FX.activePageId()) : FX.activePageId();
                        return [4 /*yield*/, FX.client.from('posts').insert({ user_id: FX.user.id, page_id: activePageId, body: body, media_path: (first === null || first === void 0 ? void 0 : first.media_path) || null, media_type: (first === null || first === void 0 ? void 0 : first.media_type) || null, content_type: !uploaded.length ? 'text' : (first === null || first === void 0 ? void 0 : first.media_type) === 'video' ? 'video' : 'image', visibility: visibility, location_label: selectedLocation.label || null, location_lat: selectedLocation.lat, location_lon: selectedLocation.lon }).select('id').single()];
                    case 6:
                        _a = _h.sent(), post = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        _b = 0, uploaded_1 = uploaded;
                        _h.label = 7;
                    case 7:
                        if (!(_b < uploaded_1.length)) return [3 /*break*/, 10];
                        item = uploaded_1[_b];
                        return [4 /*yield*/, FX.client.from('post_media').insert(__assign({ post_id: post.id }, item))];
                    case 8:
                        mediaError = (_h.sent()).error;
                        if (mediaError)
                            throw new Error("".concat(mediaError.message, ". Ensure the post-photo migration has been run in Supabase."));
                        _h.label = 9;
                    case 9:
                        _b++;
                        return [3 /*break*/, 7];
                    case 10:
                        if (!musicTrackId) return [3 /*break*/, 12];
                        return [4 /*yield*/, FX.client.from('post_music').insert({ post_id: post.id, track_id: musicTrackId, added_by: FX.user.id })];
                    case 11:
                        musicError = (_h.sent()).error;
                        if (musicError)
                            throw new Error("".concat(musicError.message, ". Ensure the Frnxup Music Library migration has been run and this track is licensed for use."));
                        _h.label = 12;
                    case 12:
                        if (!pollActive) return [3 /*break*/, 14];
                        expiry = new Date(Date.now() + Number($('#poll-duration').value) * 86400000).toISOString();
                        return [4 /*yield*/, FX.client.from('post_polls').insert({ post_id: post.id, question: question, options: options, expires_at: expiry })];
                    case 13:
                        pollError = (_h.sent()).error;
                        if (pollError)
                            throw pollError;
                        _h.label = 14;
                    case 14:
                        if (!selectedFriends.length) return [3 /*break*/, 16];
                        return [4 /*yield*/, composer.savePostTags(post.id, selectedFriends)];
                    case 15:
                        _h.sent();
                        _h.label = 16;
                    case 16:
                        $('#post-modal').classList.remove('open');
                        document.body.classList.remove('fx-create-post-open');
                        $('#post-content').value = '';
                        $('#post-media').value = '';
                        (_f = window.FXMusicLibrary) === null || _f === void 0 ? void 0 : _f.clear(editor);
                        composer === null || composer === void 0 ? void 0 : composer.reset(editor);
                        $('#poll-question').value = '';
                        document.querySelectorAll('.poll-option').forEach(function (x) { return x.value = ''; });
                        $('#poll-builder').hidden = true;
                        uploadPreview = document.querySelector('.fx-upload-preview[data-for="post-media"]');
                        if (uploadPreview)
                            uploadPreview.innerHTML = '';
                        $('#post-content').style.backgroundColor = '#FBF8FE';
                        editor.querySelectorAll('[data-post-bg]').forEach(function (button, index) { return button.classList.toggle('is-active', index === 0); });
                        $('#post-content-count').textContent = '0';
                        FX.toast(uploaded.length > 1 ? 'Your photo and video post has been published.' : pollActive ? 'Your poll has been published.' : 'Your post has been published.');
                        ((_g = msg.nextElementSibling) === null || _g === void 0 ? void 0 : _g.matches('[data-fx-upload-state-slot]')) && msg.nextElementSibling.remove();
                        msg.textContent = '';
                        return [4 /*yield*/, loadFeed()];
                    case 17:
                        _h.sent();
                        return [3 /*break*/, 24];
                    case 18:
                        e_1 = _h.sent();
                        if (!postId) return [3 /*break*/, 20];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId)];
                    case 19:
                        _h.sent();
                        _h.label = 20;
                    case 20:
                        if (!uploaded.length) return [3 /*break*/, 22];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (x) { return x.media_path; }))];
                    case 21:
                        _h.sent();
                        _h.label = 22;
                    case 22:
                        FXStates.failUpload(msg, e_1, { retry: createPost });
                        return [3 /*break*/, 24];
                    case 23:
                        submit.disabled = false;
                        if ($('#publish-post-top'))
                            $('#publish-post-top').disabled = false;
                        return [7 /*endfinally*/];
                    case 24: return [2 /*return*/];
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
        return __awaiter(this, void 0, void 0, function () { var body, file, path, kind, expires, error, preview, msg, e_2; var _a; return __generator(this, function (_b) {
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
                    e_2 = _b.sent();
                    FXStates.failUpload('#status-message', e_2, { retry: createStatus });
                    return [3 /*break*/, 6];
                case 6: return [2 /*return*/];
            }
        }); });
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden)
        document.querySelectorAll('[data-feed-video]').forEach(function (video) { return video.pause(); }); });
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(_this, void 0, void 0, function () {
        var initError_1, _6, feedFilter, heading, sub, pageName, avatar, modalAvatar, _i, _a, node, avatarUrl, pageName, avatar, modalAvatar, _b, _c, node, next_1, openCreatePost;
        var _this = this;
        var _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p;
        return __generator(this, function (_q) {
            switch (_q.label) {
                case 0:
                    _q.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _q.sent();
                    return [3 /*break*/, 3];
                case 2:
                    initError_1 = _q.sent();
                    ['#suggestions', '#status-list', '#popular-rooms', '#feed-list'].forEach(function (selector) { var host = $(selector); if (host)
                        FXStates.fail(host, initError_1, { retry: function () { return location.reload(); }, title: 'Frnxup feed could not be initialized' }); });
                    return [2 /*return*/];
                case 3:
                    if (!FX.client) {
                        ['#suggestions', '#status-list', '#popular-rooms', '#feed-list'].forEach(function (selector) { var host = $(selector); if (host)
                            FXStates.render(host, 'configuration'); });
                        return [2 /*return*/];
                    }
                    if (!FX.user) return [3 /*break*/, 11];
                    if (!creatorFeedMode) return [3 /*break*/, 8];
                    _q.label = 4;
                case 4:
                    _q.trys.push([4, 6, , 7]);
                    return [4 /*yield*/, window.FXCreatorFeedPromise];
                case 5:
                    _q.sent();
                    return [3 /*break*/, 7];
                case 6:
                    _6 = _q.sent();
                    return [2 /*return*/];
                case 7:
                    if (document.querySelector('.fx-home-stories'))
                        document.querySelector('.fx-home-stories').hidden = true;
                    (_d = document.querySelector('.fx-home-suggestions-panel')) === null || _d === void 0 ? void 0 : _d.remove();
                    (_e = document.querySelector('#fx-upcoming-live-panel')) === null || _e === void 0 ? void 0 : _e.remove();
                    (_f = document.querySelector('.aside-col')) === null || _f === void 0 ? void 0 : _f.remove();
                    feedFilter = $('#feed-filter');
                    if (feedFilter)
                        feedFilter.hidden = true;
                    heading = document.querySelector('.page-heading h1');
                    if (heading)
                        heading.textContent = 'Frnxup Creators Feeds';
                    sub = document.querySelector('.page-heading p');
                    if (sub)
                        sub.textContent = 'Share, connect and grow as your Frnxup Page.';
                    pageName = ((_g = window.FXCreatorPage) === null || _g === void 0 ? void 0 : _g.name) || 'Frnxup Creators';
                    $('#composer-modal-name').textContent = pageName;
                    avatar = $('#composer-avatar'), modalAvatar = $('#composer-modal-avatar');
                    if (avatar)
                        avatar.href = "/Pages/dashboard.html?id=".concat(encodeURIComponent(window.FXCreatorPage.id));
                    for (_i = 0, _a = [avatar, modalAvatar]; _i < _a.length; _i++) {
                        node = _a[_i];
                        if (node) {
                            node.textContent = pageName.slice(0, 1).toUpperCase();
                            if (window.FXCreatorAvatarUrl)
                                node.innerHTML = "<img src=\"".concat(FX.esc(window.FXCreatorAvatarUrl), "\" alt=\"").concat(FX.esc(pageName), "\">");
                        }
                    }
                    _q.label = 8;
                case 8:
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
                    if (!creatorFeedMode && FX.settings.statuses_enabled === false) {
                        $('#add-status').disabled = true;
                        $('#add-status').textContent = 'Statuses disabled';
                    }
                    $('#composer-avatar').textContent = (((_h = FX.profile) === null || _h === void 0 ? void 0 : _h.display_name) || 'F').slice(0, 1).toUpperCase();
                    $('#composer-modal-name').textContent = ((_j = FX.profile) === null || _j === void 0 ? void 0 : _j.display_name) || ((_k = FX.profile) === null || _k === void 0 ? void 0 : _k.username) || 'Your profile';
                    $('#composer-modal-avatar').textContent = (((_l = FX.profile) === null || _l === void 0 ? void 0 : _l.display_name) || 'F').slice(0, 1).toUpperCase();
                    if (!((_m = FX.profile) === null || _m === void 0 ? void 0 : _m.avatar_path)) return [3 /*break*/, 10];
                    return [4 /*yield*/, FX.mediaUrl(FX.profile.avatar_path)];
                case 9:
                    avatarUrl = _q.sent();
                    if (avatarUrl) {
                        $('#composer-avatar').innerHTML = "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"Your profile photo\">");
                        $('#composer-modal-avatar').innerHTML = "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"Your profile photo\">");
                    }
                    _q.label = 10;
                case 10:
                    if (creatorFeedMode) {
                        pageName = ((_o = window.FXCreatorPage) === null || _o === void 0 ? void 0 : _o.name) || 'Frnxup Creators';
                        $('#composer-modal-name').textContent = pageName;
                        avatar = $('#composer-avatar'), modalAvatar = $('#composer-modal-avatar');
                        if (avatar)
                            avatar.href = "/Pages/dashboard.html?id=".concat(encodeURIComponent(window.FXCreatorPage.id));
                        for (_b = 0, _c = [avatar, modalAvatar]; _b < _c.length; _b++) {
                            node = _c[_b];
                            if (node) {
                                node.textContent = pageName.slice(0, 1).toUpperCase();
                                if (window.FXCreatorAvatarUrl)
                                    node.innerHTML = "<img src=\"".concat(FX.esc(window.FXCreatorAvatarUrl), "\" alt=\"").concat(FX.esc(pageName), "\">");
                            }
                        }
                    }
                    else {
                        loadSuggestions();
                        loadStatuses();
                    }
                    loadFeed();
                    return [3 /*break*/, 12];
                case 11:
                    next_1 = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                    [['#suggestions', 'Sign in to see your Frnxup Circle'], ['#status-list', 'Sign in to see status updates'], ['#feed-list', 'Sign in to see your feed']].forEach(function (_a) {
                        var selector = _a[0], title = _a[1];
                        var host = $(selector);
                        if (host)
                            FXStates.render(host, 'auth', { title: title, message: 'This Frnxup feature is available after you sign in.', href: next_1 });
                    });
                    _q.label = 12;
                case 12:
                    if (!creatorFeedMode)
                        loadRooms();
                    (_p = document.querySelector('.fx-home-suggestions-panel')) === null || _p === void 0 ? void 0 : _p.addEventListener('click', function (event) { var control = event.target.closest('[data-home-suggestions-scroll]'); if (!control)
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
                    $('#feed-list').addEventListener('click', function (e) { return __awaiter(_this, void 0, void 0, function () { var b, caption, expanded, error, url, error, type, url, field, following, kind, id, result, _a, _b, _c, next, video, err_1; var _d, _e, _f; return __generator(this, function (_g) {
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
    document.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-page-support-id]');
        if (!button)
            return;
        event.preventDefault();
        if (button.disabled || button.dataset.pageSupportBusy === '1')
            return;
        if (!FX.user || !FX.client) {
            var next = location.pathname + location.search + location.hash;
            location.href = '/Auth/index.html?next=' + encodeURIComponent(next || '/');
            return;
        }
        var pageId = button.dataset.pageSupportId, wasSupporting = button.dataset.pageSupporting === '1';
        if (!pageId)
            return;
        button.disabled = true;
        button.dataset.pageSupportBusy = '1';
        var nextSupporting = !wasSupporting;
        button.dataset.pageSupporting = nextSupporting ? '1' : '0';
        button.textContent = nextSupporting ? 'SUPPORTING' : 'SUPPORT';
        button.setAttribute('aria-pressed', nextSupporting ? 'true' : 'false');
        button.setAttribute('aria-label', nextSupporting ? 'Stop supporting this Page' : 'Support this Page');
        button.classList.toggle('is-supporting', nextSupporting);
        var request = wasSupporting ? FX.client.from('frnxup_page_followers').delete().eq('page_id', pageId).eq('user_id', FX.user.id) : FX.client.from('frnxup_page_followers').insert({ page_id: pageId, user_id: FX.user.id });
        Promise.resolve(request).then(function (result) {
            if ((result === null || result === void 0 ? void 0 : result.error) && result.error.code !== '23505')
                throw result.error;
            FX.toast(nextSupporting ? 'You are now supporting this Frnxup Page.' : 'You stopped supporting this Frnxup Page.');
        }).catch(function (error) {
            button.dataset.pageSupporting = wasSupporting ? '1' : '0';
            button.textContent = wasSupporting ? 'SUPPORTING' : 'SUPPORT';
            button.setAttribute('aria-pressed', wasSupporting ? 'true' : 'false');
            button.setAttribute('aria-label', wasSupporting ? 'Stop supporting this Page' : 'Support this Page');
            button.classList.toggle('is-supporting', wasSupporting);
            FX.toast((error === null || error === void 0 ? void 0 : error.message) || 'Your support could not be updated. Please try again.');
        }).then(function () { button.disabled = false; delete button.dataset.pageSupportBusy; });
    });
})();
