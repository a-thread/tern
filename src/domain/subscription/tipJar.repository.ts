import type { TipOption, TipResult } from './models/subscription';

/** One-off tips, which have nothing to do with holding Plus. */
export interface TipJarRepository {
  /** The tip jar's amounts, as priced for this person; empty when the store has none. */
  tips(): Promise<TipOption[]>;
  /** Leaves a tip: paid, backed out of, or waiting on the payment. Throws if the store failed. */
  tip(id: string): Promise<TipResult>;
}
