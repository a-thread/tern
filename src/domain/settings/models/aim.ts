import { t } from '@shared/i18n/i18n';

/** Which way someone wants their weight to go, for the adaptive target. */
export enum Aim {
  Lose = 'lose',
  LoseSlowly = 'loseSlowly',
  Maintain = 'maintain',
  Gain = 'gain',
}

export const AIM_LABEL: Record<Aim, string> = {
  [Aim.Lose]: t('domain.aim.lose'),
  [Aim.LoseSlowly]: t('domain.aim.loseSlowly'),
  [Aim.Maintain]: t('domain.aim.maintain'),
  [Aim.Gain]: t('domain.aim.gain'),
};
