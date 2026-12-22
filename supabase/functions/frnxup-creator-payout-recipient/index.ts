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
    if (!paystack) return json({ error: "Creator payouts are not configured yet. Frnxup must configure PAYSTACK_SECRET_KEY first." }, 503);
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return json({ error: "Sign in is required." }, 401);
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false, autoRefreshToken: false } });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    const user = userData?.user;
    if (userError || !user) return json({ error: "Your Frnxup session could not be verified." }, 401);
    const body = await req.json().catch(() => ({}));
    const pageId = String(body?.page_id || "");
    const accountNumber = String(body?.account_number || "").replace(/\s+/g, "");
    const bankCode = String(body?.bank_code || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(pageId)) return json({ error: "Choose a valid Frnxup Page." }, 400);
    if (!/^\d{10}$/.test(accountNumber)) return json({ error: "Enter a valid 10-digit Nigerian bank account number." }, 400);
    if (!/^\d{3,6}$/.test(bankCode)) return json({ error: "Enter the bank code supplied by the payout provider." }, 400);
    const dashboard = await userClient.rpc("frnxup_monetization_creator_dashboard", { p_page_id: pageId });
    if (dashboard.error || dashboard.data?.status !== "approved") return json({ error: "Only approved monetized creators can register a payout account." }, 403);
    const response = await fetch("https://api.paystack.co/transferrecipient", {
      method: "POST",
      headers: { "Authorization": `Bearer ${paystack}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "nuban", name: String(body?.account_name || user.user_metadata?.full_name || user.email || "Frnxup creator").slice(0, 120),
        account_number: accountNumber, bank_code: bankCode, currency: "NGN",
        description: `Frnxup creator payout destination ${pageId}`,
      }),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.status || !result?.data?.recipient_code) return json({ error: result?.message || "The payout provider could not verify this bank destination." }, 502);
    const recipient = result.data;
    const returnedAccount = String(recipient?.details?.account_number || accountNumber);
    const masked = "***" + returnedAccount.slice(-4);
    const adminClient = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const saved = await adminClient.rpc("frnxup_monetization_save_payout_method", {
      p_page_id: pageId, p_owner_user_id: user.id,
      p_recipient_code: String(recipient.recipient_code),
      p_account_name: String(recipient.details?.account_name || recipient.name || body?.account_name || "Frnxup creator"),
      p_bank_name: String(recipient.details?.bank_name || recipient.details?.bank?.name || body?.bank_name || "Bank account"),
      p_masked_account: masked,
    });
    if (saved.error) return json({ error: saved.error.message || "The verified payout recipient could not be saved." }, 500);
    return json({ ok: true, verification_status: "pending", account_name: recipient.details?.account_name || recipient.name || "Verified by payout provider", bank_name: recipient.details?.bank_name || recipient.details?.bank?.name || body?.bank_name || "Bank account", masked_account: masked, message: "Payout destination added. Frnxup must complete its payout review before it can be used." });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected payout destination error." }, 500);
  }
});
