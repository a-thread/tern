import { addDays } from '@shared/utils/date';
import { Meal } from './foodEntry';
import {
  EnergyStatus,
  AdaptiveTarget,
  completeDays,
  dailyTrend,
  energyHistory,
  estimateBurn,
  cutHeldBack,
  suggestTarget,
  unwellExclusion,
  worthSuggesting,
} from './energyBalance';
import { Aim } from '../../settings/models/aim';

const TODAY = '2026-10-29';
const at = (day: string) => `${day}T12:00:00`;

/** Three meals adding up to `kcal`, logged every day for `days` days before today. */
function eating(
  kcal: number,
  days = 30,
  skip: (i: number) => boolean = () => false,
) {
  const byDay: Record<
    string,
    { meal: Meal; calories: number; servings: number }[]
  > = {};
  for (let i = 1; i <= days; i++) {
    if (skip(i)) continue;
    byDay[addDays(TODAY, -i)] = [
      { meal: Meal.Breakfast, calories: kcal * 0.3, servings: 1 },
      { meal: Meal.Lunch, calories: kcal * 0.3, servings: 1 },
      { meal: Meal.Dinner, calories: kcal * 0.4, servings: 1 },
    ];
  }
  return byDay;
}

/** A weigh-in every `every` days, losing `lossPerDay` lb a day, ending at `end` yesterday. */
function weighing(end: number, lossPerDay: number, every = 1, days = 45) {
  const out: { lb: number; loggedAt: string }[] = [];
  for (let i = days; i >= 1; i -= every)
    out.push({
      lb: end + lossPerDay * (i - 1),
      loggedAt: at(addDays(TODAY, -i)),
    });
  return out;
}

describe('dailyTrend', () => {
  it('fills days between weigh-ins on a straight line and smooths them', () => {
    const trend = dailyTrend(
      [
        { lb: 180, loggedAt: at('2026-10-01') },
        { lb: 170, loggedAt: at('2026-10-11') },
      ],
      '2026-10-01',
      '2026-10-11',
    );
    expect(Object.keys(trend)).toHaveLength(11);
    expect(trend['2026-10-01']).toBe(180);
    expect(trend['2026-10-11']).toBeLessThan(180);
    expect(trend['2026-10-11']).toBeGreaterThan(170);
  });
});

describe('completeDays', () => {
  it('counts days with two meals or every core meal accounted for, never empty days', () => {
    const days = completeDays(
      {
        a: [
          { meal: Meal.Breakfast, calories: 300, servings: 1 },
          { meal: Meal.Lunch, calories: 500, servings: 1 },
        ],
        b: [{ meal: Meal.Dinner, calories: 700, servings: 1 }],
        c: [{ meal: Meal.Dinner, calories: 700, servings: 1 }],
        d: [],
      },
      { c: [Meal.Breakfast, Meal.Lunch] },
    );
    expect(days).toEqual(['a', 'c']);
  });
});

describe('estimateBurn', () => {
  it('reads burn as intake when weight is steady', () => {
    const r = estimateBurn({
      foodByDay: eating(2100),
      weighs: weighing(170, 0),
      today: TODAY,
    });
    expect(r.status).toBe(EnergyStatus.Ready);
    if (r.status === EnergyStatus.Ready) expect(r.kcal).toBe(2100);
  });

  it('adds what a falling trend says was burned: 1.2 lb over 3 weeks at 2,050 is about 2,250', () => {
    const r = estimateBurn({
      foodByDay: eating(2050),
      weighs: weighing(170, 1.2 / 21),
      today: TODAY,
    });
    expect(r.status).toBe(EnergyStatus.Ready);
    if (r.status === EnergyStatus.Ready) {
      expect(Math.abs(r.kcal - 2250)).toBeLessThan(20);
      expect(r.trendChangeLb).toBeCloseTo(-1.2, 1);
      expect(r.low).toBeLessThan(r.kcal);
      expect(r.high).toBeGreaterThan(r.kcal);
    }
  });

  it('divides by the days the weight trend covers when weighing only started mid-window', () => {
    // 0.1 lb a day is 350 kcal a day: burn is about 2,400 however late the first weigh-in.
    const r = estimateBurn({
      foodByDay: eating(2050),
      weighs: weighing(170, 0.1, 1, 14),
      today: TODAY,
    });
    expect(r.status).toBe(EnergyStatus.Ready);
    if (r.status === EnergyStatus.Ready)
      expect(Math.abs(r.kcal - 2400)).toBeLessThan(150);
  });

  it('keeps learning without enough logged days', () => {
    const r = estimateBurn({
      foodByDay: eating(2000, 30, (i) => i % 2 === 0),
      weighs: weighing(170, 0),
      today: TODAY,
    });
    expect(r).toMatchObject({
      status: EnergyStatus.Learning,
      loggedDays: 11,
      neededDays: AdaptiveTarget.MIN_LOGGED_DAYS,
    });
  });

  it('keeps learning without weigh-ins spread across the window', () => {
    const r = estimateBurn({
      foodByDay: eating(2000),
      weighs: weighing(170, 0, 1, 5),
      today: TODAY,
    });
    expect(r.status).toBe(EnergyStatus.Learning);
  });

  it('leaves unlogged days out instead of counting them as nothing eaten', () => {
    const r = estimateBurn({
      foodByDay: eating(2100, 30, (i) => i % 5 === 0),
      weighs: weighing(170, 0),
      today: TODAY,
    });
    expect(r.status).toBe(EnergyStatus.Ready);
    if (r.status === EnergyStatus.Ready) expect(r.kcal).toBe(2100);
  });
});

