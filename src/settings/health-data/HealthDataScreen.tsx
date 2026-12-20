import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Platform,
  Linking,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useDayKey } from '@shared/hooks/useDayKey';
import { healthAccessPath, healthAppName } from '@shared/utils/healthApp';
import {
  Group,
  GroupLabel,
  IconBadge,
  FootNote,
  PushHeader,
  Row,
  Icon,
} from '@shared/components/ui';
import { useSettingsNavigation } from '../../navigation/useAppNavigation';
import {
  useActivity,
  useLastSynced,
} from '../../domain/activity/ActivityContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { HealthAppState } from '../../domain/health/models/healthAppState';
import { useMovement } from '../../domain/movement/MovementContext';
import { useSleep } from '../../domain/sleep/SleepContext';
import { isFromHealthApp } from '../../domain/movement/models/movementEntry';
import {
  healthRowState,
  healthSummaryAction,
  HealthRowState,
  HealthSummaryAction,
  weekStepsAverage,
  weekDayCount,
} from './models/healthRows';
import { HealthTypeRow } from './components/HealthTypeRow/HealthTypeRow';
import {
  sleepSub,
  statusLine,
  stepsSub,
  unavailableNote,
  workoutsSub,
} from './models/healthCopy';
import { useHealthDataActions } from './hooks/useHealthDataActions';
import { t } from '@shared/i18n/i18n';

