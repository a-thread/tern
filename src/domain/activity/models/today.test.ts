import type { WeightEntry } from '../../weight/models/weightEntry';
import {
  buildDays,
  computeStreak,
  noStepsThisWeek,
  type DayRecord,
  restDaysLeft,
  weekOf,
  type BuildDaysInput,
} from './dayRecord';
import { suggestGoal } from './stepGoal';
import { greetingFor } from '@/today/components/StepsHero/models/greeting';
import { weighInDue } from '@/today/models/weighIn';
import { DayState } from '@shared/models/dayState';
import { Frequency } from '@shared/models/frequency';
import {
  goalFor,
  recordGoalChange,
} from '../../settings/models/stepGoalHistory';

const now = new Date(2026, 8, 18, 12, 0);
const weighedToday: WeightEntry = {
  id: 'w',
  lb: 170,
  loggedAt: new Date(2026, 8, 18, 7, 0).toISOString(),
};
const weighedYesterday: WeightEntry = {
  ...weighedToday,
  loggedAt: new Date(2026, 8, 17, 7, 0).toISOString(),
};

// 2026-09-20 is a Sunday; the week is Mon 09-14 .. Sun 09-20.
const TODAY = '2026-09-20';
const days = (over: Partial<BuildDaysInput> = {}) =>
  buildDays({
    stepsByDay: {},
    restDays: new Set(),
    goalFor: () => 8000,
    restPerWeek: 2,
    autoDetect: false,
    today: TODAY,
    count: 14,
    ...over,
  });

