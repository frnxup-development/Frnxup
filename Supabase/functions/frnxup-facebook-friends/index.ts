import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const GRAPH_VERSION = "v27.0";
const MAX_FACEBOOK_FRIENDS = 5000;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, "Content-Type": "application/json" },
});

type Profile = {
  id: string;
  username: string;
  display_name: string;
  avatar_path: string | null;
  profile_visibility: string;
  account_status: string;
  friend_request_policy: string;
};

function secret(name: string): string {
  return (Deno.env.get(name) || "").trim();
}

async function hmacHash(value: string, keyText: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(keyText),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function serviceKey(): string {
  return secret("SUPABASE_SERVICE_ROLE_KEY") || secret("SUPABASE_SECRET_KEY");
}

async function getAuthedUser(req: Request, supabaseUrl: string) {
  const authorization = req.headers.get("Authorization") || "";
  if (!/^Bearer\s+\S+/i.test(authorization)) throw new Error("Please sign in to Frnxup before connecting Facebook.");
  const anonKey = secret("SUPABASE_ANON_KEY") || serviceKey();
  const client = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: authorization } },
  });
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  const { data, error } = await client.auth.getUser(token);
  if (error || !data?.user) throw new Error("Your Frnxup session has expired. Sign in again and retry.");
  return data.user;
}

async function graphJson(url: URL): Promise<any> {
  if (url.protocol !== "https:" || url.hostname !== "graph.facebook.com") {
    throw new Error("Facebook returned an invalid response address.");
  }
  const response = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  let payload: any = {};
  try { payload = await response.json(); } catch { /* handled below */ }
  if (!response.ok || payload?.error) {
    const message = String(payload?.error?.message || `Facebook Graph API returned ${response.status}.`);
    throw new Error(message.slice(0, 500));
  }
  return payload;
}

async function validateFacebookToken(accessToken: string, appId: string, appSecret: string) {
  if (!accessToken || accessToken.length > 5000 || /\s/.test(accessToken)) {
    throw new Error("Facebook did not return a valid access token. Please connect again.");
  }
  const url = new URL("https://graph.facebook.com/debug_token");
  url.searchParams.set("input_token", accessToken);
  url.searchParams.set("access_token", `${appId}|${appSecret}`);
  const result = await graphJson(url);
  const token = result?.data;
  if (!token?.is_valid || String(token.app_id || "") !== appId || !token.user_id) {
    throw new Error("Facebook could not verify this login for the Frnxup app. Please reconnect.");
  }
  const expiresAt = Number(token.expires_at || 0);
  if (expiresAt > 0 && expiresAt * 1000 <= Date.now()) {
    throw new Error("Your Facebook authorization has expired. Please connect again.");
  }
  const scopes: string[] = Array.isArray(token.scopes) ? token.scopes.map(String) : [];
  if (!scopes.includes("user_friends")) {
    throw new Error("Facebook did not grant the Friends permission. Allow user_friends and try again.");
  }
  return { facebookUserId: String(token.user_id), scopes };
}

