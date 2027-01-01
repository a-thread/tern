import { usdaFoodToResult, type UsdaMeasure } from '@/domain/food/sources/usda';
import type { CommonFood } from '@/domain/common-foods/models/commonFoods';
import { cleanPortionLabel, plainness, splitUsdaName } from '@/domain/common-foods/models/commonFoodName';
import { portionKind, typicalPortions } from '@/domain/common-foods/models/commonFoodPortions';
import { nounFor } from '@/domain/food/models/measure';
import { suggestTier } from '@/domain/common-foods/models/commonFoodTier';
import { normalizeText, wordsOf } from '@/domain/food/models/foodQuery';
import type { Tier } from '@/domain/food/models/foodEntry';
import type { Portion } from '@/domain/food/sources/searchResult';

/**
 * Turns USDA FoodData Central bulk downloads into the common-foods list.
 * Pure, so it can be tested; scripts/buildCommonFoods.ts does the file work.
 */

/** Which USDA data set a food came from. Survey (FNDDS) foods are foods as people eat them, so they win ties. */
export type BulkKind = 'fndds' | 'foundation' | 'sr';
const KIND_ORDER: Record<BulkKind, number> = { fndds: 0, foundation: 1, sr: 2 };

export type BulkFood = {
  fdcId?: number;
  description?: string;
  foodCategory?: { description?: string };
  wweiaFoodCategory?: { wweiaFoodCategoryDescription?: string };
  foodNutrients?: { nutrient?: { id?: number; number?: string; unitName?: string }; amount?: number }[];
  foodPortions?: (UsdaMeasure & { sequenceNumber?: number })[];
};

/**
 * A hand correction for one food, matched by its cleaned name, and by its
 * detail too when `matchDetail` is given (to pick one of several "Egg" rows).
 */
export type Override = {
  name: string;
  matchDetail?: string;
  rename?: string;
  detail?: string;
  /** Replaces the portions, e.g. every egg size, in the order to offer them (the first is the default). */
  portions?: Portion[];
  aliases?: string[];
  /** Lower is more common; overridden foods come before the rest. */
  rank?: number;
  tier?: Tier | null;
  exclude?: boolean;
  /**
   * Keep only the foods of this name that some override picked: "Egg" becomes
   * just the preparations listed, not every egg row USDA has (dried, frozen…).
   */
  onlyListed?: boolean;
};

export type Candidate = { kind: BulkKind; category: string; food: CommonFood };

