import type { SqlValue } from '../../localDb';
import type { SyncTable } from '../syncTables';

/** JSON with its keys in order, since Postgres's jsonb reorders them. */
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function sameValue(
  s: SyncTable,
  column: string,
  stored: unknown,
  next: SqlValue,
) {
  if (
    s.json?.includes(column) &&
    typeof stored === 'string' &&
    typeof next === 'string'
  ) {
    return canonical(JSON.parse(stored)) === canonical(JSON.parse(next));
  }
  return stored === next;
}
