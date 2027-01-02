import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { first, found, match } from './englishMatch';

describe('foods that must not stand in for another', () => {
  it.each([
    ['1 cup white sugar', 'Sugar', 'cup'],
    ['1 cup crushed tomatoes', 'Diced tomatoes', 'cup'],
    ['1 cup quinoa', 'Quinoa', 'cup'],
  ])('reads "%s" as %s', (text, name, unit) => {
    const { items } = match(text, false);
    expect(items.map((i) => [i.name, i.measure!.unit])).toEqual([[name, unit]]);
  });

  it.each(['1 cup panko', '1 tsp garam masala'])(
    'says "%s" was not found rather than swapping it',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread.map((u) => u.reason)).toEqual([LineProblem.NoMatch]);
    },
  );

  it.each(['2 jalapeños', '2 burger buns'])(
    'never offers a different dish for "%s"',
    (text) => {
      const { items, unread } = match(text, false);
      const name = items[0]?.name ?? unread[0].result?.name;
      expect(name).toBe(text.includes('bun') ? 'Roll' : 'Peppers');
    },
  );

  it.each([
    '1/2 tsp ground ginger tea-free blend',
    '1 cup ice',
    '1 cup frozen mixed vegetables',
    '1 butternut squash',
    '1 cup dried apricots',
    '1 cdta de pimentón dulce',
    '1 taza de tomate frito',
    '2 colheres de sopa de chocolate em pó',
  ])('adds nothing for "%s" rather than another food', (text) => {
    expect(match(text, false).items).toEqual([]);
  });

  it.each(['1 cup fresh bread crumbs', '1/2 cup fresh breadcrumbs'])(
    'never counts "%s" as another food',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread.map((u) => u.reason)).toEqual([LineProblem.NoMatch]);
    },
  );

  it.each(['1 tsp garam masala'])(
    'does not swap "%s" for another food',
    (text) => {
      expect(match(text, false).items).toEqual([]);
    },
  );

  it('does not read ginger ale as ginger', () => {
    const { items } = match('4 cups ginger ale', false);
    expect(items.map((i) => i.name)).not.toContain('Ginger root');
  });

  it.each(['6 tablespoons almond flour', '1 1/4 cups oat flour'])(
    'does not count "%s" as wheat flour',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread[0].result?.name ?? 'Flour').toBe('Flour');
    },
  );

  it('does not read mint as a mint julep', () => {
    const { items, unread } = match('2 tablespoons chopped fresh mint', false);
    expect((items[0] ?? unread[0]?.result)?.name).toBe('Spearmint');
  });

  it('does not count chopped carrots as carrot salad', () => {
    expect(
      match('1/2 cup chopped carrots', false).items[0].calories,
    ).toBeLessThan(80);
  });

  it.each(['2 tbsp dried onion', '2 lb pork bones'])(
    'adds nothing for "%s"',
    (text) => {
      expect(match(text, false).items).toEqual([]);
    },
  );

  it.each([
    '1 pack bagels',
    '1 handful almonds',
    '1 squeeze lemon',
    '12 mini bagels',
    '4 miniature bananas',
    '1/4 cup dried minced onion',
    '100 g dried peaches',
    '30 g dried shiitake mushrooms',
    '12 baby buns',
    '1/4 cup cookie butter',
    '4 baby potatoes',
    '1 cup steel cut oats',
  ])('logs nothing for "%s"', (text) => {
    expect(found(text).item).toBeUndefined();
  });

  it('does not read tamari as tamarind', () => {
    expect(found('2 tbsp tamari').name).toBe('Soy sauce');
  });

  it.each([
    '3 tablespoons currants',
    '2 Persian cucumbers',
    '2 large eggs plus one egg yolk',
    '3-8 oz packages cream cheese',
    '2-5 oz cans tuna',
    '1 cup light coconut milk',
    '1 cup unsweetened coconut (beverage)',
    '1/4 cup (60ml) port',
    '2 cups baby leaf',
    '15 lb turkey',
    '5 lb bone-in pork shoulder',
    '1/2 cup sugar plus 2 tbsp',
  ])('logs nothing for "%s"', (text) => {
    expect(first(text)).toBeUndefined();
  });

  it.each([
    ['4 pounds chicken legs', /^(?!mock)/i],
    ['1/2 teaspoon fine ground pepper', /black pepper|spices/i],
    ['1 teaspoon ginger', /ground ginger/i],
    ['1 teaspoon ginger, minced', /ginger root/i],
  ])('does not swap the food in "%s"', (text, name) => {
    const { items, unread } = match(text, false);
    expect((items[0] ?? unread[0].result)?.name ?? '').toMatch(name);
  });

  it('does not read ham hocks as a cabbage dish', () => {
    expect(match('2 ham hocks', false).items).toEqual([]);
  });

  it.each(['1 taza de leche', 'sal a gosto'])(
    'leaves "%s" to check',
    (text) => {
      const { items, unread } = match(text, false);
      expect(items).toEqual([]);
      expect(unread.map((u) => u.result?.name)).toEqual([undefined]);
    },
  );

  it('does not count a sheet of pastry as one small pastry', () => {
    expect(match('1 sheet puff pastry', false).items).toEqual([]);
  });
});
