import { useCallback } from 'react';
import { useSettings } from '../../domain/settings/SettingsContext';
import { Onboarding } from '../../domain/settings/models/onboarding';
import { remindersOff } from '../../domain/settings/models/reminderConfig';

/** Ends setup and routes to Today. */
export function useFinishSetup() {
  const { settings, updateSettings } = useSettings();
  return useCallback(
    (askNotifications = false, returning = false) =>
      updateSettings({
        ...(askNotifications || settings.onboarding.notificationsAsked
          ? {}
          : { reminders: remindersOff(settings.reminders) }),
        onboarding: {
          ...settings.onboarding,
          ...(returning
            ? {
                tipsSeen: Onboarding.DONE.tipsSeen,
                checklistHidden: true,
                accountOffered: true,
              }
            : {}),
          wizardDone: true,
          notificationsAsked:
            settings.onboarding.notificationsAsked || askNotifications,
        },
      }),
    [settings.onboarding, settings.reminders, updateSettings],
  );
}
