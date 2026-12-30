import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export enum LoadState {
  Loading,
  Loaded,
  Failed,
}

/** On focus and on `deps` change; a stale read is dropped. Include any re-read trigger in `deps`. */
export function useFocusLoad<T>(
  load: () => Promise<T>,
  apply: (loaded: T) => void,
  deps: React.DependencyList,
  warning: string,
  onFail?: () => void,
) {
  // A re-read keeps the last state, so what's on screen doesn't blink.
  const [state, setState] = useState(LoadState.Loading);
  const [attempt, setAttempt] = useState(0);
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      load()
        .then((loaded) => {
          if (cancelled) return;
          apply(loaded);
          setState(LoadState.Loaded);
        })
        .catch((e) => {
          console.warn(warning, e);
          if (cancelled) return;
          onFail?.();
          setState(LoadState.Failed);
        });
      return () => {
        cancelled = true;
      };
      // The caller lists everything `load` and `apply` read; the triggers are not inputs.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, attempt]),
  );
  const retry = () => {
    setState(LoadState.Loading);
    setAttempt((n) => n + 1);
  };
  return { state, retry };
}
