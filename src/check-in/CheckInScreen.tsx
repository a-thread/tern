import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { themedStyles } from '@shared/theme/useTheme';
import { SheetPage } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';
import { useMood } from '../domain/mood/MoodContext';
import { MoodMetric } from '../domain/mood/models/moodEntry';
import type { RootStackParamList } from '../navigation/types';
import { CheckInDetails } from './components/CheckInDetails/CheckInDetails';
import { MetricSwitch } from './components/MetricSwitch/MetricSwitch';
import { ScoreHero } from './components/ScoreHero/ScoreHero';
import { ScorePips } from './components/ScorePips/ScorePips';
import { ScoreStepper } from './components/ScoreStepper/ScoreStepper';
import { WeekAverage } from './components/WeekAverage/WeekAverage';
import { useCheckInScores } from './hooks/useCheckInScores';
import { CHECK_IN_METRICS } from './models/checkInMetrics';
import { space } from '@shared/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'CheckIn'>;

export default function CheckInScreen({ navigation }: Props) {
  const s = useStyles();
  const { checkIn, clearDay } = useMood();
  const {
    scores,
    active,
    stressSet,
    setActive,
    setScore,
    scoreNow,
    panHandlers,
  } = useCheckInScores();
  const value = scores[active];
  const meta = CHECK_IN_METRICS.find((m) => m.id === active)!;

  const save = () => {
    // The first press shows Stress rather than saving a score nobody chose.
    if (!stressSet) {
      setActive(MoodMetric.Stress);
      return;
    }
    checkIn(scores.mood, scores.stress);
    navigation.goBack();
  };

  const remove = () => {
    clearDay();
    navigation.goBack();
  };

  return (
    <SheetPage
      title={t('checkIn.checkIn.checkIn')}
      onCancel={() => navigation.goBack()}
      save={{
        onPress: save,
        label: stressSet ? t('shared.action.save') : t('checkIn.checkIn.next'),
      }}
    >
      <MetricSwitch
        active={active}
        scores={scores}
        stressSet={stressSet}
        onSelect={setActive}
      />
      <ScoreHero
        metric={active}
        label={meta.label}
        value={value}
        panHandlers={panHandlers}
      />
      <ScorePips
        metric={active}
        label={meta.label}
        value={value}
        onSet={(n) => setScore(active, n)}
      />
      <ScoreStepper
        metric={active}
        label={meta.label}
        value={value}
        onStep={(d) => setScore(active, scoreNow(active) + d)}
      />
      <Text style={s.hint}>
        {t('checkIn.checkIn.thereAreNoRight', { hint: meta.hint })}
      </Text>
      <WeekAverage metric={active} label={meta.label} />
      <CheckInDetails scores={scores} stressSet={stressSet} onRemove={remove} />
    </SheetPage>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    hint: {
      ...typography.caption,
      textAlign: 'center',
      lineHeight: 17,
      paddingHorizontal: space.md,
    },
  }),
);
