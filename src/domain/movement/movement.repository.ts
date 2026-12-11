import type { MovementEntry } from './models/movementEntry';
import type { WorkoutsSource } from './movement.healthconnect';
import { HealthAccess } from '../health/models/healthAccess';

/** Movement logged by hand, by local day. Health Connect workouts are read separately and never stored. */
export interface MovementRepository {
  /** Entries from day `from` to `to` inclusive, oldest first. */
  load(from: string, to: string): Promise<MovementEntry[]>;
  add(entry: MovementEntry): Promise<void>;
  /** Replaces a logged entry's details (found by `id`); its day and when it was logged stay. */
  update(entry: MovementEntry): Promise<void>;
  remove(id: string): Promise<void>;
}

export function createMemoryMovementRepository(
  initial: MovementEntry[] = [],
): MovementRepository {
  let entries = [...initial];
  return {
    load: async (from, to) =>
      entries
        .filter((e) => e.day >= from && e.day <= to)
        .sort((a, b) => a.loggedAt.localeCompare(b.loggedAt)),
    add: async (entry) => {
      entries = [...entries, entry];
    },
    update: async (entry) => {
      entries = entries.map((e) => (e.id === entry.id ? entry : e));
    },
    remove: async (id) => {
      entries = entries.filter((e) => e.id !== id);
    },
  };
}

/** Health-app workouts for tests: asks once, and is granted if `grants`. */
export function createMemoryWorkoutsSource(
  grants = true,
  workouts: MovementEntry[] = [],
): WorkoutsSource & { asked: number } {
  let access = HealthAccess.NeedsPermission;
  const src: WorkoutsSource & { asked: number } = {
    asked: 0,
    status: async () => access,
    connect: async () => {
      if (access === HealthAccess.NeedsPermission) {
        src.asked++;
        if (grants) access = HealthAccess.Connected;
      }
      return access;
    },
    getRange: async (from, to) =>
      access === HealthAccess.Connected
        ? workouts.filter((w) => w.day >= from && w.day <= to)
        : [],
  };
  return src;
}
