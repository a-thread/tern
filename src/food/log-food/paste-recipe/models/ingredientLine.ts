export enum IngredientUnit {
  Cup = 'cup',
  Tbsp = 'tbsp',
  Tsp = 'tsp',
  FlOz = 'fl oz',
  Ml = 'ml',
  Litre = 'l',
  Gram = 'g',
  Kilo = 'kg',
  Ounce = 'oz',
  Pound = 'lb',
  Clove = 'clove',
  Slice = 'slice',
  Stick = 'stick',
  Stalk = 'stalk',
  Can = 'can',
  Block = 'block',
  Pinch = 'pinch',
}

export enum IngredientSize {
  Small = 'small',
  Medium = 'medium',
  Large = 'large',
}

export type IngredientLine = {
  /** As pasted, without its bullet. */
  text: string;
  /** Null when no single amount is written ("salt to taste", "2-3 carrots"). */
  quantity: number | null;
  unit: IngredientUnit | null;
  size: IngredientSize | null;
  /** What's left to search for. */
  food: string;
};

export class Words {
  // Repeats, as a website's checkbox follows its bullet: "* ▢ 5 cups".
  static readonly BULLET =
    /^\s*(?:(?:[-–*•·▢☐☑✓✔□○●◦]+|\[\s?x?\]|\d{1,2}[.)](?=\s))\s*)+/i;

  static readonly FRACTIONS: Record<string, string> = {
    '½': '1/2',
    '⅓': '1/3',
    '⅔': '2/3',
    '¼': '1/4',
    '¾': '3/4',
    '⅛': '1/8',
    '⅜': '3/8',
    '⅝': '5/8',
    '⅞': '7/8',
    '⅙': '1/6',
    '⅚': '5/6',
    '⅕': '1/5',
  };

  // English, Spanish and Portuguese together: a recipe needn't be in the app's language.
  // Longest spellings first, so "colher de chá" isn't read as something shorter.
  static readonly UNITS: [RegExp, IngredientUnit][] = [
    [
      /^(cups?|tazas?|x[ií]caras?( de ch[aá])?|ch[aá]venas?)/i,
      IngredientUnit.Cup,
    ],
    [
      /^(tablespoons?|tbsps?|tbs|cucharadas? soperas?|cucharadas?|cdas?|colher(es)? de sopa)/i,
      IngredientUnit.Tbsp,
    ],
    [
      /^(teaspoons?|tsps?|cucharaditas?|cdtas?|colher(es)? de ch[aá]|colherzinhas?)/i,
      IngredientUnit.Tsp,
    ],
    [/^(fl\.? ?oz|fluid ounces?)/i, IngredientUnit.FlOz],
    [/^(millilit(er|re)s?|mililitros?|ml)/i, IngredientUnit.Ml],
    [/^(lit(er|re)s?|litros?|l)/i, IngredientUnit.Litre],
    [/^(kilograms?|kilogramos?|quilos?|kilos?|kg)/i, IngredientUnit.Kilo],
    [/^(grams?|gramos?|gramas?|grs?|g)/i, IngredientUnit.Gram],
    [/^(ounces?|onzas?|on[cç]as?|oz)/i, IngredientUnit.Ounce],
    [/^(pounds?|libras?|lbs?)/i, IngredientUnit.Pound],
    [/^(cloves?|dientes?|dentes?)/i, IngredientUnit.Clove],
    [/^(slices?|rebanadas?|rodajas?|fatias?)/i, IngredientUnit.Slice],
    [/^(sticks?)/i, IngredientUnit.Stick],
    [/^(stalks?|ribs? of|talos?)/i, IngredientUnit.Stalk],
    [/^(cans?|tins?|latas?)/i, IngredientUnit.Can],
    [/^(blocks?( of)?|bloques?|blocos?)/i, IngredientUnit.Block],
    [/^(pinch(es)?|dash(es)?|pizcas?|pitadas?)/i, IngredientUnit.Pinch],
  ];

  static readonly SIZES: [RegExp, IngredientSize][] = [
    [/^(small|pequeñ[oa]s?|pequen[oa]s?)$/i, IngredientSize.Small],
    [/^(medium|median[oa]s?|m[eé]di[oa]s?)$/i, IngredientSize.Medium],
    [/^(large|big|grandes?)$/i, IngredientSize.Large],
  ];

  // How full the cup or spoon is, which comes before the unit.
  static readonly FILL = /^(heaped|heaping|level|rounded|scant)\s+/i;

  /** Words for the cut, state or kind, which the food can be found without. */
  static readonly DESCRIBING =
    /^(fresh|freshly|finely|roughly|thinly|frozen|dried|ground|ripe|packed|chopped|minced|diced|sliced|grated|shredded|crushed|drained|peeled|softened|melted|boneless|skinless|light|salted|unsalted|granulated|semisweet|semi-sweet|toasted|pure|fine|dark|baby|low-sodium|reduced-sodium|virgen|virgem|extra|extra-virgin|virgin|torn|dijon|old-fashioned|old|fashioned|shelf-stable|basmati|jasmine|fresc[oa]s?|picad[oa]s?|rallad[oa]s?|ralad[oa]s?)$/i;

  // "garlic cloves" and "celery sticks" name the unit after the food.
  static readonly TRAILING_UNIT: [RegExp, IngredientUnit][] = [
    [/^(garlic) cloves?$/i, IngredientUnit.Clove],
    [/^(celery) (?:sticks?|stalks?)$/i, IngredientUnit.Stalk],
  ];

  // "a pinch", "one onion": one, written as a word.
  static readonly ONE = /^(a|an|one|un|una|um|uma)\s+/i;

  static readonly COUNT_WORDS = ['two', 'three', 'four', 'five', 'six'];

  static readonly COUNT_WORD = /^(two|three|four|five|six)\b/i;

  // "c." is a cup, and a capital "T" a tablespoon.
  static readonly SHORT_CUP = /^([\d\/ .]+)c\.(?=\s)/i;

  static readonly SHORT_TBSP = /^([\d\/ .]+)T\.?(?=\s)/;

  // Read as the cups they hold.
  static readonly BIG_VOLUMES = /^(\d+)\s+(pint|quart)s?\b/i;

  // "1 x large egg": the x only counts.
  static readonly TIMES = /^(\d+)\s*[x×]\s+(?=\D)/i;

  // "200g/7oz": the same amount again in other units.
  static readonly ALSO =
    /^\s*\/\s*[\d.,\/]+\s*(fl\.? ?oz|ounces?|oz|pounds?|lbs?|kg|grams?|g|ml|cups?)\b\.?/i;

  // A packet of no stated size can't be measured, and isn't one of the food.
  static readonly CONTAINER =
    /^(packages?|pkgs?|packets?|bags?|box(es)?|containers?|jars?|bunch(es)?)\s+/i;

  // "hot or sweet sausage" offers two kinds of one food, not two foods.
  static readonly EITHER =
    /\b(hot|mild|sweet|spicy|red|white|green|yellow|fresh|frozen|light|dark|salted|unsalted) (or|o|ou) (?=\S+ )/i;

  // A link copied as Markdown, "[sumac](https://…)", is read as its words.
  static readonly LINK = /\[([^\]]*)\]\([^)]*\)/g;

  // What a recipe says about the food after naming it.
  static readonly ASIDE =
    /\s+(optional|(for|to) (garnish|serving|serve|topping|drizzling)\b.*|I (used|use|like|prefer)\b.*|plus\b.*|patted dry\b.*|cut (up )?(in|into)\b.*|from (about )?\d.*|para (decorar|servir)\b.*)$/i;

  // The cut written after the food, with no comma.
  static readonly TRAILING_CUT =
    /\s+(minced|chopped|diced|sliced|grated|crushed|peeled|melted|softened|florets|quartered|halved)$/i;

  static readonly UNMEASURED = /\b(to taste|as needed|al gusto|a gosto)\b/i;

  // "2 (14 oz) cans", "1 can (14 oz)", "2 x 400g tins": the size of each is what's measured.
  static readonly PACKAGED =
    /^(\d+)\s*(?:(?:cans?|tins?|jars?|packages?|pkgs?)\s*)?(?:\(\s*|[x×]\s*(?=\d)|(?<=\s)(?=\d+(?:\.\d+)?-))(\d+(?:\.\d+)?)[\s-]*(fl\.? ?oz|oz|ounces?|pounds?|lbs?|g|ml)\b\.?\s*\)?\s*(?:(?:cans?|tins?|jars?|packages?|pkgs?|blocks?)\s+)?/i;

  static readonly NUMBER = String.raw`(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)`;

  static readonly AMOUNT = new RegExp(
    `^${Words.NUMBER}(\\s*(?:-|–|to\\b|a\\b|o\\b|ou\\b|or\\b)\\s*${Words.NUMBER})?(?!\\d|[.,]\\d|-[a-z])\\s*`,
    'i',
  );

  // "1-1/2", "1 and 1/2" and "1 y 1/2" are one and a half, not a range.
  static readonly MIXED = /^(\d+)\s*(?:-|and\b|&|y\b|e\b)\s*(?=\d+\/\d)/i;
}

