import { clients, requireUser, json, flw, shortError } from "../_shared/phase7.ts";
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
