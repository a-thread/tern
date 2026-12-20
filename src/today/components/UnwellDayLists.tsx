import React from 'react';

import { useViewedDay } from '@shared/state/ViewedDayContext';
import { LeftToDoList } from './LeftToDoList';
import { DoneList } from './DoneList/DoneList';
import { DayNoteCard } from './DayNoteCard/DayNoteCard';
import { LogSomethingLink } from './LogSomethingLink';
import { UnwellTrackers } from '../models/unwellTrackers';

/** Medication, water and the check-in; "Log something" brings back the usual lists. */
export function UnwellDayLists({ onReveal }: { onReveal: () => void }) {
  const { editable } = useViewedDay();

  return (
    <>
      <LeftToDoList only={UnwellTrackers.TRACKERS} />
      <DoneList only={UnwellTrackers.TRACKERS} quietWhenEmpty />
      {editable ? <LogSomethingLink onPress={onReveal} /> : null}
      <DayNoteCard />
    </>
  );
}
