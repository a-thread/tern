import type { HealthReader } from '../health/healthReader';
import type { SleepSample } from './models/sleepSample';

export type SleepReader = HealthReader<SleepSample[]>;
