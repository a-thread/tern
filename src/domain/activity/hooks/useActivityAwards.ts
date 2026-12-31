import { useAward } from '../../waypoints/hooks/useAward';
import { streakBonus, WaypointSource } from '../../waypoints/models/waypoint';
import { addsToStreak, type DayRecord } from '../models/dayRecord';

type ActivityToday = {
  days: DayRecord[];
  streak: number;
  goalReached: boolean;
  isRest: boolean;
  isUnwell: boolean;
  /** Whether steps or a movement goal can be judged. */
  goalReachable: boolean;
  settingsLoaded: boolean;
  /** Whether everything that shapes a day is read; until then nothing is taken back. */
  complete: boolean;
};

/** Keeps today's step, rest and streak awards in step with the day. */
export function useActivityAwards({
  days,
  streak,
  goalReached,
  isRest,
  isUnwell,
  goalReachable,
  settingsLoaded,
  complete,
}: ActivityToday) {
  // Judged against the goal as it ends up, so lowering it and raising it again doesn't keep it.
  useAward(WaypointSource.Steps, goalReached, settingsLoaded && goalReachable, {
    complete,
  });

  // Marking a rest day unwell neither takes its award back nor, with no rest, earns another.
  useAward(WaypointSource.Rest, isRest, settingsLoaded && !isUnwell, {
    complete,
  });

  // Paid on the day the streak reaches a milestone. If today falls short, the streak drops a
  // day and the bonus is revoked at the amount given (the next milestone's).
  const lastDay = days[days.length - 1];
  const reachedToday = lastDay ? addsToStreak(lastDay) : false;
  const bonus = streakBonus(streak);
  useAward(
    WaypointSource.Streak,
    reachedToday && bonus > 0,
    // Worked out from the history, so unread days could fake a milestone: paid only when complete.
    complete && goalReachable,
    { points: bonus > 0 ? bonus : streakBonus(streak + 1) },
  );
}
