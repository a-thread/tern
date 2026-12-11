/** What a stretch of a night was, as the health apps record it. */
export enum SleepStage {
  InBed = 'inBed',
  /** Asleep, with no stage given (older devices, a phone's own estimate). */
  Asleep = 'asleep',
  Awake = 'awake',
  Light = 'light',
  Deep = 'deep',
  Rem = 'rem',
}

/** Which stages count as sleep, and which only a tracker with stages records. */
export class SleepStages {
  static readonly ASLEEP: readonly SleepStage[] = [
    SleepStage.Asleep,
    SleepStage.Light,
    SleepStage.Deep,
    SleepStage.Rem,
  ];
  static readonly STAGED: readonly SleepStage[] = [
    SleepStage.Light,
    SleepStage.Deep,
    SleepStage.Rem,
  ];
}

/** One stretch read from the health app. `source` tells a ring from a watch from the phone. */
export type SleepSample = {
  start: string;
  end: string;
  stage: SleepStage;
  source: string;
};
