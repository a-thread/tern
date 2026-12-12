import React from 'react';

import { FootNote, Group, GroupLabel, ToggleRow } from '@shared/components/ui';
import { space } from '@shared/theme';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage';
import { CalorieTargetsRow } from './components/CalorieTargetsRow';
import { FoodDisplayRow } from './components/FoodDisplayRow';
import { MealCheckInToggleRow } from '@shared/components/MealCheckInToggleRow/MealCheckInToggleRow';
import { MealReminderRows } from '../components/MealReminderRows';
import { EatReminderRows } from '../components/EatReminderRows';
import { useSettingsNavigation } from '../../navigation/useAppNavigation';
import { QuietHoursNote } from '../components/QuietHoursNote';
import { ReminderKey } from '../../domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';

export default function FoodSettingsScreen() {
  const navigation = useSettingsNavigation();
  const { settings, updateSettings } = useSettings();
  return (
    <SettingsPage title={t('settings.foodSettings.food')}>
      <Group>
        <ToggleRow
          title={t('settings.foodSettings.trackFood')}
          sub={t('settings.foodSettings.theFoodTabMeals')}
          on={settings.trackFood}
          onToggle={(v) => updateSettings({ trackFood: v })}
        />
      </Group>
      {settings.trackFood ? null : (
        <>
          <FootNote>{t('settings.foodSettings.mealsYouveLoggedAre')}</FootNote>

          <GroupLabel>{t('settings.foodSettings.reminders')}</GroupLabel>
          <Group>
            <EatReminderRows />
          </Group>
          <FootNote>{t('settings.foodSettings.justANudgeSo')}</FootNote>
          <QuietHoursNote keys={[ReminderKey.Eat]} />
        </>
      )}

      {settings.trackFood ? (
        <>
          {/* No label between this and the switch above, so space keeps them two cards. */}
          <Group style={{ marginTop: space.lg }}>
            <CalorieTargetsRow onPress={() => navigation.navigate('Targets')} />
            <FoodDisplayRow
              onPress={() => navigation.navigate('FoodDisplay')}
            />
          </Group>

          <GroupLabel>{t('settings.foodSettings.afterMeals')}</GroupLabel>
          <Group>
            <MealCheckInToggleRow />
          </Group>
          <FootNote>{t('settings.foodSettings.eachMealOnThe')}</FootNote>

          <GroupLabel>{t('settings.foodSettings.digestion')}</GroupLabel>
          <Group>
            <ToggleRow
              title={t('settings.foodSettings.trackDigestion')}
              sub={t('settings.foodSettings.rateEachOne')}
              on={settings.trackDigestion}
              onToggle={(v) => updateSettings({ trackDigestion: v })}
            />
          </Group>
          <FootNote>{t('settings.foodSettings.digestionNote')}</FootNote>

          <GroupLabel>{t('settings.foodSettings.reminders')}</GroupLabel>
          <Group>
            <MealReminderRows />
          </Group>
          <QuietHoursNote keys={[ReminderKey.Meals]} />
        </>
      ) : null}
    </SettingsPage>
  );
}
