/** What the line under the week strip offers; the person taps it, nothing is ever assumed. */
export enum DayOptionsEntry {
  None,
  /** Rest or unwell: a sheet explains both. */
  Sheet,
  /** Only unwell can be taken, so it goes straight there. */
  Unwell,
  /** A rest day today: unwell can replace it. */
  Instead,
  /** An earlier day, which can only be marked unwell. */
  PastDay,
}

export enum RestOption {
  Hidden,
  Available,
  /** The week's rest days are spent; shown so the sheet can say so. */
  Used,
}

export type DayOptionsInput = {
  isToday: boolean;
  /** The viewed day can be marked unwell (`UnwellDayWindow`). */
  canMarkUnwell: boolean;
  isUnwell: boolean;
  todayIsRest: boolean;
  reached: boolean;
  restLeft: number;
  restDaysPerWeek: number;
  stepsReadable: boolean;
  shortNight: boolean;
};

export type DayOptions = {
  entry: DayOptionsEntry;
  rest: RestOption;
  /** After a short night the rest day is offered by name, in one tap. */
  shortNightLink: boolean;
};

export function dayOptions(i: DayOptionsInput): DayOptions {
  const none = {
    entry: DayOptionsEntry.None,
    rest: RestOption.Hidden,
    shortNightLink: false,
  };
  if (!i.canMarkUnwell || i.isUnwell) return none;
  if (!i.isToday) return { ...none, entry: DayOptionsEntry.PastDay };
  if (i.todayIsRest) return { ...none, entry: DayOptionsEntry.Instead };

  const rest = i.reached
    ? RestOption.Hidden
    : i.restLeft > 0
      ? RestOption.Available
      : i.restDaysPerWeek > 0 && i.stepsReadable
        ? RestOption.Used
        : RestOption.Hidden;
  return {
    entry:
      rest === RestOption.Hidden
        ? DayOptionsEntry.Unwell
        : DayOptionsEntry.Sheet,
    rest,
    shortNightLink: rest === RestOption.Available && i.shortNight,
  };
}
