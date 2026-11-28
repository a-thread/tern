import type { LocalDb } from '@shared/backend/localDb';
import {
  getLocalMeta,
  LocalMetaKey,
  setLocalMeta,
} from '@shared/backend/localMeta';
import { stopSyncing, type SyncEngine } from '@shared/backend/sync/syncEngine';
import type { DataRepository } from './domain/settings/dataRepository';
import {
  TernExportLists,
  type TernExport,
} from './domain/settings/models/ternExport';

/**
 * With Plus the account's log lives on the phone and syncs; without, the phone's log is its
 * own. These carry it across.
 */

const isEmpty = (copy: TernExport) =>
  copy.settings === null &&
  TernExportLists.ALL.every((list) => copy[list].length === 0);

/**
 * Makes the phone's database the account's log, synced. With `moveIn` the phone's own log moves
 * in; another account's copy is cleared first, so logs never mix. Returns how many entries were
 * queued to move in, or null when the phone's own log can't move in yet and has to stay put.
 */
export async function joinAccount(
  engine: SyncEngine,
  phone: DataRepository,
  account: DataRepository,
  db: LocalDb,
  userId: string,
  moveIn: boolean,
): Promise<number | null> {
  const syncing = await engine.syncsWith();
  if (syncing === userId) return 0;
  const copiedFrom = await getLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT);
  let queued = 0;
  if (syncing !== null || (copiedFrom !== null && copiedFrom !== userId)) {
    await stopSyncing(db);
    await phone.deleteAll();
    await engine.start(userId, false);
  } else if (copiedFrom === userId) {
    // This account's log from when Plus ended, edited since: it replaces the account's, or
    // the edits and deletions made meanwhile would be lost.
    await account.deleteAll();
    queued = await engine.start(userId, true);
  } else if (moveIn) {
    queued = await engine.start(userId, true);
  } else if (isEmpty(await phone.exportAll())) {
    await engine.start(userId, false);
  } else {
    // Plus isn't confirmed, so the phone's log stays its own for now.
    return null;
  }
  await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, userId);
  return queued;
}

/** A synced account's export and erase: the phone has everything, and erasing reaches both. */
export function syncedData(
  phone: DataRepository,
  account: DataRepository,
  db: LocalDb,
  userId: string,
): DataRepository {
  return {
    exportAll: () => phone.exportAll(),
    // Lands on the phone and is sent from there.
    importAll: (copy) => phone.importAll!(copy),
    async deleteAll() {
      // The account first, so a failure leaves the phone as it was.
      await account.deleteAll();
      await phone.deleteAll();
      await db.run('DELETE FROM sync_outbox');
      await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, userId);
    },
    async deleteAccount() {
      await account.deleteAccount();
      await stopSyncing(db);
      await phone.deleteAll();
    },
  };
}

/** Once per account; another account's copy is cleared first so logs never mix. */
export async function copyToPhone(
  account: DataRepository,
  phone: DataRepository,
  db: LocalDb,
  userId: string,
): Promise<boolean> {
  const copiedFrom = await getLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT);
  if (copiedFrom === userId) return false;
  const copy = await account.exportAll();
  if (copiedFrom !== null) {
    await stopSyncing(db);
    await phone.deleteAll();
  }
  await phone.importAll!(copy);
  await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, userId);
  return true;
}

/** Lapsed: erase reaches both; export comes from the phone, which has everything. */
export function lapsedData(
  phone: DataRepository,
  account: DataRepository,
): DataRepository {
  return {
    exportAll: () => phone.exportAll(),
    async deleteAll() {
      await account.deleteAll();
      await phone.deleteAll();
    },
    async deleteAccount() {
      await account.deleteAccount();
      await phone.deleteAll();
    },
    importAll: (copy) => phone.importAll!(copy),
  };
}
