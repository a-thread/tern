import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { StepGoalRow } from './components/StepGoalRow/StepGoalRow';
import { RestDaysRow } from './components/RestDaysRow/RestDaysRow';
import { StreakReminderRows } from '../components/StreakReminderRows/StreakReminderRows';
import { MovementSettingsRows } from './components/MovementSettingsRows/MovementSettingsRows';
import { useSettingsNavigation } from '../../navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/** Settings › Steps and activity: the step goal, rest days, movement, and the streak alert. */
export default function ActivitySettingsScreen() {
  const navigation = useSettingsNavigation();
  return (
    <SettingsPage title={t('settings.activitySettings.stepsAndActivity')}>
      <GroupLabel>{t('settings.activitySettings.steps')}</GroupLabel>
      <Group>
        <StepGoalRow onPress={() => navigation.navigate('StepGoal')} />
        <RestDaysRow onPress={() => navigation.navigate('RestDays')} />
      </Group>

      <GroupLabel>{t('settings.activitySettings.movement')}</GroupLabel>
      <Group>
        <MovementSettingsRows />
      </Group>

      <GroupLabel>{t('settings.activitySettings.reminder')}</GroupLabel>
      <Group>
        <StreakReminderRows />
      </Group>
    </SettingsPage>
  );
}
