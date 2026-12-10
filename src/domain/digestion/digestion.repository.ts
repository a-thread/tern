import type { DigestionEntry } from './models/digestionEntry';

/** Each logged bowel movement, by local day. */
export interface DigestionRepository {
  /** Entries from day `from` to `to` inclusive, oldest first. */
  load(from: string, to: string): Promise<DigestionEntry[]>;
  add(entry: DigestionEntry): Promise<void>;
  rate(id: string, rating: number): Promise<void>;
  remove(id: string): Promise<void>;
}

export function createMemoryDigestionRepository(): DigestionRepository {
  let entries: DigestionEntry[] = [];
  return {
    load: async (from, to) =>
      entries
        .filter((e) => e.day >= from && e.day <= to)
        .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt)),
    add: async (entry) => {
      entries = [...entries, entry];
    },
    rate: async (id, rating) => {
      entries = entries.map((e) => (e.id === id ? { ...e, rating } : e));
    },
    remove: async (id) => {
      entries = entries.filter((e) => e.id !== id);
    },
  };
}
