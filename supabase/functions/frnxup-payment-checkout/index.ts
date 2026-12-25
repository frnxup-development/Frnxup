import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import CryptoJS from "npm:crypto-js@4.2.0";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function serviceKey():string{const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const p=JSON.parse(raw);if(typeof p?.default==="string"&&p.default.trim())return p.default.trim();}catch{}}return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";}
const text=(v:unknown)=>String(v??"").trim();
async function api(url:string,init:RequestInit){const response=await fetch(url,{...init,signal:AbortSignal.timeout(25000)});const raw=await response.text();let data:any={};try{data=raw?JSON.parse(raw):{};}catch{data={message:raw.slice(0,300)};}if(!response.ok)throw new Error(data?.message||data?.responseMessage||data?.status?.message||`Payment provider rejected the request (${response.status}).`);return data;}
function pemBytes(value:string){const clean=value.replace(/\\n/g,"\n").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g,"").replace(/\s/g,"");const raw=atob(clean);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function palmCanonical(obj:Record<string,unknown>){return Object.keys(obj).filter(k=>k!=="sign"&&obj[k]!==undefined&&obj[k]!==null&&String(obj[k])!=="").sort().map(k=>`${k}=${String(obj[k])}`).join("&");}
async function palmSign(payload:Record<string,unknown>){const pem=Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY")||"";if(!pem)throw new Error("PalmPay merchant signing key is not configured.");const key=await crypto.subtle.importKey("pkcs8",pemBytes(pem),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-1"},false,["sign"]);const digest=CryptoJS.MD5(palmCanonical(payload)).toString().toUpperCase();const signature=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,new TextEncoder().encode(digest));return btoa(String.fromCharCode(...new Uint8Array(signature)));}
function baseUrl(envName:string,fallback:string){return (Deno.env.get(envName)||fallback).replace(/\/$/,"");}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  let txId:string|undefined,paymentId:string|undefined;
  try{
    const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",secret=serviceKey();
    if(!url||!anon||!secret)return json({error:"Payment service is not configured."},500);
    const auth=req.headers.get("Authorization")||"";if(!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const payload=await req.json();const productType=text(payload?.product_type||"ads_campaign").toLowerCase();
    const campaignId=text(payload?.campaign_id),membershipPlanId=text(payload?.membership_plan_id);
    const provider=text(payload?.provider).toLowerCase(),method=text(payload?.method).toLowerCase();
    if(!provider||!method)return json({error:"Choose a payment provider and method."},400);
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:authData,error:authError}=await userClient.auth.getUser();if(authError||!authData?.user)return json({error:"Your Frnxup session could not be verified."},401);
    const user=authData.user,admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    if(productType==="creator_membership"){
      if(!membershipPlanId)return json({error:"Choose a creator membership tier."},400);
      const {data:prepared,error:prepareError}=await userClient.rpc("frnxup_memberships_prepare_checkout",{p_plan_id:membershipPlanId});
      if(prepareError)throw prepareError;if(!prepared?.ok||!prepared?.subscription_id)return json({error:"The membership order could not be prepared."},409);
      if(prepared.existing_checkout_url){return json({ok:true,checkout_url:prepared.existing_checkout_url,reference:prepared.existing_reference||null,provider:prepared.existing_provider||null,method:prepared.existing_payment_method||null,product_type:"creator_membership",reused:true});}
      const {data:providerRow,error:providerError}=await admin.from("frnxup_payment_provider_settings").select("enabled").eq("provider",provider).maybeSingle();
      if(providerError)throw providerError;if(!providerRow?.enabled)return json({error:"This payment provider is not enabled by Frnxup."},403);
      const currency="NGN",amount=Number(prepared.amount_minor);
      const allowed:Record<string,Record<string,string[]>>={
        paystack:{card:["NGN"],bank_transfer:["NGN"]},
        flutterwave:{card:["NGN"],bank_transfer:["NGN"],opay:["NGN"],ussd:["NGN"]},
        monnify:{card:["NGN"],bank_transfer:["NGN"],moniepoint:["NGN"]},
        opay:{opay_wallet:["NGN"],opay_bank_transfer:["NGN"],opay_bank_account:["NGN"],opay_ussd:["NGN"],opay_checkout:["NGN"]},
        palmpay:{palmpay_checkout:["NGN"]}
      };
      if(!(allowed[provider]?.[method]||[]).includes(currency))return json({error:"This payment method is not available for creator memberships."},400);
      const required:any={paystack:["PAYSTACK_SECRET_KEY"],flutterwave:["FLW_SECRET_KEY"],monnify:["MONNIFY_API_KEY","MONNIFY_SECRET_KEY","MONNIFY_CONTRACT_CODE"],opay:["OPAY_PUBLIC_KEY","OPAY_PRIVATE_KEY","OPAY_MERCHANT_ID"],palmpay:["PALMPAY_AUTH_TOKEN","PALMPAY_APP_ID","PALMPAY_MERCHANT_PRIVATE_KEY","PALMPAY_PLATFORM_PUBLIC_KEY"]};
      if((required[provider]||[]).some((k:string)=>!Deno.env.get(k)))return json({error:"This payment provider is awaiting secure merchant configuration."},503);
      if(!Number.isSafeInteger(amount)||amount<=0)return json({error:"The membership price is invalid."},400);
      const merchantRef=`FM${crypto.randomUUID().replaceAll("-","").toUpperCase().slice(0,30)}`;
      const {data:txn,error:txnError}=await admin.from("frnxup_payment_transactions").insert({
        user_id:user.id,product_type:"creator_membership",campaign_id:null,membership_plan_id:membershipPlanId,
        membership_subscription_id:prepared.subscription_id,membership_period_months:Number(prepared.period_months),
        membership_fx_units_per_usd:Number(prepared.fx_units_per_usd),membership_platform_fee_bps:Number(prepared.platform_fee_bps||0),
        provider,payment_method:method,amount_minor:amount,currency_code:currency,merchant_reference:merchantRef,status:"pending",
        metadata:{plan_title:text(prepared.plan_title),page_id:text(prepared.page_id),billing_interval:text(prepared.billing_interval)}
      }).select("id").single();
      if(txnError){
        if((txnError as any).code==="23505"){
          const {data:existing,error:existingError}=await admin.from("frnxup_payment_transactions").select("checkout_url,merchant_reference,provider,payment_method,status").eq("membership_subscription_id",prepared.subscription_id).in("status",["pending","under_review"]).maybeSingle();
          if(existingError)throw existingError;
          if(existing?.status==="pending"&&existing.checkout_url)return json({ok:true,checkout_url:existing.checkout_url,reference:existing.merchant_reference,provider:existing.provider,method:existing.payment_method,product_type:"creator_membership",reused:true});
          return json({error:"A membership checkout is already being prepared or reviewed. Please retry shortly."},409);
        }
        throw txnError;
      }
      txId=txn.id;
      const {error:subError}=await admin.from("frnxup_creator_membership_subscriptions").update({latest_transaction_id:txn.id,updated_at:new Date().toISOString()}).eq("id",prepared.subscription_id).eq("member_user_id",user.id);
      if(subError)throw subError;
      const site=(Deno.env.get("FRNXUP_SITE_URL")||req.headers.get("origin")||"").replace(/\/$/,"");
      if(!site||!site.startsWith("https://"))throw new Error("Set FRNXUP_SITE_URL to the secure Frnxup website URL before enabling checkout.");
      const callback=`${site}/Pages/membership.html?page_id=${encodeURIComponent(text(prepared.page_id))}&payment=return&ref=${encodeURIComponent(merchantRef)}`;
      const webhook=`${url}/functions/v1/frnxup-payment-webhook?provider=${encodeURIComponent(provider)}`;
      const email=text(user.email);if(!email)throw new Error("A verified email address is required for membership checkout.");
      const productName="Frnxup Creator Membership",description=`${text(prepared.plan_title)} · ${text(prepared.billing_interval)} membership for ${text(prepared.page_name)}`;
      let checkoutUrl="",providerReference:string|null=null,providerMeta:any={};
      if(provider==="paystack"){
        const d=await api("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({email,amount:String(amount),currency,reference:merchantRef,channels:[method==="card"?"card":"bank_transfer"],callback_url:callback,metadata:{frnxup_product:"creator_membership",membership_plan_id:membershipPlanId,subscription_id:prepared.subscription_id}})});
        if(!d.status||!d.data?.authorization_url)throw new Error(d.message||"Paystack did not return a checkout URL.");checkoutUrl=d.data.authorization_url;providerReference=text(d.data.reference)||merchantRef;providerMeta={access_code:d.data.access_code};
      }else if(provider==="flutterwave"){
        const options:any={card:"card",bank_transfer:"banktransfer",opay:"opay",ussd:"ussd"};
        const d=await api("https://api.flutterwave.com/v3/payments",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("FLW_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({tx_ref:merchantRef,amount:(amount/100).toFixed(2),currency,redirect_url:callback,customer:{email,name:text(user.user_metadata?.full_name||user.email)},payment_options:options[method],meta:{frnxup_product:"creator_membership",membership_plan_id:membershipPlanId,subscription_id:prepared.subscription_id},customizations:{title:productName,description}})});
        if(d.status!=="success"||!d.data?.link)throw new Error(d.message||"Flutterwave did not return a checkout URL.");checkoutUrl=d.data.link;providerReference=merchantRef;
      }else if(provider==="monnify"){
        const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");
        const basic=btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${Deno.env.get("MONNIFY_SECRET_KEY")}`);
        const authData=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${basic}`,"Content-Type":"application/json"},body:"{}"});
        const token=authData?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication did not return an access token.");
        const paymentMethods=method==="card"?["CARD"]:method==="moniepoint"?["PAY_WITH_BANK"]:["ACCOUNT_TRANSFER"];
        const d=await api(`${base}/api/v1/merchant/transactions/init-transaction`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({amount:amount/100,currencyCode:currency,contractCode:Deno.env.get("MONNIFY_CONTRACT_CODE"),paymentReference:merchantRef,customerName:text(user.user_metadata?.full_name||"Frnxup member"),customerEmail:email,paymentDescription:description,redirectUrl:callback,paymentMethods,metaData:{frnxupProduct:"creator_membership",membershipPlanId:membershipPlanId,subscriptionId:prepared.subscription_id}})});
        const b=d?.responseBody;if(!b?.checkoutUrl)throw new Error(d?.responseMessage||"Monnify did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.transactionReference||merchantRef;providerMeta={transaction_reference:b.transactionReference};
      }else if(provider==="opay"){
        const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");
        const opayMethods:Record<string,string>={opay_wallet:"OpayWalletNg",opay_bank_transfer:"BankTransfer",opay_bank_account:"BankAccount",opay_ussd:"BankUssd"};
        const opayBody:any={country:"NG",reference:merchantRef,amount:{currency,total:amount},returnUrl:callback,callbackUrl:webhook,cancelUrl:callback,userInfo:{userEmail:email,userId:user.id,userName:text(user.user_metadata?.full_name||"Frnxup member")},product:{name:productName,description}};
        if(opayMethods[method])opayBody.payMethod=opayMethods[method];if(method==="opay_wallet")opayBody.evokeOpay=true;
        const d=await api(`${base}/api/v1/international/cashier/create`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("OPAY_PUBLIC_KEY")}`,MerchantId:Deno.env.get("OPAY_MERCHANT_ID")||"","Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(opayBody)});
        const b=d?.data||{};if((d?.code&&d.code!=="00000")||!b.cashierUrl)throw new Error(d?.message||"OPay did not return a cashier URL.");checkoutUrl=b.cashierUrl;providerReference=b.reference||merchantRef;providerMeta={order_no:b.orderNo||null};
      }else if(provider==="palmpay"){
        const base=baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com");
        const body:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),amount:amount,currency:"NGN",notifyUrl:webhook,orderId:merchantRef,title:productName,description,callBackUrl:callback,orderExpireTime:1800,goodsDetails:JSON.stringify([{goodsId:membershipPlanId,goodsName:text(prepared.plan_title),quantity:1,price:String(amount)}]),customerInfo:JSON.stringify({userId:user.id,email})};
        const signature=await palmSign(body);
        const d=await api(`${base}/api/v2/payment/merchant/createorder`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`,CountryCode:"NG",Signature:signature,"Content-Type":"application/json"},body:JSON.stringify(body)});
        const b=d?.data||d?.response||{};if((d?.respCode!=="00000000")||!b.checkoutUrl)throw new Error(d?.respMsg||"PalmPay did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.orderId||merchantRef;
      }
      if(!checkoutUrl.startsWith("https://"))throw new Error("The payment provider returned an invalid checkout URL.");
      const {error:updateError}=await admin.from("frnxup_payment_transactions").update({checkout_url:checkoutUrl,provider_reference:providerReference,metadata:{plan_title:text(prepared.plan_title),page_id:text(prepared.page_id),billing_interval:text(prepared.billing_interval),provider:providerMeta},updated_at:new Date().toISOString()}).eq("id",txId);
      if(updateError)throw updateError;
      return json({ok:true,checkout_url:checkoutUrl,reference:merchantRef,currency_code:currency,amount_minor:amount,provider,method,product_type:"creator_membership"});
    }
    if(productType!=="ads_campaign")return json({error:"Unsupported payment product."},400);
    if(!campaignId)return json({error:"Campaign is required."},400);
    const {data:campaign,error:campaignError}=await admin.from("ad_campaigns").select("id,business_id,owner_user_id,campaign_name,total_budget_kobo,currency_code,status").eq("id",campaignId).maybeSingle();
    if(campaignError)throw campaignError;if(!campaign||campaign.owner_user_id!==user.id)return json({error:"Campaign not found or access denied."},404);
    if(campaign.status!=="pending_payment")return json({error:"Submit the campaign for payment before checkout."},409);
    const currency=text(campaign.currency_code||"NGN").toUpperCase(),budget=Number(campaign.total_budget_kobo);
    if(!["NGN","USD"].includes(currency)||!Number.isSafeInteger(budget)||budget<=0)return json({error:"Campaign amount or currency is invalid."},400);
    const {data:fundingRows,error:fundingError}=await admin.from("ad_budget_ledger").select("amount_kobo").eq("campaign_id",campaign.id).eq("entry_type","funding").eq("currency_code",currency);
    if(fundingError)throw fundingError;
    const funded=(fundingRows||[]).reduce((sum:any,row:any)=>sum+Number(row.amount_kobo||0),0);
    const amount=budget-funded;
    if(!Number.isSafeInteger(amount)||amount<=0)return json({error:"This campaign has no remaining amount due."},409);
    const {data:business}=await admin.from("ad_business_accounts").select("id,owner_user_id,verification_status,business_name,contact_email").eq("id",campaign.business_id).maybeSingle();
    if(!business||business.owner_user_id!==user.id||business.verification_status!=="verified")return json({error:"A verified advertiser business is required."},403);
    const {data:providerRow,error:providerError}=await admin.from("frnxup_payment_provider_settings").select("enabled").eq("provider",provider).maybeSingle();
    if(providerError)throw providerError;if(!providerRow?.enabled)return json({error:"This payment provider is not enabled by Frnxup."},403);
    const allowed:Record<string,Record<string,string[]>>={
      paystack:{card:["NGN",...(Deno.env.get("PAYSTACK_USD_ENABLED")==="true"?["USD"]:[])],bank_transfer:["NGN"]},
      flutterwave:{card:["NGN",...(Deno.env.get("FLW_USD_ENABLED")==="true"?["USD"]:[])],bank_transfer:["NGN"],opay:["NGN"],ussd:["NGN"]},
      monnify:{card:["NGN"],bank_transfer:["NGN"],moniepoint:["NGN"]},
      opay:{opay_wallet:["NGN"],opay_bank_transfer:["NGN"],opay_bank_account:["NGN"],opay_ussd:["NGN"],opay_checkout:["NGN"]},
      palmpay:{palmpay_checkout:["NGN"]}
    };
    if(!(allowed[provider]?.[method]||[]).includes(currency))return json({error:"This payment method is not available for the selected currency."},400);
    const required:any={paystack:["PAYSTACK_SECRET_KEY"],flutterwave:["FLW_SECRET_KEY"],monnify:["MONNIFY_API_KEY","MONNIFY_SECRET_KEY","MONNIFY_CONTRACT_CODE"],opay:["OPAY_PUBLIC_KEY","OPAY_PRIVATE_KEY","OPAY_MERCHANT_ID"],palmpay:["PALMPAY_AUTH_TOKEN","PALMPAY_APP_ID","PALMPAY_MERCHANT_PRIVATE_KEY","PALMPAY_PLATFORM_PUBLIC_KEY"]};
    if((required[provider]||[]).some((k:string)=>!Deno.env.get(k)))return json({error:"This provider is awaiting secure merchant configuration."},503);
    const merchantRef=`FX${crypto.randomUUID().replaceAll("-","").toUpperCase().slice(0,30)}`;
    const {data:payment,error:payInsertError}=await admin.from("ad_campaign_payments").insert({campaign_id:campaign.id,business_id:business.id,payer_user_id:user.id,amount_kobo:amount,currency_code:currency,payment_method:provider,payment_reference:merchantRef,gateway_reference:merchantRef,status:"submitted",payer_note:`${provider}:${method}`}).select("id").single();
    if(payInsertError){if((payInsertError as any).code==="23505")return json({error:"A payment attempt is already awaiting confirmation for this campaign. Refresh its status before trying again."},409);throw payInsertError;}paymentId=payment.id;
    const {data:txn,error:txnError}=await admin.from("frnxup_payment_transactions").insert({user_id:user.id,product_type:"ads_campaign",campaign_id:campaign.id,campaign_payment_id:payment.id,provider,payment_method:method,amount_minor:amount,currency_code:currency,merchant_reference:merchantRef,status:"pending"}).select("id").single();
    if(txnError)throw txnError;txId=txn.id;
    const site=(Deno.env.get("FRNXUP_SITE_URL")||req.headers.get("origin")||"").replace(/\/$/,"");if(!site||!site.startsWith("https://"))throw new Error("Set FRNXUP_SITE_URL to the secure Frnxup website URL before enabling checkout.");
    const callback=`${site}/Ads/index.html?payment=return&ref=${encodeURIComponent(merchantRef)}`;
    const webhook=`${url}/functions/v1/frnxup-payment-webhook?provider=${encodeURIComponent(provider)}`;
    let checkoutUrl="",providerReference:string|null=null,providerMeta:any={};
    const email=text(user.email||business.contact_email);if(!email)throw new Error("A verified email address is required for payment checkout.");
    if(provider==="paystack"){
      const d=await api("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({email,amount:String(amount),currency,reference:merchantRef,channels:[method==="card"?"card":"bank_transfer"],callback_url:callback,metadata:{frnxup_product:"ads_campaign",campaign_id:campaign.id}})});
      if(!d.status||!d.data?.authorization_url)throw new Error(d.message||"Paystack did not return a checkout URL.");checkoutUrl=d.data.authorization_url;providerReference=text(d.data.reference)||merchantRef;providerMeta={access_code:d.data.access_code};
    }else if(provider==="flutterwave"){
      const options:any={card:"card",bank_transfer:"banktransfer",opay:"opay",ussd:"ussd"};
      const d=await api("https://api.flutterwave.com/v3/payments",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("FLW_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({tx_ref:merchantRef,amount:(amount/100).toFixed(2),currency,redirect_url:callback,customer:{email,name:text(user.user_metadata?.full_name||user.email)},payment_options:options[method],meta:{frnxup_product:"ads_campaign",campaign_id:campaign.id},customizations:{title:"Frnxup Advertisement",description:campaign.campaign_name}})});
      if(d.status!=="success"||!d.data?.link)throw new Error(d.message||"Flutterwave did not return a checkout URL.");checkoutUrl=d.data.link;providerReference=merchantRef;
    }else if(provider==="monnify"){
      const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");
      const basic=btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${Deno.env.get("MONNIFY_SECRET_KEY")}`);
      const authData=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${basic}`,"Content-Type":"application/json"},body:"{}"});
      const token=authData?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication did not return an access token.");
      const paymentMethods=method==="card"?["CARD"]:method==="moniepoint"?["PAY_WITH_BANK"]:["ACCOUNT_TRANSFER"];
      const d=await api(`${base}/api/v1/merchant/transactions/init-transaction`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({amount:amount/100,currencyCode:currency,contractCode:Deno.env.get("MONNIFY_CONTRACT_CODE"),paymentReference:merchantRef,customerName:text(user.user_metadata?.full_name||business.business_name),customerEmail:email,paymentDescription:`Frnxup advertisement: ${campaign.campaign_name}`,redirectUrl:callback,paymentMethods,metaData:{frnxupProduct:"ads_campaign",campaignId:campaign.id}})});
      const b=d?.responseBody;if(!b?.checkoutUrl)throw new Error(d?.responseMessage||"Monnify did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.transactionReference||merchantRef;providerMeta={transaction_reference:b.transactionReference};
    }else if(provider==="opay"){
      const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");
      const opayMethods:Record<string,string>={opay_wallet:"OpayWalletNg",opay_bank_transfer:"BankTransfer",opay_bank_account:"BankAccount",opay_ussd:"BankUssd"};
      const opayBody:any={country:"NG",reference:merchantRef,amount:{currency,total:amount},returnUrl:callback,callbackUrl:webhook,cancelUrl:callback,userInfo:{userEmail:email,userId:user.id,userName:text(user.user_metadata?.full_name||"Frnxup user")},product:{name:"Frnxup Advertisement",description:campaign.campaign_name}};
      if(opayMethods[method])opayBody.payMethod=opayMethods[method];
      if(method==="opay_wallet")opayBody.evokeOpay=true;
      const d=await api(`${base}/api/v1/international/cashier/create`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("OPAY_PUBLIC_KEY")}`,MerchantId:Deno.env.get("OPAY_MERCHANT_ID")||"","Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(opayBody)});
      const b=d?.data||{};if((d?.code&&d.code!=="00000")||!b.cashierUrl)throw new Error(d?.message||"OPay did not return a cashier URL.");checkoutUrl=b.cashierUrl;providerReference=b.reference||merchantRef;providerMeta={order_no:b.orderNo||null};
    }else if(provider==="palmpay"){
      const base=baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com");
      const body:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),amount:amount,currency:"NGN",notifyUrl:webhook,orderId:merchantRef,title:"Frnxup Advertisement",description:campaign.campaign_name,callBackUrl:callback,orderExpireTime:1800,goodsDetails:JSON.stringify([{goodsId:campaign.id,goodsName:campaign.campaign_name,quantity:1,price:String(amount)}]),customerInfo:JSON.stringify({userId:user.id,email})};
      const signature=await palmSign(body);
      const d=await api(`${base}/api/v2/payment/merchant/createorder`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`,CountryCode:"NG",Signature:signature,"Content-Type":"application/json"},body:JSON.stringify(body)});
      const b=d?.data||d?.response||{};if((d?.respCode!=="00000000")||!b.checkoutUrl)throw new Error(d?.respMsg||"PalmPay did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.orderId||merchantRef;
    }
    if(!checkoutUrl.startsWith("https://"))throw new Error("The payment provider returned an invalid checkout URL.");
    const {error:updateError}=await admin.from("frnxup_payment_transactions").update({checkout_url:checkoutUrl,provider_reference:providerReference,metadata:providerMeta,updated_at:new Date().toISOString()}).eq("id",txId);
    if(updateError)throw updateError;
    return json({ok:true,checkout_url:checkoutUrl,reference:merchantRef,currency_code:currency,amount_minor:amount,provider,method});
  }catch(e){
    const message=e instanceof Error?e.message:"Payment checkout could not be initialized.";
    if(txId||paymentId){try{const admin=createClient(Deno.env.get("SUPABASE_URL")||"",serviceKey(),{auth:{persistSession:false,autoRefreshToken:false}});if(txId)await admin.from("frnxup_payment_transactions").update({status:"failed",failure_reason:message.slice(0,500),updated_at:new Date().toISOString()}).eq("id",txId);if(paymentId)await admin.from("ad_campaign_payments").update({status:"failed",admin_note:"Provider checkout initialization failed."}).eq("id",paymentId);}catch{}}
    return json({error:message},500);
  }
});
