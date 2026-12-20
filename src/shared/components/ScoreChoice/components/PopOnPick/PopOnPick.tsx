import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { usePickPop } from '../../hooks/usePickPop';
import { PickBurst } from '@shared/components/PickBurst/PickBurst';
import type { BurstLook } from '@shared/components/PickBurst/models/burstLook';

/** One choice's tile: it bounces and throws sparkles when it's picked. */
export function PopOnPick({
  picked,
  enabled,
  color,
  look,
  flat,
  style,
  children,
}: {
  picked: boolean;
  enabled: boolean;
  /** The sparkles' color. */
  color: string;
  look: BurstLook;
  flat: boolean;
  style: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const { scale, burst } = usePickPop(picked, enabled);
  return (
    <>
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
      {burst > 0 ? (
        <PickBurst key={burst} color={color} look={look} flat={flat} />
      ) : null}
    </>
  );
}
