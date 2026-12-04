import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Row, Icon } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';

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
      title='Rest days'
      sub={
        settings.restDaysPerWeek > 0
          ? `${settings.restDaysPerWeek} per week, streak protected`
          : 'None'
      }
      chevron
      onPress={onPress}
    />
  );
}
