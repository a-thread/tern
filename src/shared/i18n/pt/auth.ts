import type { auth as en } from '../en/auth';
import type { Messages } from '../messages';

export const auth: Messages<typeof en> = {
  healthConsent: {
    saving: 'Salvando…',
    who: 'Quem:',
    purlieusLlcTheMaine:
      'A Purlieus LLC, a empresa do Maine que faz o Tern, é responsável pelos seus dados.',
    what: 'O quê:',
    foodWeighInsWater:
      'comida, pesagens, água, movimento, medicação, humor e estresse, registros depois das refeições e notas.',
    where: 'Onde:',
    ternsServerSupabaseEncrypted:
      'no servidor do Tern (Supabase), com criptografia. Outras contas não têm acesso.',
    why: 'Por quê:',
    onlyToSyncYour:
      'só para sincronizar seus registros. Nunca são vendidos nem usados para anúncios.',
    changingYourMind: 'Se mudar de ideia:',
    anyTimeInSettings:
      'a qualquer momento, em Ajustes › Conta e dados. Seus registros voltam para este celular e são apagados do servidor.',
    couldntReachTernsServer:
      'Não foi possível conectar ao servidor do Tern. Tente de novo.',
    healthDataConsent: 'Consentimento para dados de saúde',
    ternPlusKeepsYour:
      'Com o Tern Plus, seus registros ficam em todos os celulares em que você entrar. Para isso, o Tern guarda seus dados de saúde no próprio servidor e, antes, precisa do seu consentimento.',
    agreeAndSync: 'Concordar e sincronizar',
    ifYouChooseNot:
      'Se escolher Agora não, seus registros ficam só neste celular e não são enviados. Dá para ativar a sincronização depois em Ajustes › Conta e dados.',
  },
  authFlow: {
    checkYourEmailTo: 'Confira seu e-mail para confirmar sua conta.',
  },
  legalLinks: {
    couldntOpenThePage: 'Não foi possível abrir a página.',
    privacyPolicy: 'Política de Privacidade',
    termsOfUse: 'Termos de Uso',
  },
  createAccount: {
    unableToCreateAccount: 'Não foi possível criar a conta. Tente de novo.',
    letsGetStarted: 'Vamos começar',
    yourAccountKeepsYour:
      'Sua conta mantém seus dados sincronizados e com backup.',
    signIn: 'Entrar',
    firstName: 'Nome',
    enterYourFirstName: 'Digite seu nome',
    emailAddress: 'E-mail',
    enterAValidEmail: 'Digite um e-mail válido',
    password: 'Senha',
    passwordMustBeAt:
      'A senha precisa ter pelo menos {{minPasswordLength}} caracteres',
    confirmPassword: 'Confirmar senha',
    passwordsDoNotMatch: 'As senhas não coincidem',
    inviteCodeOptional: 'Código de convite (opcional)',
    inviteCodesAreLetters:
      'Códigos de convite têm {{inviteLength}} letras e números',
    haveAnInviteCode: 'Recebeu um código de convite de alguém?',
    createAccount: 'Criar conta',
    creatingAccount: 'Criando conta…',
    backToSignIn: 'Voltar para o login',
  },
  forgotPassword: {
    sending: 'Enviando…',
    unableToSendReset:
      'Não foi possível enviar o e-mail de redefinição. Tente de novo.',
    forgotYourPassword: 'Esqueceu sua senha?',
    enterTheEmailAddress:
      'Digite o e-mail da sua conta e enviaremos instruções para redefinir sua senha.',
    signIn: 'Entrar',
    checkYourEmailFor:
      'Confira seu e-mail: enviamos um link para redefinir sua senha.',
    emailAddress: 'E-mail',
    enterAValidEmail: 'Digite um e-mail válido',
    sendResetLink: 'Enviar link',
    backToSignIn: 'Voltar para o login',
  },
  login: {
    incorrectEmailOrPassword: 'E-mail ou senha incorretos',
    progressAnswersToYour: 'O progresso segue o seu ritmo.',
    emailAddress: 'E-mail',
    enterAValidEmail: 'Digite um e-mail válido',
    password: 'Senha',
    signIn: 'Entrar',
    signingIn: 'Entrando…',
    forgotPassword: 'Esqueceu a senha?',
    createAnAccount: 'Criar uma conta',
  },
  paywall: {
    iAlreadyHaveAn: 'Já tenho uma conta',
    alreadySubscribed: 'Já tem uma assinatura? Entre ou restaure sua compra.',
    onlineFoodSearch: 'Busque produtos embalados e do USDA pelo nome',
    barcodeFromPhoto: 'Escaneie um código de barras de uma foto',
    calorieTargetThatLearns:
      'Uma meta de calorias que aprende com o seu registro',
    ternariesWithFriends:
      'Bandos: voem com um pássaro compartilhado entre amigos',
    trackingStaysFree: 'Registrar no Tern é grátis. O Tern Plus adiciona mais.',
    startFreeTrial: 'Começar o teste grátis',
    reminderBeforeTrialEnds_one:
      'Se as notificações estiverem ativadas, o Tern avisa {{count}} dia antes do fim do teste.',
    reminderBeforeTrialEnds_other:
      'Se as notificações estiverem ativadas, o Tern avisa {{count}} dias antes do fim do teste.',
    everythingInPlusWith:
      'Tudo do Plus, com um agradecimento: uma cor à sua escolha para o rastro da sua andorinha-do-mar na Jornada.',
    yourLogOnEvery:
      'Seus registros em todo celular em que você entrar, guardados no servidor do Tern',
    ternKeptGoingWith:
      'Ajuda o Tern a seguir em frente, sem anúncios e sem vender nada',
    foundingPriceKeptWhile:
      'Preço de lançamento, mantido enquanto sua assinatura estiver ativa',
    couldntReachPleaseTry: 'Não foi possível acessar {{store}}. Tente de novo.',
    noTernPlusPurchase:
      'Consultamos {{store}}, mas não há compra do Tern Plus nesta conta.',
    ternPlus: 'Tern Plus',
    ternPlusCantBe:
      'Não é possível comprar o Tern Plus agora. Tente de novo mais tarde.',
    continue: 'Continuar',
    waitingForTheStore: 'Aguardando a loja…',
    paidThroughRenewsUntil:
      'Pagamento feito com {{store}}. A assinatura se renova até você cancelar; para isso, vá até {{store}}. Se o Plus acabar, nada é apagado: o Tern continua funcionando neste celular.',
    restoreAPurchase: 'Restaurar compra',
  },
  resetPassword: {
    updating: 'Atualizando…',
    unableToUpdatePassword:
      'Não foi possível atualizar a senha. Tente de novo.',
    setNewPassword: 'Definir nova senha',
    chooseANewPassword: 'Escolha uma nova senha para sua conta.',
    newPassword: 'Nova senha',
    passwordMustBeAt:
      'A senha precisa ter pelo menos {{minPasswordLength}} caracteres',
    confirmPassword: 'Confirmar senha',
    passwordsDoNotMatch: 'As senhas não coincidem',
    updatePassword: 'Atualizar senha',
  },
  serverError: {
    invalidCredentials: 'E-mail ou senha incorretos',
    emailNotConfirmed:
      'Primeiro confirme seu e-mail. O link está no e-mail que enviamos.',
    accountExists: 'Já existe uma conta com este e-mail. Tente entrar.',
    weakPassword: 'Escolha uma senha mais forte, mais difícil de adivinhar.',
    samePassword: 'Escolha uma senha diferente da atual.',
    emailRejected: 'Este e-mail não pode ser usado. Confira e tente de novo.',
    tooManyTries: 'Muitas tentativas. Espere alguns minutos e tente de novo.',
    signUpClosed:
      'Não é possível criar contas novas agora. Tente de novo mais tarde.',
    linkExpired:
      'Este link expirou ou já foi usado. Peça um novo e tente de novo.',
    emailNotSent: 'Não foi possível enviar o e-mail. Tente de novo mais tarde.',
    accountBlocked: 'Esta conta não pode entrar agora.',
    noConnection:
      'Não foi possível conectar ao servidor do Tern. Confira sua conexão e tente de novo.',
  },
};
