import { zoneMove } from './zoneMove';

const home = { offset: 300, movedOn: null };

describe('zoneMove', () => {
  it('notes the zone the first time, without calling it a move', () => {
    expect(zoneMove(null, 300, '2026-11-01')).toEqual(home);
  });

  it('ignores the clocks changing', () => {
    expect(zoneMove(home, 240, '2026-11-01')).toBe(home);
  });

  it('notes the day of a longer move', () => {
    expect(zoneMove(home, -540, '2026-11-01')).toEqual({
      offset: -540,
      movedOn: '2026-11-01',
    });
  });
});
