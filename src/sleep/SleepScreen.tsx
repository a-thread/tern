import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, SheetNav } from '@shared/components/ui';
import { ScoreChoice } from '@shared/components/ScoreChoice/ScoreChoice';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import { healthAppName } from '@shared/utils/healthApp';
import type { RootStackParamList } from '../navigation/types';
import { useSleep } from '../domain/sleep/SleepContext';
import { HealthAccess } from '../domain/health/models/healthAccess';
import {
  manualTimes,
  SleepLimits,
  SleepScale,
  SleepSource,
} from '../domain/sleep/models/sleepNight';
import { bedToWake, sleepLength } from '../domain/sleep/models/sleepWords';
import { SleepHero } from './components/SleepHero/SleepHero';
import { SleepWindow } from './components/SleepWindow/SleepWindow';
import { isoAt, offsetOf, toOffset } from './models/sleepTimeline';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'Sleep'>;

/** The night that ended on `day`: the health app's times or your own, and how it went. */
export default function SleepScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { today } = useViewedDay();
  const { day } = route.params;
  const sleep = useSleep();
  const night = sleep.nights[day];
  const healthApp = healthAppName();
  const read = night?.times && night.source !== SleepSource.Manual;

  // Times start from the night itself, else the usual ones, so a typical night is one tap on Save.
  const [bed, setBed] = useState(() =>
    night?.times
      ? offsetOf(night.times.bedAt)
      : toOffset(sleep.usual?.bedMinutes ?? SleepLimits.DEFAULT_BED_MINUTES),
  );
  const [wake, setWake] = useState(() =>
    night?.times
      ? offsetOf(night.times.wakeAt)
      : toOffset(sleep.usual?.wakeMinutes ?? SleepLimits.DEFAULT_WAKE_MINUTES),
  );
  // A night read from the health app stays read-only until you choose your own times.
  const [ownTimes, setOwnTimes] = useState(!read);
  const [rating, setRating] = useState<number | null>(night?.rating ?? null);

  const shown = ownTimes
    ? manualTimes(isoAt(day, bed), isoAt(day, wake))
    : (night?.times ?? null);
  const changed = ownTimes || rating !== (night?.rating ?? null);

  const save = () => {
    const ok = sleep.saveNight(day, {
      ...(ownTimes ? { bedAt: isoAt(day, bed), wakeAt: isoAt(day, wake) } : {}),
      ...(rating !== null ? { rating } : {}),
    });
    if (ok) navigation.goBack();
  };

  const backToHealthTimes = () => {
    sleep.clearOwnTimes(day);
    navigation.goBack();
  };

  const removeIt = () => {
    sleep.remove(day);
    navigation.goBack();
  };

  const canGoBackToHealth =
    night?.source === SleepSource.Manual &&
    night.times !== null &&
    sleep.access === HealthAccess.Connected;

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('sleep.sleepScreen.title')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.save')}
        onRightPress={save}
        rightDisabled={!changed}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.head}>
          <Text style={s.title}>{t('sleep.sleepScreen.howDidYouSleep')}</Text>
          <Text style={s.sub}>{dayWord(day, today)}</Text>
        </View>

        <SleepHero
          length={shown ? sleepLength(shown.asleepMinutes) : null}
          times={shown ? bedToWake(shown) : null}
          rating={rating}
        />

        <Group style={s.group}>
          {ownTimes ? (
            <SleepWindow
              bed={bed}
              wake={wake}
              onChange={(b, w) => {
                setBed(b);
                setWake(w);
              }}
            />
          ) : (
            <View>
              <Text style={s.rowTitle}>
                {night?.times ? bedToWake(night.times) : ''}
              </Text>
              <Text style={s.rowSub}>
                {t('sleep.sleepScreen.fromHealth', { healthApp })}
              </Text>
              <Pressable
                onPress={() => setOwnTimes(true)}
                hitSlop={8}
                accessibilityRole='button'
                style={s.link}
              >
                <Text style={s.linkText}>
                  {t('sleep.sleepScreen.useMyOwnTimes')}
                </Text>
              </Pressable>
            </View>
          )}
        </Group>

        <ScoreChoice
          words={SleepScale.WORDS}
          label={t('sleep.sleepScreen.rating')}
          value={rating}
          onChange={setRating}
          color={colors.night}
          tint={colors.nightTint}
        />

        <Text style={s.hint}>{t('sleep.sleepScreen.onlyForYou')}</Text>

        {canGoBackToHealth || night ? (
          <Group style={{ marginTop: space.lg }}>
            {canGoBackToHealth ? (
              <Pressable
                style={s.row}
                onPress={backToHealthTimes}
                accessibilityRole='button'
              >
                <Text style={s.linkText}>
                  {t('sleep.sleepScreen.useHealthTimes', { healthApp })}
                </Text>
              </Pressable>
            ) : null}
            {night && (night.source === SleepSource.Manual || night.rating) ? (
              <Pressable
                style={s.row}
                onPress={removeIt}
                accessibilityRole='button'
              >
                <Text style={s.danger}>{t('sleep.sleepScreen.remove')}</Text>
              </Pressable>
            ) : null}
          </Group>
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    head: { paddingVertical: space.md },
    title: {
      fontFamily: font.display,
      fontSize: 24,
      color: colors.ink,
      letterSpacing: -0.2,
    },
    sub: { ...typography.meta, marginTop: 4 },
    group: { padding: 13, marginBottom: space.md },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2 },
    link: { alignSelf: 'flex-start', marginTop: space.sm },
    linkText: { ...typography.rowTitle, color: colors.coral },
    hint: {
      ...typography.caption,
      textAlign: 'center',
      lineHeight: 17,
      paddingHorizontal: 12,
      marginTop: space.lg,
    },
    row: { paddingHorizontal: 13, paddingVertical: 12 },
    danger: { ...typography.rowTitle, color: colors.danger },
  }),
);
