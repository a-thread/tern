import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles } from '@shared/theme/useTheme';
import { useDayKey } from '@shared/hooks/useDayKey';
import { addDays, formatShortDate } from '@shared/utils/date';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { TrendRanges, type TrendRange } from '../../models/trendRange';
import { useTrendsNavigation } from '@/navigation/useAppNavigation';
import { notesBetween } from '@/domain/day-notes/models/dayNote';
import { useDayNotes } from '@/domain/day-notes/DayNotesContext';

/** How many days in the range have a note, and the latest one. Tapping opens every note. */
export default function NotesTrendCard({ range }: { range: TrendRange }) {
  const s = useStyles();
  const navigation = useTrendsNavigation();
  const { notes } = useDayNotes();
  const today = useDayKey();
  const inRange = notesBetween(
    notes,
    addDays(today, -(TrendRanges.DAYS[range] - 1)),
    today,
  );
  const latest = inRange[0];

  return (
    <TrendCard
      title={t('trends.notes.title')}
      onPress={() => navigation.navigate('Notes')}
    >
      {latest ? (
        <>
          <TrendFigure
            value={t('trends.notes.days', { count: inRange.length })}
            sub={t('trends.notes.withNote', {
              range: TrendRanges.inWords(range),
            })}
          />
          <Text style={s.latest} numberOfLines={2}>
            {`${formatShortDate(latest.day)} · ${latest.text}`}
          </Text>
        </>
      ) : (
        <Text style={s.sub}>{t('trends.notes.noneInRange')}</Text>
      )}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    sub: { ...typography.small, marginTop: space.xs },
    latest: { ...typography.caption, marginTop: space.sm },
  }),
);
