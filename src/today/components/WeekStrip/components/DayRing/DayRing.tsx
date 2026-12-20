import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { font } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { FrostMark } from './components/FrostMark/FrostMark';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function DayRingBase({
  progress,
  label,
  today,
  rest,
  unwell,
  frozen,
  selected,
  moved,
  size = 23,
  replayKey = 0,
  delay = 0,
}: {
  progress: number;
  label: string;
  today?: boolean;
  rest?: boolean;
  /** The day was marked unwell. */
  unwell?: boolean;
  /** A streak freeze covered this day. */
  frozen?: boolean;
  /** The day being looked at: drawn with a thin outline. */
  selected?: boolean;
  /** The goal was reached by movement rather than steps: a small mark on the ring. */
  moved?: boolean;
  size?: number;
  /** Bump to refill the ring from empty. */
  replayKey?: number;
  /** Stagger, in ms, before the ring starts filling. */
  delay?: number;
}) {
  const { colors } = useTheme();
  const cs = useCs();
  const r = 12;
  const circ = 2 * Math.PI * r;
  const fill = useRef(new Animated.Value(0)).current;
  const still = useReduceMotion();

  useEffect(() => {
    if (still) {
      fill.setValue(1);
      return;
    }
    fill.setValue(0);
    Animated.timing(fill, {
      toValue: 1,
      duration: 900,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, replayKey, delay, fill, still]);

  const ringOffset = fill.interpolate({
    inputRange: [0, 1],
    outputRange: [circ, circ * (1 - Math.min(progress, 1))],
  });
  const stroke = ringStroke();
  function ringStroke() {
    if (rest) return colors.driftwood;
    if (unwell) return colors.violet;
    if (frozen) return colors.glacierDeep;
    return today ? colors.sun : colors.glacier;
  }
  const track = ringTrack();
  function ringTrack() {
    if (rest) return colors.ringTrackRest;
    if (unwell) return colors.ringTrackUnwell;
    return frozen ? colors.ringTrackFrozen : colors.ringTrack;
  }
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <View
        style={[cs.outline, selected && { borderColor: colors.glacierDeep }]}
      >
        <Svg
          width={today ? size + 3 : size}
          height={today ? size + 3 : size}
          viewBox='0 0 30 30'
        >
          <Circle
            cx={15}
            cy={15}
            r={r}
            fill='none'
            stroke={track}
            strokeWidth={4}
          />
          <AnimatedCircle
            cx={15}
            cy={15}
            r={r}
            fill='none'
            stroke={stroke}
            strokeWidth={4}
            strokeLinecap='round'
            strokeDasharray={circ}
            strokeDashoffset={ringOffset as unknown as number}
            transform='rotate(-90 15 15)'
          />
        </Svg>
        {/* The week strip's button label says "a streak freeze covered it". */}
        {frozen ? (
          <FrostMark size={11} replayKey={replayKey} delay={delay + 300} />
        ) : null}
        {/* The week strip's button label says "goal reached by movement". */}
        {moved ? <View style={cs.moved} /> : null}
      </View>
      <Text
        style={[
          cs.dayLabel,
          (today || selected) && { fontFamily: font.bold, color: colors.ink },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

// Memoized: the week strip re-renders with its screen, but a ring only needs to when its own props change.
export const DayRing = React.memo(DayRingBase);

const useCs = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    moved: {
      position: 'absolute',
      right: 1,
      bottom: 1,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.glacierDeep,
      borderWidth: 1.5,
      borderColor: colors.paper,
    },
    outline: {
      padding: 3,
      borderRadius: 999,
      borderWidth: 1.5,
      borderColor: 'transparent',
    },
    dayLabel: typography.small,
  }),
);
