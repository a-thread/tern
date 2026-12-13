import { useEffect, useState } from 'react';

/** `on`, held for `ms` after it turns off, so a layer keeps moving while it fades out. */
export function useLingering(on: boolean, ms: number): boolean {
  const [held, setHeld] = useState(on);
  useEffect(() => {
    if (on) {
      setHeld(true);
      return;
    }
    const timer = setTimeout(() => setHeld(false), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return on || held;
}
