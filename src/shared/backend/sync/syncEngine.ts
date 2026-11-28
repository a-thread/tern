import { inTransaction, type LocalDb, type SqlValue } from '../localDb';
import {
  DataTables,
  fromColumns,
  toColumn,
  type DataTable,
} from '../dataTables';
import { getLocalMeta, LocalMetaKey, setLocalMeta } from '../localMeta';

type Row = Record<string, unknown>;

/** A table as sync sees it: the data tables, plus settings, which is one row. */
export type SyncTable = Omit<DataTable, 'list'> & {
  /** Columns the phone's row always has: settings is row 1. */
  fixed?: Readonly<Record<string, SqlValue>>;
};

const SETTINGS: SyncTable = {
  table: 'settings',
  key: [],
  columns: ['data', 'updated_at'],
  json: ['data'],
  times: ['updated_at'],
  fixed: { id: 1 },
};

export const SYNC_TABLES: readonly SyncTable[] = [SETTINGS, ...DataTables.ALL];

/** A row to write to the account, or one to delete there. */
export type SyncChange =
  { table: string; row: Row } | { table: string; key: Row; deleted: true };

export type SyncDeletion = { tbl: string; key: Row; deleted_at: string };

/**
 * What a phone has seen: `version`, the account's change counter, and per table (and for
 * `deletions`) the newest time it read. Null means from the start.
 */
export type SyncSince = Record<string, string | number | null>;

/** One answer to a pull: nothing new since `version`, or up to `page_size` rows per list. */
export type SyncPage =
  | { version: number; unchanged: true }
  | {
      version: number;
      unchanged?: false;
      /** Each row with its `synced_at`, oldest first. */
      tables: Record<string, Row[]>;
      deletions: SyncDeletion[];
      page_size: number;
    };

/** The account's side (`supabase/migrations/20261129000000_phone_first_sync.sql`). */
export interface SyncServer {
  /** The changes it refused, by index, with why. */
  push(changes: SyncChange[]): Promise<{ index: number; error: string }[]>;
  /** Everything changed since `since`, in one request. */
  pull(since: SyncSince): Promise<SyncPage>;
}

export class SyncLimits {
  /** Changes sent per request. */
  static readonly BATCH = 200;

  /** Pulls look back this far past the last row seen, for rows whose write was still in flight. */
  static readonly OVERLAP_MS = 5 * 60 * 1000;

  /** The account keeps deletions 90 days; past this, a phone reads everything again. */
  static readonly DELETIONS_TRUSTED_DAYS = 80;
}

const DELETIONS = 'deletions';
const VERSION = 'version';
const cursorKey = (name: string) => `sync_cursor:${name}`;

/** The key as the outbox triggers write it (`json_object`, in key order), so the two compare. */
const keyText = (spec: SyncTable, row: Row) =>
  JSON.stringify(Object.fromEntries(spec.key.map((k) => [k, row[k]])));

const spec = (table: string) => SYNC_TABLES.find((t) => t.table === table);

/** JSON with its keys in order, since Postgres's jsonb reorders them. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** Whether a stored value and an incoming one (as `toColumn` makes it) are the same. */
function sameValue(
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

/** Postgres and the phone write times differently ("+00:00", microseconds), so compare as times. */
const later = (a: string | null, b: string) =>
  a === null || new Date(b).getTime() > new Date(a).getTime()
    ? new Date(b).toISOString()
    : a;

const lookBack = (cursor: string | null) =>
  cursor === null
    ? null
    : new Date(
        new Date(cursor).getTime() - SyncLimits.OVERLAP_MS,
      ).toISOString();

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size)
    out.push(items.slice(i, i + size));
  return out;
}

const whereKey = (s: SyncTable) =>
  s.fixed
    ? Object.keys(s.fixed)
        .map((k) => `${k} = ?`)
        .join(' AND ')
    : s.key.map((k) => `${k} = ?`).join(' AND ');

const keyParams = (s: SyncTable, key: Row): SqlValue[] =>
  s.fixed
    ? Object.values(s.fixed)
    : s.key.map((k) => (key[k] ?? null) as SqlValue);

export type SyncEngine = ReturnType<typeof createSyncEngine>;

