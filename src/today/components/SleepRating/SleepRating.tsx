import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { ScoreChoice } from '@shared/components/ScoreChoice/ScoreChoice';
import { useSleep } from '@/domain/sleep/SleepContext';
import { SleepScale } from '@/domain/sleep/models/sleepScale';
import { t } from '@shared/i18n/i18n';

/** How long the pick plays (bounce and sparkles) before saving it folds the row away. */
export const PICK_SHOWS_MS = 800;

/** Rates the viewed day's night in one tap, under its row; the row folds it away once rated. */
export function SleepRating() {
  const { colors } = useTheme();
  const { day } = useViewedDay();
  const sleep = useSleep();
  const still = useReduceMotion();
  const [picked, setPicked] = useState<{ day: string; n: number } | null>(null);

  const rate = useRef(sleep.rate);
  rate.current = sleep.rate;
  const unsaved = useRef<{ day: string; n: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const saveNow = useRef(() => {
    clearTimeout(timer.current);
    const pick = unsaved.current;
    unsaved.current = null;
    if (pick) rate.current(pick.day, pick.n);
    setPicked(null);
  }).current;

  // Leaving or changing day mid-animation still saves the pick, for the day it was made on.
  useEffect(() => saveNow, [day, saveNow]);

  const pick = (n: number) => {
    unsaved.current = { day, n };
    if (still) {
      saveNow();
      return;
    }
    setPicked({ day, n });
    clearTimeout(timer.current);
    timer.current = setTimeout(saveNow, PICK_SHOWS_MS);
  };

  return (
    <View style={s.wrap}>
      <ScoreChoice
        compact
        lively
        words={SleepScale.WORDS}
        label={t('today.doneList.rateTheNight')}
        value={picked?.day === day ? picked.n : null}
        onChange={pick}
        color={colors.night}
        tint={colors.nightTint}
      />
    </View>
  );
}

// In line with the row's title, past its icon.
const s = StyleSheet.create({
  wrap: { paddingLeft: 52, paddingRight: 13, paddingBottom: 10 },
});
