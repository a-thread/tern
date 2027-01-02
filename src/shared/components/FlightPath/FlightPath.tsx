import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path, Circle, G } from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';
import { TERN_PATH } from '../TernMark/TernMark';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import { Sparkles } from './components/Sparkles/Sparkles';
import { loopPose } from './utils/loopPose';

export const AnimatedPath = Animated.createAnimatedComponent(Path);

class Flight {
  static readonly TRAIL = 'M4,42 C 58,42 54,13 112,13 S 186,40 232,26';
  // The trail's two cubic segments, sampled once into an arc-length lookup
  // table so the bird can sit exactly on the drawn line at any progress.
  static readonly TRAIL_SEGMENTS: [number, number][][] = [
    [
      [4, 42],
      [58, 42],
      [54, 13],
      [112, 13],
    ],
    [
      [112, 13],
      [170, 13],
      [186, 40],
      [232, 26],
    ],
  ];
  static readonly TRAIL_POINTS: { x: number; y: number; len: number }[] =
    (() => {
      const pts: { x: number; y: number; len: number }[] = [];
      let len = 0;
      const STEPS = 100;
      Flight.TRAIL_SEGMENTS.forEach(([p0, p1, p2, p3], si) => {
        for (let i = si === 0 ? 0 : 1; i <= STEPS; i++) {
          const t = i / STEPS;
          const u = 1 - t;
          const x =
            u * u * u * p0[0] +
            3 * u * u * t * p1[0] +
            3 * u * t * t * p2[0] +
            t * t * t * p3[0];
          const y =
            u * u * u * p0[1] +
            3 * u * u * t * p1[1] +
            3 * u * t * t * p2[1] +
            t * t * t * p3[1];
          const prev = pts[pts.length - 1];
          if (prev) len += Math.hypot(x - prev.x, y - prev.y);
          pts.push({ x, y, len });
        }
      });
      return pts;
    })();
  static readonly TRAIL_LEN =
    Flight.TRAIL_POINTS[Flight.TRAIL_POINTS.length - 1].len;
  static readonly BIRD_SCALE = 0.0105;
  static readonly BIRD_CENTER = 1000 * Flight.BIRD_SCALE;
  static readonly FLIGHT_MS = 1800;
  /** Longer on a goal, so there's time to see the loop. */
  static readonly LOOP_FLIGHT_MS = 2600;
  /** The ring at the end of the trail. */
  static readonly GOAL = { x: 232, y: 26 };
  static readonly WIDTH = 280;
  static readonly HEIGHT = 56;
  /** The bird's position updates at most this often (about 30 per second). */
  static readonly BIRD_UPDATE_MS = 33;
}

function pointAlongTrail(fraction: number) {
  const target = Math.min(Math.max(fraction, 0), 1) * Flight.TRAIL_LEN;
  let i = 1;
  while (
    i < Flight.TRAIL_POINTS.length - 1 &&
    Flight.TRAIL_POINTS[i].len < target
  )
    i++;
  const a = Flight.TRAIL_POINTS[i - 1];
  const b = Flight.TRAIL_POINTS[i];
  const k = (target - a.len) / (b.len - a.len || 1);
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    // the tern faces right, so tilt it to follow the direction of travel
    angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
  };
}

/** The bird at `value` (0–1) along the trail; it grows from 60% to full size over the first stretch. */
function birdAt(value: number, looping: boolean) {
  const on = pointAlongTrail(value);
  const off = loopPose(looping ? value : 0);
  return {
    x: on.x + off.dx,
    y: on.y + off.dy,
    angle: on.angle + off.turn,
    size: 0.6 + 0.4 * Math.min(value / 0.12, 1),
  };
}

export function FlightPath({
  progress,
  replayKey = 0,
  celebrate = true,
}: {
  progress: number;
  replayKey?: number;
  /** A reached goal gets a loop-the-loop and sparkles; false on a day off. */
  celebrate?: boolean;
}) {
  const { colors } = useTheme();
  const clamped = Math.min(Math.max(progress, 0), 1);
  const looping = celebrate && clamped >= 1;
  const travel = useRef(new Animated.Value(0)).current;
  const [bird, setBird] = useState(() => birdAt(0, false));
  const [landed, setLanded] = useState(false);
  // Narrower than the drawing, it shrinks about its middle; wider, it only gains margins.
  const [scale, setScale] = useState(1);
  const still = useReduceMotion();

  useEffect(() => {
    setLanded(false);
    // With Reduce Motion on the bird sits where it belongs, with no flight or sparkles.
    if (still) {
      travel.setValue(clamped);
      setBird(birdAt(clamped, false));
      return;
    }
    let lastAt = 0;
    const flightId = travel.addListener(({ value }) => {
      // Each update re-renders the SVG, so don't do it on every animation frame.
      const now = Date.now();
      if (now - lastAt < Flight.BIRD_UPDATE_MS) return;
      lastAt = now;
      setBird(birdAt(value, looping));
    });
    travel.setValue(0);
    Animated.timing(travel, {
      toValue: clamped,
      duration: looping ? Flight.LOOP_FLIGHT_MS : Flight.FLIGHT_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (!finished) return;
      // Land exactly on the final spot (the last throttled frame may be a touch short).
      setBird(birdAt(clamped, looping));
      setLanded(looping);
    });
    return () => {
      travel.removeListener(flightId);
      travel.stopAnimation();
    };
  }, [clamped, looping, replayKey, travel, still]);

  const k = bird.size;
  const dash = travel.interpolate({
    inputRange: [0, 1],
    outputRange: [Flight.TRAIL_LEN, 0],
  });

  return (
    <View
      testID='flight-path'
      onLayout={(e) =>
        setScale(Math.min(e.nativeEvent.layout.width / Flight.WIDTH, 1))
      }
    >
      <Svg
        width='100%'
        height={Flight.HEIGHT}
        viewBox={`0 0 ${Flight.WIDTH} ${Flight.HEIGHT}`}
      >
        <Path
          d={Flight.TRAIL}
          fill='none'
          stroke='rgba(255,255,255,0.28)'
          strokeWidth={3}
          strokeLinecap='round'
        />
        <AnimatedPath
          d={Flight.TRAIL}
          fill='none'
          stroke='#FBFAF7'
          strokeWidth={3}
          strokeLinecap='round'
          strokeDasharray={Flight.TRAIL_LEN}
          strokeDashoffset={dash as unknown as number}
        />
        <Circle
          cx={Flight.GOAL.x}
          cy={Flight.GOAL.y}
          r={4.5}
          fill='none'
          stroke='rgba(255,255,255,0.7)'
          strokeWidth={2}
        />
        <G
          transform={`translate(${bird.x - Flight.BIRD_CENTER * k}, ${bird.y - Flight.BIRD_CENTER * k}) scale(${Flight.BIRD_SCALE * k}) rotate(${bird.angle} 1000 1000)`}
        >
          <Path d={TERN_PATH} fill={clamped >= 1 ? '#FBFAF7' : colors.sun} />
        </G>
      </Svg>
      {landed ? (
        <View
          testID='goal-sparkles'
          style={[
            s.goal,
            {
              marginLeft: (Flight.GOAL.x - Flight.WIDTH / 2) * scale,
              top:
                Flight.HEIGHT / 2 + (Flight.GOAL.y - Flight.HEIGHT / 2) * scale,
            },
          ]}
          pointerEvents='none'
        >
          <Sparkles />
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  // The drawing is centred, so the goal is found from the middle.
  goal: { position: 'absolute', left: '50%' },
});
