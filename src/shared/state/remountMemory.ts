/**
 * What survives the app remounting under one person, as when Plus is renewed mid-task. In
 * memory only; see also `navigationMemory`.
 */
const kept = new Map<string, unknown>();
/** Unset until someone owns it, so nothing is kept where there's no sign-in to remount under. */
let owner: string | null | undefined;

export const RemountMemory = {
  /** Whose screens are up; anyone else starts clean. */
  ownedBy(userId: string | null) {
    if (userId === owner) return;
    owner = userId;
    kept.clear();
  },
  get: <T>(key: string) => kept.get(key) as T | undefined,
  set(key: string, value: unknown) {
    if (owner !== undefined) kept.set(key, value);
  },
};
