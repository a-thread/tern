import { AmountWords } from './amountWords';
import { FoodNameWords } from './foodNameWords';
import type { IngredientLine } from './ingredientLine';
import { parseIngredientLine } from './parseIngredientLine';
import { spreadEach } from './spreadEach';

export type RecipeText = {
  name: string;
  /** Null when the text doesn't say how many it serves. */
  servings: number | null;
  lines: IngredientLine[];
};

class Headings {
  static readonly INGREDIENTS = /^(ingredients?|ingredientes)\s*:?$/i;
  static readonly METHOD =
    /^(instructions?|directions?|method|preparation|steps|((recipe|cook[’']?s|chef[’']?s) )?(notes?|tips?)|tips (for|on) [^\d]+|equipment|storage|how to (make|store)( it| this)?|consejos|dicas|nutrition( facts| information)?|preparaci[oó]n|instrucciones|notas|modo de (preparo|preparaci[oó]n)|preparo)\s*:?$/i;
  // Only filler may sit before the number: "Serve with 2 limes" isn't a count. A weight,
  // a volume or a dozen isn't one either. A range gives its first.
  static readonly SERVINGS =
    /^(?:serves|servings?|feeds|yields?|makes|porciones|raciones|rinde|por[cç][oõ]es|rende|serve)(?:\s*:)?(?:\s+para)?\s*(?:(?:about|approximately|aprox\.?|cerca de|unas|umas)\s+)?(\d{1,3})(?![\d\/]|[.,]\d)(?!\s*(?:\d\/\d\s*)?(?:g|grams?|kg|ml|l|lit(?:er|re)s?|oz|ounces?|lbs?|pounds?|cups?|quarts?|qts?|pints?|pts?|gallons?|dl|cl|tazas?|x[ií]caras?|tbsps?|tablespoons?|dozen|inch)\b)|^(?:(?:for|para)\s+)?(\d{1,3})(?:\s*(?:-|–|to|a|o)\s*\d{1,3})?\s+(?:(?:large|small|generous|hearty)\s+)?(?:servings|people|porciones|raciones|personas|por[cç][oõ]es|pessoas)$/i;
  // Section names ("For the sauce:") and timings aren't ingredients.
  static readonly SKIPPED =
    /^[^\d]*:$|^(for the|para (el|la|los|las|o|a|os|as)) [^\d,]+$|^(prep|cook|total|active)( time)?\s*:|^(prep|cook|total|active) time\b|^tiempo\b|^tempo\b/i;
  static readonly SECTION =
    /^(for (serving|garnish|topping)|to (serve|garnish)|(sauce|filling|topping|dressing|marinade|frosting|glaze|crust|dough|assembly)s?)$/i;
  // One loaf or cake is shared, so it isn't a serving.
  static readonly WHOLE =
    /^(makes|yields?|rinde|rende)\b.*\b(loaf(?! cakes)|loaves|cake|batch(es)?)\b/i;
  // The count such a line may still state: "Makes 1 cake, serves 8".
  static readonly STATED = /\bserves:?\s*(\d{1,3})|\b(\d{1,3}) servings\b/i;
  // What it makes, when that isn't a count of servings.
  static readonly YIELDS = /^(makes|yields?|rinde|rende)\b.*\d/i;
  // A website's scale and unit buttons, and times without a colon.
  static readonly PAGE_CONTROLS =
    /^(?:\d\s?x\s?)+$|^(us customary|metric)$|^(prep|cook|total|active)( time)? \d+ ?(h|hrs?|hours?|m|mins?|minutes?)\b/i;
  // Websites copy these with the value on the line below.
  static readonly STACKED =
    /^(servings|serves|yield|(prep|cook|total|active) time|porciones|raciones|por[cç][oõ]es)\s*:?$/i;
  static readonly EMPHASIS = /\*\*|__/g;
  static readonly HASHES = /^#{1,6}\s+/;
  // "Ingredients (serves 4)", "Ingredients for 4 people:"
  static readonly NOTE = /\s*\(([^()]*)\)|\s+((?:for|para)\s+\d[^:()]*)/i;
  // Only where a count is expected: "Serves four", "four servings".
  static readonly COUNT_WORD = new RegExp(
    `\\b(one|${AmountWords.COUNT_WORDS.join('|')})\\b(?=\\s*(?:$|[.,]|(?:to|-)\\s|servings|people))`,
    'i',
  );
  // "5 Spice Chicken", "One Pot Pasta": capitalised words, unlike "2 eggs".
  static readonly NUMBERED_TITLE =
    /^(\d+|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)(\s+\p{Lu}[\p{L}'-]*){2,}$/u;
  static readonly TITLE_LABEL = /^(recipe|receta|receita)\s*:\s*/i;
  // "Baba Ganoush Recipe"
  static readonly TRAILING_LABEL = /\s+recipe$/i;
  static readonly TIMING = /^(prep|cook|total|active)( time)?\b/i;
  // "Porridge (serves 2)"
  static readonly BRACKETED = /\s*\(([^()]*)\)$/;
}

const plain = (row: string) =>
  row
    .replace(Headings.EMPHASIS, '')
    .trim()
    .replace(AmountWords.BULLET, '')
    .replace(Headings.HASHES, '');

const withoutNote = (row: string) => row.replace(Headings.NOTE, '');

const servingsIn = (row: string): number | null => {
  // "6 servings (about 1 cup each)": the note isn't part of the count.
  const said = row
    .replace(/\([^()]*\)/g, '')
    .trim()
    .replace(Headings.COUNT_WORD, (word) =>
      String(AmountWords.COUNT_WORDS.indexOf(word.toLowerCase()) + 2),
    );
  const yields = Headings.WHOLE.test(said)
    ? Headings.STATED.exec(row)
    : Headings.SERVINGS.exec(said);
  return yields ? Number(yields[1] ?? yields[2]) : null;
};

/** A blank line after it, and a list that isn't itself spaced out. */
function standsAlone(text: string): boolean {
  const [, gap, next = '', after] = text.trim().split(/\r?\n/).map(plain);
  if (gap !== '') return false;
  return (
    Headings.INGREDIENTS.test(withoutNote(next)) ||
    (after !== '' && parseIngredientLine(next).quantity !== null)
  );
}

/** `apart`: set off from the list; otherwise the title may be an ingredient too. */
function titleOf(text: string) {
  const [first = ''] = text.trimStart().split(/\r?\n/, 1);
  const row = plain(first);
  const bracket = Headings.BRACKETED.exec(row);
  const servings = bracket ? servingsIn(bracket[1]) : null;
  const line = parseIngredientLine(
    row
      .replace(Headings.TITLE_LABEL, '')
      .replace(servings === null ? '' : Headings.BRACKETED, ''),
  );
  const after = rowsOf(text)[1] ?? '';
  const introduced =
    servingsIn(after) !== null ||
    Headings.YIELDS.test(after) ||
    Headings.INGREDIENTS.test(withoutNote(after)) ||
    Headings.TIMING.test(after);
  const numbered =
    line.unit === null &&
    Headings.NUMBERED_TITLE.test(row) &&
    (introduced || standsAlone(text));
  const apart =
    numbered ||
    Headings.TITLE_LABEL.test(row) ||
    servings !== null ||
    Headings.TRAILING_LABEL.test(row) ||
    introduced;
  const titled =
    text.trim().includes('\n') &&
    (line.quantity === null || numbered) &&
    !FoodNameWords.UNMEASURED.test(row) &&
    ![Headings.INGREDIENTS, Headings.METHOD, Headings.SKIPPED].some((p) =>
      p.test(line.text),
    ) &&
    servingsIn(line.text) === null;
  const name = line.text.replace(Headings.TRAILING_LABEL, '');
  return titled ? { name, servings, apart } : null;
}

function rowsOf(text: string): string[] {
  const rows = text
    .split(/\r?\n/)
    .map((row) => plain(row).replace(Headings.TITLE_LABEL, ''))
    .filter(Boolean);
  for (let i = 0; i < rows.length - 1; i++)
    if (Headings.STACKED.test(rows[i]))
      rows.splice(i, 2, `${rows[i]} ${rows[i + 1]}`);
  return rows;
}

export function readRecipe(text: string): RecipeText {
  const title = titleOf(text);
  let servings = title?.servings ?? null;
  const lines: IngredientLine[] = [];
  // A row that may be an ingredient stays listed, so nothing is dropped unseen.
  for (const row of rowsOf(text).slice(title?.apart ? 1 : 0)) {
    const heading = withoutNote(row);
    if (Headings.INGREDIENTS.test(heading)) {
      const note = Headings.NOTE.exec(row);
      servings = servingsIn(note?.[1] ?? note?.[2] ?? '') ?? servings;
      continue;
    }
    // A page's tabs name the method before any ingredient.
    if (Headings.METHOD.test(heading)) {
      if (lines.some((l) => l.quantity !== null)) break;
      continue;
    }
    const yields = servingsIn(row);
    if (yields !== null) servings = yields;
    else if (
      ![
        Headings.SKIPPED,
        Headings.SECTION,
        Headings.YIELDS,
        Headings.PAGE_CONTROLS,
      ].some((p) => p.test(row))
    )
      lines.push(...spreadEach(row).map((each) => parseIngredientLine(each)));
  }
  return { name: title?.name ?? '', servings, lines };
}
