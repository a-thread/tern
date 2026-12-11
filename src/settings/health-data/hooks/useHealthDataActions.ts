import { useRef, useState } from 'react';

import { useToast } from '@shared/state/ToastContext';
import { healthAppName } from '@shared/utils/healthApp';
import { t } from '@shared/i18n/i18n';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useMovement } from '@/domain/movement/MovementContext';
import { HealthAccess } from '@/domain/health/models/healthAccess';
import { HealthRowState } from '../models/healthRows';

/** Sync now and the permission requests, across steps and workouts. One runs at a time. */
export function useHealthDataActions(
  stepsRow: HealthRowState,
  workoutsRow: HealthRowState,
) {
  const activity = useActivity();
  const movement = useMovement();
  const toast = useToast();
  const healthApp = healthAppName();
  // A ref, not the state: a second tap before the next render must see the first one running.
  const current = useRef<Promise<void> | null>(null);
  const [busy, setBusy] = useState(false);

  const start = (run: () => Promise<void>) => {
    const done = (async () => {
      setBusy(true);
      try {
        await run();
      } finally {
        current.current = null;
        setBusy(false);
      }
    })();
    current.current = done;
    return done;
  };
  /** For taps: a second one while something runs is dropped. */
  const once = (run: () => Promise<void>) => async () => {
    if (!current.current) await start(run);
  };
  /** For switches: waits its turn, so switching a type on mid-sync still asks for it. */
  const queued = (run: () => Promise<void>) => async () => {
    while (current.current) await current.current;
    await start(run);
  };

  const syncNow = once(async () => {
    const [steps, workoutsRead] = await Promise.all([
      activity.refresh(),
      workoutsRow === HealthRowState.Off
        ? Promise.resolve(true)
        : movement.syncWorkouts(),
    ]);
    // Only switched-on types count: a Steps switch left off can't make it say "not connected".
    const stepsOn = stepsRow !== HealthRowState.Off;
    toast.show(
      (stepsOn && steps === 'failed') || !workoutsRead
        ? t('settings.healthData.couldntSync')
        : (stepsOn && steps !== HealthAccess.Connected) ||
            workoutsRow === HealthRowState.NeedsPermission
          ? t('settings.healthData.notConnectedYet')
          : t('settings.healthData.synced'),
    );
  });

  const askSteps = async () => {
    if ((await activity.connect()) !== HealthAccess.Connected)
      toast.show(t('settings.healthData.allowSteps', { healthApp }));
  };
  const askWorkouts = async () => {
    if (!(await movement.connectWorkouts()))
      toast.show(t('settings.healthData.allowTernToRead2', { healthApp }));
  };

  // Asks only for the switched-on types still waiting, each on its own, so one refusal can't skip the other.
  const connectWaiting = once(async () => {
    try {
      const steps =
        stepsRow !== HealthRowState.NeedsPermission ||
        (await activity.connect()) === HealthAccess.Connected;
      const workouts =
        workoutsRow !== HealthRowState.NeedsPermission ||
        (await movement.connectWorkouts());
      toast.show(
        !steps
          ? t('settings.healthData.allowSteps', { healthApp })
          : !workouts
            ? t('settings.healthData.allowTernToRead2', { healthApp })
            : t('shared.useConnectHealth.isConnected', { healthApp }),
      );
    } catch (e) {
      console.warn(`Could not connect ${healthApp}`, e);
      toast.show(
        t('shared.useConnectHealth.couldntConnectPleaseTry', { healthApp }),
      );
    }
  });

  return {
    busy,
    syncNow,
    connectWaiting,
    allowSteps: once(askSteps),
    allowWorkouts: once(askWorkouts),
    switchStepsOn: queued(askSteps),
    switchWorkoutsOn: queued(askWorkouts),
  };
}
