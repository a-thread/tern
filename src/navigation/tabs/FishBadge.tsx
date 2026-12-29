import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { useTernary } from '../../domain/ternary/TernaryContext';

/** A fish on the Journey tab while a friend's fish waits for you; it pops in and wiggles. */
export function FishBadge() {
  const { colors } = useTheme();
  const s = useStyles();
  const unseenFish = useTernary().unseenFish.length;
  const still = useReduceMotion();
  const pop = useRef(new Animated.Value(unseenFish ? 1 : 0)).current;
  const wiggle = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!unseenFish) {
      pop.setValue(0);
      return;
    }
    if (still) {
      pop.setValue(1);
      return;
    }
    pop.setValue(0);
    const swish = (to: number) =>
      Animated.timing(wiggle, {
        toValue: to,
        duration: 90,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      });
    const arrive = Animated.sequence([
      Animated.spring(pop, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: true,
      }),
      swish(1),
      swish(-1),
      swish(1),
      swish(0),
    ]);
    arrive.start();
    return () => arrive.stop();
  }, [unseenFish, still, pop, wiggle]);

  if (!unseenFish) return null;
  const rotate = wiggle.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-18deg', '18deg'],
  });
  return (
    <Animated.View
      style={[s.badge, { transform: [{ scale: pop }, { rotate }] }]}
      pointerEvents='none'
      importantForAccessibility='no-hide-descendants'
    >
      <Icon name='fish' size={11} color={colors.sunDeep} />
      {unseenFish > 1 ? <Text style={s.count}>{unseenFish}</Text> : null}
    </Animated.View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    badge: {
      position: 'absolute',
      top: -6,
      right: 2,
      minWidth: 20,
      height: 20,
      paddingHorizontal: space.xs,
      borderRadius: radius.pill,
      backgroundColor: colors.sunTint,
      borderWidth: 1.5,
      borderColor: colors.card,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
    },
    count: { ...typography.small, color: colors.sunDeep },
  }),
);
