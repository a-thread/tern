import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { themedStyles, useTheme } from '../../theme/useTheme';

export function Toggle({
  on,
  onPress,
  label,
}: {
  on: boolean;
  onPress?: () => void;
  /** What it switches, for screen readers. */
  label?: string;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const body = (
    <View style={[s.toggle, on && { backgroundColor: colors.coralFill }]}>
      <View style={[s.knob, on && { left: 20 }]} />
    </View>
  );
  return onPress ? (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole='switch'
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
    >
      {body}
    </Pressable>
  ) : (
    body
  );
}

/** A settings row: title/sub on the left, a toggle switch on the right. */
export function ToggleRow({
  title,
  sub,
  on,
  onToggle,
  icon,
}: {
  title: string;
  sub?: string;
  on: boolean;
  onToggle: (next: boolean) => void;
  /** An `IconBadge` before the title, as on a `Row`. */
  icon?: React.ReactNode;
}) {
  const s = useStyles();
  return (
    <View style={s.row}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={s.rowTitle}>{title}</Text>
        {sub ? (
          // push-out: iOS rewraps so the last line isn't one orphaned word.
          <Text style={s.rowSub} lineBreakStrategyIOS='push-out'>
            {sub}
          </Text>
        ) : null}
      </View>
      <Toggle on={on} onPress={() => onToggle(!on)} label={title} />
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: 12,
      gap: 11,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
    toggle: {
      width: 44,
      height: 26,
      borderRadius: 14,
      backgroundColor: colors.controlOff,
      justifyContent: 'center',
    },
    knob: {
      position: 'absolute',
      left: 2.5,
      width: 21,
      height: 21,
      borderRadius: 11,
      backgroundColor: '#fff',
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
      elevation: 2,
    },
  }),
);
