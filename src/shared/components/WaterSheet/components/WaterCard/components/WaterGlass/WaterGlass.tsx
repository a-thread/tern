import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { ClipPath, Circle, Defs, Path } from 'react-native-svg';

import { useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';

class GlassShape {
  static readonly W = 200;
  static readonly H = 190;
  static readonly TOP = 22;
  static readonly BOTTOM = 177;
  static readonly GLASS =
    'M62 22h76l-8 146a10 10 0 0 1-10 9H80a10 10 0 0 1-10-9z';
  static readonly WAVE_LENGTH = 60;
  static readonly RISE_MS = 850;
  static readonly SLOSH_MS = 2000;
  /** How far the surface can lean at the start of a pour, in svg units either side of centre. */
  static readonly MAX_TILT = 15;
  static readonly MAX_AMPLITUDE = 6;
  /** Wave crests that scroll past during one pour (the scroll slows as the water settles). */
  static readonly SCROLL_TURNS = 3;
  /** Bubbles resting in the water, and extra ones that stream up during a pour. */
  static readonly BUBBLES = [
    { x: 90, y: GlassShape.BOTTOM - 28, r: 3 },
    { x: 112, y: GlassShape.BOTTOM - 52, r: 2 },
    { x: 100, y: GlassShape.BOTTOM - 12, r: 2.5 },
  ];
  static readonly RISERS = [
    { x: 84, r: 2 },
    { x: 100, r: 3 },
    { x: 116, r: 2.2 },
    { x: 94, r: 1.6 },
  ];
}

/** The surface: a wave across the glass, leaned by `tilt`, filled down to the base. */
function surfacePath(
  y: number,
  phase: number,
  amplitude: number,
  tilt: number,
) {
  let d = `M ${-GlassShape.WAVE_LENGTH} ${GlassShape.BOTTOM + 20}`;
  for (
    let x = -GlassShape.WAVE_LENGTH;
    x <= GlassShape.W + GlassShape.WAVE_LENGTH;
    x += 6
  ) {
    const wave = Math.sin(
      ((x + phase * GlassShape.WAVE_LENGTH) / GlassShape.WAVE_LENGTH) *
        Math.PI *
        2,
    );
    const lean = (tilt * (x - GlassShape.W / 2)) / 50;
    d += ` L ${x} ${(y + lean + wave * amplitude).toFixed(2)}`;
  }
  return `${d} L ${GlassShape.W + GlassShape.WAVE_LENGTH} ${GlassShape.BOTTOM + 20} Z`;
}

/** `progress` 0–1; past the goal it just stays full. Still except when the level changes, and always with reduce motion. */
export default function WaterGlass({
  progress,
  pourKey,
}: {
  progress: number;
  /** Changes whenever water is added or removed, so the glass sloshes even when it is already full. */
  pourKey: number;
}) {
  const { colors } = useTheme();
  const target = Math.min(Math.max(progress, 0), 1);
  const level = useRef(new Animated.Value(target)).current;
  // 0 at the start of a pour, 1 once the water has settled.
  const pour = useRef(new Animated.Value(1)).current;
  const settled = useRef({ target, pourKey });
  const [shownLevel, setShownLevel] = useState(target);
  const [time, setTime] = useState(1);
  const still = useReduceMotion();

  useEffect(() => {
    const levelId = level.addListener(({ value }) => setShownLevel(value));
    const pourId = pour.addListener(({ value }) => setTime(value));
    return () => {
      level.removeListener(levelId);
      pour.removeListener(pourId);
    };
  }, [level, pour]);

  useEffect(() => {
    // Only water going in or out pours: not opening the sheet, nor the setting changing.
    const last = settled.current;
    const changed = last.target !== target || last.pourKey !== pourKey;
    settled.current = { target, pourKey };
    if (still) {
      level.setValue(target);
      pour.setValue(1);
      return;
    }
    if (!changed) return;
    pour.setValue(0);
    Animated.parallel([
      Animated.timing(level, {
        toValue: target,
        duration: GlassShape.RISE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(pour, {
        toValue: 1,
        duration: GlassShape.SLOSH_MS,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    ]).start();
  }, [target, pourKey, still, level, pour]);

  // Energy fades to zero, so the surface is perfectly flat at rest.
  const energy = Math.pow(1 - time, 1.6);
  const amplitude = energy * GlassShape.MAX_AMPLITUDE;
  const tilt = energy * GlassShape.MAX_TILT * Math.sin(time * Math.PI * 5);
  // Scroll fast at first, then ease to a stop.
  const phase = (1 - Math.pow(1 - time, 3)) * GlassShape.SCROLL_TURNS;

  const surface =
    GlassShape.BOTTOM - shownLevel * (GlassShape.BOTTOM - GlassShape.TOP - 6);
  const hasWater = shownLevel >= 0.02;

  return (
    <Svg
      viewBox={`0 0 ${GlassShape.W} ${GlassShape.H}`}
      width='100%'
      height={170}
      accessibilityRole='image'
      accessibilityLabel={t('shared.waterGlass.glassPercentFull', {
        percent: Math.round(target * 100),
      })}
    >
      <Defs>
        <ClipPath id='glassClip'>
          <Path d={GlassShape.GLASS} />
        </ClipPath>
      </Defs>
      <Path d={GlassShape.GLASS} fill={colors.waterTint} />
      {hasWater ? (
        <>
          <Path
            clipPath='url(#glassClip)'
            d={surfacePath(surface + 5, phase + 0.35, amplitude, tilt * 0.8)}
            fill={colors.waterLight}
          />
          <Path
            clipPath='url(#glassClip)'
            d={surfacePath(surface, phase, amplitude, tilt)}
            fill={colors.waterMid}
          />
          {GlassShape.BUBBLES.map((b, i) => {
            // Bubbles swing with the slosh, lift a little as the water churns, then settle back.
            const x =
              b.x + Math.sin(time * Math.PI * 5 + i * 1.3) * energy * 11;
            const y = b.y - energy * (6 + i * 4);
            // Never above the surface: a bubble only exists in the water.
            if (y - b.r < surface + 4) return null;
            return (
              <Circle key={i} cx={x} cy={y} r={b.r} fill='#fff' opacity={0.5} />
            );
          })}
          {GlassShape.RISERS.map((b, i) => {
            // Extra bubbles that only appear while pouring, streaming up from the base.
            const rise = Math.min(1, time * 1.4 + i * 0.18);
            const y =
              GlassShape.BOTTOM -
              14 -
              rise * (GlassShape.BOTTOM - 14 - surface - 8);
            const x = b.x + Math.sin(time * Math.PI * 6 + i * 2) * 6 * energy;
            if (y < surface + 6 || energy < 0.03) return null;
            return (
              <Circle
                key={`r${i}`}
                cx={x}
                cy={y}
                r={b.r}
                fill='#fff'
                opacity={0.55 * Math.min(1, energy * 2)}
              />
            );
          })}
        </>
      ) : null}
      <Path
        d={GlassShape.GLASS}
        fill='none'
        stroke={colors.waterLight}
        strokeWidth={3}
      />
    </Svg>
  );
}
