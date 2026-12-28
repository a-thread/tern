import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Card, GroupLabel, Icon, IconBadge } from '@shared/components/ui';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { TipJar } from './components/TipJar/TipJar';
import { SupporterRow } from './components/SupporterRow/SupporterRow';
import { Letter } from './components/Letter/Letter';
import { t } from '@shared/i18n/i18n';

export default function AboutScreen() {
  const { colors, typography } = useTheme();
  const s = useStyles();
  return (
    <SettingsPage title={t('settings.about.aboutTern')}>
      <Card>
        <Text style={typography.heading}>
          {t('settings.about.aKinderTrackerBuilt')}
        </Text>
        <Text style={s.para}>{t('settings.about.ternIsNamedFor')}</Text>
      </Card>

      <GroupLabel>{t('settings.about.whatTernPromises')}</GroupLabel>
      <Card>
        <Text style={s.line}>{t('settings.about.rewardedForWhatYou')}</Text>
        <Text style={s.line}>{t('settings.about.restDaysCountAs')}</Text>
        <Text style={s.line}>{t('settings.about.hideTheNumbersOr')}</Text>
        <Text style={s.line}>{t('settings.about.noAdsNoAccount')}</Text>
        <Text style={s.line}>{t('settings.about.aTrackingToolNot')}</Text>
      </Card>

      <GroupLabel>{t('settings.about.aLetterFromAiden')}</GroupLabel>
      <Letter />

      <GroupLabel>{t('settings.about.supportTern')}</GroupLabel>
      <Card>
        <View style={s.maker}>
          <IconBadge bg={colors.sunTint}>
            <Icon name='feather' size={16} color={colors.sunDeep} />
          </IconBadge>
          <Text style={typography.heading}>
            {t('settings.about.bringTernAFish')}
          </Text>
        </View>
        <Text style={s.para}>{t('settings.about.ifTernHasHelped')}</Text>
        <TipJar />
      </Card>
      <SupporterRow />
    </SettingsPage>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    maker: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    para: { ...typography.meta, lineHeight: 19, marginTop: space.sm },
    line: { ...typography.meta, lineHeight: 19, marginTop: space.xs },
  }),
);
