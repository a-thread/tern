/** The days a user marked as unwell. A day is either unwell or it isn't; adding twice is harmless. */
export interface UnwellDaysRepository {
  /** Unwell days from `from` to `to` inclusive, as YYYY-MM-DD keys. */
  load(from: string, to: string): Promise<string[]>;
  add(day: string): Promise<void>;
  remove(day: string): Promise<void>;
}

export function createMemoryUnwellDaysRepository(): UnwellDaysRepository {
  const days = new Set<string>();
  return {
    load: async (from, to) => [...days].filter((d) => d >= from && d <= to),
    add: async (day) => {
      days.add(day);
    },
    remove: async (day) => {
      days.delete(day);
    },
  };
}
