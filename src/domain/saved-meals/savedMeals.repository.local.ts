import type { LocalDb } from '@shared/backend/localDb';
import { storedItems } from './models/savedMeals';
import { rowToSavedMeal, type SavedMealRow } from './models/savedMealRow';
import type { SavedMealsRepository } from './savedMeals.repository';

export function createLocalSavedMealsRepository(
  db: LocalDb,
): SavedMealsRepository {
  return {
    async list() {
      return (
        await db.all<SavedMealRow>(
          'SELECT id, name, items, servings, created_at FROM saved_meals ORDER BY name',
        )
      ).map(rowToSavedMeal);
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
