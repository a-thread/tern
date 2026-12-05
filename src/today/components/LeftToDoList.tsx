import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, IconBadge, Row, Icon } from '@shared/components/ui';
import { useUnits } from '../../domain/settings/hooks/useUnits';
import { formatMinutes } from '../../domain/settings/models/reminderPlan';
import { useMedication } from '../../domain/medication/MedicationContext';
import { WaterTodoRow } from './WaterTodoRow/WaterTodoRow';
import { formatLoggedAt } from '../../domain/weight/models/weightEntry';
import { useDayItems } from '../hooks/useDayItems';
import { useRootNavigation } from '../../navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/** Earlier than yesterday has nothing open. Hidden when empty. */
export function LeftToDoList() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useRootNavigation();
  const { openItems, lastWeight, isToday } = useDayItems();
  const { formatWeight } = useUnits();
  const { setTaken } = useMedication();

  if (!openItems.length) return null;
  return (
    <>
      <GroupLabel>
        {isToday
          ? t('today.leftToDoList.leftToDo')
          : t('today.leftToDoList.leftFromYesterday')}
      </GroupLabel>
      <Group>
        {openItems.map((item) =>
          item.kind === 'water' ? (
            <WaterTodoRow key='water' />
          ) : item.kind === 'checkIn' ? (
            <Row
              key='check-in'
              title={t('today.leftToDoList.checkIn')}
              sub={
                isToday
                  ? t('today.leftToDoList.howAreYourMood')
                  : t('today.leftToDoList.howWereYourMood')
              }
              onPress={() => navigation.navigate('CheckIn')}
              icon={
                <IconBadge bg={colors.violetTint}>
                  <Icon
                    name='emoticon-happy-outline'
                    size={16}
                    color={colors.violet}
                  />
                </IconBadge>
              }
              chevron
            />
          ) : item.kind === 'medication' ? (
            <Row
              key={`med-${item.medicationId}`}
              title={t('today.leftToDoList.take', { name: item.name })}
              sub={t('today.leftToDoList.due', {
                minutes: formatMinutes(item.at),
              })}
              icon={
                <IconBadge bg={colors.violetTint}>
                  <Icon name='pill' size={16} color={colors.violet} />
                </IconBadge>
              }
              right={
                // Like water, only the button records a dose, so a stray tap on the row can't.
                <Pressable
                  onPress={() => setTaken(item.medicationId, true)}
                  hitSlop={8}
                  style={s.addBtn}
                  accessibilityRole='button'
                  accessibilityLabel={t('today.leftToDoList.markDueTaken', {
                    name: item.name,
                    minutes: formatMinutes(item.at),
                  })}
                >
                  <Text style={s.markText}>
                    {t('today.leftToDoList.markTaken')}
                  </Text>
                </Pressable>
              }
            />
          ) : item.kind === 'meal' ? (
            <Row
              key='meal'
              title={item.title}
              sub={item.sub}
              onPress={() =>
                navigation.navigate('LogFood', { meal: item.meal })
              }
              icon={
                <IconBadge bg={colors.kelpTint}>
                  <Icon
                    name='silverware-fork-knife'
                    size={16}
                    color={colors.kelp}
                  />
                </IconBadge>
              }
              chevron
            />
          ) : (
            <Row
              key='weight'
              title={t('today.leftToDoList.logWeight')}
              sub={
                lastWeight
                  ? t('today.leftToDoList.last', {
                      weight: formatWeight(lastWeight.lb),
                      loggedAt: formatLoggedAt(lastWeight.loggedAt),
                    })
                  : t('today.leftToDoList.noWeightLoggedYet')
              }
              onPress={() => navigation.navigate('LogWeight')}
              icon={
                <IconBadge bg={colors.waterTint}>
                  <Icon name='scale-bathroom' size={16} color={colors.water} />
                </IconBadge>
              }
              chevron
            />
          ),
        )}
      </Group>
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    markText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    addBtn: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
  }),
);
