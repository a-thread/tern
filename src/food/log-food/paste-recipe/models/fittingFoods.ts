import {
  englishDetailOf,
  englishNameOf,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { findFoods } from './findFoods';
import type { IngredientLine } from './ingredientLine';
import { saysCooked } from './lineClues';
import { ListFood } from './listFood';
import { MatchingRules } from './matchingRules';
import { searchWords, withoutDescribing } from './searchWords';

/**
 * The list's foods for a line. `found` is every one it could mean and `asWritten` those
 * in the state it gives. `plainly` searches again without the describing words.
 */
export function fittingFoods(
  index: CommonFoodIndex,
  line: IngredientLine,
  canned: boolean,
) {
  const english = englishNameOf(index);
  const detail = englishDetailOf(index);
  const flour = MatchingRules.OTHER_FLOUR.exec(line.food)?.[1].toLowerCase();
  const ofFlour = (r: SearchResult) =>
    !flour || `${english(r)} ${detail(r)}`.toLowerCase().includes(flour);

  const blocked = (said: string) =>
    !line.food ||
    MatchingRules.UNLISTED.test(said) ||
    MatchingRules.UNLISTED.test(withoutDescribing(said)) ||
    MatchingRules.UNLISTED_DRIED.test(said);
  const look = (said: string) => findFoods(index, said, line.text);
  const words = searchWords(line);
  const plain = withoutDescribing(words);
  const skip = blocked(words);
  let found = skip ? [] : look(words);
  if (!skip && !found.length && plain !== words) {
    const again = searchWords({ ...line, food: plain });
    if (!blocked(again)) found = look(again);
  }
  const isDry = (r: SearchResult) => MatchingRules.DRY_ENTRY.test(detail(r));
  const dryOnly = (foods: SearchResult[]) => foods.filter(isDry);
  if (canned && found.every(isDry)) {
    const other = MatchingRules.CANNED_NAMES.reduce(
      (said, [pattern, name]) => said.replace(pattern, name),
      words,
    );
    if (other !== words) found = look(other);
  }
  found = found.filter(ofFlour);

  // A can of beans is soaked; the dry entry would count it nearly three times over.
  if (canned && MatchingRules.CANNED_PULSES.test(line.food)) {
    const soaked = found.filter((r) => !isDry(r));
    const tinned = soaked.filter((r) =>
      MatchingRules.CANNED_ENTRY.test(detail(r)),
    );
    found = tinned.length ? tinned : soaked;
  }
  // Recipes list dry weights, so a cooked food would count far too little.
  // "(makes 2 cups cooked)" doesn't say the amount is of cooked food.
  if (!canned) {
    const loose = found.filter(
      (r) => !MatchingRules.SOLD_CANNED.test(detail(r)),
    );
    if (loose.length) found = loose;
  }
  // By weight and from no can, pulses are weighed dry.
  const weighedDry =
    !canned &&
    !saysCooked(line) &&
    !MatchingRules.DRAINED.test(line.text) &&
    MatchingRules.WEIGHT_UNITS.includes(line.unit) &&
    MatchingRules.PULSES.test(line.food);
  if (weighedDry && found.some(isDry)) found = dryOnly(found);

  // A raw slice weighs about three times a cooked one.
  const uncooked = (r: SearchResult) =>
    saysCooked(line)
      ? !(english(r) === ListFood.Bacon && detail(r) === 'raw')
      : !MatchingRules.COOKED.test(detail(r));
  let asWritten = found.filter(uncooked);
  if (
    MatchingRules.DRIED_PULSES.test(line.text) ||
    (MatchingRules.FROM_DRY.test(line.text) &&
      MatchingRules.PULSES.test(line.food))
  )
    asWritten = dryOnly(asWritten);

  // "Fresh spinach" finds only "fresh, cooked"; plain "spinach" is listed raw.
  const plainly = () => {
    const again = searchWords({ ...line, food: withoutDescribing(line.food) });
    return !again || blocked(again) || MatchingRules.DRIED_LINE.test(line.text)
      ? []
      : look(again).filter((r) => uncooked(r) && ofFlour(r));
  };

  return { found, asWritten, plainly, uncooked, flour };
}
