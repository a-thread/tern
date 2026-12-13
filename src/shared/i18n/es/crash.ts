import type { crash as en } from '../en/crash';
import type { Messages } from '../messages';

export const crash: Messages<typeof en> = {
  crash: {
    somethingWentWrong: 'Algo salió mal',
    ternRanIntoAn:
      'Tern tuvo un problema. Lo que ya habías guardado sigue ahí. Enviar los detalles ayuda a que se corrija.',
    aReportIsSent:
      'Tern tuvo un problema. Lo que ya habías guardado sigue ahí. Se envía automáticamente un informe del error para ayudar a corregirlo, y también puedes enviar los detalles por correo.',
    tryAgain: 'Intentar de nuevo',
    sendDetails: 'Enviar detalles',
  },
};
