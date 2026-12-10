import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  FootNote,
  Group,
  GroupLabel,
  Icon,
  IconBadge,
  Row,
} from '@shared/components/ui';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useMedication } from '@/domain/medication/MedicationContext';
import { useWater } from '@/domain/water/WaterContext';
import { useWeight } from '@/domain/weight/WeightContext';
import { useOpenWaterSheet } from '../../hooks/useOpenWaterSheet';
import {
  movementSummary,
  isFromHealthApp,
} from '@/domain/movement/models/movementEntry';
import { scoreWord, MoodMetric } from '@/domain/mood/models/moodEntry';
import { formatLoggedAt } from '@/domain/weight/models/weightEntry';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import { healthAppName } from '@shared/utils/healthApp';
import { useDayItems } from '../../hooks/useDayItems';
import { useActivity } from '@/domain/activity/ActivityContext';
import { DoneBadge } from './components/DoneBadge';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** Read-only before yesterday, except "Meals logged" still opens the day in Food. */
export function DoneList({
  quietWhenEmpty = false,
}: { quietWhenEmpty?: boolean } = {}) {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useRootNavigation();
  const {
    summary,
    weighInSkipped,
    mealsDone,
    waterDone,
    anythingDone,
    takenMedications,
    movementOnDay,
    movedToGoal,
    steps,
    day,
    isToday,
    editable,
  } = useDayItems();
  const { today } = useViewedDay();
  const { stepsReadable } = useActivity();
  const { formatWeight, formatVolume } = useUnits();
  const { showCalories } = useFoodDisplay();
  const water = useWater();
  const { setTaken } = useMedication();
  const { setWeighInSkipped } = useWeight();
  const openWaterSheet = useOpenWaterSheet();
  const fromHealthApp = movementOnDay.some((e) => isFromHealthApp(e.source));

  // An older day with nothing on it says so; today and yesterday have "Left to do" above.
  if (!anythingDone)
    return editable || quietWhenEmpty ? null : (
      <FootNote>{t('today.doneList.nothingLoggedThisDay')}</FootNote>
    );
  return (
    <>
      <GroupLabel>
        {isToday ? t('today.doneList.todaySoFar') : dayWord(day, today)}
      </GroupLabel>
      <Group>
        {mealsDone.length ? (
          <Row
            key='done-meals'
            title={t('today.doneList.mealsLogged')}
            sub={
              mealsDone.join(', ') +
              (showCalories && summary.meals
                ? t('today.doneList.cal', {
                    calories: formatNumber(summary.meals.calories),
                  })
                : '')
            }
            icon={<DoneBadge />}
            chevron
            onPress={() => navigation.navigate('Tabs', { screen: 'Food' })}
          />
        ) : null}
        {summary.weighedIn ? (
          <Row
            key='done-weight'
            title={t('today.doneList.weighedIn')}
            sub={`${formatWeight(summary.weighedIn.lb)}, ${formatLoggedAt(summary.weighedIn.loggedAt)}`}
            icon={<DoneBadge />}
            chevron={editable}
            onPress={
              editable ? () => navigation.navigate('LogWeight') : undefined
            }
          />
        ) : null}
        {weighInSkipped && !summary.weighedIn ? (
          <Row
            key='done-weight-skipped'
            title={t('today.doneList.skippedWeighIn')}
            icon={<DoneBadge />}
            // Mirrors "Skip" on the Log weight screen: the row is the action, and it puts the weigh-in back.
            right={
              editable ? (
                <Text style={s.markText}>{t('shared.action.undo')}</Text>
              ) : undefined
            }
            onPress={editable ? () => setWeighInSkipped(day, false) : undefined}
          />
        ) : null}
        {summary.checkIn ? (
          <Row
            key='done-check-in'
            title={t('today.doneList.moodCheckIn')}
            sub={t('today.doneList.moodStress', {
              mood: summary.checkIn.mood,
              scoreWord: scoreWord(MoodMetric.Mood, summary.checkIn.mood),
              stress: summary.checkIn.stress,
              scoreWord2: scoreWord(MoodMetric.Stress, summary.checkIn.stress),
            })}
            icon={<DoneBadge />}
            chevron={editable}
            onPress={
              editable ? () => navigation.navigate('CheckIn') : undefined
            }
          />
        ) : null}
        {takenMedications.map((m) => (
          <Row
            key={`done-med-${m.id}`}
            title={t('today.doneList.took', { name: m.name })}
            icon={<DoneBadge />}
            // Mirrors "Mark taken" in Left to do: the row is the action (today and yesterday).
            right={
              editable ? (
                <Text style={s.markText}>{t('shared.action.undo')}</Text>
              ) : undefined
            }
            onPress={editable ? () => setTaken(m.id, false) : undefined}
          />
        ))}
        {waterDone && summary.waterOz !== null ? (
          <Row
            key='done-water'
            title={t('today.doneList.water')}
            sub={t('today.doneList.of', {
              volume: formatVolume(summary.waterOz),
              volume2: formatVolume(water.goalOz),
            })}
            // A past day lists whatever was drunk; the tick is only for a goal that was met.
            icon={
              water.reached ? (
                <DoneBadge />
              ) : (
                <IconBadge bg={colors.waterTint}>
                  <Icon name='water-outline' size={16} color={colors.water} />
                </IconBadge>
              )
            }
            chevron={editable}
            onPress={editable ? openWaterSheet : undefined}
          />
        ) : null}
        {movementOnDay.length ? (
          <Row
            key='done-movement'
            title={t('today.doneList.moved', {
              movementSummary: movementSummary(movementOnDay),
            })}
            sub={
              fromHealthApp
                ? t('today.doneList.includesWorkoutsFrom', {
                    healthAppName: healthAppName(),
                  })
                : editable
                  ? t('today.doneList.addMoreOrChange')
                  : undefined
            }
            icon={<DoneBadge />}
            chevron={editable}
            onPress={
              editable
                ? () => navigation.navigate('LogMovement', { day })
                : undefined
            }
          />
        ) : null}
        {summary.stepGoalReached ? (
          <Row
            key='done-steps'
            title={
              movedToGoal
                ? t('today.doneList.movementGoalReached')
                : t('today.doneList.stepGoalReached')
            }
            sub={
              stepsReadable
                ? t('today.doneList.steps', { steps: formatNumber(steps) })
                : undefined
            }
            icon={<DoneBadge />}
            chevron
            onPress={() => navigation.navigate('Tabs', { screen: 'Trends' })}
          />
        ) : null}
      </Group>
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    markText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
  }),
);
