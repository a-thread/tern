import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Icon } from './Icon';
import { font, space } from '../../theme';
import { themedStyles, useTheme } from '../../theme/useTheme';
import { t } from '../../i18n/i18n';

/** Nav bar for logging sheets: Cancel/Back on the left, an optional bold action on the right. */
export function SheetNav({
  title,
  onLeftPress,
  leftLabel = t('shared.sheetChrome.cancel'),
  rightLabel,
  onRightPress,
  rightDisabled,
  rightHidden = false,
}: {
  title: string;
  onLeftPress: () => void;
  leftLabel?: string;
  rightLabel?: string;
  onRightPress?: () => void;
  rightDisabled?: boolean;
  /** Skipped by screen readers, for an action repeated elsewhere. */
  rightHidden?: boolean;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.sheetNav}>
      <Pressable onPress={onLeftPress} hitSlop={8} accessibilityRole='button'>
        <Text style={s.sheetCancel}>{leftLabel}</Text>
      </Pressable>
      <Text style={s.sheetTitle} accessibilityRole='header'>
        {title}
      </Text>
      {rightLabel ? (
        <Pressable
          onPress={onRightPress}
          disabled={rightDisabled}
          hitSlop={8}
          accessibilityRole='button'
          accessibilityState={{ disabled: !!rightDisabled }}
          accessibilityElementsHidden={rightHidden}
          importantForAccessibility={
            rightHidden ? 'no-hide-descendants' : 'auto'
          }
        >
          <Text style={[s.sheetSave, rightDisabled && { color: colors.ink3 }]}>
            {rightLabel}
          </Text>
        </Pressable>
      ) : (
        <View style={{ width: 44 }} />
      )}
    </View>
  );
}

/** Push-screen nav bar: a coral back chevron + label, centered title. */
export function PushHeader({
  title,
  backLabel = t('shared.sheetChrome.back'),
  onBack,
}: {
  title: string;
  backLabel?: string;
  onBack: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.pushHeader}>
      <Pressable
        onPress={onBack}
        hitSlop={8}
        style={s.pushBack}
        accessibilityRole='button'
        accessibilityLabel={backLabel}
      >
        <Icon name='chevron-left' size={17} color={colors.coral} />
        <Text style={s.pushBackText} numberOfLines={1}>
          {backLabel}
        </Text>
      </Pressable>
      <Text style={s.pushTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={s.pushSpacer} />
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    sheetNav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
    },
    sheetCancel: { fontFamily: font.body, fontSize: 14, color: colors.ink2 },
    sheetTitle: typography.heading,
    sheetSave: { fontFamily: font.bold, fontSize: 14, color: colors.coral },
    pushHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    // Equal flexible slots either side keep the title centred without ever
    // squeezing the back label (a fixed width made "Settings" wrap).
    pushBack: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2 },
    pushSpacer: { flex: 1 },
    pushBackText: {
      flexShrink: 1,
      fontFamily: font.body,
      fontSize: 14,
      color: colors.coral,
    },
    pushTitle: typography.heading,
  }),
);
