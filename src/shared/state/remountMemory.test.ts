import { RemountMemory } from './remountMemory';

describe('RemountMemory', () => {
  it('keeps for the same person, and drops for anyone else', () => {
    RemountMemory.ownedBy('a');
    RemountMemory.set('draft', 1);
    RemountMemory.ownedBy('a');
    expect(RemountMemory.get('draft')).toBe(1);
    RemountMemory.ownedBy(null);
    expect(RemountMemory.get('draft')).toBeUndefined();
  });
});
