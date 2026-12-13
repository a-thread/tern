// The `food-search` Edge Function: asks USDA FoodData Central on the app's behalf, so the API
// key stays on the server and each answer is fetched once for everyone.
//
// Public on purpose (people without accounts search too). It takes only `{ query }` or
// `{ fdcId }`, and caps its own calls to USDA. Nothing about the caller is read or stored,
// and query text is never logged.
//
// Deploy with `supabase functions deploy food-search --no-verify-jwt`. Secret: USDA_API_KEY.
// See supabase/README.md, "Food search".

import { createClient } from 'npm:@supabase/supabase-js@2';
import { answerFood, FoodSearchRules, parseRequest, serverKey } from './usdaCache.ts';

const db = createClient(
  Deno.env.get('SUPABASE_URL')!,
  serverKey(Deno.env.get('SUPABASE_SECRET_KEYS'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')),
  { db: { schema: 'tern' }, auth: { persistSession: false } },
);

// Error codes only: a database message can quote the row, and so the query.
const failure = (what: string, code: string) => new Error(`${what} failed (${code})`);

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });

  try {
    const request = parseRequest(await req.text());
    if (!request) return new Response('Bad request', { status: 400 });

    const reply = await answerFood(request, {
      apiKey: Deno.env.get('USDA_API_KEY'),
      // Through a function, so the query travels in a body and stays out of the API's URL logs.
      read: async (key) => {
        const { data, error } = await db.rpc('read_food_cache', { p_key: key }).maybeSingle();
        if (error) throw failure('Cache read', error.code);
        const row = data as { answer: unknown; fetched_at: string } | null;
        return row && { answer: row.answer, fetchedAt: row.fetched_at };
      },
      write: async (key, answer) => {
        const { error } = await db
          .from('food_search_cache')
          .upsert({ key, answer, fetched_at: new Date().toISOString() });
        if (error) console.error(failure('Cache write', error.code).message);
      },
      claim: async () => {
        const { data, error } = await db.rpc('claim_usda_call', {
          p_limit: FoodSearchRules.CALLS_PER_HOUR,
        });
        if (error) console.error(failure('USDA call count', error.code).message);
        return data === true;
      },
      fetch,
      now: Date.now,
    });
    if (reply.status !== 200) console.warn(`food-search answered ${reply.status}`);
    return Response.json(reply.body, { status: reply.status });
  } catch (e) {
    console.error(e instanceof Error ? e.message : 'food-search failed');
    return new Response('Food search is unavailable', { status: 503 });
  }
});
