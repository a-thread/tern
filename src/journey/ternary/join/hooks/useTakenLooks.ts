import { useEffect, useState } from 'react';

import { useTernary } from '@/domain/ternary/TernaryContext';
import { cleanInviteCode, TernaryRules } from '@/domain/ternary/models/ternary';

const NONE: ReadonlySet<number> = new Set();

/**
 * The birds already flown in the ternary `code` opens, once it's a whole code. Empty until
 * then, or if it can't be found or reached: joining still gives you a free one.
 */
export function useTakenLooks(code: string): ReadonlySet<number> {
  const { available, looksTaken } = useTernary();
  const cleaned = cleanInviteCode(code);
  const whole = cleaned.length === TernaryRules.INVITE_LENGTH;
  const [taken, setTaken] = useState<{
    code: string;
    looks: ReadonlySet<number>;
  } | null>(null);

  useEffect(() => {
    if (!available || !whole) return;
    let alive = true;
    looksTaken(cleaned)
      .then((looks) => {
        if (alive) setTaken({ code: cleaned, looks: new Set(looks ?? []) });
      })
      .catch((e) => console.warn('Could not see which birds are taken', e));
    return () => {
      alive = false;
    };
  }, [available, whole, cleaned, looksTaken]);

  // Only the answer for the code as it is now, not one typed before.
  return taken?.code === cleaned && whole ? taken.looks : NONE;
}
