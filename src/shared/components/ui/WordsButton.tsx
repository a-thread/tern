import React from 'react';
import { Pressable } from 'react-native';

/**
 * A row's words as the screen reader's button, for a row that also holds one. Touches pass through
 * to the row itself, which keeps its ripple edge to edge.
 */
export function WordsButton({
  onPress,
  accessibilityLabel,
  children,
}: {
  onPress: () => void;
  accessibilityLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      style={{ flex: 1 }}
      pointerEvents='none'
      onPress={onPress}
      // VoiceOver would otherwise tap the screen, which these words no longer take.
      onAccessibilityTap={onPress}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
    >
      {children}
    </Pressable>
  );
}
