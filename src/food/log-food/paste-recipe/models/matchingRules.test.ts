import { MatchingRules } from './matchingRules';

describe('MatchingRules.WEIGHED_DRAINED', () => {
  it.each([
    '425g drained',
    '1 kg drained',
    '15 oz drained',
    '(8 ounces) drained',
  ])('reads "%s" as a drained weight', (text) => {
    expect(MatchingRules.WEIGHED_DRAINED.test(text)).toBe(true);
  });

  it.each(['1 bag drained', '1 egg drained'])(
    'takes no unit from the end of a word in "%s"',
    (text) => {
      expect(MatchingRules.WEIGHED_DRAINED.test(text)).toBe(false);
    },
  );
});
