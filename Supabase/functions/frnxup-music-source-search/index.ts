import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const PROJECT_URL = Deno.env.get("SUPABASE_URL") || "https://jsjlcunuvkizbeeoewsk.supabase.co";
function serviceKey() {
  const map = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (map) { try { const parsed = JSON.parse(map); if (parsed.default) return String(parsed.default); } catch (_) {} }
  return Deno.env.get("SUPABASE_SECRET_KEY") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}
async function digest(value: string) { const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)); return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join(""); }
async function requireAdmin(req: Request, body: any, admin: any) {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Sign in as a Frnxup administrator to search music sources.");
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) throw new Error("Your Frnxup session has expired. Sign in again.");
  const { data: profile, error: profileError } = await admin.from("profiles").select("id,role,account_status").eq("id", data.user.id).maybeSingle();
  if (profileError || !profile || profile.account_status !== "active" || !["owner", "admin"].includes(String(profile.role || "").toLowerCase())) throw new Error("Only active Frnxup owners and administrators can search and import provider catalogues.");
  if (String(profile.role).toLowerCase() !== "owner") {
    const staffToken = String(body?.staff_session_token || "");
    if (!staffToken) throw new Error("Your separate Frnxup staff session is required. Sign in again in Admin.");
    const tokenHash = await digest(staffToken);
    const { data: session, error: sessionError } = await admin.from("admin_staff_sessions").select("id").eq("user_id", data.user.id).eq("token_hash", tokenHash).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (sessionError || !session) throw new Error("Your separate Frnxup staff session has expired. Sign in again with your staff credentials.");
  }
  return data.user;
}
function asDuration(value: any): number | null {
  if (typeof value === "string" && /^\d{1,2}:\d{2}(?::\d{2})?$/.test(value.trim())) {
    const parts=value.trim().split(":").map(Number); const seconds=parts.length===3?parts[0]*3600+parts[1]*60+parts[2]:parts[0]*60+parts[1];
    return Number.isFinite(seconds)&&seconds>0?Math.round(seconds):null;
  }
  const n = Number(value); return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}
