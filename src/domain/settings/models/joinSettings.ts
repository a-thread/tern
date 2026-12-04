import type { AppSettings } from './appSettings';

type Saved = Partial<AppSettings>;

/** Settings saved before setup existed have no `onboarding`, and count as finished. */
const setupFinished = (s: Saved) => s.onboarding?.wizardDone !== false;

/**
 * The settings an account ends up with when a phone joins it. The account's own win, unless only
 * the phone's setup was finished. The phone's medications come too, since its doses do.
 * Returns `account` itself when there is nothing to add.
 */
export function joinSettings(phone: Saved | null, account: Saved): Saved {
  if (!phone) return account;
  const ours = account.medications ?? [];
  const added = (phone.medications ?? []).filter(
    (m) => !ours.some((o) => o.id === m.id),
  );
  const usePhone = setupFinished(phone) && !setupFinished(account);
  if (!usePhone && added.length === 0) return account;
  return {
    ...(usePhone ? phone : account),
    firstName: account.firstName,
    medications: [...ours, ...added],
  };
}
