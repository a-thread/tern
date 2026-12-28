// The `plus` Edge Function: keeps tern.entitlements in step with RevenueCat.
//
// Two callers:
// - RevenueCat's webhook, sending the shared secret as its Authorization header. Any event
//   makes the function look up every account it names.
// - The app, with the signed-in user's token, when an account loads. RevenueCat doesn't
//   always send an event when a purchase made before sign-up is tied to the new account,
//   so the app asks for its own account to be looked up.
//
// Either way it asks RevenueCat for the current state rather than trusting the event,
// so events arriving late or out of order can't leave a wrong answer behind.
//
// Deploy with `supabase functions deploy plus --no-verify-jwt` (RevenueCat sends no JWT;
// the app's token is checked here). Secrets: REVENUECAT_WEBHOOK_SECRET and
// REVENUECAT_SECRET_KEY. SUPABASE_URL and SUPABASE_SECRET_KEYS (or, on older projects,
// SUPABASE_SERVICE_ROLE_KEY) are provided.

import { createClient } from 'npm:@supabase/supabase-js@2';
import { answerPlus, type PlusDeps } from './answer.ts';
import { serverKey } from './entitlement.ts';

const db = createClient(
  Deno.env.get('SUPABASE_URL')!,
  serverKey(Deno.env.get('SUPABASE_SECRET_KEYS'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')),
  { db: { schema: 'tern' }, auth: { persistSession: false } },
);

const deps: Omit<PlusDeps, 'webhookSecret'> = {
  subscriber: async (userId) => {
    const res = await fetch(
      `https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`,
      { headers: { Authorization: `Bearer ${Deno.env.get('REVENUECAT_SECRET_KEY')}` } },
    );
    if (!res.ok) throw new Error(`RevenueCat answered ${res.status} for ${userId}`);
    return await res.json();
  },
  userOf: async (token) => {
    const { data, error } = await db.auth.getUser(token);
    return { id: data.user?.id, error: error?.message };
  },
  source: async (userId) => {
    const { data, error } = await db
      .from('entitlements')
      .select('source')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    return data?.source ?? null;
  },
  expiry: async (userId) => {
    const { data, error } = await db
      .from('entitlements')
      .select('plus_expires_at')
      .eq('user_id', userId)
      .maybeSingle();
    return { row: data && { expiresAt: data.plus_expires_at }, error };
  },
  grant: async (userId, expiresAt) => {
    const { error } = await db.from('entitlements').upsert({
      user_id: userId,
      plus_expires_at: expiresAt,
      source: 'revenuecat',
      updated_at: new Date().toISOString(),
    });
    return error;
  },
  revoke: async (userId) => {
    const { error } = await db
      .from('entitlements')
      .delete()
      .eq('user_id', userId)
      .eq('source', 'revenuecat');
    if (error) throw error;
  },
};

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  try {
    const { status, body } = await answerPlus(req.headers.get('Authorization'), () => req.text(), {
      ...deps,
      webhookSecret: Deno.env.get('REVENUECAT_WEBHOOK_SECRET') ?? '',
    });
    return typeof body === 'string'
      ? new Response(body, { status })
      : Response.json(body, { status });
  } catch (e) {
    console.error(e);
    // A 5xx makes RevenueCat retry the webhook later.
    return new Response('Could not update Tern Plus', { status: 500 });
  }
});
