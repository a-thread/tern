import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import {
  HealthKitTypes,
  loadHealthKit,
  type HealthKitApi,
} from '../health/healthkit';
import { StepsRepository } from './steps.repository';
import { HealthAccess } from '../health/models/healthAccess';

/**
 * Steps from Apple Health; needs a dev build (docs/healthkit.md). HealthKit hides read denials,
 * so a denial reads as connected with zero steps.
 */
export function createHealthKitStepsRepository(
  health: HealthKitApi | null = loadHealthKit(),
): StepsRepository | null {
  if (!health) return null;

  const status = async (): Promise<HealthAccess> => {
    try {
      if (!(await health.isAvailable())) return HealthAccess.Unavailable;
      return (await health.needsAuthorization([HealthKitTypes.STEPS]))
        ? HealthAccess.NeedsPermission
        : HealthAccess.Connected;
    } catch (e) {
      console.warn('Apple Health status check failed', e);
      return HealthAccess.Unavailable;
    }
  };

  return {
    status,
    connect: async () => {
      try {
        if (await health.isAvailable())
          await health.requestAuthorization([HealthKitTypes.STEPS]);
      } catch (e) {
        console.warn('Apple Health permission request failed', e);
      }
      return status();
    },
    getRange: async (from, to) => {
      if ((await status()) !== HealthAccess.Connected) return {};
      // The statistics query de-duplicates iPhone and Apple Watch samples, as the Health app does.
      const rows = await health.dailySteps(
        parseDayKey(from),
        parseDayKey(addDays(to, 1)),
      );
      const out: Record<string, number> = {};
      for (const r of rows) out[dayKey(r.day)] = Math.round(r.steps);
      return out;
    },
  };
}
