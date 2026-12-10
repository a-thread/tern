import { useCallback, useState } from 'react';

/** `showing` holds until fully closed: opening a milestone over the modal left both stuck. */
export function useWaterSheet() {
  const [visible, setVisible] = useState(false);
  const [showing, setShowing] = useState(false);

  const open = useCallback(() => {
    setVisible(true);
    setShowing(true);
  }, []);
  const close = useCallback(() => setVisible(false), []);
  const hidden = useCallback(() => setShowing(false), []);

  return { visible, showing, open, close, hidden };
}