function item(source_key: string, v: any, map: any = {}) {
  const duration = asDuration(map.duration ?? v.duration ?? v.duration_seconds ?? v.length);
  const title = String(map.title ?? v.title ?? v.name ?? v.track_name ?? "Untitled soundtrack").slice(0, 180);
  const artist = String(map.artist ?? v.artist ?? v.artist_name ?? v.username ?? v.creator ?? v.performer ?? "Unknown creator").slice(0, 160);
  const licenseCode = String(map.license ?? v.license ?? v.license_code ?? v.license_short_name ?? v.license_name ?? "Unknown").slice(0, 100);
  const licenseUrl = String(map.license_url ?? v.license_url ?? v.license_ccurl ?? v.licenseUrl ?? "").slice(0, 1000);
  const audioUrl = String(map.audio_url ?? v.preview_url ?? v.audio_url ?? v.download_url ?? v.audiodownload ?? v.audio ?? v.url ?? "");
  const coverUrl = String(map.cover_url ?? v.cover_url ?? v.album_image ?? v.image ?? v.thumbnail ?? v.thumbnail_url ?? "");
  const externalId = String(map.external_id ?? v.id ?? v.identifier ?? v.track_id ?? "");
  const detailUrl = String(map.detail_url ?? v.foreign_landing_url ?? v.shareurl ?? v.url ?? v.permalink ?? "");
  const attribution = String(map.attribution ?? v.attribution ?? v.creator ?? `${artist} — ${title}`).slice(0, 1000);
  const licenseType = (licenseCode + " " + licenseUrl).toLowerCase();
  const reusable = /(public domain|public-domain|cc0|creativecommons\.org\/licenses\/(?:by|by-sa)(?:\/|$)|cc[- ]?by(?:[- ]?4\.0)?|cc by 4\.0|cc[- ]?by[- ]?sa(?:[- ]?4\.0)?|cc by-sa|^by(?:-sa)?$)/i.test(licenseType) && !/(non.?commercial|\bnc\b|no.?derivatives|\bnd\b)/i.test(licenseType);
  return { source_key, external_id: externalId, title, artist, duration_seconds: duration, license_code: licenseCode, license_url: licenseUrl, attribution, audio_url: audioUrl, cover_url: coverUrl, detail_url: detailUrl, can_bulk_import: !!(audioUrl && duration !== null && duration <= 60 && reusable), review_required: true };
}
async function searchSource(key: string, query: string, page: number) {
  const take = 30;
  if (key === "rights_foundry") {
    const token = Deno.env.get("RIGHTS_FOUNDRY_API_TOKEN"); if (!token) throw new Error("Set the RIGHTS_FOUNDRY_API_TOKEN Edge Function secret to connect The Rights Foundry.");
    const url = new URL("https://api.therightsfoundry.com/v1/tracks"); url.searchParams.set("search", query); url.searchParams.set("durationMax", "60"); url.searchParams.set("limit", String(take)); url.searchParams.set("page", String(page));
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } }); if (!r.ok) throw new Error(`Rights Foundry returned ${r.status}.`);
    const j = await r.json(); return (j.data || []).filter((t: any) => Number(t.duration) > 0 && Number(t.duration) <= 60).map((t: any) => ({ ...item(key, t, { external_id: t.id, duration: t.duration, audio_url: t.asset_url, license: "Rights Foundry — sync licence required", license_url: "https://docs.therightsfoundry.com/", detail_url: `https://therightsfoundry.com/` }), can_bulk_import: true }));
  }
  if (key === "free_to_use") {
    const url = new URL("https://api.freetouse.com/v3/music/tracks/search"); url.searchParams.set("query", query); url.searchParams.set("limit", String(take)); url.searchParams.set("offset", String((page - 1) * take));
    const r = await fetch(url); if (!r.ok) throw new Error(`Free To Use returned ${r.status}.`); const j = await r.json();
    return (j.data || j.tracks || j.results || []).map((t: any) => item(key, t));
  }
  if (key === "freesound") {
    const token = Deno.env.get("FREESOUND_TOKEN"); if (!token) throw new Error("Set the FREESOUND_TOKEN Edge Function secret to connect Freesound.");
    const url = new URL("https://freesound.org/apiv2/search/text/"); url.searchParams.set("query", query); url.searchParams.set("filter", "duration:[0 TO 60]"); url.searchParams.set("fields", "id,name,username,duration,license,license_url,previews,tags,images,url,description"); url.searchParams.set("page_size", String(take)); url.searchParams.set("page", String(page)); url.searchParams.set("token", token);
    const r = await fetch(url); if (!r.ok) throw new Error(`Freesound returned ${r.status}.`); const j = await r.json();
    return (j.results || []).map((t: any) => item(key, t, { title: t.name, artist: t.username, duration: t.duration, license: t.license, license_url: t.license_url, audio_url: t.previews?.preview_hq_mp3 || t.previews?.preview_lq_mp3, cover_url: t.images?.waveform_m, detail_url: t.url }));
  }
  if (key === "jamendo") {
    const clientId = Deno.env.get("JAMENDO_CLIENT_ID"); if (!clientId) throw new Error("Set the JAMENDO_CLIENT_ID Edge Function secret to connect Jamendo.");
    const url = new URL("https://api.jamendo.com/v3.0/tracks/"); url.searchParams.set("client_id", clientId); url.searchParams.set("format", "json"); url.searchParams.set("limit", String(take)); url.searchParams.set("offset", String((page - 1) * take)); url.searchParams.set("search", query); url.searchParams.set("durationbetween", "1_60"); url.searchParams.set("include", "licenses"); url.searchParams.set("audioformat", "mp31"); url.searchParams.set("imagesize", "300");
    const r = await fetch(url); if (!r.ok) throw new Error(`Jamendo returned ${r.status}.`); const j = await r.json();
    return (j.results || []).map((t: any) => item(key, t, { title: t.name, artist: t.artist_name, duration: t.duration, license: t.license_ccurl || "Jamendo licence — review required", license_url: t.license_ccurl, audio_url: t.audiodownload || t.audio, cover_url: t.album_image, detail_url: t.shareurl }));
  }
  if (key === "openverse") {
    const url = new URL("https://api.openverse.org/v1/audio/"); url.searchParams.set("q", query); url.searchParams.set("page_size", String(take)); url.searchParams.set("page", String(page)); url.searchParams.set("length", "0,60"); url.searchParams.set("license", "cc0,by,by-sa"); url.searchParams.set("filter_dead", "true");
    const r = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "FrnxupMusicLibrary/1.0" } }); if (!r.ok) throw new Error(`Openverse returned ${r.status}.`); const j = await r.json();
    return (j.results || []).map((t: any) => item(key, t, { title: t.title, artist: t.creator, duration: t.duration, license: t.license, license_url: t.license_url, audio_url: t.url, cover_url: t.thumbnail, detail_url: t.foreign_landing_url, attribution: t.attribution }));
  }
  if (key === "internet_archive") {
    const url = new URL("https://archive.org/advancedsearch.php"); url.searchParams.set("q", `(${query}) AND mediatype:audio`); url.searchParams.append("fl[]", "identifier"); url.searchParams.append("fl[]", "title"); url.searchParams.append("fl[]", "creator"); url.searchParams.append("fl[]", "licenseurl"); url.searchParams.set("rows", String(Math.min(take, 12))); url.searchParams.set("page", String(page)); url.searchParams.set("output", "json");
    const r = await fetch(url); if (!r.ok) throw new Error(`Internet Archive returned ${r.status}.`); const j = await r.json(); const docs = j.response?.docs || [];
    const results = await Promise.all(docs.map(async (d: any) => { try { const metaR = await fetch(`https://archive.org/metadata/${encodeURIComponent(d.identifier)}`); if (!metaR.ok) return null; const meta = await metaR.json(); const file = (meta.files || []).find((f: any) => /\.(mp3|ogg|wav|flac)$/i.test(f.name || "") && Number(f.length || 0) > 0 && Number(f.length || 0) < 30 * 1024 * 1024 && Number(f.length_seconds || f.duration || 0) > 0 && Number(f.length_seconds || f.duration || 0) <= 60); if (!file) return null; const base = `https://archive.org/download/${encodeURIComponent(d.identifier)}/${file.name.split("/").map(encodeURIComponent).join("/")}`; return item(key, d, { external_id: `${d.identifier}:${file.name}`, title: d.title, artist: d.creator, duration: file.length_seconds || file.duration, license: d.licenseurl ? "See item licence" : "Unknown", license_url: d.licenseurl || `https://archive.org/details/${d.identifier}`, audio_url: base, detail_url: `https://archive.org/details/${d.identifier}` }); } catch (_) { return null; } })); return results.filter(Boolean);
  }
  if (key === "wikimedia_commons") {
    const url = new URL("https://commons.wikimedia.org/w/api.php"); url.searchParams.set("action", "query"); url.searchParams.set("generator", "search"); url.searchParams.set("gsrsearch", `filetype:audio ${query}`); url.searchParams.set("gsrnamespace", "6"); url.searchParams.set("gsrlimit", String(take)); url.searchParams.set("prop", "imageinfo"); url.searchParams.set("iiprop", "url|extmetadata"); url.searchParams.set("iiurlwidth", "240"); url.searchParams.set("format", "json"); url.searchParams.set("origin", "*");
    const r = await fetch(url, { headers: { "User-Agent": "FrnxupMusicLibrary/1.0 (licensed catalogue indexing)" } }); if (!r.ok) throw new Error(`Wikimedia Commons returned ${r.status}.`); const j = await r.json();
    return Object.values(j.query?.pages || {}).map((p: any) => { const info = p.imageinfo?.[0] || {}; const m = info.extmetadata || {}; const license = String(m.LicenseShortName?.value || "Unknown").replace(/<[^>]*>/g, ""); const artist = String(m.Artist?.value || "Unknown creator").replace(/<[^>]*>/g, ""); const durationText = String(m.Duration?.value || ""); const duration = asDuration(durationText); return item(key, p, { title: String(p.title || "").replace(/^File:/, ""), artist, duration: duration, license, license_url: m.LicenseUrl?.value || "", audio_url: info.url || "", cover_url: info.thumburl || "", detail_url: info.descriptionurl || "" }); }).filter((x: any) => x.duration_seconds && x.duration_seconds <= 60);
  }
  throw new Error("This provider is configured for manual or partner import, not automated API search.");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const key = serviceKey(); if (!key) return json({ error: "Supabase service secret is not configured for the music provider search function." }, 503);
    const admin = createClient(PROJECT_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json(); const user = await requireAdmin(req, body, admin);
    const query = String(body.query || "").trim().slice(0, 160); if (query.length < 2) return json({ error: "Enter at least two characters to search music providers." }, 400);
    const requested = Array.isArray(body.source_keys) ? body.source_keys.slice(0, 20).map((x: any) => String(x)) : [];
    const page = Math.max(1, Math.min(20, Number(body.page || 1)));
    let sourceQuery = admin.from("music_sources").select("id,source_key,source_name,adapter_key,integration_mode,search_supported,requires_api_secret,api_secret_name,requires_partner_agreement,search_enabled,import_enabled,terms_reviewed_at,partner_agreement_reference").eq("search_enabled", true).eq("search_supported", true);
    if (requested.length) sourceQuery = sourceQuery.in("source_key", requested);
    const { data: sources, error } = await sourceQuery;
    if (error) throw error;
    const results: any[] = []; const errors: any[] = []; const manual: any[] = [];
    const jobs = (sources || []).map(async (source: any) => {
      try {
        if (source.requires_api_secret && !Deno.env.get(source.api_secret_name || "")) throw new Error(`Configure the ${source.api_secret_name} Edge Function secret first.`);
        if (source.requires_partner_agreement && !source.partner_agreement_reference) throw new Error("Add the partner/licence agreement reference in Admin → Music Sources before searching or importing this provider.");
        if (!source.terms_reviewed_at) throw new Error("An administrator must review and accept this provider's current terms before enabling it.");
        const items = await searchSource(source.source_key, query, page);
        const filtered = items.filter((x: any) => x.duration_seconds !== null && x.duration_seconds <= 60);
        results.push(...filtered.map((x: any) => ({ ...x, source_name: source.source_name, can_bulk_import: !!x.can_bulk_import && !!source.import_enabled })));
        await admin.from("music_sources").update({ last_search_at: new Date().toISOString(), last_error: null }).eq("id", source.id);
      } catch (e) { errors.push({ source_key: source.source_key, source_name: source.source_name, error: String((e as Error).message || e) }); await admin.from("music_sources").update({ last_error: String((e as Error).message || e).slice(0, 500) }).eq("id", source.id); }
    });
    await Promise.all(jobs);
    if (requested.length) {
      const { data: manualSources } = await admin.from("music_sources").select("source_key,source_name,website_url,source_notes,integration_mode,search_supported").in("source_key", requested).eq("search_supported", false);
      (manualSources || []).forEach((s: any) => manual.push(s));
    }
    const { error: auditError } = await admin.from("music_source_audit").insert({ actor_id: user.id, action: "provider_search", details: { query, selected_sources: requested, result_count: results.length, errors, page } });
    if (auditError) console.warn("Music source audit insert failed", auditError.message);
    return json({ ok: true, query, results, errors, manual_sources: manual, page, max_duration_seconds: 60, message: `${results.length} short soundtrack result(s) found.` });
  } catch (e) { return json({ error: String((e as Error).message || e) }, 400); }
});
