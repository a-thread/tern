import { darkColors, lightColors as colors } from '@shared/theme/palette';
import { scoreColor, scoreTint, smile } from './scoreColor';
import { MoodMetric } from '../../domain/mood/models/moodEntry';

describe('scoreColor', () => {
  it('runs each scale from its low colour to its high colour', () => {
    expect(scoreColor(MoodMetric.Mood, 1, colors).toLowerCase()).toBe(
      colors.violet.toLowerCase(),
    );
    expect(scoreColor(MoodMetric.Mood, 10, colors).toLowerCase()).toBe(
      colors.sun.toLowerCase(),
    );
    expect(scoreColor(MoodMetric.Stress, 1, colors).toLowerCase()).toBe(
      colors.glacier.toLowerCase(),
    );
    expect(scoreColor(MoodMetric.Stress, 10, colors).toLowerCase()).toBe(
      colors.driftwood.toLowerCase(),
    );
  });

  it('gives every score a valid colour, and never the coral reserved for actions', () => {
    for (const metric of [MoodMetric.Mood, MoodMetric.Stress]) {
      const seen = new Set<string>();
      for (let n = 1; n <= 10; n++) {
        const c = scoreColor(metric, n, colors);
        expect(c).toMatch(/^#[0-9a-f]{6}$/);
        expect(c.toLowerCase()).not.toBe(colors.coral.toLowerCase());
        seen.add(c);
      }
      expect(seen.size).toBe(10);
    }
  });

  it('tints are pale', () => {
    expect(scoreTint(MoodMetric.Mood, 5, colors)).toMatch(/^#[0-9a-f]{6}$/);
    expect(
      parseInt(scoreTint(MoodMetric.Stress, 10, colors).slice(1, 3), 16),
    ).toBeGreaterThan(200);
  });
});

describe('in dark mode', () => {
  it('tints are dark, so light text reads on them', () => {
    expect(
      parseInt(scoreTint(MoodMetric.Stress, 10, darkColors).slice(1, 3), 16),
    ).toBeLessThan(100);
  });
});

describe('smile', () => {
  it('is a smile for good mood and for low stress, a frown for the opposite', () => {
    expect(smile(MoodMetric.Mood, 10)).toBeGreaterThan(0.9);
    expect(smile(MoodMetric.Mood, 1)).toBeLessThan(-0.9);
    expect(smile(MoodMetric.Stress, 1)).toBeGreaterThan(0.9);
    expect(smile(MoodMetric.Stress, 10)).toBeLessThan(-0.9);
  });

  it('is nearly flat in the middle', () => {
    expect(Math.abs(smile(MoodMetric.Mood, 5))).toBeLessThan(0.15);
    expect(Math.abs(smile(MoodMetric.Mood, 6))).toBeLessThan(0.15);
  });
});
