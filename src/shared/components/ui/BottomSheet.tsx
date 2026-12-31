import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type EasingFunction,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '../../theme';
import { themedStyles } from '../../theme/useTheme';
import { t } from '../../i18n/i18n';
import { useReduceMotion } from '../../hooks/useReduceMotion';

class SheetTiming {
  static readonly FADE_IN_MS = 180;
  static readonly SLIDE_IN_MS = 280;
  static readonly SLIDE_OUT_MS = 200;
  static readonly FADE_OUT_MS = 160;
}

/**
 * Custom animation: the built-in "slide" modal drags the dimming up with the sheet. With reduce
 * motion, the sheet fades with the dimming instead.
 */
export function BottomSheet({
  visible,
  onClose,
  onHidden,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  /** Called once the close animation has finished and the modal is gone. */
  onHidden?: () => void;
  children: React.ReactNode;
}) {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Stays mounted through the exit animation, then lets the modal go.
  const [mounted, setMounted] = useState(visible);
  const fade = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(0)).current;
  const onHiddenRef = useRef(onHidden);
  onHiddenRef.current = onHidden;
  const still = useReduceMotion();
  // Read when a sheet opens or closes; the setting changing must not replay either.
  const stillRef = useRef(still);
  stillRef.current = still;

  useEffect(() => {
    const still = stillRef.current;
    const move = (toValue: number, duration: number, easing: EasingFunction) =>
      Animated.timing(slide, {
        toValue,
        duration: still ? 0 : duration,
        easing,
        useNativeDriver: true,
      });
    const dim = (toValue: number, duration: number, easing: EasingFunction) =>
      Animated.timing(fade, {
        toValue,
        duration,
        easing,
        useNativeDriver: true,
      });
    if (visible) {
      setMounted(true);
      const dimIn = dim(1, SheetTiming.FADE_IN_MS, Easing.out(Easing.quad));
      const slideIn = move(
        1,
        SheetTiming.SLIDE_IN_MS,
        Easing.out(Easing.cubic),
      );
      Animated.sequence(still ? [slideIn, dimIn] : [dimIn, slideIn]).start();
    } else {
      const dimOut = dim(0, SheetTiming.FADE_OUT_MS, Easing.in(Easing.quad));
      const slideOut = move(
        0,
        SheetTiming.SLIDE_OUT_MS,
        Easing.in(Easing.cubic),
      );
      Animated.sequence(still ? [dimOut, slideOut] : [slideOut, dimOut]).start(
        ({ finished }) => {
          if (!finished) return;
          setMounted(false);
          onHiddenRef.current?.();
        },
      );
    }
  }, [visible, fade, slide]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType='none'
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, s.scrim, { opacity: fade }]}
      >
        <Pressable
          accessibilityRole='button'
          style={{ flex: 1 }}
          onPress={onClose}
          accessibilityLabel={t('shared.bottomSheet.close')}
        />
      </Animated.View>
      <KeyboardAvoidingView
        style={s.anchor}
        pointerEvents='box-none'
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View
          style={[
            s.sheet,
            { paddingBottom: insets.bottom + space.lg },
            still && { opacity: fade },
            {
              transform: [
                {
                  translateY: slide.interpolate({
                    inputRange: [0, 1],
                    outputRange: [height, 0],
                  }),
                },
              ],
            },
          ]}
        >
          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    scrim: { backgroundColor: colors.sheetScrim },
    anchor: { flex: 1, justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: space.lg,
    },
  }),
);
