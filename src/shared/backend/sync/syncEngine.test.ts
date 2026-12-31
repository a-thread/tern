import { createMigratedSqlJsDb } from '../localDb.sqljs';
import type { LocalDb } from '../localDb';
import { createSyncEngine, SyncLimits } from './syncEngine';
import type {
  SyncChange,
  SyncDeletion,
  SyncServer,
  SyncSince,
} from './syncServer';
import { SyncSchema } from './syncTables';

type Row = Record<string, unknown>;

const keyOf = (table: string, row: Row) => {
  const s = SyncSchema.SYNC_TABLES.find((t) => t.table === table)!;
  return JSON.stringify(Object.fromEntries(s.key.map((k) => [k, row[k]])));
};

/** The account, as sync_push and sync_pull behave. */
function createFakeServer(pageSize = 1000, startsAt = Date.now()) {
  const tables = new Map<string, Map<string, Row>>();
  let deletions: SyncDeletion[] = [];
  let clock = startsAt;
  const tick = () => new Date((clock += 1000)).toISOString();
  const rowsOf = (table: string) => {
    if (!tables.has(table)) tables.set(table, new Map());
    return tables.get(table)!;
  };
  let failNext = 0;
  let pushes = 0;
  let pulls = 0;
  let version = 0;
  const after = (since: string | number | null | undefined, at: string) =>
    since === null || since === undefined || at >= String(since);

  const server: SyncServer = {
    async push(changes: SyncChange[]) {
      pushes += 1;
      if (failNext > 0) {
        failNext -= 1;
        throw new Error('Network request failed');
      }
      for (const c of changes) {
        const rows = rowsOf(c.table);
        if ('deleted' in c) {
          const key = keyOf(c.table, c.key);
          rows.delete(key);
          deletions = deletions.filter(
            (d) => !(d.tbl === c.table && keyOf(c.table, d.key) === key),
          );
          deletions.push({ tbl: c.table, key: c.key, deleted_at: tick() });
        } else {
          const key = keyOf(c.table, c.row);
          rows.set(key, { ...rows.get(key), ...c.row, synced_at: tick() });
          deletions = deletions.filter(
            (d) => !(d.tbl === c.table && keyOf(c.table, d.key) === key),
          );
        }
      }
      if (changes.length) version += 1;
      return [];
    },
    async pull(since: SyncSince) {
      pulls += 1;
      if (since.version === version) return { version, unchanged: true };
      const tables: Record<string, Row[]> = {};
      for (const t of SyncSchema.SYNC_TABLES) {
        tables[t.table] = [...rowsOf(t.table).values()]
          .filter((r) => after(since[t.table], String(r.synced_at)))
          .sort((a, b) =>
            String(a.synced_at).localeCompare(String(b.synced_at)),
          )
          .slice(0, pageSize);
      }
      return {
        version,
        tables,
        deletions: deletions
          .filter((d) => after(since.deletions, d.deleted_at))
          .slice(0, pageSize),
        page_size: pageSize,
      };
    },
  };
  const answers: string[] = [];
  const pull = server.pull;
  server.pull = async (since) => {
    const page = await pull(since);
    answers.push(page.unchanged ? 'unchanged' : 'rows');
    return page;
  };
  return {
    answers,
    server,
    rows: (table: string) => [...rowsOf(table).values()],
    table: rowsOf,
    bump: () => {
      version += 1;
    },
    failPushes: (n: number) => {
      failNext = n;
    },
    pushes: () => pushes,
    pulls: () => pulls,
  };
}

async function phone(server: SyncServer, userId = 'u1') {
  const db = await createMigratedSqlJsDb();
  const engine = createSyncEngine(db, server);
  await engine.start(userId, false);
  return { db, engine };
}

const mood = async (db: LocalDb, day: string, value: number) =>
  db.run(
    'INSERT OR REPLACE INTO mood_checkins (day, mood, stress, updated_at) VALUES (?, ?, 1, ?)',
    [day, value, new Date().toISOString()],
  );

