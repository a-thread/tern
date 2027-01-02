import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { first, match } from './englishMatch';

describe('cans, and dry or cooked food', () => {
  it('never counts part of a food, or a dry food as cooked', () => {
    const { items, unread } = match('2 chicken breasts\n200 g rice noodles');
    expect(items.map((i) => i.measure!.unit)).toEqual(['breast']);
    expect(unread.map((u) => u.reason)).toEqual([LineProblem.OnlyCooked]);
  });

  it('counts coconut milk as the canned kind, not the drink', () => {
    const { items } = match('1 cup coconut milk', false);
    expect(items[0].calories).toBeGreaterThan(400);
  });

  it.each([
    ['1 cup lentils', 600],
    ['1 cup quinoa', 550],
    ['200 g de quinoa', 650],
    ['1 taza de leche de coco', 400],
  ])('counts "%s" in full', (text, atLeast) => {
    expect(match(text, false).items[0].calories).toBeGreaterThan(atLeast);
  });

  it('asks about bacon instead of using turkey bacon', () => {
    const { items, unread } = match('8 oz bacon', false);
    expect(items).toEqual([]);
    expect(unread[0].reason).toBe(LineProblem.OnlyCooked);
  });

  it('does not count canned beans as dry ones', () => {
    const [item] = match(
      '2 15-ounce cans cannellini beans, drained',
      false,
    ).items;
    expect(item.calories).toBeLessThan(1100);
  });

  it.each([
    ['2 15-ounce cans black beans, rinsed and drained', 600, 760],
    ['1 15 oz can chickpeas, drained', 320, 420],
    ['1 cup protein powder (120g)', 380, 460],
    ['2 limes (juiced)', 18, 28],
    ['2 to 3 tablespoons olive oil', 270, 330],
    ['2-3 carrots', 50, 100],
  ])('counts "%s" within range', (text, low, high) => {
    const [item] = match(text, false).items;
    expect(item.calories).toBeGreaterThan(low);
    expect(item.calories).toBeLessThan(high);
  });

  it.each([
    ['15 ounces great northern beans (1 can, drained and rinsed)', 220, 450],
    ['15 ounces black beans (drained and rinsed)', 300, 480],
    ['2 15-ounce cans lentils (drained and rinsed)', 520, 660],
    ['2 tbsp avocado or vegetable oil', 220, 270],
    ['1/2 cup nut or seed butter', 650, 850],
    ['1 - 2 tablespoons (14g - 28g) unsalted butter', 140, 170],
  ])('counts "%s" within range', (text, low, high) => {
    expect(first(text).calories).toBeGreaterThan(low);
    expect(first(text).calories).toBeLessThan(high);
  });

  it.each([
    ['3 cups shredded chicken', 500, 850],
    ['1 1/2 cups dried red lentils, rinsed and drained', 900, 1250],
    ['1 lb black beans, rinsed, soaked overnight, drained', 1350, 1700],
    ['1/2 cup sweetened condensed milk (14 oz can)', 400, 550],
    ['1 cup Greek yogurt (20g protein)', 100, 250],
    ['2 cups flour (120g per cup)', 800, 950],
    ['2 cups milk or 1 cup chocolate', 200, 320],
    ['1 cup dry milk', 0, 1],
    ['1 lb cod', 280, 420],
    ['1 pound large shrimp (peeled and deveined)', 300, 450],
    ['1 lb potatoes', 300, 390],
    ['1 (15 oz) can garbanzo beans, drained', 320, 400],
    ['1 cup lentils (or about 3 cups cooked lentils)', 600, 750],
    ['1/2 cup (100g) plus 2 tbsp (25g) sugar', 440, 530],
    ['400g drained chickpeas', 500, 600],
  ])('counts "%s" within range', (text, low, high) => {
    const calories = first(text)?.calories ?? 0;
    expect(calories).toBeGreaterThanOrEqual(low);
    expect(calories).toBeLessThan(high);
  });

  it('keeps finding canned crushed pineapple', () => {
    expect(
      match('1 (8-ounce) can crushed pineapple', false).items,
    ).toHaveLength(1);
  });
});

describe('a cooking step, not an amount of cooked food', () => {
  it.each([
    ['12 oz fettuccine, cooked according to package directions', 1000],
    ['200 g rice, cooked per packet', 600],
    ['1 cup rice, cooked as directed', 600],
    ['1 cup orzo, cooked to package directions', 300],
    ['1 lb penne (cooked according to package directions)', 1500],
    ['1 lb spaghetti, cooked', 1500],
    ['1 lb ziti, par-cooked', 1500],
    ['1 cup macaroni, cooked and drained according to the package', 300],
    ['12 oz egg noodles, boiled and drained', 1000],
    ['1 cup French lentils (or 3 cups cooked (see notes))', 600],
  ])('counts "%s" dry', (text, atLeast) => {
    expect(match(text, false).items[0].calories).toBeGreaterThan(atLeast);
  });

  it.each([
    ['1 lb chicken breast, cooked and diced', 600],
    ['1 lb shrimp, cooked', 450],
  ])('weighs "%s" raw', (text, atMost) => {
    expect(match(text, false).items[0].calories).toBeLessThan(atMost);
  });

  it.each([
    '2 cups rice, cooked',
    '200 g cooked pasta',
    '8 oz pasta, pre-cooked',
  ])('still counts "%s" as cooked', (text) => {
    expect(match(text, false).items[0].calories).toBeLessThan(450);
  });
});
