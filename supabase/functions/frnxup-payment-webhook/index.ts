import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import CryptoJS from "npm:crypto-js@4.2.0";

const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
const ack=(provider:string,body:unknown={received:true})=>provider==="palmpay"?new Response("success",{status:200,headers:{"Content-Type":"text/plain","Cache-Control":"no-store"}}):json(body);
function serviceKey():string{const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const p=JSON.parse(raw);if(typeof p?.default==="string"&&p.default.trim())return p.default.trim();}catch{}}return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";}
async function api(url:string,init:RequestInit){const r=await fetch(url,{...init,signal:AbortSignal.timeout(20000)});const t=await r.text();let d:any={};try{d=t?JSON.parse(t):{};}catch{d={message:t.slice(0,300)};}if(!r.ok)throw new Error(d?.message||d?.responseMessage||`Provider verification failed (${r.status}).`);return d;}
function equal(a:string,b:string){if(a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
async function hmacHex(secret:string,raw:string,hash="SHA-512"){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash},false,["sign"]);const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(raw));return Array.from(new Uint8Array(sig)).map(x=>x.toString(16).padStart(2,"0")).join("");}
function pemBytes(value:string){const clean=value.replace(/\\n/g,"\n").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g,"").replace(/\s/g,"");const raw=atob(clean);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function palmCanonical(obj:Record<string,unknown>){return Object.keys(obj).filter(k=>k!=="sign"&&obj[k]!==undefined&&obj[k]!==null&&String(obj[k])!=="").sort().map(k=>`${k}=${String(obj[k])}`).join("&");}
async function verifyPalm(payload:Record<string,unknown>){const pem=Deno.env.get("PALMPAY_PLATFORM_PUBLIC_KEY")||"";if(!pem||!payload.sign)return false;const key=await crypto.subtle.importKey("spki",pemBytes(pem),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-1"},false,["verify"]);const digest=CryptoJS.MD5(palmCanonical(payload)).toString().toUpperCase();let sig:Uint8Array;try{sig=Uint8Array.from(atob(decodeURIComponent(String(payload.sign))),c=>c.charCodeAt(0));}catch{return false;}return await crypto.subtle.verify("RSASSA-PKCS1-v1_5",key,sig,new TextEncoder().encode(digest));}
function baseUrl(name:string,fallback:string){return (Deno.env.get(name)||fallback).replace(/\/$/,"");}
Deno.serve(async(req)=>{
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  try{
    const provider=(new URL(req.url).searchParams.get("provider")||"").toLowerCase();if(!["paystack","flutterwave","monnify","opay","palmpay"].includes(provider))return json({error:"Unknown payment provider."},400);
    const raw=await req.text();if(raw.length>1024*1024)return json({error:"Payload too large."},413);
    let event:any={};try{event=JSON.parse(raw);}catch{return json({error:"Invalid webhook payload."},400);}
    const url=Deno.env.get("SUPABASE_URL")||"",secret=serviceKey();if(!url||!secret)return json({error:"Payment service not configured."},500);
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    let merchantRef="",providerEvent="",verified:any={ok:false};
    if(provider==="paystack"){
      const signature=req.headers.get("x-paystack-signature")||req.headers.get("paystack-signature")||"";const key=Deno.env.get("PAYSTACK_SECRET_KEY")||"";
      if(!key||!signature||!equal((await hmacHex(key,raw)).toLowerCase(),signature.toLowerCase()))return json({error:"Invalid Paystack signature."},401);
      merchantRef=String(event?.data?.reference||"");providerEvent=String(event?.id||`${event?.event||"event"}:${merchantRef}`);
      const eventName=String(event?.event||"");
      // Paystack exposes one webhook URL per account. Route creator transfer
      // settlement events here as well as advertiser collection events.
      if(["transfer.success","transfer.failed","transfer.reversed"].includes(eventName)){
        if(!merchantRef)return json({error:"Missing transfer reference."},400);
        const payoutResult=await admin.rpc("frnxup_monetization_record_transfer_event",{
          p_reference:merchantRef,p_event:eventName,
          p_transfer_code:event?.data?.transfer_code?String(event.data.transfer_code):null,
          p_note:String(event?.data?.reason||event?.data?.message||eventName).slice(0,1800)
        });
        if(payoutResult.error)throw payoutResult.error;
        return json({received:true,...(payoutResult.data||{})});
      }
      if(eventName!=="charge.success"||!merchantRef)return json({received:true,ignored:true});
      const v=await api(`https://api.paystack.co/transaction/verify/${encodeURIComponent(merchantRef)}`,{headers:{Authorization:`Bearer ${key}`} });const d=v?.data||{};
      verified={ok:d.status==="success",amount:Number(d.amount),currency:String(d.currency||""),providerReference:String(d.id||""),providerStatus:String(d.status||"")};
    }else if(provider==="flutterwave"){
      const signature=req.headers.get("verif-hash")||"",expected=Deno.env.get("FLW_WEBHOOK_HASH")||"";if(!expected||!signature||!equal(signature,expected))return json({error:"Invalid Flutterwave signature."},401);
      const d=event?.data||{};merchantRef=String(d.tx_ref||"");providerEvent=String(d.id||`${merchantRef}:${event?.event||"event"}`);
      if(!d.id||!merchantRef)return json({received:true,ignored:true});
      const v=await api(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(String(d.id))}/verify`,{headers:{Authorization:`Bearer ${Deno.env.get("FLW_SECRET_KEY")}`} });const tx=v?.data||{};
      verified={ok:tx.status==="successful"&&tx.tx_ref===merchantRef,amount:Number(tx.amount),amountIsMajor:true,currency:String(tx.currency||""),providerReference:String(tx.id||""),providerStatus:String(tx.status||"")};
    }else if(provider==="monnify"){
      const signature=req.headers.get("monnify-signature")||"",key=Deno.env.get("MONNIFY_SECRET_KEY")||"";
      if(Deno.env.get("MONNIFY_ENV")==="live"&&(!signature||!key||!equal((await hmacHex(key,raw)).toLowerCase(),signature.toLowerCase())))return json({error:"Invalid Monnify signature."},401);
      const d=event?.eventData||event?.data||event;merchantRef=String(d.paymentReference||event?.paymentReference||"");providerEvent=String(d.transactionReference||d.paymentReference||merchantRef);
      if(!merchantRef)return json({received:true,ignored:true});
      const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");const basic=btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${key}`);
      const tokenData=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${basic}`,"Content-Type":"application/json"},body:"{}"});const token=tokenData?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication failed during payment verification.");
      const v=await api(`${base}/api/v2/merchant/transactions/query?paymentReference=${encodeURIComponent(merchantRef)}`,{headers:{Authorization:`Bearer ${token}`} });const tx=v?.responseBody||{};
      verified={ok:String(tx.paymentStatus||tx.status||"").toUpperCase()==="PAID",amount:Number(tx.amountPaid??tx.amount),amountIsMajor:true,currency:String(tx.currencyCode||""),providerReference:String(tx.transactionReference||""),providerStatus:String(tx.paymentStatus||tx.status||"")};
    }else if(provider==="opay"){
      merchantRef=String(event?.reference||event?.data?.reference||"");providerEvent=String(event?.orderNo||event?.reference||merchantRef);if(!merchantRef)return json({received:true,ignored:true});
      const body={reference:merchantRef,country:"NG"},bodyText=JSON.stringify(body),signature=await hmacHex(Deno.env.get("OPAY_PRIVATE_KEY")||"",bodyText);
      const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");
      const v=await api(`${base}/api/v1/international/cashier/status`,{method:"POST",headers:{Authorization:`Bearer ${signature}`,MerchantId:Deno.env.get("OPAY_MERCHANT_ID")||"","Content-Type":"application/json"},body:bodyText});const tx=v?.data||{};
      verified={ok:String(tx.status||tx.tradeStatus||"").toUpperCase()==="SUCCESS",amount:Number(tx.amount?.total??tx.amount??0),currency:String(tx.amount?.currency||tx.currency||""),providerReference:String(tx.orderNo||""),providerStatus:String(tx.status||tx.tradeStatus||"")};
    }else if(provider==="palmpay"){
      const callback=event?.data&&typeof event.data==="object"?event.data:event;merchantRef=String(callback?.orderId||callback?.outOrderNo||"");providerEvent=String(callback?.orderNo||merchantRef);if(!merchantRef)return json({received:true,ignored:true});
      if(!(await verifyPalm(callback)))return json({error:"Invalid PalmPay signature."},401);
      const body:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),orderId:merchantRef};
      const sign=await (async()=>{const key=await crypto.subtle.importKey("pkcs8",pemBytes(Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY")||""),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-1"},false,["sign"]);const digest=CryptoJS.MD5(palmCanonical(body)).toString().toUpperCase();const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,new TextEncoder().encode(digest));return btoa(String.fromCharCode(...new Uint8Array(sig)));})();
      const v=await api(`${baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com")}/api/v2/payment/merchant/order/queryStatus`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`,CountryCode:"NG",Signature:sign,"Content-Type":"application/json"},body:JSON.stringify(body)});const tx=v?.data||v?.response||{};
      verified={ok:Number(tx.orderStatus)===2,amount:Number(tx.amount),currency:String(tx.currency||""),providerReference:String(tx.orderNo||""),providerStatus:String(tx.orderStatus||"")};
    }
    if(!merchantRef)return ack(provider,{received:true,ignored:true});
    const {data:txn,error:lookupError}=await admin.from("frnxup_payment_transactions").select("id,user_id,product_type,campaign_id,campaign_payment_id,membership_subscription_id,digital_product_id,wallet_topup_order_id,partnership_deal_id,amount_minor,currency_code,status,provider,merchant_reference").eq("provider",provider).eq("merchant_reference",merchantRef).maybeSingle();
    if(lookupError)throw lookupError;if(!txn)return ack(provider,{received:true,ignored:true});
    const {error:eventError}=await admin.from("frnxup_payment_webhook_events").insert({provider,event_key:providerEvent||merchantRef,merchant_reference:merchantRef,processing_status:"received",safe_payload:{provider_status:verified.providerStatus||"unknown"}});
    if(eventError&&(eventError as any).code==="23505"){const {data:prior}=await admin.from("frnxup_payment_webhook_events").select("processing_status").eq("provider",provider).eq("event_key",providerEvent||merchantRef).maybeSingle();if(prior?.processing_status==="processed"||prior?.processing_status==="ignored")return ack(provider,{received:true,duplicate:true});await admin.from("frnxup_payment_webhook_events").update({processing_status:"received",safe_payload:{provider_status:verified.providerStatus||"unknown"}}).eq("provider",provider).eq("event_key",providerEvent||merchantRef);}else if(eventError)throw eventError;
    if(txn.status==="successful")return ack(provider,{received:true,already_processed:true});
    let verifiedMinor=Number(verified.amount);
    if(verified.amountIsMajor){
      const {data:currencySpec,error:currencyError}=await admin.from("frnxup_monetization_currency_catalog").select("minor_unit_digits").eq("currency_code",txn.currency_code).maybeSingle();
      if(currencyError)throw currencyError;
      const digits=Number(currencySpec?.minor_unit_digits??2);
      verifiedMinor=Math.round(verifiedMinor*Math.pow(10,digits));
    }
    const exact=verified.ok&&Number.isSafeInteger(verifiedMinor)&&verifiedMinor===Number(txn.amount_minor)&&String(verified.currency).toUpperCase()===txn.currency_code;
    if(!exact){
      await admin.from("frnxup_payment_transactions").update({status:verified.ok?"under_review":txn.status,provider_status:verified.providerStatus||"verification_mismatch",failure_reason:verified.ok?"Provider amount or currency did not match the stored order.":null,updated_at:new Date().toISOString()}).eq("id",txn.id);
      await admin.from("frnxup_payment_webhook_events").update({processing_status:"received",processed_at:null}).eq("provider",provider).eq("event_key",providerEvent||merchantRef);
      return ack(provider,{received:true,verified:false});
    }
    let settlement:any;
    if(txn.product_type==="creator_membership"){
      const {data,error}=await admin.rpc("frnxup_payment_confirm_membership",{
        p_transaction_id:txn.id,
        p_provider_reference:verified.providerReference||merchantRef,
        p_provider_status:verified.providerStatus||"success"
      });
      if(error)throw error;settlement=data;
    }else if(txn.product_type==="ads_campaign"){
      const {data,error}=await admin.rpc("frnxup_payment_confirm_campaign",{
        p_transaction_id:txn.id,
        p_provider_reference:verified.providerReference||merchantRef,
        p_provider_status:verified.providerStatus||"success"
      });
      if(error)throw error;settlement=data;
    }else if(txn.product_type==="digital_product"){
      const {data,error}=await admin.rpc("frnxup_payment_confirm_digital_product",{
        p_transaction_id:txn.id,
        p_provider_reference:verified.providerReference||merchantRef,
        p_provider_status:verified.providerStatus||"success"
      });
      if(error)throw error;settlement=data;
    }else if(txn.product_type==="wallet_topup"){
      const {data,error}=await admin.rpc("frnxup_wallet_confirm_topup",{
        p_transaction_id:txn.id,
        p_provider_reference:verified.providerReference||merchantRef,
        p_provider_status:verified.providerStatus||"success"
      });
      if(error)throw error;settlement=data;
    }else if(txn.product_type==="creator_partnership"){
      const {data,error}=await admin.rpc("frnxup_payment_confirm_partnership",{
        p_transaction_id:txn.id,
        p_provider_reference:verified.providerReference||merchantRef,
        p_provider_status:verified.providerStatus||"success"
      });
      if(error)throw error;settlement=data;
    }else{
      throw new Error("Unsupported payment product in the verified transaction.");
    }
    if(!settlement?.ok)throw new Error("The verified payment could not be settled into the Frnxup financial ledger.");
    const now=new Date().toISOString();
    await admin.from("frnxup_payment_webhook_events").update({processing_status:"processed",processed_at:now}).eq("provider",provider).eq("event_key",providerEvent||merchantRef);
    return ack(provider,{received:true,verified:true});
  }catch(e){return json({error:e instanceof Error?e.message:"Webhook processing failed."},500);}
});
