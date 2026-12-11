import React, { useMemo, useState } from 'react';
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
import { useToast } from '@shared/state/ToastContext';
import { useDayKey } from '@shared/hooks/useDayKey';
import { healthAccessPath, healthAppName } from '@shared/utils/healthApp';
import { formatNumber } from '@shared/i18n/formatNumber';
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
import { formatLoggedAt } from '../../domain/weight/models/weightEntry';
import {
  useActivity,
  useLastSynced,
} from '../../domain/activity/ActivityContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { HealthAppState } from '../../domain/health/models/healthAppState';
import { useMovement } from '../../domain/movement/MovementContext';
import { isFromHealthApp } from '../../domain/movement/models/movementEntry';
import {
  healthRowState,
  healthSummaryAction,
  HealthRowState,
  HealthSummaryAction,
  weekStepsAverage,
  weekWorkoutCount,
} from './models/healthRows';
import { HealthTypeRow } from './components/HealthTypeRow/HealthTypeRow';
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
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const healthApp = healthAppName();
  const app = activity.healthApp;

  const stepsRow = healthRowState(hd.readSteps, activity.status);
  const workoutsShown = movement.workoutsAvailable;
  const workoutsRow =
    settings.trackMovement && workoutsShown
      ? healthRowState(hd.readWorkouts, movement.workoutsAccess)
      : HealthRowState.Off;
  const rows = [stepsRow, workoutsRow];
  const reading = rows.includes(HealthRowState.Reading);
  const action = healthSummaryAction(app, rows);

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
  const workoutCount = weekWorkoutCount(workoutDays, today);

  const patchHealthData = (patch: Partial<typeof hd>) =>
    updateSettings({ healthData: { ...hd, ...patch } });

  const syncNow = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const [steps, workoutsRead] = await Promise.all([
        activity.refresh(),
        workoutsRow === HealthRowState.Off
          ? Promise.resolve(true)
          : movement.syncWorkouts(),
      ]);
      // Only the switched-on types count, so a Steps switch left off can't make it say "not connected".
      const stepsOn = stepsRow !== HealthRowState.Off;
      toast.show(
        (stepsOn && steps === 'failed') || !workoutsRead
          ? t('settings.healthData.couldntSync')
          : stepsOn && steps !== HealthAccess.Connected
            ? t('settings.healthData.notConnectedYet')
            : t('settings.healthData.synced'),
      );
    } finally {
      setBusy(false);
    }
  };

  // One permission request at a time: a second while a sheet is open can be refused or shown twice.
  const guarded = (ask: () => Promise<void>) => async () => {
    if (busy) return;
    setBusy(true);
    try {
      await ask();
    } finally {
      setBusy(false);
    }
  };
  const allowSteps = guarded(async () => {
    if ((await activity.connect()) !== HealthAccess.Connected)
      toast.show(t('settings.healthData.allowSteps', { healthApp }));
  });
  const allowWorkouts = guarded(async () => {
    if (!(await movement.connectWorkouts()))
      toast.show(t('settings.healthData.allowTernToRead2', { healthApp }));
  });

  // Asks only for the switched-on types still waiting, each on its own, so one refusal can't skip the other.
  const connectWaiting = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const steps =
        stepsRow !== HealthRowState.NeedsPermission ||
        (await activity.connect()) === HealthAccess.Connected;
      const workouts =
        workoutsRow !== HealthRowState.NeedsPermission ||
        (await movement.connectWorkouts());
      toast.show(
        !steps
          ? t('settings.healthData.allowSteps', { healthApp })
          : !workouts
            ? t('settings.healthData.allowTernToRead2', { healthApp })
            : t('shared.useConnectHealth.isConnected', { healthApp }),
      );
    } catch (e) {
      console.warn(`Could not connect ${healthApp}`, e);
      toast.show(
        t('shared.useConnectHealth.couldntConnectPleaseTry', { healthApp }),
      );
    } finally {
      setBusy(false);
    }
  };

  const statusLine = !activity.ready
    ? ''
    : app === HealthAppState.NotInstalled
      ? t('settings.healthData.notInstalled', { healthApp })
      : app === HealthAppState.NeedsUpdate
        ? t('settings.healthData.needsUpdate', { healthApp })
        : app !== HealthAppState.Ready
          ? t('settings.healthData.notAvailableOnThis')
          : action === HealthSummaryAction.Connect
            ? t('settings.healthData.notConnected')
            : !reading
              ? t('settings.settingsSummary.notReadingAnything')
              : lastSynced
                ? t('settings.healthData.lastSynced', {
                    loggedAt: formatLoggedAt(lastSynced.toISOString()),
                  })
                : t('settings.healthData.connected');

  const summaryButton =
    action === HealthSummaryAction.Connect
      ? {
          label: t('settings.healthData.connectButton'),
          a11y: t('settings.healthData.connect', { healthApp }),
          onPress: connectWaiting,
        }
      : action === HealthSummaryAction.Install ||
          action === HealthSummaryAction.Update
        ? {
            label:
              action === HealthSummaryAction.Install
                ? t('settings.healthData.install')
                : t('settings.healthData.update'),
            a11y:
              action === HealthSummaryAction.Install
                ? t('settings.healthData.installApp', { healthApp })
                : t('settings.healthData.updateApp', { healthApp }),
            onPress: activity.openHealthStore,
          }
        : null;

  const stepsSub =
    stepsRow === HealthRowState.Off
      ? t('settings.healthData.stepsOff')
      : stepsRow === HealthRowState.NeedsPermission
        ? t('settings.healthData.needsPermission')
        : stepsAverage !== null
          ? t('settings.healthData.stepsWeek', {
              steps: formatNumber(stepsAverage),
            })
          : !noSteps
            ? t('settings.healthData.stepsToday', {
                steps: formatNumber(stepsToday),
              })
            : Platform.OS === 'ios'
              ? t('settings.healthData.noStepsWeekIos', {
                  healthAccessPath: healthAccessPath(),
                })
              : t('settings.healthData.noStepsWeek', { healthApp });

  const workoutsSub = !settings.trackMovement
    ? t('settings.healthData.workoutsNeedMovement')
    : workoutsRow === HealthRowState.Off
      ? t('settings.healthData.workoutsOff')
      : workoutsRow === HealthRowState.NeedsPermission
        ? t('settings.healthData.needsPermission')
        : workoutCount > 0
          ? t('settings.healthData.workoutsWeek', { count: workoutCount })
          : t('settings.healthData.noWorkoutsWeek');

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
            <Text style={s.rowSub}>{statusLine}</Text>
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

        {!activity.ready ? null : app === HealthAppState.Ready ? (
          <>
            <GroupLabel>{t('settings.healthData.whatTernReads')}</GroupLabel>
            <Group>
              <HealthTypeRow
                title={t('settings.healthData.steps')}
                sub={stepsSub}
                on={hd.readSteps}
                onToggle={(v) => {
                  patchHealthData({ readSteps: v });
                  if (v && activity.status === HealthAccess.NeedsPermission)
                    allowSteps();
                }}
                action={
                  stepsRow === HealthRowState.NeedsPermission
                    ? {
                        label: t('settings.healthData.allowAccess'),
                        onPress: allowSteps,
                      }
                    : stepsRow === HealthRowState.Reading &&
                        noSteps &&
                        Platform.OS === 'ios'
                      ? {
                          label: t('settings.healthData.openSettings'),
                          onPress: () => Linking.openSettings(),
                        }
                      : undefined
                }
              />
              {workoutsShown ? (
                <HealthTypeRow
                  title={t('settings.healthData.workouts')}
                  sub={workoutsSub}
                  on={settings.trackMovement ? hd.readWorkouts : undefined}
                  onToggle={(v) => {
                    patchHealthData({ readWorkouts: v });
                    // connect() checks access afresh, so a permission removed elsewhere is asked for again.
                    if (v) allowWorkouts();
                  }}
                  action={
                    !settings.trackMovement
                      ? {
                          label: t('settings.healthData.turnOnMovement'),
                          onPress: () =>
                            navigation.navigate('ActivitySettings'),
                        }
                      : workoutsRow === HealthRowState.NeedsPermission
                        ? {
                            label: t('settings.healthData.allowAccess'),
                            onPress: allowWorkouts,
                          }
                        : undefined
                  }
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
        ) : app === HealthAppState.NotInstalled ? (
          <FootNote>
            {t('settings.healthData.installNote', { healthApp })}
          </FootNote>
        ) : app === HealthAppState.NeedsUpdate ? (
          <FootNote>
            {t('settings.healthData.updateNote', { healthApp })}
          </FootNote>
        ) : (
          <FootNote>
            {settings.trackMovement
              ? t('settings.healthData.withoutStepsMovementYou')
              : t('settings.healthData.noStepsTurnOn')}
          </FootNote>
        )}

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
