import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

class TickDrawing {
  /** Waits for the row to have mostly dropped in. */
  static readonly DELAY_MS = 150;
  static readonly DRAW_MS = 750;
  static readonly RING_RADIUS = 12.5;
  static readonly RING_LENGTH = 2 * Math.PI * TickDrawing.RING_RADIUS;
  /** The icon font's tick as a line, in its 24-point box. */
  static readonly TICK = 'M4.2 12.8L9 17.6L19.8 6.8';
  static readonly TICK_LENGTH = 22.1;
}

/** The done tick. With `draw` when it appears, a ring closes and the tick is drawn inside it. */
export function DoneBadge({ draw = false }: { draw?: boolean }) {
  const { colors } = useTheme();
  const still = useReduceMotion();
  // Fixed at mount: a tick already on screen is never drawn again.
  const [drawing, setDrawing] = useState(draw);
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!drawing || still) return;
    const run = Animated.timing(t, {
      toValue: 1,
      duration: TickDrawing.DRAW_MS,
      delay: TickDrawing.DELAY_MS,
      easing: Easing.inOut(Easing.quad),
      // SVG strokes can't use the native driver.
      useNativeDriver: false,
    });
    run.start(({ finished }) => {
      if (finished) setDrawing(false);
    });
    return () => run.stop();
  }, [drawing, still, t]);

  const during = (inputRange: number[], outputRange: number[]) =>
    t.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });

  return (
    <IconBadge bg={colors.kelpTint}>
      {drawing && !still ? (
        <>
          <Svg
            testID='drawing-tick'
            width={28}
            height={28}
            viewBox='0 0 28 28'
            style={s.ring}
          >
            <AnimatedCircle
              cx={14}
              cy={14}
              r={TickDrawing.RING_RADIUS}
              fill='none'
              stroke={colors.kelp}
              strokeWidth={1.5}
              strokeDasharray={TickDrawing.RING_LENGTH}
              strokeDashoffset={during([0, 0.55], [TickDrawing.RING_LENGTH, 0])}
              opacity={during([0, 0.01, 0.8, 1], [0, 1, 1, 0])}
              transform='rotate(-90 14 14)'
            />
          </Svg>
          <Svg width={16} height={16} viewBox='0 0 24 24'>
            <AnimatedPath
              d={TickDrawing.TICK}
              fill='none'
              stroke={colors.kelp}
              strokeWidth={2.4}
              strokeDasharray={TickDrawing.TICK_LENGTH}
              strokeDashoffset={during(
                [0.45, 0.85],
                [TickDrawing.TICK_LENGTH, 0],
              )}
              opacity={during([0.45, 0.46], [0, 1])}
            />
          </Svg>
        </>
      ) : (
        <Icon name='check' size={16} color={colors.kelp} />
      )}
    </IconBadge>
  );
}

const s = StyleSheet.create({ ring: { position: 'absolute' } });
