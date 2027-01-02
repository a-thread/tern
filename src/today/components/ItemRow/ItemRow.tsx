import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { Icon, IconBadge, Row } from '@shared/components/ui';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { useOpenWaterSheet } from '../../hooks/useOpenWaterSheet';
import type { DoneRow, RowIcon, TodoRow } from '../../hooks/todayItem';
import { DoneBadge } from './components/DoneBadge/DoneBadge';

/** One Today row from a tracker's item; a done row without an icon gets the tick.
 * The row comes in as a prop because this draws every tracker's rows, so there's no one Context to read. */
export function ItemRow({
  row,
  arrived = false,
}: {
  row: TodoRow | DoneRow;
  /** Just ticked off, so the done tick draws itself. */
  arrived?: boolean;
}) {
  const navigation = useRootNavigation();
  const openWaterSheet = useOpenWaterSheet();
  const { onPress } = row;
  return (
    <Row
      title={row.title}
      sub={row.sub}
      icon={
        row.icon ? <ItemIcon icon={row.icon} /> : <DoneBadge draw={arrived} />
      }
      right={row.right}
      // A to-do row's `right` is a button; a done row's is only the word "Undo".
      rightControl={!('brief' in row) && !!row.right}
      chevron={row.chevron}
      onPress={
        onPress ? () => onPress({ navigation, openWaterSheet }) : undefined
      }
    />
  );
}

function ItemIcon({ icon }: { icon: RowIcon }) {
  const { colors } = useTheme();
  return (
    <IconBadge bg={colors[icon.bg]}>
      <Icon name={icon.name} size={16} color={colors[icon.color]} />
    </IconBadge>
  );
}
