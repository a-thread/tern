import type { LocalDb } from '@shared/backend/localDb';
import type { MovementRepository } from './movement.repository';
import {
  Activity,
  Effort,
  type MovementEntry,
  MovementSource,
} from './models/movementEntry';

type MovementRow = {
  id: string;
  day: string;
  activity: string;
  minutes: number;
  effort: string | null;
  distance_m: number | null;
  steps?: number | null;
  logged_at: string;
};

const ACTIVITIES = new Set<string>(Object.values(Activity));
const EFFORTS = new Set<string>(Object.values(Effort));

export const rowToMovement = (row: MovementRow): MovementEntry => ({
  id: row.id,
  day: row.day,
  activity: ACTIVITIES.has(row.activity)
    ? (row.activity as Activity)
    : Activity.Other,
  minutes: Number(row.minutes),
  effort: row.effort && EFFORTS.has(row.effort) ? (row.effort as Effort) : null,
  distanceM: row.distance_m ?? null,
  steps: row.steps ?? null,
  source: MovementSource.Manual,
  loggedAt: row.logged_at,
});

export function createLocalMovementRepository(db: LocalDb): MovementRepository {
  return {
    async load(from, to) {
      return (
        await db.all<Parameters<typeof rowToMovement>[0]>(
          `SELECT id, day, activity, minutes, effort, distance_m, steps, logged_at
           FROM movement_entries WHERE day BETWEEN ? AND ? ORDER BY logged_at`,
          [from, to],
        )
      ).map(rowToMovement);
    },
    async add(entry) {
      await db.run(
        `INSERT INTO movement_entries (id, day, activity, minutes, effort, distance_m, steps, logged_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          entry.id,
          entry.day,
          entry.activity,
          entry.minutes,
          entry.effort,
          entry.distanceM ?? null,
          entry.steps ?? null,
          entry.loggedAt,
        ],
      );
    },
    async update(entry) {
      await db.run(
        `UPDATE movement_entries SET activity = ?, minutes = ?, effort = ?, distance_m = ?, steps = ?
         WHERE id = ?`,
        [
          entry.activity,
          entry.minutes,
          entry.effort,
          entry.distanceM ?? null,
          entry.steps ?? null,
          entry.id,
        ],
      );
    },
    async remove(id) {
      await db.run('DELETE FROM movement_entries WHERE id = ?', [id]);
    },
  };
}
