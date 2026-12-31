import { joinSettings } from '@/domain/settings/models/joinSettings';
import type { LocalDb, SqlValue } from '../localDb';
import { fromColumns, toColumn } from '../dataTables';
import { getLocalMeta, LocalMetaKey, setLocalMeta } from '../localMeta';
import type {
  SyncChange,
  SyncRow as Row,
  SyncServer,
  SyncSince,
} from './syncServer';
import { SyncSchema, syncTable, type SyncTable } from './syncTables';
import { chunks } from './utils/chunks';
import { later, lookBack } from './utils/cursors';
import { sameValue } from './utils/sameValue';

export class SyncLimits {
  /** Changes sent per request. */
  static readonly BATCH = 200;

  /** Pulls look back this far past the last row seen, for rows whose write was still in flight. */
  static readonly OVERLAP_MS = 5 * 60 * 1000;

  /** The account keeps deletions 90 days; past this, a phone reads everything again. */
  static readonly DELETIONS_TRUSTED_DAYS = 80;
}

class SyncKeys {
  static readonly DELETIONS = 'deletions';
  static readonly VERSION = 'version';
  /** When deletions were last read, by this phone's clock; their cursor is the account's time. */
  static readonly CHECKED = 'deletions_checked';
}

const cursorKey = (name: string) => `sync_cursor:${name}`;

async function clearCursors(db: LocalDb) {
  const tables = SyncSchema.SYNC_TABLES.map((t) => t.table);
  for (const name of [
    ...tables,
    SyncKeys.DELETIONS,
    SyncKeys.VERSION,
    SyncKeys.CHECKED,
  ]) {
    await setLocalMeta(db, cursorKey(name), null);
  }
}

/** The key as the outbox triggers write it (`json_object`, in key order), so the two compare. */
const keyText = (spec: SyncTable, row: Row) =>
  JSON.stringify(Object.fromEntries(spec.key.map((k) => [k, row[k]])));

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

/** One row of a synced table, by its key. */
export type RowRef = { table: string; key: Row };

