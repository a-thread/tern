import { t } from '@shared/i18n/i18n';

/** When "Today so far" folds into one summary row. */
export class DoneFold {
  /** More done rows than this fold. */
  static readonly MAX_ROWS = 4;
  /** How many the summary names before "+N more". */
  static readonly NAMED = 2;
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** Whether this many done rows fold. */
export const folds = (count: number) => count > DoneFold.MAX_ROWS;

/** "Slept 7 h 20 m, took metformin, +2 more". */
export function foldSummary(briefs: readonly string[]): string {
  return t('today.doneList.foldSummary', {
    named: capitalize(briefs.slice(0, DoneFold.NAMED).join(', ')),
    count: briefs.length - DoneFold.NAMED,
  });
}

/** Everything in the fold, for a screen reader. */
export function foldLabel(heading: string, briefs: readonly string[]): string {
  return t('today.doneList.foldLabel', { heading, items: briefs.join(', ') });
}
