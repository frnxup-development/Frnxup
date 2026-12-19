import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
function serviceKey():string{
  const raw=Deno.env.get("SUPABASE_SECRET_KEYS");
  if(raw){try{const parsed=JSON.parse(raw);if(typeof parsed?.default==="string"&&parsed.default.trim())return parsed.default.trim();}catch{}}
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";
}
async function hmacSha512(secret:string,body:string):Promise<string>{
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-512"},false,["sign"]);
  const signature=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(body));
  return Array.from(new Uint8Array(signature),b=>b.toString(16).padStart(2,"0")).join("");
}
function constantTimeEqual(a:string,b:string):boolean{
  if(a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
}
Deno.serve(async(req)=>{
  if(req.method!=="POST")return json({error:"Method not allowed"},405);
  try{
    const secret=Deno.env.get("PAYSTACK_SECRET_KEY")||"",url=Deno.env.get("SUPABASE_URL")||"",key=serviceKey();
    if(!secret||!url||!key)return json({error:"Webhook server configuration is incomplete."},500);
    const raw=await req.text(),signature=req.headers.get("x-paystack-signature")||"";
    const expected=await hmacSha512(secret,raw);
    if(!signature||!constantTimeEqual(signature.toLowerCase(),expected))return json({error:"Invalid webhook signature."},401);
    const event=JSON.parse(raw);
    if(event?.event!=="charge.success")return json({received:true,ignored:true});
    const reference=String(event?.data?.reference||"");
    if(!reference)return json({error:"Missing transaction reference."},400);
    const verifyResponse=await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,{headers:{"Authorization":`Bearer ${secret}`}});
    const verified=await verifyResponse.json().catch(()=>null);
    if(!verifyResponse.ok||!verified?.status||verified?.data?.status!=="success")return json({error:"Paystack transaction could not be verified."},400);
    const transaction=verified.data;
    if(String(transaction.currency||"").toUpperCase()!=="NGN")return json({error:"Unexpected payment currency."},400);
    const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:payment,error:paymentError}=await admin.from("ad_campaign_payments").select("id,campaign_id,business_id,payer_user_id,amount_kobo,status,gateway_reference").eq("gateway_reference",reference).maybeSingle();
    if(paymentError||!payment)return json({error:"Campaign payment record was not found."},404);
    if(Number(transaction.amount)!==Number(payment.amount_kobo))return json({error:"Verified amount does not match the campaign payment."},400);
    if(payment.status==="confirmed")return json({received:true,already_processed:true});
    const {error:ledgerError}=await admin.from("ad_budget_ledger").insert({
      business_id:payment.business_id,campaign_id:payment.campaign_id,payment_id:payment.id,
      entry_type:"funding",amount_kobo:payment.amount_kobo,
      description:"Paystack-confirmed advertiser campaign funding"
    });
    if(ledgerError && ledgerError.code!=="23505")return json({error:"Payment verified but funding ledger update failed; retry webhook."},500);
    const {error:updateError}=await admin.from("ad_campaign_payments").update({
      status:"confirmed",reviewed_at:new Date().toISOString(),admin_note:"Automatically verified by Paystack webhook."
    }).eq("id",payment.id);
    if(updateError)return json({error:"Payment ledger recorded but payment status update failed; retry webhook."},500);
    await admin.from("ad_campaigns").update({status:"pending_review",updated_at:new Date().toISOString()}).eq("id",payment.campaign_id).eq("status","pending_payment");
    return json({received:true,processed:true});
  }catch(error){return json({error:error instanceof Error?error.message:"Webhook processing failed."},500);}
});
