import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { syncTrialReminder } from '@/domain/settings/trialReminderSync';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';

export function TrialReminderSync() {
  const { status } = useSubscription();
  const endsAt = status.renews ? (status.trialEndsAt ?? null) : null;
  // A "no" may only mean logged out or unreachable, so it never cancels a reminder.
  const plusOn = status.active;
  // Retries in case notifications have been allowed since.
  const [foregrounds, setForegrounds] = useState(0);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setForegrounds((n) => n + 1);
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!plusOn) return;
    syncTrialReminder(endsAt).catch((e) =>
      console.warn('Could not schedule the trial reminder', e),
    );
  }, [plusOn, endsAt, foregrounds]);

  return null;
}
