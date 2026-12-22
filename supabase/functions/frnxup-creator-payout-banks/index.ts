const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const paystack = Deno.env.get("PAYSTACK_SECRET_KEY") || "";
    const url = Deno.env.get("SUPABASE_URL") || "";
    const anon = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const authorization = req.headers.get("Authorization") || "";
    if (!paystack || !url || !anon) return json({ error: "Payout provider is not configured." }, 503);
    if (!authorization.startsWith("Bearer ")) return json({ error: "Sign in to view payout banks." }, 401);
    const authResponse = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon, Authorization: authorization },
    });
    if (!authResponse.ok) return json({ error: "Your Frnxup session could not be verified." }, 401);
    const response = await fetch("https://api.paystack.co/bank?country=nigeria&perPage=200", {
      headers: { Authorization: `Bearer ${paystack}` },
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.status || !Array.isArray(result?.data)) return json({ error: result?.message || "Supported payout banks are unavailable." }, 502);
    const banks = result.data
      .filter((bank: any) => bank && bank.code && bank.name && bank.active !== false && bank.is_deleted !== true)
      .map((bank: any) => ({ code: String(bank.code), name: String(bank.name) }))
      .sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name));
    return json({ banks });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Could not load payout banks." }, 500);
  }
});
