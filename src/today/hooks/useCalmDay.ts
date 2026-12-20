import { useState } from 'react';

import { DayState } from '@shared/models/dayState';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import type { DayRecord } from '../../domain/activity/models/dayRecord';
import { useUnwellDays } from '../../domain/unwell-days/UnwellDaysContext';
import { useScenePresence, type ScenePresence } from './useScenePresence';

export enum CalmKind {
  Rest = 'rest',
  Unwell = 'unwell',
}

/**
 * A rest or unwell day: one tern on one log. Going from one to the other keeps the tern where it
 * is (only the scenery changes); it flies in when either is taken here and off when it's undone.
 * `kind` stays what it was while the tern leaves.
 */
export type CalmDay = ScenePresence & {
  kind: CalmKind;
  isRest: boolean;
  isUnwell: boolean;
  record: DayRecord | undefined;
  showScene: boolean;
};

export function useCalmDay(): CalmDay {
  const { day } = useViewedDay();
  const { days, ready } = useActivity();
  const unwell = useUnwellDays();
  const record = days.find((d) => d.day === day);
  const isUnwell = unwell.days.has(day);
  const isRest = !isUnwell && record?.state === DayState.Rest;
  const active = isRest || isUnwell;
  const presence = useScenePresence(active, ready && unwell.ready);

  const now = isUnwell ? CalmKind.Unwell : CalmKind.Rest;
  const [last, setLast] = useState(now);
  if (active && last !== now) setLast(now);

  return {
    ...presence,
    kind: active ? now : last,
    isRest,
    isUnwell,
    record,
    showScene: active || presence.leaving,
  };
}
