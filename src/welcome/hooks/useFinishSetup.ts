import { useCallback } from 'react';
import { useSettings } from '@/domain/settings/SettingsContext';
import { remindersOff } from '@/domain/settings/models/reminderPlan';

/**
 * Ends setup, which drops the wizard's route so the app lands on Today. Without
 * `askNotifications`, reminders are turned off so Settings never shows ones that can't fire.
 */
export function useFinishSetup() {
  const { settings, updateSettings } = useSettings();
  return useCallback(
    (askNotifications = false) =>
      updateSettings({
        ...(askNotifications || settings.onboarding.notificationsAsked
          ? {}
          : { reminders: remindersOff(settings.reminders) }),
        onboarding: {
          ...settings.onboarding,
          wizardDone: true,
          notificationsAsked:
            settings.onboarding.notificationsAsked || askNotifications,
        },
      }),
    [settings.onboarding, settings.reminders, updateSettings],
  );
}
