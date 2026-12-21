import React from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@shared/theme';

import { useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, IconBadge, Icon, Row } from '@shared/components/ui';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { useAuth } from '@/domain/auth/AuthContext';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { flock } from '@/domain/ternary/models/ternary';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/**
 * Your ternary on Journey: who's flying with the shared bird today, and any fish waiting.
 * Without an account with Plus, one quiet row saying what it is, which can be hidden. Out of
 * a ternary, one quiet row to start or join one. While taking a break, one quiet row to show
 * it again: this card is the only way into the ternary, so hiding it mustn't lock the person
 * out.
 */
export function TernaryCard() {
  const { colors } = useTheme();
  const { available, ready, ternary, hidden } = useTernary();
  const { settings, updateSettings } = useSettings();
  const navigation = useRootNavigation();
  const auth = useAuth();
  const plus = useSubscription();

  if (!available) {
    if (settings.onboarding.ternaryPreviewHidden) return null;
    // Plus bought on the phone only needs the account friends can fly with.
    const open = () =>
      plus.active && auth && !auth.session
        ? auth.openSignIn({ toSignUp: true })
        : navigation.navigate('Plus');
    return (
      <>
        <GroupLabel>{t('journey.ternaryCard.flyWithFriends')}</GroupLabel>
        <Group>
          <Row
            title={t('journey.ternaryCard.ternariesShareABird')}
            sub={t('journey.ternaryCard.withTernPlus')}
            icon={
              <IconBadge bg={colors.auroraTint}>
                <Icon name='feather' size={17} color={colors.aurora} />
              </IconBadge>
            }
            chevron
            onPress={open}
          />
        </Group>
        <View style={s.hide}>
          <LinkButton
            label={t('journey.ternaryCard.hide')}
            onPress={() =>
              updateSettings({
                onboarding: {
                  ...settings.onboarding,
                  ternaryPreviewHidden: true,
                },
              })
            }
          />
        </View>
      </>
    );
  }
  if (!ready) return null;

  if (!ternary) {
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

const s = StyleSheet.create({
  hide: {
    alignItems: 'flex-start',
    paddingTop: space.sm,
    paddingHorizontal: space.xs,
  },
});
