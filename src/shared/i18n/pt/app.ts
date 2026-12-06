import type { app as en } from '../en/app';
import type { Messages } from '../messages';

export const app: Messages<typeof en> = {
  authGate: {
    syncIsOffSo:
      'A sincronização está desligada, então seu registro fica neste celular. Ative quando quiser em Ajustes › Conta e dados.',
    syncIsOffSo2:
      'A sincronização está desligada, então o Tern está salvando neste celular. Ainda não deu para copiar para cá o registro da sua conta; o Tern vai tentar de novo.',
    consentWithdrawnYourLog:
      'Consentimento retirado. Seu registro está neste celular, e a cópia da sua conta foi apagada.',
    consentWithdrawnAndYour:
      'Consentimento retirado. Seu registro está neste celular, mas ainda não deu para apagar a cópia da sua conta. Toque em Apagar meus dados para tentar de novo.',
    yourAccountCantSync:
      'Sua conta ainda não sincroniza, então por enquanto o Tern está salvando neste celular. Tudo passa para a sua conta assim que o Tern Plus for confirmado.',
    movedEntriesFromThis_one:
      '{{count}} registro foi movido deste celular para a sua conta.',
    movedEntriesFromThis_other:
      '{{count}} registros foram movidos deste celular para a sua conta.',
    couldntMoveThisPhones:
      'Ainda não deu para mover os dados deste celular para a sua conta. Eles estão seguros no celular, e o Tern vai tentar de novo.',
    ternPlusHasEnded:
      'O Tern Plus terminou, então agora seus dados ficam neste celular. Renove em Ajustes › Conta e dados para sincronizar de novo.',
    ternPlusHasEnded2:
      'O Tern Plus terminou, e ainda não deu para copiar os dados da sua conta para este celular. O Tern vai tentar de novo.',
    couldntOpenTernsStorage:
      'Não foi possível abrir o armazenamento do Tern neste celular. Nada será salvo por enquanto.',
  },
  remindersSync: {
    notificationsAreOffFor:
      'As notificações do Tern estão desativadas — ative nos ajustes do celular.',
  },
};
