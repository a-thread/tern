import {
  parseIngredientLine,
  Words,
  type IngredientLine,
} from './ingredientLine';

export type RecipeText = {
  name: string;
  /** Null when the text doesn't say how many it serves. */
  servings: number | null;
  lines: IngredientLine[];
};

class Headings {
  static readonly INGREDIENTS = /^(ingredients?|ingredientes)\s*:?$/i;
  static readonly METHOD =
    /^(instructions?|directions?|method|preparation|steps|preparaci[oó]n|instrucciones|modo de (preparo|preparaci[oó]n)|preparo)\s*:?$/i;
  // Only filler may sit before the number: "Serve with 2 limes" isn't a count.
  static readonly SERVINGS =
    /^(?:serves|servings|yields?|makes|porciones|raciones|rinde|por[cç][oõ]es|rende|serve)(?:\s*:)?\s*(?:(?:about|approximately|aprox\.?|cerca de|unas|umas)\s+)?(\d{1,3})|^(?:(?:for|para)\s+)?(\d{1,3})\s+(?:servings|people|porciones|raciones|personas|por[cç][oõ]es|pessoas)$/i;
  // Section names ("For the sauce:") and timings aren't ingredients.
  static readonly SKIPPED =
    /^[^\d]*:$|^(prep|cook|total|active)( time)?\s*:|^(prep|cook|total|active) time\b|^tiempo\b|^tempo\b/i;
  // Websites copy these with the value on the line below.
  static readonly STACKED =
    /^(servings|serves|yield|(prep|cook|total|active) time|porciones|raciones|por[cç][oõ]es)\s*:?$/i;
  static readonly TITLE_LABEL = /^(recipe|receta|receita)\s*:\s*/i;
  // "Porridge (serves 2)"
  // "Baba Ganoush Recipe"
  static readonly TRAILING_LABEL = /\s+recipe$/i;
  static readonly BRACKETED = /\s*\(([^()]*)\)$/;
}

const servingsIn = (row: string): number | null => {
  const yields = Headings.SERVINGS.exec(row);
  return yields ? Number(yields[1] ?? yields[2]) : null;
};

/**
 * The meal's name, from a first row with no amount. `apart` when a "Recipe:" label, a blank
 * line, the servings or a heading sets it off; otherwise it may be an ingredient too.
 */
function titleOf(text: string) {
  const [first = '', next = ''] = text.trimStart().split(/\r?\n/, 2);
  const row = first.trim();
  const bracket = Headings.BRACKETED.exec(row);
  const servings = bracket ? servingsIn(bracket[1]) : null;
  const line = parseIngredientLine(
    row
      .replace(Headings.TITLE_LABEL, '')
      .replace(servings === null ? '' : Headings.BRACKETED, ''),
  );
  const after = next.trim();
  const apart =
    Headings.TITLE_LABEL.test(row) ||
    servings !== null ||
    !after ||
    servingsIn(after) !== null ||
    [Headings.INGREDIENTS, Headings.SKIPPED, Headings.STACKED].some((p) =>
      p.test(after),
    );
  const titled =
    text.trim().includes('\n') &&
    line.quantity === null &&
    !Words.UNMEASURED.test(row) &&
    ![Headings.INGREDIENTS, Headings.METHOD, Headings.SKIPPED].some((p) =>
      p.test(line.text),
    ) &&
    servingsIn(line.text) === null;
  const name = line.text.replace(Headings.TRAILING_LABEL, '');
  return titled ? { name, servings, apart } : null;
}

/** The text's lines, each stacked label joined to its value. */
function rowsOf(text: string): string[] {
  const rows = text
    .split(/\r?\n/)
    .map((row) => row.trim().replace(Headings.TITLE_LABEL, ''))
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
    if (Headings.INGREDIENTS.test(row)) continue;
    if (Headings.METHOD.test(row)) break;
    const yields = servingsIn(row);
    if (yields !== null) servings = yields;
    else if (!Headings.SKIPPED.test(row)) lines.push(parseIngredientLine(row));
  }
  return { name: title?.name ?? '', servings, lines };
}
