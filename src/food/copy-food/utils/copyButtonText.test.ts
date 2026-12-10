import { Meal } from '@/domain/food/models/foodEntry';
import { copyButtonText } from './copyButtonText';

const days = ['2026-12-10', '2026-12-12'];

describe('copyButtonText', () => {
  it('asks for a day until one is picked', () => {
    expect(copyButtonText({ meal: Meal.Dinner, days: [] })).toBe(
      'Pick a day to copy to',
    );
  });

  it('names the meal and the days', () => {
    expect(copyButtonText({ meal: Meal.Dinner, days: [days[0]] })).toBe(
      'Copy dinner to Dec 10',
    );
    expect(copyButtonText({ meal: Meal.Dinner, days })).toBe(
      'Copy dinner to 2 days',
    );
    expect(copyButtonText({ days })).toBe('Copy to 2 days');
  });

  it('names the meal it goes into when that changes', () => {
    expect(
      copyButtonText({
        meal: Meal.Dinner,
        toMeal: Meal.Lunch,
        days: [days[0]],
      }),
    ).toBe('Copy dinner to lunch on Dec 10');
    expect(
      copyButtonText({ meal: Meal.Dinner, toMeal: Meal.Lunch, days }),
    ).toBe('Copy dinner to lunch on 2 days');
    expect(
      copyButtonText({ meal: Meal.Dinner, toMeal: Meal.Dinner, days }),
    ).toBe('Copy dinner to 2 days');
  });
});
