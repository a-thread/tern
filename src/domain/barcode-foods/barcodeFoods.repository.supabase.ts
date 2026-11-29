import type { TernClient } from '@shared/backend/supabase';
import { ok, rows } from '@shared/backend/query';
import { readItem, storedItem } from './models/barcodeFood';
import type { BarcodeFoodsRepository } from './barcodeFoods.repository';

type BarcodeFoodRow = { barcode: string; item: unknown };

export function createSupabaseBarcodeFoodsRepository(
  db: TernClient,
): BarcodeFoodsRepository {
  return {
    async find(barcode) {
      const [row] = await rows<BarcodeFoodRow>(
        db
          .from('barcode_foods')
          .select('barcode, item')
          .eq('barcode', barcode)
          .limit(1),
      );
      const item = row && readItem(row.item);
      return item ? { barcode: row.barcode, item } : null;
    },
    async save(food) {
      await ok(
        db.from('barcode_foods').upsert(
          {
            barcode: food.barcode,
            item: storedItem(food.item),
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,barcode' },
        ),
      );
    },
  };
}
