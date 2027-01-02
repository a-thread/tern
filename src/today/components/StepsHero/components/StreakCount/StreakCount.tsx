import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
} from 'react-native';

import { useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { PickBurst } from '@shared/components/PickBurst/PickBurst';
import { t } from '@shared/i18n/i18n';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useMovement } from '@/domain/movement/MovementContext';
import { useUnwellDays } from '@/domain/unwell-days/UnwellDaysContext';

class Roll {
  static readonly MS = 450;
  /** How far a count travels as it leaves or arrives: about one line of the chip. */
  static readonly DISTANCE = 16;
}

const countText = (count: number) => t('today.stepsHero.days', { count });

/** The streak on its chip. When it goes up in front of you, the count rolls over and sparkles. */
export function StreakCount({ style }: { style: StyleProp<TextStyle> }) {
  const { streak, ready } = useActivity();
  const movement = useMovement();
  const unwell = useUnwellDays();
  const still = useReduceMotion();
  const { colors } = useTheme();
  // The streak can climb while its data is still arriving, which isn't a new day earned.
  const settled = ready && movement.loaded && unwell.loaded;

  const [seen, setSeen] = useState<number | null>(settled ? streak : null);
  const [rise, setRise] = useState<{ from: number; rolling: boolean } | null>(
    null,
  );
  // Adjusted while rendering, so the new count never shows for a frame before it rolls in.
  if (settled && seen !== streak) {
    setSeen(streak);
    setRise(
      seen !== null && streak > seen && !still
        ? { from: seen, rolling: true }
        : null,
    );
  }

  return (
    <View>
      {rise?.rolling ? (
        <Rolling
          key={streak}
          from={rise.from}
          to={streak}
          style={style}
          onDone={() => setRise({ ...rise, rolling: false })}
        />
      ) : (
        <Animated.Text style={style}>{countText(streak)}</Animated.Text>
      )}
      {rise && !still ? <PickBurst key={streak} color={colors.sun} /> : null}
    </View>
  );
}

function Rolling({
  from,
  to,
  style,
  onDone,
}: {
  from: number;
  to: number;
  style: StyleProp<TextStyle>;
  onDone: () => void;
}) {
  const at = useRef(new Animated.Value(0)).current;
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const run = Animated.timing(at, {
      toValue: 1,
      duration: Roll.MS,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    });
    run.start(({ finished }) => finished && done.current());
    return () => run.stop();
  }, [at]);

  const move = (outputRange: number[]) => ({
    transform: [
      {
        translateY: at.interpolate({ inputRange: [0, 1], outputRange }),
      },
    ],
  });
  const fade = (outputRange: number[]) =>
    at.interpolate({
      inputRange: [0, 1],
      outputRange,
      extrapolate: 'clamp',
    });

  return (
    <View style={s.window}>
      <Animated.Text
        style={[style, move([Roll.DISTANCE, 0]), { opacity: fade([0, 1]) }]}
      >
        {countText(to)}
      </Animated.Text>
      <Animated.Text
        style={[
          style,
          s.leaving,
          move([0, -Roll.DISTANCE]),
          { opacity: fade([1, 0]) },
        ]}
        numberOfLines={1}
        accessibilityElementsHidden
        importantForAccessibility='no'
      >
        {countText(from)}
      </Animated.Text>
    </View>
  );
}

const s = StyleSheet.create({
  window: { overflow: 'hidden' },
  leaving: { position: 'absolute', left: 0, top: 0 },
});
