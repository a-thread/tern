import type { LocalDb } from '@shared/backend/localDb';
import type { BarcodeFoodsRepository } from './barcodeFoods.repository';
import { readItem, storedItem } from './models/barcodeFood';

export function createLocalBarcodeFoodsRepository(
  db: LocalDb,
): BarcodeFoodsRepository {
  return {
    async find(barcode) {
      const [row] = await db.all<{ barcode: string; item: string }>(
        'SELECT barcode, item FROM barcode_foods WHERE barcode = ?',
        [barcode],
      );
      const item = row && readItem(JSON.parse(row.item));
      return item ? { barcode: row.barcode, item } : null;
    },
    async save(food) {
      await db.run(
        'INSERT OR REPLACE INTO barcode_foods (barcode, item, updated_at) VALUES (?, ?, ?)',
        [
          food.barcode,
          JSON.stringify(storedItem(food.item)),
          new Date().toISOString(),
        ],
      );
    },
  };
}
