import React from 'react';
import { Animated, StyleSheet } from 'react-native';

import { Icon } from '@shared/components/ui';
import { useTheme } from '@shared/theme/useTheme';

class Glint {
  static readonly SIZE = 11;
  /** Fits over a month of thin bars. */
  static readonly SMALL_SIZE = 8;
  /** When the first and last bars' sparkles start, and how long each lasts. */
  static readonly FIRST = 0.62;
  static readonly LAST = 0.76;
  static readonly LENGTH = 0.24;
}

/** A midnight-sun sparkle over a bar that met its goal: it flashes once and is gone. */
export function GoalGlint({
  t,
  at,
  index,
  count,
  small,
}: {
  t: Animated.Value;
  /** The bar's height, in percent of the chart. */
  at: number;
  index: number;
  count: number;
  small: boolean;
}) {
  const { colors } = useTheme();
  const size = small ? Glint.SMALL_SIZE : Glint.SIZE;
  const across = count > 1 ? index / (count - 1) : 0;
  const start = Glint.FIRST + across * (Glint.LAST - Glint.FIRST);
  const during = <T extends number | string>(outputRange: T[]) =>
    t.interpolate<T>({
      inputRange: [start, start + Glint.LENGTH / 2, start + Glint.LENGTH],
      outputRange,
      extrapolate: 'clamp',
    });
  return (
    <Animated.View
      testID='goal-glint'
      pointerEvents='none'
      style={[
        styles.glint,
        {
          bottom: `${at}%`,
          opacity: during([0, 1, 0]),
          transform: [
            { scale: during([0.2, 1.3, 0.6]) },
            { rotate: during(['0deg', '45deg', '90deg']) },
          ],
        },
      ]}
    >
      <Icon name='star-four-points' size={size} color={colors.sun} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ glint: { position: 'absolute' } });
