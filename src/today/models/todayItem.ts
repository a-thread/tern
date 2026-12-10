import type { ReactNode } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { IconName } from '@shared/components/ui/Icon';
import type { ColorToken } from '@shared/theme/palette';
import type { RootStackParamList } from '../../navigation/types';

/** The things Today keeps track of, one hook each. */
export enum TrackerId {
  Meals = 'meals',
  Weight = 'weight',
  Water = 'water',
  CheckIn = 'checkIn',
  Medication = 'medication',
  Movement = 'movement',
  Goal = 'goal',
}

/** Where each tracker's rows sit, in both lists; gaps leave room for new trackers. */
export class TrackerOrder {
  static readonly MEALS = 10;
  static readonly WEIGHT = 20;
  static readonly WATER = 30;
  static readonly CHECK_IN = 40;
  static readonly MEDICATION = 50;
  static readonly MOVEMENT = 60;
  static readonly GOAL = 70;
}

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
  /** A control under the row; it stays visible while the list is folded. */
  below?: ReactNode;
};

export type TodayItem = {
  id: TrackerId;
  /** Unique among the day's items. */
  key: string;
  /** What within the tracker it is about (a medication id, a meal); reminders tell them apart. */
  subject?: string;
  order: number;
  todo?: TodoRow;
  done?: DoneRow;
  /** Counts as done for today's reminders; may differ from showing a done row (one meal logged isn't all). */
  doneForReminders: boolean;
};

/** Stable: items of one tracker keep the order their hook gave them. */
export function sortItems(items: readonly TodayItem[]): TodayItem[] {
  return [...items].sort((a, b) => a.order - b.order);
}
