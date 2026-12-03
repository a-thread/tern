import React from 'react';

import { Row } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { FlockBadge } from '../FlockBadge/FlockBadge';

/** You in Flying today while you fly privately: listed as hidden, and a tap to unhide. */
export function HiddenRow() {
  const { ternary, setPrivacy } = useTernary();
  const toast = useToast();
  if (!ternary?.flyPrivately) return null;
  const look = ternary.members.find((m) => m.you)?.look ?? 0;

  const unhide = () =>
    confirm({
      title: 'Stop flying privately?',
      message:
        'Friends will see you on the map and in Flying today on the days you show up.',
      action: 'Unhide me',
      destructive: false,
      onConfirm: () =>
        setPrivacy({
          flyPrivately: false,
          shareResting: ternary.shareResting,
        }).catch((e) => {
          console.warn('Could not save ternary privacy', e);
          toast.show('Couldn’t save that just now. Please try again.');
        }),
    });

  return (
    <Row
      icon={<FlockBadge look={look} faint />}
      title='You'
      sub='Friends don’t see you. Tap to unhide'
      subLink
      value='Hidden'
      onPress={unhide}
    />
  );
}
