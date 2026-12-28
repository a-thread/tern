import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Icon } from '@shared/components/ui';

/** A small green tick for the things already done today. */
export function DoneBadge() {
  const { colors } = useTheme();
  return (
    <IconBadge bg={colors.kelpTint}>
      <Icon name='check' size={16} color={colors.kelp} />
    </IconBadge>
  );
}
