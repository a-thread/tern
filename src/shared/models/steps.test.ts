import { stepKeys } from './steps';

describe('stepKeys', () => {
  it('never steps back in time, however soon after the start a change comes', () => {
    const { at } = stepKeys([0, 1e-12], [1, 2]);
    expect(at.every((u, i) => i === 0 || u >= at[i - 1])).toBe(true);
  });
});
