import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import { useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { PickBurst } from '@shared/components/PickBurst/PickBurst';
import type { BurstLook } from '@shared/components/PickBurst/models/burstLook';

class ArrivalMotion {
  static readonly ARRIVE_MS = 380;
  /** Over the row's icon, which is where the tick or pill sits. */
  static readonly ICON_X = 32;
}

/** A row that has just moved into the done list: it drops in, and rows with a `burst` throw it. */
export function Arrive({
  arrived,
  burst,
  children,
}: {
  arrived: boolean;
  burst?: BurstLook;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const still = useReduceMotion();
  const play = arrived && !still;
  const t = useRef(new Animated.Value(play ? 0 : 1)).current;

  useEffect(() => {
    if (!play) return;
    t.setValue(0);
    const drop = Animated.timing(t, {
      toValue: 1,
      duration: ArrivalMotion.ARRIVE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    drop.start();
    return () => drop.stop();
  }, [play, t]);

  return (
    <View>
      <Animated.View
        style={{
          opacity: t,
          transform: [
            {
              translateY: t.interpolate({
                inputRange: [0, 1],
                outputRange: [-12, 0],
              }),
            },
            {
              scale: t.interpolate({
                inputRange: [0, 1],
                outputRange: [0.96, 1],
              }),
            },
          ],
        }}
      >
        {children}
      </Animated.View>
      {play && burst ? (
        <PickBurst
          color={colors.violet}
          look={burst}
          flat
          left={ArrivalMotion.ICON_X}
        />
      ) : null}
    </View>
  );
}
