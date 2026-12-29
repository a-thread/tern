import { t } from '@shared/i18n/i18n';

export enum TrendRange {
  Week = 'week',
  Month = 'month',
  SixMonths = 'sixMonths',
}

export class TrendRanges {
  static readonly ALL: readonly TrendRange[] = [
    TrendRange.Week,
    TrendRange.Month,
    TrendRange.SixMonths,
  ];

  static readonly DAYS: Readonly<Record<TrendRange, number>> = {
    [TrendRange.Week]: 7,
    [TrendRange.Month]: 30,
    [TrendRange.SixMonths]: 180,
  };

  /** Rolling days, never "this week": "daily average in the last 7 days". */
  static inWords(range: TrendRange): string {
    return t(`trends.range.inWords.${range}`);
  }

  static tab(range: TrendRange): string {
    return t(`trends.range.tab.${range}`);
  }

  static heading(range: TrendRange): string {
    return range === TrendRange.SixMonths
      ? t('trends.lastSixMonths')
      : t('trends.lastDays', { days: TrendRanges.DAYS[range] });
  }

  /** Half a year is drawn as this many weekly bars (more, and they get too thin to read). */
  static readonly WEEKLY_BARS = 25;
}
