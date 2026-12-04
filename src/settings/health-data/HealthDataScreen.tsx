import React, { useState } from 'react';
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
import { useNavigation } from '@react-navigation/native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useToast } from '@shared/state/ToastContext';
import { useConnectHealth } from '@shared/hooks/useConnectHealth';
import { healthAccessPath, healthAppName } from '@shared/utils/healthApp';
import {
  Group,
  GroupLabel,
  IconBadge,
  Chip,
  FootNote,
  PushHeader,
  ToggleRow,
  Icon,
} from '@shared/components/ui';
import { formatLoggedAt } from '../../domain/weight/models/weightEntry';
import {
  useActivity,
  useLastSynced,
} from '../../domain/activity/ActivityContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { StepsStatus } from '../../domain/activity/models/stepsStatus';
import { noStepsThisWeek } from '../../domain/activity/models/dayRecord';
import { useMovement } from '../../domain/movement/MovementContext';

export default function HealthDataScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const hd = settings.healthData;
  const movement = useMovement();
  const { ready, status, refresh, days } = useActivity();
  // Nothing to connect on a phone without a health app. Waits for the first read, since the
  // status starts out as unavailable.
  const unavailable = ready && status === StepsStatus.Unavailable;
  const lastSynced = useLastSynced();
  const toast = useToast();
  const connecting = useConnectHealth();
  const requestAccess = connecting.requestAccess;
  const [syncing, setSyncing] = useState(false);
  const busy = connecting.busy || syncing;
  const healthApp = healthAppName();

  const syncNow = async () => {
    if (busy) return;
    setSyncing(true);
    try {
      const result = await refresh();
      toast.show(
        result === 'failed'
          ? "Couldn't sync your steps — please try again."
          : result === StepsStatus.Connected
            ? 'Steps synced.'
            : "Steps aren't connected — tap Off to allow access.",
      );
    } finally {
      setSyncing(false);
    }
  };

  const patchHealthData = (patch: Partial<typeof hd>) =>
    updateSettings({ healthData: { ...hd, ...patch } });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title='Health data'
        backLabel='Settings'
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
            <Text style={s.rowSub}>
              {status === StepsStatus.Connected
                ? lastSynced
                  ? `Last synced ${formatLoggedAt(lastSynced.toISOString())}`
                  : 'Connected'
                : status === StepsStatus.NeedsPermission
                  ? 'Allow Tern to read your steps'
                  : unavailable
                    ? 'Not available on this phone'
                    : ''}
            </Text>
          </View>
          {unavailable ? null : status === StepsStatus.Connected ? (
            <Chip bg={colors.doneTint} color={colors.done}>
              On
            </Chip>
          ) : (
            <Pressable
              onPress={requestAccess}
              disabled={busy}
              hitSlop={8}
              accessibilityRole='button'
              accessibilityLabel='Off. Tap to allow access to steps'
            >
              <Chip bg={colors.doneTint} color={colors.done}>
                Off
              </Chip>
            </Pressable>
          )}
        </View>

        {Platform.OS === 'ios' &&
        status === StepsStatus.Connected &&
        noStepsThisWeek(days) ? (
          <Pressable
            style={s.hint}
            onPress={() => Linking.openSettings()}
            accessibilityRole='link'
          >
            <Text style={s.hintText}>
              {`No steps in the past week. If Tern was refused access, turn Steps on under ${healthAccessPath()}. Tap to open Settings.`}
            </Text>
          </Pressable>
        ) : null}

        {unavailable ? (
          <FootNote>
            {settings.trackMovement
              ? 'Without steps, movement you log is how a day becomes a goal day.'
              : 'No steps? Turn on movement in Steps and activity to count logged workouts toward your goal.'}
          </FootNote>
        ) : (
          <>
            <GroupLabel>{`Reading from ${healthApp}`}</GroupLabel>
            <Group>
              <ToggleRow
                title='Steps'
                sub='Used for your daily goal. Off hides steps without deleting anything'
                on={hd.readSteps}
                onToggle={(v) => patchHealthData({ readSteps: v })}
              />
              {settings.trackMovement && movement.workoutsAvailable ? (
                <ToggleRow
                  title='Workouts'
                  sub={`Count as movement. Read-only: they stay in ${healthApp}`}
                  on={hd.readWorkouts}
                  onToggle={async (v) => {
                    patchHealthData({ readWorkouts: v });
                    if (v && !(await movement.connectWorkouts())) {
                      toast.show(
                        `Allow Tern to read workouts in ${healthApp} to count them.`,
                      );
                    }
                  }}
                />
              ) : null}
            </Group>

            <GroupLabel>
              {status === StepsStatus.NeedsPermission
                ? 'Get started'
                : "If steps aren't syncing"}
            </GroupLabel>
            <Group>
              {status === StepsStatus.NeedsPermission ? (
                <Pressable
                  style={s.row}
                  onPress={requestAccess}
                  disabled={busy}
                >
                  <Text style={[s.rowTitle, s.link, { flex: 1 }]}>
                    {`Connect ${healthApp}`}
                  </Text>
                </Pressable>
              ) : (
                <Pressable style={s.row} onPress={syncNow} disabled={busy}>
                  <Text style={[s.rowTitle, s.link, { flex: 1 }]}>
                    Sync now
                  </Text>
                </Pressable>
              )}
            </Group>
          </>
        )}

        <FootNote>
          {`Tern only reads your steps, and your workouts when movement is on, and never shares your health data with anyone. To disconnect, remove Tern's access in ${healthAccessPath()}; everything you've logged stays.`}
        </FootNote>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    hint: {
      backgroundColor: colors.sunTint,
      borderRadius: radius.md,
      padding: space.md,
      marginTop: space.md,
    },
    hintText: { ...typography.meta, color: colors.ink },
    summaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      marginTop: 6,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: 12,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2 },
    link: { color: colors.coral },
    dangerBtn: { alignItems: 'center', paddingVertical: 11, marginTop: 8 },
    dangerText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.danger,
    },
  }),
);
