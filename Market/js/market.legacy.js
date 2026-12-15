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
    var $ = function (s, root) {
        if (root === void 0) { root = document; }
        return root.querySelector(s);
    };
    var esc = function (v) { return FX.esc(String(v !== null && v !== void 0 ? v : '')); };
    var CATEGORIES = [
        'Electronics', 'Mobile Phones', 'Computers & Accessories', 'Home Appliances', 'Furniture & Home Decor',
        'Fashion & Clothing', 'Shoes & Bags', 'Beauty & Personal Care', 'Health & Wellness', 'Baby & Kids',
        'Toys & Games', 'Food & Groceries', 'Agriculture & Farm Produce', 'Vehicles & Auto Parts',
        'Motorcycles & Bicycles', 'Property & Real Estate', 'Building Materials & Tools', 'Sports & Fitness',
        'Books & Education', 'Office & Business Equipment', 'Pets & Livestock', 'Musical Instruments & Audio', 'Art, Crafts & Collectibles'
    ];
    var CONDITIONS = ['Brand new', 'Like new', 'Open box', 'Refurbished', 'Fairly used - excellent', 'Fairly used - good', 'Used - fair', 'Damaged / for parts'];
    var money = function (n) { return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(Number(n || 0)); };
    var dateLabel = function (s) { return s ? new Date(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : ''; };
    var query = new URLSearchParams(location.search);
    var selectedContact = null;
    function toast(message) {
        var host = $('#market-toast');
        if (!host)
            return;
        host.textContent = message;
        host.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(function () { return host.classList.remove('show'); }, 3400);
    }
    function fillSelect(select, values, firstLabel) {
        if (!select)
            return;
        select.innerHTML = "<option value=\"\">".concat(esc(firstLabel), "</option>") + values.map(function (v) { return "<option value=\"".concat(esc(v), "\">").concat(esc(v), "</option>"); }).join('');
    }
    // Marketplace must not wait forever for the site's optional profile/MFA bootstrap.
    function settleWithin(task, milliseconds) {
        return new Promise(function (resolve) {
            var finished = false;
            var timer = setTimeout(function () { if (!finished) {
                finished = true;
                resolve(null);
            } }, milliseconds);
            Promise.resolve(task).then(function (value) {
                if (finished)
                    return;
                finished = true;
                clearTimeout(timer);
                resolve(value);
            }).catch(function () {
                if (finished)
                    return;
                finished = true;
                clearTimeout(timer);
                resolve(null);
            });
        });
    }
    function withTimeout(task, milliseconds, message) {
        return new Promise(function (resolve, reject) {
            var finished = false;
            var timer = setTimeout(function () { if (!finished) {
                finished = true;
                reject(new Error(message || 'Marketplace request timed out. Check your connection and try again.'));
            } }, milliseconds);
            Promise.resolve(task).then(function (value) {
                if (finished)
                    return;
                finished = true;
                clearTimeout(timer);
                resolve(value);
            }).catch(function (error) {
                if (finished)
                    return;
                finished = true;
                clearTimeout(timer);
                reject(error);
            });
        });
    }
    function getVerifiedMarketUser() {
        return __awaiter(this, void 0, void 0, function () {
            var sessionResult, session, user;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!((_a = FX.client) === null || _a === void 0 ? void 0 : _a.auth))
                            throw new Error('Frnxup sign-in is unavailable. Refresh the page and try again.');
                        return [4 /*yield*/, withTimeout(FX.client.auth.getSession(), 10000, 'Your secure sign-in check timed out. Check your connection and try again.')];
                    case 1:
                        sessionResult = _c.sent();
                        if (sessionResult === null || sessionResult === void 0 ? void 0 : sessionResult.error)
                            throw sessionResult.error;
                        session = (_b = sessionResult === null || sessionResult === void 0 ? void 0 : sessionResult.data) === null || _b === void 0 ? void 0 : _b.session;
                        user = session === null || session === void 0 ? void 0 : session.user;
                        if (!(user === null || user === void 0 ? void 0 : user.id) || !session.access_token)
                            return [2 /*return*/, null];
                        FX.user = user;
                        FX.sessionPresent = true;
                        return [2 /*return*/, user];
                }
            });
        });
    }
    function uploadMarketplacePhoto(file, sellerId) {
        return __awaiter(this, void 0, void 0, function () {
            var sessionResult, session, extension, uuid, path, bucketName, error;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, withTimeout(FX.client.auth.getSession(), 9000, 'Your secure session expired before the photo could upload. Please sign in again.')];
                    case 1:
                        sessionResult = _e.sent();
                        session = (_a = sessionResult === null || sessionResult === void 0 ? void 0 : sessionResult.data) === null || _a === void 0 ? void 0 : _a.session;
                        if ((sessionResult === null || sessionResult === void 0 ? void 0 : sessionResult.error) || !(session === null || session === void 0 ? void 0 : session.access_token) || String(((_b = session.user) === null || _b === void 0 ? void 0 : _b.id) || '') !== String(sellerId)) {
                            throw new Error('Your Frnxup sign-in changed before the photo upload. Please sign in again and retry.');
                        }
                        extension = (String(file.name || '').split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
                        uuid = ((_c = window.FRNXUP_BROWSER_COMPAT) === null || _c === void 0 ? void 0 : _c.uuid)
                            ? window.FRNXUP_BROWSER_COMPAT.uuid()
                            : "".concat(Date.now().toString(36), "-").concat(Math.random().toString(36).slice(2), "-").concat(Math.random().toString(36).slice(2));
                        path = "".concat(sellerId, "/market/").concat(Date.now(), "-").concat(uuid, ".").concat(extension);
                        bucketName = ((_d = window.FRNXUP_CONFIG) === null || _d === void 0 ? void 0 : _d.MEDIA_BUCKET) || 'frnxup-media';
                        return [4 /*yield*/, FX.client.storage.from(bucketName).upload(path, file, {
                                upsert: false,
                                contentType: file.type || 'application/octet-stream',
                                cacheControl: '3600'
                            })];
                    case 2:
                        error = (_e.sent()).error;
                        if (error)
                            throw error;
                        return [2 /*return*/, path];
                }
            });
        });
    }
    function marketplacePublishError(error) {
        var message = String((error === null || error === void 0 ? void 0 : error.message) || error || 'Unknown Marketplace error');
        if (/latitude|longitude|country_code|state_region|district_area|town_city|column .* does not exist|schema cache/i.test(message)) {
            return new Error("".concat(message, " \u2014 Marketplace database setup is incomplete. Run Supabase/migrations/20261215_frnxup_market_publish_reliability.sql in the Supabase SQL Editor, then retry."));
        }
        if (/row-level security|permission denied|not authorized|JWT|auth\.uid|unauthorized|401/i.test(message)) {
            return new Error("".concat(message, " \u2014 Frnxup could not verify permission for this account. Sign out, sign in again, and retry. If it continues, check the Marketplace INSERT and media-upload policies in Supabase."));
        }
        if (/bucket.*not found|no such bucket/i.test(message)) {
            return new Error("".concat(message, " \u2014 The Supabase frnxup-media storage bucket is missing or unavailable."));
        }
        return error instanceof Error ? error : new Error(message);
    }
    function checkEnabled() {
        var _a;
        if (((_a = FX.settings) === null || _a === void 0 ? void 0 : _a.market_enabled) === false) {
            var main = $('main');
            if (main) {
                var host = document.createElement('div');
                host.className = 'market-empty';
                main.prepend(host);
                FXStates.render(host, 'unavailable', { title: 'Marketplace is temporarily unavailable', message: 'Marketplace has been disabled by Frnxup administrators.' });
            }
            return false;
        }
        return true;
    }
    function signMediaRows(rows) {
        return __awaiter(this, void 0, void 0, function () {
            var paths, signedByPath, bucket, start, batch, result, signError_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        paths = __spreadArray([], __read(new Set((rows || []).map(function (row) { return row.storage_path; }).filter(Boolean))), false);
                        signedByPath = new Map();
                        if (!paths.length) return [3 /*break*/, 6];
                        bucket = FX.client.storage.from('frnxup-media');
                        start = 0;
                        _a.label = 1;
                    case 1:
                        if (!(start < paths.length)) return [3 /*break*/, 6];
                        batch = paths.slice(start, start + 50);
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, bucket.createSignedUrls(batch, 3600)];
                    case 3:
                        result = _a.sent();
                        if (result.error) {
                            console.warn('Marketplace image signing was unavailable; listing placeholders will be shown.', result.error.message || result.error);
                            return [3 /*break*/, 5];
                        }
                        (result.data || []).forEach(function (item) { if ((item === null || item === void 0 ? void 0 : item.path) && (item === null || item === void 0 ? void 0 : item.signedUrl))
                            signedByPath.set(item.path, item.signedUrl); });
                        return [3 /*break*/, 5];
                    case 4:
                        signError_1 = _a.sent();
                        console.warn('Marketplace image signing failed; listing placeholders will be shown.', (signError_1 === null || signError_1 === void 0 ? void 0 : signError_1.message) || signError_1);
                        return [3 /*break*/, 5];
                    case 5:
                        start += 50;
                        return [3 /*break*/, 1];
                    case 6: return [2 /*return*/, (rows || []).map(function (row) { return (__assign(__assign({}, row), { url: signedByPath.get(row.storage_path) || '' })); })];
                }
            });
        });
    }
    function fetchMedia(listingId) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error, mediaError_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, FX.client.from('market_listing_media').select('id,listing_id,storage_path,sort_order').eq('listing_id', listingId).order('sort_order')];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.warn('Marketplace media lookup failed; item details will load without photos.', error.message || error);
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, signMediaRows(data || [])];
                    case 2: return [2 /*return*/, _b.sent()];
                    case 3:
                        mediaError_1 = _b.sent();
                        console.warn('Marketplace media lookup failed; item details will load without photos.', (mediaError_1 === null || mediaError_1 === void 0 ? void 0 : mediaError_1.message) || mediaError_1);
                        return [2 /*return*/, []];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function fetchMediaForListings(listings) {
        return __awaiter(this, void 0, void 0, function () {
            var listingIds, byListing, _a, data, error, signed, mediaError_2;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        listingIds = (listings || []).map(function (row) { return row.id; }).filter(Boolean);
                        byListing = new Map();
                        if (!listingIds.length)
                            return [2 /*return*/, byListing];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, FX.client.from('market_listing_media').select('id,listing_id,storage_path,sort_order').in('listing_id', listingIds).order('sort_order')];
                    case 2:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            console.warn('Marketplace media batch lookup failed; listing cards will use image placeholders.', error.message || error);
                            return [2 /*return*/, byListing];
                        }
                        return [4 /*yield*/, signMediaRows(data || [])];
                    case 3:
                        signed = _b.sent();
                        signed.forEach(function (media) { if (!media.listing_id)
                            return; if (!byListing.has(media.listing_id))
                            byListing.set(media.listing_id, []); byListing.get(media.listing_id).push(media); });
                        return [3 /*break*/, 5];
                    case 4:
                        mediaError_2 = _b.sent();
                        console.warn('Marketplace media batch lookup failed; listing cards will use image placeholders.', (mediaError_2 === null || mediaError_2 === void 0 ? void 0 : mediaError_2.message) || mediaError_2);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/, byListing];
                }
            });
        });
    }
    function cardMarkup(listing, media, own) {
        var _a;
        if (own === void 0) { own = false; }
        var image = (_a = media[0]) === null || _a === void 0 ? void 0 : _a.url;
        var featured = listing.featured_until && new Date(listing.featured_until).getTime() > Date.now();
        return "<article class=\"market-card\">\n      <a class=\"market-card-image\" href=\"/Market/item.html?id=".concat(encodeURIComponent(listing.id), "\" aria-label=\"View ").concat(esc(listing.title), "\">\n        ").concat(image ? "<img src=\"".concat(esc(image), "\" alt=\"").concat(esc(listing.title), "\" loading=\"lazy\">") : '<span class="market-no-image">▧</span>', "\n        ").concat(featured ? '<span class="market-sponsored">Sponsored</span>' : '').concat(media.length > 1 ? "<span class=\"market-image-count\">\u25A7 ".concat(media.length, " photos</span>") : '', "\n      </a>\n      <div class=\"market-card-copy\"><a class=\"market-card-title\" href=\"/Market/item.html?id=").concat(encodeURIComponent(listing.id), "\">").concat(esc(listing.title), "</a>\n        <div class=\"market-card-price\">").concat(money(listing.price), "</div><div class=\"market-card-meta\"><span>").concat(esc(listing.location_name), "</span><span>\u00B7</span><span class=\"market-condition\">").concat(esc(listing.condition), "</span></div>\n        <div class=\"market-card-meta\" style=\"margin-top:6px\"><span>").concat(esc(listing.category), "</span><span>\u00B7</span><span>").concat(dateLabel(listing.created_at), "</span></div>\n        ").concat(own ? "<div class=\"market-card-actions\"><a class=\"market-btn market-btn-secondary\" href=\"/Market/item.html?id=".concat(encodeURIComponent(listing.id), "\">View</a>").concat(listing.status === 'published' ? "<button class=\"market-btn market-btn-secondary\" data-listing-status=\"hidden\" data-listing-id=\"".concat(listing.id, "\">Hide</button><button class=\"market-btn market-btn-secondary\" data-listing-status=\"sold\" data-listing-id=\"").concat(listing.id, "\">Mark sold</button>") : "<button class=\"market-btn market-btn-secondary\" data-listing-status=\"published\" data-listing-id=\"".concat(listing.id, "\">Publish</button>"), "</div>") : '', "\n      </div></article>");
    }
    function loadBrowse() {
        return __awaiter(this, void 0, void 0, function () {
            var host, mine, saved, inbox, user, userResult, userError_1, q, category, locationText, condition, request, _a, savedRows, savedError, ids, safe, sort, result, browseError_1, data, error, rows, mediaByListing;
            var _b, _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        host = $('#market-listing-grid');
                        if (!FX.client) {
                            if (host)
                                FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (host && host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading Marketplace', message: 'Fetching available listings and filters.' });
                        mine = query.get('mine') === '1';
                        saved = query.get('saved') === '1';
                        inbox = query.get('inbox') === '1';
                        if (!inbox) return [3 /*break*/, 2];
                        $('#market-main-results').hidden = true;
                        $('#market-inbox-panel').hidden = false;
                        $('#market-section-title').textContent = 'Marketplace inbox';
                        return [4 /*yield*/, loadInbox()];
                    case 1:
                        _h.sent();
                        return [2 /*return*/];
                    case 2:
                        $('#market-main-results').hidden = false;
                        $('#market-inbox-panel').hidden = true;
                        user = null;
                        if (!(mine || saved)) return [3 /*break*/, 7];
                        userResult = void 0;
                        _h.label = 3;
                    case 3:
                        _h.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, withTimeout(FX.client.auth.getUser(), 9000, 'Your Marketplace sign-in check timed out. Please sign in again.')];
                    case 4:
                        userResult = _h.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        userError_1 = _h.sent();
                        FXStates.fail(host, userError_1, { retry: loadBrowse, title: 'Marketplace sign-in status could not be checked' });
                        return [2 /*return*/];
                    case 6:
                        if (userResult === null || userResult === void 0 ? void 0 : userResult.error) {
                            FXStates.fail(host, userResult.error, { retry: loadBrowse, title: 'Marketplace sign-in status could not be checked' });
                            return [2 /*return*/];
                        }
                        user = ((_b = userResult === null || userResult === void 0 ? void 0 : userResult.data) === null || _b === void 0 ? void 0 : _b.user) || null;
                        _h.label = 7;
                    case 7:
                        if ((mine || saved) && !user) {
                            FXStates.render(host, 'auth', { title: mine ? 'Sign in to manage your listings' : 'Sign in to view saved items', message: 'Your Marketplace account is needed to open this collection.', href: '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search) });
                            return [2 /*return*/];
                        }
                        if (mine)
                            $('#market-section-title').textContent = 'My listings';
                        else if (saved)
                            $('#market-section-title').textContent = 'Saved items';
                        q = ((_c = $('#market-q')) === null || _c === void 0 ? void 0 : _c.value.trim()) || '';
                        category = ((_d = $('#market-category')) === null || _d === void 0 ? void 0 : _d.value) || '';
                        locationText = ((_e = $('#market-location')) === null || _e === void 0 ? void 0 : _e.value.trim()) || '';
                        condition = ((_f = $('#market-condition')) === null || _f === void 0 ? void 0 : _f.value) || '';
                        request = FX.client.from('market_listings').select('id,seller_id,title,description,category,price,condition,location_name,status,featured_until,created_at,view_count').order('featured_until', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).limit(100);
                        if (!mine) return [3 /*break*/, 8];
                        request = request.eq('seller_id', user.id);
                        return [3 /*break*/, 11];
                    case 8:
                        if (!saved) return [3 /*break*/, 10];
                        return [4 /*yield*/, FX.client.from('market_saved_listings').select('listing_id').eq('user_id', user.id)];
                    case 9:
                        _a = _h.sent(), savedRows = _a.data, savedError = _a.error;
                        if (savedError) {
                            FXStates.fail(host, savedError, { retry: loadBrowse });
                            return [2 /*return*/];
                        }
                        ids = (savedRows || []).map(function (x) { return x.listing_id; });
                        if (!ids.length) {
                            FXStates.empty(host, { title: 'No saved Marketplace items', message: 'Items you save will appear in this collection.' });
                            $('#market-result-count').textContent = '0 items';
                            return [2 /*return*/];
                        }
                        request = request.in('id', ids).eq('status', 'published');
                        return [3 /*break*/, 11];
                    case 10:
                        request = request.eq('status', 'published');
                        _h.label = 11;
                    case 11:
                        if (category)
                            request = request.eq('category', category);
                        if (condition)
                            request = request.eq('condition', condition);
                        if (locationText)
                            request = request.ilike('location_name', "%".concat(locationText.replace(/[%_,()]/g, ' '), "%"));
                        if (q) {
                            safe = q.replace(/[(),.%]/g, ' ').slice(0, 80);
                            request = request.or("title.ilike.%".concat(safe, "%,description.ilike.%").concat(safe, "%"));
                        }
                        sort = ((_g = $('#market-sort')) === null || _g === void 0 ? void 0 : _g.value) || 'recent';
                        if (sort === 'price_asc')
                            request = request.order('price', { ascending: true });
                        if (sort === 'price_desc')
                            request = request.order('price', { ascending: false });
                        _h.label = 12;
                    case 12:
                        _h.trys.push([12, 14, , 15]);
                        return [4 /*yield*/, withTimeout(request, 15000, 'Marketplace is taking too long to respond. Check your connection and tap Retry.')];
                    case 13:
                        result = _h.sent();
                        return [3 /*break*/, 15];
                    case 14:
                        browseError_1 = _h.sent();
                        FXStates.fail(host, browseError_1, { retry: loadBrowse, title: 'Marketplace could not load listings' });
                        $('#market-result-count').textContent = 'Marketplace data is not available';
                        return [2 /*return*/];
                    case 15:
                        data = result.data, error = result.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadBrowse });
                            $('#market-result-count').textContent = 'Marketplace data is not available';
                            return [2 /*return*/];
                        }
                        rows = data || [];
                        $('#market-result-count').textContent = "".concat(rows.length, " item").concat(rows.length === 1 ? '' : 's', " found");
                        if (!rows.length) {
                            FXStates.empty(host, { title: mine ? 'You have not listed anything yet' : 'No matching items found', message: mine ? 'Create your first Marketplace listing to get started.' : 'Try another category, search term or location.' });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, withTimeout(fetchMediaForListings(rows), 12000, 'Marketplace photos took too long to load.').catch(function (mediaError) { console.warn(mediaError); return new Map(); })];
                    case 16:
                        mediaByListing = _h.sent();
                        host.innerHTML = rows.map(function (row) { return cardMarkup(row, mediaByListing.get(row.id) || [], mine); }).join('');
                        FXStates.loaded(host);
                        if (FX.user)
                            FX.trackActivity('market_browse', 'market', '/Market/index.html', { mine: mine, category: category, condition: condition, location: locationText });
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadInbox() {
        return __awaiter(this, void 0, void 0, function () {
            var host, user, _a, received, sent, rows, listings, profiles, listingIds, userIds, _b, data, error, _c, data, error;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        host = $('#market-inbox-list');
                        if (!FX.client) {
                            FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading Marketplace inbox', message: 'Checking purchase requests and seller messages.' });
                        return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _d.sent();
                        if (!user) {
                            FXStates.render(host, 'auth', { title: 'Sign in to view your Marketplace inbox', message: 'Purchase requests and seller conversations are available after you sign in.', href: '/Auth/index.html?next=' + encodeURIComponent(location.pathname + location.search) });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all([
                                FX.client.from('market_inquiries').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }).limit(100),
                                FX.client.from('market_inquiries').select('*').eq('buyer_id', user.id).order('created_at', { ascending: false }).limit(100)
                            ])];
                    case 2:
                        _a = __read.apply(void 0, [_d.sent(), 2]), received = _a[0], sent = _a[1];
                        if (received.error || sent.error) {
                            FXStates.fail(host, received.error || sent.error, { retry: loadInbox });
                            return [2 /*return*/];
                        }
                        rows = __spreadArray(__spreadArray([], __read((received.data || []).map(function (x) { return (__assign(__assign({}, x), { box: 'received' })); })), false), __read((sent.data || []).map(function (x) { return (__assign(__assign({}, x), { box: 'sent' })); })), false).sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
                        if (!rows.length) {
                            FXStates.empty(host, { title: 'No Marketplace messages yet', message: 'Purchase requests and seller conversations will appear here.' });
                            return [2 /*return*/];
                        }
                        listings = new Map();
                        profiles = new Map();
                        listingIds = __spreadArray([], __read(new Set(rows.map(function (x) { return x.listing_id; }))), false), userIds = __spreadArray([], __read(new Set(rows.map(function (x) { return x.box === 'received' ? x.buyer_id : x.seller_id; }))), false);
                        if (!listingIds.length) return [3 /*break*/, 4];
                        return [4 /*yield*/, FX.client.from('market_listings').select('id,title,price').in('id', listingIds)];
                    case 3:
                        _b = _d.sent(), data = _b.data, error = _b.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadInbox, title: 'Marketplace item details could not be loaded' });
                            return [2 /*return*/];
                        }
                        (data || []).forEach(function (x) { return listings.set(x.id, x); });
                        _d.label = 4;
                    case 4:
                        if (!userIds.length) return [3 /*break*/, 6];
                        return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name').in('id', userIds)];
                    case 5:
                        _c = _d.sent(), data = _c.data, error = _c.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadInbox, title: 'Marketplace member details could not be loaded' });
                            return [2 /*return*/];
                        }
                        (data || []).forEach(function (x) { return profiles.set(x.id, x); });
                        _d.label = 6;
                    case 6:
                        host.innerHTML = rows.map(function (row) { var person = profiles.get(row.box === 'received' ? row.buyer_id : row.seller_id); var listing = listings.get(row.listing_id); var canRespond = row.box === 'received' && row.status === 'pending'; return "<article class=\"market-inquiry\"><div class=\"market-inquiry-head\"><b>".concat(row.box === 'received' ? 'From' : 'To', " ").concat(esc((person === null || person === void 0 ? void 0 : person.display_name) || (person === null || person === void 0 ? void 0 : person.username) || 'Frnxup member'), "</b><span class=\"market-condition\">").concat(row.request_type === 'purchase' ? 'Purchase request' : 'Message', " \u00B7 ").concat(esc(row.status), "</span></div><p><b>").concat(esc((listing === null || listing === void 0 ? void 0 : listing.title) || 'Item listing'), "</b> \u00B7 ").concat(money(listing === null || listing === void 0 ? void 0 : listing.price), "</p><p>").concat(esc(row.message), "</p><small>").concat(dateLabel(row.created_at), "</small>").concat(canRespond ? "<div class=\"market-card-actions\"><button class=\"market-btn market-btn-primary\" data-inquiry-status=\"accepted\" data-inquiry-id=\"".concat(row.id, "\">Accept</button><button class=\"market-btn market-btn-secondary\" data-inquiry-status=\"declined\" data-inquiry-id=\"").concat(row.id, "\">Decline</button></div>") : '', "</article>"); }).join('');
                        FXStates.loaded(host);
                        return [2 /*return*/];
                }
            });
        });
    }
    function updateListingStatus(id, status) {
        return __awaiter(this, void 0, void 0, function () {
            var error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.client.from('market_listings').update({ status: status }).eq('id', id)];
                    case 1:
                        error = (_a.sent()).error;
                        if (error)
                            throw error;
                        return [4 /*yield*/, FX.trackActivity('market_listing_status_changed', 'market_listing', id, { status: status })];
                    case 2:
                        _a.sent();
                        toast("Listing ".concat(status === 'sold' ? 'marked as sold' : status === 'hidden' ? 'hidden' : 'published', "."));
                        return [4 /*yield*/, loadBrowse()];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function bindBrowse() {
        var _this = this;
        fillSelect($('#market-category'), CATEGORIES, 'All categories');
        fillSelect($('#market-condition'), CONDITIONS, 'Any condition');
        $('#market-filter-form').addEventListener('submit', function (e) { e.preventDefault(); loadBrowse(); });
        $('#market-sort').addEventListener('change', loadBrowse);
        document.addEventListener('click', function (e) { return __awaiter(_this, void 0, void 0, function () {
            var status, err_1, response, error;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        status = e.target.closest('[data-listing-status]');
                        if (!status) return [3 /*break*/, 5];
                        status.disabled = true;
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, updateListingStatus(status.dataset.listingId, status.dataset.listingStatus)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        err_1 = _a.sent();
                        toast(err_1.message);
                        status.disabled = false;
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                    case 5:
                        response = e.target.closest('[data-inquiry-status]');
                        if (!response) return [3 /*break*/, 7];
                        response.disabled = true;
                        return [4 /*yield*/, FX.client.from('market_inquiries').update({ status: response.dataset.inquiryStatus }).eq('id', response.dataset.inquiryId)];
                    case 6:
                        error = (_a.sent()).error;
                        if (error)
                            toast(error.message);
                        else {
                            toast('Request updated.');
                            loadInbox();
                        }
                        return [2 /*return*/];
                    case 7: return [2 /*return*/];
                }
            });
        }); });
        return loadBrowse();
    }
    function renderPhotoPreview(files) {
        var host = $('#listing-photo-preview');
        if (!host)
            return;
        (host._urls || []).forEach(URL.revokeObjectURL);
        host._urls = [];
        if (!files.length) {
            host.innerHTML = '<span>Your photo previews will appear here before publishing.</span>';
            return;
        }
        host.innerHTML = files.map(function (file, i) { var url = URL.createObjectURL(file); host._urls.push(url); return "<div class=\"market-preview-tile\"><img src=\"".concat(url, "\" alt=\"Selected item photo ").concat(i + 1, "\"><button type=\"button\" data-remove-photo=\"").concat(i, "\" aria-label=\"Remove photo\">\u00D7</button></div>"); }).join('');
    }
    function reverseGeocode(lat, lon) {
        return __awaiter(this, void 0, void 0, function () {
            var r, d, a, _1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        _a.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=en&lat=".concat(encodeURIComponent(lat), "&lon=").concat(encodeURIComponent(lon)))];
                    case 1:
                        r = _a.sent();
                        if (!r.ok)
                            return [2 /*return*/, ''];
                        return [4 /*yield*/, r.json()];
                    case 2:
                        d = _a.sent();
                        a = d.address || {};
                        return [2 /*return*/, [a.suburb || a.neighbourhood || a.village || a.town || a.city, a.state, a.country].filter(Boolean).join(', ') || d.display_name || ''];
                    case 3:
                        _1 = _a.sent();
                        return [2 /*return*/, ''];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    function initMap() {
        var _this = this;
        var host = $('#market-location-map');
        if (!host || !window.L)
            return;
        var map = L.map(host, { scrollWheelZoom: false }).setView([9.082, 8.675], 6);
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: '&copy; OpenStreetMap contributors &copy; CARTO' }).addTo(map);
        var marker = null;
        function pin(lat_1, lon_1) {
            return __awaiter(this, arguments, void 0, function (lat, lon, label) {
                var place, _a;
                var _this = this;
                if (label === void 0) { label = ''; }
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            $('#listing-latitude').value = String(lat);
                            $('#listing-longitude').value = String(lon);
                            if (marker)
                                marker.setLatLng([lat, lon]);
                            else
                                marker = L.marker([lat, lon], { draggable: true }).addTo(map);
                            marker.off('dragend');
                            marker.on('dragend', function (e) { return __awaiter(_this, void 0, void 0, function () { var p; return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        p = e.target.getLatLng();
                                        return [4 /*yield*/, pin(p.lat, p.lng)];
                                    case 1:
                                        _a.sent();
                                        return [2 /*return*/];
                                }
                            }); }); });
                            _a = label;
                            if (_a) return [3 /*break*/, 2];
                            return [4 /*yield*/, reverseGeocode(lat, lon)];
                        case 1:
                            _a = (_b.sent());
                            _b.label = 2;
                        case 2:
                            place = _a;
                            if (place)
                                $('#listing-location').value = place;
                            else if (!$('#listing-location').value)
                                $('#listing-location').value = "".concat(Number(lat).toFixed(5), ", ").concat(Number(lon).toFixed(5));
                            return [2 /*return*/];
                    }
                });
            });
        }
        map.on('click', function (e) { return pin(e.latlng.lat, e.latlng.lng); });
        $('#market-map-current').addEventListener('click', function () { if (!navigator.geolocation) {
            toast('Location services are not available in this browser.');
            return;
        } navigator.geolocation.getCurrentPosition(function (p) { return __awaiter(_this, void 0, void 0, function () { var _a, latitude, longitude; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = p.coords, latitude = _a.latitude, longitude = _a.longitude;
                    map.setView([latitude, longitude], 14);
                    return [4 /*yield*/, pin(latitude, longitude)];
                case 1:
                    _b.sent();
                    return [2 /*return*/];
            }
        }); }); }, function () { return toast('Could not read your location. You can tap the map to choose manually.'); }, { enableHighAccuracy: true, timeout: 10000 }); });
        $('#market-map-find').addEventListener('click', function () { return __awaiter(_this, void 0, void 0, function () { var term, btn, r, arr, p, lat, lon, err_2; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    term = $('#market-map-search').value.trim();
                    if (!term) {
                        toast('Enter a place to search for.');
                        return [2 /*return*/];
                    }
                    btn = $('#market-map-find');
                    btn.disabled = true;
                    _a.label = 1;
                case 1:
                    _a.trys.push([1, 5, 6, 7]);
                    return [4 /*yield*/, fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=en&addressdetails=1&limit=1&q=".concat(encodeURIComponent(term)))];
                case 2:
                    r = _a.sent();
                    return [4 /*yield*/, r.json()];
                case 3:
                    arr = _a.sent();
                    if (!arr.length)
                        throw new Error('Place not found. Try a nearby town or landmark.');
                    p = arr[0], lat = Number(p.lat), lon = Number(p.lon);
                    map.setView([lat, lon], 14);
                    return [4 /*yield*/, pin(lat, lon, p.display_name.split(',').slice(0, 3).join(', '))];
                case 4:
                    _a.sent();
                    return [3 /*break*/, 7];
                case 5:
                    err_2 = _a.sent();
                    toast(err_2.message);
                    return [3 /*break*/, 7];
                case 6:
                    btn.disabled = false;
                    return [7 /*endfinally*/];
                case 7: return [2 /*return*/];
            }
        }); }); });
        setTimeout(function () { return map.invalidateSize(); }, 220);
    }
    function initSell() {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                // Wire the form immediately. Authentication and database requests happen
                // only when a member submits, so a slow session refresh cannot freeze the
                // Sell page or prevent photo previews/location controls from responding.
                fillSelect($('#listing-category'), CATEGORIES, 'Choose a category');
                fillSelect($('#listing-condition'), CONDITIONS, 'Choose condition');
                initMap();
                $('#listing-photos').addEventListener('change', function () { var files = __spreadArray([], __read($('#listing-photos').files), false); if (files.length > 10 || files.some(function (f) { return !f.type.startsWith('image/') || f.size > 15 * 1024 * 1024; })) {
                    toast('Choose up to 10 images, each no larger than 15 MB.');
                    $('#listing-photos').value = '';
                    renderPhotoPreview([]);
                    return;
                } renderPhotoPreview(files); });
                $('#listing-photo-preview').addEventListener('click', function (e) { var btn = e.target.closest('[data-remove-photo]'); if (!btn)
                    return; var dt = new DataTransfer(); __spreadArray([], __read($('#listing-photos').files), false).forEach(function (f, i) { if (i !== Number(btn.dataset.removePhoto))
                    dt.items.add(f); }); $('#listing-photos').files = dt.files; renderPhotoPreview(__spreadArray([], __read(dt.files), false)); });
                $('#market-sell-form').addEventListener('submit', function (e) { return __awaiter(_this, void 0, void 0, function () {
                    var files, message, button, title, description, price, locationName, latitude, longitude, failValidation, originalLabel, uploaded, listingId, sellerId, activeUser, _a, listing, error, i, path, records, mediaError, _b, published, publishError, err_3, cleanupIssue, cleanup, cleanupError_1, removal, removalError_1;
                    var _c;
                    return __generator(this, function (_d) {
                        switch (_d.label) {
                            case 0:
                                e.preventDefault();
                                files = __spreadArray([], __read($('#listing-photos').files), false), message = $('#market-sell-message'), button = $('#market-publish');
                                title = $('#listing-title').value.trim(), description = $('#listing-description').value.trim();
                                price = Number($('#listing-price').value), locationName = $('#listing-location').value.trim();
                                latitude = $('#listing-latitude').value ? Number($('#listing-latitude').value) : null, longitude = $('#listing-longitude').value ? Number($('#listing-longitude').value) : null;
                                failValidation = function (text) { message.textContent = text; message.dataset.kind = 'error'; };
                                if (title.length < 4 || title.length > 120) {
                                    failValidation('Item title must contain between 4 and 120 characters.');
                                    return [2 /*return*/];
                                }
                                if (description.length < 10 || description.length > 5000) {
                                    failValidation('Description must contain between 10 and 5,000 characters.');
                                    return [2 /*return*/];
                                }
                                if (!Number.isFinite(price) || price <= 0) {
                                    failValidation('Enter a valid price greater than zero.');
                                    return [2 /*return*/];
                                }
                                if (files.length < 2 || files.length > 10) {
                                    failValidation('Please select at least 2 and no more than 10 item photographs.');
                                    return [2 /*return*/];
                                }
                                if (files.some(function (file) { return !file.type.startsWith('image/') || file.size > 15 * 1024 * 1024; })) {
                                    failValidation('Use JPG, PNG, WEBP or GIF images, each no larger than 15 MB.');
                                    return [2 /*return*/];
                                }
                                if (!locationName || !$('#market-location-country-code').value || !$('#market-location-state-name').value || !$('#market-location-district-name').value || !$('#market-location-town-name').value) {
                                    failValidation('Choose the country, state or region, district and town from the location dropdowns before publishing.');
                                    return [2 /*return*/];
                                }
                                if (!FX.enabled('market_enabled')) {
                                    failValidation('Frnxup-Market is temporarily disabled by administrators.');
                                    return [2 /*return*/];
                                }
                                if (!FX.enabled('uploads_enabled')) {
                                    failValidation('Marketplace photo uploads are currently disabled by administrators. Please contact the Frnxup team.');
                                    return [2 /*return*/];
                                }
                                originalLabel = button.textContent;
                                button.disabled = true;
                                button.textContent = 'Publishing…';
                                message.textContent = 'Checking your secure Frnxup session…';
                                uploaded = [], listingId = null, sellerId = null;
                                _d.label = 1;
                            case 1:
                                _d.trys.push([1, 10, 19, 20]);
                                return [4 /*yield*/, getVerifiedMarketUser()];
                            case 2:
                                activeUser = _d.sent();
                                if (!activeUser)
                                    throw new Error('Sign in to your Frnxup account before publishing a Marketplace item.');
                                sellerId = activeUser.id;
                                message.textContent = 'Preparing your listing…';
                                return [4 /*yield*/, FX.client.from('market_listings').insert({
                                        seller_id: sellerId,
                                        title: title,
                                        description: description,
                                        category: $('#listing-category').value,
                                        price: price,
                                        condition: $('#listing-condition').value, location_name: locationName, country_code: $('#market-location-country-code').value || null, country_name: $('#market-location-country-name').value || null, state_code: $('#market-location-state-code').value || null, state_region: $('#market-location-state-name').value || null, district_code: $('#market-location-district-code').value || null, district_area: $('#market-location-district-name').value || null, town_code: $('#market-location-town-code').value || null, town_city: $('#market-location-town-name').value || null, street_address: $('#market-location-street-value').value || null,
                                        latitude: latitude,
                                        longitude: longitude,
                                        status: 'draft'
                                    }).select('id').single()];
                            case 3:
                                _a = _d.sent(), listing = _a.data, error = _a.error;
                                if (error)
                                    throw error;
                                listingId = listing.id;
                                i = 0;
                                _d.label = 4;
                            case 4:
                                if (!(i < files.length)) return [3 /*break*/, 7];
                                message.textContent = "Uploading photograph ".concat(i + 1, " of ").concat(files.length, "\u2026");
                                button.textContent = "Uploading ".concat(i + 1, "/").concat(files.length);
                                return [4 /*yield*/, uploadMarketplacePhoto(files[i], sellerId)];
                            case 5:
                                path = _d.sent();
                                uploaded.push(path);
                                _d.label = 6;
                            case 6:
                                i++;
                                return [3 /*break*/, 4];
                            case 7:
                                message.textContent = 'Saving photographs to your listing…';
                                records = uploaded.map(function (path, i) { return ({ listing_id: listingId, seller_id: sellerId, storage_path: path, sort_order: i + 1 }); });
                                return [4 /*yield*/, FX.client.from('market_listing_media').insert(records)];
                            case 8:
                                mediaError = (_d.sent()).error;
                                if (mediaError)
                                    throw mediaError;
                                message.textContent = 'Publishing your item…';
                                return [4 /*yield*/, FX.client.from('market_listings').update({ status: 'published' })
                                        .eq('id', listingId).eq('seller_id', sellerId).select('id,status').single()];
                            case 9:
                                _b = _d.sent(), published = _b.data, publishError = _b.error;
                                if (publishError)
                                    throw publishError;
                                if (!published || published.status !== 'published')
                                    throw new Error('Frnxup could not confirm that your item was published. Please check My listings before trying again.');
                                toast('Your item is now listed on Frnxup-Market.');
                                location.href = "/Market/item.html?id=".concat(encodeURIComponent(listingId));
                                return [3 /*break*/, 20];
                            case 10:
                                err_3 = _d.sent();
                                cleanupIssue = '';
                                if (!listingId) return [3 /*break*/, 14];
                                _d.label = 11;
                            case 11:
                                _d.trys.push([11, 13, , 14]);
                                return [4 /*yield*/, FX.client.from('market_listings').delete().eq('id', listingId).eq('seller_id', sellerId)];
                            case 12:
                                cleanup = _d.sent();
                                if (cleanup.error)
                                    cleanupIssue = cleanup.error.message;
                                return [3 /*break*/, 14];
                            case 13:
                                cleanupError_1 = _d.sent();
                                cleanupIssue = cleanupError_1.message || 'Draft listing cleanup failed.';
                                return [3 /*break*/, 14];
                            case 14:
                                if (!uploaded.length) return [3 /*break*/, 18];
                                _d.label = 15;
                            case 15:
                                _d.trys.push([15, 17, , 18]);
                                return [4 /*yield*/, FX.client.storage.from(((_c = window.FRNXUP_CONFIG) === null || _c === void 0 ? void 0 : _c.MEDIA_BUCKET) || 'frnxup-media').remove(uploaded)];
                            case 16:
                                removal = _d.sent();
                                if (removal.error)
                                    cleanupIssue = [cleanupIssue, removal.error.message].filter(Boolean).join(' · ');
                                return [3 /*break*/, 18];
                            case 17:
                                removalError_1 = _d.sent();
                                cleanupIssue = [cleanupIssue, removalError_1.message || 'Photo cleanup failed.'].filter(Boolean).join(' · ');
                                return [3 /*break*/, 18];
                            case 18:
                                if (cleanupIssue)
                                    console.warn('Marketplace failed-listing cleanup needs review:', cleanupIssue);
                                FXStates.failUpload(message, marketplacePublishError(err_3), {
                                    title: 'Your Marketplace item could not be published',
                                    message: cleanupIssue ? 'The listing failed and Frnxup could not remove every temporary upload. Please contact support before retrying.' : 'Your listing was not published. Check the details below, then retry.',
                                    showDetail: true,
                                    retry: cleanupIssue ? null : function () { return $('#market-sell-form').requestSubmit(); }
                                });
                                return [3 /*break*/, 20];
                            case 19:
                                button.disabled = false;
                                button.textContent = originalLabel;
                                return [7 /*endfinally*/];
                            case 20: return [2 /*return*/];
                        }
                    });
                }); });
                return [2 /*return*/];
            });
        });
    }
    function contactSeller(type) {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, FX.loadUser()];
                    case 1:
                        user = _a.sent();
                        if (!user) {
                            FX.showAuthNotice('Sign in to contact the seller.');
                            return [2 /*return*/];
                        }
                        if (!selectedContact)
                            return [2 /*return*/];
                        if (user.id === selectedContact.seller_id) {
                            toast('This is your own listing.');
                            return [2 /*return*/];
                        }
                        $('#market-contact-title').textContent = type === 'purchase' ? 'Request to buy' : 'Message seller';
                        $('#market-contact-caption').textContent = type === 'purchase' ? 'Send a purchase request to the seller.' : 'Ask the seller a question about this item.';
                        $('#market-contact-message').value = type === 'purchase' ? 'Hello, I would like to buy this item. Is it still available?' : '';
                        $('#market-contact-modal').dataset.type = type;
                        $('#market-contact-modal').classList.add('open');
                        $('#market-contact-modal').setAttribute('aria-hidden', 'false');
                        $('#market-contact-message').focus();
                        return [2 /*return*/];
                }
            });
        });
    }
    function loadItem() {
        return __awaiter(this, void 0, void 0, function () {
            var id, host, _a, item, error, user, media, mediaError_3, _b, seller, sellerError, avatar, _c, first;
            var _this = this;
            var _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        id = query.get('id');
                        host = $('#market-item-detail');
                        if (!FX.client) {
                            FXStates.render(host, 'configuration');
                            return [2 /*return*/];
                        }
                        if (!id) {
                            FXStates.render(host, 'unavailable', { title: 'No Marketplace item selected', message: 'Open an item from the Marketplace to see its details.' });
                            return [2 /*return*/];
                        }
                        if (host.dataset.fxHasContent !== 'true')
                            FXStates.loading(host, { title: 'Loading item details', message: 'Fetching the listing, seller and photos.' });
                        return [4 /*yield*/, FX.client.from('market_listings').select('*').eq('id', id).maybeSingle()];
                    case 1:
                        _a = _f.sent(), item = _a.data, error = _a.error;
                        if (error) {
                            FXStates.fail(host, error, { retry: loadItem });
                            return [2 /*return*/];
                        }
                        if (!item) {
                            FXStates.render(host, 'unavailable', { title: 'This item is unavailable', message: 'It may have been removed or is no longer public.' });
                            return [2 /*return*/];
                        }
                        if (item.status !== 'published' && item.seller_id !== ((_d = FX.user) === null || _d === void 0 ? void 0 : _d.id)) {
                            FXStates.render(host, 'unavailable', { title: 'This item is no longer available', message: 'The seller has hidden, sold or removed this listing.' });
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, FX.loadUser()];
                    case 2:
                        user = _f.sent();
                        _f.label = 3;
                    case 3:
                        _f.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, fetchMedia(id)];
                    case 4:
                        media = _f.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        mediaError_3 = _f.sent();
                        FXStates.fail(host, mediaError_3, { retry: loadItem, title: 'Marketplace photos could not be loaded' });
                        return [2 /*return*/];
                    case 6: return [4 /*yield*/, FX.client.from('profiles').select('id,username,display_name,avatar_path').eq('id', item.seller_id).maybeSingle()];
                    case 7:
                        _b = _f.sent(), seller = _b.data, sellerError = _b.error;
                        if (sellerError) {
                            FXStates.fail(host, sellerError, { retry: loadItem, title: 'Seller information could not be loaded' });
                            return [2 /*return*/];
                        }
                        selectedContact = __assign(__assign({}, item), { seller_id: item.seller_id });
                        if (!user || user.id !== item.seller_id)
                            FX.client.rpc('frnxup_market_increment_view', { p_listing_id: id });
                        if (!(seller === null || seller === void 0 ? void 0 : seller.avatar_path)) return [3 /*break*/, 9];
                        return [4 /*yield*/, FX.mediaUrl(seller.avatar_path)];
                    case 8:
                        _c = _f.sent();
                        return [3 /*break*/, 10];
                    case 9:
                        _c = '';
                        _f.label = 10;
                    case 10:
                        avatar = _c;
                        first = ((_e = media[0]) === null || _e === void 0 ? void 0 : _e.url) || '';
                        host.innerHTML = "<section class=\"market-item-gallery\"><div class=\"market-item-hero\" id=\"market-item-hero\">".concat(first ? "<img src=\"".concat(esc(first), "\" alt=\"").concat(esc(item.title), "\">") : '<span class="market-no-image">▧</span>', "</div><div class=\"market-thumbs\">").concat(media.map(function (m, i) { return "<button type=\"button\" data-item-photo=\"".concat(i, "\" class=\"").concat(i === 0 ? 'active' : '', "\" aria-label=\"Show photo ").concat(i + 1, "\"><img src=\"").concat(esc(m.url), "\" alt=\"\"></button>"); }).join(''), "</div></section>\n    <aside class=\"market-item-card\"><span class=\"market-eyebrow\">").concat(esc(item.category), "</span><h1>").concat(esc(item.title), "</h1><div class=\"market-item-price\">").concat(money(item.price), "</div><div class=\"market-item-location\">\u2316 ").concat(esc(item.location_name), " \u00B7 Listed ").concat(dateLabel(item.created_at), "</div><span class=\"market-condition\">").concat(esc(item.condition), "</span><p class=\"market-item-description\">").concat(esc(item.description), "</p><div class=\"market-seller-box\"><div class=\"market-seller-avatar\">").concat(avatar ? "<img src=\"".concat(esc(avatar), "\" alt=\"\">") : esc(((seller === null || seller === void 0 ? void 0 : seller.display_name) || (seller === null || seller === void 0 ? void 0 : seller.username) || 'S').slice(0, 1).toUpperCase()), "</div><div><small>Seller</small><br><a href=\"/Dashboard/profile.html?id=").concat(encodeURIComponent(item.seller_id), "\">").concat(esc((seller === null || seller === void 0 ? void 0 : seller.display_name) || (seller === null || seller === void 0 ? void 0 : seller.username) || 'Frnxup member'), "</a></div></div>\n    <div class=\"market-item-actions\"><button class=\"market-btn market-btn-primary\" id=\"market-request-buy\">Request to buy</button><button class=\"market-btn market-btn-secondary\" id=\"market-message-seller\">Send seller a message</button><button class=\"market-btn market-btn-secondary\" id=\"market-save-item\">\u2661 Save item</button><button class=\"market-btn market-btn-secondary\" id=\"market-report-item\">\u2691 Report listing</button></div>\n    <div class=\"market-boost-panel\"><h3>\uD83D\uDE80 Boost this item</h3><p>Boosted items receive sponsored placement in Marketplace. 1 week \u20A6200 \u00B7 2 weeks \u20A6400 \u00B7 3 weeks \u20A6600 \u00B7 4 weeks / month \u20A6800. Requests are reviewed by Frnxup admins.</p><select id=\"market-boost-weeks\"><option value=\"1\">1 week \u2014 \u20A6200</option><option value=\"2\">2 weeks \u2014 \u20A6400</option><option value=\"3\">3 weeks \u2014 \u20A6600</option><option value=\"4\">4 weeks / month \u2014 \u20A6800</option></select><input id=\"market-boost-reference\" maxlength=\"160\" placeholder=\"Payment reference (optional)\"><button class=\"market-btn market-btn-primary\" id=\"market-request-boost\">Request boost</button></div>\n    <small style=\"display:block;color:var(--muted);margin-top:12px;line-height:1.5\">Arrange inspection, collection and payment directly with the seller. Never pay before you are satisfied that the item and seller are genuine.</small></aside>");
                        FXStates.loaded(host);
                        if ((user === null || user === void 0 ? void 0 : user.id) === item.seller_id) {
                            $('#market-request-buy').hidden = true;
                            $('#market-message-seller').hidden = true;
                            $('#market-save-item').hidden = true;
                        }
                        $('#market-item-hero').dataset.main = first;
                        host.addEventListener('click', function (e) { var _a; var thumb = e.target.closest('[data-item-photo]'); if (thumb) {
                            var n = Number(thumb.dataset.itemPhoto);
                            $('#market-item-hero').innerHTML = "<img src=\"".concat(esc(((_a = media[n]) === null || _a === void 0 ? void 0 : _a.url) || ''), "\" alt=\"").concat(esc(item.title), "\">");
                            host.querySelectorAll('[data-item-photo]').forEach(function (x) { return x.classList.toggle('active', x === thumb); });
                        } });
                        $('#market-request-buy').onclick = function () { return contactSeller('purchase'); };
                        $('#market-message-seller').onclick = function () { return contactSeller('message'); };
                        $('#market-save-item').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var u, error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, FX.loadUser()];
                                case 1:
                                    u = _a.sent();
                                    if (!u) {
                                        FX.showAuthNotice('Sign in to save this item.');
                                        return [2 /*return*/];
                                    }
                                    return [4 /*yield*/, FX.client.from('market_saved_listings').upsert({ user_id: u.id, listing_id: id }, { onConflict: 'user_id,listing_id' })];
                                case 2:
                                    error = (_a.sent()).error;
                                    if (error)
                                        toast(error.message);
                                    else {
                                        toast('Item saved.');
                                        FX.trackActivity('market_item_saved', 'market_listing', id);
                                    }
                                    return [2 /*return*/];
                            }
                        }); }); };
                        $('#market-report-item').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var u, reason, error; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, FX.loadUser()];
                                case 1:
                                    u = _a.sent();
                                    if (!u) {
                                        FX.showAuthNotice('Sign in to report a listing.');
                                        return [2 /*return*/];
                                    }
                                    reason = prompt('Tell Frnxup why this listing should be reviewed:');
                                    if (!reason || reason.trim().length < 5)
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('market_reports').insert({ listing_id: id, reporter_id: u.id, reason: reason.trim() })];
                                case 2:
                                    error = (_a.sent()).error;
                                    if (error)
                                        toast(error.message);
                                    else
                                        toast('Report sent to the Frnxup moderation team.');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        $('#market-request-boost').onclick = function () { return __awaiter(_this, void 0, void 0, function () { var u, weeks, amount, error; var _a; return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0: return [4 /*yield*/, FX.loadUser()];
                                case 1:
                                    u = _b.sent();
                                    if (!u) {
                                        FX.showAuthNotice('Sign in to request a listing boost.');
                                        return [2 /*return*/];
                                    }
                                    if (((_a = FX.settings) === null || _a === void 0 ? void 0 : _a.market_boosts_enabled) === false) {
                                        toast('Marketplace boosts are temporarily disabled.');
                                        return [2 /*return*/];
                                    }
                                    weeks = Number($('#market-boost-weeks').value);
                                    amount = weeks * 200;
                                    if (!confirm("Submit a ".concat(weeks, "-week boost request for \u20A6").concat(amount.toLocaleString(), "? The boost begins after admin payment review.")))
                                        return [2 /*return*/];
                                    return [4 /*yield*/, FX.client.from('market_boosts').insert({ listing_id: id, payer_id: u.id, duration_weeks: weeks, amount_ngn: amount, payment_reference: $('#market-boost-reference').value.trim(), status: 'pending_review' })];
                                case 2:
                                    error = (_b.sent()).error;
                                    if (error)
                                        toast(error.message);
                                    else
                                        toast('Boost request submitted for admin review.');
                                    return [2 /*return*/];
                            }
                        }); }); };
                        $('#market-contact-form').onsubmit = function (e) { return __awaiter(_this, void 0, void 0, function () { var u, type, message, btn, error_1, err_4; return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    e.preventDefault();
                                    return [4 /*yield*/, FX.loadUser()];
                                case 1:
                                    u = _a.sent();
                                    if (!u) {
                                        FX.showAuthNotice('Sign in to contact the seller.');
                                        return [2 /*return*/];
                                    }
                                    type = $('#market-contact-modal').dataset.type;
                                    message = $('#market-contact-message').value.trim();
                                    if (message.length < 2)
                                        return [2 /*return*/];
                                    btn = $('#market-contact-submit');
                                    btn.disabled = true;
                                    _a.label = 2;
                                case 2:
                                    _a.trys.push([2, 4, 5, 6]);
                                    return [4 /*yield*/, FX.client.from('market_inquiries').insert({ listing_id: id, buyer_id: u.id, seller_id: item.seller_id, request_type: type, message: message, status: 'pending' })];
                                case 3:
                                    error_1 = (_a.sent()).error;
                                    if (error_1)
                                        throw error_1;
                                    $('#market-contact-modal').classList.remove('open');
                                    toast(type === 'purchase' ? 'Purchase request sent to seller.' : 'Message sent to seller.');
                                    return [3 /*break*/, 6];
                                case 4:
                                    err_4 = _a.sent();
                                    FXStates.fail($('#market-contact-feedback'), err_4, { retry: function () { return $('#market-contact-form').requestSubmit(); }, title: 'Your message could not be sent' });
                                    return [3 /*break*/, 6];
                                case 5:
                                    btn.disabled = false;
                                    return [7 /*endfinally*/];
                                case 6: return [2 /*return*/];
                            }
                        }); }); };
                        document.querySelector('[data-close-contact]').onclick = function () { $('#market-contact-modal').classList.remove('open'); $('#market-contact-modal').setAttribute('aria-hidden', 'true'); };
                        return [4 /*yield*/, FX.trackActivity('market_item_view', 'market_listing', id, { title: item.title })];
                    case 11:
                        _f.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () {
        var page, error_2, page_1, host;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 11, , 12]);
                    // Core profile/MFA hydration is shared with every Frnxup page. Keep it from
                    // blocking Marketplace controls indefinitely when the network is slow.
                    return [4 /*yield*/, settleWithin(FX.loadUser(), 6500)];
                case 1:
                    // Core profile/MFA hydration is shared with every Frnxup page. Keep it from
                    // blocking Marketplace controls indefinitely when the network is slow.
                    _a.sent();
                    return [4 /*yield*/, settleWithin(FX.loadSettings(), 3500)];
                case 2:
                    _a.sent();
                    page = document.body.dataset.marketPage;
                    if (!(page === 'browse')) return [3 /*break*/, 5];
                    if (!checkEnabled()) return [3 /*break*/, 4];
                    return [4 /*yield*/, bindBrowse()];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4: return [3 /*break*/, 10];
                case 5:
                    if (!(page === 'sell')) return [3 /*break*/, 8];
                    if (!checkEnabled()) return [3 /*break*/, 7];
                    return [4 /*yield*/, initSell()];
                case 6:
                    _a.sent();
                    _a.label = 7;
                case 7: return [3 /*break*/, 10];
                case 8:
                    if (!(page === 'item')) return [3 /*break*/, 10];
                    if (!checkEnabled()) return [3 /*break*/, 10];
                    return [4 /*yield*/, loadItem()];
                case 9:
                    _a.sent();
                    _a.label = 10;
                case 10: return [3 /*break*/, 12];
                case 11:
                    error_2 = _a.sent();
                    page_1 = document.body.dataset.marketPage;
                    host = page_1 === 'browse' && query.get('inbox') === '1' ? $('#market-inbox-list') : page_1 === 'item' ? $('#market-item-detail') : page_1 === 'sell' ? $('#market-sell-message') : $('#market-listing-grid');
                    if (host)
                        FXStates.fail(host, error_2, { retry: function () { return page_1 === 'browse' ? (query.get('inbox') === '1' ? loadInbox() : loadBrowse()) : page_1 === 'item' ? loadItem() : initSell(); } });
                    return [3 /*break*/, 12];
                case 12: return [2 /*return*/];
            }
        });
    }); });
})();
