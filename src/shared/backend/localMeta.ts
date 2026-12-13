import type { LocalDb } from './localDb';

export class LocalMetaKey {
  static readonly COPIED_FROM_ACCOUNT = 'copied_from_account';
  /** What that copy held (`copyMerge`). */
  static readonly COPY_BASE = 'copy_base';
  static readonly HEALTH_CONSENT = 'health_consent';
  static readonly SYNC_USER = 'sync_user';
  static readonly SYNC_APPLYING = 'sync_applying';
  /** Set until the account's settings have been read once; the phone's aren't sent before that. */
  static readonly SETTINGS_HELD = 'settings_held';
}

export async function getLocalMeta(
  db: LocalDb,
  key: string,
): Promise<string | null> {
  const [row] = await db.all<{ value: string }>(
    'SELECT value FROM meta WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function setLocalMeta(
  db: LocalDb,
  key: string,
  value: string | null,
): Promise<void> {
  await db.run(
    value === null
      ? 'DELETE FROM meta WHERE key = ?'
      : 'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)',
    value === null ? [key] : [key, value],
  );
}
