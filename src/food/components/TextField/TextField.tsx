import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useAnnounce } from '@shared/hooks/useAnnounce';

export function TextField({
  error,
  ...input
}: Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  error?: string | null;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  useAnnounce(error);
  return (
    <>
      <View style={s.card}>
        <TextInput
          placeholderTextColor={colors.ink3}
          returnKeyType='done'
          style={s.input}
          {...input}
        />
      </View>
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
      fontFamily: font.medium,
      fontSize: 15,
      color: colors.ink,
      paddingVertical: 11,
    },
    error: {
      ...typography.meta,
      color: colors.danger,
      marginTop: 6,
      marginLeft: space.xs,
    },
  }),
);
