import {
  HealthKitTypes,
  loadHealthKit,
  type HealthKitApi,
} from '../health/healthkit';
import { HealthAccess } from '../health/models/healthAccess';
import { SleepStage, type SleepSample } from './models/sleepSample';
import { sleepWindow } from './models/sleepWindow';
import type { SleepReader } from './sleepReader';

/** HKCategoryValueSleepAnalysis by raw value; anything newer counts as plain asleep. */
const STAGE_FOR_VALUE: Record<number, SleepStage> = {
  0: SleepStage.InBed,
  1: SleepStage.Asleep,
  2: SleepStage.Awake,
  3: SleepStage.Light, // "core"
  4: SleepStage.Deep,
  5: SleepStage.Rem,
};

export const stageForSleepValue = (value: number) =>
  STAGE_FOR_VALUE[value] ?? SleepStage.Asleep;

/** Sleep from Apple Health; asked for on its own, so connecting it never asks about steps again. */
export function createHealthKitSleep(
  health: HealthKitApi | null = loadHealthKit(),
): SleepReader | null {
  if (!health) return null;

  // As with steps, HealthKit only says whether it has asked; a refusal just reads as no nights.
  const status = async (): Promise<HealthAccess> => {
    try {
      if (!(await health.isAvailable())) return HealthAccess.Unavailable;
      return (await health.needsAuthorization([HealthKitTypes.SLEEP]))
        ? HealthAccess.NeedsPermission
        : HealthAccess.Connected;
    } catch (e) {
      console.warn('Apple Health sleep permission check failed', e);
      return HealthAccess.Unavailable;
    }
  };

  return {
    status,
    connect: async () => {
      if ((await status()) !== HealthAccess.NeedsPermission) return status();
      try {
        await health.requestAuthorization([HealthKitTypes.SLEEP]);
      } catch (e) {
        console.warn('Apple Health sleep permission request failed', e);
      }
      return status();
    },
    getRange: async (from, to) => {
      if ((await status()) !== HealthAccess.Connected) return [];
      const [start, end] = sleepWindow(from, to);
      return (await health.sleepSamples(start, end)).map((x): SleepSample => ({
        start: x.start.toISOString(),
        end: x.end.toISOString(),
        stage: stageForSleepValue(x.value),
        source: x.source,
      }));
    },
  };
}
