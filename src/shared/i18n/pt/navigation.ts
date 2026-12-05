import type { navigation as en } from '../en/navigation';
import type { Messages } from '../messages';

// STILL IN ENGLISH: replace every value with the Portuguese.
export const navigation: Messages<typeof en> = {
  tabs: {
    today: 'Today',
    food: 'Food',
    trends: 'Trends',
    journey: 'Journey',
    journeyAFishIs: 'Journey, a fish is waiting for you',
    journeyFishAreWaiting: 'Journey, {{waiting}} fish are waiting for you',
  },
};
