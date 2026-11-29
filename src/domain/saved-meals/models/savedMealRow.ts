import { cleanServings, readItems, type SavedMeal } from './savedMeals';

/** A `saved_meals` row as SQLite stores it: `items` is JSON text. */
export type SavedMealRow = {
  id: string;
  name: string;
  items: string;
  servings: number;
  created_at: string;
};

export const rowToSavedMeal = (row: SavedMealRow): SavedMeal => ({
  id: row.id,
  name: row.name,
  items: readItems(JSON.parse(row.items)),
  servings: cleanServings(row.servings),
  createdAt: row.created_at,
});
