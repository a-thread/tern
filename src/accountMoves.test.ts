import type { LocalDb } from '@shared/backend/localDb';
import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import {
  getLocalMeta,
  LocalMetaKey,
  setLocalMeta,
} from '@shared/backend/localMeta';
import { createLocalDataRepository } from './domain/settings/data.repository.local';
import { createLocalWeightRepository } from './domain/weight/weight.repository.local';
import { createLocalRestDaysRepository } from './domain/activity/restDays.repository.local';
import { createLocalSettingsRepository } from './domain/settings/settings.repository.local';
import { initialSettings } from './domain/settings/models/appSettings';
import { newMedication } from './domain/settings/models/medication';
import { Onboarding } from './domain/settings/models/onboarding';
import { createSyncEngine } from '@shared/backend/sync/syncEngine';
import { createLocalDbSyncServer } from '@shared/backend/sync/syncServer.mock';
import {
  copyToPhone,
  joinAccount,
  lapsedData,
  syncedData,
} from './accountMoves';

// The account is played by a second database: the moves only see a DataRepository.
async function sides() {
  const phoneDb = await createMigratedSqlJsDb();
  const accountDb = await createMigratedSqlJsDb();
  return {
    phoneDb,
    accountDb,
    phone: createLocalDataRepository(phoneDb),
    account: createLocalDataRepository(accountDb),
    phoneRest: createLocalRestDaysRepository(phoneDb),
    accountRest: createLocalRestDaysRepository(accountDb),
  };
}

const restDays = (repo: ReturnType<typeof createLocalRestDaysRepository>) =>
  repo.load('2026-01-01', '2026-12-31').then((d) => d.sort());

const copiedFrom = (db: LocalDb) =>
  getLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT);

