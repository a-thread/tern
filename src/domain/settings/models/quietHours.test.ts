import { inQuietHours } from './quietHours';

describe('inQuietHours', () => {
  it('runs past midnight', () => {
    const night = { from: 23 * 60, to: 7 * 60 };
    expect(inQuietHours(22 * 60 + 59, night)).toBe(false);
    expect(inQuietHours(23 * 60, night)).toBe(true);
    expect(inQuietHours(3 * 60, night)).toBe(true);
    expect(inQuietHours(7 * 60, night)).toBe(false);
  });

  it('works within one day, for someone who sleeps through it', () => {
    const day = { from: 8 * 60, to: 15 * 60 };
    expect(inQuietHours(12 * 60, day)).toBe(true);
    expect(inQuietHours(19 * 60, day)).toBe(false);
  });
});
