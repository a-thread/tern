import { LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { match } from './englishMatch';

describe('lines left for the person to finish', () => {
  it('leaves out what it cannot match or measure, and says why', () => {
    const { items, unread } = match('salt to taste\n1 cup zzzz');
    expect(items).toEqual([]);
    expect(unread.map((u) => u.reason)).toEqual([
      LineProblem.NoAmount,
      LineProblem.NoMatch,
    ]);
  });

  it('keeps the words to search for when nothing is found', () => {
    expect(match('2 cups xanthan crumbles').unread[0].query).toBe(
      'xanthan crumbles',
    );
  });

  it('opens a line that needs a type on the amount that was read', () => {
    const [soy] = match('2 tbsp mayonnaise').unread;
    expect(soy.result?.last).toEqual({ unit: 'tbsp', quantity: 2 });
  });

  it.each([
    [
      '1 (12- to 18-ounce) package shelf-stable potato gnocchi',
      'Gnocchi',
      LineProblem.NoAmount,
    ],
    ['Salt and pepper', 'Salt', LineProblem.NoAmount],
  ])('asks about "%s"', (text, name, reason) => {
    const { unread } = match(text);
    expect(unread.map((u) => [u.result?.name, u.reason])).toEqual([
      [name, reason],
    ]);
  });

  it.each(['juice of 1-2 lemons', 'juice of a few limes'])(
    'takes no count from "%s"',
    (text) => expect(match(text, false).items).toEqual([]),
  );

  it.each(['4 to 6 pound whole chicken', '3-4 lb pork shoulder'])(
    'still asks how much for "%s"',
    (text) => expect(match(text, false).items).toEqual([]),
  );

  it.each([
    '1/2 cup sour cream',
    '1/2 cup heavy cream',
    '2 tbsp soy sauce',
    '2 tbsp maple syrup',
    '1/4 cup lemon juice',
  ])('adds "%s" without asking for a type', (text) => {
    expect(match(text).items).toHaveLength(1);
  });

  it('keeps the amount for a line that only needs a type', () => {
    const [soy] = match('2 tbsp mayonnaise').unread;
    expect(soy.item?.measure).toMatchObject({ unit: 'tbsp', quantity: 2 });
  });

  it('opens a food picked for a missing one on the pasted amount', () => {
    const [line] = match('2 tsp zzzspice', false).unread;
    const [cumin] = match('1 tsp cumin', false).items;
    const food = line.withLineAmount?.({
      id: 'x',
      name: 'Cumin',
      servingLabel: '100 g',
      calories: 375,
      protein: 18,
      carbs: 44,
      fat: 22,
      tier: 1,
      portions: cumin.measure!.portions,
    });
    expect(food?.last?.quantity).toBe(2);
    expect(food?.last?.unit).toMatch(/^tsp/);
  });
});

it('asks how much of a skinless chicken breast the list only weighs', () => {
  const { unread } = match('2 boneless, skinless chicken breasts', false);
  expect(unread.map((u) => [u.result?.name, u.reason])).toEqual([
    ['Chicken breast', LineProblem.NoAmount],
  ]);
});
