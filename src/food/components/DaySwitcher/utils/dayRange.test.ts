import { dayRange } from './dayRange';

// 2026-10-24 is a Saturday; that week starts Monday 2026-10-19.
const SATURDAY = '2026-10-24';
const MONDAY = '2026-10-19';

describe('dayRange', () => {
  it('goes forward from today for planning, as far as meals can be planned', () => {
    expect(dayRange(SATURDAY, SATURDAY)).toEqual({
      prev: '2026-10-23',
      next: '2026-10-25',
    });
    expect(dayRange('2026-11-07', SATURDAY).next).toBeNull();
  });

  it('moves both ways in the middle of the week', () => {
    expect(dayRange('2026-10-21', SATURDAY)).toEqual({
      prev: '2026-10-20',
      next: '2026-10-22',
    });
  });

  it('stops at Monday', () => {
    expect(dayRange(MONDAY, SATURDAY).prev).toBeNull();
  });

  it('still reaches yesterday on a Monday', () => {
    expect(dayRange(MONDAY, MONDAY).prev).toBe('2026-10-18');
    expect(dayRange('2026-10-18', MONDAY)).toEqual({
      prev: null,
      next: MONDAY,
    });
  });
});