/** Keeps the phone's log and the account's in step: newest write to a row wins. I/O only. */
export function createSyncEngine(db: LocalDb, server: SyncServer) {
  let running: Promise<Set<string>> | null = null;

  /** Writes the account's changes here without noting them to send back. */
  const quietly = (work: () => Promise<void>) =>
    inTransaction(db, async () => {
      await setLocalMeta(db, LocalMetaKey.SYNC_APPLYING, '1');
      await work();
      await setLocalMeta(db, LocalMetaKey.SYNC_APPLYING, null);
    });

  async function changeFor(s: SyncTable, key: Row): Promise<SyncChange> {
    const [row] = await db.all<Row>(
      `SELECT ${s.columns.join(', ')} FROM ${s.table} WHERE ${whereKey(s)}`,
      keyParams(s, key),
    );
    return row
      ? { table: s.table, row: fromColumns(s, row) }
      : { table: s.table, key, deleted: true };
  }

  /** Sends what's waiting, oldest first, in batches; a batch leaves the outbox once it's in. */
  async function push(): Promise<number> {
    const waiting = await db.all<{ seq: number; tbl: string; key: string }>(
      'SELECT seq, tbl, key FROM sync_outbox ORDER BY seq',
    );
    // Several edits to one row send its state once.
    const latest = new Map<string, (typeof waiting)[number]>();
    for (const w of waiting) latest.set(`${w.tbl}|${w.key}`, w);
    const items = [...latest.values()]
      .filter((w) => spec(w.tbl))
      .sort((a, b) => a.seq - b.seq);
    for (const batch of chunks(items, SyncLimits.BATCH)) {
      const changes = await Promise.all(
        batch.map((w) => changeFor(spec(w.tbl)!, JSON.parse(w.key) as Row)),
      );
      const refused = await server.push(changes);
      // Sending it again would be refused again; the phone keeps its copy.
      for (const r of refused) {
        console.warn(
          'The account refused a synced change',
          changes[r.index],
          r.error,
        );
      }
      await inTransaction(db, async () => {
        for (const w of batch) {
          await db.run(
            'DELETE FROM sync_outbox WHERE tbl = ? AND key = ? AND seq <= ?',
            [w.tbl, w.key, w.seq],
          );
        }
      });
    }
    // Rows of tables this version doesn't know are dropped rather than retried forever.
    await db.run(
      `DELETE FROM sync_outbox WHERE tbl NOT IN (${SYNC_TABLES.map(() => '?').join(', ')})`,
      SYNC_TABLES.map((t) => t.table),
    );
    return items.length;
  }

  async function waitingKeys(): Promise<Set<string>> {
    const rows = await db.all<{ tbl: string; key: string }>(
      'SELECT tbl, key FROM sync_outbox',
    );
    return new Set(rows.map((r) => `${r.tbl}|${r.key}`));
  }

  /** Writes the account's row here; false when the phone already had it as it is. */
  async function writeIfChanged(s: SyncTable, row: Row): Promise<boolean> {
    const values = s.columns.map((c) => toColumn(s, c, row[c]));
    const [stored] = await db.all<Row>(
      `SELECT ${s.columns.join(', ')} FROM ${s.table} WHERE ${whereKey(s)}`,
      keyParams(s, row),
    );
    if (
      stored &&
      s.columns.every((c, i) => sameValue(s, c, stored[c], values[i]))
    ) {
      return false;
    }
    const columns = [...Object.keys(s.fixed ?? {}), ...s.columns];
    await db.run(
      `INSERT OR REPLACE INTO ${s.table} (${columns.join(', ')})
       VALUES (${columns.map(() => '?').join(', ')})`,
      [...Object.values(s.fixed ?? {}), ...values],
    );
    return true;
  }

  /** False when the phone didn't have the row. */
  async function deleteIfHere(s: SyncTable, key: Row): Promise<boolean> {
    const found = await db.all(
      `SELECT 1 FROM ${s.table} WHERE ${whereKey(s)}`,
      keyParams(s, key),
    );
    if (found.length === 0) return false;
    await db.run(
      `DELETE FROM ${s.table} WHERE ${whereKey(s)}`,
      keyParams(s, key),
    );
    return true;
  }

  /**
   * Brings in what changed in the account, a page at a time. Rows edited here and not yet
   * sent stay as they are, and a row the phone already has as it is doesn't count as changed.
   */
  async function pull(): Promise<Set<string>> {
    const changed = new Set<string>();
    const deletionsCursor = await getLocalMeta(db, cursorKey(DELETIONS));
    const stale =
      deletionsCursor !== null &&
      Date.now() - new Date(deletionsCursor).getTime() >
        SyncLimits.DELETIONS_TRUSTED_DAYS * 24 * 60 * 60 * 1000;
    // Deletions this old are forgotten, so start over from everything the account has.
    if (stale) await forgetPulled();

    const names = [...SYNC_TABLES.map((t) => t.table), DELETIONS];
    const cursors: Record<string, string | null> = {};
    for (const name of names) {
      cursors[name] = await getLocalMeta(db, cursorKey(name));
    }
    const seen = await getLocalMeta(db, cursorKey(VERSION));
    const waiting = await waitingKeys();

    // The first page looks back for writes that were in flight; later ones carry on exactly.
    let since: SyncSince = {
      [VERSION]: seen === null ? null : Number(seen),
      ...Object.fromEntries(names.map((n) => [n, lookBack(cursors[n])])),
    };
    for (;;) {
      const page = await server.pull(since);
      if (page.unchanged) {
        // Nothing changed, so nothing was deleted either: the deletions read is up to date.
        await setLocalMeta(db, cursorKey(DELETIONS), new Date().toISOString());
        break;
      }
      let full = page.deletions.length >= page.page_size;
      await quietly(async () => {
        for (const s of SYNC_TABLES) {
          const rows = page.tables[s.table] ?? [];
          if (rows.length >= page.page_size) full = true;
          for (const row of rows) {
            cursors[s.table] = later(cursors[s.table], String(row.synced_at));
            if (waiting.has(`${s.table}|${keyText(s, row)}`)) continue;
            if (await writeIfChanged(s, row)) changed.add(s.table);
          }
        }
        for (const d of page.deletions) {
          cursors[DELETIONS] = later(cursors[DELETIONS], d.deleted_at);
          const s = spec(d.tbl);
          if (!s || waiting.has(`${d.tbl}|${keyText(s, d.key)}`)) continue;
          if (await deleteIfHere(s, d.key)) changed.add(s.table);
        }
        // Even with nothing deleted, note the time so a quiet account isn't read again in full.
        cursors[DELETIONS] ??= new Date().toISOString();
        for (const name of names) {
          await setLocalMeta(db, cursorKey(name), cursors[name]);
        }
        // Only once every page is in: a phone that stops halfway asks again next time.
        if (!full) {
          await setLocalMeta(db, cursorKey(VERSION), String(page.version));
        }
      });
      if (!full) break;
      const next: SyncSince = { [VERSION]: null, ...cursors };
      // A page full of rows written in the same instant can't move on; the next sync will.
      if (JSON.stringify(next) === JSON.stringify(since)) break;
      since = next;
    }
    return changed;
  }

  async function forgetPulled() {
    await quietly(async () => {
      for (const s of SYNC_TABLES) {
        await db.run(`DELETE FROM ${s.table}`);
        await setLocalMeta(db, cursorKey(s.table), null);
      }
      await setLocalMeta(db, cursorKey(DELETIONS), null);
      await setLocalMeta(db, cursorKey(VERSION), null);
    });
  }

  return {
    /** Sends, then brings in. One run at a time: a second call shares the first. */
    sync(): Promise<Set<string>> {
      running ??= (async () => {
        try {
          await push();
          return await pull();
        } finally {
          running = null;
        }
      })();
      return running;
    },

    push,

    /** How many rows have changes waiting to send. */
    async pending(): Promise<number> {
      return (await waitingKeys()).size;
    },

    /** True once the account's log has been read onto this phone. */
    async hasPulled(): Promise<boolean> {
      return (await getLocalMeta(db, cursorKey(DELETIONS))) !== null;
    },

    /** The account this phone syncs with, if any. */
    syncsWith: () => getLocalMeta(db, LocalMetaKey.SYNC_USER),

    /**
     * Starts syncing with `userId`. With `sendExisting`, every row already here is queued to
     * send (moving the phone's own log in); returns how many.
     */
    async start(userId: string, sendExisting: boolean): Promise<number> {
      let queued = 0;
      await inTransaction(db, async () => {
        await setLocalMeta(db, LocalMetaKey.SYNC_USER, userId);
        if (!sendExisting) return;
        for (const s of SYNC_TABLES) {
          const keyJson = s.key.length
            ? `json_object(${s.key.map((k) => `'${k}', ${k}`).join(', ')})`
            : `'{}'`;
          await db.run(
            `INSERT INTO sync_outbox (tbl, key) SELECT '${s.table}', ${keyJson} FROM ${s.table}`,
          );
        }
        const [{ count }] = await db.all<{ count: number }>(
          "SELECT COUNT(*) AS count FROM sync_outbox WHERE tbl <> 'settings'",
        );
        queued = count;
      });
      return queued;
    },

    stop: () => stopSyncing(db),

    quietly,
  };
}

/** Stops syncing: nothing more is noted or sent, and the next start reads everything again. */
export async function stopSyncing(db: LocalDb): Promise<void> {
  await inTransaction(db, async () => {
    await db.run('DELETE FROM sync_outbox');
    await setLocalMeta(db, LocalMetaKey.SYNC_USER, null);
    for (const s of SYNC_TABLES) {
      await setLocalMeta(db, cursorKey(s.table), null);
    }
    await setLocalMeta(db, cursorKey(DELETIONS), null);
    await setLocalMeta(db, cursorKey(VERSION), null);
  });
}
