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
  /** Null when no amount is written ("salt to taste"). A range gives its middle. */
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
    [
      /^(slices?|strips?|rashers?|rebanadas?|rodajas?|fatias?)/i,
      IngredientUnit.Slice,
    ],
    [/^(sticks?)/i, IngredientUnit.Stick],
    [/^(stalks?|ribs?( of)?(?= celery)|talos?)/i, IngredientUnit.Stalk],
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
    /^(fresh|freshly|finely|roughly|thinly|frozen|dried|ground|ripe|packed|chopped|minced|diced|sliced|grated|shredded|crushed|drained|peeled|softened|melted|boneless|skinless|light|salted|unsalted|granulated|semisweet|semi-sweet|toasted|dry|very|chilled|julienned|shelled|generous|roughly-chopped|thick-cut|bone-in|store-bought|whole|unsweetened|jarred|stale|crusty|roasted|lightly|firmly|tightly|loosely|coarse|coarsely|flaky|flakey|cooking|organic|natural|creamy|good-quality|high-quality|pitted|medjool|lacinato|curly|flat-leaf|kashmiri|marcona|unbleached|uncooked|neutral|cracked|low-moisture|full-fat|lean|hot|cold|warm|lukewarm|boiling|sharp|organic|seasoned|pure|fine|dark|baby|low-sodium|reduced-sodium|shaved|brick|brick-style|freshly-grated|freshly-shredded|uncured|runny|real|refined|smooth|english|rainbow|quick-cooking|european-style|unsulphured|solid|blanched|juicy|blackstrap|warmed|well-stirred|day-old|double-concentrated|100%|virgen|virgem|extra|extra-virgin|virgin|torn|dijon|old-fashioned|old|fashioned|shelf-stable|basmati|jasmine|fresc[oa]s?|picad[oa]s?|rallad[oa]s?|ralad[oa]s?)$/i;

  // "garlic cloves" and "celery sticks" name the unit after the food.
  static readonly TRAILING_UNIT: [RegExp, IngredientUnit][] = [
    [/^(garlic) cloves?$/i, IngredientUnit.Clove],
    [/^(celery) (?:sticks?|stalks?|ribs?)$/i, IngredientUnit.Stalk],
  ];

  // "a pinch", "one onion": one, written as a word.
  static readonly ONE = /^(a|an|one|un|una|um|uma)\s+/i;

  static readonly COUNT_WORDS = ['two', 'three', 'four', 'five', 'six'];

  static readonly COUNT_WORD = /^(two|three|four|five|six)\b/i;

  // "c." is a cup, and a capital "T" a tablespoon.
  static readonly SHORT_CUP = /^([\d\/ .]+)c\.(?=\s)/i;

  static readonly SHORT_TBSP = /^([\d\/ .]+)T\.?(?=\s)/;

  // Read as the cups they hold.
  static readonly BIG_VOLUMES = /^(\d+(?: \d\/\d)?)\s+(pint|quart)s?\b/i;

  // "1 x large egg": the x only counts.
  static readonly TIMES = /^(\d+)\s*[x×]\s+(?=\D)/i;

  // "200g/7oz": the same amount again in other units.
  static readonly ALSO =
    /^\s*\/\s*[\d][\d.,\/]*(?:\s+\d\/\d)?(?:\s*(?:-|–|to)\s*[\d.,\/]+)?\s*(?:(fl\.? ?oz|ounces?|oz|pounds?|lbs?|kg|grams?|g|ml|cups?)\b\.?|(?=\s?[a-z]))/i;

  // A packet of no stated size can't be measured, and isn't one of the food.
  static readonly CONTAINER =
    /^(packages?|pkgs?|packets?|bags?|box(es)?|containers?|jars?|bunch(es)?)\s+/i;

  // "hot or sweet sausage" offers two kinds of one food, not two foods.
  static readonly EITHER =
    /\b(hot|mild|sweet|spicy|red|white|green|yellow|fresh|frozen|light|dark|salted|unsalted|cherry|grape|plum|sea|kosher) (or|o|ou) (?=\S+ )/i;

  // A link copied as Markdown, "[sumac](https://…)", is read as its words.
  static readonly LINK = /\[([^\]]*)\]\([^)]*\)/g;

  // What a recipe says about the food after naming it.
  static readonly ASIDE =
    /\s+(optional|(for|to) (garnish|serving|serve|topping|drizzling)\b.*|I (used|use|like|prefer)\b.*|plus\b.*|patted dry\b.*|cut (up )?(in|into)\b.*|from (about )?\d.*|para (decorar|servir)\b.*)$/i;

  // The cut written after the food, with no comma: "carrots trimmed and finely chopped".
  static readonly TRAILING_CUT =
    /(\s+(and|&))?\s+((finely|roughly|thinly|coarsely|freshly)\s+)?(minced|chopped|diced|sliced|grated|shredded|crushed|peeled|trimmed|halved|quartered|deseeded|seeded|crumbled|beaten|cubed|slivers|slithers|rinsed|drained|melted|softened|picked|florets)(\s+(in half|into .*))?$/i;

  // "Scant ½ teaspoon", "small pinch": said before the amount.
  static readonly LEADING_FILL =
    /^((heaped|heaping|scant|generous) (?=[\d½])|(small|large|generous) (?=pinch|dash))/i;

  // "Pinch of salt", and words before the food that measure nothing.
  static readonly BARE_PINCH = /^(pinch|dash)\s+(of\s+)?/i;

  static readonly VAGUE = /^((small|large) )?(handful|pack|side)( of)?\s+/i;

  // "sprigs thyme", "ribs celery", "a squeeze of lime".
  static readonly PART_OF =
    /^(sprigs?|squeeze|splash|drizzle|lots|(\d[\d./ -]*)?(-?inch|")? ?(piece|knob)|(-?inch|") (piece|knob))( of)?\s+/i;

  static readonly UNCOUNTED =
    /^((small|large) )?(handful|pack|squeeze|splash|drizzle)\b/i;

  static readonly INCHES =
    /^(\d+(?: \d\/\d)?|\d\/\d)[\s-]*(?:inch|")[\s-]*(?:piece|knob)/i;

  static readonly CAN_SIZE = /\((\d+(?:\.\d+)?)[\s-]*(?:oz|ounces?)\.?\)/i;

  static readonly ZEST_OF = /^zest (of|from) .*?\b(lemon|lime|orange)s?\b/i;

  static readonly JUICE_OF = /^juice (of|from) .*?\b(lemon|lime|orange)s?\b/i;

  // "1/2 cup + 2 tbsp": a volume and a smaller one added to it.
  static readonly RANGE_WORD = /^\s*(-|–|to|a|o|ou|or)\s*/i;

  static readonly BONY =
    /\b(whole (chicken|turkey|duck)|bone[- ]in|ribs|shoulder|butt|leg of)\b/i;

  static readonly WRITTEN_WEIGHT =
    /\((?:\d+ cups? ?= ?|about |approx(?:\.|imately)? |around |~ ?)?(\d+(?:\.\d+)?)\s*(g|grams?|oz|ounces?)\b(?!\s*(?:-|–|to)\s*\d)(?![^)]*\b(?:each|drained)\b)[^)]*\)/i;

  static readonly JUICED = /\bjuiced\b|\bjuice only\b/i;

  static readonly CITRUS = /^(lemon|lime|orange)s?$/i;

  static readonly ADDED_AMOUNTS =
    /^([\d][\d ./]*?)\s*(cups?|tablespoons?|tbsps?|tbs)\.?\s*(?:\+|plus|and)\s*([\d][\d ./]*?)\s*(tablespoons?|tbsps?|teaspoons?|tsps?)\b\.?/i;

  static readonly JUICE_COUNTED =
    /^juice (?:of|from) (?:(half)(?: of)?(?: an?)? |(an? |one )(?!few|couple)|(\d+(?:\.\d+| \d\/\d|\/\d)?) )(?:(?:small|medium|large|fresh) )*(lemon|lime|orange)s?\b/i;

  static readonly UNMEASURED = /\b(to taste|as needed|al gusto|a gosto)\b/i;

  // "2 (14 oz) cans", "1 can (14 oz)", "2 x 400g tins": the size of each is what's measured.
  static readonly PACKAGED =
    /^(\d+)\s*(?:(?:cans?|tins?|jars?|packages?|pkgs?)\s*)?(?:\(\s*|[x×]\s*(?=\d)|(?<=\s)(?=\d+(?:\.\d+)?(?:-|\s?(?:oz|ounces?)\b)))(\d+(?:\.\d+)?)[\s-]*(fl\.? ?oz|oz|ounces?|pounds?|lbs?|g|ml)\b\.?\s*(?:(?:cans?|tins?)\s*)?\)?\s*(?:(?:cans?|tins?|jars?|packages?|pkgs?|blocks?)\s+)?/i;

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

