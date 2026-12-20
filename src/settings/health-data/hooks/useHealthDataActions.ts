import { useRef, useState } from 'react';

import { useToast } from '@shared/state/ToastContext';
import { healthAppName } from '@shared/utils/healthApp';
import { t } from '@shared/i18n/i18n';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useMovement } from '@/domain/movement/MovementContext';
import { useSleep } from '@/domain/sleep/SleepContext';
import { HealthAccess } from '@/domain/health/models/healthAccess';
import { HealthRowState } from '../models/healthRows';

/** Sync now and the permission requests, across steps, workouts and sleep. One runs at a time. */
export function useHealthDataActions(
  stepsRow: HealthRowState,
  workoutsRow: HealthRowState,
  sleepRow: HealthRowState,
) {
  const activity = useActivity();
  const movement = useMovement();
  const sleep = useSleep();
  const toast = useToast();
  const healthApp = healthAppName();
  // A ref, not the state: a second tap before the next render must see the first one running.
  const current = useRef<Promise<void> | null>(null);
  const [busy, setBusy] = useState(false);
  // Asked this visit and still not allowed: the row then sends people to the health app instead.
  const [refused, setRefused] = useState({
    steps: false,
    workouts: false,
    sleep: false,
  });
  // Read when a waiting switch's turn comes, since the switch may have changed meanwhile.
  const rows = useRef({
    steps: stepsRow,
    workouts: workoutsRow,
    sleep: sleepRow,
  });
  rows.current = { steps: stepsRow, workouts: workoutsRow, sleep: sleepRow };
  const stepsWaiting = useRef(false);
  const workoutsWaiting = useRef(false);
  const sleepWaiting = useRef(false);

  const start = (run: () => Promise<void>, failure: string) => {
    const done = (async () => {
      setBusy(true);
      try {
        await run();
      } catch (e) {
        console.warn(failure, e);
        toast.show(failure);
      } finally {
        current.current = null;
        setBusy(false);
      }
    })();
    current.current = done;
    return done;
  };
  const couldntConnect = () =>
    t('shared.useConnectHealth.couldntConnectPleaseTry', { healthApp });

  /** For taps: a second one while something runs is dropped. */
  const once =
    (run: () => Promise<void>, failure: string = couldntConnect()) =>
    async () => {
      if (!current.current) await start(run, failure);
    };

  /**
   * For switches: waits for a running sync, so switching a type on mid-sync still asks for it. At
   * most one waits per type, and it's dropped if the switch went off or access arrived meanwhile.
   */
  const queued =
    (
      waiting: { current: boolean },
      rowNow: () => HealthRowState,
      run: () => Promise<void>,
    ) =>
    async () => {
      if (waiting.current) return;
      if (current.current) {
        waiting.current = true;
        while (current.current) await current.current;
        waiting.current = false;
        if (rowNow() !== HealthRowState.NeedsPermission) return;
      }
      await start(run, couldntConnect());
    };

  const syncNow = once(async () => {
    const [steps, workoutsRead, sleepRead] = await Promise.all([
      activity.refresh(),
      workoutsRow === HealthRowState.Off
        ? Promise.resolve(true)
        : movement.syncWorkouts(),
      sleepRow === HealthRowState.Off
        ? Promise.resolve(true)
        : sleep.syncSleep(),
    ]);
    // Only switched-on types count: a Steps switch left off can't make it say "not connected".
    const stepsOn = stepsRow !== HealthRowState.Off;
    const failed =
      (stepsOn && steps === 'failed') || !workoutsRead || !sleepRead;
    const waiting =
      (stepsOn && steps !== HealthAccess.Connected) ||
      workoutsRow === HealthRowState.NeedsPermission ||
      sleepRow === HealthRowState.NeedsPermission;
    if (failed) toast.show(t('settings.healthData.couldntSync'));
    else if (waiting) toast.show(t('settings.healthData.notConnectedYet'));
    else toast.show(t('settings.healthData.synced'));
  }, t('settings.healthData.couldntSync'));

  const stepsRefused = () => {
    setRefused((r) => ({ ...r, steps: true }));
    toast.show(t('settings.healthData.refusedSteps', { healthApp }));
  };
  const workoutsRefused = () => {
    setRefused((r) => ({ ...r, workouts: true }));
    toast.show(t('settings.healthData.refusedWorkouts', { healthApp }));
  };
  const sleepRefused = () => {
    setRefused((r) => ({ ...r, sleep: true }));
    toast.show(t('settings.healthData.refusedSleep', { healthApp }));
  };
  const askSleep = async () => {
    if (!(await sleep.connect())) sleepRefused();
  };
  const askSteps = async () => {
    if ((await activity.connect()) !== HealthAccess.Connected) stepsRefused();
  };
  const askWorkouts = async () => {
    if (!(await movement.connectWorkouts())) workoutsRefused();
  };

  // Asks only for the switched-on types still waiting, each on its own, so one refusal can't skip the other.
  const connectWaiting = once(async () => {
    const steps =
      stepsRow !== HealthRowState.NeedsPermission ||
      (await activity.connect()) === HealthAccess.Connected;
    const workouts =
      workoutsRow !== HealthRowState.NeedsPermission ||
      (await movement.connectWorkouts());
    const slept =
      sleepRow !== HealthRowState.NeedsPermission || (await sleep.connect());
    if (!steps) stepsRefused();
    if (!workouts) workoutsRefused();
    if (!slept) sleepRefused();
    if (steps && workouts && slept)
      toast.show(t('shared.useConnectHealth.isConnected', { healthApp }));
  });

  return {
    busy,
    refused,
    openHealthSettings: activity.openHealthSettings,
    syncNow,
    connectWaiting,
    allowSteps: once(askSteps),
    allowWorkouts: once(askWorkouts),
    switchStepsOn: queued(stepsWaiting, () => rows.current.steps, askSteps),
    switchWorkoutsOn: queued(
      workoutsWaiting,
      () => rows.current.workouts,
      askWorkouts,
    ),
    allowSleep: once(askSleep),
    switchSleepOn: queued(sleepWaiting, () => rows.current.sleep, askSleep),
  };
}
