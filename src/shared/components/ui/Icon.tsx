import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { useTheme } from '../../theme/useTheme';

export type IconName = React.ComponentProps<
  typeof MaterialCommunityIcons
>['name'];

/** Material Community Icons. Decorative unless given an `accessibilityLabel` (only when it stands alone). */
export function Icon({
  name,
  size = 16,
  color,
  accessibilityLabel,
}: {
  name: IconName;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={color ?? colors.ink2}
      accessibilityLabel={accessibilityLabel}
      accessibilityElementsHidden={!accessibilityLabel}
      importantForAccessibility={
        accessibilityLabel ? 'yes' : 'no-hide-descendants'
      }
    />
  );
}
