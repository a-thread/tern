import { round1, toFiniteNumber } from '@shared/utils/number';
import { nounFor } from '../models/measure';
import type { Portion, SearchResult } from './searchResult';
import { FoodSource } from '../models/foodSource';
import { fiberField } from '../models/servings';
import { isFoodApiLogOn, logFoodApi, portionsText } from './foodApiLog';
import {
  requestUsdaFood,
  requestUsdaSearch,
  usdaAccess,
  type UsdaAccess,
} from './usdaRequest';

/**
 * USDA FoodData Central: everyday foods with household portions. Branded foods come from Open
 * Food Facts instead. Off without Supabase or EXPO_PUBLIC_USDA_API_KEY.
 */
class UsdaFields {
  static readonly MAX_PORTIONS = 8;
  // USDA identifies nutrients by id and by the older "nutrient number".
  // Foundation foods often report energy as an Atwater estimate instead of 1008.
  static readonly KCAL = {
    ids: [1008, 2047, 2048],
    numbers: ['208', '957', '958'],
  };
  static readonly PROTEIN = { ids: [1003], numbers: ['203'] };
  static readonly FAT = { ids: [1004], numbers: ['204'] };
  static readonly CARBS = { ids: [1005], numbers: ['205'] };
  // Newer Foundation foods report fiber only by the AOAC 2011.25 method (2033).
  static readonly FIBER = { ids: [1079, 2033], numbers: ['291', '293'] };
  static readonly KJ = { ids: [1062], numbers: ['268'] };
  // A size on its own says nothing: "1 large" is a large egg, not a large anything.
  static readonly SIZE_WORD =
    /^(small|medium|large|extra large|extra-large|jumbo|x-large)$/i;
  static readonly JUNK_LABEL = /^(undetermined|not specified|n\/?a|regular)$/i;
  // "Quantity not specified", NLEA and RACC all mean a usual serving.
  static readonly SERVING_LABEL =
    /^(serving\b.*|nlea serving|racc|quantity not specified|\d+\s+quantity not specified)$/i;
  // Unit names that aren't a unit to show: USDA's placeholder, and RACC (read as a serving).
  static readonly NOT_A_UNIT = /^(undetermined|racc)$/i;
  // Not amounts anyone measures: guideline figures, cooked yields, cubic inches, "over ice", and
  // ounces (every food already has weight).
  static readonly NOT_A_PORTION =
    /^guideline amount|\byields?\b|\bcubic inch|\bwith ice\b|^(oz|ounces?)\b/i;
}

export const isUsdaEnabled = () => {
  const { proxy, key } = usdaAccess();
  return Boolean(proxy || key);
};

/** A portion as USDA sends it: `foodMeasures` in search results, `foodPortions` in a food's details. */
export type UsdaMeasure = {
  disseminationText?: string;
  modifier?: string;
  portionDescription?: string;
  gramWeight?: number | string;
  amount?: number | string;
  rank?: number;
  /** A food's details order their portions by this instead of `rank`. */
  sequenceNumber?: number;
  measureUnit?: { name?: string };
  measureUnitName?: string;
};

export type UsdaNutrient = {
  nutrientId?: number;
  nutrientNumber?: string | number;
  value?: number | string;
  unitName?: string;
};

export type UsdaFood = {
  fdcId?: number;
  description?: string;
  /** "Foundation", "SR Legacy" or "Survey (FNDDS)". */
  dataType?: string;
  foodNutrients?: UsdaNutrient[];
  foodMeasures?: UsdaMeasure[];
  foodPortions?: UsdaMeasure[];
};

function nutrient(
  list: UsdaNutrient[],
  want: { ids: number[]; numbers: string[] },
): number | undefined {
  for (const id of want.ids) {
    const hit = list.find((n) => n.nutrientId === id);
    const v = toFiniteNumber(hit?.value);
    if (v !== undefined) return v;
  }
  for (const no of want.numbers) {
    const hit = list.find(
      (n) => n.nutrientNumber !== undefined && String(n.nutrientNumber) === no,
    );
    const v = toFiniteNumber(hit?.value);
    if (v !== undefined) return v;
  }
  return undefined;
}

