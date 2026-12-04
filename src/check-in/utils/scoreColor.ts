import type { ColorToken, Palette } from '@shared/theme/palette';
import {
  clampScore,
  MoodScale,
  MoodMetric,
} from '../../domain/mood/models/moodEntry';

import { mix } from '@shared/utils/color';

/** Never alarming or red; coral is left for actions. */
const STOPS: Record<MoodMetric, [ColorToken, ColorToken, ColorToken]> = {
  mood: ['violet', 'waterMid', 'sun'],
  stress: ['glacier', 'sun', 'driftwood'],
};

export function scoreColor(
  metric: MoodMetric,
  score: number,
  colors: Palette,
): string {
  const t =
    (clampScore(score) - MoodScale.MIN) / (MoodScale.MAX - MoodScale.MIN);
  const [low, mid, high] = STOPS[metric].map((token) => colors[token]);
  return t < 0.5 ? mix(low, mid, t * 2) : mix(mid, high, (t - 0.5) * 2);
}

/** A soft wash of the score's colour, for backgrounds. */
export const scoreTint = (metric: MoodMetric, score: number, colors: Palette) =>
  mix(scoreColor(metric, score, colors), colors.card, 0.82);

/** -1 frown to 1 smile; low stress smiles too. */
export function smile(metric: MoodMetric, score: number): number {
  const t = (clampScore(score) - 5.5) / 4.5;
  return metric === MoodMetric.Mood ? t : -t;
}
