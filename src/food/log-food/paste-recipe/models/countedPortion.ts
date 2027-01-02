import type { Portion } from '@/domain/food/sources/searchResult';
import { IngredientSize } from './ingredientLine';
import { MatchingRules } from './matchingRules';

/** The portion that counts one of the food: "large egg", "medium carrot", "breast". */
export function countedPortion(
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
    size ??
    (noun === 'egg' || noun === 'yolk'
      ? IngredientSize.Large
      : IngredientSize.Medium);
  const labelled = (label: string) => portions.find((p) => p.label === label);
  // The list's whole squashes are mis-sized: a "medium" one of 11 g.
  if (noun === 'squash' && (labelled(`${wanted} squash`)?.grams ?? 0) < 50)
    return undefined;
  // Only a portion that counts the food itself, never a slice or a piece of it.
  return (
    [full, noun, MatchingRules.COUNTED_AS[noun]]
      .map((word) => labelled(`${wanted} ${word}`))
      .find(Boolean) ??
    labelled(`${wanted} ${full}`) ??
    (MatchingRules.HEADED.test(full)
      ? (labelled(`head, ${wanted}`) ??
        labelled(`head ${wanted}`) ??
        (size ? undefined : labelled('head')) ??
        (size === IngredientSize.Medium ? labelled('head') : undefined))
      : undefined) ??
    // An egg's white is listed by no size.
    (full === 'egg white' ? labelled(full) : undefined) ??
    (size && size !== IngredientSize.Medium ? undefined : labelled(full)) ??
    (size ? undefined : labelled(MatchingRules.COUNTED_AS[noun])) ??
    // A plain "lemon" is the medium one.
    (size && size !== IngredientSize.Medium ? undefined : labelled(noun))
  );
}
