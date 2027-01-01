import { parseIngredientLine, type IngredientLine } from './ingredientLine';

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
    /^[^\d]*:$|^(prep|cook|total)( time)?\s*:|^tiempo\b|^tempo\b/i;
}

export function readRecipe(text: string): RecipeText {
  let servings: number | null = null;
  const kept: IngredientLine[] = [];
  for (const row of text.split(/\r?\n/).map((r) => r.trim())) {
    if (!row || Headings.INGREDIENTS.test(row)) continue;
    if (Headings.METHOD.test(row)) break;
    const yields = Headings.SERVINGS.exec(row);
    if (yields) servings = Number(yields[1] ?? yields[2]);
    else if (!Headings.SKIPPED.test(row)) kept.push(parseIngredientLine(row));
  }

  // A first line with no amount, above lines that have one, is the title.
  const [first, ...others] = kept;
  const titled =
    !!first &&
    first.quantity === null &&
    first.food === first.text &&
    others.some((l) => l.quantity !== null);
  return {
    name: titled ? first.text : '',
    servings,
    lines: titled ? others : kept,
  };
}
