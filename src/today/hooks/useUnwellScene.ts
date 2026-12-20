import { useUnwellDays } from '@/domain/unwell-days/UnwellDaysContext';
import { useUnwellDay, type UnwellDay } from './useUnwellDay';
import { useScenePresence, type ScenePresence } from './useScenePresence';

/** The unwell day with its tern: it flies in when the day is marked here, and off when cleared. */
export type UnwellScene = UnwellDay &
  ScenePresence & {
    /** The scene is up: the day is unwell, or the tern is still taking off. */
    showScene: boolean;
  };

export function useUnwellScene(): UnwellScene {
  const unwell = useUnwellDay();
  const { ready } = useUnwellDays();
  const presence = useScenePresence(unwell.isUnwell, ready);
  return {
    ...unwell,
    ...presence,
    showScene: unwell.isUnwell || presence.leaving,
  };
}
