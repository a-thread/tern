type Shape = Record<string, unknown>;

/** Turns one version of a stored shape into the next. */
export type ShapeUpgrade = (older: Shape) => Shape;

/**
 * The shape of JSON kept in storage, saved with its version as `v` so a later shape can
 * upgrade older rows on read. A value saved before versions is version 1.
 */
export class StoredShape {
  /** `upgrades[n]` turns version n into version n + 1. */
  constructor(
    readonly current: number,
    private readonly upgrades: Readonly<Record<number, ShapeUpgrade>> = {},
  ) {}

  stamp<T extends object>(value: T): T & { v: number } {
    return { ...value, v: this.current };
  }

  /** Null for anything that isn't an object. A newer version, from a newer app, is read as is. */
  read(raw: unknown): Shape | null {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    let value = raw as Shape;
    let version = typeof value.v === 'number' ? value.v : 1;
    while (version < this.current) {
      const upgrade = this.upgrades[version];
      if (!upgrade) throw new Error(`No upgrade from version ${version}`);
      value = upgrade(value);
      version += 1;
    }
    const rest = { ...value };
    delete rest.v;
    return rest;
  }
}
