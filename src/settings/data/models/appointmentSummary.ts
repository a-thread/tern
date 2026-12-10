import { addDays, formatLongDate, formatShortDate } from '@shared/utils/date';
import { formatWeight, type Units } from '@shared/utils/units';
import type { TernExport } from '@/domain/settings/models/ternExport';
import { Meals } from '@/domain/food/models/meals';
import {
  MealCheckInMetric,
  mealScoreWord,
} from '@/domain/meal-check-ins/models/mealCheckIn';
import {
  MoodMetric,
  MoodScale,
  scoreWord,
} from '@/domain/mood/models/moodEntry';
import {
  digestionDays,
  ratingWord,
} from '@/domain/digestion/models/digestionEntry';
import { t } from '@shared/i18n/i18n';
import { formatDecimal, formatNumber } from '@shared/i18n/formatNumber';

/** How far back a summary for an appointment reaches. */
export enum SummarySpan {
  TwoWeeks = 14,
  FourWeeks = 28,
}

/** What the summary may show: the person's own display choices, so nothing hidden reappears. */
export type SummaryChoices = {
  trackFood: boolean;
  /** Calories appear only when they're both tracked and shown. */
  trackCalories: boolean;
  showCalories: boolean;
  trackWeight: boolean;
  trackMood: boolean;
  trackDigestion: boolean;
  trackMovement: boolean;
  units: Units;
};

type Row = Record<string, unknown>;

const str = (r: Row, key: string) =>
  typeof r[key] === 'string' ? (r[key] as string) : null;
const num = (r: Row, key: string) =>
  typeof r[key] === 'number' ? (r[key] as number) : null;

const MEAL_NAMES: Record<string, string> = Object.fromEntries(
  Meals.OPTIONS.map((o) => [o.key, o.label]),
);

