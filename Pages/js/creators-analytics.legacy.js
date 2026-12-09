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
(function () {
    'use strict';
    var $ = function (selector) { return document.querySelector(selector); };
    var page = null, selectedDays = 7, busy = false;
    var fmt = function (n) { return Number(n || 0).toLocaleString(); };
    var esc = function (v) { return FX.esc(v == null ? '' : String(v)); };
    function dateKey(date) { return date.toISOString().slice(0, 10); }
    function showMessage(message, isError) { var box = $('#fx-analytics-message'); if (box) {
        box.textContent = message || '';
        box.classList.toggle('is-error', !!isError);
        box.hidden = !message;
    } }
    function loadOwnedPage() {
        return __awaiter(this, void 0, void 0, function () {
            var id, result, url;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.sent();
                        if (!FX.user) {
                            location.replace('/Auth/index.html?next=' + encodeURIComponent(location.pathname));
                            throw new Error('Sign in to view Page analytics.');
                        }
                        id = FX.activePageId && FX.activePageId();
                        if (!id) {
                            location.replace('/Pages/index.html?choose=1');
                            throw new Error('Select one of your Frnxup Pages first.');
                        }
                        return [4 /*yield*/, FX.client.from('frnxup_pages').select('id,name,slug,avatar_path,owner_user_id,status').eq('id', id).eq('owner_user_id', FX.user.id).eq('status', 'active').maybeSingle()];
                    case 2:
                        result = _a.sent();
                        if (result.error)
                            throw result.error;
                        if (!result.data) {
                            FX.setActivePage(null);
                            location.replace('/Pages/index.html?choose=1');
                            throw new Error('This Page is not attached to your account.');
                        }
                        page = result.data;
                        $('#fx-analytics-name').textContent = page.name;
                        $('#fx-analytics-page-name').textContent = 'Performance overview for ' + page.name + '.';
                        if (!page.avatar_path) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.mediaUrl(page.avatar_path)];
                    case 3:
                        url = _a.sent();
                        if (url)
                            $('#fx-analytics-avatar').innerHTML = '<img src="' + esc(url) + '" alt="">';
                        _a.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function drawChart(rows, startDate, endDate) {
        var host = $('#fx-analytics-chart');
        var map = new Map((rows || []).map(function (row) { return [String(row.day).slice(0, 10), Number(row.views || 0)]; }));
        var count = Math.min(selectedDays, 30), points = [];
        for (var i = count - 1; i >= 0; i--) {
            var d = new Date(endDate);
            d.setDate(d.getDate() - i);
            var key = dateKey(d);
            points.push({ key: key, value: map.get(key) || 0, label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) });
        }
        var max = Math.max.apply(Math, __spreadArray([1], points.map(function (p) { return p.value; }), false));
        var w = 720, h = 210, pad = 24, xStep = (w - pad * 2) / Math.max(1, points.length - 1);
        var coords = points.map(function (p, i) { return { x: pad + i * xStep, y: h - pad - (p.value / max) * (h - pad * 2), p: p }; });
        var poly = coords.map(function (p) { return p.x + ',' + p.y; }).join(' ');
        var area = pad + ',' + (h - pad) + ' ' + poly + ' ' + (w - pad) + ',' + (h - pad);
        var labels = coords.filter(function (_, i) { return i === 0 || i === coords.length - 1 || i % Math.max(1, Math.ceil(coords.length / 5)) === 0; }).map(function (p) { return '<text x="' + p.x + '" y="' + (h - 3) + '" text-anchor="middle">' + esc(p.p.label) + '</text>'; }).join('');
        host.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Daily Page views chart"><defs><linearGradient id="fxAnalyticsFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a77bd0" stop-opacity=".28"/><stop offset="1" stop-color="#a77bd0" stop-opacity="0"/></linearGradient></defs><polygon points="' + area + '" fill="url(#fxAnalyticsFill)"/><polyline points="' + poly + '" fill="none" stroke="#7d3bb1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' + coords.map(function (p) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="4" fill="#fff" stroke="#7d3bb1" stroke-width="2"><title>' + esc(p.p.label) + ': ' + fmt(p.p.value) + ' views</title></circle>'; }).join('') + labels + '</svg>';
    }
    function refresh() {
        return __awaiter(this, void 0, void 0, function () {
            var end, start, startIso, startKey, results, analytics, postsResult, followersResult, totalFollowersResult, posts, postIds, engagement, reactionRows, commentRows, extra, statsRows, views, reach, reactionCount, top, host, cards, i, post, mediaUrl, _a, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (busy || !page)
                            return [2 /*return*/];
                        busy = true;
                        showMessage('Loading Page performance…');
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 13, 14, 15]);
                        end = new Date();
                        end.setHours(23, 59, 59, 999);
                        start = new Date();
                        start.setHours(0, 0, 0, 0);
                        start.setDate(start.getDate() - selectedDays + 1);
                        startIso = start.toISOString(), startKey = dateKey(start);
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('frnxup_page_analytics_daily').select('day,views,unique_visitors').eq('page_id', page.id).gte('day', startKey).order('day', { ascending: true }),
                                FX.client.from('posts').select('id,body,media_path,created_at').eq('page_id', page.id).eq('status', 'published').gte('created_at', startIso).order('created_at', { ascending: false }).limit(100),
                                FX.client.from('frnxup_page_followers').select('user_id,created_at', { count: 'exact' }).eq('page_id', page.id).gte('created_at', startIso),
                                FX.client.from('frnxup_page_followers').select('user_id', { count: 'exact', head: true }).eq('page_id', page.id)
                            ])];
                    case 2:
                        results = _b.sent();
                        analytics = results[0], postsResult = results[1], followersResult = results[2], totalFollowersResult = results[3];
                        posts = postsResult.error ? [] : (postsResult.data || []), postIds = posts.map(function (post) { return post.id; });
                        engagement = 0, reactionRows = [], commentRows = [];
                        if (!postIds.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('post_reactions').select('id,post_id,created_at').in('post_id', postIds).gte('created_at', startIso),
                                FX.client.from('post_comments').select('id,post_id,created_at').in('post_id', postIds).eq('status', 'published').gte('created_at', startIso)
                            ])];
                    case 3:
                        extra = _b.sent();
                        reactionRows = extra[0].error ? [] : (extra[0].data || []);
                        commentRows = extra[1].error ? [] : (extra[1].data || []);
                        engagement = reactionRows.length + commentRows.length;
                        _b.label = 4;
                    case 4:
                        statsRows = analytics.error ? [] : (analytics.data || []);
                        views = statsRows.reduce(function (sum, row) { return sum + Number(row.views || 0); }, 0);
                        reach = statsRows.reduce(function (sum, row) { return sum + Number(row.unique_visitors || 0); }, 0);
                        $('#fx-metric-views').textContent = fmt(views);
                        $('#fx-metric-engagement').textContent = fmt(engagement);
                        $('#fx-metric-followers').textContent = fmt(followersResult.error ? 0 : (followersResult.count || (followersResult.data || []).length));
                        $('#fx-metric-reach').textContent = fmt(reach);
                        $('#fx-metric-followers-note').textContent = fmt(totalFollowersResult.error ? 0 : (totalFollowersResult.count || 0)) + ' total Page followers';
                        $('#fx-metric-views-note').textContent = analytics.error ? 'Install analytics migration to record views' : 'Recorded public Page views';
                        drawChart(statsRows, start, end);
                        reactionCount = new Map();
                        reactionRows.concat(commentRows).forEach(function (row) { reactionCount.set(row.post_id, (reactionCount.get(row.post_id) || 0) + 1); });
                        top = posts.slice().sort(function (a, b) { return (reactionCount.get(b.id) || 0) - (reactionCount.get(a.id) || 0); }).slice(0, 5);
                        host = $('#fx-analytics-posts');
                        if (!!top.length) return [3 /*break*/, 5];
                        host.innerHTML = '<div class="fx-analytics-chart-empty">No published Page posts in this period yet.</div>';
                        return [3 /*break*/, 12];
                    case 5:
                        cards = [];
                        i = 0;
                        _b.label = 6;
                    case 6:
                        if (!(i < top.length)) return [3 /*break*/, 11];
                        post = top[i];
                        if (!post.media_path) return [3 /*break*/, 8];
                        return [4 /*yield*/, FX.mediaUrl(post.media_path)];
                    case 7:
                        _a = _b.sent();
                        return [3 /*break*/, 9];
                    case 8:
                        _a = '';
                        _b.label = 9;
                    case 9:
                        mediaUrl = _a;
                        cards.push('<a class="fx-analytics-post-row" href="/Posts/view.html?id=' + encodeURIComponent(post.id) + '">' + (mediaUrl ? '<img src="' + esc(mediaUrl) + '" alt="" loading="lazy">' : '<span class="fx-analytics-post-placeholder">F</span>') + '<span class="fx-analytics-post-copy"><b>' + esc((post.body || 'Media post').slice(0, 92)) + '</b><small>' + esc(FX.relative(post.created_at)) + ' · ' + fmt(reactionCount.get(post.id) || 0) + ' engagements</small></span><span class="fx-analytics-post-arrow">›</span></a>');
                        _b.label = 10;
                    case 10:
                        i++;
                        return [3 /*break*/, 6];
                    case 11:
                        host.innerHTML = cards.join('');
                        _b.label = 12;
                    case 12:
                        if (analytics.error)
                            showMessage('Your Page posts and follower metrics are available. Install the included Creator Analytics SQL migration to start recording Page views and reach.', false);
                        else
                            showMessage('Analytics updated for the last ' + selectedDays + ' days.', false);
                        return [3 /*break*/, 15];
                    case 13:
                        error_1 = _b.sent();
                        showMessage(error_1.message || 'Analytics could not be loaded. Refresh and try again.', true);
                        return [3 /*break*/, 15];
                    case 14:
                        busy = false;
                        return [7 /*endfinally*/];
                    case 15: return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        _a.sent();
                        if (!FX.client)
                            throw new Error('Supabase is not configured.');
                        return [4 /*yield*/, loadOwnedPage()];
                    case 2:
                        _a.sent();
                        document.querySelectorAll('[data-range]').forEach(function (button) { button.addEventListener('click', function () { selectedDays = Number(button.dataset.range) || 7; document.querySelectorAll('[data-range]').forEach(function (item) { item.setAttribute('aria-pressed', String(item === button)); }); refresh(); }); });
                        return [4 /*yield*/, refresh()];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_2 = _a.sent();
                        showMessage(error_2.message || 'This analytics page is unavailable.', true);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    });
})();
