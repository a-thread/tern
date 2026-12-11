import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import {
  askToRead,
  loadHealthConnect,
  readAccess,
} from '../health/healthConnect';
import { HealthAccess } from '../health/models/healthAccess';
import type { HealthReader } from '../health/healthReader';
import {
  Activity,
  isValidMinutes,
  type MovementEntry,
  MovementSource,
} from './models/movementEntry';

/** Workouts from the phone's health app, as read-only movement entries. */
export type WorkoutsSource = HealthReader<MovementEntry[]>;

/** Health Connect's exercise type names, read as the activities Tern offers. */
export function activityForExercise(name: string | undefined): Activity {
  const n = (name ?? '').toUpperCase();
  const rules: [RegExp, Activity][] = [
    [/HIK/, Activity.Hike],
    [/WALK|STAIR/, Activity.Walk],
    [/RUN/, Activity.Run],
    [/BIK|CYCL|SPINNING/, Activity.Bike],
    [/SWIM/, Activity.Swim],
    [/ROW/, Activity.Rowing],
    [/ELLIPTICAL/, Activity.Elliptical],
    [/KAYAK|PADDL|CANOE/, Activity.Kayaking],
    [/HIGH_INTENSITY/, Activity.Hiit],
    [/STRENGTH|WEIGHT|CALISTHENICS/, Activity.Strength],
    [/PILATES/, Activity.Pilates],
    [/YOGA/, Activity.Yoga],
    [/STRETCH/, Activity.Stretching],
    [/DANC/, Activity.Dancing],
    [/AEROBIC/, Activity.Aerobics],
    [/BOXING/, Activity.Boxing],
    [/MARTIAL/, Activity.MartialArts],
    [/BASKETBALL/, Activity.Basketball],
    [/SOCCER/, Activity.Soccer],
    [/TENNIS/, Activity.Tennis],
    [/VOLLEYBALL/, Activity.Volleyball],
    [/GOLF/, Activity.Golf],
    [/CLIMB/, Activity.Climbing],
    [/SKI/, Activity.Skiing],
    [/SKAT/, Activity.Skating],
    [/BOOT_CAMP|CLASS/, Activity.Aerobics],
  ];
  return rules.find(([re]) => re.test(n))?.[1] ?? Activity.Other;
}

// The common Health Connect exercise types, by number, for when the library doesn't name them.
const EXERCISE_NAMES: Record<number, string> = {
  8: 'BIKING',
  9: 'BIKING_STATIONARY',
  36: 'HIGH_INTENSITY_INTERVAL_TRAINING',
  48: 'PILATES',
  56: 'RUNNING',
  57: 'RUNNING_TREADMILL',
  70: 'STRENGTH_TRAINING',
  73: 'SWIMMING_OPEN_WATER',
  74: 'SWIMMING_POOL',
  79: 'WALKING',
  81: 'WEIGHTLIFTING',
  83: 'YOGA',
};

export type ExerciseSessionRecord = {
  startTime: string;
  endTime: string;
  exerciseType?: number;
  metadata?: { id?: string };
};

/** One recorded workout as movement on the day it started; null when it has no usable length. */
export function sessionToEntry(
  r: ExerciseSessionRecord,
  nameOf: (type: number | undefined) => string | undefined = (t) =>
    t === undefined ? undefined : EXERCISE_NAMES[t],
): MovementEntry | null {
  const start = Date.parse(r.startTime);
  const end = Date.parse(r.endTime);
  const minutes = Math.round((end - start) / 60_000);
  if (!Number.isFinite(minutes) || !isValidMinutes(minutes)) return null;
  return {
    id: `hc-${r.metadata?.id ?? r.startTime}`,
    day: dayKey(new Date(start)),
    activity: activityForExercise(nameOf(r.exerciseType)),
    minutes,
    effort: null,
    source: MovementSource.HealthConnect,
    loggedAt: new Date(start).toISOString(),
  };
}

/** Same switch as steps (EXPO_PUBLIC_HEALTH=1); null otherwise or off Android. */
export function createHealthConnectWorkouts(): WorkoutsSource | null {
  const hc = loadHealthConnect();
  if (typeof hc?.readRecords !== 'function') return null;

  // The library's own names when it has them (ExerciseType.WALKING = 79), else the table above.
  const names: Record<number, string> = hc.ExerciseType
    ? Object.fromEntries(
        Object.entries(hc.ExerciseType as Record<string, number>).map(
          ([k, v]) => [v, k],
        ),
      )
    : EXERCISE_NAMES;

  const status = () => readAccess(hc, 'ExerciseSession');

  return {
    status,
    connect: () => askToRead(hc, 'ExerciseSession'),
    getRange: async (from, to) => {
      if ((await status()) !== HealthAccess.Connected) return [];
      const res: { records?: ExerciseSessionRecord[] } = await hc.readRecords(
        'ExerciseSession',
        {
          timeRangeFilter: {
            operator: 'between',
            startTime: parseDayKey(from).toISOString(),
            endTime: parseDayKey(addDays(to, 1)).toISOString(),
          },
        },
      );
      return (res.records ?? [])
        .map((r) =>
          sessionToEntry(r, (t) =>
            t === undefined ? undefined : (names[t] ?? EXERCISE_NAMES[t]),
          ),
        )
        .filter((e): e is MovementEntry => !!e);
    },
  };
}
