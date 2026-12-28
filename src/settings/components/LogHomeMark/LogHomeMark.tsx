import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { IconBadge } from '@shared/components/ui';
import { LogHome } from '../../models/logHome';
import { t } from '@shared/i18n/i18n';

export enum MarkVariant {
  Corner = 'corner',
  Badge = 'badge',
}

/**
 * Phone vs cloud differ by colour as well as shape. `corner` speaks to screen readers; `badge`
 * sits beside text that already says it.
 */
export function LogHomeMark({
  home,
  variant,
}: {
  home: LogHome;
  variant: MarkVariant;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const synced = home === LogHome.Account;
  const tint = synced ? colors.waterTint : colors.driftwoodTint;
  const glyph = (
    <MaterialCommunityIcons
      // Both outlines, so they read as a pair: the phone glyph is already drawn as one.
      name={synced ? 'cloud-check-outline' : 'cellphone-check'}
      size={variant === MarkVariant.Corner ? 13 : 17}
      color={synced ? colors.water : colors.driftwood}
    />
  );

  if (variant === MarkVariant.Badge) {
    return (
      <View
        importantForAccessibility='no-hide-descendants'
        accessibilityElementsHidden
      >
        <IconBadge bg={tint}>{glyph}</IconBadge>
      </View>
    );
  }
  return (
    <View
      style={[s.corner, { backgroundColor: tint }]}
      accessible
      accessibilityRole='image'
      accessibilityLabel={
        synced
          ? t('settings.logHomeMark.syncedToYourAccount')
          : t('settings.logHomeMark.keptOnThisPhone')
      }
    >
      {glyph}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    // Ringed in the card's color so it reads as a mark on the avatar, not part of it.
    corner: {
      position: 'absolute',
      right: -5,
      bottom: -5,
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
