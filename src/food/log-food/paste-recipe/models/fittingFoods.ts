import {
  englishDetailOf,
  englishNameOf,
  type CommonFoodIndex,
} from '@/domain/common-foods/models/commonFoods';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { findFoods } from './findFoods';
import type { IngredientLine } from './ingredientLine';
import { saysCooked } from './lineClues';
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
  if (canned && !found.some((r) => !/\b(dry|raw)\b/i.test(detail(r)))) {
    const pulse = words
      .replace(
        /^.*\b(cannellini|white kidney|great northern) beans$/i,
        'white beans',
      )
      .replace(/^.*\bblack[- ]eyed peas$/i, 'blackeyed peas');
    if (pulse !== words) found = look(pulse);
  }
  found = found.filter(ofFlour);

  // A can of beans is soaked; the dry entry would count it nearly three times over.
  if (canned && MatchingRules.CANNED_PULSES.test(line.food)) {
    const soaked = found.filter((r) => !/\b(dry|raw)\b/i.test(detail(r)));
    const tinned = soaked.filter((r) => /\bcanned\b/i.test(detail(r)));
    found = tinned.length ? tinned : soaked;
  }
  // Recipes list dry weights, so a cooked food would count far too little.
  // "(makes 2 cups cooked)" doesn't say the amount is of cooked food.
  if (!canned) {
    const loose = found.filter((r) => !/^canned\b/i.test(detail(r)));
    if (loose.length) found = loose;
  }
  // By weight and from no can, pulses are weighed dry.
  const weighedDry =
    !canned &&
    !saysCooked(line) &&
    !/\bdrained\b/i.test(line.text) &&
    MatchingRules.WEIGHT_UNITS.includes(line.unit) &&
    MatchingRules.PULSES.test(line.food);
  if (weighedDry) {
    const dry = found.filter((r) => /\b(raw|dry)\b/i.test(detail(r)));
    if (dry.length) found = dry;
  }

  // A raw slice weighs about three times a cooked one.
  const uncooked = (r: SearchResult) =>
    saysCooked(line)
      ? !(english(r) === 'Bacon' && detail(r) === 'raw')
      : !MatchingRules.COOKED.test(detail(r));
  let asWritten = found.filter(uncooked);
  if (
    MatchingRules.DRIED_PULSES.test(line.text) ||
    (MatchingRules.FROM_DRY.test(line.text) &&
      MatchingRules.PULSES.test(line.food))
  )
    asWritten = asWritten.filter((r) => /\b(raw|dry)\b/i.test(detail(r)));

  // "Fresh spinach" finds only "fresh, cooked"; plain "spinach" is listed raw.
  const plainly = () => {
    const again = searchWords({ ...line, food: withoutDescribing(line.food) });
    return !again || blocked(again) || /\bdried\b/i.test(line.text)
      ? []
      : look(again).filter((r) => uncooked(r) && ofFlour(r));
  };

  return { found, asWritten, plainly, uncooked, flour };
}
