import { found, match } from './englishMatch';

describe('how much a line is', () => {
  it('counts pantry staples by their dry weight', () => {
    const { items, unread } = match(
      '2 cups all-purpose flour\n1 cup rice\n200 g spaghetti\n1 (14 oz) can diced tomatoes',
    );
    expect(unread).toEqual([]);
    expect(items.map((i) => i.name)).toEqual([
      'Flour',
      'Rice',
      'Spaghetti',
      'Diced tomatoes',
    ]);
    expect(items[2].calories).toBeGreaterThan(700);
  });

  it('measures the cup the line describes', () => {
    const [walnuts] = match('1/2 cup chopped walnuts').items;
    expect(walnuts.measure?.unit).toBe('cup, chopped');
  });

  it('measures a pinch as a sixteenth of a teaspoon', () => {
    const { items } = match('1 pinch salt', false);
    expect(items.map((i) => [i.measure!.unit, i.measure!.quantity])).toEqual([
      ['tsp', 0.06],
    ]);
  });

  it.each([
    ['1 (15-ounce) can chickpeas, drained', 600],
    ['1.3 lb ground turkey (99% or 93%)', 950],
    ['150g chicken breast', 200],
    ['4 chicken breasts (boneless and skinless)', 750],
  ])('does not overcount "%s"', (text, atMost) => {
    expect(match(text, false).items[0].calories).toBeLessThan(atMost);
  });

  it('finds the juice named as "juice of one lemon", and counts the fruit', () => {
    const [item] = match('juice of one lemon', false).items;
    expect([item.name, item.measure!.quantity]).toEqual(['Lemon juice', 48]);
  });

  it.each([
    '1 cup diced yellow onion',
    '2 cups apple cider',
    '2 bay leaves',
    '1 medium lemon',
    '2 egg yolks',
    '2 ribs celery',
    '2 fresh rosemary sprigs',
    '4 sprigs fresh thyme',
    '1 medium shallot, diced',
    '1 ½ inch piece ginger',
    '3 tablespoons fresh chopped dill',
    '1 cup rolled oats',
    '8 almonds',
    '6 Medjool dates',
    '1 medium fennel bulb',
  ])('fills "%s"', (text) => {
    expect(match(text, false).items).toHaveLength(1);
  });

  it.each([
    ['1 can (15 oz) black beans, not drained', 450, 700],
    ['1 cup semisweet chocolate chips', 700, 900],
    ['1 13.5-ounce can unsweetened full-fat coconut milk', 550, 900],
    ['2 medium potatoes', 250, 420],
    ['3 inch piece of ginger', 10, 20],
    ['1 2-inch piece ginger', 7, 14],
    ['3/4 cup shelled pistachios', 450, 560],
    ['1 large egg white', 12, 25],
    ['200 g dried chickpeas', 700, 800],
  ])('counts "%s" within range', (text, low, high) => {
    const { calories } = found(text).item!;
    expect(calories).toBeGreaterThan(low);
    expect(calories).toBeLessThan(high);
  });

  it('takes no size from the words after the food', () => {
    const { item } = found('1 yellow onion, cut into large chunks');
    expect(item!.calories).toBeLessThan(50);
  });

  it.each([
    ['juice of 2 lemons', 96],
    ['Juice of half a lime', 22],
    ['juice from 1 large orange', 86],
    ['2 tbsp ground flaxseed', 14],
    ['1 cup vodka', 222],
  ])('weighs "%s" as %i g', (text, grams) => {
    const [item] = match(text, false).items;
    expect(item.measure!.quantity).toBe(grams);
  });

  it.each([
    ['200 g dried black beans', 600, 760],
    ['2 slices bread', 130, 180],
    ['1 cup chopped tomatoes', 25, 60],
    ['1 cup lentils (makes 2 cups cooked)', 500, 750],
    ['1/2 cup + 2 tbsp flour', 250, 310],
  ])('counts "%s" within range', (text, low, high) => {
    const [item] = match(text, false).items;
    expect(item.calories).toBeGreaterThan(low);
    expect(item.calories).toBeLessThan(high);
  });

  it.each([
    ['2 cups quinoa (cooked)', 600],
    ['3 pounds chicken tenders', 1800],
  ])('does not overcount "%s"', (text, most) => {
    const [item] = match(text, false).items;
    expect(item?.calories ?? 0).toBeLessThan(most);
  });

  it.each([
    ['2 lbs russet potatoes', 650, 820],
    ['2 lbs yukon gold potatoes', 600, 750],
    ['2 lbs potatoes', 600, 750],
  ])('counts "%s" with the flesh, not the skins', (text, low, high) => {
    const calories = match(text, false).items[0]?.calories ?? 0;
    expect(calories).toBeGreaterThan(low);
    expect(calories).toBeLessThan(high);
  });
});

it('measures a squash by the weight in its brackets', () => {
  const { items } = match(
    '1 (3-pound) butternut squash, peeled, seeded, and cubed',
    false,
  );
  expect(items.map((i) => [i.name, Math.round(i.calories / 100)])).toEqual([
    ['Squash', 7],
  ]);
});

describe('a cup of banana', () => {
  const grams = (text: string) => {
    const { measure } = match(text, false).items[0];
    return [measure!.unit, measure!.quantity, measure!.per100.fat < 1];
  };

  it.each([
    ['1 cup mashed banana', 225],
    ['1 cup mashed ripe bananas', 225],
    ['1 cup sliced banana', 150],
  ])('weighs "%s" as raw fruit', (text, weight) => {
    expect(grams(text)).toEqual([null, weight, true]);
  });

  it('is the baked one when the line says so', () => {
    const { measure } = match('1 cup baked banana', false).items[0];
    expect(measure!.unit).toBe('cup');
  });
});
