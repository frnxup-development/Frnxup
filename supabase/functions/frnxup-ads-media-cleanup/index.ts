import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-frnxup-cleanup-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'POST required' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  const expectedSecret = Deno.env.get('FRNXUP_ADS_CLEANUP_SECRET');
  const suppliedSecret = req.headers.get('x-frnxup-cleanup-secret');
  if (!expectedSecret || !suppliedSecret || suppliedSecret !== expectedSecret) {
    return new Response(JSON.stringify({ error: 'Unauthorized cleanup request' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Supabase service configuration is missing' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const now = new Date().toISOString();
  const { data: queue, error: queueError } = await admin
    .from('ad_media_cleanup_queue')
    .select('id,storage_path')
    .eq('status', 'pending')
    .lte('delete_after', now)
    .order('delete_after', { ascending: true })
    .limit(100);

  if (queueError) return new Response(JSON.stringify({ error: queueError.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

  let removed = 0;
  let retained = 0;
  let failed = 0;
  const results: Array<{ path: string; status: string }> = [];

  for (const item of queue || []) {
    const path = String(item.storage_path || '');
    // Restrict deletion to the authenticated member's Ads subfolder paths only.
    if (!/^[0-9a-f-]{36}\/ads\/[A-Za-z0-9._-]+$/i.test(path)) {
      await admin.from('ad_media_cleanup_queue').update({ status: 'failed', last_error: 'Path is outside the supported Ads storage folder' }).eq('id', item.id);
      failed++;
      results.push({ path, status: 'failed-invalid-path' });
      continue;
    }

    const [creativeRef, postRef, postMediaRef] = await Promise.all([
      admin.from('ad_creatives').select('id').eq('media_path', path).limit(1),
      admin.from('posts').select('id').eq('media_path', path).limit(1),
      admin.from('post_media').select('post_id').eq('media_path', path).limit(1),
    ]);
    const referenceError = creativeRef.error || postRef.error || postMediaRef.error;
    if (referenceError) {
      await admin.from('ad_media_cleanup_queue').update({ delete_after: new Date(Date.now() + 7 * 86400000).toISOString(), last_error: referenceError.message }).eq('id', item.id);
      failed++;
      results.push({ path, status: 'deferred-query-error' });
      continue;
    }
    if ((creativeRef.data?.length || 0) + (postRef.data?.length || 0) + (postMediaRef.data?.length || 0) > 0) {
      await admin.from('ad_media_cleanup_queue').update({ delete_after: new Date(Date.now() + 30 * 86400000).toISOString(), last_error: null }).eq('id', item.id);
      retained++;
      results.push({ path, status: 'still-referenced' });
      continue;
    }

    const { error: removeError } = await admin.storage.from('frnxup-media').remove([path]);
    if (removeError) {
      await admin.from('ad_media_cleanup_queue').update({ delete_after: new Date(Date.now() + 7 * 86400000).toISOString(), last_error: removeError.message }).eq('id', item.id);
      failed++;
      results.push({ path, status: 'delete-failed' });
      continue;
    }

    await admin.from('ad_media_cleanup_queue').update({ status: 'processed', processed_at: new Date().toISOString(), last_error: null }).eq('id', item.id);
    removed++;
    results.push({ path, status: 'removed' });
  }

  return new Response(JSON.stringify({ ok: true, checked: (queue || []).length, removed, retained, failed, results }), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
