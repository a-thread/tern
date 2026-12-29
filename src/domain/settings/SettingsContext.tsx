import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { SettingsRepository } from './settings.repository';
import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useToast } from '@shared/state/ToastContext';
import { dayKey } from '@shared/utils/date';
import { recordGoalChange } from './models/stepGoalHistory';
import { mergeMedications } from './models/medication';
import { clampWaterGoal, WaterGoal } from './models/waterGoal';
import { mergeReminders } from './models/reminderConfig';
import { Reminders } from './models/reminder';
import {
  initialSettings,
  changesAnything,
  type AppSettings,
} from './models/appSettings';
import { Frequency } from '@shared/models/frequency';
import { sanitizeCalorieZone } from './models/calorieZone';
import { clampMovementGoal } from './models/movementGoal';
import { Aim } from './models/aim';
import { JourneyView } from './models/journeyView';
import { TrendRange } from '@shared/models/trendRange';
import { isInUse, loadOnboarding, Onboarding } from './models/onboarding';
import { clampFiberMinimum } from './models/fiberMinimum';
import { t } from '@shared/i18n/i18n';

type SettingsContextValue = {
  settings: AppSettings;
  ready: boolean;
  /** The saved settings are held, not just the defaults. */
  loaded: boolean;
  updateSettings: (patch: Partial<AppSettings>) => void;
  /** Reads the saved settings again (another phone changed them). */
  reload: () => void;
};

const [SettingsContext, useSettings] =
  createRequiredContext<SettingsContextValue>(
    'useSettings',
    'SettingsProvider',
  );
export { useSettings };

