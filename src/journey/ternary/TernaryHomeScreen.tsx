import React, { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { WaterSplashLayer } from '@shared/components/WaterSplashLayer/WaterSplashLayer';
import { useTernary } from '@/domain/ternary/TernaryContext';
import {
  flockWithLooks,
  hiddenFromFriends,
  Presence,
  routeOf,
} from '@/domain/ternary/models/ternary';
import { promptFor, restingAt } from '@/domain/ternary/models/stopover';
import { useTernaryNavigation } from '../../navigation/useAppNavigation';
import type { TernaryStackParamList } from './navigation';
import { TernaryPage } from './components/TernaryPage/TernaryPage';
import { TernaryIntro } from './components/TernaryIntro/TernaryIntro';
import { FlockMap } from './components/FlockMap/FlockMap';
import { BringFish } from './components/BringFish/BringFish';
import { InviteCard } from './components/InviteCard/InviteCard';
import { FlockBadge } from './components/FlockBadge/FlockBadge';
import { HiddenRow } from './components/HiddenRow/HiddenRow';

/**
 * Your ternary: the shared bird and who's flying with it today, fish, and the way to the
 * recipe swap, postcards and the ternary's settings. Out of a ternary, starting or joining
 * one. Only the friends who are here are listed; nobody is ever shown as missing.
 */
export default function TernaryHomeScreen({
  route,
}: Partial<NativeStackScreenProps<TernaryStackParamList, 'TernaryHome'>>) {
  const { available, ternary, reload } = useTernary();
  const navigation = useTernaryNavigation();
  const arrived = Boolean(route?.params?.arrived);
  const focused = useIsFocused();
  useEffect(() => {
    if (focused) reload();
  }, [focused, reload]);

  if (!available) {
    return (
      <TernaryPage title='Ternary'>
        <FootNote>
          Ternaries come with Tern Plus and an account, since friends fly
          together through Tern’s server.
        </FootNote>
      </TernaryPage>
    );
  }
  if (!ternary) {
    return (
      <TernaryPage title='Fly with friends'>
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

      <GroupLabel>Flying today</GroupLabel>
      <Group>
        <HiddenRow />
        {here.map(({ member: m, look }) => (
          <Row
            key={m.userId}
            icon={
              <FlockBadge look={look} faint={m.presence === Presence.Resting} />
            }
            title={m.you ? 'You' : m.name}
            value={m.presence === Presence.Resting ? 'Resting' : 'Here'}
          />
        ))}
        {here.length || ternary.flyPrivately ? null : (
          <Row title='Nobody yet today' sub='Whoever shows up will fly here' />
        )}
      </Group>

      {/* A fish's landing splashes past the friend's tile, not clipped to it. */}
      <WaterSplashLayer>
        <BringFish />
      </WaterSplashLayer>

      <GroupLabel>Together</GroupLabel>
      <Group>
        <Row
          title='Recipe swap'
          sub={
            stop
              ? `Share a meal you love · ${promptFor(stop.id)}`
              : 'Opens when your shared bird reaches its first stop'
          }
          chevron
          onPress={() => navigation.navigate('RecipeSwap')}
        />
        <Row
          title='Postcards'
          sub='From the stops on each of your own journeys'
          chevron
          onPress={() => navigation.navigate('Postcards')}
        />
        <Row
          title='Ternary settings'
          sub='What you share, inviting friends, leaving'
          chevron
          onPress={() => navigation.navigate('TernarySettings')}
        />
        <Row
          title='How does it work?'
          sub='What you can do together, and what friends see'
          chevron
          onPress={() => navigation.navigate('AboutTernary')}
        />
      </Group>
    </TernaryPage>
  );
}
