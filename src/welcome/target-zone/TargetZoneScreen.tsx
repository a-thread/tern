import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { FootNote, Group, Row } from '@shared/components/ui';
import { ZoneStepper } from '@shared/components/ZoneStepper/ZoneStepper';
import { useSettings } from '../../domain/settings/SettingsContext';
import {
  ZoneEnd,
  resolveZone,
  zoneScale,
} from '../../domain/food/models/intakeZone';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** The intake bars' zone, with a preview of where it sits. Skipped, it keeps following the target. */
export default function TargetZoneScreen() {
  const s = useStyles();
  const { settings } = useSettings();
  const zone = resolveZone(settings.calorieZone, settings.calorieTarget);
  const { zoneStart, zoneEnd } = zoneScale(0, zone);

  return (
    <WizardStep
      step={Step.TargetZone}
      title={t('welcome.targetZone.yourTargetZone')}
      body={t('welcome.targetZone.theRangeShownOn')}
    >
      <View
        style={s.preview}
        accessible
        accessibilityLabel={t('welcome.targetZone.zoneFromToCalories', {
          min: formatNumber(zone.min),
          max: formatNumber(zone.max),
        })}
      >
        <Text
          style={[s.zoneLabel, { left: `${zoneStart * 100}%` }]}
        >{`${formatNumber(zone.min)}–${formatNumber(zone.max)}`}</Text>
        <View style={s.track}>
          <View
            style={[
              s.zone,
              {
                left: `${zoneStart * 100}%`,
                width: `${(zoneEnd - zoneStart) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <Group>
        <Row
          title={t('welcome.targetZone.low')}
          right={<ZoneStepper end={ZoneEnd.Min} zone={zone} />}
        />
        <Row
          title={t('welcome.targetZone.high')}
          right={<ZoneStepper end={ZoneEnd.Max} zone={zone} />}
        />
      </Group>
      <FootNote>{t('welcome.targetZone.itStarts15Either')}</FootNote>
    </WizardStep>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    preview: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      paddingHorizontal: space.md + 1,
      paddingTop: space.xl + 4,
      paddingBottom: space.lg,
      marginVertical: space.lg,
    },
    track: { height: 8, borderRadius: 4, backgroundColor: colors.doveTint },
    zone: {
      position: 'absolute',
      top: -3,
      height: 14,
      borderRadius: 5,
      backgroundColor: colors.auroraTint,
    },
    zoneLabel: {
      ...typography.small,
      color: colors.aurora,
      position: 'absolute',
      top: space.sm,
      marginLeft: space.md + 1,
    },
  }),
);
