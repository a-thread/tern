import React from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';

import { SlideUpOverlay } from '@/auth/components/SlideUpOverlay/SlideUpOverlay';

/**
 * Over the app, not in place of it, so closing returns where you were. On iOS a root `Modal`
 * can't present over a native sheet (Settings, a ternary) and fails silently, so it's a
 * full-window overlay there instead; Android keeps the `Modal` for its back button.
 */
export function SignInOver({
  open,
  onClose,
  screens,
  children,
}: {
  open: boolean;
  onClose: () => void;
  screens: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View style={s.fill}>
      <View
        style={s.fill}
        importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={open}
      >
        {children}
      </View>
      {Platform.OS === 'ios' ? (
        <SlideUpOverlay open={open}>{screens}</SlideUpOverlay>
      ) : (
        <Modal
          visible={open}
          animationType='slide'
          presentationStyle='fullScreen'
          // Edge to edge on Android, as the app is, so the screens' safe-area insets still fit.
          statusBarTranslucent
          navigationBarTranslucent
          onRequestClose={onClose}
        >
          {open ? screens : null}
        </Modal>
      )}
    </View>
  );
}

const s = StyleSheet.create({ fill: { flex: 1 } });
