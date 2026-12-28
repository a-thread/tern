import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import {
  Card,
  FootNote,
  GroupLabel,
  Icon,
  IconBadge,
} from '@shared/components/ui';
import type { IconName } from '@shared/components/ui/Icon';
import { TernaryRules } from '@/domain/ternary/models/ternary';
import { TernaryPage } from '../components/TernaryPage/TernaryPage';
import { Bullet } from '../components/Bullet/Bullet';
import { SettingsLink } from './components/SettingsLink/SettingsLink';
import { Feature } from './components/Feature/Feature';
import { FlockPicture } from './components/FlockPicture/FlockPicture';
import { Language, t } from '@shared/i18n/i18n';

class VisibilityIcons {
  static readonly SEEN: IconName = 'eye-outline';
  static readonly HIDDEN: IconName = 'eye-off-outline';
}

/** A feature's picture: its icon on a soft tint of its colour, as on Journey's rows. */
const badge = (name: IconName, bg: string, color: string) => (
  <IconBadge bg={bg} size={40}>
    <Icon name={name} size={22} color={color} />
  </IconBadge>
);

/**
 * How a ternary works, for someone who has never used anything like it: what you can do
 * together, what friends can see, and what they never see. Short sentences and everyday
 * words; what a ternary is and why you'd want one is on Fly with friends. The settings it
 * mentions are links, once you're in a ternary that has them.
 */
export default function AboutTernaryScreen() {
  const { colors } = useTheme();
  const resting = t('journey.aboutTernary.resting', {
    link: Language.SLOT,
  }).split(Language.SLOT);
  const offTheMap = t('journey.aboutTernary.offTheMap', {
    link: Language.SLOT,
  }).split(Language.SLOT);
  return (
    <TernaryPage title={t('journey.aboutTernary.howDoesItWork')}>
      <GroupLabel>{t('journey.aboutTernary.whatYouCanDo')}</GroupLabel>
      <Card>
        <Feature
          first
          picture={<FlockPicture />}
          title={t('journey.aboutTernary.flyOneBirdTogether')}
        >
          <Bullet first>{t('journey.aboutTernary.eachDayYouShow')}</Bullet>
          <Bullet>
            {t('journey.aboutTernary.whenYourSharedBird', {
              arrivalPoints: TernaryRules.ARRIVAL_POINTS,
            })}
          </Bullet>
        </Feature>
        <Feature
          picture={badge('fish', colors.sunTint, colors.sunDeep)}
          title={t('journey.aboutTernary.sendFish')}
        >
          {t('journey.aboutTernary.sendEachOtherUp', {
            maxFishPerDay: TernaryRules.MAX_FISH_PER_DAY,
          })}
        </Feature>
        <Feature
          picture={badge(
            'email-outline',
            colors.glacierTint,
            colors.glacierDeep,
          )}
          title={t('journey.aboutTernary.sendPostcards')}
        >
          {t('journey.aboutTernary.whenYourOwnBird')}
        </Feature>
        <Feature
          picture={badge('silverware-fork-knife', colors.kelpTint, colors.kelp)}
          title={t('journey.aboutTernary.swapMeals')}
        >
          <Bullet first>{t('journey.aboutTernary.shareYourSavedMeals')}</Bullet>
          <Bullet>{t('journey.aboutTernary.saveAFriendsMeal')}</Bullet>
        </Feature>
      </Card>

      <GroupLabel>{t('journey.aboutTernary.whatFriendsCanSee')}</GroupLabel>
      <Card>
        <Bullet first icon={VisibilityIcons.SEEN} iconColor={colors.kelp}>
          {t('journey.aboutTernary.thatYouShowedUp')}
        </Bullet>
        <Bullet icon={VisibilityIcons.SEEN} iconColor={colors.kelp}>
          {resting[0]}
          <SettingsLink>{t('journey.aboutTernary.turnThatOn')}</SettingsLink>
          {resting[1]}
        </Bullet>
        <Bullet icon={VisibilityIcons.SEEN} iconColor={colors.kelp}>
          {t('journey.aboutTernary.theFishPostcardsAnd')}
        </Bullet>
      </Card>

      <GroupLabel>{t('journey.aboutTernary.whatFriendsNeverSee')}</GroupLabel>
      <Card>
        <Bullet first icon={VisibilityIcons.HIDDEN}>
          {t('journey.aboutTernary.whatYouEatOr')}
        </Bullet>
        <Bullet icon={VisibilityIcons.HIDDEN}>
          {t('journey.aboutTernary.howMuchYouWalk')}
        </Bullet>
        <Bullet icon={VisibilityIcons.HIDDEN}>
          {t('journey.aboutTernary.yourStreakOrHow')}
        </Bullet>
        <Bullet icon={VisibilityIcons.HIDDEN}>
          {t('journey.aboutTernary.caloriesOrNutritionIn')}
        </Bullet>
      </Card>

      <FootNote>
        {offTheMap[0]}
        <SettingsLink>
          {t('journey.aboutTernary.flyPrivatelyInTernary')}
        </SettingsLink>
        {offTheMap[1]}
      </FootNote>
    </TernaryPage>
  );
}