/** Drops "NS"/"NFS" notes and shortens spoons ("tablespoon" → "tbsp"). */
const withoutNotes = (label: string) =>
  label
    .replace(/\s*\((nfs|no ice)\)/gi, '')
    .replace(/,?\s*\bNS as to [a-z ]+$/i, '')
    .replace(/,\s*NFS$/i, '')
    .replace(/^tablespoons?\b/i, 'tbsp')
    .replace(/^teaspoons?\b/i, 'tsp')
    .trim();

/** A leading quantity such as "1", "2", "0.5", "1/2" or "1 1/2", and what follows it. */
function splitLeadingAmount(
  text: string,
): { amount: number; rest: string } | null {
  const m = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)\s+(.+)$/.exec(text);
  if (!m) return null;
  const parts = m[1].split(/\s+/);
  const value = parts.reduce((sum, p) => {
    if (p.includes('/')) {
      const [a, b] = p.split('/').map(Number);
      return sum + (b ? a / b : 0);
    }
    return sum + Number(p);
  }, 0);
  return value > 0 ? { amount: value, rest: m[2].trim() } : null;
}

/**
 * Search results put the phrase in `disseminationText` (their `modifier` is a code, never
 * shown); details put the name in `modifier`. `noun` completes a bare size ("large egg").
 */
export function measureToPortion(
  m: UsdaMeasure,
  noun?: string | null,
): Portion | null {
  const grams = toFiniteNumber(m.gramWeight);
  if (grams === undefined || grams <= 0 || grams > 5000) return null;
  const unit = (m.measureUnit?.name ?? m.measureUnitName ?? '').trim();
  const modifier = (m.modifier ?? '').trim();
  const realUnit = unit && !UsdaFields.NOT_A_UNIT.test(unit) ? unit : '';

  const words = [
    m.portionDescription,
    /^\d+$/.test(modifier) ? undefined : modifier, // a bare number is a code, not a name
  ]
    .map((c) => (c ?? '').trim())
    .find((c) => c && !UsdaFields.JUNK_LABEL.test(c));

  // Foundation details split it: unit in `measureUnit`, cut in the words ("cup" + "chopped").
  let text = (m.disseminationText ?? '').trim();
  if (!text || UsdaFields.JUNK_LABEL.test(text)) {
    if (/^racc$/i.test(unit)) text = 'serving';
    else if (
      realUnit &&
      words &&
      !words.toLowerCase().startsWith(realUnit.toLowerCase())
    )
      text = `${realUnit}, ${words}`;
    else text = words ?? realUnit;
  }
  if (!text) return null;

  // "2 slices = 56 g" is one 28 g slice; without a quantity, `amount` says how many.
  const lead = splitLeadingAmount(text);
  const amount = lead ? lead.amount : (toFiniteNumber(m.amount) ?? 1);
  const named = withoutNotes(lead ? lead.rest : text);
  if (!named || UsdaFields.NOT_A_PORTION.test(named)) return null;
  const per = amount > 0 ? grams / amount : grams;
  if (UsdaFields.SERVING_LABEL.test(named))
    return { label: 'serving', grams: round1(per) };
  const label =
    noun && UsdaFields.SIZE_WORD.test(named)
      ? `${named.toLowerCase()} ${noun}`
      : named;
  return { label, grams: round1(per) };
}

/** Deduplicated; the usual serving goes last, and only if no portion already weighs the same. */
export function usdaPortions(f: UsdaFood): Portion[] {
  const noun = nounFor(f.description ?? '');
  const seen = new Set<string>();
  const portions: Portion[] = [];
  let serving: Portion | null = null;
  const order = (m: UsdaMeasure) => m.rank ?? m.sequenceNumber ?? 999;
  for (const m of [...(f.foodMeasures ?? []), ...(f.foodPortions ?? [])].sort(
    (a, b) => order(a) - order(b),
  )) {
    const p = measureToPortion(m, noun);
    if (!p) continue;
    if (p.label === 'serving') {
      serving ??= p;
      continue;
    }
    const key = `${p.label.toLowerCase()}|${p.grams}`;
    if (!seen.has(key) && portions.length < UsdaFields.MAX_PORTIONS) {
      seen.add(key);
      portions.push(p);
    }
  }
  const s = serving;
  if (s && !portions.some((p) => Math.abs(p.grams - s.grams) < 1))
    portions.push(s);
  return portions;
}

