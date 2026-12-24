import { clients, json, flutterwaveKey } from "../_shared/phase7.ts";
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
