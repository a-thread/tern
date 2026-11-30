import { routeMilestones } from '../waypoints/models/milestone';
import { restingAt } from './models/stopover';
import {
  freeLook,
  routeOf,
  type TernaryMember,
  TernaryRules,
} from './models/ternary';
import type { TernaryRepository } from './ternary.repository';
import { SampleFriends } from './ternary.mock';

/**
 * Your real ternary with made-up friends mixed in, for trying the screens locally
 * (`sampleFriends`). Everything you do still goes to `repo` for real, except anything aimed
 * at a made-up friend, which is only remembered here. If the shared bird hasn't reached a
 * stop yet, it's shown at the second one so the recipe swap and postcards have something to
 * show; the ternary is marked `sample`, so no arrival bonus is paid for that.
 */
export function withSampleFriends(repo: TernaryRepository): TernaryRepository {
  let fishSent: string[] = [];
  let fishDay = '';
  const blocked = new Set<string>();
  const visible = (id: string) => !blocked.has(id);

  return {
    ...repo,
    async mine(today) {
      const real = await repo.mine(today);
      if (!real) return null;
      const sentToday = fishDay === today ? fishSent : [];
      // On whichever route the ternary flies; postcards stay on everyone's own (Greenland's).
      const route = routeOf(real);
      const stops = routeMilestones(route);
      const total = Math.max(real.total, stops[1].waypoints + 300);
      const stop = restingAt(total, route)?.id ?? `1-${stops[1].id}`;
      // Each made-up friend flies the bird they'd choose, or the next one nobody real (you
      // included) or made up already flies.
      const friends: TernaryMember[] = [];
      for (const m of SampleFriends.MEMBERS.filter((f) => visible(f.userId))) {
        const flying = [...real.members, ...friends].map((f) => ({
          ...f,
          you: false,
        }));
        friends.push({ ...m, look: freeLook(flying, m.look) });
      }
      return {
        ...real,
        sample: true,
        total,
        members: [...real.members, ...friends],
        fish: [
          ...(visible(SampleFriends.id('maya'))
            ? SampleFriends.fish(today)
            : []),
          ...real.fish,
        ],
        fishSentToday: real.fishSentToday + sentToday.length,
        fishSentTo: [...real.fishSentTo, ...sentToday],
        postcards: [...real.postcards, ...SampleFriends.postcards()],
        dishes: [
          ...real.dishes,
          ...SampleFriends.dishes(stop, `1-${stops[0].id}`).filter((d) =>
            visible(d.fromId),
          ),
        ],
        blocked: [
          ...real.blocked,
          ...SampleFriends.MEMBERS.filter((m) => !visible(m.userId)).map(
            (m) => ({ userId: m.userId, name: m.name }),
          ),
        ],
      };
    },
    async bringFish(toUserId, today) {
      if (!SampleFriends.isOne(toUserId))
        return repo.bringFish(toUserId, today);
      // The count is for one day: a new day starts it again.
      if (fishDay !== today) {
        fishDay = today;
        fishSent = [];
      }
      if (fishSent.length >= TernaryRules.MAX_FISH_PER_DAY) {
        throw new Error('That’s all the fish for today');
      }
      fishSent = [...fishSent, toUserId];
    },
    async block(userId) {
      if (SampleFriends.isOne(userId)) blocked.add(userId);
      else await repo.block(userId);
    },
    async unblock(userId) {
      if (SampleFriends.isOne(userId)) blocked.delete(userId);
      else await repo.unblock(userId);
    },
    async report(kind, target) {
      if (!SampleFriends.isOne(target)) await repo.report(kind, target);
    },
  };
}
