import { useCallback, useState } from 'react';

import { DayState } from '@shared/models/dayState';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import type { DayRecord } from '../../domain/activity/models/dayRecord';

/** `record` stays the frozen day's while the tern leaves it. */
export type FrozenDay = {
  record: DayRecord | undefined;
  showScene: boolean;
  entrance: boolean;
  leaving: boolean;
  finishLeaving: () => void;
};

/** The tern flies in when a frozen day is opened, and off when it's left. */
export function useFrozenDay(): FrozenDay {
  const { day } = useViewedDay();
  const { days } = useActivity();
  const state = days.find((d) => d.day === day)?.state;
  const isFrozen = state === DayState.Frozen;

  const [scene, setScene] = useState({
    day,
    isFrozen,
    shownDay: day,
    entrance: isFrozen,
    leaving: false,
  });
  // Adjusted while rendering, so the scene never drops out for a frame.
  if (scene.day !== day || scene.isFrozen !== isFrozen) {
    setScene({
      day,
      isFrozen,
      shownDay: isFrozen ? day : scene.shownDay,
      // From one frozen day to another, the tern stays put.
      entrance: isFrozen && (!scene.isFrozen || scene.entrance),
      leaving: !isFrozen && (scene.isFrozen || scene.leaving),
    });
  }
  const finishLeaving = useCallback(
    () => setScene((s) => ({ ...s, leaving: false })),
    [],
  );
  // A rest or unwell day has its own hero, which takes over at once.
  const leaving =
    scene.leaving &&
    !isFrozen &&
    state !== DayState.Rest &&
    state !== DayState.Unwell;

  return {
    record: days.find((d) => d.day === scene.shownDay),
    showScene: isFrozen || leaving,
    entrance: scene.entrance,
    leaving,
    finishLeaving,
  };
}
