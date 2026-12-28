import { useRef } from 'react';
import type { HostInstance } from 'react-native';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useTips } from '@shared/hooks/useTips';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import { useUnwellDays } from '../../domain/unwell-days/UnwellDaysContext';
import { Tip, Tips } from '../../domain/settings/models/onboarding';
import { showsRestLink } from '../models/restLink';
import { todayTipText } from '../models/todayTips';
import { useTabAnchors } from '../../navigation/tabs/tabAnchors';

/** Lets the week strip's rings fill before a tip points at them. */
const SETTLE_MS = 900;

/** Wait while `hold` or a past day is in view; tips without an anchor are skipped. */
export function useTodayTips({
  rootRef,
  chipRef,
  hold,
}: {
  rootRef: React.RefObject<HostInstance | null>;
  chipRef: React.RefObject<HostInstance | null>;
  hold: boolean;
}) {
  const stripRef = useRef<HostInstance>(null);
  const restRef = useRef<HostInstance>(null);
  const gearRef = useRef<HostInstance>(null);
  const tabs = useTabAnchors();
  const { settings } = useSettings();
  const { isToday } = useViewedDay();
  const activity = useActivity();
  const { todayIsUnwell } = useUnwellDays();
  const restLink = showsRestLink({
    todayReached: activity.week.find((d) => d.isToday)?.reachedGoal ?? false,
    todayIsRest: activity.todayIsRest,
    restLeft: activity.restLeft,
    todayIsUnwell,
  });

  const tips = useTips({
    group: Tips.TODAY,
    relevant: Tips.TODAY.filter(
      (t) =>
        (t !== Tip.RestDay || restLink) &&
        (t !== Tip.TabFood || settings.trackFood),
    ),
    anchors: {
      [Tip.WeekStrip]: stripRef,
      [Tip.RestDay]: restRef,
      [Tip.Waypoints]: chipRef,
      [Tip.Settings]: gearRef,
      [Tip.TabToday]: tabs?.Today,
      [Tip.TabFood]: tabs?.Food,
      [Tip.TabTrends]: tabs?.Trends,
      [Tip.TabJourney]: tabs?.Journey,
    },
    rootRef,
    // The tab bar sits below the screen, so its tips point outside it.
    outside: [Tip.TabToday, Tip.TabFood, Tip.TabTrends, Tip.TabJourney],
    ready: isToday && !hold,
    settleMs: SETTLE_MS,
  });

  return {
    stripRef,
    restRef,
    gearRef,
    ...tips,
    text: tips.shown
      ? todayTipText(tips.shown.tip, settings.restDaysPerWeek)
      : null,
  };
}
