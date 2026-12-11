import {
  askToRead,
  loadHealthConnect,
  readAccess,
} from '../health/healthConnect';
import { HealthAccess } from '../health/models/healthAccess';
import {
  sessionToSamples,
  type SleepSessionRecord,
} from './models/sleepSession';
import { sleepWindow } from './models/sleepWindow';
import type { SleepReader } from './sleepReader';

/** Same switch as steps (EXPO_PUBLIC_HEALTH=1); null otherwise or off Android. */
export function createHealthConnectSleep(): SleepReader | null {
  const hc = loadHealthConnect();
  if (typeof hc?.readRecords !== 'function') return null;
  const status = () => readAccess(hc, 'SleepSession');

  return {
    status,
    connect: () => askToRead(hc, 'SleepSession'),
    getRange: async (from, to) => {
      if ((await status()) !== HealthAccess.Connected) return [];
      const [start, end] = sleepWindow(from, to);
      const res: { records?: SleepSessionRecord[] } = await hc.readRecords(
        'SleepSession',
        {
          timeRangeFilter: {
            operator: 'between',
            startTime: start.toISOString(),
            endTime: end.toISOString(),
          },
        },
      );
      return (res.records ?? []).flatMap(sessionToSamples);
    },
  };
}
