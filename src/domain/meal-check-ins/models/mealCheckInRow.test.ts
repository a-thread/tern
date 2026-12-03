import { Meal } from '../../food/models/foodEntry';
import { hasKnownMeal, rowToMealCheckIn } from './mealCheckInRow';

const row = {
  day: '2026-11-29',
  meal: Meal.Lunch,
  fullness: 3,
  feeling: 4,
  note: null,
};

describe('meal check-in rows', () => {
  it('maps a row, leaving out an empty note', () => {
    expect(rowToMealCheckIn(row)).toEqual({
      day: '2026-11-29',
      meal: Meal.Lunch,
      fullness: 3,
      feeling: 4,
    });
    expect(rowToMealCheckIn({ ...row, note: 'Too fast' }).note).toBe(
      'Too fast',
    );
  });

  it('knows only the meals in Meal', () => {
    expect(hasKnownMeal(row)).toBe(true);
    expect(hasKnownMeal({ ...row, meal: 'brunch' })).toBe(false);
  });
});
