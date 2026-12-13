import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Max-Age":"86400"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
function serviceKey():string{const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){try{const parsed=JSON.parse(raw);if(typeof parsed?.default==="string"&&parsed.default.trim())return parsed.default.trim();}catch{}}return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()||"";}
function adminClient(){const url=Deno.env.get("SUPABASE_URL")||"";const key=serviceKey();if(!url||!key)throw new Error("Frnxup server configuration is incomplete.");return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});}
async function sha256(value:string){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");}
async function hmac(value:string){const pepper=Deno.env.get("FRNXUP_OTP_PEPPER");if(!pepper||pepper.length<32)throw new Error("Frnxup OTP signing secret is not configured.");const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(pepper),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const sig=await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value));return Array.from(new Uint8Array(sig),x=>x.toString(16).padStart(2,"0")).join("");}
function randomDigits(){const max=0xffffffff,limit=max-(max%1000000);let n:number;do{const b=new Uint32Array(1);crypto.getRandomValues(b);n=b[0];}while(n>=limit);return String(n%1000000).padStart(6,"0");}
function randomTicket(){const b=new Uint8Array(32);crypto.getRandomValues(b);return Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");}
function clean(v:unknown,max=254){return String(v??"").trim().slice(0,max);}
async function getSettings(admin:any,keys:string[]){const {data,error}=await admin.from("site_settings").select("key,value").in("key",keys);if(error)throw error;return Object.fromEntries((data||[]).map((x:any)=>[x.key,x.value]));}
async function registrationEnabled(admin:any){const s=await getSettings(admin,["registration_enabled","maintenance_mode"]);return s.registration_enabled!==false&&s.maintenance_mode!==true;}
async function sendEmailOtp(email:string,code:string){const api=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("RESEND_FROM");if(!api||!from)throw new Error("Email verification delivery is not configured. Set RESEND_API_KEY and RESEND_FROM in Supabase secrets.");const html=`<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#261a32"><div style="font-size:26px;font-weight:800;color:#73459a">Frnxup</div><h2>Verify your email address</h2><p>Enter this code on the Frnxup registration page to verify that you can receive messages at this address:</p><div style="font-size:36px;letter-spacing:9px;font-weight:800;padding:18px;background:#f3ecfa;border-radius:12px;text-align:center;color:#583475">${code}</div><p>This code expires in 10 minutes and can be used once. Never share it with anyone, including Frnxup staff.</p><p style="color:#766d80;font-size:12px">If you did not request a Frnxup account, ignore this message.</p></div>`;const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${api}`,"Content-Type":"application/json"},body:JSON.stringify({from,to:[email],subject:"Verify your email for Frnxup",html})});if(!response.ok){const detail=await response.text();console.error("Frnxup email verification delivery error",response.status,detail.slice(0,350));throw new Error("Frnxup could not deliver the verification email. Check the email sender configuration.");}}
function validEmail(value:string){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)&&value.length<=254;}
function validAge(value:string,minAge:number){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const dob=new Date(`${value}T00:00:00Z`);if(!Number.isFinite(dob.getTime())||dob.toISOString().slice(0,10)!==value)return false;const today=new Date();const cutoff=new Date(Date.UTC(today.getUTCFullYear()-minAge,today.getUTCMonth(),today.getUTCDate()));return dob.getTime()<cutoff.getTime();}
async function blocked(admin:any,type:string,value:string){const hash=await sha256(value.toLowerCase());const {data,error}=await admin.from("banned_account_identities").select("identity_type").eq("identity_type",type).eq("identity_hash",hash).maybeSingle();if(error&&error.code!=="42P01")throw error;return !!data;}
async function checkExistingEmail(admin:any,email:string){const {data,error}=await admin.rpc("frnxup_signup_identity_exists",{p_email:email,p_phone:"__frnxup_email_only_signup__"});if(error)throw error;return !!data;}
async function checkUsername(admin:any,username:string){const {data,error}=await admin.from("profiles").select("id").eq("username",username).maybeSingle();if(error)throw error;return !!data;}

function normLocation(value:string){return String(value||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function firstText(p:any,keys:string[]){for(const key of keys){const v=p?.[key];if(typeof v==="string"&&v.trim())return v.trim();}return "";}
async function verifyGeoapifyPlace(placeId:string,countryCode:string,submitted:any){
  const apiKey=Deno.env.get("GEOAPIFY_API_KEY")||"";
  if(!apiKey)throw new Error("Worldwide address verification is not configured. Frnxup Admin must set GEOAPIFY_API_KEY in Supabase Edge Function secrets.");
  const url=new URL("https://api.geoapify.com/v2/place-details");url.searchParams.set("id",placeId);url.searchParams.set("apiKey",apiKey);url.searchParams.set("lang","en");
  const response=await fetch(url.toString(),{headers:{"Accept":"application/json"},signal:AbortSignal.timeout(9000)});
  if(!response.ok){console.error("Geoapify place verification failed",response.status);throw new Error("Frnxup could not verify the selected address. Choose the suggestion again or try later.");}
  const payload=await response.json();const feature=(payload?.features||[]).find((x:any)=>x?.properties?.feature_type==="details")||(payload?.features||[])[0];const p=feature?.properties||{};
  if(!feature||!p.place_id||String(p.place_id)!==placeId)throw new Error("The selected address could not be verified. Choose an address suggestion again.");
  const actualCountry=String(p.country_code||"").toUpperCase();
  const actualState=firstText(p,["state"]);
  const actualLga=firstText(p,["county","district","city_district","suburb","state_district","municipality"]);
  const actualTown=firstText(p,["city","town","village","municipality","locality","suburb"]);
  const streetName=firstText(p,["street","address_line1"]);
  const actualStreet=p.housenumber&&p.street?String(p.housenumber)+" "+String(p.street):streetName;
  if(actualCountry!==countryCode)throw new Error("The selected address does not belong to the country you selected.");
  if(!actualState||!actualTown||!actualStreet)throw new Error("Choose a street-level address containing a state/region, town/city and street.");
  const same=(a:string,b:string)=>!a||!b||normLocation(a)===normLocation(b)||normLocation(a).includes(normLocation(b))||normLocation(b).includes(normLocation(a));
  if(!same(String(submitted.state||""),actualState)||!same(String(submitted.town||""),actualTown)||!same(String(submitted.street||""),actualStreet))throw new Error("The selected address details do not match the verified location. Choose the address suggestion again.");
  if(actualLga&&submitted.local_government_area&&!same(String(submitted.local_government_area),actualLga))throw new Error("The selected district/local government does not match the verified address. Choose another suggestion.");
  return {country_code:actualCountry,country_name:firstText(p,["country"])||String(submitted.country_name||""),state:actualState,local_government_area:actualLga||String(submitted.local_government_area||""),town:actualTown,street:actualStreet,address_formatted:firstText(p,["formatted"])||String(submitted.address_formatted||""),location_lat:p.lat==null?String(submitted.location_lat||""):String(p.lat),location_lon:p.lon==null?String(submitted.location_lon||""):String(p.lon),location_provider:"geoapify",location_place_id:String(p.place_id),location_verified:true};
}
function clientIp(req:Request){return req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";}
async function countSince(admin:any,column:string,value:string,since:string){const {count,error}=await admin.from("frnxup_secure_signup_challenges").select("id",{count:"exact",head:true}).eq(column,value).gte("created_at",since);if(error)throw error;return count||0;}
function passwordOk(password:string,min:number,username:string,email:string){if(password.length<min||password.length>128)return false;if(!/[A-Z]/.test(password)||!/[a-z]/.test(password)||!/[0-9]/.test(password)||!/[^A-Za-z0-9]/.test(password))return false;const lower=password.toLowerCase();if(username&&lower.includes(username.toLowerCase()))return false;const local=email.split("@")[0].toLowerCase();if(local.length>=4&&lower.includes(local))return false;return true;}

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed."},405);
  try{
    const body=await req.json();
    const email=clean(body?.email,254).toLowerCase();
    const emailConfirmation=clean(body?.email_confirmation,254).toLowerCase();
    const username=clean(body?.username,24).replace(/^@/,"").toLowerCase();
    const first=clean(body?.first_name,80),surname=clean(body?.surname,80),other=clean(body?.other_name,80);
    const dob=clean(body?.birth_date,10),countryCode=clean(body?.country_code,2).toUpperCase(),countryName=clean(body?.country_name,100);
    const state=clean(body?.state,100),lga=clean(body?.local_government_area,120),town=clean(body?.town,120),street=clean(body?.street,180);
    const formatted=clean(body?.address_formatted,300),placeId=clean(body?.location_place_id,200),provider=clean(body?.location_provider,30);
    const phone=clean(body?.phone_e164,18),termsVersion=clean(body?.terms_version,80);
    if(!validEmail(email)||email!==emailConfirmation)return json({error:"Enter a valid email address and confirm it exactly."},400);
    if(!/^[a-z0-9_]{3,24}$/.test(username))return json({error:"Choose a username containing 3–24 letters, numbers or underscores."},400);
    if(!first||!surname)return json({error:"First name and surname are required."},400);
    if(!/^[A-Z]{2}$/.test(countryCode)||!countryName)return json({error:"Choose a valid country."},400);
    if(!state||!lga||!town||!street)return json({error:"Select a complete address suggestion containing state/region, district, town and street."},400);
    if(!placeId||provider!=="geoapify"||body?.location_verified!==true||!formatted)return json({error:"Choose an address from the Frnxup location suggestions. Do not type an unverified address."},400);
    const trustedLocation=await verifyGeoapifyPlace(placeId,countryCode,{country_name:countryName,state,local_government_area:lga,town,street,address_formatted:formatted,location_lat:body?.location_lat,location_lon:body?.location_lon});
    if(!validAge(dob,10))return json({error:"You must be older than 10 years. Enter a valid date of birth."},400);
    if(phone&&!/^\+[1-9]\d{7,14}$/.test(phone))return json({error:"Enter your optional phone in international format, or leave it blank."},400);
    if(body?.terms_accepted!==true||!termsVersion)return json({error:"Accept the current Frnxup Terms and Conditions before continuing."},400);
    const admin=adminClient();
    if(!await registrationEnabled(admin))return json({error:"New Frnxup registrations are temporarily unavailable."},403);
    const settings=await getSettings(admin,["member_minimum_age","member_terms_current_version","member_terms_checksum","member_require_phone_on_signup","member_require_state_lga","member_require_town_street","member_require_verified_address"]);
    const minimum=Math.max(10,Math.min(99,Number(settings.member_minimum_age||10)));
    if(!validAge(dob,minimum))return json({error:`You must be older than ${minimum} years to join Frnxup.`},400);
    if(settings.member_terms_current_version&&termsVersion!==String(settings.member_terms_current_version))return json({error:"Frnxup's Terms and Conditions have been updated. Reload this page and accept the current version."},409);
    const expectedTermsChecksum=String(settings.member_terms_checksum||"a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66").trim().toLowerCase();
    const submittedTermsChecksum=clean(body?.terms_checksum,128).toLowerCase();
    if(!/^[a-f0-9]{64}$/.test(expectedTermsChecksum)||submittedTermsChecksum!==expectedTermsChecksum)return json({error:"The Frnxup legal documents have changed. Reload this page and accept the current Terms and Conditions."},409);
    if(settings.member_require_phone_on_signup===true&&!phone)return json({error:"A phone number is required by the current Frnxup registration settings."},400);
    if(settings.member_require_state_lga!==false&&(!state||!lga))return json({error:"State and local government/district are required."},400);
    if(settings.member_require_town_street!==false&&(!town||!street))return json({error:"Town and street are required."},400);
    if(settings.member_require_verified_address!==false&&(!placeId||provider!=="geoapify"||body?.location_verified!==true))return json({error:"Select a verified location suggestion."},400);
    if(await blocked(admin,"email",email)||await blocked(admin,"username",username))return json({error:"These registration details cannot be used to create a Frnxup account. Contact frnxup@gmail.com for assistance."},403);
    if(await checkExistingEmail(admin,email))return json({error:"An account may already exist with this email. Try logging in or use Forgot password."},409);
    if(await checkUsername(admin,username))return json({error:"That username is already taken. Choose another username."},409);
    const ipHash=await hmac(`ip:${clientIp(req)}`),since=new Date(Date.now()-60*60*1000).toISOString();
    const [emailCount,ipCount]=await Promise.all([countSince(admin,"email",email,since),countSince(admin,"ip_hash",ipHash,since)]);
    if(emailCount>=3||ipCount>=10)return json({error:"Too many verification attempts. Please wait before requesting another code."},429);
    const {data:last,error:lastError}=await admin.from("frnxup_secure_signup_challenges").select("created_at").eq("email",email).order("created_at",{ascending:false}).limit(1).maybeSingle();
    if(lastError)throw lastError;
    if(last&&Date.now()-new Date(last.created_at).getTime()<60000)return json({error:"Please wait 60 seconds before requesting another verification code."},429);
    const now=new Date().toISOString();
    await admin.from("frnxup_secure_signup_challenges").delete().lt("created_at",new Date(Date.now()-24*60*60*1000).toISOString());
    const {error:invalidateError}=await admin.from("frnxup_secure_signup_challenges").update({consumed_at:now,email_code_hash:"",ticket_hash:null}).eq("email",email).is("consumed_at",null);
    if(invalidateError)throw invalidateError;
    const code=randomDigits(),id=crypto.randomUUID();
    const registrationData={
      username,first_name:first,surname,other_name:other,birth_date:dob,country_code:trustedLocation.country_code,country_name:trustedLocation.country_name,
      state:trustedLocation.state,local_government_area:trustedLocation.local_government_area,town:trustedLocation.town,street:trustedLocation.street,address_formatted:trustedLocation.address_formatted,location_provider:trustedLocation.location_provider,location_place_id:trustedLocation.location_place_id,
      location_lat:trustedLocation.location_lat,location_lon:trustedLocation.location_lon,location_verified:true,contact_phone:phone||"",
      terms_accepted:true,terms_version:termsVersion,terms_accepted_at:now,terms_checksum:clean(body?.terms_checksum,128)
    };
    const {error:insertError}=await admin.from("frnxup_secure_signup_challenges").insert({id,email,username,registration_data,email_code_hash:await hmac(`signup-email:${id}:${code}`),ip_hash:ipHash,expires_at:new Date(Date.now()+10*60*1000).toISOString()});
    if(insertError)throw insertError;
    await sendEmailOtp(email,code);
    return json({ok:true,challenge_id:id,masked_email:email.replace(/^(.).+(@.*)$/,"$1••••$2")});
  }catch(error){console.error("signup-email-start error",error);return json({error:error?.message||"Frnxup could not start email verification. Please try again."},500);}
});