const unpacked = (text: string) =>
  text.replace(
    Words.PACKAGED,
    (_, count: string, size: string, unit: string) =>
      `${Number(count) * Number(size)} ${unit} `,
  );

/** `thousands`: whether "1.000" is a thousand, as only a count of grams or ml would be. */
function toNumber(text: string, thousands: boolean): number | null {
  const parts = text.trim().split(/\s+/);
  let total = 0;
  for (const part of parts) {
    const [top, bottom] = part.split('/');
    const plain =
      thousands && /^[1-9]\d{0,2}[.,]\d{3}$/.test(top)
        ? top.replace(/[.,]/, '')
        : top.replace(',', '.');
    total += bottom ? Number(top) / Number(bottom) : Number(plain);
  }
  return Number.isFinite(total) && total > 0 ? total : null;
}

/** The words naming the food: sizes noted and removed, and anything after its comma dropped. */
function foodWords(text: string) {
  let size: IngredientSize | null = null;
  const parts = text
    .replace(Words.UNMEASURED, ' ')
    .replace(Words.EITHER, '')
    // "milk or water" is read as the first of them.
    .replace(/\s(or|o|ou)\s.*$/i, '')
    .split(',')
    .map((part) =>
      part
        .trim()
        .replace(Words.ASIDE, '')
        .replace(Words.TRAILING_CUT, '')
        .replace(/^(of|de|do|da)\s+/i, '')
        .split(/\s+/)
        .filter((word) => {
          const known = Words.SIZES.find(([pattern]) => pattern.test(word));
          if (known) size = known[1];
          return !known && word !== '';
        }),
    );
  // "boneless, skinless chicken": a part that only describes isn't the food yet.
  const named = parts.find((words) =>
    words.some((word) => !Words.DESCRIBING.test(word)),
  );
  return { food: (named ?? []).join(' '), size: size as IngredientSize | null };
}

