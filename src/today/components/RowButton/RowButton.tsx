import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import * as Haptics from 'expo-haptics';

import { font, radius } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { Icon } from '@shared/components/ui';

/** How long a confirmed button shows its answer before the row moves on. */
export const CONFIRM_MS = 450;

/** A small trailing button on a Today row, so only it (not a stray tap on the row) records something.
 * Props, not a Context: the tracker hook that builds the row decides what it says and does.
 * With `confirmLabel`, a tap turns it green with that word and a tick first, then calls `onPress`. */
export function RowButton({
  label,
  accessibilityLabel,
  onPress,
  confirmLabel,
}: {
  label: string;
  accessibilityLabel: string;
  onPress: () => void;
  confirmLabel?: string;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const still = useReduceMotion();
  const [confirming, setConfirming] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const swap = useRef(new Animated.Value(0)).current;
  const labelOpacity = useRef(
    swap.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
  ).current;

  const press = useRef(onPress);
  press.current = onPress;
  const pending = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const finish = useRef(() => {
    clearTimeout(timer.current);
    if (!pending.current) return;
    pending.current = false;
    press.current();
    // Back to a plain button, in case the row stays (a save that didn't take).
    swap.setValue(0);
    setConfirming(false);
  }).current;
  // Leaving mid-confirmation still records it.
  useEffect(() => finish, [finish]);

  const tap = () => {
    if (!confirmLabel || still) {
      press.current();
      return;
    }
    if (pending.current) return;
    pending.current = true;
    setConfirming(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    scale.setValue(0.88);
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 220,
        useNativeDriver: true,
      }),
      Animated.timing(swap, {
        toValue: 1,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start();
    timer.current = setTimeout(finish, CONFIRM_MS);
  };

  return (
    <Pressable
      onPress={tap}
      hitSlop={8}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: confirming }}
    >
      <Animated.View style={[s.btn, { transform: [{ scale }] }]}>
        <Animated.View
          style={[s.done, { opacity: swap }]}
          pointerEvents='none'
        />
        <Animated.Text style={[s.text, { opacity: labelOpacity }]}>
          {label}
        </Animated.Text>
        {confirmLabel ? (
          <Animated.View style={[s.confirm, { opacity: swap }]}>
            <Icon name='check' size={13} color={colors.kelp} />
            <Text style={s.confirmText}>{confirmLabel}</Text>
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    btn: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
      overflow: 'hidden',
    },
    done: {
      ...StyleSheet.absoluteFill,
      backgroundColor: colors.kelpTint,
    },
    text: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    confirm: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
    },
    confirmText: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.kelp,
    },
  }),
);
