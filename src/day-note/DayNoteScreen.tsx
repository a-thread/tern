import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { Group, SheetPage } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { confirm } from '@shared/utils/confirm';
import { dayWord } from '@shared/utils/date';
import type { RootStackParamList } from '../navigation/types';
import { useDayNotes } from '../domain/day-notes/DayNotesContext';
import { cleanDayNote } from '../domain/day-notes/models/dayNote';
import { DayNoteField } from './components/DayNoteField/DayNoteField';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'DayNote'>;

export default function DayNoteScreen({ navigation }: Props) {
  const s = useStyles();
  const { day, today, editable } = useViewedDay();
  const { onDay, save, clearDay, loaded, reload } = useDayNotes();
  // Null until something is typed, so a note read after opening still shows.
  const [typed, setText] = useState<string | null>(null);
  const text = typed ?? onDay?.text ?? '';
  const dayLabel = dayWord(day, today);
  const blank = cleanDayNote(text) === undefined;

  // The day can stop being editable while the sheet is open (yesterday, at midnight). The
  // text stays on screen, so nothing typed is lost without the person seeing why.
  const closedNote = t('dayNote.dayNote.canNoLongerBe', { dayLabel });

  // Opening the sheet retries a failed read, before anything is typed over it.
  useEffect(() => {
    if (!loaded) reload();
    // Only on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = () => {
    // Emptying a saved note deletes it, so it asks first, as Remove does.
    if (blank && onDay) {
      remove();
      return;
    }
    // Refused when the day has closed, which the field explains, or with a message.
    if (save(text)) navigation.goBack();
  };

  const remove = () =>
    confirm({
      title: t('dayNote.dayNote.removeThisNote'),
      message: t('dayNote.dayNote.sNoteWillBe', { dayLabel }),
      action: t('shared.action.remove'),
      onConfirm: () => {
        clearDay();
        navigation.goBack();
      },
    });

  return (
    <SheetPage
      title={t('dayNote.dayNote.note')}
      onCancel={() => navigation.goBack()}
      // A blank note with nothing saved has nothing to save; with one saved, Save asks to clear it.
      save={{ onPress: onSave, disabled: !editable || (blank && !onDay) }}
      heading={
        day === today
          ? t('dayNote.dayNote.howIsYourBody')
          : t('dayNote.dayNote.howWasYourBody')
      }
      subheading={dayLabel}
      bigSave={false}
    >
      <DayNoteField
        value={text}
        onChange={setText}
        error={editable ? null : closedNote}
      />

      {onDay && editable ? (
        <Group style={{ marginTop: space.lg }}>
          <Pressable style={s.row} onPress={remove} accessibilityRole='button'>
            <Text style={s.danger}>
              {t('dayNote.dayNote.removeSNote', {
                dayLabel: dayLabel.toLowerCase(),
              })}
            </Text>
          </Pressable>
        </Group>
      ) : null}
    </SheetPage>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: { paddingHorizontal: 13, paddingVertical: space.md },
    danger: { ...typography.rowTitle, color: colors.danger },
  }),
);
