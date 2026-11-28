import type { TernClient } from '@shared/backend/supabase';
import { ok, rows } from '@shared/backend/query';
import type { BarcodeFood } from './models/barcodeFood';
import type { BarcodeFoodsRepository } from './barcodeFoods.repository';

type BarcodeFoodRow = { barcode: string; item: BarcodeFood['item'] };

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
      return row ? { barcode: row.barcode, item: row.item } : null;
    },
    async save(food) {
      await ok(
        db.from('barcode_foods').upsert(
          {
            barcode: food.barcode,
            item: food.item,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,barcode' },
        ),
      );
    },
  };
}
