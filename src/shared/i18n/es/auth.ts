import type { auth as en } from '../en/auth';
import type { Messages } from '../messages';

export const auth: Messages<typeof en> = {
  healthConsent: {
    saving: 'Guardando…',
    who: 'Quién:',
    purlieusLlcTheMaine:
      'Purlieus LLC, la empresa de Maine que desarrolla Tern, es responsable de tus datos.',
    what: 'Qué:',
    foodWeighInsWater:
      'comida, pesajes, agua, movimiento, medicamentos, ánimo y estrés, registros después de comer y notas.',
    where: 'Dónde:',
    ternsServerSupabaseEncrypted:
      'en el servidor de Tern (Supabase), cifrados. Otras cuentas no pueden verlos.',
    why: 'Por qué:',
    onlyToSyncYour:
      'solo para sincronizar tu registro. Nunca se venden ni se usan para anuncios.',
    changingYourMind: 'Si cambias de opinión:',
    anyTimeInSettings:
      'cuando quieras, en Ajustes › Cuenta y datos. Tu registro vuelve a este teléfono y se borra del servidor.',
    couldntReachTernsServer:
      'No se pudo conectar con el servidor de Tern. Inténtalo de nuevo.',
    healthDataConsent: 'Consentimiento para datos de salud',
    ternPlusKeepsYour:
      'Con Tern Plus, tu registro está en cada teléfono donde inicies sesión. Para eso, Tern guarda tus datos de salud en su servidor y antes necesita tu consentimiento.',
    agreeAndSync: 'Aceptar y sincronizar',
    ifYouChooseNot:
      'Si eliges Ahora no, tu registro se queda en este teléfono y no se sube. Puedes activar la sincronización más tarde en Ajustes › Cuenta y datos.',
  },
  authFlow: {
    checkYourEmailTo: 'Revisa tu correo para confirmar tu cuenta.',
  },
  legalLinks: {
    couldntOpenThePage: 'No se pudo abrir la página.',
    privacyPolicy: 'Política de privacidad',
    termsOfUse: 'Términos de uso',
  },
  createAccount: {
    unableToCreateAccount: 'No se pudo crear la cuenta. Inténtalo de nuevo.',
    letsGetStarted: 'Empecemos',
    yourAccountKeepsYour:
      'Tu cuenta mantiene tus datos sincronizados y respaldados.',
    signIn: 'Iniciar sesión',
    firstName: 'Nombre',
    enterYourFirstName: 'Escribe tu nombre',
    emailAddress: 'Correo electrónico',
    enterAValidEmail: 'Escribe un correo electrónico válido',
    password: 'Contraseña',
    passwordMustBeAt:
      'La contraseña debe tener al menos {{minPasswordLength}} caracteres',
    confirmPassword: 'Confirmar contraseña',
    passwordsDoNotMatch: 'Las contraseñas no coinciden',
    inviteCodeOptional: 'Código de invitación (opcional)',
    inviteCodesAreLetters:
      'Los códigos de invitación tienen {{inviteLength}} letras y números',
    haveAnInviteCode: '¿Alguien te dio un código de invitación?',
    createAccount: 'Crear cuenta',
    creatingAccount: 'Creando cuenta…',
    backToSignIn: 'Volver al inicio de sesión',
  },
  forgotPassword: {
    sending: 'Enviando…',
    unableToSendReset:
      'No se pudo enviar el correo para restablecer la contraseña. Inténtalo de nuevo.',
    forgotYourPassword: '¿Olvidaste tu contraseña?',
    enterTheEmailAddress:
      'Escribe el correo electrónico de tu cuenta y te enviaremos instrucciones para restablecer tu contraseña.',
    signIn: 'Iniciar sesión',
    checkYourEmailFor:
      'Revisa tu correo: te enviamos un enlace para restablecer tu contraseña.',
    emailAddress: 'Correo electrónico',
    enterAValidEmail: 'Escribe un correo electrónico válido',
    sendResetLink: 'Enviar enlace',
    backToSignIn: 'Volver al inicio de sesión',
  },
  login: {
    incorrectEmailOrPassword: 'Correo o contraseña incorrectos',
    progressAnswersToYour: 'El progreso va a tu ritmo.',
    emailAddress: 'Correo electrónico',
    enterAValidEmail: 'Escribe un correo electrónico válido',
    password: 'Contraseña',
    signIn: 'Iniciar sesión',
    signingIn: 'Iniciando sesión…',
    forgotPassword: '¿Olvidaste tu contraseña?',
    createAnAccount: 'Crear una cuenta',
  },
  paywall: {
    iAlreadyHaveAn: 'Ya tengo una cuenta',
    alreadySubscribed:
      '¿Ya tienes una suscripción? Inicia sesión o restaura tu compra.',
    onlineFoodSearch: 'Busca productos envasados y del USDA por nombre',
    barcodeFromPhoto: 'Escanea un código de barras desde una foto',
    calorieTargetThatLearns: 'Una meta de calorías que aprende de tu registro',
    ternariesWithFriends: 'Ternas: vuelen un ave compartida entre amigos',
    trackingStaysFree: 'Registrar en Tern es gratis. Tern Plus agrega más.',
    startFreeTrial: 'Empezar la prueba gratis',
    reminderBeforeTrialEnds_one:
      'Si las notificaciones están activadas, Tern te avisa {{count}} día antes de que termine la prueba.',
    reminderBeforeTrialEnds_other:
      'Si las notificaciones están activadas, Tern te avisa {{count}} días antes de que termine la prueba.',
    everythingInPlusWith:
      'Todo lo de Plus, con un agradecimiento: el color que elijas para la estela de tu charrán en Viaje.',
    yourLogOnEvery:
      'Tu registro en cada teléfono donde inicies sesión, guardado en el servidor de Tern',
    ternKeptGoingWith:
      'Que Tern siga en marcha, sin anuncios y sin vender tus datos',
    foundingPriceKeptWhile:
      'Precio de fundador, mientras mantengas tu suscripción',
    couldntReachPleaseTry:
      'No se pudo conectar con {{store}}. Inténtalo de nuevo.',
    noTernPlusPurchase:
      'No se encontró ninguna compra de Tern Plus en esta cuenta de {{store}}.',
    ternPlus: 'Tern Plus',
    ternPlusCantBe:
      'Tern Plus no se puede comprar en este momento. Inténtalo de nuevo más tarde.',
    continue: 'Continuar',
    waitingForTheStore: 'Esperando a la tienda…',
    paidThroughRenewsUntil:
      'Se cobra a través de {{store}}. Se renueva hasta que canceles en {{store}}. Si Plus termina algún día, no se borra nada: Tern sigue funcionando en este teléfono.',
    restoreAPurchase: 'Restaurar una compra',
  },
  resetPassword: {
    updating: 'Actualizando…',
    unableToUpdatePassword:
      'No se pudo actualizar la contraseña. Inténtalo de nuevo.',
    setNewPassword: 'Crea una contraseña nueva',
    chooseANewPassword: 'Elige una contraseña nueva para tu cuenta.',
    newPassword: 'Contraseña nueva',
    passwordMustBeAt:
      'La contraseña debe tener al menos {{minPasswordLength}} caracteres',
    confirmPassword: 'Confirmar contraseña',
    passwordsDoNotMatch: 'Las contraseñas no coinciden',
    updatePassword: 'Actualizar contraseña',
  },
  serverError: {
    invalidCredentials: 'Correo o contraseña incorrectos',
    emailNotConfirmed:
      'Primero confirma tu correo. El enlace está en el correo que te enviamos.',
    accountExists: 'Ya hay una cuenta con este correo. Intenta iniciar sesión.',
    weakPassword:
      'Elige una contraseña más segura, que sea más difícil de adivinar.',
    samePassword: 'Elige una contraseña distinta de la actual.',
    emailRejected:
      'No se puede usar este correo electrónico. Revísalo e inténtalo de nuevo.',
    tooManyTries:
      'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    signUpClosed:
      'Ahora no se pueden crear cuentas nuevas. Inténtalo más tarde.',
    linkExpired:
      'Este enlace venció o ya se usó. Pide uno nuevo e inténtalo de nuevo.',
    emailNotSent: 'No se pudo enviar el correo. Inténtalo más tarde.',
    accountBlocked: 'Esta cuenta no puede iniciar sesión por ahora.',
    noConnection:
      'No se pudo conectar con el servidor de Tern. Revisa tu conexión e inténtalo de nuevo.',
  },
};
