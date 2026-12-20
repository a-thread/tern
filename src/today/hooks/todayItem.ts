import type { ReactNode } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { BurstLook } from '@shared/components/PickBurst/models/burstLook';
import type { IconName } from '@shared/components/ui/Icon';
import type { ColorToken } from '@shared/theme/palette';
import type { RootStackParamList } from '../../navigation/types';
import type { TrackerStatus } from '../models/tracker';

/** What a row's tap can reach; the lists supply it, so the item hooks also run outside navigation (reminders). */
export type TodayActions = {
  navigation: NativeStackNavigationProp<RootStackParamList>;
  openWaterSheet: () => void;
};

export type RowIcon = { name: IconName; color: ColorToken; bg: ColorToken };

type RowBase = {
  title: string;
  sub?: string;
  onPress?: (actions: TodayActions) => void;
  chevron?: boolean;
  /** A trailing action or word: water's quick add, "Mark taken", "Undo". */
  right?: ReactNode;
};

/** A row in "Left to do". */
export type TodoRow = RowBase & { icon: RowIcon };

/** A row in "Today so far". */
export type DoneRow = RowBase & {
  /** Without one, the done tick. */
  icon?: RowIcon;
  /** Lower-case phrase for the folded summary: "took metformin". */
  brief: string;
  /** What the row throws when it arrives here; without one, it just drops in. */
  burst?: BurstLook;
  /** A control under the row; it stays visible while the list is folded. */
  below?: ReactNode;
};

/** One tracker's rows for the viewed day. */
export type TodayItem = TrackerStatus & {
  /** Unique among the day's items. */
  key: string;
  todo?: TodoRow;
  done?: DoneRow;
};
