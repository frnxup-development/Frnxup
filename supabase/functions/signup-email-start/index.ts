import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

function serviceKey(): string {
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.default === "string" && parsed.default.trim()) return parsed.default.trim();
    } catch { /* try the standard secret names below */ }
  }
  return Deno.env.get("SUPABASE_SECRET_KEY")?.trim()
    || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim()
    || "";
}
function adminClient() {
  const url = Deno.env.get("SUPABASE_URL") || "";
  const key = serviceKey();
  if (!url || !key) throw new Error("Frnxup server configuration is incomplete.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
function clean(value: unknown, max = 254): string { return String(value ?? "").trim().slice(0, max); }
function validEmail(value: string): boolean { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 254; }
function validAge(value: string, minAge: number): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const dob = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(dob.getTime()) || dob.toISOString().slice(0, 10) !== value) return false;
  const today = new Date();
  const cutoff = new Date(Date.UTC(today.getUTCFullYear() - minAge, today.getUTCMonth(), today.getUTCDate()));
  return dob.getTime() < cutoff.getTime();
}
async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
async function getSettings(admin: any, keys: string[]) {
  const { data, error } = await admin.from("site_settings").select("key,value").in("key", keys);
  if (error) throw error;
  return Object.fromEntries((data || []).map((row: any) => [row.key, row.value]));
}
async function registrationEnabled(admin: any): Promise<boolean> {
  const settings = await getSettings(admin, ["registration_enabled", "maintenance_mode"]);
  return settings.registration_enabled !== false && settings.maintenance_mode !== true;
}
async function blocked(admin: any, type: string, value: string): Promise<boolean> {
  const hash = await sha256(value.toLowerCase());
  const { data, error } = await admin.from("banned_account_identities")
    .select("identity_type").eq("identity_type", type).eq("identity_hash", hash).maybeSingle();
  if (error && error.code !== "42P01") throw error;
  return !!data;
}
async function checkExistingEmail(admin: any, email: string): Promise<boolean> {
  const { data, error } = await admin.rpc("frnxup_signup_identity_exists", {
    p_email: email,
    p_phone: "__frnxup_email_only_signup__",
  });
  if (error) throw error;
  return !!data;
}
async function checkUsername(admin: any, username: string): Promise<boolean> {
  const { data, error } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (error) throw error;
  return !!data;
}
async function validateStaticLocation(admin: any, countryCode: string, stateCode: string, districtCode: string, townCode: string) {
  const { data: country, error: countryError } = await admin.from("frnxup_location_catalog")
    .select("item_code").eq("country_code", countryCode).eq("level", "country")
    .eq("parent_code", "WORLD").eq("item_code", countryCode).maybeSingle();
  if (countryError) throw countryError;
  if (!country) throw new Error("Choose a country from Frnxup's built-in list.");
  if (stateCode !== "OTHER") {
    const { data, error } = await admin.from("frnxup_location_catalog").select("item_code")
      .eq("country_code", countryCode).eq("level", "state").eq("parent_code", countryCode)
      .eq("item_code", stateCode).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("The selected state/region is not in Frnxup's offline catalogue.");
  }
  if (districtCode !== "OTHER") {
    const { data, error } = await admin.from("frnxup_location_catalog").select("item_code")
      .eq("country_code", countryCode).eq("level", "district").eq("parent_code", stateCode)
      .eq("item_code", districtCode).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("The selected district/local government is not in Frnxup's offline catalogue.");
  }
  if (townCode !== "OTHER") {
    const { data, error } = await admin.from("frnxup_location_catalog").select("item_code")
      .eq("country_code", countryCode).eq("level", "city").in("parent_code", [stateCode, countryCode])
      .eq("item_code", townCode).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("The selected town/city is not in Frnxup's offline catalogue.");
  }
}
function clientIp(req: Request): string {
  return req.headers.get("cf-connecting-ip")
    || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "unknown";
}
async function countSince(admin: any, column: string, value: string, since: string): Promise<number> {
  const { count, error } = await admin.from("frnxup_secure_signup_challenges")
    .select("id", { count: "exact", head: true }).eq(column, value).gte("created_at", since);
  if (error) throw error;
  return count || 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const body = await req.json();
    const email = clean(body?.email, 254).toLowerCase();
    const emailConfirmation = clean(body?.email_confirmation, 254).toLowerCase();
    const username = clean(body?.username, 24).replace(/^@/, "").toLowerCase();
    const first = clean(body?.first_name, 80);
    const surname = clean(body?.surname, 80);
    const other = clean(body?.other_name, 80);
    const dob = clean(body?.birth_date, 10);
    const countryCode = clean(body?.country_code, 2).toUpperCase();
    const countryName = clean(body?.country_name, 100);
    const state = clean(body?.state, 100);
    const lga = clean(body?.local_government_area, 120);
    const town = clean(body?.town, 120);
    const street = clean(body?.street, 180);
    const formatted = clean(body?.address_formatted, 500);
    const placeId = clean(body?.location_place_id, 500);
    const provider = clean(body?.location_provider, 40);
    const stateCode = clean(body?.state_code, 20);
    const districtCode = clean(body?.local_government_code, 80);
    const townCode = clean(body?.town_code, 80);
    const phone = clean(body?.phone_e164, 18);
    const termsVersion = clean(body?.terms_version, 80);

    if (!validEmail(email) || email !== emailConfirmation) return json({ error: "Enter a valid email address and confirm it exactly." }, 400);
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return json({ error: "Choose a username containing 3–24 letters, numbers or underscores." }, 400);
    if (!first || !surname) return json({ error: "First name and surname are required." }, 400);
    if (!/^[A-Z]{2}$/.test(countryCode) || !countryName) return json({ error: "Choose a valid country." }, 400);
    if (!state || !lga || !town) return json({ error: "Choose your state/region, district/local government and town/city." }, 400);
    if (!placeId || provider !== "frnxup-static-v1" || body?.location_verified !== true || !stateCode || !districtCode || !townCode) {
      return json({ error: "Choose your location from Frnxup's built-in dropdowns. No external location API is used." }, 400);
    }
    if (stateCode !== "OTHER" && !stateCode.startsWith(`${countryCode}-`)) return json({ error: "The selected state/region does not belong to the chosen country." }, 400);
    if (stateCode === "OTHER" && state.length < 2) return json({ error: "Enter your state/region." }, 400);
    if (districtCode === "OTHER" && lga.length < 2) return json({ error: "Enter your local government/district." }, 400);
    if (townCode === "OTHER" && town.length < 2) return json({ error: "Enter your town/city." }, 400);
    if (placeId !== [countryCode, stateCode, districtCode, townCode].join("|")) return json({ error: "Your selected location details do not match. Choose the dropdowns again." }, 400);
    if (!validAge(dob, 10)) return json({ error: "You must be older than 10 years. Enter a valid date of birth." }, 400);
    if (phone && !/^\+[1-9]\d{7,14}$/.test(phone)) return json({ error: "Enter your optional phone in international format, or leave it blank." }, 400);
    if (body?.terms_accepted !== true || !termsVersion) return json({ error: "Accept the current Frnxup Terms and Conditions before continuing." }, 400);

    const admin = adminClient();
    await validateStaticLocation(admin, countryCode, stateCode, districtCode, townCode);
    if (!await registrationEnabled(admin)) return json({ error: "New Frnxup registrations are temporarily unavailable." }, 403);

    const settings = await getSettings(admin, [
      "member_minimum_age", "member_terms_current_version", "member_terms_checksum",
      "member_require_phone_on_signup", "member_require_state_lga", "member_require_town_street",
    ]);
    const minimum = Math.max(10, Math.min(99, Number(settings.member_minimum_age || 10)));
    if (!validAge(dob, minimum)) return json({ error: `You must be older than ${minimum} years to join Frnxup.` }, 400);
    if (settings.member_terms_current_version && termsVersion !== String(settings.member_terms_current_version)) {
      return json({ error: "Frnxup's Terms and Conditions have been updated. Reload this page and accept the current version." }, 409);
    }
    const expectedChecksum = String(settings.member_terms_checksum || "a0c620bbedb9198715f036e38477a23a4cc93012a183f1d1ab67fbdabefeab66").trim().toLowerCase();
    const submittedChecksum = clean(body?.terms_checksum, 128).toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(expectedChecksum) || submittedChecksum !== expectedChecksum) {
      return json({ error: "The Frnxup legal documents have changed. Reload this page and accept the current Terms and Conditions." }, 409);
    }
    if (settings.member_require_phone_on_signup === true && !phone) return json({ error: "A phone number is required by the current Frnxup registration settings." }, 400);
    if (settings.member_require_state_lga !== false && (!state || !lga)) return json({ error: "State and local government/district are required." }, 400);
    if (settings.member_require_town_street !== false && !town) return json({ error: "Town or city is required." }, 400);
    if (await blocked(admin, "email", email) || await blocked(admin, "username", username)) {
      return json({ error: "These registration details cannot be used to create a Frnxup account. Contact Frnxup support for assistance." }, 403);
    }
    if (await checkExistingEmail(admin, email)) return json({ error: "An account may already exist with this email. Try logging in or use Forgot password." }, 409);
    if (await checkUsername(admin, username)) return json({ error: "That username is already taken. Choose another username." }, 409);

    // SHA-256 is used only for coarse rate limiting. No OTP signing secret is needed for email-link signup.
    const ipHash = await sha256(`frnxup-signup-ip-v1:${clientIp(req)}`);
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const [emailCount, ipCount] = await Promise.all([
      countSince(admin, "email", email, since),
      countSince(admin, "ip_hash", ipHash, since),
    ]);
    if (emailCount >= 3 || ipCount >= 10) return json({ error: "Too many registration attempts. Please wait before trying again." }, 429);

    const { data: last, error: lastError } = await admin.from("frnxup_secure_signup_challenges")
      .select("created_at").eq("email", email).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (lastError) throw lastError;
    if (last && Date.now() - new Date(last.created_at).getTime() < 60000) {
      return json({ error: "Please wait 60 seconds before requesting another confirmation link." }, 429);
    }

    const now = new Date().toISOString();
    const { error: cleanupError } = await admin.from("frnxup_secure_signup_challenges")
      .delete().lt("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
    if (cleanupError) throw cleanupError;
    const { error: invalidateError } = await admin.from("frnxup_secure_signup_challenges")
      .update({ consumed_at: now, email_code_hash: "" }).eq("email", email).is("consumed_at", null);
    if (invalidateError) throw invalidateError;

    const id = crypto.randomUUID();
    const registrationData = {
      username, first_name: first, surname, other_name: other, birth_date: dob,
      country_code: countryCode, country_name: countryName, state, local_government_area: lga, town, street,
      address_formatted: formatted || [street, town, lga, state, countryName].filter(Boolean).join(", "),
      location_provider: "frnxup-static-v1", location_place_id: placeId,
      state_code: stateCode, local_government_code: districtCode, town_code: townCode,
      location_lat: "", location_lon: "", location_verified: true, contact_phone: phone || "",
      terms_accepted: true, terms_version: termsVersion, terms_accepted_at: now,
      terms_checksum: expectedChecksum,
    };
    const { error: insertError } = await admin.from("frnxup_secure_signup_challenges").insert({
      id, email, username, registration_data: registrationData,
      email_code_hash: "supabase-email-link-v1", ip_hash: ipHash,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), attempts: 0,
    });
    if (insertError) throw insertError;
    return json({ ok: true, challenge_id: id, email, verification_method: "supabase_email_link" });
  } catch (error) {
    console.error("signup-email-start error", error);
    const message = error instanceof Error ? error.message : "Frnxup could not start registration. Please try again.";
    return json({ error: message }, 500);
  }
});
