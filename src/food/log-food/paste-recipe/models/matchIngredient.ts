import {
  aliasesOf,
  englishDetailOf,
  englishNameOf,
  searchCommonFoods,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import {
  amountOf,
  startingMeasure,
  type Measure,
} from '@/domain/food/models/measure';
import { keyWords, wordsOf } from '@/domain/food/models/foodQuery';
import { knownDensity, Volumes, VolumeUnit } from '@/domain/food/models/volume';
import { WeightUnit } from '@/domain/food/models/weight';
import type { Portion, SearchResult } from '@/domain/food/sources/searchResult';
import {
  LineProblem,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import type { SavedMealItem } from '@/domain/saved-meals/models/savedMeals';
import type { Units } from '@shared/utils/units';
import {
  IngredientSize,
  IngredientUnit,
  Words,
  type IngredientLine,
} from './ingredientLine';

class Matching {
  static readonly COOKED = /\b(cooked|boiled|cocid[oa]s?|cozid[oa]s?)\b/i;

  static readonly CANDIDATES = 25;

  // Recipe words the list files under another name. Kept here so food search isn't changed.
  static readonly RENAMED: [RegExp, string][] = [
    // The whole food only: "macaroni and cheese" isn't plain pasta.
    [
      /^(?:(?:dried|dry) )?(?:penne|macaroni|fusilli|rigatoni|farfalle|linguine|fettuccine)(?: pasta)?$/i,
      'pasta',
    ],
    // "Green pepper" alone is listed only cooked.
    [/^(red|green|yellow|orange) peppers?$/i, '$1 bell pepper'],
    // "Trigo" alone would also find buckwheat, "trigo-sarraceno".
    [/\b(harina|farinha) de trigo\b/i, '$1'],
    // "White" alone would find powdered sugar.
    [/\b(?:(?:granulated|white) )+sugar\b/i, 'sugar'],
    // The list has no crushed tomatoes, and would offer scalloped ones.
    [/\bcrushed tomatoes\b/i, 'diced tomatoes'],
    // The flakes, not the vegetable.
    [/^crushed red pepper( flakes)?$/i, 'red pepper flakes'],
    [/^(boneless )?pork (butt|shoulder)$/i, 'pork'],
    [/\b(red|green|brown) lentils\b/i, 'lentils'],
    [/^marinara( sauce)?$/i, 'spaghetti sauce'],
    // "Raw cashews" alone finds an entry listed only by the serving.
    [/^raw cashews$/i, 'cashews'],
    [/^lasagn[ae] (noodles?|sheets?)\b.*$/i, 'pasta'],
    [/\bcrab ?meat\b/i, 'crab'],
    [/^(leche|leite) de coco$/i, 'coconut milk'],
    // Pasta shells, not the shellfish the word would find.
    [/^(pasta )?shells$/i, 'pasta'],
    [/\b(kosher|sea|flaky) salt\b/i, 'salt'],
    [/^(italian|globe|japanese|chinese) eggplants?$/i, 'eggplant'],
    [/\btahini paste\b/i, 'tahini'],
    [/\b(bread|cake|self[- ](?:rising|raising|rizing)) flour\b/i, 'flour'],
    [/\bicing sugar\b/i, 'powdered sugar'],
    [/\b(caster|castor|superfine) sugar\b/i, 'sugar'],
    [/\b(heavy )?whipping cream\b/i, 'heavy cream'],
    [/^(sweet |smoked |hot )?paprika$/i, 'spices paprika'],
    [/\b(apple )?cider vinegar\b/i, 'vinegar cider'],
    [/\bwhite vinegar\b/i, 'vinegar distilled'],
    [/^hot sauce$/i, 'hot pepper sauce'],
    // Otherwise a stuffed pepper, and a veggie burger.
    [
      /^(?:(?:fresh|diced|chopped|sliced|minced) )*jalape[nñ]os?( peppers?)?$/i,
      'jalapeno peppers',
    ],
    [/^(ham)?burger (buns?|rolls?)$/i, 'roll white hamburger bun'],
    [/\b(sweet|hot|mild|spicy) italian sausage\b/i, 'italian sausage'],
    // Neither is measured, so the salt is offered rather than nothing.
    [
      /^(?:(?:kosher|sea|flaky) )?salt (and|&) (freshly )?(ground )?(black )?pepper$/i,
      'salt',
    ],
    [/^((?:fresh|freshly|grated|minced) )*ginger$/i, 'ginger root'],
  ];

  // Not in the list, which would offer chili sauce or a full-size onion instead.
  static readonly UNLISTED =
    /^(tomato sauce|(green|spring) onions?|scallions?|fresh bread ?crumbs|salsa de tomate|molho de tomate|tomate frito|cebollas? verdes?|cebolinhas?|pimentón( dulce| picante)?|pan rallado|farinha de rosca|chocolate em pó|ice( cubes)?)$/i;

  // The list has these fresh only, at a fraction of the dried weight's calories.
  static readonly UNLISTED_DRIED =
    /\bdried (apricots?|cranberr(y|ies)|cherr(y|ies)|mango(es)?|blueberr(y|ies)|strawberr(y|ies)|apples?|bananas?|pineapple)\b/i;

  // A food that is another dish or a stand-in, unless the line names it.
  static readonly ADDED: [RegExp, RegExp][] = [
    [/\btea\b/i, /\b(tea|té|chá)(?!\p{L})/iu],
    [/\bjuice\b/i, /\b(juice|jugo|zumo|suco|sumo)\b/i],
    [/\bdressing\b/i, /\b(dressing|aderezo|molho)\b/i],
    [/\bcake\b/i, /\b(cake|pastel|tarta|torta|bolo)\b/i],
    [/\bcoffee\b/i, /\b(coffee|café)(?!\p{L})/iu],
    [/\biced\b/i, /\b(iced|helado|gelado)\b/i],
    [/\bshellfish\b/i, /\b(shellfish|mariscos?|frutos do mar)\b/i],
    [/\bimitation\b/i, /\b(imitation|imitación|imitação)(?!\p{L})/iu],
    [/\bstuffed\b/i, /\b(stuffed|rellen[oa]s?|rechead[oa]s?)\b/i],
    [/\bsandwich\b/i, /(sandwich|sándwich|sanduíche)/i],
    [/\bturkey\b/i, /\b(turkey|pavo|peru)\b/i],
    [/\bmeatless\b/i, /\b(meatless|vegetal|vegan[oa]?)\b/i],
  ];

  // Only coriander's leaves are listed, so a spoon of the seed has no match.
  static readonly UNLISTED_SPICE = /^(ground )?coriander$/i;

  // The kind a recipe means where the plain name is something else: the canned milk.
  static readonly PREFERRED: [RegExp, RegExp][] = [
    [/^(coconut milk|(leche|leite) de coco)$/i, /^raw$/],
    // Their plain entries are cooked weights.
    [/\b(lentils?|lentejas|lentilhas|quinoa|quinua)$/i, /^(raw|dry|uncooked)$/],
  ];

  // The list counts zucchini by the "squash".
  static readonly COUNTED_AS: Record<string, string> = { zucchini: 'squash' };

  static readonly COOKED_PORTION = /\bcooked\b/i;

  static readonly PINCH_TSP = 1 / 16;

  // A spoon or pinch of "pepper" is the spice, not the vegetable.
  static readonly SPICE_UNITS: (IngredientUnit | null)[] = [
    IngredientUnit.Tbsp,
    IngredientUnit.Tsp,
    IngredientUnit.Pinch,
  ];
}

function searchWords({ food, unit }: IngredientLine): string {
  if (/^pepper$/i.test(food) && Matching.SPICE_UNITS.includes(unit))
    return 'black pepper';
  return Matching.RENAMED.reduce(
    (words, [pattern, name]) => words.replace(pattern, name),
    food,
  );
}

/** The best match, then others of the same name: "Oats" comes listed raw, rolled and steel cut. */
function findFoods(
  index: CommonFoodIndex,
  food: string,
  said: string,
): SearchResult[] {
  const name = englishNameOf(index);
  const detail = englishDetailOf(index);
  const isAnother = (r: SearchResult) =>
    Matching.ADDED.some(
      ([added, asked]) =>
        added.test(`${name(r)} ${detail(r)}`) && !asked.test(said),
    );
  const plainer = food
    .split(' ')
    .filter((word) => !Words.DESCRIBING.test(word))
    .join(' ');
  const aliases = aliasesOf(index);
  // Its name must hold the first or last word typed: a match on the detail alone offers
  // buttered pretzels for "unsalted butter".
  const search = (query: string) => {
    const words = keyWords(query);
    const ends = [words[0], words[words.length - 1]];
    return searchCommonFoods(index, query, Matching.CANDIDATES).filter((r) => {
      const named = [r.name, ...aliases(r)].flatMap((name) => wordsOf(name));
      return (
        !isAnother(r) &&
        ends.some((end) => named.some((word) => word.startsWith(end)))
      );
    });
  };
  let found = search(food);
  // "Old fashioned oats" is listed only by the serving, so plain oats can measure a cup.
  const byServing = !found.some((r) =>
    r.portions?.some((p) => p.label !== 'serving'),
  );
  if (byServing && plainer !== food) found = [...found, ...search(plainer)];
  const kind = Matching.COOKED.test(said)
    ? undefined
    : Matching.PREFERRED.find(([name]) => name.test(food))?.[1];
  const preferred = (r: SearchResult) => Number(!!kind?.test(detail(r)));
  return found
    .filter((r) => r.name === found[0].name)
    .sort((a, b) => preferred(b) - preferred(a));
}

/** The portion that counts one of the food: "large egg", "medium carrot", "breast". */
function countedPortion(
  portions: Portion[],
  name: string,
  size: IngredientSize | null,
): Portion | undefined {
  const full = name
    .split(',')[0]
    .toLowerCase()
    .replace(/(oes|s)$/, (end) => (end === 'oes' ? 'o' : ''));
  const noun = full.slice(full.lastIndexOf(' ') + 1);
  // Recipes mean large eggs unless they say otherwise.
  const wanted =
    size ?? (noun === 'egg' ? IngredientSize.Large : IngredientSize.Medium);
  const labelled = (label: string) => portions.find((p) => p.label === label);
  // The list's whole squashes are mis-sized: a "medium" one of 11 g.
  if (noun === 'squash' && (labelled(`${wanted} squash`)?.grams ?? 0) < 50)
    return undefined;
  // Only a portion that counts the food itself, never a slice or a piece of it.
  return (
    [full, noun, Matching.COUNTED_AS[noun]]
      .map((word) => labelled(`${wanted} ${word}`))
      .find(Boolean) ?? (size ? undefined : labelled(noun))
  );
}

/** The amount in one of the food's own units, or null when it can't be told. */
function measureFor(
  line: IngredientLine,
  name: string,
  start: Measure,
): Measure | null {
  const { quantity, unit } = line;
  if (quantity === null) return null;
  // Quinoa's "cup, cooked" would count a dry cup as a third of what it is.
  const portions = Matching.COOKED.test(line.text)
    ? start.portions
    : start.portions.filter((p) => !Matching.COOKED_PORTION.test(p.label));
  const inUnit = (label: string | null, amount = quantity): Measure => ({
    ...start,
    unit: label,
    // Grams worked out from a spoon needn't show hundredths.
    quantity:
      label === null && amount >= 10
        ? Math.round(amount)
        : Math.round(amount * 100) / 100,
  });
  // "cup, chopped" when the line says chopped, else a plain cup, else the first kind of cup.
  const labelled = (word: string) => {
    const ofUnit = portions.filter((p) =>
      new RegExp(`^${word}s?\\b`).test(p.label),
    );
    const said = line.text.toLowerCase();
    return (
      ofUnit.find((p) => said.includes(p.label.split(', ')[1] ?? '\n')) ??
      ofUnit.find((p) => p.label === word) ??
      ofUnit[0]
    );
  };

  switch (unit) {
    case IngredientUnit.Gram:
      return inUnit(null);
    case IngredientUnit.Kilo:
      return inUnit(null, quantity * 1000);
    case IngredientUnit.Ounce:
      return inUnit(WeightUnit.Oz);
    case IngredientUnit.Pound:
      return inUnit(WeightUnit.Lb);
    case IngredientUnit.Clove:
    case IngredientUnit.Slice:
    case IngredientUnit.Stick:
    case IngredientUnit.Stalk:
    case IngredientUnit.Can:
    case IngredientUnit.Block: {
      const portion = labelled(unit);
      return portion ? inUnit(portion.label) : null;
    }
    case IngredientUnit.Pinch: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const spoon = labelled(IngredientUnit.Tsp);
      return spoon ? inUnit(spoon.label, quantity * Matching.PINCH_TSP) : null;
    }
    case IngredientUnit.FlOz:
      if (labelled(VolumeUnit.FlOz)) return inUnit(VolumeUnit.FlOz);
    // falls through: a food without fl oz is weighed by its density, as ml are
    case IngredientUnit.Ml:
    case IngredientUnit.Litre: {
      const perUnit = {
        [IngredientUnit.FlOz]: Volumes.ML_PER_FL_OZ,
        [IngredientUnit.Ml]: 1,
        [IngredientUnit.Litre]: 1000,
      };
      const ml = quantity * perUnit[unit];
      if (labelled(VolumeUnit.Ml)) return inUnit(VolumeUnit.Ml, ml);
      const density = knownDensity(portions);
      return density === null ? null : inUnit(null, ml * density);
    }
    case IngredientUnit.Cup:
    case IngredientUnit.Tbsp:
    case IngredientUnit.Tsp: {
      const portion = labelled(unit);
      if (portion) return inUnit(portion.label);
      const density = knownDensity(portions);
      return density === null
        ? null
        : inUnit(null, quantity * density * Volumes.HOUSEHOLD_ML[unit]);
    }
    case null: {
      const portion = countedPortion(portions, name, line.size);
      return portion ? inUnit(portion.label) : null;
    }
  }
}

export function matchIngredients(
  lines: IngredientLine[],
  index: CommonFoodIndex,
  { units, showTiers }: { units: Units; showTiers: boolean },
): { items: SavedMealItem[]; unread: UnreadLine[] } {
  const items: SavedMealItem[] = [];
  const unread: UnreadLine[] = [];
  // Portion labels are English, so foods are counted by their English names.
  const english = englishNameOf(index);
  const detail = englishDetailOf(index);
  for (const line of lines) {
    const words = searchWords(line);
    const plain = words
      .split(' ')
      .filter((word) => !Words.DESCRIBING.test(word))
      .join(' ');
    const found =
      !line.food ||
      Matching.UNLISTED.test(words) ||
      Matching.UNLISTED.test(plain) ||
      Matching.UNLISTED_DRIED.test(words) ||
      (Matching.UNLISTED_SPICE.test(words) &&
        Matching.SPICE_UNITS.includes(line.unit))
        ? []
        : findFoods(index, words, line.text);
    if (!found.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.NoMatch,
        query: line.food,
      });
      continue;
    }
    // Recipes list dry weights, so a cooked food would count far too little.
    const asWritten = Matching.COOKED.test(line.text)
      ? found
      : found.filter((r) => !Matching.COOKED.test(detail(r)));
    if (!asWritten.length) {
      unread.push({
        text: line.text,
        reason: LineProblem.OnlyCooked,
        result: found[0],
      });
      continue;
    }
    // Something counted ("1 zucchini") is bought raw, not pickled or canned.
    const raw = (r: SearchResult) => Number(/\braw\b/i.test(detail(r)));
    const ordered =
      line.unit === null
        ? [...asWritten].sort((a, b) => raw(b) - raw(a))
        : asWritten;
    const measured = ordered.map((result) => ({
      result,
      measure: measureFor(
        line,
        english(result),
        startingMeasure(result, 100, units),
      ),
    }));
    const { result, measure } = measured.find((m) => m.measure) ?? measured[0];
    if (!measure) {
      unread.push({ text: line.text, reason: LineProblem.NoAmount, result });
      continue;
    }
    // Food types are asked for, not guessed.
    if (showTiers && result.tier === null) {
      // Opens on the amount that was read.
      const { unit, quantity } = measure;
      unread.push({
        text: line.text,
        reason: LineProblem.NoType,
        result: { ...result, last: { unit, quantity } },
      });
      continue;
    }
    items.push({
      name: result.name,
      ...amountOf(measure),
      tier: result.tier ?? 1,
      tierOverridden: false,
      pastedLine: line.text,
    });
  }
  return { items, unread };
}
