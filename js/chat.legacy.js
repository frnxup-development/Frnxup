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
(function () {
    var $ = FX.qs;
    var cid = new URLSearchParams(location.search).get('id');
    var selectedFriends = [];
    var selectedNames = new Map();
    var chatKind = 'dm';
    var replyTo = null;
    var realtimeChannel = null;
    var isGroupChat = false;
    var avatar = function (name, url, extra) {
        if (extra === void 0) { extra = ''; }
        return url
            ? "<div class=\"avatar ".concat(extra, "\"><img src=\"").concat(FX.esc(url), "\" alt=\"\"></div>")
            : "<div class=\"avatar ".concat(extra, "\">").concat(FX.esc((name || 'F').trim().slice(0, 2).toUpperCase()), "</div>");
    };
    function friendIds() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.from('friendships')
                            .select('user_a,user_b')
                            .or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id))];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, (data || []).map(function (row) { return row.user_a === FX.user.id ? row.user_b : row.user_a; })];
                }
            });
        });
    }
    function renderSelected() {
        var host = $('#selected-friends');
        if (!host)
            return;
        host.innerHTML = selectedFriends.map(function (id) { return "<span class=\"selected-friend\">".concat(FX.esc(selectedNames.get(id) || 'Friend'), "<button type=\"button\" data-unselect-person=\"").concat(id, "\" aria-label=\"Remove ").concat(FX.esc(selectedNames.get(id) || 'friend'), "\">\u00D7</button></span>"); }).join('');
        if (!selectedFriends.length)
            host.innerHTML = "<small class=\"muted\">".concat(chatKind === 'dm' ? 'Select one friend to start a private conversation.' : 'Select friends to add to your private group.', "</small>");
    }
    function renderFriendRows(rows) {
        var host = $('#chat-friend-results');
        host.innerHTML = rows.map(function (person) {
            var name = person.display_name || person.username || 'Frnxup member';
            var picked = selectedFriends.includes(person.id);
            return "<button type=\"button\" class=\"chat-friend-row ".concat(picked ? 'picked' : '', "\" data-person=\"").concat(person.id, "\">\n        ").concat(avatar(name, person.avatar_url, 'sm'), "\n        <span class=\"grow\"><b>").concat(FX.esc(name), "</b><small>@").concat(FX.esc(person.username || 'member'), "</small></span>\n        <span class=\"friend-select-mark\">").concat(picked ? '✓' : '+', "</span>\n      </button>");
        }).join('');
        if (!rows.length)
            FXStates.empty(host, { title: 'No matching friends found', message: 'Try a different name or invite someone to Frnxup.' });
        else
            FXStates.loaded(host);
    }
    function searchFriends() {
        return __awaiter(this, void 0, void 0, function () {
            var host, q, ids, query, _a, data, error, rows, error_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-friend-results');
                        q = $('#chat-friend-search').value.trim().replace(/[(),]/g, ' ');
                        FXStates.loading(host, { title: 'Finding your friends', message: 'Searching your connections.' });
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, friendIds()];
                    case 2:
                        ids = _b.sent();
                        if (!ids.length) {
                            FXStates.empty(host, { title: 'Add friends to start a chat', message: 'Your friends will appear here when you have connections.' });
                            return [2 /*return*/];
                        }
                        query = FX.client.from('profiles').select('id,username,display_name,avatar_path').in('id', ids).order('display_name').limit(50);
                        if (q)
                            query = query.or("username.ilike.%".concat(q, "%,display_name.ilike.%").concat(q, "%"));
                        return [4 /*yield*/, query];
                    case 3:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, Promise.all((data || []).map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!person.avatar_path) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(person.avatar_path)];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 4:
                        rows = _b.sent();
                        rows.forEach(function (person) { return selectedNames.set(person.id, person.display_name || person.username); });
                        renderSelected();
                        renderFriendRows(rows);
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _b.sent();
                        FXStates.fail(host, error_1, { retry: searchFriends });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function setChatKind(kind) {
        chatKind = kind;
        selectedFriends = [];
        selectedNames.clear();
        FX.qsa('[data-chat-kind]').forEach(function (button) { return button.classList.toggle('active', button.dataset.chatKind === kind); });
        $('#group-name-wrap').hidden = kind !== 'group';
        $('#start-dm').hidden = kind !== 'dm';
        $('#start-group').hidden = kind !== 'group';
        $('#group-name').value = '';
        renderSelected();
        searchFriends();
    }
    function createChat(kind) {
        return __awaiter(this, void 0, void 0, function () {
            var title, _a, data, error, error_2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (kind === 'dm' && selectedFriends.length !== 1) {
                            FX.toast('Choose exactly one friend for a private conversation.');
                            return [2 /*return*/];
                        }
                        if (kind === 'group' && selectedFriends.length < 1) {
                            FX.toast('Choose at least one friend for the group.');
                            return [2 /*return*/];
                        }
                        title = kind === 'group' ? $('#group-name').value.trim() : null;
                        if (kind === 'group' && !title) {
                            FX.toast('Give your group a name.');
                            $('#group-name').focus();
                            return [2 /*return*/];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('create_conversation', {
                                p_kind: kind,
                                p_title: title,
                                p_member_ids: selectedFriends
                            })];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        location.href = "chat.html?id=".concat(encodeURIComponent(data));
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _b.sent();
                        FX.toast(error_2.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function setupSuggestionCarousel(root) {
        var section = root && root.querySelector('.people-suggestions');
        var track = section && section.querySelector('.suggestion-track');
        var previous = section && section.querySelector('[data-suggestion-scroll="prev"]');
        var next = section && section.querySelector('[data-suggestion-scroll="next"]');
        if (!section || !track || !previous || !next || track.getAttribute('data-carousel-ready') === 'true')
            return;

        var autoTimer = null;
        var resumeTimer = null;
        var autoDirection = 1;
        var hovering = false;
        var focused = false;
        var interacting = false;
        var pageVisible = !document.hidden;
        var touchStart = null;
        var mouseStart = null;
        var suppressClickUntil = 0;

        track.setAttribute('data-carousel-ready', 'true');
        track.setAttribute('tabindex', '0');
        track.setAttribute('role', 'list');
        track.setAttribute('aria-label', 'Swipe left or right to browse Your Frnxup Circle');
        section.setAttribute('role', 'region');
        section.setAttribute('aria-roledescription', 'carousel');
        section.setAttribute('aria-label', 'Your Frnxup Circle');

        function cards() {
            return track.querySelectorAll('.suggestion-card');
        }
        function maxScroll() {
            return Math.max(0, track.scrollWidth - track.clientWidth);
        }
        function stepSize() {
            var list = cards();
            if (list.length > 1) {
                var difference = list[1].offsetLeft - list[0].offsetLeft;
                if (difference > 0)
                    return difference;
            }
            var first = list[0];
            var width = first ? first.getBoundingClientRect().width : 230;
            var gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || '13') || 13;
            return width + gap;
        }
        function updateControls() {
            var canMove = cards().length > 1 && maxScroll() > 3;
            previous.disabled = !canMove;
            next.disabled = !canMove;
            previous.setAttribute('aria-disabled', canMove ? 'false' : 'true');
            next.setAttribute('aria-disabled', canMove ? 'false' : 'true');
            section.classList.toggle('suggestions-can-slide', canMove);
        }
        function scrollToPosition(position) {
            var target = Math.max(0, Math.min(maxScroll(), position));
            try {
                if (typeof track.scrollTo === 'function') {
                    track.scrollTo({ left: target, behavior: 'smooth' });
                } else {
                    track.scrollLeft = target;
                }
            } catch (error) {
                track.scrollLeft = target;
            }
        }
        function move(direction, automatic) {
            var maximum = maxScroll();
            if (cards().length < 2 || maximum <= 3) {
                updateControls();
                return;
            }
            var current = Math.max(0, track.scrollLeft);
            var step = stepSize();
            var target;
            if (automatic) {
                if (autoDirection > 0 && current >= maximum - 4)
                    autoDirection = -1;
                else if (autoDirection < 0 && current <= 4)
                    autoDirection = 1;
                target = current + (autoDirection * step);
                target = Math.max(0, Math.min(maximum, target));
            } else {
                target = current + (direction * step);
                if (direction > 0 && current >= maximum - 4)
                    target = 0;
                else if (direction < 0 && current <= 4)
                    target = maximum;
                target = Math.max(0, Math.min(maximum, target));
                autoDirection = direction;
            }
            scrollToPosition(target);
            updateControls();
        }
        function clearAuto() {
            if (autoTimer !== null) {
                window.clearTimeout(autoTimer);
                autoTimer = null;
            }
        }
        function canAuto() {
            return pageVisible && !hovering && !focused && !interacting && cards().length > 1 && maxScroll() > 3;
        }
        function scheduleAuto(delay) {
            clearAuto();
            if (!canAuto())
                return;
            autoTimer = window.setTimeout(function () {
                autoTimer = null;
                if (!canAuto())
                    return;
                move(0, true);
                scheduleAuto(4600);
            }, typeof delay === 'number' ? delay : 4600);
        }
        function pauseForInteraction() {
            interacting = true;
            clearAuto();
            if (resumeTimer !== null) {
                window.clearTimeout(resumeTimer);
                resumeTimer = null;
            }
        }
        function resumeAfterInteraction() {
            if (resumeTimer !== null)
                window.clearTimeout(resumeTimer);
            resumeTimer = window.setTimeout(function () {
                resumeTimer = null;
                interacting = false;
                scheduleAuto(1300);
            }, 1800);
        }

        previous.addEventListener('click', function () {
            move(-1, false);
            scheduleAuto(5200);
        });
        next.addEventListener('click', function () {
            move(1, false);
            scheduleAuto(5200);
        });
        track.addEventListener('keydown', function (event) {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                move(event.key === 'ArrowRight' ? 1 : -1, false);
                scheduleAuto(5200);
            }
        });
        track.addEventListener('wheel', function (event) {
            if (Math.abs(event.deltaY) > Math.abs(event.deltaX) && maxScroll() > 3) {
                track.scrollLeft += event.deltaY;
                event.preventDefault();
                pauseForInteraction();
                resumeAfterInteraction();
            }
        }, { passive: false });

        /* Explicit touch-drag rail: horizontal finger movement changes scrollLeft,
           while vertical movement remains available for normal page scrolling. */
        track.addEventListener('touchstart', function (event) {
            if (!event.touches || event.touches.length !== 1)
                return;
            var touch = event.touches[0];
            touchStart = { x: touch.clientX, y: touch.clientY, left: track.scrollLeft, horizontal: false, moved: false };
            pauseForInteraction();
        }, { passive: true });
        track.addEventListener('touchmove', function (event) {
            if (!touchStart || !event.touches || event.touches.length !== 1)
                return;
            var touch = event.touches[0];
            var dx = touchStart.x - touch.clientX;
            var dy = touchStart.y - touch.clientY;
            if (!touchStart.horizontal && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy) * 1.15)
                touchStart.horizontal = true;
            if (touchStart.horizontal) {
                touchStart.moved = true;
                track.scrollLeft = Math.max(0, Math.min(maxScroll(), touchStart.left + dx));
                if (event.cancelable)
                    event.preventDefault();
                updateControls();
            }
        }, { passive: false });
        function finishTouch() {
            if (touchStart && touchStart.moved)
                suppressClickUntil = Date.now() + 350;
            touchStart = null;
            resumeAfterInteraction();
        }
        track.addEventListener('touchend', finishTouch, { passive: true });
        track.addEventListener('touchcancel', finishTouch, { passive: true });

        /* Mouse drag support for desktop; touch uses the handlers above. */
        track.addEventListener('mousedown', function (event) {
            if (event.button !== 0)
                return;
            mouseStart = { x: event.clientX, left: track.scrollLeft, moved: false };
            pauseForInteraction();
        });
        document.addEventListener('mousemove', function (event) {
            if (!mouseStart)
                return;
            var dx = mouseStart.x - event.clientX;
            if (Math.abs(dx) > 5)
                mouseStart.moved = true;
            if (mouseStart.moved) {
                track.scrollLeft = Math.max(0, Math.min(maxScroll(), mouseStart.left + dx));
                updateControls();
            }
        });
        document.addEventListener('mouseup', function () {
            if (!mouseStart)
                return;
            if (mouseStart.moved)
                suppressClickUntil = Date.now() + 350;
            mouseStart = null;
            resumeAfterInteraction();
        });
        track.addEventListener('click', function (event) {
            if (Date.now() < suppressClickUntil) {
                event.preventDefault();
                event.stopPropagation();
                suppressClickUntil = 0;
            }
        }, true);

        section.addEventListener('mouseenter', function () {
            hovering = true;
            clearAuto();
        });
        section.addEventListener('mouseleave', function () {
            hovering = false;
            scheduleAuto(1600);
        });
        section.addEventListener('focusin', function () {
            focused = true;
            clearAuto();
        });
        section.addEventListener('focusout', function () {
            window.setTimeout(function () {
                focused = section.contains(document.activeElement);
                if (!focused)
                    scheduleAuto(1800);
            }, 0);
        });
        track.addEventListener('scroll', updateControls, { passive: true });
        document.addEventListener('visibilitychange', function () {
            pageVisible = !document.hidden;
            if (pageVisible)
                scheduleAuto(1400);
            else
                clearAuto();
        });
        if (typeof window.ResizeObserver === 'function') {
            var observer = new window.ResizeObserver(function () {
                updateControls();
                scheduleAuto(1500);
            });
            observer.observe(track);
            observer.observe(section);
        } else {
            window.addEventListener('resize', function () {
                updateControls();
                scheduleAuto(1500);
            });
        }
        window.setTimeout(function () {
            updateControls();
            scheduleAuto(2400);
        }, 100);
    }
    function loadSuggestions() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, ids, profiles, paths, rows;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 8 })];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error || !(data === null || data === void 0 ? void 0 : data.length))
                            return [2 /*return*/, ''];
                        ids = data.map(function (person) { return person.id; });
                        return [4 /*yield*/, FX.client.from('profiles').select('id,avatar_path').in('id', ids)];
                    case 2:
                        profiles = (_b.sent()).data;
                        paths = new Map((profiles || []).map(function (profile) { return [profile.id, profile.avatar_path]; }));
                        return [4 /*yield*/, Promise.all(data.map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, _b;
                                var _c;
                                return __generator(this, function (_d) {
                                    switch (_d.label) {
                                        case 0:
                                            _a = [__assign({}, person)];
                                            _c = {};
                                            if (!paths.get(person.id)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(paths.get(person.id))];
                                        case 1:
                                            _b = _d.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = '';
                                            _d.label = 3;
                                        case 3: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_c.avatar_url = _b, _c)])))];
                                    }
                                });
                            }); }))];
                    case 3:
                        rows = _b.sent();
                        return [2 /*return*/, "<section class=\"people-suggestions\">\n      <div class=\"suggestions-heading\"><h2>Your Frnxup Circle <span aria-label=\"Suggestions based on your network\">i</span></h2><div class=\"suggestion-heading-actions\"><a href=\"/Friends/suggestions.html\" aria-label=\"See all suggestions\">See all</a><button type=\"button\" data-suggestion-scroll=\"prev\" aria-label=\"Show previous suggestions\" title=\"Previous suggestions\">\u2039</button><button type=\"button\" data-suggestion-scroll=\"next\" aria-label=\"Show next suggestions\" title=\"Next suggestions\">\u203A</button></div></div>\n      <div class=\"suggestion-track-wrap\"><div class=\"suggestion-track\" tabindex=\"0\" aria-label=\"Swipe left or right to browse Your Frnxup Circle\">".concat(rows.map(function (person) {
                                var name = person.display_name || person.username || 'Frnxup member';
                                var count = Number(person.mutual_count || person.mutual_friends || 0);
                                return "<article class=\"suggestion-card\" data-suggestion=\"".concat(person.id, "\">\n          <button class=\"suggestion-dismiss\" data-dismiss-suggestion=\"").concat(person.id, "\" type=\"button\" aria-label=\"Hide suggestion\">\u00D7</button>\n          <a class=\"avatar suggestion-avatar\" href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(person.id), "\" aria-label=\"View ").concat(FX.esc(name), " profile\"><span class=\"suggestion-avatar-fallback\">").concat(FX.esc(name.trim().slice(0, 2).toUpperCase()), "</span>").concat(person.avatar_url ? "<img src=\"".concat(FX.esc(person.avatar_url), "\" alt=\"").concat(FX.esc(name), " profile picture\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "</a>\n          <b class=\"suggestion-name\">").concat(FX.esc(name), "</b>\n          <small class=\"suggestion-mutual\">").concat(count, " communal friend").concat(count === 1 ? '' : 's', "</small>\n          <button class=\"suggestion-add\" data-add-person=\"").concat(person.id, "\" type=\"button\">\uFF0B Add Friend</button>\n        </article>");
                            }).join(''), "</div></div>\n    </section>")];
                }
            });
        });
    }
    function loadConversations() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, byId, rows, ids, latest, _b, messages, messagesError, suggestionMarkup, rendered;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('#conversation-list');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading your conversations', message: 'Checking your Frnxup inbox.' });
                        return [4 /*yield*/, FX.client.from('conversation_members')
                                .select('conversation_id,joined_at,conversations(id,kind,title,last_message_at,conversation_members(user_id,profiles(username,display_name,avatar_path)))')
                                .eq('user_id', FX.user.id)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadConversations });
                            return [2 /*return*/];
                        }
                        byId = new Map();
                        (data || []).forEach(function (row) { if (row.conversations)
                            byId.set(row.conversations.id, row.conversations); });
                        rows = __spreadArray([], __read(byId.values()), false).filter(function (row) { return row.kind !== 'group' || FX.settings.groups_enabled !== false; }).sort(function (a, b) { return new Date(b.last_message_at) - new Date(a.last_message_at); });
                        ids = rows.map(function (row) { return row.id; });
                        latest = new Map();
                        if (!ids.length) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('messages')
                                .select('id,conversation_id,body,media_type,sender_id,created_at,deleted_at')
                                .in('conversation_id', ids)
                                .order('created_at', { ascending: false })
                                .limit(Math.max(200, ids.length * 5))];
                    case 2:
                        _b = _c.sent(), messages = _b.data, messagesError = _b.error;
                        if (messagesError) {
                            FXStates.fail(host, messagesError, { retry: loadConversations, title: 'Conversation previews could not be loaded' });
                            return [2 /*return*/];
                        }
                        (messages || []).forEach(function (message) { if (!latest.has(message.conversation_id))
                            latest.set(message.conversation_id, message); });
                        _c.label = 3;
                    case 3: return [4 /*yield*/, loadSuggestions()];
                    case 4:
                        suggestionMarkup = _c.sent();
                        return [4 /*yield*/, Promise.all(rows.map(function (conversation) { return __awaiter(_this, void 0, void 0, function () {
                                var peers, name, first, avatarUrl, _a, message, preview, stamp, groupCount;
                                var _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            peers = (conversation.conversation_members || []).filter(function (member) { return member.user_id !== FX.user.id; });
                                            name = conversation.title || peers.map(function (member) { var _a, _b; return ((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username); }).join(', ') || 'Private conversation';
                                            first = (_b = peers[0]) === null || _b === void 0 ? void 0 : _b.profiles;
                                            if (!(conversation.kind === 'dm' && (first === null || first === void 0 ? void 0 : first.avatar_path))) return [3 /*break*/, 2];
                                            return [4 /*yield*/, FX.mediaUrl(first.avatar_path)];
                                        case 1:
                                            _a = _c.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = '';
                                            _c.label = 3;
                                        case 3:
                                            avatarUrl = _a;
                                            message = latest.get(conversation.id);
                                            preview = message ? (message.deleted_at ? 'Message deleted' : message.body || (message.media_type ? 'Shared a file' : 'New message')) : 'Start a conversation';
                                            stamp = (message === null || message === void 0 ? void 0 : message.created_at) || conversation.last_message_at;
                                            groupCount = (conversation.conversation_members || []).length;
                                            return [2 /*return*/, "<a class=\"message-row\" data-conversation-row href=\"chat.html?id=".concat(encodeURIComponent(conversation.id), "\">\n        ").concat(avatar(conversation.kind === 'group' ? 'G' : name, avatarUrl, 'message-avatar'), "\n        <span class=\"message-row-copy\"><b>").concat(FX.esc(name), "</b><small>").concat(conversation.kind === 'group' ? "Group chat \u00B7 ".concat(groupCount, " members") : 'One-to-one message', "</small><span>").concat(FX.esc(preview), "</span></span>\n        <time>").concat(FX.esc(FX.relative(stamp)), "</time>\n      </a>")];
                                    }
                                });
                            }); }))];
                    case 5:
                        rendered = _c.sent();
                        if (rendered.length) {
                            host.innerHTML = rendered.slice(0, 2).join('') + suggestionMarkup + rendered.slice(2).join('');
                            FXStates.loaded(host);
                        }
                        else {
                            FXStates.empty(host, { title: 'No conversations yet', message: 'Start a private message with a friend or create a group chat.' });
                        }
                        if (!suggestionMarkup && !rendered.length)
                            FXStates.empty(host, { title: 'Your inbox is empty', message: 'New conversations and friend suggestions will appear here.' });
                        setupSuggestionCarousel(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function addFriend(id, button) {
        return __awaiter(this, void 0, void 0, function () {
            var error, error_3;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: id })];
                    case 2:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        button.textContent = 'Request sent';
                        button.classList.add('sent');
                        FX.toast('Friend request sent.');
                        return [3 /*break*/, 4];
                    case 3:
                        error_3 = _a.sent();
                        button.disabled = false;
                        FX.toast(error_3.message);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadChat() {
        return __awaiter(this, void 0, void 0, function () {
            var chatHost, _a, conversation, error, members, peers, names, myMembership, manager;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        chatHost = $('#chat-messages');
                        if ((chatHost === null || chatHost === void 0 ? void 0 : chatHost.dataset.fxHasContent) !== 'true')
                            FXStates.loading(chatHost, { title: 'Opening conversation', message: 'Checking this conversation and its members.' });
                        return [4 /*yield*/, FX.client.from('conversations')
                                .select('id,kind,title,created_by,conversation_members(user_id,role,profiles(username,display_name,avatar_path))')
                                .eq('id', cid).single()];
                    case 1:
                        _a = _b.sent(), conversation = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail($('#chat-messages'), error, { retry: loadChat });
                            return [2 /*return*/];
                        }
                        if (conversation.kind === 'group' && FX.settings.groups_enabled === false) {
                            FXStates.render($('#chat-messages'), 'unavailable', { title: 'Group chats are temporarily disabled', message: 'Frnxup administrators have temporarily turned off group conversations.' });
                            $('#message-input').disabled = true;
                            $('#send-message').disabled = true;
                            $('#group-tools').hidden = true;
                            return [2 /*return*/];
                        }
                        members = conversation.conversation_members || [];
                        isGroupChat = conversation.kind === 'group';
                        peers = members.filter(function (member) { return member.user_id !== FX.user.id; });
                        names = peers.map(function (member) { var _a, _b; return ((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username); }).filter(Boolean);
                        $('#chat-title').textContent = conversation.title || names.join(', ') || 'Private chat';
                        $('#chat-subtitle').textContent = conversation.kind === 'group' ? "Group conversation \u00B7 ".concat(members.length, " members") : 'One-to-one conversation';
                        myMembership = members.find(function (member) { return member.user_id === FX.user.id; });
                        manager = (myMembership === null || myMembership === void 0 ? void 0 : myMembership.role) === 'admin' || conversation.created_by === FX.user.id;
                        if (conversation.kind === 'group') {
                            $('#group-tools').hidden = false;
                            $('#group-add-member').hidden = !manager;
                            $('#group-open-comments').hidden = false;
                            $('#group-members').innerHTML = members.map(function (member) { var _a, _b; return "<span class=\"tag\">".concat(FX.esc(((_a = member.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = member.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member')).concat(manager && member.user_id !== conversation.created_by ? " <button data-group-remove=\"".concat(member.user_id, "\" aria-label=\"Remove member\">\u00D7</button>") : '', "</span>"); }).join('');
                        }
                        else {
                            $('#group-tools').hidden = true;
                            $('#group-open-comments').hidden = true;
                        }
                        return [4 /*yield*/, loadMessages()];
                    case 2:
                        _b.sent();
                        if (!realtimeChannel) {
                            realtimeChannel = FX.client.channel("frnxup-chat-".concat(cid)).on('postgres_changes', {
                                event: 'INSERT', schema: 'public', table: 'messages', filter: "conversation_id=eq.".concat(cid)
                            }, function () { return loadMessages(); }).subscribe();
                        }
                        return [2 /*return*/];
                }
            });
        });
    }
    function renderMessageBody(value) {
        var safeText = FX.esc(String(value || ''));
        return safeText.replace(/(\/Edu-Afrika\/challenges\.html\?code=AFRK-[0-9]{4}-[0-9]{4})/g, function (link) { return "<a class=\"message-challenge-link\" href=\"".concat(link, "\">").concat(link, "</a>"); });
    }
    function loadMessages() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, urls, messageMap, unread;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        host = $('#chat-messages');
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading messages', message: 'Fetching this conversation.' });
                        return [4 /*yield*/, FX.client.from('messages')
                                .select('id,body,media_path,media_type,created_at,sender_id,reply_to,edited_at,deleted_at,system_label,system_card,profiles!messages_sender_id_fkey(username,display_name),message_receipts(user_id,read_at)')
                                .eq('conversation_id', cid).order('created_at', { ascending: true }).limit(500)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadMessages });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all((data || []).map(function (message) { return FX.mediaUrl(message.media_path); }))];
                    case 2:
                        urls = _b.sent();
                        messageMap = new Map((data || []).map(function (message) { return [message.id, message]; }));
                        if (!(data || []).length) {
                            FXStates.empty(host, { title: 'Start the conversation', message: 'There are no messages in this chat yet.' });
                            return [2 /*return*/];
                        }
                        host.innerHTML = (data || []).map(function (message, index) {
                            var _a, _b;
                            var own = message.sender_id === FX.user.id;
                            var text = message.deleted_at ? 'This message was deleted' : message.body;
                            var seen = (message.message_receipts || []).filter(function (receipt) { return receipt.read_at; }).length;
                            var reply = message.reply_to ? messageMap.get(message.reply_to) : null;
                            var author = message.system_label || ((_a = message.profiles) === null || _a === void 0 ? void 0 : _a.display_name) || ((_b = message.profiles) === null || _b === void 0 ? void 0 : _b.username) || 'Member';
                            var rawCard = message.system_card && typeof message.system_card === 'object' ? message.system_card : null;
                            var cardUrl = function (value) { var u = String(value || ''); return u.startsWith('/Asset/celebrations/') || /^https:\/\//i.test(u) ? u : ''; };
                            var celebrationAnimations = true;
                            try {
                                celebrationAnimations = JSON.parse(localStorage.getItem('frnxup:celebrations:v1') || '{"event_animations_enabled":true}').event_animations_enabled !== false;
                            }
                            catch (_) { }
                            var cardMedia = rawCard ? (celebrationAnimations ? (cardUrl(rawCard.animation_url) || cardUrl(rawCard.image_url)) : cardUrl(rawCard.image_url)) : '';
                            var cardHtml = rawCard ? "<div class=\"fx-system-card\" style=\"--card-accent:".concat(FX.esc(/^#[0-9A-Fa-f]{6}$/.test(rawCard.accent || '') ? rawCard.accent : '#76519B'), "\"><div class=\"fx-system-label\">").concat(FX.esc(message.system_label || 'Frnxup Celebration'), "</div>").concat(cardMedia ? "<img src=\"".concat(cardMedia, "\" alt=\"").concat(FX.esc(rawCard.title || 'Celebration greeting'), "\" loading=\"lazy\">") : '', "<h4>").concat(FX.esc(rawCard.emoji || '🎉'), " ").concat(FX.esc(rawCard.title || 'A special greeting'), "</h4><p>").concat(FX.esc(rawCard.body || text || ''), "</p></div>") : '';
                            return "<article class=\"message-bubble ".concat(own ? 'mine' : '', " ").concat(rawCard ? 'fx-message-card-bubble' : '', "\" style=\"align-self:").concat(own ? 'flex-end' : 'flex-start', "\">\n        ").concat(!rawCard ? "<b class=\"message-author\">".concat(FX.esc(own ? 'You' : author), "</b>") : '', "\n        ").concat(reply ? "<small class=\"message-reply-preview\">\u21B3 ".concat(FX.esc(reply.body || 'Attachment'), "</small>") : '', "\n        ").concat(cardHtml || (text ? "<div class=\"message-body\">".concat(renderMessageBody(text), "</div>") : ''), "\n        ").concat(urls[index] ? (message.media_type === 'video' ? "<video src=\"".concat(urls[index], "\" controls playsinline></video>") : message.media_type === 'audio' ? "<audio src=\"".concat(urls[index], "\" controls></audio>") : "<img src=\"".concat(urls[index], "\" alt=\"Message attachment\">")) : '', "\n        <small class=\"message-time\">").concat(FX.esc(FX.relative(message.created_at)), " ").concat(message.edited_at ? '· edited' : '', " ").concat(own && seen ? "\u00B7 Seen by ".concat(seen) : '', "</small>\n        ").concat(!message.deleted_at && !rawCard ? "<div class=\"msg-tools\"><button data-reply=\"".concat(message.id, "\" data-name=\"").concat(FX.esc(author), "\">Reply</button>").concat(own ? "<button data-edit=\"".concat(message.id, "\">Edit</button><button data-delete=\"").concat(message.id, "\">Delete</button>") : '', "</div>") : '', "\n      </article>");
                        }).join('') || '<div class="empty">Start the conversation.</div>';
                        host.scrollTop = host.scrollHeight;
                        unread = (data || []).filter(function (message) { return message.sender_id !== FX.user.id && !(message.message_receipts || []).some(function (receipt) { return receipt.user_id === FX.user.id && receipt.read_at; }); });
                        if (!unread.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('message_receipts').upsert(unread.map(function (message) { return ({ message_id: message.id, user_id: FX.user.id, read_at: new Date().toISOString() }); }), { onConflict: 'message_id,user_id' })];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function sendMessage() {
        return __awaiter(this, arguments, void 0, function (overrideFile) {
            var body, file, path, type, error, error_4;
            var _a;
            if (overrideFile === void 0) { overrideFile = null; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        body = $('#message-input').value.trim();
                        file = overrideFile || $('#message-file').files[0];
                        if (!body && !file)
                            return [2 /*return*/];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 5, , 6]);
                        path = null;
                        type = null;
                        if (!file) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.upload(file, 'messages')];
                    case 2:
                        path = _b.sent();
                        type = file.type.startsWith('video/') ? 'video' : file.type.startsWith('audio/') ? 'audio' : 'image';
                        _b.label = 3;
                    case 3: return [4 /*yield*/, FX.client.from('messages').insert({
                            conversation_id: cid, sender_id: FX.user.id,
                            body: body,
                            media_path: path, media_type: type, reply_to: replyTo
                        })];
                    case 4:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        $('#message-input').value = '';
                        $('#message-file').value = '';
                        (_a = document.querySelector('.fx-upload-preview[data-for="message-file"]')) === null || _a === void 0 ? void 0 : _a.replaceChildren();
                        $('#reply-context').textContent = '';
                        replyTo = null;
                        FXStates.clearUpload('#reply-context');
                        loadMessages();
                        return [3 /*break*/, 6];
                    case 5:
                        error_4 = _b.sent();
                        FXStates.failUpload('#reply-context', error_4, { retry: function () { return sendMessage(file); } });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var initError_1, host, next, host, host, recorder_1, voiceChunks_1;
        var _a, _b, _c, _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0:
                    _e.trys.push([0, 2, , 3]);
                    return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _e.sent();
                    return [3 /*break*/, 3];
                case 2:
                    initError_1 = _e.sent();
                    host = $('#conversation-list') || $('#chat-messages');
                    if (host)
                        FXStates.fail(host, initError_1, { retry: function () { return location.reload(); }, title: 'Messaging could not be initialized' });
                    return [2 /*return*/];
                case 3:
                    if (!FX.user) {
                        next = encodeURIComponent(location.pathname + location.search);
                        host = $('#conversation-list') || $('#chat-messages');
                        if (host)
                            FXStates.render(host, 'auth', { title: 'Sign in to view messages', message: 'Your conversations and message history are available after you sign in.', href: "/Auth/index.html?next=".concat(next) });
                        return [2 /*return*/];
                    }
                    if (FX.settings.messaging_enabled === false) {
                        host = $('#conversation-list') || $('#chat-messages');
                        if (host)
                            FXStates.render(host, 'unavailable', { title: 'Messaging is temporarily disabled', message: 'Frnxup administrators have temporarily turned off messaging.' });
                        return [2 /*return*/];
                    }
                    if (!$('#conversation-list')) return [3 /*break*/, 5];
                    return [4 /*yield*/, loadConversations()];
                case 4:
                    _e.sent();
                    $('#new-chat').addEventListener('click', function () {
                        $('#chat-modal').classList.add('open');
                        setChatKind('dm');
                        $('#chat-friend-search').focus();
                    });
                    $('#close-chat-modal').addEventListener('click', function () { return $('#chat-modal').classList.remove('open'); });
                    $('#chat-modal').addEventListener('click', function (event) { if (event.target.id === 'chat-modal')
                        $('#chat-modal').classList.remove('open'); });
                    FX.qsa('[data-chat-kind]').forEach(function (button) { if (button.dataset.chatKind === 'group' && FX.settings.groups_enabled === false) {
                        button.disabled = true;
                        button.title = 'Group chats are temporarily disabled by administrators.';
                    } button.addEventListener('click', function () { if (!button.disabled)
                        setChatKind(button.dataset.chatKind); }); });
                    $('#chat-friend-search').addEventListener('input', searchFriends);
                    $('#chat-friend-results').addEventListener('click', function (event) {
                        var _a;
                        var button = event.target.closest('[data-person]');
                        if (!button)
                            return;
                        var id = button.dataset.person;
                        var name = ((_a = button.querySelector('.grow b')) === null || _a === void 0 ? void 0 : _a.textContent) || 'Friend';
                        if (selectedFriends.includes(id))
                            selectedFriends = selectedFriends.filter(function (value) { return value !== id; });
                        else if (chatKind === 'dm')
                            selectedFriends = [id];
                        else if (selectedFriends.length < 49)
                            selectedFriends.push(id);
                        selectedNames.set(id, name);
                        renderSelected();
                        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(function (row) {
                            var selected = selectedFriends.includes(row.dataset.person);
                            row.classList.toggle('picked', selected);
                            row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
                        });
                    });
                    $('#selected-friends').addEventListener('click', function (event) {
                        var button = event.target.closest('[data-unselect-person]');
                        if (!button)
                            return;
                        selectedFriends = selectedFriends.filter(function (id) { return id !== button.dataset.unselectPerson; });
                        renderSelected();
                        $('#chat-friend-results').querySelectorAll('[data-person]').forEach(function (row) {
                            var selected = selectedFriends.includes(row.dataset.person);
                            row.classList.toggle('picked', selected);
                            row.querySelector('.friend-select-mark').textContent = selected ? '✓' : '+';
                        });
                    });
                    $('#start-dm').addEventListener('click', function () { return createChat('dm'); });
                    $('#start-group').addEventListener('click', function () { return createChat('group'); });
                    $('#toggle-chat-search').addEventListener('click', function () {
                        var wrap = $('#chat-search-wrap');
                        wrap.hidden = !wrap.hidden;
                        if (!wrap.hidden)
                            $('#chat-search').focus();
                        else
                            $('#chat-search').value = '';
                        document.querySelectorAll('[data-conversation-row]').forEach(function (row) { return row.hidden = false; });
                    });
                    $('#chat-search').addEventListener('input', function (event) {
                        var q = event.target.value.toLowerCase();
                        document.querySelectorAll('[data-conversation-row]').forEach(function (row) { return row.hidden = !row.textContent.toLowerCase().includes(q); });
                    });
                    $('#conversation-list').addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var add, dismiss, card;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    add = event.target.closest('[data-add-person]');
                                    if (!add) return [3 /*break*/, 2];
                                    event.preventDefault();
                                    return [4 /*yield*/, addFriend(add.dataset.addPerson, add)];
                                case 1:
                                    _a.sent();
                                    return [2 /*return*/];
                                case 2:
                                    dismiss = event.target.closest('[data-dismiss-suggestion]');
                                    if (dismiss) {
                                        card = dismiss.closest('.suggestion-card');
                                        card === null || card === void 0 ? void 0 : card.remove();
                                        return [2 /*return*/];
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    return [2 /*return*/];
                case 5:
                    if (!$('#chat-messages')) return [3 /*break*/, 7];
                    if (!cid)
                        return [2 /*return*/, FX.toast('Conversation not specified.')];
                    return [4 /*yield*/, loadChat()];
                case 6:
                    _e.sent();
                    $('#send-message').addEventListener('click', function () { return sendMessage(); });
                    (_a = $('#group-open-comments')) === null || _a === void 0 ? void 0 : _a.addEventListener('click', function () {
                        if (!isGroupChat)
                            return;
                        if (!window.FrnxupComments)
                            return FX.toast('Comments are unavailable. Refresh and try again.');
                        window.FrnxupComments.openModal({ type: 'group', contextId: cid, title: 'Group chat comments' });
                    });
                    (_b = $('#group-add-member')) === null || _b === void 0 ? void 0 : _b.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var username, _a, profile, profileError, error, error_5;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, window.FrnxupPrompts.prompt('Enter the exact username of your Frnxup friend to add')];
                                case 1:
                                    username = _b.sent();
                                    if (!username)
                                        return [2 /*return*/];
                                    _b.label = 2;
                                case 2:
                                    _b.trys.push([2, 5, , 6]);
                                    return [4 /*yield*/, FX.client.from('profiles').select('id').ilike('username', username.replace(/^@/, '')).maybeSingle()];
                                case 3:
                                    _a = _b.sent(), profile = _a.data, profileError = _a.error;
                                    if (profileError || !profile)
                                        throw new Error('Friend not found or profile is not visible.');
                                    return [4 /*yield*/, FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: profile.id, p_action: 'add' })];
                                case 4:
                                    error = (_b.sent()).error;
                                    if (error)
                                        throw error;
                                    FX.toast('Friend added to the group.');
                                    loadChat();
                                    return [3 /*break*/, 6];
                                case 5:
                                    error_5 = _b.sent();
                                    FX.toast(error_5.message);
                                    return [3 /*break*/, 6];
                                case 6: return [2 /*return*/];
                            }
                        });
                    }); });
                    (_c = $('#group-members')) === null || _c === void 0 ? void 0 : _c.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, _a, error;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    button = event.target.closest('[data-group-remove]');
                                    _a = !button;
                                    if (_a) return [3 /*break*/, 2];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Remove this member from the group?')];
                                case 1:
                                    _a = !(_b.sent());
                                    _b.label = 2;
                                case 2:
                                    if (_a)
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.rpc('manage_group_member', { p_conversation_id: cid, p_user_id: button.dataset.groupRemove, p_action: 'remove' })];
                                case 3:
                                    error = (_b.sent()).error;
                                    if (error)
                                        FX.toast(error.message);
                                    else {
                                        FX.toast('Group member removed.');
                                        loadChat();
                                    }
                                    return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#chat-messages').addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
                        var button, next, error, error, error_6;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    button = event.target.closest('button');
                                    if (!button)
                                        return [2 /*return*/];
                                    _a.label = 1;
                                case 1:
                                    _a.trys.push([1, 8, , 9]);
                                    if (button.dataset.reply) {
                                        replyTo = button.dataset.reply;
                                        $('#reply-context').textContent = "Replying to ".concat(button.dataset.name || 'member', " \u00B7 tap to cancel");
                                        $('#reply-context').onclick = function () { replyTo = null; $('#reply-context').textContent = ''; };
                                        $('#message-input').focus();
                                    }
                                    if (!button.dataset.edit) return [3 /*break*/, 4];
                                    return [4 /*yield*/, window.FrnxupPrompts.prompt('Edit your message')];
                                case 2:
                                    next = _a.sent();
                                    if (next === null || !next.trim())
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('messages').update({ body: next.trim(), edited_at: new Date().toISOString() }).eq('id', button.dataset.edit).eq('sender_id', FX.user.id)];
                                case 3:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    loadMessages();
                                    _a.label = 4;
                                case 4:
                                    if (!button.dataset.delete) return [3 /*break*/, 7];
                                    return [4 /*yield*/, window.FrnxupPrompts.confirm('Delete this message?')];
                                case 5:
                                    if (!(_a.sent()))
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('messages').update({ body: 'Message deleted', deleted_at: new Date().toISOString() }).eq('id', button.dataset.delete).eq('sender_id', FX.user.id)];
                                case 6:
                                    error = (_a.sent()).error;
                                    if (error)
                                        throw error;
                                    loadMessages();
                                    _a.label = 7;
                                case 7: return [3 /*break*/, 9];
                                case 8:
                                    error_6 = _a.sent();
                                    FX.toast(error_6.message);
                                    return [3 /*break*/, 9];
                                case 9: return [2 /*return*/];
                            }
                        });
                    }); });
                    recorder_1 = null;
                    voiceChunks_1 = [];
                    (_d = $('#record-voice')) === null || _d === void 0 ? void 0 : _d.addEventListener('click', function () { return __awaiter(void 0, void 0, void 0, function () {
                        var stream_1, _1;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    _a.trys.push([0, 2, , 3]);
                                    if ((recorder_1 === null || recorder_1 === void 0 ? void 0 : recorder_1.state) === 'recording') {
                                        recorder_1.stop();
                                        $('#record-voice').textContent = '🎙 Voice';
                                        return [2 /*return*/];
                                    }
                                    return [4 /*yield*/, navigator.mediaDevices.getUserMedia({ audio: true })];
                                case 1:
                                    stream_1 = _a.sent();
                                    recorder_1 = new MediaRecorder(stream_1);
                                    voiceChunks_1 = [];
                                    recorder_1.ondataavailable = function (event) { if (event.data.size)
                                        voiceChunks_1.push(event.data); };
                                    recorder_1.onstop = function () {
                                        var blob = new Blob(voiceChunks_1, { type: recorder_1.mimeType || 'audio/webm' });
                                        var file = new File([blob], "voice-".concat(Date.now(), ".webm"), { type: blob.type });
                                        stream_1.getTracks().forEach(function (track) { return track.stop(); });
                                        sendMessage(file);
                                    };
                                    recorder_1.start();
                                    $('#record-voice').textContent = '■ Stop recording';
                                    return [3 /*break*/, 3];
                                case 2:
                                    _1 = _a.sent();
                                    FX.toast('Microphone permission is unavailable on this device or browser.');
                                    return [3 /*break*/, 3];
                                case 3: return [2 /*return*/];
                            }
                        });
                    }); });
                    $('#message-input').addEventListener('keydown', function (event) {
                        if (event.key === 'Enter' && !event.shiftKey) {
                            event.preventDefault();
                            sendMessage();
                        }
                    });
                    _e.label = 7;
                case 7: return [2 /*return*/];
            }
        });
    }); });
})();
