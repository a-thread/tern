import { fiberMinimumFor } from './fiberMinimum';

describe('fiberMinimumFor', () => {
  it('follows the calorie target at 14 g per 1,000 calories', () => {
    expect(fiberMinimumFor({ fiberMinimum: null, calorieTarget: 2000 })).toBe(
      28,
    );
    expect(fiberMinimumFor({ fiberMinimum: null, calorieTarget: 2100 })).toBe(
      29,
    );
  });

  it('stays in range for a very low or high target', () => {
    expect(fiberMinimumFor({ fiberMinimum: null, calorieTarget: 200 })).toBe(5);
    expect(fiberMinimumFor({ fiberMinimum: null, calorieTarget: 9000 })).toBe(
      70,
    );
  });

  it('uses a minimum set by hand instead', () => {
    expect(fiberMinimumFor({ fiberMinimum: 22, calorieTarget: 2000 })).toBe(22);
  });
});
