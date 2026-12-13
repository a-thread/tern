import type { movement as en } from '../en/movement';
import type { Messages } from '../messages';

export const movement: Messages<typeof en> = {
  minutesRuler: {
    duration: 'Duração',
    minutes_one: '{{count}} minuto',
    minutes_other: '{{count}} minutos',
  },
  stepsRow: {
    steps: 'Passos',
    theOnesYourPhone: 'Os que o celular não contou',
    fewerSteps: 'Menos passos',
    moreSteps: 'Mais passos',
    stepsTaken: 'Passos dados',
  },
  exerciseDetail: {
    breathingStaysEasyAnd:
      'A respiração fica tranquila e dá para conversar normalmente.',
    breathingPicksUpAnd: 'A respiração acelera, e falar exige algum esforço.',
    breathingHardAFew:
      'Respiração forte: só dá para dizer poucas palavras por vez.',
    exercise: 'Exercício',
    exercises: 'Exercícios',
    logItBy: 'Registrar por',
    duration: 'Duração',
    min: '{{minutes}} min',
    intensity: 'Intensidade',
    distance: 'Distância',
    optional: 'Opcional',
    lessDistance: 'Menos distância',
    moreDistance: 'Mais distância',
    addedToYourSteps:
      'Somado aos seus passos do dia, para quando o celular não estava com você.',
    alreadyInYourSteps:
      'Já está nos seus passos, então fica registrado, mas não conta para um dia de meta.',
    notSureHowHard: 'Não sabe bem a intensidade?',
    saveChanges: 'Salvar alterações',
  },
  exercises: {
    fromHealthApp: 'Do app {{healthApp}}: altere por lá',
    logMovement: 'Registrar movimento',
    yesterdaysMovement: 'Movimento de ontem',
    movement: 'Movimento',
    logged: 'Registrado',
    min: '{{minutes}} min',
    intensity: 'intensidade {{effort}}',
    remove: 'Remover {{label}}',
    searchExercises: 'Buscar exercícios',
    exercise: 'Exercício',
    nothingMatchesTryOther: 'Nada encontrado para “{{trim}}”. Tente “Outro”.',
    walkingRunningHikingAnd:
      'Caminhada, corrida, trilha e escadas já estão nos seus passos, então ficam registradas, mas não contam para um dia de meta.',
    movementCanBeLogged: 'Dá para registrar movimento de hoje e de ontem.',
  },
};
