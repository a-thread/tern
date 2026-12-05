import type { navigation as en } from '../en/navigation';
import type { Messages } from '../messages';

export const navigation: Messages<typeof en> = {
  tabs: {
    today: 'Hoje',
    food: 'Comida',
    trends: 'Tendências',
    journey: 'Jornada',
    journeyAFishIs: 'Jornada, tem um peixe esperando por você',
    journeyFishAreWaiting:
      'Jornada, tem {{waiting}} peixes esperando por você',
  },
};
