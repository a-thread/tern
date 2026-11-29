import type { TernClient } from '@shared/backend/supabase';
import { ok, rows } from '@shared/backend/query';
import {
  cleanServings,
  readItems,
  storedItems,
  type SavedMeal,
} from './models/savedMeals';
import type { SavedMealsRepository } from './savedMeals.repository';

type Row = {
  id: string;
  name: string;
  items: unknown;
  servings: number;
  created_at: string;
};

export function createSupabaseSavedMealsRepository(
  db: TernClient,
): SavedMealsRepository {
  return {
    async list() {
      return (
        await rows<Row>(
          db
            .from('saved_meals')
            .select('id, name, items, servings, created_at')
            .order('name'),
        )
      ).map((r) => ({
        id: r.id,
        name: r.name,
        items: readItems(r.items),
        servings: cleanServings(r.servings),
        createdAt: r.created_at,
      }));
    },
    async save(meal: SavedMeal) {
      // user_id defaults to auth.uid() on insert; the id is chosen by the client.
      await ok(
        db.from('saved_meals').upsert(
          {
            id: meal.id,
            name: meal.name,
            items: storedItems(meal.items),
            servings: meal.servings,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' },
        ),
      );
    },
    async remove(id) {
      await ok(db.from('saved_meals').delete().eq('id', id));
    },
  };
}
