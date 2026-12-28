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
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var input = $('fx-search-input');
    var recentKey = 'frnxup_search_recent_v1';
    var maxRecent = 8;
    var state = { category: 'all', term: '', results: null, debounce: 0, viewId: 0, user: null, trending: { reels: [], content: [] } };
    var esc = function (value) { var _a; return ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.esc) ? FX.esc(String(value !== null && value !== void 0 ? value : '')) : String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); };
    var likeValue = function (term) { return "%".concat(String(term).replace(/[\\%_]/g, '\\$&'), "%"); };
    var notify = function (message) {
        var _a;
        if ((_a = window.FX) === null || _a === void 0 ? void 0 : _a.toast)
            FX.toast(message);
        else {
            var toast_1 = $('fx-toast');
            if (toast_1) {
                toast_1.textContent = message;
                toast_1.classList.add('show');
                setTimeout(function () { return toast_1.classList.remove('show'); }, 2600);
            }
        }
    };
    var avatarMarkup = function (row, imageUrl, sizeClass) {
        if (sizeClass === void 0) { sizeClass = ''; }
        return "<span class=\"fx-result-avatar ".concat(sizeClass, "\"><span class=\"fx-avatar-fallback\" role=\"img\" aria-label=\"Frnxup default avatar\"></span>").concat(imageUrl ? "<img class=\"fx-avatar-photo\" src=\"".concat(esc(imageUrl), "\" alt=\"\" loading=\"lazy\" decoding=\"async\" onerror=\"this.remove()\">") : '', "</span>");
    };
    var getMediaUrl = function (path) { return __awaiter(void 0, void 0, void 0, function () { var _1; var _a; return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!path || !((_a = window.FX) === null || _a === void 0 ? void 0 : _a.mediaUrl))
                    return [2 /*return*/, ''];
                _b.label = 1;
            case 1:
                _b.trys.push([1, 3, , 4]);
                return [4 /*yield*/, FX.mediaUrl(path)];
            case 2: return [2 /*return*/, _b.sent()];
            case 3:
                _1 = _b.sent();
                return [2 /*return*/, ''];
            case 4: return [2 /*return*/];
        }
    }); }); };
    var byId = function (rows) { return new Map((rows || []).map(function (row) { return [String(row.id), row]; })); };
    function readRecent() {
        try {
            var rows = JSON.parse(localStorage.getItem(recentKey) || '[]');
            return Array.isArray(rows) ? rows.filter(function (x) { return typeof x === 'string'; }).slice(0, maxRecent) : [];
        }
        catch (_) {
            return [];
        }
    }
    function writeRecent(rows) { try {
        localStorage.setItem(recentKey, JSON.stringify(rows.slice(0, maxRecent)));
    }
    catch (_) { } }
    function renderRecent() {
        var rows = readRecent();
        $('fx-recent-section').hidden = !rows.length;
        $('fx-recent-list').innerHTML = rows.map(function (term) { return "<span class=\"fx-recent-chip\"><button type=\"button\" data-use-recent=\"".concat(esc(term), "\" aria-label=\"Search ").concat(esc(term), " again\"><span aria-hidden=\"true\">\u2315</span><span>").concat(esc(term), "</span></button><button type=\"button\" data-remove-recent=\"").concat(esc(term), "\" aria-label=\"Remove ").concat(esc(term), " from recent searches\">\u00D7</button></span>"); }).join('');
    }
    function saveRecent(term) {
        var clean = term.trim();
        if (clean.length < 2)
            return;
        var rows = __spreadArray([clean], __read(readRecent().filter(function (value) { return value.toLowerCase() !== clean.toLowerCase(); })), false).slice(0, maxRecent);
        writeRecent(rows);
        renderRecent();
    }
    function setHomeVisible(show) {
        $('fx-search-home').hidden = !show;
        $('fx-search-results').hidden = show;
    }
    function setSearchBusy(busy) {
        $('fx-search-submit').disabled = !!busy;
        $('fx-search-submit').classList.toggle('is-loading', !!busy);
    }
    function setClearVisibility() { $('fx-search-clear').hidden = !input.value; }
    function syncCategoryUI() {
        document.querySelectorAll('[data-search-shortcut]').forEach(function (button) { return button.setAttribute('aria-pressed', button.dataset.searchShortcut === state.category ? 'true' : 'false'); });
        document.querySelectorAll('[data-search-filter]').forEach(function (button) { return button.setAttribute('aria-pressed', button.dataset.searchFilter === state.category ? 'true' : 'false'); });
    }
    var categoryPlaceholder = function (category) { return ({ friends: 'Search friends by name or username…', rooms: 'Search public Rooms…', creators: 'Search Frnxup Creators…', reels: 'Search Reels and video captions…', content: 'Search posts and community content…', pages: 'Search Frnxup Pages…' })[category] || 'Search friends, creators, Rooms, Reels and content…'; };
    function loadCircleSuggestions() {
        return __awaiter(this, void 0, void 0, function () {
            var host, _a, data, error, suggestions, ids, _b, profileResult, friendState_1, profiles_1, cards, error_1;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        host = $('fx-circle-suggestions');
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 10 })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        suggestions = (data || []).filter(function (person) { return person.id && String(person.id) !== String(FX.user.id); }).slice(0, 10);
                        if (!suggestions.length) {
                            host.innerHTML = '<div class="fx-search-empty">Your Frnxup Circle is growing. Check back for new people to connect with.</div>';
                            return [2 /*return*/];
                        }
                        ids = suggestions.map(function (person) { return person.id; });
                        return [4 /*yield*/, Promise.all([fetchProfiles(ids), loadFriendState(ids)])];
                    case 3:
                        _b = __read.apply(void 0, [_c.sent(), 2]), profileResult = _b[0], friendState_1 = _b[1];
                        profiles_1 = byId(profileResult);
                        return [4 /*yield*/, Promise.all(suggestions.map(function (suggestion) { return __awaiter(_this, void 0, void 0, function () {
                                var profile, image, relationship;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            profile = __assign(__assign({}, suggestion), (profiles_1.get(String(suggestion.id)) || {}));
                                            return [4 /*yield*/, getMediaUrl(profile.avatar_path)];
                                        case 1:
                                            image = _a.sent();
                                            relationship = friendState_1.get(String(profile.id));
                                            return [2 /*return*/, "<article class=\"fx-circle-card\"><a class=\"fx-circle-profile-link\" href=\"/Dashboard/profile.html?id=".concat(encodeURIComponent(profile.id), "\" aria-label=\"View ").concat(esc(profile.display_name || profile.username || 'Frnxup member'), " profile\">").concat(avatarMarkup(profile, image, 'fx-circle-avatar'), "</a><b class=\"fx-circle-name\">").concat(esc(profile.display_name || profile.username || 'Frnxup member'), "</b><small class=\"fx-circle-meta\">").concat(Number(profile.mutual_friends || 0) ? "".concat(Number(profile.mutual_friends), " mutual ").concat(Number(profile.mutual_friends) === 1 ? 'friend' : 'friends') : "@".concat(esc(profile.username || 'member')), "</small><a class=\"fx-circle-profile-action\" href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(profile.id), "\">Profile</a>").concat(friendButton(profile.id, relationship), "</article>")];
                                    }
                                });
                            }); }))];
                    case 4:
                        cards = _c.sent();
                        host.innerHTML = cards.join('');
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _c.sent();
                        console.warn('Your Frnxup Circle could not be loaded:', (error_1 === null || error_1 === void 0 ? void 0 : error_1.message) || error_1);
                        host.innerHTML = '<div class="fx-search-empty">Your Frnxup Circle suggestions are temporarily unavailable. Please try again later.</div>';
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    }
    function fetchProfiles(ids) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanIds, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanIds = __spreadArray([], __read(new Set((ids || []).filter(Boolean).map(String))), false);
                        if (!cleanIds.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path,is_verified,profile_visibility,account_status').in('id', cleanIds).eq('account_status', 'active')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, data || []];
                }
            });
        });
    }
    function loadFriendState(ids) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanIds, result, _a, friends, requests, friendIds, pending;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanIds = __spreadArray([], __read(new Set((ids || []).filter(Boolean).map(String))), false);
                        result = new Map();
                        if (!cleanIds.length)
                            return [2 /*return*/, result];
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('friendships').select('user_a,user_b').or("user_a.eq.".concat(FX.user.id, ",user_b.eq.").concat(FX.user.id)),
                                FX.client.from('friend_requests').select('id,sender_id,receiver_id').eq('status', 'pending').or("sender_id.eq.".concat(FX.user.id, ",receiver_id.eq.").concat(FX.user.id))
                            ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), friends = _a[0], requests = _a[1];
                        if (friends.error)
                            throw friends.error;
                        if (requests.error)
                            throw requests.error;
                        friendIds = new Set((friends.data || []).map(function (row) { return String(row.user_a) === String(FX.user.id) ? String(row.user_b) : String(row.user_a); }));
                        pending = new Map();
                        (requests.data || []).forEach(function (row) { return pending.set(String(row.sender_id) === String(FX.user.id) ? String(row.receiver_id) : String(row.sender_id), row); });
                        cleanIds.forEach(function (id) {
                            if (friendIds.has(id))
                                result.set(id, { kind: 'friend' });
                            else if (pending.has(id)) {
                                var request = pending.get(id);
                                result.set(id, { kind: request.sender_id === FX.user.id ? 'sent' : 'received', requestId: request.id });
                            }
                            else
                                result.set(id, { kind: 'none' });
                        });
                        return [2 /*return*/, result];
                }
            });
        });
    }
    function friendButton(id, relationship) {
        var status = (relationship === null || relationship === void 0 ? void 0 : relationship.kind) || 'none';
        if (status === 'friend')
            return '<button class="fx-add-friend is-secondary" type="button" disabled>Friends ✓</button>';
        if (status === 'sent')
            return "<button class=\"fx-add-friend is-secondary\" type=\"button\" data-fx-cancel-request=\"".concat(esc(relationship.requestId), "\" data-fx-target-id=\"").concat(esc(id), "\">Cancel request</button>");
        if (status === 'received')
            return "<button class=\"fx-add-friend\" type=\"button\" data-fx-accept-request=\"".concat(esc(relationship.requestId), "\">Accept</button>");
        return "<button class=\"fx-add-friend\" type=\"button\" data-fx-add-friend=\"".concat(esc(id), "\">Add friend</button>");
    }
    function searchMembers(term) {
        return __awaiter(this, void 0, void 0, function () {
            var pattern, _a, byName, byUsername;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        pattern = likeValue(term);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('profiles').select('id,username,display_name,avatar_path,is_verified,profile_visibility,account_status').eq('account_status', 'active').eq('profile_visibility', 'public').neq('id', FX.user.id).ilike('display_name', pattern).order('display_name').limit(16),
                                FX.client.from('profiles').select('id,username,display_name,avatar_path,is_verified,profile_visibility,account_status').eq('account_status', 'active').eq('profile_visibility', 'public').neq('id', FX.user.id).ilike('username', pattern).order('username').limit(16)
                            ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), byName = _a[0], byUsername = _a[1];
                        if (byName.error)
                            throw byName.error;
                        if (byUsername.error)
                            throw byUsername.error;
                        return [2 /*return*/, __spreadArray([], __read(new Map(__spreadArray(__spreadArray([], __read((byName.data || [])), false), __read((byUsername.data || [])), false).map(function (row) { return [String(row.id), row]; })).values()), false).slice(0, 16)];
                }
            });
        });
    }
    function searchRooms(term) {
        return __awaiter(this, void 0, void 0, function () {
            var pattern, _a, byName, byDescription;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        pattern = likeValue(term);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('rooms').select('id,name,description,category,visibility,status,member_count,created_by,avatar_path').eq('status', 'active').eq('visibility', 'public').ilike('name', pattern).order('member_count', { ascending: false }).limit(12),
                                FX.client.from('rooms').select('id,name,description,category,visibility,status,member_count,created_by,avatar_path').eq('status', 'active').eq('visibility', 'public').ilike('description', pattern).order('member_count', { ascending: false }).limit(12)
                            ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), byName = _a[0], byDescription = _a[1];
                        if (byName.error)
                            throw byName.error;
                        if (byDescription.error)
                            throw byDescription.error;
                        return [2 /*return*/, __spreadArray([], __read(new Map(__spreadArray(__spreadArray([], __read((byName.data || [])), false), __read((byDescription.data || [])), false).map(function (row) { return [String(row.id), row]; })).values()), false).slice(0, 12)];
                }
            });
        });
    }
    function searchPages(term) {
        return __awaiter(this, void 0, void 0, function () {
            var pattern, _a, byName, bySlug;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        pattern = likeValue(term);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').ilike('name', pattern).order('created_at', { ascending: false }).limit(16),
                                FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').ilike('slug', pattern).order('created_at', { ascending: false }).limit(16)
                            ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), byName = _a[0], bySlug = _a[1];
                        if (byName.error)
                            throw byName.error;
                        if (bySlug.error)
                            throw bySlug.error;
                        return [2 /*return*/, __spreadArray([], __read(new Map(__spreadArray(__spreadArray([], __read((byName.data || [])), false), __read((bySlug.data || [])), false).map(function (row) { return [String(row.id), row]; })).values()), false).slice(0, 20)];
                }
            });
        });
    }
    function searchPosts(term_1) {
        return __awaiter(this, arguments, void 0, function (term, onlyReels) {
            var query, _a, data, error;
            if (onlyReels === void 0) { onlyReels = false; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        query = FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,status,created_at').eq('status', 'published').eq('visibility', 'public').ilike('body', likeValue(term)).order('created_at', { ascending: false }).limit(24);
                        if (onlyReels)
                            query = query.eq('media_type', 'video');
                        return [4 /*yield*/, query];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, data || []];
                }
            });
        });
    }
    function searchCreators(term, members, matchingPages) {
        return __awaiter(this, void 0, void 0, function () {
            var memberIds, byOwners;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        memberIds = (members || []).map(function (member) { return member.id; });
                        byOwners = { data: [], error: null };
                        if (!memberIds.length) return [3 /*break*/, 2];
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').in('owner_user_id', memberIds).eq('status', 'active').eq('visibility_mode', 'public').eq('is_primary', true).limit(16)];
                    case 1:
                        byOwners = _a.sent();
                        if (byOwners.error)
                            throw byOwners.error;
                        _a.label = 2;
                    case 2: return [2 /*return*/, __spreadArray([], __read(new Map(__spreadArray(__spreadArray([], __read((matchingPages || []).filter(function (page) { return page.is_primary; })), false), __read((byOwners.data || [])), false).map(function (page) { return [String(page.id), page]; })).values()), false).slice(0, 16)];
                }
            });
        });
    }
    function enrichPosts(posts) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, userIds, pageIds, _a, profiles, pages, mediaResult, reactionResult, commentResult, viewResult, profileMap, pageMap, mediaMap, metric, add, hydrated;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(posts === null || posts === void 0 ? void 0 : posts.length))
                            return [2 /*return*/, []];
                        ids = posts.map(function (post) { return post.id; });
                        userIds = __spreadArray([], __read(new Set(posts.map(function (post) { return post.user_id; }).filter(Boolean))), false);
                        pageIds = __spreadArray([], __read(new Set(posts.map(function (post) { return post.page_id; }).filter(Boolean))), false);
                        return [4 /*yield*/, Promise.all([
                                userIds.length ? fetchProfiles(userIds) : [],
                                pageIds.length ? FX.client.from('frnxup_pages').select('id,name,slug,avatar_path,owner_user_id').in('id', pageIds) : Promise.resolve({ data: [], error: null }),
                                FX.client.from('post_media').select('post_id,media_path,media_type,sort_order').in('post_id', ids).order('sort_order', { ascending: true }),
                                FX.client.from('post_reactions').select('post_id').in('post_id', ids),
                                FX.client.from('post_comments').select('post_id').eq('status', 'published').in('post_id', ids),
                                FX.client.from('frnxup_reel_views').select('post_id').in('post_id', ids)
                            ])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 6]), profiles = _a[0], pages = _a[1], mediaResult = _a[2], reactionResult = _a[3], commentResult = _a[4], viewResult = _a[5];
                        if (pages.error)
                            throw pages.error;
                        if (mediaResult.error)
                            throw mediaResult.error;
                        if (reactionResult.error)
                            throw reactionResult.error;
                        if (commentResult.error)
                            throw commentResult.error;
                        profileMap = byId(profiles);
                        pageMap = byId(pages.data || []);
                        mediaMap = new Map();
                        (mediaResult.data || []).forEach(function (row) { if (!mediaMap.has(row.post_id))
                            mediaMap.set(row.post_id, []); mediaMap.get(row.post_id).push(row); });
                        metric = new Map();
                        add = function (rows, key, weight) { return (rows || []).forEach(function (row) { return metric.set(String(row.post_id), (metric.get(String(row.post_id)) || 0) + weight); }); };
                        add(reactionResult.data, 'post_id', 1);
                        add(commentResult.data, 'post_id', 2);
                        if (!viewResult.error)
                            add(viewResult.data, 'post_id', 0.25);
                        return [4 /*yield*/, Promise.all(posts.map(function (post) { return __awaiter(_this, void 0, void 0, function () {
                                var profile, page, profileIsPublic, media, chosen, _a, avatarUrl, mediaUrl;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            profile = profileMap.get(String(post.user_id));
                                            page = post.page_id ? pageMap.get(String(post.page_id)) : null;
                                            profileIsPublic = (profile === null || profile === void 0 ? void 0 : profile.profile_visibility) === 'public';
                                            media = mediaMap.get(post.id) || [];
                                            chosen = media[0] || (post.media_path ? { media_path: post.media_path, media_type: post.media_type } : null);
                                            return [4 /*yield*/, Promise.all([getMediaUrl((page === null || page === void 0 ? void 0 : page.avatar_path) || (profileIsPublic ? profile === null || profile === void 0 ? void 0 : profile.avatar_path : null)), getMediaUrl(chosen === null || chosen === void 0 ? void 0 : chosen.media_path)])];
                                        case 1:
                                            _a = __read.apply(void 0, [_b.sent(), 2]), avatarUrl = _a[0], mediaUrl = _a[1];
                                            return [2 /*return*/, __assign(__assign({}, post), { author: (page === null || page === void 0 ? void 0 : page.name) || (profileIsPublic ? (profile === null || profile === void 0 ? void 0 : profile.display_name) || (profile === null || profile === void 0 ? void 0 : profile.username) : 'Frnxup member'), handle: profileIsPublic ? (profile === null || profile === void 0 ? void 0 : profile.username) || (page === null || page === void 0 ? void 0 : page.slug) || 'member' : (page === null || page === void 0 ? void 0 : page.slug) || 'member', authorId: post.user_id, authorUrl: page ? "/Pages/view.html?slug=".concat(encodeURIComponent(page.slug)) : (profileIsPublic ? "/Dashboard/profile.html?id=".concat(encodeURIComponent(post.user_id)) : ''), avatarUrl: avatarUrl, mediaType: (chosen === null || chosen === void 0 ? void 0 : chosen.media_type) || post.media_type, mediaUrl: mediaUrl, trendScore: metric.get(String(post.id)) || 0 })];
                                    }
                                });
                            }); }))];
                    case 2:
                        hydrated = _b.sent();
                        return [2 /*return*/, hydrated.sort(function (a, b) { return b.trendScore - a.trendScore || Date.parse(b.created_at) - Date.parse(a.created_at); })];
                }
            });
        });
    }
    function loadRoomMembership(roomRows) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        ids = (roomRows || []).map(function (room) { return room.id; });
                        if (!ids.length)
                            return [2 /*return*/, new Map()];
                        return [4 /*yield*/, FX.client.from('room_members').select('room_id,status').eq('user_id', FX.user.id).in('room_id', ids)];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, new Map((data || []).map(function (row) { return [String(row.room_id), row.status]; }))];
                }
            });
        });
    }
    function loadSupportMembership(pages) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        result = new Map();
                        return [4 /*yield*/, Promise.all((pages || []).map(function (page) { return __awaiter(_this, void 0, void 0, function () {
                                var _a, data, error, error_2;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            _b.trys.push([0, 2, , 3]);
                                            return [4 /*yield*/, FX.client.rpc('frnxup_is_page_follower', { p_page_id: page.id })];
                                        case 1:
                                            _a = _b.sent(), data = _a.data, error = _a.error;
                                            if (error)
                                                throw error;
                                            result.set(String(page.id), !!data);
                                            return [3 /*break*/, 3];
                                        case 2:
                                            error_2 = _b.sent();
                                            console.warn('Creator support status could not be checked:', (error_2 === null || error_2 === void 0 ? void 0 : error_2.message) || error_2);
                                            result.set(String(page.id), false);
                                            return [3 /*break*/, 3];
                                        case 3: return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 1:
                        _a.sent();
                        return [2 /*return*/, result];
                }
            });
        });
    }
    function resultSection(title, key, rows, body) {
        if (!(rows === null || rows === void 0 ? void 0 : rows.length))
            return '';
        return "<section class=\"fx-result-group\" data-result-group=\"".concat(key, "\"><div class=\"fx-result-group-head\"><h2>").concat(title, "</h2><span>").concat(rows.length, " ").concat(rows.length === 1 ? 'result' : 'results', "</span></div><div class=\"fx-result-list\">").concat(body, "</div></section>");
    }
    function renderPeopleResults(rows) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _a, friendState, profileRows, html;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!rows.length)
                            return [2 /*return*/, ''];
                        ids = rows.map(function (row) { return row.id; });
                        return [4 /*yield*/, Promise.all([loadFriendState(ids), Promise.resolve(rows)])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), friendState = _a[0], profileRows = _a[1];
                        return [4 /*yield*/, Promise.all(profileRows.map(function (person) { return __awaiter(_this, void 0, void 0, function () {
                                var image, rel;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, getMediaUrl(person.avatar_path)];
                                        case 1:
                                            image = _a.sent();
                                            rel = friendState.get(String(person.id));
                                            return [2 /*return*/, "<article class=\"fx-result-row\">".concat(avatarMarkup(person, image), "<div class=\"fx-result-copy\"><b>").concat(esc(person.display_name || person.username), "</b><small>@").concat(esc(person.username || 'member'), " ").concat(person.is_verified ? '<span class="fx-verified-mark" title="Verified">✓</span>' : '', "</small></div><div class=\"fx-result-actions\"><a class=\"fx-result-link\" href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(person.id), "\">Profile</a>").concat(friendButton(person.id, rel), "</div></article>")];
                                    }
                                });
                            }); }))];
                    case 2:
                        html = _b.sent();
                        return [2 /*return*/, html.join('')];
                }
            });
        });
    }
    function renderCreatorResults(pages) {
        return __awaiter(this, void 0, void 0, function () {
            var ownerIds, _a, profiles, supported, profileMap, html;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!pages.length)
                            return [2 /*return*/, ''];
                        ownerIds = __spreadArray([], __read(new Set(pages.map(function (page) { return page.owner_user_id; }).filter(Boolean))), false);
                        return [4 /*yield*/, Promise.all([fetchProfiles(ownerIds), loadSupportMembership(pages)])];
                    case 1:
                        _a = __read.apply(void 0, [_b.sent(), 2]), profiles = _a[0], supported = _a[1];
                        profileMap = byId(profiles);
                        return [4 /*yield*/, Promise.all(pages.map(function (page) { return __awaiter(_this, void 0, void 0, function () {
                                var owner, ownerProfileIsPublic, display, image, isOwner, isSupported, count, _a;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            owner = profileMap.get(String(page.owner_user_id)) || {};
                                            ownerProfileIsPublic = owner.profile_visibility === 'public';
                                            display = ownerProfileIsPublic ? owner.display_name || owner.username || page.name : page.name;
                                            return [4 /*yield*/, getMediaUrl(page.avatar_path || (ownerProfileIsPublic ? owner.avatar_path : null))];
                                        case 1:
                                            image = _b.sent();
                                            isOwner = String(page.owner_user_id) === String(FX.user.id);
                                            isSupported = supported.get(String(page.id));
                                            if (!page.follower_count_visible) return [3 /*break*/, 3];
                                            return [4 /*yield*/, FX.client.rpc('frnxup_page_follower_count', { p_page_id: page.id }).then(function (r) { return r.error ? null : r.data; })];
                                        case 2:
                                            _a = _b.sent();
                                            return [3 /*break*/, 4];
                                        case 3:
                                            _a = null;
                                            _b.label = 4;
                                        case 4:
                                            count = _a;
                                            return [2 /*return*/, "<article class=\"fx-result-row\">".concat(avatarMarkup({ name: display }, image), "<div class=\"fx-result-copy\"><b>").concat(esc(display), " <span class=\"fx-creator-label\">\u2726 Frnxup Creator</span></b><small>@").concat(esc(ownerProfileIsPublic ? owner.username || page.slug : page.slug), " \u00B7 ").concat(esc(page.name), "</small>").concat(count !== null && count !== undefined ? "<small>".concat(Number(count).toLocaleString(), " supporters</small>") : '', "</div><div class=\"fx-result-actions\"><a class=\"fx-result-link\" href=\"/Pages/view.html?slug=").concat(encodeURIComponent(page.slug), "\">View</a>").concat(isOwner ? '<button class="fx-support-action" type="button" disabled>Your Page</button>' : "<button class=\"fx-support-action ".concat(isSupported ? 'is-supporting' : '', "\" type=\"button\" data-fx-support-page=\"").concat(esc(page.id), "\" data-fx-supported=\"").concat(isSupported ? '1' : '0', "\">").concat(isSupported ? 'Supporting ✓' : 'Support', "</button>"), "</div></article>")];
                                    }
                                });
                            }); }))];
                    case 2:
                        html = _b.sent();
                        return [2 /*return*/, html.join('')];
                }
            });
        });
    }
    function renderRoomResults(rooms, membership) {
        return __awaiter(this, void 0, void 0, function () {
            var cards;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all(rooms.map(function (room) { return __awaiter(_this, void 0, void 0, function () {
                            var image, status, action;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, getMediaUrl(room.avatar_path)];
                                    case 1:
                                        image = _a.sent();
                                        status = membership.get(String(room.id));
                                        action = "<button class=\"fx-room-action\" type=\"button\" data-fx-join-room=\"".concat(esc(room.id), "\">Join Room</button>");
                                        if (status === 'active')
                                            action = '<button class="fx-room-action is-secondary" type="button" disabled>Joined ✓</button>';
                                        else if (status === 'pending')
                                            action = '<button class="fx-room-action is-secondary" type="button" disabled>Request pending</button>';
                                        else if (status === 'removed' || status === 'banned')
                                            action = '<button class="fx-room-action is-secondary" type="button" disabled>Unavailable</button>';
                                        return [2 /*return*/, "<article class=\"fx-result-row\">".concat(avatarMarkup({ name: room.name }, image), "<div class=\"fx-result-copy\"><b>").concat(esc(room.name), "</b><small>").concat(esc(room.category || 'Community'), " \u00B7 ").concat(Number(room.member_count || 0).toLocaleString(), " members</small><p>").concat(esc(room.description || 'A public Frnxup Room.'), "</p></div><div class=\"fx-result-actions\"><a class=\"fx-result-link\" href=\"/Rooms/view.html?id=").concat(encodeURIComponent(room.id), "\">Open</a>").concat(action, "</div></article>")];
                                }
                            });
                        }); }))];
                    case 1:
                        cards = _a.sent();
                        return [2 /*return*/, cards.join('')];
                }
            });
        });
    }
    function renderPageResults(pages) {
        return __awaiter(this, void 0, void 0, function () {
            var html;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!pages.length)
                            return [2 /*return*/, ''];
                        return [4 /*yield*/, Promise.all(pages.map(function (page) { return __awaiter(_this, void 0, void 0, function () {
                                var image;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, getMediaUrl(page.avatar_path)];
                                        case 1:
                                            image = _a.sent();
                                            return [2 /*return*/, "<article class=\"fx-result-row\">".concat(avatarMarkup({ name: page.name }, image), "<div class=\"fx-result-copy\"><b>").concat(esc(page.name), "</b><small>").concat(esc(page.category || 'Frnxup Page'), " \u00B7 /").concat(esc(page.slug), "</small><p>").concat(esc(page.about || 'Discover this Frnxup Page.'), "</p></div><div class=\"fx-result-actions\"><a class=\"fx-result-link\" href=\"/Pages/view.html?slug=").concat(encodeURIComponent(page.slug), "\">Open Page</a></div></article>")];
                                    }
                                });
                            }); }))];
                    case 1:
                        html = _a.sent();
                        return [2 /*return*/, html.join('')];
                }
            });
        });
    }
    function renderPostCards(posts, kind) {
        return posts.map(function (post, index) {
            var isReel = kind === 'reels' || post.mediaType === 'video';
            var link = isReel ? "/Reels/index.html?post=".concat(encodeURIComponent(post.id)) : "/index.html#fx-post-".concat(encodeURIComponent(post.id));
            var thumb = post.mediaUrl ? (isReel ? "<video src=\"".concat(esc(post.mediaUrl), "\" muted playsinline preload=\"metadata\"></video>") : "<img src=\"".concat(esc(post.mediaUrl), "\" alt=\"\" loading=\"lazy\" decoding=\"async\">")) : '';
            var media = post.mediaType ? "<a class=\"fx-search-media-thumb\" href=\"".concat(link, "\" aria-label=\"Open ").concat(isReel ? 'Reel' : 'post', "\">").concat(thumb, "<span class=\"fx-search-play\">").concat(isReel ? '▶' : '↗', "</span><span class=\"fx-search-rank\">").concat(index < 3 ? "#".concat(index + 1, " Trending") : (isReel ? 'Reel' : 'Post'), "</span></a>") : '';
            var copy = "<div class=\"fx-search-card-copy\"><b>".concat(esc(post.author)).concat(isReel ? ' · Reel' : '', "</b><small>").concat(esc(post.handle.startsWith('@') ? post.handle : "@".concat(post.handle)), " \u00B7 ").concat(new Date(post.created_at).toLocaleDateString(), "</small><p>").concat(esc(post.body || (isReel ? 'Watch this trending Reel.' : 'Shared with the Frnxup community.')), "</p><a class=\"fx-search-post-open\" href=\"").concat(link, "\">").concat(isReel ? 'Watch Reel' : 'Open post', " \u2197</a></div>");
            if (media)
                return "<article class=\"fx-search-media-card\">".concat(media).concat(copy, "</article>");
            return "<article class=\"fx-search-post-card\">".concat(copy, "</article>");
        }).join('');
    }
    function renderResultGroups(data) {
        var groups = [];
        var category = state.category;
        if (category === 'all' || category === 'friends')
            groups.push(resultSection('Friends', 'friends', data.people, data.peopleHtml));
        if (category === 'all' || category === 'rooms')
            groups.push(resultSection('Rooms', 'rooms', data.rooms, data.roomsHtml));
        if (category === 'all' || category === 'creators')
            groups.push(resultSection('Frnxup Creators', 'creators', data.creators, data.creatorsHtml));
        if (category === 'all' || category === 'reels')
            groups.push(resultSection('Trending Reels', 'reels', data.reels, renderPostCards(data.reels, 'reels')));
        if (category === 'all' || category === 'content')
            groups.push(resultSection('Content', 'content', data.content, renderPostCards(data.content, 'content')));
        if (category === 'all' || category === 'pages')
            groups.push(resultSection('Pages', 'pages', data.pages, data.pagesHtml));
        var visible = groups.filter(Boolean).join('');
        $('fx-search-result-groups').innerHTML = visible || '<div class="fx-search-empty">No matches found. Try a different name, Room, creator or topic.</div>';
        $('fx-results-title').textContent = state.term ? "Results for \u201C".concat(state.term, "\u201D") : "Explore ".concat(category === 'all' ? 'Frnxup' : category === 'creators' ? 'Frnxup Creators' : category);
        $('fx-results-subtitle').textContent = state.term ? (category === 'all' ? 'Friends, Rooms, Creators, Reels, content and Pages matching your search.' : "Showing ".concat(category, " results matching your search.")) : 'Discover public people, communities and content across Frnxup.';
    }
    function runSearch(term_1) {
        return __awaiter(this, arguments, void 0, function (term, category) {
            var clean, viewId, needPeople, _a, people, rooms, pages, posts, creators, _b, reels, content, _c, roomMembership, enhancedPosts, finalReels, finalContent, _d, peopleHtml, creatorsHtml, pagesHtml, _e, error_3;
            var _f;
            if (category === void 0) { category = state.category; }
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        clean = term.trim();
                        if (clean.length < 2) {
                            state.viewId += 1;
                            state.term = '';
                            state.results = null;
                            setSearchBusy(false);
                            setHomeVisible(true);
                            return [2 /*return*/];
                        }
                        viewId = ++state.viewId;
                        state.term = clean;
                        state.category = category;
                        syncCategoryUI();
                        input.placeholder = categoryPlaceholder(category);
                        setHomeVisible(false);
                        setSearchBusy(true);
                        $('fx-search-result-groups').innerHTML = '<div class="fx-search-loading">Searching Frnxup…</div>';
                        _g.label = 1;
                    case 1:
                        _g.trys.push([1, 9, 10, 11]);
                        needPeople = category === 'all' || category === 'friends' || category === 'creators';
                        return [4 /*yield*/, Promise.all([
                                needPeople ? searchMembers(clean) : Promise.resolve([]),
                                category === 'all' || category === 'rooms' ? searchRooms(clean) : Promise.resolve([]),
                                category === 'all' || category === 'pages' || category === 'creators' ? searchPages(clean) : Promise.resolve([]),
                                category === 'all' || category === 'reels' || category === 'content' ? searchPosts(clean) : Promise.resolve([])
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_g.sent(), 4]), people = _a[0], rooms = _a[1], pages = _a[2], posts = _a[3];
                        if (!(category === 'all' || category === 'creators')) return [3 /*break*/, 4];
                        return [4 /*yield*/, searchCreators(clean, people, pages)];
                    case 3:
                        _b = _g.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _b = [];
                        _g.label = 5;
                    case 5:
                        creators = _b;
                        reels = posts.filter(function (post) { return post.media_type === 'video'; });
                        content = posts.filter(function (post) { return post.media_type !== 'video'; });
                        return [4 /*yield*/, Promise.all([
                                rooms.length ? loadRoomMembership(rooms) : new Map(),
                                (reels.length || content.length) ? enrichPosts(__spreadArray(__spreadArray([], __read(reels), false), __read(content), false)) : []
                            ])];
                    case 6:
                        _c = __read.apply(void 0, [_g.sent(), 2]), roomMembership = _c[0], enhancedPosts = _c[1];
                        finalReels = enhancedPosts.filter(function (post) { return post.mediaType === 'video'; }).slice(0, 8);
                        finalContent = enhancedPosts.filter(function (post) { return post.mediaType !== 'video'; }).slice(0, 8);
                        return [4 /*yield*/, Promise.all([
                                renderPeopleResults(people),
                                renderCreatorResults(creators),
                                renderPageResults(pages)
                            ])];
                    case 7:
                        _d = __read.apply(void 0, [_g.sent(), 3]), peopleHtml = _d[0], creatorsHtml = _d[1], pagesHtml = _d[2];
                        if (viewId !== state.viewId)
                            return [2 /*return*/];
                        _e = state;
                        _f = {
                            people: people,
                            rooms: rooms,
                            pages: pages,
                            creators: creators,
                            reels: finalReels, content: finalContent,
                            peopleHtml: peopleHtml,
                            creatorsHtml: creatorsHtml,
                            pagesHtml: pagesHtml
                        };
                        return [4 /*yield*/, renderRoomResults(rooms, roomMembership)];
                    case 8:
                        _e.results = (_f.roomsHtml = _g.sent(),
                            _f);
                        renderResultGroups(state.results);
                        saveRecent(clean);
                        return [3 /*break*/, 11];
                    case 9:
                        error_3 = _g.sent();
                        if (viewId !== state.viewId)
                            return [2 /*return*/];
                        console.error('Frnxup search failed:', error_3);
                        $('fx-search-result-groups').innerHTML = "<div class=\"fx-search-error\">Search could not be completed. ".concat(esc((error_3 === null || error_3 === void 0 ? void 0 : error_3.message) || 'Please check your connection and try again.'), "</div>");
                        return [3 /*break*/, 11];
                    case 10:
                        if (viewId === state.viewId)
                            setSearchBusy(false);
                        return [7 /*endfinally*/];
                    case 11: return [2 /*return*/];
                }
            });
        });
    }
    function browseCategory(category) {
        return __awaiter(this, void 0, void 0, function () {
            var viewId, blank, _a, data, error, profiles, profileMap_1, _b, _c, data, error, _d, _e, _f, _g, data, error, _h, _j, data, error, _k, error_4;
            return __generator(this, function (_l) {
                switch (_l.label) {
                    case 0:
                        viewId = ++state.viewId;
                        setSearchBusy(false);
                        state.category = category;
                        state.term = '';
                        setHomeVisible(false);
                        $('fx-results-title').textContent = category === 'all' ? 'Explore Frnxup' : "Explore ".concat(category === 'creators' ? 'Frnxup Creators' : category);
                        $('fx-results-subtitle').textContent = 'Discover public people, communities and content across Frnxup.';
                        $('fx-search-result-groups').innerHTML = '<div class="fx-search-loading">Loading discoveries…</div>';
                        syncCategoryUI();
                        _l.label = 1;
                    case 1:
                        _l.trys.push([1, 17, , 18]);
                        blank = { people: [], rooms: [], pages: [], creators: [], reels: [], content: [], peopleHtml: '', creatorsHtml: '', pagesHtml: '', roomsHtml: '' };
                        if (category === 'all') {
                            if (viewId === state.viewId)
                                setHomeVisible(true);
                            return [2 /*return*/];
                        }
                        if (!(category === 'reels' || category === 'content')) return [3 /*break*/, 2];
                        blank[category] = state.trending[category] || [];
                        return [3 /*break*/, 16];
                    case 2:
                        if (!(category === 'friends')) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.rpc('frnxup_friend_suggestions', { p_limit: 20 })];
                    case 3:
                        _a = _l.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, fetchProfiles((data || []).map(function (item) { return item.id; }))];
                    case 4:
                        profiles = _l.sent();
                        profileMap_1 = byId(profiles);
                        blank.people = (data || []).map(function (item) { return (__assign(__assign({}, item), (profileMap_1.get(String(item.id)) || {}))); }).filter(function (item) { return String(item.id) !== String(FX.user.id); });
                        _b = blank;
                        return [4 /*yield*/, renderPeopleResults(blank.people)];
                    case 5:
                        _b.peopleHtml = _l.sent();
                        return [3 /*break*/, 16];
                    case 6:
                        if (!(category === 'rooms')) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.from('rooms').select('id,name,description,category,visibility,status,member_count,created_by,avatar_path').eq('status', 'active').eq('visibility', 'public').order('member_count', { ascending: false }).limit(20)];
                    case 7:
                        _c = _l.sent(), data = _c.data, error = _c.error;
                        if (error)
                            throw error;
                        blank.rooms = data || [];
                        _d = blank;
                        _e = renderRoomResults;
                        _f = [blank.rooms];
                        return [4 /*yield*/, loadRoomMembership(blank.rooms)];
                    case 8: return [4 /*yield*/, _e.apply(void 0, _f.concat([_l.sent()]))];
                    case 9:
                        _d.roomsHtml = _l.sent();
                        return [3 /*break*/, 16];
                    case 10:
                        if (!(category === 'creators')) return [3 /*break*/, 13];
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').eq('is_primary', true).order('created_at', { ascending: false }).limit(20)];
                    case 11:
                        _g = _l.sent(), data = _g.data, error = _g.error;
                        if (error)
                            throw error;
                        blank.creators = data || [];
                        _h = blank;
                        return [4 /*yield*/, renderCreatorResults(blank.creators)];
                    case 12:
                        _h.creatorsHtml = _l.sent();
                        return [3 /*break*/, 16];
                    case 13:
                        if (!(category === 'pages')) return [3 /*break*/, 16];
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,owner_user_id,name,slug,category,about,avatar_path,status,visibility_mode,is_primary,follower_count_visible').eq('status', 'active').eq('visibility_mode', 'public').order('created_at', { ascending: false }).limit(20)];
                    case 14:
                        _j = _l.sent(), data = _j.data, error = _j.error;
                        if (error)
                            throw error;
                        blank.pages = data || [];
                        _k = blank;
                        return [4 /*yield*/, renderPageResults(blank.pages)];
                    case 15:
                        _k.pagesHtml = _l.sent();
                        _l.label = 16;
                    case 16:
                        if (viewId !== state.viewId)
                            return [2 /*return*/];
                        state.results = blank;
                        renderResultGroups(blank);
                        return [3 /*break*/, 18];
                    case 17:
                        error_4 = _l.sent();
                        if (viewId !== state.viewId)
                            return [2 /*return*/];
                        console.error('Frnxup category discovery failed:', error_4);
                        $('fx-search-result-groups').innerHTML = "<div class=\"fx-search-error\">This category could not be loaded. ".concat(esc((error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || 'Please try again.'), "</div>");
                        return [3 /*break*/, 18];
                    case 18: return [2 /*return*/];
                }
            });
        });
    }
    function loadTrending() {
        return __awaiter(this, void 0, void 0, function () {
            var cutoff, _a, data, error, rows, reels, content, _b, enrichedReels, enrichedContent, topReels, topContent, tagCounts, topics;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
                        return [4 /*yield*/, FX.client.from('posts').select('id,user_id,page_id,body,media_path,media_type,visibility,status,created_at').eq('status', 'published').eq('visibility', 'public').gte('created_at', cutoff).order('created_at', { ascending: false }).limit(50)];
                    case 1:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        rows = data || [];
                        reels = rows.filter(function (post) { return post.media_type === 'video'; });
                        content = rows.filter(function (post) { return post.media_type !== 'video'; });
                        return [4 /*yield*/, Promise.all([
                                reels.length ? enrichPosts(reels) : [],
                                content.length ? enrichPosts(content) : []
                            ])];
                    case 2:
                        _b = __read.apply(void 0, [_c.sent(), 2]), enrichedReels = _b[0], enrichedContent = _b[1];
                        topReels = enrichedReels.slice(0, 8);
                        topContent = enrichedContent.slice(0, 6);
                        state.trending = { reels: topReels, content: topContent };
                        $('fx-trending-reels').innerHTML = topReels.length ? renderPostCards(topReels, 'reels') : '<div class="fx-search-empty">Trending Reels will appear here as your community shares more videos.</div>';
                        $('fx-trending-content').innerHTML = topContent.length ? renderPostCards(topContent, 'content') : '<div class="fx-search-empty">Trending content from your community will appear here.</div>';
                        tagCounts = new Map();
                        rows.forEach(function (post) { return (String(post.body || '').match(/#[\p{L}\p{N}_]{2,30}/gu) || []).forEach(function (tag) { return tagCounts.set(tag.toLowerCase(), (tagCounts.get(tag.toLowerCase()) || 0) + 1); }); });
                        topics = __spreadArray([], __read(tagCounts.entries()), false).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
                        $('fx-trending-topics').innerHTML = topics.length ? topics.map(function (_a) {
                            var _b = __read(_a, 1), tag = _b[0];
                            return "<button class=\"fx-trending-topic\" type=\"button\" data-search-topic=\"".concat(esc(tag), "\"># ").concat(esc(tag.slice(1)), "</button>");
                        }).join('') : '<span class="fx-topic-placeholder">Popular topics from public posts will appear here.</span>';
                        return [2 /*return*/];
                }
            });
        });
    }
    function changeSupport(button) {
        return __awaiter(this, void 0, void 0, function () {
            var pageId, isSupported, result, _a, error_5;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        pageId = button.dataset.fxSupportPage;
                        isSupported = button.dataset.fxSupported === '1';
                        button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, 7, 8]);
                        if (!isSupported) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('frnxup_page_followers').delete().eq('page_id', pageId).eq('user_id', FX.user.id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('frnxup_page_followers').upsert({ page_id: pageId, user_id: FX.user.id }, { onConflict: 'page_id,user_id', ignoreDuplicates: true })];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error)
                            throw result.error;
                        button.dataset.fxSupported = isSupported ? '0' : '1';
                        button.classList.toggle('is-supporting', !isSupported);
                        button.textContent = isSupported ? 'Support' : 'Supporting ✓';
                        notify(isSupported ? 'You stopped supporting this Frnxup Creator.' : 'You are now supporting this Frnxup Creator.');
                        return [3 /*break*/, 8];
                    case 6:
                        error_5 = _b.sent();
                        notify((error_5 === null || error_5 === void 0 ? void 0 : error_5.message) || 'Could not update your support. Please try again.');
                        return [3 /*break*/, 8];
                    case 7:
                        button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function handleAction(event) {
        return __awaiter(this, void 0, void 0, function () {
            var button, nextCategory, _a, data, error, error_6, error, error_7, error, error_8, roomId, _b, data, error, status, error_9;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        button = event.target.closest('button');
                        if (!button)
                            return [2 /*return*/];
                        if (!(button.dataset.useRecent !== undefined)) return [3 /*break*/, 2];
                        input.value = button.dataset.useRecent;
                        setClearVisibility();
                        return [4 /*yield*/, runSearch(input.value, 'all')];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                    case 2:
                        if (button.dataset.removeRecent !== undefined) {
                            writeRecent(readRecent().filter(function (value) { return value !== button.dataset.removeRecent; }));
                            renderRecent();
                            return [2 /*return*/];
                        }
                        if (!(button.dataset.searchTopic !== undefined)) return [3 /*break*/, 4];
                        input.value = button.dataset.searchTopic;
                        setClearVisibility();
                        return [4 /*yield*/, runSearch(input.value, 'all')];
                    case 3:
                        _c.sent();
                        return [2 /*return*/];
                    case 4:
                        if (!(button.dataset.searchShortcut || button.dataset.openCategory)) return [3 /*break*/, 9];
                        nextCategory = button.dataset.searchShortcut || button.dataset.openCategory;
                        state.category = nextCategory;
                        syncCategoryUI();
                        input.placeholder = categoryPlaceholder(nextCategory);
                        if (!state.term) return [3 /*break*/, 6];
                        return [4 /*yield*/, runSearch(state.term, nextCategory)];
                    case 5:
                        _c.sent();
                        return [3 /*break*/, 8];
                    case 6: return [4 /*yield*/, browseCategory(nextCategory)];
                    case 7:
                        _c.sent();
                        _c.label = 8;
                    case 8: return [2 /*return*/];
                    case 9:
                        if (!button.dataset.fxSupportPage) return [3 /*break*/, 11];
                        return [4 /*yield*/, changeSupport(button)];
                    case 10:
                        _c.sent();
                        return [2 /*return*/];
                    case 11:
                        if (!button.dataset.fxAddFriend) return [3 /*break*/, 16];
                        button.disabled = true;
                        _c.label = 12;
                    case 12:
                        _c.trys.push([12, 14, , 15]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_send_friend_request', { p_receiver_id: button.dataset.fxAddFriend })];
                    case 13:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        if (!data)
                            throw new Error('The friend request could not be confirmed.');
                        button.textContent = 'Cancel request';
                        button.dataset.fxCancelRequest = data;
                        button.dataset.fxTargetId = button.dataset.fxAddFriend;
                        delete button.dataset.fxAddFriend;
                        button.classList.add('is-secondary');
                        notify('Friend request sent.');
                        return [3 /*break*/, 15];
                    case 14:
                        error_6 = _c.sent();
                        button.disabled = false;
                        notify((error_6 === null || error_6 === void 0 ? void 0 : error_6.message) || 'Could not send friend request.');
                        return [3 /*break*/, 15];
                    case 15: return [2 /*return*/];
                    case 16:
                        if (!button.dataset.fxAcceptRequest) return [3 /*break*/, 21];
                        button.disabled = true;
                        _c.label = 17;
                    case 17:
                        _c.trys.push([17, 19, , 20]);
                        return [4 /*yield*/, FX.client.rpc('respond_friend_request', { p_request_id: button.dataset.fxAcceptRequest, p_accept: true })];
                    case 18:
                        error = (_c.sent()).error;
                        if (error)
                            throw error;
                        button.textContent = 'Friends ✓';
                        button.disabled = true;
                        button.removeAttribute('data-fx-accept-request');
                        button.classList.add('is-secondary');
                        notify('Friend request accepted.');
                        return [3 /*break*/, 20];
                    case 19:
                        error_7 = _c.sent();
                        button.disabled = false;
                        notify((error_7 === null || error_7 === void 0 ? void 0 : error_7.message) || 'Could not accept the request.');
                        return [3 /*break*/, 20];
                    case 20: return [2 /*return*/];
                    case 21:
                        if (!button.dataset.fxCancelRequest) return [3 /*break*/, 26];
                        button.disabled = true;
                        _c.label = 22;
                    case 22:
                        _c.trys.push([22, 24, , 25]);
                        return [4 /*yield*/, FX.client.from('friend_requests').delete().eq('id', button.dataset.fxCancelRequest).eq('sender_id', FX.user.id)];
                    case 23:
                        error = (_c.sent()).error;
                        if (error)
                            throw error;
                        button.textContent = 'Add friend';
                        button.dataset.fxAddFriend = button.dataset.fxTargetId || '';
                        if (!button.dataset.fxAddFriend) {
                            button.textContent = 'Request cancelled';
                            button.disabled = true;
                        }
                        delete button.dataset.fxCancelRequest;
                        button.classList.remove('is-secondary');
                        notify('Friend request cancelled.');
                        return [3 /*break*/, 25];
                    case 24:
                        error_8 = _c.sent();
                        button.disabled = false;
                        notify((error_8 === null || error_8 === void 0 ? void 0 : error_8.message) || 'Could not cancel request.');
                        return [3 /*break*/, 25];
                    case 25: return [2 /*return*/];
                    case 26:
                        if (!button.dataset.fxJoinRoom) return [3 /*break*/, 30];
                        roomId = button.dataset.fxJoinRoom;
                        button.disabled = true;
                        button.textContent = 'Joining…';
                        _c.label = 27;
                    case 27:
                        _c.trys.push([27, 29, , 30]);
                        return [4 /*yield*/, FX.client.rpc('join_room', { p_room_id: roomId })];
                    case 28:
                        _b = _c.sent(), data = _b.data, error = _b.error;
                        if (error)
                            throw error;
                        status = String(data || '').toLowerCase();
                        if (status === 'active') {
                            button.textContent = 'Joined ✓';
                            notify('You have joined this Room.');
                        }
                        else if (status === 'pending') {
                            button.textContent = 'Request pending';
                            notify('Your request has been sent to the Room moderators.');
                        }
                        else
                            throw new Error('Frnxup could not confirm your Room request.');
                        button.classList.add('is-secondary');
                        return [3 /*break*/, 30];
                    case 29:
                        error_9 = _c.sent();
                        button.disabled = false;
                        button.textContent = 'Join Room';
                        notify((error_9 === null || error_9 === void 0 ? void 0 : error_9.message) || 'Could not join this Room.');
                        return [3 /*break*/, 30];
                    case 30: return [2 /*return*/];
                }
            });
        });
    }
    function attachEvents() {
        $('fx-search-form').addEventListener('submit', function (event) { event.preventDefault(); if (input.value.trim().length >= 2)
            runSearch(input.value, state.category); });
        $('fx-search-submit').addEventListener('click', function () { if (input.value.trim().length >= 2)
            runSearch(input.value, state.category);
        else
            input.focus(); });
        input.addEventListener('input', function () {
            state.viewId += 1;
            setSearchBusy(false);
            setClearVisibility();
            clearTimeout(state.debounce);
            var term = input.value.trim();
            if (term.length < 2) {
                state.viewId += 1;
                state.term = '';
                setSearchBusy(false);
                setHomeVisible(true);
                return;
            }
            state.debounce = setTimeout(function () { return runSearch(term, state.category); }, 320);
        });
        $('fx-search-clear').addEventListener('click', function () { state.viewId += 1; input.value = ''; setClearVisibility(); state.term = ''; state.results = null; state.category = 'all'; setSearchBusy(false); syncCategoryUI(); input.placeholder = categoryPlaceholder('all'); setHomeVisible(true); input.focus(); });
        $('fx-clear-recent').addEventListener('click', function () { writeRecent([]); renderRecent(); });
        $('fx-recent-list').addEventListener('click', handleAction);
        $('fx-trending-topics').addEventListener('click', handleAction);
        $('fx-search-home').addEventListener('click', handleAction);
        $('fx-search-result-groups').addEventListener('click', handleAction);
        $('fx-search-filters').addEventListener('click', function (event) {
            var button = event.target.closest('[data-search-filter]');
            if (!button)
                return;
            state.category = button.dataset.searchFilter;
            syncCategoryUI();
            input.placeholder = categoryPlaceholder(state.category);
            if (state.term)
                runSearch(state.term, state.category);
            else
                browseCategory(state.category);
        });
    }
    function start() {
        return __awaiter(this, void 0, void 0, function () {
            var _a, next, startupResults, params, initialQuery, requestedType, validTypes, error_10;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (!((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client) || !((_c = window.FX) === null || _c === void 0 ? void 0 : _c.loadUser)) {
                            $('fx-circle-suggestions').innerHTML = '<div class="fx-search-error">Frnxup could not connect. Refresh this page to try again.</div>';
                            return [2 /*return*/];
                        }
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 6, , 7]);
                        _a = state;
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        _a.user = _e.sent();
                        if (!state.user) {
                            next = location.pathname + location.search + location.hash;
                            location.replace("/Auth/index.html?next=".concat(encodeURIComponent(next)));
                            return [2 /*return*/];
                        }
                        attachEvents();
                        syncCategoryUI();
                        input.placeholder = categoryPlaceholder('all');
                        renderRecent();
                        setClearVisibility();
                        return [4 /*yield*/, Promise.allSettled([loadCircleSuggestions(), loadTrending()])];
                    case 3:
                        startupResults = _e.sent();
                        if (startupResults[1].status === 'rejected') {
                            console.warn('Trending discovery could not be loaded:', ((_d = startupResults[1].reason) === null || _d === void 0 ? void 0 : _d.message) || startupResults[1].reason);
                            $('fx-trending-reels').innerHTML = '<div class="fx-search-error">Trending Reels are temporarily unavailable. Please try again later.</div>';
                            $('fx-trending-content').innerHTML = '<div class="fx-search-error">Trending content is temporarily unavailable. Please try again later.</div>';
                            $('fx-trending-topics').innerHTML = '<span class="fx-topic-placeholder">Trending topics are temporarily unavailable.</span>';
                        }
                        params = new URLSearchParams(location.search);
                        initialQuery = params.get('q');
                        requestedType = params.get('type');
                        validTypes = ['all', 'friends', 'rooms', 'creators', 'reels', 'content', 'pages'];
                        if (!initialQuery) return [3 /*break*/, 5];
                        input.value = initialQuery;
                        setClearVisibility();
                        return [4 /*yield*/, runSearch(initialQuery, validTypes.includes(requestedType) ? requestedType : 'all')];
                    case 4:
                        _e.sent();
                        _e.label = 5;
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_10 = _e.sent();
                        console.error('Search page startup failed:', error_10);
                        $('fx-search-home').innerHTML = "<div class=\"fx-search-error\">The Search page could not be loaded. ".concat(esc((error_10 === null || error_10 === void 0 ? void 0 : error_10.message) || 'Please refresh and try again.'), "</div>");
                        return [3 /*break*/, 7];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', start, { once: true });
    else
        start();
})();
