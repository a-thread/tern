import type { navigation as en } from '../en/navigation';
import type { Messages } from '../messages';

export const navigation: Messages<typeof en> = {
  tabs: {
    today: 'Hoy',
    food: 'Comida',
    trends: 'Tendencias',
    journey: 'Viaje',
    journeyAFishIs: 'Viaje, te espera un pez',
    journeyFishAreWaiting: 'Viaje, te esperan {{waiting}} peces',
  },
};
