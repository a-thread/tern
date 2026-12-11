import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, SheetPage } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import type { RootStackParamList } from '@/navigation/types';
import { useDigestion } from '@/domain/digestion/DigestionContext';
import { DigestionScale } from '@/domain/digestion/models/digestionEntry';
import { ScoreChoice } from '@shared/components/ScoreChoice/ScoreChoice';
import { DigestionHero } from './components/DigestionHero/DigestionHero';
import { DigestionIcons } from '@shared/models/digestionIcons';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'DigestionCheckIn'>;

/** Logs one on the viewed day, or changes the one passed in. Nothing is judged. */
export default function DigestionCheckInScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { day, today } = useViewedDay();
  const { onDay, log, rate, remove } = useDigestion();
  const existing = onDay.find((e) => e.id === route.params?.id);
  const [rating, setRating] = useState<number | null>(existing?.rating ?? null);

  const save = () => {
    if (rating === null) return;
    if (existing) rate(existing.id, rating);
    else log(rating);
    navigation.goBack();
  };

  const removeIt = () => {
    if (existing) remove(existing.id);
    navigation.goBack();
  };

  return (
    <SheetPage
      title={t('checkIn.digestion.title')}
      onCancel={() => navigation.goBack()}
      save={{ onPress: save, disabled: rating === null }}
      heading={t('checkIn.digestion.howDidItGo')}
      subheading={dayWord(day, today)}
    >
      <Text style={s.explain}>{t('checkIn.digestion.whatThisIs')}</Text>
      <DigestionHero rating={rating} />
      <ScoreChoice
        words={DigestionScale.WORDS}
        icons={DigestionIcons.BY_RATING}
        label={t('checkIn.digestion.rating')}
        value={rating}
        onChange={setRating}
        color={colors.glacierDeep}
        tint={colors.glacierTint}
      />

      <Text style={s.hint}>{t('checkIn.digestion.onlyForYou')}</Text>

      {existing ? (
        <Group style={{ marginTop: space.lg }}>
          <Pressable
            style={s.row}
            onPress={removeIt}
            accessibilityRole='button'
          >
            <Text style={s.danger}>{t('checkIn.digestion.remove')}</Text>
          </Pressable>
        </Group>
      ) : null}
    </SheetPage>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    head: { paddingVertical: space.md },
    explain: {
      ...typography.meta,
      color: colors.ink,
      lineHeight: 18,
      marginBottom: space.md,
    },
    hint: {
      ...typography.caption,
      textAlign: 'center',
      lineHeight: 17,
      paddingHorizontal: 12,
      marginTop: space.lg,
    },
    row: { paddingHorizontal: 13, paddingVertical: 12 },
    danger: { ...typography.rowTitle, color: colors.danger },
  }),
);
