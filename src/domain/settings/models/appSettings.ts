import type { Units } from '@shared/utils/units';
import { StoredShape } from '@shared/models/storedJson';
import { type GoalChange } from './stepGoalHistory';
import { type Medication } from './medication';
import { WaterGoal } from './waterGoal';
import { MovementGoal } from './movementGoal';
import { Aim } from './aim';
import { JourneyView } from './journeyView';
import { TrailColor } from './trailColor';
import type { ArrivalSeen } from '../../ternary/models/stopover';
import type { KeptRecipe } from '../../ternary/models/recipeSwap';
import { settingsSeed } from '../settings.mock';
import { Frequency } from '@shared/models/frequency';
import { type ReminderConfig, Reminders } from './reminderPlan';
import { Onboarding, type OnboardingState } from './onboarding';

export type ReminderSettings = ReminderConfig;

export type HealthDataSettings = {
  readSteps: boolean;
  /** Read workouts (exercise sessions) as movement. */
  readWorkouts: boolean;
  /** Read nights of sleep, as a tracker such as a ring or watch records them. */
  readSleep: boolean;
};

export type AppSettings = {
  firstName: string;
  stepGoal: number;
  /** Past step-goal changes, so a new goal only applies from the day it was set. */
  stepGoalHistory: GoalChange[];
  suggestStepAdjustments: boolean;
  calorieTarget: number;
  macroTargets: { protein: number; carbs: number; fat: number };
  /** Off hides the Food tab and everything about meals; past logs are kept. */
  trackFood: boolean;
  /** Calorie targets and calorie numbers. Independent of macros: either can be tracked alone. */
  trackCalories: boolean;
  /** Protein, carb and fat targets and amounts. Independent of calories. */
  trackMacros: boolean;
  /** Fiber in grams, a fourth macro; on by default, shown only while macros are tracked. */
  trackFiber: boolean;
  /** A daily fiber floor set by hand, in grams; null follows the calorie target (`fiberMinimumFor`). */
  fiberMinimum: number | null;
  /** Optional intake bars on the Food page; off by default so it stays out of the way. */
  showIntakeBars: boolean;
  /** Calorie "target zone" for the intake bar; null derives one from calorieTarget. */
  calorieZone: { min: number; max: number } | null;
  /** Show protein as a minimum to reach rather than a limit to fill toward. */
  proteinAsMinimum: boolean;
  /** Display only; weight is stored in pounds either way. */
  units: Units;
  /** Optional; null (the default) means no goal weight, and no goal line anywhere. */
  weightGoalLb: number | null;
  /** Weight is optional too: off, Today never asks for a weigh-in and there's no weigh-in reminder. */
  trackWeight: boolean;
  showTiers: boolean;
  showTierNumber: boolean;
  showCalories: boolean;
  restDaysPerWeek: number;
  autoDetectRestDays: boolean;
  reminders: ReminderSettings;
  /** How often to weigh in: sets the reminder, and how often Today asks. */
  weighInFrequency: Frequency;
  /** Medications the person tracks. Empty = the feature stays out of the way. */
  medications: Medication[];
  /** Optional water tracking; off by default so it stays out of the way. */
  trackWater: boolean;
  /** Daily water goal, in ounces (ounces are a display choice). */
  waterGoalOz: number;
  /** Optional daily mood and stress check-in; off by default so it stays out of the way. */
  trackMood: boolean;
  /** Optional digestion log, each one rated 1 to 5; off by default so it stays out of the way. */
  trackDigestion: boolean;
  /** Sleep, read from the health app or logged by hand. Off until chosen, or until sleep is found. */
  trackSleep: boolean;
  /** Sleep has been switched on or off, by the person or by finding it, so it isn't switched on again. */
  sleepDecided: boolean;
  /** On by default: it never reminds or asks, so it costs nothing until used. */
  trackNotes: boolean;
  /** Optional check-in after each meal (fullness and how you feel); off by default. */
  checkInAfterMeals: boolean;
  /** Optional movement logging; off by default so it stays out of the way. */
  trackMovement: boolean;
  /** Minutes of movement in a day that make it a goal day, like reaching the step goal. */
  movementGoalMinutes: number;
  /** Suggest a calorie target from logged intake and the weight trend. Off by default. */
  adaptTarget: boolean;
  /** Which way the adaptive target aims. */
  aim: Aim;
  /** Turned on without seeing the aim: nothing is suggested until one is picked. */
  askAim: boolean;
  /** The week (its Monday) a target suggestion was last offered, so it's offered at most weekly. */
  lastSuggestionWeek: string | null;
  /** Null until first checked, then set to what's already passed so it isn't re-celebrated. */
  celebratedMilestone: number | null;
  /** Whether Journey draws the migration on a flat map or a globe. */
  journeyView: JourneyView;
  /** A Supporter's colour for the line their tern has flown; see `trailFor`. */
  trailColor: TrailColor;
  /** Taking a break from the ternary without leaving it: Journey shows nothing of it. */
  hideTernary: boolean;
  /** A safeguard: hides the recipes friends share in a ternary, so food is never compared. */
  hideFriendsFood: boolean;
  /** The last stop the shared bird reached that was seen (and paid, if `day` is set). */
  ternaryArrival: ArrivalSeen | null;
  /**
   * Fish brought to you that you've already looked at, so the Journey tab stops showing them.
   * Null until the ternary first loads: the fish waiting then came before the badge did.
   */
  seenFish: string[] | null;
  /** Friends' recipes kept from the recipe swap: names and foods only. */
  keptRecipes: KeptRecipe[];
  healthData: HealthDataSettings;
  /** The setup wizard, tips and getting-started card; see `loadOnboarding`. */
  onboarding: OnboardingState;
};

