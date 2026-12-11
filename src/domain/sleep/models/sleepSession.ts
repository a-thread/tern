import { SleepStage, type SleepSample } from './sleepSample';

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
