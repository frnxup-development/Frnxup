import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import CryptoJS from "npm:crypto-js@4.2.0";

const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const text=(v:unknown)=>String(v??"").trim();
function serviceKey():string{const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const p=JSON.parse(raw);if(typeof p?.default==="string"&&p.default.trim())return p.default.trim();}catch{}}return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";}
async function api(url:string,init:RequestInit){const r=await fetch(url,{...init,signal:AbortSignal.timeout(25000)});const t=await r.text();let d:any={};try{d=t?JSON.parse(t):{};}catch{d={message:t.slice(0,300)};}if(!r.ok)throw new Error(d?.message||d?.responseMessage||d?.respMsg||`Payment provider rejected the request (${r.status}).`);return d;}
function baseUrl(name:string,fallback:string){return (Deno.env.get(name)||fallback).replace(/\/$/,"");}
function pemBytes(value:string){const clean=value.replace(/\\n/g,"\n").replace(/-----BEGIN [^-]+-----|-----END [^-]+-----/g,"").replace(/\s/g,"");const raw=atob(clean);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function palmCanonical(obj:Record<string,unknown>){return Object.keys(obj).filter(k=>k!=="sign"&&obj[k]!==undefined&&obj[k]!==null&&String(obj[k])!=="").sort().map(k=>`${k}=${String(obj[k])}`).join("&");}
async function palmSign(payload:Record<string,unknown>){const pem=Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY")||"";if(!pem)throw new Error("PalmPay merchant signing key is not configured.");const key=await crypto.subtle.importKey("pkcs8",pemBytes(pem),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-1"},false,["sign"]);const digest=CryptoJS.MD5(palmCanonical(payload)).toString().toUpperCase();const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,new TextEncoder().encode(digest));return btoa(String.fromCharCode(...new Uint8Array(sig)));}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  let txId:string|undefined,orderId:string|undefined;
  try{
    const supaUrl=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",secret=serviceKey();
    if(!supaUrl||!anon||!secret)return json({error:"Payment service is not configured."},500);
    const authorization=req.headers.get("Authorization")||"";if(!authorization.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const payload=await req.json();
    const walletType=text(payload?.wallet_type).toLowerCase(),currency=text(payload?.currency_code).toUpperCase();
    const provider=text(payload?.provider).toLowerCase(),method=text(payload?.method).toLowerCase();
    const purpose=text(payload?.purpose||"topup").toLowerCase();
    if(!["gift","promotion"].includes(walletType))return json({error:"Choose a valid Frnxup wallet."},400);
    if(!/^[A-Z]{3}$/.test(currency))return json({error:"Choose a valid currency."},400);
    if(!["paystack","flutterwave","monnify","opay","palmpay"].includes(provider))return json({error:"Unknown payment provider."},400);
    if(!method)return json({error:"Choose a payment method."},400);
    if(!["topup","direct_gift"].includes(purpose))return json({error:"Invalid payment purpose."},400);
    const userClient=createClient(supaUrl,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:authData,error:authError}=await userClient.auth.getUser();if(authError||!authData?.user)return json({error:"Your Frnxup session could not be verified."},401);
    const user=authData.user,admin=createClient(supaUrl,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    let digits=2;
    const amountMinor=purpose==="direct_gift"?null:Number(payload?.amount_minor);
    if(purpose==="topup"&&(!Number.isSafeInteger(amountMinor)||Number(amountMinor)<=0))return json({error:"Enter a valid top-up amount."},400);
    const {data:prepared,error:prepareError}=await userClient.rpc("frnxup_wallet_prepare_topup",{
      p_wallet_type:walletType,p_currency_code:currency,p_amount_minor:amountMinor,p_provider:provider,p_payment_method:method,
      p_purpose:purpose,p_stream_id:payload?.stream_id||null,p_gift_id:payload?.gift_id||null,p_quantity:purpose==="direct_gift"?Number(payload?.quantity||1):null
    });
    if(prepareError)throw prepareError;if(!prepared?.ok||!prepared?.order_id)return json({error:"Frnxup could not prepare this wallet payment."},409);
    orderId=String(prepared.order_id);
    digits=Number(prepared.minor_unit_digits??2);
    const {data:providerRow,error:providerError}=await admin.from("frnxup_payment_provider_settings").select("enabled").eq("provider",provider).maybeSingle();
    if(providerError)throw providerError;if(!providerRow?.enabled)throw new Error("This payment provider is disabled in Frnxup administration.");
    if((provider==="monnify"||provider==="opay"||provider==="palmpay")&&currency!=="NGN")throw new Error(`${provider} currently supports NGN wallet collection only. Choose another configured route.`);
    const required:Record<string,string[]>={paystack:["PAYSTACK_SECRET_KEY"],flutterwave:["FLW_SECRET_KEY"],monnify:["MONNIFY_API_KEY","MONNIFY_SECRET_KEY","MONNIFY_CONTRACT_CODE"],opay:["OPAY_PUBLIC_KEY","OPAY_PRIVATE_KEY","OPAY_MERCHANT_ID"],palmpay:["PALMPAY_AUTH_TOKEN","PALMPAY_APP_ID","PALMPAY_MERCHANT_PRIVATE_KEY","PALMPAY_PLATFORM_PUBLIC_KEY"]};
    if((required[provider]||[]).some(k=>!Deno.env.get(k)))throw new Error("This provider is awaiting secure merchant configuration in Supabase Secrets.");
    const amount=Number(prepared.amount_minor);if(!Number.isSafeInteger(amount)||amount<=0)throw new Error("The prepared wallet amount is invalid.");
    const merchantRef=`FW${crypto.randomUUID().replaceAll("-","").toUpperCase().slice(0,30)}`;
    const {data:txn,error:txnError}=await admin.from("frnxup_payment_transactions").insert({
      user_id:user.id,product_type:"wallet_topup",campaign_id:null,campaign_payment_id:null,
      membership_plan_id:null,membership_subscription_id:null,membership_period_months:null,membership_fx_units_per_usd:null,membership_platform_fee_bps:null,
      digital_product_id:null,wallet_topup_order_id:orderId,provider,payment_method:method,amount_minor:amount,currency_code:currency,
      merchant_reference:merchantRef,status:"pending",metadata:{wallet_type:walletType,purpose,currency,minor_unit_digits:digits,
        fx_units_per_usd:prepared.fx_units_per_usd,order_id:orderId}
    }).select("id").single();
    if(txnError)throw txnError;txId=txn.id;
    const site=(Deno.env.get("FRNXUP_SITE_URL")||req.headers.get("origin")||"").replace(/\/$/,"");
    if(!site||!site.startsWith("https://"))throw new Error("Set FRNXUP_SITE_URL to the secure Frnxup website URL before enabling checkout.");
    const target=purpose==="direct_gift"&&payload?.stream_id?`/Pages/monetization-live-gift-store.html?stream=${encodeURIComponent(String(payload.stream_id))}&gift_payment=return`:
      (walletType==="gift"?"/Pages/frnxup-gift-wallet.html":"/Pages/frnxup-promotion-wallet.html");
    const callback=`${site}${target}${target.includes("?")?"&":"?"}payment=return&ref=${encodeURIComponent(merchantRef)}`;
    const webhook=`${supaUrl}/functions/v1/frnxup-payment-webhook?provider=${encodeURIComponent(provider)}`;
    const email=text(user.email);if(!email)throw new Error("A verified email address is required for wallet checkout.");
    const name=text(user.user_metadata?.full_name||user.user_metadata?.name||"Frnxup member");
    let checkoutUrl="",providerReference:string|null=null,providerMeta:any={};
    const label=walletType==="gift"?"Frnxup Gift Wallet":"Frnxup Promotion Wallet";
    if(provider==="paystack"){
      const d=await api("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({email,amount:String(amount),currency,reference:merchantRef,channels:[method==="card"?"card":"bank_transfer"],callback_url:callback,metadata:{frnxup_product:"wallet_topup",wallet_type:walletType,wallet_topup_order_id:orderId}})});
      if(!d.status||!d.data?.authorization_url)throw new Error(d.message||"Paystack did not return a checkout URL.");checkoutUrl=d.data.authorization_url;providerReference=text(d.data.reference)||merchantRef;providerMeta={access_code:d.data.access_code};
    }else if(provider==="flutterwave"){
      if(!["card","bank_transfer","opay","ussd"].includes(method))throw new Error("Unsupported Flutterwave wallet payment method.");
      const opts:Record<string,string>={card:"card",bank_transfer:"banktransfer",opay:"opay",ussd:"ussd"};
      const major=amount/Math.pow(10,digits);
      const d=await api("https://api.flutterwave.com/v3/payments",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("FLW_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({tx_ref:merchantRef,amount:major.toFixed(digits),currency,redirect_url:callback,customer:{email,name},payment_options:opts[method],meta:{frnxup_product:"wallet_topup",wallet_type:walletType,wallet_topup_order_id:orderId},customizations:{title:label,description:purpose==="direct_gift"?"Live gift purchase":"Wallet credits top-up"}})});
      if(d.status!=="success"||!d.data?.link)throw new Error(d.message||"Flutterwave did not return a checkout URL.");checkoutUrl=d.data.link;providerReference=merchantRef;
    }else if(provider==="monnify"){
      if(!["card","bank_transfer","moniepoint"].includes(method))throw new Error("Unsupported Monnify wallet payment method.");
      const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");
      const basic=btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${Deno.env.get("MONNIFY_SECRET_KEY")}`);
      const authData=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${basic}`,"Content-Type":"application/json"},body:"{}"});
      const token=authData?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication did not return an access token.");
      const paymentMethods=method==="card"?["CARD"]:method==="moniepoint"?["PAY_WITH_BANK"]:["ACCOUNT_TRANSFER"];
      const d=await api(`${base}/api/v1/merchant/transactions/init-transaction`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({amount:amount/100,currencyCode:currency,contractCode:Deno.env.get("MONNIFY_CONTRACT_CODE"),paymentReference:merchantRef,customerName:name,customerEmail:email,paymentDescription:`${label} top-up`,redirectUrl:callback,paymentMethods,metaData:{frnxupProduct:"wallet_topup",walletType,walletTopupOrderId:orderId}})});
      const b=d?.responseBody;if(!b?.checkoutUrl)throw new Error(d?.responseMessage||"Monnify did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.transactionReference||merchantRef;providerMeta={transaction_reference:b.transactionReference};
    }else if(provider==="opay"){
      const methods:Record<string,string>={opay_wallet:"OpayWalletNg",opay_bank_transfer:"BankTransfer",opay_bank_account:"BankAccount",opay_ussd:"BankUssd"};
      if(!methods[method])throw new Error("Choose a supported OPay wallet payment method.");
      const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");
      const opayBody:any={country:"NG",reference:merchantRef,amount:{currency,total:amount},payMethod:methods[method],returnUrl:callback,callbackUrl:webhook,cancelUrl:callback,userInfo:{userEmail:email,userId:user.id,userName:name},product:{name:label,description:purpose==="direct_gift"?"Live gift purchase":"Wallet credit top-up"}};
      if(method==="opay_wallet")opayBody.evokeOpay=true;
      const d=await api(`${base}/api/v1/international/cashier/create`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("OPAY_PUBLIC_KEY")}`,MerchantId:Deno.env.get("OPAY_MERCHANT_ID")||"","Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(opayBody)});
      const b=d?.data||{};if((d?.code&&d.code!=="00000")||!b.cashierUrl)throw new Error(d?.message||"OPay did not return a cashier URL.");checkoutUrl=b.cashierUrl;providerReference=b.reference||merchantRef;providerMeta={order_no:b.orderNo||null};
    }else if(provider==="palmpay"){
      if(method!=="palmpay_checkout")throw new Error("Choose PalmPay Checkout.");
      const base=baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com");
      const body:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),amount,currency:"NGN",notifyUrl:webhook,orderId:merchantRef,title:label,description:purpose==="direct_gift"?"Live gift purchase":"Wallet credit top-up",callBackUrl:callback,orderExpireTime:1800,goodsDetails:JSON.stringify([{goodsId:orderId,goodsName:label,quantity:1,price:String(amount)}]),customerInfo:JSON.stringify({userId:user.id,email})};
      const signature=await palmSign(body);
      const d=await api(`${base}/api/v2/payment/merchant/createorder`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`,CountryCode:"NG",Signature:signature,"Content-Type":"application/json"},body:JSON.stringify(body)});
      const b=d?.data||d?.response||{};if(d?.respCode!=="00000000"||!b.checkoutUrl)throw new Error(d?.respMsg||"PalmPay did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.orderId||merchantRef;
    }
    if(!checkoutUrl.startsWith("https://"))throw new Error("The payment provider returned an invalid checkout URL.");
    const {error:updateError}=await admin.from("frnxup_payment_transactions").update({checkout_url:checkoutUrl,provider_reference:providerReference,metadata:{wallet_type:walletType,purpose,currency,minor_unit_digits:digits,fx_units_per_usd:prepared.fx_units_per_usd,order_id:orderId,provider:providerMeta},updated_at:new Date().toISOString()}).eq("id",txId);
    if(updateError)throw updateError;
    return json({ok:true,checkout_url:checkoutUrl,reference:merchantRef,currency_code:currency,amount_minor:amount,provider,method,wallet_type:walletType,purpose,wallet_credits:prepared.wallet_credits});
  }catch(e){
    const message=e instanceof Error?e.message:"Wallet checkout could not be initialized.";
    if(txId||orderId){try{const admin=createClient(Deno.env.get("SUPABASE_URL")||"",serviceKey(),{auth:{persistSession:false,autoRefreshToken:false}});if(txId)await admin.from("frnxup_payment_transactions").update({status:"failed",failure_reason:message.slice(0,500),updated_at:new Date().toISOString()}).eq("id",txId);if(orderId)await admin.from("frnxup_wallet_topup_orders").update({status:"failed",failure_reason:message.slice(0,500),updated_at:new Date().toISOString()}).eq("id",orderId).eq("status","pending");}catch{}}
    return json({error:message},500);
  }
});
