import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { MealCheckInNote } from '@/domain/meal-check-ins/models/mealCheckIn';
import { t } from '@shared/i18n/i18n';

/** The optional note on a meal check-in: a few lines of free text, with how much room is left. */
export function NoteField({
  value,
  onChange,
}: {
  value: string;
  onChange: (text: string) => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const left = MealCheckInNote.MAX_LENGTH - value.length;
  return (
    <>
      <View style={s.card}>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={t('checkIn.noteField.whereYouWereWho')}
          placeholderTextColor={colors.ink3}
          maxLength={MealCheckInNote.MAX_LENGTH}
          multiline
          textAlignVertical='top'
          accessibilityLabel={t('checkIn.noteField.noteAboutThisMeal')}
          accessibilityHint={t('checkIn.noteField.optional')}
          style={s.input}
        />
      </View>
      {/* Only once the end is in sight, so an empty note isn't counting at you. */}
      {left <= 40 ? (
        <Text style={s.count}>
          {t('checkIn.noteField.charactersLeft', { count: left })}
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
      paddingVertical: 4,
    },
    input: {
      fontFamily: font.body,
      fontSize: 14,
      color: colors.ink,
      minHeight: 76,
      paddingVertical: 10,
    },
    count: {
      ...typography.small,
      textAlign: 'right',
      marginTop: space.xs,
      marginRight: space.xs,
    },
  }),
);
