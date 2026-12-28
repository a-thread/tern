import { ozToMl } from '@shared/utils/units';
import type { Portion } from '../sources/searchResult';

/** Stored as portions like any other ("ml" = 1.03 g for milk), so volume is weight underneath. */
export enum VolumeUnit {
  Ml = 'ml',
  FlOz = 'fl oz',
}

/** How volumes step in a stepper, and the least one can log. */
export class VolumeSteps {
  static readonly ML_STEP = 10;

  static readonly ML_MIN = 5;

  static readonly FL_OZ_STEP = 1;

  static readonly FL_OZ_MIN = 0.5;
}

/** A cup or spoon ("cup", "cup, chopped", "tbsp"): measured in quarters, unlike things counted whole. */
export const isHouseholdVolume = (label: string) =>
  /^(cups?|tbsp|tsp|tablespoons?|teaspoons?)\b/i.test(label.trim());

export const isVolumeUnit = (unit: string | null): unit is VolumeUnit =>
  unit === VolumeUnit.Ml || unit === VolumeUnit.FlOz;

/** Whether a serving or package size is written as a volume, as Open Food Facts lists drinks. */
export const isVolumeAmount = (text: string | undefined) =>
  !!text && Volumes.VOLUME_AMOUNT.test(text);

/** The millilitres a portion label names ("cup", "2 tbsp"), or null if it isn't a volume. */
function mlOf(label: string): number | null {
  const m = /^(\d+(?:[.,]\d+)?)?\s*(.+)$/.exec(label.trim());
  if (!m) return null;
  const count = m[1] ? parseFloat(m[1].replace(',', '.')) : 1;
  const unit = Volumes.KNOWN_VOLUMES.find(([re]) => re.test(m[2].trim()));
  return unit && count > 0 ? unit[1] * count : null;
}

/** From the first known-volume portion; water's 1 g/ml when none or implausible. */
export function gramsPerMl(portions: Portion[]): number {
  for (const p of portions) {
    const ml = mlOf(p.label);
    if (ml === null) continue;
    const density = p.grams / ml;
    return density >= 0.5 && density <= 2 ? density : 1;
  }
  return 1;
}

/** The cup and spoons offered for foods whose weight per cup is known. */
export enum HouseholdVolume {
  Cup = 'cup',
  Tbsp = 'tbsp',
  Tsp = 'tsp',
}

export class Volumes {
  /** Words that make a food a drink (or close enough to pour). */
  static readonly LIQUID_WORDS =
    /\b(milk|juice|coffee|tea|water|soda|cola|beer|wine|drink|smoothie|kombucha|lemonade|broth|shake|nectar)\b/i;
  // Foods that share a drink's word but aren't poured: milk chocolate, a tea biscuit, water chestnuts.
  static readonly NOT_POURED =
    /\b(milk chocolate|bars?|cakes?|cookies?|biscuits?|bread|powder(ed)?|cereal|candy|crackers?|chips?|ice cream|chestnuts?|crisps?|dry)\b/i;
  static readonly ML_PER_FL_OZ = ozToMl(1);
  // Household volumes that say how dense a food is: a cup of milk weighs 244 g, so 1 ml is 1.03 g.
  static readonly KNOWN_VOLUMES: [RegExp, number][] = [
    [/^(ml|millilit(er|re)s?)$/i, 1],
    [/^(fl\.? ?oz|fluid ounces?)$/i, Volumes.ML_PER_FL_OZ],
    [/^cups?$/i, Volumes.ML_PER_FL_OZ * 8],
    [/^(tbsp|tablespoons?)$/i, Volumes.ML_PER_FL_OZ / 2],
    [/^(tsp|teaspoons?)$/i, Volumes.ML_PER_FL_OZ / 6],
    [/^(l|lit(er|re)s?)$/i, 1000],
  ];
  // A declared serving given in a volume ("330 ml", "1 l", "12 fl oz").
  static readonly VOLUME_AMOUNT = /\d\s*(ml|cl|dl|l|fl\.? ?oz)\b/i;
  static readonly HOUSEHOLD_ML: Record<HouseholdVolume, number> = {
    [HouseholdVolume.Cup]: Volumes.ML_PER_FL_OZ * 8,
    [HouseholdVolume.Tbsp]: Volumes.ML_PER_FL_OZ / 2,
    [HouseholdVolume.Tsp]: Volumes.ML_PER_FL_OZ / 6,
  };
  // A cup or spoon at the start of a label, however it goes on: "cup, chopped", "2 tbsp", "cup slices".
  static readonly HOUSEHOLD_LABEL: [RegExp, HouseholdVolume][] = [
    [/^(\d+(?:[.,]\d+)?\s*)?cups?\b/i, HouseholdVolume.Cup],
    [/^(\d+(?:[.,]\d+)?\s*)?(tbsp|tablespoons?)\b/i, HouseholdVolume.Tbsp],
    [/^(\d+(?:[.,]\d+)?\s*)?(tsp|teaspoons?)\b/i, HouseholdVolume.Tsp],
  ];
}

/** How dense a food can plausibly be, in g/ml: puffed cereal is about 0.1, honey 1.4. */
export class Density {
  static readonly MIN = 0.05;

