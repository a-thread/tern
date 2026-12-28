import React from 'react';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import type { SettingsStackParamList } from '../../navigation/types';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { StreakReminderRows } from '../components/StreakReminderRows/StreakReminderRows';
import { MealReminderRows } from '../components/MealReminderRows/MealReminderRows';
import { EatReminderRows } from '../components/EatReminderRows/EatReminderRows';
import { WeightReminderRows } from '../components/WeightReminderRows/WeightReminderRows';
import { WaterReminderRows } from '../components/WaterReminderRows/WaterReminderRows';
import { MoodReminderRows } from '../components/MoodReminderRows/MoodReminderRows';
import { useSettingsNavigation } from '../../navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

type Section = keyof Pick<
  SettingsStackParamList,
  'FoodSettings' | 'WeightSettings' | 'WaterSettings' | 'MoodSettings'
>;

/** The same rows as each feature's page. */
export default function RemindersSettingsScreen() {
  const navigation = useSettingsNavigation();
  const { settings } = useSettings();

  const off = (what: string, section: Section) => (
    <Row
      title={t('settings.remindersSettings.isntTracked', { what })}
      sub={t('settings.remindersSettings.turnItOnTo')}
      chevron
      onPress={() => navigation.navigate(section)}
    />
  );

  return (
    <SettingsPage title={t('settings.remindersSettings.reminders')}>
      <GroupLabel>{t('settings.remindersSettings.streak')}</GroupLabel>
      <Group>
        <StreakReminderRows />
      </Group>

      <GroupLabel>{t('settings.remindersSettings.meals')}</GroupLabel>
      <Group>
        {/* Without food tracking there's nothing to log, but a reminder to eat still helps. */}
        {settings.trackFood ? <MealReminderRows /> : <EatReminderRows />}
      </Group>

      <GroupLabel>{t('settings.remindersSettings.weighIn')}</GroupLabel>
      <Group>
        {settings.trackWeight ? (
          <WeightReminderRows />
        ) : (
          off(t('settings.remindersSettings.weight'), 'WeightSettings')
        )}
      </Group>

      <GroupLabel>{t('settings.remindersSettings.water')}</GroupLabel>
      <Group>
        {settings.trackWater ? (
          <WaterReminderRows />
        ) : (
          off(t('settings.remindersSettings.water'), 'WaterSettings')
        )}
      </Group>

      <GroupLabel>{t('settings.remindersSettings.moodCheckIn')}</GroupLabel>
      <Group>
        {settings.trackMood ? (
          <MoodReminderRows />
        ) : (
          off(t('settings.remindersSettings.moodAndStress'), 'MoodSettings')
        )}
      </Group>

      <FootNote>{t('settings.remindersSettings.aReminderStaysQuiet')}</FootNote>
    </SettingsPage>
  );
}
