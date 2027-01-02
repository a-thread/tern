import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet, Pressable } from 'react-native';
import { themedStyles, useTheme } from '../../theme/useTheme';
import { space, radius } from '../../theme';
import { useReduceMotion } from '../../hooks/useReduceMotion';

/** How far the knob travels from off to on. */
const KNOB_TRAVEL = 17.5;

export function Toggle({
  on,
  onPress,
  label,
}: {
  on: boolean;
  onPress?: () => void;
  label?: string;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const still = useReduceMotion();
  const at = useRef(new Animated.Value(on ? 1 : 0)).current;

  useEffect(() => {
    if (still) {
      at.setValue(on ? 1 : 0);
      return;
    }
    const slide = Animated.spring(at, {
      toValue: on ? 1 : 0,
      speed: 20,
      bounciness: 9,
      useNativeDriver: true,
    });
    slide.start();
    return () => slide.stop();
  }, [on, still, at]);

  const body = (
    <View style={[s.toggle, on && { backgroundColor: colors.coralFill }]}>
      <Animated.View
        style={[
          s.knob,
          {
            transform: [
              {
                translateX: at.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, KNOB_TRAVEL],
                }),
              },
            ],
          },
        ]}
      />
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
      paddingVertical: space.md,
      gap: 11,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
    toggle: {
      width: 44,
      height: 26,
      borderRadius: radius.lg,
      backgroundColor: colors.controlOff,
      justifyContent: 'center',
    },
    knob: {
      position: 'absolute',
      left: 2.5,
      width: 21,
      height: 21,
      borderRadius: 11,
      backgroundColor: colors.knob,
      shadowColor: colors.knobShadow,
      shadowOpacity: 0.2,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
      elevation: 2,
    },
  }),
);
