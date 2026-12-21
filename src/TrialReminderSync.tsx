import { useEffect } from 'react';

import { syncTrialReminder } from './domain/settings/reminders';
import { useSubscription } from './domain/subscription/SubscriptionContext';

/** Keeps the trial-ending reminder matched to what the store says. */
export function TrialReminderSync() {
  const { known, status } = useSubscription();
  // A cancelled trial charges nothing, so there's nothing to warn about.
  const endsAt = status.renews ? (status.trialEndsAt ?? null) : null;

  useEffect(() => {
    // An unreachable store isn't "no trial": leave what's scheduled.
    if (!known) return;
    syncTrialReminder(endsAt).catch((e) =>
      console.warn('Could not schedule the trial reminder', e),
    );
  }, [known, endsAt]);

  return null;
}
