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
function validAge(value:string,minAge:number){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const dob=new Date(`${value}T00:00:00Z`);if(!Number.isFinite(dob.getTime())||dob.toISOString().slice(0,10)!==value)return false;const today=new Date();let age=today.getUTCFullYear()-dob.getUTCFullYear();const birthdayPassed=today.getUTCMonth()>dob.getUTCMonth()||(today.getUTCMonth()===dob.getUTCMonth()&&today.getUTCDate()>=dob.getUTCDate());if(!birthdayPassed)age--;return age>minAge;}
async function blocked(admin:any,type:string,value:string){const hash=await sha256(value.toLowerCase());const {data,error}=await admin.from("banned_account_identities").select("identity_type").eq("identity_type",type).eq("identity_hash",hash).maybeSingle();if(error&&error.code!=="42P01")throw error;return !!data;}
async function checkExistingEmail(admin:any,email:string){const {data,error}=await admin.rpc("frnxup_signup_identity_exists",{p_email:email,p_phone:"__frnxup_email_only_signup__"});if(error)throw error;return !!data;}
async function checkUsername(admin:any,username:string){const {data,error}=await admin.from("profiles").select("id").eq("username",username).maybeSingle();if(error)throw error;return !!data;}
function clientIp(req:Request){return req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";}
async function countSince(admin:any,column:string,value:string,since:string){const {count,error}=await admin.from("frnxup_secure_signup_challenges").select("id",{count:"exact",head:true}).eq(column,value).gte("created_at",since);if(error)throw error;return count||0;}
function passwordOk(password:string,min:number,username:string,email:string){if(password.length<min||password.length>128)return false;if(!/[A-Z]/.test(password)||!/[a-z]/.test(password)||!/[0-9]/.test(password)||!/[^A-Za-z0-9]/.test(password))return false;const lower=password.toLowerCase();if(username&&lower.includes(username.toLowerCase()))return false;const local=email.split("@")[0].toLowerCase();if(local.length>=4&&lower.includes(local))return false;return true;}

Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return json({error:"Method not allowed."},405);
  try{
    const body=await req.json();const challengeId=clean(body?.challenge_id,64);const code=clean(body?.email_code,6);
    if(!/^[0-9a-f-]{36}$/i.test(challengeId)||!/^\d{6}$/.test(code))return json({error:"Enter the six-digit email code."},400);
    const admin=adminClient();
    const ticket=randomTicket(),now=new Date();
    const {data,error}=await admin.rpc("frnxup_verify_secure_signup_code",{
      p_challenge_id:challengeId,p_email_code_hash:await hmac(`signup-email:${challengeId}:${code}`),
      p_ticket_hash:await hmac(`signup-ticket:${ticket}`),p_now:now.toISOString(),p_ticket_expires_at:new Date(now.getTime()+10*60*1000).toISOString()
    });
    if(error)throw error;
    if(data!=="verified"){
      const messages={invalid:"This verification request is invalid or has already been used.",already_verified:"This email has already been verified. Continue to create the account.",expired:"This verification code has expired. Request a new code.",too_many:"Too many incorrect attempts. Request a new code.",incorrect:"That code is not correct. Check the email and try again."};
      if(data==="already_verified"){
        const {data:row,error:rowError}=await admin.from("frnxup_secure_signup_challenges").select("ticket_hash,ticket_expires_at").eq("id",challengeId).maybeSingle();
        if(rowError)throw rowError;
        if(row&&row.ticket_expires_at&&new Date(row.ticket_expires_at).getTime()>Date.now())return json({ok:true,already_verified:true,error:"Email already verified. Restart registration to receive a fresh secure ticket."},409);
      }
      return json({error:messages[data]||"Email verification failed. Request a new code."},data==="invalid"?404:400);
    }
    return json({ok:true,registration_ticket:ticket});
  }catch(error){console.error("signup-email-verify error",error);return json({error:error?.message||"Frnxup could not verify your email code."},500);}
});
