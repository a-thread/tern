import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useTodayItems } from '../../hooks/useTodayItems';
import { ItemRow } from '../ItemRow/ItemRow';
import type { TrackerId } from '../../models/tracker';
import { t } from '@shared/i18n/i18n';

/** Earlier than yesterday has nothing open. Hidden when empty. `only` limits it to some trackers. */
export function LeftToDoList({ only }: { only?: readonly TrackerId[] } = {}) {
  const { isToday } = useViewedDay();
  const open = useTodayItems().flatMap(({ id, key, todo }) =>
    todo && (!only || only.includes(id)) ? [{ key, todo }] : [],
  );

  if (!open.length) return null;
  return (
    <>
      <GroupLabel>
        {isToday
          ? t('today.leftToDoList.leftToDo')
          : t('today.leftToDoList.leftFromYesterday')}
      </GroupLabel>
      <Group>
        {open.map(({ key, todo }) => (
          <ItemRow key={key} row={todo} />
        ))}
      </Group>
    </>
  );
}