async function fetchEligibleFriends(accessToken: string): Promise<string[]> {
  const first = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/me/friends`);
  first.searchParams.set("fields", "id");
  first.searchParams.set("limit", "500");
  first.searchParams.set("access_token", accessToken);
  const ids = new Set<string>();
  let next: URL | null = first;
  let pages = 0;
  while (next && pages < 20 && ids.size < MAX_FACEBOOK_FRIENDS) {
    const payload = await graphJson(next);
    for (const entry of (Array.isArray(payload?.data) ? payload.data : [])) {
      const id = String(entry?.id || "");
      if (/^[0-9]{3,128}$/.test(id)) ids.add(id);
      if (ids.size >= MAX_FACEBOOK_FRIENDS) break;
    }
    const nextLink = payload?.paging?.next;
    if (typeof nextLink === "string" && nextLink) {
      const candidate = new URL(nextLink);
      next = candidate.protocol === "https:" && candidate.hostname === "graph.facebook.com" ? candidate : null;
    } else next = null;
    pages++;
  }
  return Array.from(ids);
}

async function listDiscoverableMatches(admin: any, userId: string) {
  const { data: rows, error: importError } = await admin
    .from("frnxup_facebook_friend_imports")
    .select("matched_user_id")
    .eq("user_id", userId)
    .not("matched_user_id", "is", null);
  if (importError) throw importError;
  const ids = Array.from(new Set((rows || []).map((row: any) => String(row.matched_user_id || "")))).filter((id) => id && id !== userId);
  if (!ids.length) return [];

  const profileRows: Profile[] = [];
  // Keep PostgREST query URLs comfortably sized even when a Facebook user has
  // thousands of eligible friends; load profile IDs in small batches.
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    const { data, error } = await admin.from("profiles")
      .select("id,username,display_name,avatar_path,profile_visibility,account_status,friend_request_policy")
      .in("id", batch).eq("account_status", "active");
    if (error) throw error;
    profileRows.push(...((data || []) as Profile[]));
  }
  const [{ data: friendships, error: friendshipsError }, { data: blocks, error: blocksError }] = await Promise.all([
    admin.from("friendships").select("user_a,user_b").or(`user_a.eq.${userId},user_b.eq.${userId}`),
    admin.from("user_blocks").select("blocker_id,blocked_id").or(`blocker_id.eq.${userId},blocked_id.eq.${userId}`),
  ]);
  if (friendshipsError || blocksError) throw friendshipsError || blocksError;

  const friendIds = new Set<string>();
  (friendships || []).forEach((row: any) => friendIds.add(row.user_a === userId ? row.user_b : row.user_a));
  const blockedIds = new Set<string>();
  (blocks || []).forEach((row: any) => {
    blockedIds.add(row.blocker_id === userId ? row.blocked_id : row.blocker_id);
  });
  return profileRows
    .filter((profile) => !blockedIds.has(profile.id) && (profile.profile_visibility === "public" || friendIds.has(profile.id)))
    .map((profile) => ({
      id: profile.id,
      username: profile.username,
      display_name: profile.display_name,
      avatar_path: profile.avatar_path,
      friend_request_policy: profile.friend_request_policy,
      already_friends: friendIds.has(profile.id),
    }));
}

async function getStatus(admin: any, userId: string) {
  const { data: connection, error } = await admin.from("frnxup_facebook_connections")
    .select("connected_at,last_synced_at,imported_friend_count,matched_friend_count")
    .eq("user_id", userId).maybeSingle();
  if (error) throw error;
  if (!connection) return { connected: false, imported_count: 0, matched_count: 0, matches: [] };
  const matches = await listDiscoverableMatches(admin, userId);
  return {
    connected: true,
    connected_at: connection.connected_at,
    last_synced_at: connection.last_synced_at,
    imported_count: Number(connection.imported_friend_count || 0),
    matched_count: matches.length,
    matches,
  };
}

async function handleSync(admin: any, userId: string, body: any, appId: string, appSecret: string, hashSecret: string) {
  const accessToken = String(body?.access_token || "");
  const verified = await validateFacebookToken(accessToken, appId, appSecret);
  const rawFriendIds = await fetchEligibleFriends(accessToken);
  const facebookUserHash = await hmacHash(verified.facebookUserId, hashSecret);
  const friendHashes = await Promise.all(rawFriendIds.map((id) => hmacHash(id, hashSecret)));
  const { error } = await admin.rpc("frnxup_sync_facebook_friend_hashes", {
    p_user_id: userId,
    p_facebook_user_hash: facebookUserHash,
    p_friend_hashes: friendHashes,
  });
  if (error) {
    if (String(error.message || "").toLowerCase().includes("already connected")) throw new Error(error.message);
    throw new Error(error.message || "Frnxup could not securely save your Facebook friend matches.");
  }
  const status = await getStatus(admin, userId);
  return { ok: true, ...status, message: rawFriendIds.length
    ? `Facebook returned ${rawFriendIds.length} eligible friend(s). ${status.matches.length} can be found on Frnxup.`
    : "Facebook did not return any eligible friends for this app yet. Your Facebook friends must also have used Facebook Login with this same app and allowed the required permission." };
}


async function handleContactMatch(admin: any, userId: string, body: any) {
  const rawEmails = Array.isArray(body?.emails) ? body.emails.slice(0, 100) : [];
  const rawPhones = Array.isArray(body?.phones) ? body.phones.slice(0, 100) : [];
  const emails = Array.from(new Set(rawEmails.map((value: any) => String(value || "").trim().toLowerCase())
    .filter((value: string) => value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))));
  const phones = Array.from(new Set(rawPhones.map((value: any) => String(value || "").replace(/[^0-9]/g, ""))
    .filter((value: string) => value.length >= 7 && value.length <= 15)));
  if (!emails.length && !phones.length) throw new Error("The selected contacts did not contain a usable email address or phone number.");
  if (emails.length + phones.length > 200) throw new Error("Choose fewer contacts and try again.");
  const { data, error } = await admin.rpc("frnxup_find_contact_matches", {
    p_user_id: userId,
    p_emails: emails,
    p_phones: phones,
  });
  if (error) throw error;
  const matches = (data || []).map((row: any) => ({
    id: row.member_id,
    username: row.username,
    display_name: row.display_name,
    avatar_path: row.avatar_path,
    friend_request_policy: row.friend_request_policy,
  }));
  return {
    ok: true,
    matched_count: matches.length,
    matches,
    message: matches.length
      ? `Found ${matches.length} Frnxup member(s) who have allowed contact discovery.`
      : "No selected contact matched a Frnxup member who has enabled contact discovery. You can share a signup invitation with them instead.",
  };
}

async function handleDisconnect(admin: any, userId: string) {
  const { error } = await admin.rpc("frnxup_disconnect_facebook_friend_import", { p_user_id: userId });
  if (error) throw error;
  return { ok: true, connected: false, imported_count: 0, matched_count: 0, matches: [] };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = secret("SUPABASE_URL");
    const key = serviceKey();
    if (!supabaseUrl || !key) return json({ error: "Frnxup server configuration is incomplete. Configure Supabase service credentials first." }, 503);

    const user = await getAuthedUser(req, supabaseUrl);
    const admin = createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "status");

    if (action === "status") return json(await getStatus(admin, user.id));
    if (action === "match_contacts") return json(await handleContactMatch(admin, user.id, body));
    if (action === "disconnect") return json(await handleDisconnect(admin, user.id));
    if (action === "sync") {
      const appId = secret("META_APP_ID");
      const appSecret = secret("META_APP_SECRET");
      const hashSecret = secret("FRNXUP_FACEBOOK_HASH_SECRET");
      if (!appId || !appSecret || hashSecret.length < 32) {
        return json({ error: "Facebook friend discovery is not fully configured yet. Add META_APP_ID, META_APP_SECRET and a strong FRNXUP_FACEBOOK_HASH_SECRET (at least 32 characters) to the Frnxup Edge Function secrets." }, 503);
      }
      return json(await handleSync(admin, user.id, body, appId, appSecret, hashSecret));
    }
    return json({ error: "Unsupported Facebook friend discovery action." }, 400);
  } catch (error) {
    const message = String((error as Error)?.message || error || "The Facebook friend request failed.");
    return json({ error: message.slice(0, 600) }, 400);
  }
});
