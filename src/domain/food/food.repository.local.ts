import type { LocalDb } from '@shared/backend/localDb';
import type { FoodRepository } from './food.repository';
import type { FoodEntry, Meal } from './models/foodEntry';
import {
  localRowToFood,
  patchToRow,
  toLocalValue,
  type LocalFoodRow,
} from './models/foodRow';

class FoodSql {
  // `created_at` keeps entries in the order they were logged; rowid breaks a tie in the same millisecond.
  static readonly SELECT = 'SELECT * FROM food_entries';
  static readonly ORDER = 'ORDER BY created_at, rowid';
}

/** The food log on the phone, every day of it (the memory version keeps only one). */
export function createLocalFoodRepository(db: LocalDb): FoodRepository {
  return {
    async load(day) {
      return (
        await db.all<LocalFoodRow>(
          `${FoodSql.SELECT} WHERE logged_on = ? ${FoodSql.ORDER}`,
          [day],
        )
      ).map(localRowToFood);
    },
    async history(from, to) {
      const data = await db.all<LocalFoodRow>(
        `${FoodSql.SELECT} WHERE logged_on BETWEEN ? AND ? ORDER BY logged_on, created_at, rowid`,
        [from, to],
      );
      const byDay: Record<string, FoodEntry[]> = {};
      for (const row of data) {
        (byDay[row.logged_on] ??= []).push(localRowToFood(row));
      }
      return byDay;
    },
    async add(day, entry) {
      const { id, ...rest } = entry;
      const row: Record<string, unknown> = {
        id,
        logged_on: day,
        ...patchToRow(rest),
        created_at: new Date().toISOString(),
      };
      const columns = Object.keys(row);
      await db.run(
        `INSERT INTO food_entries (${columns.join(', ')})
         VALUES (${columns.map(() => '?').join(', ')})`,
        Object.values(row).map(toLocalValue),
      );
    },
    async update(id, patch) {
      const row = patchToRow(patch);
      const columns = Object.keys(row);
      if (!columns.length) return;
      await db.run(
        `UPDATE food_entries SET ${columns.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`,
        [...Object.values(row).map(toLocalValue), id],
      );
    },
    async remove(id) {
      await db.run('DELETE FROM food_entries WHERE id = ?', [id]);
    },
    async loadSkipped(day) {
      return (
        await db.all<{ meal: Meal }>(
          'SELECT meal FROM skipped_meals WHERE day = ?',
          [day],
        )
      ).map((r) => r.meal);
    },
    async skippedHistory(from, to) {
      const data = await db.all<{ day: string; meal: Meal }>(
        'SELECT day, meal FROM skipped_meals WHERE day BETWEEN ? AND ?',
        [from, to],
      );
      const out: Record<string, Meal[]> = {};
      for (const r of data) {
        (out[r.day] ??= []).push(r.meal);
      }
      return out;
    },
    async setSkipped(day, meal, skipped) {
      // Primary key (day, meal): marking twice is harmless.
      await db.run(
        skipped
          ? 'INSERT OR IGNORE INTO skipped_meals (day, meal) VALUES (?, ?)'
          : 'DELETE FROM skipped_meals WHERE day = ? AND meal = ?',
        [day, meal],
      );
    },
  };
}
