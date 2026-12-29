import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { font } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Chevron, Group } from '@shared/components/ui';
import { useAuth } from '@/domain/auth/AuthContext';
import { AccountLimits } from '@/domain/auth/validation';
import { useSettings } from '@/domain/settings/SettingsContext';
import { logHome } from '../../models/logHome';
import { usePlusLapsed } from '../../hooks/usePlusLapsed';
import { MarkVariant, LogHomeMark } from '../LogHomeMark/LogHomeMark';
import { useSettingsNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';
import { initialOf } from '@shared/utils/initialOf';

/** Signed out, offers sign-in; signed in, shows who and where the data is. */
export function ProfileSection() {
  const auth = useAuth();
  if (auth && !auth.session)
    return <PhoneOnlyCard onPress={() => auth.openSignIn()} />;
  return <SignedInCard />;
}

function PhoneOnlyCard({ onPress }: { onPress: () => void }) {
  const { colors, typography } = useTheme();
  const s = useStyles();
  return (
    <Group style={{ marginTop: 4 }}>
      <Pressable
        style={s.row}
        onPress={onPress}
        android_ripple={{ color: colors.doveTint }}
        accessibilityRole='button'
        accessibilityLabel={t('settings.profileSection.savedOnPhoneOnly')}
      >
        <View style={[s.avatar, { backgroundColor: colors.driftwoodTint }]}>
          <MaterialCommunityIcons
            name='cellphone-check'
            size={20}
            color={colors.driftwood}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={typography.rowTitle}>
            {t('settings.profileSection.savedOnPhoneOnly2')}
          </Text>
          <Text style={[s.sub, s.link]}>
            {t('settings.profileSection.signInOrCreate')}
          </Text>
        </View>
        <Chevron />
      </Pressable>
    </Group>
  );
}

/** Signed in, or the sample data (no accounts at all), which keeps the plain name field. */
function SignedInCard() {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const auth = useAuth();
  const lapsed = usePlusLapsed();
  const email = auth?.session?.user.email;
  const navigation = useSettingsNavigation();

  // Edited locally and saved on blur, so each keystroke isn't a settings write.
  const [name, setName] = useState(settings.firstName);
  useEffect(() => setName(settings.firstName), [settings.firstName]);
  const saveName = () => {
    // Left empty, the name goes back to what it was.
    const trimmed = name.trim() || settings.firstName;
    setName(trimmed);
    if (trimmed !== settings.firstName) updateSettings({ firstName: trimmed });
  };

  // Signed in, the card is the way into Account and data (Tern Plus, export, delete account).
  // The name stays a text field: a tap on it edits the name, anywhere else opens the page.
  const openAccount = auth?.session
    ? () => navigation.navigate('DataSettings')
    : undefined;

  return (
    <Group style={{ marginTop: 4 }}>
      <Pressable
        style={s.row}
        onPress={openAccount}
        disabled={!openAccount}
        android_ripple={openAccount ? { color: colors.doveTint } : undefined}
        // Not one big button, so a screen reader can still reach the name field; the
        // chevron below is the labelled way in.
        accessible={false}
      >
        <View style={s.avatar}>
          <Text style={s.avatarText}>
            {initialOf(name.trim() || email || '?')}
          </Text>
          {auth?.session ? (
            // On the avatar rather than after the name: the name is a text field, which
            // doesn't size to its text, so a mark after it would drift with the field.
            <LogHomeMark
              home={logHome({ signedIn: true, lapsed })}
              variant={MarkVariant.Corner}
            />
          ) : null}
        </View>
        <View style={{ flex: 1 }}>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={saveName}
            onSubmitEditing={saveName}
            placeholder={t('settings.profileSection.firstName')}
            placeholderTextColor={colors.ink3}
            maxLength={AccountLimits.MAX_NAME_LENGTH}
            autoCapitalize='words'
            autoComplete='given-name'
            returnKeyType='done'
            accessibilityLabel={t('settings.profileSection.firstName')}
            style={s.nameInput}
          />
          <Text style={s.sub}>
            {email ?? t('settings.profileSection.sampleDataNothingIs')}
          </Text>
        </View>
        {openAccount ? (
          <Pressable
            onPress={openAccount}
            hitSlop={12}
            accessibilityRole='button'
            accessibilityLabel={t('settings.profileSection.accountAndData')}
          >
            <Chevron />
          </Pressable>
        ) : null}
      </Pressable>
    </Group>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingHorizontal: 13,
      paddingVertical: 12,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.waterFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: { fontFamily: font.semibold, fontSize: 15, color: '#EAF2F4' },
    nameInput: { ...typography.rowTitle, padding: 0 },
    sub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
    link: { fontFamily: font.semibold, color: colors.water },
  }),
);
