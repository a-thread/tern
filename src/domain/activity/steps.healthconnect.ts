import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import {
  askToRead,
  loadHealthConnect,
  readAccess,
} from '../health/healthConnect';
import { StepsRepository } from './steps.repository';
import { HealthAccess } from '../health/models/healthAccess';

/**
 * Steps from Android Health Connect; needs a dev build and EXPO_PUBLIC_HEALTH=1
 * (docs/health-connect.md). Null off Android or without the package.
 */
export function createHealthConnectStepsRepository(): StepsRepository | null {
  const hc = loadHealthConnect();
  if (!hc) return null;
  const status = () => readAccess(hc, 'Steps');

  return {
    status,
    connect: () => askToRead(hc, 'Steps'),
    getRange: async (from, to) => {
      if ((await status()) !== HealthAccess.Connected) return {};
      // Aggregation (unlike raw records) de-duplicates overlapping sources.
      const rows: {
        startTime: string;
        result?: { COUNT_TOTAL?: number };
      }[] = await hc.aggregateGroupByPeriod({
        recordType: 'Steps',
        timeRangeFilter: {
          operator: 'between',
          startTime: parseDayKey(from).toISOString(),
          endTime: parseDayKey(addDays(to, 1)).toISOString(),
        },
        timeRangeSlicer: { period: 'DAYS', length: 1 },
      });
      const out: Record<string, number> = {};
      for (const r of rows) {
        out[dayKey(new Date(r.startTime))] = Number(r.result?.COUNT_TOTAL ?? 0);
      }
      return out;
    },
  };
}
