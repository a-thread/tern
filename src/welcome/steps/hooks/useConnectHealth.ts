import { useState } from 'react';

import { useActivity } from '@/domain/activity/ActivityContext';
import { HealthAccess } from '@/domain/health/models/healthAccess';
import { HealthType } from '@/domain/health/models/healthType';
import { useMovement } from '@/domain/movement/MovementContext';
import { useSleep } from '@/domain/sleep/SleepContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useToast } from '@shared/state/ToastContext';
import { healthAppName } from '@shared/utils/healthApp';
import { t } from '@shared/i18n/i18n';

/** Steps, plus workouts when they count as movement, plus sleep. */
export function useConnectHealth() {
  const { settings } = useSettings();
  const movement = useMovement();
  const sleep = useSleep();
  const { connect, askHealthAccess } = useActivity();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const healthApp = healthAppName();

  const requestAccess = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const wantsWorkouts =
        settings.trackMovement &&
        settings.healthData.readWorkouts &&
        movement.workoutsAvailable;
      const wanted = [HealthType.Steps];
      if (wantsWorkouts) wanted.push(HealthType.Workouts);
      if (settings.healthData.readSleep && sleep.available)
        wanted.push(HealthType.Sleep);
      // Only what was allowed is connected: connecting a declined type would ask for it again.
      const answer = await askHealthAccess(wanted);
      const allowed = (type: HealthType) =>
        answer[type] === HealthAccess.Connected;
      const result = allowed(HealthType.Steps)
        ? await connect()
        : (answer[HealthType.Steps] ?? HealthAccess.Unavailable);
      const workoutsAllowed =
        result === HealthAccess.Unavailable ||
        !wantsWorkouts ||
        (allowed(HealthType.Workouts) && (await movement.connectWorkouts()));
      if (allowed(HealthType.Sleep)) await sleep.connect();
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
