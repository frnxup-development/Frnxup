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
    const { user, admin } = clients(req.headers.get("Authorization") || undefined); await requireUser(req, user);
    const check = await user.rpc("frnxup_monetization_admin_payout_operations_v7");
    if (check.error) return json({ error: "Administrator permission required." }, 403);
    const response = await flw("/balances/USD"), info = response?.data || {};
    const available = Number(info.available_balance ?? info.available ?? info.balance ?? NaN), ledger = Number(info.ledger_balance ?? info.ledger ?? NaN);
    if (!Number.isFinite(available) || available < 0) return json({ error: "Flutterwave did not return a readable USD available balance." }, 502);
    const saved = await admin.rpc("frnxup_monetization_service_record_treasury_v7", { p_provider_code: "flutterwave", p_available_raw: available,
      p_ledger_raw: Number.isFinite(ledger) ? ledger : null, p_response: { currency: "USD", available_balance: available, ledger_balance: Number.isFinite(ledger) ? ledger : null, fetched_at: new Date().toISOString() } });
    if (saved.error) return json({ error: saved.error.message }, 500);
    return json({ ok: true, snapshot_id: saved.data?.snapshot_id, currency: "USD", available_balance: available, ledger_balance: Number.isFinite(ledger) ? ledger : null,
      note: "Provider balance fetched. Administrator must reconcile pending provider debits and independently verify the usable available amount before approvals." });
  } catch (e) { const msg = shortError(e); return json({ error: msg.replace(/^AUTH:/, "") }, msg.startsWith("AUTH:") ? 401 : 500); }
});
