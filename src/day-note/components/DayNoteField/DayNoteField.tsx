import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { DayNoteText } from '@/domain/day-notes/models/dayNote';
import { t } from '@shared/i18n/i18n';
import { useAnnounce } from '@shared/hooks/useAnnounce';

export function DayNoteField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (text: string) => void;
  error?: string | null;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  useAnnounce(error);
  const left = DayNoteText.MAX_LENGTH - value.length;
  return (
    <>
      <View style={s.card}>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={t('dayNote.dayNoteField.energyAchesSleepAnything')}
          placeholderTextColor={colors.ink3}
          maxLength={DayNoteText.MAX_LENGTH}
          multiline
          autoFocus
          textAlignVertical='top'
          accessibilityLabel={t('dayNote.dayNoteField.noteAboutYourDay')}
          style={s.input}
        />
      </View>
      {/* Only once the end is in sight, so an empty note isn't counting at you. */}
      {left <= 50 ? (
        <Text style={s.count}>
          {t('dayNote.dayNoteField.charactersLeft', { count: left })}
        </Text>
      ) : null}
      {error ? (
        <Text style={s.error} accessibilityLiveRegion='polite'>
          {error}
        </Text>
      ) : null}
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      paddingHorizontal: 13,
      paddingVertical: space.xs,
    },
    input: {
      fontFamily: font.body,
      fontSize: 14,
      color: colors.ink,
      minHeight: 140,
      paddingVertical: 10,
    },
    count: {
      ...typography.small,
      textAlign: 'right',
      marginTop: space.xs,
      marginRight: space.xs,
    },
    error: {
      ...typography.small,
      color: colors.danger,
      marginTop: space.xs,
      marginHorizontal: space.xs,
    },
  }),
);
