import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useTodayItems } from '../hooks/useTodayItems';
import { ItemRow } from './ItemRow/ItemRow';
import { t } from '@shared/i18n/i18n';

/** Earlier than yesterday has nothing open. Hidden when empty. */
export function LeftToDoList() {
  const { isToday } = useViewedDay();
  const open = useTodayItems().flatMap(({ key, todo }) =>
    todo ? [{ key, todo }] : [],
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
