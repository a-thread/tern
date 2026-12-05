import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, IconBadge, Row, Icon } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useDayNotes } from '@/domain/day-notes/DayNotesContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/** Editable today and yesterday, read-only before. */
export function DayNoteCard() {
  const { colors } = useTheme();
  const navigation = useRootNavigation();
  const { isToday, editable } = useViewedDay();
  const { enabled, onDay } = useDayNotes();

  if (!enabled || (!editable && !onDay)) return null;
  return (
    <>
      <GroupLabel>{t('today.dayNoteCard.notes')}</GroupLabel>
      <Group>
        <Row
          title={
            onDay
              ? t('today.dayNoteCard.note')
              : t('today.dayNoteCard.addANote')
          }
          sub={
            onDay?.text ??
            (isToday
              ? t('today.dayNoteCard.howIsYourBody')
              : t('today.dayNoteCard.howWasYourBody'))
          }
          subLines={onDay ? 4 : undefined}
          onPress={editable ? () => navigation.navigate('DayNote') : undefined}
          icon={
            <IconBadge bg={colors.driftwoodTint}>
              <Icon
                name='note-text-outline'
                size={16}
                color={colors.driftwood}
              />
            </IconBadge>
          }
          chevron={editable}
        />
      </Group>
    </>
  );
}
