import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function serviceKey(){const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const p=JSON.parse(raw);if(p?.default)return p.default;}catch{}}return Deno.env.get("SUPABASE_SECRET_KEY")||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||"";}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});if(req.method!=="POST")return json({error:"Method not allowed"},405);
  try{
    const url=Deno.env.get("SUPABASE_URL")||"",anon=Deno.env.get("SUPABASE_ANON_KEY")||"",key=serviceKey();const auth=req.headers.get("Authorization")||"";
    if(!url||!anon||!key)return json({error:"Download service is not configured."},500);if(!auth.startsWith("Bearer "))return json({error:"Sign in is required."},401);
    const payload=await req.json(),productId=String(payload?.product_id||"").trim();if(!productId)return json({error:"Product ID is required."},400);
    const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});const {data:userData,error:userError}=await userClient.auth.getUser();if(userError||!userData?.user)return json({error:"Your session could not be verified."},401);
    const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});const {data:p,error:pError}=await admin.from("frnxup_digital_products").select("id,owner_user_id,asset_path,status,title").eq("id",productId).maybeSingle();if(pError)throw pError;if(!p||!p.asset_path)return json({error:"This product has no downloadable file."},404);
    const isOwner=p.owner_user_id===userData.user.id;let isBuyer=false;if(!isOwner){const {data:purchase,error:purchaseError}=await admin.from("frnxup_digital_product_purchases").select("id").eq("product_id",productId).eq("buyer_user_id",userData.user.id).eq("status","paid").maybeSingle();if(purchaseError)throw purchaseError;isBuyer=!!purchase;}
    if(!isOwner&&!isBuyer)return json({error:"Purchase this product before downloading its file."},403);
    const {data:signed,error:signedError}=await admin.storage.from("frnxup-digital-products").createSignedUrl(p.asset_path,900,{download:true});if(signedError)throw signedError;
    return json({ok:true,url:signed.signedUrl,expires_in:900,title:p.title});
  }catch(e){return json({error:e instanceof Error?e.message:"Unable to create a secure download link."},500);}
});