/** `defaults` is what anything never saved starts as (`phoneSettings` on the phone). */
export function SettingsProvider({
  repo,
  defaults = initialSettings,
  ownedByAccount = false,
  signedUpName,
  children,
}: {
  repo: SettingsRepository;
  defaults?: AppSettings;
  /** These are the signed-in account's settings, not the phone's own. */
  ownedByAccount?: boolean;
  /** The name given at sign-up. */
  signedUpName?: string;
  children: React.ReactNode;
}) {
  const toast = useToast();
  const [settings, setSettings] = useState<AppSettings>(defaults);
  const [ready, setReady] = useState(false);
  const [loads, setLoads] = useState(0);
  const reload = useCallback(() => setLoads((n) => n + 1), []);
  const latest = useRef(settings);
  latest.current = settings;
  // Until this repo has loaded, what's held is defaults: saving would wipe the real settings.
  const loadedFrom = useRef<SettingsRepository | null>(null);
  // Sign-up keeps the name in auth metadata until confirmation; the first load copies it.
  const signedUpNameRef = useRef<string | undefined>(signedUpName);
  signedUpNameRef.current = signedUpName;

  // Merged over defaults, so new settings start at their default.
  useEffect(() => {
    let cancelled = false;
    repo
      .load()
      .then(async (saved) => {
        // When unsure, assume not new.
        const inUse = await isInUse(saved, () =>
          repo.hasLoggedAnything().catch((e) => {
            console.warn('Could not check for logged data', e);
            return true;
          }),
        );
        if (cancelled) return;
        // A switch counts only as a real true or false; anything else takes the default.
        const flag = (value: unknown, fallback: boolean) =>
          typeof value === 'boolean' ? value : fallback;
        const loaded = {
          ...defaults,
          ...saved,
          // Older saves stored reminder times as text; fall back per field.
          reminders: mergeReminders(saved?.reminders),
          weighInFrequency:
            saved?.weighInFrequency === Frequency.Daily
              ? Frequency.Daily
              : Reminders.DEFAULT_WEIGH_IN_FREQUENCY,
          medications: mergeMedications(saved?.medications),
          trackWater: flag(saved?.trackWater, defaults.trackWater),
          trackMood: flag(saved?.trackMood, defaults.trackMood),
          trackDigestion: flag(saved?.trackDigestion, defaults.trackDigestion),
          trackSleep: flag(saved?.trackSleep, defaults.trackSleep),
          sleepDecided: flag(saved?.sleepDecided, defaults.sleepDecided),
          checkInAfterMeals: flag(
            saved?.checkInAfterMeals,
            defaults.checkInAfterMeals,
          ),
          trackMovement: flag(saved?.trackMovement, defaults.trackMovement),
          movementGoalMinutes:
            typeof saved?.movementGoalMinutes === 'number' &&
            Number.isFinite(saved.movementGoalMinutes)
              ? clampMovementGoal(saved.movementGoalMinutes)
              : defaults.movementGoalMinutes,
          adaptTarget: flag(saved?.adaptTarget, defaults.adaptTarget),
          aim: Object.values(Aim).includes(saved?.aim as Aim)
            ? (saved!.aim as Aim)
            : Aim.Maintain,
          journeyView: Object.values(JourneyView).includes(
            saved?.journeyView as JourneyView,
          )
            ? (saved!.journeyView as JourneyView)
            : defaults.journeyView,
          trendRange: Object.values(TrendRange).includes(
            saved?.trendRange as TrendRange,
          )
            ? (saved!.trendRange as TrendRange)
            : defaults.trendRange,
          lastSuggestionWeek:
            typeof saved?.lastSuggestionWeek === 'string'
              ? saved.lastSuggestionWeek
              : null,
          // A setting added later inside health data takes its default.
          healthData: { ...defaults.healthData, ...saved?.healthData },
          // Decided here, before anything saves: nothing saved and nothing logged is a new install.
          onboarding: loadOnboarding(
            saved?.onboarding,
            inUse,
            // Only answering a suggestion sets the week, so they've had it on.
            saved?.adaptTarget === false &&
              typeof saved.lastSuggestionWeek === 'string',
          ),
          trackWeight: flag(saved?.trackWeight, defaults.trackWeight),
          trackFood: flag(saved?.trackFood, defaults.trackFood),
          trackCalories: flag(saved?.trackCalories, defaults.trackCalories),
          showIntakeBars: flag(saved?.showIntakeBars, defaults.showIntakeBars),
          // Before macros had their own switch, "Track calories & macros" covered both.
          trackMacros: flag(
            saved?.trackMacros,
            typeof saved?.trackCalories === 'boolean'
              ? saved.trackCalories
              : defaults.trackMacros,
          ),
          trackFiber: flag(saved?.trackFiber, defaults.trackFiber),
          fiberMinimum:
            typeof saved?.fiberMinimum === 'number' &&
            Number.isFinite(saved.fiberMinimum)
              ? clampFiberMinimum(saved.fiberMinimum)
              : null,
          proteinAsMinimum: flag(
            saved?.proteinAsMinimum,
            defaults.proteinAsMinimum,
          ),
          calorieZone: sanitizeCalorieZone(saved?.calorieZone),
          celebratedMilestone:
            typeof saved?.celebratedMilestone === 'number' &&
            Number.isFinite(saved.celebratedMilestone)
              ? saved.celebratedMilestone
              : null,
          weightGoalLb:
            typeof saved?.weightGoalLb === 'number' &&
            Number.isFinite(saved.weightGoalLb)
              ? saved.weightGoalLb
              : null,
          waterGoalOz:
            typeof saved?.waterGoalOz === 'number' &&
            Number.isFinite(saved.waterGoalOz)
              ? clampWaterGoal(saved.waterGoalOz)
              : WaterGoal.DEFAULT_OZ,
        };
        const name = signedUpNameRef.current?.trim();
        // A name can't be cleared, so a blank one was never set.
        if (ownedByAccount && !saved?.firstName?.trim() && name) {
          loaded.firstName = name;
          repo
            .save(loaded)
            .catch((e) => console.warn('Could not save settings', e));
        }
        loadedFrom.current = repo;
        setSettings(loaded);
      })
      .catch((e) => {
        console.warn('Could not load settings', e);
        // Not knowing is no reason to start setup, whose answers would save over the real ones.
        // After an earlier load, what's held is real, so it's left as it is.
        if (!cancelled && loadedFrom.current !== repo)
          setSettings((s) => ({ ...s, onboarding: Onboarding.DONE }));
      })
      .finally(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, [repo, defaults, loads, ownedByAccount]);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      const prev = latest.current;
      // A patch that changes nothing costs nothing: no save, no re-render.
      if (!changesAnything(prev, patch)) return;
      const saveFailed = () =>
        toast.show(t('domain.settingsContext.couldntSaveYourSettings'));
      if (loadedFrom.current !== repo) {
        saveFailed();
        return;
      }
      const next = { ...prev, ...patch };
      if (patch.stepGoal !== undefined && patch.stepGoal !== prev.stepGoal) {
        next.stepGoalHistory = recordGoalChange(
          prev.stepGoalHistory,
          prev.stepGoal,
          patch.stepGoal,
          dayKey(),
        );
      }
      latest.current = next;
      setSettings(next);
      repo.save(next).catch((e) => {
        console.warn('Could not save settings', e);
        saveFailed();
      });
    },
    [repo, toast],
  );

  const loaded = loadedFrom.current === repo;
  const value = useMemo<SettingsContextValue>(
    () => ({ settings, ready, loaded, updateSettings, reload }),
    [settings, ready, loaded, updateSettings, reload],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
