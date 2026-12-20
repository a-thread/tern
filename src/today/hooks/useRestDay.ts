import { DayState } from '@shared/models/dayState';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import type { DayRecord } from '../../domain/activity/models/dayRecord';
import { useScenePresence, type ScenePresence } from './useScenePresence';

/** `entrance` is `arrive` only when the rest is taken on this screen; otherwise it's settled. */
export type RestDay = ScenePresence & {
  isRest: boolean;
  record: DayRecord | undefined;
  showScene: boolean;
};

export function useRestDay(): RestDay {
  const { day } = useViewedDay();
  const { days, ready } = useActivity();
  const record = days.find((d) => d.day === day);
  const isRest = record?.state === DayState.Rest;
  const presence = useScenePresence(isRest, ready);

  return {
    ...presence,
    isRest,
    record,
    showScene: isRest || presence.leaving,
  };
}
