import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useAnnounce } from '@shared/hooks/useAnnounce';

export enum FieldKind {
  Email = 'email',
  Password = 'password',
  Name = 'name',
  Code = 'code',
}

/**
 * Text field that only shows its error once it has been touched (blurred),
 * so people aren't scolded while they're still typing.
 */
export function FormField({
  label,
  value,
  onChangeText,
  kind,
  autoComplete,
  invalid,
  errorMessage,
  onSubmitEditing,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  /** `code`: an invite code, in capitals with no autocorrect. */
  kind: FieldKind;
  autoComplete:
    'email' | 'current-password' | 'new-password' | 'given-name' | 'off';
  invalid?: boolean;
  errorMessage?: string;
  onSubmitEditing?: () => void;
}) {
  const s = useStyles();
  const [touched, setTouched] = useState(false);
  const showInvalid = touched && invalid;
  useAnnounce(showInvalid ? errorMessage : null);
  let capitalize: 'words' | 'characters' | 'none' = 'none';
  if (kind === FieldKind.Name) capitalize = 'words';
  else if (kind === FieldKind.Code) capitalize = 'characters';
  return (
    <View style={{ marginBottom: space.sm }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={() => setTouched(true)}
        onSubmitEditing={onSubmitEditing}
        secureTextEntry={kind === FieldKind.Password}
        keyboardType={kind === FieldKind.Email ? 'email-address' : 'default'}
        autoCapitalize={capitalize}
        autoCorrect={kind === FieldKind.Name}
        autoComplete={autoComplete}
        accessibilityLabel={label}
        style={[s.input, showInvalid && s.inputInvalid]}
      />
      {showInvalid && errorMessage ? (
        <Text style={s.fieldError} accessibilityLiveRegion='polite'>
          {errorMessage}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    label: {
      fontFamily: font.medium,
      fontSize: 12.5,
      color: colors.ink2,
      marginBottom: 5,
    },
    input: {
      backgroundColor: colors.card,
      borderRadius: radius.lg - 1,
      borderWidth: 1,
      borderColor: 'transparent',
      paddingHorizontal: space.md,
      paddingVertical: 13,
      fontFamily: font.body,
      fontSize: 15,
      color: colors.ink,
    },
    inputInvalid: { borderColor: colors.danger },
    fieldError: {
      fontFamily: font.body,
      fontSize: 12,
      color: colors.danger,
      marginTop: space.xs,
    },
  }),
);
