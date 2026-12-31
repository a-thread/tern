import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useAnnounce } from '@shared/hooks/useAnnounce';

export enum BannerVariant {
  Error = 'error',
  Info = 'info',
}

export function AuthBanner({
  variant,
  message,
}: {
  variant: BannerVariant;
  message: string | null;
}) {
  const s = useStyles();
  useAnnounce(message);
  if (!message) return null;
  return (
    <View
      accessibilityLiveRegion='polite'
      style={[
        s.banner,
        variant === BannerVariant.Error ? s.bannerError : s.bannerInfo,
      ]}
    >
      <Text style={s.bannerText}>{message}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    banner: {
      borderRadius: radius.lg - 1,
      paddingHorizontal: space.md,
      paddingVertical: 10,
      marginBottom: space.md,
    },
    bannerError: { backgroundColor: colors.coralTint },
    bannerInfo: { backgroundColor: colors.glacierTint },
    bannerText: {
      fontFamily: font.medium,
      fontSize: 12.5,
      color: colors.ink,
      lineHeight: 18,
    },
  }),
);
