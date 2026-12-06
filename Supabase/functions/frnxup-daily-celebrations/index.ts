// Trusted hourly worker for Frnxup birthday and event greetings.
// Configure FRNXUP_CELEBRATION_CRON_SECRET as a Supabase Function secret.
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-frnxup-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response(JSON.stringify({ ok: false, error: 'Use POST.' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  const cronSecret = Deno.env.get('FRNXUP_CELEBRATION_CRON_SECRET');
  const suppliedSecret = req.headers.get('x-frnxup-cron-secret');
  if (!cronSecret || !suppliedSecret || suppliedSecret !== cronSecret) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized scheduler request.' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_SECRET_KEY');
  if (!supabaseUrl || !serviceKey) {
    return new Response(JSON.stringify({ ok: false, error: 'Supabase service credentials are not configured.' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  try {
    const result = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/process_frnxup_daily_celebrations`, {
      method: 'POST',
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
    const body = await result.text();
    return new Response(body || JSON.stringify({ ok: result.ok }), {
      status: result.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : 'Celebration job failed.' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
