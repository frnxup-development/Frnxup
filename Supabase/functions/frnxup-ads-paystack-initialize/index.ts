import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status=200) => new Response(JSON.stringify(body), {
  status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
function serviceKey(): string {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) { try { const parsed=JSON.parse(raw); if (typeof parsed?.default==="string" && parsed.default.trim()) return parsed.default.trim(); } catch {} }
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim() || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() || "";
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const url=Deno.env.get("SUPABASE_URL")||"", anon=Deno.env.get("SUPABASE_ANON_KEY")||"", secret=serviceKey();
    const paystack=Deno.env.get("PAYSTACK_SECRET_KEY")||"";
    if(!url||!anon||!secret) return json({error:"Supabase server configuration is incomplete."},500);
    if(!paystack) return json({error:"Paystack is not configured yet. Use the bank-transfer reference option or ask the Frnxup administrator to configure PAYSTACK_SECRET_KEY."},503);
    const authHeader=req.headers.get("Authorization")||"";
    if(!authHeader.startsWith("Bearer ")) return json({error:"Sign in is required."},401);
    const userClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:userData,error:userError}=await userClient.auth.getUser();
    const user=userData?.user;
    if(userError||!user) return json({error:"Your Frnxup session could not be verified."},401);
    const body=await req.json().catch(()=>({}));
    const campaignId=String(body?.campaign_id||"");
    if(!/^[0-9a-f-]{36}$/i.test(campaignId)) return json({error:"A valid campaign is required."},400);
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:campaign,error:campaignError}=await admin.from("ad_campaigns").select("id,business_id,owner_user_id,campaign_name,total_budget_kobo,status").eq("id",campaignId).maybeSingle();
    if(campaignError||!campaign) return json({error:"Campaign was not found."},404);
    if(campaign.owner_user_id!==user.id) return json({error:"You do not own this campaign."},403);
    if(campaign.status!=="pending_payment") return json({error:"Submit the campaign for payment review before checkout."},409);
    const {data:business,error:businessError}=await admin.from("ad_business_accounts").select("id,verification_status").eq("id",campaign.business_id).maybeSingle();
    if(businessError||!business||business.verification_status!=="verified") return json({error:"The advertiser business must be verified first."},403);
    if(!user.email) return json({error:"Your Frnxup account needs a verified email address for checkout."},400);
    const amount=Number(campaign.total_budget_kobo);
    if(!Number.isSafeInteger(amount)||amount<100000) return json({error:"Campaign budget is invalid."},400);
    const {data:payment,error:paymentError}=await admin.from("ad_campaign_payments").insert({
      campaign_id:campaign.id,business_id:campaign.business_id,payer_user_id:user.id,
      amount_kobo:amount,payment_method:"paystack",status:"submitted"
    }).select("id").single();
    if(paymentError||!payment) return json({error:"Could not create a campaign payment record."},500);
    const origin=req.headers.get("origin")||"";
    let callbackUrl:string|undefined;
    try { if(origin && new URL(origin).protocol==="https:") callbackUrl=new URL("/Ads/index.html?payment=return",origin).toString(); } catch {}
    const reference=`FXADS-${payment.id.replaceAll("-","").toUpperCase()}`;
    const initResponse=await fetch("https://api.paystack.co/transaction/initialize",{
      method:"POST",
      headers:{"Authorization":`Bearer ${paystack}`,"Content-Type":"application/json"},
      body:JSON.stringify({
        email:user.email,amount,currency:"NGN",reference,
        callback_url:callbackUrl,
        metadata:{frnxup_product:"ads_campaign",payment_id:payment.id,campaign_id:campaign.id,user_id:user.id}
      })
    });
    const init=await initResponse.json().catch(()=>null);
    if(!initResponse.ok||!init?.status||!init?.data?.authorization_url){
      await admin.from("ad_campaign_payments").delete().eq("id",payment.id);
      return json({error:init?.message||"Paystack could not initialize this payment."},502);
    }
    const {error:updateError}=await admin.from("ad_campaign_payments").update({gateway_reference:init.data.reference}).eq("id",payment.id);
    if(updateError) return json({error:"Checkout was created but the payment reference could not be saved. Contact Frnxup support."},500);
    return json({authorization_url:init.data.authorization_url,reference:init.data.reference});
  } catch(error) {
    return json({error:error instanceof Error?error.message:"Unexpected payment initialization error."},500);
  }
});
