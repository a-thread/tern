import React from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@shared/theme';
import { useTheme } from '@shared/theme/useTheme';
import { Group, Icon, IconBadge, Row } from '@shared/components/ui';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useAdaptiveTarget } from '@/domain/food/hooks/useAdaptiveTarget';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/** Once the log can estimate energy use and nothing is using it. "Not now" is for good. */
export function EstimateReadyCard() {
  const { colors } = useTheme();
  const { settings, updateSettings } = useSettings();
  const { worthOffering, locked } = useAdaptiveTarget();
  const navigation = useRootNavigation();
  if (!worthOffering || settings.onboarding.estimateOfferHidden) return null;

  const hide = () =>
    updateSettings({
      onboarding: { ...settings.onboarding, estimateOfferHidden: true },
    });

  const open = () => {
    if (locked) {
      navigation.navigate('Plus', { showTarget: true });
      return;
    }
    updateSettings({ adaptTarget: true, askAim: true });
    navigation.navigate('Settings', { screen: 'Targets' });
  };

  return (
    <>
      <Group style={s.card}>
        <Row
          title={t('today.estimateReadyCard.ternCanNowEstimate')}
          sub={
            locked
              ? t('today.estimateReadyCard.comesWithTernPlus')
              : t('today.estimateReadyCard.turnOnSuggestions')
          }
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
        <LinkButton label={t('shared.action.notNow')} onPress={hide} />
      </View>
    </>
  );
}

const s = StyleSheet.create({
  card: { marginTop: space.md, marginBottom: space.sm },
  notNow: { alignItems: 'flex-start', paddingHorizontal: space.xs },
});
