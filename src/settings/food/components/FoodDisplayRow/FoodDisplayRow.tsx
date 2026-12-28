import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Row, Icon } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';

/** A Settings row that opens how foods are shown (tiers, calories). */
export function FoodDisplayRow({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Row
      icon={
        <IconBadge bg={colors.doveTint}>
          <Icon name='eye-outline' size={17} color={colors.ink2} />
        </IconBadge>
      }
      title={t('settings.foodDisplayRow.foodDisplay')}
      chevron
      onPress={onPress}
    />
  );
}
