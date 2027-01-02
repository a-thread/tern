import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { radius } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';

// Optional on purpose: outside a tab button nothing is being pressed.
export const TabPressedContext = createContext(false);

export function TabPill({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  const s = useStyles();
  const pressed = useContext(TabPressedContext);
  const still = useReduceMotion();
  const picked = useRef(new Animated.Value(1)).current;
  const wasFocused = useRef(focused);

  // On switching tabs, not on first show: the pill spreads and the icon hops.
  useEffect(() => {
    const arrived = focused && !wasFocused.current;
    wasFocused.current = focused;
    if (!arrived || still) {
      picked.setValue(1);
      return;
    }
    picked.setValue(0);
    const spread = Animated.spring(picked, {
      toValue: 1,
      speed: 16,
      bounciness: 11,
      useNativeDriver: true,
    });
    spread.start();
    return () => spread.stop();
  }, [focused, still, picked]);

  const from = (outputRange: number[]) =>
    picked.interpolate({ inputRange: [0, 0.5, 1], outputRange });
  return (
    <View style={s.pill}>
      {/* Always mounted with its color, only faded in: Android squares the corners of a
          background that first appears on a view that's already shown. */}
      <Animated.View
        style={[
          s.fill,
          focused ? s.selected : s.pressed,
          {
            opacity: focused || pressed ? 1 : 0,
            transform: [{ scaleX: from([0.4, 0.75, 1]) }],
          },
        ]}
      />
      <Animated.View
        style={{
          transform: [
            { translateY: from([0, -4, 0]) },
            { scale: from([0.85, 1.12, 1]) },
          ],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    // Wider than the icon slot it sits in; the slot centres it and lets it overflow.
    pill: {
      width: 56,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    fill: { ...StyleSheet.absoluteFill, borderRadius: radius.pill },
    selected: { backgroundColor: colors.coralTint },
    pressed: { backgroundColor: colors.track },
  }),
);
