import React from 'react';
import { Text } from 'react-native';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { StepBars } from '../StepBars/StepBars';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useRangeLoad } from '../../hooks/useRangeLoad';
import { TrendLoadFailed } from '../TrendLoadFailed/TrendLoadFailed';
import { addDays } from '@shared/utils/date';
import { TrendRanges, TrendRange } from '@shared/models/trendRange';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useMovement } from '@/domain/movement/MovementContext';
import {
  ActivityCatalog,
  activityShare,
  formatDistance,
  goalMinutesByDay,
  minutesByDay,
} from '@/domain/movement/models/movementEntry';
import { averageMinutes, bucketMinutes } from './models/movementBars';

export function MovementTrendCard({
  range,
  refreshKey = 0,
}: {
  range: TrendRange;
  refreshKey?: number;
}) {
  const { typography } = useTheme();
  const { settings } = useSettings();
  const { units } = useUnits();
  const { todayMinutes, loadRange } = useMovement(); // todayMinutes is a trigger: reload after logging
  const today = useDayKey();

  const { loaded, failed, loading, retry } = useRangeLoad(
    range,
    () => loadRange(addDays(today, -(TrendRanges.DAYS[range] - 1)), today),
    [loadRange, today, todayMinutes, refreshKey],
    'Could not load movement history',
  );

  const shown = loaded?.range ?? range;
  const entries = loaded?.data ?? [];
  const byDay = minutesByDay(entries);
  const average = averageMinutes(byDay, today, TrendRanges.DAYS[shown]);
  const bars = bucketMinutes(
    byDay,
    settings.movementGoalMinutes,
    shown,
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

  if (failed) {
    return (
      <TrendCard title={t('trends.movement.title')}>
        <TrendLoadFailed onRetry={retry} />
      </TrendCard>
    );
  }

  const sub =
    average === null
      ? t('trends.movement.none', { range: TrendRanges.inWords(shown) })
      : t('trends.movement.average', {
          range: TrendRanges.inWords(shown),
          goal: settings.movementGoalMinutes,
        });

  return (
    <TrendCard title={t('trends.movement.title')} loading={loading}>
      <TrendFigure
        value={
          average === null
            ? '—'
            : t('trends.movement.minutes', { minutes: average })
        }
        sub={loaded ? sub : ' '}
      />
      {/* Nothing logged: the line above says so, without an empty chart under it. */}
      {average === null ? null : (
        <StepBars
          days={bars}
          goal={
            shown === TrendRange.Week || shown === TrendRange.Month
              ? settings.movementGoalMinutes
              : settings.movementGoalMinutes * 7
          }
          showLegend={false}
          showLabels={shown !== TrendRange.Month}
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
