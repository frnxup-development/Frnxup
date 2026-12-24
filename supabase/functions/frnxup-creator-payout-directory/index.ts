import { clients, requireUser, json, flw, shortError } from "../_shared/phase7.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { user, admin } = clients(req.headers.get("Authorization") || undefined);
    const authUser = await requireUser(req, user), body = await req.json().catch(() => ({}));
    const pageId = String(body.page_id || ""), routeId = String(body.route_id || ""), action = String(body.action || "banks");
    if (!/^[0-9a-f-]{36}$/i.test(pageId) || !/^[0-9a-f-]{36}$/i.test(routeId)) return json({ error: "Select a valid Page and payout route." }, 400);
    if (action !== "banks" && action !== "branches") return json({ error: "Unsupported directory action." }, 400);
    const owned = await user.from("frnxup_pages").select("id,owner_user_id").eq("id", pageId).eq("owner_user_id", authUser.id).maybeSingle();
    if (owned.error || !owned.data) return json({ error: "This Page is not owned by your signed-in account." }, 403);
    const { data: route, error: routeError } = await admin.from("frnxup_monetization_payout_routes_v7").select("id,provider_code,destination_country_code,destination_currency_code,destination_type,enabled").eq("id", routeId).maybeSingle();
    if (routeError || !route || !route.enabled || route.provider_code !== "flutterwave" || route.destination_type !== "bank") return json({ error: "This bank directory is not available for the selected payout route." }, 409);
    const { data: provider } = await admin.from("frnxup_monetization_payout_providers_v7").select("provider_status,adapter_supported,webhook_verified,ip_allowlist_confirmed").eq("provider_code", "flutterwave").maybeSingle();
    if (provider?.provider_status !== "live_verified" || !provider.adapter_supported || !provider.webhook_verified || !provider.ip_allowlist_confirmed) return json({ error: "Flutterwave is not yet activated for creator disbursements." }, 503);
    const bankResponse = await flw(`/banks/${encodeURIComponent(route.destination_country_code)}`);
    const bankRows = Array.isArray(bankResponse.data) ? bankResponse.data : [];
    if (action === "banks") {
      const banks = bankRows.filter((b: any) => b && b.code && b.name && b.is_deleted !== true && b.active !== false)
        .map((b: any) => ({ id: String(b.id || ""), code: String(b.code), name: String(b.name), has_branches: !!b.has_branches }))
        .sort((a: any, b: any) => a.name.localeCompare(b.name));
      return json({ banks, country_code: route.destination_country_code, currency_code: route.destination_currency_code, payout_provider: "flutterwave" });
    }
    const bankId = String(body.bank_id || "");
    const selectedBank = bankRows.find((b: any) => String(b.id || "") === bankId);
    if (!selectedBank || !selectedBank.has_branches) return json({ error: "The selected bank does not expose a branch directory." }, 400);
    const branchResponse = await flw(`/banks/${encodeURIComponent(bankId)}/branches`);
    const branchRows = Array.isArray(branchResponse.data) ? branchResponse.data : [];
    const branches = branchRows.filter((b: any) => b && (b.branch_code || b.code))
      .map((b: any) => ({ code: String(b.branch_code || b.code), name: String(b.branch_name || b.name || b.branch_code || b.code) }))
      .sort((a: any, b: any) => a.name.localeCompare(b.name));
    return json({ branches, bank_code: String(selectedBank.code), country_code: route.destination_country_code });
  } catch (e) { const msg = shortError(e); return json({ error: msg.replace(/^AUTH:/, "") }, msg.startsWith("AUTH:") ? 401 : 500); }
});
