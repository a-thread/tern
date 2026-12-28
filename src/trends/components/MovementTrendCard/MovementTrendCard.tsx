import React, { useState } from 'react';
import { Text } from 'react-native';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { StepBars } from '../StepBars/StepBars';
import { useDayKey } from '@shared/hooks/useDayKey';
import { LoadState, useFocusLoad } from '../../hooks/useFocusLoad';
import { TrendLoadFailed } from '../TrendLoadFailed/TrendLoadFailed';
import { addDays } from '@shared/utils/date';
import { TrendRanges, TrendRange } from '../../models/trendRange';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useMovement } from '@/domain/movement/MovementContext';
import {
  ActivityCatalog,
  activityShare,
  formatDistance,
  goalMinutesByDay,
  minutesByDay,
  type MovementEntry,
} from '@/domain/movement/models/movementEntry';
import { averageMinutes, bucketMinutes } from './models/movementBars';

/** Active minutes over the Trends range: the daily average, a bar per day (or week), and what kinds. */
export function MovementTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  /** Bump to read the history again (pull to refresh). */
  refreshKey?: number;
}) {
  const { typography } = useTheme();
  const { settings } = useSettings();
  const { units } = useUnits();
  const { todayMinutes, loadRange } = useMovement(); // todayMinutes is a trigger: reload after logging
  const today = useDayKey();
  const [entries, setEntries] = useState<MovementEntry[]>([]);

  const { state, retry } = useFocusLoad(
    () => loadRange(addDays(today, -(TrendRanges.DAYS[range] - 1)), today),
    setEntries,
    [loadRange, today, range, todayMinutes, refreshKey],
    'Could not load movement history',
  );

  const byDay = minutesByDay(entries);
  const average = averageMinutes(byDay, today, TrendRanges.DAYS[range]);
  const bars = bucketMinutes(
    byDay,
    settings.movementGoalMinutes,
    range,
    today,
    goalMinutesByDay(entries),
  );
  const share = activityShare(entries)
    .slice(0, 3)
    .map(
      (a) =>
        `${ActivityCatalog.ACTIVITY_LABEL[a.activity]} ${Math.round(a.share * 100)}%`,
    )
    .join(' · ');
  const distanceM = entries.reduce((s, e) => s + (e.distanceM ?? 0), 0);
  const extras = [
    share,
    distanceM > 0
      ? t('trends.movement.distanceInAll', {
          distance: formatDistance(distanceM, units),
        })
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  if (state === LoadState.Failed) {
    return (
      <TrendCard title={t('trends.movement.title')}>
        <TrendLoadFailed onRetry={retry} />
      </TrendCard>
    );
  }

  const sub =
    average === null
      ? t('trends.movement.none')
      : t('trends.movement.average', {
          range: TrendRanges.inWords(range),
          goal: settings.movementGoalMinutes,
        });

  return (
    <TrendCard title={t('trends.movement.title')}>
      <TrendFigure
        value={
          average === null
            ? '—'
            : t('trends.movement.minutes', { minutes: average })
        }
        sub={state === LoadState.Loading ? ' ' : sub}
      />
      {/* Nothing logged: the line above says so, without an empty chart under it. */}
      {average === null ? null : (
        <StepBars
          days={bars}
          goal={
            range === TrendRange.Week || range === TrendRange.Month
              ? settings.movementGoalMinutes
              : settings.movementGoalMinutes * 7
          }
          showLegend={false}
          showLabels={range !== TrendRange.Month}
          formatValue={(bar) =>
            t(
              bar.week
                ? 'trends.movement.minutesInAll'
                : 'trends.movement.minutes',
              { minutes: bar.value },
            )
          }
        />
      )}
      {extras ? (
        <Text style={{ ...typography.small, marginTop: space.sm }}>
          {extras}
        </Text>
      ) : null}
    </TrendCard>
  );
}
