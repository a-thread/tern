import React from 'react';
import { Text } from 'react-native';

import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { TrendRanges, TrendRange } from '../../models/trendRange';
import { TrendCard, TrendHeader } from '../TrendCard/TrendCard';
import { StepBars } from '../StepBars/StepBars';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { noStepsNote } from '../../models/noStepsNote';
import { bucketSteps, stepsValue } from '../../models/stepBars';
import { summarizeSteps } from '../../models/stepsSummary';
import { useTrendsNavigation } from '@/navigation/useAppNavigation';
import { formatNumber } from '@shared/i18n/formatNumber';

/** Average steps for the range with the change since the range before, and a bar per day (or week). */
export function StepsTrendCard({ range }: { range: TrendRange }) {
  const { colors, typography } = useTheme();
  const navigation = useTrendsNavigation();
  const { settings } = useSettings();
  const { days, status, stepsReadable } = useActivity();
  const rangeSteps = summarizeSteps(days, TrendRanges.DAYS[range]);
  const bars = bucketSteps(days, range);
  const { changePct } = rangeSteps;

  return (
    <TrendCard onPress={() => navigation.navigate('StepsDetail')}>
      <TrendHeader
        title={t('trends.steps.title')}
        value={
          rangeSteps.average === null ? '—' : formatNumber(rangeSteps.average)
        }
        sub={t('trends.dailyAverage', { range: TrendRanges.inWords(range) })}
        delta={
          changePct === null
            ? null
            : {
                text: `${changeSign(changePct)}${Math.abs(changePct)}%`,
                bg: colors.glacierTint,
                color: colors.glacierDeep,
              }
        }
      />
      {stepsReadable ? (
        <StepBars
          days={bars}
          showLabels={range !== TrendRange.Month}
          formatValue={stepsValue}
        />
      ) : (
        <Text style={typography.small}>
          {noStepsNote(status, settings.healthData.readSteps)}
        </Text>
      )}
    </TrendCard>
  );
}

function changeSign(pct: number) {
  if (pct > 0) return '+';
  return pct < 0 ? '−' : '';
}
