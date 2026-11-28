import type { FoodEntry } from '@/domain/food/models/foodEntry';

/** A food someone added by hand after its barcode wasn't found, so the next scan finds it. */
export type BarcodeFood = {
  barcode: string;
  /** One serving, as it was logged. */
  item: Omit<FoodEntry, 'id' | 'meal'>;
};