/** Each pass takes the last cut off, so "trimmed and finely chopped" takes two. */
function withoutCuts(text: string): string {
  const shorter = text.replace(Words.TRAILING_CUT, '');
  return shorter === text || !shorter ? text : withoutCuts(shorter);
}

/** The words naming the food: sizes noted and removed, and anything after its comma dropped. */
function foodWords(text: string) {
  let size: IngredientSize | null = null;
  let named = false;
  const parts = text
    .replace(Words.UNMEASURED, ' ')
    .replace(Words.EITHER, '')
    // "vegetable or canola oil" is an oil, "brown or white rice" a rice.
    .replace(
      /\b(vegetable|canola|olive|coconut|avocado|peanut|sunflower|grapeseed) (or|o|ou) [\w -]*?\b(oil|sugar)\b/i,
      '$1 $3',
    )
    .replace(/\b(brown|white) (or|o|ou) [\w -]*?\brice\b/i, '$1 rice')
    .replace(/\bmilk or [\w -]*?chocolate\b/i, 'milk chocolate')
    .replace(/\bnut or seed butter\b/i, 'peanut butter')
    // "chicken or vegetable broth" is a broth, not chicken.
    .replace(
      /\b(chicken|beef|vegetable) (or|o|ou) \w+ (broth|stock)\b/i,
      '$1 $3',
    )
    // "milk or water" is read as the first of them.
    .replace(/\s(or|o|ou)\s.*$/i, '')
    .split(',')
    .map((part) =>
      part
        .trim()
        .replace(Words.ASIDE, '')
        .replace(Words.VAGUE, '')
        .replace(Words.PART_OF, '')
        .replace(/^(of|de|do|da)\s+/i, '')
        .split(/\s+/)
        .join(' '),
    )
    .map((part) => {
      const words = withoutCuts(part)
        .split(' ')
        .filter((word) => {
          const known = Words.SIZES.find(([pattern]) => pattern.test(word));
          // "onion, cut into large chunks" says nothing about the onion.
          if (known && !named) size = known[1];
          return !known && word !== '';
        });
      named ||= words.some((word) => !Words.DESCRIBING.test(word));
      return words;
    });
  // "boneless, skinless chicken": a part that only describes isn't the food yet.
  const head = parts.find((words) =>
    words.some((word) => !Words.DESCRIBING.test(word)),
  );
  return { food: (head ?? []).join(' '), size: size as IngredientSize | null };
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

function isSpoon(unit: IngredientUnit | null): boolean {
  return (
    unit === IngredientUnit.Cup ||
    unit === IngredientUnit.Tbsp ||
    unit === IngredientUnit.Tsp
  );
}

/** Between the two ends of "2 to 3", or null when they don't read as a range. */
function middle(from: string, to: string, small: boolean): number | null {
  const low = toNumber(from, small);
  const high = toNumber(to.replace(Words.RANGE_WORD, ''), small);
  if (!low || !high || high <= low || high > low * 3) return null;
  return (low + high) / 2;
}

function teaspoonsIn(unit: string): number {
  if (/^c/i.test(unit)) return 48;
  return /^(tab|tb)/i.test(unit) ? 3 : 1;
}

function addedUp(
  all: string,
  amount: string,
  unit: string,
  more: string,
  smaller: string,
): string {
  const first = toNumber(amount, false);
  const second = toNumber(more, false);
  if (!first || !second || teaspoonsIn(unit) <= teaspoonsIn(smaller))
    return all;
  const total = first + (second * teaspoonsIn(smaller)) / teaspoonsIn(unit);
  return `${Math.round(total * 1000) / 1000} ${unit}`;
}

export function parseIngredientLine(raw: string): IngredientLine {
  const text = raw
    .replace(Words.BULLET, '')
    .replace(Words.LINK, '$1')
    .trim()
    // "(2) 25-ounce jars": a bracketed count is still the count.
    .replace(/^\((\d+)\)/, '$1');
  let rest = unpacked(
    text
      .replace(/⁄/g, '/')
      .replace(/^(?:~|about |approximately )\s*/i, '')
      .replace(
        /(\d)\s*-\s+(?=(oz|ounces?|lbs?|pounds?|g|ml|inch(?:es)?)\b)/i,
        '$1-',
      )
      .replace(
        /(\d)\s+-\s*(?=(oz|ounces?|lbs?|pounds?|g|ml|inch(?:es)?)\b)/i,
        '$1-',
      ),
  )
    .replace(/^(\d+(?:\.\d+)?)-(?=(?:oz|ounces?|lbs?|pounds?|inch)\b)/i, '$1 ')
    .replace(/[½⅓⅔¼¾⅛⅜⅝⅞⅙⅚⅕]/g, (f) => ` ${Words.FRACTIONS[f]} `)
    // Portuguese brackets the spoon: "colher (sopa)".
    .replace(/\((sopa|ch[aá]|sobremesa)\)/gi, 'de $1')
    // Twice, as brackets are nested: "(small dice, (2 cups))".
    .replace(/\([^()]*\)/g, ' ')
    .replace(/\([^()]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(Words.MIXED, '$1 ')
    .replace(Words.LEADING_FILL, '')
    .replace(Words.ONE, '1 ')
    .replace(Words.BARE_PINCH, '1 $1 ')
    // "juice of 2 lemons" counts the lemons.
    .replace(
      Words.JUICE_COUNTED,
      (_, half, one, count, fruit) =>
        `${(half && '1/2') || (one && '1') || count} ${fruit} juice`,
    )
    .replace(Words.JUICE_OF, '$2 juice')
    .replace(Words.ZEST_OF, '$2 peel')
    .replace(
      Words.COUNT_WORD,
      (word) => `${Words.COUNT_WORDS.indexOf(word.toLowerCase()) + 2}`,
    )
    .replace(Words.SHORT_CUP, '$1cup')
    .replace(Words.SHORT_TBSP, '$1tbsp')
    .replace(
      Words.BIG_VOLUMES,
      (_, n: string, size: string) =>
        `${toNumber(n, false)! * (size.toLowerCase() === 'pint' ? 2 : 4)} cups`,
    )
    .replace(Words.TIMES, '$1 ')
    .replace(Words.ADDED_AMOUNTS, addedUp)
    .replace(/\s\/\s/g, ' or ');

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
    quantity = amount[2]
      ? middle(amount[1], amount[2], small)
      : toNumber(amount[1], small);
    // A whole bird or a bone-in cut is much more than its meat.
    if (amount[2] && Words.BONY.test(text)) quantity = null;
    rest = rest.replace(Words.ALSO, '').trim();
    if (
      unit === IngredientUnit.Ounce ||
      unit === IngredientUnit.Pound ||
      unit === IngredientUnit.Gram ||
      unit === IngredientUnit.Ml ||
      unit === IngredientUnit.Kilo
    )
      rest = rest.replace(
        /^(?:(?:\/\s*)?\d+\s?g)?\)?\s*(?:(?:cans?|tins?|jars?|bags?|box(?:es)?|packages?|pkgs?|packets?|packs?|containers?|tubes?|bottles?|logs?|loaf|wheels?|blocks?|sticks?)\b\.?\)?\s*(?:of\s+)?)+/i,
        '',
      );
    rest = rest.replace(
      /^(?:small|medium)[- ]to[- ](?=(?:medium|large)\b)/i,
      '',
    );
    rest = rest.replace(/^(?:inch(?:es)?)\s+(?=.*\bginger\b)/i, '');
    // A handful or a pack isn't one of the food.
    if (!unit && Words.UNCOUNTED.test(rest)) quantity = null;
    // "1 2-inch piece ginger": two inches of it.
    const inches = Words.INCHES.exec(rest);
    if (inches && quantity !== null)
      quantity *= toNumber(inches[1], false) ?? 1;
    // "1 can cream of chicken soup (10.5 oz)": the size written after it.
    const canSize = Words.CAN_SIZE.exec(text);
    if (unit === IngredientUnit.Can && canSize && quantity !== null) {
      quantity *= Number(canSize[1]);
      unit = IngredientUnit.Ounce;
    }
    if (!unit && Words.CONTAINER.test(rest)) {
      quantity = null;
      rest = rest.replace(Words.CONTAINER, '');
    }
  }

  // "1 cup (120 g)": the weight beats a cup's or a single one's usual weight.
  const weighed = Words.WRITTEN_WEIGHT.exec(text);
  const single = !unit && quantity === 1;
  if (weighed && quantity !== null && (single || isSpoon(unit))) {
    quantity = Number(weighed[1]);
    unit = /^g/i.test(weighed[2]) ? IngredientUnit.Gram : IngredientUnit.Ounce;
  }

  const named = foodWords(rest.trim());
  let { food } = named;
  // "2 limes, juiced": only the juice goes in.
  if (!unit && Words.JUICED.test(text))
    food = food.replace(Words.CITRUS, '$1 juice');
  for (const [pattern, trailing] of Words.TRAILING_UNIT) {
    if (unit || !pattern.test(food)) continue;
    unit = trailing;
    food = food.replace(pattern, '$1');
  }
  return { text, quantity, unit, size: size ?? named.size, food };
}