/** A weigh-in's local day, from when it was logged. */
const dayOf = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Follows display choices; notes are left out, since they were written for themselves. */
export function appointmentSummary(
  data: TernExport,
  choices: SummaryChoices,
  span: SummarySpan,
  today: string,
): string {
  const from = addDays(today, -(span - 1));
  const inSpan = (day: string | null): day is string =>
    day !== null && day >= from && day <= today;
  const days = Array.from({ length: span }, (_, i) => addDays(from, i));

  const lines: string[] = [
    t('settings.appointmentSummary.ternSummaryToDays', {
      shortDate: formatShortDate(from),
      shortDate2: formatShortDate(today),
      span,
    }),
    t('settings.appointmentSummary.madeOnMyPhone'),
  ];

  if (choices.trackFood) {
    // Planned food that was never marked eaten isn't part of what was eaten.
    const food = (data.food as Row[]).filter(
      (r) => inSpan(str(r, 'logged_on')) && r.planned !== true,
    );
    const skipped = (data.skippedMeals as Row[]).filter((r) =>
      inSpan(str(r, 'day')),
    );
    const checkIns = (data.mealCheckins as Row[]).filter((r) =>
      inSpan(str(r, 'day')),
    );
    const showCalories = choices.trackCalories && choices.showCalories;
    const logged = days.filter(
      (d) =>
        food.some((r) => str(r, 'logged_on') === d) ||
        skipped.some((r) => str(r, 'day') === d),
    );

    lines.push(
      '',
      t('settings.appointmentSummary.meals'),
      t('settings.appointmentSummary.mealDays', {
        logged: logged.length,
        days: span,
      }),
    );
    for (const day of logged) {
      lines.push('', formatLongDate(day));
      for (const meal of Meals.ALL) {
        const names = food
          .filter((r) => str(r, 'logged_on') === day && str(r, 'meal') === meal)
          .map((r) => str(r, 'name'))
          .filter((n): n is string => Boolean(n));
        const wasSkipped = skipped.some(
          (r) => str(r, 'day') === day && str(r, 'meal') === meal,
        );
        if (!names.length && !wasSkipped) continue;
        const checkIn = checkIns.find(
          (r) => str(r, 'day') === day && str(r, 'meal') === meal,
        );
        const how =
          checkIn &&
          num(checkIn, 'fullness') !== null &&
          num(checkIn, 'feeling') !== null
            ? t('settings.appointmentSummary.feeling', {
                mealScoreWord: mealScoreWord(
                  MealCheckInMetric.Fullness,
                  num(checkIn, 'fullness')!,
                ),
                mealScoreWord2: mealScoreWord(
                  MealCheckInMetric.Feeling,
                  num(checkIn, 'feeling')!,
                ).toLowerCase(),
              })
            : '';
        const what = names.length
          ? names.join(', ')
          : t('settings.appointmentSummary.nothingToday');
        lines.push(`  ${MEAL_NAMES[meal] ?? meal}: ${what}${how}`);
      }
      if (showCalories) {
        const total = food
          .filter((r) => str(r, 'logged_on') === day)
          .reduce(
            (sum, r) =>
              sum + (num(r, 'calories') ?? 0) * (num(r, 'servings') ?? 1),
            0,
          );
        if (total > 0)
          lines.push(
            t('settings.appointmentSummary.calories', {
              calories: formatNumber(Math.round(total)),
            }),
          );
      }
    }
  }

  if (choices.trackWeight) {
    const weights = (data.weight as Row[])
      .map((r) => ({ at: str(r, 'logged_at'), lb: num(r, 'lb') }))
      .filter(
        (w): w is { at: string; lb: number } =>
          w.at !== null && w.lb !== null && inSpan(dayOf(w.at)),
      )
      .sort((a, b) => a.at.localeCompare(b.at));
    lines.push('', t('settings.appointmentSummary.weight'));
    lines.push(
      ...(weights.length
        ? weights.map(
            (w) =>
              `  ${formatShortDate(dayOf(w.at))}: ${formatWeight(w.lb, choices.units)}`,
          )
        : [t('settings.appointmentSummary.noWeighIns')]),
    );
  }

  if (choices.trackMood) {
    const moods = (data.moodCheckins as Row[])
      .filter((r) => inSpan(str(r, 'day')))
      .sort((a, b) => str(a, 'day')!.localeCompare(str(b, 'day')!));
    lines.push('', t('settings.appointmentSummary.mood'));
    lines.push(
      ...(moods.length
        ? moods.map((r) => {
            const mood = num(r, 'mood') ?? MoodScale.DEFAULT;
            const stress = num(r, 'stress') ?? MoodScale.DEFAULT;
            return t('settings.appointmentSummary.moodStress', {
              shortDate: formatShortDate(str(r, 'day')!),
              mood,
              max: MoodScale.MAX,
              scoreWord: scoreWord(MoodMetric.Mood, mood).toLowerCase(),
              stress,
              scoreWord2: scoreWord(MoodMetric.Stress, stress).toLowerCase(),
            });
          })
        : [t('settings.appointmentSummary.noCheckIns')]),
    );
  }

  if (choices.trackDigestion) {
    const logged = (data.digestionEntries as Row[]).flatMap((r) => {
      const day = str(r, 'day');
      const rating = num(r, 'rating');
      return day !== null && rating !== null && inSpan(day)
        ? [{ id: str(r, 'id') ?? '', day, rating, loggedAt: '' }]
        : [];
    });
    const perDay = digestionDays(logged, from, today);
    lines.push('', t('settings.appointmentSummary.digestion'));
    lines.push(
      ...(perDay.length
        ? perDay.map((d) =>
            t('settings.appointmentSummary.digestionDay', {
              shortDate: formatShortDate(d.day),
              count: d.count,
              average: formatDecimal(d.average.toFixed(1)),
              word: ratingWord(d.average).toLowerCase(),
            }),
          )
        : [t('settings.appointmentSummary.noDigestion')]),
    );
  }

  if (choices.trackMovement) {
    const moves = (data.movementEntries as Row[]).filter((r) =>
      inSpan(str(r, 'day')),
    );
    const rest = (data.restDays as Row[]).filter((r) => inSpan(str(r, 'day')));
    lines.push('', t('settings.appointmentSummary.movement'));
    const active = days.filter((d) => moves.some((r) => str(r, 'day') === d));
    lines.push(
      t('settings.appointmentSummary.movementDays', {
        logged: active.length,
        days: span,
      }),
    );
    lines.push(
      t('settings.appointmentSummary.restDays', { rest: rest.length }),
    );
  }

  return lines.join('\n');
}
