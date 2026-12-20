import React from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { usePickPop } from '../../hooks/usePickPop';
import { PickBurst } from './components/PickBurst/PickBurst';

/** One choice's tile: it bounces and throws sparkles when it's picked. */
export function PopOnPick({
  picked,
  enabled,
  color,
  flat,
  style,
  children,
}: {
  picked: boolean;
  enabled: boolean;
  /** The sparkles' color. */
  color: string;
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
      {burst > 0 ? <PickBurst key={burst} color={color} flat={flat} /> : null}
    </>
  );
}
