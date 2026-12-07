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
/* Frnxup's connected four-action post bar: Like, Comment, Save and Share. */
(function () {
    'use strict';
    var esc = function (value) { return String(value !== null && value !== void 0 ? value : '').replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); }); };
    var count = function (value) {
        var n = Math.max(0, Number(value) || 0);
        if (n >= 1000000)
            return "".concat((n / 1000000).toFixed(1).replace(/\.0$/, ''), "M");
        if (n >= 1000)
            return "".concat((n / 1000).toFixed(1).replace(/\.0$/, ''), "K");
        return String(n);
    };
    var icons = {
        like: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10h4Zm0 10h10.2a2 2 0 0 0 1.95-1.55l1.5-6.5A2 2 0 0 0 18.7 9H14l.7-3.2A2.3 2.3 0 0 0 12.45 3L7 10v10Z"/></svg>',
        comment: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 8.8 8.8 0 0 1-4.1-1l-4.4 1 1.1-4.1a8.5 8.5 0 1 1 15.9-4.4Z"/></svg>',
        save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.75h12a1 1 0 0 1 1 1v16l-7-4.5-7 4.5v-16a1 1 0 0 1 1-1Z"/></svg>',
        share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4.5 21 11l-7 6.5v-4c-5.1 0-8.1 1.7-10 5.5.4-6.7 3.5-10 10-10V4.5Z"/></svg>'
    };
    function normalizeCounts(row) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        if (row === void 0) { row = {}; }
        return {
            likes: Number((_b = (_a = row.likes_count) !== null && _a !== void 0 ? _a : row.likes) !== null && _b !== void 0 ? _b : 0),
            comments: Number((_d = (_c = row.comments_count) !== null && _c !== void 0 ? _c : row.comments) !== null && _d !== void 0 ? _d : 0),
            saves: Number((_f = (_e = row.saves_count) !== null && _e !== void 0 ? _e : row.saves) !== null && _f !== void 0 ? _f : 0),
            shares: Number((_h = (_g = row.shares_count) !== null && _g !== void 0 ? _g : row.shares) !== null && _h !== void 0 ? _h : 0),
            liked: Boolean((_j = row.user_liked) !== null && _j !== void 0 ? _j : row.liked),
            saved: Boolean((_k = row.user_saved) !== null && _k !== void 0 ? _k : row.saved)
        };
    }
    function loadCounts(postIds) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _a, data, error, error_1;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        ids = __spreadArray([], __read(new Set((postIds || []).filter(Boolean))), false);
                        if (!ids.length || !((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client))
                            return [2 /*return*/, new Map()];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_post_action_counts', { p_post_ids: ids })];
                    case 2:
                        _a = _c.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, new Map((data || []).map(function (row) { return [row.post_id, normalizeCounts(row)]; }))];
                    case 3:
                        error_1 = _c.sent();
                        console.warn('Frnxup post action counts are unavailable:', error_1.message || error_1);
                        return [2 /*return*/, new Map()];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function loadRoomCounts(messageIds) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _a, data, error, error_2;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        ids = __spreadArray([], __read(new Set((messageIds || []).filter(Boolean))), false);
                        if (!ids.length || !((_b = window.FX) === null || _b === void 0 ? void 0 : _b.client) || !((_c = window.FX) === null || _c === void 0 ? void 0 : _c.user))
                            return [2 /*return*/, new Map()];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, FX.client.rpc('frnxup_room_message_action_counts', { p_message_ids: ids })];
                    case 2:
                        _a = _d.sent(), data = _a.data, error = _a.error;
                        if (error)
                            throw error;
                        return [2 /*return*/, new Map((data || []).map(function (row) { return [row.message_id, normalizeCounts(row)]; }))];
                    case 3:
                        error_2 = _d.sent();
                        console.warn('Frnxup Room action counts are unavailable:', error_2.message || error_2);
                        return [2 /*return*/, new Map()];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function actionButton(kind, value, label, active, dataAttributes) {
        if (active === void 0) { active = false; }
        if (dataAttributes === void 0) { dataAttributes = ''; }
        return "<button type=\"button\" class=\"fx-post-action-button fx-post-action-".concat(kind).concat(active ? ' active' : '', "\" ").concat(dataAttributes, " aria-label=\"").concat(label, ", ").concat(count(value), "\" title=\"").concat(label, "\" aria-pressed=\"").concat(active ? 'true' : 'false', "\">").concat(icons[kind], "<b data-fx-action-count=\"").concat(kind, "\">").concat(count(value), "</b></button>");
    }
    function markup(postId, reactionRows, commentCount, actionCounts, commentsEnabled) {
        var _a;
        if (reactionRows === void 0) { reactionRows = []; }
        if (commentCount === void 0) { commentCount = 0; }
        if (actionCounts === void 0) { actionCounts = {}; }
        if (commentsEnabled === void 0) { commentsEnabled = true; }
        var own = ((_a = (reactionRows || []).find(function (row) { var _a, _b; return row.user_id === ((_b = (_a = window.FX) === null || _a === void 0 ? void 0 : _a.user) === null || _b === void 0 ? void 0 : _b.id); })) === null || _a === void 0 ? void 0 : _a.reaction) || '';
        var stats = normalizeCounts(actionCounts);
        var likes = actionCounts.likes_count != null || actionCounts.likes != null ? stats.likes : (reactionRows || []).length;
        var isLiked = stats.liked || !!own;
        var comments = actionCounts.comments_count != null || actionCounts.comments != null ? stats.comments : Number(commentCount || 0);
        return "<div class=\"post-actions fx-post-actions-v4\" data-fx-action-post=\"".concat(esc(postId), "\" role=\"group\" aria-label=\"Post actions\">\n      ").concat(actionButton('like', likes, 'Like', isLiked, "data-fx-post-reaction-button=\"".concat(esc(postId), "\"")), "\n      <button type=\"button\" class=\"fx-post-action-button fx-post-action-comment").concat(commentsEnabled ? '' : ' is-disabled', "\" ").concat(commentsEnabled ? "data-comment=\"".concat(esc(postId), "\"") : 'disabled', " aria-label=\"").concat(commentsEnabled ? "Comments, ".concat(count(comments)) : 'Comments are turned off', "\" title=\"").concat(commentsEnabled ? 'Comments' : 'Comments are off', "\" aria-disabled=\"").concat(commentsEnabled ? 'false' : 'true', "\">").concat(icons.comment, "<b data-fx-action-count=\"comment\">").concat(commentsEnabled ? count(comments) : 'Off', "</b></button>\n      ").concat(actionButton('save', stats.saves, 'Save', stats.saved, "data-fx-save-button=\"".concat(esc(postId), "\"")), "\n      ").concat(actionButton('share', stats.shares, 'Share', false, "data-fx-share-button=\"".concat(esc(postId), "\"")), "\n    </div>");
    }
    function roomMarkup(messageId, roomId, actionCounts) {
        if (actionCounts === void 0) { actionCounts = {}; }
        var stats = normalizeCounts(actionCounts);
        return "<div class=\"post-actions fx-post-actions-v4 fx-room-post-actions\" data-fx-room-action-message=\"".concat(esc(messageId), "\" data-fx-room-id=\"").concat(esc(roomId), "\" role=\"group\" aria-label=\"Room message actions\">\n      ").concat(actionButton('like', stats.likes, 'Like', stats.liked, "data-fx-room-like=\"".concat(esc(messageId), "\"")), "\n      <button type=\"button\" class=\"fx-post-action-button fx-post-action-comment\" data-room-comment=\"").concat(esc(messageId), "\" aria-label=\"Comments, ").concat(count(stats.comments), "\" title=\"Comments\">").concat(icons.comment, "<b data-fx-action-count=\"comment\">").concat(count(stats.comments), "</b></button>\n      ").concat(actionButton('save', stats.saves, 'Save', stats.saved, "data-fx-room-save=\"".concat(esc(messageId), "\"")), "\n      ").concat(actionButton('share', stats.shares, 'Share', false, "data-fx-room-share=\"".concat(esc(messageId), "\"")), "\n    </div>");
    }
    function setCount(host, key, value) {
        var node = host === null || host === void 0 ? void 0 : host.querySelector("[data-fx-action-count=\"".concat(key, "\"]"));
        if (node)
            node.textContent = count(value);
        var button = node === null || node === void 0 ? void 0 : node.closest('button');
        if (button) {
            if (key === 'comment' && button.classList.contains('is-disabled')) {
                if (node)
                    node.textContent = 'Off';
                button.setAttribute('aria-label', 'Comments are turned off');
                button.title = 'Comments are off';
                return;
            }
            var label = key === 'comment' ? 'Comments' : key[0].toUpperCase() + key.slice(1);
            button.setAttribute('aria-label', "".concat(label, ", ").concat(count(value)));
        }
    }
    function refreshCard(postId) {
        return __awaiter(this, void 0, void 0, function () {
            var counts, card, stats;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, loadCounts([postId])];
                    case 1:
                        counts = _e.sent();
                        card = document.querySelector("[data-fx-action-post=\"".concat(CSS.escape(postId), "\"]"));
                        stats = counts.get(postId);
                        if (card && stats) {
                            setCount(card, 'like', stats.likes);
                            setCount(card, 'comment', stats.comments);
                            setCount(card, 'save', stats.saves);
                            setCount(card, 'share', stats.shares);
                            (_a = card.querySelector('[data-fx-save-button]')) === null || _a === void 0 ? void 0 : _a.classList.toggle('active', stats.saved);
                            (_b = card.querySelector('[data-fx-save-button]')) === null || _b === void 0 ? void 0 : _b.setAttribute('aria-pressed', String(stats.saved));
                            (_c = card.querySelector('[data-fx-post-reaction-button]')) === null || _c === void 0 ? void 0 : _c.classList.toggle('active', stats.liked);
                            (_d = card.querySelector('[data-fx-post-reaction-button]')) === null || _d === void 0 ? void 0 : _d.setAttribute('aria-pressed', String(stats.liked));
                        }
                        return [2 /*return*/, stats];
                }
            });
        });
    }
    function refreshRoomBar(messageId) {
        return __awaiter(this, void 0, void 0, function () {
            var counts, bar, stats;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, loadRoomCounts([messageId])];
                    case 1:
                        counts = _e.sent();
                        bar = document.querySelector("[data-fx-room-action-message=\"".concat(CSS.escape(messageId), "\"]"));
                        stats = counts.get(messageId);
                        if (bar && stats) {
                            setCount(bar, 'like', stats.likes);
                            setCount(bar, 'comment', stats.comments);
                            setCount(bar, 'save', stats.saves);
                            setCount(bar, 'share', stats.shares);
                            (_a = bar.querySelector('[data-fx-room-save]')) === null || _a === void 0 ? void 0 : _a.classList.toggle('active', stats.saved);
                            (_b = bar.querySelector('[data-fx-room-save]')) === null || _b === void 0 ? void 0 : _b.setAttribute('aria-pressed', String(stats.saved));
                            (_c = bar.querySelector('[data-fx-room-like]')) === null || _c === void 0 ? void 0 : _c.classList.toggle('active', stats.liked);
                            (_d = bar.querySelector('[data-fx-room-like]')) === null || _d === void 0 ? void 0 : _d.setAttribute('aria-pressed', String(stats.liked));
                        }
                        return [2 /*return*/, stats];
                }
            });
        });
    }
    function setReaction(postId_1) {
        return __awaiter(this, arguments, void 0, function (postId, key, card) {
            var FX, own, desired, button, error, error, stats, error_3;
            var _a;
            if (key === void 0) { key = 'like'; }
            if (card === void 0) { card = null; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        FX = window.FX;
                        if (!(FX === null || FX === void 0 ? void 0 : FX.user)) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        if (!FX.client)
                            return [2 /*return*/, FX.toast('Reactions are not available right now.')];
                        own = (card === null || card === void 0 ? void 0 : card.dataset.myReaction) || (((_a = card === null || card === void 0 ? void 0 : card.querySelector('[data-fx-post-reaction-button]')) === null || _a === void 0 ? void 0 : _a.classList.contains('active')) ? 'like' : '');
                        desired = own === key ? '' : key;
                        button = card === null || card === void 0 ? void 0 : card.querySelector('[data-fx-post-reaction-button]');
                        if (button)
                            button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, 8, 9]);
                        if (!own) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('post_reactions').delete().eq('post_id', postId).eq('user_id', FX.user.id)];
                    case 2:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        _b.label = 3;
                    case 3:
                        if (!desired) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('post_reactions').insert({ post_id: postId, user_id: FX.user.id, reaction: desired })];
                    case 4:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        _b.label = 5;
                    case 5:
                        if (card)
                            card.dataset.myReaction = desired;
                        return [4 /*yield*/, refreshCard(postId)];
                    case 6:
                        stats = _b.sent();
                        if (button)
                            button.classList.toggle('active', !!desired);
                        return [2 /*return*/, stats];
                    case 7:
                        error_3 = _b.sent();
                        FX.toast((error_3 === null || error_3 === void 0 ? void 0 : error_3.message) || 'Your reaction could not be saved.');
                        return [3 /*break*/, 9];
                    case 8:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function togglePostSave(postId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, active, result, _a, error_4;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        FX = window.FX;
                        if (!(FX === null || FX === void 0 ? void 0 : FX.user)) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        if (!FX.client)
                            return [2 /*return*/, FX.toast('Saving posts is unavailable right now.')];
                        active = button === null || button === void 0 ? void 0 : button.classList.contains('active');
                        if (button)
                            button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, 8, 9]);
                        if (!active) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('bookmarks').delete().eq('post_id', postId).eq('user_id', FX.user.id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from('bookmarks').insert({ post_id: postId, user_id: FX.user.id })];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && !(result.error.code === '23505' && !active))
                            throw result.error;
                        FX.toast(active ? 'Post removed from your saved posts.' : 'Post saved.');
                        return [4 /*yield*/, refreshCard(postId)];
                    case 6:
                        _b.sent();
                        return [3 /*break*/, 9];
                    case 7:
                        error_4 = _b.sent();
                        FX.toast((error_4 === null || error_4 === void 0 ? void 0 : error_4.message) || 'This post could not be saved.');
                        return [3 /*break*/, 9];
                    case 8:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function completeShare(url, title, text) {
        return __awaiter(this, void 0, void 0, function () {
            var error_5, field, copied;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (!navigator.share) return [3 /*break*/, 4];
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, navigator.share({ title: title, text: text, url: url })];
                    case 2:
                        _d.sent();
                        return [2 /*return*/, true];
                    case 3:
                        error_5 = _d.sent();
                        if ((error_5 === null || error_5 === void 0 ? void 0 : error_5.name) === 'AbortError')
                            return [2 /*return*/, false];
                        return [3 /*break*/, 4];
                    case 4:
                        if (!((_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText)) return [3 /*break*/, 6];
                        return [4 /*yield*/, navigator.clipboard.writeText(url)];
                    case 5:
                        _d.sent();
                        (_b = window.FX) === null || _b === void 0 ? void 0 : _b.toast('Link copied.');
                        return [2 /*return*/, true];
                    case 6:
                        field = document.createElement('textarea');
                        field.value = url;
                        field.style.position = 'fixed';
                        field.style.opacity = '0';
                        document.body.append(field);
                        field.select();
                        copied = document.execCommand('copy');
                        field.remove();
                        if (!copied)
                            throw new Error('Sharing is unavailable in this browser.');
                        (_c = window.FX) === null || _c === void 0 ? void 0 : _c.toast('Link copied.');
                        return [2 /*return*/, true];
                }
            });
        });
    }
    function sharePost(postId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, url, shared, error, error_6;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        FX = window.FX;
                        url = new URL('/Posts/view.html', location.origin);
                        url.searchParams.set('id', postId);
                        if (button)
                            button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 6, 7, 8]);
                        return [4 /*yield*/, completeShare(url.toString(), 'Frnxup post', 'Check out this post on Frnxup')];
                    case 2:
                        shared = _b.sent();
                        if (!shared)
                            return [2 /*return*/];
                        if (!((_a = FX === null || FX === void 0 ? void 0 : FX.user) === null || _a === void 0 ? void 0 : _a.id)) return [3 /*break*/, 5];
                        return [4 /*yield*/, FX.client.from('post_share_events').insert({ post_id: postId, user_id: FX.user.id })];
                    case 3:
                        error = (_b.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, refreshCard(postId)];
                    case 4:
                        _b.sent();
                        _b.label = 5;
                    case 5: return [3 /*break*/, 8];
                    case 6:
                        error_6 = _b.sent();
                        FX === null || FX === void 0 ? void 0 : FX.toast((error_6 === null || error_6 === void 0 ? void 0 : error_6.message) || 'The post could not be shared.');
                        return [3 /*break*/, 8];
                    case 7:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 8: return [2 /*return*/];
                }
            });
        });
    }
    function toggleRoomAction(table, messageId, button, action) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, active, key, result, _a, error_7;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        FX = window.FX;
                        if (!(FX === null || FX === void 0 ? void 0 : FX.user)) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        active = button === null || button === void 0 ? void 0 : button.classList.contains('active');
                        if (button)
                            button.disabled = true;
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 7, 8, 9]);
                        key = table === 'room_message_reactions' ? 'reaction' : 'bookmark';
                        if (!active) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from(table).delete().eq('room_message_id', messageId).eq('user_id', FX.user.id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, FX.client.from(table).insert(table === 'room_message_reactions'
                            ? { room_message_id: messageId, user_id: FX.user.id, reaction: 'like' }
                            : { room_message_id: messageId, user_id: FX.user.id })];
                    case 4:
                        _a = _b.sent();
                        _b.label = 5;
                    case 5:
                        result = _a;
                        if (result.error && !(result.error.code === '23505' && !active))
                            throw result.error;
                        FX.toast(action === 'like' ? (active ? 'Like removed.' : 'You liked this Room post.') : (active ? 'Removed from saved Room posts.' : 'Room post saved.'));
                        return [4 /*yield*/, refreshRoomBar(messageId)];
                    case 6:
                        _b.sent();
                        return [3 /*break*/, 9];
                    case 7:
                        error_7 = _b.sent();
                        FX.toast((error_7 === null || error_7 === void 0 ? void 0 : error_7.message) || "The Room post could not be ".concat(action === 'like' ? 'liked' : 'saved', "."));
                        return [3 /*break*/, 9];
                    case 8:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    }
    function shareRoomMessage(messageId, roomId, button) {
        return __awaiter(this, void 0, void 0, function () {
            var FX, url, shared, error, error_8;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        FX = window.FX;
                        if (!(FX === null || FX === void 0 ? void 0 : FX.user)) {
                            location.href = '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search);
                            return [2 /*return*/];
                        }
                        url = new URL('/Rooms/view.html', location.origin);
                        url.searchParams.set('id', roomId);
                        url.searchParams.set('message', messageId);
                        url.hash = "room-message-".concat(messageId);
                        if (button)
                            button.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 5, 6, 7]);
                        return [4 /*yield*/, completeShare(url.toString(), 'Frnxup Room post', 'See this Room message on Frnxup')];
                    case 2:
                        shared = _a.sent();
                        if (!shared)
                            return [2 /*return*/];
                        return [4 /*yield*/, FX.client.from('room_message_share_events').insert({ room_message_id: messageId, user_id: FX.user.id })];
                    case 3:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, refreshRoomBar(messageId)];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        error_8 = _a.sent();
                        FX.toast((error_8 === null || error_8 === void 0 ? void 0 : error_8.message) || 'The Room post could not be shared.');
                        return [3 /*break*/, 7];
                    case 6:
                        if (button)
                            button.disabled = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('click', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var like, card, save, share, roomLike, roomSave, roomShare;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    like = event.target.closest('[data-fx-post-reaction-button]');
                    if (!like) return [3 /*break*/, 2];
                    event.preventDefault();
                    event.stopPropagation();
                    card = like.closest('[data-post]');
                    return [4 /*yield*/, setReaction(like.dataset.fxPostReactionButton, 'like', card)];
                case 1:
                    _b.sent();
                    return [2 /*return*/];
                case 2:
                    save = event.target.closest('[data-fx-save-button]');
                    if (!save) return [3 /*break*/, 4];
                    event.preventDefault();
                    event.stopPropagation();
                    return [4 /*yield*/, togglePostSave(save.dataset.fxSaveButton, save)];
                case 3:
                    _b.sent();
                    return [2 /*return*/];
                case 4:
                    share = event.target.closest('[data-fx-share-button]');
                    if (!share) return [3 /*break*/, 6];
                    event.preventDefault();
                    event.stopPropagation();
                    return [4 /*yield*/, sharePost(share.dataset.fxShareButton, share)];
                case 5:
                    _b.sent();
                    return [2 /*return*/];
                case 6:
                    roomLike = event.target.closest('[data-fx-room-like]');
                    if (!roomLike) return [3 /*break*/, 8];
                    event.preventDefault();
                    event.stopPropagation();
                    return [4 /*yield*/, toggleRoomAction('room_message_reactions', roomLike.dataset.fxRoomLike, roomLike, 'like')];
                case 7:
                    _b.sent();
                    return [2 /*return*/];
                case 8:
                    roomSave = event.target.closest('[data-fx-room-save]');
                    if (!roomSave) return [3 /*break*/, 10];
                    event.preventDefault();
                    event.stopPropagation();
                    return [4 /*yield*/, toggleRoomAction('room_message_bookmarks', roomSave.dataset.fxRoomSave, roomSave, 'save')];
                case 9:
                    _b.sent();
                    return [2 /*return*/];
                case 10:
                    roomShare = event.target.closest('[data-fx-room-share]');
                    if (!roomShare) return [3 /*break*/, 12];
                    event.preventDefault();
                    event.stopPropagation();
                    return [4 /*yield*/, shareRoomMessage(roomShare.dataset.fxRoomShare, (_a = roomShare.closest('[data-fx-room-action-message]')) === null || _a === void 0 ? void 0 : _a.dataset.fxRoomId, roomShare)];
                case 11:
                    _b.sent();
                    return [2 /*return*/];
                case 12: return [2 /*return*/];
            }
        });
    }); });
    window.addEventListener('frnxup:comment-added', function (event) { return __awaiter(void 0, void 0, void 0, function () {
        var detail;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    detail = event.detail || {};
                    if (!(detail.type === 'room')) return [3 /*break*/, 2];
                    return [4 /*yield*/, refreshRoomBar(detail.id)];
                case 1:
                    _a.sent();
                    return [3 /*break*/, 4];
                case 2:
                    if (!(detail.type === 'post' || detail.type === 'reel')) return [3 /*break*/, 4];
                    return [4 /*yield*/, refreshCard(detail.id)];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [2 /*return*/];
            }
        });
    }); });
    window.FXPostReactions = { markup: markup, roomMarkup: roomMarkup, loadCounts: loadCounts, loadRoomCounts: loadRoomCounts, setReaction: setReaction, refreshCard: refreshCard, refreshRoomBar: refreshRoomBar, summaryMarkup: function () { return ''; } };
})();
