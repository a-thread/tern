import { useRef, useState } from 'react';
import { PanResponder } from 'react-native';
import * as Haptics from 'expo-haptics';

import { useMood } from '../../domain/mood/MoodContext';
import {
  clampScore,
  MoodMetric,
  MoodScale,
} from '../../domain/mood/models/moodEntry';
import { ScoreRuler } from '../models/scoreRuler';

/** The two scores being set, which one is showing, and the drag that changes it. */
export function useCheckInScores() {
  const { onDay: todays } = useMood();
  // A new check-in starts in the middle, not at the last one, so yesterday's score doesn't
  // anchor today's. Editing the day's own check-in starts from what was saved.
  const start = (m: MoodMetric) => todays?.[m] ?? MoodScale.DEFAULT;
  const [scores, setScores] = useState({
    mood: start(MoodMetric.Mood),
    stress: start(MoodMetric.Stress),
  });
  const [active, setActiveState] = useState<MoodMetric>(MoodMetric.Mood);
  // Stress sits behind the switch, so a new check-in doesn't count it as answered until it has
  // been looked at or moved; otherwise Save would quietly store the starting score.
  const [stressSet, setStressSet] = useState(todays !== undefined);
  const scoresRef = useRef(scores);
  const activeRef = useRef(active);
  activeRef.current = active;

  const setActive = (metric: MoodMetric) => {
    if (metric === MoodMetric.Stress) setStressSet(true);
    setActiveState(metric);
  };

  const setScore = (metric: MoodMetric, v: number) => {
    const next = { ...scoresRef.current, [metric]: clampScore(v) };
    if (next[metric] !== scoresRef.current[metric]) Haptics.selectionAsync();
    scoresRef.current = next;
    setScores(next);
  };

  const dragStart = useRef(0);
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        dragStart.current = scoresRef.current[activeRef.current];
      },
      onPanResponderMove: (_evt, gesture) => {
        setScore(
          activeRef.current,
          dragStart.current - gesture.dx / ScoreRuler.TICK_W,
        );
      },
    }),
  ).current;

  return {
    scores,
    active,
    stressSet,
    setActive,
    setScore,
    /** The latest score, for a step taken before the screen has re-rendered. */
    scoreNow: (metric: MoodMetric) => scoresRef.current[metric],
    panHandlers: panResponder.panHandlers,
  };
}