describe('joinAccount', () => {
  async function joining() {
    const s = await sides();
    const engine = createSyncEngine(
      s.phoneDb,
      createLocalDbSyncServer(s.accountDb),
    );
    const join = (moveIn = true, userId = 'me') =>
      joinAccount(engine, s.phone, s.account, s.phoneDb, userId, moveIn);
    return { ...s, engine, join };
  }

  it("sends the phone's log to the account and keeps it on the phone, synced", async () => {
    const s = await joining();
    await s.phoneRest.add('2026-10-17');
    await s.accountRest.add('2026-10-18');
    expect(await s.join()).toBe(1);
    await s.engine.sync();
    expect(await restDays(s.accountRest)).toEqual(['2026-10-17', '2026-10-18']);
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-17', '2026-10-18']);
    expect(await copiedFrom(s.phoneDb)).toBe('me');
  });

  it("keeps the account's settings when signing in from a setup left halfway", async () => {
    const s = await joining();
    const accountSettings = createLocalSettingsRepository(s.accountDb);
    await accountSettings.save({ ...initialSettings, firstName: 'Maya' });
    await createLocalSettingsRepository(s.phoneDb).save({
      ...initialSettings,
      onboarding: { ...Onboarding.NEW, accountOffered: true },
    });
    await s.phoneRest.add('2026-10-17');
    expect(await s.join()).toBe(1);
    await s.engine.sync();
    const phone = await createLocalSettingsRepository(s.phoneDb).load();
    expect(phone?.firstName).toBe('Maya');
    expect((await accountSettings.load())?.firstName).toBe('Maya');
    expect(await restDays(s.accountRest)).toEqual(['2026-10-17']);
  });

  it("sends a finished setup's settings to an account with none", async () => {
    const s = await joining();
    await createLocalSettingsRepository(s.phoneDb).save({
      ...initialSettings,
      firstName: 'Sam',
      onboarding: Onboarding.DONE,
    });
    await s.join();
    await s.engine.sync();
    await s.engine.sync();
    const account = await createLocalSettingsRepository(s.accountDb).load();
    expect(account?.firstName).toBe('Sam');
  });

  it('keeps the settings of an account that has them, after a look around signed out', async () => {
    const s = await joining();
    const accountSettings = createLocalSettingsRepository(s.accountDb);
    await accountSettings.save({
      ...initialSettings,
      firstName: 'Maya',
      stepGoal: 4800,
    });
    await createLocalSettingsRepository(s.phoneDb).save({
      ...initialSettings,
      onboarding: Onboarding.DONE,
    });
    await s.phoneRest.add('2026-10-17');
    await s.join();
    await s.engine.sync();
    const phone = await createLocalSettingsRepository(s.phoneDb).load();
    for (const kept of [phone, await accountSettings.load()]) {
      expect(kept).toMatchObject({ firstName: 'Maya', stepGoal: 4800 });
    }
    expect(await restDays(s.accountRest)).toEqual(['2026-10-17']);
  });

  it("never sends the phone's settings before the account's are read, even if that fails", async () => {
    const s = await joining();
    const accountSettings = createLocalSettingsRepository(s.accountDb);
    const phoneSettings = createLocalSettingsRepository(s.phoneDb);
    await accountSettings.save({ ...initialSettings, firstName: 'Maya' });
    await phoneSettings.save({
      ...initialSettings,
      onboarding: Onboarding.DONE,
    });
    const server = createLocalDbSyncServer(s.accountDb);
    let offline = true;
    const engine = createSyncEngine(s.phoneDb, {
      ...server,
      pull: async (since) => {
        if (offline) throw new Error('offline');
        return server.pull(since);
      },
    });
    // The account can't be reached to join it, either.
    const unreachable = {
      ...s.account,
      exportAll: () => Promise.reject(new Error('offline')),
    };
    await joinAccount(engine, s.phone, unreachable, s.phoneDb, 'me', true);
    await expect(engine.sync()).rejects.toThrow('offline');
    // The app saves settings by itself on its first open.
    await phoneSettings.save({ ...initialSettings, celebratedMilestone: 0 });
    await expect(engine.sync()).rejects.toThrow('offline');
    expect((await accountSettings.load())?.firstName).toBe('Maya');

    offline = false;
    await engine.sync();
    expect((await accountSettings.load())?.firstName).toBe('Maya');
    expect((await phoneSettings.load())?.firstName).toBe('Maya');
    expect(await engine.pending()).toBe(0);
  });

  it("keeps the phone's settings waiting until they're settled, so signing out can't erase them", async () => {
    const s = await joining();
    await createLocalSettingsRepository(s.phoneDb).save(initialSettings);
    await s.join();
    await s.engine.push();
    expect(await s.engine.pending()).toBe(1);
  });

  it("keeps the phone's settings when the account's were erased earlier", async () => {
    const s = await joining();
    const phoneSettings = createLocalSettingsRepository(s.phoneDb);
    await phoneSettings.save({ ...initialSettings, stepGoal: 4800 });
    const server = createLocalDbSyncServer(s.accountDb);
    const erased = {
      tbl: 'settings',
      key: {},
      deleted_at: '2026-11-01T00:00:00.000Z',
    };
    const engine = createSyncEngine(s.phoneDb, {
      ...server,
      pull: async (since) => {
        const page = await server.pull(since);
        return page.unchanged ? page : { ...page, deletions: [erased] };
      },
    });
    await joinAccount(engine, s.phone, s.account, s.phoneDb, 'me', true);
    await engine.sync();
    expect((await phoneSettings.load())?.stepGoal).toBe(4800);
    await engine.push();
    const account = await createLocalSettingsRepository(s.accountDb).load();
    expect(account?.stepGoal).toBe(4800);
  });

  it("brings the phone's medications into an account that has settings", async () => {
    const s = await joining();
    const accountSettings = createLocalSettingsRepository(s.accountDb);
    await accountSettings.save({ ...initialSettings, firstName: 'Maya' });
    await createLocalSettingsRepository(s.phoneDb).save({
      ...initialSettings,
      medications: [newMedication('Vitamin D', 'd')],
      onboarding: Onboarding.DONE,
    });
    await s.join();
    await s.engine.sync();
    await s.engine.sync();
    expect(await accountSettings.load()).toMatchObject({
      firstName: 'Maya',
      medications: [{ id: 'd', name: 'Vitamin D' }],
    });
  });

  it('queues nothing again once the phone syncs with the account', async () => {
    const s = await joining();
    await s.phoneRest.add('2026-10-17');
    await s.join();
    await s.engine.sync();
    expect(await s.join()).toBe(0);
    expect(await s.engine.pending()).toBe(0);
  });

  it("leaves the phone's own log alone while Plus isn't confirmed", async () => {
    const s = await joining();
    await s.phoneRest.add('2026-10-17');
    expect(await s.join(false)).toBeNull();
    expect(await s.engine.syncsWith()).toBeNull();
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-17']);
  });

  it('joins an empty phone without Plus confirmed, since nothing would mix', async () => {
    const s = await joining();
    expect(await s.join(false)).toBe(0);
    expect(await s.engine.syncsWith()).toBe('me');
  });

  it("never puts another account's log into this one", async () => {
    const s = await joining();
    const theirsDb = await createMigratedSqlJsDb();
    await createLocalRestDaysRepository(theirsDb).add('2026-10-01');
    await copyToPhone(
      createLocalDataRepository(theirsDb),
      s.phone,
      s.phoneDb,
      'someone-else',
    );
    await s.accountRest.add('2026-10-18');
    expect(await s.join()).toBe(0);
    await s.engine.sync();
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-18']);
    expect(await restDays(s.accountRest)).toEqual(['2026-10-18']);
  });

  /** Joined, then synced twice so both sides hold what the sync settled on. */
  const settle = async (s: Awaited<ReturnType<typeof joining>>) => {
    const queued = await s.join();
    await s.engine.sync();
    await s.engine.sync();
    return queued;
  };

  /** A phone holding its copy of an account with `days`, made when Plus ended. */
  async function lapsed(...days: string[]) {
    const s = await joining();
    for (const day of days) await s.accountRest.add(day);
    await copyToPhone(s.account, s.phone, s.phoneDb, 'me');
    return s;
  }

  it('on renewing, sends what changed on this phone while Plus was off', async () => {
    const s = await lapsed('2026-10-17', '2026-10-18');
    await s.phoneRest.remove('2026-10-17');
    await s.phoneRest.add('2026-10-19');
    expect(await settle(s)).toBe(1);
    expect(await restDays(s.accountRest)).toEqual(['2026-10-18', '2026-10-19']);
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-18', '2026-10-19']);
  });

  it('on renewing, keeps what another phone logged and removed meanwhile', async () => {
    const s = await lapsed('2026-10-17', '2026-10-18');
    await s.phoneRest.add('2026-10-19');
    await s.accountRest.add('2026-10-20');
    await s.accountRest.remove('2026-10-18');
    await settle(s);
    const both = ['2026-10-17', '2026-10-19', '2026-10-20'];
    expect(await restDays(s.accountRest)).toEqual(both);
    expect(await restDays(s.phoneRest)).toEqual(both);
  });

  it('on renewing, keeps each side’s edits, and an entry edited elsewhere over its deletion here', async () => {
    const s = await joining();
    const theirs = createLocalWeightRepository(s.accountDb);
    const mine = createLocalWeightRepository(s.phoneDb);
    const loggedAt = '2026-10-17T08:00:00.000Z';
    for (const id of ['a', 'b', 'c'])
      await theirs.add({ id, lb: 150, loggedAt });
    await copyToPhone(s.account, s.phone, s.phoneDb, 'me');

    await mine.update('a', 151);
    await theirs.update('b', 152);
    await s.phoneDb.run("DELETE FROM weight_entries WHERE id = 'c'");
    await theirs.update('c', 153);
    await settle(s);

    for (const repo of [theirs, mine]) {
      const lbs = (await repo.load()).map((w) => `${w.id}${w.lb}`).sort();
      expect(lbs).toEqual(['a151', 'b152', 'c153']);
    }
  });

  it('on renewing, keeps the phone’s log when the account’s was erased', async () => {
    const s = await lapsed('2026-10-17');
    await s.account.deleteAll();
    await settle(s);
    expect(await restDays(s.accountRest)).toEqual(['2026-10-17']);
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-17']);
  });

  it('on renewing, takes another phone’s settings over this one’s', async () => {
    const s = await joining();
    const theirs = createLocalSettingsRepository(s.accountDb);
    const mine = createLocalSettingsRepository(s.phoneDb);
    await theirs.save({ ...initialSettings, stepGoal: 5000 });
    await copyToPhone(s.account, s.phone, s.phoneDb, 'me');
    await mine.save({ ...initialSettings, stepGoal: 6000 });
    await theirs.save({ ...initialSettings, stepGoal: 7000 });
    await settle(s);
    expect((await theirs.load())?.stepGoal).toBe(7000);
    expect((await mine.load())?.stepGoal).toBe(7000);
  });

  it('on renewing, sends settings changed only on this phone', async () => {
    const s = await joining();
    const theirs = createLocalSettingsRepository(s.accountDb);
    const mine = createLocalSettingsRepository(s.phoneDb);
    await theirs.save({ ...initialSettings, stepGoal: 5000 });
    await copyToPhone(s.account, s.phone, s.phoneDb, 'me');
    await mine.save({ ...initialSettings, stepGoal: 6000 });
    await settle(s);
    expect((await theirs.load())?.stepGoal).toBe(6000);
  });

  it('on renewing from a copy that wasn’t noted, merges and removes nothing', async () => {
    const s = await joining();
    await s.accountRest.add('2026-10-18');
    await s.phoneRest.add('2026-10-19');
    await setLocalMeta(s.phoneDb, LocalMetaKey.COPIED_FROM_ACCOUNT, 'me');
    await settle(s);
    const both = ['2026-10-18', '2026-10-19'];
    expect(await restDays(s.accountRest)).toEqual(both);
    expect(await restDays(s.phoneRest)).toEqual(both);
  });
});

