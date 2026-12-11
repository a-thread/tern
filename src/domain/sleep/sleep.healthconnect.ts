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
import { inWindows, sleepWindow } from './models/sleepWindow';
import type { SleepSample } from './models/sleepSample';
import type { SleepReader } from './sleepReader';

/** Health Connect can return nothing for a long range, so sleep is read a month at a time. */
const READ_DAYS = 30;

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
      const seen = new Set<string>();
      const out: SleepSample[] = [];
      for (const [a, b] of inWindows(start, end, READ_DAYS)) {
        const res: { records?: SleepSessionRecord[] } = await hc.readRecords(
          'SleepSession',
          {
            timeRangeFilter: {
              operator: 'between',
              startTime: a.toISOString(),
              endTime: b.toISOString(),
            },
          },
        );
        for (const r of res.records ?? []) {
          // A session across a window boundary comes back from both windows.
          const key = `${r.startTime}|${r.endTime}|${r.metadata?.dataOrigin}`;
          if (seen.has(key)) continue;
          seen.add(key);
          out.push(...sessionToSamples(r));
        }
      }
      return out;
    },
  };
}
