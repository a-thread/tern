import {
  aliasesOf,
  englishDetailOf,
  englishNameOf,
  searchCommonFoods,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import { keyWords, wordsOf } from '@/domain/food/models/foodQuery';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { FoodNameWords } from './foodNameWords';
import type { IngredientLine } from './ingredientLine';
import { statesCooked } from './lineClues';
import { MatchingRules } from './matchingRules';
import { withoutDescribing } from './searchWords';

/** A short word must be whole: "sal" isn't the start of salmon here. */
const holds = (word: string, typed: string) =>
  typed.length <= 3
    ? word === typed || word === `${typed}s` || word === `${typed}es`
    : word.startsWith(typed);

/** The best match, then others of the same name: "Oats" comes listed raw, rolled and steel cut. */
export function findFoods(
  index: CommonFoodIndex,
  food: string,
  line: IngredientLine,
): SearchResult[] {
  const said = line.text;
  const english = englishNameOf(index);
  const detail = englishDetailOf(index);
  const isAnother = (r: SearchResult) =>
    MatchingRules.ADDED.some(
      ([added, asked]) =>
        added.test(`${english(r)} ${detail(r)}`) && !asked.test(said),
    ) ||
    (MatchingRules.OFFCUT.test(detail(r)) && !MatchingRules.OFFCUT.test(said));
  const plainer = withoutDescribing(food);
  const aliases = aliasesOf(index);
  // Its name must hold the first or last word typed: a match on the detail alone offers
  // buttered pretzels for "unsalted butter".
  const search = (query: string) => {
    // "Roasted" alone would find roast potatoes for roasted cashews.
    const named = keyWords(query).filter(
      (w) => !FoodNameWords.DESCRIBING.test(w),
    );
    const words = named.length ? named : keyWords(query);
    const ends = [words[0], words[words.length - 1]];
    return searchCommonFoods(index, query, MatchingRules.CANDIDATES).filter(
      (r) => {
        const named = [r.name, ...aliases(r)].flatMap((said) => wordsOf(said));
        return (
          !isAnother(r) &&
          ends.some((end) => named.some((word) => holds(word, end)))
        );
      },
    );
  };
  let found = search(food);
  // "Old fashioned oats" is listed only by the serving, so plain oats can measure a cup.
  const byServing = !found.some((r) =>
    r.portions?.some((p) => p.label !== 'serving'),
  );
  if (byServing && plainer !== food) found = [...found, ...search(plainer)];
  const kind = statesCooked(line)
    ? undefined
    : MatchingRules.PREFERRED.find(([wanted]) => wanted.test(food))?.[1];
  const preferred = (r: SearchResult) => Number(!!kind?.test(detail(r)));
  const named = found.filter((r) => r.name === found[0].name);
  const skinOff = named.filter((r) => MatchingRules.SKIN_OFF.test(detail(r)));
  return (MatchingRules.SKINLESS.test(said) && skinOff.length ? skinOff : named)
    .slice()
    .sort((a, b) => preferred(b) - preferred(a));
}
