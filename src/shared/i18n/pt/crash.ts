import type { crash as en } from '../en/crash';
import type { Messages } from '../messages';

export const crash: Messages<typeof en> = {
  crash: {
    somethingWentWrong: 'Algo deu errado',
    ternRanIntoAn:
      'O Tern encontrou um erro. Tudo o que você já tinha salvo continua lá. Enviar os detalhes ajuda a corrigir o problema.',
    aReportIsSent:
      'O Tern encontrou um erro. Tudo o que você já tinha salvo continua lá. Um relatório do erro é enviado automaticamente para ajudar na correção, e você também pode enviar os detalhes por e-mail.',
    tryAgain: 'Tentar de novo',
    sendDetails: 'Enviar detalhes',
  },
};
