import { openLocalDb } from '@shared/backend/localDb.expo';
import {
  getLocalMeta,
  LocalMetaKey,
  setLocalMeta,
} from '@shared/backend/localMeta';
import { stopSyncing } from '@shared/backend/sync/syncEngine';

/** Consent was withdrawn on another phone: keep this one's log, and send all of it if asked again. */
export async function leaveWithdrawnSync(userId: string): Promise<void> {
  const db = await openLocalDb();
  if ((await getLocalMeta(db, LocalMetaKey.SYNC_USER)) !== userId) return;
  await stopSyncing(db);
  // Without a base, joining again sends everything and removes nothing.
  await setLocalMeta(db, LocalMetaKey.COPY_BASE, null);
}
