/** A translation of an English file: the same keys, any words. TypeScript checks the keys match. */
export type Messages<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : Messages<T[K]>;
};
