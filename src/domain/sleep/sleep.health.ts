import { Platform } from 'react-native';

import { HealthAccess } from '../health/models/healthAccess';
import { createHealthConnectSleep } from './sleep.healthconnect';
import { createHealthKitSleep } from './sleep.healthkit';
import type { SleepSample } from './models/sleepSample';
import { sleepWindow } from './models/sleepWindow';
import type { SleepReader } from './sleepReader';

/** Apple Health on iPhone, Health Connect on Android; null where there isn't one. */
export function createHealthSleep(): SleepReader | null {
  return Platform.OS === 'ios'
    ? createHealthKitSleep()
    : createHealthConnectSleep();
}

/** For tests and sample builds: these samples, readable once connected if `grants`. */
export function createMemorySleepReader(
  samples: SleepSample[] = [],
  { grants = true, access = HealthAccess.NeedsPermission } = {},
): SleepReader & { asked: number } {
  let now = access;
  const reader = {
    asked: 0,
    status: async () => now,
    connect: async () => {
      if (now === HealthAccess.NeedsPermission) {
        reader.asked++;
        if (grants) now = HealthAccess.Connected;
      }
      return now;
    },
    getRange: async (from: string, to: string) => {
      if (now !== HealthAccess.Connected) return [];
      const [start, end] = sleepWindow(from, to);
      return samples.filter(
        (s) =>
          Date.parse(s.end) > start.getTime() &&
          Date.parse(s.start) < end.getTime(),
      );
    },
  };
  return reader;
}
