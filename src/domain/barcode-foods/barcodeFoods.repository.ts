import type { BarcodeFood } from './models/barcodeFood';

/** One food per barcode; saving the same barcode again replaces it. */
export interface BarcodeFoodsRepository {
  find(barcode: string): Promise<BarcodeFood | null>;
  save(food: BarcodeFood): Promise<void>;
}

export function createMemoryBarcodeFoodsRepository(): BarcodeFoodsRepository {
  const foods = new Map<string, BarcodeFood>();
  return {
    find: async (barcode) => foods.get(barcode) ?? null,
    save: async (food) => {
      foods.set(food.barcode, food);
    },
  };
}
