import { RenamedFoods } from './renamedFoods';

const renamed = (food: string) =>
  RenamedFoods.RENAMED.reduce(
    (words, [pattern, name]) => words.replace(pattern, name),
    food,
  );

// Each of these relies on one rule running before another.
it.each([
  ['mint sprigs', 'spearmint'],
  ['low-sodium pepitas', 'pumpkin seeds'],
  ['mini potatoes', 'potatoes gold raw'],
])('renames "%s" to "%s"', (food, name) => {
  expect(renamed(food)).toBe(name);
});