export const initialSettings: AppSettings = {
  firstName: '',
  stepGoal: settingsSeed.stepGoal,
  stepGoalHistory: [],
  suggestStepAdjustments: true,
  calorieTarget: settingsSeed.calorieTarget,
  macroTargets: { ...settingsSeed.macroTargets },
  trackFood: true,
  trackCalories: true,
  trackMacros: true,
  trackFiber: true,
  fiberMinimum: null,
  showIntakeBars: true,
  calorieZone: null,
  proteinAsMinimum: true,
  units: settingsSeed.units,
  weightGoalLb: null,
  trackWeight: true,
  showTiers: settingsSeed.showTiers,
  showTierNumber: true,
  showCalories: settingsSeed.showCalories,
  restDaysPerWeek: 2,
  autoDetectRestDays: true,
  reminders: Reminders.DEFAULTS,
  weighInFrequency: Reminders.DEFAULT_WEIGH_IN_FREQUENCY,
  medications: [],
  trackWater: false,
  waterGoalOz: WaterGoal.DEFAULT_OZ,
  trackMood: false,
  trackDigestion: false,
  trackSleep: false,
  sleepDecided: false,
  trackNotes: true,
  checkInAfterMeals: false,
  trackMovement: false,
  movementGoalMinutes: MovementGoal.DEFAULT,
  adaptTarget: false,
  aim: Aim.Maintain,
  askAim: false,
  lastSuggestionWeek: null,
  celebratedMilestone: null,
  journeyView: JourneyView.Map,
  trailColor: TrailColor.Arctic,
  hideTernary: false,
  hideFriendsFood: false,
  ternaryArrival: null,
  seenFish: null,
  keptRecipes: [],
  healthData: {
    readSteps: true,
    readWorkouts: true,
    readSleep: true,
  },
  onboarding: Onboarding.NEW,
};

/** No-account defaults: movement instead of weight and calories, with water and mood on. */
export const phoneSettings: AppSettings = {
  ...initialSettings,
  trackMovement: true,
  movementGoalMinutes: 60,
  trackCalories: false,
  trackMacros: true,
  trackWeight: false,
  trackWater: true,
  trackMood: true,
};

export function changesAnything(
  current: AppSettings,
  patch: Partial<AppSettings>,
): boolean {
  return (Object.keys(patch) as (keyof AppSettings)[]).some(
    (k) =>
      current[k] !== patch[k] &&
      JSON.stringify(current[k]) !== JSON.stringify(patch[k]),
  );
}

/** How the settings document is stored. */
export const SettingsShape = new StoredShape(1);
