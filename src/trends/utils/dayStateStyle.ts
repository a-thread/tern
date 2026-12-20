import type { Palette } from '@shared/theme/palette';
import { t } from '@shared/i18n/i18n';
import { DayState } from '@shared/models/dayState';

export type DayStateStyle = {
  backgroundColor: string;
  borderWidth?: number;
  borderColor?: string;
};

/** How each kind of day looks, and what it is called, in Trends. */
export class DayStateLook {
  /** Shared by bars, grid and legend. Partial is an outline; the pale fill is frozen's. */
  static style(colors: Palette): Record<DayState, DayStateStyle> {
    return {
      [DayState.Goal]: { backgroundColor: colors.glacier },
      [DayState.Partial]: {
        backgroundColor: colors.card,
        borderWidth: 1.5,
        borderColor: colors.glacier,
      },
      [DayState.Rest]: {
        backgroundColor: colors.driftwoodTint,
        borderWidth: 1,
        borderColor: colors.driftwood,
      },
      [DayState.Frozen]: {
        backgroundColor: colors.glacierTint,
        borderWidth: 1,
        borderColor: colors.glacierDeep,
      },
      // Violet, chosen over kelp (which reads as "done") for being distinct from the other states.
      [DayState.Unwell]: {
        backgroundColor: colors.violetTint,
        borderWidth: 1,
        borderColor: colors.violet,
      },
      [DayState.None]: { backgroundColor: colors.progressTrack },
    };
  }

  /** What each kind of day is called in a legend. */
  static label(state: DayState): string {
    return t(`trends.day.${state}`);
  }
}
