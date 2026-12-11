import type { SleepEntry } from './models/sleepEntry';

/** Nights logged or rated by hand, one per day. Nights read from the health app are never stored. */
export interface SleepRepository {
  /** Entries from day `from` to `to` inclusive, oldest first. */
  load(from: string, to: string): Promise<SleepEntry[]>;
  /** Saves the day's entry, replacing any earlier one that day. */
  save(entry: SleepEntry): Promise<void>;
  remove(day: string): Promise<void>;
}

export function createMemorySleepRepository(
  initial: SleepEntry[] = [],
): SleepRepository {
  let entries = [...initial];
  return {
    load: async (from, to) =>
      entries
        .filter((e) => e.day >= from && e.day <= to)
        .sort((a, b) => a.day.localeCompare(b.day)),
    save: async (entry) => {
      entries = [...entries.filter((e) => e.day !== entry.day), entry];
    },
    remove: async (day) => {
      entries = entries.filter((e) => e.day !== day);
    },
  };
}
