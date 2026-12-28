import React from 'react';
import { ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@shared/theme';
import { useTheme } from '@shared/theme/useTheme';
import { PushHeader } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';

/** A page one level into Settings: the header back to the index, and its groups scrolling below. */
export function SettingsPage({
  title,
  backLabel = t('settings.settingsPage.settings'),
  children,
}: {
  title: string;
  backLabel?: string;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={title}
        backLabel={backLabel}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: space.lg,
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}
