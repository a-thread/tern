import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';

import { colors } from '@shared/theme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';

/** About as long as iOS's own sheet slide. */
const SLIDE_MS = 350;

/**
 * Slides up over the whole window, native sheets included, and back down when closed. For
 * iOS, where a root `Modal` can't present over a sheet.
 */
export function SlideUpOverlay({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  const { height } = useWindowDimensions();
  const still = useReduceMotion();
  const [shown, setShown] = useState(open);
  const y = useRef(new Animated.Value(open ? 0 : height)).current;

  useEffect(() => {
    if (open) setShown(true);
    const to = open ? 0 : height;
    if (still) {
      y.setValue(to);
      if (!open) setShown(false);
      return;
    }
    const slide = Animated.timing(y, {
      toValue: to,
      duration: SLIDE_MS,
      easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    slide.start(({ finished }) => {
      if (finished && !open) setShown(false);
    });
    return () => slide.stop();
  }, [open, height, still, y]);

  if (!shown) return null;
  return (
    <FullWindowOverlay unstable_accessibilityContainerViewIsModal={open}>
      <Animated.View
        style={[s.sheet, { transform: [{ translateY: y }] }]}
        pointerEvents={open ? 'auto' : 'none'}
      >
        {children}
      </Animated.View>
    </FullWindowOverlay>
  );
}

const s = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: colors.paper },
});