describe('suggestTarget', () => {
  it('applies the aim and moves at most 100 a week', () => {
    expect(suggestTarget(2250, Aim.LoseSlowly, 2100, 170)).toBe(2000);
    expect(suggestTarget(2250, Aim.Maintain, 2100, 170)).toBe(2200);
    expect(suggestTarget(2250, Aim.Gain, 2100, 170)).toBe(2200);
    expect(suggestTarget(2250, Aim.Lose, 2400, 170)).toBe(2300);
  });

  it('limits cuts: the floor, 80% of use, and 1% of weight a week; a lower target is left alone', () => {
    expect(suggestTarget(1500, Aim.Lose, 1250, 120)).toBe(1200);
    expect(suggestTarget(1800, Aim.Lose, 1500, 170)).toBe(1450);
    expect(suggestTarget(2000, Aim.Lose, 1700, 70)).toBe(1650);
    expect(suggestTarget(1800, Aim.Lose, 1350, 170)).toBe(1350);
  });

  it('holds back cuts while eating little or losing fast, never rises', () => {
    const low = { meanIntake: 1400, weeklyChangeLb: -0.2 };
    const fast = { meanIntake: 2000, weeklyChangeLb: -1.8 };
    for (const recent of [low, fast]) {
      expect(suggestTarget(2400, Aim.Lose, 2200, 170, recent)).toBe(2200);
      expect(cutHeldBack(2400, Aim.Lose, 2200, 170, recent)).toBe(true);
      expect(suggestTarget(2400, Aim.Maintain, 2000, 170, recent)).toBe(2100);
    }
    const calm = { meanIntake: 2000, weeklyChangeLb: -0.5 };
    expect(suggestTarget(2400, Aim.Lose, 2200, 170, calm)).toBe(2100);
    expect(cutHeldBack(2400, Aim.Lose, 2200, 170, calm)).toBe(false);
  });

  it('only offers a change worth making', () => {
    expect(worthSuggesting(2000, 2100)).toBe(true);
    expect(worthSuggesting(2050, 2100)).toBe(true);
    expect(worthSuggesting(2100, 2100)).toBe(false);
  });
});

describe('energyHistory', () => {
  const steady = {
    foodByDay: eating(2050, 60),
    weighs: weighing(170, 1.2 / 21, 1, 70),
    today: TODAY,
  };

  it('ends on the estimate Settings shows, whatever the spacing', () => {
    const now = estimateBurn(steady);
    if (now.status !== EnergyStatus.Ready) throw new Error('expected ready');
    for (const stepDays of [1, 7]) {
      const points = energyHistory({ ...steady, count: 4, stepDays });
      expect(points.map((p) => p.day)).toEqual(
        [3, 2, 1, 0].map((n) => addDays(TODAY, -1 - n * stepDays)),
      );
      expect(points[3].burn).toEqual({
        kcal: now.kcal,
        low: now.low,
        high: now.high,
        meanIntake: 2050,
      });
    }
  });

  it('has no figures for a point from before there was enough history', () => {
    const points = energyHistory({
      ...steady,
      foodByDay: eating(2050, 20),
      count: 4,
      stepDays: 7,
    });
    expect(points.map((p) => p.burn !== null)).toEqual([
      false,
      false,
      false,
      true,
    ]);
  });
});

describe('unwell days in the estimate', () => {
  it('leaves each unwell day and the two after it out', () => {
    expect([...unwellExclusion(['2026-10-10'])].sort()).toEqual([
      '2026-10-10',
      '2026-10-11',
      '2026-10-12',
    ]);
  });

  it('drops excluded days from the fully logged days', () => {
    const food = eating(2100, 5);
    const all = completeDays(food);
    const excluded = new Set([addDays(TODAY, -2)]);
    expect(completeDays(food, {}, excluded)).toEqual(
      all.filter((d) => !excluded.has(d)),
    );
  });

  it('counts fewer logged days, keeps the weigh-ins, and can fall back to learning', () => {
    const input = {
      foodByDay: eating(2100, 30),
      weighs: weighing(170, 0),
      today: TODAY,
    };
    const base = estimateBurn(input);
    const withUnwell = estimateBurn({
      ...input,
      excludedDays: unwellExclusion([addDays(TODAY, -10)]),
    });
    if (
      base.status !== EnergyStatus.Ready ||
      withUnwell.status !== EnergyStatus.Ready
    )
      throw new Error('expected a ready estimate');
    expect(withUnwell.loggedDays).toBe(base.loggedDays - 3);
    expect(withUnwell.kcal).toBe(base.kcal);

    const mostly = unwellExclusion(
      Array.from({ length: 11 }, (_, i) => addDays(TODAY, -(1 + i * 3))),
    );
    expect(estimateBurn({ ...input, excludedDays: mostly }).status).toBe(
      EnergyStatus.Learning,
    );
  });

  it('leaves excluded days out of the average intake too', () => {
    const food = eating(2050, 60);
    const unwell = [1, 2, 3].map((n) => addDays(TODAY, -n));
    for (const d of unwell)
      food[d] = food[d].map((e) => ({ ...e, calories: 100 }));
    const [point] = energyHistory({
      foodByDay: food,
      weighs: weighing(170, 0, 1, 70),
      today: TODAY,
      count: 1,
      stepDays: 1,
      excludedDays: new Set(unwell),
    });
    expect(point.burn?.meanIntake).toBe(2050);
  });
});
