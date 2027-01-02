import { MatchingRules } from './matchingRules';
import { UsualWeights } from './usualWeights';

/** Grams in a cup of a food whose list entry has none, by what the line calls it. */
export function usualCupGrams(name: string, text: string): number | undefined {
  // Steel cut oats are far heavier than the rolled ones the table means.
  if (/steel[- ]cut|cortada/i.test(text)) return undefined;
  if (/^Bananas?$/.test(name) && /\bmashed\b/i.test(text)) return 225;
  // USDA 170427 and 169295.
  if (name === 'Peppers' && /\b(bell pepper|capsicum)/i.test(text)) return 149;
  if (name === 'Squash' && /\bbutternut/i.test(text)) return 140;
  if (name === 'Flour') {
    const flour = MatchingRules.OTHER_FLOUR.exec(text)?.[1].toLowerCase();
    return UsualWeights.FLOUR_CUP_GRAMS[flour ?? ''];
  }
  return UsualWeights.CUP_GRAMS[name];
}
