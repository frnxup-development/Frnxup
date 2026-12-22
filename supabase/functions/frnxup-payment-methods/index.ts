import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function serviceKey():string{const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const p=JSON.parse(raw);if(typeof p?.default==="string"&&p.default.trim())return p.default.trim();}catch{}}return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";}
function configured(provider:string):boolean{
  if(provider==="paystack")return !!Deno.env.get("PAYSTACK_SECRET_KEY");
  if(provider==="flutterwave")return !!(Deno.env.get("FLW_SECRET_KEY")&&Deno.env.get("FLW_WEBHOOK_HASH"));
  if(provider==="monnify")return !!(Deno.env.get("MONNIFY_API_KEY")&&Deno.env.get("MONNIFY_SECRET_KEY")&&Deno.env.get("MONNIFY_CONTRACT_CODE"));
  if(provider==="opay")return !!(Deno.env.get("OPAY_PUBLIC_KEY")&&Deno.env.get("OPAY_PRIVATE_KEY")&&Deno.env.get("OPAY_MERCHANT_ID"));
  if(provider==="palmpay")return !!(Deno.env.get("PALMPAY_AUTH_TOKEN")&&Deno.env.get("PALMPAY_APP_ID")&&Deno.env.get("PALMPAY_MERCHANT_PRIVATE_KEY")&&Deno.env.get("PALMPAY_PLATFORM_PUBLIC_KEY"));
  return false;
}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="GET")return json({error:"Method not allowed"},405);
  try{
    const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",secret=serviceKey();
    if(!url||!anon||!secret)return json({error:"Payment service is not configured."},500);
    const auth=req.headers.get("Authorization")||"";if(!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error}=await userClient.auth.getUser();if(error||!data?.user)return json({error:"Your Frnxup session could not be verified."},401);
    const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:settings,error:settingsError}=await admin.from("frnxup_payment_provider_settings").select("provider,enabled,priority").eq("enabled",true).order("priority");
    if(settingsError)return json({error:"Payment methods could not be loaded."},500);
    const methods:any[]=[];
    const add=(provider:string,method:string,label:string,currencies:string[],description:string)=>{
      if((settings||[]).some((s:any)=>s.provider===provider&&s.enabled)&&configured(provider))methods.push({id:provider+":"+method,provider,method,label,currencies,description});
    };
    add("paystack","card","Debit / credit card (Paystack)",Deno.env.get("PAYSTACK_USD_ENABLED")==="true"?["NGN","USD"]:["NGN"],"Secure card checkout");
    add("paystack","bank_transfer","Nigerian bank transfer (Paystack)",["NGN"],"Dynamic transfer instructions and automatic confirmation");
    add("flutterwave","card","Debit / credit card (Flutterwave)",Deno.env.get("FLW_USD_ENABLED")==="true"?["NGN","USD"]:["NGN"],"Secure card checkout");
    add("flutterwave","bank_transfer","Bank transfer (Flutterwave)",["NGN"],"Provider-generated bank transfer instructions");
    add("flutterwave","opay","OPay wallet (Flutterwave)",["NGN"],"Authorize payment in the OPay wallet");
    add("flutterwave","ussd","Bank USSD (Flutterwave)",["NGN"],"Complete payment using your bank USSD flow");
    add("monnify","card","Debit / credit card (Monnify)",["NGN"],"Cards via Monnify hosted checkout");
    add("monnify","bank_transfer","Native bank transfer (Monnify)",["NGN"],"Unique virtual account with automatic reconciliation");
    add("monnify","moniepoint","Pay with Moniepoint (Monnify)",["NGN"],"Authenticate with Moniepoint account number and OTP");
    add("opay","opay_wallet","OPay wallet",["NGN"],"Pay directly with an OPay wallet through the OPay cashier.");
    add("opay","opay_bank_transfer","OPay bank transfer",["NGN"],"Complete an OPay-supported bank transfer from the hosted cashier.");
    add("opay","opay_bank_account","OPay bank account",["NGN"],"Pay through an OPay-supported bank account flow.");
    add("opay","opay_ussd","OPay bank USSD",["NGN"],"Complete payment using the available bank USSD flow.");
    add("opay","opay_checkout","Other OPay checkout methods",["NGN"],"OPay hosted cashier; available methods depend on your approved merchant products.");
    add("palmpay","palmpay_checkout","PalmPay checkout (wallet / transfer)",["NGN"],"PalmPay hosted checkout; methods shown depend on your approved merchant products");
    return json({methods, currencies:["NGN","USD"]});
  }catch(e){return json({error:e instanceof Error?e.message:"Payment methods are unavailable."},500);}
});
