import { useCallback, useEffect, useState } from 'react';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { RestScenes } from '../models/restScene';

/**
 * When a tern scene is on the screen: it flies in (`entrance`) only when its day is taken on this
 * screen, flies off (`leaving`) when it's undone, and `holdCelebrations` waits for the landing.
 */
export type ScenePresence = {
  entrance: boolean;
  leaving: boolean;
  finishLeaving: () => void;
  holdCelebrations: boolean;
  markTouchedDown: () => void;
};

export function useScenePresence(
  active: boolean,
  ready: boolean,
): ScenePresence {
  const { day, isToday } = useViewedDay();

  // Noticed while rendering (React's way of adjusting state to a change in what it reads), so
  // the scene never drops out for a frame between the two states.
  const [before, setBefore] = useState({ day, active, ready });
  const [entrance, setEntrance] = useState(false);
  const [leavingFlag, setLeavingFlag] = useState(false);
  const [touchedDown, setTouchedDown] = useState(false);
  if (
    before.day !== day ||
    before.active !== active ||
    before.ready !== ready
  ) {
    // Not while the days are still loading: an existing one appearing isn't a new one.
    const sameToday = isToday && before.day === day && before.ready && ready;
    setBefore({ day, active, ready });
    setEntrance(sameToday && active && !before.active);
    setLeavingFlag(sameToday && !active && before.active);
    setTouchedDown(false);
  }
  const leaving = leavingFlag && !active;
  const finishLeaving = useCallback(() => setLeavingFlag(false), []);
  const markTouchedDown = useCallback(() => setTouchedDown(true), []);

  const holdCelebrations = entrance && active && !touchedDown;
  // Whatever happens to the scene, the waypoints are never kept waiting for long.
  useEffect(() => {
    if (!holdCelebrations) return;
    const timer = setTimeout(
      () => setTouchedDown(true),
      RestScenes.FLIGHT_MS + 1000,
    );
    return () => clearTimeout(timer);
  }, [holdCelebrations]);

  return {
    entrance,
    leaving,
    finishLeaving,
    holdCelebrations,
    markTouchedDown,
  };
}
