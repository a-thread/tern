import React from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@shared/theme';
import { useTheme } from '@shared/theme/useTheme';
import { Group, Icon, IconBadge, Row } from '@shared/components/ui';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useAdaptiveTarget } from '@/domain/food/hooks/useAdaptiveTarget';
import { TargetAccess, TargetPrompt } from '@/domain/food/models/targetPrompt';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/**
 * What stands between the log and target suggestions: turning them on, once the log can
 * estimate energy use, then picking an aim. "Not now" is for good.
 */
export function EstimateReadyCard() {
  const { colors } = useTheme();
  const { settings, updateSettings } = useSettings();
  const { access, prompt, turnOff } = useAdaptiveTarget();
  const navigation = useRootNavigation();
  const needsAim = prompt === TargetPrompt.PickAim;
  if (!needsAim && prompt !== TargetPrompt.Offer) return null;
  const locked = access === TargetAccess.Locked;

  const hide = () =>
    updateSettings({
      onboarding: { ...settings.onboarding, estimateOfferHidden: true },
    });

  const open = () => {
    if (locked) {
      navigation.navigate('Plus', { showTarget: true });
      return;
    }
    if (!needsAim) updateSettings({ adaptTarget: true, askAim: true });
    navigation.navigate('Settings', { screen: 'Targets' });
  };

  let title: string = t('today.estimateReadyCard.ternCanNowEstimate');
  let sub: string = locked
    ? t('today.estimateReadyCard.comesWithTernPlus')
    : t('today.estimateReadyCard.turnOnSuggestions');
  if (needsAim) {
    title = t('settings.adaptiveTargetCard.adaptiveTarget');
    sub = t('settings.adaptiveTargetCard.pickAnAim');
  }

  return (
    <>
      <Group style={s.card}>
        <Row
          title={title}
          sub={sub}
          icon={
            <IconBadge bg={colors.auroraTint}>
              <Icon name='target' size={17} color={colors.aurora} />
            </IconBadge>
          }
          chevron
          onPress={open}
        />
      </Group>
      <View style={s.notNow}>
        <LinkButton
          label={t('shared.action.notNow')}
          onPress={needsAim ? turnOff : hide}
        />
      </View>
    </>
  );
}

const s = StyleSheet.create({
  card: { marginTop: space.md, marginBottom: space.sm },
  notNow: { alignItems: 'flex-start', paddingHorizontal: space.xs },
});
