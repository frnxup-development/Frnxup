// Legacy NGN/Paystack creator payout dispatch is intentionally retired.
// Phase 7 uses the dedicated USD payout engine and immutable payout references.
// Historical rows remain available for reports; this endpoint must never initiate
// a new legacy transfer or create a second financial path.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body, status) => new Response(JSON.stringify(body), {
  status: status || 410,
  headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  return json({
    error: "The legacy NGN/Paystack creator payout endpoint has been retired. Use the Phase 7 USD Creator Withdrawal Centre.",
    replacement: "/Pages/monetization-payouts.html",
    code: "LEGACY_PAYOUT_ROUTE_RETIRED",
  }, 410);
});
