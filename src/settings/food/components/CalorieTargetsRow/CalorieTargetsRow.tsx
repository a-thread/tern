import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Row, Icon } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** A Settings row showing the calorie target; tapping it opens the calorie and macro targets. */
export function CalorieTargetsRow({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const { settings } = useSettings();
  let value: string = t('settings.calorieTargetsRow.off');
  if (settings.trackCalories) value = formatNumber(settings.calorieTarget);
  else if (settings.trackMacros) value = t('settings.calorieTargetsRow.macros');
  return (
    <Row
      icon={
        <IconBadge bg={colors.waterTint}>
          <Icon name='target' size={17} color={colors.water} />
        </IconBadge>
      }
      title={t('settings.calorieTargetsRow.calorieMacroTargets')}
      value={value}
      chevron
      onPress={onPress}
    />
  );
}
