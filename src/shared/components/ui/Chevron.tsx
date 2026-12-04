import React from 'react';
import { Icon } from './Icon';
import { useTheme } from '../../theme/useTheme';

export function Chevron({ color }: { color?: string }) {
  const { colors } = useTheme();
  return <Icon name='chevron-right' size={17} color={color ?? colors.ink3} />;
}
