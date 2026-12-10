import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { useViewedDay } from '@shared/state/ViewedDayContext';

/** Days ahead are only for planning meals on Food; coming back to Today shows today. */
export function useNoDayAhead() {
  const { planning, showToday } = useViewedDay();
  useFocusEffect(
    useCallback(() => {
      if (planning) showToday();
    }, [planning, showToday]),
  );
}
