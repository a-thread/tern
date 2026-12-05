import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Row, Icon } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { t } from '@shared/i18n/i18n';

/** A Settings row showing the weekly rest-day allowance; tapping it opens the rest-days screen. */
export function RestDaysRow({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const { settings } = useSettings();
  return (
    <Row
      icon={
        <IconBadge bg={colors.driftwoodTint}>
          <Icon name='weather-sunset' size={17} color={colors.driftwood} />
        </IconBadge>
      }
      title={t('settings.restDaysRow.restDays')}
      sub={
        settings.restDaysPerWeek > 0
          ? t('settings.restDaysRow.perWeekStreakProtected', {
              restDaysPerWeek: settings.restDaysPerWeek,
            })
          : t('settings.restDaysRow.none')
      }
      chevron
      onPress={onPress}
    />
  );
}
