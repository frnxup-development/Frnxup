// Issue short-lived TURN credentials for authenticated Frnxup voice/video calls.
// The TURN shared secret stays in Supabase Edge Function secrets and is never
// sent to the browser. Compatible with coturn's TURN REST API shared-secret mode.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
}

function jwtSubject(token: string): string | null {
  try {
    const encoded = token.split('.')[1];
    if (!encoded) return null;
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
    const payload = JSON.parse(atob(padded));
    return typeof payload.sub === 'string' && payload.sub ? payload.sub : null;
  } catch (_) {
    return null;
  }
}

async function hmacSha1Base64(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  const bytes = new Uint8Array(signature);
  let binary = '';
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const authorization = req.headers.get('Authorization') || '';
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) return json({ error: 'Sign in to Frnxup before requesting call credentials.' }, 401);
  // Supabase verifies the JWT before this function runs (verify_jwt = true).
  const userId = jwtSubject(tokenMatch[1]);
  if (!userId) return json({ error: 'The Frnxup session is invalid. Sign in again.' }, 401);

  const rawUrls = Deno.env.get('TURN_URLS') || '';
  const sharedSecret = Deno.env.get('TURN_SHARED_SECRET') || '';
  const urls = rawUrls.split(/[;,\s]+/).map(value => value.trim()).filter(value => /^turns?:/i.test(value));
  if (!urls.length || !sharedSecret) {
    return json({ configured: false, iceServers: [], message: 'TURN relay is not configured for this Frnxup project.' });
  }

  const requestedTtl = Number(Deno.env.get('TURN_CREDENTIAL_TTL_SECONDS') || 3600);
  const ttlSeconds = Number.isFinite(requestedTtl) ? Math.min(86400, Math.max(300, Math.floor(requestedTtl))) : 3600;
  const expiresAtSeconds = Math.floor(Date.now() / 1000) + ttlSeconds;
  const username = `${expiresAtSeconds}:${userId}`;

  try {
    const credential = await hmacSha1Base64(sharedSecret, username);
    return json({
      configured: true,
      expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
      iceServers: [{ urls: urls.length === 1 ? urls[0] : urls, username, credential }]
    });
  } catch (error) {
    console.error('[Frnxup TURN] Credential signing failed:', error instanceof Error ? error.message : 'unknown error');
    return json({ error: 'Frnxup could not prepare secure call relay credentials.' }, 500);
  }
});
