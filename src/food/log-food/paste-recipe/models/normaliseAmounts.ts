import { AmountWords } from './amountWords';
import { toNumber } from './toNumber';

const unpacked = (text: string) =>
  text.replace(
    AmountWords.PACKAGED,
    (_, count: string, size: string, unit: string) =>
      `${Number(count) * Number(size)} ${unit} `,
  );

function teaspoonsIn(unit: string): number {
  if (/^c/i.test(unit)) return 48;
  return /^(tab|tb)/i.test(unit) ? 3 : 1;
}

/** In whichever of the two units is larger. */
function addedUp(
  _: string,
  amount: string,
  unit: string,
  more: string,
  other: string,
): string {
  const size = Math.max(teaspoonsIn(unit), teaspoonsIn(other));
  const total =
    (toNumber(amount, false)! * teaspoonsIn(unit) +
      toNumber(more, false)! * teaspoonsIn(other)) /
    size;
  const larger = size === teaspoonsIn(unit) ? unit : other;
  return `${Math.round(total * 1000) / 1000} ${larger}`;
}

/** "2" or "2-3", each end multiplied. */
function scaled(from: string, to: string | undefined, by: number): string {
  return [from, to]
    .filter((end) => end !== undefined)
    .map((end) => toNumber(end!, false)! * by)
    .join('-');
}

