import { TrendRange } from '@shared/models/trendRange';
import { axisLetters } from './axisLetters';

describe('axisLetters', () => {
  it('names every day of a week', () => {
    expect(
      axisLetters(['2026-12-27', '2026-12-28', '2026-12-29'], TrendRange.Week),
    ).toEqual(['S', 'M', 'T']);
  });

  it('names each month once, at its first point', () => {
    expect(
      axisLetters(
        ['2026-10-20', '2026-10-27', '2026-11-03', '2026-11-10', '2026-12-01'],
        TrendRange.SixMonths,
      ),
    ).toEqual(['O', '', 'N', '', 'D']);
  });
});
