import { Activity, Effort } from './movementEntry';
import { rowToMovement } from './movementRow';

const row = {
  id: 'm1',
  day: '2026-11-29',
  activity: Activity.Walk,
  minutes: 30,
  effort: Effort.Easy,
  distance_m: null,
  logged_at: '2026-11-29T08:00:00Z',
};

describe('rowToMovement', () => {
  it('reads an unknown activity as Other and an unknown effort as none', () => {
    const entry = rowToMovement({
      ...row,
      activity: 'unicycle',
      effort: 'max',
    });
    expect(entry.activity).toBe(Activity.Other);
    expect(entry.effort).toBeNull();
  });
});
