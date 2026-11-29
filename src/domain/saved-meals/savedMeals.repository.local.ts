import type { LocalDb } from '@shared/backend/localDb';
import { cleanServings, readItems, storedItems } from './models/savedMeals';
import type { SavedMealsRepository } from './savedMeals.repository';

type Row = {
  id: string;
  name: string;
  items: string;
  servings: number;
  created_at: string;
};

export function createLocalSavedMealsRepository(
  db: LocalDb,
): SavedMealsRepository {
  return {
    async list() {
      return (
        await db.all<Row>(
          'SELECT id, name, items, servings, created_at FROM saved_meals ORDER BY name',
        )
      ).map((r) => ({
        id: r.id,
        name: r.name,
        items: readItems(JSON.parse(r.items)),
        servings: cleanServings(r.servings),
        createdAt: r.created_at,
      }));
    },
    async save(meal) {
      // Inserts or updates by id; an update keeps when the meal was first saved.
      await db.run(
        `INSERT INTO saved_meals (id, name, items, servings, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           name = excluded.name, items = excluded.items, servings = excluded.servings,
           updated_at = excluded.updated_at`,
        [
          meal.id,
          meal.name,
          JSON.stringify(storedItems(meal.items)),
          meal.servings,
          meal.createdAt,
          new Date().toISOString(),
        ],
      );
    },
    async remove(id) {
      await db.run('DELETE FROM saved_meals WHERE id = ?', [id]);
    },
  };
}
