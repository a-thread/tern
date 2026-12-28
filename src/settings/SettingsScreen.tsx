import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { useTheme } from '@shared/theme/useTheme';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import {
  FootNote,
  Group,
  GroupLabel,
  IconBadge,
  PushHeader,
} from '@shared/components/ui';
import type { SettingsStackParamList } from '../navigation/types';
import { useData } from '../domain/settings/DataContext';
import { useSettings } from '../domain/settings/SettingsContext';
import { ProfileSection } from './components/ProfileSection/ProfileSection';
import { SectionRow } from './components/SectionRow/SectionRow';
import { UnitsRow } from './components/UnitsRow/UnitsRow';
import { AccountSection } from './components/AccountSection/AccountSection';
import { remindersSummary } from './models/settingsSummary';
import { useHealthDataSummary } from './hooks/useHealthDataSummary';
import { useSleepSummary } from './hooks/useSleepSummary';
import { activitySummary } from './models/activitySummary';
import { foodSummary } from './models/foodSummary';
import { weightSummary } from './models/weightSummary';
import { waterSummary } from './models/waterSummary';
import { moodSummary } from './models/moodSummary';
import { notesSummary } from './models/notesSummary';
import { medicationSummary } from './models/medicationSummary';
import { dataSummary } from './models/dataSummary';
import { logHome } from './models/logHome';
import { usePlusLapsed } from './hooks/usePlusLapsed';
import { useAuth } from '../domain/auth/AuthContext';
import { useTipJar } from '../domain/tip-jar/TipJarContext';
import { aboutSummary } from './about/models/aboutSummary';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<SettingsStackParamList, 'SettingsRoot'>;

/** One summary row per section, so the page fits on a screen. */
export default function SettingsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { available: dataAvailable, canImport } = useData();
  const { settings } = useSettings();
  const healthSummary = useHealthDataSummary();
  const sleepLine = useSleepSummary();
  const auth = useAuth();
  const lapsed = usePlusLapsed();
  const hasTips = useTipJar().tips.length > 0;
  const home = auth
    ? logHome({ signedIn: Boolean(auth.session), lapsed })
    : null;

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.settings.settings')}
        backLabel={t('shared.action.back')}
        onBack={() => navigation.getParent()?.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 60,
        }}
      >
        <ProfileSection />

        <GroupLabel>{t('settings.settings.tracking')}</GroupLabel>
        <Group>
          <SectionRow
            icon='shoe-print'
            color={colors.sunDeep}
            tint={colors.sunTint}
            title={t('settings.settings.stepsAndActivity')}
            summary={activitySummary(settings)}
            onPress={() => navigation.navigate('ActivitySettings')}
          />
          <SectionRow
            icon='silverware-fork-knife'
            color={colors.kelp}
            tint={colors.kelpTint}
            title={t('settings.settings.food')}
            summary={foodSummary(settings)}
            onPress={() => navigation.navigate('FoodSettings')}
          />
          <SectionRow
            icon='scale-bathroom'
            color={colors.glacierDeep}
            tint={colors.glacierTint}
            title={t('settings.settings.weight')}
            summary={weightSummary(settings)}
            onPress={() => navigation.navigate('WeightSettings')}
          />
          <SectionRow
            icon='water-outline'
            color={colors.water}
            tint={colors.waterTint}
            title={t('settings.settings.water')}
            summary={waterSummary(settings)}
            onPress={() => navigation.navigate('WaterSettings')}
          />
          <SectionRow
            icon='emoticon-happy-outline'
            color={colors.violet}
            tint={colors.violetTint}
            title={t('settings.settings.moodAndStress')}
            summary={moodSummary(settings)}
            onPress={() => navigation.navigate('MoodSettings')}
          />
          <SectionRow
            icon='weather-night'
            color={colors.night}
            tint={colors.nightTint}
            title={t('settings.settings.sleep')}
            summary={sleepLine}
            onPress={() => navigation.navigate('SleepSettings')}
          />
          <SectionRow
            icon='note-text-outline'
            color={colors.driftwood}
            tint={colors.driftwoodTint}
            title={t('settings.settings.notes')}
            summary={notesSummary(settings)}
            onPress={() => navigation.navigate('NotesSettings')}
          />
          <SectionRow
            icon='pill'
            color={colors.aurora}
            tint={colors.auroraTint}
            title={t('settings.settings.medication')}
            summary={medicationSummary(settings)}
            onPress={() => navigation.navigate('Medication')}
          />
        </Group>

        <GroupLabel>{t('settings.settings.app')}</GroupLabel>
        <Group>
          <SectionRow
            icon='bell-outline'
            color={colors.coral}
            tint={colors.coralTint}
            title={t('settings.settings.reminders')}
            summary={remindersSummary(settings)}
            onPress={() => navigation.navigate('RemindersSettings')}
          />
          <SectionRow
            icon='heart-pulse'
            color={colors.coral}
            tint={colors.coralTint}
            title={t('settings.settings.healthData')}
            summary={healthSummary}
            onPress={() => navigation.navigate('HealthData')}
          />
          <UnitsRow
            icon={
              <IconBadge bg={colors.doveTint}>
                <MaterialCommunityIcons
                  name='ruler'
                  size={17}
                  color={colors.ink2}
                />
              </IconBadge>
            }
          />
          {/* Signed in, the profile card at the top opens this page instead. */}
          {dataAvailable && !auth?.session ? (
            <SectionRow
              icon='database-outline'
              color={colors.driftwood}
              tint={colors.driftwoodTint}
              title={t('settings.settings.yourData')}
              summary={dataSummary({ home, canImport })}
              onPress={() => navigation.navigate('DataSettings')}
            />
          ) : null}
          <SectionRow
            icon='information-outline'
            color={colors.sunDeep}
            tint={colors.sunTint}
            title={t('settings.settings.aboutTern')}
            summary={aboutSummary(hasTips)}
            onPress={() => navigation.navigate('About')}
          />
        </Group>

        <AccountSection />

        {/* The food databases are credited while food is logged, where they're used. */}
        {settings.trackFood ? (
          <FootNote>{t('settings.settings.nutritionDataFromOpen')}</FootNote>
        ) : null}
      </ScrollView>
    </View>
  );
}
