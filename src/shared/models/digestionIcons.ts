import type { IconName } from '../components/ui/Icon';

/** Weather for each digestion rating, lowest first: a stormy day to a sunny one. */
export class DigestionIcons {
  static readonly BY_RATING: readonly IconName[] = [
    'weather-lightning-rainy',
    'weather-pouring',
    'weather-cloudy',
    'weather-partly-cloudy',
    'weather-sunny',
  ];
}

/** The icon for a rating, rounding an average to the nearest one. */
export const digestionIcon = (rating: number): IconName =>
  DigestionIcons.BY_RATING[
    Math.min(Math.max(Math.round(rating), 1), DigestionIcons.BY_RATING.length) -
      1
  ];
