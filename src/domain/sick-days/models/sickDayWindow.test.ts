import { addDays } from '@shared/utils/date';
import { canEditSickDay, SickDayWindow } from './sickDayWindow';

const TODAY = '2026-10-08';

describe('canEditSickDay', () => {
  it('allows a week back through a few days ahead', () => {
    expect(
      canEditSickDay(addDays(TODAY, -SickDayWindow.BACK_DAYS), TODAY),
    ).toBe(true);
    expect(canEditSickDay(TODAY, TODAY)).toBe(true);
    expect(
      canEditSickDay(addDays(TODAY, SickDayWindow.AHEAD_DAYS), TODAY),
    ).toBe(true);
  });

  it('refuses anything older or further ahead', () => {
    expect(
      canEditSickDay(addDays(TODAY, -SickDayWindow.BACK_DAYS - 1), TODAY),
    ).toBe(false);
    expect(
      canEditSickDay(addDays(TODAY, SickDayWindow.AHEAD_DAYS + 1), TODAY),
    ).toBe(false);
  });
});
