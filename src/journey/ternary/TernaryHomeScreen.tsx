import React, { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { WaterSplashLayer } from '@shared/components/WaterSplashLayer/WaterSplashLayer';
import { useTernary } from '../../domain/ternary/TernaryContext';
import {
  flockWithLooks,
  hiddenFromFriends,
  Presence,
  routeOf,
} from '../../domain/ternary/models/ternary';
import { promptFor, restingAt } from '../../domain/ternary/models/stopover';
import { useTernaryNavigation } from '../../navigation/useAppNavigation';
import type { TernaryStackParamList } from './navigation';
import { TernaryPage } from './components/TernaryPage/TernaryPage';
import { TernaryIntro } from './components/TernaryIntro/TernaryIntro';
import { FlockMap } from './components/FlockMap/FlockMap';
import { BringFish } from './components/BringFish/BringFish';
import { InviteCard } from './components/InviteCard/InviteCard';
import { FlockBadge } from './components/FlockBadge/FlockBadge';
import { HiddenRow } from './components/HiddenRow/HiddenRow';
import { TernaryLoadFailed } from '../components/TernaryLoadFailed/TernaryLoadFailed';
import { t } from '@shared/i18n/i18n';

/**
 * Your ternary: the shared bird and who's flying with it today, fish, and the way to the
 * recipe swap, postcards and the ternary's settings. Out of a ternary, starting or joining
 * one. Only the friends who are here are listed; nobody is ever shown as missing.
 */
export default function TernaryHomeScreen({
  route,
}: Partial<NativeStackScreenProps<TernaryStackParamList, 'TernaryHome'>>) {
  const { available, ready, failed, ternary, reload } = useTernary();
  const navigation = useTernaryNavigation();
  const arrived = Boolean(route?.params?.arrived);
  const focused = useIsFocused();
  useEffect(() => {
    if (focused) reload();
  }, [focused, reload]);

  if (!available) {
    return (
      <TernaryPage title={t('journey.ternaryHome.ternary')}>
        <FootNote>{t('journey.ternaryHome.ternariesComeWithTern')}</FootNote>
      </TernaryPage>
    );
  }
  // Not the intro yet: a member would see an offer to start one while theirs loads.
  if (!ternary && !ready) {
    return (
      <TernaryPage title={t('journey.ternaryHome.ternary')}>{null}</TernaryPage>
    );
  }
  if (!ternary && failed) {
    return (
      <TernaryPage title={t('journey.ternaryHome.ternary')}>
        <TernaryLoadFailed />
      </TernaryPage>
    );
  }
  if (!ternary) {
    return (
      <TernaryPage title={t('journey.ternaryHome.flyWithFriends')}>
        <TernaryIntro />
      </TernaryPage>
    );
  }

  // While you fly privately you're listed once, as hidden, whether or not you showed up.
  const here = flockWithLooks(ternary.members).filter(
    ({ member }) => !hiddenFromFriends(ternary, member),
  );
  const stop = restingAt(ternary.total, routeOf(ternary));
  return (
    <TernaryPage
      title={ternary.name}
      top={
        <FlockMap
          arriving={arrived}
          onArrived={() => navigation.setParams({ arrived: undefined })}
        />
      }
    >
      <InviteCard />

      <GroupLabel>{t('journey.ternaryHome.flyingToday')}</GroupLabel>
      <Group>
        <HiddenRow />
        {here.map(({ member: m, look }) => (
          <Row
            key={m.userId}
            icon={
              <FlockBadge look={look} faint={m.presence === Presence.Resting} />
            }
            title={m.you ? t('journey.ternaryHome.you') : m.name}
            value={
              m.presence === Presence.Resting
                ? t('journey.ternaryHome.resting')
                : t('journey.ternaryHome.here')
            }
          />
        ))}
        {here.length || ternary.flyPrivately ? null : (
          <Row
            title={t('journey.ternaryHome.nobodyYetToday')}
            sub={t('journey.ternaryHome.whoeverShowsUpWill')}
          />
        )}
      </Group>

      {/* A fish's landing splashes past the friend's tile, not clipped to it. */}
      <WaterSplashLayer>
        <BringFish />
      </WaterSplashLayer>

      <GroupLabel>{t('journey.ternaryHome.together')}</GroupLabel>
      <Group>
        <Row
          title={t('journey.ternaryHome.recipeSwap')}
          sub={
            stop
              ? t('journey.ternaryHome.shareAMealYou', {
                  promptFor: promptFor(stop.id),
                })
              : t('journey.ternaryHome.opensWhenYourShared')
          }
          chevron
          onPress={() => navigation.navigate('RecipeSwap')}
        />
        <Row
          title={t('journey.ternaryHome.postcards')}
          sub={t('journey.ternaryHome.fromTheStopsOn')}
          chevron
          onPress={() => navigation.navigate('Postcards')}
        />
        <Row
          title={t('journey.ternaryHome.ternarySettings')}
          sub={t('journey.ternaryHome.whatYouShareInviting')}
          chevron
          onPress={() => navigation.navigate('TernarySettings')}
        />
        <Row
          title={t('journey.ternaryHome.howDoesItWork')}
          sub={t('journey.ternaryHome.whatYouCanDo')}
          chevron
          onPress={() => navigation.navigate('AboutTernary')}
        />
      </Group>
    </TernaryPage>
  );
}