export default function HealthDataScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useSettingsNavigation();
  const insets = useSafeAreaInsets();
  const today = useDayKey();
  const { settings, updateSettings } = useSettings();
  const hd = settings.healthData;
  const movement = useMovement();
  const activity = useActivity();
  const lastSynced = useLastSynced();
  const healthApp = healthAppName();
  const app = activity.healthApp;

  const stepsRow = healthRowState(hd.readSteps, activity.status);
  const workoutsShown = movement.workoutsAvailable;
  const workoutsRow =
    settings.trackMovement && workoutsShown
      ? healthRowState(hd.readWorkouts, movement.workoutsAccess)
      : HealthRowState.Off;
  const sleep = useSleep();
  const sleepRow = sleep.available
    ? healthRowState(hd.readSleep, sleep.access)
    : HealthRowState.Off;
  const rows = [stepsRow, workoutsRow, sleepRow];
  const reading = rows.includes(HealthRowState.Reading);
  const action = healthSummaryAction(app, rows);
  const {
    busy,
    refused,
    openHealthSettings,
    syncNow,
    connectWaiting,
    allowSteps,
    allowWorkouts,
    switchStepsOn,
    switchWorkoutsOn,
    allowSleep,
    switchSleepOn,
  } = useHealthDataActions(stepsRow, workoutsRow, sleepRow);

  const stepsAverage = weekStepsAverage(activity.healthStepsByDay, today);
  const stepsToday = activity.healthStepsByDay[today] ?? 0;
  // Nothing in the past week but steps today means a new phone, not a refusal.
  const noSteps = stepsAverage === null && stepsToday === 0;
  const workoutDays = useMemo(
    () =>
      movement.entries
        .filter((e) => isFromHealthApp(e.source))
        .map((e) => e.day),
    [movement.entries],
  );
  const workoutCount = weekDayCount(workoutDays, today);
  const sleepCount = weekDayCount(Object.keys(sleep.readNights), today);

  const patchHealthData = (patch: Partial<typeof hd>) =>
    updateSettings({ healthData: { ...hd, ...patch } });

  // Once a request comes back refused, the health app may not ask again: send people there instead.
  const askOrOpen = (wasRefused: boolean, ask: () => void) =>
    wasRefused
      ? {
          label: t('settings.healthData.openApp', { healthApp }),
          onPress: openHealthSettings,
        }
      : { label: t('settings.healthData.allowAccess'), onPress: ask };

  const status = statusLine({
    ready: activity.ready,
    app,
    action,
    reading,
    lastSynced,
    healthApp,
  });
  const note = unavailableNote({
    ready: activity.ready,
    app,
    trackMovement: settings.trackMovement,
    healthApp,
  });

  let summaryButton: {
    label: string;
    a11y: string;
    onPress: () => void;
  } | null = null;
  if (action === HealthSummaryAction.Connect) {
    summaryButton = {
      label: t('settings.healthData.connectButton'),
      a11y: t('settings.healthData.connect', { healthApp }),
      onPress: connectWaiting,
    };
  } else if (action === HealthSummaryAction.Install) {
    summaryButton = {
      label: t('settings.healthData.install'),
      a11y: t('settings.healthData.installApp', { healthApp }),
      onPress: activity.openHealthStore,
    };
  } else if (action === HealthSummaryAction.Update) {
    summaryButton = {
      label: t('settings.healthData.update'),
      a11y: t('settings.healthData.updateApp', { healthApp }),
      onPress: activity.openHealthStore,
    };
  }

  const stepsAction = () => {
    if (stepsRow === HealthRowState.NeedsPermission)
      return askOrOpen(refused.steps, allowSteps);
    if (stepsRow === HealthRowState.Reading && noSteps && Platform.OS === 'ios')
      return {
        label: t('settings.healthData.openSettings'),
        onPress: () => Linking.openSettings(),
      };
    return undefined;
  };
  const workoutsAction = () => {
    if (!settings.trackMovement)
      return {
        label: t('settings.healthData.turnOnMovement'),
        onPress: () => navigation.navigate('ActivitySettings'),
      };
    if (workoutsRow === HealthRowState.NeedsPermission)
      return askOrOpen(refused.workouts, allowWorkouts);
    return undefined;
  };
  const sleepAction = () =>
    sleepRow === HealthRowState.NeedsPermission
      ? askOrOpen(refused.sleep, allowSleep)
      : undefined;

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.healthData.healthData')}
        backLabel={t('settings.healthData.settings')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.summaryCard}>
          <IconBadge bg={colors.doneTint}>
            <Icon name='heart-pulse' size={19} color={colors.done} />
          </IconBadge>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>{healthApp}</Text>
            <Text style={s.rowSub}>{status}</Text>
          </View>
          {summaryButton ? (
            <Pressable
              onPress={summaryButton.onPress}
              disabled={busy}
              hitSlop={8}
              style={s.button}
              accessibilityRole='button'
              accessibilityLabel={summaryButton.a11y}
            >
              <Text style={s.buttonText}>{summaryButton.label}</Text>
            </Pressable>
          ) : null}
        </View>

        {activity.ready && app === HealthAppState.Ready && (
          <>
            <GroupLabel>{t('settings.healthData.whatTernReads')}</GroupLabel>
            <Group>
              <HealthTypeRow
                title={t('settings.healthData.steps')}
                sub={stepsSub({
                  row: stepsRow,
                  average: stepsAverage,
                  today: stepsToday,
                  noSteps,
                  healthApp,
                })}
                on={hd.readSteps}
                onToggle={(v) => {
                  patchHealthData({ readSteps: v });
                  if (v && activity.status === HealthAccess.NeedsPermission)
                    switchStepsOn();
                }}
                action={stepsAction()}
              />
              {workoutsShown ? (
                <HealthTypeRow
                  title={t('settings.healthData.workouts')}
                  sub={workoutsSub({
                    trackMovement: settings.trackMovement,
                    row: workoutsRow,
                    count: workoutCount,
                  })}
                  on={settings.trackMovement ? hd.readWorkouts : undefined}
                  onToggle={(v) => {
                    patchHealthData({ readWorkouts: v });
                    // connect() checks access afresh, so a permission removed elsewhere is asked for again.
                    if (v) switchWorkoutsOn();
                  }}
                  action={workoutsAction()}
                />
              ) : null}
              {sleep.available ? (
                <HealthTypeRow
                  title={t('settings.healthData.sleep')}
                  sub={sleepSub({
                    row: sleepRow,
                    readError: sleep.readError,
                    count: sleepCount,
                  })}
                  on={hd.readSleep}
                  onToggle={(v) => {
                    patchHealthData({ readSleep: v });
                    if (v) switchSleepOn();
                  }}
                  action={sleepAction()}
                />
              ) : null}
            </Group>

            {reading ? (
              <Group style={{ marginTop: space.md }}>
                <Row
                  title={t('settings.healthData.syncNow')}
                  onPress={syncNow}
                />
              </Group>
            ) : null}
          </>
        )}

        {note !== null && <FootNote>{note}</FootNote>}

        {reading ? (
          <FootNote>
            {t('settings.healthData.ternOnlyReadsYour', {
              healthAccessPath: healthAccessPath(),
            })}
          </FootNote>
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    summaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      marginTop: 6,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2 },
    button: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.md,
      paddingHorizontal: space.md,
      paddingVertical: 7,
    },
    buttonText: { ...typography.rowTitle, color: colors.onAction },
  }),
);
