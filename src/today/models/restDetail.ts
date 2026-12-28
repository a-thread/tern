import type { RemindersOn } from '../../domain/settings/models/reminderConfig';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** No steps (null) while unreadable, rather than a misleading "0 steps". */
export function restDetail(steps: number | null, streak: number): string {
  return [
    ...(steps !== null
      ? [t('today.restDetail.steps', { steps: formatNumber(steps) })]
      : []),
    ...(streak > 0 ? [t('today.restDetail.days', { count: streak })] : []),
  ].join(' · ');
}

/** Reminders are quiet until tomorrow, except medication. */
export function restReminderNote(on: RemindersOn): string | undefined {
  const quieted =
    on.meals || on.eat || on.weighIn || on.water || on.mood || on.streak;
  if (!quieted) return undefined;
  return on.medication
    ? t('today.restDetail.remindersAreQuietUntil')
    : t('today.restDetail.remindersAreQuietUntil2');
}

export type PastRestCopy = {
  line: string;
  note?: string;
  /** The note ends in a link to the Rest days settings, where auto-detect is switched. */
  linksToSettings?: boolean;
};

/** An auto-detected one says so and links to the setting. "A lighter day", never "under your goal". */
export function pastRestCopy(chosen: boolean): PastRestCopy {
  if (chosen) return { line: t('today.restDetail.aDayOffYour') };
  return {
    line: t('today.restDetail.aLighterDayBecame'),
    note: t('today.restDetail.setAutomatically'),
    linksToSettings: true,
  };
}
