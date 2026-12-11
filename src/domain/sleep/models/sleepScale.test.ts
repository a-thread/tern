import { isValidSleepRating, sleepRatingWord } from './sleepScale';

describe('the sleep rating', () => {
  it('names a rating', () => {
    expect(sleepRatingWord(4)).toBe('Rested');
  });

  it('accepts whole numbers from 1 to 5 only', () => {
    expect(isValidSleepRating(5)).toBe(true);
    expect(isValidSleepRating(0)).toBe(false);
    expect(isValidSleepRating(2.5)).toBe(false);
  });
});
