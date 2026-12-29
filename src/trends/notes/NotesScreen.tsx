import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { FootNote, Group, PushHeader, Row } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { formatLongDate } from '@shared/utils/date';
import { useRootNavigation } from '../../navigation/useAppNavigation';
import type { TrendsStackParamList } from '../navigation';
import { useDayNotes } from '../../domain/day-notes/DayNotesContext';
import { newestFirst } from '../../domain/day-notes/models/dayNote';

type Props = NativeStackScreenProps<TrendsStackParamList, 'Notes'>;

/** Every note of the last six months, newest first. Tapping one shows that day on Today. */
export default function NotesScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const root = useRootNavigation();
  const { setDay } = useViewedDay();
  const { notes } = useDayNotes();
  const list = newestFirst(notes);

  const openDay = (day: string) => {
    setDay(day);
    root.navigate('Tabs', { screen: 'Today' });
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('trends.notes.title')}
        backLabel={t('trends.title')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        {list.length === 0 ? (
          <Text style={s.empty}>{t('trends.notes.none')}</Text>
        ) : (
          <Group style={{ marginTop: space.md }}>
            {list.map((n) => (
              <Row
                key={n.day}
                title={formatLongDate(n.day)}
                sub={n.text}
                onPress={() => openDay(n.day)}
                chevron
              />
            ))}
          </Group>
        )}
        <FootNote>{t('trends.notes.tapNote')}</FootNote>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    empty: {
      ...typography.caption,
      textAlign: 'center',
      lineHeight: 17,
      paddingHorizontal: space.md,
      marginTop: space.lg,
    },
  }),
);
