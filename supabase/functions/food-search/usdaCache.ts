/**
 * The `food-search` function's decisions, kept apart from Deno and the database so they test
 * in Jest. No imports: Supabase deploys this folder on its own.
 */

export class FoodSearchRules {
  /** Matches what the app asks USDA for when it calls directly (a test checks). */
  static readonly DATA_TYPES = ['Foundation', 'SR Legacy', 'Survey (FNDDS)'];
  static readonly PAGE_SIZE = 15;
  static readonly QUERY_MIN = 2;
  static readonly QUERY_MAX = 100;
  static readonly FDC_ID_MAX = 99_999_999;
  static readonly BODY_MAX = 1000;
  /** USDA's data changes a few times a year. Rows are deleted at 90 days (the migration). */
  static readonly FRESH_MS = 30 * 86_400_000;
  /** Below USDA's limit of about 1,000 an hour for one key. */
  static readonly CALLS_PER_HOUR = 900;
  /** Shorter than the app's own 10 s, so a stale answer still reaches it. */
  static readonly UPSTREAM_TIMEOUT_MS = 7_000;
  /** The nutrients the app reads; the rest would only fill the database. */
  static readonly NUTRIENT_IDS = [1003, 1004, 1005, 1008, 1062, 1079, 2033, 2047, 2048];
  static readonly NUTRIENT_NUMBERS = ['203', '204', '205', '208', '268', '291', '293', '957', '958'];
}

export type FoodRequest = { query: string } | { fdcId: number };

export type Cached = { answer: unknown; fetchedAt: string };

export type Reply = { status: number; body: unknown };

export type Deps = {
  apiKey: string | undefined;
  read: (key: string) => Promise<Cached | null>;
  write: (key: string, answer: unknown) => Promise<void>;
  /** Counts one call to USDA; false once this hour's are used up. */
  claim: () => Promise<boolean>;
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  now: () => number;
};

/** Exactly `{ query }` or `{ fdcId }`, within bounds; anything else is null. */
export function parseRequest(text: string): FoodRequest | null {
  if (text.length > FoodSearchRules.BODY_MAX) return null;
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof body !== 'object' || body === null || Object.keys(body).length !== 1) return null;
  const { query, fdcId } = body as { query?: unknown; fdcId?: unknown };
  if (typeof query === 'string') {
    // One spelling per search, so "Apple " and "apple" share a cache row.
    const q = query
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\p{Cc}\s]+/gu, ' ')
      .trim();
    return q.length >= FoodSearchRules.QUERY_MIN && q.length <= FoodSearchRules.QUERY_MAX
      ? { query: q }
      : null;
  }
  return typeof fdcId === 'number' &&
    Number.isInteger(fdcId) &&
    fdcId > 0 &&
    fdcId <= FoodSearchRules.FDC_ID_MAX
    ? { fdcId }
    : null;
}

export const cacheKey = (r: FoodRequest) => ('query' in r ? `search:${r.query}` : `food:${r.fdcId}`);

/** The key goes in a header, so no URL or error message ever carries it. */
export function upstreamRequest(r: FoodRequest, apiKey: string): { url: string; init: RequestInit } {
  const headers = { Accept: 'application/json', 'X-Api-Key': apiKey };
  if ('fdcId' in r) {
    return { url: `https://api.nal.usda.gov/fdc/v1/food/${r.fdcId}`, init: { headers } };
  }
  return {
    url: 'https://api.nal.usda.gov/fdc/v1/foods/search',
    init: {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: r.query,
        dataType: FoodSearchRules.DATA_TYPES,
        pageSize: FoodSearchRules.PAGE_SIZE,
      }),
    },
  };
}

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

const pick = (from: Json, keys: string[]): Json =>
  Object.fromEntries(keys.filter((k) => from[k] !== undefined).map((k) => [k, from[k]]));

const list = (v: unknown): Json[] => (Array.isArray(v) ? v.filter(isObject) : []);

