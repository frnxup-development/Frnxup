import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import CryptoJS from "npm:crypto-js@4.2.0";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const text=(value:unknown)=>String(value??"").trim();
function serviceKey():string{
  const raw=Deno.env.get("SUPABASE_SECRET_KEYS");
  if(raw){try{const parsed=JSON.parse(raw);if(typeof parsed?.default==="string"&&parsed.default.trim())return parsed.default.trim();}catch{}}
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";
}
async function api(url:string,init:RequestInit){
  const response=await fetch(url,{...init,signal:AbortSignal.timeout(25000)});
  const raw=await response.text();let data:any={};
  try{data=raw?JSON.parse(raw):{};}catch{data={message:raw.slice(0,300)};}
  if(!response.ok)throw new Error(data?.message||data?.responseMessage||data?.status?.message||`Payment provider rejected the request (${response.status}).`);
  return data;
}
function baseUrl(envName:string,fallback:string){return (Deno.env.get(envName)||fallback).replace(/\/$/,"");}
function pemBytes(value:string){
  const clean=value.replace(/\\n/g,"\n").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g,"").replace(/\s/g,"");
  const raw=atob(clean);return Uint8Array.from(raw,c=>c.charCodeAt(0));
}
function palmCanonical(obj:Record<string,unknown>){
  return Object.keys(obj).filter(k=>k!=="sign"&&obj[k]!==undefined&&obj[k]!==null&&String(obj[k])!=="").sort().map(k=>`${k}=${String(obj[k])}`).join("&");
}
async function palmSign(payload:Record<string,unknown>){
  const pem=Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY")||"";
  if(!pem)throw new Error("PalmPay merchant signing key is not configured.");
  const key=await crypto.subtle.importKey("pkcs8",pemBytes(pem),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-1"},false,["sign"]);
  const digest=CryptoJS.MD5(palmCanonical(payload)).toString().toUpperCase();
  const signature=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,new TextEncoder().encode(digest));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

const allowed:Record<string,Record<string,string[]>>={
  paystack:{card:["NGN","USD"],bank_transfer:["NGN"]},
  flutterwave:{card:["NGN","USD"],bank_transfer:["NGN"],opay:["NGN"],ussd:["NGN"]},
  monnify:{card:["NGN"],bank_transfer:["NGN"],moniepoint:["NGN"]},
  opay:{opay_wallet:["NGN"],opay_bank_transfer:["NGN"],opay_bank_account:["NGN"],opay_ussd:["NGN"],opay_checkout:["NGN"]},
  palmpay:{palmpay_checkout:["NGN"]}
};
const required:Record<string,string[]>={
  paystack:["PAYSTACK_SECRET_KEY"],
  flutterwave:["FLW_SECRET_KEY","FLW_WEBHOOK_HASH"],
  monnify:["MONNIFY_API_KEY","MONNIFY_SECRET_KEY","MONNIFY_CONTRACT_CODE"],
  opay:["OPAY_PUBLIC_KEY","OPAY_PRIVATE_KEY","OPAY_MERCHANT_ID"],
  palmpay:["PALMPAY_AUTH_TOKEN","PALMPAY_APP_ID","PALMPAY_MERCHANT_PRIVATE_KEY","PALMPAY_PLATFORM_PUBLIC_KEY"]
};

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed."},405);
  let transactionId:string|undefined,paymentId:string|undefined;
  const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",secret=serviceKey();
  try{
    if(!url||!anon||!secret)return json({error:"Advertising payment service is not configured."},500);
    const auth=req.headers.get("Authorization")||"";
    if(!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const body=await req.json();
    const campaignId=text(body?.campaign_id),provider=text(body?.provider).toLowerCase(),method=text(body?.method).toLowerCase();
    if(!campaignId||!provider||!method)return json({error:"Choose a campaign, payment provider and method."},400);
    if(!(allowed[provider]?.[method]||[]).length)return json({error:"This provider payment method is not supported for advertising."},400);

    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:authData,error:authError}=await userClient.auth.getUser();
    if(authError||!authData?.user)return json({error:"Your Frnxup session could not be verified."},401);
    const user=authData.user;
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});

    const {data:campaign,error:campaignError}=await admin.from("ad_campaigns")
      .select("id,business_id,owner_user_id,campaign_name,total_budget_kobo,currency_code,status")
      .eq("id",campaignId).maybeSingle();
    if(campaignError)throw campaignError;
    if(!campaign||campaign.owner_user_id!==user.id)return json({error:"This campaign does not belong to your signed-in account."},404);
    if(campaign.status!=="pending_payment")return json({error:"Only campaigns awaiting payment can start checkout. Refresh your campaign status."},409);

    const {data:business,error:businessError}=await admin.from("ad_business_accounts")
      .select("id,owner_user_id,verification_status,closed_at,business_name")
      .eq("id",campaign.business_id).maybeSingle();
    if(businessError)throw businessError;
    if(!business||business.owner_user_id!==user.id||business.verification_status!=="verified"||business.closed_at)
      return json({error:"Your advertiser business must be verified and open before payment."},403);

    const {data:platform,error:platformError}=await admin.from("ad_platform_settings")
      .select("ads_enabled").eq("id",true).maybeSingle();
    if(platformError)throw platformError;
    if(platform?.ads_enabled===false)return json({error:"Frnxup advertising is temporarily paused."},403);

    const currency=String(campaign.currency_code||"NGN").toUpperCase();
    if(!["NGN","USD"].includes(currency))return json({error:"This campaign uses an unsupported currency."},400);
    if(!(allowed[provider]?.[method]||[]).includes(currency))
      return json({error:`${provider} ${method.replaceAll("_"," ")} is not enabled for ${currency}. Choose a payment method shown for this currency.`},400);
    if(currency==="USD"&&((provider==="paystack"&&Deno.env.get("PAYSTACK_USD_ENABLED")!=="true")||(provider==="flutterwave"&&Deno.env.get("FLW_USD_ENABLED")!=="true")))
      return json({error:"USD advertising checkout is not enabled for this payment provider."},400);
    if((required[provider]||[]).some(key=>!Deno.env.get(key)))return json({error:"This provider is awaiting secure merchant configuration in Supabase Edge Function Secrets."},503);

    const {data:providerRow,error:providerError}=await admin.from("frnxup_payment_provider_settings")
      .select("enabled").eq("provider",provider).maybeSingle();
    if(providerError)throw providerError;
    if(!providerRow?.enabled)return json({error:"This payment provider is not enabled by Frnxup."},403);

    const {data:fundingRows,error:fundingError}=await admin.from("ad_budget_ledger")
      .select("amount_kobo").eq("campaign_id",campaignId).eq("entry_type","funding").eq("currency_code",currency);
    if(fundingError)throw fundingError;
    const funded=(fundingRows||[]).reduce((sum:any,row:any)=>sum+Number(row.amount_kobo||0),0);
    const amount=Number(campaign.total_budget_kobo)-funded;
    if(!Number.isSafeInteger(amount)||amount<=0)return json({error:"This campaign is already fully funded. Refresh your campaign status."},409);

    const {data:openPayment,error:openPaymentError}=await admin.from("ad_campaign_payments")
      .select("id,status,gateway_reference")
      .eq("campaign_id",campaignId).in("status",["submitted","under_review"]).maybeSingle();
    if(openPaymentError)throw openPaymentError;

    if(openPayment){
      const {data:existing,error:existingError}=await admin.from("frnxup_payment_transactions")
        .select("id,provider,payment_method,amount_minor,currency_code,status,checkout_url,merchant_reference")
        .eq("campaign_payment_id",openPayment.id).maybeSingle();
      if(existingError)throw existingError;
      if(existing?.status==="pending"&&existing.provider===provider&&existing.payment_method===method&&
         Number(existing.amount_minor)===amount&&existing.currency_code===currency&&
         typeof existing.checkout_url==="string"&&existing.checkout_url.startsWith("https://")){
        return json({ok:true,reused:true,checkout_url:existing.checkout_url,reference:existing.merchant_reference,currency_code:currency,amount_minor:amount,product_type:"ads_campaign"});
      }
      if(existing?.status==="pending"){
        await admin.from("frnxup_payment_transactions").update({status:"expired",failure_reason:"A new advertiser checkout was requested.",updated_at:new Date().toISOString()}).eq("id",existing.id);
        await admin.from("ad_campaign_payments").update({status:"expired",admin_note:"Superseded by a new secure checkout attempt."}).eq("id",openPayment.id);
      }else{
        return json({error:"This campaign already has a payment awaiting Frnxup review. Contact support before creating another payment."},409);
      }
    }

    const email=text(user.email);
    if(!email)return json({error:"A verified email address is required for payment checkout."},400);
    const merchantRef=`FA${crypto.randomUUID().replaceAll("-","").toUpperCase().slice(0,30)}`;
    const now=new Date().toISOString();
    const {data:payment,error:paymentError}=await admin.from("ad_campaign_payments").insert({
      campaign_id:campaignId,business_id:campaign.business_id,payer_user_id:user.id,
      amount_kobo:amount,currency_code:currency,payment_method:provider,
      payment_reference:merchantRef,gateway_reference:merchantRef,status:"submitted"
    }).select("id").single();
    if(paymentError)throw paymentError;
    paymentId=payment.id;

    const {data:transaction,error:transactionError}=await admin.from("frnxup_payment_transactions").insert({
      user_id:user.id,product_type:"ads_campaign",campaign_id:campaignId,campaign_payment_id:payment.id,
      provider,payment_method:method,amount_minor:amount,currency_code:currency,
      merchant_reference:merchantRef,status:"pending",
      metadata:{campaign_id:campaignId,campaign_payment_id:payment.id,campaign_name:text(campaign.campaign_name),business_name:text(business.business_name)}
    }).select("id").single();
    if(transactionError)throw transactionError;
    transactionId=transaction.id;

    const site=(Deno.env.get("FRNXUP_SITE_URL")||req.headers.get("origin")||"").replace(/\/$/,"");
    if(!site||!site.startsWith("https://"))throw new Error("Set FRNXUP_SITE_URL to the secure Frnxup website URL before enabling advertising checkout.");
    const callback=`${site}/Ads/index.html?payment=return&ref=${encodeURIComponent(merchantRef)}`;
    const webhook=`${url}/functions/v1/frnxup-payment-webhook?provider=${encodeURIComponent(provider)}`;
    const displayName=text(user.user_metadata?.full_name||user.email||"Frnxup advertiser");
    let checkoutUrl="",providerReference:string|null=null,providerMeta:any={};

    if(provider==="paystack"){
      const channels=method==="card"?["card"]:["bank_transfer"];
      const d=await api("https://api.paystack.co/transaction/initialize",{
        method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,"Content-Type":"application/json"},
        body:JSON.stringify({email,amount:String(amount),currency,reference:merchantRef,channels,callback_url:callback,
          metadata:{frnxup_product:"ads_campaign",campaign_id:campaignId,campaign_payment_id:payment.id,transaction_id:transaction.id}})
      });
      if(!d.status||!d.data?.authorization_url)throw new Error(d.message||"Paystack did not return a checkout URL.");
      checkoutUrl=d.data.authorization_url;providerReference=text(d.data.reference)||merchantRef;providerMeta={access_code:d.data.access_code};
    }else if(provider==="flutterwave"){
      const options:Record<string,string>={card:"card",bank_transfer:"banktransfer",opay:"opay",ussd:"ussd"};
      const d=await api("https://api.flutterwave.com/v3/payments",{
        method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("FLW_SECRET_KEY")}`,"Content-Type":"application/json"},
        body:JSON.stringify({tx_ref:merchantRef,amount:(amount/100).toFixed(2),currency,redirect_url:callback,
          customer:{email,name:displayName},payment_options:options[method],
          meta:{frnxup_product:"ads_campaign",campaign_id:campaignId,campaign_payment_id:payment.id,transaction_id:transaction.id},
          customizations:{title:"Frnxup Advertising",description:text(campaign.campaign_name)}})
      });
      if(d.status!=="success"||!d.data?.link)throw new Error(d.message||"Flutterwave did not return a checkout URL.");
      checkoutUrl=d.data.link;providerReference=merchantRef;
    }else if(provider==="monnify"){
      const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");
      const basic=btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${Deno.env.get("MONNIFY_SECRET_KEY")}`);
      const authData=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${basic}`,"Content-Type":"application/json"},body:"{}"});
      const token=authData?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication did not return an access token.");
      const paymentMethods=method==="card"?["CARD"]:method==="moniepoint"?["PAY_WITH_BANK"]:["ACCOUNT_TRANSFER"];
      const d=await api(`${base}/api/v1/merchant/transactions/init-transaction`,{
        method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
        body:JSON.stringify({amount:amount/100,currencyCode:currency,contractCode:Deno.env.get("MONNIFY_CONTRACT_CODE"),
          paymentReference:merchantRef,customerName:displayName,customerEmail:email,
          paymentDescription:`Frnxup advertising: ${text(campaign.campaign_name)}`,redirectUrl:callback,paymentMethods,
          metaData:{frnxupProduct:"ads_campaign",campaignId,campaignPaymentId:payment.id}})
      });
      const b=d?.responseBody;if(!b?.checkoutUrl)throw new Error(d?.responseMessage||"Monnify did not return a checkout URL.");
      checkoutUrl=b.checkoutUrl;providerReference=b.transactionReference||merchantRef;providerMeta={transaction_reference:b.transactionReference};
    }else if(provider==="opay"){
      const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");
      const opayMethods:Record<string,string>={opay_wallet:"OpayWalletNg",opay_bank_transfer:"BankTransfer",opay_bank_account:"BankAccount",opay_ussd:"BankUssd"};
      const opayBody:any={country:"NG",reference:merchantRef,amount:{currency,total:amount},returnUrl:callback,callbackUrl:webhook,cancelUrl:callback,
        userInfo:{userEmail:email,userId:user.id,userName:displayName},product:{name:"Frnxup Advertising",description:text(campaign.campaign_name)}};
      if(opayMethods[method])opayBody.payMethod=opayMethods[method];
      const d=await api(`${base}/api/v1/international/cashier/create`,{
        method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("OPAY_PUBLIC_KEY")}`,MerchantId:Deno.env.get("OPAY_MERCHANT_ID")||"","Content-Type":"application/json","Accept":"application/json"},
        body:JSON.stringify(opayBody)
      });
      const b=d?.data||{};if((d?.code&&d.code!=="00000")||!b.cashierUrl)throw new Error(d?.message||"OPay did not return a cashier URL.");
      checkoutUrl=b.cashierUrl;providerReference=b.reference||merchantRef;providerMeta={order_no:b.orderNo||null};
    }else if(provider==="palmpay"){
      const base=baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com");
      const palmBody:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),amount,currency,notifyUrl:webhook,
        orderId:merchantRef,title:"Frnxup Advertising",description:text(campaign.campaign_name),callBackUrl:callback,orderExpireTime:1800,
        goodsDetails:JSON.stringify([{goodsId:campaignId,goodsName:text(campaign.campaign_name),quantity:1,price:String(amount)}]),
        customerInfo:JSON.stringify({userId:user.id,email})};
      const signature=await palmSign(palmBody);
      const d=await api(`${base}/api/v2/payment/merchant/createorder`,{
        method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`,CountryCode:"NG",Signature:signature,"Content-Type":"application/json"},
        body:JSON.stringify(palmBody)
      });
      const b=d?.data||d?.response||{};if(d?.respCode!=="00000000"||!b.checkoutUrl)throw new Error(d?.respMsg||"PalmPay did not return a checkout URL.");
      checkoutUrl=b.checkoutUrl;providerReference=b.orderId||merchantRef;
    }

    if(!checkoutUrl.startsWith("https://"))throw new Error("The payment provider returned an invalid checkout URL.");
    const {error:updateError}=await admin.from("frnxup_payment_transactions").update({
      checkout_url:checkoutUrl,provider_reference:providerReference,
      metadata:{campaign_id:campaignId,campaign_payment_id:payment.id,campaign_name:text(campaign.campaign_name),business_name:text(business.business_name),...providerMeta},
      updated_at:now
    }).eq("id",transactionId);
    if(updateError)throw updateError;
    return json({ok:true,checkout_url:checkoutUrl,reference:merchantRef,currency_code:currency,amount_minor:amount,provider,method,product_type:"ads_campaign"});
  }catch(error){
    const message=error instanceof Error?error.message:"Advertising checkout could not be initialized.";
    if(transactionId){try{const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});await admin.from("frnxup_payment_transactions").update({status:"failed",failure_reason:message.slice(0,500),updated_at:new Date().toISOString()}).eq("id",transactionId);}catch{}}
    if(paymentId){try{const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});await admin.from("ad_campaign_payments").update({status:"failed",admin_note:message.slice(0,500)}).eq("id",paymentId);}catch{}}
    return json({error:message},500);
  }
});
