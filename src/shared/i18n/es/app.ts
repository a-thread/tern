import type { app as en } from '../en/app';
import type { Messages } from '../messages';

export const app: Messages<typeof en> = {
  authGate: {
    syncIsOffSo:
      'La sincronización está desactivada, así que tu registro se guarda en este teléfono. Actívala cuando quieras en Ajustes › Cuenta y datos.',
    syncIsOffSo2:
      'La sincronización está desactivada, así que Tern guarda todo en este teléfono. Aún no se pudo copiar aquí el registro de tu cuenta; Tern lo volverá a intentar.',
    consentWithdrawnYourLog:
      'Consentimiento retirado. Tu registro está en este teléfono y la copia de tu cuenta se borró.',
    consentWithdrawnAndYour:
      'Consentimiento retirado y tu registro está en este teléfono, pero aún no se pudo borrar la copia de tu cuenta. Usa Borrar mis datos para intentarlo de nuevo.',
    yourAccountCantSync:
      'Tu cuenta aún no puede sincronizar, así que por ahora Tern guarda todo en este teléfono. Todo pasará a tu cuenta cuando se confirme Tern Plus.',
    movedEntriesFromThis_one:
      'Se pasó {{count}} registro de este teléfono a tu cuenta.',
    movedEntriesFromThis_other:
      'Se pasaron {{count}} registros de este teléfono a tu cuenta.',
    couldntMoveThisPhones:
      'Aún no se pudieron pasar los datos de este teléfono a tu cuenta. Siguen a salvo en el teléfono, y Tern lo volverá a intentar.',
    ternPlusHasEnded:
      'Tern Plus terminó, así que ahora tus datos se guardan en este teléfono. Renuévalo en Ajustes › Cuenta y datos para volver a sincronizarlos.',
    ternPlusHasEnded2:
      'Tern Plus terminó, y aún no se pudieron copiar los datos de tu cuenta a este teléfono. Tern lo volverá a intentar.',
    couldntOpenTernsStorage:
      'No se pudo abrir el almacenamiento de Tern en este teléfono. Por ahora no se guardará nada.',
  },
  remindersSync: {
    notificationsAreOffFor:
      'Las notificaciones de Tern están desactivadas. Actívalas en los ajustes del sistema.',
  },
};
