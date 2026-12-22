import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
});
function serviceKey(): string {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) { try { const parsed = JSON.parse(raw); if (typeof parsed?.default === "string" && parsed.default.trim()) return parsed.default.trim(); } catch {} }
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim() || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() || "";
}
async function hmacSha512(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const paystack = Deno.env.get("PAYSTACK_SECRET_KEY") || "", url = Deno.env.get("SUPABASE_URL") || "", secret = serviceKey();
    if (!paystack || !url || !secret) return json({ error: "Creator payout webhook configuration is incomplete." }, 500);
    const raw = await req.text(), signature = req.headers.get("x-paystack-signature") || "";
    const expected = await hmacSha512(paystack, raw);
    if (!signature || !constantTimeEqual(signature.toLowerCase(), expected)) return json({ error: "Invalid webhook signature." }, 401);
    const event = JSON.parse(raw);
    const eventName = String(event?.event || "");
    if (!["transfer.success", "transfer.failed", "transfer.reversed"].includes(eventName)) return json({ received: true, ignored: true });
    const reference = String(event?.data?.reference || "");
    if (!reference) return json({ error: "Missing transfer reference." }, 400);
    const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const result = await admin.rpc("frnxup_monetization_record_transfer_event", {
      p_reference: reference, p_event: eventName, p_transfer_code: event?.data?.transfer_code ? String(event.data.transfer_code) : null,
      p_note: String(event?.data?.reason || event?.data?.message || eventName).slice(0, 1800),
    });
    if (result.error) return json({ error: result.error.message || "Could not record payout webhook." }, 500);
    return json({ received: true, ...result.data });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Creator payout webhook failed." }, 500);
  }
});
