import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Meal } from '../domain/food/models/foodEntry';
import { TabParamList } from './tabs/types';
import type { TernaryStackParamList } from '../journey/ternary/navigation';

export type SettingsStackParamList = {
  SettingsRoot: undefined;
  /** Section pages, one per row of the Settings index. */
  ActivitySettings: undefined;
  FoodSettings: undefined;
  WeightSettings: undefined;
  WaterSettings: undefined;
  MoodSettings: undefined;
  SleepSettings: undefined;
  NotesSettings: undefined;
  RemindersSettings: undefined;
  DataSettings: undefined;
  StepGoal: undefined;
  FoodDisplay: undefined;
  HealthData: undefined;
  Targets: undefined;
  RestDays: undefined;
  Medication: undefined;
  About: undefined;
};

/** The setup wizard's screens; the names match `WizardStep`. */
export type WelcomeStackParamList = {
  Intro: undefined;
  Track: undefined;
  Steps: undefined;
  FoodStyle: undefined;
  CalorieTarget: undefined;
  TargetZone: undefined;
  MacroTargets: undefined;
  Account: undefined;
  Reminders: undefined;
};

export type RestDayParams = {
  dayName: string;
  steps: number;
  waypoints: number;
};

export type RootStackParamList = {
  /** The setup wizard, only while a new install hasn't finished or skipped it. */
  Welcome: NavigatorScreenParams<WelcomeStackParamList> | undefined;
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  LogFood: { meal: Meal };
  LogWeight: undefined;
  CheckIn: undefined;
  /** The viewed day's note. */
  DayNote: undefined;
  /** How a meal sat, on the viewed day. */
  MealCheckIn: { meal: Meal };
  /** The night that ended on `day`: logged, rated or changed. */
  Sleep: { day: string };
  /** Logs digestion on the viewed day, or changes entry `id`. */
  DigestionCheckIn: { id?: string } | undefined;
  /** The movement logging flow; `day` is today unless logging for yesterday. */
  LogMovement: { day?: string } | undefined;
  EditFood: { entryId: string };
  SaveMeal: { meal: Meal };
  /** Copies the viewed day's food, or one meal of it, to another day's plan. */
  CopyFood: { meal?: Meal } | undefined;
  Settings: NavigatorScreenParams<SettingsStackParamList> | undefined;
  /** The waypoints card, from the chip on Today. */
  Waypoints: { streak: number };
  /** What the total and day count on Journey mean, from tapping them. */
  WaypointsInfo: undefined;
  /** Where the migration route comes from, from the info button by the stops on Journey. */
  RouteInfo: undefined;
  /** A Supporter's trail color, from the link under the map on Journey. */
  Trail: undefined;
  /** Passing a stop: `waypoints` is the stop's running total. */
  Milestone: { waypoints: number };
  /** A stop already passed, from its row on Journey: `waypoints` is the stop's running total. */
  Destination: { waypoints: number };
  /** A postcard from a friend's stop, from the ternary's postcards: `id` is the postcard's. */
  Postcard: { id: string };
  /** What the streak and freeze chips on Today mean. */
  Streak: undefined;
  RestDay: RestDayParams;
  /** Your ternary, from its card on Journey. */
  Ternary: NavigatorScreenParams<TernaryStackParamList> | undefined;
  /**
   * The Tern Plus paywall, from anything that needs Plus. `showTarget`: once bought, turn the
   * adaptive target on and open it.
   */
  Plus: { showTarget?: boolean } | undefined;
};

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
