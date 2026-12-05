import type { app as en } from '../en/app';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const app: Messages<typeof en> = {
  authGate: {
    syncIsOffSo:
      'Sync is off, so your log is kept on this phone. Turn it on any time in Settings › Account and data.',
    syncIsOffSo2:
      "Sync is off, so Tern is saving to this phone. Your account's log couldn't be copied here yet; Tern will try again.",
    consentWithdrawnYourLog:
      "Consent withdrawn. Your log is on this phone, and your account's copy is erased.",
    consentWithdrawnAndYour:
      "Consent withdrawn and your log is on this phone, but your account's copy couldn't be erased yet. Use Delete my data to try again.",
    yourAccountCantSync:
      "Your account can't sync yet, so Tern is saving to this phone for now. It moves into your account once Tern Plus is confirmed.",
    movedEntriesFromThis_one:
      'Moved {{count}} entry from this phone into your account.',
    movedEntriesFromThis_other:
      'Moved {{count}} entries from this phone into your account.',
    couldntMoveThisPhones:
      "Couldn't move this phone's data into your account yet. It's safe on the phone, and Tern will try again.",
    ternPlusHasEnded:
      'Tern Plus has ended, so your data is kept on this phone now. Renew in Settings › Account and data to sync it again.',
    ternPlusHasEnded2:
      "Tern Plus has ended, and your account's data couldn't be copied onto this phone yet. Tern will try again.",
    couldntOpenTernsStorage:
      "Couldn't open Tern's storage on this phone. Nothing will be saved for now.",
  },
  remindersSync: {
    notificationsAreOffFor:
      'Notifications are off for Tern — turn them on in system settings.',
  },
};
