import { darkColors, lightColors, type ColorToken } from './palette';
import { darkTheme, lightTheme, skyFor } from './themes';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** WCAG AA for text, and for a control against what it sits on. */
const TEXT = 4.5;
const CONTROL = 3;

describe('the dark palette', () => {
  const pairs: [ColorToken, ColorToken, number][] = [
    ['ink', 'card', TEXT],
    ['ink2', 'card', TEXT],
    ['ink3', 'card', TEXT],
    ['ink3', 'paper', TEXT],
    ['ink2', 'track', TEXT],
    ['ink', 'segment', TEXT],
    ['coral', 'card', TEXT],
    ['coral', 'coralTint', TEXT],
    ['danger', 'card', TEXT],
    ['glacierDeep', 'glacierTint', TEXT],
    ['water', 'waterTint', TEXT],
    ['aurora', 'auroraTint', TEXT],
    ['violet', 'violetTint', TEXT],
    ['sunDeep', 'sunTint', TEXT],
    ['kelp', 'kelpTint', TEXT],
    ['driftwood', 'driftwoodTint', TEXT],
    ['done', 'doneTint', TEXT],
    ['onAction', 'coralFill', TEXT],
    ['onAction', 'dangerFill', TEXT],
    ['onAction', 'auroraFill', TEXT],
    ['coralFill', 'card', CONTROL],
    ['controlOff', 'card', CONTROL],
  ];

  it.each(pairs)('%s reads on %s', (front, back, least) => {
    expect(
      contrast(darkColors[front], darkColors[back]),
    ).toBeGreaterThanOrEqual(least);
  });

  it.each([1, 2, 3, 4] as const)('the number reads on tier %i', (tier) => {
    expect(
      contrast(darkTheme.tierTextColors[tier], darkTheme.tierColors[tier]),
    ).toBeGreaterThanOrEqual(TEXT);
  });
});

describe('in both palettes', () => {
  it.each([lightColors, darkColors])('a tip reads to its last line', (c) => {
    expect(contrast(c.onBubble, c.bubble)).toBeGreaterThanOrEqual(TEXT);
    expect(contrast(c.onBubbleSoft, c.bubble)).toBeGreaterThanOrEqual(TEXT);
  });

  it.each([lightTheme, darkTheme])(
    'the most processed tier shows on its track',
    ({ colors, tierColors }) => {
      expect(
        contrast(tierColors[4], colors.progressTrack),
      ).toBeGreaterThanOrEqual(CONTROL);
    },
  );
});

describe('skyFor', () => {
  it('turns from midday to dawn to gold with progress', () => {
    const { skies } = darkTheme;
    expect(skyFor(skies, 0.2)).toBe(skies.midday);
    expect(skyFor(skies, 0.7)).toBe(skies.dawn);
    expect(skyFor(skies, 1)).toBe(skies.goalReached);
  });
});
