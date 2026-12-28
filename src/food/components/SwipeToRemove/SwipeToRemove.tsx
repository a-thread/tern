import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

class SwipeAction {
  /** How far a row slides to show its Remove button. */
  static readonly ACTION_WIDTH = 88;
  /** A drag has to be mostly sideways before it takes over from scrolling. */
  static readonly SIDEWAYS = { MIN: 8, RATIO: 1.5 };
}

/** A tap while open closes it. Screen readers remove from the edit screen instead. */
export function SwipeToRemove({
  children,
  onRemove,
  label = t('shared.action.remove'),
}: {
  children: React.ReactNode;
  onRemove: () => void;
  /** The button's text. */
  label?: string;
}) {
  const s = useStyles();
  const x = useRef(new Animated.Value(0)).current;
  const start = useRef(0);
  const current = useRef(0);
  const [open, setOpen] = useState(false);

  const settle = (to: number) => {
    current.current = to;
    setOpen(to !== 0);
    Animated.spring(x, {
      toValue: to,
      useNativeDriver: true,
      bounciness: 0,
      speed: 20,
    }).start();
  };

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          Math.abs(g.dx) > SwipeAction.SIDEWAYS.MIN &&
          Math.abs(g.dx) > Math.abs(g.dy) * SwipeAction.SIDEWAYS.RATIO,
        onPanResponderGrant: () => {
          start.current = current.current;
        },
        onPanResponderMove: (_, g) => {
          const next = Math.min(
            0,
            Math.max(-SwipeAction.ACTION_WIDTH, start.current + g.dx),
          );
          x.setValue(next);
        },
        onPanResponderRelease: (_, g) => {
          const at = Math.min(
            0,
            Math.max(-SwipeAction.ACTION_WIDTH, start.current + g.dx),
          );
          settle(
            at < -SwipeAction.ACTION_WIDTH / 2 || g.vx < -0.5
              ? -SwipeAction.ACTION_WIDTH
              : 0,
          );
        },
        onPanResponderTerminate: () => settle(0),
      }),
    // `settle` only touches refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <View style={s.wrap}>
      <View style={s.action}>
        <Pressable
          onPress={onRemove}
          style={s.actionBtn}
          accessibilityRole='button'
          accessibilityLabel={label}
          importantForAccessibility={open ? 'yes' : 'no-hide-descendants'}
        >
          <Text style={s.actionText}>{label}</Text>
        </Pressable>
      </View>
      <Animated.View
        style={[s.front, { transform: [{ translateX: x }] }]}
        {...pan.panHandlers}
      >
        {children}
        {open ? (
          <Pressable
            accessibilityRole='button'
            style={StyleSheet.absoluteFill}
            onPress={() => settle(0)}
            accessibilityLabel={t('shared.action.close')}
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    wrap: { overflow: 'hidden' },
    front: { backgroundColor: colors.card },
    action: {
      ...StyleSheet.absoluteFill,
      alignItems: 'flex-end',
      backgroundColor: colors.dangerFill,
    },
    actionBtn: {
      width: SwipeAction.ACTION_WIDTH,
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.onAction,
    },
  }),
);
