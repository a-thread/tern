import type { HealthReader } from '../health/healthReader';
import type { SleepSample } from './models/sleepSample';

/** Sleep from the phone's health app, read live and never stored. */
export type SleepReader = HealthReader<SleepSample[]>;
