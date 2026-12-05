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
import { t } from '@shared/i18n/i18n';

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
          ? t('settings.healthData.couldntSyncYourSteps')
          : result === StepsStatus.Connected
            ? t('settings.healthData.stepsSynced')
            : t('settings.healthData.stepsArentConnectedTap'),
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
            <Text style={s.rowSub}>
              {status === StepsStatus.Connected
                ? lastSynced
                  ? t('settings.healthData.lastSynced', {
                      loggedAt: formatLoggedAt(lastSynced.toISOString()),
                    })
                  : t('settings.healthData.connected')
                : status === StepsStatus.NeedsPermission
                  ? t('settings.healthData.allowTernToRead')
                  : unavailable
                    ? t('settings.healthData.notAvailableOnThis')
                    : ''}
            </Text>
          </View>
          {unavailable ? null : status === StepsStatus.Connected ? (
            <Chip bg={colors.doneTint} color={colors.done}>
              {t('settings.healthData.on')}
            </Chip>
          ) : (
            <Pressable
              onPress={requestAccess}
              disabled={busy}
              hitSlop={8}
              accessibilityRole='button'
              accessibilityLabel={t('settings.healthData.offTapToAllow')}
            >
              <Chip bg={colors.doneTint} color={colors.done}>
                {t('settings.healthData.off')}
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
              {t('settings.healthData.noStepsInThe', {
                healthAccessPath: healthAccessPath(),
              })}
            </Text>
          </Pressable>
        ) : null}

        {unavailable ? (
          <FootNote>
            {settings.trackMovement
              ? t('settings.healthData.withoutStepsMovementYou')
              : t('settings.healthData.noStepsTurnOn')}
          </FootNote>
        ) : (
          <>
            <GroupLabel>
              {t('settings.healthData.readingFrom', { healthApp })}
            </GroupLabel>
            <Group>
              <ToggleRow
                title={t('settings.healthData.steps')}
                sub={t('settings.healthData.usedForYourDaily')}
                on={hd.readSteps}
                onToggle={(v) => patchHealthData({ readSteps: v })}
              />
              {settings.trackMovement && movement.workoutsAvailable ? (
                <ToggleRow
                  title={t('settings.healthData.workouts')}
                  sub={t('settings.healthData.countAsMovementRead', {
                    healthApp,
                  })}
                  on={hd.readWorkouts}
                  onToggle={async (v) => {
                    patchHealthData({ readWorkouts: v });
                    if (v && !(await movement.connectWorkouts())) {
                      toast.show(
                        t('settings.healthData.allowTernToRead2', {
                          healthApp,
                        }),
                      );
                    }
                  }}
                />
              ) : null}
            </Group>

            <GroupLabel>
              {status === StepsStatus.NeedsPermission
                ? t('settings.healthData.getStarted')
                : t('settings.healthData.ifStepsArentSyncing')}
            </GroupLabel>
            <Group>
              {status === StepsStatus.NeedsPermission ? (
                <Pressable
                  style={s.row}
                  onPress={requestAccess}
                  disabled={busy}
                >
                  <Text style={[s.rowTitle, s.link, { flex: 1 }]}>
                    {t('settings.healthData.connect', { healthApp })}
                  </Text>
                </Pressable>
              ) : (
                <Pressable style={s.row} onPress={syncNow} disabled={busy}>
                  <Text style={[s.rowTitle, s.link, { flex: 1 }]}>
                    {t('settings.healthData.syncNow')}
                  </Text>
                </Pressable>
              )}
            </Group>
          </>
        )}

        <FootNote>
          {t('settings.healthData.ternOnlyReadsYour', {
            healthAccessPath: healthAccessPath(),
          })}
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