  static readonly MAX = 2.5;
}

/** Which foods are measured by the spoon as well as the cup. */
export class SpoonedFoods {
  /** Plain "cream" so USDA's noun-first names ("Cream, sour") match too. */
  static readonly WORDS =
    /\b(oil|butter|honey|syrup|jam|jelly|mayonnaise|mayo|dressing|sauce|ketchup|mustard|sugar|salsa|hummus|spread|salt|spice|cinnamon|vinegar|creams?|powder)\b/i;

  /** Matches for those words that aren't spooned: ice cream, cream soda, sugar cookies. */
  static readonly EATEN_WHOLE =
    /\b(ice creams?|cream of|sodas?|cookies?|cakes?|cupcakes?|bars?|pies?|cereals?|shakes?|smoothies?|candy|candies|donuts?|doughnuts?|muffins?)\b/i;
}

/** Whether `name` is a food measured by the spoon: olive oil, peanut butter, sugar. */
export const isSpooned = (name: string) =>
  SpoonedFoods.WORDS.test(name) && !SpoonedFoods.EATEN_WHOLE.test(name);

/** The millilitres a cup or spoon label holds ("cup, chopped" is one cup), or null. */
function householdMl(label: string): number | null {
  const text = label.trim();
  for (const [re, unit] of Volumes.HOUSEHOLD_LABEL) {
    const m = re.exec(text);
    if (!m) continue;
    const count = m[1] ? parseFloat(m[1].replace(',', '.')) : 1;
    return count > 0 ? Volumes.HOUSEHOLD_ML[unit] * count : null;
  }
  return null;
}

/** From a real cup or spoon only; ml and fl oz are skipped as they may be water-weight guesses. */
export function knownDensity(portions: Portion[]): number | null {
  for (const p of portions) {
    const ml = householdMl(p.label);
    if (ml === null) continue;
    const density = p.grams / ml;
    return density >= Density.MIN && density <= Density.MAX ? density : null;
  }
  return null;
}

/** Adds a cup (and spoons for spooned foods) only when the food's own sizes give its density. */
export function withHouseholdVolumes(
  portions: Portion[],
  name: string,
): Portion[] {
  const spooned = isSpooned(name);
  const all = withAddedVolumes(portions, name);
  return spooned ? spoonsFirst(all) : all;
}

// Where a size goes for a spooned food: tbsp, then tsp, then its other sizes, then a cup.
const spoonRank = (label: string): number => {
  const unit = Volumes.HOUSEHOLD_LABEL.find(([re]) =>
    re.test(label.trim()),
  )?.[1];
  if (unit === HouseholdVolume.Tbsp) return 0;
  if (unit === HouseholdVolume.Tsp) return 1;
  if (unit === HouseholdVolume.Cup) return 3;
  return 2;
};

/** Oil and butter go by the spoon: spoons first, a cup last (a cup of oil is 216 g). */
function spoonsFirst(portions: Portion[]): Portion[] {
  const sorted = [...portions].sort(
    (a, b) => spoonRank(a.label) - spoonRank(b.label),
  );
  return sorted.every((p, i) => p === portions[i]) ? portions : sorted;
}

function withAddedVolumes(portions: Portion[], name: string): Portion[] {
  const density = knownDensity(portions);
  if (density === null) return portions;
  const has = (unit: HouseholdVolume) =>
    portions.some((p) =>
      Volumes.HOUSEHOLD_LABEL.some(
        ([re, u]) => u === unit && re.test(p.label.trim()),
      ),
    );
  const wanted = isSpooned(name)
    ? Object.values(HouseholdVolume)
    : [HouseholdVolume.Cup];
  const added = wanted
    .filter((unit) => !has(unit))
    .map((unit) => ({
      label: unit,
      grams: Math.round(density * Volumes.HOUSEHOLD_ML[unit] * 10) / 10,
    }));
  return added.length ? [...portions, ...added] : portions;
}

/** By the source's `hint`, an existing ml/fl oz size, or the name. */
export function isLiquid(
  name: string,
  portions: Portion[],
  hint?: boolean,
): boolean {
  if (hint) return true;
  if (portions.some((p) => isVolumeUnit(p.label))) return true;
  return Volumes.LIQUID_WORDS.test(name) && !Volumes.NOT_POURED.test(name);
}

/** Appends fl oz and ml for drinks; other foods are unchanged. */
export function withVolumes(
  portions: Portion[],
  name: string,
  hint?: boolean,
): Portion[] {
  if (!isLiquid(name, portions, hint)) return portions;
  const density = gramsPerMl(portions);
  const has = (unit: VolumeUnit) => portions.some((p) => p.label === unit);
  const added: Portion[] = [];
  if (!has(VolumeUnit.FlOz))
    added.push({
      label: VolumeUnit.FlOz,
      grams: Math.round(Volumes.ML_PER_FL_OZ * density * 10) / 10,
    });
  if (!has(VolumeUnit.Ml))
    added.push({
      label: VolumeUnit.Ml,
      grams: Math.round(density * 1000) / 1000,
    });
  return added.length ? [...portions, ...added] : portions;
}
