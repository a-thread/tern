import { type FoodEntry, Meal } from '../../domain/food/models/foodEntry';
import { mealsLogged, nextMeal } from './mealRows';

const food = (meal: Meal): FoodEntry => ({
  id: meal,
  name: meal,
  meal,
  servings: 1,
  servingLabel: '1 serving',
  calories: 100,
  protein: 1,
  carbs: 1,
  fat: 1,
  tier: 1,
});

describe('nextMeal', () => {
  it('asks for breakfast first when nothing is logged, whatever the time', () => {
    expect(nextMeal([])).toEqual({
      meal: Meal.Breakfast,
      title: 'Log breakfast',
      sub: 'No meals logged yet',
    });
  });

  it('moves past a meal marked nothing today, still saying none is logged', () => {
    expect(nextMeal([], [Meal.Breakfast])).toMatchObject({
      meal: Meal.Lunch,
      title: 'Log lunch',
      sub: 'No meals logged yet',
    });
  });

  it('names the next missing meal once some are logged', () => {
    expect(nextMeal([food(Meal.Breakfast), food(Meal.Lunch)])).toMatchObject({
      meal: Meal.Dinner,
      title: 'Log dinner',
      sub: '2 of 3 meals logged',
    });
  });

  it('is null when every meal is logged', () => {
    const log = [food(Meal.Breakfast), food(Meal.Lunch), food(Meal.Dinner)];
    expect(nextMeal(log)).toBeNull();
  });

  it('counts a skipped meal as done, and moves on to the next one', () => {
    expect(nextMeal([food(Meal.Breakfast)], [Meal.Lunch])).toMatchObject({
      meal: Meal.Dinner,
      sub: '2 of 3 meals logged',
    });
    expect(
      nextMeal([food(Meal.Breakfast), food(Meal.Dinner)], [Meal.Lunch]),
    ).toBeNull();
  });
});

describe('mealsLogged', () => {
  it('lists the meals in day order with their calories', () => {
    const log = [
      { ...food(Meal.Dinner), calories: 600, servings: 1 },
      { ...food(Meal.Breakfast), calories: 200, servings: 1.5 },
    ];
    expect(mealsLogged(log)).toEqual({
      names: [Meal.Breakfast, Meal.Dinner],
      calories: 900,
    });
  });

  it('is null when nothing is logged', () => {
    expect(mealsLogged([])).toBeNull();
  });
});
