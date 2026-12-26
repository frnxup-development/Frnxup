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
const required:Record<string,string[]>={paystack:["PAYSTACK_SECRET_KEY"],flutterwave:["FLW_SECRET_KEY","FLW_WEBHOOK_HASH"],monnify:["MONNIFY_API_KEY","MONNIFY_SECRET_KEY","MONNIFY_CONTRACT_CODE"],opay:["OPAY_PUBLIC_KEY","OPAY_PRIVATE_KEY","OPAY_MERCHANT_ID"],palmpay:["PALMPAY_AUTH_TOKEN","PALMPAY_APP_ID","PALMPAY_MERCHANT_PRIVATE_KEY","PALMPAY_PLATFORM_PUBLIC_KEY"]};
const allowed:Record<string,Record<string,string[]>>={paystack:{card:["NGN"],bank_transfer:["NGN"]},flutterwave:{card:["NGN"],bank_transfer:["NGN"],opay:["NGN"],ussd:["NGN"]},monnify:{card:["NGN"],bank_transfer:["NGN"],moniepoint:["NGN"]},opay:{opay_wallet:["NGN"],opay_bank_transfer:["NGN"],opay_bank_account:["NGN"],opay_ussd:["NGN"],opay_checkout:["NGN"]},palmpay:{palmpay_checkout:["NGN"]}};
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  let txId:string|undefined,purchaseId:string|undefined;
  try{
    const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",secret=serviceKey();
    if(!url||!anon||!secret)return json({error:"Payment service is not configured."},500);
    const auth=req.headers.get("Authorization")||"";if(!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const payload=await req.json();const productId=text(payload?.product_id),discountCode=text(payload?.discount_code),provider=text(payload?.provider).toLowerCase(),method=text(payload?.method).toLowerCase();
    if(!productId||!provider||!method)return json({error:"Choose a product, payment provider and method."},400);
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:authData,error:authError}=await userClient.auth.getUser();if(authError||!authData?.user)return json({error:"Your Frnxup session could not be verified."},401);
    const user=authData.user,admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:prepared,error:prepareError}=await userClient.rpc("frnxup_products_prepare_checkout",{p_product_id:productId,p_discount_code:discountCode||null});
    if(prepareError)throw prepareError;if(!prepared?.ok)return json({error:"The product order could not be prepared."},409);
    if(prepared.existing_checkout_url)return json({ok:true,checkout_url:prepared.existing_checkout_url,reference:prepared.existing_reference,provider:prepared.existing_provider,method:prepared.existing_method,product_type:"digital_product",reused:true});
    const {data:providerRow,error:providerError}=await admin.from("frnxup_payment_provider_settings").select("enabled").eq("provider",provider).maybeSingle();
    if(providerError)throw providerError;if(!providerRow?.enabled)return json({error:"This payment provider is not enabled by Frnxup."},403);
    if(!(allowed[provider]?.[method]||[]).includes("NGN"))return json({error:"This payment method is not available for this product purchase."},400);
    if((required[provider]||[]).some(k=>!Deno.env.get(k)))return json({error:"This payment provider is awaiting secure merchant configuration in Supabase Edge Function Secrets."},503);
    const amount=Number(prepared.amount_minor);if(!Number.isSafeInteger(amount)||amount<=0)return json({error:"The converted product price is invalid."},400);
    const merchantRef=`FP${crypto.randomUUID().replaceAll("-","").toUpperCase().slice(0,30)}`;
    const {data:txn,error:txnError}=await admin.from("frnxup_payment_transactions").insert({user_id:user.id,product_type:"digital_product",campaign_id:null,campaign_payment_id:null,digital_product_id:productId,
      provider,payment_method:method,amount_minor:amount,currency_code:"NGN",merchant_reference:merchantRef,status:"pending",
      metadata:{product_title:text(prepared.product_title),page_id:text(prepared.page_id),price_usd_cents:Number(prepared.price_usd_cents),original_price_usd_cents:Number(prepared.original_price_usd_cents||prepared.price_usd_cents),discount_code:prepared.discount_code||null}}).select("id").single();
    if(txnError){if((txnError as any).code==="23505")return json({error:"A purchase attempt is already being prepared. Refresh your purchase library before trying again."},409);throw txnError;}txId=txn.id;
    const {data:purchase,error:purchaseError}=await admin.from("frnxup_digital_product_purchases").insert({product_id:productId,buyer_user_id:user.id,transaction_id:txn.id,gross_amount_minor:amount,original_price_usd_cents:Number(prepared.original_price_usd_cents||prepared.price_usd_cents),discounted_price_usd_cents:Number(prepared.price_usd_cents),discount_usd_cents:Number(prepared.discount_usd_cents||0),discount_code_id:prepared.discount_code_id||null,discount_code_snapshot:prepared.discount_code||null,currency_code:"NGN",fx_units_per_usd:Number(prepared.fx_units_per_usd),platform_fee_bps:Number(prepared.platform_fee_bps||0),status:"pending"}).select("id").single();
    if(purchaseError)throw purchaseError;purchaseId=purchase.id;
    const site=(Deno.env.get("FRNXUP_SITE_URL")||req.headers.get("origin")||"").replace(/\/$/,"");if(!site||!site.startsWith("https://"))throw new Error("Set FRNXUP_SITE_URL to the secure Frnxup website URL before enabling checkout.");
    const callback=`${site}/Pages/monetization-purchases.html?payment=return&ref=${encodeURIComponent(merchantRef)}`;
    const webhook=`${url}/functions/v1/frnxup-payment-webhook?provider=${encodeURIComponent(provider)}`;
    const email=text(user.email);if(!email)throw new Error("A verified email address is required for payment checkout.");
    const productTitle=text(prepared.product_title);let checkoutUrl="",providerReference:string|null=null,providerMeta:any={};
    if(provider==="paystack"){
      const d=await api("https://api.paystack.co/transaction/initialize",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PAYSTACK_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({email,amount:String(amount),currency:"NGN",reference:merchantRef,channels:[method==="card"?"card":"bank_transfer"],callback_url:callback,metadata:{frnxup_product:"digital_product",product_id:productId,purchase_id:purchaseId}})});
      if(!d.status||!d.data?.authorization_url)throw new Error(d.message||"Paystack did not return a checkout URL.");checkoutUrl=d.data.authorization_url;providerReference=text(d.data.reference)||merchantRef;providerMeta={access_code:d.data.access_code};
    }else if(provider==="flutterwave"){
      const options:any={card:"card",bank_transfer:"banktransfer",opay:"opay",ussd:"ussd"};
      const d=await api("https://api.flutterwave.com/v3/payments",{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("FLW_SECRET_KEY")}`,"Content-Type":"application/json"},body:JSON.stringify({tx_ref:merchantRef,amount:(amount/100).toFixed(2),currency:"NGN",redirect_url:callback,customer:{email,name:text(user.user_metadata?.full_name||user.email)},payment_options:options[method],meta:{frnxup_product:"digital_product",product_id:productId,purchase_id:purchaseId},customizations:{title:"Frnxup Digital Product",description:productTitle}})});
      if(d.status!=="success"||!d.data?.link)throw new Error(d.message||"Flutterwave did not return a checkout URL.");checkoutUrl=d.data.link;providerReference=merchantRef;
    }else if(provider==="monnify"){
      const base=baseUrl("MONNIFY_API_BASE",Deno.env.get("MONNIFY_ENV")==="live"?"https://api.monnify.com":"https://sandbox.monnify.com");const basic=btoa(`${Deno.env.get("MONNIFY_API_KEY")}:${Deno.env.get("MONNIFY_SECRET_KEY")}`);
      const authData=await api(`${base}/api/v1/auth/login`,{method:"POST",headers:{Authorization:`Basic ${basic}`,"Content-Type":"application/json"},body:"{}"});const token=authData?.responseBody?.accessToken;if(!token)throw new Error("Monnify authentication did not return an access token.");
      const paymentMethods=method==="card"?["CARD"]:method==="moniepoint"?["PAY_WITH_BANK"]:["ACCOUNT_TRANSFER"];
      const d=await api(`${base}/api/v1/merchant/transactions/init-transaction`,{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify({amount:amount/100,currencyCode:"NGN",contractCode:Deno.env.get("MONNIFY_CONTRACT_CODE"),paymentReference:merchantRef,customerName:text(user.user_metadata?.full_name||user.email),customerEmail:email,paymentDescription:`Frnxup digital product: ${productTitle}`,redirectUrl:callback,paymentMethods,metaData:{frnxupProduct:"digital_product",productId,purchaseId}})});
      const b=d?.responseBody;if(!b?.checkoutUrl)throw new Error(d?.responseMessage||"Monnify did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.transactionReference||merchantRef;providerMeta={transaction_reference:b.transactionReference};
    }else if(provider==="opay"){
      const base=baseUrl("OPAY_BASE_URL",Deno.env.get("OPAY_ENV")==="live"?"https://liveapi.opaycheckout.com":"https://testapi.opaycheckout.com");const opayMethods:Record<string,string>={opay_wallet:"OpayWalletNg",opay_bank_transfer:"BankTransfer",opay_bank_account:"BankAccount",opay_ussd:"BankUssd"};
      const opayBody:any={country:"NG",reference:merchantRef,amount:{currency:"NGN",total:amount},returnUrl:callback,callbackUrl:webhook,cancelUrl:callback,userInfo:{userEmail:email,userId:user.id,userName:text(user.user_metadata?.full_name||"Frnxup user")},product:{name:"Frnxup Digital Product",description:productTitle}};
      if(opayMethods[method])opayBody.payMethod=opayMethods[method];if(method==="opay_wallet")opayBody.evokeOpay=true;
      const d=await api(`${base}/api/v1/international/cashier/create`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("OPAY_PUBLIC_KEY")}`,MerchantId:Deno.env.get("OPAY_MERCHANT_ID")||"","Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify(opayBody)});
      const b=d?.data||{};if((d?.code&&d.code!=="00000")||!b.cashierUrl)throw new Error(d?.message||"OPay did not return a cashier URL.");checkoutUrl=b.cashierUrl;providerReference=b.reference||merchantRef;providerMeta={order_no:b.orderNo||null};
    }else if(provider==="palmpay"){
      const base=baseUrl("PALMPAY_API_BASE",Deno.env.get("PALMPAY_ENV")==="live"?"https://open-gw-prod.palmpay-inc.com":"https://open-gw-sandbox.palmpay-inc.com");
      const body:any={requestTime:Date.now(),version:"V1.1",nonceStr:crypto.randomUUID().replaceAll("-",""),amount,currency:"NGN",notifyUrl:webhook,orderId:merchantRef,title:"Frnxup Digital Product",description:productTitle,callBackUrl:callback,orderExpireTime:1800,goodsDetails:JSON.stringify([{goodsId:productId,goodsName:productTitle,quantity:1,price:String(amount)}]),customerInfo:JSON.stringify({userId:user.id,email})};
      const signature=await palmSign(body);const d=await api(`${base}/api/v2/payment/merchant/createorder`,{method:"POST",headers:{Authorization:`Bearer ${Deno.env.get("PALMPAY_AUTH_TOKEN")}`,CountryCode:"NG",Signature:signature,"Content-Type":"application/json"},body:JSON.stringify(body)});
      const b=d?.data||d?.response||{};if(d?.respCode!=="00000000"||!b.checkoutUrl)throw new Error(d?.respMsg||"PalmPay did not return a checkout URL.");checkoutUrl=b.checkoutUrl;providerReference=b.orderId||merchantRef;
    }
    if(!checkoutUrl.startsWith("https://"))throw new Error("The payment provider returned an invalid checkout URL.");
    const {error:updateError}=await admin.from("frnxup_payment_transactions").update({checkout_url:checkoutUrl,provider_reference:providerReference,metadata:{product_title:productTitle,product_id:productId,purchase_id:purchaseId,...providerMeta},updated_at:new Date().toISOString()}).eq("id",txId);
    if(updateError)throw updateError;
    return json({ok:true,checkout_url:checkoutUrl,reference:merchantRef,currency_code:"NGN",amount_minor:amount,provider,method,product_type:"digital_product"});
  }catch(e){
    const message=e instanceof Error?e.message:"Product checkout could not be initialized.";
    if(txId){try{const admin=createClient(Deno.env.get("SUPABASE_URL")||"",serviceKey(),{auth:{persistSession:false,autoRefreshToken:false}});await admin.from("frnxup_payment_transactions").update({status:"failed",failure_reason:message.slice(0,500),updated_at:new Date().toISOString()}).eq("id",txId);if(purchaseId)await admin.from("frnxup_digital_product_purchases").update({status:"failed",updated_at:new Date().toISOString()}).eq("id",purchaseId);}catch{}}
    return json({error:message},500);
  }
});
