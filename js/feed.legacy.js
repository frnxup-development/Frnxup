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
(function () {
    var _a;
    var $ = FX.qs;
    function openPersonalStoryCreator() { if (!FX.user) {
        location.href = '/Auth/index.html';
        return;
    } if (window.FXStoryCreator && typeof FXStoryCreator.openPersonal === 'function') {
        FXStoryCreator.openPersonal();
        return;
    } FX.toast('The Frnxup Story Composer is unavailable. Refresh the page and try again.'); }
    var isCreatorFeed = !!(document.body && (document.body.getAttribute('data-fx-creators-feed') === '1' || ((_a = document.body.dataset) === null || _a === void 0 ? void 0 : _a.fxCreatorsFeed) === '1'));
    var activeFilter = 'latest', activeContentFilter = 'all', feedMediaObserver = null;
    function homeSuggestionCard(profile, photoUrl) {
        var name = profile.display_name || profile.username || 'Frnxup member';
        var mutual = Number(profile.mutual_friends || 0), shared = Number(profile.shared_interests || 0);
        var detail = mutual ? "".concat(mutual, " communal ").concat(mutual === 1 ? 'friend' : 'friends') : shared ? "".concat(shared, " shared ").concat(shared === 1 ? 'interest' : 'interests') : 'Suggested for you';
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
                            FXStates.loading(host, { title: 'Loading Your Frnxup Circle', message: 'Finding relevant Frnxup members.' });
                        if (!FX.user) {
                            FXStates.empty(host, { title: 'Sign in to see suggestions', message: 'Your Frnxup Circle will appear here after you sign in.' });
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
                            FXStates.empty(host, { title: 'No suggestions right now', message: 'More members may appear in Your Frnxup Circle soon.' });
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
                            var button, targetId, _a, requestId, requestError;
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
                                        return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: targetId })];
                                    case 1:
                                        _a = _b.sent(), requestId = _a.data, requestError = _a.error;
                                        if (requestError || !requestId) {
                                            button.disabled = false;
                                            button.textContent = '＋ Add friend';
                                            FX.toast((requestError === null || requestError === void 0 ? void 0 : requestError.message) || 'Friend request could not be sent. Please try again.');
                                            return [2 /*return*/];
                                        }
                                        button.textContent = 'Request sent ✓';
                                        button.classList.add('is-sent');
                                        button.removeAttribute('data-home-add-friend');
                                        button.disabled = true;
                                        FX.toast('Friend request sent.');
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
    var activeStoryViewer = null;
    function closeStoryViewer(modal) {
        var viewer = modal || document.querySelector('.fx-story-viewer');
        if (!viewer)
            return;
        var state = activeStoryViewer;
        if (state && state.modal === viewer) {
            if (state.timer)
                clearInterval(state.timer);
            if (state.video) {
                state.video.pause();
                state.video.onended = null;
            }
            if (state.keyHandler)
                document.removeEventListener('keydown', state.keyHandler);
            if (state.visibilityHandler)
                document.removeEventListener('visibilitychange', state.visibilityHandler);
            activeStoryViewer = null;
        }
        viewer.classList.remove('open');
        viewer.setAttribute('aria-hidden', 'true');
        viewer.innerHTML = '';
        viewer.remove();
        document.body.classList.remove('fx-story-viewer-open');
        document.body.style.overflow = '';
    }
    function storyTimeLabel(value) { return value ? FX.relative(value) : 'Just now'; }
    function storyConversationId(peerId) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, mine, mineError, mineIds, target, _b, theirs, theirsError, common, _c, conversations, error, _d, data, error;
            var _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        if (!FX.client || !FX.user || !peerId)
                            throw new Error('Sign in to reply to this story.');
                        if (peerId === FX.user.id)
                            throw new Error('You cannot reply to your own story.');
                        return [4 /*yield*/, FX.client.from('conversation_members').select('conversation_id').eq('user_id', FX.user.id)];
                    case 1:
                        _a = _f.sent(), mine = _a.data, mineError = _a.error;
                        if (mineError)
                            throw mineError;
                        mineIds = (mine || []).map(function (row) { return row.conversation_id; });
                        target = null;
                        if (!mineIds.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('conversation_members').select('conversation_id').eq('user_id', peerId).in('conversation_id', mineIds)];
                    case 2:
                        _b = _f.sent(), theirs = _b.data, theirsError = _b.error;
                        if (theirsError)
                            throw theirsError;
                        common = (theirs || []).map(function (row) { return row.conversation_id; });
                        if (!common.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('conversations').select('id,kind').in('id', common).eq('kind', 'dm').limit(1)];
                    case 3:
                        _c = _f.sent(), conversations = _c.data, error = _c.error;
                        if (error)
                            throw error;
                        target = ((_e = conversations === null || conversations === void 0 ? void 0 : conversations[0]) === null || _e === void 0 ? void 0 : _e.id) || null;
                        _f.label = 4;
                    case 4:
                        if (!!target) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.rpc('create_conversation', { p_kind: 'dm', p_title: null, p_member_ids: [peerId] })];
                    case 5:
                        _d = _f.sent(), data = _d.data, error = _d.error;
                        if (error)
                            throw error;
                        target = data;
                        _f.label = 6;
                    case 6: return [2 /*return*/, target];
                }
            });
        });
    }
    function sendStoryReply(row, text, openChat) {
        return __awaiter(this, void 0, void 0, function () {
            var body, conversationId, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        body = String(text || '').trim();
                        if (!body)
                            return [2 /*return*/];
                        return [4 /*yield*/, storyConversationId(row.user_id)];
                    case 1:
                        conversationId = _a.sent();
                        return [4 /*yield*/, FX.client.from('messages').insert({ conversation_id: conversationId, sender_id: FX.user.id, body: 'Replied to your story: ' + body, media_path: null, media_type: null, reply_to: null })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        if (openChat !== false) {
                            FX.toast('Story reply sent.');
                            location.href = '/Messages/chat.html?id=' + encodeURIComponent(conversationId);
                        }
                        else
                            FX.toast('Reaction sent.');
                        return [2 /*return*/];
                }
            });
        });
    }
    function openStoryViewer(rows, startIndex) {
        var _this = this;
        var sorted = (rows || []).slice(); // Preserve the story sequence grouped by creator: each creator's stories are chronological, and navigation continues into the next creator.
        if (!sorted.length)
            return;
        var modal = document.querySelector('.fx-story-viewer');
        if (!modal || !modal.isConnected) {
            modal = document.createElement('div');
            modal.className = 'fx-story-viewer';
            modal.setAttribute('aria-hidden', 'true');
            document.body.append(modal);
        }
        if (activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.timer)
            clearInterval(activeStoryViewer.timer);
        if (activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.video)
            activeStoryViewer.video.pause();
        var state = { modal: modal, rows: sorted, index: Math.max(0, Math.min(Number(startIndex) || 0, sorted.length - 1)), timer: null, video: null, duration: 6000, elapsed: 0, startedAt: 0, paused: false, loadingToken: 0, replyBusy: false, keyHandler: null, visibilityHandler: null };
        activeStoryViewer = state;
        var stopTimer = function () { if (state.timer) {
            clearInterval(state.timer);
            state.timer = null;
        } };
        var close = function () { return closeStoryViewer(modal); };
        var renderProgress = function () {
            var localIndex = Math.max(0, state.index - (state.userStartIndex || 0));
            modal.querySelectorAll('[data-story-progress-fill]').forEach(function (fill, i) { fill.style.width = i < localIndex ? '100%' : i === localIndex ? Math.min(100, (state.elapsed / state.duration) * 100) + '%' : '0%'; });
        };
        var pause = function () { if (state.paused)
            return; state.paused = true; state.elapsed = Math.min(state.duration, state.elapsed + Math.max(0, Date.now() - state.startedAt)); stopTimer(); if (state.video)
            state.video.pause(); renderProgress(); };
        var resume = function () { if (!state.paused)
            return; state.paused = false; state.startedAt = Date.now(); var hint = modal.querySelector('.fx-story-play-hint'); if (state.video)
            state.video.play().then(function () { return hint === null || hint === void 0 ? void 0 : hint.remove(); }).catch(function () { });
        else
            hint === null || hint === void 0 ? void 0 : hint.remove(); state.timer = window.setInterval(tick, 80); };
        var tick = function () { if (state.paused || document.hidden)
            return; state.elapsed += Math.max(0, Date.now() - state.startedAt); state.startedAt = Date.now(); if (state.elapsed >= state.duration) {
            renderProgress();
            go(1);
            return;
        } renderProgress(); };
        var go = function (delta) { var next = state.index + delta; if (next < 0) {
            state.index = 0;
            show();
            return;
        } if (next >= state.rows.length) {
            close();
            return;
        } state.index = next; show(); };
        var share = function (url) { return __awaiter(_this, void 0, void 0, function () { var error_1; var _a; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 6, , 7]);
                    if (!navigator.share) return [3 /*break*/, 2];
                    return [4 /*yield*/, navigator.share({ title: 'Frnxup story', url: url || location.href })];
                case 1:
                    _b.sent();
                    return [3 /*break*/, 5];
                case 2:
                    if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 4];
                    return [4 /*yield*/, navigator.clipboard.writeText(url || location.href)];
                case 3:
                    _b.sent();
                    FX.toast('Story link copied.');
                    return [3 /*break*/, 5];
                case 4:
                    FX.toast('Sharing is not available on this device.');
                    _b.label = 5;
                case 5: return [3 /*break*/, 7];
                case 6:
                    error_1 = _b.sent();
                    if ((error_1 === null || error_1 === void 0 ? void 0 : error_1.name) !== 'AbortError')
                        FX.toast('Story could not be shared.');
                    return [3 /*break*/, 7];
                case 7: return [2 /*return*/];
            }
        }); }); };
        var show = function () { return __awaiter(_this, void 0, void 0, function () {
            var row, token, url, avatarUrl, _2, _3, owner, avatar, media, text, video;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        stopTimer();
                        if (state.video) {
                            state.video.pause();
                            state.video.onended = null;
                        }
                        state.video = null;
                        state.paused = false;
                        state.elapsed = 0;
                        state.duration = state.rows[state.index].media_type === 'video' ? 15000 : 6000;
                        state.startedAt = Date.now();
                        row = state.rows[state.index], token = ++state.loadingToken;
                        state.userStartIndex = state.rows.findIndex(function (item) { return item.user_id === row.user_id; });
                        if (state.userStartIndex < 0)
                            state.userStartIndex = state.index;
                        state.userRows = state.rows.filter(function (item) { return item.user_id === row.user_id; });
                        url = '', avatarUrl = '';
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 4, , 5]);
                        if (!row.media_path) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.mediaUrl(row.media_path)];
                    case 2:
                        url = (_d.sent()) || '';
                        _d.label = 3;
                    case 3: return [3 /*break*/, 5];
                    case 4:
                        _2 = _d.sent();
                        url = '';
                        return [3 /*break*/, 5];
                    case 5:
                        _d.trys.push([5, 8, , 9]);
                        if (!((_a = row.profiles) === null || _a === void 0 ? void 0 : _a.avatar_path)) return [3 /*break*/, 7];
                        return [4 /*yield*/, FX.mediaUrl(row.profiles.avatar_path)];
                    case 6:
                        avatarUrl = (_d.sent()) || '';
                        _d.label = 7;
                    case 7: return [3 /*break*/, 9];
                    case 8:
                        _3 = _d.sent();
                        avatarUrl = '';
                        return [3 /*break*/, 9];
                    case 9:
                        if (token !== state.loadingToken || activeStoryViewer !== state)
                            return [2 /*return*/];
                        owner = ((_b = row.profiles) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = row.profiles) === null || _c === void 0 ? void 0 : _c.username) || 'Frnxup member';
                        avatar = avatarUrl ? "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"\">") : "<span>".concat(FX.esc(owner.slice(0, 1).toUpperCase()), "</span>");
                        media = url ? (row.media_type === 'video' ? "<video class=\"fx-story-media\" src=\"".concat(FX.esc(url), "\" playsinline autoplay muted preload=\"auto\" aria-label=\"Story video\"></video>") : "<img class=\"fx-story-media\" src=\"".concat(FX.esc(url), "\" alt=\"Story shared by ").concat(FX.esc(owner), "\">")) : '';
                        text = row.text ? "<div class=\"fx-story-caption".concat(url ? ' has-media' : '', "\">").concat(FX.esc(row.text), "</div>") : '';
                        modal.innerHTML = "<section class=\"fx-story-stage\" role=\"dialog\" aria-modal=\"true\" aria-label=\"".concat(FX.esc(owner), "'s story\">\n   <div class=\"fx-story-progress\" aria-label=\"Story progress\">").concat(state.userRows.map(function (_, i) { return "<span><i data-story-progress-fill=\"".concat(i, "\"></i></span>"); }).join(''), "</div>\n   <header class=\"fx-story-top\"><div class=\"fx-story-owner-avatar\">").concat(avatar, "</div><div class=\"fx-story-owner-copy\"><b>").concat(FX.esc(owner), "</b><small>").concat(FX.esc(storyTimeLabel(row.created_at)), "</small></div><button type=\"button\" class=\"fx-story-tool\" data-story-action=\"sound\" aria-label=\"Toggle story sound\" title=\"Toggle sound\" ").concat(row.media_type === 'video' ? '' : 'hidden', ">\u266B</button><button type=\"button\" class=\"fx-story-tool\" data-story-action=\"menu\" aria-label=\"Story options\" title=\"Story options\">\u22EE</button><button type=\"button\" class=\"fx-story-tool\" data-story-action=\"close\" aria-label=\"Close story\" title=\"Close\">\u00D7</button></header>\n   <div class=\"fx-story-media-area\" data-story-tap-area>").concat(media).concat(text).concat(!url && !row.text ? '<p class="fx-story-unavailable">This story is unavailable.</p>' : '', "</div>\n   <button type=\"button\" class=\"fx-story-nav fx-story-nav-prev\" data-story-action=\"prev\" aria-label=\"Previous story\" title=\"Previous story\" ").concat(state.index === 0 ? 'disabled' : '', ">\u2039</button><button type=\"button\" class=\"fx-story-nav fx-story-nav-next\" data-story-action=\"next\" aria-label=\"Next story\" title=\"Next story\" ").concat(state.index >= state.rows.length - 1 ? 'disabled' : '', ">\u203A</button>\n   <footer class=\"fx-story-bottom\"><div class=\"fx-story-control-row\" role=\"group\" aria-label=\"Story media controls\"><span class=\"fx-story-control-count\">").concat(state.index - state.userStartIndex + 1, " / ").concat(state.userRows.length, "</span><div class=\"fx-story-control-actions\">").concat(row.media_path ? "<button type=\"button\" class=\"fx-story-control-button\" data-story-action=\"save\" aria-label=\"Save to device\" title=\"Save to device\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3v11m0 0 4-4m-4 4-4-4M5 17v3h14v-3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></button>" : '', "<button type=\"button\" class=\"fx-story-control-button\" data-story-action=\"prev\" aria-label=\"Previous story\" title=\"Previous story\" ").concat(state.index === 0 ? 'disabled' : '', "><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m15 5-7 7 7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></button><button type=\"button\" class=\"fx-story-control-button\" data-story-action=\"next\" aria-label=\"Next story\" title=\"Next story\" ").concat(state.index >= state.rows.length - 1 ? 'disabled' : '', "><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m9 5 7 7-7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></button></div></div><div class=\"fx-story-reactions\" aria-label=\"Quick reactions\">").concat(['❤️', '😂', '🔥', '🙌'].map(function (emoji) { return "<button type=\"button\" data-story-reaction=\"".concat(emoji, "\" aria-label=\"React ").concat(emoji, "\">").concat(emoji, "</button>"); }).join(''), "</div><form class=\"fx-story-reply-form\" data-story-reply-form><input type=\"text\" name=\"reply\" maxlength=\"1000\" placeholder=\"Reply to ").concat(FX.esc(owner), "\u2026\" autocomplete=\"off\" aria-label=\"Reply to story\"><button type=\"submit\" aria-label=\"Send story reply\">\u27A4</button></form></footer>\n   <div class=\"fx-story-menu\" data-story-menu hidden><button type=\"button\" data-story-action=\"share\">\u2197 Share story</button><button type=\"button\" data-story-action=\"report\">\u2691 Report story</button></div>\n  </section>");
                        modal.classList.add('open');
                        modal.setAttribute('aria-hidden', 'false');
                        document.body.classList.add('fx-story-viewer-open');
                        document.body.style.overflow = 'hidden';
                        state.startedAt = Date.now();
                        renderProgress();
                        video = modal.querySelector('video');
                        if (video) {
                            state.video = video;
                            video.onloadedmetadata = function () { if (Number.isFinite(video.duration) && video.duration > 0)
                                state.duration = Math.max(5000, Math.min(60000, video.duration * 1000)); };
                            video.onended = function () { return go(1); };
                            video.play().catch(function () { var _a; pause(); var hint = document.createElement('span'); hint.className = 'fx-story-play-hint'; hint.textContent = 'Tap to play'; (_a = modal.querySelector('.fx-story-media-area')) === null || _a === void 0 ? void 0 : _a.append(hint); });
                        }
                        state.timer = window.setInterval(tick, 80);
                        return [2 /*return*/];
                }
            });
        }); };
        var tapAt = function (x) { if (Date.now() - (state.lastSwipeAt || 0) < 350)
            return; var width = modal.clientWidth || window.innerWidth; if (x < width * .34)
            go(-1);
        else if (x > width * .66)
            go(1);
        else if (state.paused)
            resume();
        else
            pause(); };
        if (modal.dataset.storyEvents !== '1') {
            modal.dataset.storyEvents = '1';
            var pointer_1 = null, holdTimer_1 = null, held_1 = false;
            modal.addEventListener('click', function (event) { return __awaiter(_this, void 0, void 0, function () {
                var action, kind, row, media, row, media, _a, panel, video, row, reason, error, reaction, row, error_2, stage;
                var _b, _c;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            action = event.target.closest('[data-story-action]');
                            if (!action) return [3 /*break*/, 18];
                            kind = action.dataset.storyAction;
                            event.stopPropagation();
                            if (!(kind === 'close')) return [3 /*break*/, 1];
                            close();
                            return [3 /*break*/, 17];
                        case 1:
                            if (!(kind === 'prev')) return [3 /*break*/, 2];
                            go(-1);
                            return [3 /*break*/, 17];
                        case 2:
                            if (!(kind === 'next')) return [3 /*break*/, 3];
                            go(1);
                            return [3 /*break*/, 17];
                        case 3:
                            if (!(kind === 'save')) return [3 /*break*/, 7];
                            row = activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.rows[activeStoryViewer.index];
                            if (!(row === null || row === void 0 ? void 0 : row.media_path)) return [3 /*break*/, 5];
                            return [4 /*yield*/, FX.mediaUrl(row.media_path).catch(function () { return null; })];
                        case 4:
                            media = _d.sent();
                            if (media)
                                (_b = window.FXMediaTools) === null || _b === void 0 ? void 0 : _b.save(media, "frnxup-story-".concat(row.id, ".").concat((row.media_path.split('.').pop() || 'jpg').toLowerCase()));
                            return [3 /*break*/, 6];
                        case 5:
                            FX.toast('This story has no media to save.');
                            _d.label = 6;
                        case 6: return [3 /*break*/, 17];
                        case 7:
                            if (!(kind === 'share')) return [3 /*break*/, 12];
                            row = activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.rows[activeStoryViewer.index];
                            if (!(row === null || row === void 0 ? void 0 : row.media_path)) return [3 /*break*/, 9];
                            return [4 /*yield*/, FX.mediaUrl(row.media_path).catch(function () { return null; })];
                        case 8:
                            _a = _d.sent();
                            return [3 /*break*/, 10];
                        case 9:
                            _a = null;
                            _d.label = 10;
                        case 10:
                            media = _a;
                            return [4 /*yield*/, share(media)];
                        case 11:
                            _d.sent();
                            return [3 /*break*/, 17];
                        case 12:
                            if (!(kind === 'menu')) return [3 /*break*/, 13];
                            panel = modal.querySelector('[data-story-menu]');
                            if (panel)
                                panel.hidden = !panel.hidden;
                            return [3 /*break*/, 17];
                        case 13:
                            if (!(kind === 'sound')) return [3 /*break*/, 14];
                            video = activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.video;
                            if (video) {
                                video.muted = !video.muted;
                                action.textContent = video.muted ? '♫' : '🔊';
                            }
                            return [3 /*break*/, 17];
                        case 14:
                            if (!(kind === 'report')) return [3 /*break*/, 17];
                            row = activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.rows[activeStoryViewer.index];
                            if (!row || !FX.user) {
                                FX.toast('Sign in to report this story.');
                                return [2 /*return*/];
                            }
                            return [4 /*yield*/, ((_c = window.FrnxupPrompts) === null || _c === void 0 ? void 0 : _c.prompt('Tell Frnxup why you are reporting this story.'))];
                        case 15:
                            reason = _d.sent();
                            if (!(reason === null || reason === void 0 ? void 0 : reason.trim())) return [3 /*break*/, 17];
                            return [4 /*yield*/, FX.client.from('reports').insert({ reporter_id: FX.user.id, target_type: 'status', target_id: row.id, reason: reason.trim() })];
                        case 16:
                            error = (_d.sent()).error;
                            if (error)
                                FX.toast(error.message);
                            else
                                FX.toast('Story report submitted.');
                            _d.label = 17;
                        case 17: return [2 /*return*/];
                        case 18:
                            reaction = event.target.closest('[data-story-reaction]');
                            if (!reaction) return [3 /*break*/, 23];
                            row = activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.rows[activeStoryViewer.index];
                            if (!row)
                                return [2 /*return*/];
                            _d.label = 19;
                        case 19:
                            _d.trys.push([19, 21, , 22]);
                            return [4 /*yield*/, sendStoryReply(row, reaction.dataset.storyReaction, false)];
                        case 20:
                            _d.sent();
                            return [3 /*break*/, 22];
                        case 21:
                            error_2 = _d.sent();
                            FX.toast(error_2.message || 'Reaction could not be sent.');
                            return [3 /*break*/, 22];
                        case 22: return [2 /*return*/];
                        case 23:
                            if (event.target.closest('[data-story-reply-form]') || event.target.closest('[data-story-menu]'))
                                return [2 /*return*/];
                            if (event.target.closest('input,form,button'))
                                return [2 /*return*/];
                            stage = event.target.closest('[data-story-tap-area]');
                            if (stage) {
                                if (Date.now() - ((activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.lastPointerHandledAt) || 0) > 400)
                                    tapAt(event.clientX);
                            }
                            return [2 /*return*/];
                    }
                });
            }); });
            modal.addEventListener('submit', function (event) { return __awaiter(_this, void 0, void 0, function () { var form, input, value, row, submit, error_3; return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        form = event.target.closest('[data-story-reply-form]');
                        if (!form)
                            return [2 /*return*/];
                        event.preventDefault();
                        input = form.querySelector('input[name="reply"]'), value = (input === null || input === void 0 ? void 0 : input.value) || '', row = activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.rows[activeStoryViewer.index];
                        if (!row || !value.trim())
                            return [2 /*return*/];
                        submit = form.querySelector('button[type="submit"]');
                        if (submit)
                            submit.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, sendStoryReply(row, value)];
                    case 2:
                        _a.sent();
                        input.value = '';
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _a.sent();
                        FX.toast(error_3.message || 'Story reply could not be sent.');
                        if (submit)
                            submit.disabled = false;
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            }); }); });
            modal.addEventListener('pointerdown', function (event) { if (event.target.closest('button,input,form,[data-story-menu]'))
                return; pointer_1 = { x: event.clientX, y: event.clientY, id: event.pointerId }; held_1 = false; holdTimer_1 = window.setTimeout(function () { held_1 = true; pause(); }, 260); });
            modal.addEventListener('pointerup', function (event) { if (!pointer_1)
                return; if (holdTimer_1)
                clearTimeout(holdTimer_1); var dx = event.clientX - pointer_1.x, dy = event.clientY - pointer_1.y; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
                state.lastSwipeAt = Date.now();
                state.lastPointerHandledAt = Date.now();
                go(dx < 0 ? 1 : -1);
            }
            else if (dy > 85 && Math.abs(dy) > Math.abs(dx)) {
                state.lastPointerHandledAt = Date.now();
                close();
            }
            else if (held_1) {
                resume();
                state.lastSwipeAt = Date.now();
                state.lastPointerHandledAt = Date.now();
            }
            else if (Math.abs(dx) < 18 && Math.abs(dy) < 18 && event.target.closest('[data-story-tap-area]')) {
                state.lastPointerHandledAt = Date.now();
                tapAt(event.clientX);
            } pointer_1 = null; });
            modal.addEventListener('pointercancel', function () { if (holdTimer_1)
                clearTimeout(holdTimer_1); pointer_1 = null; resume(); });
            state.keyHandler = function (event) { var _a; if (!activeStoryViewer || activeStoryViewer.modal !== modal)
                return; if (event.key === 'Escape') {
                close();
            }
            else if (event.key === 'ArrowRight') {
                go(1);
            }
            else if (event.key === 'ArrowLeft') {
                go(-1);
            }
            else if (event.key === ' ' && ((_a = document.activeElement) === null || _a === void 0 ? void 0 : _a.tagName) !== 'INPUT') {
                event.preventDefault();
                state.paused ? resume() : pause();
            } };
            document.addEventListener('keydown', state.keyHandler);
            state.visibilityHandler = function () { if ((activeStoryViewer === null || activeStoryViewer === void 0 ? void 0 : activeStoryViewer.modal) === modal) {
                if (document.hidden)
                    pause();
                else if (state.paused)
                    resume();
            } };
            document.addEventListener('visibilitychange', state.visibilityHandler);
        }
        show();
    }
    function loadStatuses() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, groups, storySequence, cards, groups_1, groups_1_1, _b, userId, rows, latest, media, _c, name, avatar, _d, background, e_1_1;
            var e_1, _e;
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
                        storySequence = [];
                        groups.forEach(function (rows) { rows.sort(function (a, b) { return (Date.parse(a.created_at) || 0) - (Date.parse(b.created_at) || 0); }); storySequence.push.apply(storySequence, __spreadArray([], __read(rows), false)); });
                        cards = ['<button type="button" class="fx-story-card fx-story-create" data-add-story><span class="fx-story-create-icon">＋</span><span class="fx-story-name">Add to story</span></button>'];
                        _j.label = 2;
                    case 2:
                        _j.trys.push([2, 12, 13, 14]);
                        groups_1 = __values(groups), groups_1_1 = groups_1.next();
                        _j.label = 3;
                    case 3:
                        if (!!groups_1_1.done) return [3 /*break*/, 11];
                        _b = __read(groups_1_1.value, 2), userId = _b[0], rows = _b[1];
                        latest = rows[rows.length - 1];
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
                            if (event.target.closest('[data-add-story]')) {
                                openPersonalStoryCreator();
                                return;
                            }
                            var card = event.target.closest('[data-story-user]');
                            if (!card)
                                return;
                            var startIndex = storySequence.findIndex(function (row) { return row.user_id === card.dataset.storyUser; });
                            openStoryViewer(storySequence, startIndex < 0 ? 0 : startIndex);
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
            var destinationKey_1, organicNodes_1, slots_1, _a, ads, error, existing_1, renderableAds, cards, articles_1, adNodes_1, timers_1, visibleSince_1, attempts_1, clearViewTimer_1, recordViewable_1, observer_1, target_1, error_4;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 3, , 4]);
                        destinationKey_1 = isCreatorFeed ? 'creator_feeds' : 'general_live';
                        organicNodes_1 = __spreadArray([], __read(host.children), false).filter(function (node) { return !node.matches('[data-ad-card]'); });
                        // Serve up to two sponsored cards even when a personal feed is short or empty.
                        slots_1 = organicNodes_1.length >= 8 ? [3, 7] : organicNodes_1.length >= 3 ? [1, organicNodes_1.length] : organicNodes_1.length === 2 ? [1, 2] : [0, 1];
                        return [4 /*yield*/, FX.client.rpc('frnxup_ads_get_feed', { p_limit: slots_1.length, p_destination: destinationKey_1 })];
                    case 1:
                        _a = _c.sent(), ads = _a.data, error = _a.error;
                        if (error) {
                            console.warn("Sponsored ".concat(destinationKey_1, " placement lookup failed."), error.message || error);
                            return [2 /*return*/];
                        }
                        if (!ads || !ads.length)
                            return [2 /*return*/];
                        existing_1 = new Set(__spreadArray([], __read(host.querySelectorAll('[data-ad-card]')), false).map(function (node) { return node.dataset.adCard; }));
                        renderableAds = ads.filter(function (ad) { return !existing_1.has(ad.campaign_id); }).slice(0, slots_1.length);
                        if (!renderableAds.length)
                            return [2 /*return*/];
                        return [4 /*yield*/, Promise.all(renderableAds.map(function (ad) { return __awaiter(_this, void 0, void 0, function () {
                                var media, avatarUrl, _a, _4, _b, _5, destination, destinationHost, id, creative, businessName, initials, avatarMarkup, verifiedMarkup, mediaContents, mediaMarkup, websiteMarkup;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            media = '', avatarUrl = '';
                                            if (!ad.media_path) return [3 /*break*/, 6];
                                            _c.label = 1;
                                        case 1:
                                            _c.trys.push([1, 5, , 6]);
                                            if (!/^(https?:|data:|blob:)/i.test(ad.media_path)) return [3 /*break*/, 2];
                                            _a = ad.media_path;
                                            return [3 /*break*/, 4];
                                        case 2: return [4 /*yield*/, FX.mediaUrl(ad.media_path)];
                                        case 3:
                                            _a = _c.sent();
                                            _c.label = 4;
                                        case 4:
                                            media = _a;
                                            return [3 /*break*/, 6];
                                        case 5:
                                            _4 = _c.sent();
                                            media = '';
                                            return [3 /*break*/, 6];
                                        case 6:
                                            if (!ad.business_avatar_path) return [3 /*break*/, 12];
                                            _c.label = 7;
                                        case 7:
                                            _c.trys.push([7, 11, , 12]);
                                            if (!/^(https?:|data:|blob:)/i.test(ad.business_avatar_path)) return [3 /*break*/, 8];
                                            _b = ad.business_avatar_path;
                                            return [3 /*break*/, 10];
                                        case 8: return [4 /*yield*/, FX.mediaUrl(ad.business_avatar_path)];
                                        case 9:
                                            _b = _c.sent();
                                            _c.label = 10;
                                        case 10:
                                            avatarUrl = _b;
                                            return [3 /*break*/, 12];
                                        case 11:
                                            _5 = _c.sent();
                                            avatarUrl = '';
                                            return [3 /*break*/, 12];
                                        case 12:
                                            destination = /^https:\/\//i.test(ad.destination_url || '') ? ad.destination_url : '';
                                            destinationHost = '';
                                            if (destination) {
                                                try {
                                                    destinationHost = new URL(destination).hostname.replace(/^www\./i, '');
                                                }
                                                catch (_) {
                                                    destinationHost = '';
                                                }
                                            }
                                            id = FX.esc(ad.campaign_id), creative = FX.esc(ad.creative_id);
                                            businessName = String(ad.business_name || 'Sponsored advertiser').trim();
                                            initials = (businessName.slice(0, 2) || 'AD').toUpperCase();
                                            avatarMarkup = avatarUrl ? "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"").concat(FX.esc(businessName), "\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : "<span>".concat(FX.esc(initials), "</span>");
                                            verifiedMarkup = ad.business_verified ? '<span class="fx-ad-verified" title="Verified advertiser" aria-label="Verified advertiser"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.4 12.2 3l2.7-.1 1 2.5 2.2 1.6-.7 2.6.7 2.6-2.2 1.6-1 2.5-2.7-.1L10 18.4l-2.2-1.6-2.7.1-1-2.5-2.2-1.6.7-2.6-.7-2.6 2.2-1.6 1-2.5 2.7.1L10 1.4Z"/><path d="m6.2 10.1 2.4 2.3 5-5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : '';
                                            mediaContents = media ? (ad.media_type === 'video' ? "<video class=\"fx-sponsored-video\" src=\"".concat(FX.esc(media), "\" controls playsinline preload=\"metadata\" aria-label=\"Sponsored video from ").concat(FX.esc(businessName), "\"></video>") : "<img src=\"".concat(FX.esc(media), "\" alt=\"").concat(FX.esc(ad.headline || 'Sponsored advertisement'), "\" loading=\"lazy\" decoding=\"async\">")) : '';
                                            mediaMarkup = media ? (ad.media_type === 'video' ? "<div class=\"fx-sponsored-media fx-sponsored-media-video\">".concat(mediaContents, "</div>") : (destination ? "<a class=\"fx-sponsored-media\" data-ad-click=\"".concat(id, "\" data-ad-creative=\"").concat(creative, "\" href=\"").concat(FX.esc(destination), "\" target=\"_blank\" rel=\"noopener noreferrer\">").concat(mediaContents, "</a>") : "<div class=\"fx-sponsored-media\">".concat(mediaContents, "</div>"))) : "<div class=\"fx-ad-no-media\"><span>Sponsored by ".concat(FX.esc(businessName), "</span></div>");
                                            websiteMarkup = destination ? "<div class=\"fx-ad-link-preview\"><div class=\"fx-ad-link-domain\"><span class=\"fx-ad-link-icon\" aria-hidden=\"true\">\u2197</span><span><small>VISIT WEBSITE</small><b>".concat(FX.esc(destinationHost || 'External website'), "</b></span></div><a class=\"fx-sponsored-cta\" data-ad-click=\"").concat(id, "\" data-ad-creative=\"").concat(creative, "\" href=\"").concat(FX.esc(destination), "\" target=\"_blank\" rel=\"noopener noreferrer\">").concat(FX.esc(ad.call_to_action || 'Learn more'), " <span aria-hidden=\"true\">\u2197</span></a></div>") : '';
                                            return [2 /*return*/, "<article id=\"fx-ad-".concat(id, "\" class=\"post-card fx-sponsored-ad\" data-ad-card=\"").concat(id, "\" data-ad-creative=\"").concat(creative, "\" data-ad-destination=\"").concat(destinationKey_1, "\" data-ad-delivery-token=\"").concat(FX.esc(ad.delivery_token || ''), "\">\n    <header class=\"fx-ad-header\">\n     <div class=\"fx-ad-advertiser\">\n      <span class=\"fx-ad-avatar\">").concat(avatarMarkup, "</span>\n      <span class=\"fx-ad-identity\"><span class=\"fx-ad-name-row\"><b>").concat(FX.esc(businessName), "</b>").concat(verifiedMarkup, "</span><small>Sponsored <span aria-hidden=\"true\">\u00B7</span> <span class=\"fx-ad-public-label\"><svg viewBox=\"0 0 16 16\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"8\" r=\"6.5\"/><path d=\"M1.8 8h12.4M8 1.5c1.6 1.8 2.3 4 2.3 6.5S9.6 12.7 8 14.5C6.4 12.7 5.7 10.5 5.7 8S6.4 3.3 8 1.5Z\"/></svg> Public</span></small></span>\n     </div>\n     <div class=\"fx-ad-more-wrap\"><button type=\"button\" class=\"fx-ad-more-button\" data-fx-ad-more aria-label=\"Advertisement options\" aria-expanded=\"false\">\u2022\u2022\u2022</button><div class=\"fx-ad-menu\" data-fx-ad-menu hidden><button type=\"button\" data-fx-ad-why><span class=\"fx-ad-menu-icon\">\u24D8</span>Why am I seeing this ad?</button><button type=\"button\" data-fx-ad-save=\"").concat(id, "\" aria-pressed=\"false\"><span class=\"fx-ad-menu-icon\">\u2606</span>Save advertisement <span class=\"fx-ad-save-count\" data-fx-ad-count=\"saves\">0</span></button><button type=\"button\" data-fx-ad-hide><span class=\"fx-ad-menu-icon\">\u25CC</span>Hide advertisement</button><button type=\"button\" data-fx-ad-report><span class=\"fx-ad-menu-icon\">\u2691</span>Report advertisement</button></div></div>\n    </header>\n    <div class=\"fx-ad-copy\"><h3>").concat(FX.esc(ad.headline || 'Sponsored update'), "</h3>").concat(ad.body ? "<p>".concat(FX.esc(ad.body), "</p>") : '', "</div>\n    ").concat(mediaMarkup, "\n    ").concat(websiteMarkup, "\n    <div class=\"fx-ad-why\" data-fx-ad-why-detail hidden>This sponsored post was approved by Frnxup and selected for this feed. Advertisers may choose audience settings, while Frnxup applies campaign review and delivery rules. You can hide or report an advertisement at any time.</div>\n    <div class=\"fx-ad-social-proof\" aria-live=\"polite\"><span class=\"fx-ad-reaction-proof\"><i aria-hidden=\"true\">\uD83D\uDC4D</i> <b data-fx-ad-count=\"likes\">0</b></span><span><b data-fx-ad-count=\"comments\">0</b> comments <span aria-hidden=\"true\">\u00B7</span> <b data-fx-ad-count=\"shares\">0</b> shares</span></div>\n    <div class=\"fx-ad-actions\" role=\"group\" aria-label=\"Advertisement reactions\">\n     <button type=\"button\" class=\"fx-ad-action\" data-fx-ad-like=\"").concat(id, "\" aria-label=\"Like this advertisement\" aria-pressed=\"false\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 10v11H3V10h4Zm0 10h10.2a2 2 0 0 0 1.95-1.55l1.5-6.5A2 2 0 0 0 18.7 9H14l.7-3.2A2.3 2.3 0 0 0 12.45 3L7 10v10Z\"/></svg><span>Like</span></button>\n     <button type=\"button\" class=\"fx-ad-action\" data-comment=\"").concat(id, "\" data-comment-type=\"ad\" aria-label=\"Comment on this advertisement\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4.1-1l-4.4 1 1.1-4.1a8.5 8.5 0 1 1 15.9-4.4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/></svg><span>Comment</span></button>\n     <button type=\"button\" class=\"fx-ad-action\" data-fx-ad-share=\"").concat(id, "\" aria-label=\"Share this advertisement\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14 4.5 21 11l-7 6.5v-4c-5.1 0-8.1 1.7-10 5.5.4-6.7 3.5-10 10-10V4.5Z\"/></svg><span>Share</span></button>\n    </div>\n   </article>")];
                                    }
                                });
                            }); }))];
                    case 2:
                        cards = _c.sent();
                        if (!cards.length)
                            return [2 /*return*/];
                        articles_1 = [];
                        cards.forEach(function (html) { var wrap = document.createElement('div'); wrap.innerHTML = html.trim(); var article = wrap.firstElementChild; if (article)
                            articles_1.push(article); });
                        articles_1.forEach(function (article, index) {
                            var slot = slots_1[index], anchor = organicNodes_1[slot] || null;
                            if (destinationKey_1 === 'creator_feeds') {
                                for (var i = Math.min(slot - 1, organicNodes_1.length - 1); i >= 0; i--) {
                                    var candidate = organicNodes_1[i];
                                    if (candidate.dataset.monetizationContentPage && candidate.dataset.monetizationContentPost) {
                                        article.dataset.monetizationContextPage = candidate.dataset.monetizationContentPage;
                                        article.dataset.monetizationContextPost = candidate.dataset.monetizationContentPost;
                                        break;
                                    }
                                }
                            }
                            host.insertBefore(article, anchor);
                        });
                        (_b = window.FXAdInteractions) === null || _b === void 0 ? void 0 : _b.hydrate(host, destinationKey_1);
                        adNodes_1 = articles_1.filter(function (n) { return n.dataset.adTracked !== '1' && n.dataset.adDeliveryToken; });
                        if ('IntersectionObserver' in window) {
                            timers_1 = new WeakMap(), visibleSince_1 = new WeakMap(), attempts_1 = new WeakMap();
                            clearViewTimer_1 = function (el) { var timer = timers_1.get(el); if (timer)
                                clearTimeout(timer); timers_1.delete(el); visibleSince_1.delete(el); el.dataset.adVisible = '0'; };
                            recordViewable_1 = function (el) {
                                if (el.dataset.adTracked === '1' || el.dataset.adRequesting === '1' || el.dataset.adVisible !== '1' || document.visibilityState === 'hidden')
                                    return;
                                var started = visibleSince_1.get(el) || performance.now();
                                var visibleMs = Math.max(1000, Math.min(120000, Math.round(performance.now() - started)));
                                el.dataset.adRequesting = '1';
                                FX.client.rpc('frnxup_ads_record_viewable_impression', {
                                    p_delivery_token: el.dataset.adDeliveryToken, p_visible_ms: visibleMs,
                                    p_monetized_page_id: el.dataset.monetizationContextPage || null, p_monetized_post_id: el.dataset.monetizationContextPost || null
                                }).then(function (result) {
                                    if (result.error)
                                        throw result.error;
                                    el.dataset.adTracked = '1';
                                    el.dataset.adRequesting = '0';
                                }).catch(function (error) {
                                    el.dataset.adRequesting = '0';
                                    var count = (attempts_1.get(el) || 0) + 1;
                                    attempts_1.set(el, count);
                                    if (count < 3 && el.dataset.adVisible === '1' && document.visibilityState !== 'hidden') {
                                        timers_1.set(el, setTimeout(function () { return recordViewable_1(el); }, 1200));
                                    }
                                    else
                                        console.warn('Sponsored viewability could not be recorded.', (error === null || error === void 0 ? void 0 : error.message) || error);
                                });
                            };
                            observer_1 = new IntersectionObserver(function (entries) { return entries.forEach(function (entry) {
                                var el = entry.target, qualified = entry.isIntersecting && entry.intersectionRatio >= .5 && document.visibilityState !== 'hidden';
                                if (qualified) {
                                    if (el.dataset.adVisible === '1' || el.dataset.adTracked === '1')
                                        return;
                                    el.dataset.adVisible = '1';
                                    visibleSince_1.set(el, performance.now());
                                    timers_1.set(el, setTimeout(function () { return recordViewable_1(el); }, 1000));
                                }
                                else
                                    clearViewTimer_1(el);
                            }); }, { threshold: [0, .5, 1] });
                            adNodes_1.forEach(function (n) { return observer_1.observe(n); });
                            document.addEventListener('visibilitychange', function () {
                                adNodes_1.forEach(function (el) {
                                    if (document.visibilityState === 'hidden')
                                        clearViewTimer_1(el);
                                    else if (el.isConnected && !el.dataset.adTracked) {
                                        observer_1.unobserve(el);
                                        observer_1.observe(el);
                                    }
                                });
                            });
                        }
                        host.querySelectorAll('[data-ad-click]').forEach(function (link) { if (link.dataset.adClickBound === '1')
                            return; link.dataset.adClickBound = '1'; link.addEventListener('click', function (event) { var href = link.href; if (!href || href.endsWith('#'))
                            return; event.preventDefault(); window.open(href, '_blank', 'noopener,noreferrer'); FX.client.rpc('frnxup_ads_record_click', { p_campaign_id: link.dataset.adClick, p_creative_id: link.dataset.adCreative, p_destination: destinationKey_1 }).catch(function () { }); }); });
                        if (location.hash && location.hash.indexOf('#fx-ad-') === 0) {
                            target_1 = document.getElementById(location.hash.slice(1));
                            if (target_1)
                                setTimeout(function () { return target_1.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 250);
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        error_4 = _c.sent();
                        console.warn('Sponsored placement could not be rendered; organic feed remains available.', (error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || error_4);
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
            var value, _6;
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
                        _6 = _a.sent();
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
                        unique = __spreadArray([], __read(new Set((paths || []).filter(Boolean).map(function (path) { return String(path).trim(); }))), false);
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
                            var _a;
                            if (!path || !url)
                                return;
                            resolved.set(path, url);
                            (_a = FX.trackMediaUrl) === null || _a === void 0 ? void 0 : _a.call(FX, path, url);
                            feedMediaUrlCache.set(path, { url: url, expiresAt: Date.now() + 50 * 60 * 1000 });
                        };
                        _loop_1 = function (start) {
                            var batch, _b, data, error, error_5;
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
                                        error_5 = _c.sent();
                                        console.warn('Live Feed batch media signing failed; trying individual URLs.', (error_5 === null || error_5 === void 0 ? void 0 : error_5.message) || error_5);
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
            var element, path, fresh, error_6;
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
                        error_6 = _b.sent();
                        console.warn('Live Feed media refresh failed.', (error_6 === null || error_6 === void 0 ? void 0 : error_6.message) || error_6);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        }); }, true);
    }
    function loadMemberRoomFeedCards() {
        return __awaiter(this, void 0, void 0, function () {
            var membershipResult, roomIds, messageResult, messages_1, authorIds, usedRoomIds, _a, profilesResult, roomsResult, mediaResult, counts_1, profiles_1, rooms_1, mediaByMessage_1, error_7;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (isCreatorFeed || !((_b = FX.user) === null || _b === void 0 ? void 0 : _b.id) || !FX.client)
                            return [2 /*return*/, []];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 6, , 7]);
                        return [4 /*yield*/, FX.client.from('room_members').select('room_id').eq('user_id', FX.user.id).eq('status', 'active').limit(100)];
                    case 2:
                        membershipResult = _c.sent();
                        if (membershipResult.error) {
                            console.warn('Room feed membership lookup failed; ordinary feed posts remain available.', membershipResult.error.message || membershipResult.error);
                            return [2 /*return*/, []];
                        }
                        roomIds = __spreadArray([], __read(new Set((membershipResult.data || []).map(function (row) { return row.room_id; }).filter(Boolean))), false);
                        if (!roomIds.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, FX.client.from('room_messages').select('id,room_id,user_id,body,status,created_at').in('room_id', roomIds).eq('status', 'published').order('created_at', { ascending: false }).limit(40)];
                    case 3:
                        messageResult = _c.sent();
                        if (messageResult.error) {
                            console.warn('Room feed posts could not be loaded; ordinary feed posts remain available.', messageResult.error.message || messageResult.error);
                            return [2 /*return*/, []];
                        }
                        messages_1 = messageResult.data || [];
                        if (!messages_1.length)
                            return [2 /*return*/, []];
                        authorIds = __spreadArray([], __read(new Set(messages_1.map(function (row) { return row.user_id; }).filter(Boolean))), false);
                        usedRoomIds = __spreadArray([], __read(new Set(messages_1.map(function (row) { return row.room_id; }).filter(Boolean))), false);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', authorIds),
                                FX.client.from('rooms').select('id,name').in('id', usedRoomIds),
                                FX.client.from('room_message_media').select('id,room_message_id,media_path,media_type,sort_order').in('room_message_id', messages_1.map(function (row) { return row.id; })).order('sort_order', { ascending: true }),
                                Promise.resolve().then(function () { var _a; return ((_a = window.FXPostReactions) === null || _a === void 0 ? void 0 : _a.loadRoomCounts(messages_1.map(function (row) { return row.id; }))) || new Map(); }).catch(function () { return new Map(); })
                            ])];
                    case 4:
                        _a = __read.apply(void 0, [_c.sent(), 4]), profilesResult = _a[0], roomsResult = _a[1], mediaResult = _a[2], counts_1 = _a[3];
                        if (profilesResult.error)
                            console.warn('Room feed author profiles are unavailable.', profilesResult.error.message || profilesResult.error);
                        if (roomsResult.error)
                            console.warn('Room feed names are unavailable.', roomsResult.error.message || roomsResult.error);
                        if (mediaResult.error)
                            console.warn('Room feed attachments are unavailable; showing text posts.', mediaResult.error.message || mediaResult.error);
                        profiles_1 = new Map((profilesResult.data || []).map(function (row) { return [row.id, row]; }));
                        rooms_1 = new Map((roomsResult.data || []).map(function (row) { return [row.id, row]; }));
                        mediaByMessage_1 = new Map();
                        (mediaResult.error ? [] : (mediaResult.data || [])).forEach(function (row) { if (!mediaByMessage_1.has(row.room_message_id))
                            mediaByMessage_1.set(row.room_message_id, []); mediaByMessage_1.get(row.room_message_id).push(row); });
                        return [4 /*yield*/, Promise.all(messages_1.map(function (message) { return __awaiter(_this, void 0, void 0, function () {
                                var profile, room, author, roomName, avatar, _7, rows, items, mediaBlock, error_8, item, actions, roomHref, authorHref, timestamp;
                                var _this = this;
                                var _a;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            profile = profiles_1.get(message.user_id) || {};
                                            room = rooms_1.get(message.room_id) || {};
                                            author = profile.display_name || profile.username || 'Frnxup member';
                                            roomName = room.name || 'Frnxup Room';
                                            avatar = '';
                                            if (!profile.avatar_path) return [3 /*break*/, 4];
                                            _b.label = 1;
                                        case 1:
                                            _b.trys.push([1, 3, , 4]);
                                            return [4 /*yield*/, FX.mediaUrl(profile.avatar_path)];
                                        case 2:
                                            avatar = (_b.sent()) || '';
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _7 = _b.sent();
                                            avatar = '';
                                            return [3 /*break*/, 4];
                                        case 4:
                                            rows = mediaByMessage_1.get(message.id) || [];
                                            return [4 /*yield*/, Promise.all(rows.map(function (row) { return __awaiter(_this, void 0, void 0, function () {
                                                    var url, _8, type;
                                                    return __generator(this, function (_a) {
                                                        switch (_a.label) {
                                                            case 0:
                                                                url = '';
                                                                _a.label = 1;
                                                            case 1:
                                                                _a.trys.push([1, 3, , 4]);
                                                                return [4 /*yield*/, FX.mediaUrl(row.media_path)];
                                                            case 2:
                                                                url = (_a.sent()) || '';
                                                                return [3 /*break*/, 4];
                                                            case 3:
                                                                _8 = _a.sent();
                                                                url = '';
                                                                return [3 /*break*/, 4];
                                                            case 4:
                                                                type = String(row.media_type || 'image').toLowerCase() === 'video' ? 'video' : 'image';
                                                                return [2 /*return*/, { id: row.id, path: row.media_path, media_path: row.media_path, url: url, type: type, name: "room-".concat(message.id, "-").concat(row.sort_order || 1, ".").concat(type === 'video' ? 'mp4' : 'jpg') }];
                                                        }
                                                    });
                                                }); }))];
                                        case 5:
                                            items = _b.sent();
                                            mediaBlock = '';
                                            if (!(items.length > 1 && window.FXPostMediaInteractions)) return [3 /*break*/, 9];
                                            _b.label = 6;
                                        case 6:
                                            _b.trys.push([6, 8, , 9]);
                                            return [4 /*yield*/, window.FXPostMediaInteractions.render(items, { scope: 'room', roomId: message.room_id, messageId: message.id, title: 'Room photos and videos', hideTileActions: true })];
                                        case 7:
                                            mediaBlock = (_b.sent()) || '';
                                            return [3 /*break*/, 9];
                                        case 8:
                                            error_8 = _b.sent();
                                            console.warn('Room feed gallery unavailable.', (error_8 === null || error_8 === void 0 ? void 0 : error_8.message) || error_8);
                                            return [3 /*break*/, 9];
                                        case 9:
                                            if (!mediaBlock && items.length > 1 && window.FXMediaTools) {
                                                try {
                                                    mediaBlock = window.FXMediaTools.collage(items, 'room-feed-' + message.id, 'Room photos and videos') || '';
                                                }
                                                catch (_) { }
                                            }
                                            if (!mediaBlock && items.length === 1 && items[0].url) {
                                                item = items[0];
                                                mediaBlock = "<div class=\"fx-room-feed-media\">".concat(item.type === 'video' ? "<video src=\"".concat(FX.esc(item.url), "\" controls playsinline preload=\"metadata\"></video>") : "<img src=\"".concat(FX.esc(item.url), "\" loading=\"lazy\" alt=\"Photo shared in ").concat(FX.esc(roomName), "\">"), "</div>");
                                            }
                                            actions = ((_a = window.FXPostReactions) === null || _a === void 0 ? void 0 : _a.roomMarkup(message.id, message.room_id, counts_1.get(message.id) || {})) || '';
                                            roomHref = "/Rooms/view.html?id=".concat(encodeURIComponent(message.room_id), "&message=").concat(encodeURIComponent(message.id));
                                            authorHref = "/Dashboard/profile.html?id=".concat(encodeURIComponent(message.user_id));
                                            timestamp = Date.parse(message.created_at) || 0;
                                            return [2 /*return*/, { createdAt: timestamp, html: "<article class=\"card post-card fx-room-feed-post\" data-room-post=\"".concat(FX.esc(message.id), "\" data-room-owner=\"").concat(FX.esc(message.user_id), "\" data-fx-created-at=\"").concat(timestamp, "\"><div class=\"post-header\"><a class=\"avatar\" href=\"").concat(roomHref, "\">").concat(avatar ? "<img src=\"".concat(FX.esc(avatar), "\" alt=\"\">") : FX.esc(author.slice(0, 2).toUpperCase()), "</a><div class=\"post-head-copy\"><div class=\"fx-post-author-line\"><b><a href=\"").concat(authorHref, "\">").concat(FX.esc(author), "</a></b></div><small>Posted in <a href=\"").concat(roomHref, "\" class=\"fx-room-feed-name\">").concat(FX.esc(roomName), "</a> \u00B7 ").concat(FX.relative(message.created_at), " \u00B7 Room members</small></div><a class=\"fx-room-feed-open\" href=\"").concat(roomHref, "\" aria-label=\"Open ").concat(FX.esc(roomName), "\">Open Room</a></div><div class=\"post-text\">").concat(FX.esc(message.body || ''), "</div>").concat(mediaBlock).concat(actions, "</article>") }];
                                    }
                                });
                            }); }))];
                    case 5: return [2 /*return*/, _c.sent()];
                    case 6:
                        error_7 = _c.sent();
                        console.warn('Room feed cards failed safely.', (error_7 === null || error_7 === void 0 ? void 0 : error_7.message) || error_7);
                        return [2 /*return*/, []];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    function loadFeed() {
        return __awaiter(this, void 0, void 0, function () {
            var host, roomFeedCards, q, _a, fs, friendshipError, ids_1, _b, postRows, error, data, ids, authorIds, _c, profilesResult, reactionsResult, postMetaResult, profileById, reactionsByPost, postMetaById, _d, authorPagesData, authorPagesError, authorPages, pageById, pageByOwner, memberFollowIds, pageFollowIds, followingMembers, followingPages, result, result, ids2, repostIds, repostAuthors, originals, _e, mediaRowsResult, pollResult, voteResult, commentsResult, actionCounts, mediaByPost, _loop_2, data_1, data_1_1, post, allMedia, pathsToSign, signedUrlMap, authorAvatars, pageAvatars, pageAvatarMap, urlMap, polls, votes, commentCounts, resultRows, _f, r, pollResultsError, pollMap, renderedPostCards, mergedFeedCards, target_2;
            var e_2, _g;
            var _this = this;
            var _h, _j;
            return __generator(this, function (_k) {
                switch (_k.label) {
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
                        return [4 /*yield*/, loadMemberRoomFeedCards()];
                    case 1:
                        roomFeedCards = _k.sent();
                        q = FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,comments_enabled,created_at').eq('status', 'published').order('created_at', { ascending: false }).limit(40);
                        if (isCreatorFeed) { /* Shared Creator Feed: every public Page post. */
                            q = q.not('page_id', 'is', null);
                        }
                        else { /* General Live Feed: personal posts only. */
                            q = q.is('page_id', null);
                        }
                        if (activeContentFilter !== 'all')
                            q = q.eq('content_type', activeContentFilter);
                        if (!(!isCreatorFeed && activeFilter === 'friends')) return [3 /*break*/, 11];
                        return [4 /*yield*/, FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 2:
                        _a = _k.sent(), fs = _a.data, friendshipError = _a.error;
                        if (!friendshipError) return [3 /*break*/, 6];
                        if (!roomFeedCards.length) return [3 /*break*/, 4];
                        host.innerHTML = roomFeedCards.sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (item) { return item.html; }).join('');
                        installFeedMediaRetry(host);
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 3:
                        _k.sent();
                        FXStates.loaded(host);
                        return [3 /*break*/, 5];
                    case 4:
                        FXStates.fail(host, friendshipError, { retry: loadFeed });
                        _k.label = 5;
                    case 5: return [2 /*return*/];
                    case 6:
                        ids_1 = (fs || []).map(function (x) { return x.user_a === FX.user.id ? x.user_b : x.user_a; });
                        if (!!ids_1.length) return [3 /*break*/, 10];
                        if (!roomFeedCards.length) return [3 /*break*/, 8];
                        host.innerHTML = roomFeedCards.sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (item) { return item.html; }).join('');
                        installFeedMediaRetry(host);
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 7:
                        _k.sent();
                        FXStates.loaded(host);
                        return [3 /*break*/, 9];
                    case 8:
                        FXStates.empty(host, { title: 'Your friends-only feed is empty', message: 'Add friends to see their updates here.' });
                        _k.label = 9;
                    case 9: return [2 /*return*/];
                    case 10:
                        q = q.in('user_id', ids_1);
                        _k.label = 11;
                    case 11: return [4 /*yield*/, q];
                    case 12:
                        _b = _k.sent(), postRows = _b.data, error = _b.error;
                        if (!error) return [3 /*break*/, 16];
                        if (!roomFeedCards.length) return [3 /*break*/, 14];
                        host.innerHTML = roomFeedCards.sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (item) { return item.html; }).join('');
                        installFeedMediaRetry(host);
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 13:
                        _k.sent();
                        FXStates.loaded(host);
                        return [3 /*break*/, 15];
                    case 14:
                        FXStates.fail(host, error, { retry: loadFeed });
                        _k.label = 15;
                    case 15: return [2 /*return*/];
                    case 16:
                        data = postRows || [];
                        if (!(!data.length && !roomFeedCards.length)) return [3 /*break*/, 18];
                        host.innerHTML = '';
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 17:
                        _k.sent();
                        if (host.querySelector('[data-ad-card]'))
                            FXStates.loaded(host);
                        else
                            FXStates.empty(host, { title: 'Your feed is waiting for its first post', message: 'There are no posts to show right now. Share something or connect with more people.' });
                        return [2 /*return*/];
                    case 18:
                        if (!!data.length) return [3 /*break*/, 20];
                        host.innerHTML = roomFeedCards.sort(function (a, b) { return b.createdAt - a.createdAt; }).map(function (item) { return item.html; }).join('');
                        installFeedMediaRetry(host);
                        (_h = window.FXMusicPlayback) === null || _h === void 0 ? void 0 : _h.scan(host);
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 19:
                        _k.sent();
                        FXStates.loaded(host);
                        observeFeedVideos(host);
                        return [2 /*return*/];
                    case 20:
                        ids = data.map(function (p) { return p.id; });
                        authorIds = __spreadArray([], __read(new Set(data.map(function (p) { return p.user_id; }).filter(Boolean))), false);
                        return [4 /*yield*/, Promise.all([
                                authorIds.length ? FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', authorIds) : Promise.resolve({ data: [], error: null }),
                                FX.client.from('post_reactions').select('post_id,user_id,reaction').in('post_id', ids),
                                FX.client.from('posts').select('id,content_type,repost_of').in('id', ids)
                            ])];
                    case 21:
                        _c = __read.apply(void 0, [_k.sent(), 3]), profilesResult = _c[0], reactionsResult = _c[1], postMetaResult = _c[2];
                        if (profilesResult === null || profilesResult === void 0 ? void 0 : profilesResult.error)
                            console.warn('Feed author lookup unavailable; posts will use fallback identities.', profilesResult.error.message || profilesResult.error);
                        if (reactionsResult === null || reactionsResult === void 0 ? void 0 : reactionsResult.error)
                            console.warn('Feed reaction lookup unavailable; published posts will still display.', reactionsResult.error.message || reactionsResult.error);
                        if (postMetaResult === null || postMetaResult === void 0 ? void 0 : postMetaResult.error)
                            console.warn('Optional post metadata unavailable; default post presentation will be used.', postMetaResult.error.message || postMetaResult.error);
                        profileById = new Map(((profilesResult === null || profilesResult === void 0 ? void 0 : profilesResult.data) || []).map(function (row) { return [row.id, row]; }));
                        reactionsByPost = new Map();
                        ((reactionsResult === null || reactionsResult === void 0 ? void 0 : reactionsResult.data) || []).forEach(function (row) { if (!reactionsByPost.has(row.post_id))
                            reactionsByPost.set(row.post_id, []); reactionsByPost.get(row.post_id).push(row); });
                        postMetaById = new Map(((postMetaResult === null || postMetaResult === void 0 ? void 0 : postMetaResult.data) || []).map(function (row) { return [row.id, row]; }));
                        data.forEach(function (post) { var profile = profileById.get(post.user_id) || null; var meta = postMetaById.get(post.id) || {}; post.profiles = profile; post.post_reactions = reactionsByPost.get(post.id) || []; post.content_type = meta.content_type || 'text'; post.repost_of = meta.repost_of || null; });
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,avatar_path,status,is_primary,visibility_mode').in('owner_user_id', authorIds).eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false })];
                    case 22:
                        _d = _k.sent(), authorPagesData = _d.data, authorPagesError = _d.error;
                        authorPages = authorPagesError ? [] : (authorPagesData || []);
                        pageById = new Map((authorPages || []).map(function (x) { return [x.id, x]; }));
                        pageByOwner = new Map();
                        __spreadArray([], __read((authorPages || [])), false).sort(function (a, b) { return Number(!!b.is_primary) - Number(!!a.is_primary); }).forEach(function (x) { if (!pageByOwner.has(x.owner_user_id))
                            pageByOwner.set(x.owner_user_id, x); });
                        memberFollowIds = authorIds.filter(function (id) { return id !== FX.user.id; }), pageFollowIds = __spreadArray([], __read(new Set(data.map(function (post) { return post.page_id; }).filter(Boolean))), false);
                        followingMembers = new Set(), followingPages = new Set();
                        if (!memberFollowIds.length) return [3 /*break*/, 24];
                        return [4 /*yield*/, FX.client.from('user_follows').select('following_id').eq('follower_id', FX.user.id).in('following_id', memberFollowIds)];
                    case 23:
                        result = _k.sent();
                        if (!result.error)
                            followingMembers = new Set((result.data || []).map(function (row) { return row.following_id; }));
                        _k.label = 24;
                    case 24:
                        if (!pageFollowIds.length) return [3 /*break*/, 26];
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').select('page_id').eq('user_id', FX.user.id).in('page_id', pageFollowIds)];
                    case 25:
                        result = _k.sent();
                        if (!result.error)
                            followingPages = new Set((result.data || []).map(function (row) { return row.page_id; }));
                        _k.label = 26;
                    case 26:
                        ids2 = ids;
                        repostIds = __spreadArray([], __read(new Set(data.map(function (p) { return p.repost_of; }).filter(Boolean))), false);
                        repostAuthors = new Map();
                        if (!repostIds.length) return [3 /*break*/, 28];
                        return [4 /*yield*/, FX.client.from('posts').select('id,profiles!posts_user_id_fkey(username,display_name)').in('id', repostIds)];
                    case 27:
                        originals = (_k.sent()).data;
                        repostAuthors = new Map((originals || []).map(function (x) { return [x.id, x.profiles]; }));
                        _k.label = 28;
                    case 28: return [4 /*yield*/, Promise.all([
                            FX.client.from('post_media').select('id,post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true }),
                            FX.client.from('post_polls').select('post_id,question,options,expires_at').in('post_id', ids),
                            FX.client.from('poll_votes').select('post_id,option_index').eq('user_id', FX.user.id).in('post_id', ids),
                            FX.client.from('post_comments').select('post_id').in('post_id', ids).eq('status', 'published'),
                            Promise.resolve().then(function () { var _a; return ((_a = window.FXPostReactions) === null || _a === void 0 ? void 0 : _a.loadCounts(ids)) || new Map(); }).catch(function () { return new Map(); })
                        ])];
                    case 29:
                        _e = __read.apply(void 0, [_k.sent(), 5]), mediaRowsResult = _e[0], pollResult = _e[1], voteResult = _e[2], commentsResult = _e[3], actionCounts = _e[4];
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
                                items.push({ id: null, post_id: post.id, media_path: post.media_path, media_type: post.media_type || 'image', sort_order: items.length ? Math.min.apply(Math, __spreadArray([], __read(items.map(function (item) { return Number(item.sort_order) || 1; })), false)) - 0.5 : 1 });
                                mediaByPost.set(post.id, items);
                            }
                        };
                        try {
                            /* Some older posts only have posts.media_path; others have both the legacy
                               field and post_media rows. Merge by path so the primary attachment is never
                               lost and no duplicate is introduced. */
                            for (data_1 = __values(data), data_1_1 = data_1.next(); !data_1_1.done; data_1_1 = data_1.next()) {
                                post = data_1_1.value;
                                _loop_2(post);
                            }
                        }
                        catch (e_2_1) { e_2 = { error: e_2_1 }; }
                        finally {
                            try {
                                if (data_1_1 && !data_1_1.done && (_g = data_1.return)) _g.call(data_1);
                            }
                            finally { if (e_2) throw e_2.error; }
                        }
                        mediaByPost.forEach(function (items) { return items.sort(function (a, b) { return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0); }); });
                        allMedia = __spreadArray([], __read(mediaByPost.values()), false).flat();
                        pathsToSign = __spreadArray(__spreadArray(__spreadArray([], __read(allMedia.map(function (item) { return item.media_path; })), false), __read(data.map(function (post) { var _a; return ((_a = post.profiles) === null || _a === void 0 ? void 0 : _a.avatar_path) || ''; })), false), __read(authorPages.map(function (page) { return page.avatar_path || ''; })), false);
                        return [4 /*yield*/, resolveFeedMediaUrls(pathsToSign)];
                    case 30:
                        signedUrlMap = _k.sent();
                        authorAvatars = data.map(function (post) { var _a; return ((_a = post.profiles) === null || _a === void 0 ? void 0 : _a.avatar_path) ? signedUrlMap.get(String(post.profiles.avatar_path).trim()) || '' : ''; });
                        pageAvatars = authorPages.map(function (page) { return page.avatar_path ? signedUrlMap.get(String(page.avatar_path).trim()) || '' : ''; });
                        pageAvatarMap = new Map((authorPages || []).map(function (page, index) { return [page.id, pageAvatars[index]]; }));
                        urlMap = new Map(allMedia.map(function (item) { return [item.media_path, signedUrlMap.get(String(item.media_path || '').trim()) || '']; }));
                        polls = (pollResult && !pollResult.error && pollResult.data) || [], votes = Object.fromEntries(((voteResult && !voteResult.error && voteResult.data) || []).map(function (v) { return [v.post_id, Number(v.option_index)]; }));
                        commentCounts = new Map();
                        ((commentsResult && !commentsResult.error && commentsResult.data) || []).forEach(function (row) { return commentCounts.set(row.post_id, (commentCounts.get(row.post_id) || 0) + 1); });
                        resultRows = [];
                        if (!polls.length) return [3 /*break*/, 32];
                        return [4 /*yield*/, FX.client.rpc('frnxup_poll_results', { p_post_ids: polls.map(function (x) { return x.post_id; }) })];
                    case 31:
                        _f = _k.sent(), r = _f.data, pollResultsError = _f.error;
                        resultRows = pollResultsError ? [] : (r || []);
                        _k.label = 32;
                    case 32:
                        pollMap = Object.fromEntries(polls.map(function (x) { return [x.post_id, x]; }));
                        return [4 /*yield*/, Promise.all(data.map(function (p, postIndex) { return __awaiter(_this, void 0, void 0, function () {
                                var mine, pResults, media, galleryKey, page, supportPage, authorName, authorHandle, authorLink, avatarUrl, supportBadge, storedContentType, hasVideo, contentType, gallery, mediaRenderError_1, isPage, followId, following, canFollow, watchAttrs, followButton, isReel, shouldCollapseCaption, postCaption, myReaction, actions, visibleActions, monetizationContentAttrs;
                                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
                                return __generator(this, function (_p) {
                                    switch (_p.label) {
                                        case 0:
                                            mine = (_a = p.post_reactions) === null || _a === void 0 ? void 0 : _a.some(function (r) { return r.user_id === FX.user.id; }), pResults = resultRows.filter(function (r) { return r.post_id === p.id; });
                                            media = (mediaByPost.get(p.id) || []).map(function (item) {
                                                var type = feedMediaKind(item), path = String(item.media_path || ''), extension = (path.match(/\.([a-z0-9]{2,6})(?:[?#]|$)/i) || [])[1] || (type === 'video' ? 'mp4' : 'jpg');
                                                return { id: item.id || null, path: item.media_path, media_path: item.media_path, url: urlMap.get(item.media_path) || '', type: type, name: "frnxup-".concat(p.id, "-").concat(item.sort_order || 1, ".").concat(extension.toLowerCase()) };
                                            }).filter(function (item) { return item.path; });
                                            galleryKey = "post-".concat(p.id);
                                            page = p.page_id ? pageById.get(p.page_id) : null;
                                            supportPage = pageByOwner.get(p.user_id) || page;
                                            authorName = isCreatorFeed && page ? page.name : (((_b = p.profiles) === null || _b === void 0 ? void 0 : _b.display_name) || ((_c = p.profiles) === null || _c === void 0 ? void 0 : _c.username) || 'Frnxup member');
                                            authorHandle = isCreatorFeed && page ? page.slug : (((_d = p.profiles) === null || _d === void 0 ? void 0 : _d.username) || 'member');
                                            authorLink = isCreatorFeed && page ? "/Pages/view.html?slug=".concat(encodeURIComponent(page.slug)) : "/Dashboard/profile.html?id=".concat(encodeURIComponent(p.user_id));
                                            avatarUrl = isCreatorFeed && page ? (pageAvatarMap.get(page.id) || authorAvatars[postIndex]) : authorAvatars[postIndex];
                                            supportBadge = supportPage ? "<a class=\"fx-post-support-badge\" href=\"/Pages/view.html?slug=".concat(encodeURIComponent(supportPage.slug), "\" aria-label=\"Open ").concat(FX.esc(authorName), "\u2019s Frnxup Page\" title=\"Open Frnxup Page\">SUPPORT</a>") : '';
                                            storedContentType = String(p.content_type || '').toLowerCase();
                                            hasVideo = media.some(function (item) { return item.type === 'video'; });
                                            contentType = media.length ? (storedContentType === 'reel' && hasVideo ? 'reel' : hasVideo ? 'video' : 'image') : (storedContentType || 'text');
                                            gallery = '';
                                            if (!(media.length > 1 && window.FXPostMediaInteractions)) return [3 /*break*/, 4];
                                            _p.label = 1;
                                        case 1:
                                            _p.trys.push([1, 3, , 4]);
                                            return [4 /*yield*/, window.FXPostMediaInteractions.render(media, { scope: 'post', parentId: p.id, title: 'Photos and videos in post', hideTileActions: true })];
                                        case 2:
                                            gallery = (_p.sent()) || '';
                                            return [3 /*break*/, 4];
                                        case 3:
                                            mediaRenderError_1 = _p.sent();
                                            console.warn('Enhanced Live Feed media gallery failed; using the standard media renderer.', (mediaRenderError_1 === null || mediaRenderError_1 === void 0 ? void 0 : mediaRenderError_1.message) || mediaRenderError_1);
                                            gallery = '';
                                            return [3 /*break*/, 4];
                                        case 4:
                                            if (!gallery && contentType === 'reel' && ((_e = media[0]) === null || _e === void 0 ? void 0 : _e.type) === 'video' && media.length === 1) {
                                                isPage = !!page, followId = isPage ? page.id : p.user_id, following = isPage ? followingPages.has(followId) : followingMembers.has(followId), canFollow = isPage ? page.owner_user_id !== FX.user.id : p.user_id !== FX.user.id, watchAttrs = isPage ? "data-monetization-watch-page=\"".concat(FX.esc(page.id), "\" data-monetization-watch-post=\"").concat(FX.esc(p.id), "\"") : '';
                                                followButton = canFollow && !isPage ? "<button type=\"button\" class=\"fx-feed-reel-follow ".concat(following ? 'following' : '', "\" data-feed-follow-id=\"").concat(FX.esc(followId), "\" data-feed-follow-kind=\"member\" data-feed-following=\"").concat(following ? '1' : '0', "\">").concat(following ? 'Supporting ✓' : 'Support', "</button>") : '';
                                                gallery = "<section class=\"fx-feed-reel-media\"><video ".concat(watchAttrs, " data-feed-video=\"").concat(p.id, "\" class=\"fx-feed-auto-video fx-feed-reel-video\" src=\"").concat(FX.esc(media[0].url), "\" muted loop playsinline preload=\"metadata\" aria-label=\"Reel video\"></video><div class=\"fx-feed-reel-shade\"></div><button class=\"fx-feed-video-sound\" type=\"button\" data-feed-sound=\"").concat(p.id, "\" aria-label=\"Turn sound on\">\uD83D\uDD07</button><div class=\"fx-feed-reel-info\"><div class=\"fx-feed-reel-creator\"><b>").concat(FX.esc(authorName), "</b>").concat(supportBadge).concat(followButton, "</div><span>").concat(FX.esc(((_f = p.profiles) === null || _f === void 0 ? void 0 : _f.username) ? "@".concat(p.profiles.username) : 'Frnxup creator'), "</span>").concat(p.body ? captionMarkup(p.body, 'reel') : '', "<a href=\"/Reels/index.html?post=").concat(encodeURIComponent(p.id), "\">Open full-screen Reels \u2197</a></div></section>");
                                            }
                                            else if (!gallery && media.length === 1 && ((_g = media[0]) === null || _g === void 0 ? void 0 : _g.type) === 'video') {
                                                gallery = "<div class=\"fx-feed-video-card\"><video ".concat(watchAttrs, " data-feed-video=\"").concat(p.id, "\" class=\"fx-feed-auto-video\" src=\"").concat(FX.esc(media[0].url), "\" muted playsinline controls preload=\"metadata\" aria-label=\"Video post\"></video><button type=\"button\" class=\"fx-feed-video-sound\" data-feed-sound=\"").concat(p.id, "\" aria-label=\"Turn sound on\">\uD83D\uDD07 Sound</button></div>");
                                            }
                                            else if (!gallery && media.length) {
                                                try {
                                                    gallery = ((_h = window.FXMediaTools) === null || _h === void 0 ? void 0 : _h.collage(media, galleryKey, media.length > 1 ? 'Photos and videos in post' : 'Post media')) || '';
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
                                            postCaption = p.body ? (isReel ? captionMarkup(p.body, 'reel') : shouldCollapseCaption ? captionMarkup(p.body) : "<div class=\"post-text\">".concat(FX.esc(p.body), "</div>")) : '';
                                            myReaction = ((_k = (_j = p.post_reactions) === null || _j === void 0 ? void 0 : _j.find(function (reaction) { return reaction.user_id === FX.user.id; })) === null || _k === void 0 ? void 0 : _k.reaction) || '';
                                            actions = ((_l = window.FXPostReactions) === null || _l === void 0 ? void 0 : _l.markup(p.id, p.post_reactions || [], commentCounts.get(p.id) || 0, actionCounts.get(p.id) || {}, p.comments_enabled !== false)) || "<div class=\"post-actions\"><button data-comment=\"".concat(p.id, "\">Comments</button></div>");
                                            visibleActions = actions;
                                            monetizationContentAttrs = page && page.owner_user_id === p.user_id && p.visibility === 'public' ? "data-monetization-content-page=\"".concat(FX.esc(page.id), "\" data-monetization-content-post=\"").concat(FX.esc(p.id), "\"") : '';
                                            return [2 /*return*/, { createdAt: Date.parse(p.created_at) || 0, html: "<article id=\"fx-post-".concat(p.id, "\" class=\"card post-card fx-post-card-").concat(FX.esc(contentType), "\" ").concat(monetizationContentAttrs, " data-post=\"").concat(p.id, "\" data-owner=\"").concat(p.user_id, "\" data-content-type=\"").concat(FX.esc(contentType), "\" data-comments-enabled=\"").concat(p.comments_enabled === false ? '0' : '1', "\" data-my-reaction=\"").concat(FX.esc(myReaction), "\"><div class=\"post-header\"><a class=\"avatar\" href=\"").concat(authorLink, "\">").concat(avatarUrl ? "<img src=\"".concat(FX.esc(avatarUrl), "\" alt=\"\">") : FX.esc(authorName.slice(0, 2).toUpperCase()), "</a><div class=\"post-head-copy\"><div class=\"fx-post-author-line\"><b><a href=\"").concat(authorLink, "\">").concat(FX.esc(authorName), "</a></b>").concat(supportBadge, "</div><small>@").concat(FX.esc(authorHandle), " \u00B7 ").concat(FX.relative(p.created_at), " \u00B7 ").concat(FX.esc(p.visibility), "</small></div><button class=\"post-more\" data-post-menu=\"").concat(p.id, "\" aria-label=\"Post options\" title=\"Post options\">\u2022\u2022\u2022</button></div>").concat(p.repost_of ? "<div class=\"repost-label\">\u21BB Reposted from ".concat(FX.esc(((_m = repostAuthors.get(p.repost_of)) === null || _m === void 0 ? void 0 : _m.display_name) || ((_o = repostAuthors.get(p.repost_of)) === null || _o === void 0 ? void 0 : _o.username) || 'another member'), "</div>") : '').concat(postCaption).concat(gallery).concat(pollMarkup(p.id, pollMap[p.id], votes[p.id], pResults)).concat(visibleActions, "</article>") }];
                                    }
                                });
                            }); }))];
                    case 33:
                        renderedPostCards = _k.sent();
                        mergedFeedCards = renderedPostCards.concat(roomFeedCards).sort(function (a, b) { return b.createdAt - a.createdAt; });
                        host.innerHTML = mergedFeedCards.map(function (item) { return item.html; }).join('');
                        installFeedMediaRetry(host);
                        (_j = window.FXMusicPlayback) === null || _j === void 0 ? void 0 : _j.scan(host);
                        return [4 /*yield*/, appendSponsoredAds(host)];
                    case 34:
                        _k.sent();
                        FXStates.loaded(host);
                        setupPostCaptions(host);
                        observeFeedVideos(host);
                        if (/^#fx-post-[a-f0-9-]+$/i.test(location.hash)) {
                            target_2 = document.getElementById(location.hash.slice(1));
                            if (target_2)
                                setTimeout(function () { target_2.scrollIntoView({ behavior: 'smooth', block: 'start' }); target_2.classList.add('fx-search-post-highlight'); }, 160);
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function createPost() {
        return __awaiter(this, void 0, void 0, function () {
            var body, files, visibility, msg, pollActive, question, options, musicTrackId, submit, uploaded, postId, files_1, files_1_1, file, path, e_3_1, first, activePageId, _a, post, error, uploaded_1, uploaded_1_1, item, mediaError, e_4_1, musicError, expiry, pollError, uploadPreview, postEditor, e_5;
            var e_3, _b, e_4, _c;
            var _d, _e, _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        body = $('#post-content').value.trim(), files = __spreadArray([], __read(($('#post-media').files || [])), false), visibility = isCreatorFeed ? 'public' : $('#post-visibility').value, msg = $('#post-message'), pollActive = !$('#poll-builder').hidden, question = $('#poll-question').value.trim(), options = __spreadArray([], __read(document.querySelectorAll('.poll-option')), false).map(function (x) { return x.value.trim(); }).filter(Boolean), musicTrackId = ((_d = window.FXMusicLibrary) === null || _d === void 0 ? void 0 : _d.selectedId($('#post-modal'))) || '';
                        if (!body && !files.length && !pollActive && !musicTrackId) {
                            FX.setMessage(msg, 'Write something, attach media, add music or create a poll.', 'error');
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
                        _j.label = 1;
                    case 1:
                        _j.trys.push([1, 24, 29, 30]);
                        _j.label = 2;
                    case 2:
                        _j.trys.push([2, 7, 8, 9]);
                        files_1 = __values(files), files_1_1 = files_1.next();
                        _j.label = 3;
                    case 3:
                        if (!!files_1_1.done) return [3 /*break*/, 6];
                        file = files_1_1.value;
                        return [4 /*yield*/, FX.upload(file, 'posts')];
                    case 4:
                        path = _j.sent();
                        uploaded.push({ media_path: path, media_type: file.type.startsWith('video/') ? 'video' : 'image', sort_order: uploaded.length + 1 });
                        _j.label = 5;
                    case 5:
                        files_1_1 = files_1.next();
                        return [3 /*break*/, 3];
                    case 6: return [3 /*break*/, 9];
                    case 7:
                        e_3_1 = _j.sent();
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
                        activePageId = isCreatorFeed ? (window.FXCreatorFeedPageId || ((_e = window.FXCreatorPage) === null || _e === void 0 ? void 0 : _e.id)) : null;
                        if (isCreatorFeed && !activePageId)
                            throw new Error('Your Creator feed Page is not ready. Refresh the page, choose your Frnxup Page, and try again.');
                        return [4 /*yield*/, FX.client.from('posts').insert({ user_id: FX.user.id, page_id: activePageId, body: body || question || (musicTrackId ? 'Shared a soundtrack' : ''), media_path: (first === null || first === void 0 ? void 0 : first.media_path) || null, media_type: (first === null || first === void 0 ? void 0 : first.media_type) || null, content_type: !uploaded.length ? 'text' : (first === null || first === void 0 ? void 0 : first.media_type) === 'video' ? 'video' : 'image', visibility: visibility, location_label: $('#post-location-label').value.trim() || null }).select('id').single()];
                    case 10:
                        _a = _j.sent(), post = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        postId = post.id;
                        _j.label = 11;
                    case 11:
                        _j.trys.push([11, 16, 17, 18]);
                        uploaded_1 = __values(uploaded), uploaded_1_1 = uploaded_1.next();
                        _j.label = 12;
                    case 12:
                        if (!!uploaded_1_1.done) return [3 /*break*/, 15];
                        item = uploaded_1_1.value;
                        return [4 /*yield*/, FX.client.from('post_media').insert(__assign({ post_id: post.id }, item))];
                    case 13:
                        mediaError = (_j.sent()).error;
                        if (mediaError)
                            throw new Error("".concat(mediaError.message, ". Ensure the post-photo migration has been run in Supabase."));
                        _j.label = 14;
                    case 14:
                        uploaded_1_1 = uploaded_1.next();
                        return [3 /*break*/, 12];
                    case 15: return [3 /*break*/, 18];
                    case 16:
                        e_4_1 = _j.sent();
                        e_4 = { error: e_4_1 };
                        return [3 /*break*/, 18];
                    case 17:
                        try {
                            if (uploaded_1_1 && !uploaded_1_1.done && (_c = uploaded_1.return)) _c.call(uploaded_1);
                        }
                        finally { if (e_4) throw e_4.error; }
                        return [7 /*endfinally*/];
                    case 18:
                        if (!musicTrackId) return [3 /*break*/, 20];
                        return [4 /*yield*/, FX.client.from('post_music').insert({ post_id: post.id, track_id: musicTrackId, added_by: FX.user.id })];
                    case 19:
                        musicError = (_j.sent()).error;
                        if (musicError)
                            throw new Error("".concat(musicError.message, ". Ensure the Frnxup Music Library migration has been run and this track is licensed for use."));
                        _j.label = 20;
                    case 20:
                        if (!pollActive) return [3 /*break*/, 22];
                        expiry = new Date(Date.now() + Number($('#poll-duration').value) * 86400000).toISOString();
                        return [4 /*yield*/, FX.client.from('post_polls').insert({ post_id: post.id, question: question, options: options, expires_at: expiry })];
                    case 21:
                        pollError = (_j.sent()).error;
                        if (pollError)
                            throw pollError;
                        _j.label = 22;
                    case 22:
                        $('#post-modal').classList.remove('open');
                        document.body.classList.remove('fx-create-post-open');
                        $('#post-content').value = '';
                        $('#post-media').value = '';
                        (_f = window.FXMusicLibrary) === null || _f === void 0 ? void 0 : _f.clear($('#post-modal'));
                        $('#post-location-label').value = '';
                        $('#poll-question').value = '';
                        document.querySelectorAll('.poll-option').forEach(function (x) { return x.value = ''; });
                        $('#poll-builder').hidden = true;
                        uploadPreview = document.querySelector('.fx-upload-preview[data-for="post-media"]');
                        if (uploadPreview)
                            uploadPreview.innerHTML = '';
                        postEditor = $('#post-modal');
                        postEditor.querySelectorAll('[data-fx-composer-panel]').forEach(function (panel) { return panel.hidden = true; });
                        (_g = postEditor.querySelector('[data-fx-composer-details]')) === null || _g === void 0 ? void 0 : _g.setAttribute('hidden', '');
                        postEditor.querySelectorAll('[data-fx-meta-tagged-people],[data-fx-meta-feeling],[data-fx-meta-event-title],[data-fx-meta-event-date],[data-fx-meta-event-location],[data-fx-meta-background]').forEach(function (input) { return input.value = ''; });
                        postEditor.querySelectorAll('[data-fx-tag-list]').forEach(function (host) { return host.innerHTML = ''; });
                        postEditor.querySelectorAll('[data-fx-tag-input],[data-fx-event-title],[data-fx-event-date],[data-fx-event-location]').forEach(function (input) { return input.value = ''; });
                        postEditor.querySelectorAll('[data-fx-feeling]').forEach(function (button) { return button.classList.remove('is-selected'); });
                        $('#post-content').style.backgroundColor = '#FBF8FE';
                        postEditor.querySelectorAll('[data-post-bg]').forEach(function (button, index) { return button.classList.toggle('is-active', index === 0); });
                        $('#post-content-count').textContent = '0';
                        FX.toast(uploaded.length > 1 ? 'Your photo and video post has been published.' : pollActive ? 'Your poll has been published.' : 'Your post has been published.');
                        ((_h = msg.nextElementSibling) === null || _h === void 0 ? void 0 : _h.matches('[data-fx-upload-state-slot]')) && msg.nextElementSibling.remove();
                        msg.textContent = '';
                        return [4 /*yield*/, loadFeed()];
                    case 23:
                        _j.sent();
                        return [3 /*break*/, 30];
                    case 24:
                        e_5 = _j.sent();
                        if (!postId) return [3 /*break*/, 26];
                        return [4 /*yield*/, FX.client.from('posts').delete().eq('id', postId)];
                    case 25:
                        _j.sent();
                        _j.label = 26;
                    case 26:
                        if (!uploaded.length) return [3 /*break*/, 28];
                        return [4 /*yield*/, FX.client.storage.from('frnxup-media').remove(uploaded.map(function (x) { return x.media_path; }))];
                    case 27:
                        _j.sent();
                        _j.label = 28;
                    case 28:
                        FXStates.failUpload(msg, e_5, { retry: createPost });
                        return [3 /*break*/, 30];
                    case 29:
                        submit.disabled = false;
                        if ($('#publish-post-top'))
                            $('#publish-post-top').disabled = false;
                        return [7 /*endfinally*/];
                    case 30: return [2 /*return*/];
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
    document.addEventListener('visibilitychange', function () { if (document.hidden)
        document.querySelectorAll('[data-feed-video]').forEach(function (video) { return video.pause(); }); });
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var initError_1, creatorPage, composerName, composerInitial, composerAvatarUrl, _9, next_1, openCreatePost;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _d.trys.push([0, 5, , 6]);
                    if (!(isCreatorFeed && window.FXCreatorFeedPromise)) return [3 /*break*/, 2];
                    return [4 /*yield*/, window.FXCreatorFeedPromise];
                case 1:
                    _d.sent();
                    return [3 /*break*/, 4];
                case 2: return [4 /*yield*/, FX.loadUser()];
                case 3:
                    _d.sent();
                    _d.label = 4;
                case 4: return [3 /*break*/, 6];
                case 5:
                    initError_1 = _d.sent();
                    ['#suggestions', '#status-list', '#popular-rooms', '#feed-list'].forEach(function (selector) { var host = $(selector); if (host)
                        FXStates.fail(host, initError_1, { retry: function () { return location.reload(); }, title: 'Frnxup feed could not be initialized' }); });
                    return [2 /*return*/];
                case 6:
                    var selectedPageId = FX.user && typeof FX.activePageId === 'function' ? FX.activePageId() : null;
                    var homePath = String(location.pathname || '').replace(/\/+$/, '') || '/';
                    if (!isCreatorFeed && selectedPageId && (homePath === '/' || homePath === '/index.html')) {
                        location.replace('/Pages/creators-feed.html?page_id=' + encodeURIComponent(selectedPageId));
                        return [2 /*return*/];
                    }
                    if (!FX.client) {
                        ['#suggestions', '#status-list', '#popular-rooms', '#feed-list'].forEach(function (selector) { var host = $(selector); if (host)
                            FXStates.render(host, 'configuration'); });
                        return [2 /*return*/];
                    }
                    if (!FX.user) return [3 /*break*/, 11];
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
                        $('#add-story').disabled = true;
                        $('#add-story').textContent = 'Stories disabled';
                    }
                    creatorPage = isCreatorFeed ? window.FXCreatorPage : null;
                    if (isCreatorFeed && creatorPage && $('#post-visibility')) {
                        $('#post-visibility').value = 'public';
                        $('#post-visibility').disabled = true;
                        $('#post-visibility').title = 'Creator Page posts are published publicly on your Page.';
                    }
                    if (isCreatorFeed && creatorPage && $('#post-visibility')) {
                        $('#post-visibility').value = 'public';
                        $('#post-visibility').disabled = true;
                        $('#post-visibility').title = 'Creator Page posts are published publicly on your Page.';
                    }
                    if (isCreatorFeed && !creatorPage && FX.settings.posting_enabled !== false) {
                        $('#open-post').disabled = true;
                        $('#open-post').textContent = 'Create a Frnxup Page to publish here';
                        $('#open-post').title = 'You can browse Creator Feeds, but need a Page to publish.';
                        if ($('#publish-post'))
                            $('#publish-post').disabled = true;
                        if ($('#publish-post-top'))
                            $('#publish-post-top').disabled = true;
                    }
                    composerName = (creatorPage === null || creatorPage === void 0 ? void 0 : creatorPage.name) || ((_a = FX.profile) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = FX.profile) === null || _b === void 0 ? void 0 : _b.username) || 'Your profile';
                    composerInitial = (composerName.trim().slice(0, 1) || 'F').toUpperCase();
                    $('#composer-avatar').textContent = composerInitial;
                    $('#composer-modal-name').textContent = composerName;
                    $('#composer-modal-avatar').textContent = composerInitial;
                    composerAvatarUrl = isCreatorFeed ? (window.FXCreatorAvatarUrl || '') : '';
                    if (!(!composerAvatarUrl && !isCreatorFeed && ((_c = FX.profile) === null || _c === void 0 ? void 0 : _c.avatar_path))) return [3 /*break*/, 10];
                    _d.label = 7;
                case 7:
                    _d.trys.push([7, 9, , 10]);
                    return [4 /*yield*/, FX.mediaUrl(FX.profile.avatar_path)];
                case 8:
                    composerAvatarUrl = (_d.sent()) || '';
                    return [3 /*break*/, 10];
                case 9:
                    _9 = _d.sent();
                    composerAvatarUrl = '';
                    return [3 /*break*/, 10];
                case 10:
                    if (composerAvatarUrl) {
                        $('#composer-avatar').innerHTML = "<img src=\"".concat(FX.esc(composerAvatarUrl), "\" alt=\"").concat(FX.esc(composerName), " profile photo\">");
                        $('#composer-modal-avatar').innerHTML = "<img src=\"".concat(FX.esc(composerAvatarUrl), "\" alt=\"").concat(FX.esc(composerName), " profile photo\">");
                    }
                    loadSuggestions();
                    loadStatuses();
                    loadFeed();
                    return [3 /*break*/, 12];
                case 11:
                    next_1 = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                    [['#suggestions', 'Sign in to see Your Frnxup Circle'], ['#status-list', 'Sign in to see status updates'], ['#feed-list', 'Sign in to see your feed']].forEach(function (_a) {
                        var _b = __read(_a, 2), selector = _b[0], title = _b[1];
                        var host = $(selector);
                        if (host)
                            FXStates.render(host, 'auth', { title: title, message: 'This Frnxup feature is available after you sign in.', href: next_1 });
                    });
                    _d.label = 12;
                case 12:
                    loadRooms();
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
                    $('#add-story').onclick = openPersonalStoryCreator;
                    $('#publish-post').onclick = createPost;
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
                                _g.trys.push([1, 33, , 34]);
                                if (!b.hasAttribute('data-caption-toggle')) return [3 /*break*/, 2];
                                caption = b.closest('[data-post-caption]');
                                if (!caption)
                                    return [2 /*return*/];
                                expanded = caption.classList.toggle('is-expanded');
                                caption.classList.toggle('is-collapsed', !expanded);
                                b.textContent = expanded ? 'See less' : 'See all';
                                return [3 /*break*/, 32];
                            case 2:
                                if (!(b.dataset.pollVote !== undefined)) return [3 /*break*/, 4];
                                return [4 /*yield*/, FX.client.rpc('frnxup_vote_poll', { p_post_id: b.dataset.pollVote, p_option_index: Number(b.dataset.option) })];
                            case 3:
                                error = (_g.sent()).error;
                                if (error)
                                    throw error;
                                loadFeed();
                                return [3 /*break*/, 32];
                            case 4:
                                if (!b.dataset.react) return [3 /*break*/, 6];
                                return [4 /*yield*/, ((_d = window.FXPostReactions) === null || _d === void 0 ? void 0 : _d.setReaction(b.dataset.react, 'like', b.closest('[data-post]'), true))];
                            case 5:
                                _g.sent();
                                return [3 /*break*/, 32];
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
                            case 11: return [3 /*break*/, 32];
                            case 12:
                                if (!b.dataset.save) return [3 /*break*/, 14];
                                return [4 /*yield*/, FX.client.from('bookmarks').insert({ user_id: FX.user.id, post_id: b.dataset.save })];
                            case 13:
                                error = (_g.sent()).error;
                                if (error && error.code !== '23505')
                                    throw error;
                                FX.toast('Post saved.');
                                return [3 /*break*/, 32];
                            case 14:
                                if (!b.dataset.roomComment) return [3 /*break*/, 15];
                                if (window.FrnxupComments)
                                    window.FrnxupComments.openModal({ type: 'room', contextId: b.dataset.roomComment, title: 'Room comments' });
                                else
                                    FX.toast('Room comments are not available right now.');
                                return [3 /*break*/, 32];
                            case 15:
                                if (!b.dataset.comment) return [3 /*break*/, 16];
                                type = b.dataset.commentType || 'post';
                                if (window.FrnxupComments)
                                    window.FrnxupComments.openModal({ type: type, contextId: b.dataset.comment, title: type === 'reel' ? 'Reel comments' : 'Comments' });
                                else
                                    location.href = '/Posts/view.html?id=' + b.dataset.comment;
                                return [3 /*break*/, 32];
                            case 16:
                                if (!b.dataset.share) return [3 /*break*/, 20];
                                url = location.origin + '/Posts/view.html?id=' + b.dataset.share;
                                if (!((_f = navigator.clipboard) === null || _f === void 0 ? void 0 : _f.writeText)) return [3 /*break*/, 18];
                                return [4 /*yield*/, navigator.clipboard.writeText(url)];
                            case 17:
                                _g.sent();
                                FX.toast('Post link copied.');
                                return [3 /*break*/, 19];
                            case 18:
                                field = document.createElement('textarea');
                                field.value = url;
                                document.body.append(field);
                                field.select();
                                document.execCommand('copy');
                                field.remove();
                                FX.toast('Post link copied.');
                                _g.label = 19;
                            case 19: return [3 /*break*/, 32];
                            case 20:
                                if (!b.dataset.feedFollowId) return [3 /*break*/, 31];
                                following = b.dataset.feedFollowing === '1', kind = b.dataset.feedFollowKind, id = b.dataset.feedFollowId;
                                if (!(kind === 'page')) return [3 /*break*/, 25];
                                if (!following) return [3 /*break*/, 22];
                                return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', id).eq('user_id', FX.user.id)];
                            case 21:
                                _b = _g.sent();
                                return [3 /*break*/, 24];
                            case 22: return [4 /*yield*/, FX.client.from('frnxup_page_followers').insert({ page_id: id, user_id: FX.user.id })];
                            case 23:
                                _b = _g.sent();
                                _g.label = 24;
                            case 24:
                                _a = (_b);
                                return [3 /*break*/, 30];
                            case 25:
                                if (!following) return [3 /*break*/, 27];
                                return [4 /*yield*/, FX.client.from('user_follows').delete().eq('follower_id', FX.user.id).eq('following_id', id)];
                            case 26:
                                _c = _g.sent();
                                return [3 /*break*/, 29];
                            case 27: return [4 /*yield*/, FX.client.from('user_follows').insert({ follower_id: FX.user.id, following_id: id })];
                            case 28:
                                _c = _g.sent();
                                _g.label = 29;
                            case 29:
                                _a = (_c);
                                _g.label = 30;
                            case 30:
                                result = _a;
                                if (result.error && result.error.code !== '23505')
                                    throw result.error;
                                next = !following;
                                b.dataset.feedFollowing = next ? '1' : '0';
                                b.textContent = next ? 'Supporting ✓' : 'Support';
                                b.classList.toggle('following', next);
                                return [3 /*break*/, 32];
                            case 31:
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
                                _g.label = 32;
                            case 32: return [3 /*break*/, 34];
                            case 33:
                                err_1 = _g.sent();
                                if ((err_1 === null || err_1 === void 0 ? void 0 : err_1.name) !== 'AbortError')
                                    FX.toast(err_1.message);
                                return [3 /*break*/, 34];
                            case 34: return [2 /*return*/];
                        }
                    }); }); });
                    return [2 /*return*/];
            }
        });
    }); });
})();
