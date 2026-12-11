import { addDays } from '@shared/utils/date';
import type { SleepNight } from './sleepNight';

/** With no night from the health app in this many mornings, stop waiting for one. */
const WAIT_MORNINGS = 3;

/** Whether the health app has been bringing nights lately, so a missing one may still be on its way. */
export const waitingForHealth = (
  read: Readonly<Record<string, SleepNight>>,
  today: string,
) =>
  Array.from({ length: WAIT_MORNINGS }, (_, i) =>
    addDays(today, -(i + 1)),
  ).some((d) => read[d]);