describe('syncedData', () => {
  it('erases both copies, and keeps syncing with nothing left to send', async () => {
    const s = await sides();
    const engine = createSyncEngine(
      s.phoneDb,
      createLocalDbSyncServer(s.accountDb),
    );
    await joinAccount(engine, s.phone, s.account, s.phoneDb, 'me', true);
    await s.phoneRest.add('2026-10-18');
    await engine.sync();
    await syncedData(s.phone, s.account, s.phoneDb, 'me').deleteAll();
    expect(await restDays(s.phoneRest)).toEqual([]);
    expect(await restDays(s.accountRest)).toEqual([]);
    expect(await engine.pending()).toBe(0);
    expect(await engine.syncsWith()).toBe('me');
  });
});

describe('copyToPhone', () => {
  it("copies the account's log onto the phone once per account", async () => {
    const s = await sides();
    await s.accountRest.add('2026-10-18');
    expect(await copyToPhone(s.account, s.phone, s.phoneDb, 'me')).toBe(true);
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-18']);
    await s.phoneRest.remove('2026-10-18');
    // A second launch while Plus is still off must not bring back what was removed.
    expect(await copyToPhone(s.account, s.phone, s.phoneDb, 'me')).toBe(false);
    expect(await restDays(s.phoneRest)).toEqual([]);
  });

  it("clears another account's copied log before copying this one", async () => {
    const s = await sides();
    await s.accountRest.add('2026-10-18');
    await copyToPhone(s.account, s.phone, s.phoneDb, 'someone-else');
    const mineDb = await createMigratedSqlJsDb();
    await createLocalRestDaysRepository(mineDb).add('2026-10-20');
    const mine = createLocalDataRepository(mineDb);
    expect(await copyToPhone(mine, s.phone, s.phoneDb, 'me')).toBe(true);
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-20']);
    expect(await copiedFrom(s.phoneDb)).toBe('me');
  });
});

