import { type TipOption, TipResult } from '../subscription/models/subscription';

/** One-off tips, which have nothing to do with holding Plus. */
export interface TipJarRepository {
  /** The tip jar's amounts, as priced for this person; empty when the store has none. */
  tips(): Promise<TipOption[]>;
  /** Leaves a tip: paid, backed out of, or waiting on the payment. Throws if the store failed. */
  tip(id: string): Promise<TipResult>;
}

const SAMPLE_TIPS: TipOption[] = [2.99, 4.99, 9.99].map((amount) => ({
  id: `sample_tip_${amount}`,
  price: `$${amount.toFixed(2)}`,
  amount,
  currency: 'USD',
}));

export function createMemoryTipJarRepository(): TipJarRepository {
  return {
    tips: async () => [...SAMPLE_TIPS],
    tip: async (id) => {
      if (!SAMPLE_TIPS.some((t) => t.id === id))
        throw new Error(`No tip ${id}`);
      return TipResult.Paid;
    },
  };
}

/** Release builds without a store key. */
export function createUnavailableTipJarRepository(): TipJarRepository {
  return {
    tips: async () => [],
    tip: async () => {
      throw new Error('Tips are not available in this build');
    },
  };
}