const EXCLUDE = /\b(baby ?foods?|infant|toddler|formula|restaurant|fast foods?)\b/i;
// SR Legacy names brands in capitals ("KELLOGG'S"); packaged products come from Open Food Facts
// instead. "NFS" is USDA's "not further specified", the most everyday form of a food.
const BRANDED = /\b(?!NFS\b)[A-Z]{3,}(?:'S)?\b/;
// USDA has no other everyday cheese or pepperoni pizza.
const KEPT = /^Pizza(, cheese,| with pepperoni,) from restaurant or fast food, +medium crust$/;

export function bulkToCandidate(f: BulkFood | null, kind: BulkKind): Candidate | null {
  // The downloads have the odd null entry.
  if (!f) return null;
  const description = (f.description ?? '').trim();
  if (!description || f.fdcId === undefined) return null;
  const category = f.foodCategory?.description ?? f.wweiaFoodCategory?.wweiaFoodCategoryDescription ?? '';
  const excluded = EXCLUDE.test(description) && !KEPT.test(description);
  if (excluded || EXCLUDE.test(category) || BRANDED.test(description)) return null;

  const r = usdaFoodToResult({
    fdcId: f.fdcId,
    description,
    foodNutrients: (f.foodNutrients ?? []).filter(Boolean).map((n) => ({
      nutrientId: n.nutrient?.id,
      nutrientNumber: n.nutrient?.number,
      unitName: n.nutrient?.unitName,
      value: n.amount,
    })),
    foodPortions: (f.foodPortions ?? []).filter(Boolean).map((p) => ({ ...p, rank: p.rank ?? p.sequenceNumber })),
  });
  if (!r) return null;

  const { name, detail } = splitUsdaName(description);
  // Every portion for now; selectCommonFoods picks the typical ones once it can see
  // the same food's other USDA rows (their sizes too).
  const portions = (r.portions ?? [])
    .map((p) => ({ ...p, label: cleanPortionLabel(p.label) }))
    .filter((p) => p.label);
  return {
    kind,
    category,
    food: {
      id: `fdc-${f.fdcId}`,
      name,
      ...(detail ? { detail } : {}),
      kcal: r.calories,
      protein: r.protein,
      carbs: r.carbs,
      fat: r.fat,
      ...(r.fiber !== undefined ? { fiber: r.fiber } : {}),
      ...(portions.length ? { portions } : {}),
      rank: 0,
      tier: suggestTier(name, detail, category),
    },
  };
}

const wordCount = (s: string) => normalizeText(s).split(' ').filter(Boolean).length;
// Singular words, so "Apples, raw" and "Apple, raw" are the same food.
const sameText = (s: string) => wordsOf(s).join(' ');

class Varieties {
  // Wording that says how a food comes or that it's the usual one (channel catfish), not
  // which kind it is.
  static readonly NOT_A_KIND =
    /\b(raw|fresh|ripe|peeled|seeded|channel|cos or|(with|without) (skin|peel)|flesh and skin|all (commercial )?(varieties|areas|types)|mixed species|pink and red and white)\b/g;
  // USDA's two words for one thing.
  static readonly SAME: [RegExp, string][] = [
    [/\bbell\b/g, 'sweet'],
    [/\bfarm raised\b/g, 'farmed'],
    [/\bwild caught\b/g, 'wild'],
    [/\bbok choy\b/g, 'chinese'],
  ];
  // The kind a plain name means: its sizes are that kind's, and no other's.
  static readonly PLAIN: Record<string, string> = {
    cabbage: 'green',
    corn: 'sweet yellow',
    lettuce: 'iceberg',
    mushroom: 'white',
    peach: 'yellow',
    pepper: 'sweet',
    tomato: 'red',
  };
  // Kinds that are really another food, so the plain one's sizes don't fit them.
  static readonly APART: Record<string, string> = {
    avocado: 'florida',
    broccoli: 'chinese stalks flower',
    carrot: 'baby salad',
    cauliflower: 'green',
    guava: 'strawberry',
    onion: 'green sweet welsh spring scallions',
    pear: 'asian',
    persimmon: 'native',
    potato: 'skin',
    radish: 'oriental icicle',
    watermelon: 'rind',
  };
}

function kindWords(f: CommonFood): string[] {
  const detail = Varieties.SAME.reduce((d, [from, to]) => d.replace(from, to), (f.detail ?? '').toLowerCase());
  const words = wordsOf(detail.replace(Varieties.NOT_A_KIND, ' '));
  return words.length ? words : wordsOf(Varieties.PLAIN[wordsOf(f.name).join(' ')] ?? '');
}

/**
 * One food per name and detail, general and plain forms first,
 * hand overrides ranked on top, capped at `limit`.
 */
export function selectCommonFoods(
  candidates: Candidate[],
  overrides: Override[],
  limit = 3250,
): { foods: CommonFood[]; unmatched: string[] } {
  // How likely this is the food someone means. A single score rather than tie-breaks,
  // so the cap doesn't keep only one-word names.
  const commonness = (c: Candidate) =>
    KIND_ORDER[c.kind] * 2 + (wordCount(c.food.name) - 1) * 2 + plainness(c.food.detail);
  const sorted = [...candidates].sort(
    (a, b) =>
      commonness(a) - commonness(b) ||
      (a.food.detail ?? '').length - (b.food.detail ?? '').length,
  );
  // Raw rows of one food share sizes (only SR Legacy has the apple's). Cooked rows don't,
  // since "Bread" or "Potato" rows are different foods. A row lends only to rows of its
  // kind: a banana pepper's sizes don't fit a jalapeno, but a plain apple's fit a Fuji.
  const raw = (detail?: string) => /\braw\b/i.test(detail ?? '');
  const poolKey = (f: CommonFood) => sameText(f.name);
  const pool = new Map<string, { kind: string[]; items: Portion[] }[]>();
  for (const c of sorted) {
    if (!raw(c.food.detail)) continue;
    const items = (c.food.portions ?? []).filter((p) => {
      const k = portionKind(p.label);
      return k === 'size' || k === 'count';
    });
    const donor = { kind: kindWords(c.food), items };
    pool.set(poolKey(c.food), [...(pool.get(poolKey(c.food)) ?? []), donor]);
  }
  const borrowed = (f: CommonFood) => {
    if (!raw(f.detail)) return [];
    const kind = kindWords(f);
    const apart = wordsOf(Varieties.APART[poolKey(f)] ?? '').filter((w) => kind.includes(w));
    const fits = (pool.get(poolKey(f)) ?? [])
      .filter((donor) => donor.kind.every((w) => kind.includes(w)) && apart.every((w) => donor.kind.includes(w)))
      .sort((a, b) => b.kind.length - a.kind.length);
    // Sizes come from the closest kind that has any: a baby carrot's, not a carrot's "small".
    const sized = (items: Portion[]) => items.some((p) => portionKind(p.label) === 'size');
    const closest = fits.find((d) => sized(d.items))?.kind.length;
    return fits.flatMap((d) =>
      d.kind.length === closest ? d.items : d.items.filter((p) => portionKind(p.label) !== 'size'),
    );
  };

  const seen = new Set<string>();
  let foods = sorted
    .filter((c) => {
      const key = `${sameText(c.food.name)}|${sameText(c.food.detail ?? '')}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map((c) => {
      const portions = typicalPortions(
        [...(c.food.portions ?? []), ...borrowed(c.food)],
        c.food.name,
        nounFor(c.food.name),
      );
      return { ...c.food, portions: portions.length ? portions : undefined };
    });

  const unmatched: string[] = [];
  const ranked = new Map<string, number>();
  const picked = new Set<string>();
  const onlyListed = new Set(overrides.filter((o) => o.onlyListed).map((o) => sameText(o.name)));
  for (const o of overrides) {
    const i = foods.findIndex(
      (f) =>
        sameText(f.name) === sameText(o.name) &&
        (o.matchDetail === undefined || sameText(f.detail ?? '') === sameText(o.matchDetail)),
    );
    if (i < 0) {
      unmatched.push(o.matchDetail !== undefined ? `${o.name} (${o.matchDetail})` : o.name);
      continue;
    }
    if (o.exclude) {
      foods.splice(i, 1);
      continue;
    }
    const f = foods[i];
    foods[i] = {
      ...f,
      ...(o.rename ? { name: o.rename } : {}),
      // An empty detail removes it ("Scrambled egg" needs none).
      ...(o.detail !== undefined ? { detail: o.detail || undefined } : {}),
      ...(o.aliases ? { aliases: o.aliases } : {}),
      ...(o.portions ? { portions: o.portions } : {}),
      ...(o.tier !== undefined ? { tier: o.tier } : {}),
    };
    picked.add(f.id);
    if (o.rank !== undefined) ranked.set(f.id, o.rank);
  }
  foods = foods.filter((f) => picked.has(f.id) || !onlyListed.has(sameText(f.name)));

  foods = [
    ...foods.filter((f) => ranked.has(f.id)).sort((a, b) => ranked.get(a.id)! - ranked.get(b.id)!),
    ...foods.filter((f) => !ranked.has(f.id)),
  ]
    .slice(0, limit)
    .map((f, i) => ({ ...f, rank: i + 1 }));

  return { foods, unmatched };
}
