import { TrackerId } from './tracker';

export class UnwellTrackers {
  /** All Today keeps on an unwell day, until "Log something" brings back the rest. */
  static readonly TRACKERS: readonly TrackerId[] = [
    TrackerId.Medication,
    TrackerId.Water,
    TrackerId.CheckIn,
  ];
}
