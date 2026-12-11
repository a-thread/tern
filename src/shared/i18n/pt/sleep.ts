import type { sleep as en } from '../en/sleep';
import type { Messages } from '../messages';

export const sleep: Messages<typeof en> = {
  sleepScreen: {
    title: 'Sono',
    howDidYouSleep: 'Como você dormiu?',
    rating: 'Como você dormiu',
    pickOne: 'Escolha como foi',
    noTimes: 'Ainda sem horários',
    fromHealth: 'Do app {{healthApp}}',
    useMyOwnTimes: 'Usar meus próprios horários',
    useHealthTimes: 'Usar os horários do app {{healthApp}}',
    bedtime: 'Hora de dormir',
    wakeTime: 'Acordou',
    window: 'Sono das {{from}} às {{to}}',
    dragHint: 'Arraste qualquer ponta para mudar o horário.',
    later: '15 minutos depois',
    earlier: '15 minutos antes',
    remove: 'Remover esta noite',
    removeRating: 'Remover a avaliação',
    onlyForYou: 'Só para você rever. Não vale pontos e nada é julgado.',
  },
};