describe('buildDays', () => {
  it('reads goal, partial and none from the step count', () => {
    const d = days({
      stepsByDay: { '2026-09-19': 9000, '2026-09-18': 4000, '2026-09-17': 0 },
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x.state]));
    expect(by['2026-09-19']).toBe('goal');
    expect(by['2026-09-18']).toBe('partial');
    expect(by['2026-09-17']).toBe('none');
    expect(d[d.length - 1]).toMatchObject({ day: TODAY, isToday: true });
    expect(d).toHaveLength(14);
  });

  it('keeps a chosen rest day a rest day even when the goal is reached, and marks that', () => {
    const d = days({
      stepsByDay: { '2026-09-19': 500, '2026-09-18': 9000 },
      restDays: new Set(['2026-09-19', '2026-09-18']),
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x]));
    expect(by['2026-09-19'].state).toBe('rest');
    expect(by['2026-09-19'].reachedGoal).toBe(false);
    expect(by['2026-09-18'].state).toBe('rest');
    expect(by['2026-09-18'].reachedGoal).toBe(true);
  });

  it("doesn't let a walked rest day use the week's allowance, so detected rest days stay", () => {
    const d = days({
      stepsByDay: {
        '2026-09-14': 9000,
        '2026-09-15': 500,
        '2026-09-16': 400,
      },
      restDays: new Set(['2026-09-14']),
      autoDetect: true,
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x.state]));
    expect(by['2026-09-14']).toBe('rest');
    expect(by['2026-09-15']).toBe('rest');
    expect(by['2026-09-16']).toBe('rest');
  });

  it("before the rule's date, a walked rest day leaves the week's rest days alone", () => {
    // TODAY is in September, before RestDayRules.WALKED_COUNTS_FROM.
    const d = days({
      stepsByDay: {
        '2026-09-14': 9000,
        '2026-09-15': 500,
        // The rest of the week walked, so only the 15th is left to cover.
        '2026-09-16': 9000,
        '2026-09-17': 9000,
        '2026-09-18': 9000,
        '2026-09-19': 9000,
        '2026-09-20': 9000,
      },
      restDays: new Set(['2026-09-14']),
      autoDetect: true,
    });
    expect(restDaysLeft(d, '2026-09-20', 2)).toBe(1); // only the detected day
  });

  it("from the rule's date, a walked rest day uses one up, in what's left and what's covered", () => {
    const d = days({
      today: '2026-11-08',
      stepsByDay: {
        '2026-11-02': 9000,
        '2026-11-03': 500,
        '2026-11-04': 400,
      },
      restDays: new Set(['2026-11-02']),
      autoDetect: true,
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x.state]));
    expect(by['2026-11-02']).toBe('rest');
    // The allowance of 2 is the walked rest day and one detected day.
    expect(by['2026-11-03']).toBe('rest');
    expect(by['2026-11-04']).toBe('partial');
    expect(restDaysLeft(d, '2026-11-08', 2)).toBe(0);
  });

  it('counts a rest day on which the goal was reached toward the streak', () => {
    const d = days({
      stepsByDay: {
        '2026-09-18': 9000,
        '2026-09-19': 9000,
        '2026-09-20': 9000,
      },
      restDays: new Set(['2026-09-19']),
    });
    expect(computeStreak(d)).toBe(3);
  });

  it('detects low-step past days as rest only when auto-detect is on, within the allowance', () => {
    const stepsByDay = {
      '2026-09-14': 500,
      '2026-09-15': 400,
      '2026-09-16': 300,
    };
    const off = days({ stepsByDay });
    expect(off.filter((d) => d.state === DayState.Rest)).toHaveLength(0);

    const on = days({ stepsByDay, autoDetect: true });
    const rest = on.filter((d) => d.state === DayState.Rest).map((d) => d.day);
    expect(rest).toEqual(['2026-09-14', '2026-09-15']); // allowance of 2
    expect(on.find((d) => d.day === '2026-09-16')!.state).toBe('partial');
  });

  it('treats any past day under the goal alike, so partial effort is never worse than none', () => {
    const d = days({
      stepsByDay: { '2026-09-14': 6000, '2026-09-15': 7900 },
      restPerWeek: 2,
      autoDetect: true,
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x.state]));
    expect(by['2026-09-14']).toBe('rest'); // 75% of the goal
    expect(by['2026-09-15']).toBe('rest'); // just short
  });

  it('covers a day with no data once steps have started, but not the time before', () => {
    const d = days({
      stepsByDay: { '2026-09-10': 9000, '2026-09-12': 9000 },
      restPerWeek: 2,
      autoDetect: true,
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x.state]));
    expect(by['2026-09-11']).toBe('rest'); // phone left at home
    expect(by['2026-09-08']).toBe('none'); // before any steps at all
  });

  it('never detects today as a rest day, and lets chosen days claim the allowance first', () => {
    const d = days({
      stepsByDay: { '2026-09-14': 500, '2026-09-15': 400, '2026-09-20': 100 },
      restDays: new Set(['2026-09-19', '2026-09-20']),
      autoDetect: true,
    });
    const by = Object.fromEntries(d.map((x) => [x.day, x.state]));
    expect(by['2026-09-20']).toBe('rest'); // chosen
    expect(by['2026-09-19']).toBe('rest'); // chosen
    expect(by['2026-09-14']).toBe('partial'); // allowance already used
  });
});

describe('computeStreak', () => {
  const streak = (
    stepsByDay: Record<string, number>,
    restDays: string[] = [],
  ) => computeStreak(days({ stepsByDay, restDays: new Set(restDays) }));

  it('counts consecutive goal days back from yesterday when today is still in progress', () => {
    expect(
      streak({ '2026-09-19': 9000, '2026-09-18': 9000, '2026-09-17': 100 }),
    ).toBe(2);
  });

  it('adds today once it reaches the goal', () => {
    expect(streak({ '2026-09-20': 9000, '2026-09-19': 9000 })).toBe(2);
  });

  it('holds through a rest day without counting it', () => {
    expect(
      streak({ '2026-09-19': 9000, '2026-09-18': 300, '2026-09-17': 9000 }, [
        '2026-09-18',
      ]),
    ).toBe(2);
  });

  it('breaks on a missed day', () => {
    expect(
      streak({ '2026-09-19': 9000, '2026-09-18': 5000, '2026-09-17': 9000 }),
    ).toBe(1);
  });

  it('is zero with no data', () => {
    expect(streak({})).toBe(0);
  });
});

