import type { Portion } from '@/domain/food/sources/searchResult';
import type { IngredientLine } from './ingredientLine';
import { saysCooked } from './lineClues';
import { MatchingRules } from './matchingRules';

/** The portions that can count this line, leaving out other states and cuts of the food. */
export function usablePortions(line: IngredientLine, portions: Portion[]) {
  const shelled = portions.some((p) => p.label === MatchingRules.SHELLED_CUP);
  const said = line.text.toLowerCase();
  return portions.filter((p) => {
    if (shelled && p.label === 'cup') return false;
    // Quinoa's "cup, cooked" would count a dry cup as a third of what it is.
    if (!saysCooked(line) && MatchingRules.COOKED_PORTION.test(p.label))
      return false;
    const form = MatchingRules.OTHER_FORM.exec(p.label)?.[1];
    return !form || said.includes(form.split(' ')[0]);
  });
}

/** The "cup, chopped" of a line saying chopped, else the plain "cup", else the first kind. */
export function portionNamed(
  portions: Portion[],
  unit: string,
  text: string,
): Portion | undefined {
  const pattern = new RegExp(`^${unit}s?\\b`);
  const kinds = portions.filter((p) => pattern.test(p.label));
  const said = text.toLowerCase();
  const isSaid = ({ label }: Portion) => {
    const [, kind] = label.split(', ');
    return kind !== undefined && said.includes(kind);
  };
  return kinds.find(isSaid) ?? kinds.find((p) => p.label === unit) ?? kinds[0];
}
