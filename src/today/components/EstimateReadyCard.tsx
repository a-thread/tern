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

/** Without Plus, once the log holds enough to estimate energy use. "Not now" is for good. */
export function EstimateReadyCard() {
  const { colors } = useTheme();
  const { settings, updateSettings } = useSettings();
  const { worthOffering } = useAdaptiveTarget();
  const navigation = useRootNavigation();
  if (!worthOffering || settings.onboarding.estimateOfferHidden) return null;

  const hide = () =>
    updateSettings({
      onboarding: { ...settings.onboarding, estimateOfferHidden: true },
    });

  return (
    <>
      <Group style={s.card}>
        <Row
          title={t('today.estimateReadyCard.ternCanNowEstimate')}
          sub={t('today.estimateReadyCard.comesWithTernPlus')}
          icon={
            <IconBadge bg={colors.auroraTint}>
              <Icon name='target' size={17} color={colors.aurora} />
            </IconBadge>
          }
          chevron
          onPress={() => navigation.navigate('Plus')}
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
