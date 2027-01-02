import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { font, radius } from '../../theme';
import { themedStyles } from '../../theme/useTheme';
import { useReduceMotion } from '../../hooks/useReduceMotion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** The full-width coral button for a screen's main action: Save, Log, Add. Dimmed while it can't be used. */
export function BigButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const s = useStyles();
  const still = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  // Squashes under the finger and springs back.
  const press = (toValue: number) => {
    if (still) return;
    Animated.spring(scale, {
      toValue,
      speed: 40,
      bounciness: toValue === 1 ? 12 : 0,
      useNativeDriver: true,
    }).start();
  };
  return (
    <AnimatedPressable
      style={[s.button, disabled && s.off, { transform: [{ scale }] }]}
      onPressIn={() => press(0.96)}
      onPressOut={() => press(1)}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityState={{ disabled }}
    >
      <Text style={s.text}>{label}</Text>
    </AnimatedPressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    button: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg - 1,
      paddingVertical: 13,
      alignItems: 'center',
    },
    off: { opacity: 0.45 },
    text: { fontFamily: font.bold, fontSize: 14.5, color: colors.onAction },
  }),
);
