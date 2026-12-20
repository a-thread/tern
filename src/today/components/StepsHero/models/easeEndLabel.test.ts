import { addDays } from '@shared/utils/date';
import { easeEndLabel } from './easeEndLabel';

const TODAY = '2026-12-21'; // a Monday

describe('easeEndLabel', () => {
  it('names the weekday within the week', () => {
    expect(easeEndLabel(addDays(TODAY, 3), TODAY)).toBe('Thursday');
    expect(easeEndLabel(addDays(TODAY, 6), TODAY)).toBe('Sunday');
  });

  it('gives the date from a week out, so it is not read as today’s weekday', () => {
    expect(easeEndLabel(addDays(TODAY, 7), TODAY)).toBe('Dec 28');
  });
});
