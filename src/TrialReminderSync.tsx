import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { syncTrialReminder } from './domain/settings/reminders';
import { useSubscription } from './domain/subscription/SubscriptionContext';

/** Keeps the trial-ending reminder matched to what the store says. */
export function TrialReminderSync() {
  const { known, status } = useSubscription();
  // A cancelled trial charges nothing, so there's nothing to warn about.
  const endsAt = status.renews ? (status.trialEndsAt ?? null) : null;
  // "No Plus" can just mean logged out, with the trial still running in the store.
  const answered = known && status.active;
  // Notifications may have been allowed since the last try.
  const [returns, setReturns] = useState(0);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setReturns((n) => n + 1);
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!answered) return;
    syncTrialReminder(endsAt).catch((e) =>
      console.warn('Could not schedule the trial reminder', e),
    );
  }, [answered, endsAt, returns]);

  return null;
}
