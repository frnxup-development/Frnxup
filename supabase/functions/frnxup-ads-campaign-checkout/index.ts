import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import CryptoJS from "npm:crypto-js@4.2.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
function serviceKey(): string {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.default === "string" && parsed.default.trim()) return parsed.default.trim();
    } catch { /* use the supported fallback secrets */ }
  }
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()
    || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() || "";
}
const text = (value: unknown) => String(value ?? "").trim();
async function api(url: string, init: RequestInit) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(25000) });
  const raw = await response.text();
  let data: any = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { message: raw.slice(0, 300) }; }
  if (!response.ok) throw new Error(data?.message || data?.responseMessage || data?.status?.message || `Payment provider rejected the request (${response.status}).`);
  return data;
}
function baseUrl(name: string, fallback: string) { return (Deno.env.get(name) || fallback).replace(/\/$/, ""); }
function pemBytes(value: string) {
  const clean = value.replace(/\\n/g, "\n").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g, "").replace(/\s/g, "");
  const raw = atob(clean);
  return Uint8Array.from(raw, character => character.charCodeAt(0));
}
function palmCanonical(payload: Record<string, unknown>) {
  return Object.keys(payload).filter(key => key !== "sign" && payload[key] !== undefined && payload[key] !== null && String(payload[key]) !== "")
    .sort().map(key => `${key}=${String(payload[key])}`).join("&");
}
async function palmSign(payload: Record<string, unknown>) {
  const pem = Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY") || "";
  if (!pem) throw new Error("PalmPay merchant signing key is not configured.");
  const key = await crypto.subtle.importKey("pkcs8", pemBytes(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-1" }, false, ["sign"]);
  const digest = CryptoJS.MD5(palmCanonical(payload)).toString().toUpperCase();
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(digest));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}
const required: Record<string, string[]> = {
  paystack: ["PAYSTACK_SECRET_KEY"],
  flutterwave: ["FLW_SECRET_KEY", "FLW_WEBHOOK_HASH"],
  monnify: ["MONNIFY_API_KEY", "MONNIFY_SECRET_KEY", "MONNIFY_CONTRACT_CODE"],
  opay: ["OPAY_PUBLIC_KEY", "OPAY_PRIVATE_KEY", "OPAY_MERCHANT_ID"],
  palmpay: ["PALMPAY_AUTH_TOKEN", "PALMPAY_APP_ID", "PALMPAY_MERCHANT_PRIVATE_KEY", "PALMPAY_PLATFORM_PUBLIC_KEY"],
};
const allowed: Record<string, Record<string, string[]>> = {
  paystack: { card: ["NGN", "USD"], bank_transfer: ["NGN"] },
  flutterwave: { card: ["NGN", "USD"], bank_transfer: ["NGN"], opay: ["NGN"], ussd: ["NGN"] },
  monnify: { card: ["NGN"], bank_transfer: ["NGN"], moniepoint: ["NGN"] },
  opay: { opay_wallet: ["NGN"], opay_bank_transfer: ["NGN"], opay_bank_account: ["NGN"], opay_ussd: ["NGN"], opay_checkout: ["NGN"] },
  palmpay: { palmpay_checkout: ["NGN"] },
};
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  let transactionId = "";
  let paymentId = "";
  let providerCheckoutCreated = false;
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    const secret = serviceKey();
    if (!supabaseUrl || !anonKey || !secret) return json({ error: "Payment service is not configured." }, 500);
    const authorization = req.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return json({ error: "Sign in is required." }, 401);

    let payload: any;
    try { payload = await req.json(); } catch { return json({ error: "Invalid checkout request." }, 400); }
    const campaignId = text(payload?.campaign_id);
    const amountMinor = Number(payload?.amount_minor);
    const increaseBudget = payload?.budget_increase === true;
    const provider = text(payload?.provider).toLowerCase();
    const method = text(payload?.method).toLowerCase();
    if (!campaignId || !Number.isSafeInteger(amountMinor) || amountMinor <= 0 || !provider || !method) {
      return json({ error: "Choose a campaign, valid amount and available payment method." }, 400);
    }
    if (!(allowed[provider]?.[method] || []).length) return json({ error: "This payment method is not supported by the selected provider." }, 400);
    if ((required[provider] || []).some(name => !Deno.env.get(name))) {
      return json({ error: "This payment provider is awaiting secure merchant configuration in Supabase Edge Function Secrets." }, 503);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await userClient.auth.getUser();
    if (authError || !authData?.user) return json({ error: "Your Frnxup session could not be verified." }, 401);
    const user = authData.user;
    const { data: campaign, error: campaignError } = await userClient.from("ad_campaigns")
      .select("id,campaign_name,currency_code").eq("id", campaignId).maybeSingle();
    if (campaignError) throw campaignError;
    if (!campaign) return json({ error: "Campaign not found or you do not have access to it." }, 404);
    const currency = String(campaign.currency_code || "NGN").toUpperCase();
    if (!(allowed[provider]?.[method] || []).includes(currency)) return json({ error: "This method is not available for the campaign currency." }, 400);
    if (currency === "USD" && ((provider === "paystack" && Deno.env.get("PAYSTACK_USD_ENABLED") !== "true")
      || (provider === "flutterwave" && Deno.env.get("FLW_USD_ENABLED") !== "true"))) {
      return json({ error: "USD checkout is not enabled for this provider." }, 400);
    }

    const admin = createClient(supabaseUrl, secret, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: providerRow, error: providerError } = await admin.from("frnxup_payment_provider_settings")
      .select("enabled").eq("provider", provider).maybeSingle();
    if (providerError) throw providerError;
    if (!providerRow?.enabled) return json({ error: "This payment provider is not enabled by Frnxup." }, 403);

    const merchantReference = `FA${crypto.randomUUID().replaceAll("-", "").toUpperCase().slice(0, 30)}`;
    const { data: prepared, error: prepareError } = await userClient.rpc("frnxup_ads_prepare_campaign_checkout", {
      p_campaign_id: campaignId,
      p_amount_minor: amountMinor,
      p_increase_budget: increaseBudget,
      p_provider: provider,
      p_method: method,
      p_merchant_reference: merchantReference,
    });
    if (prepareError) throw prepareError;
    if (!prepared?.ok) throw new Error("Campaign payment could not be prepared.");
    transactionId = String(prepared.transaction_id || "");
    paymentId = String(prepared.campaign_payment_id || "");
    if (!transactionId || !paymentId || Number(prepared.amount_minor) !== amountMinor || prepared.currency_code !== currency) {
      throw new Error("The saved campaign payment does not match the checkout request.");
    }

    const site = (Deno.env.get("FRNXUP_SITE_URL") || req.headers.get("origin") || "").replace(/\/$/, "");
    if (!site || !site.startsWith("https://")) throw new Error("Set FRNXUP_SITE_URL to the secure Frnxup website URL before enabling checkout.");
    const callback = `${site}/Ads/index.html?payment=return&ref=${encodeURIComponent(merchantReference)}`;
    const webhook = `${supabaseUrl}/functions/v1/frnxup-payment-webhook?provider=${encodeURIComponent(provider)}`;
    const email = text(user.email);
    if (!email) throw new Error("A verified email address is required for payment checkout.");
    const fullName = text(user.user_metadata?.full_name || user.user_metadata?.name || user.email);
    let checkoutUrl = "";
    let providerReference: string | null = null;
    let providerMetadata: Record<string, unknown> = {};
    const campaignName = text(prepared.campaign_name || campaign.campaign_name);

    if (provider === "paystack") {
      const channels = method === "card" ? ["card"] : ["bank_transfer"];
      const data = await api("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ email, amount: String(amountMinor), currency, reference: merchantReference, channels, callback_url: callback,
          metadata: { frnxup_product: "ads_campaign", campaign_id: campaignId, campaign_payment_id: paymentId,
            transaction_id: transactionId, budget_increase_minor: Number(prepared.budget_increase_minor || 0) } }),
      });
      if (!data.status || !data.data?.authorization_url) throw new Error(data.message || "Paystack did not return a checkout URL.");
      checkoutUrl = data.data.authorization_url;
      providerReference = text(data.data.reference) || merchantReference;
      providerMetadata = { access_code: data.data.access_code };
    } else if (provider === "flutterwave") {
      const options: Record<string, string> = { card: "card", bank_transfer: "banktransfer", opay: "opay", ussd: "ussd" };
      const data = await api("https://api.flutterwave.com/v3/payments", {
        method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("FLW_SECRET_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ tx_ref: merchantReference, amount: (amountMinor / 100).toFixed(2), currency, redirect_url: callback,
          customer: { email, name: fullName }, payment_options: options[method],
          meta: { frnxup_product: "ads_campaign", campaign_id: campaignId, campaign_payment_id: paymentId,
            transaction_id: transactionId, budget_increase_minor: Number(prepared.budget_increase_minor || 0) },
          customizations: { title: "Frnxup Campaign Funding", description: campaignName } }),
      });
      if (data.status !== "success" || !data.data?.link) throw new Error(data.message || "Flutterwave did not return a checkout URL.");
      checkoutUrl = data.data.link;
      providerReference = merchantReference;
    } else if (provider === "monnify") {
      const base = baseUrl("MONNIFY_API_BASE", Deno.env.get("MONNIFY_ENV") === "live" ? "https://api.monnify.com" : "https://sandbox.monnify.com");
      const basic = btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${Deno.env.get("MONNIFY_SECRET_KEY")}`);
      const authData = await api(`${base}/api/v1/auth/login`, {
        method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/json" }, body: "{}",
      });
      const token = authData?.responseBody?.accessToken;
      if (!token) throw new Error("Monnify authentication did not return an access token.");
      const paymentMethods = method === "card" ? ["CARD"] : method === "moniepoint" ? ["PAY_WITH_BANK"] : ["ACCOUNT_TRANSFER"];
      const data = await api(`${base}/api/v1/merchant/transactions/init-transaction`, {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountMinor / 100, currencyCode: "NGN", contractCode: Deno.env.get("MONNIFY_CONTRACT_CODE"),
          paymentReference: merchantReference, customerName: fullName, customerEmail: email,
          paymentDescription: `Frnxup campaign budget: ${campaignName}`, redirectUrl: callback, paymentMethods,
          metaData: { campaignId, campaignPaymentId: paymentId, transactionId, budgetIncreaseMinor: Number(prepared.budget_increase_minor || 0) } }),
      });
      const body = data?.responseBody;
      if (!body?.checkoutUrl) throw new Error(data?.responseMessage || "Monnify did not return a checkout URL.");
      checkoutUrl = body.checkoutUrl;
      providerReference = body.transactionReference || merchantReference;
      providerMetadata = { transaction_reference: body.transactionReference };
    } else if (provider === "opay") {
      const base = baseUrl("OPAY_BASE_URL", Deno.env.get("OPAY_ENV") === "live" ? "https://liveapi.opaycheckout.com" : "https://testapi.opaycheckout.com");
      const opayMethods: Record<string, string> = { opay_wallet: "OpayWalletNg", opay_bank_transfer: "BankTransfer", opay_bank_account: "BankAccount", opay_ussd: "BankUssd" };
      const opayBody: any = { country: "NG", reference: merchantReference, amount: { currency: "NGN", total: amountMinor },
        returnUrl: callback, callbackUrl: webhook, cancelUrl: callback,
        userInfo: { userEmail: email, userId: user.id, userName: fullName },
        product: { name: "Frnxup Campaign", description: campaignName } };
      if (opayMethods[method]) opayBody.payMethod = opayMethods[method];
      if (method === "opay_wallet") opayBody.evokeOpay = true;
      const data = await api(`${base}/api/v1/international/cashier/create`, {
        method: "POST", headers: { Authorization: `Bearer ${Deno.env.get("OPAY_PUBLIC_KEY")}`, MerchantId: Deno.env.get("OPAY_MERCHANT_ID") || "", "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(opayBody),
      });
      const body = data?.data || {};
      if ((data?.code && data.code !== "00000") || !body.cashierUrl) throw new Error(data?.message || "OPay did not return a cashier URL.");
      checkoutUrl = body.cashierUrl;
      providerReference = body.reference || merchantReference;
      providerMetadata = { order_no: body.orderNo || null };
    } else if (provider === "palmpay") {
      const base = baseUrl("PALMPAY_API_BASE", Deno.env.get("PALMPAY_ENV") === "live" ? "https://open-gw-prod.palmpay-inc.com" : "https://open-gw-sandbox.palmpay-inc.com");
      const body: any = { requestTime: Date.now(), version: "V1.1", nonceStr: crypto.randomUUID().replaceAll("-", ""),
        amount: amountMinor, currency: "NGN", notifyUrl: webhook, orderId: merchantReference,
        title: "Frnxup Campaign Funding", description: campaignName, callBackUrl: callback, orderExpireTime: 1800,
        goodsDetails: JSON.stringify([{ goodsId: campaignId, goodsName: campaignName, quantity: 1, price: String(amountMinor) }]),
        customerInfo: JSON.stringify({ userId: user.id, email }) };
      const signature = await palmSign(body);
      const data = await api(`${base}/api/v2/payment/merchant/createorder`, {
        method: "POST", headers: { Authorization: `Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`, CountryCode: "NG", Signature: signature, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = data?.data || data?.response || {};
      if (data?.respCode !== "00000000" || !result.checkoutUrl) throw new Error(data?.respMsg || "PalmPay did not return a checkout URL.");
      checkoutUrl = result.checkoutUrl;
      providerReference = result.orderId || merchantReference;
    }

    if (!checkoutUrl.startsWith("https://")) throw new Error("The payment provider returned an invalid checkout URL.");
    providerCheckoutCreated = true;
    const { error: updateError } = await admin.from("frnxup_payment_transactions").update({
      checkout_url: checkoutUrl,
      provider_reference: providerReference,
      metadata: { campaign_name: campaignName, is_budget_increase: increaseBudget,
        budget_increase_minor: Number(prepared.budget_increase_minor || 0), payment_id: paymentId, ...providerMetadata },
      updated_at: new Date().toISOString(),
    }).eq("id", transactionId).eq("status", "pending");
    if (updateError) throw updateError;

    return json({ ok: true, checkout_url: checkoutUrl, reference: merchantReference, currency_code: currency,
      amount_minor: amountMinor, provider, method, product_type: "ads_campaign",
      budget_increase_minor: Number(prepared.budget_increase_minor || 0), is_budget_increase: increaseBudget });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Campaign checkout could not be initialized.";
    if ((transactionId || paymentId) && !providerCheckoutCreated) {
      try {
        const admin = createClient(Deno.env.get("SUPABASE_URL") || "", serviceKey(), { auth: { persistSession: false, autoRefreshToken: false } });
        if (transactionId) await admin.from("frnxup_payment_transactions").update({ status: "failed", failure_reason: message.slice(0, 500), updated_at: new Date().toISOString() }).eq("id", transactionId).eq("status", "pending");
        if (paymentId) await admin.from("ad_campaign_payments").update({ status: "failed", admin_note: `Checkout initialization failed: ${message.slice(0, 350)}` }).eq("id", paymentId).eq("status", "submitted");
      } catch { /* preserve the original checkout error */ }
    }
    return json({ error: message }, 500);
  }
});
