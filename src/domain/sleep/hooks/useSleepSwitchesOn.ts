import { useEffect } from 'react';

import { useSettings } from '../../settings/SettingsContext';

/**
 * Ring and watch owners never have to find the switch: once the health app holds nights, sleep
 * tracking switches on, unless it was ever switched on or off before.
 */
export function useSleepSwitchesOn(found: boolean) {
  const { settings, updateSettings, ready } = useSettings();
  useEffect(() => {
    if (!ready || settings.sleepDecided || !found) return;
    updateSettings({ trackSleep: true, sleepDecided: true });
  }, [ready, settings.sleepDecided, found, updateSettings]);
}
