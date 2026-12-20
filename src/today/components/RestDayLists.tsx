import React from 'react';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { IntakeBars } from '@shared/components/IntakeBars/IntakeBars';
import { useFood } from '@/domain/food/FoodContext';
import { DoneList } from './DoneList/DoneList';
import { DayNoteCard } from './DayNoteCard/DayNoteCard';
import { LogSomethingLink } from './LogSomethingLink';

/** "Log something" brings back the usual lists (not while the tern is flying off). */
export function RestDayLists({
  onReveal,
  leaving,
}: {
  onReveal: () => void;
  leaving: boolean;
}) {
  const { editable } = useViewedDay();
  const { foodLog } = useFood();

  return (
    <>
      {editable && !leaving ? <LogSomethingLink onPress={onReveal} /> : null}
      <DoneList quietWhenEmpty />
      <DayNoteCard />
      {foodLog.length > 0 ? <IntakeBars /> : null}
    </>
  );
}
