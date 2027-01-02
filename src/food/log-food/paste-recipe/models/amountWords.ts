import { IngredientSize, IngredientUnit } from './ingredientLine';

export class AmountWords {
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
      /^(cups?(fuls?)?|tazas?|x[ií]caras?( de ch[aá])?|ch[aá]venas?|c)/i,
      IngredientUnit.Cup,
    ],
    [
      /^(tablespoons?(fuls?)?|tbsps?|tbs|cucharadas? soperas?|cucharadas?|cdas?|colher(es)? de sopa)/i,
      IngredientUnit.Tbsp,
    ],
    [
      /^(teaspoons?(fuls?)?|tsps?|cucharaditas?|cdtas?|colher(es)? de ch[aá]|colherzinhas?)/i,
      IngredientUnit.Tsp,
    ],
    [/^(fl\.? ?oz|fluid ounces?)/i, IngredientUnit.FlOz],
    [/^(millilit(er|re)s?|mililitros?|ml|cc)/i, IngredientUnit.Ml],
    [/^(lit(er|re)s?|litros?|lts?|l)/i, IngredientUnit.Litre],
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

  static readonly FILL =
    /^(heaped|heaping|level|rounded|scant|packed|generous|big)\s+/i;

  static readonly ONE = /^(a|an|one|un|una|um|uma)\s+/i;

  static readonly COUNT_WORDS = [
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
  ];

  // Not "five-spice" or "seven-grain".
  static readonly COUNT_WORD =
    /^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b(?!-(?:spice|grain|seed|bean|layer|cheese)\b)/i;

  static readonly COUPLE = /^(a )?couple( of)?\s+/i;

  // "a few sprigs" gives no number.
  static readonly FEW = /^(a )?few( of)?\s+/i;

  // Not "half and half", which is a food.
  static readonly HALF =
    /^((one|a) half( an?)?|half( an?)?|medi[oa]|mei[oa])\s+(?!and\b)(?=\p{L})/iu;

  static readonly HALF_DOZEN =
    /^(half a dozen|a half dozen|half[- ]dozen)( of)?\s+/i;

  // "1 and a half cups", "1 cup and a half", "1 colher de sopa e meia".
  static readonly AND_A_HALF =
    /^(\d+)((?: \p{L}+(?: de (?:sopa|ch[aá]))?)?) (?:and a half|y medi[oa]|e mei[oa])(?!\p{L})/iu;

  static readonly SHORT_CUP = /^([\d\/ .]+)c\.(?=\s)/i;

  static readonly SHORT_TBSP = /^([\d\/ .]+)T\.?(?=\s)/;

  // "1 x large egg": the x only counts.
  static readonly TIMES = /^(\d+)\s*[x×]\s+(?=\D)/i;

  static readonly POUNDS_AND_OUNCES =
    /^(\d+)\s*(?:pounds?|lbs?)\b\.?\s*(?:(?:and|plus|\+|&)\s*)?(\d+(?:\.\d+)?)\s*(?:ounces?|oz)\b\.?/i;

  // "200g/7oz": the same amount again in other units.
  static readonly ALSO =
    /^\s*\/\s*[\d][\d.,\/]*(?:\s+\d\/\d)?(?:\s*(?:-|–|to)\s*[\d.,\/]+)?\s*(?:(fl\.? ?oz|ounces?|oz|pounds?|lbs?|kg|grams?|g|ml|cups?)\b\.?|(?=\s?[a-z]))/i;

  // A packet of no stated size can't be measured, and isn't one of the food.
  static readonly CONTAINER =
    /^(packages?|pkgs?|packets?|envelopes?|bags?|box(es)?|containers?|jars?|bunch(es)?)\s+/i;

  // A link copied as Markdown, "[sumac](https://…)", is read as its words.
  static readonly LINK = /\[([^\]]*)\]\([^)]*\)/g;

  static readonly LEADING_FILL =
    /^((heaped|heaping|scant|generous) (?=[\d½])|(small|large|generous) (?=pinch|dash))/i;

  static readonly BARE_PINCH = /^(pinch|dash)\s+(of\s+)?/i;

  static readonly UNCOUNTED =
    /^((small|large) )?(handfuls?|pack|squeeze|splash|drizzle)\b/i;

  static readonly INCHES =
    /^(\d+(?: \d\/\d)?|\d\/\d)[\s-]*(?:inch|")[\s-]*(?:piece|knob)/i;

  static readonly CAN_SIZE =
    /\((\d+(?:\.\d+)?)[\s-]*(?:oz|ounces?)\.?(?:\s+each)?\)/i;

  static readonly ZEST_OF = /^zest (of|from) .*?\b(lemon|lime|orange)s?\b/i;

  static readonly ZEST_AND_JUICE =
    /^(?:(?:finely )?(?:grated )?zest (?:and|&) (?:the )?juice|juice (?:and|&) (?:the )?(?:finely )?(?:grated )?zest) (?=(?:of|from)\b)/i;

  static readonly JUICE_OF = /^juice (of|from) .*?\b(lemon|lime|orange)s?\b/i;

  static readonly BONE_IN = /\b(bone[- ]in|whole (chicken|turkey|duck))\b/i;

  static readonly SIZED_RANGE =
    /^[\d./ ]+\s*[-–]\s*[\d./]+[- ]*(oz|ounces?|lbs?|pounds?|g)\b\.?\s*(cans|packages|pkgs|jars|bags|boxes|containers)\b/i;

  // A weight beside these is of a package, or of only one of the amounts added.
  static readonly PACKED_OR_ADDED =
    /\b(cans?|tins?|jars?|containers?|packages?|plus)\b|\+/i;

  static readonly MORE_AFTER =
    /(\bplus|\+)\s*[\d½⅓¼¾/ .]+\s*(cups?|tbsps?|tablespoons?|tsps?|teaspoons?)\.?\s*$/i;

  static readonly RANGE_WORD = /^\s*(-|–|to|ou|or|a|o)\s*/i;

  static readonly BONY =
    /\b(whole (chicken|turkey|duck)|bone[- ]in|ribs|shoulder|butt|leg of)\b/i;

  static readonly WRITTEN_WEIGHT =
    /\((?:\d+ cups? ?= ?|about |approx(?:\.|imately)? |around |~ ?)?(\d+(?:\.\d+)?)\s*(g|grams?|oz|ounces?)\b(?!\s*(?:-|–|to)\s*\d)(?![^)]*\b(?:each|drained|per|cooked|uncooked|from|cans?|tins?|jars?|containers?|packages?|protein|carbs?|fat|sugar|fib(?:er|re)|sodium)\b)[^)]*\)/i;

  // "1/2 cup + 2 tbsp"
  static readonly ADDED_AMOUNTS =
    /^([\d][\d ./]*?)\s*(cups?|tablespoons?|tbsps?|tbs|teaspoons?|tsps?)\.?\s*(?:\+|plus|and)\s*([\d][\d ./]*?)\s*(cups?|tablespoons?|tbsps?|tbs|teaspoons?|tsps?)\b\.?/i;

  // Left over when the two can't be added up, as after "minus".
  static readonly SECOND_AMOUNT =
    /^(?:plus|minus|\+) [\d./ ]+\s*(cups?|tablespoons?|tbsps?|tbs|teaspoons?|tsps?)\b\.?\s*/i;

  static readonly KILOS_AND_GRAMS =
    /^(\d+(?:[.,]\d+)?)\s*(?:kilos?|kg)\b\.?\s*(?:(?:and|plus|\+|&|y|e)\s*)?(\d+)\s*(?:grams?|g)\b\.?/i;

  static readonly JUICE_COUNTED =
    /^juice (?:of|from) (?:(half)(?: of)?(?: an?)? |(an? |one )(?!few|couple)|(\d+(?:\.\d+| \d\/\d|\/\d)?) )(?:(?:small|medium|large|fresh) )*(lemon|lime|orange)s?\b/i;

  // "2 (14 oz) cans", "1 can (14 oz)", "2 x 400g tins": the size of each is what's measured.
  static readonly PACKAGED =
    /^(\d+)\s*(?:(?:cans?|tins?|jars?|bags?|box(?:es)?|packages?|pkgs?|packets?|envelopes?|containers?|cartons?|tubes?|tubs?|logs?|bottles?)\s*)?(?:\(\s*|[x×]\s*(?=\d)|(?<=\s)(?=\d+(?:\.\d+)?(?:-|\s?(?:oz|ounces?)\b)))(\d+(?:\.\d+)?)[\s-]*(fl\.? ?oz|oz|ounces?|pounds?|lbs?|g|ml)\b\.?\s*(?:(?:cans?|tins?)\s*)?\)?\s*(?:(?:cans?|tins?|jars?|bags?|box(?:es)?|packages?|pkgs?|packets?|envelopes?|containers?|cartons?|tubes?|tubs?|logs?|bottles?|blocks?)\s+)?/i;

  static readonly NUMBER = String.raw`(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)`;

  // A number, or a range of two.
  static readonly SPAN = String.raw`${AmountWords.NUMBER}(?:\s*(?:-|–|to\b|or\b)\s*${AmountWords.NUMBER})?`;

  static readonly BIG_VOLUMES = new RegExp(
    `^${AmountWords.SPAN}\\s+(pints?|pts?|quarts?|qts?|gallons?|gals?)\\b\\.?`,
    'i',
  );

  static readonly DECILITRES = new RegExp(
    `^${AmountWords.SPAN}\\s*(?:dl|decilit(?:er|re)s?|decilitros?)\\b\\.?`,
    'i',
  );

  static readonly DOZENS = new RegExp(
    `^(?:${AmountWords.SPAN}\\s+(?:a )?)?dozen( of)?\\s+`,
    'i',
  );

  static readonly AMOUNT = new RegExp(
    `^${AmountWords.NUMBER}(\\s*(?:-|–|to\\b|a\\b|o\\b|ou\\b|or\\b)\\s*${AmountWords.NUMBER})?(?!\\d|[.,]\\d|-[a-z])\\s*`,
    'i',
  );

  // "1-1/2", "1 and 1/2" and "1 y 1/2" are one and a half, not a range.
  static readonly MIXED = /^(\d+)\s*(?:-|and\b|&|y\b|e\b)\s*(?=\d+\/\d)/i;
}
