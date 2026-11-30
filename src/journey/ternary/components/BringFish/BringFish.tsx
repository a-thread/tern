import React from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@shared/theme';
import { FootNote, GroupLabel } from '@shared/components/ui';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { fishable, TernaryRules } from '@/domain/ternary/models/ternary';
import { useBringFish } from './hooks/useBringFish';
import { FishGift } from './components/FishGift/FishGift';
import { FriendTile } from './components/FriendTile/FriendTile';
import { LeapingFish } from './components/LeapingFish/LeapingFish';

/**
 * Fish brought to you, and bringing one to a friend: terns court and feed each other with
 * fish. Any friend can be brought one, quiet or not, and it waits for them without a
 * notification, so it never reads as "come back". Fish earn nothing.
 */
export function BringFish() {
  const { ternary } = useTernary();
  const fish = useBringFish();
  if (!ternary) return null;

  const left = Math.max(
    TernaryRules.MAX_FISH_PER_DAY - ternary.fishSentToday,
    0,
  );
  const friends = fishable(ternary.members);
  // Nobody to bring one to yet: the invite card above says how to fix that.
  if (!friends.length && !ternary.fish.length) return null;
  const { leap } = fish;

  return (
    <View ref={fish.room} collapsable={false}>
      {ternary.fish.map((f) => (
        <FishGift key={f.id} fromName={f.fromName} />
      ))}

      <GroupLabel>Bring someone a fish</GroupLabel>
      <View style={s.grid}>
        {friends.map((m) => (
          <FriendTile
            key={m.userId}
            name={m.name}
            off={!left}
            disabled={!left || fish.busy}
            catches={fish.catches[m.userId] ?? 0}
            badgeRef={fish.badgeRef(m.userId)}
            onPress={() => {
              if (left) fish.bring(m);
            }}
          />
        ))}
      </View>
      {/* Your side: the fish leaps from here, where your fish for today are counted. */}
      <View ref={fish.launch} collapsable={false}>
        <FootNote>
          {!friends.length
            ? 'Once friends join, you can bring them a fish here.'
            : left
              ? `A fish waits in their tern’s bill until they next open Tern. You can bring ${left} more today.`
              : 'That’s all the fish for today. You can bring more tomorrow.'}
        </FootNote>
      </View>
      {leap ? (
        <LeapingFish
          key={`${leap.userId}-${fish.catches[leap.userId] ?? 0}`}
          from={leap.from}
          to={leap.to}
          onLanded={() => fish.land(leap)}
        />
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
