export enum SleepStage {
  InBed = 'inBed',
  /** Asleep, with no stage given (older devices, a phone's own estimate). */
  Asleep = 'asleep',
  Awake = 'awake',
  Light = 'light',
  Deep = 'deep',
  Rem = 'rem',
}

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
