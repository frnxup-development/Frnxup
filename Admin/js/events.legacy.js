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
    var $ = function (s) { return document.querySelector(s); };
    var events = [];
    var esc = FX.esc;
    var role = '';
    function access() {
        return __awaiter(this, void 0, void 0, function () { var a; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, FX.loadUser()];
                case 1:
                    _a.sent();
                    if (!FX.user)
                        throw new Error('Sign in as an administrator.');
                    return [4 /*yield*/, FX.admin('verify_access')];
                case 2:
                    a = _a.sent();
                    if (!(a === null || a === void 0 ? void 0 : a.ok) || !a.staff_session_valid || !['owner', 'admin'].includes(a.role))
                        throw new Error('Only a signed-in owner or administrator can manage events.');
                    role = a.role;
                    return [2 /*return*/];
            }
        }); });
    }
    function dateRule() { var type = $('#ev-date-type').value; var r = { type: type }; if (type === 'fixed') {
        r.month = Number($('#ev-month').value);
        r.day = Number($('#ev-day').value);
    } if (type === 'easter_offset')
        r.offset_days = Number($('#ev-offset').value); if (type === 'nth_weekday') {
        r.month = Number($('#ev-month').value);
        r.weekday = Number($('#ev-weekday').value);
        r.occurrence = Number($('#ev-occurrence').value);
    } if (type === 'last_weekday') {
        r.month = Number($('#ev-month').value);
        r.weekday = Number($('#ev-weekday').value);
    } return r; }
    function updateRuleFields() { var t = $('#ev-date-type').value; $('#ev-month-wrap').hidden = !['fixed', 'nth_weekday', 'last_weekday'].includes(t); $('#ev-day-wrap').hidden = t !== 'fixed'; $('#ev-offset-wrap').hidden = t !== 'easter_offset'; $('#ev-weekday-wrap').hidden = !['nth_weekday', 'last_weekday'].includes(t); $('#ev-occurrence-wrap').hidden = t !== 'nth_weekday'; }
    function renderPreview() { var title = $('#ev-greeting-title').value.trim() || $('#ev-title').value.trim() || 'Your event greeting'; var body = $('#ev-greeting-body').value.trim() || 'A special occasion from Frnxup.'; var emoji = $('#ev-emoji').value.trim() || '🎉'; var accent = $('#ev-accent').value || '#76519B'; var image = $('#ev-animation').value.trim() || $('#ev-image').value.trim(); var safe = image && (image.startsWith('/Asset/celebrations/') || /^https:\/\//i.test(image)) ? image : ''; $('#event-card-preview').innerHTML = "".concat(safe ? "<img src=\"".concat(esc(safe), "\" alt=\"Event artwork preview\" style=\"width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin-bottom:10px\">") : '', "<span class=\"fx-system-label\">FRNXUP EVENT PREVIEW</span><h4>").concat(esc(emoji), " ").concat(esc(title), "</h4><p>").concat(esc(body), "</p>"); $('#event-card-preview').style.setProperty('--card-accent', accent); }
    function reset() { $('#event-form').reset(); $('#ev-id').value = ''; $('#ev-accent').value = '#76519B'; $('#ev-category').value = 'awareness'; $('#ev-region').value = 'GLOBAL'; $('#ev-date-type').value = 'fixed'; $('#ev-active').checked = $('#ev-dashboard').checked = $('#ev-notification').checked = true; $('#ev-dm').checked = false; $('#event-form-title').textContent = 'Create an event'; $('#event-form-status').textContent = ''; updateRuleFields(); }
    function fill(e) { var _a, _b, _c, _d, _e, _f, _g; $('#ev-id').value = e.id; $('#ev-slug').value = e.slug; $('#ev-title').value = e.title; $('#ev-category').value = e.category; $('#ev-region').value = e.region_code; $('#ev-date-type').value = ((_a = e.date_rule) === null || _a === void 0 ? void 0 : _a.type) || 'fixed'; $('#ev-emoji').value = e.emoji || '🎉'; $('#ev-month').value = ((_b = e.date_rule) === null || _b === void 0 ? void 0 : _b.month) || 12; $('#ev-day').value = ((_c = e.date_rule) === null || _c === void 0 ? void 0 : _c.day) || 25; $('#ev-offset').value = ((_d = e.date_rule) === null || _d === void 0 ? void 0 : _d.offset_days) || 0; $('#ev-weekday').value = (_f = (_e = e.date_rule) === null || _e === void 0 ? void 0 : _e.weekday) !== null && _f !== void 0 ? _f : 0; $('#ev-occurrence').value = ((_g = e.date_rule) === null || _g === void 0 ? void 0 : _g.occurrence) || 2; $('#ev-greeting-title').value = e.greeting_title || ''; $('#ev-greeting-body').value = e.greeting_body || ''; $('#ev-accent').value = e.accent || '#76519B'; $('#ev-image').value = e.image_url || ''; $('#ev-animation').value = e.animation_url || ''; $('#ev-source').value = e.source_note || ''; $('#ev-active').checked = e.is_active; $('#ev-dashboard').checked = e.show_dashboard; $('#ev-notification').checked = e.send_notification; $('#ev-dm').checked = e.send_dm; $('#ev-priority').value = e.priority || 50; $('#event-form-title').textContent = "Edit: ".concat(e.title); updateRuleFields(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    function render() { var q = $('#event-search').value.trim().toLowerCase(); var list = events.filter(function (e) { return "".concat(e.title, " ").concat(e.slug, " ").concat(e.region_code, " ").concat(e.category).toLowerCase().includes(q); }); $('#event-list').innerHTML = list.length ? list.map(function (e) { return "<div class=\"event-row\"><div><b>".concat(esc(e.emoji || '🎉'), " ").concat(esc(e.title), "</b><small>").concat(esc(e.slug), " \u00B7 ").concat(esc(e.category), " \u00B7 ").concat(esc(e.region_code), " \u00B7 ").concat(e.is_active ? 'Active' : 'Inactive', "</small></div><div class=\"event-tools\"><button class=\"admin-action\" data-edit=\"").concat(e.id, "\">Edit</button><button class=\"admin-action\" data-toggle=\"").concat(e.id, "\">").concat(e.is_active ? 'Deactivate' : 'Activate', "</button></div></div>"); }).join('') : '<p class="sub">No events match.</p>'; $('#event-counts').textContent = "".concat(events.length, " events \u00B7 ").concat(events.filter(function (e) { return e.is_active; }).length, " active \u00B7 ").concat(events.filter(function (e) { return e.region_code === 'GLOBAL'; }).length, " worldwide"); }
    function loadMetrics() {
        return __awaiter(this, void 0, void 0, function () { var host, _a, data, error, labels, errors, rows; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    host = $('#event-delivery-metrics');
                    return [4 /*yield*/, FX.client.rpc('frnxup_admin_celebration_metrics')];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error) {
                        host.innerHTML = "<span class=\"sub\">Delivery report unavailable: ".concat(esc(error.message), "</span>");
                        return [2 /*return*/];
                    }
                    labels = [['total_events', 'Events in library'], ['active_events', 'Active events'], ['dms_sent_30d', 'Greeting DMs (30d)'], ['notifications_sent_30d', 'Notifications (30d)'], ['deliveries_30d', 'Delivery records (30d)'], ['failed_or_pending_dms', 'Failed / pending DMs'], ['birthday_notices_30d', 'Birthday notices (30d)'], ['memories_saved_30d', 'Memories saved (30d)']];
                    host.innerHTML = labels.map(function (_a) {
                        var _b = __read(_a, 2), k = _b[0], l = _b[1];
                        return "<div class=\"event-metric\"><b>".concat(Number((data === null || data === void 0 ? void 0 : data[k]) || 0).toLocaleString(), "</b><small>").concat(l, "</small></div>");
                    }).join('');
                    errors = $('#event-delivery-errors');
                    rows = (data === null || data === void 0 ? void 0 : data.last_delivery_errors) || [];
                    errors.innerHTML = rows.length ? rows.map(function (r) { return "<div class=\"event-delivery-error\"><b>".concat(esc(r.username || 'Member'), " \u00B7 ").concat(esc(r.occasion || 'celebration'), "</b><small>").concat(esc(r.error || 'Delivery remains pending'), " \u00B7 Attempts: ").concat(Number(r.attempts || 0), " \u00B7 ").concat(esc(r.processed_at || ''), "</small></div>"); }).join('') : '<span class="sub">No delivery errors recorded. Unsent messages are retried for up to 24 hourly attempts.</span>';
                    return [2 /*return*/];
            }
        }); });
    }
    function load() {
        return __awaiter(this, void 0, void 0, function () { var _a, data, error, sender; return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, FX.client.from('frnxup_events').select('*').order('region_code').order('priority').order('title')];
                case 1:
                    _a = _b.sent(), data = _a.data, error = _a.error;
                    if (error)
                        throw error;
                    events = data || [];
                    render();
                    return [4 /*yield*/, FX.client.from('frnxup_event_settings').select('system_sender_id').eq('singleton', true).maybeSingle()];
                case 2:
                    sender = (_b.sent()).data;
                    $('#event-sender-id').value = (sender === null || sender === void 0 ? void 0 : sender.system_sender_id) || '';
                    return [4 /*yield*/, loadMetrics()];
                case 3:
                    _b.sent();
                    return [2 /*return*/];
            }
        }); });
    }
    function save(e) {
        return __awaiter(this, void 0, void 0, function () {
            var status, type, region, image, anim, _a, _b, u, row, q, _c, data, error, id, year, date, oe;
            var e_1, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        e.preventDefault();
                        status = $('#event-form-status');
                        status.textContent = 'Saving…';
                        type = $('#ev-date-type').value;
                        region = $('#ev-region').value.trim().toUpperCase();
                        if (region !== 'GLOBAL' && !/^[A-Z]{2}$/.test(region))
                            throw new Error('Use GLOBAL or a valid two-letter ISO country code.');
                        image = $('#ev-image').value.trim() || null;
                        anim = $('#ev-animation').value.trim() || null;
                        try {
                            for (_a = __values([image, anim]), _b = _a.next(); !_b.done; _b = _a.next()) {
                                u = _b.value;
                                if (u && !u.startsWith('/Asset/celebrations/') && !/^https:\/\//i.test(u))
                                    throw new Error('Media URLs must be HTTPS or a Frnxup /Asset/celebrations/ path.');
                            }
                        }
                        catch (e_1_1) { e_1 = { error: e_1_1 }; }
                        finally {
                            try {
                                if (_b && !_b.done && (_d = _a.return)) _d.call(_a);
                            }
                            finally { if (e_1) throw e_1.error; }
                        }
                        row = { slug: $('#ev-slug').value.trim().toLowerCase(), title: $('#ev-title').value.trim(), category: $('#ev-category').value, region_code: $('#ev-region').value.trim().toUpperCase(), date_rule: dateRule(), emoji: $('#ev-emoji').value.trim() || '🎉', greeting_title: $('#ev-greeting-title').value.trim(), greeting_body: $('#ev-greeting-body').value.trim(), accent: $('#ev-accent').value, image_url: image, animation_url: anim, source_note: $('#ev-source').value.trim(), is_active: $('#ev-active').checked, show_dashboard: $('#ev-dashboard').checked, send_notification: $('#ev-notification').checked, send_dm: $('#ev-dm').checked, priority: Number($('#ev-priority').value) || 50, updated_at: new Date().toISOString() };
                        q = $('#ev-id').value ? FX.client.from('frnxup_events').update(row).eq('id', $('#ev-id').value) : FX.client.from('frnxup_events').insert(__assign(__assign({}, row), { created_by: FX.user.id }));
                        return [4 /*yield*/, q.select('id').single()];
                    case 1:
                        _c = _e.sent(), data = _c.data, error = _c.error;
                        if (error)
                            throw error;
                        id = data.id;
                        year = Number($('#occ-year').value);
                        date = $('#occ-date').value;
                        if (!date) return [3 /*break*/, 3];
                        return [4 /*yield*/, FX.client.from('frnxup_event_occurrences').upsert({ event_id: id, event_year: year, event_date: date, is_provisional: $('#occ-provisional').checked, notes: $('#occ-notes').value.trim(), updated_by: FX.user.id, updated_at: new Date().toISOString() }, { onConflict: 'event_id,event_year' })];
                    case 2:
                        oe = (_e.sent()).error;
                        if (oe)
                            throw oe;
                        _e.label = 3;
                    case 3:
                        status.textContent = 'Event saved.';
                        reset();
                        return [4 /*yield*/, load()];
                    case 4:
                        _e.sent();
                        return [2 /*return*/];
                }
            });
        });
    }
    function saveSettings() {
        return __awaiter(this, void 0, void 0, function () { var id, error; return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    id = $('#event-sender-id').value.trim() || null;
                    return [4 /*yield*/, FX.client.from('frnxup_event_settings').upsert({ singleton: true, system_sender_id: id, updated_by: FX.user.id, updated_at: new Date().toISOString() }, { onConflict: 'singleton' })];
                case 1:
                    error = (_a.sent()).error;
                    $('#event-settings-status').textContent = (error === null || error === void 0 ? void 0 : error.message) || 'System sender settings saved.';
                    return [2 /*return*/];
            }
        }); });
    }
    document.addEventListener('DOMContentLoaded', function () { return __awaiter(void 0, void 0, void 0, function () { var e_2; return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 3, , 4]);
                return [4 /*yield*/, access()];
            case 1:
                _a.sent();
                return [4 /*yield*/, load()];
            case 2:
                _a.sent();
                renderPreview();
                return [3 /*break*/, 4];
            case 3:
                e_2 = _a.sent();
                $('#event-list').textContent = e_2.message || 'Access denied.';
                return [3 /*break*/, 4];
            case 4:
                $('#ev-date-type').addEventListener('change', updateRuleFields);
                ['ev-title', 'ev-greeting-title', 'ev-greeting-body', 'ev-emoji', 'ev-accent', 'ev-image', 'ev-animation'].forEach(function (id) { return $('#' + id).addEventListener('input', renderPreview); });
                $('#event-reset').addEventListener('click', function () { reset(); renderPreview(); });
                $('#event-search').addEventListener('input', render);
                $('#event-form').addEventListener('submit', function (e) { return save(e).catch(function (err) { return $('#event-form-status').textContent = err.message; }); });
                $('#save-event-settings').addEventListener('click', function () { return saveSettings().catch(function (e) { return $('#event-settings-status').textContent = e.message; }); });
                $('#event-list').addEventListener('click', function (e) { return __awaiter(void 0, void 0, void 0, function () { var edit, toggle, row, row, error; return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            edit = e.target.closest('[data-edit]'), toggle = e.target.closest('[data-toggle]');
                            if (edit) {
                                row = events.find(function (x) { return x.id === edit.dataset.edit; });
                                if (row)
                                    fill(row);
                            }
                            if (!toggle) return [3 /*break*/, 3];
                            row = events.find(function (x) { return x.id === toggle.dataset.toggle; });
                            if (!row)
                                return [2 /*return*/];
                            return [4 /*yield*/, FX.client.from('frnxup_events').update({ is_active: !row.is_active, updated_at: new Date().toISOString() }).eq('id', row.id)];
                        case 1:
                            error = (_a.sent()).error;
                            if (error) {
                                alert(error.message);
                                return [2 /*return*/];
                            }
                            return [4 /*yield*/, load()];
                        case 2:
                            _a.sent();
                            _a.label = 3;
                        case 3: return [2 /*return*/];
                    }
                }); }); });
                return [2 /*return*/];
        }
    }); }); });
})();
