import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"GET, POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const keys:Record<string,string[]>={paystack:["PAYSTACK_SECRET_KEY"],flutterwave:["FLW_SECRET_KEY","FLW_WEBHOOK_HASH"],monnify:["MONNIFY_API_KEY","MONNIFY_SECRET_KEY","MONNIFY_CONTRACT_CODE"],opay:["OPAY_PUBLIC_KEY","OPAY_PRIVATE_KEY","OPAY_MERCHANT_ID"],palmpay:["PALMPAY_AUTH_TOKEN","PALMPAY_APP_ID","PALMPAY_MERCHANT_PRIVATE_KEY","PALMPAY_PLATFORM_PUBLIC_KEY"]};
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});if(!["GET","POST"].includes(req.method))return json({error:"Method not allowed"},405);
  const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",auth=req.headers.get("Authorization")||"";if(!url||!anon||!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
  const client=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});const {data:access,error}=await client.rpc("frnxup_payment_admin_overview");if(error||!access)return json({error:"Administrator access is required."},403);
  const envNames:Record<string,string>={paystack:"PAYSTACK_ENV",flutterwave:"FLW_ENV",monnify:"MONNIFY_ENV",opay:"OPAY_ENV",palmpay:"PALMPAY_ENV"};
  const providers=Object.keys(keys).map(provider=>({provider,configured:keys[provider].every(k=>!!Deno.env.get(k)),missing:keys[provider].filter(k=>!Deno.env.get(k)),environment:(Deno.env.get(envNames[provider])||"test").toLowerCase()}));
  return json({ok:true,providers,site_url_configured:!!Deno.env.get("FRNXUP_SITE_URL"),checked_at:new Date().toISOString(),credentials_are_never_returned:true});
});
