import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { remindersOn } from '@/domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';
import type { UnwellDay } from '../../hooks/useUnwellDay';

/** A calm card in place of the sky: no scene, nothing to reach. */
export function UnwellDayHero({
  heroRef,
  unwell,
}: {
  heroRef: React.RefObject<HostInstance | null>;
  unwell: UnwellDay;
}) {
  const s = useStyles();
  const { isToday } = useViewedDay();
  const { settings } = useSettings();
  const { stepsReadable } = useActivity();
  const medicationOn =
    isToday &&
    settings.medications.length > 0 &&
    remindersOn(settings.reminders, { ...settings, readSteps: stepsReadable })
      .medication;

  return (
    <View ref={heroRef} collapsable={false} style={s.card}>
      <View style={s.pill}>
        <Text style={s.pillText}>{t('today.unwellDayHero.unwell')}</Text>
      </View>
      <Text style={s.line}>
        {isToday
          ? t('today.unwellDayHero.yourStreakIsSafe')
          : t('today.unwellDayHero.yourStreakWasHeld')}
      </Text>
      {medicationOn ? (
        <Text style={s.note}>{t('today.unwellDayHero.medicationStaysOn')}</Text>
      ) : null}
      {isToday && !unwell.tomorrowMarked ? (
        <Pressable
          onPress={unwell.keepTomorrow}
          hitSlop={8}
          accessibilityRole='button'
        >
          <Text style={s.link}>{t('today.unwellDayHero.markTomorrowToo')}</Text>
        </Pressable>
      ) : null}
      {unwell.canEdit ? (
        <Pressable
          onPress={unwell.clear}
          hitSlop={8}
          accessibilityRole='button'
        >
          <Text style={s.link}>{t('today.unwellDayHero.clearUnwellDay')}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: space.lg,
      marginTop: space.xs,
      alignItems: 'center',
      gap: space.sm,
    },
    pill: {
      backgroundColor: colors.violetTint,
      borderRadius: radius.pill,
      paddingHorizontal: 12,
      paddingVertical: 4,
    },
    pillText: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.violet,
    },
    line: {
      fontFamily: font.body,
      fontSize: 15,
      color: colors.ink,
      textAlign: 'center',
    },
    note: {
      fontFamily: font.body,
      fontSize: 12,
      color: colors.ink3,
      textAlign: 'center',
    },
    link: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.driftwood,
      textAlign: 'center',
      marginTop: space.xs,
    },
  }),
);
