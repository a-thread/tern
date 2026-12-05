import React from 'react';

import { Row } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { FlockBadge } from '../FlockBadge/FlockBadge';
import { t } from '@shared/i18n/i18n';

/** You in Flying today while you fly privately: listed as hidden, and a tap to unhide. */
export function HiddenRow() {
  const { ternary, setPrivacy } = useTernary();
  const toast = useToast();
  if (!ternary?.flyPrivately) return null;
  const look = ternary.members.find((m) => m.you)?.look ?? 0;

  const unhide = () =>
    confirm({
      title: t('journey.hiddenRow.stopFlyingPrivately'),
      message: t('journey.hiddenRow.friendsWillSeeYou'),
      action: t('journey.hiddenRow.unhideMe'),
      destructive: false,
      onConfirm: () =>
        setPrivacy({
          flyPrivately: false,
          shareResting: ternary.shareResting,
        }).catch((e) => {
          console.warn('Could not save ternary privacy', e);
          toast.show(t('journey.hiddenRow.couldntSaveThatJust'));
        }),
    });

  return (
    <Row
      icon={<FlockBadge look={look} faint />}
      title={t('journey.hiddenRow.you')}
      sub={t('journey.hiddenRow.friendsDontSeeYou')}
      subLink
      value={t('journey.hiddenRow.hidden')}
      onPress={unhide}
    />
  );
}
