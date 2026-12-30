import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@shared/theme/useTheme';
import type { Reward, RewardPiece } from '../../models/rewardPiece';

class Sampling {
  /** Points sampled along each flight; enough to read as smooth curves. */
  static readonly INPUT = Array.from({ length: 41 }, (_, i) => i / 40);
}

function sample(piece: RewardPiece) {
  const poses = Sampling.INPUT.map(piece.pose);
  return {
    x: poses.map((p) => p.x),
    y: poses.map((p) => p.y),
    turn: poses.map((p) => `${(p.turn ?? 0).toFixed(1)}deg`),
    scaleX: poses.map(
      (p) => (p.scale ?? 1) * (piece.mirrored ? -1 : 1) || 0.001,
    ),
    scaleY: poses.map((p) => (p.scale ?? 1) * (p.squash ?? 1) || 0.001),
    opacity: poses.map((p) => p.opacity ?? 1),
  };
}

/** One reward playing out from a point, on the native driver; `onDone` fires once it has faded. */
export function RewardBurst({
  reward,
  x,
  y,
  onDone,
}: {
  reward: Reward;
  x: number;
  y: number;
  onDone: () => void;
}) {
  const { colors } = useTheme();
  const t = useRef(new Animated.Value(0)).current;
  const pieces = useMemo(
    () => reward.pieces().map((piece) => ({ piece, path: sample(piece) })),
    [reward],
  );

  useEffect(() => {
    let done: ReturnType<typeof setTimeout> | undefined;
    Animated.timing(t, {
      toValue: 1,
      duration: reward.duration,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start(({ finished }) => {
      // Unmounting in the frame a native animation ends can drop nodes it still holds.
      if (finished) done = setTimeout(onDone, 60);
    });
    return () => {
      t.stopAnimation();
      if (done) clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const along = <T extends number | string>(values: T[]) =>
    t.interpolate<T>({ inputRange: Sampling.INPUT, outputRange: values });

  return (
    <View style={[s.origin, { left: x, top: y }]} pointerEvents='none'>
      {pieces.map(({ piece, path }, i) => {
        const [w, h] = piece.viewBox;
        const height = (piece.width * h) / w;
        const color = colors[piece.color];
        return (
          <Animated.View
            key={i}
            style={[
              s.piece,
              {
                left: -piece.width / 2,
                top: -height / 2,
                opacity: along(path.opacity),
                transform: [
                  { translateX: along(path.x) },
                  { translateY: along(path.y) },
                  { rotate: along(path.turn) },
                  { scaleX: along(path.scaleX) },
                  { scaleY: along(path.scaleY) },
                ],
              },
            ]}
          >
            <Svg width={piece.width} height={height} viewBox={`0 0 ${w} ${h}`}>
              <Path
                d={piece.path}
                fill={piece.line ? 'none' : color}
                fillRule='evenodd'
                stroke={piece.line ? color : 'none'}
                strokeWidth={piece.line}
                strokeLinecap='round'
              />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  origin: { position: 'absolute', width: 0, height: 0 },
  piece: { position: 'absolute' },
});
