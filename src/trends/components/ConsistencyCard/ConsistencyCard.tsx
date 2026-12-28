import React from 'react';
import { Text } from 'react-native';

import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { Card, GroupLabel, Icon } from '@shared/components/ui';
import { TrendRanges, type TrendRange } from '../../models/trendRange';
import { ConsistencyGrid } from '../ConsistencyGrid/ConsistencyGrid';
import { Insight } from '../Insight/Insight';
import { longestConsecutiveStreak } from '../../models/stepsSummary';
import { useActivity } from '@/domain/activity/ActivityContext';

/** A grid of the range's days by how each went, with the longest streak kept up. */
export function ConsistencyCard({ range }: { range: TrendRange }) {
  const { colors, typography } = useTheme();
  const { days } = useActivity();
  const inRange = days.slice(-TrendRanges.DAYS[range]);
  const streak = longestConsecutiveStreak(inRange);

  return (
    <>
      <GroupLabel>{t('trends.consistency.title')}</GroupLabel>
      <Card>
        <Text style={typography.small}>{TrendRanges.heading(range)}</Text>
        <ConsistencyGrid days={inRange} />
      </Card>

      {streak > 1 ? (
        <Insight
          icon={<Icon name='trending-up' size={15} color={colors.aurora} />}
        >
          {t('trends.consistency.longestStreak', { count: streak })}
        </Insight>
      ) : null}
    </>
  );
}
