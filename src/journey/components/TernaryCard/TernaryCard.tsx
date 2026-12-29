import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, IconBadge, Icon, Row } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { flock } from '@/domain/ternary/models/ternary';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';
import { TernaryLoadFailed } from '../TernaryLoadFailed/TernaryLoadFailed';

/**
 * Nothing without Plus, so it never nags. It stays as one row during a break, being the only
 * way back into the ternary.
 */
export function TernaryCard() {
  const { colors } = useTheme();
  const { available, ready, failed, ternary, hidden } = useTernary();
  const { updateSettings } = useSettings();
  const navigation = useRootNavigation();
  if (!available || !ready) return null;

  if (!ternary && !failed) {
    return (
      <>
        <GroupLabel>{t('journey.ternaryCard.flyWithFriends')}</GroupLabel>
        <Group>
          <Row
            title={t('journey.ternaryCard.startOrJoinA')}
            sub={t('journey.ternaryCard.aFewFriendsOne')}
            icon={
              <IconBadge bg={colors.auroraTint}>
                <Icon name='feather' size={17} color={colors.aurora} />
              </IconBadge>
            }
            chevron
            onPress={() => navigation.navigate('Ternary')}
          />
        </Group>
      </>
    );
  }

  // Before the error: hidden stays hidden when it can't be read, and this row is the way back.
  if (hidden) {
    return (
      <>
        <GroupLabel>{t('journey.ternaryCard.yourTernary')}</GroupLabel>
        <Group>
          <Row
            title={t('journey.ternaryCard.yourTernaryIsHidden')}
            sub={t('journey.ternaryCard.showItOnJourney')}
            subLink
            onPress={() => updateSettings({ hideTernary: false })}
          />
        </Group>
      </>
    );
  }

  if (!ternary) {
    return (
      <>
        <GroupLabel>{t('journey.ternaryCard.yourTernary2')}</GroupLabel>
        <TernaryLoadFailed />
      </>
    );
  }

  const flying = flock(ternary.members).map((m) =>
    m.you ? t('journey.ternaryCard.you') : m.name,
  );
  const fish = ternary.fish.length;
  return (
    <>
      <GroupLabel>{t('journey.ternaryCard.yourTernary2')}</GroupLabel>
      <Group>
        <Row
          title={ternary.name}
          sub={[
            flying.length
              ? t('journey.ternaryCard.flyingToday', {
                  names: flying.join(', '),
                })
              : t('journey.ternaryCard.yourSharedBird'),
            fish ? t('journey.ternaryCard.fishForYou', { count: fish }) : null,
          ]
            .filter(Boolean)
            .join(' · ')}
          icon={
            <IconBadge bg={colors.auroraTint}>
              <Icon name='feather' size={17} color={colors.aurora} />
            </IconBadge>
          }
          chevron
          onPress={() => navigation.navigate('Ternary')}
        />
      </Group>
    </>
  );
}
