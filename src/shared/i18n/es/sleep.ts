import type { sleep as en } from '../en/sleep';
import type { Messages } from '../messages';

export const sleep: Messages<typeof en> = {
  sleepScreen: {
    title: 'Sueño',
    howDidYouSleep: '¿Cómo dormiste?',
    rating: 'Cómo dormiste',
    pickOne: 'Elige cómo fue',
    noTimes: 'Aún sin horas',
    fromHealth: 'De {{healthApp}}',
    useMyOwnTimes: 'Usar mis propias horas',
    useHealthTimes: 'Usar las horas de {{healthApp}}',
    bedtime: 'Hora de dormir',
    wakeTime: 'Despertar',
    window: 'Sueño de {{from}} a {{to}}',
    dragHint: 'Arrastra cualquier extremo para cambiar la hora.',
    later: '15 minutos más tarde',
    earlier: '15 minutos antes',
    remove: 'Quitar esta noche',
    removeRating: 'Quitar la calificación',
    onlyForYou: 'Solo para que lo revises tú. No da puntos y nada se juzga.',
  },
};
