import { spreadEach } from './spreadEach';

it('gives each food after "each" its own line', () => {
  expect(spreadEach('1 tsp each cumin, paprika and salt')).toEqual([
    '1 tsp cumin',
    '1 tsp paprika',
    '1 tsp salt',
  ]);
  expect(spreadEach('2 cups flour')).toEqual(['2 cups flour']);
});

it.each([', divided', ' to taste', ', or to taste', ', plus more for serving'])(
  'leaves "%s" after an "each" list out of the foods',
  (note) => {
    expect(spreadEach(`1 tsp each salt and pepper${note}`)).toEqual([
      '1 tsp salt',
      '1 tsp pepper',
    ]);
  },
);

it.each([
  '1 tsp each cumin, optional cayenne, and salt',
  '1 tsp each salt for the brine, pepper and cumin',
])('still splits "%s"', (line) => {
  expect(spreadEach(line)).toHaveLength(3);
});

it.each([
  '1 tsp each salt and pepper (optional), divided.',
  'a pinch each of salt and pepper',
  'Pinch each salt and pepper.',
])('gives two foods for "%s"', (line) => {
  const lines = spreadEach(line);
  expect(lines).toHaveLength(2);
  expect(lines[1]).toMatch(/pepper$/);
});
