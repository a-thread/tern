import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useLoader } from '@shared/hooks/useLoader';
import { useHealthRefresh } from '@shared/hooks/useHealthRefresh';
import { usePersist } from '@shared/hooks/usePersist';
import { addDays } from '@shared/utils/date';
import { useSettings } from '../settings/SettingsContext';
import { useAward } from '../waypoints/hooks/useAward';
import {
  addsToStreak,
  buildDays,
  restDaysLeft,
  weekOf,
  withFreezes,
  type DayRecord,
} from './models/dayRecord';
import { goalFor, StepGoal } from '../settings/models/stepGoalHistory';
import { canEditUnwellDay } from '../unwell-days/models/unwellDayWindow';
import { easedGoal, fullGoalDay, rampShares } from './models/recoveryRamp';
import { StepsRepository } from './steps.repository';
import { HealthAccess } from '../health/models/healthAccess';
import {
  grantsOf,
  type HealthGrants,
  type HealthType,
} from '../health/models/healthType';
import { type HealthAppRepository } from '../health/healthApp.repository';
import { HealthAppState } from '../health/models/healthAppState';
import type { RestDaysRepository } from './restDays.repository';
import { sameDays, sameSteps } from './utils/sameData';
import { addSteps } from './utils/addSteps';
import { streakBonus, WaypointSource } from '../waypoints/models/waypoint';
import { useMovement } from '../movement/MovementContext';
import { useUnwellDays } from '../unwell-days/UnwellDaysContext';
import { t } from '@shared/i18n/i18n';

class ActivityHistory {
  /** How much history is read: enough for the 6-month views. */
  static readonly HISTORY_DAYS = 180;
  static readonly REST_FAILURE = {
    log: 'Could not save rest day',
    toast: t('domain.activityContext.couldntSaveThatRest'),
  };
}

type ActivityContextValue = {
  ready: boolean;
  status: HealthAccess;
  /** Whether the phone's health app is there; Health Connect can be missing or out of date. */
  healthApp: HealthAppState;
  openHealthStore: () => Promise<void>;
  /** Opens the health app's settings, where a permission it won't ask for again can be turned on. */
  openHealthSettings: () => Promise<void>;
  /** Steps read from the health app alone, whatever "Read steps" says; nothing logged by hand. */
  healthStepsByDay: Record<string, number>;
  /** Connected and "Read steps" on: the one test for whether step data means anything. */
  stepsReadable: boolean;
  /** By steps, or by movement while it's tracked. */
  goalReachable: boolean;
  todaySteps: number;
  /** HISTORY_DAYS days, oldest to newest. */
  days: DayRecord[];
  week: DayRecord[];
  streak: number;
  freezes: number;
  restLeft: number;
  todayIsRest: boolean;
  /** Today's goal is eased after unwell days; `days` holds the eased goal. */
  easingToday: boolean;
  /** While easing: the day the goal is back to full. */
  easeEndsOn: string | null;
  refresh: () => Promise<HealthAccess | 'failed'>;
  connect: () => Promise<HealthAccess>;
  /** One request for everything wanted. Connect only what it allows. */
  askHealthAccess: (types: HealthType[]) => Promise<HealthGrants>;
  /** False if the week's allowance is used up. */
  takeRestDay: () => boolean;
  /** Today (default) or yesterday only. */
  undoRestDay: (day?: string) => void;
  /** Rest days as stored, including any an unwell day has replaced. */
  storedRestDays: ReadonlySet<string>;
  /** Drops or restores a stored rest day when a day is marked unwell, or that is undone. Dropping works for any day that can be marked unwell; a rest day can only come back for today or yesterday, as the server takes no older. */
  setRestDay: (day: string, on: boolean) => void;
};

const [ActivityContext, useActivity] =
  createRequiredContext<ActivityContextValue>(
    'useActivity',
    'ActivityProvider',
  );
export { useActivity };
// Optional: null outside the provider reads the same as not synced yet.
const LastSyncedContext = createContext<Date | null>(null);

