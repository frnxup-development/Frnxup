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
    const { user, admin } = clients(req.headers.get("Authorization") || undefined), authUser = await requireUser(req, user);
    const body = await req.json().catch(() => ({}));
    const pageId = String(body.page_id || ""), destinationId = String(body.destination_id || "");
    const requested = Number(body.requested_usd_cents);
    if (!/^[0-9a-f-]{36}$/i.test(pageId) || !/^[0-9a-f-]{36}$/i.test(destinationId) || !Number.isSafeInteger(requested) || requested <= 0) return json({ error: "Enter a valid USD amount and payout destination." }, 400);
    const owned = await user.from("frnxup_pages").select("id,owner_user_id").eq("id", pageId).eq("owner_user_id", authUser.id).maybeSingle();
    if (owned.error || !owned.data) return json({ error: "This Page is not owned by your signed-in account." }, 403);
    const { data: d, error: dErr } = await admin.from("frnxup_monetization_payout_destinations_v7").select("*").eq("id", destinationId).eq("page_id", pageId).eq("owner_user_id", authUser.id).eq("active", true).eq("verification_status", "verified").maybeSingle();
    if (dErr || !d) return json({ error: "Choose an active payout destination verified by Frnxup." }, 409);
    const { data: route } = await admin.from("frnxup_monetization_payout_routes_v7").select("*").eq("id", d.route_id).eq("enabled", true).maybeSingle();
    const { data: provider } = await admin.from("frnxup_monetization_payout_providers_v7").select("*").eq("provider_code", d.provider_code).maybeSingle();
    const { data: settings } = await admin.from("frnxup_monetization_payout_settings_v7").select("*").eq("id", true).maybeSingle();
    if (!route || !provider || provider.provider_status !== "live_verified" || !provider.adapter_supported || !provider.webhook_verified || !provider.ip_allowlist_confirmed) return json({ error: "This provider route is not fully verified for live payouts." }, 409);
    if (!settings?.payouts_enabled) return json({ error: "Creator payouts are not enabled by Frnxup Finance." }, 409);
    if (requested < settings.minimum_payout_usd_cents || requested > settings.maximum_payout_usd_cents) return json({ error: "The requested amount is outside Frnxup's current payout limits." }, 400);
    const currency = String(d.destination_currency_code), digits = moneyMinorDigits(currency), requestedUsd = requested / 100;
    const platformFeeCents = Math.ceil(requested * Number(settings.platform_fee_basis_points || 0) / 10000);
    const platformFeeUsd = platformFeeCents / 100;
    let targetMajor = Math.max(1, Math.floor(requestedUsd - platformFeeUsd));
    let rate = currency === "USD" ? 1 : 0, sourceAmount = 0, feeAmount = 0, feeCurrency = currency, ratePayload: any = null, feePayload: any = null;
    for (let i = 0; i < 5; i++) {
      if (currency === "USD") { rate = 1; sourceAmount = targetMajor; }
      else {
        const rates = await flw(`/transfers/rates?amount=${encodeURIComponent(String(targetMajor))}&destination_currency=${encodeURIComponent(currency)}&source_currency=USD`);
        ratePayload = rates?.data;
        rate = Number(rates?.data?.rate || 0); sourceAmount = Number(rates?.data?.source?.amount || 0);
        if (!(rate > 0) || !(sourceAmount > 0)) throw new Error("Flutterwave did not return a valid USD conversion quote for this destination currency.");
      }
      const feeResponse = await flw(`/transfers/fee?amount=${encodeURIComponent(String(targetMajor))}&currency=${encodeURIComponent(currency)}&type=account`);
      feePayload = feeResponse?.data;
      const feeRows = Array.isArray(feePayload) ? feePayload : (feePayload ? [feePayload] : []);
      const matchingFees = feeRows.filter((f: any) => !f.currency || String(f.currency).toUpperCase() === currency);
      if (!matchingFees.length) throw new Error("Flutterwave did not provide a fee quote. Frnxup will not estimate or hide payout fees.");
      feeAmount = matchingFees.reduce((sum: number, f: any) => sum + Number(f.fee || 0), 0);
      feeCurrency = currency;
      const feeUsd = currency === "USD" ? feeAmount : feeAmount / rate;
      const totalDebit = sourceAmount + feeUsd + platformFeeUsd;
      if (totalDebit * 100 <= requested + 0.00001) break;
      const excessUsd = totalDebit - requestedUsd;
      const reduceBy = Math.max(1, Math.ceil(excessUsd * rate) + 1);
      targetMajor = Math.max(1, targetMajor - reduceBy);
      if (i === 4) throw new Error("The provider's quoted fees exceed the selected withdrawal amount. Choose a larger amount or another route.");
    }
    // Re-query the final integer destination amount so the saved quote exactly matches the transfer request.
    if (currency !== "USD") {
      const rates = await flw(`/transfers/rates?amount=${encodeURIComponent(String(targetMajor))}&destination_currency=${encodeURIComponent(currency)}&source_currency=USD`);
      ratePayload = rates?.data; rate = Number(rates?.data?.rate || 0); sourceAmount = Number(rates?.data?.source?.amount || 0);
    } else sourceAmount = targetMajor;
    const finalFee = await flw(`/transfers/fee?amount=${encodeURIComponent(String(targetMajor))}&currency=${encodeURIComponent(currency)}&type=account`);
    feePayload = finalFee?.data;
    const feeRows2 = Array.isArray(feePayload) ? feePayload : (feePayload ? [feePayload] : []);
    const feeRowsMatch = feeRows2.filter((f: any) => !f.currency || String(f.currency).toUpperCase() === currency);
    if (!feeRowsMatch.length) throw new Error("Final provider fee confirmation was not returned.");
    feeAmount = feeRowsMatch.reduce((sum: number, f: any) => sum + Number(f.fee || 0), 0);
    const feeUsd = currency === "USD" ? feeAmount : feeAmount / rate;
    const sourceDebitCents = Math.ceil((sourceAmount + feeUsd + platformFeeUsd) * 100 - 0.000001);
    if (sourceDebitCents <= 0 || sourceDebitCents > requested) return json({ error: "The final provider quote exceeds the maximum USD amount selected. Request a new quote for a lower destination amount." }, 409);
    const destinationMinor = toMinor(targetMajor, digits), providerFeeMinor = toMinor(feeAmount, digits), providerFeeUsdCents = Math.ceil(feeUsd * 100 - 0.000001);
    const stored = await admin.rpc("frnxup_monetization_service_store_payout_quote_v7", {
      p_page_id: pageId, p_owner_user_id: authUser.id, p_destination_id: d.id, p_route_id: route.id, p_provider_code: provider.provider_code,
      p_requested_usd_cents: requested, p_source_debit_usd_cents: sourceDebitCents, p_destination_currency_code: currency,
      p_destination_amount_minor: destinationMinor, p_destination_minor_digits: digits, p_fx_rate: rate,
      p_provider_fee_currency_code: feeCurrency, p_provider_fee_minor: providerFeeMinor, p_provider_fee_usd_cents: providerFeeUsdCents,
      p_frnxup_fee_usd_cents: platformFeeCents, p_provider_quote_reference: String(ratePayload?.quote_reference || ratePayload?.reference || ""),
      p_quote_payload: { transfer_rate: ratePayload, transfer_fee: feePayload, amount_precision: "whole destination major units per Flutterwave transfer API", quoted_at: new Date().toISOString() },
    });
    if (stored.error) return json({ error: stored.error.message }, 409);
    return json({ ok: true, quote_id: stored.data?.quote_id, requested_usd_cents: requested, source_debit_usd_cents: sourceDebitCents,
      platform_fee_usd_cents: platformFeeCents, provider_fee_usd_cents: providerFeeUsdCents, provider_fee_minor: providerFeeMinor,
      provider_fee_currency_code: feeCurrency, destination_currency_code: currency, destination_amount_minor: destinationMinor,
      destination_minor_digits: digits, destination_amount_major: targetMajor, fx_rate: rate, provider: provider.provider_code,
      expires_at: stored.data?.expires_at, expires_in_seconds: stored.data?.expires_in_seconds });
  } catch (e) { const msg = shortError(e); return json({ error: msg.replace(/^AUTH:/, "") }, msg.startsWith("AUTH:") ? 401 : 500); }
});
