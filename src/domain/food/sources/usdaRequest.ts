import { FoodApiError, getJson } from './http';

/**
 * How USDA is reached: Tern's `food-search` function, which holds the key and caches the
 * answers, or USDA itself with a key built into the app. Not through the Supabase client:
 * a search must not carry who is signed in, and scripts import this in plain Node.
 */
export class UsdaApi {
  static readonly SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';
  static readonly DETAIL_URL = 'https://api.nal.usda.gov/fdc/v1/food';
  static readonly DATA_TYPES = ['Foundation', 'SR Legacy', 'Survey (FNDDS)'];
  static readonly PAGE_SIZE = 15;
  /** The function refuses anything longer. */
  static readonly QUERY_MAX = 100;
}

export type UsdaAccess = {
  proxy?: { url: string; anonKey: string };
  key?: string;
};

export function usdaAccessFrom(
  supabaseUrl: string | undefined,
  anonKey: string | undefined,
  key: string | undefined,
): UsdaAccess {
  // Origin only, as in `@shared/backend/supabase`.
  const origin = /^https?:\/\/[^/?#]+/.exec(supabaseUrl?.trim() ?? '')?.[0];
  return {
    proxy:
      origin && anonKey
        ? { url: `${origin}/functions/v1/food-search`, anonKey }
        : undefined,
    key: key || undefined,
  };
}

// Each name written out: Expo inlines EXPO_PUBLIC_* only where it sees it.
export const usdaAccess = () =>
  usdaAccessFrom(
    process.env.EXPO_PUBLIC_SUPABASE_URL,
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    process.env.EXPO_PUBLIC_USDA_API_KEY,
  );

/**
 * The function first, then the app's own key if the function is missing, unreachable or
 * broken. Not after a 400 or 429: those are answers. `{}` when there is nothing to ask.
 */
async function ask(
  access: UsdaAccess,
  body: { query: string } | { fdcId: number },
  direct: (key: string) => Promise<unknown>,
  signal?: AbortSignal,
): Promise<unknown> {
  const { proxy, key } = access;
  if (proxy) {
    try {
      return await getJson(
        proxy.url,
        signal,
        { apikey: proxy.anonKey, Authorization: `Bearer ${proxy.anonKey}` },
        body,
      );
    } catch (e) {
      if (!(e instanceof FoodApiError) || e.status === 400 || e.status === 429)
        throw e;
      // Not deployed yet and no key: USDA is off rather than failing on every search.
      if (!key && e.status === 404) return {};
      if (!key) throw e;
    }
  }
  return key ? direct(key) : {};
}

export function requestUsdaSearch(
  query: string,
  access: UsdaAccess,
  signal?: AbortSignal,
): Promise<unknown> {
  const q = query.trim().slice(0, UsdaApi.QUERY_MAX);
  return ask(
    access,
    { query: q },
    // POST: the GET returned 400 for long multi-word queries.
    (key) =>
      getJson(
        `${UsdaApi.SEARCH_URL}?api_key=${encodeURIComponent(key)}`,
        signal,
        {},
        { query: q, dataType: UsdaApi.DATA_TYPES, pageSize: UsdaApi.PAGE_SIZE },
      ),
    signal,
  );
}

export function requestUsdaFood(
  fdcId: number,
  access: UsdaAccess,
  signal?: AbortSignal,
): Promise<unknown> {
  return ask(
    access,
    { fdcId },
    (key) =>
      getJson(
        `${UsdaApi.DETAIL_URL}/${fdcId}?api_key=${encodeURIComponent(key)}`,
        signal,
      ),
    signal,
  );
}
