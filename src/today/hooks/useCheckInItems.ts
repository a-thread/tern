import { useMood } from '../../domain/mood/MoodContext';
import { MoodMetric, scoreWord } from '../../domain/mood/models/moodEntry';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { t } from '@shared/i18n/i18n';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { TodayItem } from './todayItem';

/** The mood and stress check-in, to do or done. */
export function useCheckInItems(): TodayItem[] {
  const { isToday, editable } = useViewedDay();
  const mood = useMood();
  const checkIn = mood.enabled ? mood.onDay : undefined;
  return [
    {
      id: TrackerId.CheckIn,
      key: 'check-in',
      order: TrackerOrder.CHECK_IN,
      doneForReminders: checkIn !== undefined,
      todo:
        editable && mood.enabled && !checkIn
          ? {
              title: t('today.leftToDoList.checkIn'),
              sub: isToday
                ? t('today.leftToDoList.howAreYourMood')
                : t('today.leftToDoList.howWereYourMood'),
              icon: {
                name: 'emoticon-happy-outline',
                color: 'violet',
                bg: 'violetTint',
              },
              chevron: true,
              onPress: ({ navigation }) => navigation.navigate('CheckIn'),
            }
          : undefined,
      done: checkIn
        ? {
            title: t('today.doneList.moodCheckIn'),
            sub: t('today.doneList.moodStress', {
              mood: checkIn.mood,
              scoreWord: scoreWord(MoodMetric.Mood, checkIn.mood),
              stress: checkIn.stress,
              scoreWord2: scoreWord(MoodMetric.Stress, checkIn.stress),
            }),
            brief: t('today.doneList.checkInBrief'),
            chevron: editable,
            onPress: editable
              ? ({ navigation }) => navigation.navigate('CheckIn')
              : undefined,
          }
        : undefined,
    },
  ];
}
