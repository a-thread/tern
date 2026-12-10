import { useEffect } from 'react';
import { AppState } from 'react-native';

const REFRESH_MS = 5 * 60 * 1000;

/** Re-reads health data when the app comes back to the front and every 5 minutes, while `on`. */
export function useHealthRefresh(load: () => unknown, on = true) {
  useEffect(() => {
    if (!on) return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') load();
    });
    const timer = setInterval(load, REFRESH_MS);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, [load, on]);
}
