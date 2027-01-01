import type { Portion } from '../../food/sources/searchResult';
import { singular } from '../../food/models/measure';
import { isSpooned, Volumes } from '../../food/models/volume';

// Build-time portion picking; the first portion is the default.

export enum PortionKind {
  Size = 'size',
  Count = 'count',
  Volume = 'volume',
  Weight = 'weight',
}

class PortionRules {
  // Packaging, guidelines, brands and odd measures nobody logs by.
  static readonly JUNK =
    /\b(nlea|single serving|serving package|100 calorie|package|guideline|cubic inch|linear inch|as purchased|yields|bunch|quantity not specified|racc|school|box|pouch|envelope|microwavable|spaghettio'?s|dannon|cracker jack|without refuse|without skin and seeds|ns as to|pot)\b/i;
  static readonly SIZE =
    /^(extra small|small|medium|large|extra large|jumbo)\b/i;
  static readonly SIZE_ORDER = [
    'medium',
    'small',
    'large',
    'extra small',
    'extra large',
    'jumbo',
  ];
  static readonly VOLUME =
    /^(cups?|tbsp|tablespoons?|tsp|teaspoons?|fl oz|fluid ounces?|pint|quart)\b/i;
  static readonly SPOON = /^(tbsp|tablespoons?|tsp|teaspoons?)\b/i;
  static readonly WEIGHT = /^(oz|ounces?|g|grams?|lbs?|pounds?)\b/i;
  static readonly VOLUME_ORDER = [
    /^cup/i,
    /^(tbsp|tablespoon)/i,
    /^(tsp|teaspoon)/i,
    /^fl oz/i,
  ];
  // A single item named generically: "1 fruit" of an orange is "1 orange".
  static readonly GENERIC_ITEM =
    /^(fruit|berry|berries|whole|item|each|regular)$/i;
  // Below this, one item is too small to be the default ("1 blueberry"); a cup is.
  static readonly SMALL_ITEM_GRAMS = 30;
  static readonly OUNCE_FIRST =
    /\b(cheese|almonds?|walnuts?|cashews?|pecans?|pistachios?|peanuts|hazelnuts?|macadamias?|nuts|seeds|ground beef|ground turkey|salmon|tuna|cod|tilapia|fish|shrimp|steak)\b/i;
  static readonly MEAT = /\b(beef|pork|lamb|chicken|turkey|veal|duck)\b/i;
  static readonly OUNCE: Portion = { label: 'oz', grams: 28.35 };
  static readonly SERVED = /^(glass|can|bottle|can or bottle|mug)$/i;
  // Heavier than this, "one whole" is a thing you share, not a serving.
  static readonly WHOLE_MAX_GRAMS = 400;
}

export function portionKind(label: string): PortionKind {
  if (PortionRules.SIZE.test(label)) return PortionKind.Size;
  if (PortionRules.VOLUME.test(label)) return PortionKind.Volume;
  if (PortionRules.WEIGHT.test(label)) return PortionKind.Weight;
  return PortionKind.Count;
}

/** Null to drop it. "large (8" long)" → "large", "medium" → "medium apple", "berries" → "berry". */
export function tidyPortionLabel(
  label: string,
  noun: string | null,
): string | null {
  if (PortionRules.JUNK.test(label)) return null;
  let l = label
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .trim()
    .toLowerCase();
  // A bare dimension ('2-7/8" dia') names nothing.
  if (!l || /^[\d"]/.test(l)) return null;
  // "oz, cooked" is an ounce like any other.
  if (PortionRules.WEIGHT.test(l)) l = l.split(',')[0].trim();
  if (l === 'wedge or slice') l = 'slice or wedge';
  if (noun) {
    // "potato medium" is a "medium potato".
    const [first, size] = l.split(' ');
    if (
      l === `${first} ${size}` &&
      first === noun &&
      PortionRules.SIZE.test(size)
    )
      l = `${size} ${noun}`;
    const rest = l.replace(PortionRules.SIZE, '').trim();
    if (
      PortionRules.SIZE.test(l) &&
      (rest === '' || PortionRules.GENERIC_ITEM.test(rest))
    )
      l = `${PortionRules.SIZE.exec(l)![1]} ${noun}`;
    else if (PortionRules.GENERIC_ITEM.test(l)) l = noun;
  }
  return portionKind(l) === 'count' && !/\s/.test(l) ? singular(l) : l;
}

const sizeRank = (label: string) => {
  const word = PortionRules.SIZE.exec(label)?.[1]?.toLowerCase() ?? '';
  const i = PortionRules.SIZE_ORDER.indexOf(word);
  return i < 0 ? PortionRules.SIZE_ORDER.length : i;
};
const volumeRank = (label: string, spoonFirst: boolean) => {
  const i = PortionRules.VOLUME_ORDER.findIndex((re) => re.test(label));
  const base = i < 0 ? PortionRules.VOLUME_ORDER.length : i;
  // Plain "cup" before "cup, sliced"; spoons before cups for oils and spreads.
  return (
    (spoonFirst && PortionRules.SPOON.test(label) ? -1 : base) * 100 +
    label.length
  );
};

export function typicalPortions(
  portions: Portion[],
  foodName: string,
  noun: string | null,
  max = 6,
): Portion[] {
  const seen = new Set<string>();
  const tidy: Portion[] = [];
  for (const p of portions) {
    const label = tidyPortionLabel(p.label, noun);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    // An ounce is an ounce: USDA's "1 oz raw" of bacon weighs 8 g once cooked.
    tidy.push({
      label,
      grams: label === 'oz' ? PortionRules.OUNCE.grams : p.grams,
    });
  }
  // "Serving" is the dataset's reference amount: only worth offering when it's all there is.
  const real = tidy.filter((p) => p.label !== 'serving');
  const list = real.length ? real : tidy;

  const liquid = Volumes.LIQUID_WORDS.test(foodName);
  const spooned = isSpooned(foodName);
  const ounceFirst = PortionRules.OUNCE_FIRST.test(foodName);
  const meat = PortionRules.MEAT.test(foodName);

  // The whole thing ("avocado", a chicken "breast") before its pieces ("slice"), as long as
  // it's a single serving: a whole 900 g pineapple isn't what anyone means by one.
  const cut = noun?.split(' ').pop() ?? null;
  const isWhole = (p: Portion) =>
    (p.label === noun || p.label === cut) &&
    p.grams <= PortionRules.WHOLE_MAX_GRAMS;

  const of = (k: PortionKind) => list.filter((p) => portionKind(p.label) === k);
  const sizes = of(PortionKind.Size).sort(
    (a, b) => sizeRank(a.label) - sizeRank(b.label),
  );
  const counts = of(PortionKind.Count).sort(
    (a, b) => Number(isWhole(b)) - Number(isWhole(a)),
  );
  const volumes = of(PortionKind.Volume).sort(
    (a, b) => volumeRank(a.label, spooned) - volumeRank(b.label, spooned),
  );
  const weights = of(PortionKind.Weight);
  if ((ounceFirst || meat) && !weights.some((w) => w.label === 'oz'))
    weights.unshift(PortionRules.OUNCE);
  // Drinks are logged by the cup: eight fluid ounces when USDA only gives one.
  const flOz = volumes.find((v) => v.label === 'fl oz');
  if (liquid && flOz && !volumes.some((v) => /^cup/.test(v.label))) {
    volumes.unshift({
      label: 'cup',
      grams: Math.round(flOz.grams * 8 * 10) / 10,
    });
  }

  // A whole item is as typical as a medium one when there are no sizes.
  const whole = counts.find(isWhole);
  const typical = sizes[0] ?? whole ?? counts[0];
  // Slices (bacon, bread, cheese) are how people count even when each is light.
  const small =
    typical !== undefined &&
    typical.grams < PortionRules.SMALL_ITEM_GRAMS &&
    !/\bslice\b/.test(typical.label);
  // Drinks served in their own container: a glass of wine, a can of beer.
  const served = liquid
    ? counts.filter(
        (c) =>
          PortionRules.SERVED.test(c.label) &&
          c.grams <= PortionRules.WHOLE_MAX_GRAMS,
      )
    : [];

  let ordered: Portion[];
  if (ounceFirst) ordered = [...weights, ...sizes, ...counts, ...volumes];
  else if (meat) {
    // Sized cuts ("medium breast") and the whole cut ("breast") first, then ounces, then
    // slices and the rest.
    const cutSizes = sizes.filter((s) => cut !== null && s.label.endsWith(cut));
    const otherSizes = sizes.filter((s) => !cutSizes.includes(s));
    const rest = counts.filter((c) => c !== whole);
    ordered = [
      ...cutSizes,
      ...(whole ? [whole] : []),
      ...weights,
      ...otherSizes,
      ...rest,
      ...volumes,
    ];
  } else if (served.length)
    ordered = [
      ...served,
      ...volumes,
      ...sizes,
      ...counts.filter((c) => !served.includes(c)),
      ...weights,
    ];
  else if (liquid || spooned || small || !typical)
    ordered = [...volumes, ...sizes, ...counts, ...weights];
  else if (whole && !sizes.some((s) => /^medium\b/.test(s.label)))
    ordered = [
      whole,
      ...sizes,
      ...counts.filter((c) => c !== whole),
      ...volumes,
      ...weights,
    ];
  else ordered = [...sizes, ...counts, ...volumes, ...weights];
  // Nothing big enough to share leads the list: a whole pizza, a melon, a bottle of wine.
  const fits = ordered.filter((p) => p.grams <= PortionRules.WHOLE_MAX_GRAMS);
  const big = ordered.filter((p) => p.grams > PortionRules.WHOLE_MAX_GRAMS);
  return [...fits, ...big].slice(0, max);
}
