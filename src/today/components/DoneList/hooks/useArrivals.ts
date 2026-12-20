import { useEffect, useState } from 'react';

/** Long enough for the arrival to finish, including a sparkle burst. */
const ARRIVAL_MS = 1200;
const NONE: ReadonlySet<string> = new Set();
const SEP = '\n';

/**
 * Keys of the rows that moved from "Left to do" into the done list on the day being viewed, for a
 * moment. Rows that were already done, or that appear when a day loads or changes, don't count.
 */
export function useArrivals(
  day: string,
  todoKeys: string[],
  doneKeys: string[],
): ReadonlySet<string> {
  const todo = todoKeys.join(SEP);
  const [before, setBefore] = useState({ day, todo });
  const [arrived, setArrived] = useState(NONE);

  // Noticed while rendering, so a row is never drawn once without its arrival.
  if (before.day !== day || before.todo !== todo) {
    setBefore({ day, todo });
    const wasOpen = before.todo.split(SEP);
    setArrived(
      before.day === day
        ? new Set(doneKeys.filter((k) => wasOpen.includes(k)))
        : NONE,
    );
  }

  useEffect(() => {
    if (!arrived.size) return;
    const id = setTimeout(() => setArrived(NONE), ARRIVAL_MS);
    return () => clearTimeout(id);
  }, [arrived]);

  return arrived;
}
