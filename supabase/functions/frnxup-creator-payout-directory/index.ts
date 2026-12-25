import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...CORS_HEADERS, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
export function serviceKey(): string {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) { try { const parsed = JSON.parse(raw); if (typeof parsed?.default === "string" && parsed.default.trim()) return parsed.default.trim(); } catch {} }
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim() || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() || "";
}
export function clients(authorization?: string): { user: SupabaseClient; admin: SupabaseClient; url: string } {
  const url = Deno.env.get("SUPABASE_URL") || "";
  const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
  const secret = serviceKey();
  if (!url || !anon || !secret) throw new Error("Supabase server configuration is incomplete.");
  const user = createClient(url, anon, { global: { headers: authorization ? { Authorization: authorization } : {} }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  return { user, admin, url };
}
export async function requireUser(req: Request, userClient: SupabaseClient) {
  const authorization = req.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) throw new Error("AUTH:Sign in is required.");
  const { data, error } = await userClient.auth.getUser();
  if (error || !data?.user) throw new Error("AUTH:Your Frnxup session could not be verified.");
  return data.user;
}
export function flutterwaveKey(): string {
  return Deno.env.get("FLUTTERWAVE_SECRET_KEY") || Deno.env.get("FLW_SECRET_KEY") || "";
}
export async function flw(path: string, init: RequestInit = {}) {
  const key = flutterwaveKey();
  if (!key) throw new Error("Flutterwave payout secret is not configured on the server.");
  const url = path.startsWith("http") ? path : `https://api.flutterwave.com/v3${path}`;
  const headers = new Headers(init.headers || {});
  headers.set("Authorization", `Bearer ${key}`);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  const response = await fetch(url, { ...init, headers });
  const body = await response.json().catch(() => null);
  if (!response.ok || (body && body.status === "error")) {
    const msg = body?.message || body?.data?.message || `Payout provider returned HTTP ${response.status}.`;
    const error = new Error(String(msg));
    (error as any).providerStatus = response.status;
    (error as any).providerBody = body;
    throw error;
  }
  return body || {};
}
export function moneyMinorDigits(currency: string): number {
  const zero = ["XAF", "XOF", "JPY", "KRW", "UGX", "RWF", "CLP", "VND"];
  const three = ["KWD", "BHD", "OMR", "JOD", "TND" ];
  if (zero.indexOf(currency.toUpperCase()) >= 0) return 0;
  if (three.indexOf(currency.toUpperCase()) >= 0) return 3;
  return 2;
}
export function toMinor(amount: number, digits: number): number {
  return Math.round(amount * Math.pow(10, digits));
}
export function fromMinor(amount: number, digits: number): number {
  return amount / Math.pow(10, digits);
}
export function shortError(e: unknown): string {
  return e instanceof Error ? e.message.slice(0, 500) : "Unexpected payout operation error.";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { user, admin } = clients(req.headers.get("Authorization") || undefined);
    const authUser = await requireUser(req, user), body = await req.json().catch(() => ({}));
    const pageId = String(body.page_id || ""), routeId = String(body.route_id || ""), action = String(body.action || "banks");
    if (!/^[0-9a-f-]{36}$/i.test(pageId) || !/^[0-9a-f-]{36}$/i.test(routeId)) return json({ error: "Select a valid Page and payout route." }, 400);
    if (action !== "banks" && action !== "branches") return json({ error: "Unsupported directory action." }, 400);
    const owned = await user.from("frnxup_pages").select("id,owner_user_id").eq("id", pageId).eq("owner_user_id", authUser.id).maybeSingle();
    if (owned.error || !owned.data) return json({ error: "This Page is not owned by your signed-in account." }, 403);
    const { data: route, error: routeError } = await admin.from("frnxup_monetization_payout_routes_v7").select("id,provider_code,destination_country_code,destination_currency_code,destination_type,enabled").eq("id", routeId).maybeSingle();
    if (routeError || !route || !route.enabled || route.provider_code !== "flutterwave" || route.destination_type !== "bank") return json({ error: "This bank directory is not available for the selected payout route." }, 409);
    const { data: provider } = await admin.from("frnxup_monetization_payout_providers_v7").select("provider_status,adapter_supported,webhook_verified,ip_allowlist_confirmed").eq("provider_code", "flutterwave").maybeSingle();
    if (provider?.provider_status !== "live_verified" || !provider.adapter_supported || !provider.webhook_verified || !provider.ip_allowlist_confirmed) return json({ error: "Flutterwave is not yet activated for creator disbursements." }, 503);
    const bankResponse = await flw(`/banks/${encodeURIComponent(route.destination_country_code)}`);
    const bankRows = Array.isArray(bankResponse.data) ? bankResponse.data : [];
    if (action === "banks") {
      const banks = bankRows.filter((b: any) => b && b.code && b.name && b.is_deleted !== true && b.active !== false)
        .map((b: any) => ({ id: String(b.id || ""), code: String(b.code), name: String(b.name), has_branches: !!b.has_branches }))
        .sort((a: any, b: any) => a.name.localeCompare(b.name));
      return json({ banks, country_code: route.destination_country_code, currency_code: route.destination_currency_code, payout_provider: "flutterwave" });
    }
    const bankId = String(body.bank_id || "");
    const selectedBank = bankRows.find((b: any) => String(b.id || "") === bankId);
    if (!selectedBank || !selectedBank.has_branches) return json({ error: "The selected bank does not expose a branch directory." }, 400);
    const branchResponse = await flw(`/banks/${encodeURIComponent(bankId)}/branches`);
    const branchRows = Array.isArray(branchResponse.data) ? branchResponse.data : [];
    const branches = branchRows.filter((b: any) => b && (b.branch_code || b.code))
      .map((b: any) => ({ code: String(b.branch_code || b.code), name: String(b.branch_name || b.name || b.branch_code || b.code) }))
      .sort((a: any, b: any) => a.name.localeCompare(b.name));
    return json({ branches, bank_code: String(selectedBank.code), country_code: route.destination_country_code });
  } catch (e) { const msg = shortError(e); return json({ error: msg.replace(/^AUTH:/, "") }, msg.startsWith("AUTH:") ? 401 : 500); }
});
