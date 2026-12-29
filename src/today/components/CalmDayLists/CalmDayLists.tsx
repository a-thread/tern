import React from 'react';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { IntakeBars } from '@shared/components/IntakeBars/IntakeBars';
import { useFood } from '@/domain/food/FoodContext';
import { LeftToDoList } from '../LeftToDoList/LeftToDoList';
import { DoneList } from '../DoneList/DoneList';
import { DayNoteCard } from '../DayNoteCard/DayNoteCard';
import { LogSomethingLink } from './components/LogSomethingLink/LogSomethingLink';
import { CalmKind } from '../../hooks/useCalmDay';
import { UnwellTrackers } from './models/unwellTrackers';

/**
 * Rest and unwell days share one order. "Log something" brings back the usual lists;
 * an unwell day keeps medication, water and the check-in.
 */
export function CalmDayLists({
  kind,
  onReveal,
  leaving,
}: {
  kind: CalmKind;
  onReveal: () => void;
  leaving: boolean;
}) {
  const { editable } = useViewedDay();
  const { foodLog } = useFood();

  return (
    <>
      {editable && !leaving ? <LogSomethingLink onPress={onReveal} /> : null}
      {kind === CalmKind.Unwell ? (
        <LeftToDoList only={UnwellTrackers.SHOWN} />
      ) : null}
      <DoneList quietWhenEmpty />
      <DayNoteCard />
      {foodLog.length > 0 ? <IntakeBars /> : null}
    </>
  );
}
