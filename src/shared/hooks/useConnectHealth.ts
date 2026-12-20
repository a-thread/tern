import { useState } from 'react';

import { useActivity } from '@/domain/activity/ActivityContext';
import { HealthAccess } from '@/domain/health/models/healthAccess';
import { useMovement } from '@/domain/movement/MovementContext';
import { useSleep } from '@/domain/sleep/SleepContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useToast } from '../state/ToastContext';
import { healthAppName } from '../utils/healthApp';
import { t } from '../i18n/i18n';

/** Steps, plus workouts when they count as movement, plus sleep. */
export function useConnectHealth() {
  const { settings } = useSettings();
  const movement = useMovement();
  const sleep = useSleep();
  const { connect } = useActivity();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const healthApp = healthAppName();

  const requestAccess = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await connect();
      const wantsWorkouts =
        settings.trackMovement &&
        settings.healthData.readWorkouts &&
        movement.workoutsAvailable;
      // Asked for on their own, so declining steps doesn't skip workouts; only a missing health app does.
      const workoutsAllowed =
        result === HealthAccess.Unavailable ||
        !wantsWorkouts ||
        (await movement.connectWorkouts());
      if (
        result !== HealthAccess.Unavailable &&
        settings.healthData.readSleep &&
        sleep.available
      )
        await sleep.connect();
      let message: string = t(
        'shared.useConnectHealth.ternStillNeedsPermission',
      );
      if (result === HealthAccess.Connected)
        message = workoutsAllowed
          ? t('shared.useConnectHealth.isConnected', { healthApp })
          : t('shared.useConnectHealth.isConnectedAllowTern', { healthApp });
      else if (result === HealthAccess.Unavailable)
        message = t('shared.useConnectHealth.isntAvailableOnThis', {
          healthApp,
        });
      toast.show(message);
    } catch (e) {
      console.warn(`Could not connect ${healthApp}`, e);
      toast.show(
        t('shared.useConnectHealth.couldntConnectPleaseTry', { healthApp }),
      );
    } finally {
      setBusy(false);
    }
  };

  return { busy, requestAccess };
}