describe('lapsedData', () => {
  it('erases both copies, and exports and restores on the phone', async () => {
    const s = await sides();
    await s.accountRest.add('2026-10-18');
    await copyToPhone(s.account, s.phone, s.phoneDb, 'me');
    const data = lapsedData(s.phone, s.account);
    expect((await data.exportAll()).restDays).toEqual([{ day: '2026-10-18' }]);
    await data.deleteAll();
    expect(await restDays(s.phoneRest)).toEqual([]);
    expect(await restDays(s.accountRest)).toEqual([]);
  });

  async function lapsed() {
    const s = await sides();
    const engine = createSyncEngine(
      s.phoneDb,
      createLocalDbSyncServer(s.accountDb),
    );
    await joinAccount(engine, s.phone, s.account, s.phoneDb, 'me', true);
    await s.phoneRest.add('2026-10-18');
    await engine.sync();
    return { ...s, engine, data: lapsedData(s.phone, s.account) };
  }

  it('leaves no erasure waiting to be sent to the account later', async () => {
    const s = await lapsed();
    await s.data.deleteAll();
    expect(await s.engine.pending()).toBe(0);
  });

  it('keeps what is logged after deleting the account when another is made', async () => {
    const s = await lapsed();
    await s.data.deleteAccount();
    await s.phoneRest.add('2026-10-20');
    await joinAccount(
      s.engine,
      s.phone,
      s.account,
      s.phoneDb,
      'new-account',
      true,
    );
    expect(await restDays(s.phoneRest)).toEqual(['2026-10-20']);
  });
});
