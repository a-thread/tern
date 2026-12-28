import { expo } from '../app.json';

it('waits at launch for a new update, so a fresh install sets up with the latest code', () => {
  const { fallbackToCacheTimeout } = expo.updates as {
    fallbackToCacheTimeout?: number;
  };
  // Long enough to fetch one, short enough not to strand someone on a bad connection.
  expect(fallbackToCacheTimeout).toBe(3000);
});
