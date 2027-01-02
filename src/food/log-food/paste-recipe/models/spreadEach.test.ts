import { spreadEach } from './spreadEach';

it('gives each food after "each" its own line', () => {
  expect(spreadEach('1 tsp each cumin, paprika and salt')).toEqual([
    '1 tsp cumin',
    '1 tsp paprika',
    '1 tsp salt',
  ]);
  expect(spreadEach('2 cups flour')).toEqual(['2 cups flour']);
});
