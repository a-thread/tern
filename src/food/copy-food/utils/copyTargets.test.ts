import { addDays } from '@shared/utils/date';
import { Meal, type FoodEntry } from '@/domain/food/models/foodEntry';
import { copySource, copyTargets } from './copyTargets';

const today = '2026-12-09';

describe('copyTargets', () => {
  it('offers today through the days ahead', () => {
    const days = copyTargets(addDays(today, -4), today, 14);
    expect(days).toHaveLength(15);
    expect(days[0]).toBe(today);
    expect(days[14]).toBe(addDays(today, 14));
  });

  it('keeps the day being copied from when copying into another meal', () => {
    const days = copyTargets(addDays(today, 2), today, 14, true);
    expect(days).toHaveLength(15);
    expect(days).toContain(addDays(today, 2));
  });

  it('leaves out the day being copied from', () => {
    const days = copyTargets(addDays(today, 2), today, 14);
    expect(days).toHaveLength(14);
    expect(days).not.toContain(addDays(today, 2));
  });
});

describe('copySource', () => {
  const food = (name: string, meal: Meal, planned?: boolean) =>
    ({ id: name, name, meal, planned }) as FoodEntry;
  const eaten = [food('oats', Meal.Breakfast), food('soup', Meal.Lunch)];
  const planned = [food('toast', Meal.Breakfast, true)];

  it('takes one meal, planned food included where it shows', () => {
    expect(
      copySource(eaten, planned, true, Meal.Breakfast).map((f) => f.name),
    ).toEqual(['oats', 'toast']);
  });

  it('takes the whole day, without planned food on a day only looked at', () => {
    expect(copySource(eaten, planned, false).map((f) => f.name)).toEqual([
      'oats',
      'soup',
    ]);
  });
});
