import { DataTables, toColumn } from '@shared/backend/dataTables';
import type { RowRef } from '@shared/backend/sync/syncEngine';
import { canonical } from '@shared/backend/sync/utils/sameValue';
import type { TernExport } from '../../settings/models/ternExport';

/** What a phone copied from an account, so renewing can tell each side's changes apart. */
export type CopyBase = {
  settings: string | null;
  /** A fingerprint of each row, by table and key. */
  rows: Record<string, string>;
};

export type MergePlan = {
  /** Rows to send; one that isn't on the phone goes as a deletion. */
  send: RowRef[];
  /** Rows another phone removed, to remove from this one. */
  drop: RowRef[];
  sendSettings: boolean;
};

type Entry = RowRef & { print: string };

/** FNV-1a, to keep the noted copy small. */
function hash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

const settingsPrint = (settings: unknown) =>
  settings ? hash(canonical(settings)) : null;

/** Every row of an export, written one way whether it came from the phone or the account. */
function rowsOf(copy: TernExport): Map<string, Entry> {
  const out = new Map<string, Entry>();
  for (const spec of DataTables.ALL) {
    const json: readonly string[] = 'json' in spec ? spec.json : [];
    for (const item of copy[spec.list] as Record<string, unknown>[]) {
      const value = (column: string) => {
        const raw = item[column] ?? null;
        if (raw === null) return null;
        return json.includes(column)
          ? canonical(raw)
          : toColumn(spec, column, raw);
      };
      const key = Object.fromEntries(spec.key.map((k) => [k, value(k)]));
      out.set(`${spec.table}|${JSON.stringify(key)}`, {
        table: spec.table,
        key,
        print: hash(JSON.stringify(spec.columns.map(value))),
      });
    }
  }
  return out;
}

/** Notes what `phone` took from `account`; a row it couldn't take is left out, so it's never removed. */
export function copyBase(account: TernExport, phone: TernExport): CopyBase {
  const held = rowsOf(phone);
  return {
    settings: settingsPrint(account.settings),
    rows: Object.fromEntries(
      [...rowsOf(account)]
        .filter(([id]) => held.has(id))
        .map(([id, row]) => [id, row.print]),
    ),
  };
}

export function readCopyBase(raw: string | null): CopyBase | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as CopyBase;
    return value?.rows ? value : null;
  } catch {
    return null;
  }
}

/**
 * Three ways: what changed on the phone is sent, what changed only in the account stays, and a
 * deletion counts unless the other side edited the row. An erased account takes the phone's log.
 */
export function mergePlan(
  base: CopyBase,
  phone: TernExport,
  account: TernExport,
): MergePlan {
  const mine = rowsOf(phone);
  const theirs = rowsOf(account);
  const erased = theirs.size === 0;
  const send: RowRef[] = [];
  const drop: RowRef[] = [];
  for (const [id, row] of mine) {
    const ref = { table: row.table, key: row.key };
    if (erased || row.print !== base.rows[id]) send.push(ref);
    else if (!theirs.has(id)) drop.push(ref);
  }
  for (const [id, row] of theirs) {
    // Removed here, and untouched there since.
    if (!mine.has(id) && base.rows[id] === row.print)
      send.push({ table: row.table, key: row.key });
  }
  const theirSettings = settingsPrint(account.settings);
  const sendSettings =
    theirSettings === null ||
    (theirSettings === base.settings &&
      settingsPrint(phone.settings) !== base.settings);
  return { send, drop, sendSettings };
}
