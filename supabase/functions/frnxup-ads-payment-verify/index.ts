import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import CryptoJS from "npm:crypto-js@4.2.0";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const text=(v:unknown)=>String(v??"").trim();
function serviceKey():string{
  const raw=Deno.env.get("SUPABASE_SECRET_KEYS");
  if(raw){try{const p=JSON.parse(raw);if(typeof p?.default==="string"&&p.default.trim())return p.default.trim();}catch{}}
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";
}
async function api(url:string,init:RequestInit={}){
  const r=await fetch(url,{...init,signal:AbortSignal.timeout(20000)});const raw=await r.text();let d:any={};
  try{d=raw?JSON.parse(raw):{};}catch{d={message:raw.slice(0,300)};}
  if(!r.ok)throw new Error(d?.message||d?.responseMessage||d?.status?.message||`Provider verification failed (${r.status}).`);
  return d;
}
function baseUrl(name:string,fallback:string){return (Deno.env.get(name)||fallback).replace(/\/$/,"");}
function pemBytes(value:string){const clean=value.replace(/\\n/g,"\n").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g,"").replace(/\s/g,"");const raw=atob(clean);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function palmCanonical(obj:Record<string,unknown>){return Object.keys(obj).filter(k=>k!=="sign"&&obj[k]!==undefined&&obj[k]!==null&&String(obj[k])!=="").sort().map(k=>`${k}=${String(obj[k])}`).join("&");}
async function palmSign(payload:Record<string,unknown>){
  const pem=Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY")||"";if(!pem)throw new Error("PalmPay merchant signing key is not configured.");
  const key=await crypto.subtle.importKey("pkcs8",pemBytes(pem),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-1"},false,["sign"]);
  const digest=CryptoJS.MD5(palmCanonical(payload)).toString().toUpperCase();const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,new TextEncoder().encode(digest));
  return btoa(String.fromCharCode(...new Uint8Array(sig)));
}
async function hmacHex(secret:string,raw:string,hash="SHA-512"){
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash},false,["sign"]);
  const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(raw));return Array.from(new Uint8Array(sig)).map(x=>x.toString(16).padStart(2,"0")).join("");
}
type Verification={ok:boolean;amount:number;amountIsMajor?:boolean;currency:string;providerReference:string;providerStatus:string};
async function verifyWithProvider(provider:string,ref:string):Promise<Verification>{
  if(provider==="paystack"){
    const key=Deno.env.get("PAYSTACK_SECRET_KEY")||"";if(!key)throw new Error("Paystack verification is not configured in Supabase secrets.");
    const v=await api(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`,{headers:{Authorization:`Bearer ${key}`}});const d=v?.data||{};
    return {ok:d.status==="success",amount:Number(d.amount),currency:String(d.currency||""),providerReference:String(d.id||""),providerStatus:String(d.status||"unknown")};
  }
  if(provider==="flutterwave"){
    const key=Deno.env.get("FLW_SECRET_KEY")||"";if(!key)throw new Error("Flutterwave verification is not configured in Supabase secrets.");
    const list=await api(`https://api.flutterwave.com/v3/transactions?tx_ref=${encodeURIComponent(ref)}`,{headers:{Authorization:`Bearer ${key}`}});
    const rows=Array.isArray(list?.data)?list.data:(list?.data?[list.data]:[]);const match=rows.find((x:any)=>String(x?.tx_ref||"")===ref&&x?.id);
    if(!match?.id)return {ok:false,amount:0,amountIsMajor:true,currency:"",providerReference:"",providerStatus:"not_found"};
    const v=await api(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(match.id))}/verify`,{headers:{Authorization:`Bearer ${key}`}});const d=v?.data||{};
    return {ok:d.status==="successful"&&String(d.tx_ref||"")===ref,amount:Number(d.amount),amountIsMajor:true,currency:String(d.currency||""),providerReference:String(d.id||match.id),providerStatus:String(d.status||"unknown")};
  }
  if(provider==="monnify"){
    const key=Deno.env.get("MONNIFY_SECRET_KEY")||"",apiKey=Deno.env.get("MONNIFY_API_KEY")||"";if(!key||!apiKey)throw new Error("Monnify verification is not configured in Supabase secrets.");
    const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");
    const auth=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${btoa(`${apiKey}:${key}`)}`,"Content-Type":"application/json"},body:"{}"});
    const token=auth?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication failed during payment verification.");
    const v=await api(`${base}/api/v2/merchant/transactions/query?paymentReference=${encodeURIComponent(ref)}`,{headers:{Authorization:`Bearer ${token}`}});const d=v?.responseBody||{};const state=String(d.paymentStatus||d.status||"").toUpperCase();
    return {ok:state==="PAID",amount:Number(d.amountPaid??d.amount),amountIsMajor:true,currency:String(d.currencyCode||""),providerReference:String(d.transactionReference||""),providerStatus:state||"unknown"};
  }
  if(provider==="opay"){
    const privateKey=Deno.env.get("OPAY_PRIVATE_KEY")||"",merchantId=Deno.env.get("OPAY_MERCHANT_ID")||"";if(!privateKey||!merchantId)throw new Error("OPay verification is not configured in Supabase secrets.");
    const body={reference:ref,country:"NG"},bodyText=JSON.stringify(body),signature=await hmacHex(privateKey,bodyText);
    const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");
    const v=await api(`${base}/api/v1/international/cashier/status`,{method:"POST",headers:{Authorization:`Bearer ${signature}`,MerchantId:merchantId,"Content-Type":"application/json"},body:bodyText});const d=v?.data||{};
    return {ok:String(d.status||d.tradeStatus||"").toUpperCase()==="SUCCESS",amount:Number(d.amount?.total??d.amount??0),currency:String(d.amount?.currency||d.currency||""),providerReference:String(d.orderNo||""),providerStatus:String(d.status||d.tradeStatus||"unknown")};
  }
  if(provider==="palmpay"){
    const token=Deno.env.get("PALMPAY_AUTH_TOKEN")||"";if(!token)throw new Error("PalmPay verification is not configured in Supabase secrets.");
    const body:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),orderId:ref};const signature=await palmSign(body);
    const base=baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com");
    const v=await api(`${base}/api/v2/payment/merchant/order/queryStatus`,{method:"POST",headers:{Authorization:`Bearer ${token}`,CountryCode:"NG",Signature:signature,"Content-Type":"application/json"},body:JSON.stringify(body)});const d=v?.data||v?.response||{};
    return {ok:Number(d.orderStatus)===2,amount:Number(d.amount),currency:String(d.currency||""),providerReference:String(d.orderNo||""),providerStatus:String(d.orderStatus??"unknown")};
  }
  throw new Error("This payment provider is not supported for advertiser verification.");
}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed."},405);
  try{
    const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",secret=serviceKey();
    if(!url||!anon||!secret)return json({error:"Payment verification service is not configured."},500);
    const auth=req.headers.get("Authorization")||"";if(!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:authData,error:authError}=await userClient.auth.getUser();if(authError||!authData?.user)return json({error:"Your Frnxup session could not be verified."},401);
    const user=authData.user,body=await req.json().catch(()=>({}));const paymentId=text(body?.payment_id),reference=text(body?.reference);
    if(!paymentId&&!reference)return json({error:"A payment reference is required."},400);
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    let txn:any=null,payment:any=null;
    if(paymentId){
      const p=await admin.from("ad_campaign_payments").select("id,campaign_id,business_id,payer_user_id,amount_kobo,currency_code,payment_method,payment_reference,gateway_reference,status").eq("id",paymentId).maybeSingle();
      if(p.error)throw p.error;payment=p.data;
      if(payment){const t=await admin.from("frnxup_payment_transactions").select("id,user_id,product_type,campaign_id,campaign_payment_id,amount_minor,currency_code,status,provider,merchant_reference,metadata").eq("campaign_payment_id",payment.id).maybeSingle();if(t.error)throw t.error;txn=t.data;}
    }else{
      const t=await admin.from("frnxup_payment_transactions").select("id,user_id,product_type,campaign_id,campaign_payment_id,amount_minor,currency_code,status,provider,merchant_reference,metadata").eq("product_type","ads_campaign").eq("merchant_reference",reference).maybeSingle();
      if(t.error)throw t.error;txn=t.data;
      if(txn?.campaign_payment_id){const p=await admin.from("ad_campaign_payments").select("id,campaign_id,business_id,payer_user_id,amount_kobo,currency_code,payment_method,payment_reference,gateway_reference,status").eq("id",txn.campaign_payment_id).maybeSingle();if(p.error)throw p.error;payment=p.data;}
      if(!payment){const p=await admin.from("ad_campaign_payments").select("id,campaign_id,business_id,payer_user_id,amount_kobo,currency_code,payment_method,payment_reference,gateway_reference,status").eq("gateway_reference",reference).maybeSingle();if(p.error)throw p.error;payment=p.data;}
      if(!payment){const p=await admin.from("ad_campaign_payments").select("id,campaign_id,business_id,payer_user_id,amount_kobo,currency_code,payment_method,payment_reference,gateway_reference,status").eq("payment_reference",reference).eq("payment_method","paystack").limit(1).maybeSingle();if(p.error)throw p.error;payment=p.data;}
    }
    if(!payment)return json({error:"This campaign payment could not be found."},404);
    const {data:isAdmin}=await userClient.rpc("is_admin");
    if(payment.payer_user_id!==user.id&&!isAdmin)return json({error:"You are not allowed to verify this campaign payment."},403);
    if(!txn&&payment.payment_method!=="paystack")return json({error:"This older payment record has no secure provider transaction link. Contact Frnxup support for a finance review; do not submit another payment."},409);
    const provider=String(txn?.provider||payment.payment_method||"").toLowerCase();
    const ref=String(txn?.merchant_reference||payment.gateway_reference||payment.payment_reference||"");
    if(!ref)return json({error:"The payment has no provider reference to verify."},409);
    if(payment.status==="confirmed")return json({ok:true,verified:true,already_verified:true,status:"confirmed",message:"This payment is already verified."});
    if(!["submitted","under_review","expired","failed"].includes(String(payment.status)))return json({error:`Payment status '${payment.status}' cannot be verified or changed.`},409);
    if(txn&&(!["pending","under_review","expired","failed","successful"].includes(String(txn.status))||txn.product_type!=="ads_campaign"))return json({error:"This transaction is not eligible for advertiser verification."},409);

    const verified=await verifyWithProvider(provider,ref);
    const amount=Number(payment.amount_kobo);let verifiedMinor=Number(verified.amount);
    if(verified.amountIsMajor){
      const {data:currencySpec,error:currencyError}=await admin.from("frnxup_monetization_currency_catalog").select("minor_unit_digits").eq("currency_code",payment.currency_code).maybeSingle();
      if(currencyError)throw currencyError;verifiedMinor=Math.round(verifiedMinor*Math.pow(10,Number(currencySpec?.minor_unit_digits??2)));
    }
    const exact=verified.ok&&Number.isSafeInteger(verifiedMinor)&&verifiedMinor===amount&&String(verified.currency).toUpperCase()===String(payment.currency_code).toUpperCase();
    if(!verified.ok){
      if(txn)await admin.from("frnxup_payment_transactions").update({provider_status:verified.providerStatus||"pending",updated_at:new Date().toISOString()}).eq("id",txn.id);
      return json({ok:true,verified:false,status:"pending",provider_status:verified.providerStatus||"pending",message:"The provider has not confirmed a successful payment yet. Your campaign and payment record have been kept safe; check again shortly."});
    }
    if(!exact){
      const note="The provider reports success, but the amount or currency does not match the saved Frnxup checkout. Finance review is required.";
      if(txn)await admin.from("frnxup_payment_transactions").update({status:"under_review",provider_status:verified.providerStatus||"success",failure_reason:note,updated_at:new Date().toISOString()}).eq("id",txn.id);
      await admin.from("ad_campaign_payments").update({status:"under_review",admin_note:note}).eq("id",payment.id);
      return json({ok:true,verified:false,status:"under_review",message:note});
    }

    if(txn){
      const {data:settlement,error:settlementError}=await admin.rpc("frnxup_payment_confirm_campaign",{
        p_transaction_id:txn.id,p_provider_reference:verified.providerReference||ref,p_provider_status:verified.providerStatus||"success"
      });
      if(settlementError)throw settlementError;if(!settlement?.ok)throw new Error("Provider payment was verified but campaign funding could not be settled.");
      // Repair an older partial settlement if the transaction had already been
      // marked successful but its advertiser payment or budget row was not updated.
      const {error:paymentRepairError}=await admin.from("ad_campaign_payments").update({status:"confirmed",reviewed_at:new Date().toISOString(),admin_note:"Provider-verified payment reconciled by Frnxup payment recovery."}).eq("id",payment.id).neq("status","confirmed");
      if(paymentRepairError)throw paymentRepairError;
      const {error:ledgerRepairError}=await admin.from("ad_budget_ledger").insert({business_id:payment.business_id,campaign_id:payment.campaign_id,payment_id:payment.id,entry_type:"funding",amount_kobo:payment.amount_kobo,currency_code:payment.currency_code,description:"Provider-verified advertiser campaign funding (reconciled)."});
      if(ledgerRepairError&&(ledgerRepairError as any).code!=="23505")throw ledgerRepairError;
      const {data:campaign,error:campaignError}=await admin.from("ad_campaigns").select("id,total_budget_kobo,currency_code,status").eq("id",payment.campaign_id).maybeSingle();
      if(campaignError)throw campaignError;if(!campaign)throw new Error("The campaign linked to this payment no longer exists.");
      const {data:funding,error:fundingError}=await admin.from("ad_budget_ledger").select("amount_kobo").eq("campaign_id",campaign.id).eq("entry_type","funding").eq("currency_code",campaign.currency_code);
      if(fundingError)throw fundingError;const funded=(funding||[]).reduce((n:any,row:any)=>n+Number(row.amount_kobo||0),0);
      const next=funded>=Number(campaign.total_budget_kobo)?"pending_review":"pending_payment";
      if(["draft","pending_payment","cancelled"].includes(campaign.status)||(campaign.status==="pending_review"&&next==="pending_payment")){
        const {error:campaignUpdateError}=await admin.from("ad_campaigns").update({status:next,updated_at:new Date().toISOString()}).eq("id",campaign.id);
        if(campaignUpdateError)throw campaignUpdateError;
      }
    }else{
      // Compatibility recovery for old Paystack rows created before Payment Hub
      // transaction linking. The amount/currency were verified directly above.
      const {error:ledgerError}=await admin.from("ad_budget_ledger").insert({business_id:payment.business_id,campaign_id:payment.campaign_id,payment_id:payment.id,entry_type:"funding",amount_kobo:payment.amount_kobo,currency_code:payment.currency_code,description:"Legacy Paystack payment verified directly by Frnxup."});
      if(ledgerError&&(ledgerError as any).code!=="23505")throw ledgerError;
      const {error:updateError}=await admin.from("ad_campaign_payments").update({status:"confirmed",reviewed_at:new Date().toISOString(),admin_note:"Provider-verified legacy Paystack payment."}).eq("id",payment.id);
      if(updateError)throw updateError;
      const {data:campaign,error:campaignError}=await admin.from("ad_campaigns").select("id,total_budget_kobo,currency_code,status").eq("id",payment.campaign_id).maybeSingle();
      if(campaignError)throw campaignError;if(!campaign)throw new Error("The campaign linked to this payment no longer exists.");
      const {data:funding,error:fundingError}=await admin.from("ad_budget_ledger").select("amount_kobo").eq("campaign_id",campaign.id).eq("entry_type","funding").eq("currency_code",campaign.currency_code);
      if(fundingError)throw fundingError;const funded=(funding||[]).reduce((n:any,row:any)=>n+Number(row.amount_kobo||0),0);
      const next=funded>=Number(campaign.total_budget_kobo)?"pending_review":"pending_payment";
      if(["draft","pending_payment","cancelled","pending_review"].includes(campaign.status)){const {error:campaignUpdateError}=await admin.from("ad_campaigns").update({status:next,updated_at:new Date().toISOString()}).eq("id",campaign.id);if(campaignUpdateError)throw campaignUpdateError;}
    }
    const {data:campaign,error:campaignError}=await admin.from("ad_campaigns").select("status").eq("id",payment.campaign_id).maybeSingle();if(campaignError)throw campaignError;
    return json({ok:true,verified:true,status:"confirmed",campaign_status:campaign?.status||null,message:"Payment verified with the provider and recorded in the Frnxup campaign funding ledger."});
  }catch(error){
    console.error("frnxup-ads-payment-verify",error);
    return json({error:error instanceof Error?error.message:"Frnxup could not verify this advertiser payment."},500);
  }
});
