import { useEffect } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

/**
 * VoiceOver reads `message` when it appears. iOS only: Android does that for a view with
 * `accessibilityLiveRegion`, which the caller sets too.
 */
export function useAnnounce(message: string | null | undefined): void {
  useEffect(() => {
    // Queued, so it isn't cut off by the button just pressed being read.
    if (message && Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibilityWithOptions(message, {
        queue: true,
      });
  }, [message]);
}
