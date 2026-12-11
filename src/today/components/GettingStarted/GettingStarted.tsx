import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, Icon, IconBadge, Row } from '@shared/components/ui';
import { healthAppName } from '@shared/utils/healthApp';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { HealthAppState } from '@/domain/health/models/healthAppState';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { startItems, StartItem } from '../../models/gettingStarted';
import { t } from '@shared/i18n/i18n';

/** Rows tick off from what really happened. Pays no waypoints. */
export function GettingStarted() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useRootNavigation();
  const { settings, updateSettings } = useSettings();
  const { onboarding } = settings;
  const { isToday } = useViewedDay();
  const { healthApp, stepsReadable } = useActivity();

  if (!onboarding.wizardDone || onboarding.checklistHidden || !isToday)
    return null;
  const rows = startItems({
    // A missing Health Connect still counts: the step offers to install it.
    healthAvailable: healthApp !== HealthAppState.Unavailable,
    healthConnected: stepsReadable,
    // The starting goal is a real one and the wizard shows it, so it's set once the wizard is done.
    stepGoalSet: onboarding.wizardDone,
    remindersOn: onboarding.notificationsAsked,
  });
  const done = rows.filter((r) => r.done).length;
  if (done === rows.length) return null;

  const hide = () =>
    updateSettings({ onboarding: { ...onboarding, checklistHidden: true } });

  const open = (item: StartItem) => {
    switch (item) {
      case StartItem.ConnectHealth:
        return navigation.navigate('Settings', { screen: 'HealthData' });
      case StartItem.StepGoal:
        return navigation.navigate('Settings', { screen: 'StepGoal' });
      case StartItem.Reminders:
        // Opening reminders is choosing them: the phone may ask to send them from here on.
        updateSettings({
          onboarding: { ...onboarding, notificationsAsked: true },
        });
        return navigation.navigate('Settings', { screen: 'RemindersSettings' });
    }
  };

  const title: Record<StartItem, string> = {
    [StartItem.ConnectHealth]:
      healthApp === HealthAppState.NotInstalled
        ? t('today.gettingStarted.install', { healthAppName: healthAppName() })
        : healthApp === HealthAppState.NeedsUpdate
          ? t('today.gettingStarted.update', {
              healthAppName: healthAppName(),
            })
          : t('today.gettingStarted.connect', {
              healthAppName: healthAppName(),
            }),
    [StartItem.StepGoal]: t('today.gettingStarted.setYourStepGoal'),
    [StartItem.Reminders]: t('today.gettingStarted.reviewReminders'),
  };

  return (
    <View style={s.wrap}>
      <View style={s.head}>
        <Text style={s.heading} accessibilityRole='header'>
          {t('today.gettingStarted.gettingStarted')}{' '}
          <Text style={s.count}>
            {t('today.gettingStarted.ofDone', { done, total: rows.length })}
          </Text>
        </Text>
        <Pressable
          onPress={hide}
          hitSlop={10}
          accessibilityRole='button'
          accessibilityLabel={t('today.gettingStarted.hideGettingStarted')}
        >
          <Icon name='close' size={18} color={colors.ink3} />
        </Pressable>
      </View>
      <Group>
        {rows.map(({ item, done: isDone }) => (
          <Row
            key={item}
            title={title[item]}
            icon={
              isDone ? (
                <IconBadge bg={colors.kelpTint}>
                  <Icon name='check' size={16} color={colors.kelp} />
                </IconBadge>
              ) : (
                <View style={s.todo} />
              )
            }
            chevron={!isDone}
            onPress={isDone ? undefined : () => open(item)}
          />
        ))}
      </Group>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    wrap: { marginTop: space.lg },
    head: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 7,
      marginHorizontal: space.xs + 2,
    },
    heading: typography.heading,
    count: { fontFamily: font.body, fontSize: 12.5, color: colors.ink2 },
    todo: {
      width: 28,
      height: 28,
      borderRadius: radius.sm,
      borderWidth: 1.5,
      borderColor: colors.dove,
    },
  }),
);
