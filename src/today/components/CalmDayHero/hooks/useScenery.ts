import { useEffect, useRef, useState } from 'react';

import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { RestScenes } from '@/today/models/restScene';

/** Eases toward `target` the way the sky changes, and starts there. Still with reduce motion. */
export function useScenery(target: number): number {
  const still = useReduceMotion();
  const [value, setValue] = useState(target);
  const current = useRef(value);
  current.current = value;

  useEffect(() => {
    if (still) {
      setValue(target);
      return;
    }
    const from = current.current;
    if (from === target) return;
    const started = Date.now();
    let last = 0;
    let frame = requestAnimationFrame(function tick() {
      const now = Date.now();
      const k = Math.min((now - started) / RestScenes.SKY_MS, 1);
      if (now - last >= 33 || k === 1) {
        last = now;
        setValue(from + (target - from) * k * k * (3 - 2 * k));
      }
      if (k < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, still]);

  return value;
}
