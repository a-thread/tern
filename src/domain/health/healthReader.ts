import type { HealthAccess } from './models/healthAccess';

/** One kind of data read from the phone's health app (steps, workouts). Read live, never stored. */
export interface HealthReader<T> {
  status(): Promise<HealthAccess>;
  /** Asks for permission to read this kind of data, if it hasn't been asked yet. */
  connect(): Promise<HealthAccess>;
  /** From day `from` to `to` inclusive; empty unless connected. */
  getRange(from: string, to: string): Promise<T>;
  /** Drops anything cached, so the next read asks the health app again. */
  forget?(): void;
}
