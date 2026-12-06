import { addDays, dayKey, parseDayKey } from '@shared/utils/date';
import { dayNumber, variantFor, type ReminderText } from './mealMessages';
import { t } from '@shared/i18n/i18n';

/** When streak notifications fire, and the ids they're scheduled under. */
export class StreakAlerts {
  /** The evening heads-up when today's goal isn't reached yet (minutes since midnight). */
  static readonly AT_RISK_AT = 20 * 60;
  /** The morning note after a freeze held the streak. */
  static readonly MORNING_AT = 9 * 60;
  static readonly AT_RISK_ID = 'tern-streak-risk';
  static readonly OUTCOME_ID = 'tern-streak-outcome';
  static readonly ALL_IDS = [StreakAlerts.AT_RISK_ID, StreakAlerts.OUTCOME_ID];
}

export type StreakAlertInput = {
  on: boolean;
  /** Streak as it stands now (today still in progress), see `computeStreak`. */
  streak: number;
  freezes: number;
  /** Today's steps have been read and the goal isn't reached (by steps or movement) or a rest day taken. */
  todayOpen: boolean;
  /** Rest days left this week: taking one is a way to keep the streak, so it's named. */
  restLeft?: number;
  /** A day under the goal turns into a rest day by itself (auto-detect, with allowance left). */
  restCovers?: boolean;
  /** Movement is tracked, so it's a way to today's goal as well as steps. */
  movement?: boolean;
  now: Date;
};

export type PlannedStreakAlert = ReminderText & { id: string; at: Date };

/** "Reaching your goal, or taking a rest day, keeps it going." */
function keepsItGoing(input: StreakAlertInput): string {
  const how = input.movement ? 'StepsOrMovement' : 'Steps';
  if (input.restCovers) return t(`domain.streakAlerts.restCovers${how}`);
  if ((input.restLeft ?? 0) > 0) return t(`domain.streakAlerts.restLeft${how}`);
  return t(`domain.streakAlerts.keepsItGoing${how}`);
}

/** Neutral: where the streak stands and what keeps it, never what would be lost. */
const evening = (input: StreakAlertInput): ReminderText[] => {
  const n = input.streak;
  const keep = keepsItGoing(input);
  const freezeLine =
    !input.restCovers && input.freezes > 0
      ? t('domain.streakAlerts.aStreakFreezeHas')
      : '';
  return [
    {
      title: t('domain.streakAlerts.todaySoFar'),
      body: t('domain.streakAlerts.youreDaysIn', {
        count: n,
        keep,
        freezeLine,
      }),
    },
    {
      title: t('domain.streakAlerts.yourStreak'),
      body: t('domain.streakAlerts.daysAndCounting', {
        count: n,
        keep,
        freezeLine,
      }),
    },
    {
      title: t('domain.streakAlerts.thisEvening'),
      body: t('domain.streakAlerts.yourDayStreakIs', { count: n, freezeLine }),
    },
  ];
};

const frozen = (n: number): ReminderText[] => [
  {
    title: t('domain.streakAlerts.freezeUsed'),
    body: t('domain.streakAlerts.aStreakFreezeCovered', { count: n }),
  },
  {
    title: t('domain.streakAlerts.streakProtected'),
    body: t('domain.streakAlerts.yesterdayWasCoveredBy', { count: n }),
  },
];

/**
 * While a streak is open today: an evening heads-up, and a morning note if a freeze ends up
 * covering today. Reaching the goal or resting clears both.
 */
export function planStreakAlerts(
  input: StreakAlertInput,
): PlannedStreakAlert[] {
  const { on, streak, freezes, todayOpen, now } = input;
  if (!on || streak <= 0 || !todayOpen) return [];
  const today = dayKey(now);
  const day = dayNumber(now);
  const out: PlannedStreakAlert[] = [];

  const eveningAt = atTime(today, StreakAlerts.AT_RISK_AT);
  if (eveningAt > now) {
    out.push({
      id: StreakAlerts.AT_RISK_ID,
      at: eveningAt,
      ...variantFor(evening(input), day),
    });
  }

  if (freezes > 0 && !input.restCovers) {
    out.push({
      id: StreakAlerts.OUTCOME_ID,
      at: atTime(addDays(today, 1), StreakAlerts.MORNING_AT),
      ...variantFor(frozen(streak), day),
    });
  }
  return out;
}

function atTime(key: string, minutes: number): Date {
  const d = parseDayKey(key);
  d.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return d;
}
