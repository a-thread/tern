import { energyPointLabel } from './energyPointLabel';

describe('energyPointLabel', () => {
  it('gives the date and both figures', () => {
    expect(
      energyPointLabel({
        day: '2026-08-02',
        burn: { kcal: 2350, low: 2200, high: 2500, meanIntake: 2100 },
      }),
    ).toBe(
      `Aug 2 · use ${(2350).toLocaleString()} · logged ${(2100).toLocaleString()}`,
    );
  });

  it('gives only the date while there was no estimate yet', () => {
    expect(energyPointLabel({ day: '2026-08-02', burn: null })).toBe('Aug 2');
  });
});
