import { t } from '@shared/i18n/i18n';

/** The ranges the Trends screens offer. */
export enum TrendRange {
  Week = 'week',
  Month = 'month',
  SixMonths = 'sixMonths',
}

/** What each Trends range means, in one place: its length, how it reads in a sentence, how it is drawn. */
export class TrendRanges {
  static readonly ALL: readonly TrendRange[] = [
    TrendRange.Week,
    TrendRange.Month,
    TrendRange.SixMonths,
  ];

  /** How many days each range covers. */
  static readonly DAYS: Readonly<Record<TrendRange, number>> = {
    [TrendRange.Week]: 7,
    [TrendRange.Month]: 30,
    [TrendRange.SixMonths]: 180,
  };

  /** Rolling days, never "this week": "daily average in the last 7 days". */
  static inWords(range: TrendRange): string {
    return t(`trends.range.inWords.${range}`);
  }

  /** As a choice in the range picker: "Week". */
  static tab(range: TrendRange): string {
    return t(`trends.range.tab.${range}`);
  }

  /** As a heading: "Last 30 days". */
  static heading(range: TrendRange): string {
    return range === TrendRange.SixMonths
      ? t('trends.lastSixMonths')
      : t('trends.lastDays', { days: TrendRanges.DAYS[range] });
  }

  /** Half a year is drawn as this many weekly bars (more, and they get too thin to read). */
  static readonly WEEKLY_BARS = 25;
}
