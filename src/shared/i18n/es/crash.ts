import type { crash as en } from '../en/crash';
import type { Messages } from '../messages';

export const crash: Messages<typeof en> = {
  crash: {
    somethingWentWrong: 'Algo salió mal',
    ternRanIntoAn:
      'Tern tuvo un problema. Lo que ya habías guardado sigue ahí. Enviar los detalles ayuda a que se corrija.',
    tryAgain: 'Intentar de nuevo',
    sendDetails: 'Enviar detalles',
  },
};
