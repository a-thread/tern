import type { domainNotifications as en } from '../en/domainNotifications';
import type { Messages } from '../messages';

/** The `domain` words that go out as notifications. */
export const domainNotifications: Messages<typeof en> = {
  /** What Android's settings call Tern's notifications. */
  reminders: {
    channel: 'Recordatorios',
    trialTitle_one: 'Tu prueba gratis termina en {{count}} día',
    trialTitle_other: 'Tu prueba gratis termina en {{count}} días',
    trialBody:
      'Después se cobra Tern Plus, a menos que canceles en tu tienda de apps.',
  },
  mealMessages: {
    lunch: 'Almuerzo',
    wheneverYoureReadyLog: 'Cuando quieras, registra lo que comiste.',
    lunchTime: 'Hora del almuerzo',
    hadSomethingToEat: '¿Ya comiste algo? Puedes agregarlo aquí.',
    whatDidLunchLook: '¿Qué hubo de almuerzo hoy?',
    takeYourTimeAdd:
      'Tómate tu tiempo. Agrega el almuerzo cuando te venga bien.',
    midday: 'Mediodía',
    aLittleNoteAbout: 'Una notita sobre el almuerzo, si quieres.',
    lunchBreak: 'Pausa para almorzar',
    enjoyYourLunchYou: 'Disfruta tu almuerzo. Puedes agregarlo después.',
    noonIsh: 'Casi mediodía',
    whatsOnThePlate: '¿Qué hay en el plato hoy?',
    ifYouveEatenTheres: 'Si ya comiste, puedes anotarlo aquí.',
    dinner: 'Cena',
    wheneverYoureReadyAdd: 'Cuando quieras, agrega lo que comiste.',
    dinnerTime: 'Hora de la cena',
    hadDinnerYouCan: '¿Ya cenaste? Puedes agregarlo aquí.',
    whatDidDinnerLook: '¿Qué hubo de cena esta noche?',
    enjoyYourMealYou: 'Buen provecho. Puedes agregarla después.',
    windingDown: 'Cerrando el día',
    aLittleNoteAbout2: 'Una notita sobre la cena, si quieres.',
    noRushAddIt: 'Sin prisa. Agrégala cuando quieras.',
    thisEvening: 'Esta noche',
    anythingFromTonightYoud: '¿Algo de esta noche que quieras recordar?',
    supper: 'Hora de cenar',
    hopeDinnerWasA: 'Ojalá hayas disfrutado la cena. Agrégala cuando quieras.',
    timeToEat: 'Hora de comer',
    aLittleSomethingNow: 'Un bocado ahora, si todavía no has comido.',
    haveYouHadA: '¿Ya tuviste un momento para comer hoy?',
    aGoodMomentFor: 'Un buen momento para comer algo.',
    aGentleNudge: 'Un recordatorio amable',
    somethingToEatWould: 'Comer algo ahora te caería bien.',
    takeALittleBreak: 'Tómate una pausa y come algo.',
    lunchWheneverYouCan: 'Un espacio para el almuerzo, cuando puedas.',
    timeForSomethingTo: 'Un momento para comer algo antes de que acabe el día.',
    beforeBed: 'Antes de dormir',
    haveYouEatenTonight: '¿Ya cenaste? Comer algo ahora te ayudará más tarde.',
    aGoodMomentFor2: 'Un buen momento para la cena, si todavía no has cenado.',
    somethingToEatNow: 'Un bocadito ahora, para no irte a dormir con hambre.',
    dinnerOrEvenA:
      'La cena, o aunque sea un snack, antes de que se haga tarde.',
    evening: 'Noche',
    haveSomethingToEat: 'Come algo, que todavía hay tiempo.',
  },
  reminderPlan: {
    dailyWeighIn: 'Pesaje diario',
    weeklyWeighIn: 'Pesaje semanal',
    todaysWeighInWhenever: 'El pesaje de hoy, cuando quieras.',
    thisWeeksWeighIn: 'El pesaje de esta semana, cuando quieras.',
    water: 'Agua',
    aGlassOfWater: 'Un vaso de agua, si se te antoja.',
    moodCheckIn: 'Registro de ánimo',
    howAreYouFeeling: '¿Cómo te sientes hoy? Un registro rápido, si quieres.',
    medication: 'Medicamento',
    timeForWheneverYoure: 'Hora de {{name}}, cuando te venga bien.',
    sundays: 'Los domingos',
    mondays: 'Los lunes',
    tuesdays: 'Los martes',
    wednesdays: 'Los miércoles',
    thursdays: 'Los jueves',
    fridays: 'Los viernes',
    saturdays: 'Los sábados',
    and: '{{minutes}} y {{minutes2}}',
    everyDay: 'Todos los días, {{minutes}}',
    anEveningNudgeIf:
      'Un aviso por la noche si aún no cumples la meta de hoy, y una nota por la mañana si se usó un protector',
    everyHoursTo_one: 'Cada hora, de {{minutes}} a {{minutes2}}',
    everyHoursTo_other: 'Cada {{count}} horas, de {{minutes}} a {{minutes2}}',
  },
  streakAlerts: {
    restCoversSteps:
      'Llegar a tu meta de pasos suma un día. Si no, un día de descanso mantiene tu racha.',
    restCoversStepsOrMovement:
      'Llegar a tu meta de pasos o de movimiento suma un día. Si no, un día de descanso mantiene tu racha.',
    restLeftSteps:
      'Llegar a tu meta de pasos, o tomar un día de descanso, mantiene tu racha.',
    restLeftStepsOrMovement:
      'Llegar a tu meta de pasos o de movimiento, o tomar un día de descanso, mantiene tu racha.',
    keepsItGoingSteps: 'Llegar a tu meta de pasos mantiene tu racha.',
    keepsItGoingStepsOrMovement:
      'Llegar a tu meta de pasos o de movimiento mantiene tu racha.',
    aStreakFreezeHas: ' Si no, un protector de racha te cubre.',
    todaySoFar: 'Así va tu día',
    youreDaysIn_one: 'Llevas {{count}} día. {{keep}}{{freezeLine}}',
    youreDaysIn_other: 'Llevas {{count}} días. {{keep}}{{freezeLine}}',
    yourStreak: 'Tu racha',
    daysAndCounting_one: 'Ya va {{count}} día. {{keep}}{{freezeLine}}',
    daysAndCounting_other: 'Ya van {{count}} días. {{keep}}{{freezeLine}}',
    thisEvening: 'Esta noche',
    yourDayStreakIs_one:
      'Tu racha de {{count}} día está esperando la meta de hoy.{{freezeLine}}',
    yourDayStreakIs_other:
      'Tu racha de {{count}} días está esperando la meta de hoy.{{freezeLine}}',
    freezeUsed: 'Protector usado',
    aStreakFreezeCovered_one:
      'Un protector de racha cubrió el día de ayer, así que tu racha de {{count}} día sigue en pie.',
    aStreakFreezeCovered_other:
      'Un protector de racha cubrió el día de ayer, así que tu racha de {{count}} días sigue en pie.',
    streakProtected: 'Racha protegida',
    yesterdayWasCoveredBy_one:
      'Un protector cubrió el día de ayer y tu racha de {{count}} día sigue en pie.',
    yesterdayWasCoveredBy_other:
      'Un protector cubrió el día de ayer y tus {{count}} días siguen en pie.',
  },
};
