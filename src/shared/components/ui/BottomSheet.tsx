import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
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

class SheetTiming {
  static readonly FADE_IN_MS = 180;
  static readonly SLIDE_IN_MS = 280;
  static readonly SLIDE_OUT_MS = 200;
  static readonly FADE_OUT_MS = 160;
}

/** Custom animation: the built-in "slide" modal drags the dimming up with the sheet. */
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

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.sequence([
        Animated.timing(fade, {
          toValue: 1,
          duration: SheetTiming.FADE_IN_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(slide, {
          toValue: 1,
          duration: SheetTiming.SLIDE_IN_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.sequence([
        Animated.timing(slide, {
          toValue: 0,
          duration: SheetTiming.SLIDE_OUT_MS,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          toValue: 0,
          duration: SheetTiming.FADE_OUT_MS,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished) return;
        setMounted(false);
        onHiddenRef.current?.();
      });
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
    scrim: { backgroundColor: 'rgba(43,38,34,0.35)' },
    anchor: { flex: 1, justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: space.lg,
    },
  }),
);