describe('weekOf / restDaysLeft', () => {
  it('returns Monday to Sunday, with later days as future placeholders', () => {
    const d = days({});
    const wk = weekOf(d.slice(0, -2), '2026-09-18'); // pretend today is Friday
    expect(wk.map((x) => x.day)).toEqual([
      '2026-09-14',
      '2026-09-15',
      '2026-09-16',
      '2026-09-17',
      '2026-09-18',
      '2026-09-19',
      '2026-09-20',
    ]);
    expect(wk[5].future).toBe(true);
    expect(wk[6].future).toBe(true);
    expect(wk[0].future).toBe(false);
  });

  it('counts the allowance left this week', () => {
    const d = days({
      stepsByDay: { '2026-09-19': 100 },
      restDays: new Set(['2026-09-19']),
    });
    expect(restDaysLeft(d, TODAY, 2)).toBe(1);
    expect(restDaysLeft(d, TODAY, 1)).toBe(0);
    expect(restDaysLeft(d, TODAY, 0)).toBe(0);
  });
});

describe('greetingFor', () => {
  const at = (h: number) => greetingFor(new Date(2026, 8, 18, h));

  it('follows the time of day', () => {
    expect(at(6)).toBe('Morning');
    expect(at(11)).toBe('Morning');
    expect(at(12)).toBe('Afternoon');
    expect(at(16)).toBe('Afternoon');
    expect(at(17)).toBe('Evening');
    expect(at(23)).toBe('Evening');
  });

  it('is a neutral hello in the small hours', () => {
    expect(at(0)).toBe('Hello');
    expect(at(4)).toBe('Hello');
  });
});

describe('goal history', () => {
  it('uses the current goal when nothing has changed', () => {
    expect(goalFor([], 8000, '2026-09-01')).toBe(8000);
  });

  it('applies a change from its day onward, leaving earlier days alone', () => {
    const h = recordGoalChange([], 8000, 10000, '2026-09-10');
    expect(goalFor(h, 10000, '2026-09-09')).toBe(8000);
    expect(goalFor(h, 10000, '2026-09-10')).toBe(10000);
    expect(goalFor(h, 10000, '2026-10-01')).toBe(10000);
    expect(goalFor(h, 10000, '2020-01-01')).toBe(8000);
  });

  it('collapses same-day changes, and drops one that returns to the old goal', () => {
    let h = recordGoalChange([], 8000, 8500, '2026-09-10');
    h = recordGoalChange(h, 8500, 9000, '2026-09-10');
    expect(h.filter((c) => c.from === '2026-09-10')).toEqual([
      { from: '2026-09-10', goal: 9000 },
    ]);
    h = recordGoalChange(h, 9000, 8000, '2026-09-10');
    expect(h).toHaveLength(1);
    expect(goalFor(h, 8000, '2026-09-10')).toBe(8000);
  });

  it('keeps a streak intact when the goal is raised later', () => {
    const history = recordGoalChange([], 8000, 12000, '2026-09-20');
    const d = buildDays({
      stepsByDay: { '2026-09-19': 9000, '2026-09-18': 9000 },
      restDays: new Set(),
      goalFor: (day) => goalFor(history, 12000, day),
      restPerWeek: 2,
      autoDetect: false,
      today: '2026-09-20',
      count: 5,
    });
    expect(computeStreak(d)).toBe(2);
  });
});

