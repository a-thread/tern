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
 * Your ternary on Journey. While taking a break it keeps one quiet row, since this card is the
 * only way into the ternary and hiding it mustn't lock the person out.
 */
export function TernaryCard() {
  const { colors } = useTheme();
  const { available, ready, ternary, hidden } = useTernary();
  const { settings, updateSettings } = useSettings();
  const navigation = useRootNavigation();
  const auth = useAuth();
  const plus = useSubscription();

  if (!available) {
    // Plus bought on the phone only needs the account friends can fly with. Signed in with
    // Plus but on the phone's log (consent, sync trouble) there is nothing to offer.
    const needsAccount = plus.active && auth !== null && !auth.session;
    // Hiding the offer of Plus doesn't hide the way in once they have it.
    const dismissed = settings.onboarding.ternaryPreviewHidden && !needsAccount;
    if (settings.hideTernary || dismissed) return null;
    if (!plus.locked && !needsAccount) return null;
    const open = () =>
      needsAccount
        ? auth.openSignIn({ toSignUp: true })
        : navigation.navigate('Plus');
    return (
      <>
        <GroupLabel>{t('journey.ternaryCard.flyWithFriends')}</GroupLabel>
        <Group>
          <Row
            title={t('journey.ternaryCard.ternariesShareABird')}
            sub={
              needsAccount
                ? t('journey.ternaryCard.makeAnAccount')
                : t('journey.ternaryCard.withTernPlus')
            }
            icon={
              <IconBadge bg={colors.auroraTint}>
                <Icon name='feather' size={17} color={colors.aurora} />
              </IconBadge>
            }
            chevron
            onPress={open}
          />
        </Group>
        {needsAccount ? null : (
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
        )}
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
