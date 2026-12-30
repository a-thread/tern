import React from 'react';
import { Pressable, StyleSheet, Text, type HostInstance } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import { radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { t } from '@shared/i18n/i18n';
import Flock from '@shared/components/Flock/Flock';
import { QuietSkies } from '@shared/components/Flock/models/quietSkies';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { remindersOn } from '@/domain/settings/models/reminderConfig';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { RestScene } from '../RestScene/RestScene';
import { easeLayout } from '../../utils/easeLayout';
import { CalmKind, type CalmDay } from '../../hooks/useCalmDay';
import { useScenery } from './hooks/useScenery';
import { useUnwellDay } from '../../hooks/useUnwellDay';
import {
  pastRestCopy,
  restDetail,
  restReminderNote,
} from '../../models/restDetail';

/** The card for a rest day and for an unwell day: the same tern and log, with its own scenery. */
export function CalmDayHero({
  heroRef,
  calm,
}: {
  heroRef: React.RefObject<HostInstance | null>;
  calm: CalmDay;
}) {
  const s = useStyles();
  const { isToday } = useViewedDay();
  const { todaySteps, streak, stepsReadable } = useActivity();
  const { settings } = useSettings();
  const navigation = useRootNavigation();
  const focused = useIsFocused();
  const unwell = useUnwellDay();
  const scenery = useScenery(calm.kind === CalmKind.Unwell ? 1 : 0);
  const isUnwell = calm.kind === CalmKind.Unwell;
  // A day outside this week has no record here; it reads as taken, as before.
  const past = pastRestCopy(calm.record?.chosenRest ?? true);
  const note = heroNote();
  function heroNote() {
    if (isToday)
      return restReminderNote(
        remindersOn(settings.reminders, {
          ...settings,
          readSteps: stepsReadable,
        }),
      );
    return isUnwell ? undefined : past.note;
  }
  const line = heroLine();
  function heroLine() {
    if (isUnwell)
      return isToday
        ? t('today.unwellDayHero.yourStreakIsSafe')
        : t('today.unwellDayHero.yourStreakWasHeld');
    return isToday ? t('today.restDayHero.yourStreakIsSafe') : past.line;
  }
  const showTomorrow =
    isUnwell && isToday && !unwell.tomorrowMarked && !calm.leaving;

  return (
    <RestScene
      heroRef={heroRef}
      entrance={calm.entrance}
      leaving={calm.leaving}
      onLeft={() => {
        easeLayout(); // the taller scene card gives way to the sky card
        calm.finishLeaving();
      }}
      onTouchdown={calm.markTouchedDown}
      // Not while Today is off screen: the flight would carry on unseen.
      sky={focused ? <Flock groups={QuietSkies.CALM_SCENE} /> : null}
      scenery={scenery}
      icon={isUnwell ? 'weather-night' : undefined}
      title={
        isUnwell
          ? t('today.unwellDayHero.unwell')
          : t('today.restDayHero.restDay')
      }
      line={line}
      detail={restDetail(
        stepsReadable ? (calm.record?.steps ?? todaySteps) : null,
        isToday ? streak : 0,
      )}
      note={note}
      noteLink={
        !isUnwell && !isToday && past.linksToSettings
          ? {
              label: t('today.restDayHero.restDaySettings'),
              onPress: () =>
                navigation.navigate('Settings', { screen: 'RestDays' }),
            }
          : undefined
      }
      footer={
        showTomorrow ? (
          <Pressable
            onPress={unwell.keepTomorrow}
            hitSlop={8}
            style={s.chip}
            accessibilityRole='button'
          >
            <Text style={s.chipText}>
              {t('today.unwellDayHero.markTomorrowToo')}
            </Text>
          </Pressable>
        ) : undefined
      }
    />
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    chip: {
      alignSelf: 'center',
      backgroundColor: colors.coralTint,
      borderRadius: radius.pill,
      paddingHorizontal: space.md,
      paddingVertical: 6,
      marginTop: space.md,
    },
    chipText: {
      ...typography.label,
      color: colors.coral,
    },
  }),
);