/** Per 100 g; null without a name or energy. No NOVA data, so the user picks the type. */
export function usdaFoodToResult(f: UsdaFood): SearchResult | null {
  const name = (f.description ?? '').trim();
  if (!name || f.fdcId === undefined) return null;

  const list = f.foodNutrients ?? [];
  const kj = nutrient(list, UsdaFields.KJ);
  const kcal =
    nutrient(list, UsdaFields.KCAL) ??
    (kj !== undefined ? kj / 4.184 : undefined);
  if (kcal === undefined || kcal < 0 || kcal > 950) return null;

  const portions = usdaPortions(f);

  return {
    id: `usda-${f.fdcId}`,
    name,
    servingLabel: '100 g',
    calories: Math.round(kcal),
    // USDA works carbs out "by difference", which can dip just below zero (-0.3 g for lamb).
    protein: round1(Math.max(nutrient(list, UsdaFields.PROTEIN) ?? 0, 0)),
    carbs: round1(Math.max(nutrient(list, UsdaFields.CARBS) ?? 0, 0)),
    fat: round1(Math.max(nutrient(list, UsdaFields.FAT) ?? 0, 0)),
    ...fiberField(nutrient(list, UsdaFields.FIBER)),
    tier: null,
    portions: portions.length ? portions : undefined,
    source: FoodSource.Usda,
  };
}

export function searchUsda(
  query: string,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  return searchUsdaWith(query, usdaAccess(), signal);
}

// Access passed in because Expo inlines EXPO_PUBLIC_* at build time, so tests can't vary it.
export async function searchUsdaWith(
  query: string,
  access: UsdaAccess,
  signal?: AbortSignal,
): Promise<SearchResult[]> {
  if (!access.proxy && !access.key) return [];
  const json = (await requestUsdaSearch(query, access, signal)) as {
    foods?: UsdaFood[];
  };
  const seen = new Set<string>();
  const out: SearchResult[] = [];
  const log: string[] = [];
  for (const food of json.foods ?? []) {
    const r = usdaFoodToResult(food);
    if (isFoodApiLogOn())
      log.push(
        `[${food.dataType ?? '?'}] ${food.description ?? '?'}${r ? '' : ' (dropped)'}\n` +
          `      sent: ${rawMeasuresText([...(food.foodMeasures ?? []), ...(food.foodPortions ?? [])])}\n` +
          `      kept: ${portionsText(r?.portions)}`,
      );
    if (r && !seen.has(r.id)) {
      seen.add(r.id);
      out.push(r);
    }
  }
  logFoodApi(`USDA search "${query.trim()}": ${out.length} foods`, log);
  return out;
}

/** Search omits portions for Foundation and SR Legacy foods, so they're fetched on open. */
export function getUsdaPortions(
  id: string,
  signal?: AbortSignal,
): Promise<Portion[]> {
  return getUsdaPortionsWith(id, usdaAccess(), signal);
}

export async function getUsdaPortionsWith(
  id: string,
  access: UsdaAccess,
  signal?: AbortSignal,
): Promise<Portion[]> {
  const fdcId = /^usda-(\d+)$/.exec(id)?.[1];
  if ((!access.proxy && !access.key) || !fdcId) return [];
  const food = (await requestUsdaFood(
    Number(fdcId),
    access,
    signal,
  )) as UsdaFood;
  const portions = usdaPortions(food);
  logFoodApi(`USDA details ${fdcId} "${food.description ?? '?'}"`, [
    `sent: ${rawMeasuresText(food.foodPortions ?? [])}`,
    `kept: ${portionsText(portions)}`,
  ]);
  return portions;
}

/** The measures as USDA wrote them, for the development log. */
const rawMeasuresText = (ms: UsdaMeasure[]) =>
  ms.length
    ? ms
        .map((m) => {
          const words =
            m.disseminationText ??
            [
              m.amount,
              m.measureUnit?.name ?? m.measureUnitName,
              m.modifier,
              m.portionDescription,
            ]
              .filter((w) => w !== undefined && w !== '')
              .join(' ');
          return `"${words}" = ${m.gramWeight} g`;
        })
        .join(', ')
    : 'none';
