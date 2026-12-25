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
  let serviceClient: ReturnType<typeof clients> | null = null;
  let claimedPayoutId = "";
  let transferAttempted = false;
  try {
    const { user, admin } = clients(req.headers.get("Authorization") || undefined);
    serviceClient = { user, admin, url: Deno.env.get("SUPABASE_URL") || "" };
    const authUser = await requireUser(req, user);
    const body = await req.json().catch(() => ({})), payoutId = String(body.payout_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(payoutId)) return json({ error: "Choose a valid payout request." }, 400);
    const can = await user.rpc("frnxup_monetization_creator_payout_can_dispatch_v7", { p_payout_id: payoutId });
    const isAutoOwner = !can.error && can.data === true;
    if (!isAutoOwner) {
      const adminCheck = await user.rpc("frnxup_monetization_admin_payout_operations_v7");
      if (adminCheck.error) return json({ error: "Only an authorized Frnxup payout operator can dispatch this request." }, 403);
      const exists = (adminCheck.data?.queue || []).some((p: any) => p.id === payoutId && p.status === "approved");
      if (!exists) return json({ error: "This request is not approved for dispatch." }, 403);
    }
    const { data: claim, error: claimError } = await admin.rpc("frnxup_monetization_payout_dispatch_claim_v7", { p_payout_id: payoutId });
    if (claimError || !claim?.ok) return json({ error: claimError?.message || "The payout could not be claimed for dispatch." }, 409);
    claimedPayoutId = payoutId;
    if (claim.provider !== "flutterwave") {
      await admin.rpc("frnxup_monetization_payout_record_submission_v7", { p_payout_id: payoutId, p_provider_transfer_id: "", p_provider_status: "PRECHECK_BLOCKED_NO_TRANSFER", p_provider_reference: claim.reference, p_message: "No adapter is implemented for the selected provider. No transfer was sent.", p_next_status: "requires_action" });
      return json({ error: "No dispatch adapter is available for this provider. No transfer was sent; cancel the request or contact Finance." }, 409);
    }
    const beneficiaryId = Number(claim.beneficiary_ref);
    if (!Number.isSafeInteger(beneficiaryId) || beneficiaryId <= 0) {
      await admin.rpc("frnxup_monetization_payout_record_submission_v7", { p_payout_id: payoutId, p_provider_transfer_id: "", p_provider_status: "PRECHECK_BLOCKED_NO_TRANSFER", p_provider_reference: claim.reference, p_message: "The provider beneficiary reference is invalid. No transfer was sent.", p_next_status: "requires_action" });
      return json({ error: "The provider beneficiary reference is invalid. No money was sent; cancel the request or contact Finance." }, 409);
    }
    const beneficiaryResult = await flw(`/beneficiaries/${beneficiaryId}`), beneficiary = beneficiaryResult?.data || {};
    const accountNumber = String(beneficiary.account_number || ""), bankCode = String(beneficiary.bank_code || claim.bank_code || "");
    if (!accountNumber || !bankCode) {
      await admin.rpc("frnxup_monetization_payout_record_submission_v7", { p_payout_id: payoutId, p_provider_transfer_id: "", p_provider_status: "PRECHECK_BLOCKED_NO_TRANSFER", p_provider_reference: claim.reference, p_message: "Provider beneficiary details did not contain the required account and bank code. No transfer request was sent.", p_next_status: "requires_action" });
      return json({ error: "The provider beneficiary could not be resolved. No money was sent; you may cancel or contact Frnxup Finance." }, 409);
    }
    const digits = Number(claim.minor_digits || 2), amount = Number(claim.destination_amount_minor) / Math.pow(10, digits);
    const destinationMajor = Number(claim.destination_amount_minor) / Math.pow(10, digits);
    if (!Number.isSafeInteger(Math.round(destinationMajor)) || Math.round(destinationMajor) <= 0) throw new Error("The provider transfer amount is not a supported whole-unit amount.");
    // The FX rate endpoint is a quote, not a future rate lock. Re-price immediately before dispatch.
    let liveRate = 1, liveSourceAmount = destinationMajor;
    if (String(claim.destination_currency).toUpperCase() !== "USD") {
      const liveRates = await flw(`/transfers/rates?amount=${encodeURIComponent(String(Math.round(destinationMajor)))}&destination_currency=${encodeURIComponent(String(claim.destination_currency))}&source_currency=USD`);
      liveRate = Number(liveRates?.data?.rate || 0);
      liveSourceAmount = Number(liveRates?.data?.source?.amount || 0);
      if (!(liveRate > 0) || !(liveSourceAmount > 0)) throw new Error("Flutterwave did not return a valid pre-dispatch USD conversion quote.");
    }
    const liveFeeResponse = await flw(`/transfers/fee?amount=${encodeURIComponent(String(Math.round(destinationMajor)))}&currency=${encodeURIComponent(String(claim.destination_currency))}&type=account`);
    const liveFeeRows = Array.isArray(liveFeeResponse?.data) ? liveFeeResponse.data : (liveFeeResponse?.data ? [liveFeeResponse.data] : []);
    const liveFeeMatches = liveFeeRows.filter((f: any) => !f.currency || String(f.currency).toUpperCase() === String(claim.destination_currency).toUpperCase());
    if (!liveFeeMatches.length) throw new Error("Provider did not return a pre-dispatch fee. No transfer was sent.");
    const liveFee = liveFeeMatches.reduce((sum: number, f: any) => sum + Number(f.fee || 0), 0);
    const liveFeeUsd = String(claim.destination_currency).toUpperCase() === "USD" ? liveFee : liveFee / liveRate;
    const liveDebitCents = Math.ceil((liveSourceAmount + liveFeeUsd + Number(claim.frnxup_fee_usd_cents || 0) / 100) * 100 - 0.000001);
    if (!Number.isSafeInteger(liveDebitCents) || liveDebitCents <= 0 || liveDebitCents > Number(claim.requested_usd_cents || 0)) {
      await admin.rpc("frnxup_monetization_payout_record_submission_v7", { p_payout_id: payoutId, p_provider_transfer_id: "", p_provider_status: "PRECHECK_BLOCKED_NO_TRANSFER", p_provider_reference: claim.reference, p_message: "The provider FX rate or fees changed after the creator quote. The fresh USD debit would exceed the creator-approved maximum. No transfer was sent; request a new quote.", p_next_status: "requires_action" });
      return json({ error: "The provider's live FX rate or fees changed. No transfer was sent and no withdrawal was completed. Cancel this request and obtain a fresh quote." }, 409);
    }
    const callbackUrl = `${Deno.env.get("SUPABASE_URL") || ""}/functions/v1/frnxup-creator-payout-flw-webhook`;
    transferAttempted = true;
    const sent = await flw("/transfers", { method: "POST", body: JSON.stringify({
      account_bank: bankCode, account_number: accountNumber, beneficiary: beneficiaryId,
      amount: Math.round(destinationMajor), currency: claim.destination_currency, debit_currency: "USD",
      reference: claim.reference, beneficiary_name: String(beneficiary.full_name || "Frnxup creator"),
      narration: "Frnxup creator monetization payout", callback_url: callbackUrl,
      ...(claim.branch_code ? { destination_branch_code: String(claim.branch_code) } : {}),
    }) });
    const transfer = sent?.data || {};
    const recorded = await admin.rpc("frnxup_monetization_payout_record_submission_v7", {
      p_payout_id: payoutId, p_provider_transfer_id: String(transfer.id || ""), p_provider_status: String(transfer.status || sent.status || "SUBMITTED"),
      p_provider_reference: String(transfer.reference || claim.reference), p_message: String(transfer.complete_message || sent.message || "Transfer submitted; waiting for provider settlement confirmation."),
      p_next_status: "awaiting_confirmation",
    });
    if (recorded.error) return json({ error: "The provider accepted the transfer, but Frnxup could not record its status. The transfer will be reconciled by its unique reference." }, 202);
    return json({ ok: true, payout_id: payoutId, reference: claim.reference, status: "awaiting_confirmation", provider_transfer_id: transfer.id || null,
      message: "Transfer submitted. Frnxup will mark it paid only after provider status verification." }, 202);
  } catch (e) {
    const msg = shortError(e);
    // The provider may have accepted the request even when the network response failed.
    // Keep the USD reservation and move the record to reconciliation. Never auto-retry.
    if (serviceClient && claimedPayoutId) {
      await serviceClient.admin.rpc("frnxup_monetization_payout_record_submission_v7", {
        p_payout_id: claimedPayoutId, p_provider_transfer_id: "", p_provider_status: transferAttempted ? "UNKNOWN_OR_AMBIGUOUS" : "PRECHECK_BLOCKED_NO_TRANSFER",
        p_provider_reference: "", p_message: transferAttempted ? ("Dispatch outcome was ambiguous: " + msg + ". Reconcile the unique reference in the provider dashboard before any resolution.") : ("No transfer request was sent because pre-dispatch validation failed: " + msg + ". Refresh the quote or cancel the request."),
        p_next_status: transferAttempted ? "awaiting_confirmation" : "requires_action",
      }).catch(() => null);
    }
    return json({ error: msg.replace(/^AUTH:/, ""), status: transferAttempted ? "reconciliation_required" : "precheck_blocked", retry_safe: false }, msg.startsWith("AUTH:") ? 401 : (transferAttempted ? 202 : 409));
  }
});
