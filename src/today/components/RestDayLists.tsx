import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { IntakeBars } from '@shared/components/IntakeBars/IntakeBars';
import { useFood } from '@/domain/food/FoodContext';
import { DoneList } from './DoneList/DoneList';
import { DayNoteCard } from './DayNoteCard/DayNoteCard';
import { t } from '@shared/i18n/i18n';

/** "Log something" brings back the usual lists (not while the tern is flying off). */
export function RestDayLists({
  onReveal,
  leaving,
}: {
  onReveal: () => void;
  leaving: boolean;
}) {
  const s = useStyles();
  const { editable } = useViewedDay();
  const { foodLog } = useFood();

  return (
    <>
      {editable && !leaving ? (
        <Pressable
          onPress={onReveal}
          hitSlop={8}
          style={s.anyway}
          accessibilityRole='button'
        >
          <Text style={s.anywayText}>
            {t('today.restDayLists.logSomething')}
          </Text>
        </Pressable>
      ) : null}
      <DoneList quietWhenEmpty />
      <DayNoteCard />
      {foodLog.length > 0 ? <IntakeBars /> : null}
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    anyway: { alignSelf: 'center', paddingVertical: space.md },
    anywayText: {
      fontFamily: font.semibold,
      fontSize: 13,
      color: colors.coral,
    },
  }),
);