const MEASURE_KEYS = [
  'disseminationText',
  'modifier',
  'portionDescription',
  'gramWeight',
  'amount',
  'rank',
  'sequenceNumber',
  'measureUnit',
  'measureUnitName',
];

function trimFood(food: Json): Json {
  const out = pick(food, ['fdcId', 'description', 'dataType']);
  if (food.foodNutrients !== undefined) {
    out.foodNutrients = list(food.foodNutrients)
      .filter(
        (n) =>
          FoodSearchRules.NUTRIENT_IDS.includes(n.nutrientId as number) ||
          FoodSearchRules.NUTRIENT_NUMBERS.includes(String(n.nutrientNumber)),
      )
      .map((n) => pick(n, ['nutrientId', 'nutrientNumber', 'value', 'unitName']));
  }
  for (const key of ['foodMeasures', 'foodPortions']) {
    if (food[key] === undefined) continue;
    out[key] = list(food[key]).map((m) => {
      const measure = pick(m, MEASURE_KEYS);
      if (isObject(measure.measureUnit)) measure.measureUnit = pick(measure.measureUnit, ['name']);
      return measure;
    });
  }
  return out;
}

/** The part of USDA's answer the app reads, or null if it isn't the answer asked for. */
export function trimAnswer(r: FoodRequest, json: unknown): unknown {
  if (!isObject(json)) return null;
  if ('query' in r) return Array.isArray(json.foods) ? { foods: list(json.foods).map(trimFood) } : null;
  return json.fdcId === undefined ? null : trimFood(json);
}

async function askUsda(
  r: FoodRequest,
  deps: Deps,
): Promise<{ answer: unknown } | { failed: number }> {
  if (!deps.apiKey || !(await deps.claim())) return { failed: deps.apiKey ? 429 : 503 };
  const { url, init } = upstreamRequest(r, deps.apiKey);
  const res = await deps.fetch(url, {
    ...init,
    signal: AbortSignal.timeout(FoodSearchRules.UPSTREAM_TIMEOUT_MS),
  });
  // A food USDA no longer has: remembered as having no portions, so it isn't asked again.
  if (res.status === 404 && 'fdcId' in r) return { answer: { fdcId: r.fdcId, foodPortions: [] } };
  if (!res.ok) return { failed: res.status === 429 ? 429 : 502 };
  const answer = trimAnswer(r, await res.json());
  return answer === null ? { failed: 502 } : { answer };
}

/** A fresh cached answer, else USDA's, else a stale one. A failing `read` is thrown. */
export async function answerFood(r: FoodRequest, deps: Deps): Promise<Reply> {
  const key = cacheKey(r);
  const cached = await deps.read(key);
  if (cached && deps.now() - Date.parse(cached.fetchedAt) < FoodSearchRules.FRESH_MS) {
    return { status: 200, body: cached.answer };
  }

  // Anything thrown here (timeout, network, the counter) is one more way to have no answer.
  const result = await askUsda(r, deps).catch(() => ({ failed: 502 }));
  if ('answer' in result) {
    await deps.write(key, result.answer).catch(() => undefined);
    return { status: 200, body: result.answer };
  }
  if (cached) return { status: 200, body: cached.answer };
  return { status: result.failed, body: { error: 'Food search is unavailable' } };
}

/**
 * The key the function writes with: the project's `default` secret key, or the legacy
 * service-role key while the project has no secret keys yet.
 */
export function serverKey(secretKeys: string | undefined, serviceRoleKey: string | undefined): string {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(secretKeys ?? 'null');
  } catch {
    parsed = null;
  }
  const key = (parsed as { default?: unknown } | null)?.default;
  if (typeof key === 'string' && key) return key;
  if (serviceRoleKey) return serviceRoleKey;
  throw new Error('No server key: SUPABASE_SECRET_KEYS and SUPABASE_SERVICE_ROLE_KEY are both empty');
}
