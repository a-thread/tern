import { formatLongDate } from '@shared/utils/date';
import { DayState } from '@shared/models/dayState';
import type { DayRecord } from '@/domain/activity/models/dayRecord';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** The ring is only colour and a letter, so this says how the day went. */
export function dayRingLabel(
  d: Pick<
    DayRecord,
    | 'day'
    | 'steps'
    | 'goal'
    | 'minutes'
    | 'movedToGoal'
    | 'reachedGoal'
    | 'chosenRest'
    | 'state'
    | 'isToday'
    | 'future'
  >,
  movementGoalMinutes: number,
): string {
  const date = d.isToday
    ? t('today.dayRingLabel.today', {
        longDate: formatLongDate(d.day, { inSentence: true }),
      })
    : `${formatLongDate(d.day)}`;
  return `${date}, ${dayStatus(d, movementGoalMinutes)}`;
}

function dayStatus(
  d: Pick<
    DayRecord,
    | 'steps'
    | 'goal'
    | 'minutes'
    | 'movedToGoal'
    | 'reachedGoal'
    | 'chosenRest'
    | 'state'
    | 'future'
  >,
  movementGoalMinutes: number,
): string {
  if (d.future) return t('today.dayRingLabel.notYet');
  switch (d.state) {
    case DayState.Rest:
      // A rest day stays one even if the goal is reached; say so, since the ring can't.
      if (d.reachedGoal) return t('today.dayRingLabel.restDayGoalReached');
      // One set by auto-detect says so: it wasn't taken.
      return d.chosenRest
        ? t('today.dayRingLabel.restDay')
        : t('today.dayRingLabel.restDaySetAutomatically');
    case DayState.Unwell:
      return d.reachedGoal
        ? t('today.dayRingLabel.unwellDayGoalReached')
        : t('today.dayRingLabel.unwellDay');
    case DayState.Frozen:
      return t('today.dayRingLabel.coveredByAStreak');
    case DayState.Goal:
      return d.movedToGoal
        ? t('today.dayRingLabel.goalReachedByMovement')
        : t('today.dayRingLabel.goalReached');
    default: {
      const steps = t('today.dayRingLabel.ofSteps', {
        steps: formatNumber(d.steps),
        goal: formatNumber(d.goal),
      });
      return movementGoalMinutes > 0 && d.minutes > 0
        ? t('today.dayRingLabel.ofMinutesMoved', {
            steps,
            minutes: d.minutes,
            movementGoalMinutes,
          })
        : steps;
    }
  }
}
