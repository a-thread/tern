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

// Moving the log between the phone's own and an account's, as Plus starts and ends.

const isEmpty = (copy: TernExport) =>
  copy.settings === null &&
  TernExportLists.ALL.every((list) => copy[list].length === 0);

/** Settings saved before setup existed have no `onboarding`, and count as finished. */
const setupFinished = async (phone: DataRepository) => {
  const settings = (await phone.exportAll()).settings as {
    onboarding?: { wizardDone?: unknown };
  } | null;
  return settings?.onboarding?.wizardDone !== false;
};

/**
 * Makes the phone's database this account's log, synced. Returns how many entries were queued
 * to send, or null when the phone's own log has to stay put until Plus is confirmed.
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
    // Another account's copy: cleared, so logs never mix.
    await stopSyncing(db);
    await phone.deleteAll();
    await engine.start(userId, false);
  } else if (copiedFrom === userId) {
    // Renewing: the phone's copy has edits made since Plus ended, so it replaces the account's
    // rather than merging, which would bring back what was deleted.
    await account.deleteAll();
    queued = await engine.start(userId, true);
  } else if (moveIn) {
    // The phone's own log moves in. Its settings do only for an account that has none, and not
    // from a setup left halfway (signing in from it).
    const sendSettings =
      (await setupFinished(phone)) &&
      (await account.exportAll()).settings === null;
    queued = await engine.start(userId, true, sendSettings);
  } else if (isEmpty(await phone.exportAll())) {
    await engine.start(userId, false);
  } else {
    // Plus isn't confirmed, so the phone's log stays its own for now.
    return null;
  }
  await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, userId);
  return queued;
}

/** Your data, with Plus: export and restore use the phone, and erasing reaches both. */
export function syncedData(
  phone: DataRepository,
  account: DataRepository,
  db: LocalDb,
  userId: string,
): DataRepository {
  return {
    exportAll: () => phone.exportAll(),
    importAll: (copy) => phone.importAll!(copy),
    async deleteAll() {
      // The account first, so a failure leaves the phone as it was.
      await account.deleteAll();
      await phone.deleteAll();
      await db.run('DELETE FROM sync_outbox');
      // phone.deleteAll clears the owner, but the empty log is still this account's.
      await setLocalMeta(db, LocalMetaKey.COPIED_FROM_ACCOUNT, userId);
    },
    async deleteAccount() {
      await account.deleteAccount();
      await stopSyncing(db);
      await phone.deleteAll();
    },
  };
}

/**
 * Copies the account's log onto the phone as Plus ends; false when it's already there. Another
 * account's copy is cleared first, so logs never mix.
 */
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

/** Your data, after Plus ended: export and restore use the phone, and erasing reaches both. */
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
