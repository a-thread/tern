import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * VoiceOver reads `message`. iOS only: Android does that for a view with
 * `accessibilityLiveRegion`, which the caller sets too.
 */
export function announce(message: string): void {
  // Queued, so it isn't cut off by the button just pressed being read.
  if (Platform.OS === 'ios')
    AccessibilityInfo.announceForAccessibilityWithOptions(message, {
      queue: true,
    });
}

/** Announces `message` when it appears or changes. */
export function useAnnounce(message: string | null | undefined): void {
  useEffect(() => {
    if (message) announce(message);
  }, [message]);
}
