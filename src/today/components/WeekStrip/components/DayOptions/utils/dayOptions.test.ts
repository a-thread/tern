import {
  dayOptions,
  DayOptionsEntry,
  RestOption,
  type DayOptionsInput,
} from './dayOptions';

const base: DayOptionsInput = {
  isToday: true,
  canMarkUnwell: true,
  isUnwell: false,
  todayIsRest: false,
  reached: false,
  restLeft: 2,
  restDaysPerWeek: 2,
  stepsReadable: true,
  shortNight: false,
};
const with_ = (over: Partial<DayOptionsInput>) =>
  dayOptions({ ...base, ...over });

describe('dayOptions', () => {
  it('offers rest and unwell in a sheet on a plain day', () => {
    expect(with_({})).toEqual({
      entry: DayOptionsEntry.Sheet,
      rest: RestOption.Available,
      shortNightLink: false,
    });
  });

  it('offers the rest day by name after a short night', () => {
    expect(with_({ shortNight: true }).shortNightLink).toBe(true);
  });

  it('keeps the sheet to explain a week with no rest days left', () => {
    expect(with_({ restLeft: 0 })).toMatchObject({
      entry: DayOptionsEntry.Sheet,
      rest: RestOption.Used,
      shortNightLink: false,
    });
  });

  it('goes straight to unwell when rest is not an option', () => {
    for (const over of [
      { reached: true },
      { restDaysPerWeek: 0, restLeft: 0 },
      { restLeft: 0, stepsReadable: false },
    ]) {
      expect(with_(over)).toMatchObject({
        entry: DayOptionsEntry.Unwell,
        rest: RestOption.Hidden,
      });
    }
  });

  it('offers unwell in place of a rest day', () => {
    expect(with_({ todayIsRest: true }).entry).toBe(DayOptionsEntry.Instead);
  });

  it('offers only unwell on an earlier day', () => {
    expect(with_({ isToday: false }).entry).toBe(DayOptionsEntry.PastDay);
  });

  it('offers nothing on an unwell day or one that cannot be marked', () => {
    expect(with_({ isUnwell: true }).entry).toBe(DayOptionsEntry.None);
    expect(with_({ canMarkUnwell: false }).entry).toBe(DayOptionsEntry.None);
    expect(with_({ isToday: false, canMarkUnwell: false }).entry).toBe(
      DayOptionsEntry.None,
    );
  });
});
