export enum IngredientUnit {
  Cup = 'cup',
  Tbsp = 'tbsp',
  Tsp = 'tsp',
  Ml = 'ml',
  Litre = 'l',
  Gram = 'g',
  Kilo = 'kg',
  Ounce = 'oz',
  Pound = 'lb',
  Clove = 'clove',
  Slice = 'slice',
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

class Words {
  static readonly BULLET = /^\s*(?:[-*•·▢☐]+|\d{1,2}[.)](?=\s))\s*/;

  static readonly FRACTIONS: Record<string, string> = {
    '½': '1/2',
    '⅓': '1/3',
    '⅔': '2/3',
    '¼': '1/4',
    '¾': '3/4',
    '⅛': '1/8',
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
    [/^(millilit(er|re)s?|mililitros?|ml)/i, IngredientUnit.Ml],
    [/^(lit(er|re)s?|litros?|l)/i, IngredientUnit.Litre],
    [/^(kilograms?|kilogramos?|quilos?|kilos?|kg)/i, IngredientUnit.Kilo],
    [/^(grams?|gramos?|gramas?|grs?|g)/i, IngredientUnit.Gram],
    [/^(ounces?|onzas?|on[cç]as?|oz)/i, IngredientUnit.Ounce],
    [/^(pounds?|libras?|lbs?)/i, IngredientUnit.Pound],
    [/^(cloves?|dientes?|dentes?)/i, IngredientUnit.Clove],
    [/^(slices?|rebanadas?|rodajas?|fatias?)/i, IngredientUnit.Slice],
  ];

  static readonly SIZES: [RegExp, IngredientSize][] = [
    [/^(small|pequeñ[oa]s?|pequen[oa]s?)$/i, IngredientSize.Small],
    [/^(medium|median[oa]s?|m[eé]di[oa]s?)$/i, IngredientSize.Medium],
    [/^(large|big|grandes?)$/i, IngredientSize.Large],
  ];

  static readonly UNMEASURED = /\b(to taste|as needed|al gusto|a gosto)\b/i;
}

// "2 (14 oz) cans tomatoes": the size in brackets is what's measured.
const PACKAGED =
  /^(\d+)\s*\(\s*(\d+(?:\.\d+)?)[\s-]*(oz|ounces?|g|ml)\.?\s*\)\s*(?:cans?|jars?|packages?|pkgs?)\s+/i;

const unpacked = (text: string) =>
  text.replace(
    PACKAGED,
    (_, count: string, size: string, unit: string) =>
      `${Number(count) * Number(size)} ${unit} `,
  );

const NUMBER = String.raw`(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)`;
const AMOUNT = new RegExp(
  `^${NUMBER}(\\s*(?:-|–|to\\b|a\\b|o\\b|ou\\b|or\\b)\\s*${NUMBER})?\\s*`,
  'i',
);

function toNumber(text: string): number | null {
  const parts = text.trim().split(/\s+/);
  let total = 0;
  for (const part of parts) {
    const [top, bottom] = part.split('/');
    // "1,000" is a thousand; "1,5" is one and a half.
    const plain = /^\d{1,3},\d{3}$/.test(top)
      ? top.replace(',', '')
      : top.replace(',', '.');
    total += bottom ? Number(top) / Number(bottom) : Number(plain);
  }
  return Number.isFinite(total) && total > 0 ? total : null;
}

export function parseIngredientLine(raw: string): IngredientLine {
  const text = raw.replace(Words.BULLET, '').trim();
  let rest = unpacked(text)
    .replace(/[½⅓⅔¼¾⅛]/g, (f) => ` ${Words.FRACTIONS[f]} `)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  let quantity: number | null = null;
  const amount = AMOUNT.exec(rest);
  if (amount) {
    quantity = amount[2] ? null : toNumber(amount[1]);
    rest = rest.slice(amount[0].length);
  }

  let unit: IngredientUnit | null = null;
  if (amount) {
    for (const [pattern, value] of Words.UNITS) {
      const found = pattern.exec(rest);
      // A whole word only, so the "l" of "lemons" isn't litres.
      if (!found || /^\p{L}/u.test(rest.slice(found[0].length))) continue;
      unit = value;
      rest = rest.slice(found[0].length).replace(/^\./, '');
      break;
    }
  }

  let size: IngredientSize | null = null;
  const words = rest
    .replace(Words.UNMEASURED, ' ')
    .split(',')[0]
    .trim()
    .replace(/^(of|de|do|da)\s+/i, '')
    .split(/\s+/)
    .filter((word) => {
      const known = Words.SIZES.find(([pattern]) => pattern.test(word));
      if (known) size = known[1];
      return !known && word !== '';
    });

  return { text, quantity, unit, size, food: words.join(' ') };
}
