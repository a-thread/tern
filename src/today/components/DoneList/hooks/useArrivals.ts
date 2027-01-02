import { useEffect, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';

class Arrivals {
  /** Long enough for the arrival to finish, including a sparkle burst. */
  static readonly ARRIVAL_MS = 1200;
  static readonly NONE: ReadonlySet<string> = new Set();
  static readonly SEP = '\n';
}

/**
 * Keys of the rows that moved from "Left to do" into the done list on the day being viewed, for a
 * moment. Rows that were already done, or that appear when a day loads or changes, don't count.
 * A move made from another screen is held until this one is back in front.
 */
export function useArrivals(
  day: string,
  todoKeys: string[],
  doneKeys: string[],
): ReadonlySet<string> {
  const focused = useIsFocused();
  const todo = todoKeys.join(Arrivals.SEP);
  const [before, setBefore] = useState({ day, todo });
  const [arrived, setArrived] = useState(Arrivals.NONE);

  // Noticed while rendering, so a row is never drawn once without its arrival.
  if (focused && (before.day !== day || before.todo !== todo)) {
    setBefore({ day, todo });
    const wasOpen = before.todo.split(Arrivals.SEP);
    setArrived(
      before.day === day
        ? new Set(
            // "meals" is in both lists until the last one is logged.
            doneKeys.filter(
              (k) => wasOpen.includes(k) && !todoKeys.includes(k),
            ),
          )
        : Arrivals.NONE,
    );
  }

  useEffect(() => {
    if (!arrived.size) return;
    const id = setTimeout(() => setArrived(Arrivals.NONE), Arrivals.ARRIVAL_MS);
    return () => clearTimeout(id);
  }, [arrived]);

  return arrived;
}
