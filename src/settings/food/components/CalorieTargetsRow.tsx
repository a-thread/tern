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
  return (
    <Row
      icon={
        <IconBadge bg={colors.waterTint}>
          <Icon name='target' size={17} color={colors.water} />
        </IconBadge>
      }
      title={t('settings.calorieTargetsRow.calorieMacroTargets')}
      value={
        settings.trackCalories
          ? formatNumber(settings.calorieTarget)
          : settings.trackMacros
            ? t('settings.calorieTargetsRow.macros')
            : t('settings.calorieTargetsRow.off')
      }
      chevron
      onPress={onPress}
    />
  );
}
