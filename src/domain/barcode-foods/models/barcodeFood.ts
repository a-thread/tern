import type { FoodEntry } from '@/domain/food/models/foodEntry';
import { parseMeasure } from '@/domain/food/models/measure';
import { StoredShape } from '@shared/models/storedJson';

/** A food someone added by hand after its barcode wasn't found, so the next scan finds it. */
export type BarcodeFood = {
  barcode: string;
  /** One serving, as it was logged. */
  item: Omit<FoodEntry, 'id' | 'meal'>;
};

/** How a barcode food's item is stored. */
const ItemShape = new StoredShape(1);

export const storedItem = (item: BarcodeFood['item']) => ItemShape.stamp(item);

/** Null when the stored item isn't usable. */
export function readItem(raw: unknown): BarcodeFood['item'] | null {
  const item = ItemShape.read(raw) as BarcodeFood['item'] | null;
  if (!item || typeof item.name !== 'string') return null;
  return { ...item, measure: parseMeasure(item.measure) };
}