describe('suggestGoal', () => {
  const series = (steps: number[], goal = 8000): DayRecord[] =>
    steps.map((s, i) => ({
      day: `2026-08-${String(i + 1).padStart(2, '0')}`,
      steps: s,
      goal,
      minutes: 0,
      movedToGoal: false,
      reachedGoal: s >= goal,
      state: s >= goal ? DayState.Goal : DayState.Partial,
      chosenRest: false,
      isToday: false,
      future: false,
    }));

  it('offers nothing without enough data', () => {
    expect(suggestGoal(series(Array(10).fill(9000)), 8000)).toBeNull();
  });

  it('suggests a little more when the goal is met almost every day', () => {
    expect(suggestGoal(series(Array(20).fill(9000)), 8000)).toBe(9000);
  });

  it('suggests something more reachable when it is rarely met', () => {
    expect(suggestGoal(series(Array(20).fill(4000)), 8000)).toBe(4000);
  });

  it('stays quiet when the goal fits', () => {
    const steps = Array.from({ length: 20 }, (_, i) => (i % 2 ? 9000 : 6000));
    expect(suggestGoal(series(steps), 8000)).toBeNull();
  });

  it('does not count goal days made by movement as misses', () => {
    // 16 days at the goal, 10 swims on low-step days: still "met almost every day".
    const days = [
      ...series(Array(16).fill(9000)),
      ...series(Array(10).fill(3000)).map((d) => ({
        ...d,
        movedToGoal: true,
        state: DayState.Goal,
      })),
    ];
    expect(suggestGoal(days, 8000)).toBe(9000);
  });
});

describe('weighInDue', () => {
  // `now` is Friday 2026-09-18, which is weekday 6 (1 = Sunday).
  const daily = { frequency: Frequency.Daily, weekday: 1 } as const;
  const weekly = (weekday: number) =>
    ({ frequency: Frequency.Weekly, weekday }) as const;
  const daysAgo = (n: number): WeightEntry => ({
    ...weighedToday,
    loggedAt: new Date(2026, 8, 18 - n, 7, 0).toISOString(),
  });

  it('is never due once weighed today', () => {
    expect(weighInDue(weighedToday, now, daily)).toBe(false);
    expect(weighInDue(weighedToday, now, weekly(6))).toBe(false);
  });

  it('daily is due every day it has not been done', () => {
    expect(weighInDue(weighedYesterday, now, daily)).toBe(true);
    expect(weighInDue(undefined, now, daily)).toBe(true);
  });

  it('weekly is due on the chosen weekday', () => {
    expect(weighInDue(daysAgo(2), now, weekly(6))).toBe(true);
  });

  it('weekly stays quiet on other days while the last weigh-in is recent', () => {
    expect(weighInDue(daysAgo(1), now, weekly(2))).toBe(false);
    expect(weighInDue(daysAgo(6), now, weekly(2))).toBe(false);
  });

  it('weekly becomes due anyway once a week has passed', () => {
    expect(weighInDue(daysAgo(7), now, weekly(2))).toBe(true);
    expect(weighInDue(daysAgo(20), now, weekly(2))).toBe(true);
  });

  it('with no weigh-in yet, weekly asks only on the chosen day, not every day', () => {
    expect(weighInDue(undefined, now, weekly(2))).toBe(false);
    expect(weighInDue(undefined, now, weekly(now.getDay() + 1))).toBe(true);
  });
});

describe('noStepsThisWeek', () => {
  const day = (steps: number, future = false) => ({ steps, future });

  it('is true when every past day of the week has no steps', () => {
    expect(noStepsThisWeek([day(0), day(0), day(0), day(0, true)])).toBe(true);
  });

  it('is false as soon as one day has steps', () => {
    expect(noStepsThisWeek([day(0), day(1200), day(0)])).toBe(false);
  });

  it('only looks at the last seven past days', () => {
    const old = Array.from({ length: 5 }, () => day(900));
    const quiet = Array.from({ length: 7 }, () => day(0));
    expect(noStepsThisWeek([...old, ...quiet])).toBe(true);
  });

  it('says nothing when there are no days yet', () => {
    expect(noStepsThisWeek([])).toBe(false);
    expect(noStepsThisWeek([day(0, true)])).toBe(false);
  });
});
