export enum Category {
  Everyday = 'everyday',
  MultiWord = 'multi-word',
  Plural = 'plurals',
  Accent = 'accents',
  Brand = 'brand',
  Repeats = 'repeats',
  HalfTyped = 'half-typed',
  Typo = 'typos',
  History = 'history',
}

export type SearchCase = {
  q: string;
  category: Category;
  /**
   * Any of these passes: "Name" (any detail), "Name · detail", "^Name" for a name that is it or goes on after a
   * comma, or "@words" for a row whose name or brand has them as whole words.
   */
  expect: string[];
  /** One of them must be in this many top rows; 1 when unset. */
  within?: number;
  /** All of this many top rows must match. */
  every?: number;
  /** `every` is met by fewer rows: the recording has one product, which should show once. */
  orFewer?: boolean;
  /** No two of this many top rows may share a name. */
  distinct?: number;
  /** Fixture keys of the recorded answers that arrive after the phone's results. */
  off?: string;
  usda?: string;
  /** No food on the phone or in a fixture matches `expect`: the list lacks it. */
  absent?: boolean;
  /** Why search gets this wrong today. Delete once it passes. */
  miss?: string;
  /** A known miss's row for what's wanted today, so it can't sink further unnoticed. */
  at?: number;
};
