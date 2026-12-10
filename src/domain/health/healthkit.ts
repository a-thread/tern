import { Platform } from 'react-native';

import { healthEnabled } from './healthEnabled';

/** A workout as HealthKit reports it, trimmed to what Tern uses. */
export type HealthKitWorkout = {
  id: string;
  start: Date;
  end: Date;
  /** HKWorkoutActivityType's raw value (Apple's own numbering, e.g. 37 = running). */
  activityType: number;
};

/** So adapters test without the native library. */
export interface HealthKitApi {
  /** False on a device without Apple Health (e.g. some iPads) or when it is restricted. */
  isAvailable(): Promise<boolean>;
  /** True until the permission sheet has been shown for these types. HealthKit never says what was answered. */
  needsAuthorization(types: readonly string[]): Promise<boolean>;
  /** One sheet for every type Tern reads; it only lists the types not asked about yet. */
  requestAuthorization(): Promise<void>;
  /** Total steps for each local day from `from` (a local midnight) up to `to`, already de-duplicated across sources. */
  dailySteps(from: Date, to: Date): Promise<{ day: Date; steps: number }[]>;
  /** Workouts that started between `from` and `to`. */
  workouts(from: Date, to: Date): Promise<HealthKitWorkout[]>;
}

/** The HealthKit types Tern reads. Each is checked on its own, so adding one never asks again for the others. */
export class HealthKitTypes {
  static readonly STEPS = 'HKQuantityTypeIdentifierStepCount';
  static readonly WORKOUTS = 'HKWorkoutTypeIdentifier';
  static readonly ALL = [HealthKitTypes.STEPS, HealthKitTypes.WORKOUTS];
}
// AuthorizationRequestStatus.shouldRequest in the library: the sheet has not been shown yet.
const SHOULD_REQUEST = 1;

/** The slice of `@kingstinct/react-native-healthkit` that Tern uses. */
export type HealthKitModule = {
  isHealthDataAvailableAsync: () => Promise<boolean>;
  getRequestStatusForAuthorization: (types: {
    toRead: readonly string[];
  }) => Promise<number>;
  requestAuthorization: (types: {
    toRead: readonly string[];
  }) => Promise<boolean>;
  queryStatisticsCollectionForQuantity: (
    identifier: string,
    statistics: readonly string[],
    anchorDate: Date,
    interval: { day: number },
    options?: {
      unit?: string;
      filter?: { date?: { startDate?: Date; endDate?: Date } };
    },
  ) => Promise<
    readonly { startDate?: Date; sumQuantity?: { quantity: number } }[]
  >;
  queryWorkoutSamples: (options: {
    limit: number;
    ascending?: boolean;
    filter?: { date?: { startDate?: Date; endDate?: Date } };
  }) => Promise<
    readonly {
      toJSON(): {
        uuid: string;
        startDate: Date;
        endDate: Date;
        workoutActivityType: number;
      };
      dispose?: () => void;
    }[]
  >;
};

export function createHealthKitApi(hk: HealthKitModule): HealthKitApi {
  return {
    isAvailable: () => hk.isHealthDataAvailableAsync(),
    needsAuthorization: async (toRead) =>
      (await hk.getRequestStatusForAuthorization({ toRead })) ===
      SHOULD_REQUEST,
    requestAuthorization: async () => {
      await hk.requestAuthorization({ toRead: HealthKitTypes.ALL });
    },
    dailySteps: async (from, to) => {
      const rows = await hk.queryStatisticsCollectionForQuantity(
        HealthKitTypes.STEPS,
        ['cumulativeSum'],
        from,
        { day: 1 },
        {
          unit: 'count',
          filter: { date: { startDate: from, endDate: to } },
        },
      );
      return rows
        .filter((r) => r.startDate)
        .map((r) => ({
          day: r.startDate as Date,
          steps: r.sumQuantity?.quantity ?? 0,
        }));
    },
    workouts: async (from, to) => {
      const samples = await hk.queryWorkoutSamples({
        limit: 0,
        ascending: true,
        filter: { date: { startDate: from, endDate: to } },
      });
      return samples.map((sample) => {
        const w = sample.toJSON();
        sample.dispose?.(); // the native sample must be released once read
        return {
          id: w.uuid,
          start: w.startDate,
          end: w.endDate,
          activityType: Number(w.workoutActivityType),
        };
      });
    },
  };
}

/** Null off iPhone, with the flag off, or without the package (Metro fails on its require even in try/catch). */
export function loadHealthKit(): HealthKitApi | null {
  if (Platform.OS !== 'ios' || !healthEnabled()) return null;
  let hk: HealthKitModule;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    hk = require('@kingstinct/react-native-healthkit');
  } catch {
    return null;
  }
  if (typeof hk?.requestAuthorization !== 'function') return null;
  return createHealthKitApi(hk);
}
