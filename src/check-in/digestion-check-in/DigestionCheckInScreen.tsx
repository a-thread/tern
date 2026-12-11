import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, SheetNav } from '@shared/components/ui';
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
  const insets = useSafeAreaInsets();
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
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('checkIn.digestion.title')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.save')}
        onRightPress={save}
        rightDisabled={rating === null}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.head}>
          <Text style={s.title}>{t('checkIn.digestion.howDidItGo')}</Text>
          <Text style={s.sub}>{dayWord(day, today)}</Text>
          <Text style={s.explain}>{t('checkIn.digestion.whatThisIs')}</Text>
        </View>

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
    explain: {
      ...typography.meta,
      color: colors.ink,
      lineHeight: 18,
      marginTop: space.sm,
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
