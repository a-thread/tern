import type { AppSettings } from './appSettings';
import { mergeMedications } from './medication';

type Saved = Partial<AppSettings>;

/** Settings saved before setup existed have no `onboarding`, and count as finished. */
const setupFinished = (s: Saved) => s.onboarding?.wizardDone !== false;

/** The account's settings win, unless only the phone's setup was finished. The phone's medications come too, as its doses do. */
export function joinSettings(phone: Saved | null, account: Saved): Saved {
  if (!phone) return account;
  const ours = mergeMedications(account.medications);
  const added = mergeMedications(phone.medications).filter(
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
