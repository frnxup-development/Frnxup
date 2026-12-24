import { clients, requireUser, json, flw, shortError } from "../_shared/phase7.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" } });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const { user, admin } = clients(req.headers.get("Authorization") || undefined);
    const authUser = await requireUser(req, user), body = await req.json().catch(() => ({}));
    const pageId = String(body.page_id || ""), routeId = String(body.route_id || "");
    const accountNumber = String(body.account_number || "").replace(/\s+/g, ""), bankCode = String(body.bank_code || "").trim();
    const accountName = String(body.beneficiary_name || "").trim(), branchCode = String(body.branch_code || "").trim();
    if (!/^[0-9a-f-]{36}$/i.test(pageId) || !/^[0-9a-f-]{36}$/i.test(routeId)) return json({ error: "Select a valid Page and payout route." }, 400);
    if (!/^[A-Za-z0-9]{4,34}$/.test(accountNumber) || !/^[A-Za-z0-9_-]{2,30}$/.test(bankCode) || accountName.length < 3 || accountName.length > 160) return json({ error: "Enter a valid account number, bank code and beneficiary name." }, 400);
    const owned = await user.from("frnxup_pages").select("id,owner_user_id").eq("id", pageId).eq("owner_user_id", authUser.id).maybeSingle();
    if (owned.error || !owned.data) return json({ error: "This Page is not owned by your signed-in account." }, 403);
    const dashboard = await user.rpc("frnxup_monetization_creator_dashboard_v4", { p_page_id: pageId });
    if (dashboard.error || dashboard.data?.status !== "approved") return json({ error: "Only approved monetized creators can add a payout destination." }, 403);
    const { data: route } = await admin.from("frnxup_monetization_payout_routes_v7").select("*").eq("id", routeId).maybeSingle();
    const { data: provider } = await admin.from("frnxup_monetization_payout_providers_v7").select("*").eq("provider_code", route?.provider_code || "").maybeSingle();
    if (!route || !route.enabled || route.destination_type !== "bank" || route.provider_code !== "flutterwave" || !provider || provider.provider_status !== "live_verified" || !provider.adapter_supported || !provider.webhook_verified || !provider.ip_allowlist_confirmed) return json({ error: "The selected payout route is not fully verified and enabled." }, 409);
    const bankList = await flw(`/banks/${encodeURIComponent(route.destination_country_code)}`);
    const bankRow = (Array.isArray(bankList?.data) ? bankList.data : []).find((b: any) => String(b.code || "") === bankCode);
    if (!bankRow) return json({ error: "The selected bank code is not in the current provider directory." }, 400);
    if (bankRow.has_branches) {
      if (!branchCode) return json({ error: "This bank requires a branch selection before the destination can be registered." }, 400);
      const branchList = await flw(`/banks/${encodeURIComponent(String(bankRow.id))}/branches`);
      const branchExists = (Array.isArray(branchList?.data) ? branchList.data : []).some((b: any) => String(b.branch_code || b.code || "") === branchCode);
      if (!branchExists) return json({ error: "The selected branch code is not in the current provider directory." }, 400);
    } else if (branchCode) return json({ error: "This bank does not require a branch code." }, 400);
    const created = await flw("/beneficiaries", { method: "POST", body: JSON.stringify({ account_bank: bankCode, account_number: accountNumber, beneficiary_name: accountName, currency: route.destination_currency_code, bank_name: String(bankRow.name || "") }) });
    const beneficiary = created?.data || {};
    if (!beneficiary.id) return json({ error: "The payout provider did not return a beneficiary reference." }, 502);
    const returnedAccount = String(beneficiary.account_number || accountNumber), masked = "•••• " + returnedAccount.slice(-4);
    const saved = await admin.rpc("frnxup_monetization_service_save_payout_destination_v7", {
      p_page_id: pageId, p_owner_user_id: authUser.id, p_route_id: routeId, p_provider_code: "flutterwave",
      p_beneficiary_ref: String(beneficiary.id), p_beneficiary_name: String(beneficiary.full_name || accountName),
      p_institution_name: String(beneficiary.bank_name || bankRow.name || "Bank account"), p_masked_account: masked, p_bank_code: bankCode, p_branch_code: branchCode || null,
    });
    if (saved.error) return json({ error: saved.error.message || "The beneficiary could not be saved in Frnxup." }, 500);
    return json({ ok: true, destination_id: saved.data?.destination_id, verification_status: "pending", masked_account: masked, institution_name: beneficiary.bank_name || "Bank account", message: "Provider beneficiary registered. Frnxup administrator verification is required before this destination can receive payouts." });
  } catch (e) { const msg = shortError(e); return json({ error: msg.replace(/^AUTH:/, "") }, msg.startsWith("AUTH:") ? 401 : 500); }
});
