import { Contact } from '@shared/models/contact';
import { BarcodeStatus } from '../models/barcodeStatus';
import { Lang, Language } from '@shared/i18n/i18n';
import { accentsFor, restoreAccents } from './foodAccents';
import { round1, toFiniteNumber } from '@shared/utils/number';
import type { Tier } from '@/domain/food/models/foodEntry';
import { servingPortion } from '../models/servingText';
import { isVolumeAmount } from '@/domain/food/models/volume';
import { FoodApiError, getJson } from '@/domain/food/sources/http';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { FoodSource } from '@/domain/food/models/foodSource';
import { fiberField } from '@/domain/food/models/servings';
import { brandName, cleanFoodName } from '@/domain/food/models/foodName';
import {
  isFoodApiLogOn,
  logFoodApi,
  portionsText,
} from '@/domain/food/sources/foodApiLog';

/** ODbL data. OFF asks for a User-Agent and gentle searching (useFoodSearch debounces). */
class OpenFoodFactsApi {
  static readonly SEARCH_URL = 'https://search.openfoodfacts.org/search';
  static readonly PRODUCT_URL =
    'https://world.openfoodfacts.org/api/v2/product';
  static readonly FIELDS =
    'code,product_name,brands,quantity,serving_size,serving_quantity,nutriments,nova_group';
  static readonly USER_AGENT = `Tern/0.1 (${Contact.EMAIL})`;
  static readonly PAGE_SIZE = 25;
  // Search is a typing aid: past this, the rest of the list is more useful than waiting.
  static readonly SEARCH_TIMEOUT_MS = 6000;
}

export type OffProduct = {
  code?: string;
  product_name?: string;
  brands?: string | string[];
  /** The package size: "330 ml", "1 l", "200 g". */
  quantity?: string;
  serving_size?: string;
  serving_quantity?: number | string;
  nutriments?: Record<string, number | string | undefined>;
  nova_group?: number | string;
};

function firstBrand(brands: OffProduct['brands']): string | undefined {
  const first = Array.isArray(brands) ? brands[0] : brands?.split(',')[0];
  const trimmed = first?.trim();
  return trimmed ? brandName(trimmed) : undefined;
}

/** Null without a name or calories. Per 100 g; a declared gram serving becomes a portion. */
export function productToResult(p: OffProduct): SearchResult | null {
  const brand = firstBrand(p.brands);
  const name = cleanFoodName(p.product_name ?? '', brand);
  if (!name) return null;

  const n = p.nutriments ?? {};
  const kj =
    toFiniteNumber(n['energy-kj_100g']) ?? toFiniteNumber(n['energy_100g']);
  const kcal100 =
    toFiniteNumber(n['energy-kcal_100g']) ??
    (kj !== undefined ? kj / 4.184 : undefined);
  // No energy figure, or an impossible one (pure fat is ~900 kcal per 100 g).
  if (kcal100 === undefined || kcal100 < 0 || kcal100 > 950) return null;

  const grams = toFiniteNumber(p.serving_quantity);
  const portions =
    grams !== undefined && grams > 0 && grams <= 2000
      ? [servingPortion(p.serving_size, grams)]
      : undefined;

  const nova = toFiniteNumber(p.nova_group);
  const tier =
    nova !== undefined && [1, 2, 3, 4].includes(nova) ? (nova as Tier) : null;

  return {
    id: p.code ?? `${name}-${kcal100}`,
    name,
    brand,
    servingLabel: '100 g',
    calories: Math.round(kcal100),
    protein: round1(toFiniteNumber(n['proteins_100g']) ?? 0),
    carbs: round1(toFiniteNumber(n['carbohydrates_100g']) ?? 0),
    fat: round1(toFiniteNumber(n['fat_100g']) ?? 0),
    ...fiberField(toFiniteNumber(n['fiber_100g'])),
    tier,
    portions,
    liquid:
      isVolumeAmount(p.serving_size) || isVolumeAmount(p.quantity) || undefined,
    source: FoodSource.Off,
  };
}

/** What a product said about its serving, and the portions we made of it, for the development log. */
function productLogLine(p: OffProduct): string {
  const r = productToResult(p);
  return (
    `${p.product_name ?? '?'} | ${firstBrand(p.brands) ?? ''}${r ? '' : ' (dropped)'}\n` +
    `      sent: serving_size=${JSON.stringify(p.serving_size)} serving_quantity=${JSON.stringify(p.serving_quantity)} quantity=${JSON.stringify(p.quantity)}\n` +
    `      kept: ${portionsText(r?.portions)}`
  );
}

