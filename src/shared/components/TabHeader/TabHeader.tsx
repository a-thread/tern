import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  type HostInstance,
} from 'react-native';

import { t } from '../../i18n/i18n';
import { space } from '../../theme';
import { themedStyles, useTheme } from '../../theme/useTheme';
import { Icon } from '../ui';
import { useRootNavigation } from '@/navigation/useAppNavigation';

/** The page's own ink, or pale ink over a dark hero (Journey). */
export enum TabHeaderTone {
  Light = 'light',
  OnDark = 'onDark',
}

const ON_DARK = { eyebrow: '#BDB4D6', title: '#F4F1F8', gear: '#F4F1F8' };

/** Always ends with the settings gear, so Settings is one tap from every tab. */
export function TabHeader({
  eyebrow,
  title,
  accessory,
  tone = TabHeaderTone.Light,
  style,
  gearRef,
}: {
  /** Text, or a control such as the Food tab's day switcher. */
  eyebrow: React.ReactNode;
  title: string;
  /** Sits just left of the gear. */
  accessory?: React.ReactNode;
  tone?: TabHeaderTone;
  /** Layout overrides, e.g. Journey drops the padding its hero already has. */
  style?: ViewStyle;
  /** The settings gear, for a tip to point at. */
  gearRef?: React.RefObject<HostInstance | null>;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useRootNavigation();
  const ink =
    tone === TabHeaderTone.OnDark
      ? ON_DARK
      : { eyebrow: colors.ink2, title: colors.ink, gear: colors.ink2 };

  return (
    <View style={[s.header, style]}>
      <View style={s.titles}>
        {typeof eyebrow === 'string' ? (
          <Text style={[s.eyebrow, { color: ink.eyebrow }]}>{eyebrow}</Text>
        ) : (
          eyebrow
        )}
        <Text
          style={[s.title, { color: ink.title }]}
          accessibilityRole='header'
        >
          {title}
        </Text>
      </View>
      <View style={s.actions}>
        {accessory}
        <Pressable
          ref={gearRef}
          collapsable={false}
          onPress={() => navigation.navigate('Settings')}
          hitSlop={8}
          style={s.gear}
          accessibilityRole='button'
          accessibilityLabel={t('shared.tabHeader.settings')}
        >
          <Icon name='cog-outline' size={21} color={ink.gear} />
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
    },
    titles: { flexShrink: 1 },
    eyebrow: typography.meta,
    title: typography.screenTitle,
    actions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    gear: { padding: 2 },
  }),
);
