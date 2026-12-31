import React, { useContext, useLayoutEffect } from 'react';

import LoadingScene from './components/LoadingScene/LoadingScene';
import { LoadingContext } from './LoadingHost';

interface LoadingScreenProps {
  background?: string;
  /** Drawn here and not by the host, for a wait inside a modal, which covers the host. */
  inline?: boolean;
}

export default function LoadingScreen({
  background,
  inline = false,
}: LoadingScreenProps) {
  const host = useContext(LoadingContext);
  const show = inline ? null : host;
  useLayoutEffect(() => show?.({ background }), [show, background]);
  return show ? null : <LoadingScene background={background} />;
}
