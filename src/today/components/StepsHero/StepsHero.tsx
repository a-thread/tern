import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font, radius, space } from '@shared/theme';
import { skyFor } from '@shared/theme/themes';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { FlightPath } from '@shared/components/FlightPath/FlightPath';
import { CountUp } from '@shared/components/AnimatedNumber/AnimatedNumber';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { greetingFor } from './models/greeting';
import { noStepsLine } from './models/noStepsLine';
import { easeEndLabel } from './models/easeEndLabel';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { addDays, formatLongDate } from '@shared/utils/date';
import { DayState } from '@shared/models/dayState';
import { useMovement } from '@/domain/movement/MovementContext';
import {
  entriesOn,
  movementSummary,
} from '@/domain/movement/models/movementEntry';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** A past day shows its date in place of the greeting. */
export function StepsHero({
  heroRef,
  replayKey,
}: {
  heroRef: React.RefObject<HostInstance | null>;
  replayKey: number;
}) {
  const { skies } = useTheme();
  const s = useStyles();
  const navigation = useRootNavigation();
  const { settings } = useSettings();
  const {
    todaySteps,
    streak,
    freezes,
    status,
    stepsReadable,
    days,
    easeEndsOn,
  } = useActivity();
  const greeting = greetingFor();
  const movement = useMovement();
  const { day, today, isToday, editable } = useViewedDay();
  const record = days.find((d) => d.day === day);
  const steps = isToday ? todaySteps : (record?.steps ?? 0);
  // The day's own goal: a past day keeps the one it had, and today's may be eased.
  const stepGoal = record?.goal ?? settings.stepGoal;
  const goalMinutes = isToday
    ? movement.todayGoalMinutes
    : (record?.minutes ?? 0);
  const stepsProgress = steps / stepGoal;
  const movementGoal = movement.enabled ? settings.movementGoalMinutes : 0;
  const movedProgress = movementGoal > 0 ? goalMinutes / movementGoal : 0;
  // The sky and the bird follow whichever is closer to a goal day.
  const progress = Math.max(stepsProgress, movedProgress);
  const remaining = Math.max(stepGoal - steps, 0);
  const movedOnDay = entriesOn(movement.entries, day);
  const title = heroTitle();
  function heroTitle() {
    if (isToday)
      return settings.firstName
        ? `${greeting}, ${settings.firstName}`
        : greeting;
    if (day === addDays(today, -1)) return t('today.stepsHero.yesterday');
    return formatLongDate(day);
  }
  const reached = stepsReadable && stepsProgress >= 1;
  const noSteps = stepsReadable
    ? null
    : noStepsLine({
        status,
        readSteps: settings.healthData.readSteps,
        isToday,
        movementGoal,
      });
  const movedToGoal = !reached && movedProgress >= 1;

  function subLine() {
    if (movedToGoal)
      return (
        <Text style={s.stepSub}>
          {t('today.stepsHero.goalReached', {
            movementSummary: movementSummary(movedOnDay),
          })}
        </Text>
      );
    if (!isToday && record?.state === DayState.Rest)
      return <Text style={s.stepSub}>{t('today.stepsHero.restDay')}</Text>;
    if (!isToday && record?.state === DayState.Unwell)
      return <Text style={s.stepSub}>{t('today.stepsHero.unwellDay')}</Text>;
    if (!stepsReadable) {
      if (!noSteps) return null;
      if (!noSteps.opensHealthData)
        return <Text style={s.stepSub}>{noSteps.text}</Text>;
      return (
        <Pressable
          onPress={() =>
            navigation.navigate('Settings', { screen: 'HealthData' })
          }
          hitSlop={8}
          accessibilityRole='button'
        >
          <Text style={s.stepSub}>{noSteps.text}</Text>
        </Pressable>
      );
    }
    if (reached)
      return (
        <Text style={s.stepSub}>
          {t('today.stepsHero.goalReachedSteps', {
            stepGoal: formatNumber(stepGoal),
          })}
        </Text>
      );
    return (
      <Text style={s.stepSub}>
        {isToday
          ? t('today.stepsHero.toGo', { remaining: formatNumber(remaining) })
          : t('today.stepsHero.ofSteps', { stepGoal: formatNumber(stepGoal) })}
      </Text>
    );
  }

  return (
    <View ref={heroRef} collapsable={false}>
      <LinearGradient
        colors={skyFor(skies, progress) as [string, string, ...string[]]}
        style={s.hero}
      >
        <View style={s.top}>
          <Text style={s.greeting}>{title}</Text>
          <View style={s.chips}>
            {/* Either chip opens the card that explains streaks and freezes. */}
            {isToday && streak > 0 ? (
              <Pressable
                style={s.streakChip}
                onPress={() => navigation.navigate('Streak')}
                hitSlop={6}
                accessibilityRole='button'
                accessibilityLabel={t('today.stepsHero.dayStreak', {
                  count: streak,
                })}
                accessibilityHint={t(
                  'today.stepsHero.explainsStreaksAndFreezes',
                )}
              >
                <Text style={s.streakText}>
                  {t('today.stepsHero.days', { count: streak })}
                </Text>
              </Pressable>
            ) : null}
            {isToday && freezes > 0 ? (
              <Pressable
                style={s.streakChip}
                onPress={() => navigation.navigate('Streak')}
                hitSlop={6}
                accessibilityRole='button'
                accessibilityLabel={t('today.stepsHero.streakFreezes', {
                  count: freezes,
                })}
                accessibilityHint={t(
                  'today.stepsHero.explainsStreaksAndFreezes',
                )}
              >
                <Text style={s.streakText}>❄ {freezes}</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <FlightPath progress={progress} replayKey={replayKey} />

        <CountUp target={steps} replayKey={replayKey} style={s.stepBig} />
        {subLine()}
        {isToday && stepsReadable && easeEndsOn ? (
          <Text style={s.stepSub}>
            {t('today.stepsHero.easingGoal', {
              goal: formatNumber(stepGoal),
              full: formatNumber(settings.stepGoal),
              day: easeEndLabel(easeEndsOn, today),
            })}
          </Text>
        ) : null}
        {/* Movement is the other way to a goal day, so it's logged from here (today and yesterday). */}
        {movement.enabled && editable ? (
          <Pressable
            onPress={() => navigation.navigate('LogMovement', { day })}
            hitSlop={8}
            style={s.moveChip}
            accessibilityRole='button'
            accessibilityLabel={t('today.stepsHero.logMovement')}
          >
            <Text style={s.streakText}>
              {movedOnDay.length > 0
                ? t('today.stepsHero.moreMovement')
                : t('today.stepsHero.logMovement2')}
            </Text>
          </Pressable>
        ) : null}
      </LinearGradient>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    hero: { borderRadius: radius.xl, padding: space.lg, marginTop: space.xs },
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    greeting: { fontFamily: font.body, fontSize: 11.5, color: '#E4DCE4' },
    chips: { flexDirection: 'row', gap: 6 },
    moveChip: {
      alignSelf: 'center',
      backgroundColor: 'rgba(0,0,0,0.45)',
      borderRadius: 13,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginTop: space.sm,
    },
    streakChip: {
      backgroundColor: 'rgba(0,0,0,0.22)',
      borderRadius: 13,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    streakText: {
      fontFamily: font.semibold,
      fontSize: 11.5,
      color: colors.onDark,
    },
    // The count and the line under it sit over the light end of every sky, so they're dark ink, not white.
    stepBig: {
      fontFamily: font.displayMedium,
      fontSize: 32,
      color: colors.onSkyLight,
      textAlign: 'center',
      marginTop: 4,
    },
    stepSub: {
      fontFamily: font.medium,
      fontSize: 12,
      color: colors.onSkyLight,
      textAlign: 'center',
    },
  }),
);
