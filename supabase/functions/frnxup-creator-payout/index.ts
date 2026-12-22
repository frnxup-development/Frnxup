import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
function serviceKey(): string {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) { try { const parsed = JSON.parse(raw); if (typeof parsed?.default === "string" && parsed.default.trim()) return parsed.default.trim(); } catch {} }
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim() || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() || "";
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL") || "", anon = Deno.env.get("SUPABASE_ANON_KEY") || "", secret = serviceKey();
    const paystack = Deno.env.get("PAYSTACK_SECRET_KEY") || "";
    if (!url || !anon || !secret) return json({ error: "Supabase server configuration is incomplete." }, 500);
    if (!paystack) return json({ error: "Paystack transfers are not configured. Contact the Frnxup administrator." }, 503);
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return json({ error: "Sign in is required." }, 401);
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    const user = userData?.user;
    if (userError || !user) return json({ error: "Your Frnxup session could not be verified." }, 401);
    const body = await req.json().catch(() => ({}));
    const payoutId = String(body?.payout_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(payoutId)) return json({ error: "A valid payout request is required." }, 400);
    const permission = await userClient.rpc("frnxup_monetization_can_process_payout", { p_payout_id: payoutId });
    if (permission.error || permission.data !== true) return json({ error: "This payout is not authorized for automatic transfer or administrator dispatch." }, 403);
    const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: payout, error: payoutError } = await admin.from("frnxup_monetization_payouts")
      .select("id,page_id,owner_user_id,payout_method_id,amount_kobo,status,provider_reference")
      .eq("id", payoutId).eq("status", "approved").maybeSingle();
    if (payoutError || !payout) return json({ error: "The approved payout could not be loaded." }, 409);
    const { data: method, error: methodError } = await admin.from("frnxup_monetization_payout_methods")
      .select("recipient_code,account_name,bank_name,masked_account,verification_status,active")
      .eq("id", payout.payout_method_id).eq("verification_status", "verified").maybeSingle();
    if (methodError || !method?.recipient_code) return json({ error: "The payout destination is not verified." }, 409);
    const amount = Number(payout.amount_kobo);
    if (!Number.isSafeInteger(amount) || amount <= 0) return json({ error: "The payout amount is invalid." }, 400);
    const reference = "FXCR-" + payout.id.replaceAll("-", "").toUpperCase();
    const claimed = await admin.from("frnxup_monetization_payouts").update({ status: "processing", provider_reference: reference, updated_at: new Date().toISOString() })
      .eq("id", payout.id).eq("status", "approved").select("id").maybeSingle();
    if (claimed.error || !claimed.data) return json({ error: "This payout is already being processed." }, 409);
    const transferResponse = await fetch("https://api.paystack.co/transfer", {
      method: "POST",
      headers: { "Authorization": `Bearer ${paystack}`, "Content-Type": "application/json" },
      body: JSON.stringify({ source: "balance", amount, recipient: method.recipient_code, reason: `Frnxup creator revenue payout ${payout.id}`, reference, currency: "NGN" }),
    });
    const transfer = await transferResponse.json().catch(() => null);
    if (!transferResponse.ok || !transfer?.status || !transfer?.data) {
      const message = String(transfer?.message || "Paystack could not start this transfer.");
      const needsAction = /otp|authorization|approval/i.test(message);
      await admin.from("frnxup_monetization_payouts").update({ status: needsAction ? "requires_action" : "failed", review_note: message.slice(0, 1800), updated_at: new Date().toISOString() }).eq("id", payout.id).eq("provider_reference", reference);
      return json({ error: message, status: needsAction ? "requires_action" : "failed", payout_id: payout.id }, needsAction ? 202 : 502);
    }
    const transferData = transfer.data;
    const providerStatus = String(transferData.status || "pending").toLowerCase();
    // Do not credit a payout as paid from the transfer-create response alone.
    // The signed transfer.success webhook is the settlement confirmation.
    const nextStatus = providerStatus === "otp" ? "requires_action" : "processing";
    await admin.from("frnxup_monetization_payouts").update({
      status: nextStatus, provider_transfer_code: transferData.transfer_code || null,
      paid_at: null,
      review_note: nextStatus === "requires_action" ? "The payout provider requires an additional authorization step." : null,
      updated_at: new Date().toISOString(),
    }).eq("id", payout.id).eq("provider_reference", reference);
    return json({ ok: true, status: nextStatus, payout_id: payout.id, reference, message: nextStatus === "requires_action" ? "Payout requires additional provider authorization." : "Payout sent to the provider and is awaiting signed settlement confirmation." });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected creator payout error." }, 500);
  }
});