async function runSearch(
  q: string,
  lang: Lang,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  const url = `${OpenFoodFactsApi.SEARCH_URL}?q=${encodeURIComponent(q)}&page_size=${OpenFoodFactsApi.PAGE_SIZE}&langs=${lang}&fields=${OpenFoodFactsApi.FIELDS}`;
  const json = (await getJson(
    url,
    signal,
    { 'User-Agent': OpenFoodFactsApi.USER_AGENT },
    undefined,
    OpenFoodFactsApi.SEARCH_TIMEOUT_MS,
  )) as {
    hits?: OffProduct[];
  };
  // The same product is often listed under several barcodes; show it once.
  const seen = new Set<string>();
  const out: SearchResult[] = [];
  logFoodApi(
    `Open Food Facts search "${q}": ${json.hits?.length ?? 0} products`,
    isFoodApiLogOn() ? (json.hits ?? []).map(productLogLine) : [],
  );
  for (const hit of json.hits ?? []) {
    const r = productToResult(hit);
    if (!r) continue;
    const key = `${r.name}|${r.brand ?? ''}|${r.calories}`.toLowerCase();
    if (seen.has(r.id) || seen.has(key)) continue;
    seen.add(r.id);
    seen.add(key);
    out.push(r);
  }
  return out;
}

/**
 * Products in the app's language first, since OFF matches translations ("apple" finds "Pommes…");
 * missing accents are put back first. With none, `fallback` searches everything.
 */
export async function searchProducts(
  query: string,
  signal?: AbortSignal,
  { fallback = true }: { fallback?: boolean } = {},
): Promise<SearchResult[]> {
  const lang = Language.current;
  // Colons, quotes and brackets are search syntax; typed text mustn't change the filter.
  const typed = query
    .replace(/[:"()\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!typed) return [];
  const text =
    lang === Lang.En ? typed : restoreAccents(typed, accentsFor(lang));
  const own = await runSearch(`${text} lang:${lang}`, lang, signal);
  return own.length || !fallback ? own : runSearch(text, lang, signal);
}

export type BarcodeLookup =
  | { status: BarcodeStatus.Found; result: SearchResult }
  /** The product exists but has no calorie data, so it can't be logged as-is. */
  | { status: BarcodeStatus.NoNutrition; name: string }
  | { status: BarcodeStatus.NotFound };

/** Barcodes are 8–14 digits (EAN-8, UPC-A, EAN-13, ITF-14). */
export const isValidBarcode = (code: string) => /^\d{8,14}$/.test(code.trim());

export async function getProductByBarcode(
  code: string,
  signal?: AbortSignal,
): Promise<BarcodeLookup> {
  const clean = code.trim();
  if (!isValidBarcode(clean)) return { status: BarcodeStatus.NotFound };
  let json: { status?: number; product?: OffProduct };
  try {
    json = (await getJson(
      `${OpenFoodFactsApi.PRODUCT_URL}/${clean}.json?fields=${OpenFoodFactsApi.FIELDS}`,
      signal,
      { 'User-Agent': OpenFoodFactsApi.USER_AGENT },
    )) as typeof json;
  } catch (e) {
    // OFF answers some unknown barcodes with a 404 rather than status 0.
    if (e instanceof FoodApiError && e.status === 404)
      return { status: BarcodeStatus.NotFound };
    throw e;
  }
  let logLines: string[] = [];
  if (isFoodApiLogOn())
    logLines = json.product ? [productLogLine(json.product)] : ['not found'];
  logFoodApi(`Open Food Facts barcode ${clean}`, logLines);
  if (json.status === 0 || !json.product)
    return { status: BarcodeStatus.NotFound };
  const result = productToResult({
    ...json.product,
    code: json.product.code ?? clean,
  });
  if (result) return { status: BarcodeStatus.Found, result };
  const name = (json.product.product_name ?? '').trim();
  return name
    ? { status: BarcodeStatus.NoNutrition, name }
    : { status: BarcodeStatus.NotFound };
}

/** Search omits serving sizes, so they're fetched on open. */
export async function getProductPortions(
  code: string,
  signal?: AbortSignal,
): Promise<Pick<SearchResult, 'portions' | 'liquid'>> {
  const found = await getProductByBarcode(code, signal);
  if (found.status !== BarcodeStatus.Found) return {};
  return { portions: found.result.portions, liquid: found.result.liquid };
}
