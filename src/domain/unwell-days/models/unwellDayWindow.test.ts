import { addDays } from '@shared/utils/date';
import { canEditUnwellDay, UnwellDayWindow } from './unwellDayWindow';

const TODAY = '2026-10-08';

describe('canEditUnwellDay', () => {
  it('allows a week back through a few days ahead', () => {
    expect(
      canEditUnwellDay(addDays(TODAY, -UnwellDayWindow.BACK_DAYS), TODAY),
    ).toBe(true);
    expect(canEditUnwellDay(TODAY, TODAY)).toBe(true);
    expect(
      canEditUnwellDay(addDays(TODAY, UnwellDayWindow.AHEAD_DAYS), TODAY),
    ).toBe(true);
  });

  it('refuses anything older or further ahead', () => {
    expect(
      canEditUnwellDay(addDays(TODAY, -UnwellDayWindow.BACK_DAYS - 1), TODAY),
    ).toBe(false);
    expect(
      canEditUnwellDay(addDays(TODAY, UnwellDayWindow.AHEAD_DAYS + 1), TODAY),
    ).toBe(false);
  });
});
