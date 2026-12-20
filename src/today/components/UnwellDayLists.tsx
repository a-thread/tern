import React from 'react';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { LeftToDoList } from './LeftToDoList';
import { DoneList } from './DoneList/DoneList';
import { DayNoteCard } from './DayNoteCard/DayNoteCard';
import { LogSomethingLink } from './LogSomethingLink';
import { UnwellTrackers } from '../models/unwellTrackers';

/** What was logged stays in "Today so far"; only medication, water and the check-in are left to do. */
export function UnwellDayLists({
  onReveal,
  leaving,
}: {
  onReveal: () => void;
  leaving: boolean;
}) {
  const { editable } = useViewedDay();

  return (
    <>
      <LeftToDoList only={UnwellTrackers.SHOWN} />
      <DoneList quietWhenEmpty />
      {editable && !leaving ? <LogSomethingLink onPress={onReveal} /> : null}
      <DayNoteCard />
    </>
  );
}