/** The line with its many spellings of an amount evened out. */
export function normalised(text: string): string {
  const said = text
    .replace(
      /(?:\d+\/\d+|[½⅓⅔¼¾⅛]|\d+(?:\.\d+)?)[- ]inch(?:es)?[- ]thick\b/i,
      '',
    )
    .trim()
    .replace(/\((\d+(?:\.\d+)?)[- ]?(ounces?|oz|ml|g) each\)/i, '($1 $2)')
    // "3 (12g) garlic cloves": what they weigh together.
    .replace(/^(\d+) ?\(\d+ ?g\) (?=garlic cloves)/i, '$1 ')
    // "Optional: 1/8 teaspoon vanilla", "For rolling: 1/3 cup sugar".
    .replace(/^(?:optional|for [a-z ]+)\s*:\s*(?=[\d½⅓⅔¼¾⅛])/i, '')
    // "(14.5-ounce / 400 gram) can", "1 (250 ml each)": the first size is enough.
    .replace(
      /\(\s*(\d+(?:\.\d+)?[\s-]*(?:oz|ounces?|pounds?|lbs?)\.?)\s*(?:\/|,|or)\s*\d[^()]*\)/i,
      '($1)',
    );
  return (
    unpacked(
      said
        .replace(/⁄/g, '/')
        // The carton drink, which the list lacks, not dried coconut.
        .replace(/\bcoconut \(beverage\)/i, 'coconut beverage')
        .replace(/^(?:~|about |approximately )\s*/i, '')
        .replace(/^(?:up to|at least) (?=[\d½⅓⅔¼¾⅛])/i, '')
        .replace(/^[.,](?=\d)/, '0.')
        // "1/ 2" and "1 / 2" are one half, not one or two.
        .replace(/(?<![\d.,])(\d) ?\/ ?(?=[2-8](?![\d.,]))/g, '$1/')
        // "a ½ cup" is half a cup, not one and a half.
        .replace(/^an? (?=[½⅓⅔¼¾⅛⅜⅝⅞⅙⅚⅕]|\d\/\d)/i, '')
        .replace(AmountWords.HALF_DOZEN, '6 ')
        .replace(AmountWords.COUPLE, '2 ')
        .replace(AmountWords.FEW, '')
        .replace(AmountWords.HALF, '1/2 ')
        // Before cans are unpacked: "Two 14.5-ounce cans".
        .replace(AmountWords.ONE, '1 ')
        .replace(
          AmountWords.COUNT_WORD,
          (word) =>
            `${AmountWords.COUNT_WORDS.indexOf(word.toLowerCase()) + 2}`,
        )
        .replace(AmountWords.AND_A_HALF, '$1 1/2$2')
        .replace(
          /(\d)\s*-\s+(?=(oz|ounces?|lbs?|pounds?|g|ml|inch(?:es)?)\b)/i,
          '$1-',
        )
        .replace(
          /(\d)\s+-\s*(?=(oz|ounces?|lbs?|pounds?|g|ml|inch(?:es)?)\b)/i,
          '$1-',
        ),
    )
      .replace(
        /^(\d+(?:\.\d+)?)-(?=(?:oz|ounces?|lbs?|pounds?|inch)\b)/i,
        '$1 ',
      )
      .replace(/[½⅓⅔¼¾⅛⅜⅝⅞⅙⅚⅕]/g, (f) => ` ${AmountWords.FRACTIONS[f]} `)
      // Portuguese brackets the spoon: "colher (sopa)".
      .replace(/\((sopa|ch[aá]|sobremesa)\)/gi, 'de $1')
      // Twice, as brackets are nested: "(small dice, (2 cups))".
      .replace(/\([^()]*\)/g, ' ')
      .replace(/\([^()]*\)/g, ' ')
      // A bracket opened and never closed.
      .replace(/\([^()]*$/, ' ')
      .replace(/\*+\s*(?:see\b.*)?/gi, ' ')
      // "1 egg – refrigerated": a note after a dash.
      .replace(/(?<=\p{L}{3}) +[–—-] +(?=\p{L}).*$/u, '')
      .replace(/\broom[- ]temperature (?=\p{L})/iu, '')
      .replace(/\s+/g, ' ')
      .trim()
      // "1/4 + 1/8 teaspoon" is one amount.
      .replace(
        /^(\d\/\d|\d) ?\+ ?(\d\/\d)(?= )/,
        (_, a: string, b: string) =>
          `${Math.round((toNumber(a, false)! + toNumber(b, false)!) * 1000) / 1000}`,
      )
      .replace(/\bfull fat\b/gi, 'full-fat')
      .replace(/\b(small|medium|large) sized\b/gi, '$1-sized')
      .replace(/\blight tasting\b/gi, 'light-tasting')
      .replace(/\bmedium-(?:to-)?large\b/gi, 'large')
      .replace(AmountWords.MIXED, '$1 ')
      .replace(AmountWords.LEADING_FILL, '')
      .replace(AmountWords.ONE, '1 ')
      .replace(AmountWords.BARE_PINCH, '1 $1 ')
      // "juice of 2 lemons" counts the lemons.
      .replace(AmountWords.ZEST_AND_JUICE, 'juice ')
      .replace(
        AmountWords.JUICE_COUNTED,
        (_, half, one, count, fruit) =>
          `${(half && '1/2') || (one && '1') || count} ${fruit} juice`,
      )
      .replace(AmountWords.JUICE_OF, '$2 juice')
      .replace(AmountWords.ZEST_OF, '$2 peel')
      .replace(AmountWords.SHORT_CUP, '$1cup')
      .replace(AmountWords.SHORT_TBSP, '$1tbsp')
      .replace(
        AmountWords.DOZENS,
        (_, from?: string, to?: string) => `${scaled(from ?? '1', to, 12)} `,
      )
      .replace(
        AmountWords.DECILITRES,
        (_, from: string, to?: string) => `${scaled(from, to, 100)} ml`,
      )
      .replace(
        AmountWords.BIG_VOLUMES,
        (_, from: string, to: string | undefined, size: string) => {
          const cups = { p: 2, q: 4 }[size[0].toLowerCase()] ?? 16;
          return `${scaled(from, to, cups)} cups`;
        },
      )
      .replace(AmountWords.TIMES, '$1 ')
      .replace(AmountWords.ADDED_AMOUNTS, addedUp)
      .replace(
        AmountWords.KILOS_AND_GRAMS,
        (_, kilos: string, grams: string) =>
          `${toNumber(kilos, false)! * 1000 + Number(grams)} g`,
      )
      .replace(
        AmountWords.POUNDS_AND_OUNCES,
        (_, pounds: string, ounces: string) =>
          `${Number(pounds) * 16 + Number(ounces)} oz`,
      )
      .replace(/\s\/\s/g, ' or ')
  );
}
