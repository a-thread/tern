import { useCallback } from 'react';
import { Share } from 'react-native';

import { useTernary } from '@/domain/ternary/TernaryContext';
import { joinLinkFor } from '@/domain/ternary/models/joinLink';
import { t } from '@shared/i18n/i18n';

/** Opens the share sheet with a link to join your ternary, and its code for typing in. */
export function useInvite() {
  const { ternary } = useTernary();
  return useCallback(() => {
    if (!ternary) return;
    Share.share({
      message: t('journey.useInvite.flyWithMeIn', {
        name: ternary.name,
        joinLinkFor: joinLinkFor(ternary.inviteCode),
        inviteCode: ternary.inviteCode,
      }),
    }).catch(() => {});
  }, [ternary]);
}
