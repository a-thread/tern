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

class Roll {
  static readonly MS = 450;
  /** How far a count travels as it leaves or arrives: about one line of the chip. */
  static readonly DISTANCE = 16;
}

const countText = (count: number) => t('today.stepsHero.days', { count });

/** The streak on its chip. When it goes up in front of you, the count rolls over and sparkles. */
export function StreakCount({ style }: { style: StyleProp<TextStyle> }) {
  const { streak, complete } = useActivity();
  const still = useReduceMotion();
  const { colors } = useTheme();
  // The streak can climb while its data is still arriving, which isn't a new day earned.
  const [seen, setSeen] = useState<number | null>(complete ? streak : null);
  const [rise, setRise] = useState<{ from: number; rolling: boolean } | null>(
    null,
  );
  // Adjusted while rendering, so the new count never shows for a frame before it rolls in.
  if (complete && seen !== streak) {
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
          key={`count-${streak}`}
          from={rise.from}
          to={streak}
          style={style}
          onDone={() => setRise({ ...rise, rolling: false })}
        />
      ) : (
        <Animated.Text style={style}>{countText(streak)}</Animated.Text>
      )}
      {/* Flat: the chip sits at the top of the page, where a full burst is cut off. */}
      {rise && !still ? (
        <PickBurst key={`burst-${streak}`} color={colors.sun} flat />
      ) : null}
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
  // Room past the new count, which can be a hair narrower, so the old one isn't cut to "…".
  leaving: { position: 'absolute', left: 0, right: -Roll.DISTANCE, top: 0 },
});