/** Keeps the phone's log and the account's in step: newest write to a row wins. I/O only. */
export function createSyncEngine(db: LocalDb, server: SyncServer) {
  let running: Promise<Set<string>> | null = null;
  let following: Promise<Set<string>> | null = null;

  /** Writes the account's changes here without noting them to send back. */
  const quietly = (work: (tx: LocalDb) => Promise<void>) =>
    db.transaction(async (tx) => {
      await setLocalMeta(tx, LocalMetaKey.SYNC_APPLYING, '1');
      await work(tx);
      await setLocalMeta(tx, LocalMetaKey.SYNC_APPLYING, null);
    });

  const syncsWith = (from: LocalDb = db) =>
    getLocalMeta(from, LocalMetaKey.SYNC_USER);

  // Logging out or withdrawing consent can stop syncing while a run is waiting on the account.
  const stoppedFor = async (userId: string | null, from: LocalDb = db) =>
    userId === null || (await syncsWith(from)) !== userId;

  const settingsHeld = async () =>
    (await getLocalMeta(db, LocalMetaKey.SETTINGS_HELD)) !== null;

  /** Queues the phone's settings, if it has any, in place of any edits already waiting. */
  async function queueSettings(tx: LocalDb) {
    await tx.run("DELETE FROM sync_outbox WHERE tbl = 'settings'");
    await tx.run(
      "INSERT INTO sync_outbox (tbl, key) SELECT 'settings', '{}' FROM settings",
    );
  }

  /** Joins the phone's settings to the account's; true when the phone's changed. */
  async function settleSettings(tx: LocalDb, row: Row): Promise<boolean> {
    const s = syncTable('settings')!;
    const [mine] = await tx.all<{ data: string }>(
      'SELECT data FROM settings WHERE id = 1',
    );
    const theirs = row.data as Row;
    const joined = joinSettings(mine ? JSON.parse(mine.data) : null, theirs);
    const own = joined === theirs;
    const changed = await writeIfChanged(
      tx,
      s,
      own
        ? row
        : { ...row, data: joined, updated_at: new Date().toISOString() },
    );
    if (own) await tx.run("DELETE FROM sync_outbox WHERE tbl = 'settings'");
    else await queueSettings(tx);
    return changed;
  }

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
  async function push(userId: string | null): Promise<number> {
    const waiting = await db.all<{ seq: number; tbl: string; key: string }>(
      'SELECT seq, tbl, key FROM sync_outbox ORDER BY seq',
    );
    // Several edits to one row send its state once.
    const latest = new Map<string, (typeof waiting)[number]>();
    for (const w of waiting) latest.set(`${w.tbl}|${w.key}`, w);
    const held = await settingsHeld();
    const items = [...latest.values()]
      .filter((w) => syncTable(w.tbl) && !(held && w.tbl === 'settings'))
      .sort((a, b) => a.seq - b.seq);
    for (const batch of chunks(items, SyncLimits.BATCH)) {
      if (await stoppedFor(userId)) return 0;
      const changes = await Promise.all(
        batch.map((w) =>
          changeFor(syncTable(w.tbl)!, JSON.parse(w.key) as Row),
        ),
      );
      const refused = await server.push(changes);
      for (const r of refused) {
        console.warn(
          'The account refused a synced change',
          changes[r.index],
          r.error,
        );
      }
      // A refused change stays waiting, so logging out doesn't clear the only copy.
      const kept = new Set(refused.map((r) => r.index));
      await db.transaction(async (tx) => {
        for (const w of batch.filter((_, i) => !kept.has(i))) {
          await tx.run(
            'DELETE FROM sync_outbox WHERE tbl = ? AND key = ? AND seq <= ?',
            [w.tbl, w.key, w.seq],
          );
        }
      });
    }
    // Rows of tables this version doesn't know are dropped rather than retried forever.
    await db.run(
      `DELETE FROM sync_outbox WHERE tbl NOT IN (${SyncSchema.SYNC_TABLES.map(() => '?').join(', ')})`,
      SyncSchema.SYNC_TABLES.map((t) => t.table),
    );
    return items.length;
  }

  async function waitingKeys(from: LocalDb = db): Promise<Set<string>> {
    const rows = await from.all<{ tbl: string; key: string }>(
      'SELECT tbl, key FROM sync_outbox',
    );
    return new Set(rows.map((r) => `${r.tbl}|${r.key}`));
  }

  /** Writes the account's row here; false when the phone already had it as it is. */
  async function writeIfChanged(
    tx: LocalDb,
    s: SyncTable,
    row: Row,
  ): Promise<boolean> {
    const values = s.columns.map((c) => toColumn(s, c, row[c]));
    const [stored] = await tx.all<Row>(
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
    await tx.run(
      `INSERT OR REPLACE INTO ${s.table} (${columns.join(', ')})
       VALUES (${columns.map(() => '?').join(', ')})`,
      [...Object.values(s.fixed ?? {}), ...values],
    );
    return true;
  }

  /** False when the phone didn't have the row. */
  async function deleteIfHere(
    tx: LocalDb,
    s: SyncTable,
    key: Row,
  ): Promise<boolean> {
    const found = await tx.all(
      `SELECT 1 FROM ${s.table} WHERE ${whereKey(s)}`,
      keyParams(s, key),
    );
    if (found.length === 0) return false;
    await tx.run(
      `DELETE FROM ${s.table} WHERE ${whereKey(s)}`,
      keyParams(s, key),
    );
    return true;
  }

  /**
   * Brings in what changed in the account, a page at a time. Rows edited here and not yet
   * sent stay as they are, and a row the phone already has as it is doesn't count as changed.
   */
  async function pull(userId: string | null): Promise<Set<string>> {
    if (await stoppedFor(userId)) return new Set();
    const changed = new Set<string>();
    let checked = await getLocalMeta(db, cursorKey(SyncKeys.CHECKED));
    if (checked === null) {
      // Older versions could stamp the deletions cursor from a fast phone clock: read them again.
      checked = await getLocalMeta(db, cursorKey(SyncKeys.DELETIONS));
      if (checked !== null) {
        await db.transaction(async (tx) => {
          await setLocalMeta(tx, cursorKey(SyncKeys.CHECKED), checked);
          await setLocalMeta(tx, cursorKey(SyncKeys.DELETIONS), null);
        });
      }
    }
    const stale =
      checked !== null &&
      Date.now() - new Date(checked).getTime() >
        SyncLimits.DELETIONS_TRUSTED_DAYS * 24 * 60 * 60 * 1000;
    // Deletions this old are forgotten, so start over from everything the account has.
    if (stale) await forgetPulled(userId);

    const names = [
      ...SyncSchema.SYNC_TABLES.map((t) => t.table),
      SyncKeys.DELETIONS,
    ];
    const cursors: Record<string, string | null> = {};
    for (const name of names) {
      cursors[name] = await getLocalMeta(db, cursorKey(name));
    }
    const seen = await getLocalMeta(db, cursorKey(SyncKeys.VERSION));
    const held = await settingsHeld();
    let accountSettings: Row | null = null;

    // The first page looks back for writes that were in flight; later ones carry on exactly.
    let since: SyncSince = {
      [SyncKeys.VERSION]: seen === null ? null : Number(seen),
      ...Object.fromEntries(
        names.map((n) => [n, lookBack(cursors[n], SyncLimits.OVERLAP_MS)]),
      ),
    };
    for (;;) {
      const page = await server.pull(since);
      if (page.unchanged) {
        // Nothing changed, so nothing was deleted either: the deletions read is up to date.
        await db.transaction(async (tx) => {
          if (await stoppedFor(userId, tx)) return;
          await setLocalMeta(
            tx,
            cursorKey(SyncKeys.CHECKED),
            new Date().toISOString(),
          );
        });
        break;
      }
      let full = page.deletions.length >= page.page_size;
      let stopped = false;
      await quietly(async (tx) => {
        stopped = await stoppedFor(userId, tx);
        if (stopped) return;
        // Read here, so an edit made while the page was on its way isn't written over.
        const waiting = await waitingKeys(tx);
        for (const s of SyncSchema.SYNC_TABLES) {
          const rows = page.tables[s.table] ?? [];
          if (rows.length >= page.page_size) full = true;
          for (const row of rows) {
            cursors[s.table] = later(cursors[s.table], String(row.synced_at));
            if (held && s.table === 'settings') {
              accountSettings = row;
              continue;
            }
            if (waiting.has(`${s.table}|${keyText(s, row)}`)) continue;
            if (await writeIfChanged(tx, s, row)) changed.add(s.table);
          }
        }
        for (const d of page.deletions) {
          cursors[SyncKeys.DELETIONS] = later(
            cursors[SyncKeys.DELETIONS],
            d.deleted_at,
          );
          const s = syncTable(d.tbl);
          // Settings erased from the account long ago say nothing about the phone's own.
          if (held && d.tbl === 'settings') continue;
          if (!s || waiting.has(`${d.tbl}|${keyText(s, d.key)}`)) continue;
          if (await deleteIfHere(tx, s, d.key)) changed.add(s.table);
        }
        await setLocalMeta(
          tx,
          cursorKey(SyncKeys.CHECKED),
          new Date().toISOString(),
        );
        for (const name of names) {
          await setLocalMeta(tx, cursorKey(name), cursors[name]);
        }
        // Only once every page is in: a phone that stops halfway asks again next time.
        if (!full) {
          await setLocalMeta(
            tx,
            cursorKey(SyncKeys.VERSION),
            String(page.version),
          );
          // Last, so the app reloads them right away rather than saving its old ones over them.
          if (held) {
            if (!accountSettings) await queueSettings(tx);
            else if (await settleSettings(tx, accountSettings))
              changed.add('settings');
            await setLocalMeta(tx, LocalMetaKey.SETTINGS_HELD, null);
          }
        }
      });
      if (stopped) return new Set();
      if (!full) break;
      const next: SyncSince = { [SyncKeys.VERSION]: null, ...cursors };
      // A page full of rows written in the same instant can't move on; the next sync will.
      if (JSON.stringify(next) === JSON.stringify(since)) break;
      since = next;
    }
    return changed;
  }

  async function forgetPulled(userId: string | null) {
    await quietly(async (tx) => {
      if (await stoppedFor(userId, tx)) return;
      for (const s of SyncSchema.SYNC_TABLES) {
        // Rows still waiting to be sent exist only here.
        const key = s.key.map((k) => `'${k}', ${k}`).join(', ');
        await tx.run(
          `DELETE FROM ${s.table} WHERE json_object(${key}) NOT IN
             (SELECT key FROM sync_outbox WHERE tbl = ?)`,
          [s.table],
        );
      }
      await clearCursors(tx);
    });
  }

  const start = () =>
    (running ??= (async () => {
      try {
        const userId = await syncsWith();
        await push(userId);
        return await pull(userId);
      } finally {
        running = null;
      }
    })());

  return {
    /**
     * Sends, then brings in. One run at a time: a call made during a run gets the next one,
     * since this one may already have read what was waiting.
     */
    sync(): Promise<Set<string>> {
      if (!running) return start();
      const next = () => {
        following = null;
        return start();
      };
      following ??= running.then(next, next);
      return following;
    },

    push: async () => push(await syncsWith()),

    async pending(): Promise<number> {
      return (await waitingKeys()).size;
    },

    async hasPulled(): Promise<boolean> {
      // The cursor alone is what older versions wrote.
      return (
        (await getLocalMeta(db, cursorKey(SyncKeys.CHECKED))) !== null ||
        (await getLocalMeta(db, cursorKey(SyncKeys.DELETIONS))) !== null
      );
    },

    syncsWith: () => syncsWith(),

    /**
     * `sendExisting` queues every row already here and returns how many. Without `sendSettings`,
     * the phone's settings join the account's once those are read (`joinSettings`).
     */
    async start(
      userId: string,
      sendExisting: boolean,
      sendSettings = sendExisting,
    ): Promise<number> {
      let queued = 0;
      await db.transaction(async (tx) => {
        await setLocalMeta(tx, LocalMetaKey.SYNC_USER, userId);
        await setLocalMeta(
          tx,
          LocalMetaKey.SETTINGS_HELD,
          sendSettings ? null : '1',
        );
        if (!sendExisting) return;
        for (const s of SyncSchema.SYNC_TABLES) {
          const keyJson = s.key.length
            ? `json_object(${s.key.map((k) => `'${k}', ${k}`).join(', ')})`
            : `'{}'`;
          await tx.run(
            `INSERT INTO sync_outbox (tbl, key) SELECT '${s.table}', ${keyJson} FROM ${s.table}`,
          );
        }
        const [{ count }] = await tx.all<{ count: number }>(
          "SELECT COUNT(*) AS count FROM sync_outbox WHERE tbl <> 'settings'",
        );
        queued = count;
      });
      return queued;
    },

    /**
     * Removes `drop`, then queues only `send` (a missing row goes as a deletion) and returns how
     * many were here. `sendSettings` works as in `start`.
     */
    async startWith(
      userId: string,
      {
        send,
        drop,
        sendSettings,
      }: { send: RowRef[]; drop: RowRef[]; sendSettings: boolean },
    ): Promise<number> {
      let queued = 0;
      await quietly(async (tx) => {
        await setLocalMeta(tx, LocalMetaKey.SYNC_USER, userId);
        await setLocalMeta(
          tx,
          LocalMetaKey.SETTINGS_HELD,
          sendSettings ? null : '1',
        );
        for (const { table, key } of drop) {
          await deleteIfHere(tx, syncTable(table)!, key);
        }
        for (const { table, key } of send) {
          const s = syncTable(table)!;
          await tx.run('INSERT INTO sync_outbox (tbl, key) VALUES (?, ?)', [
            table,
            keyText(s, key),
          ]);
          const here = await tx.all(
            `SELECT 1 FROM ${s.table} WHERE ${whereKey(s)}`,
            keyParams(s, key),
          );
          if (here.length) queued += 1;
        }
        if (sendSettings) await queueSettings(tx);
      });
      return queued;
    },

    stop: () => stopSyncing(db),

    quietly,
  };
}

/** Stops syncing: nothing more is noted or sent, and the next start reads everything again. */
export async function stopSyncing(db: LocalDb): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.run('DELETE FROM sync_outbox');
    await setLocalMeta(tx, LocalMetaKey.SYNC_USER, null);
    await setLocalMeta(tx, LocalMetaKey.SETTINGS_HELD, null);
    await clearCursors(tx);
  });
}
