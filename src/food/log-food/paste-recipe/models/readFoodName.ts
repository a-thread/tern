import { AmountWords } from './amountWords';
import { FoodNameWords } from './foodNameWords';
import { IngredientSize } from './ingredientLine';

/** Each pass takes the last cut off, so "trimmed and finely chopped" takes two. */
function withoutCuts(text: string): string {
  const shorter = text.replace(FoodNameWords.TRAILING_CUT, '');
  return shorter === text || !shorter ? text : withoutCuts(shorter);
}

export function readFoodName(text: string) {
  let size: IngredientSize | null = null;
  let named = false;
  const parts = text
    .replace(FoodNameWords.UNMEASURED, ' ')
    // "peeled and shredded apples", "chopped or shredded chicken".
    .replace(FoodNameWords.LEADING_CUTS, '')
    // "semisweet or bittersweet chocolate": nothing is named before the "or".
    .replace(/^(\D*?) (?:or|o|ou) (?=\S)/i, (all, first: string) =>
      first
        .split(/[ ,]+/)
        .every(
          (word) =>
            FoodNameWords.DESCRIBING.test(word) || FoodNameWords.CUT.test(word),
        )
        ? ''
        : all,
    )
    // "cranberry, pinto, or kidney beans" names the first bean.
    .replace(
      /^((?:cooked |dried |canned )*[\w-]+), [\w -]+,? or [\w-]+ beans\b/i,
      '$1 beans',
    )
    .replace(FoodNameWords.EITHER, '')
    // "vegetable or canola oil" is an oil, "brown or white rice" a rice.
    .replace(
      /\b(vegetable|canola|olive|coconut|avocado|peanut|sunflower|grapeseed) (or|o|ou) [\w -]*?\b(oil|sugar)\b/i,
      '$1 $3',
    )
    .replace(/\b(brown|white) (or|o|ou) [\w -]*?\brice\b/i, '$1 rice')
    .replace(/\bmilk or [a-z -]*?chocolate\b/i, 'milk chocolate')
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
        .replace(FoodNameWords.ASIDE, '')
        .replace(FoodNameWords.VAGUE, '')
        .replace(FoodNameWords.PART_OF, '')
        .replace(/^(of|de|do|da)\s+/i, '')
        .split(/\s+/)
        .join(' '),
    )
    .map((part) => {
      const words = withoutCuts(part)
        .split(' ')
        .filter((word) => {
          const known = AmountWords.SIZES.find(([pattern]) =>
            pattern.test(word),
          );
          // "onion, cut into large chunks" says nothing about the onion.
          if (known && !named) size = known[1];
          return !known && word !== '';
        });
      named ||= words.some((word) => !FoodNameWords.DESCRIBING.test(word));
      return words;
    });
  // "boneless, skinless chicken": a part that only describes isn't the food yet.
  const head = parts.find((words) =>
    words.some((word) => !FoodNameWords.DESCRIBING.test(word)),
  );
  return { food: (head ?? []).join(' '), size: size as IngredientSize | null };
}
