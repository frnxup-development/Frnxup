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
    const isAdmin = await user.rpc("frnxup_monetization_admin_payout_operations_v7");
    if (isAdmin.error) return json({ error: "Administrator permission required." }, 403);
    const body = await req.json().catch(() => ({})), payoutId = String(body.payout_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(payoutId)) return json({ error: "Choose a valid payout request." }, 400);
    const { data: payout, error } = await admin.from("frnxup_monetization_payouts_v7").select("*").eq("id", payoutId).maybeSingle();
    if (error || !payout || payout.provider_code !== "flutterwave") return json({ error: "Payout was not found or has no Flutterwave adapter." }, 404);
    const response = await flw(`/transfers?reference=${encodeURIComponent(payout.payout_reference)}&include_debit_currency_amount=true&include_rate=true&include_provider_ref=true`);
    const rows = Array.isArray(response?.data) ? response.data : (response?.data ? [response.data] : []);
    const transfer = rows.find((t: any) => String(t.reference || "") === payout.payout_reference);
    if (!transfer) return json({ ok: true, matched: false, status: payout.status, message: "No provider transfer found for this reference. Do not resubmit automatically; inspect the provider dashboard before any retry." });
    const expected = Number(payout.destination_amount_minor) / Math.pow(10, Number(payout.destination_minor_digits));
    if (String(transfer.currency || "").toUpperCase() !== payout.destination_currency_code || Math.abs(Number(transfer.amount || 0) - expected) > 0.0001) return json({ error: "Provider result does not match the immutable payout quote. Manual investigation is required." }, 409);
    const providerStatus = String(transfer.status || "PENDING");
    const isPaid = ["SUCCESSFUL","SUCCESS","COMPLETED","PAID"].indexOf(providerStatus.toUpperCase()) >= 0;
    const debitCurrency = String(transfer.debit_currency || "").toUpperCase();
    const debitAmount = Number(transfer.debit_currency_amount);
    if (isPaid && (debitCurrency !== "USD" || !Number.isFinite(debitAmount) || debitAmount <= 0)) return json({ error: "Provider transfer was marked successful, but the actual USD debit is unavailable. Keep the payout reserved and reconcile with provider support." }, 409);
    const actualDebitCents = isPaid ? Math.round(debitAmount * 100) : null;
    const actualRate = Number(transfer.rate || 0), actualFee = Number(transfer.fee || 0);
    const feeDigits = ["XAF","XOF","UGX","RWF"].indexOf(String(payout.destination_currency_code).toUpperCase()) >= 0 ? 0 : 2;
    const actualFeeMinor = Number.isFinite(actualFee) && actualFee >= 0 ? Math.round(actualFee * Math.pow(10, feeDigits)) : null;
    const eventId = `${String(transfer.id || "transfer")}:${providerStatus}:${String(transfer.updated_at || transfer.created_at || "")}`;
    const applied = await admin.rpc("frnxup_monetization_payout_apply_provider_event_v7", { p_reference: payout.payout_reference, p_provider_event_id: eventId,
      p_provider_status: providerStatus, p_event_payload: { id: transfer.id, reference: transfer.reference, status: providerStatus, currency: transfer.currency, amount: transfer.amount, debit_currency: debitCurrency, debit_currency_amount: transfer.debit_currency_amount, rate: transfer.rate, fee: transfer.fee, complete_message: transfer.complete_message || "" },
      p_actual_source_debit_usd_cents: actualDebitCents, p_actual_fx_rate: actualRate > 0 ? actualRate : null, p_actual_provider_fee_minor: actualFeeMinor });
    if (applied.error) return json({ error: applied.error.message }, 500);
    return json({ ok: true, matched: true, provider_status: transfer.status, payout_status: applied.data?.status, result: applied.data });
  } catch (e) { const msg = shortError(e); return json({ error: msg.replace(/^AUTH:/, "") }, msg.startsWith("AUTH:") ? 401 : 500); }
});