/** The unit `text` starts with, and what follows it. */
function leadingUnit(text: string) {
  for (const [pattern, unit] of Words.UNITS) {
    const found = pattern.exec(text);
    // A whole word only, so the "l" of "lemons" isn't litres.
    if (!found || /^\p{L}/u.test(text.slice(found[0].length))) continue;
    return { unit, rest: text.slice(found[0].length).replace(/^\./, '') };
  }
  return null;
}

export function parseIngredientLine(raw: string): IngredientLine {
  const text = raw
    .replace(Words.BULLET, '')
    .replace(Words.LINK, '$1')
    .trim()
    // "(2) 25-ounce jars": a bracketed count is still the count.
    .replace(/^\((\d+)\)/, '$1');
  let rest = unpacked(text.replace(/⁄/g, '/'))
    .replace(/[½⅓⅔¼¾⅛⅜⅝⅞⅙⅚⅕]/g, (f) => ` ${Words.FRACTIONS[f]} `)
    // Portuguese brackets the spoon: "colher (sopa)".
    .replace(/\((sopa|ch[aá]|sobremesa)\)/gi, 'de $1')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(Words.MIXED, '$1 ')
    .replace(Words.ONE, '1 ')
    .replace(
      Words.COUNT_WORD,
      (word) => `${Words.COUNT_WORDS.indexOf(word.toLowerCase()) + 2}`,
    )
    .replace(Words.SHORT_CUP, '$1cup')
    .replace(Words.SHORT_TBSP, '$1tbsp')
    .replace(
      Words.BIG_VOLUMES,
      (_, n: string, size: string) =>
        `${Number(n) * (size.toLowerCase() === 'pint' ? 2 : 4)} cups`,
    )
    .replace(Words.TIMES, '$1 ');

  let quantity: number | null = null;
  let unit: IngredientUnit | null = null;
  let size: IngredientSize | null = null;
  const amount = Words.AMOUNT.exec(rest);
  if (amount) {
    rest = rest.slice(amount[0].length).replace(Words.FILL, '');
    // "2 large cloves": the size sits between the number and the unit.
    const [first, ...after] = rest.split(' ');
    const sized = Words.SIZES.find(([pattern]) => pattern.test(first));
    if (sized) {
      size = sized[1];
      rest = after.join(' ');
    }
    const found = leadingUnit(rest);
    if (found) ({ unit, rest } = found);
    const small = unit === IngredientUnit.Gram || unit === IngredientUnit.Ml;
    quantity = amount[2] ? null : toNumber(amount[1], small);
    rest = rest.replace(Words.ALSO, '').trim();
    if (!unit && Words.CONTAINER.test(rest)) {
      quantity = null;
      rest = rest.replace(Words.CONTAINER, '');
    }
  }

  const named = foodWords(rest.trim());
  let { food } = named;
  for (const [pattern, trailing] of Words.TRAILING_UNIT) {
    if (unit || !pattern.test(food)) continue;
    unit = trailing;
    food = food.replace(pattern, '$1');
  }
  return { text, quantity, unit, size: size ?? named.size, food };
}
