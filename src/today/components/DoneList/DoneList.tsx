import React, { useState } from 'react';
import { View } from 'react-native';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import {
  FOLDED_ROWS,
  LogRewardTarget,
} from '@shared/components/LogReward/LogRewardLayer';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import type { DoneRow } from '../../hooks/todayItem';
import { useTodayItems } from '../../hooks/useTodayItems';
import { ItemRow } from '../ItemRow/ItemRow';
import { Arrive } from './components/Arrive/Arrive';
import { useArrivals } from './hooks/useArrivals';
import { DoneBadge } from '../ItemRow/components/DoneBadge/DoneBadge';
import { foldedRows, foldLabel, foldSummary } from './models/doneFold';
import { t } from '@shared/i18n/i18n';

/** Read-only before yesterday, except "Meals logged" still opens the day in Food. Past four rows it folds into one. */
export function DoneList({
  quietWhenEmpty = false,
}: { quietWhenEmpty?: boolean } = {}) {
  const { day, today, isToday, editable } = useViewedDay();
  const items = useTodayItems();
  const done = items.flatMap(({ key, done: row }) =>
    row ? [{ key, row, right: row.right }] : [],
  );
  const arrived = useArrivals(
    day,
    items.filter((i) => i.todo).map((i) => i.key),
    done.map((d) => d.key),
  );
  const belowOnly = (key: string, below: DoneRow['below']) =>
    below ? [<View key={`${key}-below`}>{below}</View>] : [];
  const rowFor = (key: string, row: DoneRow) => (
    <LogRewardTarget name={key}>
      <Arrive arrived={arrived.has(key)} burst={row.burst}>
        <ItemRow row={row} arrived={arrived.has(key)} />
      </Arrive>
    </LogRewardTarget>
  );
  // The day it was opened on, so another day starts folded again.
  const [openedOn, setOpenedOn] = useState<string | null>(null);

  // An older day with nothing on it says so; today and yesterday have "Left to do" above.
  if (!done.length)
    return editable || quietWhenEmpty ? null : (
      <FootNote>{t('today.doneList.nothingLoggedThisDay')}</FootNote>
    );
  const heading = isToday
    ? t('today.doneList.todaySoFar')
    : dayWord(day, today);
  const folded = foldedRows(done);
  const briefs = folded?.map(({ row }) => row.brief) ?? [];
  return (
    <>
      <GroupLabel>{heading}</GroupLabel>
      {folded && openedOn !== day ? (
        <Group>
          <LogRewardTarget key='fold' name={FOLDED_ROWS}>
            <Row
              title={foldSummary(briefs)}
              icon={<DoneBadge />}
              chevron
              onPress={() => setOpenedOn(day)}
              accessibilityLabel={foldLabel(heading, briefs)}
            />
          </LogRewardTarget>
          {done.flatMap(({ key, row }) =>
            folded.some((f) => f.key === key)
              ? // Inline controls stay visible while their row is folded.
                belowOnly(key, row.below)
              : [
                  <View key={key}>
                    {rowFor(key, row)}
                    {row.below}
                  </View>,
                ],
          )}
        </Group>
      ) : (
        <Group>
          {done.map(({ key, row }) => (
            <View key={key}>
              {rowFor(key, row)}
              {row.below}
            </View>
          ))}
          {folded ? (
            <Row
              key='fold-again'
              title={t('today.doneList.showLess')}
              onPress={() => setOpenedOn(null)}
            />
          ) : null}
        </Group>
      )}
    </>
  );
}
