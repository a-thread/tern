import { useCallback } from 'react';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useToast } from '@shared/state/ToastContext';
import { addDays } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { useActivity } from '../../domain/activity/ActivityContext';
import { useUnwellDays } from '../../domain/unwell-days/UnwellDaysContext';
import { canEditUnwellDay } from '../../domain/unwell-days/models/unwellDayWindow';
import { easeLayout } from '../utils/easeLayout';

export type UnwellDay = {
  isUnwell: boolean;
  /** The viewed day can be marked or cleared (`UnwellDayWindow`). */
  canEdit: boolean;
  tomorrowMarked: boolean;
  /** Marks the viewed day; replacing a rest day comes with an undo on a toast. */
  mark: () => void;
  clear: () => void;
  keepTomorrow: () => void;
};

export function useUnwellDay(): UnwellDay {
  const { day, today } = useViewedDay();
  const { days, markUnwell, unmarkUnwell, keepUnwell } = useUnwellDays();
  const { storedRestDays, setRestDay } = useActivity();
  const toast = useToast();
  const tomorrow = addDays(today, 1);

  const clear = useCallback(() => {
    easeLayout(); // the page glides to its new shape
    unmarkUnwell(day);
  }, [day, unmarkUnwell]);

  const mark = useCallback(() => {
    easeLayout();
    // A day is rest or unwell, never both; undoing the marking brings the rest day back.
    const hadRest = storedRestDays.has(day);
    if (!markUnwell(day)) return;
    if (!hadRest) return;
    // Taking a day either way is undone from the link under the week strip; replacing a rest day
    // also offers to bring it back.
    setRestDay(day, false);
    toast.show(t('today.unwellDay.marked'), {
      label: t('shared.action.undo'),
      onPress: () => {
        unmarkUnwell(day);
        setRestDay(day, true);
      },
    });
  }, [day, markUnwell, unmarkUnwell, storedRestDays, setRestDay, toast]);

  const keepTomorrow = useCallback(() => {
    if (!keepUnwell(1)) return;
    toast.show(t('today.unwellDay.markedTomorrow'), {
      label: t('shared.action.undo'),
      onPress: () => unmarkUnwell(tomorrow),
    });
  }, [keepUnwell, unmarkUnwell, toast, tomorrow]);

  return {
    isUnwell: days.has(day),
    canEdit: day <= today && canEditUnwellDay(day, today),
    tomorrowMarked: days.has(tomorrow),
    mark,
    clear,
    keepTomorrow,
  };
}
