import { t } from '@shared/i18n/i18n';
import { listText } from '@shared/i18n/listText';

/** When "Today so far" folds into one summary row. */
export class DoneFold {
  /** More done rows than this fold. */
  static readonly MAX_ROWS = 4;
  /** How many the summary names before "+N more". */
  static readonly NAMED = 2;
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** The rows the summary stands for, or null when the list stays open. Rows with their own action (Undo) stay out, so undoing is still one tap. */
export function foldedRows<T extends { right?: unknown }>(
  rows: readonly T[],
): T[] | null {
  if (rows.length <= DoneFold.MAX_ROWS) return null;
  const quiet = rows.filter((r) => !r.right);
  // Folding a single row into a summary of itself saves nothing.
  return quiet.length > 1 ? quiet : null;
}

/** "Slept 7 h 20 m, took metformin, +2 more". */
export function foldSummary(briefs: readonly string[]): string {
  const named = capitalize(listText(briefs.slice(0, DoneFold.NAMED), 'comma'));
  const more = briefs.length - DoneFold.NAMED;
  return more > 0
    ? t('today.doneList.foldSummary', { named, count: more })
    : named;
}

/** Everything in the fold, for a screen reader. */
export function foldLabel(heading: string, briefs: readonly string[]): string {
  return t('today.doneList.foldLabel', {
    heading,
    items: listText(briefs, 'comma'),
  });
}
