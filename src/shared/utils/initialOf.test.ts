import { initialOf } from './initialOf';

it('takes the first letter, and keeps an emoji whole', () => {
  expect(initialOf('bea')).toBe('B');
  expect(initialOf('🐦 Bea')).toBe('🐦');
  expect(initialOf('')).toBe('');
});
