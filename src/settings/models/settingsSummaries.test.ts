import {
  initialSettings,
  type AppSettings,
} from '../../domain/settings/models/appSettings';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { HealthAppState } from '../../domain/health/models/healthAppState';
import { Units } from '@shared/utils/units';
import { Frequency } from '@shared/models/frequency';
import {
  activeReminderCount,
  healthDataSummary,
  remindersSummary,
} from './settingsSummary';
import { activitySummary } from './activitySummary';
import { foodSummary } from './foodSummary';
import { weightSummary } from './weightSummary';
import { waterSummary } from './waterSummary';
import { moodSummary } from './moodSummary';
import { notesSummary } from './notesSummary';
import { medicationSummary } from './medicationSummary';

// The one-line summaries on the Settings index, each owned by its feature.

const with_ = (patch: Partial<AppSettings>): AppSettings => ({
  ...initialSettings,
  ...patch,
});

describe('settings index summaries', () => {
  it('sums up steps and activity', () => {
    expect(
      activitySummary(
        with_({ stepGoal: 8000, restDaysPerWeek: 2, trackMovement: false }),
      ),
    ).toBe('8,000 steps · 2 rest days');
    expect(
      activitySummary(
        with_({ stepGoal: 10000, restDaysPerWeek: 1, trackMovement: true }),
      ),
    ).toBe('10,000 steps · 1 rest day · movement on');
    expect(
      activitySummary(
        with_({ stepGoal: 8000, restDaysPerWeek: 0, trackMovement: false }),
      ),
    ).toBe('8,000 steps · no rest days');
  });

  it('sums up food as calories and the macro split, or says calories are off', () => {
    // The split is by calories, in whole percents that add to 100.
    const on = with_({
      trackCalories: true,
      calorieTarget: 2100,
      macroTargets: { protein: 150, carbs: 225, fat: 70 },
    });
    expect(foodSummary(on)).toMatch(/^2,100 cal · \d+ \/ \d+ \/ \d+$/);
    const [p, c, f] = foodSummary(on).split(' · ')[1].split(' / ').map(Number);
    expect(p + c + f).toBe(100);
    expect(
      foodSummary(with_({ trackCalories: false, trackMacros: false })),
    ).toBe('Calories off');
    expect(foodSummary(with_({ trackFood: false }))).toBe('Off');
    const eat = {
      ...initialSettings.reminders,
      eat: { ...initialSettings.reminders.eat, on: true },
    };
    expect(foodSummary(with_({ trackFood: false, reminders: eat }))).toBe(
      'Reminders to eat',
    );
  });

  it('sums up only what is tracked when calories and macros differ', () => {
    const base = {
      calorieTarget: 2100,
      macroTargets: { protein: 150, carbs: 225, fat: 70 },
    };
    expect(
      foodSummary(with_({ ...base, trackCalories: true, trackMacros: false })),
    ).toBe('2,100 cal');
    expect(
      foodSummary(with_({ ...base, trackCalories: false, trackMacros: true })),
    ).toMatch(/^Macros \d+ \/ \d+ \/ \d+$/);
  });

  it('sums up weight with how often and the goal, in the chosen units', () => {
    expect(weightSummary(with_({ trackWeight: false }))).toBe('Off');
    expect(
      weightSummary(
        with_({
          trackWeight: true,
          weighInFrequency: Frequency.Weekly,
          weightGoalLb: null,
        }),
      ),
    ).toBe('Weekly');
    expect(
      weightSummary(
        with_({
          trackWeight: true,
          weighInFrequency: Frequency.Daily,
          weightGoalLb: 150,
          units: Units.Imperial,
        }),
      ),
    ).toBe('Daily · goal 150 lb');
    expect(
      weightSummary(
        with_({ trackWeight: true, weightGoalLb: 150, units: Units.Metric }),
      ),
    ).toMatch(/goal 68 kg$/);
  });

  it('sums up water in the chosen units, or off', () => {
    expect(waterSummary(with_({ trackWater: false }))).toBe('Off');
    expect(
      waterSummary(
        with_({ trackWater: true, waterGoalOz: 64, units: Units.Imperial }),
      ),
    ).toBe('64 oz a day');
    expect(
      waterSummary(
        with_({ trackWater: true, waterGoalOz: 64, units: Units.Metric }),
      ),
    ).toMatch(/ml a day$/);
  });

  it('sums up mood, notes and medication', () => {
    expect(moodSummary(with_({ trackMood: true }))).toBe('Daily check-in');
    expect(moodSummary(with_({ trackMood: false }))).toBe('Off');
    expect(notesSummary(with_({ trackNotes: true }))).toBe('On Today');
    expect(notesSummary(with_({ trackNotes: false }))).toBe('Off');
    expect(medicationSummary(with_({ medications: [] }))).toBe('Optional');
    expect(
      medicationSummary(
        with_({
          medications: [
            { id: 'a', name: 'A', at: 480 },
            { id: 'b', name: 'B', at: 1200 },
          ] as AppSettings['medications'],
        }),
      ),
    ).toBe('2 tracked');
  });

  it('counts only reminders that will fire: on, and for something tracked', () => {
    const all = {
      mealLog: { ...initialSettings.reminders.mealLog, on: true },
      eat: { ...initialSettings.reminders.eat, on: true },
      weighIn: { ...initialSettings.reminders.weighIn, on: true },
      water: { ...initialSettings.reminders.water, on: true },
      mood: { ...initialSettings.reminders.mood, on: true },
      streak: { on: true },
    };
    expect(
      activeReminderCount(
        with_({
          reminders: all,
          trackWeight: true,
          trackWater: true,
          trackMood: true,
        }),
      ),
    ).toBe(5);
    expect(
      activeReminderCount(
        with_({
          reminders: all,
          trackWeight: false,
          trackWater: false,
          trackMood: false,
        }),
      ),
    ).toBe(2);
    // With food off, meal reminders go quiet and the reminders to eat take their place.
    expect(
      activeReminderCount(
        with_({
          reminders: all,
          trackFood: false,
          trackWeight: false,
          trackWater: false,
          trackMood: false,
        }),
      ),
    ).toBe(2);
    expect(
      activeReminderCount(
        with_({
          reminders: { ...all, eat: { ...all.eat, on: false } },
          trackFood: false,
          trackWeight: false,
          trackWater: false,
          trackMood: false,
        }),
      ),
    ).toBe(1);
    expect(
      remindersSummary(
        with_({
          reminders: all,
          trackWeight: true,
          trackWater: false,
          trackMood: false,
        }),
      ),
    ).toBe('3 on');

    const none = {
      ...all,
      mealLog: { ...all.mealLog, on: false },
      weighIn: { ...all.weighIn, on: false },
      streak: { on: false },
    };
    expect(
      remindersSummary(
        with_({ reminders: none, trackWater: false, trackMood: false }),
      ),
    ).toBe('Off');
  });

  describe('health data', () => {
    const both = {
      steps: HealthAccess.Connected,
      workouts: HealthAccess.Connected,
      sleep: HealthAccess.Unavailable,
    };
    const summary = (
      over: Partial<AppSettings>,
      access = both,
      app = HealthAppState.Ready,
    ) => healthDataSummary(with_(over), app, access);

    it('says what is read', () => {
      expect(
        summary({
          trackMovement: true,
          healthData: { readSteps: true, readWorkouts: true, readSleep: true },
        }),
      ).toBe('Steps and workouts');
      expect(
        summary(
          {
            trackMovement: true,
            healthData: {
              readSteps: true,
              readWorkouts: true,
              readSleep: true,
            },
          },
          { ...both, sleep: HealthAccess.Connected },
        ),
      ).toBe('Steps, workouts and sleep');
      // Workouts only count as movement, so they aren't read without it.
      expect(
        summary({
          trackMovement: false,
          healthData: { readSteps: true, readWorkouts: true, readSleep: true },
        }),
      ).toBe('Steps');
      expect(
        summary({
          healthData: {
            readSteps: false,
            readWorkouts: false,
            readSleep: true,
          },
        }),
      ).toBe('Not reading anything');
    });

    it('leaves out a type that is switched on but not allowed', () => {
      expect(
        summary(
          {
            trackMovement: true,
            healthData: {
              readSteps: true,
              readWorkouts: true,
              readSleep: true,
            },
          },
          {
            steps: HealthAccess.Connected,
            workouts: HealthAccess.NeedsPermission,
            sleep: HealthAccess.NeedsPermission,
          },
        ),
      ).toBe('Steps');
    });

    it('says when nothing is connected, rather than listing the switches', () => {
      expect(
        summary(
          {
            healthData: {
              readSteps: true,
              readWorkouts: true,
              readSleep: true,
            },
          },
          {
            steps: HealthAccess.NeedsPermission,
            workouts: HealthAccess.NeedsPermission,
            sleep: HealthAccess.NeedsPermission,
          },
        ),
      ).toBe('Not connected');
    });

    it('says when the health app is missing, out of date or not there at all', () => {
      expect(summary({}, both, HealthAppState.NotInstalled)).toBe(
        'Not installed',
      );
      expect(summary({}, both, HealthAppState.NeedsUpdate)).toBe(
        'Needs an update',
      );
      expect(summary({}, both, HealthAppState.Unavailable)).toBe(
        'Not available on this phone',
      );
    });
  });
});
