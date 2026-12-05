import { t } from '@shared/i18n/i18n';

/** Supporter-only; others see Arctic, and the choice is kept if Supporter lapses. */
export enum TrailColor {
  Arctic = 'arctic',
  MidnightSun = 'midnightSun',
  Glacier = 'glacier',
  Twilight = 'twilight',
}

export class TrailColors {
  static readonly ALL: readonly TrailColor[] = [
    TrailColor.Arctic,
    TrailColor.MidnightSun,
    TrailColor.Glacier,
    TrailColor.Twilight,
  ];

  static readonly NAMES: Record<TrailColor, string> = {
    [TrailColor.Arctic]: t('domain.trailColor.arctic'),
    [TrailColor.MidnightSun]: t('domain.trailColor.midnightSun'),
    [TrailColor.Glacier]: t('domain.trailColor.glacier'),
    [TrailColor.Twilight]: t('domain.trailColor.twilight'),
  };
}

/** The trail drawn: the chosen one for a Supporter, Arctic for everyone else. */
export function trailFor(
  chosen: TrailColor | undefined,
  supporter: boolean,
): TrailColor {
  if (!supporter || !chosen || !TrailColors.ALL.includes(chosen)) {
    return TrailColor.Arctic;
  }
  return chosen;
}
