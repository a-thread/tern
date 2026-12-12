export const DAY_MINUTES = 24 * 60;

/** Minutes after midnight on the phone's clock. */
export const clockMinutes = (iso: string) => {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
};

/** When a sleep started and ended, on the phone's clock. */
export const clockNight = (times: { bedAt: string; wakeAt: string }) => ({
  bed: clockMinutes(times.bedAt),
  wake: clockMinutes(times.wakeAt),
});

/** Minutes between two clock times, the short way round midnight. */
export const minutesApart = (a: number, b: number) => {
  const d = Math.abs(a - b) % DAY_MINUTES;
  return Math.min(d, DAY_MINUTES - d);
};

export type ClockNight = { bed: number; wake: number };

/** The night closest to all the others. A real one, so its bedtime and wake time belong together. */
export const typicalNight = (nights: readonly ClockNight[]): ClockNight => {
  const distance = (a: ClockNight) =>
    nights.reduce(
      (sum, b) =>
        sum + minutesApart(a.bed, b.bed) + minutesApart(a.wake, b.wake),
      0,
    );
  return nights.reduce((best, n) => (distance(n) < distance(best) ? n : best));
};
