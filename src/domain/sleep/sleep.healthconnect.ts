import { Platform } from 'react-native';

import { healthEnabled } from '../health/healthEnabled';
import { HealthAccess } from '../health/models/healthAccess';
import { SleepStage, type SleepSample } from './models/sleepSample';
import { sleepWindow } from './models/sleepWindow';
import type { SleepReader } from './sleepReader';

/** Health Connect's SleepSessionRecord stage numbers. */
const STAGE_FOR_NUMBER: Record<number, SleepStage> = {
  1: SleepStage.Awake,
  2: SleepStage.Asleep,
  3: SleepStage.Awake, // out of bed
  4: SleepStage.Light,
  5: SleepStage.Deep,
  6: SleepStage.Rem,
  7: SleepStage.Awake, // awake in bed
};

export type SleepSessionRecord = {
  startTime: string;
  endTime: string;
  stages?: { startTime: string; endTime: string; stage: number }[];
  metadata?: { dataOrigin?: string };
};

/** One session as samples: its stages, or the whole session as asleep when it has none. */
export function sessionToSamples(r: SleepSessionRecord): SleepSample[] {
  const source = r.metadata?.dataOrigin ?? 'unknown';
  const staged = (r.stages ?? []).filter((s) => s.stage in STAGE_FOR_NUMBER);
  return staged.length
    ? staged.map((s) => ({
        start: new Date(s.startTime).toISOString(),
        end: new Date(s.endTime).toISOString(),
        stage: STAGE_FOR_NUMBER[s.stage],
        source,
      }))
    : [
        {
          start: new Date(r.startTime).toISOString(),
          end: new Date(r.endTime).toISOString(),
          stage: SleepStage.Asleep,
          source,
        },
      ];
}

/** Same switch as steps (EXPO_PUBLIC_HEALTH=1); null otherwise or off Android. */
export function createHealthConnectSleep(): SleepReader | null {
  if (Platform.OS !== 'android' || !healthEnabled()) return null;
  let hc: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hc = require('react-native-health-connect');
  } catch {
    return null;
  }
  if (typeof hc?.readRecords !== 'function') return null;

  const read = { accessType: 'read', recordType: 'SleepSession' };

  const status = async (): Promise<HealthAccess> => {
    try {
      if ((await hc.getSdkStatus()) !== hc.SdkAvailabilityStatus.SDK_AVAILABLE)
        return HealthAccess.Unavailable;
      await hc.initialize();
      const list: { accessType: string; recordType: string }[] =
        await hc.getGrantedPermissions();
      return list.some(
        (p) => p.recordType === 'SleepSession' && p.accessType === 'read',
      )
        ? HealthAccess.Connected
        : HealthAccess.NeedsPermission;
    } catch (e) {
      console.warn('Health Connect sleep permission check failed', e);
      return HealthAccess.Unavailable;
    }
  };

  return {
    status,
    connect: async () => {
      const now = await status();
      if (now !== HealthAccess.NeedsPermission) return now;
      try {
        await hc.requestPermission([read]);
      } catch (e) {
        console.warn('Health Connect sleep permission request failed', e);
      }
      return status();
    },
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
