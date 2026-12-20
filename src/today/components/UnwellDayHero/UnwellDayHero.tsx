import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { remindersOn } from '@/domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';
import { RestScene } from '../RestScene/RestScene';
import { UnwellBackdrop } from './components/UnwellBackdrop/UnwellBackdrop';
import { restDetail } from '../../models/restDetail';
import { easeLayout } from '../../utils/easeLayout';
import type { UnwellScene } from '../../hooks/useUnwellScene';

/** The rest day's card with a violet night, and the same flight in and out. */
export function UnwellDayHero({
  heroRef,
  unwell,
}: {
  heroRef: React.RefObject<HostInstance | null>;
  unwell: UnwellScene;
}) {
  const s = useStyles();
  const { isToday } = useViewedDay();
  const { settings } = useSettings();
  const { stepsReadable, streak } = useActivity();
  const medicationOn =
    isToday &&
    settings.medications.length > 0 &&
    remindersOn(settings.reminders, { ...settings, readSteps: stepsReadable })
      .medication;
  const showTomorrow = isToday && !unwell.tomorrowMarked && !unwell.leaving;
  const canClear = unwell.canEdit && !unwell.leaving;

  return (
    <RestScene
      heroRef={heroRef}
      entrance={unwell.entrance}
      leaving={unwell.leaving}
      onLeft={() => {
        easeLayout(); // the taller scene card gives way to the sky card
        unwell.finishLeaving();
      }}
      Backdrop={UnwellBackdrop}
      icon='weather-night'
      title={t('today.unwellDayHero.unwell')}
      line={
        isToday
          ? t('today.unwellDayHero.yourStreakIsSafe')
          : t('today.unwellDayHero.yourStreakWasHeld')
      }
      detail={restDetail(null, isToday ? streak : 0)}
      note={
        medicationOn ? t('today.unwellDayHero.medicationStaysOn') : undefined
      }
      footer={
        showTomorrow || canClear ? (
          <View style={s.links}>
            {showTomorrow ? (
              <Pressable
                onPress={unwell.keepTomorrow}
                hitSlop={8}
                accessibilityRole='button'
              >
                <Text style={s.link}>
                  {t('today.unwellDayHero.markTomorrowToo')}
                </Text>
              </Pressable>
            ) : null}
            {canClear ? (
              <Pressable
                onPress={unwell.clear}
                hitSlop={8}
                accessibilityRole='button'
              >
                <Text style={s.link}>
                  {t('today.unwellDayHero.clearUnwellDay')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : undefined
      }
    />
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    links: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: space.lg,
      rowGap: space.xs,
      marginTop: space.md,
      paddingHorizontal: space.xs,
    },
    link: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
  }),
);
