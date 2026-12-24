import { clients, requireUser, json, flw, shortError } from "../_shared/phase7.ts";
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
