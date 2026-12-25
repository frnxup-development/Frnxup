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

function equal(a: string, b: string): boolean { if (a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const configuredHash = Deno.env.get("FLW_SECRET_HASH") || "";
    if (!configuredHash || !equal(req.headers.get("verif-hash") || "", configuredHash)) return json({ error: "Invalid provider webhook signature." }, 401);
    const { admin } = clients(), event = await req.json().catch(() => ({}));
    const eventData = event?.data || {}, reference = String(eventData.reference || "");
    if (!reference.startsWith("FRX7-")) return json({ received: true, ignored: true });
    // Never rely on callback payload alone. Re-fetch the transfer using the merchant reference.
    const url = `https://api.flutterwave.com/v3/transfers?reference=${encodeURIComponent(reference)}&include_debit_currency_amount=true&include_rate=true&include_provider_ref=true`;
    const response = await fetch(url, { headers: { Authorization: `Bearer ${flutterwaveKey()}` } });
    const verified = await response.json().catch(() => null);
    if (!response.ok || verified?.status === "error") return json({ error: "Could not verify payout against the provider transfer API." }, 502);
    const rows = Array.isArray(verified?.data) ? verified.data : (verified?.data ? [verified.data] : []);
    const transfer = rows.find((t: any) => String(t.reference || "") === reference);
    if (!transfer) return json({ error: "The provider query did not return the matching payout reference." }, 409);
    const { data: payout, error: payoutError } = await admin.from("frnxup_monetization_payouts_v7").select("payout_reference,provider_code,destination_currency_code,destination_amount_minor,destination_minor_digits").eq("payout_reference", reference).maybeSingle();
    if (payoutError || !payout || payout.provider_code !== "flutterwave") return json({ error: "Payout record was not found or provider does not match." }, 404);
    const expectedAmount = Number(payout.destination_amount_minor) / Math.pow(10, Number(payout.destination_minor_digits));
    if (String(transfer.currency || "").toUpperCase() !== payout.destination_currency_code || Math.abs(Number(transfer.amount || 0) - expectedAmount) > 0.0001) return json({ error: "Provider transfer currency or amount does not match the locked payout quote." }, 409);
    const providerStatus = String(transfer.status || eventData.status || "PENDING");
    const isPaid = ["SUCCESSFUL","SUCCESS","COMPLETED","PAID"].indexOf(providerStatus.toUpperCase()) >= 0;
    const debitCurrency = String(transfer.debit_currency || "").toUpperCase();
    const debitAmount = Number(transfer.debit_currency_amount);
    if (isPaid && (debitCurrency !== "USD" || !Number.isFinite(debitAmount) || debitAmount <= 0)) return json({ error: "Provider transfer was marked successful, but its actual USD debit was not returned. Keep the payout reserved and reconcile through the provider dashboard." }, 409);
    const actualDebitCents = isPaid ? Math.round(debitAmount * 100) : null;
    const actualRate = Number(transfer.rate || 0);
    const actualFee = Number(transfer.fee || 0);
    const feeDigits = ["XAF","XOF","UGX","RWF"].indexOf(String(payout.destination_currency_code).toUpperCase()) >= 0 ? 0 : 2;
    const actualFeeMinor = Number.isFinite(actualFee) && actualFee >= 0 ? Math.round(actualFee * Math.pow(10, feeDigits)) : null;
    const eventId = `${String(transfer.id || "transfer")}:${providerStatus}:${String(transfer.updated_at || transfer.created_at || "")}`;
    const applied = await admin.rpc("frnxup_monetization_payout_apply_provider_event_v7", { p_reference: reference, p_provider_event_id: eventId,
      p_provider_status: providerStatus, p_event_payload: { id: transfer.id, reference, status: providerStatus, currency: transfer.currency, amount: transfer.amount, debit_currency: debitCurrency, debit_currency_amount: transfer.debit_currency_amount, rate: transfer.rate, fee: transfer.fee, complete_message: transfer.complete_message || "" },
      p_actual_source_debit_usd_cents: actualDebitCents, p_actual_fx_rate: actualRate > 0 ? actualRate : null, p_actual_provider_fee_minor: actualFeeMinor });
    if (applied.error) return json({ error: applied.error.message }, 500);
    return json({ received: true, ...applied.data });
  } catch (e) { return json({ error: e instanceof Error ? e.message : "Payout webhook verification failed." }, 500); }
});