/** Steps, rest days, the streak and today's step/rest awards. Inside Settings and Waypoints. */
export function ActivityProvider({
  steps: stepsRepo,
  restDays: restRepo,
  healthApp: healthAppRepo,
  children,
}: {
  steps: StepsRepository;
  restDays: RestDaysRepository;
  /** Without one, the health app counts as there whenever steps are. */
  healthApp?: HealthAppRepository;
  children: React.ReactNode;
}) {
  const { settings, loaded: settingsLoaded } = useSettings();
  const today = useDayKey();
  const movement = useMovement();
  const unwell = useUnwellDays();
  const movementGoal = movement.enabled ? settings.movementGoalMinutes : 0;

  const [status, setStatus] = useState<HealthAccess>(HealthAccess.Unavailable);
  const [healthApp, setHealthApp] = useState(HealthAppState.Unavailable);
  const [rawStepsByDay, setStepsByDay] = useState<Record<string, number>>({});
  const [restList, setRestList] = useState<string[]>([]);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);

  const {
    ready,
    loaded,
    reload: load,
  } = useLoader(
    useCallback(async () => {
      const from = addDays(today, -(ActivityHistory.HISTORY_DAYS - 1));
      const nextStatus = await stepsRepo.status();
      const fallbackApp =
        nextStatus === HealthAccess.Unavailable
          ? HealthAppState.Unavailable
          : HealthAppState.Ready;
      const [steps, rest, app] = await Promise.all([
        nextStatus === HealthAccess.Connected
          ? stepsRepo.getRange(from, today)
          : Promise.resolve({} as Record<string, number>),
        restRepo.load(from, today),
        healthAppRepo ? healthAppRepo.state() : fallbackApp,
      ]);
      return { status: nextStatus, steps, rest, app };
    }, [stepsRepo, restRepo, healthAppRepo, today]),
    ({ status: nextStatus, steps, rest, app }) => {
      setStatus((prev) => (prev === nextStatus ? prev : nextStatus));
      setHealthApp(app);
      setStepsByDay((prev) => (sameSteps(prev, steps) ? prev : steps));
      setRestList((prev) => (sameDays(prev, rest) ? prev : rest));
      setLastSynced(new Date());
    },
    'Could not load activity',
  );
  const persist = usePersist(load);

  const forgetSteps = useCallback(() => stepsRepo.forget?.(), [stepsRepo]);
  // Also catches coming back from the store after installing Health Connect.
  useHealthRefresh(load, true, forgetSteps);

  const restSet = useMemo(() => new Set(restList), [restList]);
  // "Read steps" off hides the health app's data without deleting it; steps logged by hand
  // still count.
  const readSteps = settings.healthData.readSteps;
  const manualSteps = movement.stepsByDay;
  const stepsByDay = useMemo(
    () => addSteps(readSteps ? rawStepsByDay : {}, manualSteps),
    [readSteps, rawStepsByDay, manualSteps],
  );

  // Derived from the unwell days, never stored. A manual goal change cancels the climb.
  const goalChanges = settings.stepGoalHistory;
  const shares = useMemo(
    () =>
      rampShares(
        unwell.days,
        goalChanges
          .map((c) => c.from)
          .filter((f) => f !== StepGoal.SINCE_ALWAYS),
        addDays(today, -(ActivityHistory.HISTORY_DAYS - 1)),
        today,
      ),
    [unwell.days, goalChanges, today],
  );
  const goalOn = useCallback(
    (day: string) =>
      easedGoal(
        goalFor(settings.stepGoalHistory, settings.stepGoal, day),
        shares.get(day) ?? 1,
      ),
    [settings.stepGoalHistory, settings.stepGoal, shares],
  );
  const easedDays = useMemo(() => new Set(shares.keys()), [shares]);

  const recorded = useMemo(
    () =>
      buildDays({
        stepsByDay,
        restDays: restSet,
        unwellDays: unwell.days,
        easedDays,
        goalFor: goalOn,
        restPerWeek: settings.restDaysPerWeek,
        autoDetect: settings.autoDetectRestDays,
        today,
        count: ActivityHistory.HISTORY_DAYS,
        minutesByDay: movement.goalMinutesByDay,
        movementGoal,
      }),
    [
      movement.goalMinutesByDay,
      movementGoal,
      stepsByDay,
      restSet,
      unwell.days,
      easedDays,
      goalOn,
      settings.restDaysPerWeek,
      settings.autoDetectRestDays,
      today,
    ],
  );

  const { days, streak, freezes } = useMemo(
    () => withFreezes(recorded),
    [recorded],
  );
  const week = useMemo(() => weekOf(days, today), [days, today]);
  const restLeft = restDaysLeft(days, today, settings.restDaysPerWeek);
  const todaySteps = stepsByDay[today] ?? 0;
  // An unwell day replaces a rest day, so it neither shows as rest nor earns the rest waypoint.
  const todayIsRest = restSet.has(today) && !unwell.todayIsUnwell;

  const easingToday = shares.has(today);
  const easeEndsOn = useMemo(
    () =>
      easingToday
        ? fullGoalDay(
            unwell.days,
            goalChanges
              .map((c) => c.from)
              .filter((f) => f !== StepGoal.SINCE_ALWAYS),
            addDays(today, -(ActivityHistory.HISTORY_DAYS - 1)),
            today,
          )
        : null,
    [easingToday, unwell.days, goalChanges, today],
  );
  const goalReachedToday = todaySteps >= goalOn(today);
  const movedToGoalToday =
    movementGoal > 0 && movement.todayGoalMinutes >= movementGoal;
  // Unreadable steps leave what was earned alone.
  const stepsReadable = status === HealthAccess.Connected && readSteps;
  // All of these shape a day, so none of its awards is taken back while one is unread. Settings
  // gate paying too: a default goal's award would make an empty phone look in use.
  const complete = loaded && settingsLoaded && movement.loaded && unwell.loaded;

  // Judged against the goal as it ends up, so lowering it and raising it again doesn't keep it.
  useAward(
    WaypointSource.Steps,
    goalReachedToday || movedToGoalToday,
    settingsLoaded && (stepsReadable || movementGoal > 0),
    { complete },
  );

  // Marking a rest day unwell neither takes its award back nor, with no rest, earns another.
  useAward(
    WaypointSource.Rest,
    todayIsRest,
    settingsLoaded && !unwell.todayIsUnwell,
    { complete },
  );

  // Paid on the day the streak reaches a milestone. If today falls short, the streak drops a
  // day and the bonus is revoked at the amount given (the next milestone's).
  const lastDay = days[days.length - 1];
  const reachedToday = lastDay ? addsToStreak(lastDay) : false;
  const bonus = streakBonus(streak);
  useAward(
    WaypointSource.Streak,
    reachedToday && bonus > 0,
    // Worked out from the history, so unread days could fake a milestone: paid only when complete.
    complete && (stepsReadable || movementGoal > 0),
    { points: bonus > 0 ? bonus : streakBonus(streak + 1) },
  );

  const takeRestDay = useCallback(() => {
    if (todayIsRest || unwell.todayIsUnwell || restLeft <= 0) return false;
    setRestList((prev) => [...prev, today]);
    persist(restRepo.add(today), ActivityHistory.REST_FAILURE);
    return true;
  }, [todayIsRest, unwell.todayIsUnwell, restLeft, today, restRepo, persist]);

  const undoRestDay = useCallback(
    (day: string = today) => {
      if (day !== today && day !== addDays(today, -1)) return;
      setRestList((prev) => prev.filter((d) => d !== day));
      persist(restRepo.remove(day), ActivityHistory.REST_FAILURE);
    },
    [today, restRepo, persist],
  );

  const setRestDay = useCallback(
    (day: string, on: boolean) => {
      if (!canEditUnwellDay(day, today)) return;
      if (on && day < addDays(today, -1)) return;
      setRestList((prev) => {
        if (!on) return prev.filter((d) => d !== day);
        return prev.includes(day) ? prev : [...prev, day];
      });
      persist(
        on ? restRepo.add(day) : restRepo.remove(day),
        ActivityHistory.REST_FAILURE,
      );
    },
    [today, restRepo, persist],
  );

  const refresh = useCallback(async () => {
    forgetSteps();
    return (await load())?.status ?? 'failed';
  }, [load, forgetSteps]);

  const openHealthStore = useCallback(
    async () => healthAppRepo?.openStore(),
    [healthAppRepo],
  );
  const openHealthSettings = useCallback(
    async () => healthAppRepo?.openSettings(),
    [healthAppRepo],
  );

  const askHealthAccess = useCallback(
    async (types: HealthType[]) =>
      healthAppRepo
        ? healthAppRepo.askToRead(types)
        : grantsOf(types, () => HealthAccess.Connected),
    [healthAppRepo],
  );

  const connect = useCallback(async (): Promise<HealthAccess> => {
    const granted = await stepsRepo.connect();
    return (await load())?.status ?? granted;
  }, [stepsRepo, load]);

  const value = useMemo<ActivityContextValue>(
    () => ({
      ready,
      status,
      healthApp,
      openHealthStore,
      openHealthSettings,
      healthStepsByDay: rawStepsByDay,
      stepsReadable,
      goalReachable: stepsReadable || movementGoal > 0,
      todaySteps,
      days,
      week,
      streak,
      freezes,
      restLeft,
      todayIsRest,
      easingToday,
      easeEndsOn,
      refresh,
      connect,
      askHealthAccess,
      takeRestDay,
      undoRestDay,
      storedRestDays: restSet,
      setRestDay,
    }),
    [
      ready,
      status,
      healthApp,
      openHealthStore,
      openHealthSettings,
      rawStepsByDay,
      stepsReadable,
      movementGoal,
      todaySteps,
      days,
      week,
      streak,
      freezes,
      restLeft,
      todayIsRest,
      easingToday,
      easeEndsOn,
      refresh,
      connect,
      askHealthAccess,
      takeRestDay,
      undoRestDay,
      restSet,
      setRestDay,
    ],
  );

  return (
    <ActivityContext.Provider value={value}>
      <LastSyncedContext.Provider value={lastSynced}>
        {children}
      </LastSyncedContext.Provider>
    </ActivityContext.Provider>
  );
}

/** Separate from the main context: it changes every refresh and only one screen reads it. */
export function useLastSynced(): Date | null {
  return useContext(LastSyncedContext);
}
