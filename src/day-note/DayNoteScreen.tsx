import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, SheetNav } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { confirm } from '@shared/utils/confirm';
import { dayWord } from '@shared/utils/date';
import type { RootStackParamList } from '@/navigation/types';
import { useDayNotes } from '@/domain/day-notes/DayNotesContext';
import { cleanDayNote } from '@/domain/day-notes/models/dayNote';
import { DayNoteField } from './components/DayNoteField/DayNoteField';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'DayNote'>;

export default function DayNoteScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { day, today, editable } = useViewedDay();
  const { onDay, save, clearDay } = useDayNotes();
  const [text, setText] = useState(onDay?.text ?? '');
  const dayLabel = dayWord(day, today);
  const blank = cleanDayNote(text) === undefined;

  // The day can stop being editable while the sheet is open (yesterday, at midnight). The
  // text stays on screen, so nothing typed is lost without the person seeing why.
  const closedNote = t('dayNote.dayNote.canNoLongerBe', { dayLabel });

  const onSave = () => {
    // Emptying a saved note deletes it, so it asks first, as Remove does.
    if (blank && onDay) {
      remove();
      return;
    }
    // Refused only when the day has closed, which the field already explains.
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
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('dayNote.dayNote.note')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.save')}
        onRightPress={onSave}
        // A blank note with nothing saved has nothing to save; with one saved, Save asks to clear it.
        rightDisabled={!editable || (blank && !onDay)}
      />

      <ScrollView
        keyboardShouldPersistTaps='handled'
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.head}>
          <Text style={s.title}>
            {day === today
              ? t('dayNote.dayNote.howIsYourBody')
              : t('dayNote.dayNote.howWasYourBody')}
          </Text>
          <Text style={s.sub}>{dayLabel}</Text>
        </View>

        <DayNoteField
          value={text}
          onChange={setText}
          error={editable ? null : closedNote}
        />

        {onDay && editable ? (
          <Group style={{ marginTop: space.lg }}>
            <Pressable
              style={s.row}
              onPress={remove}
              accessibilityRole='button'
            >
              <Text style={s.danger}>
                {t('dayNote.dayNote.removeSNote', {
                  dayLabel: dayLabel.toLowerCase(),
                })}
              </Text>
            </Pressable>
          </Group>
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    head: { paddingVertical: space.md },
    title: {
      fontFamily: font.display,
      fontSize: 24,
      color: colors.ink,
      letterSpacing: -0.2,
    },
    sub: { ...typography.meta, marginTop: 4 },
    row: { paddingHorizontal: 13, paddingVertical: 12 },
    danger: { ...typography.rowTitle, color: colors.danger },
  }),
);
