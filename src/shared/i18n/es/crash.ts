import type { crash as en } from '../en/crash';
import type { Messages } from '../messages';

export const crash: Messages<typeof en> = {
  crash: {
    somethingWentWrong: 'Algo salió mal',
    ternRanIntoAn:
      'Tern encontró un error. Lo que ya habías guardado sigue ahí. Enviar los detalles ayuda a corregirlo.',
    tryAgain: 'Intentar de nuevo',
    sendDetails: 'Enviar detalles',
  },
};
