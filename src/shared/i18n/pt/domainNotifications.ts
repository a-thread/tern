import type { domainNotifications as en } from '../en/domainNotifications';
import type { Messages } from '../messages';

/** The `domain` words that go out as notifications. */
export const domainNotifications: Messages<typeof en> = {
  /** What Android's settings call Tern's notifications. */
  reminders: {
    channel: 'Lembretes',
    trialTitle_one: 'Seu teste grátis termina em {{count}} dia',
    trialTitle_other: 'Seu teste grátis termina em {{count}} dias',
    trialBody:
      'Depois disso o Tern Plus é cobrado, a menos que você cancele na sua loja de apps.',
  },
  mealMessages: {
    lunch: 'Almoço',
    wheneverYoureReadyLog: 'Quando quiser, registre o que você comeu.',
    lunchTime: 'Hora do almoço',
    hadSomethingToEat: 'Comeu alguma coisa? Dá para adicionar aqui.',
    whatDidLunchLook: 'Como foi o almoço hoje?',
    takeYourTimeAdd:
      'Sem pressa. Adicione o almoço quando for melhor para você.',
    midday: 'Meio-dia',
    aLittleNoteAbout: 'Uma notinha sobre o almoço, se quiser.',
    lunchBreak: 'Pausa para o almoço',
    enjoyYourLunchYou: 'Bom almoço. Dá para adicionar depois.',
    noonIsh: 'Lá pelo meio-dia',
    whatsOnThePlate: 'O que tem no prato hoje?',
    ifYouveEatenTheres: 'Se já comeu, é só anotar aqui.',
    dinner: 'Jantar',
    wheneverYoureReadyAdd: 'Quando quiser, adicione o que você comeu.',
    dinnerTime: 'Hora do jantar',
    hadDinnerYouCan: 'Já jantou? Dá para adicionar aqui.',
    whatDidDinnerLook: 'Como foi o jantar hoje?',
    enjoyYourMealYou: 'Bom apetite. Dá para adicionar depois.',
    windingDown: 'Fim do dia',
    aLittleNoteAbout2: 'Uma notinha sobre o jantar, se quiser.',
    noRushAddIt: 'Sem pressa. Adicione quando quiser.',
    thisEvening: 'Hoje à noite',
    anythingFromTonightYoud: 'Algo desta noite que você queira guardar?',
    supper: 'Janta',
    hopeDinnerWasA:
      'Tomara que o jantar tenha sido bom. Adicione quando quiser.',
    timeToEat: 'Hora de comer',
    aLittleSomethingNow: 'Um lanchinho agora, se você ainda não comeu.',
    haveYouHadA: 'Já deu tempo de comer hoje?',
    aGoodMomentFor: 'Um bom momento para comer alguma coisa.',
    aGentleNudge: 'Só um lembrete',
    somethingToEatWould: 'Comer alguma coisa agora cairia bem.',
    takeALittleBreak: 'Que tal uma pausa para comer alguma coisa?',
    lunchWheneverYouCan: 'Hora do almoço, quando der para encaixar.',
    timeForSomethingTo: 'Que tal comer alguma coisa antes que a noite acabe?',
    beforeBed: 'Antes de dormir',
    haveYouEatenTonight:
      'Já comeu hoje à noite? Comer um pouco agora ajuda mais tarde.',
    aGoodMomentFor2: 'Um bom momento para jantar, se você ainda não jantou.',
    somethingToEatNow: 'Comer algo agora ajuda a não ir dormir com fome.',
    dinnerOrEvenA: 'Jantar, ou até um lanche, antes que fique tarde.',
    evening: 'Noite',
    haveSomethingToEat: 'Que tal comer alguma coisa enquanto ainda dá tempo?',
  },
  reminderPlan: {
    dailyWeighIn: 'Pesagem diária',
    weeklyWeighIn: 'Pesagem semanal',
    todaysWeighInWhenever: 'A pesagem de hoje, quando você quiser.',
    thisWeeksWeighIn: 'A pesagem da semana, quando você quiser.',
    water: 'Água',
    aGlassOfWater: 'Um copo de água, se der vontade.',
    moodCheckIn: 'Registro de humor',
    howAreYouFeeling: 'Como você está hoje? Um registro rápido, se quiser.',
    medication: 'Medicação',
    timeForWheneverYoure: 'Hora de tomar {{name}}, quando puder.',
    sundays: 'Aos domingos',
    mondays: 'Às segundas',
    tuesdays: 'Às terças',
    wednesdays: 'Às quartas',
    thursdays: 'Às quintas',
    fridays: 'Às sextas',
    saturdays: 'Aos sábados',
    and: '{{minutes}} e {{minutes2}}',
    everyDay: 'Todo dia às {{minutes}}',
    anEveningNudgeIf:
      'Um lembrete à noite se a meta de hoje ainda não foi atingida, e um aviso de manhã quando um protetor foi usado',
    everyHoursTo_one: 'De hora em hora, das {{minutes}} às {{minutes2}}',
    everyHoursTo_other:
      'A cada {{count}} horas, das {{minutes}} às {{minutes2}}',
  },
  streakAlerts: {
    restCoversSteps:
      'Chegar à meta de passos soma um dia. Se não der, um dia de descanso segura a sequência.',
    restCoversStepsOrMovement:
      'Chegar à meta de passos ou de movimento soma um dia. Se não der, um dia de descanso segura a sequência.',
    restLeftSteps:
      'Chegar à meta de passos, ou tirar um dia de descanso, mantém a sequência.',
    restLeftStepsOrMovement:
      'Chegar à meta de passos ou de movimento, ou tirar um dia de descanso, mantém a sequência.',
    keepsItGoingSteps: 'Chegar à meta de passos mantém a sequência.',
    keepsItGoingStepsOrMovement:
      'Chegar à meta de passos ou de movimento mantém a sequência.',
    aStreakFreezeHas: ' Se não der, um protetor de sequência segura as pontas.',
    todaySoFar: 'Hoje até agora',
    youreDaysIn_one: 'Já é {{count}} dia. {{keep}}{{freezeLine}}',
    youreDaysIn_other: 'Já são {{count}} dias. {{keep}}{{freezeLine}}',
    yourStreak: 'Sua sequência',
    daysAndCounting_one:
      '{{count}} dia seguido até agora. {{keep}}{{freezeLine}}',
    daysAndCounting_other:
      '{{count}} dias seguidos até agora. {{keep}}{{freezeLine}}',
    thisEvening: 'Esta noite',
    yourDayStreakIs_one:
      'Sua sequência de {{count}} dia está esperando a meta de hoje.{{freezeLine}}',
    yourDayStreakIs_other:
      'Sua sequência de {{count}} dias está esperando a meta de hoje.{{freezeLine}}',
    freezeUsed: 'Protetor usado',
    aStreakFreezeCovered_one:
      'Ontem um protetor entrou em ação, e sua sequência de {{count}} dia continua de pé.',
    aStreakFreezeCovered_other:
      'Ontem um protetor entrou em ação, e sua sequência de {{count}} dias continua de pé.',
    streakProtected: 'Sequência protegida',
    yesterdayWasCoveredBy_one:
      'Um protetor cobriu ontem, e sua sequência de {{count}} dia continua valendo.',
    yesterdayWasCoveredBy_other:
      'Um protetor cobriu ontem, e seus {{count}} dias continuam valendo.',
  },
};
