import type { LocalDb } from '@shared/backend/localDb';
import type { BarcodeFoodsRepository } from './barcodeFoods.repository';

export function createLocalBarcodeFoodsRepository(
  db: LocalDb,
): BarcodeFoodsRepository {
  return {
    async find(barcode) {
      const [row] = await db.all<{ barcode: string; item: string }>(
        'SELECT barcode, item FROM barcode_foods WHERE barcode = ?',
        [barcode],
      );
      return row ? { barcode: row.barcode, item: JSON.parse(row.item) } : null;
    },
    async save(food) {
      await db.run(
        'INSERT OR REPLACE INTO barcode_foods (barcode, item, updated_at) VALUES (?, ?, ?)',
        [food.barcode, JSON.stringify(food.item), new Date().toISOString()],
      );
    },
  };
}