const moodOn = async (db: LocalDb, day: string) =>
  (
    await db.all<{ mood: number }>(
      'SELECT mood FROM mood_checkins WHERE day = ?',
      [day],
    )
  )[0]?.mood;

const outbox = async (db: LocalDb) =>
  (await db.all<{ n: number }>('SELECT COUNT(*) AS n FROM sync_outbox'))[0].n;

describe('sync engine', () => {
  it('keeps a change made offline and sends it once the account is reachable', async () => {
    const account = createFakeServer();
    const { db, engine } = await phone(account.server);
    await mood(db, '2026-11-28', 3);
    expect(await outbox(db)).toBe(1);

    account.failPushes(1);
    await expect(engine.sync()).rejects.toThrow('Network request failed');
    expect(await outbox(db)).toBe(1);
    expect(await moodOn(db, '2026-11-28')).toBe(3);

    await engine.sync();
    expect(await outbox(db)).toBe(0);
    expect(account.rows('mood_checkins')).toEqual([
      expect.objectContaining({ day: '2026-11-28', mood: 3 }),
    ]);
  });

  it('notes nothing while not syncing, or while writing the account’s own changes', async () => {
    const db = await createMigratedSqlJsDb();
    const engine = createSyncEngine(db, createFakeServer().server);
    await mood(db, '2026-11-27', 2);
    expect(await outbox(db)).toBe(0);
    await engine.start('u1', false);
    await engine.quietly((tx) => mood(tx, '2026-11-28', 4));
    expect(await outbox(db)).toBe(0);
    await engine.stop();
    await mood(db, '2026-11-28', 5);
    expect(await outbox(db)).toBe(0);
  });

  it('keeps a change the account refused waiting, and sends it once it’s taken', async () => {
    const account = createFakeServer();
    const { db, engine } = await phone(account.server);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    await mood(db, '2026-11-27', 2);
    await mood(db, '2026-11-28', 3);
    const push = account.server.push;
    account.server.push = async (changes) => {
      await push(changes.slice(0, 1));
      return [{ index: 1, error: 'violates check constraint' }];
    };

    await engine.sync();
    expect(await engine.pending()).toBe(1);
    expect(await moodOn(db, '2026-11-28')).toBe(3);

    account.server.push = push;
    await engine.sync();
    expect(await engine.pending()).toBe(0);
    expect(account.rows('mood_checkins')).toHaveLength(2);
    warn.mockRestore();
  });

  it('brings two phones into step, the later edit winning', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);

    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    expect(await b.engine.sync()).toEqual(new Set(['mood_checkins']));
    expect(await moodOn(b.db, '2026-11-28')).toBe(3);

    // Both edit the same day; b syncs last, so its edit is the one both keep.
    await mood(a.db, '2026-11-28', 6);
    await mood(b.db, '2026-11-28', 8);
    await a.engine.sync();
    await b.engine.sync();
    await a.engine.sync();
    expect(await moodOn(a.db, '2026-11-28')).toBe(8);
    expect(await moodOn(b.db, '2026-11-28')).toBe(8);
  });

  it('keeps an edit made while the pull was on its way', async () => {
    const account = createFakeServer();
    const { db, engine } = await phone(account.server);
    await mood(db, '2026-11-28', 3);
    const pull = account.server.pull;
    account.server.pull = async (since) => {
      const page = await pull(since);
      account.server.pull = pull;
      await mood(db, '2026-11-28', 7);
      return page;
    };

    await engine.sync();
    expect(await moodOn(db, '2026-11-28')).toBe(7);
    await engine.sync();
    expect(account.rows('mood_checkins')).toEqual([
      expect.objectContaining({ mood: 7 }),
    ]);
  });

  it('notes a write made while the account’s changes are being applied', async () => {
    const { db, engine } = await phone(createFakeServer().server);
    let written: Promise<void> | undefined;
    await engine.quietly(async (tx) => {
      written = mood(db, '2026-11-28', 4);
      await mood(tx, '2026-11-01', 1);
    });
    await written;
    expect(await outbox(db)).toBe(1);
  });

  it('deletes on the other phone what one phone deleted', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    await b.engine.sync();

    await a.db.run("DELETE FROM mood_checkins WHERE day = '2026-11-28'");
    await a.engine.sync();
    expect(account.rows('mood_checkins')).toEqual([]);
    expect(await b.engine.sync()).toEqual(new Set(['mood_checkins']));
    expect(await moodOn(b.db, '2026-11-28')).toBeUndefined();
  });

  it('keeps an edit not yet sent when the account has an older one', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();

    await mood(b.db, '2026-11-28', 9);
    // Bringing in without sending first: b's own edit stays.
    account.failPushes(1);
    await expect(b.engine.sync()).rejects.toThrow();
    expect(await moodOn(b.db, '2026-11-28')).toBe(9);
    await b.engine.sync();
    expect(account.rows('mood_checkins')[0]).toMatchObject({ mood: 9 });
  });

  it('moves a phone’s whole log in batches, and carries on after a failed batch', async () => {
    const account = createFakeServer();
    const db = await createMigratedSqlJsDb();
    for (let i = 0; i < 2000; i++) {
      await db.run(
        'INSERT INTO water_entries (id, oz, logged_on, logged_at) VALUES (?, 8, ?, ?)',
        [
          `w${i}`,
          '2026-11-28',
          `2026-11-28T08:00:00.${String(i % 1000).padStart(3, '0')}Z`,
        ],
      );
    }
    const engine = createSyncEngine(db, account.server);
    expect(await engine.start('u1', true)).toBe(2000);

    // The third batch fails: the first two are in, the rest wait.
    const sent = account.pushes();
    let calls = 0;
    const realPush = account.server.push;
    account.server.push = async (changes) => {
      calls += 1;
      if (calls === 3) throw new Error('Network request failed');
      return realPush(changes);
    };
    await expect(engine.sync()).rejects.toThrow();
    expect(account.rows('water_entries')).toHaveLength(2 * SyncLimits.BATCH);
    expect(await outbox(db)).toBe(2000 - 2 * SyncLimits.BATCH);

    await engine.sync();
    expect(account.rows('water_entries')).toHaveLength(2000);
    expect(await outbox(db)).toBe(0);
    expect(account.pushes() - sent).toBe(Math.ceil(2000 / SyncLimits.BATCH));
  });

  it('syncs settings, and sends JSON and flags as values', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await a.db.run(
      'INSERT OR REPLACE INTO settings (id, data, updated_at) VALUES (1, \'{"stepGoal":9000}\', ?)',
      [new Date().toISOString()],
    );
    await a.db.run(
      `INSERT INTO food_entries (id, logged_on, meal, name, servings, serving_label, calories,
         protein, carbs, fat, tier, tier_overridden, measure, created_at)
       VALUES ('f1', '2026-11-28', 'lunch', 'Soup', 1, '1 bowl', 200, 8, 20, 6, 2, 1,
         '{"quantity":1}', '2026-11-28T12:00:00.000Z')`,
    );
    // The first sync reads the account's settings, the next sends the phone's.
    await a.engine.sync();
    await a.engine.sync();
    expect(account.rows('settings')[0]).toMatchObject({
      data: { stepGoal: 9000 },
    });
    expect(account.rows('food_entries')[0]).toMatchObject({
      tier_overridden: true,
      measure: { quantity: 1 },
    });

    await b.engine.sync();
    const [settings] = await b.db.all<{ data: string }>(
      'SELECT data FROM settings WHERE id = 1',
    );
    expect(JSON.parse(settings.data)).toEqual({ stepGoal: 9000 });
    const [food] = await b.db.all<Row>('SELECT * FROM food_entries');
    expect(food).toMatchObject({
      name: 'Soup',
      tier_overridden: 1,
      measure: '{"quantity":1}',
    });
  });

  it('reads everything again when its deletions are older than the account keeps', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    // A row the account no longer has, and no deletion to say so.
    await a.engine.quietly((tx) => mood(tx, '2026-11-01', 1));
    const old = new Date(
      Date.now() -
        (SyncLimits.DELETIONS_TRUSTED_DAYS + 1) * 24 * 60 * 60 * 1000,
    ).toISOString();
    await a.db.run(
      "UPDATE meta SET value = ? WHERE key = 'sync_cursor:deletions_checked'",
      [old],
    );
    await a.engine.sync();
    expect(await moodOn(a.db, '2026-11-01')).toBeUndefined();
    expect(await moodOn(a.db, '2026-11-28')).toBe(3);
  });

  it('keeps what was logged while it was sending, when it then reads everything again', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    const old = new Date(
      Date.now() -
        (SyncLimits.DELETIONS_TRUSTED_DAYS + 1) * 24 * 60 * 60 * 1000,
    ).toISOString();
    await a.db.run(
      "UPDATE meta SET value = ? WHERE key = 'sync_cursor:deletions_checked'",
      [old],
    );
    await mood(a.db, '2026-11-28', 4);
    const push = account.server.push;
    account.server.push = async (changes) => {
      const answer = await push(changes);
      account.server.push = push;
      await mood(a.db, '2026-11-29', 5);
      return answer;
    };

    await a.engine.sync();
    expect(await moodOn(a.db, '2026-11-29')).toBe(5);
    await a.engine.sync();
    expect(account.rows('mood_checkins')).toHaveLength(2);
  });

  it('hears of a deletion when the phone’s clock is ahead of the account’s', async () => {
    const account = createFakeServer(1000, Date.now() - 60 * 60 * 1000);
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    await b.engine.sync();
    await a.db.run('DELETE FROM mood_checkins');
    await a.engine.sync();
    await b.engine.sync();
    expect(await moodOn(b.db, '2026-11-28')).toBeUndefined();
  });

  it('reads deletions again after a version that stamped the cursor itself', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    await b.engine.sync();
    await a.db.run('DELETE FROM mood_checkins');
    await a.engine.sync();
    // As the older version left it: a cursor from a clock an hour fast, and no time checked.
    await b.db.run(
      "DELETE FROM meta WHERE key = 'sync_cursor:deletions_checked'",
    );
    await b.db.run(
      "INSERT OR REPLACE INTO meta (key, value) VALUES ('sync_cursor:deletions', ?)",
      [new Date(Date.now() + 60 * 60 * 1000).toISOString()],
    );
    expect(await b.engine.hasPulled()).toBe(true);
    await b.engine.sync();
    expect(await moodOn(b.db, '2026-11-28')).toBeUndefined();
  });

  it('sends an edit made during a sync as soon as that sync ends', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    const push = account.server.push;
    let during: Promise<unknown> | undefined;
    account.server.push = async (changes) => {
      const answer = await push(changes);
      if (!during) {
        await mood(a.db, '2026-11-29', 4);
        during = a.engine.sync();
      }
      return answer;
    };
    await a.engine.sync();
    await during;
    expect(account.rows('mood_checkins')).toHaveLength(2);
  });

  it('counts neither its own sent rows nor rows it already has as changed', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    // Its own row comes back, as it is: nothing for the app to reload.
    expect(await a.engine.sync()).toEqual(new Set());
    expect(await a.engine.sync()).toEqual(new Set());
  });

  it('reads JSON whose keys the account put in another order as unchanged', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    await a.db.run(
      'INSERT OR REPLACE INTO settings (id, data, updated_at) VALUES (1, \'{"stepGoal":9000,"aim":"maintain"}\', \'2026-11-28T10:00:00.000Z\')',
    );
    // The first sync reads the account's settings, the next sends the phone's.
    await a.engine.sync();
    await a.engine.sync();
    const [key] = [...account.table('settings').keys()];
    const row = account.table('settings').get(key)!;
    account
      .table('settings')
      .set(key, { ...row, data: { aim: 'maintain', stepGoal: 9000 } });
    account.bump();
    expect(await a.engine.sync()).toEqual(new Set());
  });

  it('answers a poll with nothing new from the change counter alone', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    account.answers.length = 0;
    await a.engine.sync();
    await a.engine.sync();
    expect(account.answers).toEqual(['unchanged', 'unchanged']);
  });

  it('reads a large account a page at a time', async () => {
    const account = createFakeServer(50);
    const a = await phone(account.server);
    for (let i = 0; i < 120; i++) {
      await a.db.run(
        'INSERT INTO water_entries (id, oz, logged_on, logged_at) VALUES (?, 8, ?, ?)',
        [`w${i}`, '2026-11-28', '2026-11-28T08:00:00.000Z'],
      );
    }
    await a.engine.sync();
    const b = await phone(account.server);
    account.answers.length = 0;
    await b.engine.sync();
    const [{ n }] = await b.db.all<{ n: number }>(
      'SELECT COUNT(*) AS n FROM water_entries',
    );
    expect(n).toBe(120);
    // 50 + 50 + 20, then nothing new.
    expect(account.answers).toEqual(['rows', 'rows', 'rows']);
    account.answers.length = 0;
    await b.engine.sync();
    expect(account.answers).toEqual(['unchanged']);
  });

  /** Runs `then` once the account has answered a pull, before the phone applies it. */
  const whilePulling = (server: SyncServer, then: () => Promise<void>) => {
    const pull = server.pull;
    server.pull = async (since) => {
      const page = await pull(since);
      server.pull = pull;
      await then();
      return page;
    };
  };

  it('writes nothing from a pull that lands after syncing stopped', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(b.db, '2026-11-28', 3);
    await b.engine.sync();

    whilePulling(account.server, () => a.engine.stop());
    expect(await a.engine.sync()).toEqual(new Set());
    expect(await moodOn(a.db, '2026-11-28')).toBeUndefined();
    expect(await a.engine.hasPulled()).toBe(false);
  });

  it('keeps the phone’s log when the account is erased after syncing stopped', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(a.db, '2026-11-28', 3);
    await a.engine.sync();
    await b.engine.sync();
    await b.db.run('DELETE FROM mood_checkins');
    await b.engine.sync();

    whilePulling(account.server, () => a.engine.stop());
    await a.engine.sync();
    expect(await moodOn(a.db, '2026-11-28')).toBe(3);
  });

  it('never writes one account’s rows into the next one’s log', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    const b = await phone(account.server);
    await mood(b.db, '2026-11-28', 3);
    await b.engine.sync();

    whilePulling(account.server, async () => {
      await a.engine.stop();
      await a.engine.start('u2', false);
    });
    await a.engine.sync();
    expect(await moodOn(a.db, '2026-11-28')).toBeUndefined();
  });

  it('sends no further batches once syncing has stopped', async () => {
    const account = createFakeServer();
    const a = await phone(account.server);
    for (let i = 0; i < SyncLimits.BATCH + 1; i++) {
      await a.db.run(
        'INSERT INTO water_entries (id, oz, logged_on, logged_at) VALUES (?, 8, ?, ?)',
        [`w${i}`, '2026-11-28', '2026-11-28T08:00:00.000Z'],
      );
    }
    const push = account.server.push;
    account.server.push = async (changes) => {
      const answer = await push(changes);
      await a.engine.stop();
      return answer;
    };
    await a.engine.sync();
    expect(account.pushes()).toBe(1);
  });
});
