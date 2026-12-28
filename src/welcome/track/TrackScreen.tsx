import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import {
  FootNote,
  Group,
  GroupLabel,
  Icon,
  IconBadge,
  type IconName,
  SegmentedControl,
  ToggleRow,
} from '@shared/components/ui';
import { Units } from '@shared/utils/units';
import { useSettings } from '../../domain/settings/SettingsContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

const UNITS: readonly Units[] = [Units.Imperial, Units.Metric];

/** A row's badge, in the colour of what it tracks (as in Settings). */
function Badge({
  name,
  color,
  tint,
}: {
  name: IconName;
  color: string;
  tint: string;
}) {
  return (
    <IconBadge bg={tint}>
      <Icon name={name} size={16} color={color} />
    </IconBadge>
  );
}

/** No name here: that belongs to an account. */
export default function TrackScreen() {
  const { colors } = useTheme();
  const { settings, updateSettings } = useSettings();

  return (
    <WizardStep
      step={Step.Track}
      title={t('welcome.track.whatToKeepTrack')}
      body={t('welcome.track.pickAFewYou')}
    >
      <GroupLabel>{t('welcome.track.alongsideYourSteps')}</GroupLabel>
      <Group>
        <ToggleRow
          title={t('welcome.track.food')}
          sub={t('welcome.track.mealsWithCaloriesAnd')}
          icon={
            <Badge
              name='silverware-fork-knife'
              color={colors.kelp}
              tint={colors.kelpTint}
            />
          }
          on={settings.trackFood}
          onToggle={(v) => updateSettings({ trackFood: v })}
        />
        <ToggleRow
          title={t('welcome.track.weight')}
          sub={t('welcome.track.shownAsAWeekly')}
          icon={
            <Badge
              name='scale-bathroom'
              color={colors.water}
              tint={colors.waterTint}
            />
          }
          on={settings.trackWeight}
          onToggle={(v) => updateSettings({ trackWeight: v })}
        />
        <ToggleRow
          title={t('welcome.track.water')}
          sub={t('welcome.track.glassesThroughTheDay')}
          icon={
            <Badge
              name='water-outline'
              color={colors.glacierDeep}
              tint={colors.glacierTint}
            />
          }
          on={settings.trackWater}
          onToggle={(v) => updateSettings({ trackWater: v })}
        />
        <ToggleRow
          title={t('welcome.track.moodAndStress')}
          sub={t('welcome.track.aShortDailyCheck')}
          icon={
            <Badge
              name='emoticon-happy-outline'
              color={colors.violet}
              tint={colors.violetTint}
            />
          }
          on={settings.trackMood}
          onToggle={(v) => updateSettings({ trackMood: v })}
        />
        <ToggleRow
          title={t('welcome.track.sleep')}
          sub={t('welcome.track.fromARingOrWatch')}
          icon={
            <Badge
              name='weather-night'
              color={colors.night}
              tint={colors.nightTint}
            />
          }
          on={settings.trackSleep}
          onToggle={(v) =>
            updateSettings({ trackSleep: v, sleepDecided: true })
          }
        />
        <ToggleRow
          title={t('welcome.track.movement')}
          sub={t('welcome.track.swimsRidesLiftingAnd')}
          icon={
            <Badge name='bike' color={colors.sunDeep} tint={colors.sunTint} />
          }
          on={settings.trackMovement}
          onToggle={(v) => updateSettings({ trackMovement: v })}
        />
      </Group>
      <FootNote>{t('welcome.track.stepsAreAlwaysPart')}</FootNote>

      <GroupLabel>{t('welcome.track.units')}</GroupLabel>
      <SegmentedControl
        options={UNITS}
        value={settings.units}
        onChange={(units) => updateSettings({ units })}
        label={(u) =>
          u === Units.Imperial
            ? t('welcome.track.poundsOunces')
            : t('welcome.track.kilogramsMl')
        }
      />
    </WizardStep>
  );
}
